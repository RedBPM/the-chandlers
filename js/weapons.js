// Everything Corin can fight with: what each one looks like, how he stands, walks, runs and guards with it, and every move it has.
// A weapon held in two hands has a place of its own (chest space: left +x, up +y, forward +z, in metres, measured on him standing straight). Both hands are then put where they grip it.
import {NB,B,REST} from './anim.js';import {E,X,Cp} from './body.js';import {cl,mix,ss,hy,qa,qm,qv,qi,PI,TAU,S,C} from './util.js';
const WA=NB+3,WB=NB+4,ab=Math.abs;
// ================================================================== how they're made. +z runs up the weapon, +y is the cutting edge
const ST=[.52,.55,.58],BL=[.74,.77,.81],DK=[.13,.12,.12],BR=[.56,.40,.17],BR2=[.38,.27,.12],BD=[.40,.285,.125],LE=[.26,.15,.09],WO=[.36,.22,.12],BK=[.075,.066,.062];
const G1={gl:1},bx=(z,a,c,d,col,o)=>X(WA,0,0,z,a,c,d,col,o),rod=(z0,z1,r0,r1,col,o)=>Cp(WA,[0,0,z0],[0,0,z1],r0,r1,col,o);
const grain=(c,k=.25)=>({pat:(x,y,z,r)=>c.map(v=>v*(1-k+k*2*r()))});
// the Snuffer: a lamplighter's pole in black oak, as tall as he is. Brass at every joint, a great bell for putting out lights on one end, a spike in a brass shoe on the other
const snuffer=()=>{const L=[rod(-.86,.86,.0172,.0165,BK,{pat:(x,y,z,r)=>{const s=Math.sin(Math.atan2(y,x)*2+z*26);return BK.map(v=>v*(s>.72?1.9:.8+.35*r()))}})];
 // where his hands go: leather, wound tight, with brass at each end
 for(const c of[-.30,.16]){L.push(rod(c-.13,c+.13,.0205,.0205,LE,{pat:(x,y,z,r)=>LE.map(v=>v*(((z*62|0)&1)?.72:1.05)*(.9+.2*r()))}));for(const e of[-.142,.142])L.push(rod(c+e-.009,c+e+.009,.0245,.0245,BD,G1))}
 for(const z of[-.60,-.07,.50,.75]){L.push(rod(z-.007,z+.007,.0235,.0235,BD,G1))}
 // nine little candles let into the pole below the collar: one for each of the Chandlers
 for(let i=0;i<9;i++){const z=.535+i*.0225;L.push(bx(z,.006,.0205,.0062,BD.map(v=>v*1.35),G1))}
 // the shoe and the spike
 L.push(rod(-.90,-.80,.0235,.0225,BD.map(v=>v*.8),G1),E(WA,0,0,-.905,.029,.029,.020,BD,G1),rod(-1.02,-.91,.004,.017,ST,G1));
 // the collar, and the bell: wide at the mouth, ribbed, dark inside with old soot
 L.push(rod(.84,.88,.027,.027,BD,G1),E(WA,0,0,.90,.038,.038,.026,BD.map(v=>v*.8),G1));const bell=z=>{const t=cl((z-.905)/.215);return .030+.066*Math.pow(t,1.9)+.010*ss(.86,1,t)};
 L.push({b:WA,k:'b',x:0,y:0,z:1.012,a:.13,c:.13,d:.110,col:BR,gl:1,f:(x,y,z)=>{const r=Math.hypot(x,y),R=bell(z);return r<=R&&(r>R-.013||z<.93)},pat:(x,y,z,r)=>{const q=Math.hypot(x,y)/bell(z),a=Math.atan2(y,x),t=(z-.905)/.215;if(q<.80)return[.05,.04,.035];if(t>.90)return BD.map(v=>v*1.25);if(t>.44&&t<.50)return BR2;const rib=ab(Math.sin(a*4))>.93;return(rib?BD.map(v=>v*1.2):BD.map(v=>v*((r()<.12?.42:.70)+.24*r())))}});
 // the hook that lifts a lamp off its bracket, curling out of the collar
 for(let i=0;i<9;i++){const t=i/8,a=-.35+t*3.3,r=.062;L.push(E(WA,0,.040+r*.9-r*Math.cos(a)*.95,.80-Math.sin(a)*r*1.25+t*.02,.0095-.0035*t,.0115-.004*t,.0125-.004*t,ST,G1))}
 return L};
const great=()=>[{b:WA,k:'b',x:0,y:0,z:.72,a:.0078,c:.034,d:.56,col:BL,gl:1,f:(x,y,z)=>ab(y)<.034-.010*(z-.16)/1.1&&(z<1.18||ab(y)<(1.28-z)*.24)},X(WA,0,0,.52,.0098,.0075,.34,[.50,.53,.57],G1),bx(.155,.014,.018,.012,ST,G1),{b:WA,k:'b',x:0,y:0,z:.135,a:.014,c:.155,d:.014,col:BR,gl:1},...[1,-1].map(s=>E(WA,0,s*.158,.135,.020,.022,.022,BR,G1)),...[1,-1].map(s=>X(WA,0,s*.046,.235,.008,.014,.016,ST,G1)),rod(-.22,.12,.0165,.0185,LE,{pat:(x,y,z,r)=>LE.map(v=>v*(((z*48|0)&1)?.75:1.1))}),bx(-.06,.021,.021,.008,BR,G1),E(WA,0,0,-.245,.030,.030,.028,BR,G1),E(WA,0,0,-.245,.033,.014,.014,[.48,.10,.08],G1)];
const axe=()=>[rod(-.36,.80,.0185,.0170,WO,grain(WO)),rod(-.30,-.02,.0205,.0205,LE,{pat:(x,y,z,r)=>LE.map(v=>v*(((z*50|0)&1)?.75:1.1))}),rod(-.385,-.35,.025,.022,ST,G1),
 // a bearded blade: thick at the eye, thin at the edge
 {b:WA,k:'b',x:0,y:.085,z:.655,a:.030,c:.125,d:.20,col:ST,gl:1,f:(x,y,z)=>{const t=(y+.03)/.235;if(t<0||t>1)return false;const c=.685-.035*t,h=.045+.125*t*t;return ab(z-c+t*t*.035)<h&&ab(x)<.028*(1-t)+.0055},pat:(x,y,z,r)=>y>.175?BL:y>.15?ST.map(v=>v*1.1):ST.map(v=>v*(.55+.25*r()))},X(WA,0,-.045,.69,.020,.030,.030,ST,G1),{b:WA,k:'b',x:0,y:-.10,z:.69,a:.018,c:.055,d:.03,col:ST,gl:1,f:(x,y,z)=>ab(z-.69)<(y+.155)*.5&&ab(x)<(y+.155)*.28+.003},bx(.69,.027,.030,.060,DK,G1),rod(.80,.86,.014,.004,ST,G1)];
const hammer=()=>[rod(-.38,.74,.0195,.0185,WO,grain(WO)),rod(-.32,-.04,.0215,.0215,LE,{pat:(x,y,z,r)=>LE.map(v=>v*(((z*50|0)&1)?.75:1.1))}),rod(-.41,-.37,.027,.024,ST,G1),...[.18,.42].map(z=>bx(z,.022,.022,.010,DK,G1)),...[1,-1].map(s=>X(WA,s*.019,0,.56,.005,.014,.16,DK,G1)),
 X(WA,0,.015,.76,.062,.10,.062,ST,{gl:1,pat:(x,y,z,r)=>ST.map(v=>v*(.62+.22*r()))}),X(WA,0,.118,.76,.072,.018,.072,ST,G1),X(WA,0,.140,.76,.064,.008,.064,BL,G1),X(WA,0,.055,.76,.067,.010,.067,DK,G1),{b:WA,k:'b',x:0,y:-.135,z:.76,a:.05,c:.06,d:.05,col:ST,gl:1,f:(x,y,z)=>{const t=(y+.195)/.11;return t>0&&ab(x)<.045*t+.003&&ab(z-.76)<.045*t+.003}},bx(.845,.022,.022,.028,DK,G1),rod(.87,.95,.015,.004,ST,G1)];
const dag=(b,rv)=>{const s=b===B.hR?-1:1,x=s*.80,y=1.415,z=-.062,d=rv?-1:1;return[{b,k:'b',x,y,z:z+d*.235,a:.006,c:.018,d:.150,col:BL,gl:1,f:(px,py,pz)=>{const t=(d*(pz-z)-.085)/.30;return t>=0&&ab(py-y)<.018*(1-Math.pow(t,2.4))+.002}},X(b,x,y,z+d*.17,.0078,.005,.085,[.42,.44,.47],G1),X(b,x,y,z+d*.078,.012,.046,.010,BR,G1),X(b,x,y,z+d*.0,.0125,.0145,.072,DK),E(b,x,y,z-d*.085,.018,.018,.018,BR,G1)]};
// the chain: a short handle, and a lamp weight on the end of a metre and a half of iron links (the links are drawn as they swing)
const flail=()=>{const x=-.80,y=1.415,z=-.062;return[X(B.hR,x,y,z+.0,.0165,.0175,.135,LE,{pat:(a,b,c,r)=>LE.map(v=>v*(((c*50|0)&1)?.75:1.1))}),X(B.hR,x,y,z+.145,.021,.021,.014,BR,G1),X(B.hR,x,y,z-.145,.023,.023,.016,BR,G1),X(B.hR,x,y,z+.17,.009,.016,.014,ST,G1)]};
export const MAKE={snuffer,great,axe,hammer,daggers:()=>[...dag(B.hR,0),...dag(B.hL,1)],chain:flail};
// ================================================================== how he carries them
// p: where the grip is, d: which way it points, e: which way the edge faces, r/l: how far along it each hand holds (null = that hand's free), lh: where a free left hand goes
// b: how his body sits [lean forward, twist left, lean sideways, how low]
const P=(p,d,e,r,l,o={})=>({p,d,e,r,l,b:[0,0,0,0],...o});
export const WEAP={
 sword:{n:'Sword',reach:1.32,len:[.05,.93],mat:'blade',dmg:1,rate:1},stick:{n:'Stick',reach:1.32,len:[.05,.92],mat:'wood',dmg:.62,rate:1},fist:{n:'Fists',reach:1.0,len:[0,.1],mat:'fist',dmg:.72,rate:1},
 daggers:{n:'Two daggers',reach:1.02,len:[.08,.36],mat:'dagger',dmg:.72,rate:1.22,dual:1,arms:1,
  guard:{rh:[-.20,1.20,.36],lh:[.21,1.33,.31],b:[.20,-.20,0,.11]},walk:{rh:[-.30,1.00,.14],lh:[.31,1.00,.06],b:[.08,0,0,.03]},run:{rh:[-.38,1.06,-.26],lh:[.40,1.02,-.28],b:[.20,0,0,.02]},block:{rh:[-.06,1.36,.34],lh:[.08,1.30,.38],b:[.10,0,0,.10]}},
 great:{n:'Two-handed sword',two:1,reach:1.75,len:[.12,1.26],mat:'great',dmg:1.55,rate:.80,
  guard:P([-.17,1.08,.30],[.16,.64,.75],[0,-.72,.69],.05,-.16,{b:[.06,-.30,0,.07]}),walk:P([-.15,1.17,.25],[-.20,.72,-.66],[0,.66,.75],.02,null,{b:[-.04,-.06,.05,0]}),run:P([-.24,.98,.16],[-.42,.05,-.90],[.3,.9,0],.04,-.15,{b:[.10,-.26,0,.02]}),block:P([-.20,1.34,.33],[.92,.24,.10],[0,.2,1],.04,-.15,{b:[0,-.10,0,.10]}),back:P([-.16,1.46,-.19],[.42,-.90,0],[1,.4,0],null,null)},
 axe:{n:'Axe',two:1,reach:1.55,len:[.45,.84],mat:'axe',dmg:1.45,rate:.86,
  guard:P([-.16,1.13,.28],[-.10,.90,.42],[.15,-.42,.90],.22,-.20,{b:[.10,-.36,.03,.09]}),walk:P([.02,1.06,.27],[-.66,.74,.06],[.5,.4,.75],.28,-.22,{b:[0,-.05,0,0]}),run:P([-.10,1.00,.25],[-.78,.52,.34],[.3,-.1,.9],.26,-.20,{b:[.12,-.15,0,.02]}),block:P([0,1.36,.35],[-.95,.28,0],[0,.1,1],.30,-.26,{b:[0,0,0,.10]}),back:P([.10,1.12,-.19],[-.50,.86,0],[1,.5,0],null,null)},
 hammer:{n:'War hammer',two:1,reach:1.55,len:[.55,.88],mat:'blunt',dmg:1.75,rate:.74,
  guard:P([-.24,1.00,.20],[-.44,.66,-.60],[.1,.7,.7],.18,-.24,{b:[.12,-.46,.04,.10]}),walk:P([-.17,1.13,.23],[-.16,.62,-.76],[.1,.8,.6],.10,null,{b:[.02,-.04,.09,.01]}),run:P([-.20,.94,.18],[-.66,-.12,-.72],[.2,.9,0],.16,-.22,{b:[.16,-.30,.05,.05]}),block:P([0,1.34,.35],[-.95,.26,0],[0,.1,1],.28,-.28,{b:[0,0,0,.12]}),back:P([.10,1.06,-.19],[-.50,.86,0],[1,.5,0],null,null)},
 snuffer:{n:'The Snuffer',two:1,staff:1,reach:1.85,len:[.30,1.10],mat:'staff',dmg:1.30,rate:1.0,embers:1,
  // at rest it lies across his shoulders with his wrists hung over it, as if it weighed nothing
  walk:P([0,1.505,-.115],[-.985,.17,.02],[0,1,0],.50,-.50,{b:[-.05,0,.03,0],drape:1}),
  // ready: the pole slanted up behind his back in one hand, the other held out in front, daring you
  guard:P([-.31,1.03,-.13],[.52,.84,-.16],[0,0,1],.02,null,{lh:[.17,1.30,.47],palm:1,b:[.05,-.42,0,.13]}),
  run:P([-.33,1.00,-.10],[-.24,-.22,-.94],[0,1,0],.10,null,{b:[.20,-.10,0,.04]}),
  block:P([0,1.26,.40],[-.86,.50,.05],[0,0,1],.30,-.32,{b:[0,0,0,.10]}),back:P([.02,1.18,-.185],[-.46,.89,0],[1,0,0],null,null)},
 chain:{n:'Lamp chain',reach:2.3,len:[.1,.16],mat:'chain',dmg:1.05,rate:.95,rope:1,arms:1,
  guard:{rh:[-.34,1.34,.10],lh:[.18,1.16,.36],b:[.08,-.34,0,.09]},walk:{rh:[-.28,.98,.10],lh:[.16,1.04,.24],b:[0,-.04,0,0]},run:{rh:[-.36,1.00,-.06],lh:null,b:[.12,0,0,.02]},block:{rh:[-.20,1.34,.34],lh:[.20,1.30,.34],b:[.04,0,0,.09]}}};
export const ORDER=['sword','daggers','great','axe','hammer','snuffer','chain'];
// ================================================================== the moves. [clip, from, to, lands at, rate, recovery, mirrored, extra]
// extra: trk = the weapon makes its own way (see TRK), rv = the far end does the hitting, hop = how high he leaves the ground, twist = turns right round
export const CHAIN={
 daggers:[[['Sword_Light_A',0,.36,.20,1.15,0],['Sword_Light_A',0,.36,.20,1.15,0,1],['Sword_Light_B',.02,.43,.24,1.2,0],['KD_Slice',.40,1.0,.68,1.15,0]],[['Sword_Light_B',.02,.43,.24,1.2,0,1],['Melee_Hook',0,.46,.24,1.2,0],['Sword_Light_A',0,.36,.20,1.2,0,1],['KD_Stab',.14,.86,.46,1.25,0]],[['K1_Stab',.30,.80,.50,1.35,0],['Sword_UpperCut',0,.60,.21,1.15,0,1],['Sword_Light_B',.02,.43,.24,1.2,0],['KD_Chop',.30,1.05,.72,1.2,0]]],
 great:[[['Sword_Heavy_A',.12,.73,.48,.90,'Sword_Heavy_A_Rec'],['K2_Slice',.16,.86,.46,1.0,0],['Sword_Heavy_C',.06,.70,.53,1.0,'Sword_Heavy_C_Rec'],['Sword_Light_C',.08,.86,.47,.92,'Sword_Light_C_Rec']],[['Sword_Regular_B',0,.52,.27,.72,'Sword_Regular_B_Rec'],['Sword_Regular_A',0,.43,.25,.70,'Sword_Regular_A_Rec'],['Sword_UpperCut',0,.66,.22,.72,0],['K2_Chop',.50,1.22,.86,1.1,0]]],
 axe:[[['Sword_Heavy_C',.06,.70,.53,1.0,'Sword_Heavy_C_Rec'],['K2_Chop',.50,1.26,.86,1.10,0],['K2_Slice',.16,.86,.46,1.0,0],['Sword_Heavy_A',.14,.73,.48,.85,'Sword_Heavy_A_Rec']],[['K2_Chop',.50,1.26,.86,1.10,0],['Sword_Heavy_A',.12,.73,.48,.92,'Sword_Heavy_A_Rec'],['Sword_UpperCut',0,.66,.22,.75,0],['Sword_Light_C',.08,.86,.47,.95,'Sword_Light_C_Rec']]],
 hammer:[[['K2_Slice',.10,.90,.46,.95,0],['Sword_Heavy_C',.0,.70,.53,.88,'Sword_Heavy_C_Rec'],['Sword_Heavy_A',.06,.73,.48,.80,'Sword_Heavy_A_Rec'],['K2_Chop',.46,1.30,.86,1.0,0]],[['K2_Chop',.46,1.30,.86,.98,0],['K2_Slice',.10,.90,.46,.95,0],['Sword_UpperCut',0,.66,.22,.62,0],['Sword_Light_C',.04,.86,.47,.85,'Sword_Light_C_Rec']]],
 snuffer:[[['Sword_Regular_A',0,.43,.25,.95,0,0,{trk:'sweep'}],['Sword_Light_B',.02,.43,.26,.95,0,1,{trk:'rising'}],['Sword_Regular_B',0,.52,.34,.80,0,0,{trk:'wheel'}],['Sword_Heavy_A',.0,.73,.48,.86,'Sword_Heavy_A_Rec',0,{trk:'smash'}]],
  [['K2_Stab',.24,.96,.60,1.35,0,0,{trk:'thrust'}],['Sword_Regular_A',0,.43,.28,.85,0,0,{trk:'sweep'}],['Sword_Light_B',.02,.43,.26,.95,0,1,{trk:'rising'}],['Sword_Light_C',.08,.86,.47,1.0,'Sword_Light_C_Rec',0,{trk:'whirl'}]]],
 chain:[[['Sword_Light_B',.02,.43,.27,.85,0],['Sword_Regular_A',0,.43,.27,.82,0],['Sword_Regular_B',0,.52,.29,.85,0],['OverhandThrow',.10,.95,.46,1.05,0]],[['OverhandThrow',.10,.90,.46,1.15,0],['Sword_Light_A',0,.36,.24,.75,0],['Sword_Light_B',.02,.43,.27,.85,0],['Sword_Light_C',.10,.86,.47,1.0,0]]]};
export const HEAVY={
 daggers:[['KD_Stab',.0,.95,.46,1.0,0],['KD_Slice',.10,1.05,.68,1.0,0],['Sword_Aerial_B',0,.57,.44,.95,0,0,{hop:.5}]],
 great:[['K2_Chop',.34,1.35,.86,.98,0],['Sword_Heavy_A',0,.73,.48,.72,'Sword_Heavy_A_Rec'],['K2_Spin',.50,1.70,1.02,1.05,0]],axe:[['K2_Chop',.34,1.35,.86,.98,0],['Sword_Heavy_A',0,.73,.48,.74,'Sword_Heavy_A_Rec'],['Sword_Heavy_B',0,.50,.40,.66,'Sword_Heavy_B_Rec']],
 hammer:[['K2_Chop',.28,1.42,.86,.86,0],['Sword_Heavy_B',0,.50,.40,.60,'Sword_Heavy_B_Rec'],['K2_Spin',.46,1.74,1.02,.95,0]],
 snuffer:[['Sword_Aerial_B',0,.57,.50,.74,'Sword_Heavy_A_Rec',0,{trk:'pillar',hop:.85}],['Sword_Light_C',.0,.86,.50,.72,'Sword_Light_C_Rec',0,{trk:'storm'}]],
 chain:[['OverhandThrow',0,1.1,.50,.78,0],['Sword_Light_C',.0,.86,.50,.75,0]]};
// ---- where the Snuffer goes while his hands are only guiding it. u runs 0 to 1 and the blow lands at u = .62
const ease=t=>t*t*(3-2*t),kf=(K,u)=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const a=K[i],b=K[i+1],q=cl((u-a[0])/(b[0]-a[0])),P0=K[Math.max(0,i-1)],P3=K[Math.min(K.length-1,i+2)],o=[];for(let j=1;j<a.length;j++){const v0=P0[j],v1=a[j],v2=b[j],v3=P3[j];o.push(.5*(2*v1+(v2-v0)*q+(2*v0-5*v1+4*v2-v3)*q*q+(3*v1-v0-3*v2+v3)*q*q*q))}return o};
// columns: when, grip x y z, points x y z
const KT=(K,r,l,o={})=>u=>{const v=kf(K,u);return{p:v.slice(0,3),d:v.slice(3,6),e:[0,0,1],r,l,...o}};
// a spin: the pole turns n times about an axis while his hand carries the middle of it along a path
const SPIN=(a0,n,ax,path,o={})=>u=>{const t=o.ease?o.ease(u):u,th=a0+n*TAU*t,N=ax(u),l=Math.hypot(...N),N1=N.map(v=>v/l),up=ab(N1[1])>.9?[0,0,1]:[0,1,0],A=[up[1]*N1[2]-up[2]*N1[1],up[2]*N1[0]-up[0]*N1[2],up[0]*N1[1]-up[1]*N1[0]],L=Math.hypot(...A),a=A.map(v=>v/L),b=[N1[1]*a[2]-N1[2]*a[1],N1[2]*a[0]-N1[0]*a[2],N1[0]*a[1]-N1[1]*a[0]];return{p:path(u),d:[0,1,2].map(i=>a[i]*C(th)+b[i]*S(th)),e:N1,r:o.r??0,l:o.l??null,lh:o.lh,sp:1}};
const join=(a,b,t,w=.08)=>u=>{if(u<t-w)return a(u/t);if(u>t+w)return b((u-t)/(1-t));const x=a(Math.min(1,u/t)),y=b(Math.max(0,(u-t)/(1-t))),k=ease((u-t+w)/(2*w)),m=(p,q)=>p.map((v,i)=>mix(v,q[i],k));let d=m(x.d,y.d);if(Math.hypot(...d)<.25)d=k<.5?x.d:y.d;return{p:m(x.p,y.p),d,e:m(x.e,y.e),r:mix(x.r,y.r,k),l:k<.5?x.l:y.l,lh:k<.5?x.lh:y.lh,sp:x.sp&&k<.5||y.sp&&k>=.5}};
export const TRK={
 // off his back and round in front, flat, bell end leading
 sweep:KT([[0,-.34,1.10,-.05,-.55,.45,-.70],[.28,-.36,1.14,.12,-.92,.18,-.35],[.48,-.22,1.14,.38,-.62,.05,.78],[.62,-.02,1.12,.42,.12,.0,.99],[.78,.18,1.10,.30,.86,.02,.50],[1,.20,1.08,.16,.94,.12,-.30]],.16,-.30),
 // the other end comes up from below, left to right
 rising:KT([[0,.18,1.08,.16,.92,.10,-.30],[.30,.16,1.02,.28,.70,.52,-.48],[.50,.06,1.08,.40,.20,.72,-.66],[.62,-.02,1.16,.42,-.10,.46,-.88],[.80,-.10,1.28,.32,-.56,-.30,-.76],[1,-.16,1.26,.20,-.80,-.52,-.20]],.16,-.30,{rv:1}),
 // one hand, a full figure of eight in front of him, and out
 wheel:join(SPIN(2.4,-1.5,u=>[1,0,.45*S(u*TAU)],u=>[-.10+.24*S(u*TAU),1.18,.40],{r:0,lh:[.30,1.12,.24]}),KT([[0,-.20,1.20,.34,-.72,.30,-.62],[.367,-.10,1.20,.42,-.10,.12,.98],[.62,.12,1.14,.36,.66,.0,.75],[1,.20,1.10,.18,.92,.06,-.38]],.10,-.34),.40),
 // twice round behind his shoulder, then the whole length of it straight down
 smash:join(SPIN(.6,-1.6,u=>[1,0,.30],u=>[-.30+.10*u,1.34+.16*u,-.02+.10*u],{r:0,lh:[.16,1.30,.36],ease:t=>t*t*.5+t*.5}),KT([[0,-.10,1.66,.02,0,.62,-.78],[.22,-.05,1.62,.16,0,.95,.20],[.387,.0,1.20,.42,0,-.06,1],[.62,.0,1.04,.42,0,-.34,.94],[1,-.04,1.04,.36,0,-.28,.96]],.10,-.34),.38),
 thrust:KT([[0,-.20,1.16,.02,.06,.04,1],[.36,-.24,1.18,-.10,.08,.06,1],[.62,-.02,1.24,.46,.0,.02,1],[.76,-.02,1.24,.46,.0,.02,1],[1,-.12,1.14,.24,.02,.20,.97]],-.28,.16),
 // arms out, the pole held by the end, and right round
 whirl:KT([[0,-.34,1.16,.02,-.86,.10,-.50],[.36,-.38,1.18,.18,-.98,.04,.10],[.62,-.10,1.16,.42,-.10,.0,1],[.82,.20,1.14,.30,.88,.0,.46],[1,.22,1.10,.10,.90,.10,-.40]],-.18,-.52),
 // up in the air, spinning it overhead, and down with everything
 pillar:join(SPIN(0,-2.5,u=>[.25,1,.15],u=>[-.10,1.68+.06*S(u*PI),.06],{r:0,l:null,lh:[.34,1.50,.10],ease:t=>t*t*.35+t*.65}),KT([[0,-.06,1.74,-.02,0,.58,-.82],[.17,-.02,1.68,.14,0,.96,.10],[.345,.0,1.10,.42,0,-.20,.98],[.60,.0,.94,.42,0,-.42,.90],[1,-.02,1.00,.38,0,-.30,.95]],.06,-.38),.42),
 // round and round him at the full stretch of his arms
 storm:join(SPIN(1.5,-1.8,u=>[.12,1,.0],u=>[-.24+.12*S(u*TAU),1.26+.34*S(u*PI),.20*C(u*PI)],{r:0,lh:[.36,1.30,.18]}),KT([[0,-.38,1.20,.0,-.94,.0,-.34],[.22,-.34,1.18,.26,-.70,.0,.72],[.387,-.04,1.14,.44,.06,.0,1],[.70,.22,1.12,.28,.90,.0,.42],[1,.22,1.10,.10,.90,.12,-.40]],-.16,-.50),.38),
 // a parry: it snaps across in front of him, turns once, and the far end is at his throat
 parry:KT([[0,-.24,1.08,.06,-.40,.78,.20],[.24,-.02,1.28,.42,-.66,.74,.10],[.50,.02,1.28,.42,-.30,.92,.24],[1,-.06,1.20,.32,-.10,.60,.78]],.28,-.30),
 // idle hands: once round the fingers
 twirl:join(SPIN(1.0,-2,u=>[1,0,.35*S(u*TAU)],u=>[-.26+.10*S(u*TAU),1.16,.30],{r:0}),KT([[0,-.30,1.10,.16,-.2,.9,.3],[1,-.31,1.03,-.13,.52,.84,-.16]],.02,null),.72),
 // up over his head, mouth down, and pressed home
 cap:KT([[0,.10,1.20,.30,.60,.20,.75],[.30,-.06,1.70,.10,.05,.95,.30],[.48,-.02,1.92,.26,0,.25,.97],[.62,0,1.80,.42,0,-.34,.94],[.85,0,1.66,.44,0,-.40,.92],[1,0,1.40,.36,0,-.30,.95]],-.06,-.46),
 // hooked behind his neck, and hauled in
 hook:KT([[0,-.26,1.16,-.06,-.10,.16,.98],[.34,-.04,1.34,.46,-.16,.10,.98],[.50,-.02,1.30,.46,.02,.06,1],[.74,-.20,1.16,.06,.06,.08,.99],[1,-.28,1.10,.0,.10,.30,.94]],-.34,.06),
 // reaching up to put out a light
 reach:KT([[0,-.20,1.10,.10,0,.70,.70],[.40,-.06,1.56,.34,0,.80,.60],[.70,-.06,1.56,.34,0,.80,.60],[1,-.20,1.10,.10,0,.70,.70]],-.26,.10)};
// what he does with his back and hips while the pole is flying: [when, twist, lean, tip]
export const BODY={cap:[[0,.3,0,0],[.48,0,-.14,0],[.62,0,.22,0],[1,0,.30,0]],parry:[[0,-.4,0,0],[.4,.25,-.06,0],[1,.1,.05,0]],thrust:[[0,-.5,-.05,0],[.62,.35,.22,0],[1,0,.08,0]],hook:[[0,-.2,0,0],[.4,.2,.25,0],[.74,-.35,-.22,0],[1,-.1,0,0]],smash:[[0,-.5,-.10,0],[.40,-.35,-.28,0],[.62,.20,.42,0],[1,.12,.30,0]],pillar:[[0,-.3,-.20,0],[.50,-.2,-.34,0],[.64,.1,.55,0],[1,.1,.38,0]],wheel:[[0,-.25,0,.05],[.5,.25,.05,-.05],[.66,.45,.14,0],[1,.3,.05,0]],storm:[[0,-.5,0,.1],[.5,-.6,-.08,0],[.64,.55,.12,0],[1,.5,.05,0]],sweep:[[0,-.45,0,0],[.45,-.1,.06,0],[.62,.38,.12,0],[1,.45,.05,0]],rising:[[0,.45,.16,0],[.5,.0,.06,0],[.62,-.36,-.06,0],[1,-.30,0,0]],whirl:[[0,-.5,0,0],[.62,.35,.08,0],[1,.4,.04,0]]};
export const bodyAt=(k,u)=>BODY[k]?kf(BODY[k],cl(u)):null;
export const counters={
 // straight after a parry: one press, one answer, and each weapon has its own
 daggers:[['KD_Stab',.20,.95,.46,1.25,0],['Sword_Light_B',.02,.43,.24,1.1,0]],great:[['Sword_Heavy_A',.16,.73,.48,1.05,'Sword_Heavy_A_Rec'],['K2_Stab',.24,.95,.60,1.2,0]],axe:[['K2_Chop',.50,1.30,.86,1.2,0],['Sword_UpperCut',0,.66,.22,.90,0]],hammer:[['K2_Slice',.20,.90,.46,1.15,0],['K2_Chop',.52,1.36,.86,1.15,0]],
 snuffer:[['K2_Stab',.24,.96,.60,1.45,0,0,{trk:'thrust'}],['Sword_Heavy_A',.0,.73,.48,1.0,'Sword_Heavy_A_Rec',0,{trk:'smash'}]],chain:[['OverhandThrow',.16,1.0,.46,1.2,0],['Sword_Regular_B',0,.52,.29,1,0]]};
// turning a place on the chest into a place in the world, and back
const nz=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function basis(x,y,z){const m=[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]],t=m[0]+m[4]+m[8];let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(m[7]-m[5])/s,(m[2]-m[6])/s,(m[3]-m[1])/s,s/4]}else if(m[0]>m[4]&&m[0]>m[8]){const s=Math.sqrt(1+m[0]-m[4]-m[8])*2;q=[s/4,(m[1]+m[3])/s,(m[2]+m[6])/s,(m[7]-m[5])/s]}else if(m[4]>m[8]){const s=Math.sqrt(1+m[4]-m[0]-m[8])*2;q=[(m[1]+m[3])/s,s/4,(m[5]+m[7])/s,(m[2]-m[6])/s]}else{const s=Math.sqrt(1+m[8]-m[0]-m[4])*2;q=[(m[2]+m[6])/s,(m[5]+m[7])/s,s/4,(m[3]-m[1])/s]}const l=Math.hypot(...q);return q.map(v=>v/l)}
const look=(d,e)=>{const z=nz(d);let y=[0,1,2].map(i=>e[i]-z[i]*(e[0]*z[0]+e[1]*z[1]+e[2]*z[2]));if(Math.hypot(...y)<.05)y=ab(z[1])<.9?[0,1,0].map((v,i)=>v-z[i]*z[1]):[0,0,1].map((v,i)=>v-z[i]*z[2]);y=nz(y);return basis(cr(y,z),y,z)};
// one hand closed round a pole: the wrist behind it, the palm turned whichever way his arm comes from
export function grip(sk,i,g,ax,k,pole,o={}){if(k<=.01)return;const[a,b,c]=i?[B.uR,B.lR,B.hR]:[B.uL,B.lL,B.hL];sk.ik(a,b,c,g,k,pole);let e=sk.P[b],f=nz([g[0]-e[0],g[1]-e[1],g[2]-e[2]]);const t=[0,1,2].map(j=>g[j]-f[j]*.058);sk.ik(a,b,c,t,k,pole);if(!ax)return;e=sk.P[b];const w=sk.P[c];f=nz([w[0]-e[0],w[1]-e[1],w[2]-e[2]]);const z=nz(ax);let x=[0,1,2].map(j=>f[j]-z[j]*(f[0]*z[0]+f[1]*z[1]+f[2]*z[2]));if(Math.hypot(...x)<.12)x=cr([0,1,0],z);x=nz(x);if(i)x=x.map(v=>-v);sk.set(c,basis(x,cr(z,x),z),k*(o.h??.95))}
// ================================================================== holding it. Mixed into the player
export const Wield={
 setWeapon(k){const w=WEAP[k];this.W=w&&(w.two||w.arms)?w:null;this.Wk=k;this.ws=null;this.hr=null},
 // which way he's holding it just now
 wpose(){const w=this.W,st=this.st;if(!w)return null;const a=st==='act'?this.a:null;if(!['ground','air','roll','slide','hard','act'].includes(st)||this.carry||this.holdA||this.crouch&&this.armed<.45||a&&(a.tool||a.arms||!(a.n||a.cut||a.duo||a.safe)))return w.back||null;if(st==='air'||st==='roll'||st==='slide'||st==='hard')return w.run;if(this.sp>4.6)return w.run;if(this.guard>.45)return w.block;if(this.armed>.45)return w.guard;return w.walk},
 // his back and hips, before the arms go on
 wbody(p,A,dt){const w=this.W;if(!w)return 0;const h=this.wpose(),st=this.st,on=(st==='ground')&&h?1:0,b=this.wb||(this.wb=[0,0,0,0]),t=on?h.b||[0,0,0,0]:[0,0,0,0];for(let i=0;i<4;i++)b[i]+=(t[i]-b[i])*(1-Math.exp(-9*dt));if(st==='act'&&this.a?.trk){const a=this.a,v=a.trk(this.trkU(a),a.t),q=bodyAt(v.n||a.trkN,v.u??this.trkU(a));if(q){A.rot(p,B.s1,qm(qa(0,1,0,q[0]*.3),qa(1,0,0,q[1]*.35)));A.rot(p,B.s2,qm(qa(0,1,0,q[0]*.35),qa(1,0,0,q[1]*.4)));A.rot(p,B.s3,qm(qa(0,1,0,q[0]*.35),qm(qa(0,0,1,q[2]),qa(1,0,0,q[1]*.25))));A.rot(p,B.neck,qa(0,1,0,-q[0]*.4));A.rot(p,B.head,qa(0,1,0,-q[0]*.4))}}
  if(ab(b[0])+ab(b[1])+ab(b[2])+b[3]<.004)return 0;A.rot(p,B.s1,qm(qa(0,1,0,b[1]*.35),qm(qa(0,0,1,b[2]*.4),qa(1,0,0,b[0]*.4))));A.rot(p,B.s2,qm(qa(0,1,0,b[1]*.35),qm(qa(0,0,1,b[2]*.4),qa(1,0,0,b[0]*.4))));A.rot(p,B.s3,qa(0,1,0,b[1]*.30));A.rot(p,B.neck,qm(qa(0,1,0,-b[1]*.45),qa(1,0,0,-b[0]*.35)));A.rot(p,B.head,qm(qa(0,1,0,-b[1]*.45),qa(1,0,0,-b[0]*.35)));return b[3]},
 trkU(a){const h=a.hitT||.3;return a.t<h?a.t/h*.62:.62+.38*cl((a.t-h)/Math.max(.12,(a.T-h)*.8))},
 // put the thing in his hands
 wield(sk,dt){const w=this.W;this.wp=null;if(!w)return;const QC=sk.Q[B.s3],P3=sk.P[B.s3],wpz=this.wpose(),fk=w.two&&(this.st==='act'&&this.a?.trk||wpz&&wpz!==w.back&&wpz!==w.walk&&wpz!==w.run)?1:w.arms&&wpz&&wpz!==w.run?1:0;this.fk=(this.fk??fk)+(fk-(this.fk??fk))*(1-Math.exp(-14*dt));const Q3=(()=>{const q=QC.slice();slerp(q,qa(0,1,0,this.yaw),.72*this.fk);return q})(),iq=qi(Q3),R3=REST[B.s3],toL=v=>{const q=qv(iq,v[0]-P3[0],v[1]-P3[1],v[2]-P3[2]);return[q[0]/sk.s+R3[0],q[1]/sk.s+R3[1],q[2]/sk.s+R3[2]]},toW=v=>{const q=qv(Q3,(v[0]-R3[0])*sk.s,(v[1]-R3[1])*sk.s,(v[2]-R3[2])*sk.s);return[P3[0]+q[0],P3[1]+q[1],P3[2]+q[2]]},f=this.fwd(),side=[f[1],0,-f[0]];
  const pole=i=>{const o=i?-1:1;return[side[0]*o*.55-f[0]*.25,-.85,side[2]*o*.55-f[1]*.25]};const act=this.st==='act'?this.a:null,cut=act&&(act.cut||act.wh);
  if(w.arms){ // one in each hand, or a handle: only his arms are told where to be
   const h=this.wpose()||{},k=cut||act||!['ground','air'].includes(this.st)||this.carry?0:1,H=this.hr||(this.hr={k:0,r:null,l:null,kl:0,v:[0,0,0,0,0,0]});H.k+=(k-H.k)*(1-Math.exp(-(k>H.k?9:22)*dt));const kl=h.lh?k:0;H.kl+=(kl-H.kl)*(1-Math.exp(-(kl>H.kl?9:22)*dt));const t=performance.now()/1000,bob=S(this.ph1*TAU)*cl(this.sp/4)*.05;
   for(const[i,key]of[[1,'rh'],[0,'lh']]){const g=h[key];if(!g)continue;const c=i?(H.r||=g.slice()):(H.l||=g.slice()),sw=[S(t*1.7+i)*.008,S(t*2.1+i*2)*.010+ab(bob)*.4,(i?1:-1)*bob];for(let q=0;q<3;q++){const n=(i?0:3)+q;H.v[n]+=((g[q]+sw[q]-c[q])*150-H.v[n]*15)*dt;c[q]+=H.v[n]*dt}const kk=i?H.k:H.kl;if(kk>.01)grip(sk,i,toW(c),null,kk*.92,pole(i))}
   return}
  const away=act&&!!w.back&&this.wpose()===w.back,hm=act&&!act.trk&&!away;let T=null,rig=0;
  if(act&&act.trk){const v=act.trk(this.trkU(act),act.t);T={p:v.p,q:look(v.d,v.e),r:v.r,l:v.l,lh:v.lh};rig=1;this.rv=v.rv}
  else if(hm){ // the swing comes from his right arm; the left goes along with it
   const i=act.mir?0:1,bn=i?B.hR:B.hL,g=sk.at(bn,i?-.80:.80,1.415,-.062),o=i?1:-1;T={p:toL(g),q:qm(iq,sk.Q[bn]),r:i?w.guard.r:w.guard.l??-.2,l:i?(w.guard.l??-.22):w.guard.r,main:i};const off=qv(T.q,0,0,-(i?T.r:T.l));T.p=T.p.map((v,j)=>v+off[j]);rig=1;this.rv=0}
  else{const h=this.wpose()||w.walk;T={p:h.p,q:look(h.d,h.e),r:h.r,l:h.l,lh:h.lh,drape:h.drape,palm:h.palm};this.rv=0}
  if(act?.aimW){const u=act.t/act.hitT,k=ss(.15,.7,u)*(1-ss(1.35,1.75,u)),q=toL(act.aimW),c=[-.02,1.42,.05],d=[q[0]-c[0],q[1]-c[1],q[2]-c[2]],l=Math.hypot(...d)||1,n=d.map(v=>v/l),g=Math.max(.30,Math.min(.62,l-1.0));for(let j=0;j<3;j++)T.p[j]=mix(T.p[j],c[j]+n[j]*g,k);if(k>.01)slerp(T.q,look(n,[0,.2,-1]),k);T.r=mix(T.r,.0,k);T.l=mix(T.l??-.4,-.42,k)}
  else if(!rig&&this.sp>.3){const m=Math.min(1,this.sp/5),p=this.ph1*TAU;T.p=[T.p[0]+S(p)*.022*(1+m),T.p[1]+ab(S(p))*.03*m-.01,T.p[2]+C(p)*.02*m];T.q=qm(qa(0,0,1,S(p)*.05*(1+m)),qm(qa(1,0,0,C(p*2)*.03*m),T.q))}
  const s=this.ws||(this.ws={p:T.p.slice(),q:T.q.slice(),v:[0,0,0],w:[0,0,0],r:T.r??0,l:T.l??-.2,kr:0,kl:0,kf:0,rg:0,lh:[.2,1.2,.3]});
  s.rg=rig?Math.min(1,s.rg+dt*9):Math.max(0,s.rg-dt*6);
  // in a swing it goes exactly where it's sent; otherwise it has weight, and settles
  if(rig){const k=1-Math.exp(-(14+s.rg*s.rg*160)*dt);const o=s.p.slice();for(let j=0;j<3;j++){s.p[j]+=(T.p[j]-s.p[j])*k;s.v[j]=cl((s.p[j]-o[j])/Math.max(dt,.004),-6,6)*.5}slerp(s.q,T.q,k);s.w=[0,0,0]}
  else{const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n,W=w.mat==='blunt'?8.5:w.staff?11.5:10,Z=.60;for(let g=0;g<n;g++){for(let j=0;j<3;j++){s.v[j]+=((T.p[j]-s.p[j])*W*W-s.v[j]*2*Z*W)*h;s.p[j]+=s.v[j]*h}let d=qm(T.q,qi(s.q));if(d[3]<0)d=d.map(v=>-v);const l=Math.hypot(d[0],d[1],d[2]),an=2*Math.atan2(l,d[3]),c=l>1e-6?an/l:2;for(let j=0;j<3;j++){s.w[j]+=(d[j]*c*W*W-s.w[j]*2*Z*W)*h}const wl=Math.hypot(...s.w)*h;if(wl>1e-6){const q=qa(s.w[0]*h/wl,s.w[1]*h/wl,s.w[2]*h/wl,wl);s.q=qm(q,s.q);const m=Math.hypot(...s.q);s.q=s.q.map(v=>v/m)}}}
  const K=1-Math.exp(-(rig?26:13)*dt);if(T.r!=null)s.r+=(T.r-s.r)*K;if(T.l!=null)s.l+=(T.l-s.l)*K;s.kr+=((T.r!=null?1:0)-s.kr)*K;s.kl+=((T.l!=null?1:0)-s.kl)*K;s.kf+=((T.lh&&T.l==null?1:0)-s.kf)*K;if(T.lh)for(let j=0;j<3;j++)s.lh[j]+=(T.lh[j]-s.lh[j])*K;
  let Pw=toW(s.p);const Qw=qm(Q3,s.q),ax=qv(Qw,0,0,1),at=z=>[Pw[0]+ax[0]*z,Pw[1]+ax[1]*z,Pw[2]+ax[2]*z];
  // bring it in until both hands can be where they hold it
  for(let g=0;g<3;g++)for(const i of[1,0]){const k=i?s.kr:s.kl;if(k<.5)continue;const q=at(i?s.r:s.l),a=sk.P[i?B.uR:B.uL],d=[q[0]-a[0],q[1]-a[1],q[2]-a[2]],l=Math.hypot(...d),ex=l-.575*sk.s;if(ex>0)for(let j=0;j<3;j++)Pw[j]-=d[j]/l*ex*.7}
  const dr=T.drape?1:0;for(const i of[1,0]){const k=(i?s.kr:s.kl)*(T.main===i?1-s.rg:1);const g=at(i?s.r:s.l);if(k>.01){if(dr){const a=[g[0]+f[0]*.02,g[1]+.035,g[2]+f[1]*.02];const o=i?-1:1;sk.ik(...(i?[B.uR,B.lR,B.hR]:[B.uL,B.lL,B.hL]),a,k,[side[0]*o*.5+f[0]*.25,-1,side[2]*o*.5+f[1]*.25]);const c=i?B.hR:B.hL;const fl=nz([side[0]*o*.55+f[0]*.55,-.62,side[2]*o*.55+f[1]*.55]),z=nz(cr(fl,[0,1,0]));const x=i?fl.map(v=>-v):fl,zz=nz(cr(x,cr(z,x)));sk.set(c,basis(x,cr(zz,x),zz),k*.9)}else grip(sk,i,g,ax,k,pole(i))}}
  if(s.kf>.01){const g=toW(s.lh);grip(sk,0,g,null,s.kf*.95,[side[0]*.6-f[0]*.1,-.8,side[2]*.6-f[1]*.1]);if(T.palm||s.kf<.99){const u=[0,1,0],x=nz([side[0]*.15+f[0]*.35,.92,side[2]*.15+f[1]*.35]),y=nz([-f[0],.25,-f[1]]),z=nz(cr(x,y));sk.set(B.hL,basis(x,cr(z,x),z),s.kf*.9)}}
  this.wp={P:Pw,Q:Qw,ax,at}}
};
function slerp(a,b,k){let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=d<0?-1:1;d=Math.min(1,ab(d));const th=Math.acos(d);let u=1-k,v=k;if(th>.01){const q=Math.sin(th);u=Math.sin((1-k)*th)/q;v=Math.sin(k*th)/q}let l=0;for(let i=0;i<4;i++){a[i]=a[i]*u+b[i]*v*s;l+=a[i]*a[i]}l=Math.sqrt(l);for(let i=0;i<4;i++)a[i]/=l}
// ================================================================== the chain itself: fourteen links that swing, drag and crack
export class Chain{constructor(n=15,l=.102){this.n=n;this.l=l;this.p=null;this.o=null;this.tip=[0,0,0];this.v=0}
 step(h,d,dt,ph,P,k){const n=this.n;if(!this.p||Math.hypot(this.p[0][0]-h[0],this.p[0][1]-h[1],this.p[0][2]-h[2])>2.5){this.p=Array.from({length:n},(_,i)=>[h[0],h[1]-i*this.l*.6,h[2]+i*.01]);this.o=this.p.map(v=>v.slice())}const N=Math.max(1,Math.min(6,Math.ceil(dt/.006))),q=dt/N,p=this.p,o=this.o,t0=p[n-1].slice();for(let s=0;s<N;s++){for(let i=1;i<n;i++){const w=i===n-1?.9975:.985;for(let j=0;j<3;j++){const v=(p[i][j]-o[i][j])*w;o[i][j]=p[i][j];p[i][j]+=v-(j===1?13*q*q:0)}if(k)for(let j=0;j<3;j++)p[i][j]+=(k.to[j]-p[i][j])*k.k*q*(i/n)}
   for(let c=0;c<7;c++){for(let j=0;j<3;j++){p[0][j]=h[j];p[1][j]=mix(p[1][j],h[j]+d[j]*this.l,.5)}for(let i=1;i<n;i++){const a=p[i-1],b=p[i],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],L=Math.hypot(x,y,z)||1e-4;if(L<=this.l)continue;const e=(L-this.l)/L,wa=i===1?0:i===n-1?.86:.5,wb=i===1?1:i===n-1?.14:.5;a[0]+=x*e*wa;a[1]+=y*e*wa;a[2]+=z*e*wa;b[0]-=x*e*wb;b[1]-=y*e*wb;b[2]-=z*e*wb}}const g=P[1]+.03;for(let i=1;i<n;i++){if(p[i][1]<g){p[i][1]=g;for(const j of[0,2])o[i][j]=mix(o[i][j],p[i][j],.35)}}}this.tip=p[n-1];this.v=Math.hypot(this.tip[0]-t0[0],this.tip[1]-t0[1],this.tip[2]-t0[2])/Math.max(dt,.004)}
 draw(g,arc){const p=this.p;if(!p)return;for(let i=1;i<this.n;i++){const a=p[i-1],b=p[i],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d);if(L<1e-4)continue;const q=qm(arc([0,1,0],d),qa(0,1,0,i&1?PI/2:0)),m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];for(const s of[1,-1]){const o=qv(q,s*.013,0,0);g.dbox([m[0]+o[0],m[1]+o[1],m[2]+o[2]],[.0042,L/2+.004,.0042],q,[.36,.36,.38],8,.6)}for(const s of[1,-1]){const o=qv(q,0,s*(L/2),0);g.dbox([m[0]+o[0],m[1]+o[1],m[2]+o[2]],[.015,.0042,.0042],q,[.30,.30,.32],8,.6)}}
  const a=p[this.n-2],b=p[this.n-1],q=arc([0,1,0],[a[0]-b[0],a[1]-b[1],a[2]-b[2]]);const at=(y)=>{const o=qv(q,0,y,0);return[b[0]+o[0],b[1]+o[1],b[2]+o[2]]};for(const e of[0,PI/4]){const r=qm(q,qa(0,1,0,e));g.dbox(at(-.02),[.045,.052,.045],r,[.30,.27,.24],8,.6);g.dbox(at(-.02),[.050,.012,.050],r,[.66,.48,.20],8,.6);g.dbox(at(.042),[.022,.016,.022],r,[.66,.48,.20],8,.6);g.dbox(at(-.080),[.024,.014,.024],r,[.66,.48,.20],8,.6)}}}
