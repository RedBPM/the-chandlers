// Whatever he's holding, where it should be, and what it leaves in the air behind it.
import * as An from './anim.js';import {MAKE,Chain} from './weapons.js';import {carve} from './body.js';import {arcU} from './fx.js';import {cl,mix,ss,S,C,PI,TAU,qa,qm,qv,hy} from './util.js';
const B=An.B,ab=Math.abs;let gs=null,made={},tw=0,emT=0;
export const fresh=()=>{gs=null;made={}};
export function showArms({me,pl,F,fx,g,run},sk,dt){const a=pl.st==='act'?pl.a:null,arm=!F.sheathed,w=F.weap,key=w+arm+'|'+!!(a&&a.tool==='bolt')+!!run;
 if(MAKE[w]&&!made[w]){made[w]=1;me.part('w_'+w,carve(MAKE[w](),.022,{[An.NB+3]:w==='snuffer'?.0086:.0095,[B.hR]:.0100,[B.hL]:.0100}))}
 if(key!==gs||F.gearDirty){gs=key;F.gearDirty=0;const sd=w==='sword';me.show('sword',sd&&arm&&!(a&&a.tool==='bolt'));me.show('stick',w==='stick'&&(arm||!!run));me.show('hip',sd&&!arm);for(const k in MAKE)me.show('w_'+k,k===w)}
 if(pl.wp)me.wep(0,pl.wp.P,pl.wp.Q);
 const W=pl.W,cut=a&&(a.cut||a.duo||a.n==='parry'||a.n==='hook');
 // the light a blade leaves
 if(W?.two&&pl.wp){const on=!!cut,rv=pl.rv;fx.trail(0,pl.wp.at(W.staff?.72:W.len[0]+.25),pl.wp.at(W.staff?1.12:W.len[1]),on);fx.trail(1,pl.wp.at(-.70),pl.wp.at(-1.0),on&&!!W.staff);
  if(W.embers){ // whenever it's moving, it smoulders
   const t=pl.wp.at(1.08),o=pl.bt||t,v=[0,1,2].map(i=>(t[i]-o[i])/Math.max(dt,.004)),s=Math.hypot(...v);pl.bt=t;pl.bs=Math.min(40,s);emT+=dt*(s>3.5?Math.min(1,s/12)*(cut?95:26):1.6);while(emT>1){emT-=1;fx.ember([t[0]+(Math.random()-.5)*.10,t[1]+(Math.random()-.5)*.10,t[2]+(Math.random()-.5)*.10],[v[0]*.16,v[1]*.16+.2,v[2]*.16]);if(s>6&&cut&&Math.random()<.34)fx.smoke([t[0],t[1]-.3,t[2]],{n:1,r:.10,T:.9,c:[.13,.12,.12],a:.34})}}}
 else if(w==='chain'){ // it hangs, it swings, it goes out to its full length and comes back
  const c=pl.chn||(pl.chn=new Chain()),h=sk.at(B.hR,-.8,1.415,.13),q=sk.at(B.hR,-.8,1.415,.40),d=[q[0]-h[0],q[1]-h[1],q[2]-h[2]],l=Math.hypot(...d),f=pl.fwd();tw+=dt*(pl.sp>4?6.5:8.2);let k=null;const T=a?.hitT,act=a&&a.cut;
  if(act&&F.lock&&a.t>T-.20&&a.t<T+.05){const s=F.chest(F.lock);k={to:s,k:26}}else if(act&&a.t>T-.20&&a.t<T+.05)k={to:[h[0]+f[0]*1.7,h[1]-.1,h[2]+f[1]*1.7],k:18};else if(!a&&arm&&F.hot&&pl.sp<4.6){const r=.55;k={to:[h[0]-f[1]*-.25+f[0]*S(tw)*r,h[1]+C(tw)*r,h[2]+f[0]*-.25+f[1]*S(tw)*r],k:16};if(ab(tw%TAU-PI)<dt*8.2&&!pl.cwh){pl.cwh=1;F.sound('chain',h,.35)}else if(tw%TAU<1)pl.cwh=0}
  c.step(h,d.map(v=>v/l),dt,F.ph,pl.pos,k);c.draw(g,An.arc);fx.trail(0,c.p[c.n-3],c.tip,!!act&&c.v>4);fx.trail(1,[0,0,0],[0,0,0],false)}
 else{const L=W?W.len[1]:.93;fx.trail(0,sk.at(B.hR,-.8,1.415,W?.05:.25),sk.at(B.hR,-.8,1.415,L),(w==='sword'||w==='daggers')&&arm&&!!cut);fx.trail(1,sk.at(B.hL,.8,1.415,-.05),sk.at(B.hL,.8,1.415,-.36),w==='daggers'&&!!cut)}}
