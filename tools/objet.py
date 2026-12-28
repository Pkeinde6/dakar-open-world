# npz -> .bin (position, normale, couleur prise dans l'image, index). Usage : objet.py x.npz image sortie hauteur [objets] 
import sys,numpy as np,os
from PIL import Image
z=np.load(sys.argv[1]);im=np.asarray(Image.open(sys.argv[2]).convert('RGB'));h=float(sys.argv[4]);ks=[int(k) for k in sys.argv[5].split(',')] if len(sys.argv)>5 else None
P,N,U,F,O=(z[k] for k in 'PNUFO')
if ks is not None: s=np.isin(O,ks);ix=np.cumsum(s)-1;F=ix[F[s[F[:,0]]]];P,N,U=P[s],N[s],U[s]
U=U%1;C=im[np.minimum((U[:,1]*im.shape[0]).astype(int),im.shape[0]-1),np.minimum((U[:,0]*im.shape[1]).astype(int),im.shape[1]-1)]/255.;C=np.where(C<=.04045,C/12.92,((C+.055)/1.055)**2.4)
P=P-[(P[:,0].min()+P[:,0].max())/2,P[:,1].min(),(P[:,2].min()+P[:,2].max())/2];P*=h/P[:,1].max();n=len(P);pad=b'\0'*((-n*3)%4)
open(sys.argv[3],'wb').write(np.array([n,len(F)],'<u4').tobytes()+P.astype('<f4').tobytes()+(N*127).astype('i1').tobytes()+pad+(C*255).astype('u1').tobytes()+pad+F.astype('<u4').tobytes());print(sys.argv[3],n,len(F),os.path.getsize(sys.argv[3])//1024,'Ko',P.min(0).round(2),P.max(0).round(2),C.mean(0).round(2))
