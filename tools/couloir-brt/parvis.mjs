import {roads} from './monde.mjs'; import {autour} from './manque.mjs';
const c=[-265,-908]; let b=null; autour(...c,(R,d,ux,uz,ox,oz)=>{if(R.t<=7&&(!b||d<b.d))b={d,ux,uz,ox,oz,w:R.w,di:R.di}}); console.log('rue la plus proche',b);
const vx=-b.ox/b.d,vz=-b.oz/b.d,ux=-vz,uz=vx; // v vers la rue
for(const [a0,a1,v0,v1] of [[-50,50,-45,b.d-b.w/2-2.2],[-46,40,-45,b.d-b.w/2-2.2],[-22.5,22.5,-31,26]]){const P=[[a0,v0],[a1,v0],[a1,v1],[a0,v1]].map(([a,v])=>[c[0]+ux*a+vx*v,c[1]+uz*a+vz*v]);let pire=99;for(let i=0;i<4;i++)for(let k=0;k<20;k++){const [x,z]=P[i],[X,Z]=P[(i+1)%4],t=k/20;autour(x+(X-x)*t,z+(Z-z)*t,(R,d)=>{pire=Math.min(pire,d-R.w/2)})}console.log([a0,a1,v0,+v1.toFixed(1)],P.map(p=>p.map(q=>+q.toFixed(1))).join(' | '),'marge',pire.toFixed(1))}
