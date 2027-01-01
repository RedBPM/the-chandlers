// The lie of the land. Vellamar sits on a river mouth: harbour, lower town, two terraces under the cathedral, and the castle rock.
import {vn,fbm,ss,cl,mix,hy,S,C,PI} from './util.js';
export const SZ=1024,HALF=512,QZ=250,G=1,N=SZ/G+1;
export const MID=12.4,TOP=17,ROCK=31,RW=10;
const ch=(x0,z0,x1,z1,c)=>[[x0+c,z0],[x1-c,z0],[x1,z0+c],[x1,z1-c],[x1-c,z1],[x0+c,z1],[x0,z1-c],[x0,z0+c]];
export const midP=ch(-74,-236,76,-88,10),topP=ch(-50,-218,58,-116,8);
export const RX=-290,RZ=-262; // middle of the castle rock
export const rockP=[[-352,-296],[-336,-322],[-292,-332],[-246,-324],[-228,-294],[-226,-238],[-240,-208],[-280,-200],[-326,-204],[-350,-230]];
export const RIVER=[[150,-520],[148,-352],[130,-250],[150,-150],[176,-66],[164,22],[132,100],[120,180],[122,262]];
export const WALL=[[-384,QZ-2],[-400,60],[-392,-120],[-374,-342],[-200,-354],[-20,-358],[110,-352],[210,-348],[334,-302],[396,-150],[404,60],[388,QZ-2]];
export const GATES=[{p:[-20,-358],i:5,a:0,n:'North Gate'},{p:[-400,60],i:1,a:PI/2,n:'West Gate'},{p:[404,60],i:10,a:-PI/2,n:'East Gate'}];
export const inPoly=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
export const inside=(x,z)=>inPoly(WALL,x,z);
export const sd=(px,pz,a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],t=cl(((px-a[0])*x+(pz-a[1])*z)/(x*x+z*z));return hy(px-a[0]-x*t,pz-a[1]-z*t)};
export const lineD=(P,x,z,loop)=>{let m=1e9;for(let i=0;i<P.length-(loop?0:1);i++)m=Math.min(m,sd(x,z,P[i],P[(i+1)%P.length]));return m};
export const riverD=(x,z)=>x<90||x>220?90:lineD(RIVER,x,z);
export const base=z=>1.6+cl((226-z)/620)*7;
function rawH(x,z){if(z>QZ-.6)return -4.5;if(riverD(x,z)<RW)return -1.7;let h=base(z);if(inPoly(topP,x,z))return TOP;if(inPoly(midP,x,z))return MID;if(inPoly(rockP,x,z))return ROCK;const o=inside(x,z)?0:lineD(WALL,x,z);if(o>10){const k=ss(10,90,o),rv=ss(14,60,riverD(x,z)),fl=1-ss(6,16,Math.abs(x+20))*1;const road=z<-350?ss(8,40,Math.abs(x+20)):1;h+=((fbm(x*.013+3,z*.013)-.35)*24*k*k+(fbm(x*.03,z*.03)-.5)*2.5*k)*rv*mix(.25,1,road);if(z>215)h=mix(h,1.6,ss(215,246,z))}return h}
const HT=new Float32Array(N*N);let ready=false;export const H=HT;
// Candle Hill, between the square and the river. It's raised after the streets are laid, so they run where they always did, only up and over
export const HILL={x:58,z:90,h:4.4,r0:8,r1:46};let hilled=false;export const onHill=(x,z,m=0)=>hy(x-HILL.x,z-HILL.z)<HILL.r1+m;
export function raiseHill(){if(hilled)return;hilled=true;const{x,z,h,r0,r1}=HILL;for(let j=Math.floor(z-r1+HALF);j<=z+r1+HALF;j++)for(let i=Math.floor(x-r1+HALF);i<=x+r1+HALF;i++){const d=hy(i-HALF-x,j-HALF-z);if(d<r1)HT[j*N+i]+=h*(1-ss(r0,r1,d))}}
export function prepH(){if(ready){if(hilled){hilled=false;const{x,z,r1}=HILL;for(let j=Math.floor(z-r1+HALF);j<=z+r1+HALF;j++)for(let i=Math.floor(x-r1+HALF);i<=x+r1+HALF;i++)HT[j*N+i]=rawH(i*G-HALF,j*G-HALF)}return}for(let j=0;j<N;j++)for(let i=0;i<N;i++)HT[j*N+i]=rawH(i*G-HALF,j*G-HALF);ready=true}
export function hgt(x,z){const u=cl((x+HALF)/G,0,N-1.001),v=cl((z+HALF)/G,0,N-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*N+i;const p=HT[k],q=HT[k+1],r=HT[k+N],s=HT[k+N+1];return a+b<1?p+(q-p)*a+(r-p)*b:s+(r-s)*(1-a)+(q-s)*(1-b)}
// how uneven the ground is under a footprint
export function flatness(x,z,yaw,w,d,m=0){const c=C(yaw),s=S(yaw);let lo=1e9,hi=-1e9;const nu=Math.ceil((w+2*m)/1.4),nv=Math.ceil((d+2*m)/1.4);for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=(i/nu-.5)*(w+2*m),v=(j/nv-.5)*(d+2*m),y=hgt(x+c*u+s*v,z-s*u+c*v);if(y<lo)lo=y;if(y>hi)hi=y}return{lo,hi,r:hi-lo}}
// places where the ground isn't there: dug-out cellars and shafts to the sewers. Kept in squares so asking is quick
const cellOf=(x,z)=>(Math.floor(x/16)+100)*1000+Math.floor(z/16)+100;
export const DUG=[],DG=new Map();export function digAdd(h){DUG.push(h);const r=hy(h.w,h.d);for(let i=Math.floor((h.x-r)/16);i<=Math.floor((h.x+r)/16);i++)for(let j=Math.floor((h.z-r)/16);j<=Math.floor((h.z+r)/16);j++){const k=(i+100)*1000+j+100;(DG.get(k)||DG.set(k,[]).get(k)).push(h)}}
export const dug=(x,z)=>{const L=DG.get(cellOf(x,z));if(L)for(const h of L){const a=x-h.x,b=z-h.z;if(Math.abs(a*h.c-b*h.s)<h.w&&Math.abs(a*h.s+b*h.c)<h.d)return h}return null};
export const HOLES=[];export const hole=(x,z)=>{for(const h of HOLES)if(Math.abs(x-h.x)<h.r&&Math.abs(z-h.z)<h.r)return h;return null};
// the climbing yard stands on a flat field with low hills round it
export function flatten(x0,z0,h=6){ready=true;hilled=false;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*G-HALF,z=j*G-HALF,d=hy(x-x0,z-z0);HT[j*N+i]=h+ss(70,260,d)*(4+fbm(x*.012+3,z*.012)*26)}}
