// The skins: every wall, road and plank is a field of two-centimetre blocks with real heights, worked out once when the game loads.
import * as T from 'three';import {rng,cl,mix} from './util.js';
export const TN=512,LAY={plaster:0,ashlar:1,rubble:2,cobble:3,flag:4,wood:5,earth:6,rough:7};
const N=TN,M=N-1;
const mk=s=>{const p=new Float32Array(4096),r=rng(s);for(let i=0;i<4096;i++)p[i]=r();return(x,y)=>p[(Math.imul(x,73)+Math.imul(y,1291)+((x*y)&255))&4095]};
// value noise that wraps: f cells across the tile
const vnoise=(h,f)=>(x,y)=>{const u=x*f/N,v=y*f/N,i=Math.floor(u),j=Math.floor(v);let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const w=(p,q)=>h(((p%f)+f)%f,((q%f)+f)%f);return mix(mix(w(i,j),w(i+1,j),a),mix(w(i,j+1),w(i+1,j+1),a),b)};
const fb=(s,f,o=4)=>{const n=[];for(let i=0;i<o;i++)n.push(vnoise(mk(s+i*7),f<<i));return(x,y)=>{let a=.5,t=0,w=0;for(const g of n){t+=g(x,y)*a;w+=a;a*=.5}return t/w}};
// scattered stones: returns [distance to the joint, which stone, distance from its middle]
const stones=(s,fx,fy,j)=>{const a=mk(s),b=mk(s+1),c=mk(s+2),o=[0,0,0,0,0,0];return(x,y)=>{const u=x*fx/N,v=y*fy/N,i=Math.floor(u),k=Math.floor(v);let d1=9,d2=9,id=0;for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){const I=((i+p)%fx+fx)%fx,K=((k+q)%fy+fy)%fy;const X=i+p+.5+(k+q&1?.25:-.25)+(a(I,K)-.5)*j,Y=k+q+.5+(b(I,K)-.5)*j,dx=X-u,dy=(Y-v),d=Math.max(Math.abs(dx)*.92,Math.abs(dy))*.55+Math.sqrt(dx*dx+dy*dy)*.45;if(d<d1){d2=d1;d1=d;id=c(I,K);o[3]=-dx;o[4]=-dy;o[5]=K*fx+I}else if(d<d2)d2=d}o[0]=d2-d1;o[1]=id;o[2]=d1;return o}};
// coursed masonry: rows of different heights, stones of different lengths
const courses=(s,h0,h1,w0,w1,g)=>{const r=rng(s),rows=[];let y=0;while(y<N){let h=Math.round(mix(h0,h1,r()));if(N-y-h<h0)h=N-y;const cuts=[];let x=Math.floor(r()*w0);const x0=x;while(x<x0+N){let w=Math.round(mix(w0,w1,r()));if(x0+N-x-w<w0)w=x0+N-x;cuts.push([x,w,r(),r()]);x+=w}rows.push([y,h,cuts]);y+=h}const Rw=new Uint16Array(N);rows.forEach((q,i)=>{for(let k=q[0];k<q[0]+q[1];k++)Rw[k]=i});const o=[0,0,0,0];const fn=(x,y)=>{const q=rows[Rw[y]];let X=x;const c=q[2];if(X<c[0][0])X+=N;let k=0;while(k<c.length-1&&X>=c[k+1][0])k++;const e=c[k];o[0]=Math.min(X-e[0],e[0]+e[1]-1-X,y-q[0],q[0]+q[1]-1-y)-g;o[1]=e[2];o[2]=e[3];o[3]=q[1];return o};fn.rows=rows;return fn};
// how far one stone stands out of a wall: about two in five come well forward and make a hold, the others sit back in their bed
export const stand=id=>id>.66?.66+(id-.66)*1.0:.15+id*.38;
const sst=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const bulge=(e,n)=>{const d=e[0],k=sst(.045,.125,d);return cl(.03+k*(stand(e[1])*(.80+.20*sst(.1,.42,d))*(1+.20*cl(e[4],-.6,.6))+n))};
const LB2=new Int16Array(N*N),LB0=new Int16Array(N*N);let DD=null,AR=null;
// the same height the picture is drawn from, for hands and feet. lay 2: rubble. lay 0: what's under fallen plaster
export const SA=.145,PL=.036;
export function high(lay,x,y,th,pr){const i=((lay*N+(y&M))*N+(x&M))*4;if(lay===1)return cl((DD[i]/255-.3)*3)*(pr&&DD[i+2]/255>PRD?.070+.17*(DD[i+2]/255-PRD):.010);return lay?DD[i]/255*SA:DD[i+2]>th?DD[i+1]/255*SA:PL}
export const patch=(x,y)=>{skins();return DD[((7*N+(y&M))*N+(x&M))*4+3]/255};
export const PRD=.66; // dressed stone: one block in three has been set proud of the rest
// every stone that's shaped well enough to hold on to: where its top edge runs, how far out it stands. Worked out once from the picture itself
const RK={};export function rocks(lay){if(RK[lay])return RK[lay];if(lay===1){const G=new Map(),L=[];for(const[y,h,cuts]of AR)for(const[x,w,id]of cuts)if(id>PRD+.004&&w>8){const r={x0:x+2,x1:x+w-3,y0:y+h-2,y1:y+h-2,h:.5+id*.5,id};L.push(r);const k=((r.y0&M)>>5)*16+(((r.x0+r.x1)>>1&M)>>5);(G.get(k)||G.set(k,[]).get(k)).push(r)}return RK[1]={L,G}}const LB=lay?LB2:LB0,fx=lay?22:26,fy=lay?33:40,at=(l,x,y)=>LB[((y&M)*N)+(x&M)],out=[];
 for(let K=0;K<fy;K++)for(let I=0;I<fx;I++){const id=K*fx+I,cx=Math.round((I+.5)*N/fx),cy=Math.round((K+.5)*N/fy),rx=Math.ceil(N/fx*1.25),ry=Math.ceil(N/fy*1.25),top=[];for(let x=-rx;x<=rx;x++){let t=-99;for(let y=ry;y>=-ry;y--)if(at(lay,cx+x,cy+y)===id){t=y;break}top.push(t)}
  let b=-99,bi=0;for(let i=1;i<top.length-1;i++){const v=Math.min(top[i],top[i-1]+1,top[i+1]+1);if(v>b){b=v;bi=i}}if(b<-90)continue;let a=bi,c=bi;while(a>0&&top[a-1]>b-4)a--;while(c<top.length-1&&top[c+1]>b-4)c++;if(c-a<4)continue;const x0=cx-rx+a,x1=cx-rx+c;let h=0,g=0;for(let x=x0;x<=x1;x++){const i=((lay*N+((cy+b-3)&M))*N+(x&M))*4;h=Math.max(h,DD[i+(lay?0:1)]);g=Math.max(g,DD[i+2])}
  out.push({x0,x1,y0:cy+Math.min(b,top[a]),y1:cy+Math.min(b,top[c]),h:h/255,id})}
 // sorted into a grid so a wall can ask for just its own
 const G=new Map();for(const r of out){const k=((r.y0&M)>>5)*16+(((r.x0+r.x1)>>1&M)>>5);(G.get(k)||G.set(k,[]).get(k)).push(r)}return RK[lay]={L:out,G}}
let TT=null;export function skins(){return TT||=skins1()}
function skins1(){const L=8,D=new Uint8Array(N*N*4*L);const hq=v=>Math.round(cl(v)*16)/16;const put=(l,x,y,h,t,m,a)=>{const i=((l*N+y)*N+x)*4;D[i]=cl(h)*255;D[i+1]=cl(t)*255;D[i+2]=cl(m)*255;D[i+3]=cl(a)*255};
 const n1=fb(11,4,5),n2=fb(31,16,4),n3=fb(51,64,2),h1=mk(3),h2=mk(4);
 const cr=stones(61,9,9,.9),cr2=stones(71,23,21,.9),br=courses(5,4,4,10,12,1),as=courses(9,13,20,20,42,1),ru=stones(81,22,33,.84),ru2=stones(91,26,40,.84),co=stones(101,58,64,.62),fl=courses(13,26,40,26,56,1),wd=courses(17,7,11,90,220,0),pe=stones(111,70,70,.9);
 AR=as.rows;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=n1(x,y),b=n2(x,y),c=n3(x,y),h=h1(x,y),g=h2(x,y);
  {// plaster over rubble and brick: .r the plaster, .g what's under it, .b how far gone it is, .a tone
   const wx=x+(b-.5)*46|0,wy=y+(c-.5)*22+(a-.5)*40|0,k=cr((wx+N*2)&M,(wy+N*2)&M)[0],k2=cr2((wx+N*2)&M,(wy+N*2)&M)[0];const hair=k<.030&&b>.44?1:k2<.045&&a>.56?.6:0;
   let p=.80+Math.round((b-.5)*3)*.0625+(h>.985?-.0625:0)-hair*.22;const S2=ru2(x,y),B=br(x,y);const bk=a+b*.25>.74;const u=bk?(B[0]<0?.16:.44+B[1]*.10):bulge(S2,(c-.5)*.06);const t2=bk?(B[0]<0?.62:.30+B[1]*.34):(S2[0]<.10?.5:.25+S2[1]*.45);
   const i=(y*N+x)*4;D[i]=hq(p)*255;D[i+1]=hq(u)*255;D[i+2]=cl(a*.62+b*.30+c*.14)*255;LB0[y*N+x]=bk||S2[0]<.075?-1:S2[5];D[i+3]=cl(.5+(a-.5)*.9+(b-.5)*.5+(h-.5)*.16-hair*.5)*255}
  {const e=as(x,y);const chip=e[0]<2&&g>.80?-.2:0;let p=e[0]<0?.18+(h>.7?.06:0):.70+e[1]*.24+chip+(b>.63&&e[0]>1?-.10:0)+(h>.985?-.06:0);put(1,x,y,hq(p),e[0]<0?.30:.42+e[2]*.34+(h-.5)*.12+(b-.5)*.2,e[1],cl(a*.6+b*.4))}
  {const e=ru((x+(c-.5)*5+N)&M,(y+(b-.5)*7+N)&M),d=e[0];LB2[y*N+x]=d<.075?-1:e[5];const p=bulge(e,(c-.5)*.08+(h>.985?-.05:0));put(2,x,y,p,d<.085?.20+.06*h:.36+e[1]*.36+(stand(e[1])>.55?.07:0)+(h-.5)*.14+(c-.5)*.16-(1-Math.min(1,(d-.085)*6))*.10,e[1],cl(a*.6+b*.4))}
  {const e=co(x,y),d=e[0],miss=e[1]>.965;let p=miss?.10+(h>.5?.06:0):d<.11?.10+(h>.6?.06:0):Math.min(1,.40+e[1]*.22+Math.min(.42,(d-.06)*1.05));put(3,x,y,hq(p),miss?.2:d<.11?.20:.32+e[1]*.42+(h-.5)*.16,e[1],cl(a*.65+b*.35))}
  {const e=fl(x,y);const k=cr((x*2+(b-.5)*30+N*4|0)&M,(y*2+(c-.5)*30+N*4|0)&M)[0];const crack=k<.028&&e[1]>.55;let p=e[0]<0?.16:.72+e[1]*.22-(crack?.22:0)-(e[0]<1&&g>.6?.12:0)+(b>.62?-.06:0);put(4,x,y,hq(p),e[0]<0?.26:.44+e[2]*.30+(h-.5)*.10-(crack?.14:0),e[1],cl(a*.65+b*.35))}
  {const e=wd(x,y);const gr=vnoiseG(x,y);let p=e[0]<=0?.30:.74+e[1]*.18+(gr>.74?-.14:gr<.2?.06:0);put(5,x,y,hq(p),e[0]<=0?.18:.40+e[2]*.28+(gr-.5)*.42,e[1],b)}
  {const e=pe(x,y);const pb=e[1]>.86&&e[0]>.16;let p=.42+(a-.5)*.5+(b-.5)*.45+(h-.5)*.12+(pb?.25:0);put(6,x,y,hq(p),.46+(a-.5)*.5+(h-.5)*.22+(pb?.22:0),pb?1:0,b)}
  {put(7,x,y,hq(.80+(a-.5)*.30+(b-.5)*.34),.5+(h-.5)*.16+(b-.5)*.5,h,a)}}
 DD=D;if(typeof document==='undefined')return D;const t=new T.DataArrayTexture(D,N,N,L);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
// long thin streaks for wood grain
const gA=mk(201),gB=mk(202);function vnoiseG(x,y){const s=y,k=Math.floor(x/18+gB(s&63,7)*9)&31;const a=gA(k,s&255),b=gA((k+1)&31,s&255),f=(x/18+gB(s&63,7)*9)%1;return mix(a,b,f*f*(3-2*f))}
