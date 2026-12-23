from lib import *; import glass,json; from bpy_extras.object_utils import world_to_camera_view as wv
s=reset(560); c=glass.cam(); bpy.context.view_layer.update(); P=lambda x,y,z:wv(s,c,Vector((x,y,z)))
L=[]
for i in range(11):
    z=glass.Z0+(glass.Z1-glass.Z0)*i/10; r=glass.ri(z); f=1-P(0,-r,z).y; b=1-P(0,r,z).y; L.append([round(f,4),round((f+b)/2,4),round(P(r,0,z).x-.5,4)])
r=glass.ri(1.0); open('../../assets/js/glassmap.js','w').write('// Where the liquid sits inside the rendered glass (written by the render script).\nexport const MAP = '+json.dumps({'w':.62,'levels':L,'ice':round(1-P(0,0,1.0).y,4),'iceW':round(P(r,0,1.).x-.5,4)})+';\n')
