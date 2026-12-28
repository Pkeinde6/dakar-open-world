# scene.gltf -> un seul maillage : position, normale, uv, couleur. Usage : modeles.py dossier sortie.bin mode
import json,sys,numpy as np
d,out,mode=sys.argv[1:4];j=json.load(open(d+'/scene.gltf',encoding='utf8'));B=np.fromfile(d+'/scene.bin','u1');A=j['accessors'];V=j['bufferViews'];T={5126:('f4',4),5125:('u4',4),5123:('u2',2),5121:('u1',1)};K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=A[i];v=V[a['bufferView']];t,s=T[a['componentType']];k=K[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or s*k
    return np.lib.stride_tricks.as_strided(B[o:],shape=(a['count'],s*k),strides=(st,1)).copy().reshape(-1).view(t).reshape(a['count'],k)
def mat(n):
    if 'matrix' in n: return np.array(n['matrix']).reshape(4,4).T
    M=np.eye(4);x,y,z,w=n.get('rotation',[0,0,0,1]);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);M[:3,:3]=R*np.array(n.get('scale',[1,1,1]));M[:3,3]=n.get('translation',[0,0,0]);return M
G={};W={}
def va(i,M):
    n=j['nodes'][i];M=M@mat(n);W[i]=M
    for c in n.get('children',[]): va(c,M)
for r in j['scenes'][0]['nodes']: va(r,np.eye(4))
P=[];N=[];U=[];C=[];F=[];O=[];off=0;nom=[]
for i,n in enumerate(j['nodes']):
    if 'mesh' not in n or i not in W: continue
    for p in j['meshes'][n['mesh']]['primitives']:
        a=p['attributes'];q=acc(a['POSITION']).astype(float);no=acc(a['NORMAL']).astype(float);h=np.c_[q,np.ones(len(q))]
        if 'skin' in n:
            s=j['skins'][n['skin']];I=acc(s['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);J=acc(a['JOINTS_0']);w=acc(a['WEIGHTS_0']).astype(float);w/=w.sum(1,keepdims=True);X=np.array([W[k]@I[e] for e,k in enumerate(s['joints'])]);S=(X[J]*w[:,:,None,None]).sum(1);q=np.einsum('nij,nj->ni',S,h)[:,:3];no=np.einsum('nij,nj->ni',S[:,:3,:3],no)
        else: M=W[i];q=(h@M.T)[:,:3];no=no@np.linalg.inv(M[:3,:3])
        no/=np.maximum(np.linalg.norm(no,axis=1),1e-9)[:,None];m=j['materials'][p['material']] if 'material' in p else {};c=m.get('pbrMetallicRoughness',{}).get('baseColorFactor',[1,1,1,1])[:3];nm=j['meshes'][n['mesh']].get('name','')
        f=acc(p['indices']).reshape(-1,3).astype(int)
        P.append(q);N.append(no);U.append(acc(a['TEXCOORD_0']) if 'TEXCOORD_0' in a else np.zeros((len(q),2)));C.append(np.tile(c,(len(q),1)));F.append(f+off);O.append(np.full(len(q),len(nom)));nom.append((nm,q.min(0).round(2),q.max(0).round(2),len(f)));off+=len(q)
P,N,U,C,F,O=map(np.concatenate,(P,N,U,C,F,O));print(out,len(P),'sommets',len(F),'tri',P.min(0).round(2),P.max(0).round(2))
if mode=='liste':
    for k,x in enumerate(nom): print(k,x)
np.savez(out,P=P,N=N,U=U,C=C,F=F,O=O,nom=np.array([x[0] for x in nom]))
