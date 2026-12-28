import {roads,circuits,BRT} from './monde.mjs'; import fs from 'fs';
const src=fs.readFileSync('C:/dev/dakar-course/brt.js','utf8').replace("import { BRT } from './transports-donnees.js?v=1';",'const BRT=globalThis.BRT_;'); fs.writeFileSync('brt-hors.mjs',src); const {tracer}=await import('./brt-hors.mjs');
const C=60,G=new Map(),cle=(a,b)=>a*100003+b; roads.forEach((r,i)=>{for(let k=1;k<r.pts.length;k++){const [a,b]=r.pts[k-1],[c,d]=r.pts[k],n=Math.ceil(Math.hypot(c-a,d-b)/20)||1;let v=null;for(let j=0;j<=n;j++){const q=cle(Math.floor((a+(c-a)*j/n)/C),Math.floor((b+(d-b)*j/n)/C));if(q!==v){v=q;(G.get(q)||G.set(q,[]).get(q)).push([i,k])}}}});
export const autour=(x,z,f)=>{const a=Math.floor(x/C),b=Math.floor(z/C);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const [r,k] of G.get(cle(a+i,b+j))||[]){const R=roads[r],[ax,az]=R.pts[k-1],[bx,bz]=R.pts[k],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l));f(R,Math.hypot(x-ax-dx*t,z-az-dz*t),dx/Math.sqrt(l),dz/Math.sqrt(l),x-ax-dx*t,z-az-dz*t)}};
export const libre=(x,z,m)=>{let o=true;autour(x,z,(R,d)=>{if(R.t!==9&&d<R.w/2+m)o=false});return o};
export const ligne=tracer(libre); const {brut,N}=ligne;
// circuits sur une rue
const T=[];for(const c of circuits){const p=c.pts,L=c.tours>1?p.length+2:p.length;for(let i=2;i<L;i+=2){const j=i%p.length;T.push([c.id,p[i-2],p[i-1],p[j],p[j+1]])}}
export const sur=R=>{const s=new Set();for(let k=1;k<R.pts.length;k++){const [a,b]=R.pts[k-1],[c,d]=R.pts[k],mx=(a+c)/2,mz=(b+d)/2,l=Math.hypot(c-a,d-b)||1;for(const [id,ax,az,bx,bz] of T){const dx=bx-ax,dz=bz-az,m=Math.hypot(dx,dz)||1;if(Math.abs(((c-a)*dx+(d-b)*dz)/l/m)<.9)continue;const t=Math.max(0,Math.min(1,((mx-ax)*dx+(mz-az)*dz)/(m*m)));if(Math.hypot(mx-ax-dx*t,mz-az-dz*t)<4)s.add(id)}}return [...s]};
if(process.argv[1]?.endsWith('manque.mjs')){
const o={};let q=0;for(let k=0;k<N;k++)if(brut[k]>=6.8)q++;console.log('couloir',q,'/',N,'quais',ligne.quais.map(q=>q.nom+' '+Math.round(q.x)+','+Math.round(q.z)).join(' | '));
// troncons de la Medina
let deb=null;for(let k=0;k<=N;k++){ if(k===N)break; ligne.at(k*5,0,o); const zone=o.x>-720&&o.x<60&&o.z>-1900&&o.z<-600; if(zone){const vus=[];autour(o.x,o.z,(R,d,ux,uz,ox,oz)=>{const hx=Math.sin(o.h),hz=Math.cos(o.h);if(d<16&&Math.abs(ux*hx+uz*hz)>.94&&!vus.some(v=>v[0]===R.di))vus.push([R.di,R.w,(ox*-hz+oz*hx).toFixed(1),R.course?'C':'',sur(R).join('+')])}); const s=brut[k].toFixed(1)+' '+JSON.stringify(vus.map(v=>v.join(':'))); const cl=(brut[k]>=6.8)+s.slice(4);if(cl!==deb){deb=cl;console.log(k*5,Math.round(o.x),Math.round(o.z),s)}}}
}
