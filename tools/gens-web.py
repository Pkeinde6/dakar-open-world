# Personnages et motos de la version Godot, alleges pour le navigateur : python -X utf8 tools/gens-web.py <dossier rallye-godot/modeles>
# Personnages : Microsoft Rocketbox (MIT). Jakarta : Chenzoss (CC BY). Moto : e-restrepo1114 (CC BY).
import json,struct,sys,os,zlib,gzip
import numpy as np
from PIL import Image
S=sys.argv[1].rstrip('/\\'); D='models/gens'
QUI=["male_adult_12","male_adult_18","male_adult_15","male_adult_04","construction_male_03","wood_male_01","male_child_02","business_female_01","female_adult_06","female_child_02"]
R=[*range(0,32,4),*range(32,56,2),*range(56,72),72,74,76,78,79,*range(80,104,2),103,*range(104,136,2),*range(136,148,2),147,*range(148,160,2),159]
print(len(R),'poses')
def ecrire(n,b): open(f'{D}/{n}','wb').write(gzip.compress(b,9,mtime=0)); return os.path.getsize(f'{D}/{n}')
def perso(q,l):
    b=open(f'{S}/gens/{q}_{l}.bin','rb').read(); o=4+struct.unpack('<I',b[:4])[0]; j=json.loads(b[4:o]); nv,ni=int(j['nv']),int(j['ni'])
    I=np.frombuffer(b,'<u2',ni,o); o+=ni*2+(ni%2)*2; U=np.frombuffer(b,'<f4',nv*2,o); o+=nv*8
    P=np.frombuffer(b,'<f2',nv*160*4,o).reshape(160,nv,4)[R,:,:3].astype('f4'); o+=nv*160*8
    N=np.frombuffer(b,'u1',nv*160*4,o).reshape(160,nv,4)[R,:,:3].copy()
    lo,hi=P.min((0,1)),P.max((0,1)); Q=np.round((P-lo)/(hi-lo)*65535).astype('u4')
    for k in range(len(R)-1,0,-1): Q[k]=(Q[k]-Q[k-1])&65535 # ecarts d une pose a la suivante : se compresse mieux
    Q=Q.astype('<u2').transpose(2,0,1); DN=np.diff(N.astype('i2'),axis=0,prepend=0).astype('u1').transpose(2,0,1)
    t=json.dumps({'nv':nv,'ni':ni,'np':len(R),'lo':[float(x) for x in lo],'hi':[float(x) for x in hi],'haut':j['haut'],'pas':j.get('pas')}).encode(); t+=b' '*(-len(t)%4)
    q16=Q.tobytes(); a=np.frombuffer(q16,'u1').reshape(-1,2).T.tobytes()
    return struct.pack('<I',len(t))+t+I.astype('<u2').tobytes()+(b'\0\0' if ni%2 else b'')+U.astype('<f4').tobytes()+a+DN.tobytes(),nv,ni
tot=0
for q in QUI:
    for l in 'pl':
        b,nv,ni=perso(q,l); t=ecrire(f'{q}_{l}.bin.gz',b); tot+=t; print(q,l,nv,'points',ni//3,'triangles',t//1000,'Ko')
    for suf,k in (('',1024),('_relief',512)):
        im=Image.open(f'{S}/gens/{q}{suf}.png'); im=im.convert('RGB' if suf else 'RGBA'); im=im.resize((k,max(1,k*im.height//im.width)),Image.LANCZOS); im.save(f'{D}/{q}{suf}.webp',quality=82 if not suf else 88,method=6); tot+=os.path.getsize(f'{D}/{q}{suf}.webp')
for q in ("male_adult_12","male_adult_18","male_adult_04","wood_male_01"): tot+=ecrire(f'{q}_moto.bin.gz',open(f'{S}/gens/{q}_moto.bin','rb').read())
for q in ("male_adult_12","male_adult_18","female_adult_06","business_female_01"): tot+=ecrire(f'{q}_passager.bin.gz',open(f'{S}/gens/{q}_passager.bin','rb').read())
for n in ('t_jakarta','t_moto','t_jakarta_loin','t_moto_loin'):
    b=open(f'{S}/ville/{n}.bin','rb').read(); v,k=struct.unpack('<II',b[:8]); o=8
    P=np.frombuffer(b,'<f4',v*3,o); o+=v*12; N=np.frombuffer(b,'<f4',v*3,o); o+=v*12; U=np.frombuffer(b,'<f4',v*2,o); o+=v*8; C=np.frombuffer(b,'<f4',v*4,o); o+=v*16; I=np.frombuffer(b,'<i4',k,o)
    print(n,v,'points',k//3,'triangles',P.reshape(-1,3).min(0),P.reshape(-1,3).max(0),'couleurs',np.unique(np.round(C.reshape(-1,4),2),axis=0)[:12].tolist())
    d=struct.pack('<II',v,k)+P.astype('<f4').tobytes()+np.round(np.clip(N,-1,1)*127).astype('i1').tobytes()+b'\0'*(-v*3%4)+U.astype('<f4').tobytes()+np.round(np.clip(C,0,1)*255).astype('u1').tobytes()+I.astype('<u4').tobytes()
    tot+=ecrire(f'{n}.bin.gz',d)
    if n.endswith('_loin'): continue
    im=Image.open(f'{S}/ville/{n}.png'); im.save(f'{D}/{n}.webp',quality=84,method=6); tot+=os.path.getsize(f'{D}/{n}.webp')
print('total',round(tot/1e6,1),'Mo')
