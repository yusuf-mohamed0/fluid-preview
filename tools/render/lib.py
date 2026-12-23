import bpy, math, random, bmesh, sys
from mathutils import Vector, noise
def reset(res=700, samples=72, transparent=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=samples; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.max_bounces=12; c.transmission_bounces=12; c.transparent_max_bounces=16; c.caustics_reflective=False; c.caustics_refractive=False
    c.film_transparent_glass=True; c.film_transparent_roughness=.05
    s.render.film_transparent=transparent; s.render.resolution_x=s.render.resolution_y=res; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='AgX'
    try: s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e: print(e)
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.9,.88,.92,1); w.node_tree.nodes['Background'].inputs[1].default_value=.35
    return s
def area(loc,size,power,color=(1,1,1),target=(0,0,0),sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=color
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def camera(loc,target,lens=70):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera=o; return o
def mesh(name,verts,faces,smooth=True):
    m=bpy.data.meshes.new(name); m.from_pydata(verts,[],faces); m.update(); o=bpy.data.objects.new(name,m); bpy.context.scene.collection.objects.link(o)
    if smooth: m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    bm=bmesh.new(); bm.from_mesh(m); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if bm.calc_volume(signed=True)<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
    bm.to_mesh(m); bm.free(); return o
def lathe(name,prof,n=160,warp=None):
    v=[];f=[];k=len(prof)
    for i in range(n):
        a=i/n*math.tau
        for j,(r,z) in enumerate(prof):
            q=warp(r,z,a,j) if warp else (r,z); v.append((math.cos(a)*q[0],math.sin(a)*q[0],q[1]))
    for i in range(n):
        for j in range(k-1): a=i*k+j; b=((i+1)%n)*k+j; f.append((a,b,b+1,a+1))
    return mesh(name,v,f)
class Mat:
    def __init__(s,name,**kw):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.n=s.t.nodes; s.b=next(x for x in s.n if x.type=='BSDF_PRINCIPLED'); s.set(**kw)
    def set(s,**kw):
        for k,v in kw.items(): s.b.inputs[k.replace('_',' ')].default_value=(*v,1) if isinstance(v,tuple) and len(v)==3 and 'Radius' not in k else v
        return s
    def node(s,t,props={},**inp):
        x=s.n.new('ShaderNode'+t)
        for k,v in props.items(): setattr(x,k,v)
        for k,v in inp.items(): s.link(v,x.inputs[k.replace('_',' ')])
        return x
    def link(s,v,sock):
        if hasattr(v,'is_output') : s.t.links.new(v,sock)
        else: sock.default_value=(*v,1) if isinstance(v,tuple) and len(v)==3 and sock.type=='RGBA' else v
    def ramp(s,fac,stops,ease='EASE'):
        r=s.n.new('ShaderNodeValToRGB'); s.link(fac,r.inputs[0]); e=r.color_ramp.elements; r.color_ramp.interpolation=ease
        while len(e)<len(stops): e.new(.5)
        for x,(p,c) in zip(e,stops): x.position=p; x.color=(*c,1) if isinstance(c,tuple) else (c,c,c,1)
        return r.outputs[0]
    def noise(s,scale,detail=6,rough=.55,vec=None,dist=0):
        x=s.node('TexNoise',Scale=scale,Detail=detail,Roughness=rough,Distortion=dist)
        if vec is not None: s.link(vec,x.inputs['Vector'])
        return x.outputs[0]
    def coord(s,k='Object'): return s.node('TexCoord').outputs[k]
    def math(s,op,a,b=0.0,clamp=False):
        x=s.n.new('ShaderNodeMath'); x.operation=op; x.use_clamp=clamp; s.link(a,x.inputs[0]); s.link(b,x.inputs[1]); return x.outputs[0]
    def mix(s,f,a,b):
        x=s.n.new('ShaderNodeMix'); x.data_type='RGBA'; s.link(f,x.inputs[0]); s.link(a,x.inputs[6]); s.link(b,x.inputs[7]); return x.outputs[2]
    def bump(s,h,strength=.3,dist=.02,normal=None):
        x=s.node('Bump',Strength=strength,Distance=dist,Height=h)
        if normal is not None: s.link(normal,x.inputs['Normal'])
        return x.outputs[0]
    def to(s,**kw):
        for k,v in kw.items(): s.link(v,s.b.inputs[k.replace('_',' ')])
        return s
def lin(h):
    f=lambda c: c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2],16)/255) for i in (1,3,5))
def add_mat(o,m): o.data.materials.append(m.m if isinstance(m,Mat) else m); return o
def render(p): bpy.context.scene.render.filepath=p; bpy.ops.render.render(write_still=True)

def clear(m):
    """let shadow and bounce rays pass through glass so liquids inside are lit"""
    lp=m.node('LightPath'); tr=m.node('BsdfTransparent'); mx=m.n.new('ShaderNodeMixShader'); f=m.math('MAXIMUM',lp.outputs['Is Shadow Ray'],lp.outputs['Is Diffuse Ray'])
    m.t.links.new(f,mx.inputs[0]); m.t.links.new(m.b.outputs[0],mx.inputs[1]); m.t.links.new(tr.outputs[0],mx.inputs[2]); out=next(x for x in m.n if x.type=='OUTPUT_MATERIAL'); m.t.links.new(mx.outputs[0],out.inputs[0]); return m

def product(exp=0.):
    v=bpy.context.scene.view_settings
    for n in ('Khronos PBR Neutral','Standard'):
        try: v.view_transform=n; break
        except Exception as e: print('no',n)
    try: v.look='None'
    except Exception: pass
    v.exposure=exp
