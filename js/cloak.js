// The cloak: a sheet of joined points that hangs from his shoulders, drags through the air, and is kept outside his body.
import * as T from 'three';import {B} from './anim.js';import {cl,mix,vn} from './util.js';import {HEAD,COMMON} from './shade.js';import {hgt} from './city.js';
const W=13,H=17,LEN=1.13,SUB=3;
const VS=`${HEAD}
in vec3 position,normal;in vec2 uv;uniform mat4 projectionMatrix,viewMatrix;uniform float th;out vec3 vP,vN;out vec2 vU;void main(){vP=position+normal*th;vN=normal;vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const FS=`${HEAD}
in vec3 vP,vN;in vec2 vU;layout(location=0) out vec4 o;uniform vec3 c1,c2,c3,ct;uniform float side,hidden;${COMMON}
void main(){if(hidden>.01&&h12(floor(gl_FragCoord.xy/2.))<hidden)discard;vec2 u=vU*vec2(30.,38.),v=floor(u);float h=h12(v),h2=h12(floor(vec2(v.x*.5,0.)));
 if(v.y>=37.-floor(h12(vec2(floor(v.x/2.),7.))*3.))discard; // ragged hem
 vec3 N=normalize(vN)*side;if(!gl_FrontFacing)N=N;float ed=min(v.x,29.-v.x);bool tr=ed<1.||(v.y>32.&&v.y<34.);vec3 c=side>0.?mix(c1,c2,.25+.5*h):c3*(.85+.3*h);if(tr)c=ct*(.8+.35*h);c*=c;c*=.90+.16*h2;c*=mix(1.,.72,smoothstep(.75,1.,vU.y)*.6);
 vec3 L=light(vP+vec3(0,.08,0),N,c,0.,.55);vec3 e=normalize(eye-vP);float rim=pow(1.-abs(dot(e,N)),3.);L+=(skyC*.5+sunC*.08)*c*rim*1.4+rim*night*vec3(.050,.070,.125);o=vec4(fog(L,vP),1.);}`;
const DV=`${HEAD}
in vec3 position,normal;in vec2 uv;uniform mat4 projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
export class Cloak{
 constructor(gfx,look){const n=W*H;this.x=new Float32Array(n*3);this.p=new Float32Array(n*3);this.n=n;this.first=true;this.t=0;this.wind=[0,0,0];const con=this.con=[];const wd=j=>mix(.46,1.10,Math.pow(j/(H-1),.8)),R=(a,b,k)=>{const f=i=>[(i%W/(W-1)-.5)*wd(i/W|0),(i/W|0)/(H-1)*LEN];const p=f(a),q=f(b);con.push([a,b,Math.hypot(p[0]-q[0],p[1]-q[1]),k])};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const o=j*W+i;if(i<W-1)R(o,o+1,1);if(j<H-1)R(o,o+W,1);if(i<W-1&&j<H-1){R(o,o+W+1,.55);R(o+1,o+W,.55)}if(j<H-2)R(o,o+2*W,.12);if(i<W-2)R(o,o+2,.10)}
  this.c=new Float32Array(con.length*4);con.forEach((c,i)=>this.c.set(c,i*4));
  const w=this.w=(W-1)*SUB+1,h=this.h=(H-1)*SUB+1;const g=this.g=new T.BufferGeometry();this.vp=new Float32Array(w*h*3);this.vn=new Float32Array(w*h*3);const uv=[],id=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++){uv.push(i/(w-1),j/(h-1));if(i<w-1&&j<h-1){const o=j*w+i;id.push(o,o+1,o+w,o+1,o+w+1,o+w)}}g.setAttribute('position',new T.BufferAttribute(this.vp,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(this.vn,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(id);
  this.hidden={value:0};const mk=(side,th)=>{const m=gfx.raw(VS,FS);Object.assign(m.uniforms,{th:{value:th},side:{value:side},hidden:this.hidden,c1:{value:look.main},c2:{value:look.dark},c3:{value:look.line},ct:{value:look.trim}});m.side=side>0?T.FrontSide:T.BackSide;(gfx.extra||=[]).push(m);const e=new T.Mesh(g,m);e.frustumCulled=false;gfx.scene.add(e);(this.ms||=[]).push(m);return e};this.out=mk(1,.012);this.inn=mk(-1,-.004);const d=gfx.dep(DV);this.sh=new T.Mesh(g,d);this.sh.frustumCulled=false;gfx.shad.add(this.sh)}
 dye(l){for(const m of this.ms){m.uniforms.c1.value=l.main;m.uniforms.c2.value=l.dark;m.uniforms.c3.value=l.line;m.uniforms.ct.value=l.trim}}
 anchors(sk,o){for(let i=0;i<W;i++){const t=i/(W-1)*2-1,a=t*1.72;const x=Math.sin(a)*.245,z=-.035-Math.cos(a)*.150,y=1.475-Math.abs(t)**2*.045;const p=sk.at(B.s3,x,y,z);o[i*3]=p[0];o[i*3+1]=p[1];o[i*3+2]=p[2]}}
 // balls and rods that stand in for the body
 caps(sk){const P=sk.P,c=[];const C=(a,b,r)=>c.push([...a,...b,r]);C(sk.at(B.s3,-.08,1.36,-.025),sk.at(B.s3,.08,1.36,-.025),.150);C(sk.at(B.s2,-.05,1.20,-.02),sk.at(B.s2,.05,1.20,-.02),.142);C(sk.at(B.pel,-.06,.97,-.02),sk.at(B.pel,.06,.97,-.02),.160);C(sk.at(B.pel,-.07,.86,-.02),sk.at(B.pel,.07,.86,-.02),.165);C(P[B.tL],P[B.kL],.125);C(P[B.tR],P[B.kR],.125);C(P[B.kL],P[B.fL],.092);C(P[B.kR],P[B.fR],.092);C(P[B.uL],P[B.lL],.080);C(P[B.uR],P[B.lR],.080);C(P[B.lL],P[B.hL],.066);C(P[B.lR],P[B.hR],.066);C(sk.at(B.head,0,1.69,-.05),sk.at(B.head,0,1.60,-.03),.150);return c}
 reset(){this.first=true}
 step(sk,dt,o){const x=this.x,p=this.p,n=this.n;const A=this.A||(this.A=new Float32Array(W*3)),A0=this.A0||(this.A0=new Float32Array(W*3));A0.set(A);this.anchors(sk,A);const cap=this.caps(sk);
  if(this.first||Math.hypot(A[0]-A0[0],A[1]-A0[1],A[2]-A0[2])>3){this.first=false;A0.set(A);const f=o.face;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=(j*W+i)*3,t=i/(W-1)-.5;x[k]=A[i*3]-Math.sin(f)*j*.008+Math.cos(f)*t*j*.02;x[k+1]=A[i*3+1]-j/(H-1)*LEN;x[k+2]=A[i*3+2]-Math.cos(f)*j*.008-Math.sin(f)*t*j*.02}p.set(x);this.cap0=cap.map(c=>c.slice())}
  {const m=(W>>1)*3,kx=.34,ky=.62,dx=(A[m]-A0[m])*kx,dy=(A[m+1]-A0[m+1])*ky,dz=(A[m+2]-A0[m+2])*kx;for(let q=W*3;q<n*3;q+=3){const u=(q/3/W|0)/(H-1);const g=1-u*.35;x[q]+=dx*g;p[q]+=dx*g;x[q+1]+=dy*g;p[q+1]+=dy*g;x[q+2]+=dz*g;p[q+2]+=dz*g}}
  const N=cl(Math.ceil(dt/.0056),1,6),h=dt/N;this.t+=dt;const c=this.c,C0=this.cap0;const vb=o.vel;
  for(let s=0;s<N;s++){const k=(s+1)/N,tt=this.t-dt+dt*k;
   // the air: steady breeze, gusts that travel down the cloth, and the rush of his own speed
   const g=.5+.5*Math.sin(tt*.7)*Math.sin(tt*1.9+1),gx=o.wind[0]*(.5+g),gz=o.wind[2]*(.5+g);const drag=Math.exp(-1.1*h);
   for(let j=1;j<H;j++)for(let i=0;i<W;i++){const q=(j*W+i)*3;let vx=(x[q]-p[q])/h,vy=(x[q+1]-p[q+1])/h,vz=(x[q+2]-p[q+2])/h;
     const a=q-3*(i>0?1:0),b=q+3*(i<W-1?1:0),d=q-W*3,e=j<H-1?q+W*3:q;const ux=x[b]-x[a],uy=x[b+1]-x[a+1],uz=x[b+2]-x[a+2],wx=x[e]-x[d],wy=x[e+1]-x[d+1],wz=x[e+2]-x[d+2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
     const fl=Math.sin(tt*11+j*.62-i*.35)*.5+Math.sin(tt*17.3+j*.9+i*.8)*.35,sp=Math.min(1,Math.hypot(vx-gx,vy,vz-gz)/7);const rx=gx-vx+nx*fl*sp*4.2,ry=-vy+ny*fl*sp*4.2,rz=gz-vz+nz*fl*sp*4.2;const f=(rx*nx+ry*ny+rz*nz)*5.2;const t1=.55;
     vx+=(nx*f+rx*t1)*h;vy+=(ny*f+ry*t1-15.5)*h;vz+=(nz*f+rz*t1)*h;vx*=drag;vy*=drag;vz*=drag;const sv=Math.hypot(vx,vy,vz);if(sv>26){const m=26/sv;vx*=m;vy*=m;vz*=m}
     p[q]=x[q];p[q+1]=x[q+1];p[q+2]=x[q+2];x[q]+=vx*h;x[q+1]+=vy*h;x[q+2]+=vz*h}
   for(let i=0;i<W*3;i++){x[i]=mix(A0[i],A[i],k);p[i]=x[i]}
   for(let it=0;it<3;it++){for(let i=0;i<c.length;i+=4){const a=c[i]*3,b=c[i+1]*3,wa=c[i]<W?0:1,wb=c[i+1]<W?0:1;if(!wa&&!wb)continue;const dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6;if(c[i+3]<.2&&d>=c[i+2])continue;const m=(d-c[i+2])/d*c[i+3]/(wa+wb);if(wa){x[a]+=dx*m;x[a+1]+=dy*m;x[a+2]+=dz*m}if(wb){x[b]-=dx*m;x[b+1]-=dy*m;x[b+2]-=dz*m}}
    // no point may be further from its shoulder than the cloth is long
    for(let j=1;j<H;j++)for(let i=0;i<W;i++){const q=(j*W+i)*3,a=i*3,m=j/(H-1)*LEN*1.05+.02;const dx=x[q]-x[a],dy=x[q+1]-x[a+1],dz=x[q+2]-x[a+2],d=dx*dx+dy*dy+dz*dz;if(d>m*m){const f=m/Math.sqrt(d);x[q]=x[a]+dx*f;x[q+1]=x[a+1]+dy*f;x[q+2]=x[a+2]+dz*f}}
    for(let u=0;u<cap.length;u++){const a=C0[u],b=cap[u];const ax=mix(a[0],b[0],k),ay=mix(a[1],b[1],k),az=mix(a[2],b[2],k),bx=mix(a[3],b[3],k)-ax,by=mix(a[4],b[4],k)-ay,bz=mix(a[5],b[5],k)-az,L=bx*bx+by*by+bz*bz||1,r=b[6]+.022;for(let q=W*3;q<n*3;q+=3){const dx=x[q]-ax,dy=x[q+1]-ay,dz=x[q+2]-az;const t=cl((dx*bx+dy*by+dz*bz)/L);const ex=dx-bx*t,ey=dy-by*t,ez=dz-bz*t,d=ex*ex+ey*ey+ez*ez;if(d<r*r&&d>1e-9){const m=r/Math.sqrt(d)-1;x[q]+=ex*m;x[q+1]+=ey*m;x[q+2]+=ez*m;const fr=.18;p[q]=mix(p[q],x[q],fr);p[q+1]=mix(p[q+1],x[q+1],fr);p[q+2]=mix(p[q+2],x[q+2],fr)}}}
    // keep it behind him rather than swinging round to the front
    const fx=Math.sin(o.face),fz=Math.cos(o.face);if(o.back!==0)for(let j=2;j<H;j++)for(let i=0;i<W;i++){const q=(j*W+i)*3;const d=(x[q]-o.pos[0])*fx+(x[q+2]-o.pos[2])*fz;if(d>.16){const m=(d-.16)*.5;x[q]-=fx*m;x[q+2]-=fz*m}}
    {const lim=o.vel[1]<-7?.55*cl((-o.vel[1]-7)/9):.0;for(let j=1;j<H;j++)for(let i=0;i<W;i++){const q=(j*W+i)*3,m=A[(W>>1)*3+1]-.10-j*.012+lim;if(x[q+1]>m){const d=(x[q+1]-m)*.35;x[q+1]-=d;p[q+1]-=d*.4}}}
    if(o.floor!=null)for(let q=W*3;q<n*3;q+=3){const y=o.slope?o.floor+(x[q]-o.pos[0])*o.slope[0]+(x[q+2]-o.pos[2])*o.slope[1]:o.floor;if(x[q+1]<y+.025){x[q+1]=y+.025;p[q]=mix(p[q],x[q],.5);p[q+2]=mix(p[q+2],x[q+2],.5)}}
    if(o.wall){const w=o.wall;for(let q=W*3;q<n*3;q+=3){const d=(x[q]-w.p[0])*w.n[0]+(x[q+2]-w.p[2])*w.n[1];if(d<.05){x[q]+=w.n[0]*(.05-d);x[q+2]+=w.n[1]*(.05-d)}}}}}
  this.cap0=cap;this.draw()}
 draw(){const x=this.x,w=this.w,h=this.h,V=this.vp,M=this.vn;const cr=(a,b,c,d,t)=>{const t2=t*t,t3=t2*t;return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t2+(3*b-a-3*c+d)*t3)};const tmp=this.tmp||(this.tmp=new Float32Array(w*H*3));
  for(let j=0;j<H;j++)for(let i=0;i<w;i++){const u=i/SUB,k=Math.min(u|0,W-2),t=u-k,a=Math.max(0,k-1),d=Math.min(W-1,k+2);for(let c=0;c<3;c++)tmp[(j*w+i)*3+c]=cr(x[(j*W+a)*3+c],x[(j*W+k)*3+c],x[(j*W+k+1)*3+c],x[(j*W+d)*3+c],t)}
  for(let j=0;j<h;j++){const u=j/SUB,k=Math.min(u|0,H-2),t=u-k,a=Math.max(0,k-1),d=Math.min(H-1,k+2);for(let i=0;i<w*3;i++)V[j*w*3+i]=cr(tmp[a*w*3+i],tmp[k*w*3+i],tmp[(k+1)*w*3+i],tmp[d*w*3+i],t)}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=(j*w+i)*3,a=(j*w+Math.max(0,i-1))*3,b=(j*w+Math.min(w-1,i+1))*3,c=(Math.max(0,j-1)*w+i)*3,d=(Math.min(h-1,j+1)*w+i)*3;const ux=V[b]-V[a],uy=V[b+1]-V[a+1],uz=V[b+2]-V[a+2],vx=V[d]-V[c],vy=V[d+1]-V[c+1],vz=V[d+2]-V[c+2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;M[o]=nx/l;M[o+1]=ny/l;M[o+2]=nz/l}
  this.g.attributes.position.needsUpdate=true;this.g.attributes.normal.needsUpdate=true}
}
