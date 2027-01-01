// Tallow Square is never empty while there's light: people at every stall, knots of talk, porters, children underfoot. And somebody up on the roofs.
import {Sim} from './sim.js';import {S,C,hy,rng,TAU,PI} from './util.js';
const P_=Sim.prototype,roster0=P_.roster;export const SQ=[-30,52,37];export const inSq=(x,z)=>hy(x-SQ[0],z-SQ[1])<SQ[2];
P_.roster=function(){roster0.call(this);const r=rng(3131),W=this.W,Y=W.Y,T=['man1','man2','man3','man5','man6','wom1','wom2','wom3','wom4','wom5','wom1','wom2','noble1','noblew2','monk','sailor2','docker'],free=(x,z,q=.75)=>{if(!this.nav.ok(x,z))return false;for(const p of this.posts)if(hy(p.x-x,p.z-z)<q)return false;return true};
 const big=[...W.squares].map(q=>({...q,m:q.n==='Tallow Square'?1:.5}));
 // sellers stay as long as there's anybody to sell to
 for(const p of this.posts)if(p.role==='sell'&&inSq(p.x,p.z)){p.h1=20.7+r()*.5;p.h0=Math.min(p.h0,7.2);p.p=1}
 for(const p of this.posts.slice()){if(p.role!=='sell')continue;const q=big.find(q=>Math.abs(p.x-q.x)<q.w/2+2&&Math.abs(p.z-q.z)<q.d/2+2);if(!q)continue;const n=q.m===1?r.i(4,6):r.i(1,3),h1=q.m===1?20.2:18.4;for(let i=0;i<n;i++)for(let k=0;k<10;k++){const a=r.r(-1.5,1.5),d=i<3?r.r(1.75,2.1):r.r(2.5,3.3),x=p.x+C(p.y)*a+S(p.y)*d,z=p.z-S(p.y)*a+C(p.y)*d;if(!free(x,z,.62))continue;this.post(x,z,Math.atan2(p.x+C(p.y)*a*.6-x,p.z-S(p.y)*a*.6-z),r.p(T),'browse',7.6+r()*1.5,h1+r()*.9,{p:i<3?.95:.8,at:p});break}}
 const q=big[0],spot=(R0)=>{for(let k=0;k<40;k++){const x=q.x+r.r(-q.w/2+3,q.w/2-3),z=q.z+r.r(-q.d/2+3,q.d/2-3);if(free(x,z,R0)&&hy(x+39,z-41)>2.4&&hy(x+31,z-78)>4)return[x,z]}return null};
 for(let i=0;i<34;i++){const c=spot(1.7);if(!c)continue;const m=r.i(2,4),g=this.posts.length,a0=r.r(0,TAU);for(let j=0;j<m;j++){const a=a0+j*TAU/m+r.r(-.2,.2),x=c[0]+C(a)*.72,z=c[1]+S(a)*.72;if(this.nav.ok(x,z))this.post(x,z,Math.atan2(c[0]-x,c[1]-z),r.p(T),'gossip',8+r()*1.5,20.3+r()*1.4,{grp:g,p:.9})}}
 for(let i=0;i<9;i++){const c=spot(1.4);if(c)this.post(...c,0,r.p(['docker','sailor2','man3']),'haul',6.5,20.4,{})}
 for(let i=0;i<10;i++){const c=spot(1.2);if(c)this.post(...c,0,r.p(['boy','girl']),'play',8.5,20.2,{cx:c[0],cz:c[1]})}
 for(let i=0;i<2;i++){const c=spot(1.6);if(c)this.post(...c,r.r(0,6),r.p(['wom2','wom3','man5']),'sweep',7,20.5)}
 // the rooftops
 for(const s of Y.roofSpots||[]){if(!r.c(.55))continue;{const q=this.stood(s.p,.8);if(!q)continue;s.p=q}const k=s.k,id=k==='work'?r.p(['man4','docker','man2']):k==='wash'?r.p(['wom1','wom2','wom3','wom4']):k==='birds'?r.p(['man5','boy','man3']):r.p(['man1','man3','wom4','man5','wom2']);this.post(s.p[0],s.p[2],s.y,id,'roof',7+r()*2,k==='watch'||k==='sit'?21:18.5+r(),{high:s.p[1],job:k,stand:1})}};
// nobody up there runs off the edge in a fright
const scare0=P_.scare;P_.scare=function(p,pos,k){if(p.role==='roof'){p.panic=5;p.cower=true;p.t=1;p.ik=null;return}scare0.call(this,p,pos,k)};
const happen0=P_.happen;P_.happen=function(k,pos,r,o){if(k==='coin'){const L=this.L.filter(p=>p.role==='roof'&&p.q.length);happen0.call(this,k,pos,r,o);for(const p of this.L)if(p.role==='roof'&&!L.includes(p))p.q=[];return}happen0.call(this,k,pos,r,o)};
