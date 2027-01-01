// Where a camera may stand. Every picture in a scene is checked against what is really there: every shelf, pot and beam, not only the walls.
import {S,C,hy,cl,qi,qv,ab,PI} from './util.js';
const G=.6,key=(i,j,k)=>(i+4000)*1e7+(k+4000)*1e3+j+200;
export class Lens{constructor(st){this.st=st;this.sets=new Map()}
 // everything you can see inside a house, sorted into small cells
 room(h){let m=this.sets.get(h);if(m)return m;m=new Map();const I=this.st.W.inner(h);for(const b of I.boxes){const e=Math.max(...b.h);if(e<.035||b.m===10)continue;const a=[0,1,2].map(a=>qv(b.q,a===0?1:0,a===1?1:0,a===2?1:0)),x=[0,1,2].map(k=>ab(a[0][k])*b.h[0]+ab(a[1][k])*b.h[1]+ab(a[2][k])*b.h[2]);b.qi=qi(b.q);for(let i=Math.floor((b.p[0]-x[0])/G);i<=Math.floor((b.p[0]+x[0])/G);i++)for(let j=Math.floor((b.p[1]-x[1])/G);j<=Math.floor((b.p[1]+x[1])/G);j++)for(let k=Math.floor((b.p[2]-x[2])/G);k<=Math.floor((b.p[2]+x[2])/G);k++){const q=key(i,j,k);(m.get(q)||m.set(q,[]).get(q)).push(b)}}this.sets.set(h,m);return m}
 house(p){if(this.lh&&this.in_(this.lh,p))return this.lh;for(const h of this.st.W.list){if(!h.kind||hy(h.x-p[0],h.z-p[2])>16)continue;if(this.in_(h,p))return this.lh=h}return null}
 in_(h,p){const f=h.f,x=p[0]-f.p[0],z=p[2]-f.p[2],u=x*C(f.y)-z*S(f.y),v=x*S(f.y)+z*C(f.y);return ab(u)<h.w/2+.1&&v<.3&&v>-h.d-.2&&p[1]>h.fy-3&&p[1]<h.top}
 // is anything within r of this spot?
 hit(p,r=.2){const h=this.house(p);if(h){const m=this.room(h);for(let i=Math.floor((p[0]-r)/G);i<=Math.floor((p[0]+r)/G);i++)for(let j=Math.floor((p[1]-r)/G);j<=Math.floor((p[1]+r)/G);j++)for(let k=Math.floor((p[2]-r)/G);k<=Math.floor((p[2]+r)/G);k++)for(const b of m.get(key(i,j,k))||[]){const v=qv(b.qi,p[0]-b.p[0],p[1]-b.p[1],p[2]-b.p[2]),dx=Math.max(0,ab(v[0])-b.h[0]),dy=Math.max(0,ab(v[1])-b.h[1]),dz=Math.max(0,ab(v[2])-b.h[2]);if(dx*dx+dy*dy+dz*dz<r*r)return b}}
  let q=null;this.st.ph.push(p.slice(),r,null,()=>{q=1});if(q)return q;for(const t of this.st.W.Y.trees||[])if(hy(t[0]-p[0],t[1]-p[1],t[2]-p[2])<t[3]+r)return t;return null}
 // can you see from a to b? stops a little short of b
 clear(a,b,r=.05,short=.32){const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d),n=Math.ceil((l-short)/.11);for(let i=1;i<=n;i++){const t=Math.min(l-short,i*.11)/l;if(t<=0)break;if(this.hit([a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t],r))return false}return true}
 // somebody else's body in the way, or right against the glass
 folk(p,l,skip=[]){const st=this.st,L=[];for(const z of st.sim.L)if(!z.gone&&!skip.includes(z)&&z.d<30)L.push([z.p[0],z.p[1]+(z.sit?.75:z.lay?.2:.95)*z.s,z.p[2],z.sit?.6:.9]);if(!skip.includes('corin'))L.push([st.pl.pos[0],st.pl.pos[1]+.95,st.pl.pos[2],.9]);const d=[l[0]-p[0],l[1]-p[1],l[2]-p[2]],q=d[0]*d[0]+d[2]*d[2]||1;for(const z of L){if(hy(z[0]-p[0],z[2]-p[2])<.52&&ab(z[1]-p[1])<z[3]+.2)return true;const t=cl(((z[0]-p[0])*d[0]+(z[2]-p[2])*d[2])/q);if(t<.06||t>.88)continue;if(hy(z[0]-p[0]-d[0]*t,z[2]-p[2]-d[2]*t)<.30&&ab(z[1]-p[1]-d[1]*t)<z[3])return true}return false}
 ok(p,l,o={}){return!this.hit(p,o.r??.20)&&this.clear(p,l,.045,o.short)&&!(o.skip&&this.folk(p,l,o.skip))}
 // the picture that was asked for, or the nearest one to it that works
 find(p,l,o={}){if(this.ok(p,l,o))return p;const d=[p[0]-l[0],p[1]-l[1],p[2]-l[2]],D=hy(d[0],d[2])||.5,y=Math.atan2(d[0],d[2]),mx=o.turn??2.9;const T=[];for(const k of[1,.84,.68,1.2,.54])for(let i=0;i<=14;i++)for(const s of i?[1,-1]:[1])for(const e of[0,.28,-.22,.6]){const a=i*.21;if(a>mx)continue;T.push([a+ab(1-k)*1.5+ab(e)*.9,s*a,k,e])}T.sort((a,b)=>a[0]-b[0]);for(const[,a,k,e]of T){const q=[l[0]+S(y+a)*D*k,l[1]+d[1]*k+e,l[2]+C(y+a)*D*k];if(this.ok(q,l,o))return q}
  // nowhere good: come in close, and stop before the first thing in the way
  const n=Math.hypot(...d);let t=.5;while(t<n&&!this.hit([l[0]+d[0]/n*t,l[1]+d[1]/n*t,l[2]+d[2]/n*t],.14))t+=.06;t=Math.max(.5,t-.10);this.bad=(this.bad||0)+1;return[l[0]+d[0]/n*t,l[1]+d[1]/n*t,l[2]+d[2]/n*t]}
 // how far a slow move can go before it meets something
 slide(p,l,dr,T=9){if(!dr||!(dr[0]||dr[1]||dr[2]))return[0,0,0];for(const k of[1,-1,.5,-.5]){let ok=1;for(let i=1;i<=6&&ok;i++){const t=T*i/6*.5*k,q=[p[0]+dr[0]*t,p[1]+dr[1]*t,p[2]+dr[2]*t];if(this.hit(q,.17)||!this.clear(q,l,.04))ok=0}if(ok)return dr.map(v=>v*k)}return[0,0,0]}
 // a longer move, a to b, looking at c: bend it up and round until nothing is in the way
 path(a,b,c,c2){const good=(A,B)=>{for(let i=0;i<=16;i++){const u=i/16,p=A.map((v,j)=>v+(B[j]-v)*u);if(this.hit(p,.26))return false}return true};if(good(a,b))return[a,b];const turn=(p,c,t,k,e)=>{const x=p[0]-c[0],z=p[2]-c[2];return[c[0]+(x*C(t)+z*S(t))*k,p[1]+e,c[2]+(-x*S(t)+z*C(t))*k]};for(const e of[0,.5,1.2,2.5,4.5])for(const k of[1,.8,1.25])for(let i=0;i<=10;i++)for(const s of i?[1,-1]:[1]){const A=turn(a,c,s*i*.26,k,e),B=turn(b,c2||c,s*i*.26,k,e);if(good(A,B))return[A,B]}this.bad=(this.bad||0)+1;return[a,a]}
}
