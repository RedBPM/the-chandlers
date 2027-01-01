// The climbing yard: one of everything he might have to climb, close together round a courtyard.
import {M} from './build.js';import {PI,S,C,qa} from './util.js';
const X=-30,Z=50,hx=h=>[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];
const STONE={wallM:M.stone,wallM0:M.stone,wall:hx('938771'),gable:hx('938771'),gableM:M.stone,wall0:null,timber:0,smooth:0},PL={wallM:M.plaster,timber:0,smooth:0,wall0:null,wallM0:M.plaster,wall:hx('c2ab86')};
export const YARD=[
 // north side, facing the court
 {x:X-15,z:Z-15,yaw:0,w:7.2,d:7.6,k:'north',ty:'std',e:{t:'std',fl:[3.0,2.7,2.6]},st:{timber:true,t0:true,jet:true,jetD:.42,smooth:0,shut:hx('46524d'),wall:hx('c9b48c')},rk:{k:'steep',p:.95}},
 {x:X-4.2,z:Z-15,yaw:0,w:8.0,d:7.6,k:'north',ty:'std',e:{t:'std',fl:[3.1,2.8,2.6]},st:{...STONE,jet:0,shut:null},rk:{k:'flat',f:'plain',p:0}},
 {x:X+6.6,z:Z-15,yaw:0,w:7.4,d:7.6,k:'market',ty:'std',e:{t:'std',fl:[3.0,2.7]},st:{...PL,jet:0,shut:hx('573a34')},rk:{k:'low',p:.34}},
 {x:X+17.4,z:Z-15,yaw:0,w:8.4,d:7.4,k:'north',ty:'arcade',e:{t:'arcade',fl:[3.2,2.8]},st:{...PL,wall:hx('a89a80'),jet:0,shut:null},rk:{k:'hip',p:.36,hp:1.2}},
 // south side
 {x:X+14,z:Z+15,yaw:PI,w:7.0,d:7.0,k:'slum',ty:'std',e:{t:'std',fl:[2.98,2.6]},st:{timber:true,t0:true,jet:true,jetD:.5,smooth:0,shut:null},rk:{k:'steep',p:.92}},
 {x:X+3.4,z:Z+15,yaw:PI,w:8.4,d:7.4,k:'market',ty:'gallery',e:{t:'gallery',fl:[3.0,2.7,2.7]},st:{...PL,wall:hx('b08a62'),jet:0,shut:hx('4a5043')},rk:{k:'low',p:.3}},
 {x:X-7.2,z:Z+15,yaw:PI,w:6.4,d:8.4,k:'craft',ty:'gable',e:{t:'std',fl:[3.1,2.8,2.7,2.5]},st:{...STONE,wall:hx('86604f'),gable:hx('86604f'),gab:1,crow:1,jet:0,shut:hx('4a3a28')},rk:{k:'steep',p:.98}},
 {x:X-17.4,z:Z+15,yaw:PI,w:8.0,d:7.2,k:'rich',ty:'flat',e:{t:'std',fl:[3.1,2.8]},st:{...PL,wall:hx('d6c8ac'),jet:0,smooth:0,shut:null},rk:{k:'flat',f:'room',p:0}},
 // the towers, one at each end, and a long hall
 {x:X+30,z:Z-6,yaw:-PI/2,w:6.4,d:6.4,k:'north',ty:'tower',tower:16,tk:'battl',st:{}},
 {x:X+30,z:Z+7,yaw:-PI/2,w:5.8,d:5.8,k:'north',ty:'tower',tower:18,tk:'roof',st:{}},
 {x:X-31,z:Z+1,yaw:PI/2,w:15,d:9,k:'north',ty:'great',g:'hall',st:{}}];
export function yardBits(Y,r,hgt){const y=(x,z)=>hgt(x,z),at=(x,z,a=0)=>Y.fr(x,y(x,z),z,a),c=[.58,.53,.45];
 // low walls to vault, one after another, each a little higher
 [[-8,.62,.22],[-3,.95,.26],[2,1.25,.30]].forEach(([u,h,t])=>{const f=at(X+u,Z-1,PI/2);Y.B(f,0,h/2,0,2.4,h/2,t,Y.v(c,.04),M.stone,2,{c:'low'});Y.B(f,0,h+.04,0,2.46,.05,t+.05,Y.v(c.map(v=>v*1.1),.04),M.stone,1,{c:'low'});for(const s of[1,-1])Y.L(f,-2.3,h+.09,s*(t+.05),2.3,h+.09,s*(t+.05),'top',0,s)});
 // crates to step up, a beam to balance along
 {const f=at(X-16,Z+2,.2);for(const[a,b,v,h]of[[0,0,0,.5],[1.05,0,.05,.5],[2.1,0,0,.5],[1.05,1,.05,.5],[2.1,1,0,.5],[2.1,2,.02,.45]])Y.crate(f,a,b,v,h);Y.barrel(f,-.9,0,.1)}
 {const a=at(X+11,Z-3),b=at(X+19,Z-3);for(const f of[a,b]){Y.B(f,0,1.1,0,.30,1.1,.30,Y.v(c,.04),M.stone,2,{c:'prop'});Y.B(f,0,2.22,0,.38,.06,.38,Y.v(c.map(v=>v*1.1)),M.stone,1,{c:'plat'});for(let i=0;i<4;i++){const g=Y.sub(f,S(i*PI/2)*.38,0,C(i*PI/2)*.38,i*PI/2);Y.L(g,-.34,2.28,.0,.34,2.28,.0,'top')}}const f=at(X+15,Z-3);Y.B(f,0,2.36,0,4.2,.10,.11,Y.v([.34,.24,.15]),M.wood,2,{c:'beam'});Y.beams.push({a:Y.at(f,-4,2.46,0),b:Y.at(f,4,2.46,0),k:'beam'});Y.crate(at(X+10.2,Z-2.4,.1),0,0,0,.55)}
 // something soft to land in
 Y.haypile(at(X+24.6,Z-6),1.1);Y.haypile(at(X+24.8,Z+7),1.1);Y.haypile(at(X-10,Z-9.5),1);Y.haypile(at(X+8.6,Z+9.6),1);
 for(const[u,v]of[[-22,-9],[22,-11],[-22,11],[21,11.5]])Y.post(at(X+u,Z+v,0));for(const[u,v,k,s]of[[-25,-14,'oak',1],[38,14,'oak',1.1],[38,-16,'aut',1],[-38,16,'cyp',1]])Y.tree(X+u,y(X+u,Z+v),Z+v,k,s)}
