from lib import *
import cup
ING={'espresso':(.030,.0075,.002),'milk':(.86,.76,.62),'oat':(.72,.54,.33),'foam':(.90,.83,.72),'water':(.72,.86,.90),'matcha':(.27,.40,.055),'cocoa':(.115,.034,.010),'caramel':(.60,.215,.030),'vanilla':(.90,.62,.19),'berry':(.62,.030,.115),'tonic':(.80,.90,.88)}
Z0,Z1=.17,1.93   # liquid floor and the height of a full glass
def ri(z): return .56+(z-.1)*.125
def tumbler():
    out=[(0,.0),(.50,.0),(.565,.02),(.60,.09),(.62,.3),(.842,2.1),(.848,2.17)]; inn=[(.843,2.19),(.832,2.198),(.821,2.19),(ri(2.0)+.0,2.0),(ri(1.0),1.0),(ri(.3),.3),(ri(.22)-.05,.17),(ri(.2)-.18,.13),(0,.125)]
    o=lathe('glass',cup.smooth(out,90)+cup.smooth(inn,110),200); m=Mat('glass',Base_Color=(.97,.99,.99),Roughness=.0,IOR=1.45,Transmission_Weight=1.0); clear(m); add_mat(o,m); return o
def liquid(layers,foam_top=False):
    h=sum(a for _,a in layers)/100*(Z1-Z0); top=Z0+h; e=.004
    prof=[(0,.128),(ri(.2)-.18,.133)]+[(ri(.22)-.05+e,.173)]+[(ri(z)+e,z) for z in [Z0+.1+k*(h-.1)/40 for k in range(41)]]+[(ri(top)*k/30,top-(.018 if k<29 else .008)) for k in range(29,-1,-1)]
    o=lathe('liq',prof,160); m=Mat('liq'); c=m.coord(); z=m.node('SeparateXYZ',Vector=c).outputs[2]
    sm=m.noise(2.6,6,.6,c,1.0); wob=m.math('MULTIPLY',m.math('SUBTRACT',sm,.5),.26); f=m.math('DIVIDE',m.math('SUBTRACT',m.math('ADD',z,wob),Z0),h)
    st=[];acc=0;tot=sum(a for _,a in layers)
    for i,(k,a) in enumerate(layers):
        s0=acc/tot; acc+=a; s1=acc/tot; g=min(.035,(s1-s0)*.3); st+=[(s0+(g if i else 0),ING[k]),(s1-(g if i<len(layers)-1 else 0),ING[k])]
    m.to(Base_Color=m.ramp(f,st,'LINEAR')); m.set(Roughness=.18,Subsurface_Weight=.25,Subsurface_Scale=.08,Specular_IOR_Level=0.)
    if layers[-1][0]=='foam' or foam_top:
        zf=Z0+h*(1-layers[-1][1]/tot); mk=m.ramp(m.math('ADD',m.math('MULTIPLY',m.math('SUBTRACT',m.math('ADD',z,wob),zf),20.),.5),[(0.,0.),(1.,1.)]); v=m.node('TexVoronoi',Scale=42.,Vector=c).outputs[0]; v2=m.node('TexVoronoi',Scale=95.,Vector=c).outputs[0]
        m.to(Roughness=m.mix(mk,(.18,.18,.18),(.75,.75,.75)),Normal=m.bump(m.math('MULTIPLY',mk,m.math('ADD',v,m.math('MULTIPLY',v2,.6))),.35,.02))
    if layers[-1][0]=='espresso':
        nz=m.node('SeparateXYZ',Vector=m.node('NewGeometry').outputs['Normal']).outputs[2]; tp=m.ramp(nz,[(.75,0.),(.9,1.)]); sw=m.noise(4.,9,.62,c,2.4)
        src=m.b.inputs['Base Color'].links[0].from_socket; m.to(Base_Color=m.mix(tp,src,m.ramp(sw,[(.32,(.07,.02,.005)),(.48,(.24,.09,.02)),(.66,(.52,.25,.07))])))
    if layers[-1][0] in('tonic','water') or any(k=='tonic' for k,_ in layers): pass
    add_mat(o,m); return top
def cube(loc,rot,s=.21):
    bpy.ops.mesh.primitive_cube_add(size=s*2,location=loc,rotation=rot); o=bpy.context.object; b=o.modifiers.new('b','BEVEL'); b.width=.055; b.segments=5
    d=o.modifiers.new('s','SUBSURF'); d.levels=d.render_levels=2; t=bpy.data.textures.new('n','CLOUDS'); t.noise_scale=.25; x=o.modifiers.new('d','DISPLACE'); x.texture=t; x.strength=.05
    o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); m=Mat('ice',Base_Color=(.96,.99,1),Roughness=.04,IOR=1.31,Transmission_Weight=1.0); c=m.coord(); m.to(Normal=m.bump(m.noise(6,5,.6,c),.35,.04)); clear(m); add_mat(o,m)
def lights():
    bright()
    area((-3.6,-2.2,3),1.2,190,(1,.98,.95),(0,0,1),4); area((3.8,-1.4,2.2),.8,120,(1,.95,.9),(0,0,1),4); bk=area((0,4.5,2.5),4,260,(1,1,1),(0,0,1)); bk.visible_glossy=False; area((0,-3,5.5),2,130,(1,1,1),(0,0,1))
def bright():
    b=bpy.context.scene.world.node_tree.nodes['Background']; b.inputs[0].default_value=(1,1,1,1); b.inputs[1].default_value=.55; product()
def cam(): return camera((0,-9.2,2.75),(0,0,1.08),104)
