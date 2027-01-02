// Where finished blocks go. A building is made as loose blocks, trimmed against its neighbours, then packed tight by 32-metre square.
import {S,C,qv,hy} from './util.js';import {HALF} from './land.js';
export const CS=32;
class Lv{constructor(){this.n=0;this.cap=256;this.P=new Float32Array(768);this.H=new Uint16Array(1024);this.R=new Int16Array(1024);this.C=new Uint8Array(1024)}
 grow(){const c=this.cap*=2,g=(A,k)=>{const n=new A.constructor(c*k);n.set(A);return n};this.P=g(this.P,3);this.H=g(this.H,4);this.R=g(this.R,4);this.C=g(this.C,4)}
 put(b){if(this.n===this.cap)this.grow();const i=this.n++;enc(b,i,this.P,this.H,this.R,this.C)}}
const u16=v=>v>=32?65535:v*2047.96875,u8=v=>v<=0?0:v>=1?255:v*255;
// no two blocks are quite the same size, so faces that lie in the same place never fight over who's in front
export function enc(b,i,P,H,R,C){const j=i*3,k=i*4,p=b.p,h=b.h,q=b.raw||b.q,c=b.c;P[j]=p[0];P[j+1]=p[1];P[j+2]=p[2];const e=b.nf?0:i*5%9;H[k]=Math.min(65535,u16(h[0])+e);H[k+1]=Math.min(65535,u16(h[1])+(e+4)%9*(b.nf?0:1));H[k+2]=Math.min(65535,u16(h[2])+(e+7)%9*(b.nf?0:1));H[k+3]=b.m*16+(b.fl??8);R[k]=q[0]*32767;R[k+1]=q[1]*32767;R[k+2]=q[2]*32767;R[k+3]=q[3]*32767;C[k]=u8(c[0]);C[k+1]=u8(c[1]);C[k+2]=u8(c[2]);C[k+3]=u8(b.s)}
export class Store{constructor(){this.m=new Map();this.n=0}
 add(b){const u=b.u?1e6:0,i=Math.floor((b.p[0]+HALF)/CS),j=Math.floor((b.p[2]+HALF)/CS),k=u+(i+4)*100+j+4;let c=this.m.get(k);if(!c)this.m.set(k,c={i,j,u:!!u,lv:[new Lv,new Lv,new Lv],lo:1e9,hi:-1e9});const e=Math.max(b.h[0],b.h[1],b.h[2]);if(b.p[1]-e<c.lo)c.lo=b.p[1]-e;if(b.p[1]+e>c.hi)c.hi=b.p[1]+e;c.lv[b.l].put(b);this.n++}}
// which rooms a spot might be inside, kept in 16-metre squares
export class RoomGrid{constructor(){this.g=new Map()}
 add(R){const s=S(R.f.y),c=C(R.f.y),x=R.f.p[0]+s*(R.z||0),z=R.f.p[2]+c*(R.z||0),q=hy(R.w,R.d)/2+.6;for(let i=Math.floor((x-q)/16);i<=Math.floor((x+q)/16);i++)for(let j=Math.floor((z-q)/16);j<=Math.floor((z+q)/16);j++){const k=(i+100)*1000+j+100;(this.g.get(k)||this.g.set(k,[]).get(k)).push(R)}}
 at(x,z){return this.g.get((Math.floor(x/16)+100)*1000+Math.floor(z/16)+100)}}
export function within(R,p,e=0){const X=p[0]-R.f.p[0],Z=p[2]-R.f.p[2],c=C(R.f.y),s=S(R.f.y),u=X*c-Z*s,v=X*s+Z*c-(R.z||0),y=p[1]-R.f.p[1];return Math.abs(u)<R.w/2-.02+e&&Math.abs(v)<R.d/2-.02+e&&y>(R.y0??0)-.2&&y<(R.y1??3)}
// pack everything made since the last time. own = the room this building owns, so it isn't trimmed by itself
export function flush(Y,own,o={}){const G=Y.rg,LEAF=6;let cut=0;const inn=p=>{const L=G.at(p[0],p[2]);if(!L)return false;for(const R of L)if(R!==own&&within(R,p))return true;return false};
 const trim=b=>{for(const k of[0,2]){if(b.h[k]<.3)continue;const a=qv(b.q,k?0:1,0,k?1:0);for(const s of[1,-1]){const e=b.h[k],P=t=>[b.p[0]+a[0]*t*s,b.p[1]+a[1]*t*s,b.p[2]+a[2]*t*s];if(!inn(P(e)))continue;let t=e;while(t>-e&&inn(P(t)))t-=.06;const h=(t+e)/2;if(h<.03)continue;const c=P((t-e)/2);b.h=b.h.slice();b.h[k]=h;b.p=c}}};
 const B=Y.boxes;if(Y.rock&&!o.norock){Y.rock.take(B,G,Y.skin,Y.skd);Y.skin=null}if(Y.tap)Y.tap(B,own,Y);for(const b of B){if(!b.u&&!o.keep){if(b.vn||b.m===LEAF){const L=G.at(b.p[0],b.p[2]);if(L&&L.some(R=>(R!==own||b.vn)&&within(R,b.p,b.m===LEAF?Math.max(b.h[0],b.h[2])*1.15:0))){cut++;continue}}else if(inn(b.p)){cut++;continue}trim(b)}Y.store.add(b)}B.length=0;
 const c0=Y.cf||0;if(!o.keep){let w=c0;for(let i=c0;i<Y.cols.length;i++){const c=Y.cols[i];if(c.u||!inn(c.p)){if(!c.u)trim(c);Y.cols[w++]=c}}Y.cols.length=w}Y.cf=Y.cols.length;Y.cut=(Y.cut||0)+cut}
