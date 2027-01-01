// Now and then somebody has their purse lifted. The Watch go after the one who did it, and nobody else.
import {hy,wrap,S,C} from './util.js';
const R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],D=(a,b)=>hy(a[0]-b[0],a[2]-b[2]),ang=(a,b)=>Math.atan2(b[0]-a[0],b[2]-a[2]);
export class Thieves{constructor(o){Object.assign(this,o);this.next=R(70,140);this.ev=null;this.n=0}
 // is this a moment for it?
 quiet(){const s=this.story,h=this.sim.hour;return s&&!s.run&&!s.cut&&!this.F.hunt&&!this.F.hot&&this.F.heat<1&&h>7&&h<20.5&&this.sim.P[1]>-1}
 step(dt){if(!this.ev){this.next-=dt;if(this.next<=0){this.next=this.quiet()&&this.start()?R(150,280):R(8,16)}return}const e=this.ev;e.t+=dt;const th=e.th,v=e.v,s=this.sim;
  const stop=()=>{this.ev=null;for(const g of e.g){g.thf=null;if(g.gs==='calm'){g.path=null;g.busy=null}}if(!th.gone){th.role='walk';th.q=[]}};
  if(th.gone||!th.alive||e.t>70){stop();return}
  if(e.k==='go'){if(v.gone||v.panic>0||!v.alive||e.t>14){th.role='walk';th.post=null;if(!v.gone){v.role=e.role;v.pose=null;v.busy=null}this.ev=null;return}const d=D(th.p,v.p);v.want=0;th.face=ang(th.p,v.p);if(d<.85){e.k='lift';e.t=0;th.want=0;s.busyWith(th,'PickUp_Table',{r:1.6});th.yaw=ang(th.p,v.p)}else{th.busy=null;th.dir=th.face;th.want=2.1}return}
  if(e.k==='lift'){th.want=0;if(e.t>.5){e.k='run';e.t=0;th.busy=null;th.props=['sack'];v.q=[];v.path=null;v.role='act';v.look=th;v.pose='Surprise';e.cry=.5;this.away(th)}return}
  if(e.cry!==undefined&&(e.cry-=dt)<0){delete e.cry;s.say(v,'robbed',{loud:1});v.pose='Counter_Angry';v.backT=5;
   const L=s.L.filter(g=>g.k.guard&&g.alive&&g.gs==='calm'&&!g.cs&&!g.post?.high&&!g.mission&&!g.brawl&&!g.rs&&D(g.p,th.p)<46).sort((a,b)=>D(a.p,th.p)-D(b.p,th.p)).slice(0,2);for(const g of L){g.thf=th;g.q=[];g.path=null;g.busy=null;e.g.push(g)}if(L[0])setTimeout(()=>{if(this.ev===e)s.say(L[0],'g_thief',{loud:1})},1300)}
  if(v.backT!==undefined&&(v.backT-=dt)<0){delete v.backT;v.look=null;v.pose=null;v.role=e.role;v.busy=null}
  if(e.k==='run'){if(!th.path||th.pi>=th.path.length||th.stuck>.7){th.stuck=0;this.away(th)}s.walk(th,dt,e.t<14?5.0:4.5);const P=s.P,far=D(th.p,P)>48;
   for(const g of e.g)if(g.thf&&D(g.p,th.p)<1.25){e.k='held';e.t=0;e.by=g;th.want=0;th.path=null;th.sp=0;s.busyWith(th,'Hit_Stomach',{r:.8});s.say(g,'g_caught',{loud:1});for(const o of e.g)if(o!==g)o.thf=null;break}
   if(far&&e.t>10||e.t>34&&!s.seen(th.p[0],th.p[2])){th.gone=1;const g=e.g[0];if(g&&g.thf)s.say(g,'g_lost');stop()}return}
  if(e.k==='held'){const g=e.by;th.want=0;g.want=0;th.face=ang(th.p,g.p);if(e.t>.7&&!e.up){e.up=1;s.busyWith(th,'Idle_Tired')}if(e.t>2.4&&!e.say){e.say=1;th.props=[];s.say(th,'thief')}if(e.t>5.5){e.k='off';e.t=0;th.busy=null;const N=pick(s.nav.near(th.p[0],th.p[2],55).filter(n=>n.on&&hy(n.x-th.p[0],n.z-th.p[2])>28));if(!N){stop();return}s.go(th,N.x,N.z);g.esc=1}return}
  if(e.k==='off'){const g=e.by;if(s.walk(th,dt,1.35)||e.t>45){stop();return}}}
 // the far end of some street, away from whoever's after him
 away(th){const s=this.sim;let b=null,bs=-1e9;for(const n of s.nav.near(th.p[0],th.p[2],46)){if(!n.on)continue;const d=hy(n.x-th.p[0],n.z-th.p[2]);if(d<16)continue;let q=d+R(0,14);for(const g of s.L)if(g.thf===th)q-=Math.max(0,46-hy(n.x-g.p[0],n.z-g.p[2]))*.9;if(q>bs){bs=q;b=n}}if(b)s.go(th,b.x,b.z)}
 start(force){const s=this.sim,P=s.P,V=s.L.filter(p=>p.alive&&!p.k.guard&&!p.k.child&&!p.mission&&!p.room&&['walk','browse','gossip','watch'].includes(p.role)&&!p.panic&&!p.who&&!p.talkW&&D(p.p,P)>9&&D(p.p,P)<30&&Math.abs(p.p[1]-P[1])<5);if(!V.length)return false;if(!force&&!s.L.some(g=>g.k.guard&&g.alive&&g.gs==='calm'&&!g.post?.high&&D(g.p,P)<50))return false;
  for(let i=0;i<8;i++){const v=pick(V),T=V.filter(t=>t!==v&&!t.f&&!t.k.old&&!t.id.startsWith('noble')&&!t.id.startsWith('monk')&&D(t.p,v.p)<9);if(!T.length)continue;const t=T.find(q=>q.id==='thief')||pick(T),v0=v.role;if(t.post){t.post.who=null;t.post=null}t.sit=null;t.q=[];t.path=null;t.busy=null;t.role='thf';v.q=[];v.path=null;v.busy=null;v.role='act';v.pose='Idle_LookAround';v.look=null;this.ev={k:'go',t:0,th:t,v,g:[],role:v0};this.n++;return true}return false}
}
