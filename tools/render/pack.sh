# turns finished renders into web images; safe to run repeatedly
cd "$(dirname "$0")"; O=$(cd ../../assets/3d && pwd); mkdir -p $O/{ing,drinks,bags,bites,cup}
python - <<'P'
from PIL import Image; import glob,os,shutil
O='../../assets/3d'
def out(im,p,q=84): im.save(p,'WEBP',quality=q,method=5)
for n in (1,2):
    for k,q in(('col',86),('nrm',88),('rgh',80)):
        im=Image.open(f'fin/bean{n}_{k}.png').convert('RGB')
        if k=='col':
            ao=Image.open(f'fin/bean{n}_ao.png').convert('L').point(lambda v:int(70+185*min(1,v/235))); im=Image.composite(im,Image.new('RGB',im.size,(18,7,3)),ao)
        out(im,f'{O}/bean{n}_{k}.webp',q)
    for t in('hi','lo'): shutil.copy(f'fin/bean{n}_{t}.json',f'{O}/bean{n}_{t}.json')
for f in glob.glob('fin/*.png'):
    b=os.path.basename(f)[:-4]
    try: im=Image.open(f).convert('RGBA')
    except Exception: continue
    k,_,r=b.partition('_'); w,h=im.size
    if k=='ing': out(im,f'{O}/ing/{r}.webp')
    if k=='drink': out(im.crop((int(w*.17),int(h*.05),int(w*.83),int(h*.93))).resize((420,560)),f'{O}/drinks/{r}.webp')
    if k=='bag':
        x0,y0,x1,y1=im.getchannel('A').point(lambda v:255*(v>20)).getbbox(); c=(x0+x1)/2; hh=(y1-y0)*1.03; ww=hh*520/680; m=(y0+y1)/2; out(im.crop((int(c-ww/2),int(m-hh/2),int(c+ww/2),int(m+hh/2))).resize((520,680)),f'{O}/bags/{r}.webp')
    if k=='bite':
        x0,y0,x1,y1=im.getchannel('A').point(lambda v:255*(v>20)).getbbox(); s=max(x1-x0,y1-y0)*1.04; cx,cy=(x0+x1)/2,(y0+y1)/2; out(im.crop((int(cx-s/2),int(cy-s/2),int(cx+s/2),int(cy+s/2))).resize((460,460)),f'{O}/bites/{r}.webp')
    if k=='cup':
        out(im,f'{O}/cup/{r}.webp',80)
        if r=='16':
            x0,y0,x1,y1=im.getchannel('A').point(lambda v:255*(v>20)).getbbox(); ww=(x1-x0)*1.16; hh=ww*4/3; cx=(x0+x1)/2; by=y1+ww*.09; q=Image.new('RGBA',(int(ww),int(hh))); q.alpha_composite(im.crop((int(cx-ww/2),y0,int(cx-ww/2)+int(ww),y1)),(0,int(hh-ww*.09)-(y1-y0))); out(q.resize((420,560)),f'{O}/cup-top.webp')
        if r=='05':
            x0,y0,x1,y1=im.getchannel('A').point(lambda v:255*(v>20)).getbbox(); s=max(x1-x0,y1-y0)*1.04; cx,cy=(x0+x1)/2,(y0+y1)/2; q=im.crop((int(cx-s/2),int(cy-s/2),int(cx+s/2),int(cy+s/2))); out(q.resize((600,600)),f'{O}/cup-side.webp'); out(q.resize((200,200)),f'{O}/cup-small.webp')
P
du -sh $O; find $O -type f | wc -l
