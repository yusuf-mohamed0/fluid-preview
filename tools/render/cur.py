from beans import *
from PIL import Image, ImageFilter
import os
tone=((.050,.017,.0065),(.165,.064,.022),(.285,.125,.048))
for i,(sd,rot,green) in enumerate((( 1,(.45,.1,.75),0),(2,(.5,-.2,-.6),0),(1,(.3,.3,-1.2),0),(2,(.4,.1,.5),1))):
    s=reset(300,48); b=bean(sd); add_mat(b,bean_mat(tone if not green else ((.10,.16,.03),(.24,.33,.07),(.40,.50,.14)))); b.rotation_euler=rot
    area((-3,-3,5),2,330); area((4,-1,2),1.5,110,(1,.9,.8)); area((0,4,3),2,200); camera((0,-1.2,7),(0,0,0),110); render(f'out/sp{i}.png')
O='/home/user/fluid-preview/assets/3d/'
def fit(im,n,pad=1.04):
    x0,y0,x1,y1=im.getchannel('A').point(lambda v:255*(v>20)).getbbox(); z=max(x1-x0,y1-y0)*pad; c,d=(x0+x1)/2,(y0+y1)/2; return im.crop((int(c-z/2),int(d-z/2),int(c+z/2),int(d+z/2))).resize((n,n),Image.LANCZOS)
sheet=Image.new('RGBA',(640,160))
for i in range(4): sheet.paste(fit(Image.open(f'out/sp{i}.png').convert('RGBA'),160),(160*i,0))
sheet.save(O+'beans-sprite.webp',quality=88)
def cursor(im,name):
    big=Image.new('RGBA',(320,320)); q=fit(im,280); big.paste(q,(20,20)); a=big.getchannel('A').filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(2)); o=Image.new('RGBA',big.size,(255,246,230,255)); o.putalpha(a); o.alpha_composite(big)
    for n,t in((40,''),(80,'@2x')): o.resize((n,n),Image.LANCZOS).save(f'{O}{name}{t}.png')
cursor(Image.open('out/sp0.png').convert('RGBA'),'cursor-bean'); cursor(Image.open('fin/cup_39.png').convert('RGBA'),'cursor-cup')
