import sys,json,os; from lib import *; import glass,goods,cup
D=json.load(open('d.json')); w=sys.argv[-1]; go=lambda p:(os.path.exists(p) or render(p))
def ices(top):
    for i in range(3): glass.cube((-.34+i*.33,-.14+.24*(i%2),top+.02),(.4*i+.3,.5-.3*i,i*.9))
if w=='drinks':
    for d in D['DRINKS']:
        s=reset(560,56); glass.tumbler(); top=glass.liquid([l for l in d['l'] if l[0]!='ice'])
        if any(l[0]=='ice' for l in d['l']): ices(top)
        glass.lights(); glass.cam(); go(f"fin/drink_{d['id']}.png")
elif w=='ing':
    for k in list(D['ING'])+['empty','cubes']:
        if k=='ice': continue
        s=reset(560,56)
        if k=='cubes': ices(1.); 
        else:
            glass.tumbler()
            if k!='empty': glass.liquid([(k,100)])
        glass.lights(); glass.cam(); go(f'fin/ing_{k}.png')
elif w=='goods':
    for b in D['BEANS']:
        s=reset(680,52); goods.label('l.png',b['n'],b['c'],b['i'],b['notes'],b['o'],b['r']); goods.bag('l.png',b['i']); goods.baglights(); product(-.1); camera((-.9,-4.6,1.5),(0,0,.69),88); go(f"fin/bag_{b['id']}.png")
    for n in ('cookie','brownie','bun'):
        s=reset(460,52); goods.sug=Mat('sug',Base_Color=(.95,.93,.88),Roughness=.3,Subsurface_Weight=.3); getattr(goods,n)(); area((-3,-2.5,4),1.6,260,(1,.97,.93)); area((3.5,1,2.2),1.2,130,(1,.92,.84)); area((0,3.6,3),2,150); camera((0,-5,4.2),(0,0,.08),84); go(f'fin/bite_{n}.png')
else:
    s=reset(700,36); s.render.use_persistent_data=True; c=cup.finjan(); add_mat(c,cup.ceramic()); k=cup.coffee(); cup.studio(); s.view_settings.exposure=.15
    cam=camera((0,-6,2),(0,0,.8),82)
    for i in (int(x) for x in sys.argv[-2].split(',')) if len(sys.argv)>2 else range(40):
        t=i/39; e=math.radians(13+59*(t*t*(3-2*t))); loc=Vector((0,-math.cos(e)*6.8,.82+math.sin(e)*6.8)); cam.location=loc; cam.rotation_euler=(Vector((0,0,.82))-loc).to_track_quat('-Z','Y').to_euler(); c.rotation_euler=k.rotation_euler=(0,0,t*2.4); go(f'fin/cup_{i:02d}.png')
