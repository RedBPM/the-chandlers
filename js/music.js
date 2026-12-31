// The band. A tune for each part of the city and each time of day, room to breathe between them, and drums when it turns nasty.
import {hy,cl} from './util.js';
const T={market2:.52,craft2:.5,port2:.5,night2:.5,home:.6,dread:.62,sad:.85,run:.9,brawl:.85,title:.8,market:.55,port:.52,rich:.5,slum:.5,craft:.5,night:.5,close:.55,hunt:.72,fight:.82,boss:.9,busk:1,tavern:.8,done:.8};
export class Music{constructor(X){this.X=X;this.b={};this.cur=null;this.rest=2;this.t=0;this.lastD=null;this.bk=null}
 wake(S){this.S=S;for(const k of['hunt','fight','market','night'])this.load(k);S.onDone(()=>this.once('done'))}
 load(k){if(this.b[k]!==undefined||!this.S?.ctx())return;this.b[k]=null;fetch(new URL('../data/mus/'+k+'.ogg',import.meta.url)).then(r=>r.arrayBuffer()).then(b=>this.S.ctx().decodeAudioData(b)).then(b=>{this.b[k]=b}).catch(()=>{this.b[k]=undefined})}
 bus(){if(!this.o){const A=this.S.ctx();this.o=A.createGain();this.o.gain.value=1;this.o.connect(this.S.musOut())}return this.o}
 once(k){this.load(k);const go=()=>{if(!this.b[k])return setTimeout(go,300);const A=this.S.ctx(),s=A.createBufferSource(),g=A.createGain();g.gain.value=T[k];s.buffer=this.b[k];s.connect(g);g.connect(this.S.musOut());s.start()};go()}
 start(k,n,fade=1.2){const A=this.S.ctx();this.stop(k==='fight'||k==='boss'?.5:fade);const s=A.createBufferSource(),g=A.createGain();s.buffer=this.b[k];s.loop=true;g.gain.value=0;g.gain.setTargetAtTime(T[k],A.currentTime,fade/3);s.connect(g);g.connect(this.bus());s.start();this.cur={k,s,g,end:n?this.t+n*this.b[k].duration-.6:1e9}}
 stop(f=1.6){const c=this.cur;if(!c)return;const A=this.S.ctx();c.g.gain.setTargetAtTime(0,A.currentTime,f/3);c.s.stop(A.currentTime+f*1.6);this.cur=null}
 step(dt,o){const S=this.S,A=S?.ctx();if(!A)return;this.t+=dt;if(o.paused){this.bus().gain.setTargetAtTime(.35,A.currentTime,.2);return}this.bus().gain.setTargetAtTime(this.X.vo?.duo||this.X.story?.cut?.45:1,A.currentTime,.4);
  let k=null,must=0;const SM={home:'home',dread:'dread',sad:'sad',last:'run',brawl:'brawl',title:'title'}[o.mode];if(o.title){k='title';must=1}else if(o.mode==='none'){this.stop(3);return}else if(SM){k=SM;must=1}else if(o.mode==='boss'){k='boss';must=1}else if(o.hot&&o.hunt===2){k='fight';must=1;this.hs=this.t}else if(o.hunt===2||o.mode==='hunt'||o.mode==='chase'||this.hs&&this.t-this.hs<4){k=this.cur?.k==='fight'&&this.t-this.hs<4?'fight':'hunt';must=1}else{const late=o.hour>20.6||o.hour<5.6;k=o.low||late?'night':o.in&&o.in.k==='cathedral'?'close':o.in&&o.in.k==='chand'?'home':o.d==='north'?'market':o.d;if(['night','market','craft','port'].includes(k)&&(this.alt||=Object.create(null))[k]&&this.b[k]!==undefined)k+='2'}
  // buskers and taverns make their own
  this.street(o);const inn=o.in&&['tavern','inn'].includes(o.in.k);if(inn&&!must)k='tavern';
  this.load(k);if(!this.b[k])return;const c=this.cur;if(must||k==='tavern'){if(c?.k!==k)this.start(k,0,must?.7:1);this.rest=9;return}
  if(c&&(['hunt','fight','boss','title','tavern','home','dread','sad','run','brawl'].includes(c.k)&&c.k!==k||c.k!==k&&this.t>(this.sw||0))){this.stop(2.6);this.rest=c.k===k?20:['hunt','fight','boss'].includes(c.k)?14:6;this.sw=this.t+18}
  if(this.cur){if(this.t>this.cur.end){this.stop(2);this.rest=28+Math.random()*50}return}if(this.bk&&this.bd<26)return;this.rest-=dt;if(this.rest<=0){this.start(k,2,3);{const b=k.replace('2','');(this.alt||=Object.create(null))[b]=k===b?1:0}this.sw=this.t+18}}
 street(o){this.bt=(this.bt||0)-dt0;if(this.bt>0)return;this.bt=.5;let b=null,bd=1e9;for(const p of this.X.sim.L)if(p.role==='busk'&&p.alive&&!p.panic&&p.play&&p.d<bd){bd=p.d;b=p}this.bd=bd;if(b&&bd<44){this.load('busk');if(this.b.busk&&this.bk?.p!==b){this.bk?.n.stop();this.bk={p:b,n:this.S.placed(this.b.busk,()=>b.p,.75,8)}}}else if(this.bk){this.bk.n.stop();this.bk=null}}
}
const dt0=.016;
