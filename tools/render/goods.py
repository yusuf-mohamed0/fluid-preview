from lib import *
from PIL import Image, ImageDraw, ImageFont
import cup
def label(path,name,c,ink,notes,origin,r):
    W,H=1200,1640; im=Image.new('RGB',(W,H),ink); d=ImageDraw.Draw(im); F=lambda s:ImageFont.truetype('bagel.ttf',s); G=lambda s:ImageFont.truetype('fig.ttf',s); milk='#fff6e6'
    wav=lambda y,a,p,col:d.polygon([(x,y+math.sin(x/W*math.tau*2+p)*a) for x in range(0,W+8,8)]+[(W,H),(0,H)],fill=col)
    wav(1010,60,0,c); wav(1160,52,1.2,milk)
    s=330
    while d.textlength(name.lower(),F(s))>W*.76: s-=10
    d.text((W/2,650),name.lower(),font=F(s),fill=milk,anchor='mm'); d.text((W/2,330),'fluid',font=F(92),fill=c,anchor='mm')
    d.text((W/2,1285),notes,font=G(46),fill='#2a0f08',anchor='mm'); d.text((W/2,1355),origin,font=G(38),fill='#2a0f08',anchor='mm'); d.text((W/2,1440),'250 g whole bean',font=G(34),fill='#2a0f08',anchor='mm')
    im.save(path)
def bag(tex,ink):
    nx,ny=150,200; W,H=1.0,1.42; v=[];uv=[]
    def th(u,w): # half thickness: fat and flat-bottomed below, sealed on top
        side=max(0,1-abs(u)**5)**.55; up=max(0,1-max(0,(w-.0))**1.7*1.0); s=.36*side*(up**.62)
        if w>.88: s=.36*side*(max(0,1-.88**1.7)**.62)*max(0,1-(w-.88)/.05)
        return s+.006
    grid={}
    for sgn in (1,-1):
        for j in range(ny+1):
            w=j/ny
            for i in range(nx+1):
                u=i/nx*2-1; t=th(u,w); x=u*W*.5*(1-.05*math.sin(w*math.pi))*(1+.02*w); z=w*H
                n=Vector((u*1.6,w*2.6,sgn*3)); cr=(noise.noise(n*2.2)*.030+abs(noise.noise(n*4.1))*.024+noise.noise(Vector((u*9,w*2.2,sgn)))*.016*(w**2))*min(1,t*9)
                y=-sgn*(t+cr); 
                if w<.04: y*=.93+w*1.7
                grid[(sgn,i,j)]=len(v); v.append((x,y,z)); uv.append((i/nx,w))
    f=[]
    for sgn in (1,-1):
        for j in range(ny):
            for i in range(nx): f.append([grid[(sgn,i+a,j+b)] for a,b in ((0,0),(1,0),(1,1),(0,1))])
    for i in range(nx): f.append([grid[(1,i,0)],grid[(1,i+1,0)],grid[(-1,i+1,0)],grid[(-1,i,0)]])
    for i in (0,nx):
        for j in range(ny): f.append([grid[(1,i,j)],grid[(1,i,j+1)],grid[(-1,i,j+1)],grid[(-1,i,j)]])
    m0=bpy.data.meshes.new('bag'); m0.from_pydata(v,[],f); l=m0.uv_layers.new(name='uv')
    for p in m0.polygons:
        p.use_smooth=True
        for li in p.loop_indices: l.data[li].uv=uv[m0.loops[li].vertex_index]
    o=bpy.data.objects.new('bag',m0); bpy.context.scene.collection.objects.link(o)
    bm=bmesh.new(); bm.from_mesh(m0); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(m0); bm.free()
    m=Mat('film'); im=m.node('TexImage'); im.image=bpy.data.images.load(os.path.abspath(tex)); im.extension='EXTEND'; c=m.coord(); z=m.node('SeparateXYZ',Vector=c).outputs[2]
    seal=m.math('MULTIPLY',m.math('GREATER_THAN',z,H*.925),m.math('SINE',m.math('MULTIPLY',z,330.)))
    h=m.math('ADD',m.math('MULTIPLY',m.noise(5,5,.55,c,.6),.8),m.math('ADD',m.math('MULTIPLY',m.noise(170,2,.5,c),.02),m.math('MULTIPLY',seal,.06)))
    m.to(Base_Color=im.outputs[0],Normal=m.bump(h,.5,.05),Roughness=m.ramp(m.noise(7,4,.6,c),[(.3,.34),(.7,.46)])); m.set(Coat_Weight=.12,Coat_Roughness=.3,Sheen_Weight=.1); add_mat(o,m)
    # one-way valve
    vz=1.24; vy=-(th(0,vz/H))-.03; prof=[(0,.012),(.018,.012),(.02,.004),(.026,.004),(.028,.014),(.05,.014),(.056,.006),(.058,-.03)]; q=lathe('valve',prof,64); q.rotation_euler=(math.pi/2-.32,0,0); q.location=(0,vy-.012,vz); add_mat(q,Mat('v',Base_Color=tuple(x*.7 for x in lin(ink)),Roughness=.35)); return o
def baglights(): area((-3,-3.4,3),1.6,210,(1,.98,.95),(0,0,.7),3); area((3.4,-1.6,1.8),.9,120,(1,.94,.88),(0,0,.7),3); area((0,3.5,3),3,170,(1,1,1),(0,0,.7))
import os
def blob(name,fn,nu=300,nv=150):
    v=[];f=[]
    for i in range(nv+1):
        for j in range(nu): v.append(fn(math.pi*i/nv,math.tau*j/nu))
    for i in range(nv):
        for j in range(nu): a=i*nu+j;b=i*nu+(j+1)%nu; f.append((a,b,b+nu,a+nu))
    return mesh(name,v,f)
def sup(c,p): return math.copysign(abs(c)**p,c)
def baked(cols,scale=5,rough=.6,bs=.6,crack=None,coat=0.):
    m=Mat('baked'); c=m.coord(); n=m.noise(scale,9,.65,c); fine=m.noise(scale*7,6,.7,c); f=m.math('ADD',m.math('MULTIPLY',n,.7),m.math('MULTIPLY',fine,.3)); col=m.ramp(f,cols)
    h=m.math('ADD',m.math('MULTIPLY',n,.5),m.math('MULTIPLY',fine,.7))
    m.to(Base_Color=col,Normal=m.bump(h,bs,.05)); m.set(Roughness=rough,Coat_Weight=coat,Coat_Roughness=.15,Subsurface_Weight=.08,Subsurface_Scale=.05); return m
def chip(p,s,r):
    o=blob('chip',lambda t,a:(sup(math.sin(t),.55)*sup(math.cos(a),.6)*s,sup(math.sin(t),.55)*sup(math.sin(a),.6)*s*.8,sup(math.cos(t),.6)*s*.6),48,24); o.location=p; o.rotation_euler=r; add_mat(o,Mat('choc',Base_Color=(.045,.014,.006),Roughness=.28,Coat_Weight=.3)); return o
def cookie():
    def fn(t,a):
        r=math.sin(t)**.55; n=noise.noise(Vector((math.cos(a)*1.2,math.sin(a)*1.2,3))); x,y=math.cos(a)*r*(1+n*.06),math.sin(a)*r*(1+n*.06)
        q=Vector((x*3.2,y*3.2,0)); rid=noise.voronoi(q)[0]; cr=max(0,1-(rid[1]-rid[0])*7)*(.055 if t<1.5 else 0)*r; z=math.cos(t)*.24*(1-.25*r**4)+noise.noise(q*.9)*.055-cr; return (x,y,z)
    add_mat(blob('ck',fn,420,220),baked([(.32,(.33,.125,.030)),(.5,(.55,.27,.085)),(.7,(.72,.44,.18))],6,.7,.7)); random.seed(4)
    for i in range(19): a=random.random()*6.28; r=math.sqrt(random.random())*.8; chip((math.cos(a)*r,math.sin(a)*r,.21+random.random()*.05),random.uniform(.07,.13),(random.random()-.5,random.random()-.5,a))
def brownie():
    def fn(t,a):
        x,y,z=sup(math.sin(t),.22)*sup(math.cos(a),.22)*.95,sup(math.sin(t),.22)*sup(math.sin(a),.22)*.95,sup(math.cos(t),.22)*.42; q=Vector((x,y,z)); n=noise.noise(q*3)*.03+noise.noise(q*9)*.018
        if z>.36: rid=noise.voronoi(Vector((x*2.4,y*2.4,1)))[0]; n+=.02-max(0,1-(rid[1]-rid[0])*9)*.07
        return tuple(q*(1+n))
    o=blob('br',fn,420,260); m=baked([(.32,(.022,.006,.003)),(.5,(.060,.019,.008)),(.72,(.13,.046,.018))],7,.62,1.); c=m.coord(); z=m.node('SeparateXYZ',Vector=c).outputs[2]; t=m.ramp(z,[(.33,0.),(.385,1.)]); src=m.b.inputs['Base Color'].links[0].from_socket
    m.to(Base_Color=m.mix(t,src,m.ramp(m.noise(4,8,.6,c),[(.3,(.13,.05,.022)),(.7,(.30,.14,.065))])),Roughness=m.mix(t,(.8,.8,.8),(.3,.3,.3))); add_mat(o,m)
def bun():
    v=[];f=[];N=900;M=36
    for i in range(N+1):
        s=i/N; a=s*math.tau*2.9; R=.10+.80*s; r=.215*(1-.25*(1-s))*min(1,(1-s)*30+.05)*min(1,s*30+.05); h=.20+.36*(1-s)
        for j in range(M): b=math.tau*j/M; q=Vector((math.cos(a)*(R+math.cos(b)*r),math.sin(a)*(R+math.cos(b)*r),h+math.sin(b)*r*1.35)); q+=Vector((0,0,1))*noise.noise(q*3)*.04; v.append(q[:])
    for i in range(N):
        for j in range(M): a=i*M+j;b=i*M+(j+1)%M; f.append((a,b,b+M,a+M))
    o=mesh('bun',v,f); m=baked([(.32,(.30,.10,.022)),(.52,(.56,.25,.065)),(.72,(.78,.47,.17))],3.5,.4,.35,coat=.7); add_mat(o,m)
    core=blob('core',lambda t,a:(math.sin(t)*math.cos(a)*.9,math.sin(t)*math.sin(a)*.9,.16+math.cos(t)*(.20)),120,60); add_mat(core,Mat('spice',Base_Color=(.09,.032,.012),Roughness=.6)); random.seed(2)
    for i in range(85): a=random.random()*6.28; r=math.sqrt(random.random())*.8; g=blob('s',lambda t,b:(math.sin(t)*math.cos(b)*.021,math.sin(t)*math.sin(b)*.021,math.cos(t)*.018),12,8); g.location=(math.cos(a)*r,math.sin(a)*r,.50+.36*(1-r)*.95); add_mat(g,sug)
def loaf():
    def fn(t,a):
        x=sup(math.cos(t),.5)*1.05; q=math.sin(t)**.45; y=sup(math.cos(a),.75)*q*.6; z=sup(math.sin(a),.65)*q; z=z*(.62 if z>0 else .38); p=Vector((x,y,z)); n=noise.noise(p*2.4)*.05+noise.noise(p*8)*.016
        if z>.2: g=abs(y-math.sin(x*4)*.05+noise.noise(Vector((x*5,0,0)))*.05); n-=math.exp(-(g/.07)**2)*.16*(1-min(1,abs(x)/1.05)**4); n+=math.exp(-((g-.14)/.06)**2)*.05
        return tuple(p*(1+n))
    add_mat(blob('lf',fn,420,260),baked([(.32,(.12,.036,.010)),(.52,(.29,.105,.028)),(.74,(.52,.25,.08))],5,.6,.8,coat=.15)); random.seed(7)
    for i in range(15): x=random.uniform(-.8,.8); y=random.uniform(-.28,.28); o=blob('w',lambda t,a:tuple(Vector((math.sin(t)*math.cos(a)*.1,math.sin(t)*math.sin(a)*.075,math.cos(t)*.055))*(1+.35*noise.noise(Vector((t*3,a*2,i))))),50,26); o.location=(x,y,.61-abs(y)*.32); o.rotation_euler=(random.random(),0,random.random()*3); add_mat(o,wal)
