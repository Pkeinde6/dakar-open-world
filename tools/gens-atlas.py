# Atlas nets des personnages Rocketbox (MIT) : corps 1024 + tete 1024 cote a cote ; heros en tenue Dakar 2133.
from PIL import Image,ImageDraw,ImageFilter,ImageFont; import numpy as np,os,sys
OUT='C:/dev/sahel-rush-web/models/gens/'
C={'male_adult_12':'m007','male_adult_18':'m023','male_adult_15':'m204','male_adult_04':'m006','construction_male_03':'m102','wood_male_01':'m110','male_child_02':'cm012','business_female_01':'f014','female_adult_06':'f202','female_child_02':'cf011'}
def lire(c,s,t=1024):
    p=f'src/{c}_{s}_color.png'
    if not os.path.exists(p): return None
    return Image.open(p).convert('RGBA' if s=='opacity' else 'RGB').resize((t,t),Image.LANCZOS)
def peau(a):
    f=a/255.; r,g,b=f[...,0],f[...,1],f[...,2]; mx=f.max(-1); mn=f.min(-1); s=(mx-mn)/np.maximum(mx,1e-3)
    h=np.where(mx-mn>1e-3,(g-b)/np.maximum(mx-mn,1e-3)*60,99)
    return np.clip((s-.16)/.1,0,1)*np.clip((h-4)/5,0,1)*np.clip((38-h)/6,0,1)*np.clip((mx-.16)/.08,0,1)*(r>=g)*(g>=b)
def moy(c):
    a=np.asarray(lire(c,'head',512),float)[130:400,130:380]; m=peau(a); return (a*m[...,None]).sum((0,1))/m.sum()
cible=(moy('m007')+moy('m023')+moy('cm012'))/3; rng=np.random.default_rng(3); net=ImageFilter.UnsharpMask(1.2,60,2)
def relief(n,c,k,nom):
    L=[Image.open(f'src/{c}_{q}.png').convert('RGB').resize((1024,1024),Image.LANCZOS) for q in('body_normal','head_normal','body_specular','head_specular')]; Q=np.full((1024,2048,3),128,np.uint8)
    for i in (0,1): Q[:,1024*i:1024*i+1024,:2]=np.asarray(L[i])[...,:2]; Q[:,1024*i:1024*i+1024,2]=np.asarray(L[2+i]).mean(-1)
    Image.fromarray(Q).resize((k,k//2),Image.LANCZOS).save(OUT+nom+'_relief.webp',quality=90,method=6)
def tenue(im): # combinaison blanche, bleu nuit et bleu vif ; plis de la vraie veste gardes
    S=4096; M=Image.new('L',(S,S),0); a=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(2.2)),float); f=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(14)),float); pli=np.clip(1+((a+26)/(f+26)-1)*.62,.6,1.18)
    W=(222,226,230); N=(20,26,46); B=(28,74,214); K=Image.new('RGB',(S,S),N); d=ImageDraw.Draw(K); p=lambda *q:[(x*S,y*S) for x,y in q]
    # dos : taille en haut, epaules en bas
    d.polygon(p((.33,.17),(.66,.17),(.70,.46),(.29,.46)),W); d.polygon(p((.33,.0),(.66,.0),(.66,.185),(.33,.185)),N)
    for o,c in ((0,B),(.055,N)): d.polygon(p((.375,.405-o),(.495,.285-o),(.615,.405-o),(.615,.37-o),(.495,.25-o),(.375,.37-o)),c)
    # devant
    d.polygon(p((.33,.44),(.67,.44),(.67,.63),(.60,.66),(.505,.60),(.41,.66),(.33,.63)),W)
    d.polygon(p((.33,.63),(.41,.66),(.505,.60),(.60,.66),(.67,.63),(.67,.655),(.60,.685),(.505,.625),(.41,.685),(.33,.655)),B)
    d.rectangle([.33*S,.80*S,.67*S,.815*S],fill=W)
    for x0,x1 in ((0,.325),(.68,1.0)): # manches : epaule blanche, avant bras bleu nuit
        d.rectangle([x0*S,.42*S,x1*S,.60*S],fill=W); d.rectangle([x0*S,.60*S,x1*S,.628*S],fill=B)
        for j,c in enumerate(((0,133,63),(253,239,66),(227,27,35))): d.rectangle([x0*S,(.755+j*.008)*S,x1*S,(.763+j*.008)*S],fill=c)
    for x0,x1 in ((0,.30),(.71,1.0)): # pantalon : bande de cote
        m=(x0+x1)/2; d.rectangle([(m-.022)*S,0,(m+.022)*S,.42*S],fill=W); d.rectangle([(m-.009)*S,0,(m+.009)*S,.42*S],fill=B)
    K=np.asarray(K.resize(im.size,Image.LANCZOS),float); src=np.asarray(im,float); H=im.size[1]
    y,x=np.mgrid[0:H,0:H]/H; vet=np.ones((H,H)); vet[(y>.835)&((x<.27)|(x>.74))]=0 # mains
    from PIL import ImageDraw as I2; ch=Image.new('L',im.size,0); q=I2.Draw(ch); e=lambda *P:[(a*H,b*H) for a,b in P]
    q.polygon(e((.25,.60),(.35,.60),(.355,.75),(.45,.88),(.42,.94),(.22,.93),(.23,.84),(.27,.77)),255); q.polygon(e((.65,.60),(.75,.60),(.74,.77),(.78,.84),(.80,.93),(.60,.94),(.57,.88),(.655,.75)),255); vet[np.asarray(ch)>0]=0 # chaussures
    r=K*pli[...,None]; return Image.fromarray((r*vet[...,None]+src*(1-vet[...,None])).clip(0,255).astype(np.uint8))
for n,c in C.items():
    if len(sys.argv)>1 and n not in sys.argv[1:]: continue
    M=moy(c); fonce=M.mean()>cible.mean()*1.22; g=cible*rng.uniform(1.18,1.42)/M if fonce else np.ones(3); P=[]
    for s in ('body','head'):
        im=np.asarray(lire(c,s),float); m=peau(im)
        if s=='body' and n=='wood_male_01': m=m*(im[...,0]>120)
        P.append(Image.fromarray((im*(1-m[...,None])+im*g*m[...,None]).clip(0,255).astype(np.uint8)).filter(net))
    X=[lire(c,s) for s in ('opacity','helmet','tools')]; X=[x for x in X if x]; A=Image.new('RGBA',(2048,2048 if X else 1024),(90,90,90,255)); A.paste(P[0],(0,0)); A.paste(P[1],(1024,0))
    for i,x in enumerate(X): A.paste(x,(1024*(i%2),1024))
    A.save(f'{OUT}{n}_net.webp',quality=86,method=6); relief(n,c,1024,n+'_net')
    if n=='male_adult_12':
        h=tenue(P[0]); A.paste(h,(0,0)); A.save(f'{OUT}heros_net.webp',quality=90,method=6); relief(n,c,2048,'heros_net'); h.save('heros.png')
    print(n,'plus fonce' if fonce else 'tel quel',A.size,os.path.getsize(f'{OUT}{n}_net.webp')//1000,'Ko',flush=True)
