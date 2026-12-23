from beans import *; import json, os, struct, array
def grid(o,seg):
    rings=seg//2; me=o.data; vs=[p.co.copy() for p in me.vertices]
    return rings,vs
for seed in (1,2):
    s=reset(64,24); s.view_settings.view_transform='Standard'; s.view_settings.look='None'
    hi=bean(seed,256); 
    # rebuild with an explicit UV seam; bean() may have merged pole vertices, so resample from the function grid
    import beans
    out={}
    def raw(seg):
        cap={}; orig=beans.mesh
        def grab(n,v,f,smooth=True): cap['v']=v; return orig(n,v,f,smooth)
        beans.mesh=grab; o=beans.bean(seed,seg); beans.mesh=orig; return o,cap['v']
    def uvmesh(seg,name):
        o0,v=raw(seg); rings=seg//2; V=[];U=[];F=[];cr=[]
        for i in range(rings+1):
            for j in range(seg+1): V.append(v[i*seg+j%seg]); U.append((j/seg,1-i/rings))
        w=seg+1
        for i in range(rings):
            for j in range(seg): a=i*w+j; F.append((a,a+1,a+w+1,a+w))
        m=bpy.data.meshes.new(name); m.from_pydata(V,[],F); l=m.uv_layers.new(name='uv')
        for p in m.polygons:
            p.use_smooth=True
            for li in p.loop_indices: l.data[li].uv=U[m.loops[li].vertex_index]
        o=bpy.data.objects.new(name,m); s.collection.objects.link(o)
        # smooth normals across the seam
        P=[Vector(x) for x in V]; N=[]
        for i in range(rings+1):
            for j in range(w):
                jj=j%seg; g=lambda a,b:P[max(0,min(rings,a))*w+(b%seg)]
                du=g(i,jj+1)-g(i,jj-1); dv=g(i+1,jj)-g(i-1,jj); n=du.cross(dv)
                if i in(0,rings) or n.length<1e-9: n=P[i*w+j].copy()
                n.normalize(); N.append(n if n.dot(P[i*w+j])>-.3 else -n)
        m.normals_split_custom_set_from_vertices([n[:] for n in N]); bpy.data.objects.remove(o0); return o,V,U,N,F
    bpy.data.objects.remove(hi); hi,V,U,N,F=uvmesh(256,'hi'); at=hi.data.color_attributes.new('crease','FLOAT_COLOR','POINT')
    random.seed(seed); random.uniform(-.04,.05); random.uniform(-.03,.04); bend=random.uniform(.05,.12)*random.choice((-1,1))
    for k,p in enumerate(hi.data.vertices):
        x,y,z=p.co; line=math.sin(y*2.7)*bend+math.sin(y*5+seed)*.018; c=math.exp(-((x-line)/.05)**2)*(1 if z>0 else 0)*max(0,1-abs(y)**6); at.data[k].color=(c,c,c,1)
    m=bean_mat(((.050,.017,.0065),(.165,.064,.022),(.285,.125,.048))); add_mat(hi,m)
    def bake(kind,name,space='sRGB',**kw):
        im=bpy.data.images.new(name,1024,512); im.colorspace_settings.name=space; t=m.node('TexImage'); t.image=im; m.n.active=t; bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); bpy.context.view_layer.objects.active=hi
        bpy.ops.object.bake(type=kind,margin=8,**kw); im.filepath_raw=os.path.abspath(f'fin/bean{seed}_{name}.png'); im.file_format='PNG'; im.save(); m.n.remove(t)
    m.set(Coat_Weight=0.); bake('DIFFUSE','col',pass_filter={'COLOR'}); bake('ROUGHNESS','rgh','Non-Color'); bake('NORMAL','nrm','Non-Color'); s.cycles.samples=64; bake('AO','ao','Non-Color')
    for seg,tag in ((56,'hi'),(36,'lo')):
        o,V,U,N,F=uvmesh(seg,tag); R=lambda a,n=4:[round(x,n) for v in a for x in v]
        json.dump({'p':R(V),'n':R(N,3),'u':R(U),'i':[x for a,b,c,d in F for x in (a,b,c,a,c,d)]},open(f'fin/bean{seed}_{tag}.json','w'),separators=(',',':'))
