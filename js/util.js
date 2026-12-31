// Small maths helpers shared by everything.
export const PI=Math.PI,TAU=PI*2,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},fr=Math.fround,hy=(a,b=0,c=0,d=0)=>Math.sqrt(a*a+b*b+c*c+d*d),S=x=>fr(Math.sin(x)),C=x=>fr(Math.cos(x)),ab=Math.abs,sg=Math.sign;
// sums that come out the same to the last digit in every browser, so everybody walks round the same city
export const dM={sin:S,cos:C,tan:x=>fr(Math.tan(x)),atan2:(a,b)=>fr(Math.atan2(a,b)),asin:x=>fr(Math.asin(x)),pow:(a,b)=>fr(Math.pow(a,b)),hypot:hy};
export const damp=(a,b,l,dt)=>b+(a-b)*Math.exp(-l*dt);
export const wrap=a=>{a=(a+PI)%TAU;return a<0?a+PI:a-PI};
export const dampA=(a,b,l,dt)=>a+wrap(b-a)*(1-Math.exp(-l*dt));
export function rng(s){s=s>>>0||1;const f=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 f.r=(a,b)=>a+(b-a)*f();f.i=(a,b)=>Math.floor(a+(b-a+1)*f());f.p=a=>a[Math.floor(f()*a.length)];f.c=p=>f()<p;return f}
const hs=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export function vn(x,y){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hs(i,j),hs(i+1,j),u),mix(hs(i,j+1),hs(i+1,j+1),u),v)}
export const fbm=(x,y)=>vn(x,y)*.5+vn(x*2.1+7,y*2.1+3)*.3+vn(x*4.3+1,y*4.3+9)*.2;
// quaternions as plain arrays, for speed and for the cloth, bones and blocks
export const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
export const qa=(x,y,z,a)=>{const s=S(a/2);return[x*s,y*s,z*s,C(a/2)]};
export const qv=(q,x,y,z)=>{const[a,b,c,w]=q,tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);return[x+w*tx+b*tz-c*ty,y+w*ty+c*tx-a*tz,z+w*tz+a*ty-b*tx]};
export const qi=q=>[-q[0],-q[1],-q[2],q[3]];
export function hex(h){return[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255]}
