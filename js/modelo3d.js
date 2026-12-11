/* NoisyLight · modelo 3D do semáforo (mesma modelagem da apresentação) */
(function(){
"use strict";
/* #modelo3d = modelo da abertura; [data-tour3d] = closes guiados pela rolagem (host.nl = {pos,alvo,fov,sinal}) */
const hosts=document.querySelectorAll('#modelo3d,[data-tour3d]');
if(!hosts.length||!window.THREE)return;
hosts.forEach(iniciar);
function iniciar(host){
const tour=host.hasAttribute('data-tour3d')?(host.nl=host.nl||{pos:[1500,900,3200],alvo:[150,650,0],fov:30,sinal:null}):null;
try{
const $=s=>document.querySelector(s);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const BAR=58;

/* =========================================================
   CENA — unidades em mm, Y para cima, frente do semáforo = +Z
   Topo da base de madeira = y 0 · altura total = 1300
   ========================================================= */
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.shadowMap.enabled=false; // sem sombras projetadas
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.05;
renderer.sortObjects=true;
host.appendChild(renderer.domElement);

const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(30,1,10,30000);
scene.add(new THREE.HemisphereLight(0xfffaf0,0xc9b99a,0.6));
const key=new THREE.DirectionalLight(0xfff6ea,1.25);
/* luz principal vindo da esquerda e um pouco da frente: a sombra do poste cai ao longo da base de madeira */
key.position.set(-1700,3000,650); key.target.position.set(250,0,0); scene.add(key.target);
key.castShadow=false; key.shadow.mapSize.set(2048,2048);
Object.assign(key.shadow.camera,{left:-1400,right:1400,top:1400,bottom:-1400,near:500,far:7000});
key.shadow.bias=-0.0003; key.shadow.normalBias=1.5; key.shadow.radius=3; scene.add(key);
const rim=new THREE.DirectionalLight(0xffffff,0.9); rim.position.set(-2200,1400,-1600); scene.add(rim);
const fill=new THREE.DirectionalLight(0xfff0dc,0.35); fill.position.set(-1600,500,2200); scene.add(fill);
/* sem chão: a sombra só aparece em cima da base de madeira, que é a única superfície da cena */
const root=new THREE.Group(); scene.add(root);

/* ---------- materiais ---------- */
const M={
  black:new THREE.MeshStandardMaterial({color:0x0c0c0d,roughness:.34,metalness:.05}),
  shell:new THREE.MeshStandardMaterial({color:0x0c0c0d,roughness:.34,metalness:.05,transparent:true}),
  edge:new THREE.LineBasicMaterial({color:0x1a2447,transparent:true,opacity:0}),
  wood:new THREE.MeshStandardMaterial({color:0x7a6046,roughness:.85}),
  white:new THREE.MeshStandardMaterial({color:0xf3f2ee,roughness:.28}),
  hole:new THREE.MeshBasicMaterial({color:0x050505}),
  tab:new THREE.MeshStandardMaterial({color:0x26262a,roughness:.5}),
  braille:new THREE.MeshStandardMaterial({color:0xede1cb,roughness:.4}),
  redPaint:new THREE.MeshStandardMaterial({color:0xa82a20,roughness:.45}),
  greenPaint:new THREE.MeshStandardMaterial({color:0x1b7c40,roughness:.45}),
  ledR:new THREE.MeshBasicMaterial({color:0x2a0907,toneMapped:false}),
  ledG:new THREE.MeshBasicMaterial({color:0x06200f,toneMapped:false}),
  strip:new THREE.MeshBasicMaterial({color:0x222222,toneMapped:false}),
  slabR:new THREE.MeshBasicMaterial({color:0x330a08,toneMapped:false,transparent:true,opacity:.9}),
  slabG:new THREE.MeshBasicMaterial({color:0x06200f,toneMapped:false,transparent:true,opacity:.9}),
  pcb:new THREE.MeshStandardMaterial({color:0x10808c,roughness:.5}),
  metal:new THREE.MeshStandardMaterial({color:0xc9ccd2,roughness:.3,metalness:.8}),
  part:new THREE.MeshStandardMaterial({color:0x202226,roughness:.6}),
  wire:new THREE.MeshStandardMaterial({color:0xd6793e,roughness:.5}),
  pulse:new THREE.MeshBasicMaterial({color:0xffe2a8,toneMapped:false}),
  cut:new THREE.MeshBasicMaterial({color:0x3a2a20,side:THREE.DoubleSide}),
};
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
function mesh(geo,mat,x,y,z,parent){
  const m=new THREE.Mesh(geo,mat); m.position.set(x||0,y||0,z||0);
  m.castShadow=true; m.receiveShadow=true; (parent||root).add(m); return m;
}
function shell(geo,x,y,z,parent){
  const m=mesh(geo,M.shell,x,y,z,parent);
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo,20),M.edge));
  return m;
}
const anchors={};
function anchor(name,parent,x,y,z){const o=new THREE.Object3D();o.position.set(x,y,z);parent.add(o);anchors[name]=o;}
function glowTex(){
  const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d");
  const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.35,"rgba(255,255,255,.35)");g.addColorStop(1,"rgba(255,255,255,0)");
  x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);
}
const GT=glowTex();

/* ---------- base de madeira + canaleta (medidas provisórias) ---------- */
mesh(box(1100,25,400),M.wood,300,-12.5,0);
mesh(box(600,4,34),M.black,520,-1.8,0);          // canaleta embutida, rente ao tampo da base
const strip=mesh(box(588,1,14),M.strip,520,0.5,0); strip.castShadow=false;
anchor("board",root,-120,0,190);
anchor("canaleta",root,560,1,17);

/* ---------- base do cano: 8 aletas + 2 anéis ---------- */
(function(){
  const P=[[50,0],[156,0],[156,8],[138,18],[112,40],[92,72],[78,110],[68,150],[62,176],[60,180],[50,180]];
  const s=new THREE.Shape(); s.moveTo(P[0][0],P[0][1]); P.slice(1).forEach(p=>s.lineTo(p[0],p[1]));
  const h=new THREE.Path(); h.moveTo(64,16); h.lineTo(122,16); h.lineTo(86,68); h.lineTo(72,108); h.lineTo(64,16); s.holes.push(h);
  const g=new THREE.ExtrudeGeometry(s,{depth:3,bevelEnabled:false}); g.translate(0,0,-1.5);
  for(let k=0;k<8;k++){const m=mesh(g,M.black);m.rotation.y=Math.PI/8+k*Math.PI/4;}
  mesh(new THREE.CylinderGeometry(70,70,6,48),M.black,0,3,0);
  mesh(new THREE.CylinderGeometry(64,64,8,48),M.black,0,176,0);
  anchor("fin",root,92.4,45,38.3);
})();

/* ---------- corpo: cano de PVC Ø100 ---------- */
shell(new THREE.CylinderGeometry(50,50,1005,64,1,true),0,502.5,0).material=M.shell;
anchor("pipe",root,50,330,0);

/* ---------- colar ---------- */
(function(){
  const c=shell(new THREE.CylinderGeometry(58,58,36,16),0,985,0); c.rotation.y=Math.PI/16;
  [966.5,1003.5].forEach(y=>{const p=shell(new THREE.CylinderGeometry(63,63,3,16),0,y,0);p.rotation.y=Math.PI/16;});
  anchor("collar",root,62,985,0);
})();

/* ---------- pescoço de 16 lados ---------- */
function polyPlate(r,holeR,t){
  const s=new THREE.Shape();
  for(let i=0;i<16;i++){const a=i*Math.PI/8;const x=r*Math.cos(a),y=r*Math.sin(a);i?s.lineTo(x,y):s.moveTo(x,y);}
  if(holeR){const h=new THREE.Path();h.absarc(0,0,holeR,0,Math.PI*2,true);s.holes.push(h);}
  const g=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:32}); g.rotateX(-Math.PI/2); return g;
}
(function(){
  shell(polyPlate(43.8,20,3),0,1005,0);
  const sl=shell(new THREE.CylinderGeometry(40.8,40.8,39,16,1,true),0,1027.5,0); sl.rotation.y=Math.PI/16;
  shell(polyPlate(43.8,20,3),0,1047,0);
  for(let k=0;k<16;k++){const a=k*Math.PI/8;const t=mesh(box(8,6,3),M.black,38.5*Math.sin(a),1053,38.5*Math.cos(a));t.rotation.y=a;}
  anchor("neck",root,41,1027,0);
  anchor("hole",root,-14,1050,6);
})();

/* ---------- cabeça ---------- */
const headG=new THREE.Group(); headG.position.y=1050; root.add(headG);
const HW=130,HH=250,HD=120,T=3;
const faces={};
/* chapa de MDF com encaixe de dentes (box joint): A×B, dentes de ~15 mm
   own = [baixo, direita, cima, esquerda]: true = esta chapa fica com os dentes das pontas */
function nSeg(L){const k=(L-2*T)/15;return 2*Math.max(1,Math.round((k-1)/2))+1;}
function fingerPlate(A,B,own,holes){
  const xs=[0,T],ys=[0,T],nx=nSeg(A),ny=nSeg(B),sx=(A-2*T)/nx,sy=(B-2*T)/ny;
  for(let i=1;i<nx;i++)xs.push(T+i*sx); xs.push(A-T,A);
  for(let j=1;j<ny;j++)ys.push(T+j*sy); ys.push(B-T,B);
  const NX=xs.length-1,NY=ys.length-1;
  const filled=(i,j)=>{
    if(i<0||j<0||i>=NX||j>=NY)return false;
    const inX=i>0&&i<NX-1,inY=j>0&&j<NY-1;
    if(inX&&inY)return true;
    if(!inX&&!inY)return (j===0?own[0]:own[2])&&(i===0?own[3]:own[1]);
    if(!inY)return ((i-1)%2===0)===(j===0?own[0]:own[2]);
    return ((j-1)%2===0)===(i===0?own[3]:own[1]);
  };
  const E=new Map(),K=(i,j)=>i+","+j;
  for(let i=0;i<NX;i++)for(let j=0;j<NY;j++){
    if(!filled(i,j))continue;
    if(!filled(i,j-1))E.set(K(i,j),[i+1,j]);
    if(!filled(i+1,j))E.set(K(i+1,j),[i+1,j+1]);
    if(!filled(i,j+1))E.set(K(i+1,j+1),[i,j+1]);
    if(!filled(i-1,j))E.set(K(i,j+1),[i,j]);
  }
  const st=E.keys().next().value; let c=st,g=0; const sh=new THREE.Shape();
  do{const [i,j]=c.split(",").map(Number);g?sh.lineTo(xs[i]-A/2,ys[j]-B/2):sh.moveTo(xs[i]-A/2,ys[j]-B/2);c=K(...E.get(c));g++;}while(c!==st&&g<5000);
  (holes||[]).forEach(h=>sh.holes.push(h));
  const geo=new THREE.ExtrudeGeometry(sh,{depth:T,bevelEnabled:false,curveSegments:32}); geo.translate(0,0,-T/2); return geo;
}
function face(name,geo,p,n,rot){
  const g=new THREE.Group(); g.position.set(p[0],p[1],p[2]); g.userData={base:V(p[0],p[1],p[2]),n:V(n[0],n[1],n[2])};
  headG.add(g); const m=shell(geo,0,0,0,g); if(rot)m.rotation.set(rot[0],rot[1],rot[2]); faces[name]=g; return g;
}
function baseHoles(){
  const hs=[]; const h=new THREE.Path();h.absarc(0,0,20,0,Math.PI*2,true);hs.push(h);
  for(let k=0;k<16;k++){            // 16 fendas para as abas das ripas do pescoço
    const a=k*Math.PI/8,cx=38.5*Math.sin(a),cy=38.5*Math.cos(a),tx=Math.cos(a),ty=-Math.sin(a),rx=Math.sin(a),ry=Math.cos(a);
    const P=[[-4,-1.6],[4,-1.6],[4,1.6],[-4,1.6]].map(([u,v])=>[cx+u*tx+v*rx,cy+u*ty+v*ry]);
    const q=new THREE.Path();q.moveTo(...P[0]);P.slice(1).forEach(pt=>q.lineTo(...pt));q.lineTo(...P[0]);hs.push(q);
  }
  return hs;
}
const Y=true,N=false;
const fFront=face("front",fingerPlate(HW,HH,[Y,Y,Y,Y]),[0,HH/2,HD/2-T/2],[0,0,1]);
const fBack =face("back", fingerPlate(HW,HH,[Y,Y,Y,Y]),[0,HH/2,-HD/2+T/2],[0,0,-1]);
const fR    =face("right",fingerPlate(HD,HH,[N,N,N,N]),[HW/2-T/2,HH/2,0],[1,0,0],[0,-Math.PI/2,0]);
const fL    =face("left", fingerPlate(HD,HH,[N,N,N,N]),[-HW/2+T/2,HH/2,0],[-1,0,0],[0,-Math.PI/2,0]);
face("top",  fingerPlate(HW,HD,[N,Y,N,Y]),[0,HH-T/2,0],[0,1,0],[-Math.PI/2,0,0]);
const fBot  =face("bottom",fingerPlate(HW,HD,[N,Y,N,Y],baseHoles()),[0,T/2,0],[0,-1,0],[-Math.PI/2,0,0]);
anchor("faceFront",fFront,-30,100,2);
anchor("faceSide",fR,2,60,-20);
anchor("faceBack",fBack,-40,40,-2);
anchor("faceBottom",fBot,40,-1,30);
anchor("headFront",fFront,52,104,2);



/* sinais: mão (vermelho) em cima, pessoa (verde) embaixo */
const MAO=["....#.......","..#.#.#.....","..#.#.#.#...","..#.#.#.#...","..#.#.#.#...","..#######.#.",
           "..#######.#.","..#########.","..########..","...#######..","...######...","...######..."];
const PESSOA=["......##....","......##....","............",".....###....","....######..","...#.###..#.",
              "..#..###....",".....###....","....##.##...","...##...##..",".###.....#..",".........##."];
const signals=[];
function signal(cy,pattern,paint,led,col,name){
  const ly=cy-HH/2, z0=T/2;
  mesh(new THREE.PlaneGeometry(66,66),paint,0,ly,z0+.15,fFront).castShadow=false;
  const hg=new THREE.PlaneGeometry(3.5,3.5);
  pattern.forEach((row,r)=>[...row].forEach((ch,c)=>{
    if(ch!=="#")return;
    const m=new THREE.Mesh(hg,led); m.position.set((c-5.5)*5,ly+(5.5-r)*5,z0+.3); fFront.add(m);
  }));
  const fz=z0+1.5;
  mesh(box(76,10,3),M.black,0,ly+38,fz,fFront); mesh(box(76,10,3),M.black,0,ly-38,fz,fFront);
  mesh(box(5,66,3),M.black,-35.5,ly,fz,fFront); mesh(box(5,66,3),M.black,35.5,ly,fz,fFront);
  const pala=mesh(box(84,3,30),M.black,0,ly+44.5,z0+18,fFront); pala.rotation.x=.12;
  const ts=new THREE.Shape(); ts.moveTo(0,0);ts.lineTo(30,0);ts.lineTo(0,-44);ts.lineTo(0,0);
  const tg=new THREE.ExtrudeGeometry(ts,{depth:3,bevelEnabled:false});
  [43.5,-40.5].forEach(x=>{const a=mesh(tg,M.black,x,ly+43,z0+3,fFront);a.rotation.y=-Math.PI/2;});
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:GT,color:col,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
  sp.scale.set(130,130,1); sp.position.set(0,ly,z0+8); fFront.add(sp);
  const pl=new THREE.PointLight(col,0,420,2); pl.position.set(0,ly,z0+60); fFront.add(pl);
  anchor(name,fFront,38,ly+8,z0+3);
  return {led,sp,pl};
}
signals.push(signal(165,MAO,M.redPaint,M.ledR,0xff4030,"mao"));
signals.push(signal(70,PESSOA,M.greenPaint,M.ledG,0x40ff80,"pessoa"));
anchor("pala",fFront,-42,165-HH/2+44,T/2+20);
anchor("leds",fFront,-30,70-HH/2-10,T/2+.5);

/* ---------- caixa do botão (módulo de voz) — no meio do corpo ---------- */
const BH=300, BOXY=422;
const bb=new THREE.Group(); bb.position.y=BOXY; root.add(bb);
(function(){
  [48.5,-48.5].forEach(x=>shell(box(3,BH,70),x,BH/2,47,bb));
  shell(box(94,3,70),0,1.5,47,bb);
  [60,150,240].forEach(y=>[50.3,-50.3].forEach(x=>mesh(box(1.2,16,3),M.tab,x,y,70,bb)));
  [-30,30].forEach(x=>mesh(box(10,1.2,3),M.tab,x,BH+5.6,40,bb));
  shell(box(94,BH-24,3),0,(BH-24)/2,70,bb);
  const cov=mesh(box(108,6,104),M.black,0,BH+2,50,bb); cov.rotation.x=.1;
  const hg=new THREE.CircleGeometry(1.75,12);
  for(let q=-3;q<=3;q++)for(let r=-3;r<=3;r++){
    if(Math.abs(q+r)>3)continue;
    const m=new THREE.Mesh(hg,M.hole); m.position.set(7*(q+r/2),BH-60+7*r*Math.sqrt(3)/2,71.6); bb.add(m);
  }
  mesh(box(54,80,3),M.black,0,95,73,bb);
  const bz=mesh(new THREE.CylinderGeometry(15,15,4,40),M.black,0,95,76.5,bb); bz.rotation.x=Math.PI/2;
  const cap=mesh(new THREE.CylinderGeometry(12,12,8,40),M.white,0,95,80,bb); cap.rotation.x=Math.PI/2;
  bb.userData.cap=cap;
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:GT,color:0xffffff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
  halo.scale.set(70,70,1); halo.position.set(0,95,86); bb.add(halo); bb.userData.halo=halo;
  // braille em relevo na moldura, abaixo do botão: "aperte" (cela 6 mm, pontos a 2,5 mm)
  const BR={a:[1],p:[1,2,3,4],e:[1,5],r:[1,2,3,5],t:[2,3,4,5]}, word="aperte", dg=new THREE.SphereGeometry(.85,12,8);
  [...word].forEach((ch,k)=>{const x0=(k-(word.length-1)/2)*6;
    BR[ch].forEach(d=>{const col=d<=3?0:1,row=(d-1)%3;const m=new THREE.Mesh(dg,M.braille);m.position.set(x0+(col-.5)*2.5,66+(1-row)*2.5,74.6);m.scale.z=.6;bb.add(m);});});
  anchor("braille",bb,-16,66,75);
  anchor("box",bb,50,170,82);
  anchor("botao",bb,14,95,84);
  anchor("som",bb,22,BH-60,72);
  anchor("beiral",bb,-54,BH+4,96);
  anchor("arco",bb,-50,150,20);
})();

/* =========================================================
   INTERIOR — circuito (posições ilustrativas)
   ========================================================= */
const inner=[], ledGlow={};          // grupos que só aparecem na vista por dentro
function innerGroup(parent){const g=new THREE.Group();parent.add(g);g.visible=false;inner.push(g);return g;}
const hIn=innerGroup(headG), bIn=innerGroup(bb), rIn=innerGroup(root);

// Arduino Uno (68,6 × 53,4 mm) colado na lateral esquerda
(function(){
  const g=new THREE.Group(); g.position.set(-(HW/2-T)+0.9,82,-8); g.rotation.y=Math.PI/2; hIn.add(g);
  mesh(box(68.6,53.4,1.6),M.pcb,0,0,0,g);
  mesh(box(16,12,11),M.metal,-27,12,6.3,g);
  mesh(box(14,9,11),M.part,-28,-14,6.3,g);
  mesh(box(35,7,4),M.part,8,-10,2.8,g);
  mesh(box(48,2.6,8.5),M.part,8,24,5,g);
  mesh(box(40,2.6,8.5),M.part,10,-24,5,g);
  anchor("arduino",g,0,0,6);
})();
// protoboard colada na lateral direita
(function(){
  const c=document.createElement("canvas");c.width=328;c.height=220;const x=c.getContext("2d");
  x.fillStyle="#efece4";x.fillRect(0,0,328,220);
  x.fillStyle="#d14b3a";x.fillRect(8,10,312,2);x.fillStyle="#3a62b0";x.fillRect(8,28,312,2);
  x.fillStyle="#d14b3a";x.fillRect(8,190,312,2);x.fillStyle="#3a62b0";x.fillRect(8,208,312,2);
  x.fillStyle="#6d6a62";
  for(let i=0;i<30;i++){for(const yy of [17,22,197,202])x.fillRect(14+i*10.3,yy,3,3);
    for(let j=0;j<5;j++){x.fillRect(14+i*10.3,48+j*12,3,3);x.fillRect(14+i*10.3,118+j*12,3,3);}}
  x.fillStyle="#dcd8cd";x.fillRect(0,106,328,8);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
  const g=new THREE.Group(); g.position.set((HW/2-T)-4.9,182,-5); g.rotation.y=-Math.PI/2; hIn.add(g);
  mesh(box(82,55,9.5),new THREE.MeshStandardMaterial({color:0xefece4,roughness:.7}),0,0,0,g);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(82,55),new THREE.MeshStandardMaterial({map:t,roughness:.7}));f.position.z=4.8;g.add(f);
  anchor("protoboard",g,0,8,5);
})();
// um LED grande atrás de cada grade, apontado para o símbolo
[[165,M.slabR,0xff4030],[70,M.slabG,0x40ff80]].forEach(([y,m,col])=>{
  const z=HD/2-T-20;
  const b=mesh(new THREE.CylinderGeometry(5,5,9,24),m,0,y,z,hIn); b.rotation.x=Math.PI/2; b.castShadow=false;
  const d=mesh(new THREE.SphereGeometry(5,24,12,0,Math.PI*2,0,Math.PI/2),m,0,y,z+4.5,hIn); d.rotation.x=Math.PI/2; d.castShadow=false;
  [-2,2].forEach(x=>mesh(new THREE.CylinderGeometry(.4,.4,10,6),M.metal,x,y,z-9,hIn).rotation.x=Math.PI/2);
  const g=new THREE.Sprite(new THREE.SpriteMaterial({map:GT,color:col,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
  g.scale.set(60,60,1); g.position.set(0,y,z+8); hIn.add(g); (m===M.slabR?ledGlow.r=g:ledGlow.g=g);
});
anchor("ledsIn",hIn,6,165,HD/2-T-16);

// alto-falante 40 mm e corpo do botão arcade, dentro da caixa
(function(){
  const sp=mesh(new THREE.CylinderGeometry(20,20,14,40),M.part,0,BH-60,62,bIn); sp.rotation.x=Math.PI/2;
  const cone=mesh(new THREE.CylinderGeometry(15,9,2,40),new THREE.MeshStandardMaterial({color:0x4a4c52,roughness:.8}),0,BH-60,69.5,bIn); cone.rotation.x=Math.PI/2;
  const bt=mesh(new THREE.CylinderGeometry(11,11,18,32),M.white,0,95,60,bIn); bt.rotation.x=Math.PI/2;
  mesh(box(14,10,12),M.part,0,95,46,bIn);
  const df=new THREE.Group(); df.position.set(-45.6,BH-125,58); df.rotation.y=Math.PI/2; bIn.add(df);
  mesh(box(20,20,1.6),new THREE.MeshStandardMaterial({color:0x1d4f9a,roughness:.5}),0,0,0,df);
  mesh(box(12,2,2.5),M.metal,0,9,2,df);
  mesh(box(8,8,2),M.part,2,-3,1.8,df);
  anchor("dfplayer",df,0,0,2);
  anchor("speaker",bIn,20,BH-60,62);
  anchor("buttonIn",bIn,12,95,52);
})();

// 2 recortes no cano, atrás da caixa (previstos)
[[BOXY+BH-60],[BOXY+95]].forEach(([y])=>{
  const c=new THREE.Mesh(new THREE.CylinderGeometry(50.6,50.6,22,24,1,true,-0.27,0.54),M.cut); c.position.y=y; rIn.add(c);
});
anchor("cut",rIn,-14,BOXY+BH-60,50);


/* ---------- visualizador do site: girar, sinal alternando ---------- */
const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
const alvo=V(80,700,0); let az=-0.55, el=0.1, dist=3150, vel=0, arrasto=null, ocioso=0;
const tv=tour?{pos:V(...tour.pos),alvo:V(...tour.alvo),fov:tour.fov}:null; /* câmera atual do tour, segue o alvo com suavidade */
function camTour(dt){const k=(reduz||dt<0)?1:1-Math.exp(-dt*3.2);
  tv.pos.lerp(V(...tour.pos),k);tv.alvo.lerp(V(...tour.alvo),k);const f=tv.fov+(tour.fov-tv.fov)*k;
  if(Math.abs(f-camera.fov)>.01){tv.fov=f;camera.fov=f;camera.updateProjectionMatrix();}
  camera.position.copy(tv.pos);camera.lookAt(tv.alvo);}
function cam(){camera.position.set(alvo.x+dist*Math.sin(az)*Math.cos(el),alvo.y+dist*Math.sin(el),alvo.z+dist*Math.cos(az)*Math.cos(el));camera.lookAt(alvo);}
function tam(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.aspect=w/h;
  dist=(w/h<.72)?3400:3150;if(tour)camera.fov=tv.fov;else if(window.nlClose)camera.fov=window.nlClose.fov;camera.updateProjectionMatrix();}
/* window.nlClose = {pos:[x,y,z], alvo:[x,y,z], fov}: câmera fixa em close, sem girar */
function camClose(){const c=window.nlClose;camera.position.set(c.pos[0],c.pos[1],c.pos[2]);camera.lookAt(c.alvo[0],c.alvo[1],c.alvo[2]);}
if('ResizeObserver' in window)new ResizeObserver(tam).observe(host);else addEventListener('resize',tam);tam();
const cv=renderer.domElement;cv.style.touchAction='pan-y';cv.tabIndex=0;cv.setAttribute('role','img');
cv.setAttribute('aria-label','Modelo 3D do semáforo NoisyLight: poste preto sobre base de madeira, cabeça com a mão vermelha e o pedestre verde, e a caixa do botão no meio do poste. Use as setas para girar.');
if(tour){cv.tabIndex=-1;cv.setAttribute('aria-hidden','true');cv.removeAttribute('role');host.style.cursor='default';}
else if(window.nlClose){cv.tabIndex=-1;cv.setAttribute('aria-label','Close do protótipo do semáforo NoisyLight: a cabeça com a mão vermelha e o pedestre verde, e a caixa do botão no poste.');}
if(!tour)cv.addEventListener('pointerdown',e=>{arrasto={x:e.clientX,y:e.clientY,az,el};cv.setPointerCapture(e.pointerId);host.classList.add('girando');});
cv.addEventListener('pointermove',e=>{if(!arrasto)return;az=arrasto.az-(e.clientX-arrasto.x)*.008;el=Math.max(-.05,Math.min(.6,arrasto.el+(e.clientY-arrasto.y)*.004));ocioso=0;});
const solta=()=>{arrasto=null;host.classList.remove('girando');};
cv.addEventListener('pointerup',solta);cv.addEventListener('pointercancel',solta);
if(!tour)cv.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){az+=.25;e.preventDefault();}if(e.key==='ArrowRight'){az-=.25;e.preventDefault();}
  if(e.key==='ArrowUp'){el=Math.min(.6,el+.08);e.preventDefault();}if(e.key==='ArrowDown'){el=Math.max(-.05,el-.08);e.preventDefault();}ocioso=0;});
let visivel=true;
if('IntersectionObserver' in window)new IntersectionObserver(es=>{visivel=es[0].isIntersecting;if(visivel)requestAnimationFrame(frame);}).observe(host);
let last=performance.now(),t0=last,sig=[1,0];const lbl=tour?null:document.getElementById('modelo-estado');let estado=-1;
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;ocioso+=dt;
  if(tour){/* nada: a câmera do tour não gira sozinha */}
  else if(window.nlFrente&&!arrasto){const d=((-0.42-az)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;az+=d*Math.min(1,dt*2.2);ocioso=0;} /* durante a travessia, o semáforo vira de frente */
  else if(!arrasto&&!reduz&&ocioso>1.2)az-=dt*.22;
  if(tour)camTour(dt);else if(window.nlClose)camClose();else cam();
  const ph=((now-t0)/1000)%8, sn=tour?tour.sinal:window.nlSinal, want=(sn==null)?(ph<4?[1,0]:[0,1]):(sn?[0,1]:[1,0]); /* window.nlSinal: null = ciclo automático; 0 = vermelho; 1 = verde */
  if(lbl){const e=want[0]?0:1;if(e!==estado){estado=e;lbl.textContent=e?'Pode atravessar':'Aguarde';lbl.className=e?'siga':'pare';}}
  for(let i=0;i<2;i++){
    sig[i]+=(want[i]-sig[i])*Math.min(1,dt*7);
    const S=signals[i],v=sig[i];
    if(i)S.led.color.setRGB(.02+.28*v,.12+.88*v,.06+.44*v);else S.led.color.setRGB(.16+.84*v,.03+.22*v,.03+.15*v);
    S.sp.material.opacity=.28*v;S.pl.intensity=.15*v;
  }
  M.strip.color.setRGB(.1+.9*sig[0]+.1*sig[1],.1+.05*sig[0]+.9*sig[1],.1+.35*sig[1]);
  const cap=bb.userData.cap,halo=bb.userData.halo;const p=(Math.sin(now/420)+1)/2;
  halo.material.opacity=sig[0]>.5?.15+.35*p:.05;
  renderer.render(scene,camera);
  if(visivel)requestAnimationFrame(frame);
}
host.classList.add('pronto');
requestAnimationFrame(frame);

}catch(err){host.classList.add('sem3d');console.warn(err);}
}
})();
