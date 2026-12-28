// meme decodage des rues que game.js, hors du jeu
import fs from 'fs'; const R='C:/dev/dakar-course/'; globalThis.window=globalThis;
for(const f of ['data.js','lieux.js','circuits.js','plage-circuit.js','largeurs.js']) (0,eval)(fs.readFileSync(R+f,'utf8'));
if(process.env.PATCH&&fs.existsSync(process.env.PATCH))(0,eval)(fs.readFileSync(process.env.PATCH,'utf8'));
const D=window.MAP_DATA, LG=window.LARGEURS, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const [LAT0,LON0]=D.origin,KX=111320*Math.cos(LAT0*Math.PI/180),KZ=110540; export const ll=(a,o)=>[(o-LON0)*KX,-(a-LAT0)*KZ];
const WIDTH=[11,11,10,9.5,9,8,7.5,5.5,5,4,7];
for(const c of window.CIRCUITS) if(LG.pts[c.id]) c.pts=LG.pts[c.id];
export const buildings=D.buildings.filter((b,i)=>{const d=LG.bat[i]; if(d){b[2][0]+=d[0];b[2][1]+=d[1];} return d!==0;}).map(([lv,k,f])=>{let x=0,z=0;const p=[];for(let i=0;i<f.length;i+=2)p.push([x+=f[i],z+=f[i+1]]);return {k,p}});
export const roads=[]; for(const [di,[t,ni,ow,lanes,flat,mw]] of D.roads.entries()){const pts=[],cles=[];let bx=0,bz=0;for(let i=0;i<flat.length;i+=2){bx+=flat[i];bz+=flat[i+1];const dn=LG.n[`${Math.round(bx*10)},${Math.round(bz*10)}`];cles.push(`${Math.round(bx*10)},${Math.round(bz*10)}`);pts.push([bx+(dn?dn[0]:0),bz+(dn?dn[1]:0)]);} if(pts.length<2||(process.env.ZONE&&!pts.some(([x,z])=>x>-800&&x<150&&z>-2050&&z<-550)))continue; roads.push({di,t,ow,name:ni>=0?D.names[ni]:'',w:LG.w[di]||(mw?mw/10:lanes?clamp(lanes*3.3+1,5,18):WIDTH[t]),course:!!LG.w[di],pts,cles});}
export const circuits=window.CIRCUITS, lieux=window.LIEUX;
const src=fs.readFileSync(R+'transports-donnees.js','utf8').replace(/export /g,'')+';globalThis.BRT_=BRT'; (0,eval)(src.replace('const BRT','globalThis.BRT_=0;var BRT')); export const BRT=globalThis.BRT_; if(window.BRT_TRACE)BRT.line=window.BRT_TRACE;
