// The skins: every wall, road and plank is a field of two-centimetre blocks with real heights, worked out once when the game loads.
import * as T from 'three';import {rng,cl,mix} from './util.js';
export const TN=512,LAY={plaster:0,ashlar:1,rubble:2,cobble:3,flag:4,wood:5,earth:6,rough:7};
const N=TN,M=N-1;
const mk=s=>{const p=new Float32Array(4096),r=rng(s);for(let i=0;i<4096;i++)p[i]=r();return(x,y)=>p[(Math.imul(x,73)+Math.imul(y,1291)+((x*y)&255))&4095]};
// value noise that wraps: f cells across the tile
const vnoise=(h,f)=>(x,y)=>{const u=x*f/N,v=y*f/N,i=Math.floor(u),j=Math.floor(v);let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const w=(p,q)=>h(((p%f)+f)%f,((q%f)+f)%f);return mix(mix(w(i,j),w(i+1,j),a),mix(w(i,j+1),w(i+1,j+1),a),b)};
const fb=(s,f,o=4)=>{const n=[];for(let i=0;i<o;i++)n.push(vnoise(mk(s+i*7),f<<i));return(x,y)=>{let a=.5,t=0,w=0;for(const g of n){t+=g(x,y)*a;w+=a;a*=.5}return t/w}};
// scattered stones: returns [distance to the joint, which stone, distance from its middle]
const stones=(s,fx,fy,j)=>{const a=mk(s),b=mk(s+1),c=mk(s+2),o=[0,0,0];return(x,y)=>{const u=x*fx/N,v=y*fy/N,i=Math.floor(u),k=Math.floor(v);let d1=9,d2=9,id=0;for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){const I=((i+p)%fx+fx)%fx,K=((k+q)%fy+fy)%fy;const X=i+p+.5+(k+q&1?.25:-.25)+(a(I,K)-.5)*j,Y=k+q+.5+(b(I,K)-.5)*j,dx=X-u,dy=(Y-v),d=Math.max(Math.abs(dx)*.92,Math.abs(dy))*.55+Math.hypot(dx,dy)*.45;if(d<d1){d2=d1;d1=d;id=c(I,K)}else if(d<d2)d2=d}o[0]=d2-d1;o[1]=id;o[2]=d1;return o}};
// coursed masonry: rows of different heights, stones of different lengths
const courses=(s,h0,h1,w0,w1,g)=>{const r=rng(s),rows=[];let y=0;while(y<N){let h=Math.round(mix(h0,h1,r()));if(N-y-h<h0)h=N-y;const cuts=[];let x=Math.floor(r()*w0);const x0=x;while(x<x0+N){let w=Math.round(mix(w0,w1,r()));if(x0+N-x-w<w0)w=x0+N-x;cuts.push([x,w,r(),r()]);x+=w}rows.push([y,h,cuts]);y+=h}const Rw=new Uint16Array(N);rows.forEach((q,i)=>{for(let k=q[0];k<q[0]+q[1];k++)Rw[k]=i});const o=[0,0,0,0];return(x,y)=>{const q=rows[Rw[y]];let X=x;const c=q[2];if(X<c[0][0])X+=N;let k=0;while(k<c.length-1&&X>=c[k+1][0])k++;const e=c[k];o[0]=Math.min(X-e[0],e[0]+e[1]-1-X,y-q[0],q[0]+q[1]-1-y)-g;o[1]=e[2];o[2]=e[3];o[3]=q[1];return o}};
export function skins(){const L=8,D=new Uint8Array(N*N*4*L);const hq=v=>Math.round(cl(v)*16)/16;const put=(l,x,y,h,t,m,a)=>{const i=((l*N+y)*N+x)*4;D[i]=cl(h)*255;D[i+1]=cl(t)*255;D[i+2]=cl(m)*255;D[i+3]=cl(a)*255};
 const n1=fb(11,4,5),n2=fb(31,16,4),n3=fb(51,64,2),h1=mk(3),h2=mk(4);
 const cr=stones(61,9,9,.9),cr2=stones(71,23,21,.9),br=courses(5,4,4,10,12,1),as=courses(9,13,20,20,42,1),ru=stones(81,22,34,.72),ru2=stones(91,40,60,.7),co=stones(101,58,64,.62),fl=courses(13,26,40,26,56,1),wd=courses(17,7,11,90,220,0),pe=stones(111,70,70,.9);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=n1(x,y),b=n2(x,y),c=n3(x,y),h=h1(x,y),g=h2(x,y);
  {// plaster over rubble and brick: .r the plaster, .g what's under it, .b how far gone it is, .a tone
   const wx=x+(b-.5)*46|0,wy=y+(c-.5)*22+(a-.5)*40|0,k=cr((wx+N*2)&M,(wy+N*2)&M)[0],k2=cr2((wx+N*2)&M,(wy+N*2)&M)[0];const hair=k<.030&&b>.44?1:k2<.045&&a>.56?.6:0;
   let p=.80+Math.round((b-.5)*3)*.0625+(h>.985?-.0625:0)-hair*.22;const S2=ru2(x,y),B=br(x,y);const bk=a+b*.25>.62;const u=bk?(B[0]<0?.16:.44+B[1]*.10):(S2[0]<.10?.12:.34+S2[1]*.22+(S2[0]>.25?.06:0));const t2=bk?(B[0]<0?.62:.30+B[1]*.34):(S2[0]<.10?.5:.25+S2[1]*.45);
   const i=(y*N+x)*4;D[i]=hq(p)*255;D[i+1]=hq(u)*255;D[i+2]=cl(a*.62+b*.30+c*.14)*255;D[i+3]=cl(.5+(a-.5)*.9+(b-.5)*.5+(h-.5)*.16-hair*.5)*255}
  {const e=as(x,y);const chip=e[0]<2&&g>.80?-.2:0;let p=e[0]<0?.18+(h>.7?.06:0):.70+e[1]*.24+chip+(b>.63&&e[0]>1?-.10:0)+(h>.985?-.06:0);put(1,x,y,hq(p),e[0]<0?.30:.42+e[2]*.34+(h-.5)*.12+(b-.5)*.2,e[1],cl(a*.6+b*.4))}
  {const e=ru((x+(c-.5)*5+N)&M,(y+(b-.5)*7+N)&M),d=e[0];let p=d<.09?.06+(h>.6?.07:0):Math.min(1,.34+e[1]*.26+Math.min(.40,(d-.05)*1.15))+(h>.985?-.06:0)+(c-.5)*.1;put(2,x,y,hq(p),d<.09?.24:.34+e[1]*.42+(h-.5)*.14+(c-.5)*.16,e[1],cl(a*.6+b*.4))}
  {const e=co(x,y),d=e[0],miss=e[1]>.965;let p=miss?.10+(h>.5?.06:0):d<.11?.10+(h>.6?.06:0):Math.min(1,.40+e[1]*.22+Math.min(.42,(d-.06)*1.05));put(3,x,y,hq(p),miss?.2:d<.11?.20:.32+e[1]*.42+(h-.5)*.16,e[1],cl(a*.65+b*.35))}
  {const e=fl(x,y);const k=cr((x*2+(b-.5)*30+N*4|0)&M,(y*2+(c-.5)*30+N*4|0)&M)[0];const crack=k<.028&&e[1]>.55;let p=e[0]<0?.16:.72+e[1]*.22-(crack?.22:0)-(e[0]<1&&g>.6?.12:0)+(b>.62?-.06:0);put(4,x,y,hq(p),e[0]<0?.26:.44+e[2]*.30+(h-.5)*.10-(crack?.14:0),e[1],cl(a*.65+b*.35))}
  {const e=wd(x,y);const gr=vnoiseG(x,y);let p=e[0]<=0?.30:.74+e[1]*.18+(gr>.74?-.14:gr<.2?.06:0);put(5,x,y,hq(p),e[0]<=0?.18:.40+e[2]*.28+(gr-.5)*.42,e[1],b)}
  {const e=pe(x,y);const pb=e[1]>.86&&e[0]>.16;let p=.42+(a-.5)*.5+(b-.5)*.45+(h-.5)*.12+(pb?.25:0);put(6,x,y,hq(p),.46+(a-.5)*.5+(h-.5)*.22+(pb?.22:0),pb?1:0,b)}
  {put(7,x,y,hq(.80+(a-.5)*.30+(b-.5)*.34),.5+(h-.5)*.16+(b-.5)*.5,h,a)}}
 const t=new T.DataArrayTexture(D,N,N,L);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
// long thin streaks for wood grain
const gA=mk(201),gB=mk(202);function vnoiseG(x,y){const s=y,k=Math.floor(x/18+gB(s&63,7)*9)&31;const a=gA(k,s&255),b=gA((k+1)&31,s&255),f=(x/18+gB(s&63,7)*9)%1;return mix(a,b,f*f*(3-2*f))}
