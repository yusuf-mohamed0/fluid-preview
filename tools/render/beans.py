from lib import *
def bean(seed=0,seg=192):
    random.seed(seed); off=Vector((seed*7.3,seed*3.1,1)); rings=seg//2; v=[];f=[]
    wid=.67+random.uniform(-.04,.05); hi=.50+random.uniform(-.03,.04); bend=random.uniform(.05,.12)*random.choice((-1,1)); tap=random.uniform(-.09,.09)
    for i in range(rings+1):
        th=math.pi*i/rings
        for j in range(seg):
            ph=math.tau*j/seg; p=Vector((math.sin(th)*math.cos(ph),math.cos(th),math.sin(th)*math.sin(ph)))
            x,y,z=p.x*wid*(1+tap*p.y),p.y,p.z*hi
            top=max(0,p.z)
            if z>0: z*=.62*(1-.12*(p.x**2))  # flat side
            line=math.sin(y*2.7)*bend+math.sin(y*5+seed)*.018; dx=x-line; w=.035+.022*(1-abs(y))
            lips=math.exp(-((abs(dx)-.115)/.07)**2)*.045*(1-y**4)
            cut=math.exp(-(dx/w)**2)*.23*max(0,1-abs(y)**5)
            if p.z>0: z+=(lips-cut)*min(1,top*3.5)
            q=Vector((x,y,z)); n=noise.noise(q*1.5+off)*.030+noise.noise(q*4+off)*.0045+noise.noise(Vector((x*22,y*6,z*22))+off)*.0035
            q+=p*n; v.append(q[:])
    for i in range(rings):
        for j in range(seg): a=i*seg+j; b=i*seg+(j+1)%seg; f.append((a,b,b+seg,a+seg))
    o=mesh('bean%d'%seed,v,f)
    # crease mask as a colour attribute
    at=o.data.color_attributes.new('crease','FLOAT_COLOR','POINT')
    for k,p in enumerate(o.data.vertices):
        x,y,z=p.co; line=math.sin(y*2.7)*bend+math.sin(y*5+seed)*.018; c=math.exp(-((x-line)/.05)**2)*(1 if z>0 else 0)*max(0,1-abs(y)**6); at.data[k].color=(c,c,c,1)
    return o
def bean_mat(tone=((.030,.0095,.0035),(.115,.042,.014),(.21,.088,.032))):
    m=Mat('bean'); c=m.coord(); big=m.noise(2.6,5,.6,c); fine=m.noise(26,8,.7,c)
    st=m.node('Mapping',Vector=c); st.inputs['Scale'].default_value=(34,7,34); streak=m.noise(1,6,.65,st.outputs[0])
    f=m.math('ADD',m.math('MULTIPLY',big,.62),m.math('ADD',m.math('MULTIPLY',streak,.28),m.math('MULTIPLY',fine,.14)))
    col=m.ramp(f,[(.34,tone[0]),(.52,tone[1]),(.72,tone[2])])
    cr=m.node('Attribute',{'attribute_name':'crease'}).outputs[0]; chaff=m.ramp(m.math('MULTIPLY',cr,m.math('ADD',m.math('MULTIPLY',streak,.9),.42)),[(.35,0.),(.8,.62)])
    col=m.mix(chaff,col,(.40,.235,.115))
    pores=m.ramp(m.noise(70,3,.5,c),[(.30,0.),(.42,1.)])
    h=m.math('ADD',m.math('MULTIPLY',streak,.7),m.math('ADD',m.math('MULTIPLY',fine,.5),m.math('MULTIPLY',pores,.35)))
    rough=m.ramp(f,[(.3,.30),(.7,.52)])
    m.to(Base_Color=col,Roughness=rough,Normal=m.bump(h,.55,.022),Coat_Weight=.22,Coat_Roughness=.28,Specular_IOR_Level=.5); return m
