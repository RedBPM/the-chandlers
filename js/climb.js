// Climbing. Every hold is an anchor: a real part of the building, with a kind, a place and a way it faces.
// He moves one limb at a time from anchor to anchor; where his hips, chest, knees and elbows go is worked out from where his hands and feet really are.
import * as A from './anim.js';import {B} from './anim.js';
import {cl,mix,ss,hy,damp,dampA,wrap,qa,qm,qv,PI,S,C} from './util.js';
const ab=Math.abs,ease=t=>t*t*(3-2*t),eo=t=>1-(1-t)**3,R=(a,b)=>a+Math.random()*(b-a);
// how each kind of anchor is held: p = how far the fingers tip over it, w = how far apart the hands like to be, two = room for both hands
export const GRIP={sill:{p:-.20,w:.22},lintel:{p:-.25,w:.22},beam:{p:-.22,w:.23},course:{p:-.55,w:.22},top:{p:-.10,w:.24},eave:{p:-.35,w:.25},rung:{p:-.45,w:.17},stone:{p:-.70,w:.17},brick:{p:-.70,w:.17},stub:{p:-.40,w:.17},iron:{p:-.75,w:.15},hinge:{p:-.75,w:.20},jamb:{p:-.60,w:.24,v:1},pipe:{p:-.35,w:.05,v:1},ivy:{p:-.9,w:.20},rock:{p:-.62,w:.17}};
const G0={p:-.5,w:.2};
// his own measurements
const HIP=.363,SH=.161,HANG=.69,LEG=.825,ARM=.545,HX=.089;
export const SMEAR={len:9,k:'smear',n:[0,0],a:[0,0,0],b:[0,0,0]};
const M={
 // wall space: left, up, out from the wall, measured from A
 w2(p){const d0=p[0]-this.A[0],d2=p[2]-this.A[2],n=this.cn;return[d0*-n[1]+d2*n[0],p[1]-this.A[1],d0*n[0]+d2*n[1]]},
 wy(){return Math.atan2(-this.cn[0],-this.cn[1])},
 // both hands on, and the feet on their way
 hold(h){const l=h.l,p=this.lp(l,h.t),c=-l.n[1],s=l.n[0],g=GRIP[l.k]||G0;this.cn=[l.n[0],l.n[1]];this.A=[p[0],this.pos[1]+1.28,p[2]];this.At=this.A.slice();this.Av=[0,0,0];this.cnt=null;
  const d=[(l.b[0]-l.a[0])/l.len,(l.b[1]-l.a[1])/l.len,(l.b[2]-l.a[2])/l.len];
  this.limb=[0,1,2,3].map(k=>({p:k>1?this.toe(k-2):[p[0],p[1],p[2]],h:null,t:1,T:.2,d:0,from:null,to:null,n:l.n.slice()}));
  for(const k of[0,1]){const o=k?-1:1,m=c*o*g.w*d[0]+s*o*g.w*d[2],q=cl(h.t*l.len+m,Math.min(.05,l.len/2),Math.max(l.len-.05,l.len/2)),L=this.limb[k];L.h=l;L.p=[l.a[0]+d[0]*q,l.a[1]+d[1]*q,l.a[2]+d[2]*q];L.ht=q/l.len}
  this.drive=0;this.sty='front';this.outK=.36;if(!isFinite(this.bend))this.bend=0;this.wallAt();this.setBody();this.Av=(h.v||[0,0,0]).slice();const f0=h.from==='ground'||h.from==='move'?0:1;
  for(const k of[2,3])this.place1(k,this.foot(k,this.At,k===2+f0%2?.60:.84),.24,.0+(k-2)*.10);this.next=1;this.stuck=0;this.led=l;this.lt=h.t;this.stepN=0;this.swA=this.swA||0;this.swV=this.swV||0;this.rt=null;this.gy=undefined;this.was2=[];this.bad?.clear()},
 toe(i){const a=this.sk.P[i?B.bR:B.bL];return[a[0],a[1],a[2]]},
 // how far back the wall is behind what he's holding, down by his hips
 wallAt(){const n=this.cn,a=this.At;let w=null;for(const y of[-.55,-.95,-.2]){const r=this.ph.ray(a[0]+n[0]*.45,a[1]+y,a[2]+n[1]*.45,-n[0],0,-n[1],1.35,'cloth thin rail beam step low prop');if(r&&r.k!=='ground'&&ab(r.n[1])<.5){const q=.45-r.t;w=w===null?q:Math.max(w,q)}}this.wl=w===null?null:cl(w,-.9,.35)},
 // what each foot could stand on. dn = how far below the hips it would like to be
 foot(k,At,dn=.64){const o=k%2?-1:1,n=this.cn,ux=-n[1],uz=n[0],O=this.limb[k===2?3:2],oq=O&&(O.to?(O.to.d?null:O.to.p):O.d?null:O.p);let b=null,bs=.42;const ax=At[0],ay=At[1]-HIP,az=At[2],x0=o*(this.sty==='flag'&&k===2+(this.reaching||0)?.40:.145);
  this.ph.ledges(ax,ay-dn,az,1.0,(l,t,x,y,z)=>{if(l.n[0]*n[0]+l.n[1]*n[1]<.6)return;if(l.len>.14){const d=[(l.b[0]-l.a[0])/l.len,(l.b[1]-l.a[1])/l.len,(l.b[2]-l.a[2])/l.len],dd=d[0]*ux+d[2]*uz;if(ab(dd)>.5){const e=(x0-((x-ax)*ux+(z-az)*uz))/dd,u=cl(t*l.len+e,Math.min(.05,l.len/2),Math.max(l.len-.05,l.len/2));x=l.a[0]+d[0]*u;y=l.a[1]+d[1]*u;z=l.a[2]+d[2]*u;t=u/l.len}}
   const sx=(x-ax)*ux+(z-az)*uz,dy=ay-y,so=(x-ax)*n[0]+(z-az)*n[1];if(dy<.44||dy>.92||sx*o<-.03||ab(sx)>.42||so>.16||so<-.75)return;if(oq){const os=(oq[0]-ax)*ux+(oq[2]-az)*uz;if((sx-os)*o<.10)return;if(ab(sx-os)<.14&&ab(y-oq[1])<.05)return}const q=ab(sx-x0)*1.3+ab(dy-dn)*1.5;if(q<bs){bs=q;b={p:[x,y,z],h:l,t,d:0}}},.05);if(b)return b;
  // no ledge there: the ball of the foot goes on the wall itself, and pushes
  for(const q of[dn,dn-.14,dn+.12,.62]){if(q>.9||q<.46)continue;const px=ax+ux*x0+n[0]*.35,pz=az+uz*x0+n[1]*.35,y=ay-q,r=this.ph.ray(px,y,pz,-n[0],0,-n[1],1.0,'cloth thin rail beam low prop step');if(r&&r.k!=='ground'&&ab(r.n[1])<.5&&r.n[0]*n[0]+r.n[2]*n[1]>.5){const e=this.ph.rock?this.ph.rock.depth(px-n[0]*r.t,y-.02,pz-n[1]*r.t,n[0],n[1]):0;return{p:[px-n[0]*(r.t-e),y,pz-n[1]*(r.t-e)],h:SMEAR,t:0,d:0}}}
  // nothing at all: it hangs
  return{p:[ax+ux*o*.11,ay-.80,az+uz*o*.11],h:null,t:0,d:1}},
 place1(k,to,T,wait=0){const L=this.limb[k];L.from=L.p.slice();L.to=to;L.t=-wait/T;L.T=T;L.h=null},
 // where a hand could go next, judged from the other hand: a natural reach, no crossed arms, no hold he couldn't get his body under
 reach(k,ix,iy){const o=k?-1:1,O=this.limb[k?0:1],me=this.limb[k],n=this.cn,A0=this.At,up=iy>.3,dn=iy<-.3,side=!up&&!dn,m=this.w2(me.to?me.to.p:me.p),q=this.w2(O.to?O.to.p:O.p),ux=-n[1],uz=n[0];let b=null,bs=1e9;
  const over=up&&(this.wl===null||!!this.ph.ray(A0[0]+n[0]*.3,A0[1]-.2,A0[2]+n[1]*.3,0,1,0,1.9,'cloth thin beam')),far=over?1.42:.62;const lead=side&&ix*o>0;
  const cx=(q[0]+m[0])/2+ix*.4,cy=q[1]+(up?.35:dn?-.35:0);
  this.ph.ledges(this.A[0]+ux*cx,this.A[1]+cy,this.A[2]+uz*cx,over?1.8:1.4,(l,t,x,y,z)=>{const nn=l.n[0]*n[0]+l.n[1]*n[1];if(nn<(side||ab(ix)>.55?-.15:.6))return;const g=GRIP[l.k]||G0;const wx=side?(lead?m[0]+ix*.48:q[0]+o*(g.w*2)):q[0]+o*(g.w*2)*.95+ix*.30;
   if(l.len>.2){const d=[(l.b[0]-l.a[0])/l.len,(l.b[1]-l.a[1])/l.len,(l.b[2]-l.a[2])/l.len],dd=d[0]*ux+d[2]*uz;if(ab(dd)>.5){const e=(wx-this.w2([x,y,z])[0])/dd,u=cl(t*l.len+e,Math.min(.06,l.len/2),Math.max(l.len-.06,l.len/2));t=u/l.len;x=l.a[0]+d[0]*u;y=l.a[1]+d[1]*u;z=l.a[2]+d[2]*u}}
   const[sx,sy,so]=this.w2([x,y,z]),dO=sy-q[1],dM=sy-m[1],lx=sx-q[0];if(so>far||so<-.66||ab(lx)>.98||lx*o<(side?-.16:l===O.h||l.len>.5?.07:-.10))return;if(Math.hypot(sx-m[0],dM)<.07)return;let w;
   if(up){if(dM<.05&&!(over&&so>.35))return;if(dO>(O.h&&O.h.len>.45&&!O.to?.98:.80)||dO<-.30||dM>1.25)return;w=ab(dO-.58)*1.1+(dO<.06?.10:0)}
   else if(dn){if(dM>-.05||dO<-.80||dO>.30||dM<-1.06)return;w=ab(dO+.50)*1.1}
   else{if(ab(dO)>.55||ab(dM)>.55)return;if(lead?(sx-m[0])*ix<.10:(sx-m[0])*ix<.06)return;w=ab(dO)*1.4}
   if(this.aim2){const e=this.aim2;w=w*.35+hy(sx-e[0],sy-e[1])*1.5}w+=ab(sx-wx)*(this.aim2?.45:1.25)+(over&&so>.35?.12:ab(so)*.45)+(1-nn)*.3+(l.k==='eave'||l.k==='top'?-.22:0)+(l.k==='hinge'||l.k==='ivy'||l.k==='iron'?.10:0);if(this.was2?.includes(l)&&l.len<.5&&!(this.aim2&&w<.3))w+=.45;if(w<bs&&this.room(l,x,y,z)&&!this.lid(x,y,z,l.n)){bs=w;b={p:[x,y,z],h:l,t,d:0}}},.05);return b},
 // where his middle wants to be: under his hands, over his feet, arms long when he rests and bent only when he pulls
 setBody(){const L=this.limb,f=i=>L[i].to?L[i].to.p:L[i].p,a=f(0),b=f(1),hi=Math.max(a[1],b[1]),lo=Math.min(a[1],b[1]),n=this.cn,F=[2,3].filter(k=>!(L[k].to?L[k].to.d:L[k].d)),dr=cl(this.drive??0);let y=(hi+lo)/2-mix(.64,F.length?.46:.52,dr);y=Math.max(y,hi-HANG);y=Math.min(y,lo+(hi-lo>.80?.34:.17));y=Math.max(y,hi-HANG-.02);
  let x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;if(F.length){let fx=0,fz=0;for(const k of F){fx+=f(k)[0];fz+=f(k)[2]}fx/=F.length;fz/=F.length;const ux=-n[1],uz=n[0],e=cl((fx-x)*ux+(fz-z)*uz,-.22,.22)*.42;x+=ux*e;z+=uz*e}this.At=[x,y,z]},
 // ---- finding the way. From where his hands are he looks up the wall, stone by stone, and works out a line he can follow: across to the good ones, round the bare bits, and a leap only where there's no other way
 route(ix){const n=this.cn,ux=-n[1],uz=n[0],A=this.A,hi=this.limb[0].p[1]>this.limb[1].p[1]?this.limb[0]:this.limb[1],h0=this.w2(hi.to?hi.to.p:hi.p),P=[[h0[0],h0[1],null,0]];
  this.ph.holds(A[0],A[1]+1.1,A[2],3.1,(l,t,x,y,z)=>{if(l.n[0]*n[0]+l.n[1]*n[1]<.7||this.bad?.has(l))return;const so=(x-A[0])*n[0]+(z-A[2])*n[1];if(so>.42||so<-.5)return;P.push([(x-A[0])*ux+(z-A[2])*uz,y-A[1],l,t])});
  const N=P.length;if(N<2)return null;const D=new Float64Array(N).fill(1e9),F=new Int16Array(N).fill(-1),L=new Uint8Array(N),O=new Uint8Array(N);D[0]=0;let g=-1,gs=-1e9;
  for(let it=0;it<N;it++){let c=-1,cd=1e8;for(let i=0;i<N;i++)if(!O[i]&&D[i]<cd){cd=D[i];c=i}if(c<0)break;O[c]=1;const p=P[c];if(c){const up=p[1]-h0[1],s=Math.min(up,2.6)*2.1-cd-ab(p[0]-h0[0]-ix*Math.max(up,.3)*1.1)*.5+(p[2].k==='eave'||p[2].k==='top'?.9:0);if(up>.16&&s>gs){gs=s;g=c}}
   for(let i=1;i<N;i++){if(O[i])continue;const q=P[i],dx=ab(q[0]-p[0]),dy=q[1]-p[1];let k=0,lp=0;if(dx<.82&&dy>-.42&&dy<(p[2]&&p[2].len>.45?.96:.80)&&dx*dx+dy*dy<.95)k=Math.sqrt(dx*dx+dy*dy)+(dy<0?-dy*1.6:0)+.07;else if(dy>.5&&dy<1.75&&dx<1.0&&q[2].len>.2){k=4.8+dx+dy;lp=1}else continue;if(cd+k<D[i]){D[i]=cd+k;F[i]=c;L[i]=lp}}}
  if(g<0)return null;const o=[];for(let c=g;c>0;c=F[c])o.unshift({s:P[c][0],y:P[c][1]+A[1],l:P[c][2],t:P[c][3],leap:L[c],p:this.lp(P[c][2],P[c][3])});return o},
 // which way to go for the next stone on the line; null if there's no line to be had
 follow(ix,dt){const hi=this.limb.slice(0,2).map(L=>L.to?L.to.p:L.p),top=Math.max(hi[0][1],hi[1][1]);this.rtT=(this.rtT||0)-dt;if(!this.rt||!this.rt.length||this.rtT<=0||ab((this.rtx||0)-ix)>.5){this.rt=this.route(ix);this.rtT=1.1;this.rtx=ix}const R=this.rt;if(!R)return null;
  const hl=this.limb.slice(0,2).map(L=>L.to?L.to.h:L.h),got=q=>hi.some((h,i)=>hl[i]===q.l&&q.l.len<.6||Math.hypot(h[0]-q.p[0],h[1]-q.p[1],h[2]-q.p[2])<.17);while(R.length&&(got(R[0])||R[0].p[1]<top-.5&&R.length>1))R.shift();if(!R.length){this.rt=null;return null}
  const q=R[0];if(q.leap)return{leap:q};const a=this.w2(q.p),h=[this.w2(hi[0]),this.w2(hi[1])],lo=h[0][1]<h[1][1]?h[0]:h[1],hh=lo===h[0]?h[1]:h[0];let dx=a[0]-hh[0],dy=a[1]-hh[1];const l=hy(dx,dy)||1;return{x:dx/l,y:dy/l,q}},
 // one hand goes, one foot with it
 move1(k,ix,iy){const h=this.reach(k,ix,iy);if(!h)return false;const L=this.limb[k],O=this.limb[k?0:1],d=Math.hypot(h.p[0]-L.p[0],h.p[1]-L.p[1],h.p[2]-L.p[2]),n=this.cn,run=this.i.run,out=(h.p[0]-L.p[0])*n[0]+(h.p[2]-L.p[2])*n[1]>.45,hO=h.p[1]-O.p[1],match=ab(hO)<.10&&iy>.3;
  // pick how he makes this one, never the same way twice running
  let opt=out?['swing']:iy<-.3?['front','down','front']:ab(ix)>.5&&ab(iy)<.5?['side']:match?['match','front']:d>.72?['back','front','high','lock']:['front','flag','back','high'];const o2=opt.filter(q=>q!==this.sty);this.sty=(o2.length?o2:opt)[Math.random()*(o2.length||opt.length)|0];const y=this.sty;this.reaching=k;
  const T=(.22+d*.16)*(run?1:1.5)*({lock:1.18,swing:1.5,high:1.05,match:.94,flag:1.04}[y]||1)*R(.95,1.07);
  this.place1(k,h,T,T*.24);{const w2=this.was2||(this.was2=[]);if(L.h)w2.push(L.h);while(w2.length>4)w2.shift()}const nn=[h.h.n[0]+(O.h||h.h).n[0],h.h.n[1]+(O.h||h.h).n[1]],q=hy(...nn)||1;this.cnt=[nn[0]/q,nn[1]/q];this.setBody();
  // feet: whichever is being left behind steps first, on the far side from the hand if there's nothing in it
  const A0=this.At,hp=A0[1]-HIP,st=i=>{const l=this.limb[i],p=l.to?l.to.p:l.p;return l.to?l.to.d:l.d?9:hp-p[1]},a=k?2:3,c=k?3:2;
  if(out){for(const i of[2,3]){const F=this.foot(i,A0,.8);this.place1(i,F,T*.8,T*(.20+(i-2)*.12))}this.swV-=1.6}
  else if(iy<-.3){const i=st(a)<st(c)?a:c;this.place1(i,this.foot(i,A0,.86),T*.85,T*.05);const j=i===2?3:2;if(st(j)<.45)this.place1(j,this.foot(j,A0,.70),T*.8,T*.35)}
  else if(y==='side'){const i=ix>0?(k?3:2):(k?3:2);this.place1(i,this.foot(i,A0,k?.70:.78),T*.9,T*.10)}
  else{const s1=st(a)>=st(c)-.10?a:c,s2=s1===2?3:2,hg=y==='high'?.52:y==='back'?.66:.60;if(st(s1)>.60)this.place1(s1,this.foot(s1,A0,hg),T*.80,T*.02);if(st(s2)>.79)this.place1(s2,this.foot(s2,A0,.70),T*.80,T*.34)}
  {const ux=-n[1],uz=n[0],dx=(h.p[0]-L.p[0])*ux+(h.p[2]-L.p[2])*uz,e=run?.75:1;this.Av[1]-=(iy>-.3?.52:.05)*e;this.Av[0]-=ux*cl(dx,-.6,.6)*.85*e;this.Av[2]-=uz*cl(dx,-.6,.6)*.85*e;this.Av[0]+=n[0]*.16;this.Av[2]+=n[1]*.16;this.hk=(this.hk||0)+dx*.9}
  this.setBody();this.wallAt();this.led=h.h;this.lt=h.t;this.next=k?0:1;this.stepN++;this.tire=Math.min(1,(this.tire||0)+.03);this.say('reach','one');if(d>.95&&Math.random()<.2)this.say('effort',.3);return true},
 s_climb(dt,i){const P=this.pos,n=this.cn;let ix=0,iy=0;if(this.im>.25){const dx=S(this.iy),dz=C(this.iy);ix=-dx*n[1]+dz*n[0];iy=-(dx*n[0]+dz*n[1]);if(ab(ix)<.38)ix=0;if(ab(iy)<.30)iy=0}
  this.cx=ix;this.cy=iy;if(i.crouchP){this.drop();return}
  {const dr=this.im>.25&&iy>-.3?1:0,o=this.drive??0;this.drive=damp(o,dr,dr?8:3.0,dt);if(ab(this.drive-o)>1e-4)this.setBody()}
  this.tire=Math.max(0,(this.tire||0)-dt*.02);const still=this.im<.2&&!this.limb.some(L=>L.to);this.idle=still?(this.idle||0)+dt:0;
  // hanging about: now and then an arm comes off and gets shaken out
  if(still&&this.idle>2.6&&!this.rest&&!this.limb[2].d&&ab(this.limb[0].p[1]-this.limb[1].p[1])<.3){this.rest={t:0,k:(this.rk2=this.rk2?0:1)};this.idle=-R(2,4)}if(this.rest){this.rest.t+=dt;if(!still||this.rest.t>1.7)this.rest=null}
  // no gain for a while? whatever he was making for is no good: forget it and find another line
  {const top=Math.max(this.limb[0].p[1],this.limb[1].p[1]);if(iy>.3&&this.im>.3){if(top>(this.gy??-99)+.10){this.gy=top;this.gyT=0}else if((this.gyT=(this.gyT||0)+dt)>1.5){this.gyT=.4;for(const L of[this.limb[0],this.limb[1]])if(L.h)(this.bad||=new Set()).add(L.h);if(this.rt?.[0])(this.bad||=new Set()).add(this.rt[0].l);this.rt=null;if(!this.limb[0].to&&!this.limb[1].to&&this.lunge(ix,iy))return}}else{this.gy=top;this.gyT=0}}
  // nothing to hold: he sizes up the jump, or looks about for the way on
  if(iy>.3&&this.stuck>.12){if(!this.seek){const c=this.lunge(ix,iy,1);this.seek={t:0,go:c||null,way:0};if(!c){this.seek.way=this.wayOn();this.say('nohold',1)}else this.say('ready',1)}this.seek.t+=dt;if(this.seek.go&&this.seek.t>.15&&this.im>.5){if(this.lunge(ix,iy))return}}else if(this.stuck<=.02||iy<=.3)this.seek=null;
  let busy=0;for(let k=0;k<4;k++){const L=this.limb[k];if(!L.to)continue;L.t+=dt/L.T;const u=cl(L.t),f=L.from,g=L.to.p,hand=k<2,e=hand?ease(Math.min(1,u*1.06)):ease(u),far=Math.hypot(g[0]-f[0],g[1]-f[1],g[2]-f[2]),lift=(hand?.05+far*.07:.07+far*.08)*S(u*PI);for(let q=0;q<3;q++)L.p[q]=mix(f[q],g[q],e);L.p[0]+=n[0]*lift;L.p[2]+=n[1]*lift;if(hand)L.p[1]+=.045*S(Math.min(1,u*1.1)*PI);if(L.t>=1){L.h=L.to.h;L.d=L.to.d;L.p=g.slice();L.ht=L.to.t;L.to=null;if(hand)this.say('grab',.34);else if(!L.d)this.say('toe',.3)}else if(hand)busy=Math.max(busy,1-L.t)}
  if(this.cnt){const w=1-Math.exp(-8*dt);n[0]+=(this.cnt[0]-n[0])*w;n[1]+=(this.cnt[1]-n[1])*w;const q=hy(...n)||1;n[0]/=q;n[1]/=q}
  // the body follows its hands and feet on a soft spring
  for(let q=0;q<3;q++){const w=this.i.run?9.2:6.9,x=this.A[q]-this.At[q];this.Av[q]+=(-x*w*w-this.Av[q]*2*(q===1?.74:.60)*w)*dt;this.A[q]+=this.Av[q]*dt}
  // with nothing under his feet he swings
  const fr=this.limb[2].d&&this.limb[3].d||this.wl===null;this.swV+=(-this.swA*(fr?17:60)-this.swV*(fr?1.9:12))*dt;this.swA=cl(this.swA+this.swV*dt,-.5,.6);
  {const back=this.wl??0,want=fr&&this.wl===null?.10:cl((this.led?.k==='rock'?.37:.33)+.10*(this.bend||0)+back*.75,.16,.46);this.outK=damp(this.outK??.36,want,6,dt)}P[0]=this.A[0]+n[0]*this.outK;P[1]=this.A[1]-1.28;P[2]=this.A[2]+n[1]*this.outK;this.vel=this.Av.slice();this.yaw=dampA(this.yaw,this.wy(),13,dt);this.fallY=P[1];this.wx=damp(this.wx,0,6,dt);
  if(this.buf>0){this.buf=0;if(iy<-.45||this.im<.2){this.eject(i);return}if(this.lunge(ix,iy))return;if(ab(ix)>.6){this.eject(i,ix);return}}
  if(busy>(this.i.run?.20:.10)||this.limb[this.next].to)return;
  if(ix||iy){if(iy>.45&&this.overTop(i.run))return;if(iy<-.45){const g=this.ph.floor(P[0],P[1]+.5,P[2],0,1.05,'cloth thin');if(g&&g.y>P[1]-.42){this.drop();return}}
   const sd=ab(ix)>.55&&ab(iy)<.5;let k=this.next;
   // one hand up on a ledge and the other left behind: bring them level before going along
   if(sd){const a=this.w2(this.limb[0].p),b=this.w2(this.limb[1].p);if(ab(a[1]-b[1])>.38||ab(a[2]-b[2])>.35){if(this.move1(a[1]>b[1]?1:0,0,1)){this.stuck=0;return}}}
   this.aim2=null;let pth=null;if(iy>.3&&!sd){pth=this.follow(ix,dt*6);if(pth?.leap&&this.stuck<=.02&&!this.limb[0].to&&!this.limb[1].to){this.stuck=.13}else if(pth&&!pth.leap){const e=this.w2(pth.q.p);this.aim2=[e[0],e[1]];if(ab(pth.y)<.34&&ab(pth.x)>.5){const w=Math.sign(pth.x),a=this.w2(this.limb[0].p),b=this.w2(this.limb[1].p),gp=a[0]-b[0],k1=w>0?(gp>.55?1:0):(gp>.55?0:1);if(this.move1(k1,w,pth.y*.4)||this.move1(k1?0:1,w,pth.y*.4)){this.stuck=0;this.seek=null;return}}
    if(this.move1(k,pth.x*.75,Math.max(.4,pth.y))||this.move1(k?0:1,pth.x*.75,Math.max(.4,pth.y))){this.stuck=0;this.seek=null;return}if(pth.q.l){(this.bad||=new Set()).add(pth.q.l);if(this.bad.size>24)this.bad.clear();this.rt=null}this.aim2=null}}
   if(sd){const w=i2=>(this.w2(this.limb[i2].p)[0]),gap=w(0)-w(1);k=ix>0?(gap>.55?1:0):(gap>.55?0:1)}
   if(this.move1(k,ix,iy)||this.move1(k?0:1,ix,iy)){this.stuck=0;this.seek=null;return}
   if(ab(ix)>.2&&ab(iy)>.2&&(this.move1(this.next,0,Math.sign(iy))||this.move1(this.next?0:1,0,Math.sign(iy)))){this.stuck=0;return}
   // nothing straight up, but a way on along to one side
   if(iy>.3&&this.seek&&!this.seek.go&&this.seek.way&&this.seek.t>.10){if(this.wayK&&this.t-this.wayT<1.6)this.seek.way=this.wayK;const w=this.seek.way;this.wayK=w;this.wayT=this.t;if(this.move1(w>0?0:1,w,0)||this.move1(w>0?1:0,w,0)){this.stuck=.05;this.seek={t:.05,go:null,way:w};return}this.seek.way=0}
   this.stuck+=dt}else this.stuck=0;
  // feet that have lost their place, or are left hanging, look again
  if(!busy)for(const f of[2,3]){const L=this.limb[f];if(L.to)continue;const q=this.w2(L.p),o=f===2?1:-1,dy=-HIP-q[1];if((L.d||dy<.42||dy>.93||q[0]*o<-.08)&&(L.re=(L.re||0)+dt)>(L.d?.22:.08)){L.re=0;const g=this.foot(f,this.At,f===2?.66:.82);if(!g.d||!L.d)this.place1(f,g,.24);break}}},
 // somewhere along here a route goes up: which way?
 wayOn(){const n=this.cn,ux=-n[1],uz=n[0],T=Math.max(this.limb[0].p[1],this.limb[1].p[1]);let b=0,bs=9;this.ph.ledges(this.A[0],T+.6,this.A[2],5,(l,t,x,y,z)=>{const sx=(x-this.A[0])*ux+(z-this.A[2])*uz,so=(x-this.A[0])*n[0]+(z-this.A[2])*n[1],dd=y-T;if(ab(sx)<.5||dd<.2||dd>.80||ab(so)>.6||l.n[0]*n[0]+l.n[1]*n[1]<.6)return;const q=ab(sx)-(l.r?1.2:0);if(q>=bs||!this.room(l,x,y,z)||this.lid(x,y,z,l.n))return;bs=q;b=Math.sign(sx)});return b},
 // ================================================================== what it looks like
 // base pose: standing easy, straightened out, ready to be bent
 blank(p,t){A.sample(A.CL.Idle,t,p);for(const j of[B.pel,B.s1,B.s2,B.s3]){p[j*4]=p[j*4+1]=p[j*4+2]=0;p[j*4+3]=1}p[A.NB*4]=0;p[A.NB*4+1]=.917;p[A.NB*4+2]=0},
 // tip, turn and lean the trunk. pitch + = towards the wall, roll + = left shoulder up, yaw + = turns left
 trunk(p,pitch,roll,yaw,hipYaw,shr,hipRoll=0){A.rot(p,B.pel,qm(qa(0,1,0,hipYaw),qm(qa(0,0,1,hipRoll),qa(1,0,0,pitch*.35))));A.rot(p,B.s1,qm(qa(0,1,0,(yaw-hipYaw)*.25),qm(qa(0,0,1,(roll-hipRoll)*.3),qa(1,0,0,pitch*.25))));A.rot(p,B.s2,qm(qa(0,1,0,(yaw-hipYaw)*.35),qm(qa(0,0,1,(roll-hipRoll)*.35),qa(1,0,0,pitch*.25))));A.rot(p,B.s3,qm(qa(0,1,0,(yaw-hipYaw)*.4),qm(qa(0,0,1,(roll-hipRoll)*.35),qa(1,0,0,pitch*.15))));A.rot(p,B.cL,qa(0,0,1,shr[0]));A.rot(p,B.cR,qa(0,0,1,-shr[1]))},
 poseClimb(dt,p){const now=performance.now()/1000,L=this.limb,n=this.cn,st=this.sty,tr=this.tire||0;this.blank(p,now);const H=[0,1].map(i=>this.w2(L[i].p)),F=[2,3].map(i=>this.w2(L[i].p)),df=H[0][1]-H[1][1],hx=(H[0][0]+H[1][0])/2,mv=L[0].to?0:L[1].to?1:-1,u=mv<0?0:ease(cl(L[mv].t));
  // every part of his back has its own spring: the hips go first, the chest follows, the shoulders arrive last and swing past
  const a=this.pv||(this.pv=[0,0,0,0,0,0,0,0]),v=this.pvv||(this.pvv=[0,0,0,0,0,0,0,0]),k=mv<0?0:S(Math.min(1,u)*PI*.5),sg=mv===0?1:-1,ux=-n[1],uz=n[0],sv=(this.Av[0]*ux+this.Av[2]*uz),vy=this.Av[1];
  const br=S(now*(1.9+tr*2.2))*(.016+.03*tr),stb=mv<0?S(now*.9)*.05:0;
  const roll=cl(df*.40,-.42,.42)+cl(hx*-.34,-.2,.2)-sg*.16*k*(mv<0?0:1),yaw=cl(-df*.52,-.50,.50)*(st==='back'?1.35:1)+sg*(mv<0?0:.20*k),hipY=mv<0?-yaw*.35+stb:st==='back'?-sg*.78*k:st==='flag'?sg*.42*k:st==='high'?sg*.30*k:-yaw*.55,hipR=cl((F[1][1]-F[0][1])*-.38,-.30,.30)*(L[2].d||L[3].d?0:1)+cl(-sv*.10,-.22,.22);
  const so=.30+.05*(1-(this.drive??0))+(this.wl??0)*.5,pit=cl(Math.asin(cl((this.outK-so)/.5,-.5,.6))+.05,-.16,.42)+this.swA*.5+cl(-vy*.10,-.16,.20);
  const want=[pit+br,roll,yaw,hipY,hipR,cl(-sv*.22,-.30,.30)],W=[11,9.5,8.5,12.5,12.5,7.5],Z=[.62,.50,.48,.58,.58,.42],hh=Math.max(1,Math.ceil(dt/.008)),h1=dt/hh;for(let q=0;q<hh;q++)for(let i=0;i<6;i++){v[i]+=((want[i]-a[i])*W[i]*W[i]-v[i]*2*Z[i]*W[i])*h1;a[i]+=v[i]*h1}
  const ext=[0,1].map(i=>cl((H[i][1]-SH-.30)/.25)*.40+(mv===i?.20*k:0)),e2=this.ex||(this.ex=[0,0]),e2v=this.exv||(this.exv=[0,0]);for(let q=0;q<hh;q++)for(const i of[0,1]){e2v[i]+=((ext[i]-e2[i])*150-e2v[i]*13)*h1;e2[i]+=e2v[i]*h1}
  this.trunk(p,a[0],a[1],a[2],a[3],e2,a[4]);
  // the middle of his back bends like a bow when he swings across
  A.rot(p,B.s2,qa(0,0,1,a[5]*.6));A.rot(p,B.s3,qa(0,0,1,a[5]*.5));A.rot(p,B.pel,qa(0,0,1,-a[5]*.5));A.rot(p,B.neck,qa(0,0,1,-a[5]*.5-a[1]*.35));A.rot(p,B.head,qa(0,0,1,-a[1]*.30));
  // eyes on the next hold, or up the wall, or round about when he's stopped
  let gz=[0,.30];if(mv>=0){const t=this.w2(L[mv].to?.p||L[mv].p);gz=[cl(t[0]*1.3,-.6,.6),cl((t[1]-.35)*.9,-.3,.7)]}else if(this.seek?.way)gz=[this.seek.way*.9,.25];else if(this.idle>1)gz=[S(now*.7)*.8,.1+.3*S(now*.43)];const g=this.gz||(this.gz=[0,0]);g[0]=damp(g[0],gz[0],8,dt);g[1]=damp(g[1],gz[1],8,dt);A.rot(p,B.neck,qm(qa(0,1,0,g[0]*.45),qa(1,0,0,-g[1]*.45)));A.rot(p,B.head,qm(qa(0,1,0,g[0]*.55),qa(1,0,0,-g[1]*.55)));
  return{out:this.swA*.45}},
 // after the pose is laid out: hands on their anchors, feet on theirs, hips moved if anything's out of reach
 fitClimb(sk,dt){const L=this.limb,n=this.cn,f=[-n[0],-n[1]],ux=-n[1],uz=n[0];
  const hands=[0,1].map(i=>{let q=L[i].p.slice();const g=GRIP[(L[i].to?.h||L[i].h)?.k]||G0;if(this.rest?.k===i){const e=ss(0,.35,this.rest.t)*(1-ss(1.25,1.65,this.rest.t)),o=i?-1:1,w=this.A,h=[w[0]+ux*o*.36+n[0]*.30,w[1]-.42+S(this.rest.t*27)*.035,w[2]+uz*o*.36+n[1]*.30];q=q.map((v,j)=>mix(v,h[j],e))}const air=L[i].to?S(cl(L[i].t)*PI):0;return{q:[q[0]+n[0]*(.035+.02*air),q[1]-.045+(g.p>-.3?.055:.0),q[2]+n[1]*(.035+.02*air)],g,air}});
  // pull the whole of him in until both planted hands can be where they are
  for(let r=0;r<3;r++)for(const i of[0,1]){if(L[i].to&&L[i].t<.8||this.rest?.k===i)continue;const a=sk.P[i?B.uR:B.uL],q=hands[i].q,d=[q[0]-a[0],q[1]-a[1],q[2]-a[2]],l=Math.hypot(...d),ex=l-ARM*.992;if(ex>0){const k=Math.min(ex,.25)/l*.8;for(let j=0;j<A.NB;j++)for(let c=0;c<3;c++)sk.P[j][c]+=d[c]*k}}
  this.legs(sk,dt,[2,3].map(i=>({p:L[i].p,h:L[i].to?L[i].to.h:L[i].h,d:L[i].to?(L[i].to.d?L[i].t:L[i].d0?1-cl(L[i].t):0):L[i].d,t:L[i].to?cl(L[i].t):1})),n,1);
  for(const i of[0,1])this.arm(sk,i,hands[i].q,hands[i].g,1,hands[i].air,n)},
 // an elbow hangs down and a little out, never up round his ears
 arm(sk,i,q,g,k,air,n){const[a,b,c]=i?[B.uR,B.lR,B.hR]:[B.uL,B.lL,B.hL],o=i?-1:1,ux=-n[1],uz=n[0],S0=sk.P[a],dy=q[1]-S0[1],low=ss(.10,-.25,dy);const sd=mix(.20,.26,low),pole=[ux*o*sd+n[0]*mix(.38,.95,low),mix(-1,.12,low),uz*o*sd+n[1]*mix(.38,.95,low)];sk.ik(a,b,c,q,k,pole);
  const pt=mix(g.p,-1.15,air*.8),yw=Math.atan2(-n[0],-n[1]),hq=qm(qa(0,1,0,yw),qm(qa(1,0,0,pt),qm(qa(0,0,1,g.v?o*1.15:o*.10),qa(0,1,0,i?PI/2:-PI/2))));sk.set(c,hq,k*.92)},
 // knees bend forwards, towards the wall. When there isn't room for that they open out, and only as far as they must
 legs(sk,dt,F,n,k){const ux=-n[1],uz=n[0],wl=this.wl??-.5,A0=this.A||this.pos;let bend=0;for(const i of[0,1]){const f=F[i],o=i?-1:1,[a,b,c,e]=i?[B.tR,B.kR,B.fR,B.bR]:[B.tL,B.kL,B.fL,B.bL],H=sk.P[a],out=p=>(p[0]-A0[0])*n[0]+(p[2]-A0[2])*n[1]-wl;const fd=cl(f.d||0),sm=f.h===SMEAR?1:0,sw=S((f.t??1)*PI);
   const kn=this.kn||(this.kn=[.3,.3]),th=kn[i],ph=th*.62;let beta=mix(mix(.06,.62,sm),.10,sw*.6);const fw=[-n[0]*C(ph)+ux*o*S(ph),-n[1]*C(ph)+uz*o*S(ph)];
   // the ball of the foot goes on the hold; the ankle is behind and above it
   let t=[f.p[0]-fw[0]*(.149*C(beta))+n[0]*.085*S(beta),f.p[1]+.02+.088*C(beta)-.149*S(beta),f.p[2]-fw[1]*(.149*C(beta))+n[1]*.085*S(beta)];
   if(sm||f.h?.k==='rock'){t[0]+=n[0]*.045;t[2]+=n[1]*.045}
   {const D0=Math.hypot(t[0]-H[0],t[1]-H[1],t[2]-H[2]),hl=cl((D0-.79)/.13)*.95*(1-sw);if(hl>0){const b2=beta-hl*(1+sm*.5),r5=sm||f.h?.k==='rock'?.045:0;t=[f.p[0]+n[0]*r5-fw[0]*.149*C(b2)+n[0]*.085*Math.max(0,S(b2)),f.p[1]+.02+.088*C(b2)-.149*S(b2),f.p[2]+n[1]*r5-fw[1]*.149*C(b2)+n[1]*.085*Math.max(0,S(b2))];beta=b2}}
   if(fd>0){const pv=this.Av||[0,0,0],lag=cl((pv[0]*ux+pv[2]*uz)*.10,-.22,.22),s2=this.swA*.55,ph2=performance.now()*.0021+i*1.7,h=[H[0]-ux*lag+n[0]*(s2+.03+(i?.10:.0)+.02*S(ph2))+ux*o*.03,H[1]-(i?.70:.78)+.01*C(ph2),H[2]-uz*lag+n[1]*(s2+.03+(i?.10:.0)+.02*S(ph2))+uz*o*.03];t=t.map((v,j)=>mix(v,h[j],fd))}
   const D=Math.hypot(t[0]-H[0],t[1]-H[1],t[2]-H[2]),hh=Math.sqrt(Math.max(0,.415**2-(Math.min(D,.826)/2)**2)),mo=(out(H)+out(t))/2-.085;let want=hh<.03?.22:Math.acos(cl(mo/hh,0,1));want=cl(Math.max(want,.20),.20,1.05);if(fd>.5)want=.18;kn[i]=damp(th,want,16,dt);bend=Math.max(bend,cl((.72-D)/.25)*(1-fd));
   const q=kn[i],pole=[-n[0]*C(q)+ux*o*S(q),.10,-n[1]*C(q)+uz*o*S(q)];sk.ik(a,b,c,t,k,pole);const yw=Math.atan2(fw[0],fw[1]);sk.set(c,qm(qa(0,1,0,yw),qa(1,0,0,mix(-beta,.55,fd))),k*.95)}this.bend=damp(this.bend||0,bend,8,dt)},
 // ---- the spring and the catch
 poseHop(dt,p){const h=this.hop,u=cl((this.t-h.co)/h.T),cz=h.co?ease(cl(this.t/h.co))*(1-ss(0,.3,u)):0,a=S(u*PI),up=h.dir!=='side';this.blank(p,performance.now()/1000);const sd=this.wx||0,late=ss(.6,1,u),s0=h.lead??(h.lead=Math.random()<.5?1:-1);this.trunk(p,cz*.35-.14*a+.10*late,s0*.14*a,-s0*.22*a,s0*.16*a,[.2+.16*a,.2+.16*a]);A.rot(p,B.neck,qa(1,0,0,-.28*(1-late*.5)));A.rot(p,B.head,qa(1,0,0,-.24));return{u,a,cz}},
 fitHop(sk,dt){const h=this.hop,u=cl((this.t-h.co)/h.T),l=h.l,n=l.n,ux=-n[1],uz=n[0],g=GRIP[l.k]||G0,T=this.handsOn(l,h.t,g.w),air=h.from==='air',pel=sk.P[B.pel],s0=h.lead||1;
  for(const i of[0,1]){const w=(s0>0?i:1-i)*.12,e=h.hands?ease(cl((u-.04-w)/.72)):air?ss(0,.55,u):ease(cl((u-.02-w*.6)/.74)),F=h.hands?h.hands[i]:null,o=i?-1:1,S0=F||[sk.P[B.pel][0]+ux*o*.26+n[0]*-.10,sk.P[B.pel][1]+.42,sk.P[B.pel][2]+uz*o*.26+n[1]*-.10],arc=S(e*PI)*.12,q=[0,1,2].map(j=>mix(S0[j],T[i][j],e));this.arm(sk,i,[q[0]+n[0]*(arc+.035),q[1]-.045+arc*.3+(g.p>-.3?.055:0),q[2]+n[1]*(arc+.035)],g,1,1-e*.9,n)}
  // one knee drives up the wall while the other leg trails out long behind it
  const wl=this.wl;this.wl=-.02;const A0=this.A;this.A=[this.pos[0]-n[0]*.36,0,this.pos[2]-n[1]*.36];const k1=ss(.0,.30,u),k2=ss(.55,1,u);const Fq=[0,1].map(i=>{const o=i?-1:1,ld=o===s0,pu=h.feet&&h.feet[i],mid=ld?[.50,.12]:[.80,-.02],end=ld?[.62,0]:[.82,0],dn=mix(mid[0],end[0],k2),off=mix(mid[1],end[1],k2);const t=[pel[0]-n[0]*(.36-off)+ux*o*.14,pel[1]-dn,pel[2]-n[1]*(.36-off)+uz*o*.14];if(pu&&k1<1)return{p:t.map((v,j)=>mix(pu[j],v,ease(k1))),h:SMEAR,d:0,t:1};return{p:t,h:k2>.5?SMEAR:null,d:0,t:.5+.5*k2}});this.legs(sk,dt,Fq,n,ss(0,.18,this.t));this.wl=wl;this.A=A0||this.A},
};
export function install(P){for(const k in M)P.prototype[k]=M[k]}
