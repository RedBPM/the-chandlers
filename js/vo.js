// Everybody's voice. Every line is its own small recording, unpacked when it's wanted and forgotten soon after.
import {cl,hy} from './util.js';import {NAMES} from './story.js';
const R=(a,b)=>a+Math.random()*(b-a),FEM=new Set(['f1','f2','f3','f4','f5','f6','w3','girl','mags']);
export class Voice{constructor(X){this.X=X;this.lines={};this.V={};this.D={};this.pack={};this.clip=new Map();this.now=[];this.t=0;this.last=new Map();this.used={};this.ready=fetch(new URL('../data/vo.json',import.meta.url)).then(r=>r.json()).catch(()=>({l:{},v:{},d:{}})).then(J=>{for(const id in J.l){const[w,f,o,n,d,t]=J.l[id];this.lines[id]={id,w,f,o,n,d,t}}this.V=J.v;this.D=J.d})}
 wake(S){this.S=S;this.need('s_i');this.need('s_a');this.need('b_corin');for(const w of['w1','w2'])this.need('b_'+w)}
 need(f){if(this.pack[f]===undefined){this.pack[f]=null;this.pack[f+'?']=fetch(new URL('../data/vo/'+f+'.bin',import.meta.url)).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>{this.pack[f]=b;return b}).catch(()=>{this.pack[f]=undefined})}return this.pack[f+'?']}
 // the lines for one part of the story, before it starts
 chapter(ch){return Promise.race([this.need('s_'+ch),new Promise(r=>setTimeout(r,6000))])}
 get(f,o,n){const k=f+o,c=this.clip;if(c.has(k)){const b=c.get(k);c.delete(k);c.set(k,b);return b}const A=this.S?.ctx?.();if(!A||o<0)return Promise.resolve(null);const p=this.need(f).then(()=>{const b=this.pack[f];return b?A.decodeAudioData(b.slice(o,o+n)):null}).catch(()=>null);c.set(k,p);if(c.size>70)c.delete(c.keys().next().value);return p}
 play(w,L,p,o2={}){const rate=o2.rate||p?.vp||1,d=L.d/rate,n={w,p,t:this.t+d+.1,key:o2.key,id:o2.id};n.stop=()=>{n.off=1;n.h?.stop()};this.get(L.f,L.o,L.n).then(b=>{if(!b||n.off)return;n.h=this.S.voice(b,0,L.d,p?()=>p.act.sk.P[5]:null,{...o2,rate})});this.now.push(n);if(p)p.tkT=(p.tk0=this.X.sim.now||0)+d;return n}
 L0(v,k,i){const q=this.V[v]?.[k]?.[i];return q?{id:v+k+i,w:v,f:'b_'+v,o:q[0],n:q[1],d:q[2],t:q[3]}:null}
 // a line from the story
 line(id,p){const L=this.lines[id];if(!L)return 1;this.X.ui?.sub(NAMES[L.w]||null,L.t,L.d);const near=L.w==='corin'||this.X.story?.cut;this.play(L.w,L,near?null:p,{id,story:1,g:1,rate:1});if(near&&p)p.tkT=(this.X.sim.now||0)+L.d;if(L.w==='corin')this.X.me.talkT=this.t+L.d;
  // have the next few ready
  const ids=this.ids||(this.ids=Object.keys(this.lines)),i=ids.indexOf(id);for(let k=1;k<4;k++){const q=this.lines[ids[i+k]];if(q)this.get(q.f,q.o,q.n)}return L.d}
 hush(id){for(const n of this.now)if(n.id===id&&n.t>this.t+.18){n.stop();n.t=this.t}}
 near(p,r){return this.now.some(n=>n.p&&n.p!==p&&n.t>this.t&&hy(n.p.p[0]-p.p[0],n.p.p[2]-p.p[2])<r)}
 // ---- talking to somebody in the street
 voiceOf(p){if(!p.voice)this.X.sim.voiceFor&&(p.voice=this.X.sim.voiceFor(p));return p.voice}
 has(v,k){return !!this.V[v]?.[k]}
 lineFor(v,k){if(!this.V[v]?.[k]){const L=Object.keys(this.V).filter(q=>this.V[q][k]&&q[0]===v[0]);if(!L.length)return null;v=L[Math.random()*L.length|0]}const n=this.V[v][k].length,u=v+k;let i=this.used[u]===undefined?Math.random()*n|0:(this.used[u]+1)%n;this.used[u]=i;return this.L0(v,k,i)}
 playLine(L,p){const c=L.w==='corin';this.X.ui?.sub(c?'Corin':null,L.t,L.d);if(c)this.X.me.talkT=this.t+L.d;this.play(L.w,L,null,{id:L.id,story:1,g:1,rate:p?.vp||1});if(p)p.tkT=(this.X.sim.now||0)+L.d/(p.vp||1);return L.d/(p?.vp||1)}
 barkAs(v,p,k,o={}){const L=this.lineFor(v,k);if(!L)return;const d=hy(p.p[0]-this.X.pl.pos[0],p.p[2]-this.X.pl.pos[2]);if(d<14)this.X.story?.cut||this.X.ui?.sub(NAMES[p.who]||null,L.t,L.d);return this.play(L.w,L,p,{key:k,loud:o.loud})}
 // something said in passing
 bark(p,k,o={}){if(!p||!p.voice&&p.who)return;if(!p.voice)this.voiceOf(p);const P=this.X.pl.pos,d=Math.hypot(p.p[0]-P[0],(p.p[1]-P[1])*1.4,p.p[2]-P[2]);if(d>(o.loud?48:k.startsWith('sell')||k==='scream'?34:20))return;const g=k.startsWith('g_');if(this.now.filter(n=>n.p&&n.t>this.t).length>=(o.loud?6:k==='scream'||g?5:4))return;if(p.tkT>(this.X.sim.now||0)&&!o.loud)return;if((k.startsWith('sell')||k==='home'||k==='tavern'||k==='browse')&&this.now.some(n=>n.key===k&&n.t>this.t-1.5))return;
  // his own voice, or somebody's of the same sort who isn't already talking nearby
  let v=p.voice;if(!this.V[v]?.[k]){const L=Object.keys(this.V).filter(q=>this.V[q][k]&&(g?q[0]==='w'&&q!=='whisper':!/^w\d/.test(q))&&FEM.has(q)===!!p.f&&!this.taken(q,p)&&(p.k.child?/girl|finch/.test(q):!/girl|finch/.test(q)));if(!L.length)return;v=L[p.n%L.length];if(!g&&!p.k.guard)p.voice=v}
  const n=this.V[v][k].length,rec=this.last.get(k)||[];let i=Math.random()*n|0;for(let q=0;q<n&&rec.includes(v+i);q++)i=(i+1)%n;if(rec.includes(v+i)&&n<3&&!o.loud&&!g&&!k.startsWith('sell'))return;rec.push(v+i);while(rec.length>6)rec.shift();this.last.set(k,rec);const L=this.L0(v,k,i);const m=this.play(v,L,p,{key:k,loud:o.loud||/^sell|scream|g_alert|g_come|g_roof/.test(k)});if(g&&d<22||d<4.6)this.X.story?.cut||this.X.ui?.sub(p.k.guard?(p.f?'Watchwoman':'Watchman'):null,L.t,L.d);return m}
 taken(v,p){for(const q of this.X.sim.L)if(q!==p&&q.voice===v&&hy(q.p[0]-p.p[0],q.p[2]-p.p[2])<14)return true;return false}
 // two people, turn and turn about
 duet(a,b,kind){if(this.duo||this.near(a,11))return;const fits=(p,v)=>FEM.has(v)===!!p.f&&(/^w\d/.test(v)===!!p.k.guard)&&!p.k.child,O=[];(this.D[kind]||[]).forEach((q,i)=>{if((this.dl||[]).includes(kind+i))return;for(const[x,y]of[[a,b],[b,a]])if(fits(x,q.a)&&fits(y,q.b))O.push([x,y,q,i])});if(!O.length)return;const[x,y,q,i]=O[Math.random()*O.length|0];(this.dl||=[]).push(kind+i);while(this.dl.length>14)this.dl.shift();if(!x.who)x.voice=q.a;if(!y.who)y.voice=q.b;this.need('b_'+q.a);this.need('b_'+q.b);this.duo={a:x,b:y,q,i:0,t:this.t+.5}}
 step(dt){this.t+=dt;this.now=this.now.filter(n=>n.t>this.t-2);const q=this.duo;if(q&&this.t>q.t){const x=q.q.L[q.i],odd=q.i%2,p=odd?q.b:q.a;const bad=[q.a,q.b].some(p=>!p.alive||p.gone||p.panic>0||p.cs||p.talkW||p.gs&&p.gs!=='calm');if(!x||bad){this.duo=null}else{const v=odd?q.q.b:q.q.a;this.play(v,{f:'b_'+v,o:x[0],n:x[1],d:x[2],t:x[3]},p,{key:'duet'});if(p.d<8&&!this.X.story?.cut)this.X.story?.cut||this.X.ui?.sub(null,x[3],x[2]);q.t=this.t+x[2]/(p.vp||1)+R(.15,.4);q.i++}}
  // Corin's own mouth
  const me=this.X.me;if(me){const k=(me.talkT||0)>this.t?.5+.5*Math.sin(this.t*21)*Math.sin(this.t*13.3):0;me.tex[me.tex.length-4]=k}}
}
