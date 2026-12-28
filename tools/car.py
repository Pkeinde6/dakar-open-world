import sys,json,struct,io,numpy as np
from PIL import Image,ImageDraw,ImageFont
sys.stdout.reconfigure(encoding='utf-8');z=np.load(sys.argv[1]);P,N,C,F,O,nom=z['P'],z['N'],z['C'],z['F'],z['O'],z['nom']
for k,n in enumerate(nom):
    if any(s in n.lower() for s in('fares','echelle','bagages','glass','bois','porte')): q=P[O==k];print(k,n,q.min(0).round(2),q.max(0).round(2))
M=[];J=[];B=b''
A=[];V=[];IM=[];TX=[]
def buf(a,t,ty,tgt=None,mm=False):
    global B
    B+=b'\0'*(-len(B)%4);V.append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes));B+=a.tobytes();d=dict(bufferView=len(V)-1,componentType=t,count=len(a),type=ty)
    if mm:d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
    A.append(d);return len(A)-1
REC={(.54,.55,0):('jaune',[.86,.55,.03],.38,0),(.17,.13,.8):('bleu',[.03,.09,.36],.38,0),(.8,.8,.8):('blanc',[.86,.86,.82],.42,0),(.02,.02,.02):('noir',[.02,.02,.02],.85,0),(.8,.21,.07):('rouge',[.6,.06,.03],.5,0),(.07,.02,.01):('sol',[.07,.03,.02],.9,0)}
# porte arriere droite ouverte : remplacee par le miroir de la gauche, fermee
kp=[k for k,n in enumerate(nom) if 'porte 2' in n];ks=[k for k,n in enumerate(nom) if 'porte 1' in n or 'glass' in n.lower()];g=~np.isin(O,kp);ix=np.cumsum(g)-1;F=ix[F[g[F[:,0]]]];P,N,C,O=P[g],N[g],C[g],O[g];n0=len(P);m=np.isin(O,ks);iy=np.cumsum(m)-1+n0;f2=iy[F[m[F[:,0]]]][:,::-1]
P=np.r_[P,P[m]*[-1,1,1]+[.39,0,0]];N=np.r_[N,N[m]*[-1,1,1]];C=np.r_[C,C[m]];O=np.r_[O,O[m]];F=np.r_[F,f2]
cl=[tuple(c) for c in C.round(2)];prims=[]
def prim(P,N,U,F,m): prims.append(dict(attributes=dict(POSITION=buf(P.astype('<f4'),5126,'VEC3',mm=True),NORMAL=buf(N.astype('<f4'),5126,'VEC3'),TEXCOORD_0=buf(U.astype('<f4'),5126,'VEC2')),indices=buf(F.reshape(-1).astype('<u4'),5125,'SCALAR'),material=m))
L=[]
for k,n in enumerate(nom):
    w=n.lower();i=np.where(O==k)[0];c=cl[i[0]] if len(i) else (0,0,0)
    if 'jante' in w or 'cercle' in w: r=('chrome',[.75,.75,.76],.28,.9)
    elif 'glass' in w: r=('vitre',[.05,.07,.08],.08,.2)
    elif 'fares' in w and c==(1,1,1): r=('phare',[.95,.93,.85],.15,.1)
    elif 'bois' in w: r=('boiserie',[.62,.28,.08],.7,0)
    elif c==(1,1,1): r=('pare',[.8,.8,.78],.35,.6)
    else: r=min(REC.items(),key=lambda e:sum((a-b)**2 for a,b in zip(e[0],c)))[1]
    L.append(r)
for r in {x[0]:x for k,x in enumerate(L) if (O==k).any()}.values():
    ks=[k for k,x in enumerate(L) if x[0]==r[0]];s=np.isin(O,ks);ix=np.cumsum(s)-1;f=ix[F[s[F[:,0]]]];M.append(dict(name=r[0],pbrMetallicRoughness=dict(baseColorFactor=r[1]+[1],roughnessFactor=r[2],metallicFactor=r[3])));prim(P[s],N[s],np.zeros((s.sum(),2)),f,len(M)-1)
# bandeaux peints a la main, comme sur les vrais cars
W,H=2048,150;im=Image.new('RGB',(W,H),(238,178,20));d=ImageDraw.Draw(im);d.rectangle((0,0,W,9),fill=(190,30,22));d.rectangle((0,H-9,W,H),fill=(190,30,22));ft=ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf',92);t='ALHAMDOULILAH';w=d.textlength(t,font=ft)
for x0 in(300,300+w+260):
    d.text((x0+4,18),t,font=ft,fill=(255,250,235));d.text((x0,14),t,font=ft,fill=(24,40,130))
def fleur(x,y,r):
    for k in range(8):
        a=k*np.pi/4;d.ellipse((x+np.cos(a)*r-r*.55,y+np.sin(a)*r-r*.55,x+np.cos(a)*r+r*.55,y+np.sin(a)*r+r*.55),fill=(200,34,28) if k%2 else (255,248,230))
    d.ellipse((x-r*.6,y-r*.6,x+r*.6,y+r*.6),fill=(30,120,60))
for x in(80,205,300+w+130,W-100): fleur(x,H/2,34)
o=io.BytesIO();im.save(o,'JPEG',quality=86);b=np.frombuffer(o.getvalue(),'u1');B+=b'\0'*(-len(B)%4);V.append(dict(buffer=0,byteOffset=len(B),byteLength=len(b)));B+=b.tobytes();M.append(dict(name='bandeau',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),roughnessFactor=.45,metallicFactor=0)))
cx=.195;y0,y1,z0,z1=[float(v) for v in sys.argv[3].split(',')];hw=float(sys.argv[4])
for s in(1,-1):
    X=cx+s*hw;a,b_=(z1,z0) if s>0 else (z0,z1);prim(np.array([[X,y0,a],[X,y0,b_],[X,y1,b_],[X,y1,a]]),np.tile([s,0,0],(4,1)),np.array([[0,1],[1,1],[1,0],[0,0]]),np.array([[0,1,2],[0,2,3]]),len(M)-1)
g=dict(asset=dict(version='2.0',copyright='Car Rapide, gamehubgamehubsenegal, Sketchfab, CC BY 4.0, modifie'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0)],meshes=[dict(primitives=prims)],materials=M,accessors=A,bufferViews=V,buffers=[dict(byteLength=len(B))],images=[dict(bufferView=len(V)-1-8 if False else [i for i,v in enumerate(V) if v['byteLength']==len(b)][0],mimeType='image/jpeg')],textures=[dict(source=0)])
j=json.dumps(g).encode();j+=b' '*(-len(j)%4);B+=b'\0'*(-len(B)%4);open(sys.argv[2],'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(B))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(B),0x004E4942)+B);print([m['name'] for m in M],len(B)//1024,'Ko')
