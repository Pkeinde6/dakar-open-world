import json,sys,numpy as np
from PIL import Image
d=sys.argv[1];j=json.load(open(d+'/scene.gltf'));B=np.fromfile(d+'/scene.bin','u1');A=j['accessors'];V=j['bufferViews'];T={5126:('f4',4),5125:('u4',4),5123:('u2',2),5121:('u1',1)};K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=A[i];v=V[a['bufferView']];t,s=T[a['componentType']];k=K[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or s*k
    b=np.lib.stride_tricks.as_strided(B[o:],shape=(a['count'],s*k),strides=(st,1)).copy();return b.reshape(-1).view(t).reshape(a['count'],k)
def mat(n):
    if 'matrix' in n: return np.array(n['matrix']).reshape(4,4).T
    M=np.eye(4);q=n.get('rotation',[0,0,0,1]);x,y,z,w=q;R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);M[:3,:3]=R*np.array(n.get('scale',[1,1,1]));M[:3,3]=n.get('translation',[0,0,0]);return M
im=None;P=[];C=[];F=[];off=0
def va(i,M):
    global off,im
    n=j['nodes'][i];M=M@mat(n)
    if 'mesh' in n:
        for p in j['meshes'][n['mesh']]['primitives']:
            m=j['materials'][p['material']]
            if m['name']!='mat0.001': continue
            if im is None: im=np.asarray(Image.open(d+'/'+j['images'][j['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['uri']).convert('RGB'))
            q=acc(p['attributes']['POSITION']);u=acc(p['attributes']['TEXCOORD_0'])%1;P.append((np.c_[q,np.ones(len(q))]@M.T)[:,:3]);C.append(im[np.minimum((u[:,1]*im.shape[0]).astype(int),im.shape[0]-1),np.minimum((u[:,0]*im.shape[1]).astype(int),im.shape[1]-1)]/255.);F.append(acc(p['indices']).reshape(-1,3).astype(int)+off);off+=len(q)
    for c in n.get('children',[]): va(c,M)
for r in j['scenes'][0]['nodes']: va(r,np.eye(4))
P=np.vstack(P);C=np.vstack(C);F=np.vstack(F);print('tri',len(F),P.min(0),P.max(0),'couleur moyenne',C.mean(0))
P=P-[(P[:,0].min()+P[:,0].max())/2,P[:,1].min(),(P[:,2].min()+P[:,2].max())/2];P*=float(sys.argv[3])/P[:,1].max()
def reduire(cell):
    k=np.floor(P/cell).astype(int);k-=k.min(0);D=k.max(0)+1;id_=k[:,0]*D[1]*D[2]+k[:,1]*D[2]+k[:,2];u,inv=np.unique(id_,return_inverse=True);n=len(u)
    a,b,c=P[F[:,0]],P[F[:,1]],P[F[:,2]];N=np.cross(b-a,c-a);ar=np.linalg.norm(N,axis=1);nn=N/np.maximum(ar,1e-12)[:,None];dd=-(nn*a).sum(1);ok=ar>1e-12
    Q=np.zeros((n,3,3));q=np.zeros((n,3));NN=np.zeros((n,3));S=np.zeros((n,3));Cc=np.zeros((n,3));cn=np.bincount(inv,minlength=n)[:,None]
    np.add.at(S,inv,P);np.add.at(Cc,inv,C);S/=cn;Cc/=cn
    for e in range(3):
        v=inv[F[ok,e]];w=ar[ok];np.add.at(Q,v,(nn[ok][:,:,None]*nn[ok][:,None,:])*w[:,None,None]);np.add.at(q,v,nn[ok]*(dd[ok]*w)[:,None]);np.add.at(NN,v,N[ok])
    t=np.trace(Q,axis1=1,axis2=2)*.02+1e-9;X=np.linalg.solve(Q+t[:,None,None]*np.eye(3),(-q+t[:,None]*S)[:,:,None])[:,:,0];dl=X-S;l=np.linalg.norm(dl,axis=1);X=np.where((l>cell*.9)[:,None],S,X)
    f=inv[F];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];f=np.unique(np.sort(f,1),axis=0,return_index=True)[1];g=inv[F];g=g[(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,0]!=g[:,2])][f];return X,Cc,NN/np.maximum(np.linalg.norm(NN,axis=1),1e-9)[:,None],g
cell=float(sys.argv[4]) if len(sys.argv)>4 else .7
for _ in range(8):
    X,Cc,N,f=reduire(cell);print(round(cell,2),len(X),len(f));
    if len(f)<42000: break
    cell*=1.13
o=sys.argv[2];h=np.array([len(X),len(f)],'<u4').tobytes();open(o,'wb').write(h+(X.astype('<f4')).tobytes()+(np.clip(N,-1,1)*127).astype('i1').tobytes()+b'\0'*((-len(X)*3)%4)+(np.clip(Cc,0,1)*255).astype('u1').tobytes()+b'\0'*((-len(X)*3)%4)+f.astype('<u4').tobytes())
import os;print(os.path.getsize(o)//1024,'Ko')
