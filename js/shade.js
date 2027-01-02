// The look: every surface is made of small blocks, lit by one warm sun, the sky, and the city's lamps.
import {QZ,HALF,SZ,RIVER,RW} from './land.js';
export const HEAD=`precision highp float;precision highp int;precision highp sampler2DShadow;`;
export const COMMON=`
#ifndef LMN
#define LMN 4
#define LPN 3
#define LSL 16.
#endif
uniform vec3 sunD,sunC,skyC,skyH,gndC,fogC,fogS;uniform float night,lit,time,shOn,lampK,fogD;uniform vec3 eye;
uniform sampler2DShadow sh0,sh1;uniform mat4 sm0,sm1;uniform vec4 shI;uniform sampler2D gmap,lmap;uniform float wsz;
uniform vec4 pl[8];uniform vec3 plc[8];uniform float mistK,homes,fires,under;
uniform highp sampler2DArray mats;uniform sampler2D lampT,polT;uniform highp usampler2D cellT;uniform sampler2DShadow latl;uniform vec4 capA,capB,capC;uniform float wet,relK,nLamp;uniform vec4 rba[8],rbb[8];
// is this spot inside one of the rooms that's open just now?
float inRoom(vec3 P){for(int i=0;i<8;i++){vec4 b=rbb[i];if(b.x<=0.)return 0.;vec2 d=P.xz-rba[i].xy;vec2 q=vec2(d.x*rba[i].z-d.y*rba[i].w,d.x*rba[i].w+d.y*rba[i].z);if(abs(q.x)<b.x&&abs(q.y)<b.y&&P.y>b.z&&P.y<b.w)return 1.;}return 0.;}
const float TX=.02;
vec3 gHi=vec3(0);float gRough=.9,gSpec=0.,gAO=1.;
// the little blocks themselves: where the eye really lands once it has sunk in among them
float rOn=0.,rH=1.,rDep=0.,rTh=9.,rPr=0.;int rL=0;vec2 rU;mat3 rT=mat3(0.);
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n12(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float shad(vec3 P,vec3 N){if(shOn<.5)return 1.;float nl=clamp(dot(N,sunD),0.,1.),o=1.-nl;
 vec4 a=sm0*vec4(P+N*shI.x*(1.+2.*o),1.);vec3 q=a.xyz*.5+.5;vec2 e=abs(q.xy-.5);float m=max(e.x,e.y);float r1=1.,r0=1.;
 float an=h12(gl_FragCoord.xy)*6.283;mat2 R=mat2(cos(an),-sin(an),sin(an),cos(an));
 if(m<.49){float s=0.;for(int i=0;i<SHN;i++){float t=(float(i)+.5)/float(SHN),g=float(i)*2.39996;vec2 d=R*vec2(cos(g),sin(g))*sqrt(t)*shI.y;s+=texture(sh0,vec3(q.xy+d,q.z-.0006));}r0=s/float(SHN);}
 if(m>.40){vec4 b=sm1*vec4(P+N*shI.z*(1.+2.*o),1.);vec3 w=b.xyz*.5+.5;vec2 f=abs(w.xy-.5);if(max(f.x,f.y)<.495){float s=0.;for(int i=0;i<4;i++){float g=float(i)*1.5708+.6;s+=texture(sh1,vec3(w.xy+R*vec2(cos(g),sin(g))*shI.w,w.z-.0012));}r1=s*.25;}}
 return mix(r0,r1,smoothstep(.40,.48,m));}
float hOf(int l,vec4 t){return l==0?(t.b>rTh?t.g*.55:t.r):t.r;}
// how far the real stones stand out of the wall, in metres
const float SA=.145,PLH=.036;
float hM(int l,vec4 t){return l==2?t.r*SA:l==0?(t.b>rTh?t.g*SA:PLH):l==1?clamp((t.r-.3)*3.,0.,1.)*(rPr>.5&&t.b>.66?.070+.17*(t.b-.66):.010):0.;}
void seedS(float sd,out int sk){sk=int(sd*255.+.5);rTh=(118.5+float((((sk*73)&255)*100)>>8))/255.;rPr=((sk*29)&255)>127?1.:0.;}
float hAt(ivec2 c){return hOf(rL,texelFetch(mats,ivec3(c&511,rL),0));}
void relief(int lay,inout vec2 u,vec3 V,float dep,float px,vec2 dx,vec2 dy,out vec4 tx,out vec3 n){
 rL=lay;rDep=dep;float big=0.;float k=relK*(1.-smoothstep(.55,1.5,px/TX));n=vec3(0,0,1);vec3 sd=vec3(0);vec2 g=u/TX;
 if(k>.02){vec2 dir=-V.xy/max(V.z,.16)*dep/TX;ivec2 c=ivec2(floor(g));vec2 st=vec2(dir.x<0.?-1.:1.,dir.y<0.?-1.:1.),iv=1./max(abs(dir),vec2(1e-4)),f=fract(g),tm=vec2(dir.x<0.?f.x:1.-f.x,dir.y<0.?f.y:1.-f.y)*iv;float t=0.,h=1.-hAt(c),sw=0.;
  for(int i=0;i<16;i++){float tn=min(tm.x,tm.y);if(h<=tn){t=max(t,h);break;}t=tn;if(tm.x<tm.y){c.x+=int(st.x);tm.x+=iv.x;h=1.-hAt(c);if(h<t){sd=vec3(-st.x,0,0);sw=t-h;break;}}else{c.y+=int(st.y);tm.y+=iv.y;h=1.-hAt(c);if(h<t){sd=vec3(0,-st.y,0);sw=t-h;break;}}if(t>=1.)break;}
  big=clamp((sw*dep/max(px,1e-4)-1.1)*.7,0.,1.);g+=dir*t*k;tx=texelFetch(mats,ivec3(c&511,lay),0);u=g*TX;rH=hOf(lay,tx);}
 vec4 fx=textureGrad(mats,vec3(g/512.,lay),dx/(TX*512.),dy/(TX*512.));if(k<=.02){tx=fx;rH=hOf(lay,fx);}else tx=mix(fx,tx,k);
 // rounded edges, read from a softer copy of the heights
 float lv=max(1.,log2(max(px/TX,1.))+.6),e=exp2(lv)*.75;vec3 q=vec3(g/512.,lay);float E=e/512.;vec4 a=textureLod(mats,q+vec3(E,0,0),lv),b=textureLod(mats,q-vec3(E,0,0),lv),c2=textureLod(mats,q+vec3(0,E,0),lv),d=textureLod(mats,q-vec3(0,E,0),lv);vec2 gr=vec2(hOf(lay,a)-hOf(lay,b),hOf(lay,c2)-hOf(lay,d))*dep/(2.*e*TX)*1.25;n=normalize(vec3(-gr,1.));
 float sm=.25*(hOf(lay,a)+hOf(lay,b)+hOf(lay,c2)+hOf(lay,d));gAO=clamp(1.-(sm-rH)*1.5,.30,1.12);
 if(dot(sd,sd)>.5&&big>.01){n=normalize(mix(n,sd,k*.85*big));gAO*=1.-.14*big;}rOn=k;rU=g;}
// does a neighbouring block stand between this spot and the light?
float rshad(vec3 L){if(rOn<.05)return 1.;vec3 l=L*rT;if(l.z<.02)return mix(1.,.35,rOn);vec2 d=l.xy/max(l.z,.14)*rDep/TX;float s=1.,o=1.-rH;for(int i=1;i<=5;i++){float f=o*(float(i)-.4)/5.;float h=hAt(ivec2(floor(rU+d*f)));s=min(s,1.-(h-rH-f-.03)*5.);}return mix(1.,clamp(s,.0,1.),rOn);}
// a round body standing in the lamplight
float cap(vec3 P,vec3 L,vec3 a,vec3 b,float r){vec3 d=P-L,e=b-a,w=L-a;float A=dot(d,d),B=dot(d,e),Cc=dot(e,e),D=dot(d,w),E=dot(e,w),q=A*Cc-B*B;float s=clamp(q>1e-5?(B*E-Cc*D)/q:0.,0.,1.),t=clamp((B*s+E)/Cc,0.,1.);s=clamp((B*t-D)/A,0.,1.);float m=length(w+d*s-e*t);float so=.05+.22*(1.-s);return smoothstep(r-so*.6,r+so,m)+step(.985,s)*0.;}
float lampSh(int id,vec3 P,vec3 L,float slot){vec3 D=P-L;float s=1.;
 if(slot<.5){float l=length(D);vec3 n=D/(abs(D.x)+abs(D.y)+abs(D.z));vec2 o=n.y>=0.?n.xz:(1.-abs(n.zx))*vec2(n.x<0.?-1.:1.,n.z<0.?-1.:1.);vec2 g=clamp((o*.5+.5)*16.,.5,15.5)-.5;vec2 f=fract(g);ivec2 b=ivec2((id&63)*16,(id>>6)*16)+ivec2(g);ivec2 e=ivec2((id&63)*16+15,(id>>6)*16+15);float k=l-.22-.05*l;vec4 w=vec4(texelFetch(polT,b,0).r,texelFetch(polT,min(b+ivec2(1,0),e),0).r,texelFetch(polT,min(b+ivec2(0,1),e),0).r,texelFetch(polT,min(b+ivec2(1,1),e),0).r);w=1.-smoothstep(w,w+.30,vec4(k));s=mix(mix(w.x,w.y,f.x),mix(w.z,w.w,f.x),f.y);}
 else{vec3 a=abs(D);float m,f;vec2 u;if(a.x>a.y&&a.x>a.z){m=a.x;float q=sign(D.x);f=q>0.?0.:1.;u=vec2(q*D.z,D.y);}else if(a.y>a.z){m=a.y;float q=sign(D.y);f=q>0.?2.:3.;u=vec2(q*D.x,D.z);}else{m=a.z;float q=sign(D.z);f=q>0.?4.:5.;u=vec2(-q*D.x,D.y);}
  if(m>.32){const float n=.30,F=15.;float z=(F+n)/(F-n)-2.*F*n/((F-n)*m);z=z*.5+.5;vec2 q=clamp(u/m*.5+.5,.006,.994);float an=h12(gl_FragCoord.xy+7.)*6.283;mat2 R=mat2(cos(an),-sin(an),sin(an),cos(an));s=0.;for(int i=0;i<LPN;i++){float t=(float(i)+.5)/float(LPN),g=float(i)*2.4;vec2 o=q+R*vec2(cos(g),sin(g))*sqrt(t)*.0075;o=clamp(o,.003,.997);s+=texture(latl,vec3((o.x+f)/6.,(o.y+slot-1.)/LSL,z-.0010-.0016/m));}s/=float(LPN);}}
 return s;}
vec3 lampLight(vec3 P,vec3 N,vec3 G,vec3 c,float self){vec3 o=vec3(0);if(lampK<.01)return o;ivec2 cl=ivec2(floor((P.xz+G.xz*.3+${HALF}.)/4.));if(cl.x<0||cl.y<0||cl.x>${SZ/4-1}||cl.y>${SZ/4-1})return o;vec3 V=normalize(eye-P);uvec4 A=texelFetch(cellT,ivec2(cl.x*2,cl.y),0),B=texelFetch(cellT,ivec2(cl.x*2+1,cl.y),0);
 for(int i=0;i<LMN;i++){uint u=i<4?A[i]:B[i-4];if(u>60000u)break;vec4 a=texelFetch(lampT,ivec2(int(u),0),0);vec3 D=a.xyz-P;float q=dot(D,D),r=a.w;if(q>r*r)continue;float l=sqrt(q);vec3 L=D/l;float nl=dot(N,L);float w=1.-q*q/(r*r*r*r);w*=w;float at=w/(.55+q*.62);at*=mix(.22,1.,smoothstep(.75,-.10,-L.y));if(at<.004)continue;
  vec4 b=texelFetch(lampT,ivec2(int(u),1),0);float gl=max(dot(G,L),0.);float df=max(nl,0.)*smoothstep(-.05,.18,dot(G,L));vec3 H=normalize(L+V);float e=2./(gRough*gRough*gRough*gRough+.0008)-1.5;float sp=gSpec*pow(max(dot(N,H),0.),max(e,1.))*(e+8.)*.032*smoothstep(0.,.1,dot(G,L))*(.25+.75*pow(1.-max(dot(H,V),0.),4.));if(df<=0.&&sp<=0.)continue;
  float s=lampSh(int(u),P+G*.05,a.xyz,b.w);if(at>.03&&s>.01)s*=rshad(L);if(self<.5&&s>.01&&capC.w>.5)s*=cap(P,a.xyz,capA.xyz,capB.xyz,capA.w);
  o+=b.rgb*at*s*(c*df+sp);
  // what bounces back off the walls round about
  o+=b.rgb*c*at*(.045+.05*gl)*(.35+.65*s);}
 return o*lampK;}
// is the lamp this flame belongs to alight?
uniform vec4 dous[12];
float litAt(vec3 P,float h){if(lit<.02+.30*h)return 0.;ivec2 cl=ivec2(floor((P.xz+${HALF}.)/4.));if(cl.x<0||cl.y<0||cl.x>${SZ/4-1}||cl.y>${SZ/4-1})return 1.;uvec4 A=texelFetch(cellT,ivec2(cl.x*2,cl.y),0),B=texelFetch(cellT,ivec2(cl.x*2+1,cl.y),0);for(int i=0;i<8;i++){uint u=i<4?A[i]:B[i-4];if(u>60000u)break;vec3 a=texelFetch(lampT,ivec2(int(u),0),0).xyz;if(distance(a,P)<.42){vec3 b=texelFetch(lampT,ivec2(int(u),1),0).rgb;return step(.01,b.r+b.g);}}return 1.;}
vec3 light(vec3 P,vec3 N,vec3 c,float emi,float thr){vec3 GN=dot(rT[2],rT[2])>.5?rT[2]:N;
 vec2 g=(P.xz+N.xz*.9)/wsz+.5;vec4 G=texture(gmap,g);float gh=G.r,ht=max(P.y-gh,0.);
 float rel=clamp(ht/max(G.b,3.),0.,1.);float vis=mix(.16+.84*G.g,1.,rel*rel*.85+.15*rel);
 float ug=(P.y<gh-1.1&&P.y<-1.9||P.y<-2.4)&&P.z<${QZ-2}.?1.:0.,cov=smoothstep(1.2,2.2,G.a)*step(ht,G.a-.2),ind=ug>.5?0.:inRoom(P);vis=mix(vis,min(vis,.34),max(cov,ind));
 float near=mix(.62+.38*smoothstep(0.,.9,ht),1.,step(.5,N.y));vis*=near;
 float nl=dot(N,sunD);float sh=nl>-.3&&ug<.5?shad(P,N):0.;
 sh*=nl>0.&&sh>.01?rshad(sunD):1.;float d=max(nl,0.)*sh;float tr=thr*max(-nl*.5+.3,0.)*sh;
 vec3 am=mix(gndC,mix(skyH,skyC,clamp(N.y*.5+.5,0.,1.)),clamp(N.y*.6+.55,0.,1.))*vis;
 // sun bouncing off the street and the wall across the way
 am+=sunC*gndC*.55*vis*(1.-abs(N.y)*.6)*max(sunD.y,.0)*.5;
 am*=gAO;vec3 L=am+sunC*(d+tr);if(gSpec>.01&&nl>0.){vec3 V=normalize(eye-P),H=normalize(sunD+V);float e=2./(gRough*gRough*gRough*gRough+.0008)-1.5;L+=0.;emi+=0.;gHi=sunC*sh*gSpec*pow(max(dot(N,H),0.),e)*(e+8.)*.012;}L+=(1.-ug)*ind*vec3(.040,.030,.020);if(ug>.5)L=vec3(.050,.064,.056)*(.7+.3*N.y);
 for(int i=0;i<8;i++){vec3 D=pl[i].xyz-P;float q=dot(D,D),r=pl[i].w;bool key=r>100.;if(key)r-=100.;if(r>0.&&q<r*r&&(key||ug>.5||ind>.3)){float l=sqrt(q);float a=1.-q/(r*r);L+=plc[i]*a*a/(1.+q*.6)*(.12+.88*max(dot(N,D/l),0.))*rshad(D/l);}}
 vec3 o=c*L+c*emi+gHi;if(ug<.5&&ind<.5)o+=lampLight(P,N,GN,c,thr>.5?1.:0.);return o;}
vec3 fog(vec3 c,vec3 P){vec3 v=P-eye;float d=length(v);v/=d;if(under>.5)return mix(c,vec3(.006,.010,.009),1.-exp(-d*.035));
 if(mistK>.01){vec2 g=P.xz/wsz+.5;vec4 gm=texture(gmap,g);float mh=max(P.y-gm.r,0.);float n=n12(P.xz*.055+vec2(time*.05,time*.03))*.65+n12(P.xz*.19-time*.04)*.35;float en=1.-gm.g;float mi=mistK*(.25+1.1*en)*exp(-mh*(.55+.7*n))*(1.-exp(-max(d-6.,0.)*.028))*smoothstep(.30,.85,n);vec3 lm=texture(lmap,g).rgb;c=mix(c,skyH*.62+sunC*.022+lm*lm*lampK*.055,clamp(mi,0.,.62));}
 float hk=exp(-max(P.y-4.,0.)*.018);float f=1.-exp(-pow(d*fogD,1.35)*mix(.6,1.,hk));float s=pow(max(dot(v,sunD),0.),6.);return mix(c,mix(fogC,fogS,s*.75),clamp(f,0.,.97));}
`;
// what each kind of surface looks like up close. p = where on the thing, n = which way it faces, both in its own space
export const PAT=`
const float VS=.125;
vec3 pat(vec3 p,vec3 n,vec3 VV,vec3 H,float m,vec3 c,float sd,vec3 P,vec4 Q,out vec3 bn,out float emi,out float gl){
 vec3 c0=c;emi=0.;gl=0.;bn=n;vec3 a=abs(n);bool ay=a.y>.6,ax=!ay&&a.x>.6;vec2 u=ay?p.xz:(ax?p.zy:p.xy);vec2 hs=ay?H.xz:(ax?H.zy:H.xy);vec2 dx=dFdx(u),dy=dFdy(u),fw=abs(dx)+abs(dy)+1e-5;float px=max(fw.x,fw.y);
 float near=1.-smoothstep(.05,.17,px),mid=1.-smoothstep(.15,.6,px);
 vec2 v=floor(u/VS+.001),f=u/VS-v;float h=h12(v+sd*37.);
 // a ceiling is boards, whatever the walls above it are made of
 if(ay&&n.y<0.&&P.y>.5&&(m<.5||m>2.5&&m<3.5)&&hs.x>1.4&&hs.y>1.4){m=1.;c=vec3(.40,.29,.19);}
 // which way is across, which way is up, which way is out
 vec3 T1=ay?vec3(1,0,0):(ax?vec3(0,0,1):vec3(1,0,0)),T2=ay?vec3(0,0,1):vec3(0,1,0);vec3 Vt=vec3(dot(VV,T1),dot(VV,T2),abs(dot(VV,n)));
 int lay=-1,sk;seedS(sd,sk);float dep=0.;bool flip=false;float big=min(hs.x,hs.y);
 if(m<.5){lay=0;dep=.045;if(big<.2){rTh=9.;}}
 else if(m<1.5){lay=5;dep=big<.12?.010:.022;flip=hs.y>hs.x;}
 else if(m<2.5){lay=7;dep=.012;}
 else if(m<3.5){if(big<.36){lay=7;dep=.022;}else if(((sk*151)&255)>107){lay=2;dep=.075;}else{lay=1;dep=.050;}}
 else if(m<4.5){if(big<.5){lay=7;dep=.022;}else{lay=4;dep=.035;}}
 else if(m>8.5&&m<9.5){lay=5;dep=.05;flip=ay?hs.y>hs.x:true;}
 else if(m>10.5&&m<11.5){if(big>.8){lay=2;dep=.085;}else{lay=7;dep=.03;}}
 vec4 t=vec4(.7,.5,.5,.5);vec3 nt=vec3(0,0,1);float hh=.7;
 if(lay>=0){vec2 w=flip?u.yx:u;vec3 W=flip?Vt.yxz:Vt;w+=vec2(float((sk*197+31)&511),float((sk*89+77)&511))*TX;vec3 A1=flip?T2:T1,A2=flip?T1:T2;rT=mat3(qr(Q,A1),qr(Q,A2),qr(Q,n));
#ifdef STN
  // these stones are really there, so nothing has to be pretended: just their colour, their roundness and the dark between them
  {vec2 g=w/TX;vec4 fx=textureGrad(mats,vec3(g/512.,lay),dx/(TX*512.),dy/(TX*512.));rL=lay;rDep=dep;rU=g;
   float lv=max(1.,log2(max(px/TX,1.))+.6),e=exp2(lv)*.75,E=e/512.;vec3 q=vec3(g/512.,lay);vec4 a=textureLod(mats,q+vec3(E,0,0),lv),b=textureLod(mats,q-vec3(E,0,0),lv),c2=textureLod(mats,q+vec3(0,E,0),lv),d=textureLod(mats,q-vec3(0,E,0),lv);float ha=hM(lay,a),hb=hM(lay,b),hc=hM(lay,c2),hd=hM(lay,d),am=mix(.35,1.,vA);nt=normalize(vec3(-vec2(ha-hb,hc-hd)*am/(2.*e*TX)*.85,1.));float k=(1.-smoothstep(.55,1.5,px/TX))*smoothstep(.42,.80,nt.z);t=mix(fx,texelFetch(mats,ivec3(ivec2(floor(g))&511,lay),0),k);rH=hOf(lay,t);rOn=k;gAO=clamp(1.-(.25*(ha+hb+hc+hd)-hM(lay,t))/SA*2.2*am-(1.-smoothstep(.0,.045,hM(lay,t)))*.45*vA*float(lay!=0),.22,1.12);}
#else
  relief(lay,w,W,dep,px,flip?dx.yx:dx,flip?dy.yx:dy,t,nt);
#endif
  hh=rH;bn=normalize(A1*nt.x+A2*nt.y+n*nt.z);}
 else rT=mat3(qr(Q,T1),qr(Q,T2),qr(Q,n));
 vec2 gg=P.xz/wsz+.5;float up=max(P.y-texture(gmap,gg+n.xz*.9/wsz).r,0.);
 if(lay==0){float gone=smoothstep(rTh-.004,rTh+.004,t.b);c*=.74+.52*t.a;c=mix(c,c*vec3(.80,.72,.62),smoothstep(rTh-.10,rTh,t.b)*.55);float br=step(.5,fract(sd*5.1));vec3 un=mix(vec3(.40,.355,.29),vec3(.43,.315,.24),br*step(.5,fract(sd*23.)))*(.45+1.0*t.g);c=mix(c,un,gone);}
 else if(lay==1||lay==2){c*=.42+1.08*t.g;c=mix(c,c*vec3(1.10,.96,.80),(t.b-.5)*.7);}
 else if(lay==5){c*=.40+1.15*t.g;}
 else if(lay==4){c*=.42+1.05*t.g;}
 else if(lay==7){c*=m<2.5&&m>1.5?.78+.15*h12(vec2(sd*911.,sd*37.))+.34*t.g:.80+.36*t.g;}
 // years of weather: damp creeping up from the street, soot and rain running down
 if((lay==0||lay==1||lay==2)&&a.y<.6){float dn=n12(u*vec2(1.7,.9)+sd*9.),sk=n12(vec2(u.x*3.1+sd*31.,u.y*.33));float da=smoothstep(1.35,.05,up-dn*.9);c=mix(c,c*vec3(.50,.54,.42),da*.80);c*=1.-.34*smoothstep(.52,.86,sk);vec2 uq=floor(u/TX+.5)*TX;float ms=smoothstep(.62,.70,n12(uq*1.9+sd*77.)*.72+n12(uq*7.3+sd*31.)*.30+(n12(uq*23.)-.5)*.22+(1.-hh)*.20-min(up*.13,.55));c=mix(c,vec3(.115,.150,.052)*(.7+.6*t.a),ms*.75);gSpec=da*wet*.35;gRough=.62;}
 if((lay==4||lay==7&&m>2.5&&m<4.5)&&ay){gSpec=wet*.8;gRough=mix(.62,.34,wet);c*=1.-.25*wet;}
 if(m>4.5&&m<5.5){if(sd>.5){float s=step(.5,fract(u.x/.5));c=mix(c,vec3(.80,.74,.62),s);}c*=mix(1.,.92+.13*h,near);float wv=sin(u.x/.012)*sin(u.y/.012);c*=1.+.05*wv*(1.-smoothstep(.002,.006,px));
 }else if(m>5.5&&m<6.5){c*=.80+.34*h12(vec2(sd*77.,sd*13.));c*=mix(1.,.80+.36*h12(floor(u/.04)+sd*37.),1.-smoothstep(.015,.06,px));
 }else if(m>6.5&&m<7.5){ // little leaded panes, warm when somebody is home
  bool inn=sd>.985;float on=inn?0.:step(1.-homes,fract(sd*7.31));float G=sd>.9945?.085:.155;vec2 q=u/G;q.x+=fract(sd*3.);vec2 qi=floor(q),qf=abs(fract(q)-.5);float ld=smoothstep(.42,.445,max(qf.x,qf.y));float pn=h12(qi+sd*17.),pn2=h12(qi*1.7+sd*5.);float nr=1.-smoothstep(.03,.12,px);
  if(sd<.002){vec2 w=vec2(sin(P.x*5.+time*1.1+sin(P.z*3.+time*.7)*1.4),sin(P.z*6.-time*.9+sin(P.x*4.-time*.5)*1.3));w+=.5*vec2(sin(P.x*17.+P.z*9.+time*2.3),sin(P.z*15.-P.x*7.-time*1.9));bn=normalize(n+vec3(w.x,0.,w.y)*.045);c*=.9+.12*w.x*w.y;gl=.55;gSpec=1.;gRough=.16;}else{c=mix(vec3(.050,.066,.080),vec3(.115,.150,.170),pn);gl=1.-ld*nr*.8;float fl=.86+.14*sin(time*1.3+sd*90.);float lo=smoothstep(-1.1,.6,-(p.y-floor(p.y)))*0.+1.;emi=0.;vec3 wm=vec3(1.,.47,.15)*(.55+.75*pn*nr+.35*(1.-nr))*lo;c=mix(c,wm,min(1.,night*on));emi=night*on*1.15*fl;c=mix(c,vec3(.030,.028,.026),ld*nr);emi*=1.-ld*nr;vec2 tl=(vec2(pn,pn2)-.5)*.10;bn=normalize(n+(T1*tl.x+T2*tl.y)*nr);if(inn){c=(sd>.9945?mix(pn>.72?c0.gbr:pn>.5?c0.brg:c0,vec3(.55,.5,.34),step(.93,pn2)*.8)*(1.6+2.2*pn2)+.012:vec3(.7,.82,.95))*(.75+.35*pn)*(1.-ld*nr*.9);c*=mix(vec3(1.),vec3(.09,.12,.19),night);emi=mix(1.05,.34,night);gl*=.2;}}
 }else if(m>7.5&&m<8.5){c*=.75+.4*h12(floor(u/.03)+sd*9.);gl=.35;gSpec=.5;gRough=.45;
 }else if(m>8.5&&m<9.5){c*=.42+1.15*t.g;
 }else if(m>9.5&&m<10.5){if(sd<.3){gSpec=.30;gRough=.42;emi=sd>.23?mix(.55,1.0,lit):sd>.12?mix(.10,.26,lit):0.;c*=.97+.05*h12(floor(u/.004)+sd*9.);}
  else{if(sd<.93&&dous[0].y>-900.){for(int i=0;i<12;i++)if(distance(dous[i].xyz,P)<.85)discard;}if(sd>.93){float ld=length(P-eye);if(litAt(P,h12(floor(P.xz*.5)))<.5)discard;if(sd>.985&&ld<9.+3.*h12(gl_FragCoord.xy))discard;}emi=mix(1.1,4.6,lit)*(.86+.14*sin(time*9.+sd*80.)*sin(time*5.3+sd*31.));if(sd>.985)emi*=.75;}}
 return c;}
`;
export const BOX_VS=`${HEAD}
in vec3 position;in float axis;in vec3 iP;in vec4 iH;in vec4 iQ;in vec4 iC;uniform mat4 projectionMatrix,viewMatrix;uniform vec3 eyeV;uniform float ortho;uniform float time,windK,fires,shutH;
#ifdef SPIN
uniform mat4 spm;uniform vec3 eyeL;
#endif
out vec3 vP,vL,vN,vC;flat out float vM,vS;invariant gl_Position;
#ifndef DEPTH
flat out vec4 vQ;flat out vec3 vH;
#endif
vec3 qr(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
void main(){vec3 h=iH.xyz*32.;float m=floor(iH.w*65535./16.+.01);vec4 q=m>12.5?vec4(0.,sin(iC.a*40.),0.,cos(iC.a*40.)):normalize(iQ);vec3 iO=iP;
 // shutters: each pair has its own minute after the bell, and swings to on its hinge
 float fb=floor(iH.w*65535.+.5);fb-=16.*floor(fb/16.);if(m<12.5&&abs(fb-8.)>.5&&shutH>0.){float sg=fb<8.?1.:-1.,an=1.7+.2*(fb<8.?fb:fb-8.),t0=iC.a*.9+(sg>0.?0.:.007),cf=clamp((shutH-t0)/.022,0.,1.);cf=cf*cf*(3.-2.*cf);vec3 d=qr(q,vec3(1.,0.,0.));d=normalize(vec3(d.x,0.,d.z));vec3 hg=iP-sg*h.x/(h.z<.018?.86:.96)*d;float de=-sg*an*cf,cd=cos(de),sd=sin(de);vec3 r=iP-hg;iO=hg+vec3(r.x*cd+r.z*sd,r.y,-r.x*sd+r.z*cd);vec4 y=vec4(0.,sin(de*.5),0.,cos(de*.5));q=vec4(y.w*q.xyz+q.w*y.xyz+cross(y.xyz,q.xyz),y.w*q.w-dot(y.xyz,q.xyz));}
 vec4 qi=vec4(-q.xyz,q.w);
 
#ifdef SPIN
 vec3 e=ortho>.5?qr(qi,inverse(mat3(spm))*eyeV):qr(qi,(inverse(spm)*vec4(eyeV,1.)).xyz-iO);
#else
 vec3 e=ortho>.5?qr(qi,eyeV):qr(qi,eyeV-iO);
#endif
vec3 s=vec3(e.x<0.?-1.:1.,e.y<0.?-1.:1.,e.z<0.?-1.:1.);

 vec3 n=axis<.5?vec3(1,0,0):axis<1.5?vec3(0,1,0):vec3(0,0,1);vec3 iB=iO;
 if(m>12.5){vec4 k=iQ;float v=.028+.075*k.x,a=fract(time*v+iC.a),e=time-a/v,gu=.55+.45*sin(time*.21+iP.x*.013)*sin(time*.47+iP.z*.02);float ri=m>13.5?a*(.8+3.*k.y):a*(1.5+10.5*k.y),dr=a*(.3+a)*(.4+3.6*k.z)*gu*(m>13.5?.3:1.);iB+=vec3(dr+sin(a*8.+iP.x+time*.3)*.28*a,ri,dr*.55+cos(a*6.+iP.z)*.25*a);
  float pf=mix(1.,smoothstep(-.1,.5,sin(e*(.7+k.x*1.6)+iP.x*3.)),k.w);h*=(m>13.5?1.:.74)*(.42+a*(1.+k.y))*smoothstep(0.,.06,a)*smoothstep(1.,.55,a)*pf;float w=iC.a*40.;q=vec4(0.,sin(w),0.,cos(w));}
 else if(m>11.5)iB.x=mod(iP.x+time*1.1+900.,1800.)-900.;
 #ifdef DEPTH
 if(m>9.5&&m<10.5&&iC.a>.3)h*=0.;
 #endif
 vec3 l=(position*mix(vec3(1.),s,n))*h;
 vec3 w=iB+qr(q,l);
 if(m>5.5&&m<6.5){float k=windK*(.02+.012*sin(iP.y));w.x+=sin(time*1.7+iP.x*.35+iP.z*.21)*k*1.6;w.z+=cos(time*1.3+iP.z*.4)*k;w.y+=sin(time*2.3+iP.x+iP.z)*k*.4;}
 if(m>9.5&&m<10.5&&iC.a>.3&&h.y<.012){float k=l.y+h.y;w.x+=sin(time*9.+iP.x*31.)*(.0018+k*.10);w.z+=cos(time*7.3+iP.z*27.)*(.0018+k*.10);w.y+=sin(time*13.+iP.x*17.)*.0016;}
 if(m>4.5&&m<5.5&&h.y<.031&&h.x>.2){float k=windK*.05;w.y+=sin(time*2.2+w.x*1.7+w.z*1.3)*k;}
 vP=w;vN=n*s;vL=l+qr(qi,iP);vC=iC.rgb*iC.rgb;vM=m;vS=iC.a;
 #ifdef SPIN
 w=(spm*vec4(w,1.)).xyz;vP=w;
 #endif
 // turn the normal back to the world in the fragment stage's frame
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
#ifndef DEPTH
 vQ=q;vH=h;
#endif
}`;
export const BOX_FS=`${HEAD}
in vec3 vP,vL,vN,vC;flat in float vM,vS;flat in vec4 vQ;flat in vec3 vH;
#ifdef SPIN
uniform mat4 spm;
#endif
#ifdef STN
in float vA;
#endif
layout(location=0) out vec4 o;
${COMMON}
vec3 qr(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
${PAT}
void main(){vec3 bn;float emi,gl;vec3 VV=qr(vec4(-vQ.xyz,vQ.w),normalize(eye-vP));vec3 c=pat(vL,normalize(vN),VV,vH,vM,vC,vS,vP,vQ,bn,emi,gl);vec3 N=normalize(qr(vQ,bn)),G=normalize(qr(vQ,normalize(vN)));
#ifdef SPIN
 N=mat3(spm)*N;G=mat3(spm)*G;
#endif

 float leaf=vM>5.5&&vM<6.5?1.:0.;
 if(vM>11.5){float up=G.y*.5+.5;float sd=max(dot(G,sunD),0.);vec3 L=vM>12.5?c*(mix(skyH,skyC,.4)*mix(.62,.34,night)+sunC*mix(.8,.45,night)*(.09+.17*sd))*(vM>13.5?.55:1.):mix(skyH*.75+fogC*.35,skyC*.35+sunC*.20,up)*c+sunC*sd*.20*c;o=vec4(fog(L,vM>12.5?vP:mix(eye,vP,.72)),1.);return;}
 if(vM>6.5&&vM<7.5&&vP.y<-2.4)c*=vec3(.22,.30,.24);
 vec3 L=light(vP,N,c,emi,leaf*.45);
 if(gl>0.&&vP.y<-2.4&&vP.z<${QZ-2}.){vec3 v=normalize(vP-eye),wn=normalize(N+vec3(sin(vP.x*9.+time*1.3)*.035,0.,cos(vP.z*8.-time)*.035)*step(.8,N.y)),r=reflect(v,wn);for(int i=0;i<8;i++)if(pl[i].w>0.){vec3 D=pl[i].xyz-vP;float q=dot(D,D);L+=plc[i]*pow(max(dot(r,D/sqrt(q)),0.),42.)*gl*.55/(1.+q*.05);}}else if(gl>0.){vec3 v=normalize(vP-eye),r=reflect(v,N);float fr=pow(1.-max(dot(-v,N),0.),4.);L+=mix(skyH,skyC,clamp(r.y,0.,1.))*gl*(.10+.6*fr)*.6+sunC*pow(max(dot(r,sunD),0.),60.)*gl*shad(vP,G);}
 o=vec4(fog(L,vP),1.);}`;
// a wall close by: the same picture of stones, but now every one of them stands out as far as it looks
export const STONE_VS=`${HEAD}
in vec3 position;in vec4 iL,iS,iA,iB,iD,iC;uniform mat4 projectionMatrix,viewMatrix;uniform vec3 eyeV;uniform vec2 rad;uniform highp sampler2DArray mats;invariant gl_Position;
#ifndef DEPTH
out vec3 vP,vL,vN,vC;flat out float vM,vS;flat out vec4 vQ;flat out vec3 vH;out float vA;
#endif
float rTh=9.,rPr=0.;const float TX=.02,SA=.145,PLH=.036;
float hM(int l,vec4 t){return l==2?t.r*SA:l==0?(t.b>rTh?t.g*SA:PLH):l==1?clamp((t.r-.3)*3.,0.,1.)*(rPr>.5&&t.b>.66?.070+.17*(t.b-.66):.010):0.;}
vec3 qr(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
void main(){int cd=int(iS.z+.5),lay=int(iS.w+.5),sk=int(iC.a*255.+.5);rTh=(118.5+float((((sk*73)&255)*100)>>8))/255.;rPr=((sk*29)&255)>127?1.:0.;
 vec4 Q=vec4(0.,sin(iL.w*.5),0.,cos(iL.w*.5));vec3 n=cd==0?vec3(0,0,1):cd==1?vec3(0,0,-1):cd==2?vec3(1,0,0):vec3(-1,0,0),T=cd<2?vec3(1,0,0):vec3(0,0,1);vec2 p=position.xy;
 vec3 L=iL.xyz+T*p.x*iS.x+vec3(0,p.y*iS.y,0);vec3 W=qr(Q,L);vec3 v=eyeV-W;if(dot(qr(Q,n),v)<-.16){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 g=p*2.;ivec2 c=ivec2(min(floor(g),vec2(1.)));g-=vec2(c);float m[9]=float[9](iA.x,iA.y,iA.z,iA.w,iB.x,iB.y,iB.z,iB.w,iD.x);int i=c.y*3+c.x;float k=mix(mix(m[i],m[i+1],g.x),mix(m[i+3],m[i+4],g.x),g.y);k*=1.-smoothstep(rad.y*.72,rad.y*.98,length(v));
 vec2 u=vec2(cd<2?L.x:L.z,L.y)+vec2(float((sk*197+31)&511),float((sk*89+77)&511))*TX;float h=hM(lay,textureLod(mats,vec3(u/(TX*512.),lay),rad.x));
 L+=n*(h*k+.004);W=qr(Q,L);
#ifndef DEPTH
 vP=W;vL=L;vN=n;vC=iC.rgb*iC.rgb;vM=lay==0?0.:3.;vS=iC.a;vQ=Q;vH=vec3(2.);vA=k;
#endif
 gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`;
export const DEPTH_FS=`${HEAD}
void main(){}`;
export const GROUND_VS=`${HEAD}
in vec3 position;in vec3 normal;uniform mat4 projectionMatrix,viewMatrix;out vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
export const GROUND_FS=`${HEAD}
in vec3 vP,vN;layout(location=0) out vec4 o;uniform sampler2D tmap;uniform vec4 hol[24];uniform vec2 hoa[24];
${COMMON}
float ty(vec2 p){return floor(texture(tmap,p/wsz+.5).r*255./20.+.5);}
uniform sampler2D rmap;
void main(){for(int i=0;i<24;i++)if(hol[i].z>0.){vec2 q=vP.xz-hol[i].xy;vec2 w=vec2(q.x*hoa[i].x-q.y*hoa[i].y,q.x*hoa[i].y+q.y*hoa[i].x);if(abs(w.x)<hol[i].z&&abs(w.y)<hol[i].w)discard;}
 vec2 u=vP.xz,dx=dFdx(u),dy=dFdy(u);vec2 fw=abs(dx)+abs(dy)+1e-5;float px=max(fw.x,fw.y),near=1.-smoothstep(.022,.075,px);
 vec2 v=floor(u/.1),f=u/.1-v;float h=h12(v),h2=h12(v*1.3+7.);vec2 w=(v+.5)*.1;
 vec2 j=vec2(n12(w*1.7)-.5,n12(w*1.7+40.)-.5)*1.3+(vec2(h,h2)-.5)*.35;float t=ty(w+j);vec2 rm=texture(rmap,u/wsz+.5).rg;float mid=1.-rm.r; // 1 in the middle of a street
 vec3 N=normalize(vN),c,VV=normalize(eye-vP);float big=n12(u*.13),md=n12(u*.7+9.),fine=n12(u*2.6+31.);vec4 tx=vec4(.7,.5,.5,.5);vec3 nt=vec3(0,0,1);rT=mat3(vec3(1,0,0),vec3(0,0,1),N);vec3 Vt=vec3(VV.x,VV.z,max(VV.y,.02));float pud=0.;
 if(t<.5){ // grass
  c=mix(vec3(.112,.140,.050),vec3(.188,.192,.078),big*.6+md*.5);c*=mix(1.,.72+.55*h,.35+.65*near);c=mix(c,vec3(.24,.18,.09),smoothstep(.72,.9,md)*.5);vec2 g=floor(u/.03);float nb=1.-smoothstep(.01,.04,px);c*=mix(1.,.62+.76*h12(g),nb);nt=normalize(vec3((vec2(h12(g),h12(g+9.))-.5)*.7*nb,1.));
 }else if(t<1.5||t>3.5&&t<4.5){ // cobbles and flagstones
  bool fl=t>3.5;vec2 b=u;if(!fl)b=u+vec2(sin(u.y*.13)*.9+sin(u.y*.31+2.)*.3,sin(u.x*.11+1.)*.9+sin(u.x*.29)*.3);
  vec2 sag=vec2(n12(u*.55)-.5,n12(u*.55+17.)-.5);relief(fl?4:3,b,Vt,fl?.040:.055,px,dx,dy,tx,nt);nt=normalize(nt+vec3(sag*.16,0.));
  c=mix(vec3(.27,.215,.165),vec3(.33,.30,.27),big*.7+(tx.b-.5)*.5);if(fl)c=mix(vec3(.35,.30,.235),vec3(.42,.36,.28),big);c*=(.36+1.16*tx.g)*.84;
  float dirt=smoothstep(.45,.10,rH)*smoothstep(.35,.62,md);c=mix(c,vec3(.17,.125,.08)*(.6+.7*h2),dirt*.75);float gs=smoothstep(.58,.76,n12(u*.42+70.)+(1.-rH)*.16-mid*.12);c=mix(c,vec3(.12,.165,.045)*(.6+.8*h12(floor(u/.03))),gs*smoothstep(.75,.35,rH)*.9);
  // straw, dung and dead leaves trodden in along the edges
  if(!fl){vec2 sq=floor(u/vec2(.05,.05));float sl=smoothstep(.50,.75,n12(u*.33+20.)+(1.-mid)*.35);float sp=step(1.-.22*sl,h12(sq+vec2(floor(n12(u*3.)*3.),0.)))*(1.-smoothstep(.03,.12,px));c=mix(c,mix(vec3(.36,.27,.12),vec3(.15,.10,.055),step(.55,h12(sq*1.7))),sp*.85);}
  float low=.50*mid*mid+.75*n12(u*.38+5.)-(fl?.62:.36);pud=smoothstep(.02,.05,low-rH*.34-.10)*step(.12,wet);
 }else if(t<2.5||t>4.5){vec2 b=u;relief(6,b,Vt,t>4.5?.075:.05,px,dx,dy,tx,nt);if(t<2.5)c=mix(vec3(.185,.125,.074),vec3(.27,.195,.12),big*.6+md*.5);else{c=mix(vec3(.078,.055,.035),vec3(.135,.098,.062),big*.5+md*.6);float rut=smoothstep(.12,.0,abs(abs(mid-.62)-.16));c*=1.-.35*rut;nt=normalize(nt+vec3(0.,(n12(u*vec2(1.3,1.3))-.5)*.3,0.));vec2 sq=floor(u/.05);c=mix(c,vec3(.34,.26,.12),step(.955,h12(sq)*.6+n12(u*.7)*.5)*.8*(1.-smoothstep(.03,.12,px)));}c*=.40+1.2*tx.g;c=mix(c,(t>4.5?vec3(.20,.18,.15):vec3(.34,.31,.27))*(.5+tx.g),tx.b*(t>4.5?.35:.7));if(t>4.5){float low=.6*mid+n12(u*.42+30.)-.55;pud=smoothstep(.0,.04,low-rH*.5)*step(.05,wet);}
 }else{c=mix(vec3(.56,.46,.31),vec3(.66,.56,.40),md);c*=mix(1.,.88+.22*h,near);}
 float wr=wet*(t<.5?.0:t<1.5||t>3.5&&t<4.5?1.:.6);c*=1.-.38*wr*(.6+.4*fine);gSpec=wr*(.25+.55*tx.r)*(.55+.6*fine);gRough=mix(.60,.33,wr*(.5+.5*fine));
 if(pud>.01){c=mix(c,c*vec3(.30,.30,.32),pud);nt=normalize(mix(nt,vec3(vec2(n12(u*7.+time*.5)-.5,n12(u*7.-time*.4+8.)-.5)*.02,1.),pud));gSpec=mix(gSpec,1.6,pud);gRough=mix(gRough,.16,pud);gAO=mix(gAO,1.,pud);rOn*=1.-pud;}
 N=normalize(N+vec3(nt.x,0.,nt.y)/max(nt.z,.35));
 vec3 L=light(vP+vec3(0,.02,0),N,c,0.,0.);
 if(gSpec>.05){float fr=pow(1.-max(dot(VV,N),0.),4.);vec3 r=reflect(-VV,N);L+=mix(skyH,skyC,clamp(r.y,0.,1.))*(.03+.75*fr)*gSpec*texture(gmap,u/wsz+.5).g*(pud>.3?1.:.35);}
 o=vec4(fog(L,vP),1.);}`;
export const WATER_FS=`${HEAD}
in vec3 vP,vN;layout(location=0) out vec4 o;
${COMMON}
const vec2 RV[${RIVER.length}]=vec2[${RIVER.length}](${RIVER.map(p=>`vec2(${p[0].toFixed(1)},${p[1].toFixed(1)})`).join(',')});
float wv(vec2 p,float n1,float n2){return n12(p*.42+vec2(time*.16,-time*.30))*.60+n12(p*1.05+vec2(-time*.34,-time*.42))*.34+n12(p*vec2(2.9,2.3)+vec2(time*.6,-time*.7))*.15*n1+n12(p*6.7-vec2(time*.9,time*.5))*.055*n2;}
// what stands on the far bank, seen upside down
vec3 town(vec2 p,float y,float top,vec3 sky,vec3 am){vec3 wl=vec3(.27,.225,.165)*(.75+.5*n12(p*1.7+y*2.3));float id=floor(p.y/6.3)+floor(p.x/9.);float hh=top+4.5+5.5*h12(vec2(id,3.));vec3 hc=mix(vec3(.62,.50,.34),vec3(.55,.24,.16),step(.55,h12(vec2(id,7.))));if(y>hh-2.2)hc=vec3(.42,.16,.09);if(h12(vec2(id,11.))<.18)return y<top?wl*am:sky;float lt=step(.72,h12(floor(vec2(p.y/1.3+p.x/1.9,y/1.5))))*step(top+.8,y);hc=mix(hc,vec3(.10,.12,.14),lt*.7);vec3 o=y<top?wl*am:y<hh?hc*am+vec3(1.,.48,.16)*lt*night*homes*2.:sky;return o;}
void main(){vec2 u=vP.xz;float px=max(fwidth(u.x),fwidth(u.y)),n1=1.-smoothstep(.10,.45,px),n2=1.-smoothstep(.03,.14,px);float sea=smoothstep(-6.,4.,u.y-${QZ-1}.);u=mix(u,floor(u/.07)*.07,n2);
 float d=99.;vec2 gd=vec2(1,0),fl=vec2(0,1);for(int i=0;i<${RIVER.length-1};i++){vec2 a=RV[i],b=RV[i+1]-a;float k=clamp(dot(u-a,b)/dot(b,b),0.,1.);vec2 q=u-a-b*k;float l=length(q);if(l<d){d=l;gd=q/max(l,.001);fl=normalize(b);}}
 vec2 p=mix(vec2(dot(u,vec2(-fl.y,fl.x)),dot(u,fl)),u,sea);float E=mix(.35,.10,n1),w0=wv(p,n1,n2),wx=wv(p+vec2(E,0),n1,n2),wz=wv(p+vec2(0,E),n1,n2);vec2 gr=vec2(wx-w0,wz-w0)/E*mix(.17,.30,sea);gr=mix(vec2(dot(gr,vec2(-fl.y,fl.x)),dot(gr,vec2(fl.x,fl.y))),gr,sea);
 vec3 N=normalize(vec3(-gr.x,1.,-gr.y)),e=normalize(vP-eye),r=reflect(e,N);r.y=max(abs(r.y),.012);float fr=.03+.97*pow(1.-max(dot(-e,N),0.),4.6);
 float sh=shad(vP,vec3(0,1,0)),bk=mix(max(${RW}.-d,0.),max(u.y-${QZ}.,0.),sea);vec3 am=mix(skyH,skyC,.6),day=am*.75+sunC*.22*max(sunD.y,0.)*mix(.45,1.,sh);
 vec3 deep=mix(vec3(.030,.066,.044),vec3(.012,.062,.076),sea),shal=mix(vec3(.115,.125,.066),vec3(.06,.17,.155),sea);vec3 c=mix(shal,deep,smoothstep(0.,mix(3.4,9.,sea),bk))*(1.+(w0-.55)*.9)*day*1.9;
 vec3 sky=mix(mix(fogC,skyH,.35),skyC*1.05,smoothstep(.02,.55,r.y));sky+=fogS*.5*pow(max(dot(r,sunD),0.),6.);vec2 h=normalize(r.xz);float gg=dot(h,gd),ti=gg>0.?(${RW}.-d)/max(gg,.02):(${RW}.+d)/max(-gg,.02);if(sea>.5)ti=h.y<-.02?(u.y-${QZ}.)/-h.y:900.;ti=max(ti,0.);
 vec2 hp=u+h*ti;float yy=vP.y+ti*r.y/max(length(r.xz),.05);vec3 rf=sky;if(ti<130.){vec2 ho=sea>.5?hp-vec2(0,1.5):hp+h*2.;float top=texture(gmap,ho/wsz+.5).r;rf=mix(town(hp,yy,top,sky,day),sky,smoothstep(40.,130.,ti));}
 c=mix(c,rf,fr*.92);float sp=max(dot(r,sunD),0.);c+=sunC*(pow(sp,420.)*7.+pow(sp,60.)*.10)*sh;
 vec4 lm=texture(lmap,u/wsz+.5);float gl2=smoothstep(.50,.72,w0);c+=lm.rgb*lm.rgb*lampK*(.10+.55*gl2);
 // a lip of foam where it meets the stone, and a few drifting flecks
 float fo=smoothstep(.55+bk*1.1,.62+bk*1.1,n12(p*vec2(3.1,1.6)-vec2(0.,time*.35))*.7+n12(p*7.+time*.2)*.3)*step(bk,.5)+smoothstep(.83,.87,n12(p*vec2(4.3,1.1)-vec2(0.,time*.3))*.8+n12(p*1.3)*.2)*n1*.30;c=mix(c,vec3(.62,.66,.60)*day,fo*.55);
 o=vec4(fog(c,vP),1.);}`;
export const SKY_VS=`${HEAD}
in vec3 position;uniform mat4 projectionMatrix,viewMatrix;out vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`;
export const SKY_FS=`${HEAD}
in vec3 vD;layout(location=0) out vec4 o;${COMMON}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.);float s=max(dot(d,sunD),0.);vec3 c=mix(fogC,skyC*vec3(.62,.80,1.05),1.-exp(-y*5.5));c*=mix(1.,.26,night);c=mix(c,fogS*mix(1.,.45,night),pow(s,6.)*.7*exp(-y*2.));c+=(1.-night)*sunC*(smoothstep(.9994,.9998,s)*10.+pow(s,400.)*.8+pow(s,40.)*.06);
 if(night>.05){vec3 q=d*430.;vec3 i=floor(q);float h=h13(i);float st=step(.99935,h)*smoothstep(.03,.35,d.y)*(.65+.35*sin(time*1.7+h*9000.));c+=vec3(.75,.84,1.)*st*night*(.10+.5*fract(h*7919.));vec3 md=sunD;float m=dot(d,md);vec3 mu=normalize(cross(md,vec3(0,1,0))),mv=cross(mu,md);vec2 mp=floor(vec2(dot(d,mu),dot(d,mv))*260.)/8.5;float disc=smoothstep(1.02,.98,length(mp));float cr=n12(mp*2.3+4.);c+=night*(vec3(.92,.90,.80)*disc*step(0.,m)*(.75+.5*cr)*1.05+vec3(.16,.20,.36)*pow(max(m,0.),90.)*.22);}
 o=vec4(c,1.);}`;
const Q=`${HEAD}
in vec2 uv;layout(location=0) out vec4 o;`;
export const QUAD_VS=`${HEAD}
in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
export const DOWN_FS=Q+`uniform sampler2D t;uniform vec2 tx;uniform float thr;void main(){vec3 c=texture(t,uv).rgb*4.;c+=texture(t,uv+tx*vec2(1,1)).rgb+texture(t,uv+tx*vec2(-1,1)).rgb+texture(t,uv+tx*vec2(1,-1)).rgb+texture(t,uv+tx*vec2(-1,-1)).rgb;c/=8.;c=min(c,vec3(30.));if(thr>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(thr*.6,thr*1.6,l);}o=vec4(c,1.);}`;
export const UP_FS=Q+`uniform sampler2D t,b;uniform vec2 tx;uniform float k;void main(){vec3 c=texture(t,uv+tx*vec2(-1,-1)).rgb+texture(t,uv+tx*vec2(1,-1)).rgb+texture(t,uv+tx*vec2(-1,1)).rgb+texture(t,uv+tx*vec2(1,1)).rgb+2.*(texture(t,uv+tx*vec2(1,0)).rgb+texture(t,uv+tx*vec2(-1,0)).rgb+texture(t,uv+tx*vec2(0,1)).rgb+texture(t,uv+tx*vec2(0,-1)).rgb)+4.*texture(t,uv).rgb;o=vec4(texture(b,uv).rgb+c/16.*k,1.);}`;
export const AO_FS=Q+`uniform sampler2D dt;uniform vec4 pj;uniform vec2 nf,tx;
float lz(vec2 u){float d=texture(dt,u).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}
vec3 vp(vec2 u){float z=lz(u);return vec3((u*2.-1.)*pj.xy*z,-z);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 P=vp(uv);if(-P.z>110.){o=vec4(1.);return;}vec3 a=vp(uv+vec2(tx.x,0))-P,b=P-vp(uv-vec2(tx.x,0)),c=vp(uv+vec2(0,tx.y))-P,d=P-vp(uv-vec2(0,tx.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d;vec3 N=normalize(cross(dx,dy));
 float R=.9,rs=R/(-P.z*pj.y)*.5;rs=clamp(rs,tx.y*3.,.12);float an=h12(gl_FragCoord.xy)*6.283,oc=0.;const int K=12;
 for(int i=0;i<K;i++){float r=(float(i)+.5)/float(K),g=an+float(i)*2.39996;vec2 u=uv+vec2(cos(g)*pj.y/pj.x,sin(g))*r*rs;vec3 v=vp(u)-P;float l2=dot(v,v);float k=max(dot(v,N)-.015-.0012*-P.z,0.)/sqrt(l2+.0004);oc+=k*max(1.-l2/(R*R),0.);}
 float ao=clamp(1.-oc/float(K)*2.6,0.,1.);o=vec4(mix(ao,1.,smoothstep(70.,110.,-P.z)),-P.z/200.,0,1);}`;
export const AOB_FS=Q+`uniform sampler2D t;uniform vec2 dr;void main(){vec2 c=texture(t,uv).rg;float s=c.r,w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 q=texture(t,uv+dr*float(i)).rg;float k=exp(-abs(q.g-c.g)*200./(.12+c.g*4.))*(1.-abs(float(i))*.2);s+=q.r*k;w+=k;}o=vec4(s/w,c.g,0,1);}`;
export const RAY_FS=Q+`uniform sampler2D dt;uniform vec3 sp;uniform float k;float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}void main(){if(sp.z<.01){o=vec4(0);return;}vec2 d=(sp.xy-uv)/22.;vec2 u=uv+d*h12(gl_FragCoord.xy);float s=0.,w=1.;for(int i=0;i<22;i++){float z=texture(dt,clamp(u,0.,1.)).r;s+=step(.99999,z)*w;w*=.95;u+=d;}float r=length((sp.xy-uv)*vec2(1.7,1.));o=vec4(vec3(s/22.*sp.z*exp(-r*1.7)*k),1.);}`;
export const FINAL_FS=Q+`uniform sampler2D t,bl,sf,ao,ry,dt;uniform vec2 px,nf;uniform float bk,aoK,dof,focus,time,vig,expo,hurt,desat,night,fade,sharp;uniform vec3 rayC;uniform vec3 lift,gain;
float lz(vec2 u){float d=texture(dt,u).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}
vec3 tm(vec3 x){x*=.8;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 c=texture(t,uv).rgb;
#ifdef FX
 vec3 a=texture(t,uv+px*vec2(-.5,-.5)).rgb,b=texture(t,uv+px*vec2(.5,-.5)).rgb,d=texture(t,uv+px*vec2(-.5,.5)).rgb,e=texture(t,uv+px*vec2(.5,.5)).rgb;const vec3 L=vec3(.3,.6,.1);float la=dot(a/(1.+a),L),lb=dot(b/(1.+b),L),ld=dot(d/(1.+d),L),le=dot(e/(1.+e),L);vec2 g=vec2(-(la+lb-ld-le),la+ld-lb-le);float mn=min(min(la,lb),min(ld,le)),mx=max(max(la,lb),max(ld,le));if(mx-mn>.04){float rd=max((la+lb+ld+le)*.03,.008);g=clamp(g/(min(abs(g.x),abs(g.y))+rd),-6.,6.)*px;vec3 r1=.5*(texture(t,uv+g*-.1667).rgb+texture(t,uv+g*.1667).rgb);c=mix(r1,.5*(texture(t,uv+g*-.5).rgb+texture(t,uv+g*.5).rgb),.4);}
#endif
 float z=lz(uv);float A=mix(1.,texture(ao,uv).r,aoK);vec3 s=texture(sf,uv).rgb;float cf=clamp((z-70.)/260.,0.,1.)*dof;c=mix(c*mix(vec3(1.),vec3(A)*mix(vec3(1.08,.98,.90),vec3(1.),A),1.),s*mix(A,1.,.5),cf*.85);
 c+=texture(bl,uv).rgb*bk;c+=texture(ry,uv).r*rayC;c*=expo;
 c=tm(c);c=pow(c,vec3(1./2.2));c=mix(lift,gain,c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.06-desat);c=mix(c,c*c*(3.-2.*c),.42);
 vec2 q=uv-.5;float v=dot(q,q);c*=1.-v*vig;c=mix(c,vec3(.45,.02,.0),hurt*smoothstep(.08,.5,v));c+=(h12(gl_FragCoord.xy+fract(time)*91.)-.5)/200.;c*=fade;o=vec4(c,1.);}`;

export const GLOW_VS=`${HEAD}
in vec3 position;in vec4 gP;in vec3 gC;uniform mat4 projectionMatrix,viewMatrix;uniform vec3 eye;uniform float time;out vec2 u;out vec3 c;out float dist;void main(){u=position.xy;vec4 v=viewMatrix*vec4(gP.xyz,1.);dist=-v.z;float fl=.90+.10*sin(time*7.+gP.x*5.)*sin(time*4.3+gP.z*3.);v.xy+=position.xy*gP.w*fl;v.z+=.35;c=gC*fl;gl_Position=projectionMatrix*v;}`;
export const GLOW_FS=`${HEAD}
in vec2 u;in vec3 c;in float dist;layout(location=0) out vec4 o;uniform float lit;void main(){float r=length(u);if(r>1.)discard;float a=pow(1.-r,2.6)*.34+pow(1.-r,9.)*.75;o=vec4(c*a*lit*smoothstep(170.,60.,dist)*mix(.13,1.,smoothstep(2.,12.,dist)),1.);}`;

// thin glass: mostly clear, catching the sky at a slant and the flame behind it
export const PANE_VS=`${HEAD}
uniform mat4 viewMatrix,projectionMatrix;in vec3 position;in vec4 gA;in vec2 gB;out vec3 vP,vN;out vec2 vU;out float vH;
void main(){float s=sin(gA.w),c=cos(gA.w);vec2 u=position.xy*gB;vec3 w=gA.xyz+vec3(c*u.x,u.y,-s*u.x);vP=w;vN=vec3(s,0.,c);vU=u;vH=gB.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
export const PANE_FS=`${HEAD}${COMMON}
in vec3 vP,vN;in vec2 vU;in float vH;out vec4 o;
void main(){vec3 v=normalize(vP-eye);float d=length(vP-eye);if(d>26.)discard;float nv=abs(dot(v,vN)),fr=.05+.95*pow(1.-nv,4.);float lt=litAt(vP,h12(floor(vP.xz*.5)));vec3 r=reflect(v,vN);vec3 sky=mix(skyH,skyC,clamp(r.y*.8+.3,0.,1.));
 float sm=n12(vU*42.+vP.xz*3.)*.6+n12(vU*150.)*.4,ed=smoothstep(.5,1.,abs(vU.y)/vH);vec3 c=sky*fr*.9+sky*.035*(.4+sm);float a=.03+.06*sm*sm+.45*fr+.10*ed;c+=vec3(.040,.055,.048)*(1.-night);
 float fk=.9+.1*sin(time*9.+vP.x*7.),hot=exp(-dot(vU-vec2(0.,-.02),vU-vec2(0.,-.02))*90.);c+=lt*lampK*vec3(1.,.52,.17)*(.075+.05*sm*sm+.06*ed+.16*hot)*fk*mix(1.,.62,night);a=mix(a,max(a,.34+.3*hot),lt);float st=smoothstep(.010,.0,abs(vU.x*.7+vU.y*.5-.020))*.5+smoothstep(.004,.0,abs(vU.x*.7+vU.y*.5-.042))*.5;c+=sky*st*.22;
 float k=1.-smoothstep(18.,26.,d);o=vec4(c*k,min(a,.8)*k);}`;

// still water in a stone basin, with rings running out from where more of it is falling in
export const POOL_VS=`${HEAD}
uniform mat4 viewMatrix,projectionMatrix;in vec3 position;in vec4 gA;in vec2 gB;out vec3 vP;out vec2 vU;out vec3 vR;void main(){vec3 w=gA.xyz+vec3(position.x*gA.w,0.,position.z*gA.w);vP=w;vU=w.xz-gA.xz;vR=vec3(gA.w,gB);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
export const POOL_FS=`${HEAD}${COMMON}
in vec3 vP;in vec2 vU;in vec3 vR;out vec4 o;
float ring(vec2 p,float r0){float d=length(p)-r0,a=abs(d);return sin(a*34.-time*8.5+n12(p*3.)*2.)*exp(-a*2.1)+.55*sin(a*61.-time*13.)*exp(-a*4.5);}
float hh(vec2 p){return ring(p,vR.y)*.5+(n12(p*3.2+time*vec2(.5,.3))+n12(p*7.1-time*vec2(.6,.8))*.5-.75)*.55;}
void main(){float dE=length(vP-eye),n1=1.-smoothstep(14.,38.,dE);vec2 u=floor(vU/.028)*.028;float h0=hh(u),hx=hh(u+vec2(.03,0)),hz=hh(u+vec2(0,.03));vec3 N=normalize(vec3((h0-hx)*.62*n1,1.,(h0-hz)*.62*n1)),e=normalize(vP-eye),r=reflect(e,N);r.y=max(abs(r.y),.02);
 float fr=.04+.96*pow(1.-max(dot(-e,N),0.),3.6),sh=shad(vP,vec3(0,1,0));vec3 am=mix(skyH,skyC,.6),day=am*.7+sunC*.26*max(sunD.y,0.)*sh;
 float rr=length(u)/vR.x;vec3 c=mix(vec3(.060,.150,.140),vec3(.100,.170,.120),smoothstep(.6,1.,rr))*day*1.5;float ca=pow(1.-abs(n12(u*5.+N.xz*1.5+time*.25)*2.-1.),7.);c+=vec3(.5,.6,.45)*day*ca*.16*n1;
 vec3 sky=mix(mix(fogC,skyH,.35),skyC*1.05,smoothstep(.02,.6,r.y));c=mix(c,sky,fr*.85);float sp=max(dot(r,sunD),0.);c+=sunC*(pow(sp,260.)*5.+pow(sp,40.)*.14)*sh;
 // froth where it lands, and a pale line along the stone
 float f=exp(-abs(length(u)-vR.y)*13.)*vR.z;f=max(f,smoothstep(.965,.99,rr)*.45);f=smoothstep(.34,.80,f*(.45+.9*n12(u*19.+vec2(time*2.3,-time*3.1))));c=mix(c,vec3(.80,.86,.84)*(day*1.1+.02),f*.8);
 vec3 lm=texture(lmap,vP.xz/wsz+.5).rgb;c+=lm*lm*lampK*(.06+.5*smoothstep(.10,.55,h0))*.8;
 float a=clamp(.62+fr*.4+f,0.,1.);o=vec4(fog(c,vP)*a,a);}`;
// water on its way down: thin ropes of it that stretch and break as they fall
export const FALL_VS=`${HEAD}
uniform mat4 viewMatrix,projectionMatrix;uniform vec3 eye;uniform float time;in vec3 position;in vec4 gA;in vec4 gB;out vec3 vP;out vec3 vU;
void main(){float t=position.y*gB.z,w=gB.w*mix(1.,.55,position.y)*(1.+.25*sin(time*6.+gA.w*9.+position.y*5.));vec2 d=vec2(sin(gA.w),cos(gA.w));float v=gB.x+.05*sin(time*2.1+gA.w*17.);vec3 p=gA.xyz+vec3(d.x*v*t,gB.y*t-4.9*t*t,d.y*v*t);vec3 T=normalize(vec3(d.x*v,gB.y-9.8*t,d.y*v)),s=normalize(cross(T,eye-p));p+=s*position.x*w;vP=p;vU=vec3(position.x,position.y,gA.w);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const FALL_FS=`${HEAD}${COMMON}
in vec3 vP,vU;out vec4 o;void main(){float d=length(vP-eye);if(d>70.)discard;float y=vU.y*vU.y*1.5+vU.y*.5;float n=n12(vec2(vU.x*2.2+vU.z*31.,y*9.-time*7.))*.6+n12(vec2(vU.x*4.+vU.z*11.,y*21.-time*14.))*.4;float a=smoothstep(mix(.10,.44,vU.y),mix(.42,.70,vU.y),n)*(1.-pow(abs(vU.x),3.));vec3 day=mix(skyH,skyC,.5)*.75+sunC*.30*mix(.35,1.,shad(vP,vec3(0,1,0)));vec3 c=mix(vec3(.42,.56,.58),vec3(.95,1.,1.),n*n*1.3)*day;vec3 lm=texture(lmap,vP.xz/wsz+.5).rgb;c+=lm*lm*lampK*.22;float k=a*.78*(1.-smoothstep(50.,70.,d));o=vec4(fog(c,vP)*k,k);}`;
