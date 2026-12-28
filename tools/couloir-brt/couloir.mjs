// node couloir.mjs 1 : ecarte la chaussee hors course ; node couloir.mjs 2 (PATCH=...) : recale la ligne entre les deux
import fs from 'fs'; import {roads,BRT} from './monde.mjs'; import {ligne,autour,libre,sur} from './manque.mjs';
const S0=16140,S1=17290,COURSE=new Set([18709,73,56]),W={11706:8},COUL=7.8,o={}, F='couloir-brt.js';
const pres=(x,z)=>{let s=0,b=1e9;for(let k=S0/5;k<=S1/5;k++){ligne.at(k*5,0,o);const d=Math.hypot(o.x-x,o.z-z);if(d<b){b=d;s=k*5}}return [s,b]};
if(process.argv[2]==='1'){
  const fixe=new Set();for(const R of roads)if(COURSE.has(R.di)||sur(R).length)R.cles.forEach(c=>fixe.add(c));
  const n={};let mx=0;
  for(const R of roads){ if(COURSE.has(R.di)||R.t>6||sur(R).length)continue; const w=W[R.di]||R.w;
    R.pts.forEach(([x,z],i)=>{ if(fixe.has(R.cles[i])||n[R.cles[i]])return; const [s,b]=pres(x,z); if(b>30||s<=S0||s>=S1||s>16535&&s<16600||s>17015&&s<17050)return;
      const a=R.pts[Math.max(0,i-1)],c=R.pts[Math.min(R.pts.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1; ligne.at(s,0,o); const hx=Math.sin(o.h),hz=Math.cos(o.h); if(Math.abs(((c[0]-a[0])*hx+(c[1]-a[1])*hz)/l)<.9)return;
      let best=null;autour(x,z,(Q,d,ux,uz,ox,oz)=>{if(COURSE.has(Q.di)&&(!best||d<best.d))best={d,ox,oz,w:Q.w}}); if(!best)return; const D=best.w/2+COUL+w/2; if(best.d>=D)return; const e=Math.min(9,D-best.d); n[R.cles[i]]=[+(best.ox/best.d*e).toFixed(2),+(best.oz/best.d*e).toFixed(2)]; mx=Math.max(mx,e); console.log(R.di,'s',s,'ecart',best.d.toFixed(1),'->',D.toFixed(1));}); }
  // rue 18688 : un seul segment de 330 m, on lui ajoute un point a 45 m du rond-point, deja ecarte
  const aj=(()=>{const R=roads.find(r=>r.di===18688);let bi=1,bl=0;for(let i=1;i<R.pts.length;i++){const l=Math.hypot(R.pts[i][0]-R.pts[i-1][0],R.pts[i][1]-R.pts[i-1][1]);if(l>bl){bl=l;bi=i}}const A=R.pts[bi-1],B=R.pts[bi],nordA=A[1]<B[1],t=nordA?45/bl:1-45/bl,x=A[0]+(B[0]-A[0])*t,z=A[1]+(B[1]-A[1])*t;let q=null;autour(x,z,(Q,d,ux,uz,ox,oz)=>{if(Q.di===18709&&(!q||d<q.d))q={d,ox,oz,w:Q.w}});const D=q.w/2+COUL+R.w/2,e=D-q.d;console.log('ajout',bi,bl|0,'ecart',q.d.toFixed(1),'->',D.toFixed(1));return [18688,bi,+(x+q.ox/q.d*e).toFixed(1),+(z+q.oz/q.d*e).toFixed(1)]})();
  console.log(Object.keys(n).length,'noeuds, max',mx.toFixed(1)); fs.writeFileSync('etape1.json',JSON.stringify({n}));
  fs.writeFileSync(F,`{ const L = window.LARGEURS, n = ${JSON.stringify(n)}; Object.assign(L.w, ${JSON.stringify(W)}); { const [r, i, x, z] = ${JSON.stringify(aj)}, f = window.MAP_DATA.roads[r][4]; let ax = 0, az = 0; for (let k = 0; k < i; k++) { ax += f[k * 2]; az += f[k * 2 + 1]; } const bx = ax + f[i * 2], bz = az + f[i * 2 + 1]; f.splice(i * 2, 2, x - ax, z - az, bx - x, bz - z); } for (const k in n) { const a = L.n[k] || [0, 0]; L.n[k] = [a[0] + n[k][0], a[1] + n[k][1]]; } }\n`);
}else{
  // ligne : bord exterieur du couloir ; on part du bord de la piste et on avance vers l'exterieur
  const D=[],P=[];for(let k=S0/5;k<=S1/5;k++){ligne.at(k*5,0,o);let b=null;autour(o.x,o.z,(Q,d,ux,uz,ox,oz)=>{if(COURSE.has(Q.di)&&(!b||d<b.d))b={d,ox,oz,w:Q.w}});const nx=-Math.cos(o.h),nz=Math.sin(o.h);P.push([o.x,o.z,nx,nz]);D.push(null);if(!b||b.d>26)continue;const lat=b.ox*nx+b.oz*nz; if(lat<=0)continue;let u=b.w/2+.3-lat,a=0;while(a<12&&libre(o.x+nx*(u+a),o.z+nz*(u+a),.2))a+=.2;if(a>=7.1)D[D.length-1]=u+a-.1;}
  const ok=D.map((v,i)=>v===null?-1:i).filter(i=>i>=0);console.log('points avec place',ok.length,'/',D.length);
  const V=D.map((v,i)=>{if(v!==null)return v;const a=ok.filter(j=>j<i).pop(),b=ok.find(j=>j>i);if(a===undefined)return D[b]*Math.max(0,1-(b-i)/12);if(b===undefined)return D[a]*Math.max(0,1-(i-a)/12);return D[a]+(D[b]-D[a])*(i-a)/(b-a)}).map((v,i,A)=>{const e=Math.min(i,A.length-1-i,8)/8;let t=0,n=0;for(let j=Math.max(0,i-2);j<=Math.min(A.length-1,i+2);j++){t+=A[j];n++}return t/n*e});
  const L=BRT.line,cum=[0];for(let i=1;i<L.length;i++)cum.push(cum[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));
  const N=[...L.filter((p,i)=>cum[i]<S0),...P.map(([x,z,a,b],i)=>[+(x+a*V[i]).toFixed(1),+(z+b*V[i]).toFixed(1)]).filter((p,i)=>i%2===0),...L.filter((p,i)=>cum[i]>S1)];
  const t=fs.readFileSync(F,'utf8').split('\n')[0]; fs.writeFileSync(F,t+`\nwindow.BRT_TRACE = ${JSON.stringify(N)};\n`); console.log('decalage max',Math.max(...V.map(Math.abs)).toFixed(1));
}
