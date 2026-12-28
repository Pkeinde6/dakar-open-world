# python -I tools/relief.py altitudes.tif carte.json relief.bin.gz [apercu.png]
# Altitudes : Copernicus DEM GLO-30 (ESA / Airbus), tuile N14 W018. Le satellite mesure les toits : on retire immeubles et
# arbres, on met la mer du jeu a zero, puis on aplatit chaque rue dans sa largeur (la pente reste dans sa longueur).
# Sortie : 6 int32 (x0, z0, pas, nx, nz, 0) puis nx*nz uint16 en centimetres, chaque ligne codee en differences.
import sys,json,gzip,numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw
Image.MAX_IMAGE_PIXELS=None
C=json.load(open(sys.argv[2]));o=C['origine'];KX=111320*np.cos(np.radians(o[0]));KZ=110540;K=3600
a=np.asarray(Image.open(sys.argv[1]),dtype='f4');j0=int(.20*K);j1=int(.38*K);i0=int(.42*K);i1=int(.63*K);z=a[j0:j1,i0:i1]
PAS=20;X0=-9200;Z0=-13400;NX=783;NZ=861;gx=X0+np.arange(NX)*PAS;gz=Z0+np.arange(NZ)*PAS
J=(15-(o[0]-gz/KZ))*K-j0-.5;I=(o[1]+gx/KX+18)*K-i0-.5;GR=np.meshgrid(J,I,indexing='ij')
print('bords',J.min(),J.max(),z.shape[0],I.min(),I.max(),z.shape[1])
w=(z>.05).astype('f4');g=lambda q,s:nd.gaussian_filter(q*w,s)/np.maximum(nd.gaussian_filter(w,s),1e-3)
p=nd.percentile_filter(z,20,size=5);op=nd.grey_opening(nd.gaussian_filter(p,.7),size=(5,5));sol=g(op,2.)
col=nd.gaussian_filter(z,1.);haut=np.clip((nd.gaussian_filter(z,3.)-38)/14,0,1);sol=sol*(1-haut)+np.maximum(sol,col-2)*haut # vraies collines (Mamelles) : gardees
G=nd.map_coordinates(sol,GR,order=1,mode='nearest')
# mer du jeu
S=4;im=Image.new('L',(NX*S,NZ*S),0);d=ImageDraw.Draw(im);c=np.array(C['cote'],dtype='f8').reshape(-1,2);s,e=c[0],c[-1]
poly=np.vstack([c,[[e[0]-3000,30000],[-30000,30000],[-30000,-50000],[s[0],-50000]]]);px=lambda q:[(float((x-X0)/PAS*S+S/2),float((y-Z0)/PAS*S+S/2)) for x,y in q]
d.polygon(px(poly),fill=1);mer=np.asarray(im)>0;ds=nd.distance_transform_edt(~mer)[S//2::S,S//2::S]*PAS/S
ir=Image.new('L',im.size,0);dr=ImageDraw.Draw(ir)
for W,t,q in C['rues']:
    if t<=8: dr.line(px(np.array(q).reshape(-1,2)),fill=1,width=max(1,int((W+8)*S/PAS)))
rr=nd.distance_transform_edt(np.asarray(ir)==0)[S//2::S,S//2::S]*PAS/S
bande=np.clip(np.minimum(70,ds+rr-4),8,70);f=np.clip((ds-4)/bande,0,1);f=f*f*(3-2*f) # tout le talus tient entre la mer et la rue
G=np.maximum(G,0)*f;b=np.minimum(np.minimum(np.arange(NX)[None],NX-1-np.arange(NX)[None]),np.minimum(np.arange(NZ)[:,None],NZ-1-np.arange(NZ)[:,None]))*PAS;G*=np.clip(b/1000,0,1)
ech=lambda M,x,y:nd.map_coordinates(M,[(np.asarray(y)-Z0)/PAS,(np.asarray(x)-X0)/PAS],order=1,mode='nearest')
def le_long(q,pas):
    q=np.asarray(q,dtype='f8').reshape(-1,2);L=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];n=max(2,int(L[-1]/pas)+1);u=np.linspace(0,L[-1],n);return np.interp(u,L,q[:,0]),np.interp(u,L,q[:,1]),u
def travers(M):
    r=[]
    for k in C['circuits']:
        x,y,u=le_long(k['pts'],20);dx,dy=np.gradient(x),np.gradient(y);l=np.hypot(dx,dy)+1e-6;nx,ny=-dy/l,dx/l
        h=ech(M,x,y);tr=np.abs(ech(M,x+nx*7,y+ny*7)-ech(M,x-nx*7,y-ny*7))/14;lg=np.abs(np.diff(h))/20
        r.append(f"{k['id']}: {h.min():.0f}-{h.max():.0f} m, pente p95 {100*np.percentile(lg,95):.1f}% max {100*lg.max():.1f}%, devers p95 {100*np.percentile(tr,95):.1f}% max {100*tr.max():.1f}%")
    return '\n'.join(r)
print('avant\n'+travers(G))
# pente des rues bornee (7 % pour les grandes) : on creuse la butte, comme une vraie tranchee
R=np.zeros(G.shape,bool)
for W,t,q in C['rues']:
    if t>4: continue
    x,y,u=le_long(q,10);ci=np.round((x-X0)/PAS).astype(int);cj=np.round((y-Z0)/PAS).astype(int);m=(ci>0)&(cj>0)&(ci<NX-1)&(cj<NZ-1);R[cj[m],ci[m]]=1
H=np.where(R,G,1e9)
for k in range(45):
    for a,b in ((0,1),(1,0),(1,1),(1,-1)):
        l=.06*PAS*np.hypot(a,b)
        for sg in (1,-1): H=np.where(R,np.minimum(H,np.roll(H,(sg*a,sg*b),(0,1))+l),1e9)
bas=np.where(R,H,G);bx=nd.minimum_filter(np.where(R,H,1e9),3);dd=nd.distance_transform_edt(~R,return_distances=False,return_indices=True);G=np.where(R,H,np.minimum(G,H[dd[0],dd[1]]+.45*nd.distance_transform_edt(~R)*PAS+1))
for tour in range(3): # rues aplaties en travers, profil lisse en long
    N=np.zeros_like(G);Dn=np.zeros_like(G)
    for W,t,q in C['rues']:
        if t>8: continue
        x,y,u=le_long(q,10);m=(x>X0+60)&(x<gx[-1]-60)&(y>Z0+60)&(y<gz[-1]-60)
        if not m.any(): continue
        h=nd.gaussian_filter1d(ech(G,x,y),9 if t<=3 else 3,mode="nearest");r=W/2+13;poids=3. if t<=4 else 1.;x,y,h=x[m],y[m],h[m]
        ci=np.round((x-X0)/PAS).astype(int);cj=np.round((y-Z0)/PAS).astype(int)
        for aa in (-1,0,1):
            for bb in (-1,0,1):
                d2=(X0+(ci+aa)*PAS-x)**2+(Z0+(cj+bb)*PAS-y)**2;k=poids*np.exp(-d2/(r*r)*1.6);np.add.at(N,(cj+bb,ci+aa),k*h);np.add.at(Dn,(cj+bb,ci+aa),k)
    al=np.clip(Dn/.5,0,1);G=G*(1-al)+al*N/np.maximum(Dn,1e-6);G[ds<=0]=0
# les deux Mamelles : pentes et sommets rendus aux altitudes mesurees, avec un replat pour la statue et pour le phare
XX,ZZ=np.meshgrid(gx,gz);vrai=nd.map_coordinates(nd.gaussian_filter(z,.5),GR,order=1,mode='nearest')*np.clip(ds/30,0,1);dr2=nd.distance_transform_edt(~R)*PAS
for cx,cz,top,plat in ((-5919,-5764,97,26),(-6661,-5945,104,24)):
    dd2=np.hypot(XX-cx,ZZ-cz);w2=np.clip((360-dd2)/120,0,1)*np.clip((rr-14)/34,0,1);G=G*(1-w2)+np.maximum(G,vrai)*w2
    q2=np.clip((plat+46-dd2)/46,0,1);q2=q2*q2*(3-2*q2);G=G*(1-q2)+np.maximum(G,top)*q2;G=np.where(dd2<plat,top,G)
G[ds<=0]=0
print('apres\n'+travers(G))
Q=(np.clip(G,0,600)*100).round().astype('<u2');dl=Q.copy();dl[:,1:]=Q[:,1:]-Q[:,:-1]
open(sys.argv[3],'wb').write(gzip.compress(np.array([X0,Z0,PAS,NX,NZ,0],'<i4').tobytes()+dl.tobytes(),9));import os;print('max',G.max(),os.path.getsize(sys.argv[3])//1024,'Ko')
if len(sys.argv)>4:
    gy,gxx=np.gradient(G,PAS);sh=np.clip(.75+(gxx+gy)*5,0,1.3);t=np.clip(G/60,0,1);c3=np.stack([t*170+70,t*90+110,90-t*30],-1)*sh[...,None];c3[ds<=0]=(25,60,95);Image.fromarray(np.clip(c3,0,255).astype('u1')).save(sys.argv[4])
