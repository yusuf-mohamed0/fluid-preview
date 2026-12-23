from lib import *
def smooth(pts,n=90):
    out=[]
    for i in range(len(pts)-1):
        p0,p1,p2,p3=[Vector((*pts[max(0,min(len(pts)-1,k))],0)) for k in (i-1,i,i+1,i+2)]
        m=max(2,n//(len(pts)-1))
        for s in range(m):
            t=s/m; q=.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3); out.append((max(q.x,0),q.y))
    return out+[pts[-1]]
LOBES=8
def wave(z,a): # soft ripples that twist as they climb and fade at lip and foot
    k=max(0,min(1,(z+.02)/.35))*max(0,min(1,(1.52-z)/.42)); k=k*k*(3-2*k); return math.sin(a*LOBES+z*1.9)*.062*k
OUT=[(0,.05),(.30,.05),(.36,.0),(.43,.0),(.455,.05),(.47,.10),(.62,.22),(.80,.52),(.86,.88),(.875,1.25),(.905,1.50),(.915,1.575)]
IN=[(.905,1.61),(.880,1.615),(.855,1.585),(.835,1.46),(.812,1.15),(.785,.80),(.70,.45),(.48,.24),(0,.19)]
def finjan():
    o=smooth(OUT,150); i=smooth([OUT[-1]]+IN,120)[1:]; no=len(o)
    b=lathe('cup',o+i,360,lambda r,z,a,j:(r*(1+wave(z,a)*(1 if j<no else .25)) if r>.3 else r,z)); return b
def ceramic(glaze=(.80,.70,.55),dark=(.62,.43,.25)):
    m=Mat('ceramic'); c=m.coord(); sx=m.node('SeparateXYZ',Vector=c); z=sx.outputs[2]
    # glaze line runs in drips; raw speckled clay below
    ang=m.math('ARCTAN2',sx.outputs[1],sx.outputs[0]); drip=m.math('ADD',m.math('MULTIPLY',m.math('SINE',m.math('MULTIPLY',ang,5.0)),.055),m.math('ADD',m.math('MULTIPLY',m.math('SINE',m.math('ADD',m.math('MULTIPLY',ang,8.0),1.3)),.04),m.math('MULTIPLY',m.noise(2.2,2,.5,c),.18)))
    edge=m.math('SUBTRACT',z,m.math('ADD',drip,.36)); g=m.ramp(m.math('ADD',m.math('MULTIPLY',edge,14.),.5),[(.0,0.),(1.,1.)])
    n1=m.noise(2.2,7,.55,c,.4); n2=m.noise(95,3,.6,c); vo=m.node('TexVoronoi',Scale=30.,Vector=c).outputs[0]; dots=m.ramp(m.math('ADD',vo,m.math('MULTIPLY',m.noise(9,2,.5,c),.34)),[(.24,1.),(.29,0.)])
    vo2=m.node('TexVoronoi',Scale=62.,Vector=c).outputs[0]; dots2=m.ramp(m.math('ADD',vo2,m.math('MULTIPLY',m.noise(14,2,.5,c),.4)),[(.25,1.),(.30,0.)])
    spk=m.math('MAXIMUM',dots,m.math('MULTIPLY',dots2,.8))
    clay=m.mix(m.math('MULTIPLY',spk,.85),m.ramp(m.noise(14,8,.7,c),[(.3,(.30,.115,.050)),(.7,(.47,.20,.095))]),(.07,.03,.015))
    gz=m.ramp(m.math('ADD',n1,m.math('MULTIPLY',m.math('SUBTRACT',1.5,z),.13)),[(.34,(.86,.79,.67)),(.56,glaze),(.78,dark)])
    groove=m.math('SINE',m.math('ADD',m.math('MULTIPLY',ang,8.0),m.math('MULTIPLY',z,1.9))); pool=m.ramp(m.math('ADD',m.math('MULTIPLY',groove,-.5),m.math('ADD',.42,m.math('MULTIPLY',m.noise(5,5,.6,c),.16))),[(.55,0.),(1.,.6)]); gz=m.mix(pool,gz,(.55,.34,.17))
    # glaze breaks thin and brown on the lip
    lip=m.ramp(m.math('ADD',z,m.math('MULTIPLY',m.noise(8,4,.6,c),.05)),[(.0,0.),(1.,0.)]); lipf=m.math('MULTIPLY',m.math('SUBTRACT',m.math('ADD',z,m.math('MULTIPLY',m.noise(8,4,.6,c),.06)),1.605),30.,True)
    gz=m.mix(m.math('MULTIPLY',spk,.6),gz,(.09,.03,.05)); gz=m.mix(m.math('MULTIPLY',lipf,.85),gz,(.33,.15,.06))
    m.to(Base_Color=m.mix(g,clay,gz),Roughness=m.mix(g,(.82,.82,.82),m.ramp(n1,[(.3,.10),(.8,.22)])),Coat_Weight=m.math('MULTIPLY',g,.8),Coat_Roughness=.05)
    h=m.math('ADD',m.math('MULTIPLY',g,1.1),m.math('ADD',m.math('MULTIPLY',m.noise(60,6,.7,c),m.math('SUBTRACT',.34,m.math('MULTIPLY',g,.31))),m.math('MULTIPLY',n1,.10)))
    m.to(Normal=m.bump(h,.55,.03)); return m
def coffee(level=1.34,r=.832):
    n=220; prof=[(r*k/60,level+(.022*math.exp(-(r-r*k/60)/.022))) for k in range(61)]; o=lathe('coffee',prof,n)
    m=Mat('crema'); c=m.coord(); d=m.node('VectorMath',{'operation':'LENGTH'},Vector=c)
    sw=m.noise(3.1,9,.62,c,2.6); sw2=m.noise(8,8,.65,c,1.4)
    f=m.math('ADD',m.math('MULTIPLY',sw,.7),m.math('MULTIPLY',sw2,.3)); col=m.ramp(f,[(.30,(.035,.009,.002)),(.45,(.125,.040,.008)),(.57,(.29,.110,.022)),(.72,(.50,.235,.06))])
    b=m.node('TexVoronoi',Scale=48.,Vector=c); bub=m.ramp(m.math('ADD',b.outputs[0],m.math('MULTIPLY',m.noise(7,3,.5,c),.55)),[(.36,1.),(.42,0.)]); b2=m.ramp(m.node('TexVoronoi',Scale=120.,Vector=c).outputs[0],[(.18,1.),(.35,0.)])
    col=m.mix(m.math('MULTIPLY',b2,.22),col,(.74,.47,.21)); col=m.mix(m.math('MULTIPLY',bub,.45),col,(.12,.04,.012))
    sx=m.node('SeparateXYZ',Vector=c); rad=m.math('SQRT',m.math('ADD',m.math('MULTIPLY',sx.outputs[0],sx.outputs[0]),m.math('MULTIPLY',sx.outputs[1],sx.outputs[1])))
    col=m.mix(m.ramp(rad,[(.74,0.),(.83,.75)]),col,(.10,.030,.008))
    m.to(Base_Color=col,Normal=m.bump(m.math('ADD',m.math('MULTIPLY',b2,.5),m.math('MULTIPLY',sw2,.4)),.25,.012)); m.set(Roughness=.2,Coat_Weight=.5,Coat_Roughness=.06,Subsurface_Weight=.12,Subsurface_Scale=.04); add_mat(o,m); return o
def studio():
    area((-3.5,-3,4.5),2.6,330,(1,.97,.93),(0,0,.8)); area((4.2,-1.2,2.4),1.4,150,(1,.90,.80),(0,0,.8),3.5); area((1.5,4,3.5),2.5,260,(.93,.92,1),(0,0,.9)); area((-1,1,6),1.6,90,(1,1,1),(0,0,1))
