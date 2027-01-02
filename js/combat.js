// Fighting, one on one at heart. Everyone guards. You open a man up by catching his blow, breaking his guard, or letting him miss; then you cut.
import {Fight,COUNTER,FIN,HARD} from './fight.js';import {CHAIN,HEAVY,WEAP} from './weapons.js';import * as A from './anim.js';import {B} from './anim.js';import {hgt} from './land.js';import {cl,mix,ss,hy,damp,dampA,wrap,qa,qm,qv,PI,TAU,S,C} from './util.js';
const ab=Math.abs,R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],ang=(a,b)=>Math.atan2(b[0]-a[0],b[2]-a[2]),dst=(a,b)=>hy(a[0]-b[0],a[2]-b[2]);
const sg=(c,s,e,r=1,m=0,o)=>({c,s,e,r,m,...o});
// win = how long the blade flashes white before the blow lands. People take a quarter to a third of a second to answer a flash, so it has to be a good deal longer than that
// how long you have to catch a blow, how hard they hit, how long they wait between, how likely two come together
Object.assign(HARD.easy,{win:.66,dmg:.6,gap:[1.2,2.2],two:.05,wind:1.25});Object.assign(HARD.normal,{win:.50,dmg:1,gap:[.55,1.25],two:.30,wind:1});Object.assign(HARD.hard,{win:.37,dmg:1.4,gap:[.30,.85],two:.55,wind:.84});
// ---- his cuts. Four in a row if you keep time: [clip, from, to, lands at, rate, recovery]
const CH={sword:[
  [['Sword_Regular_A',0,.43,.25,1,'Sword_Regular_A_Rec'],['Sword_Regular_B',0,.52,.27,1,'Sword_Regular_B_Rec'],['Sword_UpperCut',0,.62,.22,1.05,0],['Sword_Heavy_C',.10,.70,.53,1.15,'Sword_Heavy_C_Rec']],
  [['Sword_Light_A',0,.36,.22,.95,'Sword_Light_A_Rec'],['Sword_Light_B',.02,.43,.26,.95,'Sword_Light_B_Rec'],['Sword_Regular_A',0,.43,.25,.95,'Sword_Regular_A_Rec'],['Sword_Light_C',.10,.86,.47,1.15,'Sword_Light_C_Rec']],
  [['Sword_Regular_B',0,.52,.27,1,'Sword_Regular_B_Rec'],['Sword_Light_A',0,.36,.22,.95,'Sword_Light_A_Rec'],['Sword_Regular_B',0,.52,.27,1,'Sword_Regular_B_Rec'],['Sword_Heavy_A',.14,.72,.48,1.1,'Sword_Heavy_A_Rec']]],
 fist:[
  [['Melee_Hook',0,.46,.25,1,0],['Melee_Hook',0,.46,.25,1,0,1],['Melee_Knee',.04,.66,.30,1.1,0],['Kick',.06,.85,.30,1.05,0]],
  [['Melee_Hook',0,.46,.25,1,0,1],['Melee_Hook',0,.46,.25,1,0],['Melee_Hook',0,.46,.25,.95,0,1],['Kick',.06,.85,.30,1.05,0,1]]]};CH.stick=CH.sword.slice(0,2);
const HV={sword:[['Sword_Heavy_A',0,.73,.48,.92,'Sword_Heavy_A_Rec'],['Sword_Heavy_C',0,.70,.53,1,'Sword_Heavy_C_Rec'],['Sword_Heavy_B',0,.50,.40,.80,'Sword_Heavy_B_Rec']],fist:[['Kick',0,.95,.30,.62,0],['OverhandThrow',.0,.80,.42,.9,0]]};HV.stick=HV.sword;Object.assign(CH,CHAIN);Object.assign(HV,HEAVY);
// ---- theirs. ap = the pose they hold while you read it, hit = when it lands. red ones can't be caught: get out of the way
const mv=(n,c,ap,hit,end,o={})=>({n,c,ap,hit,end,T:1.05,reach:1.55,dmg:14,m:0,...o});
const SLASH=mv('slash','Sword_Regular_A',.07,.25,.43),BACK=mv('back','Sword_Regular_B',.09,.27,.52),CHOP=mv('chop','Sword_Heavy_A',.28,.48,.72,{T:1.2,dmg:20}),SHOVE=mv('shove','Kick',.10,.30,.80,{T:.95,dmg:7,un:1,push:5,reach:1.35}),LUNGE=mv('lunge','Sword_Dash',.12,.33,.9,{T:1.3,dmg:20,un:1,reach:2.6,dash:7}),THRUST=mv('thrust','Sword_Regular_C',.40,.65,1.1,{T:1.15,reach:2.15,dmg:16}),RISE=mv('rise','Sword_UpperCut',.05,.22,.6,{T:1.05,reach:1.9}),SPIN=mv('spin','Sword_Light_C',.26,.47,.85,{T:1.15,dmg:18}),LOW=mv('low','Sword_Heavy_C',.32,.53,.70,{T:1.2,dmg:18}),FELL=mv('fell','TreeChopping',.30,.55,.97,{T:1.5,dmg:32,un:1,reach:1.9,heavy:1}),SLAM=mv('slam','Sword_Heavy_A',.28,.48,.73,{T:1.4,dmg:28,un:1,reach:1.9,heavy:1}),HOOK=mv('hook','Melee_Hook',.08,.25,.47,{T:.95,dmg:9,reach:1.15,fist:1}),HOOK2={...HOOK,m:1,n:'hook2'},KNEE=mv('knee','Melee_Knee',.10,.30,.8,{T:.95,dmg:10,reach:1.05,fist:1}),HEAD=mv('barge','Shield_OneShot',.12,.32,.8,{T:1.1,dmg:12,un:1,push:5,reach:1.3,fist:1,dash:5});
export const MOVE={watch:[SLASH,BACK,CHOP,SHOVE],watch2:[BACK,CHOP,SLASH,SHOVE],spear:[THRUST,RISE,{...LUNGE,reach:3}],brute:[FELL,SLAM],captain:[SLASH,SPIN,LOW,LUNGE,BACK],voss:[SPIN,LUNGE,LOW,SLASH,FELL],mercer:[LUNGE,SLASH],xbow:[SHOVE,HOOK],fist:[HOOK,HOOK2,KNEE,HEAD],stick:[SLASH,BACK,CHOP]};
const COMBO={watch:[[SLASH,BACK]],watch2:[[BACK,SLASH]],captain:[[SLASH,BACK,SPIN],[BACK,LOW]],voss:[[SLASH,SPIN,LUNGE],[BACK,SLASH,LOW]],spear:[[RISE,THRUST]],fist:[[HOOK,HOOK2]],stick:[[SLASH,BACK]]};
export class Combat extends Fight{
 constructor(o){super(o);this.weap='sword';this.chain=0;this.gd=100;this.lock=null;this.flick=0;this.hasSnuff=1}
 get lethal(){return this.weap==='sword'&&!this.noKill}
 set lethal(v){}
 // ================================================================== who he's facing
 pickLock(dir=0){const P=this.P,L=this.foes().filter(p=>dst(p.p,P)<9.5&&ab(p.p[1]-P[1])<2.6&&p.cs!=='down'&&p!==this.shd?.t);if(!L.length){this.lock=null;return}const f=this.sim.cam._f||[0,1];if(dir&&this.lock){const a0=ang(P,this.lock.p);let b=null,bs=9;for(const p of L){if(p===this.lock)continue;const d=wrap(ang(P,p.p)-a0)*dir;if(d>0&&d<bs){bs=d;b=p}}if(b){this.lock=b;this.sound('tick',P,.3)}return}
  let b=null,bs=99;for(const p of L){const d=dst(p.p,P),c=((p.p[0]-P[0])*f[0]+(p.p[2]-P[2])*f[1])/(d||1),s=d*.6-c*1.6-(p.cs==='wind'?.8:0)-(p===this.lock?1.2:0);if(s<bs){bs=s;b=p}}this.lock=b}
 stance(dt,i){const pl=this.pl,hot=this.hot;if(!hot||this.dead){this.lock=null}else{const t=this.lock;if(!t||!t.alive||t.gone||!t.foe||t===this.shd?.t||dst(t.p,this.P)>10.5||t.cs==='down'&&this.foes().length>1&&this.t-(this.lockT||0)>.8){this.pickLock();this.lockT=this.t}
   // a flick of the mouse, or the Tab key, moves on to the next man
   if(ab(this.flick)>.30&&this.t-(this.lockT||0)>.35){this.pickLock(this.flick>0?1:-1);this.lockT=this.t;this.flick=0}}
  this.flick*=Math.exp(-dt*7);const t=this.lock,go=t&&!i.run&&pl.st==='ground'&&!this.sheathed&&dst(t.p,this.P)<8;pl.strafe=go?ang(this.P,t.p):null}
 // ================================================================== the buttons
 input(k,i,dt){const pl=this.pl;this.guardUp=false;if(this.dead){pl.strafe=null;return}if(this.unarmed){for(const n of['hit','guard','grab','stun','fin','tool','sheathe'])k[n]=k[n+'P']=false}
  const L=this.foes(),P=this.P,hot=L.some(p=>dst(p.p,P)<9&&ab(p.p[1]-P[1])<3);this.hot=hot;this.held=!!k.hit;if(k.lockP)this.pickLock(1),this.lockT=this.t;this.stance(dt,i);
  const act=pl.st==='act'&&pl.a,free=pl.st==='ground'||pl.st==='roll'||pl.st==='slide',can=free||act&&act.t>=act.can;
  // Space is a step or a roll when somebody's in reach
  if(hot&&i.jumpP&&(pl.st==='ground'||pl.st==='act')&&L.some(p=>dst(p.p,P)<5)){i.jumpP=false;this.buf={k:'dodge',t:.25}}
  if(k.hitP&&!hot&&this.lethalOK&&this.real){const q=this.quiet();if(q?.k==='back'&&free){k.hitP=false;this.silent(q);return}}
  if(k.hitP){// keep time with your own blade. Hammer the button and you trip over it
   if(can)this.buf={k:'hit',t:.12};else if(act&&act.cut){if(act.t>act.hitT-.04)this.buf={k:'hit',t:.30};else{act.rush=(act.rush||0)+1;this.mshT=this.t;if(act.rush>1)this.chain=9}}else if(act)this.buf={k:'hit',t:.22}}
  if(k.guardP){const tp=this.taps=(this.taps||[]).filter(q=>this.t-q<.9),ham=tp.length>=2;tp.push(this.t);const t=ham?null:this.coming();if(t&&(free||act&&!act.duo)){this.buf=null;this.eT=null;this.taps=[];this.parry(t);return}this.eT=hot?this.foes().find(p=>p.cs==='wind'&&!p.atk.un&&dst(p.p,P)<p.atk.reach+2.4)?.atk:null;if(this.t-(this.landT??-9)<.45)this.onmiss?.('late');if(can)this.gT=0;else if(!act?.duo)this.buf={k:'guard',t:.2}}
  if(k.grabP)this.buf={k:'grab',t:.2};if(k.useP&&hot&&this.hasSnuff&&this.lock&&!this.sheathed){k.useP=false;if(this.weap==='snuffer')this.buf={k:'hook',t:.2}}if(k.stunP&&this.hasSnuff)this.buf={k:'stun',t:.2};
  if(this.buf&&(this.buf.t-=dt)<0)this.buf=null;
  if(this.buf&&(can||this.buf.k==='dodge'&&act&&!act.duo&&act.t>Math.min(.12,act.can))){const b=this.buf.k;this.buf=null;this['d_'+b]?.(i)}
  // hold to keep the guard up; a tap that catches nothing leaves him open a moment
  this.gT=(this.gT??9)+dt;if(k.guard&&(pl.st==='ground')&&hot&&this.gd>0&&!(this.whiff>0)){if(this.sheathed)this.draw();this.guardUp=true}else if(!k.guard&&this.was&&this.gT<.22&&hot)this.whiff=.16;if(!k.guard&&this.was&&this.eT){ // a quick tap before the flash: that was your one chance at this swing, so hammering never works
   if(this.gT<.24){this.eT.burn=1;this.onmiss?.('early')}this.eT=null}this.was=k.guard;this.whiff=Math.max(0,(this.whiff||0)-dt);
  this.gdT=(this.gdT||0)+dt;if(this.gdT>1.1)this.gd=Math.min(100,this.gd+dt*34);
  pl.guard=damp(pl.guard||0,this.guardUp?1:0,18,dt);pl.slow=this.guardUp;if(k.sheatheP&&pl.st==='ground'&&this.weap!=='none')this.sheathe(!this.sheathed);if(k.toolP&&this.hasTools!==0)this.useTool()}
 draw(){if(this.weap==='none')return;if(this.sheathed)this.sheathe(false)}
 sheathe(v){if(this.weap==='fist'){this.sheathed=v;this.gearDirty=1;return}super.sheathe(v)}
 // ---- a cut in the chain
 d_hit(i){const pl=this.pl,P=this.P;pl.crouch=false;if(this.weap==='none')return;this.draw();const rr=(WEAP[this.weap]?.reach||1.3)-1.3,D=this.lock&&dst(this.lock.p,P)<4.4+rr*1.2?this.lock:this.near(3.6+rr);const down=D&&D.cs==='down';if(down&&this.lethal){this.ground(D);return}
  // straight after catching a blow: the answer, all in one move
  if(D&&D.rip>this.t&&dst(D.p,P)<4.4+rr){D.rip=0;this.answer(D);return}
  const W=CH[this.weap]||CH.sword;if(this.chain>3||this.t-(this.chT||-9)>.62){this.chain=0;const v=[...W.keys()].filter(q=>q!==this.cv);this.cv=v.length?pick(v):0}
  const n=this.chain,m=W[this.cv%W.length][n];this.swing(D,m,{n,light:1})}
 swing(t,m,o){const pl=this.pl,P=this.P,[c,s,e,hit,r,rec,mi]=m,T=(hit-s)/r,E=(e-s)/r,segs=[sg(c,s,e,r,mi||0)];if(rec)segs.push(sg(rec,0,A.CL[rec].t,1.15,mi||0));const d=t?dst(t.p,P):9,fist=this.weap==='fist',rch=fist?1.0:1.32,step=t&&d<4.4;
  const act={segs,T:E+(rec?.45:.12),can:T+(o.heavy?.26:.13),out:T+.24,cut:1,n:'cut',hitT:T,yaw:t?()=>ang(this.P,t.p):pl.im>.3?pl.iy:undefined,yk:14,k:18,hits:[[Math.max(0,T-.13),()=>this.sound(fist?'cloth':'swing',this.P,o.heavy?1:.7)]]};act.hand=mi?'L':'R';
  if(step&&d>rch){const want=Math.min(d-rch,o.heavy?2.2:o.n===3?2.4:d>2.6?2.4:1.7),a=ang(P,t.p);act.to=()=>{const b=ang(this.P,t.p),q=dst(t.p,this.P);return q>rch?[this.P[0]+S(b)*(q-rch),P[1],this.P[2]+C(b)*(q-rch)]:this.P};act.d1=T*.92;act.vm=want/Math.max(.12,T)*1.7}else if(!step){const f=pl.im>.3?[S(pl.iy),C(pl.iy)]:pl.fwd();act.drift=[f[0]*2.2,0,f[1]*2.2];act.dk=4}
  // the blade has to really reach him
  let done=0;const seen=new Set();act.tick=()=>{if(o.light&&!act.hv&&act.t>.13&&act.t<T-.03&&this.held&&!(act.rush>0)){act.hv=1;if(this.holdT0===undefined)this.holdT0=0;this.d_heavy();return}if(act.t<T-.05||act.t>T+.11||done>1)return;const bl=this.blade(pl.sk,fist?(c==='Kick'||c==='Melee_Knee'?'F':mi?'L':'R'):'R');for(const q of this.sim.L){if(seen.has(q)||!q.k.guard&&!q.foe||!q.alive||q.gone||q.hide||q.cs==='held')continue;if(q!==t&&!(o.heavy||o.n===3))continue;const dd=dst(q.p,this.P);if(dd>2.6||ab(q.p[1]-this.P[1])>1.5)continue;const g=this.gap(bl,q);if(g<(fist?.34:.30)||q===t&&act.t>T+.03&&dd<rch+.16&&ab(wrap(ang(this.P,q.p)-pl.yaw))<.6){seen.add(q);done+=q===t?1:.5;this.strike(q,{...o,c,mi})}}};
  pl.act1(act);this.chT=this.t+T;this.chain=o.heavy?0:n4(o.n)}
 // held down: a slow one with everything behind it
 d_heavy(){const L=HV[this.weap]||HV.sword;this.hvi=((this.hvi??-1)+1)%L.length;const D=this.lock&&dst(this.lock.p,this.P)<4.6+(WEAP[this.weap]?.reach||1.3)-1.3?this.lock:this.near(3.8);this.swing(D,L[this.hvi],{n:0,heavy:1})}
 blade(sk,h){if(h==='F'){const a=sk.P[B.kR],b=sk.P[B.bR],c=sk.P[B.kL],d=sk.P[B.bL];const f=this.pl.fwd(),fr=(b[0]-this.P[0])*f[0]+(b[2]-this.P[2])*f[1],fl=(d[0]-this.P[0])*f[0]+(d[2]-this.P[2])*f[1];return fr>fl?[a,b]:[c,d]}if(this.weap==='fist'){const a=sk.P[h==='L'?B.lL:B.lR],b=sk.P[h==='L'?B.hL:B.hR];return[a,[b[0]+(b[0]-a[0])*.4,b[1]+(b[1]-a[1])*.4,b[2]+(b[2]-a[2])*.4]]}return[sk.at(B.hR,-.8,1.415,.05),sk.at(B.hR,-.8,1.415,.93)]}
 // how close a blade comes to a body
 gap(bl,q){const a=q.act.sk.P[B.pel],b=q.act.sk.P[B.neck];let m=9;for(let i=0;i<=5;i++){const t=i/5,x=mix(bl[0][0],bl[1][0],t),y=mix(bl[0][1],bl[1][1],t),z=mix(bl[0][2],bl[1][2],t);const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],u=cl(((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/(dx*dx+dy*dy+dz*dz||1),-.8,1.25);m=Math.min(m,Math.hypot(x-a[0]-dx*u,y-a[1]-dy*u,z-a[2]-dz*u))}return m}
 // ---- it lands. What happens depends on whether he was ready for it
 strike(t,o){const P=this.P,k=t.id,pl=this.pl,a=ang(P,t.p),behind=ab(wrap(ang(t.p,P)-t.yaw))>1.7,op=t.cs==='open'||t.cs==='stun'||t.cs==='down'||t.cs==='late'||behind,rec=t.cs==='hurt'&&t.opT>this.t;if(!t.foe&&!t.boss){this.engage(t);t.det=1}
  const early=t.cs==='wind'&&t.ct<t.atk.T*.30&&!t.atk.heavy&&!t.atk.q&&this.t-(this.mshT||-9)>.9;const w=this.weap,fist=w==='fist'||o.c==='Kick'||o.c==='Melee_Knee';
  if(!(op||rec||early)){
   if(t.cs==='swing'||t.cs==='wind'){if(o.heavy&&!t.atk.heavy){}else{this.clash(t);this.chain=9;return}}
   if(o.heavy){ // through his guard
    this.clash(t);this.sound('guardbreak',this.chest(t),1);this.hurt1(t,k==='brute'?6:9);this.free(t);t.atk=null;this.opened(t,k==='brute'?1.1:k==='captain'||k==='voss'?1.15:1.5);t.vx=S(a)*2.4;t.vz=C(a)*2.4;this.stop=.08;this.shake=.4;this.bump0();return}
   // turned aside. Two like that and he comes back at you
   this.clash(t);t.cs='block';t.ct=0;t.bT=.42;t.busy=null;this.anim(t,'Sword_Block',{at:.06,r:1.35,mi:Math.random()<.5?1:0});this.free(t);t.vx=S(a)*1.1;t.vz=C(a)*1.1;t.bk=(t.bk||0)+1;t.bkT=this.t;this.chain=9;pl.a&&(pl.a.can=Math.max(pl.a.can,pl.a.hitT+.30));if(t.bk>=(k==='captain'||k==='voss'?1:2)){t.bk=0;t.quick=1}return}
  const n=o.n||0;let v=o.heavy?30:[14,16,18,28][n];if(fist)v*=.72;if(w==='stick')v*=.62;v*=1+(this.dmgUp||0);if(op&&t.cs!=='hurt')v*=1.15;if(behind)v*=1.3;if(k==='brute')v*=.8;
  const c=this.chest(t),dir=[S(a),.15,C(a)];if(fist){this.sound('kick',c,.9);this.fx.spark(c,4,'dust')}else if(w==='stick'){this.sound('thwack',c,1);this.fx.spark(c,4,'dust')}else{this.sound(k==='spear'||k==='captain'||k==='brute'?'mail':'cut',c,1);this.fx.bleed(c,dir,o.heavy||n===3?20:12)}
  this.combo++;this.bump();this.stop=o.heavy||n===3?.075:.045;this.shake=o.heavy||n===3?.5:.26;
  if(this.hurt1(t,v)){const last=!this.foes().some(p=>p!==t&&dst(p.p,P)<11);if(this.lethal&&!this.gentle&&!fist&&t.id!=='brute'&&(last||Math.random()<.22)&&ab(t.p[1]-P[1])<.5){t.hp=1;this.finish(t);return}if(last)this.slowmo(.35,.7);this.die(t,{dir,hand:fist?'F':'R',cut:this.lethal&&!this.gentle&&!fist&&Math.random()<.12,ko:!this.lethal});return}
  if(k==='brute'&&!op){return}
  if(t.cs!=='down'){const keep=t.cs==='open'?Math.max(0,(t.oT||0)-t.ct):t.opT>this.t?t.opT-this.t:.34;t.opT=this.t+Math.max(keep,.34);t.cs='hurt';t.ct=0;t.hT=.46;t.atk=null;this.free(t);const pu=o.heavy||n===3?3.4:1.5;t.vx=S(a)*pu;t.vz=C(a)*pu;if((o.heavy||n===3)&&fist&&Math.random()<.6){this.knock(t,[S(a)*4,2,C(a)*4]);return}const H={up:['Hit_Head','Hit_Chest'],l:['Hit_Shoulder_L','Hit_Stomach'],r:['Hit_Shoulder_R','Hit_Chest']}[o.c==='Sword_UpperCut'?'up':/_B$/.test(o.c)?'r':'l'];let h=pick(H);if(h===t.lh)h=H.find(x=>x!==h);t.lh=h;this.anim(t,h,{k:26,r:1.05});if(Math.random()<.30)this.sound(t.f?'hurt_f':t.k.old||t.k.fat>.4?'hurt_o':'hurt_m',c,.6)}}
 hurt1(p,v,q){const r=super.hurt1(p,v,q);if(p.noKO&&p.hp<=0){p.hp=1;p.onko?.();return false}return r}
 bump0(){this.comboT=3.2}
 opened(t,T){t.cs='open';t.ct=0;t.oT=T;t.busy=null;t.act.up=null;this.anim(t,t.weap==='fist'?'Hit_Stomach':'Idle_Shield_Break',{at:.05,r:.62,k:20})}
 // ================================================================== catching a blow
 // white on his blade: tap now and you have him. Slower swings flash for longer
 winOf(a,p){return Math.min(this.D.win*(this.skill.catch?1.25:1)/(p.slow||1),a.T*.62)}
 flash(p,m=0){const a=p.atk;return p.cs==='wind'&&!!a&&!a.un&&!a.burn&&a.T-p.ct<this.winOf(a,p)+m}
 // a hair early is still a parry
 coming(){let b=null,bt=9;for(const p of this.foes())if(p.cs==='wind'&&dst(p.p,this.P)<(p.atk.reach+1.7)){const t=p.atk.T-p.ct;if((p.atk.un?t<this.D.win:this.flash(p,.12))&&t>-.02&&t<bt){bt=t;b=p}}return b}
 parry(t){const pl=this.pl;this.draw();this.whiff=0;if(t.atk.un){ // can't be caught. He gets an arm up and pays for it
   this.guardUp=true;return}
  const a=ang(this.P,t.p),at=t.atk,tw=(at.hit-at.ap)/1.05,lead=Math.max(.02,Math.min(at.T-t.ct,tw+.03));
  // he's committed the moment you move: the two blades meet at once, not when he'd have got round to it
  t.ct=at.T-lead;if(t.up0===1)t.act.t=Math.max(t.act.t,at.ap-.05);this.lock=t;pl.crouch=false;pl.act1({segs:[sg('Sword_Block',.02,.40,1.15,Math.random()<.5?1:0)],yaw:()=>ang(this.P,t.p),yk:26,can:Math.max(.10,lead+.06),out:lead+.2,T:Math.max(.42,lead+.22),safe:lead+.16,k:26,n:'parry',hits:[[Math.max(.01,lead-.01),()=>{if(!t.alive||t.cs==='held')return;this.clash(t,1);this.ping(t);this.sound(this.weap==='sword'&&t.weap!=='fist'&&t.weap!=='stick'?'parry':'parryw',this.chest(t),1);this.stop=.10;this.slowmo(.42,.34);this.shake=.35;const nx=t.atk?.next;t.atk=null;this.free(t);this.tokT=R(...this.D.gap)+.7;this.opened(t,{captain:1.25,voss:1.0,spear:1.5}[t.id]||1.75);t.rip=this.t+.75;t.vx=S(a)*1.8;t.vz=C(a)*1.8;this.gd=Math.min(100,this.gd+30);this.combo++;this.bump();this.stats.counters=(this.stats.counters||0)+1;this.chain=0;this.onparry?.(t)}]]})}
 // a white star where they met, so a parry never looks like a block
 ping(t){const s=this.pl.sk.P[B.hR],h=t.act.sk.P[B.hR];this.pf={p:[(s[0]+h[0])/2,(s[1]+h[1])/2+.18,(s[2]+h[2])/2],t:0}}
 // he's wide open: one clean answer
 answer(t){const L=this.weap==='sword'?COUNTER:COUNTER.filter(m=>['kick','hook','knee'].includes(m[0])),m=this.used(L,this.ch,4),dm=this.weap==='sword'?1:.6;this.duo(t,m[1],{n:'c'+m[0]});this.pl.a.duo=1;t.opT=this.t+1.6;t.boost=dm}
 duo(t,m,o){const a=super.duo(t,m,o);a.duo=1;return a}
 silent(q){super.silent(q);if(this.pl.a)this.pl.a.duo=1}
 blow(t,v,o={}){const a=ang(this.P,t.p),c=o.at??this.chest(t),dir=[S(a),.2,C(a)];v*=(this.weap==='sword'?1.12:.55)*(1+(this.dmgUp||0));const ft=o.foot||this.weap!=='sword';if(ft)this.sound(this.weap==='stick'&&!o.foot?'thwack':'kick',c,1);else{this.sound('cut',c,1);this.fx.bleed(c,dir,o.n??18,o.v??1)}this.stop=o.stop??.07;this.shake=.4;if(this.hurt1(t,v)){const last=!this.foes().some(p=>p!==t&&dst(p.p,this.P)<9);this.die(t,{dir,hand:'R',cut:!ft&&!this.gentle&&Math.random()<.2,ko:!this.lethal});if(last)this.slowmo(.4,.5)}else if(o.push)this.knock(t,[S(a)*o.push,2,C(a)*o.push])}
 clash(p,big){const s=this.pl.sk.P[B.hR],h=p.act.sk.P[B.hR];const c=[(s[0]+h[0])/2,(s[1]+h[1])/2+.1,(s[2]+h[2])/2],st=this.weap==='sword'&&p.weap!=='fist'&&p.weap!=='stick';if(st)this.fx.spark(c,big?30:12);else this.fx.spark(c,big?16:6,big?'spark':'dust');this.sound(st?'clash':this.weap==='fist'?'block':'thwack',c,big?1:.8);this.stop=big?.08:.04}
 // ================================================================== getting out of the way
 d_dodge(i){const pl=this.pl,t=this.lock,P=this.P,mvn=pl.im>.3,a=mvn?pl.iy:pl.yaw+PI;pl.crouch=false;this.sound('cloth',P,.7);this.chain=0;
  // whoever's already swinging swings at where he was
  for(const p of this.foes())if(p.cs==='wind'&&p.atk&&p.atk.T-p.ct<(p.atk.un?.60:.34))p.slip=p.atk;const face=t?ang(P,t.p):pl.yaw,r=wrap(a-face);
  // twice quickly, or running: a proper roll. Once: a step, still facing him
  const twice=this.t-(this.dgT||-9)<.75||pl.sp>4.8||i.run;this.dgT=this.t;if(twice){pl.act1({segs:[sg('Roll',.10,1.05,1.75)],yaw:a,yk:30,drift:[S(a)*9.6,0,C(a)*9.6],dk:2.7,safe:.40,can:.42,n:'roll'});return}
  const c=ab(r)<.7?'Jog_Fwd':ab(r)>2.35?'Jog_Bwd':r>0?'Dodge_Left':'Dodge_Right',side=c[0]==='D';pl.act1({segs:[side?sg(c,.02,.60,1.55):sg(c,.02,.40,1.15)],yaw:t?()=>ang(this.P,t.p):undefined,yk:16,drift:[S(a)*8.4,0,C(a)*8.4],dk:4.2,safe:.26,can:.24,out:.26,n:'step'})}
 // the Snuffer goes out on its line and brings him to you
 d_hook(){const t=this.lock;if(!t||dst(t.p,this.P)>5.5+1.5*(this.snuf?.hook||0)||t.id==='brute'||t.boss){return}const a=ang(this.P,t.p);this.drawL=this.t+1;this.pl.act1({segs:[sg('OverhandThrow',.16,.80,1.4,1)],yaw:()=>ang(this.P,t.p),can:.46,n:'hook',hits:[[.12,()=>{this.line={a:this.chest(t),t:.0};this.sound('line',this.P,.8)}],[.24,()=>{if(!t.alive)return;this.sound('cloth',t.p,1);t.atk=null;this.free(t);this.opened(t,1.35);const d=dst(t.p,this.P),b=ang(t.p,this.P);t.vx=S(b)*Math.max(0,d-1.3)*5;t.vz=C(b)*Math.max(0,d-1.3)*5}]]})}
 d_guard(){}
 // a boot in the middle: no real harm, but it buys you room. Near an edge it buys rather more
 d_fin(){const t=this.lock&&dst(this.lock.p,this.P)<2.6?this.lock:this.near(2.4);if(!t||this.t<(this.kkT||0))return;this.kkT=this.t+1.6;const a=ang(this.P,t.p);this.chain=0;this.pl.act1({segs:[sg('Kick',.06,.80,1.45)],yaw:()=>ang(this.P,t.p),to:this.stand(t,1.15),d1:.14,can:.42,n:'kick',hits:[[.20,()=>{if(!t.alive||dst(t.p,this.P)>2.0)return;this.hitSnd('fist','cloth',this.chest(t),1);this.stop=.05;this.shake=.3;const b=t.id==='brute'?.35:1;t.vx=S(a)*7.5*b;t.vz=C(a)*7.5*b;if(b<1)return;this.free(t);t.atk=null;t.cs='hurt';t.ct=0;t.hT=.75;this.anim(t,'Hit_Stomach',{at:.04,r:1.0,k:20})}]]})}
 // ================================================================== what the other side does
 engage(p){super.engage(p);p.away=0;p.bk=0;p.opT=0;p.weap=p.weap||(p.brawl?'fist':'sword')}
 dmgTo(p){}
 turns(dt){const L=this.foes(),P=this.P,D=this.D;for(const k of['tok','tok2']){const q=this[k];if(q&&(!L.includes(q)||q.ct>4))this[k]=null}if(this.tok&&(!this.tok.alive||this.tok.cs!=='wind'&&this.tok.cs!=='swing'&&this.tok.cs!=='late'))this.tok=null;if(this.tok2&&(!this.tok2.alive||this.tok2.cs!=='wind'&&this.tok2.cs!=='swing'))this.tok2=null;const pl=this.pl,canHit=pl.st!=='climb'&&pl.st!=='hop'&&!this.dead&&!(pl.a&&pl.a.duo&&pl.a.safe)&&!this.hold;this.tokT-=dt*(L.length>3?1.25:1);if(!L.length){this.tokT=.9;return}
  // the ones waiting don't just stand there
  this.poT=(this.poT||0)-dt;if(this.poT<=0){this.poT=R(.9,2.2);const W=L.filter(p=>p.cs==='ring'&&p!==this.tok&&p.id!=='xbow'&&dst(p.p,P)>2);if(W.length&&L.length>1){const p=pick(W);p.cs=Math.random()<.55?'feint':'taunt';p.ct=0;if(p.cs==='taunt'){this.anim(p,pick(['Counter_Angry','Idle_No','Yes']),{r:1.3});if(p.cool<0){p.cool=R(6,12);this.say(p,'g_taunt')}}}}
  if(!canHit)return;const ready=p=>p.cs==='ring'&&p.id!=='xbow'&&dst(p.p,P)<6.5&&ab(p.p[1]-P[1])<1.4;const Q=L.find(p=>p.quick&&ready(p));if(Q&&!this.tok){Q.quick=0;this.go2(Q,1);this.tok=Q;return}
  if(this.tok||this.tokT>0){return}const c=this.sim.cam._f;const R0=L.filter(ready).map(p=>{const a=(p.p[0]-P[0])*c[0]+(p.p[2]-P[2])*c[1];return[dst(p.p,P)*.4+(a<0?2.4:0)+(p.la&&this.t-p.la<3?1.6:0)-(p===this.lock?.5:0)+Math.random()*1.5,p]}).sort((a,b)=>a[0]-b[0]);if(!R0.length){this.tokT=.2;return}this.go2(R0[0][1]);this.tok=R0[0][1];if(R0[1]&&L.length>2&&Math.random()<D.two){this.go2(R0[1][1]);R0[1][1].atk.T+=.55;this.tok2=R0[1][1]}}
 go2(p,quick){const id=p.weap==='fist'||p.weap==='stick'?p.weap:MOVE[p.id]?p.id:'watch',set=this.only||MOVE[id],k=1/(p.slow||1);const cb=COMBO[id];let L;if(!quick&&!this.only&&cb&&Math.random()<({captain:.55,voss:.6,fist:.35}[id]||.28)*(this.diff==='easy'?.5:1))L=pick(cb);else{let m=pick(quick?set.filter(q=>!q.un&&!q.heavy):set);if(!m)m=set[0];if(set.length>1)for(let i=0;i<4&&m===p.lm;i++)m=pick(set);p.lm=m;L=[m]}const mk=(m,i)=>({...m,q:quick,T:i?.62+m.hit*.25:(quick?.72:m.T*this.D.wind*R(.94,1.12))*k,pre:9});const a=L.map(mk);for(let i=0;i<a.length-1;i++)a[i].next=a[i+1];p.atk=a[0];p.cs='wind';p.ct=0;p.la=this.t;p.busy=null;p.up0=0;p.hitD=0}
 foe(p,dt){const P=this.P;if(p.cs==='held'){const pl=this.pl;p.hdT=pl.st==='act'&&pl.a?.duo?0:(p.hdT||0)+dt;if(p.hdT>.3){p.hdT=0;p.cs='hurt';p.ct=0;p.hT=.3;return}}if(!['ring','wind','swing','block','open','feint','late'].includes(p.cs)){super.foe(p,dt);if(p.cs==='hurt'&&p.ct>p.hT)p.cs='ring';return}
  const pl=this.pl;p.ct+=dt;const d=dst(p.p,P),to=ang(p.p,P);if(p.lt<=0){p.lt=.12;p.vis=p.blind>this.t||pl.st==='hay'?0:Math.max(this.look(p),d<5&&pl.st!=='hay'?.6:0);if(p.vis>0){this.last=P.slice();this.lostT=0}}if(p.bk&&this.t-p.bkT>3)p.bk=0;
  switch(p.cs){
  case'ring':{ // on guard, going round, watching for a chance
   p.yaw=dampA(p.yaw,to,9,dt);p.away=d>4.8?(p.away||0)+dt:0;if(!p.brawl&&(this.lostT>3||(d>8||ab(P[1]-p.p[1])>2.6||p.away>1.2)&&p.id!=='xbow'||p.id==='xbow'&&d>32)){this.release(p);p.gs='chase';p.away=0;p.nE=this.t+2;return}if(p.id==='xbow'&&d>4.2){this.xbow(p,dt,d);return}
   const L=this.foes().filter(q=>q.id!=='xbow'),n=L.length,i=Math.max(0,L.indexOf(p));const base=this.ra||0,front=p===this.lock||n===1,want=p.wants||(front?2.25+S(this.t*.7+p.seed*9)*.25:3.0+(i%3)*.55)+(p.id==='spear'?.6:0);
   // each keeps to his own side of you, drifting one way and then the other
   if(p.ra===undefined||this.t>p.raT){p.raT=this.t+R(1.6,4);p.ra=(p.ra===undefined?0:p.ra)+R(-.5,.5)}const cur=Math.atan2(p.p[0]-P[0],p.p[2]-P[2]);const a=n===1?cur+S(this.t*.45+p.seed*20)*.5:base+i*TAU/n+S(this.t*.3+p.seed*9)*.4;const tx=P[0]+S(a)*want,tz=P[2]+C(a)*want;let dx=tx-p.p[0],dz=tz-p.p[2];const l=hy(dx,dz),sp=l>3.5?4.2:l>.3?Math.min(1.9,l*1.3):0;let vx=l?dx/l*sp:0,vz=l?dz/l*sp:0;for(const q of L)if(q!==p){const ex=p.p[0]-q.p[0],ez=p.p[2]-q.p[2],e=hy(ex,ez);if(e<1.6&&e>.01){vx+=ex/e*(1.6-e)*2.2;vz+=ez/e*(1.6-e)*2.2}}if(d<1.75){const k=(1.75-d)*3;vx-=S(to)*k;vz-=C(to)*k}
   {const c=this.sim.cam.position,cx=c.x-P[0],cz=c.z-P[2],q=hy(cx,cz)||1,ux=cx/q,uz=cz/q,qx=p.p[0]-P[0],qz=p.p[2]-P[2],al=qx*ux+qz*uz,sd=qx*uz-qz*ux;if(al>.4&&ab(sd)<1.5){const k=(1.5-ab(sd))*2.4*(sd<0?-1:1);vx+=uz*k;vz-=ux*k}}p.vx=damp(p.vx,vx,5,dt);p.vz=damp(p.vz,vz,5,dt);p.busy=null;return}
  case'feint':{p.yaw=dampA(p.yaw,to,9,dt);const v=p.ct<.4&&d>2.0?2.6:p.ct>.95?-1.8:0;p.vx=damp(p.vx,S(to)*v,9,dt);p.vz=damp(p.vz,C(to)*v,9,dt);if(p.ct>.32&&!p.fe){p.fe=1;this.anim(p,p.weap==='fist'?'Melee_Hook':'Sword_Regular_A',{at:0,r:.22,k:12})}if(p.ct>1.0&&p.busy)p.busy=null;if(p.ct>1.4){p.fe=0;p.cs='ring';p.busy=null}return}
  case'wind':{const a=p.atk,tw=(a.hit-a.ap)/1.05,up=a.T-tw;p.yaw=dampA(p.yaw,to,p.slip===a?0:p.ct<a.T-.12?11:2,dt);const need=p.slip===a?0:d-(a.dash?a.reach-.5:a.reach-.25);if(a.dash&&p.ct>up-.05){const v=Math.min(a.dash,Math.max(0,d-1.1)/Math.max(.06,a.T-p.ct));p.vx=S(p.yaw)*v;p.vz=C(p.yaw)*v}else if(need>.05&&!(a.dash&&d<4)){const v=Math.min(p.ct<up?4.6:5.5,need/Math.max(.10,a.T-p.ct)*1.2);p.vx=damp(p.vx,S(to)*v,14,dt);p.vz=damp(p.vz,C(to)*v,14,dt)}else{const v=d<1.0?-1.2:0;p.vx=damp(p.vx,S(to)*v,12,dt);p.vz=damp(p.vz,C(to)*v,12,dt)}
   // up it goes, and it stays up long enough to read
   if(!p.up0&&p.ct>Math.min(.12,up*.2)){p.up0=1;this.anim(p,a.c,{at:0,r:a.ap/Math.max(.10,Math.min(.30,up*.5)),k:a.m?13:12,mi:a.m,stop:undefined});p.act.r0=1;if(a.un)this.sound('red',p.p,.8)}
   if(p.up0===1){if(p.act.t>=a.ap){p.act.t=a.ap;p.act.r=.0001}if(p.ct>=up){p.up0=2;p.act.r=1.05;this.sound(a.fist||a.n==='shove'||a.n==='barge'?'sw_fist':{wood:a.heavy?'sw_hammer':'sw_stick',staff:'sw_staff',great:'sw_great'}[this.foeMat(p)]||'sw_blade',p.act.sk.P[B.hR],a.heavy?1:.8)}}
   p.gl=a.T-p.ct;if(p.ct>=a.T-.05&&!p.hitD)this.foeHit(p,a);if(p.ct>=a.T+.09||p.hitD){p.cs='swing';p.ct=0;p.gl=0;if(!p.hitD)p.missed=1}return}
  case'swing':{const a=p.atk;p.vx=damp(p.vx,0,a.dash?4:8,dt);p.vz=damp(p.vz,0,a.dash?4:8,dt);p.act.r=1.05;if(p.ct>(a.next?.14:(a.end-a.hit)*.85)){if(a.next&&p.hitD!==3){p.atk=a.next;p.cs='wind';p.ct=0;p.up0=0;p.hitD=0;return}// he missed: that's your chance
     if(p.missed&&d<5){p.cs='late';p.ct=0;p.lT=a.heavy?1.5:a.dash?1.1:.55;p.missed=0;return}p.missed=0;p.cs='ring';p.busy=null;this.free(p)}return}
  case'late':p.vx=damp(p.vx,0,6,dt);p.vz=damp(p.vz,0,6,dt);p.act.r=.5;if(p.ct>p.lT){p.cs='ring';p.busy=null;this.free(p)}return;
  case'block':p.vx=damp(p.vx,0,8,dt);p.vz=damp(p.vz,0,8,dt);p.yaw=dampA(p.yaw,to,12,dt);if(p.ct>(p.bT||.45)){p.cs='ring';p.busy=null}return;
  case'open':p.vx=damp(p.vx,0,5,dt);p.vz=damp(p.vz,0,5,dt);p.yaw=dampA(p.yaw,to,2,dt);if(p.act.end||p.act.c==='Idle_Shield_Break'&&p.act.t>.95)this.anim(p,'Idle_Tired',{k:7});if(p.ct>p.oT){p.cs='ring';p.busy=null;p.rip=0}return}}
 // the same rule for them: steel has to touch you
 foeHit(p,a){const P=this.P,pl=this.pl,d=dst(p.p,P),f=ab(wrap(ang(p.p,P)-p.yaw));if(ab(P[1]-p.p[1])>1.5||p.slip===a&&d>.7)return;const sk=p.act.sk,far=p.id==='spear'?1.75:p.id==='brute'?1.0:.92;const bl=a.fist?[sk.P[B.pel],sk.P[a.m?B.hL:B.hR]]:a.n==='shove'?[sk.P[B.pel],sk.P[B.bR]]:[sk.at(B.hR,-.8,1.415,-.2),sk.at(B.hR,-.8,1.415,far)];const g=this.gap(bl,{act:{sk:pl.sk}});if(!(g<.32||p.ct>=a.T&&d<a.reach-.10&&f<.6))return;if(this.safe()){if(p.ct>a.T)p.hitD=0;return}p.hitD=1;if(!a.un){this.landT=this.t;this.onmiss?.(this.guardUp?'held':'hit')}
  if(this.guardUp&&ab(wrap(ang(P,p.p)-pl.yaw))<1.4){if(!a.un){this.clash(p);this.gd-=a.dmg*1.9*(this.skill.flame?.65:1);this.gdT=0;const q=ang(p.p,P);pl.sqv=-1.4;pl.sv=[S(q)*3,C(q)*3];if(this.gd<=0){this.sound('gbreak',this.P,1);this.ontoast?.('Your guard is broken');pl.act1({segs:[sg('Idle_Shield_Break',.05,.95,1)],drift:[S(q)*2.4,0,C(q)*2.4],dk:4,can:.75,n:'broken'})}return}this.gd=Math.max(0,this.gd-50);this.gdT=0;this.hitMe(a.dmg*.45,p.p,{heavy:a.push||a.heavy});return}
  this.hitMe(a.dmg*(p.id==='captain'?1.1:p.id==='voss'?1.2:1),p.p,{heavy:a.heavy||a.push,blunt:p.weap!=='sword'||a.n==='shove'})}
 hitMe(v,from,o={}){const b=this.fx.blood;if(o.blunt)this.fx.blood=0;const h=this.hp;super.hitMe(v,from,o);this.fx.blood=b;this.chain=0;this.gdT=0;if(this.hp<h)this.onhurt?.()}
 die1(){if(this.soft){this.hp=1;this.soft();return}super.die1()}
 d_grab(i){const t=this.lock&&dst(this.lock.p,this.P)<2.5?this.lock:this.near(2.4,1.5);if(t&&t.cs==='wind'&&t.ct>t.atk.T*.5&&t.cs!=='open'){return}if(t&&t.id==='brute'&&['open','late'].includes(t.cs))t.cs='stun';super.d_grab(i);if(this.pl.a)this.pl.a.duo=1}
 // somebody down but breathing
 die(p,o={}){if(!p.alive)return;if(p.noKO){p.hp=1;p.onko?.();return}if(!this.lethal&&!o.fell)o={...o,ko:1};if(o.ko){p.ko=1;p.koT=R(100,170);o={...o,quiet:o.quiet,cut:0};const b=this.fx.blood;p.pl=1;super.die(p,{...o,silent:1});if(!o.silent)this.sound(p.f?'hurt_f':'hurt_m',p.p,.7);this.stats.kills=Math.max(0,this.stats.kills-(o.fell||o.quiet?0:1));this.stats.ko=(this.stats.ko||0)+1;return}super.die(p,o)}
 // ---- a glint on the blade: pale and you can catch it, red and you can't
 glint(){const D=this.g,c=D.cam,q=[c.quaternion.x,c.quaternion.y,c.quaternion.z,c.quaternion.w],star=(P,s,col,w=1)=>{D.dbox(P,[s*1.5,s*.075*w,.002],q,col,10,.6);D.dbox(P,[s*.075*w,s*1.5,.002],q,col,10,.6);D.dbox(P,[s*.55,s*.10*w,.003],qm(q,qa(0,0,1,.785)),col,10,.6);D.dbox(P,[s*.55,s*.10*w,.003],qm(q,qa(0,0,1,-.785)),col,10,.6)};
  for(const p of this.sim.L){if(p.cs!=='wind'||!p.alive)continue;const a=p.atk,lit=this.flash(p);if(!(a.un?p.gl<.62:lit&&!this.noFlash))continue;const sk=p.act.sk,t=a.fist||a.n==='shove'?sk.P[a.n==='shove'?B.kR:a.m?B.hL:B.hR]:sk.at(B.hR,-.8,1.415,p.id==='spear'?1.4:.66),w=qv(q,0,0,.16),P=[t[0]+w[0],t[1]+w[1],t[2]+w[2]];
   if(a.un){star(P,.05+.13*S(Math.min(1,cl(1-p.gl/.62)*1.2)*PI*.5),[1,.10,.05]);continue}
   // white means one thing: tap now. It bursts open, then burns steadily until the blow lands
   if(!a.lit0){a.lit0=this.t;if(dst(p.p,this.P)<6)this.sound('glint',p.p,1)}const u=this.t-a.lit0,s=.25+.27*Math.exp(-u*9)*Math.min(1,u*40+.3);star(P,s,[1,1,1],1.5);const k=cl(u/.16);if(k<1)for(let i=0;i<8;i++){const e=qm(q,qa(0,0,1,i*PI/4)),v=qv(e,0,.16+.34*k,0);D.dbox([P[0]+v[0],P[1]+v[1],P[2]+v[2]],[.012,.07*(1-k)+.01,.002],e,[1,1,1],10,.6)}}
  const f=this.pf;if(f){f.t+=this.dtR||.016;const k=f.t/.34;if(k>=1)this.pf=null;else{const w=qv(q,0,0,.3),P=[f.p[0]+w[0],f.p[1]+w[1],f.p[2]+w[2]];star(P,.24*(1-k)*(1-k)+.02,[1,.90,.62],1.3);for(let i=0;i<14;i++){const e=qm(q,qa(0,0,1,i*TAU/14)),d=.12+.50*Math.sqrt(k),v=qv(e,0,d,0);D.dbox([P[0]+v[0],P[1]+v[1],P[2]+v[2]],[.011*(1-k)+.003,.085*(1-k)+.01,.002],e,[1,.86,.52],10,.5)}}}}
 step(dt,real){super.step(dt,real);this.dtR=real;const pl=this.pl;if((pl.st==='climb'||pl.st==='hop'||pl.st==='move'&&pl.mv?.k!=='vault')&&!this.sheathed)this.sheathe(true);if(!this.sheathed&&!this.hot&&this.hunt<2){this.ofT=(this.ofT||0)+dt;if(this.ofT>2.6&&pl.st==='ground'){this.sheathe(true);this.ofT=0}}else this.ofT=0;this.glint();for(const p of this.sim.L)if(p.ko&&!p.alive&&!p.gone&&p.dT>p.koT&&this.carry!==p&&!p.hide){p.alive=true;p.ko=0;p.hp=p.mx*.7;p.cs=null;p.busy=null;p.act.play('LayToIdle',{again:1,r:.9,k:6});p.gs=p.k.guard?'search':undefined;p.seT=18;p.sc=p.p.slice();p.wait=1.7;p.wf=p.yaw;p.found=0;p.dT=0;if(p.k.guard)this.say(p,'g_wake')}}
}
const n4=n=>(n||0)+1;
Combat.prototype.MV={SLASH,BACK,CHOP,SHOVE,HEAD,HOOK};
