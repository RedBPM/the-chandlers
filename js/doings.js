// People doing things with each other: cards on a box, hopscotch, washing, a crate that takes two, a shove outside the inn.
import {Sim} from './sim.js';import './market.js';import {B} from './anim.js';import {S,C,hy,rng,qa,qv,cl,ss,TAU,PI} from './util.js';import {hgt} from './land.js';
const P_=Sim.prototype,R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],Q0=[0,0,0,1];
const roster0=P_.roster;
P_.roster=function(){roster0.call(this);const W=this.W,r=rng(912),N=r.s?this.nav.N:this.nav.N;this.sets=[];const free=(x,z,q)=>{for(const s of this.sets)if(hy(s.x-x,s.z-z)<9)return false;for(const p of this.posts)if(!p.beat&&hy(p.x-x,p.z-z)<q+1.1)return false;return true};
 // a clear bit of ground with room for it, on the flat
 const room=(x,z,q)=>{const y=this.nav.at(x,z);if(y===null)return false;for(let i=0;i<8;i++){const a=this.nav.at(x+C(i*PI/4)*q,z+S(i*PI/4)*q);if(a===null||Math.abs(a-y)>.35)return false}return true};
 const set=(k,x,z,yaw,L,h0,h1,p=.9)=>{const s={k,x,z,y:this.nav.at(x,z)??hgt(x,z),yaw,P:[],t:r.r(0,20)};L.forEach(([u,v,f,id,o])=>{const X=x+u*C(yaw)+v*S(yaw),Z=z-u*S(yaw)+v*C(yaw);const n=this.posts.length;this.post(X,Z,yaw+f,typeof id==='string'?id:r.p(id),'do',h0+r.r(0,.8),h1+r.r(0,.8),{set:s,i0:s.P.length,p,...o});s.P.push(this.posts[n])});this.sets.push(s)};
 const men=d=>({port:['sailor','docker','sailor2'],slum:['man3','thief','man5'],craft:['man4','man2','smith'],rich:['man6','man1','man2']}[d]||['man1','man3','man5','man2']),wom=['wom1','wom2','wom3','wom4','wom5'],K=['cards','smoke','wash','crates','hop','lift','round','cards','barrow'];let n=0,miss=0;
 const L=N.filter(n=>n.on&&n.w>=2.6);for(let i=L.length-1;i>0;i--){const j=r()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}
 for(const q of L){if(n>=230)break;const d=W.distr?.(q.x,q.z)||'north',k=K[n%K.length],big={cards:1.6,smoke:.8,wash:1.6,crates:1.7,hop:2.4,lift:1.6,round:1.4,barrow:1.5}[k];if(d==='rich'&&['wash','crates','cards'].includes(k)&&r.c(.6))continue;let at=null;for(let i=0;i<14&&!at;i++){const a=r.r(0,TAU),l=r.r(q.w*.10,q.w*.42),x=q.x+C(a)*l,z=q.z+S(a)*l;if(room(x,z,big)&&free(x,z,big))at=[x,z]}if(!at)continue;n++;const[x,z]=at,y=r.r(0,TAU),m=men(d);
  if(k==='cards')set(k,x,z,y,[[0,-.78,0,m,{sit:1}],[.80,.10,-PI/2,m,{sit:1}],[-.80,.10,PI/2,m,{sit:1}],...(r.c(.5)?[[.55,1.15,PI-.4,[...m,...wom]]]:[])],10,23.2);
  else if(k==='smoke')set(k,x,z,y,[[0,0,0,m],...(r.c(.6)?[[.95,.15,-PI/2,m]]:[])],8,23.4);
  else if(k==='wash')set(k,x,z,y,[[-.42,-.16,PI,wom],[.66,.14,-.85,'girl']],8,18.6);
  else if(k==='crates')set(k,x,z,y,[[-.50,0,0,['docker','man3','man5']],[.50,0,0,['docker','man2','sailor']]],7,19.6);
  else if(k==='hop')set(k,x,z,y,[[0,-1.4,0,['girl','boy']],[1.1,-1.2,.3,['girl','boy']],[-1.1,.4,1.4,['girl','boy']]],9,18.8);
  else if(k==='lift')set(k,x,z,y,[[0,-.98,0,['docker','man3','sailor']],[0,.98,PI,['docker','man5','man2']]],7,18.5);
  else if(k==='barrow')set(k,x,z,y,[[-.74,.05,PI/2,['man3','docker','man5']],[.80,.1,-PI/2,wom]],7.5,20);
  else set(k,x,z,y,[[0,-.62,0,m],[.60,.32,-2.1,[...m,...wom]],[-.60,.32,2.1,[...m,...wom]]],16,23.6)}
 // outside every tavern: a round of drinks, and later on an argument
 for(const h of W.list){if(h.kind!=='tavern'&&h.kind!=='inn')continue;const m=h.door.m,y=h.f.y;let c=0;for(let i=0;i<40&&c<2;i++){const u=r.r(-6,6),v=r.r(2.2,6),x=m[0]+S(y)*v+C(y)*u,z=m[2]+C(y)*v-S(y)*u;if(!room(x,z,1.5)||!free(x,z,1.5))continue;c++;const M_=['sailor','docker','man3','drunk','man5'];c===1?set('round',x,z,y,[[0,-.62,0,M_],[.60,.32,-2.1,[...M_,'wom5']],[-.60,.32,2.1,M_]],15,24):set('scrap',x,z,y,[[0,-.62,0,['sailor','docker']],[0,.62,PI,['man3','docker']],[1.7,.6,-1.9,M_],[-1.6,.8,1.9,[...M_,'wom5']],[-.4,2.1,PI,M_]],20.4,24,1)}}};
export {drawDoings} from './acts.js';
