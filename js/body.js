// People, carved out of small blocks one limb at a time, so every joint bends cleanly.
import * as T from 'three';import {REST,NB,B} from './anim.js';import {hex,rng,mix,cl,hy,qm,qa,qi,qv,ss,S as sin} from './util.js';import {HEAD,COMMON} from './shade.js';
const Vx=.03;export const XB=3,BW=(NB+XB)*3+1;
// one carved piece: shape, where, how big, colour, slot (which dye it takes) ; later pieces paint over earlier ones
export const E=(b,x,y,z,a,c,d,col,o={})=>({b,k:'e',x,y,z,a,c,d,col,...o}),X=(b,x,y,z,a,c,d,col,o={})=>({b,k:'b',x,y,z,a,c,d,col,...o}),Cp=(b,p,q,r1,r2,col,o={})=>({b,k:'c',p,q,r1,r2,col,x:(p[0]+q[0])/2,y:(p[1]+q[1])/2,z:(p[2]+q[2])/2,...o});
export const mir=L=>[...L,...L.map(s=>{const m={...s,b:MB[s.b]??s.b,x:-s.x};if(s.p){m.p=[-s.p[0],s.p[1],s.p[2]];m.q=[-s.q[0],s.q[1],s.q[2]]}if(s.f){const f=s.f;m.f=(x,y,z)=>f(-x,y,z)}return m})];
const MB={};for(const k in B)if(/L$/.test(k)){MB[B[k]]=B[k.replace(/L$/,'R')]}
const inside=(s,x,y,z)=>{if(s.f&&!s.f(x,y,z))return false;if(s.k==='e'){const u=(x-s.x)/s.a,v=(y-s.y)/s.c,w=(z-s.z)/s.d;return u*u+v*v+w*w<=1}if(s.k==='b')return Math.abs(x-s.x)<=s.a&&Math.abs(y-s.y)<=s.c&&Math.abs(z-s.z)<=s.d;const p=s.p,q=s.q,dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],t=cl(((x-p[0])*dx+(y-p[1])*dy+(z-p[2])*dz)/(dx*dx+dy*dy+dz*dz));const e=s.e??[1,1,1];return Math.hypot((x-p[0]-dx*t)/e[0],(y-p[1]-dy*t)/e[1],(z-p[2]-dz*t)/e[2])<=mix(s.r1,s.r2,t)};
const S0=s=>s.sm?.07:.17;
const FINE={[B.head]:.0125,[B.neck]:.02,[B.s3]:.024,[B.hL]:.018,[B.hR]:.018,[NB]:.0145,[NB+1]:.0145,[NB+2]:.0165};
export function carve(list,vx0=Vx,fine=FINE){const pos=[],nor=[],col=[],bone=[],idx=[];const by={};for(const s of list)(by[s.b]||=[]).push(s);const r=rng(5);
 for(const b in by){const L=by[b],vx=fine?.[b]??vx0;let lo=[9,9,9],hi=[-9,-9,-9];for(const s of L){const e=s.k==='c'?null:[s.a,s.c,s.d];for(let i=0;i<3;i++){const c=[s.x,s.y,s.z][i];const a=e?c-e[i]:Math.min(s.p[i],s.q[i])-Math.max(s.r1,s.r2)*1.4,d=e?c+e[i]:Math.max(s.p[i],s.q[i])+Math.max(s.r1,s.r2)*1.4;lo[i]=Math.min(lo[i],a);hi[i]=Math.max(hi[i],d)}}
  const o=lo.map(v=>Math.floor(v/vx)-1),n=hi.map((v,i)=>Math.ceil(v/vx)+1-o[i]);const g=new Int16Array(n[0]*n[1]*n[2]).fill(-1),at=(i,j,k)=>i<0||j<0||k<0||i>=n[0]||j>=n[1]||k>=n[2]?-1:g[(k*n[1]+j)*n[0]+i];
  for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){const x=(i+o[0]+.5)*vx,y=(j+o[1]+.5)*vx,z=(k+o[2]+.5)*vx;for(let s=L.length-1;s>=0;s--)if(inside(L[s],x,y,z)){g[(k*n[1]+j)*n[0]+i]=L[s].cut?-1:s;break}}
  // cloth and skin are shaded as the round thing they are, not as a flight of steps
  const sm=b>=NB?.92:+b===B.head||+b===B.neck?.6:.42,gc=new Map();const soft=(i,j,k,d)=>{const key=(k*n[1]+j)*n[0]+i;let g=gc.get(key);if(!g){g=[0,0,0];for(let c=-2;c<=2;c++)for(let q=-2;q<=2;q++)for(let a=-2;a<=2;a++)if((a||q||c)&&at(i+a,j+q,k+c)<0){const w=1/(a*a+q*q+c*c);g[0]+=a*w;g[1]+=q*w;g[2]+=c*w}const l=Math.hypot(...g)||1;g=g.map(v=>v/l);gc.set(key,g)}const v=[0,1,2].map(q=>d[q]*(1-sm)+g[q]*sm),l=Math.hypot(...v)||1;return v.map(q=>q/l*127)};
  const D=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){const s=at(i,j,k);if(s<0)continue;const S=L[s];const vv=S0(L[s]);let vr=1-vv/2+vv*r();const c=S.pat?S.pat((i+o[0]+.5)*vx,(j+o[1]+.5)*vx,(k+o[2]+.5)*vx,r)||S.col:S.col;
   for(let f=0;f<6;f++){const d=D[f];if(at(i+d[0],j+d[1],k+d[2])>=0)continue;const a=f>>1,u=(a+1)%3,v=(a+2)%3,base=pos.length/3;const p0=[i+o[0],j+o[1],k+o[2]];
    // darker in the corners where blocks meet
    for(const[su,sv]of[[0,0],[1,0],[1,1],[0,1]]){const p=p0.slice();p[a]+=d[a]>0?1:0;p[u]+=su;p[v]+=sv;pos.push(p[0]*vx,p[1]*vx,p[2]*vx);nor.push(...soft(i,j,k,d,b));let oc=0;const q=[i+d[0],j+d[1],k+d[2]];const e1=q.slice();e1[u]+=su?1:-1;const e2=q.slice();e2[v]+=sv?1:-1;const e3=e1.slice();e3[v]+=sv?1:-1;if(at(...e1)>=0)oc++;if(at(...e2)>=0)oc++;if(at(...e3)>=0)oc++;const ao=(1-oc*.17)*vr*(S.b===B.head&&S.dk?.5:1);col.push(cl(c[0]*ao),cl(c[1]*ao),cl(c[2]*ao),(S.slot||0)/16+(S.gl?.5:0));bone.push(+b)}
    idx.push(...(d[a]>0?[base,base+1,base+2,base,base+2,base+3]:[base,base+2,base+1,base,base+3,base+2]))}}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(new Int8Array(nor),3,true));G.setAttribute('col',new T.BufferAttribute(new Uint8Array(col.map(v=>Math.round(v*255))),4,true));G.setAttribute('bone',new T.Float32BufferAttribute(bone,1));G.setIndex(idx);return G}
export const VS=`${HEAD}
in vec3 position,normal;in vec4 col;in float bone;
#ifdef CROWD
in float row;in vec3 d1,d2,d3,d4;
#else
const float row=0.;
#endif
uniform sampler2D bt;uniform float time,hw;uniform mat4 projectionMatrix,viewMatrix;out vec3 vP,vN,vC;out vec2 vG;out vec3 vL;
void main(){int b=int(bone+.5)*3,r=int(row+.5);vec4 a=texelFetch(bt,ivec2(b,r),0),c=texelFetch(bt,ivec2(b+1,r),0),d=texelFetch(bt,ivec2(b+2,r),0);vec4 p=vec4(position,1.);if(b>65){float w=smoothstep(.02,-.16,p.z)*.8+smoothstep(.06,.12,p.z)*.7+smoothstep(1.50,1.36,p.y);p.xyz+=vec3(sin(p.y*34.+time*15.+p.z*18.),sin(p.x*30.+time*13.)*.5,sin(p.y*26.-time*17.+p.x*20.))*hw*w;}vP=vec3(dot(a,p),dot(c,p),dot(d,p));vN=normalize(vec3(dot(a.xyz,normal),dot(c.xyz,normal),dot(d.xyz,normal)));vec3 k=col.rgb*col.rgb;float s=col.a*255./255.;float gl=step(.49,s);s=floor((s-gl*.5)*16.+.5);if(s>4.5&&s<5.5){float tk=texelFetch(bt,ivec2(${(NB+XB)*3},r),0).x;p.y-=tk*.016;p.z-=tk*.004;vP=vec3(dot(a,p),dot(c,p),dot(d,p));}
#ifdef CROWD
 if(s>.5){vec3 t=s<1.5?d1:s<2.5?d2:s<3.5?d3:d4;k*=t*t;}
#endif
 vC=k;vG=vec2(gl,0.);vL=position;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
export const FS=`${HEAD}
in vec3 vP,vN,vC,vL;in vec2 vG;layout(location=0) out vec4 o;uniform float hidden;${COMMON}
void main(){if(hidden>.01&&h12(floor(gl_FragCoord.xy/2.))<hidden)discard;vec3 N=normalize(vN);vec3 L=light(vP+vec3(0,.1,0),N,vC,0.,.12);
 // a little light round the edge so people read against the walls
 vec3 v=normalize(eye-vP);float rim=pow(1.-max(dot(v,N),0.),3.);L+=(skyC*.5+sunC*.10)*vC*rim*1.4+rim*(skyC*.02+night*vec3(.050,.070,.125));
 if(vG.x>.5){vec3 r=reflect(-v,N);L+=sunC*pow(max(dot(r,sunD),0.),24.)*.3*shad(vP,N)+mix(skyH,skyC,clamp(r.y,0.,1.))*vC*.5;}
 o=vec4(fog(L,vP),1.);}`;
// ---------------------------------------------------------------- Corin
// the hood isn't part of the head: it has joints of its own, so it can lag, lift and be thrown back
const HU=NB,HT=NB+1,HD=NB+2;
const c=hex;
export const LOOK={cloak:{main:c('#2f4450'),dark:c('#233540'),line:c('#4c2c28'),trim:c('#96713f')},coat:c('#3b3a40'),coat2:c('#2c2b31'),trou:c('#4a3f33'),lea:c('#5a3b24'),lea2:c('#3c2717'),brass:c('#957844'),steel:c('#7d848c'),skin:c('#d8a47c'),hair:c('#4a2c1a'),sash:c('#b8742a'),shirt:c('#cdbd9c')};
export function corin(K=LOOK,hood=true){const L=K.lea,D=K.lea2,W=K.coat,W2=K.coat2,M=K.cloak;const stitch=(a,b,n=.12)=>(x,y,z,r)=>r()<n?b:a;
 const core=[E(B.pel,0,.93,-.012,.158,.115,.118,K.trou),X(B.pel,0,1.00,-.012,.165,.035,.122,L),X(B.pel,0,1.00,.105,.032,.034,.02,K.brass,{gl:1}),
  // skirts of the coat
  Cp(B.pel,[0,.98,-.012],[0,.80,-.012],.150,.185,W,{e:[1.02,1,.80],f:(x,y,z)=>y<.985&&y>.765&&!(Math.abs(x)<.03&&z>0),pat:(x,y,z,r)=>y<.79&&hy(x/1.02,(z+.012)/.8)>.145?K.cloak.trim:r()<.12?W2:W}),X(B.pel,-.165,.95,-.03,.035,.05,.05,L),X(B.pel,-.165,.985,-.03,.038,.015,.053,D),X(B.pel,.10,.95,-.13,.05,.045,.03,L),X(B.pel,.15,.96,.05,.022,.05,.022,K.brass,{gl:1}),X(B.pel,.15,.895,.05,.03,.02,.03,K.brass,{gl:1}),
  E(B.s1,0,1.075,-.012,.150,.10,.108,W,{pat:stitch(W,W2)}),X(B.s1,0,1.045,-.012,.158,.045,.114,K.sash,{pat:(x,y,z,r)=>((y*33|0)&1)?K.sash.map(v=>v*.82):K.sash}),X(B.s1,-.12,1.02,.09,.03,.09,.02,K.sash),
  E(B.s2,0,1.21,-.012,.160,.115,.112,W,{pat:stitch(W,W2)}),X(B.s2,0,1.21,.10,.016,.12,.016,W2),
  E(B.s3,0,1.365,-.018,.190,.135,.124,W,{pat:stitch(W,W2)}),E(B.s3,0,1.45,-.03,.215,.065,.105,W),X(B.s3,0,1.36,.095,.035,.13,.022,K.shirt,{f:(x,y,z)=>Math.abs(x)<(y-1.26)*.35}),
  // strap across the chest
  Cp(B.s3,[-.17,1.46,.07],[.13,1.26,.10],.026,.026,L),Cp(B.s2,[.13,1.27,.095],[.165,1.12,.06],.026,.026,L),X(B.s3,-.02,1.36,.118,.022,.022,.012,K.brass,{gl:1}),Cp(B.s3,[-.17,1.46,-.12],[.15,1.26,-.13],.026,.026,L),
  // short mantle over the shoulders
  E(B.s3,0,1.445,-.025,.268,.105,.158,M.main,{sm:1,f:(x,y,z)=>y>1.415-.10*Math.min(1,Math.abs(x)*4)+(z>0?.02:0)&&!(Math.abs(x)<.045+(1.50-y)*.45&&z>.04),pat:(x,y,z,r)=>y<1.437-.10*Math.min(1,Math.abs(x)*4)+(z>0?.02:0)?M.trim:M.main}),X(B.s3,-.075,1.475,.115,.028,.028,.018,K.brass,{gl:1}),X(B.s3,.075,1.475,.115,.028,.028,.018,K.brass,{gl:1}),X(B.s3,0,1.465,.125,.055,.009,.01,K.brass,{gl:1}),
  // sword on the left, knife at the back
  Cp(B.pel,[.190,1.02,.04],[.232,.46,-.13],.026,.018,D),Cp(B.pel,[.231,.49,-.12],[.234,.44,-.135],.026,.02,K.brass,{gl:1}),
  Cp(B.pel,[-.14,1.03,-.14],[.09,.985,-.155],.022,.018,D),Cp(B.pel,[-.15,1.035,-.14],[-.22,1.05,-.13],.018,.018,L)];
 const arm=K.arm||0,st=K.steel;if(arm>=1)core.push(E(B.s2,0,1.215,-.008,.166,.112,.121,L,{pat:(x,y,z,r)=>((y*26|0)&1)?L:D}),X(B.s2,0,1.21,.112,.05,.10,.012,D));if(arm>=2)core.push(E(B.s3,0,1.35,-.012,.194,.118,.136,st,{gl:1,sm:1,f:(x,y,z)=>y<1.40}));if(arm>=3)core.push(E(B.s2,0,1.215,-.006,.170,.115,.126,st,{gl:1,sm:1}),X(B.s3,0,1.33,.128,.018,.05,.008,K.brass,{gl:1}));
 const limb=mir([...(arm>=2?[E(B.uL,.21,1.478,-.062,.098,.060,.095,st,{gl:1,sm:1}),E(B.uL,.27,1.455,-.064,.075,.066,.085,D)]:arm?[E(B.uL,.21,1.470,-.062,.092,.056,.090,L)]:[]),...(arm>=3?[Cp(B.kL,[.09,.42,.004],[.089,.17,-.018],.079,.058,st,{gl:1,f:(x,y,z)=>z>.0})]:[]),Cp(B.tL,[.092,.90,0],[.092,.55,0],.098,.072,K.trou),Cp(B.tL,[.10,.94,0],[.115,.70,.0],.108,.122,W,{e:[.95,1,1.02],f:(x,y,z)=>y>.705,pat:(x,y,z,r)=>y<.735&&hy(x-.11,z)>.085?M.trim:r()<.12?W2:W}),Cp(B.kL,[.09,.54,0],[.089,.12,-.03],.074,.052,D),Cp(B.kL,[.09,.44,-.005],[.089,.14,-.03],.078,.056,L,{pat:(x,y,z,r)=>y>.40?D:r()<.15?D:L}),X(B.kL,.09,.525,.045,.045,.05,.03,D),X(B.kL,.089,.30,-.02,.080,.014,.080,D),X(B.kL,.165,.30,.0,.012,.02,.02,K.brass,{gl:1}),
  X(B.fL,.089,.055,.028,.050,.055,.098,L),X(B.fL,.089,.016,.028,.054,.018,.105,D),E(B.fL,.089,.10,-.03,.056,.06,.06,L),E(B.bL,.089,.045,.128,.052,.045,.075,L),X(B.bL,.089,.016,.135,.053,.018,.062,D),
  E(B.cL,.165,1.445,-.035,.075,.066,.075,W),Cp(B.uL,[.185,1.441,-.062],[.46,1.441,-.068],.074,.058,W,{pat:stitch(W,W2)}),Cp(B.lL,[.455,1.441,-.07],[.73,1.441,-.066],.059,.044,W),Cp(B.lL,[.53,1.441,-.07],[.71,1.441,-.066],.062,.052,L,{pat:(x,y,z,r)=>((Math.abs(x)*33|0)%4==0)?D:L}),
  X(B.hL,.785,1.440,-.062,.052,.026,.044,D),X(B.hL,.845,1.424,-.062,.030,.030,.042,D),X(B.hL,.842,1.402,-.062,.026,.014,.040,K.skin),X(B.hL,.775,1.432,-.010,.030,.020,.018,D)]);
 const sk=K.skin,sh=(k,g=1,b=1)=>[sk[0]*k,sk[1]*k*g,sk[2]*k*b],eye=c('#35525c'),H=K.hair;const hr={pat:(x,y,z,r)=>H.map(v=>v*(.78+.5*r()))};
 const face=[Cp(B.neck,[0,1.46,-.02],[0,1.60,.005],.052,.050,sk),
  E(B.head,0,1.672,.006,.080,.108,.096,sk,{sm:1}),E(B.head,0,1.612,.038,.058,.052,.062,sk,{sm:1,pat:(x,y,z,r)=>y<1.626&&r()<.55?sk.map((v,i)=>mix(v,H[i],.42)):sk}),X(B.head,.050,1.652,.072,.012,.018,.014,sh(1.03,.95,.92),{sm:1}),X(B.head,-.050,1.652,.072,.012,.018,.014,sh(1.03,.95,.92),{sm:1}),
  X(B.head,0,1.668,.106,.008,.022,.010,sk,{sm:1}),X(B.head,0,1.650,.112,.013,.010,.012,sh(1.02,.95,.92),{sm:1}),
  ...[1,-1].flatMap(m=>[X(B.head,m*.034,1.684,.094,.020,.013,.010,sh(.72,.88,.84)),X(B.head,m*.034,1.683,.098,.0155,.0085,.008,[.90,.88,.84],{sm:1}),X(B.head,m*.031,1.683,.101,.0070,.0090,.008,eye),X(B.head,m*.031,1.683,.105,.0035,.0045,.006,[.05,.06,.08]),X(B.head,m*.034,1.6955,.101,.0185,.0040,.010,H.map(v=>v*.6)),X(B.head,m*.036,1.713,.100,.0215,.0065,.010,H.map(v=>v*.85)),X(B.head,m*.080,1.668,.0,.008,.024,.018,sh(.95))]),
  X(B.head,0,1.618,.097,.024,.0045,.008,sh(.52,.72,.72)),X(B.head,0,1.608,.097,.018,.0055,.007,sh(.90,.80,.78)),
  E(B.head,0,1.712,-.012,.092,.090,.104,H,{...hr,f:(x,y,z)=>y>1.742||z<-.01||Math.abs(x)>.074&&y>1.655&&z<.05}),...[[-.050,1.742,.028,.020],[-.018,1.748,.024,.016],[.018,1.735,.018,.026],[.050,1.744,.022,.020],[-.068,1.715,.010,.034],[.070,1.712,.010,.036]].map(q=>X(B.head,q[0],q[1],Math.abs(q[0])>.06?.066:.094,q[2]*.7,q[3],.012,H,hr))];
 const open_=(x,y,z,k=1)=>{const u=x/(.082*k),v=(y-1.672)/(y>1.672?.120*k:.125*k);return u*u+v*v<1};
 const edge=(y)=>.098-Math.max(0,1.66-y)*.35;
 const hd=[E(HU,0,1.690,-.006,.132,.160,.176,M.main,{sm:1,f:(x,y,z)=>y>1.545&&z<.120-Math.max(0,1.66-y)*.35+Math.max(0,y-1.78)*.4&&!(z>.045&&open_(x,y,z)),pat:(x,y,z,r)=>z>edge(y)?L:M.main}),E(HU,0,1.690,-.006,.121,.147,.163,M.dark,{sm:1,f:(x,y,z)=>y>1.55&&z<edge(y)-.004&&!(z>.045&&open_(x,y,z,.94))}),E(HU,0,1.684,-.002,.112,.138,.150,M.dark,{cut:1}),X(HU,0,1.53,0,.2,.022,.2,M.dark,{cut:1}),
   Cp(HT,[0,1.775,-.10],[0,1.665,-.225],.080,.026,M.main,{sm:1}),
   Cp(B.neck,[0,1.50,-.03],[0,1.562,-.02],.136,.112,M.main,{sm:1,e:[1,1,.92],f:(x,y,z)=>!(z>.045&&Math.abs(x)<.062)}),Cp(B.s3,[-.10,1.505,-.06],[.10,1.505,-.06],.062,.062,M.main,{sm:1}),
   // thrown back: a soft roll across the shoulders and a point hanging down the back
   Cp(HD,[-.115,1.535,-.055],[0,1.535,-.135],.050,.066,M.main,{sm:1}),Cp(HD,[.115,1.535,-.055],[0,1.535,-.135],.050,.066,M.main,{sm:1}),Cp(HD,[-.10,1.548,-.02],[-.085,1.552,.045],.044,.030,M.main,{sm:1}),Cp(HD,[.10,1.548,-.02],[.085,1.552,.045],.044,.030,M.main,{sm:1}),E(HD,0,1.475,-.165,.105,.085,.060,M.main,{sm:1}),Cp(HD,[0,1.45,-.17],[0,1.335,-.185],.072,.022,M.main,{sm:1}),Cp(HD,[-.085,1.575,-.075],[.085,1.575,-.075],.020,.020,L,{sm:1,f:(x,y,z)=>z<-.05}),E(HD,0,1.592,-.105,.070,.022,.045,M.dark,{sm:1})];
 const crown=[E(B.head,0,1.722,-.024,.097,.094,.106,H,{...hr,f:(x,y,z)=>y>1.745-Math.max(0,-z)*.9||z<-.035}),X(B.head,.02,1.808,.03,.05,.012,.05,H,hr)];
 return[...core,...limb,...hd,...face,...crown]}
// what he carries: the sword at his hip or in his hand, and the Snuffer, folded along his forearm or sprung open
export function gear(K=LOOK){const L=K.lea,D=K.lea2,x=-.80,y=1.415,z=-.062,st=K.steel,bl=K.blade||[.72,.75,.79],b=K.brass;const cone=(c,n,r1,r2,len)=>({c,n,r1,r2,len});const sw=K.blk||0;
 const sword=[X(B.hR,x,y,z+.52,.0075,.021,.40,bl,{gl:1}),X(B.hR,x,y,z+.94,.0075,.013,.035,bl,{gl:1}),X(B.hR,x,y,z+.42,.0078,.006,.28,st,{gl:1}),X(B.hR,x,y,z+.118,.014,sw===2?.075:.092,.014,sw?b:st,{gl:1}),...(sw===1?[X(B.hR,x,y+.09,z+.14,.012,.014,.03,b,{gl:1}),X(B.hR,x,y-.09,z+.14,.012,.014,.03,b,{gl:1})]:[]),X(B.hR,x,y,z+.0,.0135,.015,.105,L),E(B.hR,x,y,z-.125,.025,.025,.025,b,{gl:1})];
 const hip=[Cp(B.pel,[.185,1.03,.055],[.178,1.09,.085],.032,.03,st,{gl:1}),X(B.pel,.180,1.065,.075,.018,.018,.075,st,{gl:1}),Cp(B.pel,[.178,1.08,.08],[.165,1.18,.125],.017,.017,L),E(B.pel,.163,1.19,.13,.026,.026,.026,b,{gl:1})];
 // the bracer it rides on is always there
 const rail=[X(B.lL,.62,1.500,-.066,.105,.010,.016,st,{gl:1}),X(B.lL,.53,1.505,-.066,.016,.016,.024,b,{gl:1}),X(B.lL,.70,1.505,-.066,.014,.016,.022,b,{gl:1})];const bell=(B1,x0,y0,dir)=>[0,1,2,3,4].map(i=>X(B1,x0+dir*i*.012,y0,-.066,.0065,[.012,.018,.023,.026,.031][i],[.012,.018,.023,.026,.031][i],b,{gl:1,f:(q,w,e)=>Math.hypot(w-y0,e+.066)<[.012,.018,.023,.026,.031][i]}));
 const fold=[...rail,X(B.lL,.60,1.518,-.066,.13,.0075,.0075,bl,{gl:1}),Cp(B.lL,[.47,1.518,-.066],[.455,1.518,-.02],.010,.007,bl,{gl:1}),...bell(B.lL,.725,1.522,1)];
 const out=[...rail,...bell(B.hL,.835,1.478,-1),X(B.hL,.965,1.478,-.066,.13,.0085,.0125,bl,{gl:1}),Cp(B.hL,[1.09,1.478,-.066],[1.155,1.478,-.030],.0115,.010,bl,{gl:1}),Cp(B.hL,[1.155,1.478,-.030],[1.160,1.478,.030],.010,.009,bl,{gl:1}),Cp(B.hL,[1.160,1.478,.030],[1.115,1.478,.066],.009,.0065,bl,{gl:1}),X(B.hL,.80,1.470,-.066,.05,.010,.010,st,{gl:1})];
 const stick=[Cp(B.hR,[x,y,z-.16],[x,y,z+.92],.0175,.0165,[.30,.17,.07])];return{sword,hip,fold,out,stick}}
export class Folk{ // one person (Corin) drawn from the bones
 constructor(gfx,geo){this.tex=new Float32Array(BW*4);this.dt=new T.DataTexture(this.tex,BW,1,T.RGBAFormat,T.FloatType);const u={bt:{value:this.dt},hidden:{value:0},hw:{value:0},time:gfx.u.time};this.u=u;this.up=1;this.want=1;this.a1=[0,0,0];this.v1=[0,0,0];this.lag=null;const m=gfx.raw(VS,FS);Object.assign(m.uniforms,u);m.side=T.FrontSide;const d=gfx.dep(VS);Object.assign(d.uniforms,u);(gfx.extra||=[]).push(m);this.a=new T.Mesh(geo,m);this.b=new T.Mesh(geo,d);this.a.frustumCulled=this.b.frustumCulled=false;gfx.scene.add(this.a);gfx.shad.add(this.b);this.m=m;this.d=d;this.g=gfx;this.parts={}}
 // swap a coat, or show what's in his hands
 body(geo){this.a.geometry.dispose();this.a.geometry=this.b.geometry=geo}
 part(k,geo){const o=this.parts[k];if(o){o[0].geometry.dispose();o[0].geometry=o[1].geometry=geo;return}const a=new T.Mesh(geo,this.m),b=new T.Mesh(geo,this.d);a.frustumCulled=b.frustumCulled=false;a.visible=b.visible=false;this.g.scene.add(a);this.g.shad.add(b);this.parts[k]=[a,b]}
 show(k,v){const o=this.parts[k];if(o)o[0].visible=o[1].visible=!!v}
 // keep the shadow pass from switching hidden things back on

 update(sk,dt=.016,o={}){sk.write(this.tex,0);
  // how the air and his own turning push the hood about, worked out in the head's own directions
  const Q=sk.Q[B.head],v=qv(qi(Q),...(o.vel||[0,0,0])),f=qv(Q,0,0,1),L=this.lag||(this.lag=f.slice());const g=1-Math.exp(-dt*9);for(let i=0;i<3;i++)L[i]+=(f[i]-L[i])*g;const l=qv(qi(Q),...L);const t=this.t=(this.t||0)+dt,sp=Math.hypot(...v),fl=cl(sp/9)*.035+cl(-(o.vel?.[1]||0)/14)*.05;
  const want=[-cl(v[2]/9,-1,1)*.13+cl(-v[1]/14)*.30+cl(l[1]*1.1,-.30,.30)+sin(t*13.1)*fl,cl(Math.atan2(l[0],Math.max(.2,l[2])),-.5,.5)*.55+sin(t*9.7+1)*fl*.6,cl(v[0]/9,-1,1)*.10+sin(t*11.3+2)*fl*.7];
  const n=Math.max(1,Math.ceil(dt/.012));for(let k=0;k<n;k++)for(let i=0;i<3;i++){const h=dt/n;this.v1[i]+=((want[i]-this.a1[i])*170-this.v1[i]*15)*h;this.a1[i]+=this.v1[i]*h}
  this.up+=cl(this.want-this.up,-dt*2.6,dt*2.6);const u=this.up,e=u*u*(3-2*u),[ax,ay,az]=this.a1;
  const put=(j,q,pv,k,at)=>{const[x,y,z,w]=q,s=k*sk.s,m=[(1-2*(y*y+z*z))*s,2*(x*y-w*z)*s,2*(x*z+w*y)*s,2*(x*y+w*z)*s,(1-2*(x*x+z*z))*s,2*(y*z-w*x)*s,2*(x*z-w*y)*s,2*(y*z+w*x)*s,(1-2*(x*x+y*y))*s],o=j*12,T=this.tex;for(let r=0;r<3;r++){T[o+r*4]=m[r*3];T[o+r*4+1]=m[r*3+1];T[o+r*4+2]=m[r*3+2];T[o+r*4+3]=at[r]-(m[r*3]*pv[0]+m[r*3+1]*pv[1]+m[r*3+2]*pv[2])}};
  const pv=[0,1.565,-.085],pb=[0,1.77,-.10],pd=[0,1.52,-.05];const hq=qm(Q,qm(qa(1,0,0,-(1-e)*1.75),qm(qa(1,0,0,ax),qm(qa(0,1,0,ay),qa(0,0,1,az)))));const at=sk.at(B.head,...pv),k1=e<.03?0:.55+.45*ss(.03,.6,e);put(HU,hq,pv,k1,at);
  const d=qv(hq,(pb[0]-pv[0])*k1,(pb[1]-pv[1])*k1,(pb[2]-pv[2])*k1);put(HT,qm(hq,qm(qa(1,0,0,ax*1.6-.05),qm(qa(0,1,0,ay*1.4),qa(0,0,1,az*1.5)))),pb,k1,[at[0]+d[0],at[1]+d[1],at[2]+d[2]]);
  const k2=e>.93?0:.55+.45*ss(.93,.3,e);put(HD,qm(sk.Q[B.s3],qm(qa(1,0,0,ax*.45),qa(0,1,0,ay*.35))),pd,k2,sk.at(B.s3,...pd));
  this.u.hw.value=.0025+cl(sp/9)*.007+cl(-(o.vel?.[1]||0)/14)*.007;this.dt.needsUpdate=true}
}
