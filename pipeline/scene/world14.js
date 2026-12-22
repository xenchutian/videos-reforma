// ================= EP14: 4 novidades (balcão de loja, plantão) =================
scene.fog=null;scene.background=new THREE.Color('#141b24');wallMat.color.set('#26384a');
const RED='#d6453d',GRN='#3fae6a';
function sh(o){o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return o}
// lights
scene.add(new THREE.HemisphereLight('#cfe0ff','#1a1310',0.7));
const key=new THREE.SpotLight('#ffe6c8',34,9,0.75,0.55,1.6);key.position.set(-1.4,3.3,2.4);key.target.position.set(0,1.0,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-0.0003;key.shadow.radius=4;scene.add(key,key.target);
const rimL=new THREE.DirectionalLight('#8fb7ff',0.7);rimL.position.set(2.5,2.8,-1);scene.add(rimL);
const pend=new THREE.PointLight('#ffd9a0',1.4,3.5,1.6);pend.position.set(0.1,2.4,0.6);scene.add(pend);
// wall screen ("plantão")
const MW=1200,MH=900;const scrT=canvasTex(MW,MH,()=>{});scrT.wrapS=scrT.wrapT=THREE.ClampToEdgeWrapping;
const scrG=new THREE.Group();scrG.position.set(0.75,2.05,-1.56);scene.add(scrG);
const sframe=new THREE.Mesh(new THREE.BoxGeometry(1.28,0.98,0.05),M('#0d1012',.3,{metalness:.5}));scrG.add(sframe);
const sglass=new THREE.Mesh(new THREE.PlaneGeometry(1.2,0.9),new THREE.MeshBasicMaterial({map:scrT,toneMapped:false}));sglass.position.z=0.027;scrG.add(sglass);
const scrL=new THREE.PointLight('#bfe0ff',1.3,3,1.6);scrL.position.set(0.75,2.0,-1.0);scene.add(scrL);
// generic stamp
function stampMesh(txt,w,col){const t=canvasTex(700,240,(g,W2,H2)=>{g.clearRect(0,0,W2,H2);g.strokeStyle=col;g.lineWidth=14;g.strokeRect(12,12,W2-24,H2-24);g.lineWidth=5;g.strokeRect(30,30,W2-60,H2-60);
  g.fillStyle=col;let fs=H2*0.5;g.font=`900 ${fs}px "Inter Display"`;while(g.measureText(txt).width>W2-110){fs-=4;g.font=`900 ${fs}px "Inter Display"`}g.textAlign='center';g.textBaseline='middle';g.fillText(txt,W2/2,H2*0.54);
  g.globalCompositeOperation='destination-out';seed=5;for(let i=0;i<900;i++){g.globalAlpha=rnd()*0.5;g.fillRect(rnd()*W2,rnd()*H2,2+rnd()*4,2+rnd()*3)}g.globalCompositeOperation='source-over';g.globalAlpha=1});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*240/700),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthTest:false}));m.renderOrder=10;m.visible=false;scene.add(m);return m}
const stampNo=stampMesh('MANTIDO',0.36,GRN);const stampNo2=stampMesh('SEM ACEITE = SEM CRÉDITO',0.62,RED);
// hanging price tags
const TW=760,TH=440;
function makeTag(){const t=canvasTex(TW,TH,()=>{});t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;const g=new THREE.Group();
  const m=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.29),new THREE.MeshStandardMaterial({map:t,transparent:true,side:THREE.DoubleSide,roughness:.5}));g.add(m);
  const str=new THREE.Mesh(new THREE.CylinderGeometry(0.003,0.003,1.2,6),M('#d8d2c6',.6));str.position.y=0.74;g.add(str);sh(g);g.visible=false;scene.add(g);g.userData.t=t;return g}
function drawTag(tag,{bg='#f3eee6',fg='#1a1408',top='',big='',sub='',accent=ACC}){const g=tag.userData.t.userData.g,w=TW,h=TH;g.clearRect(0,0,w,h);
  g.fillStyle=bg;g.beginPath();g.moveTo(110,0);g.lineTo(w-20,0);g.quadraticCurveTo(w,0,w,20);g.lineTo(w,h-20);g.quadraticCurveTo(w,h,w-20,h);g.lineTo(110,h);g.lineTo(0,h/2);g.closePath();g.fill();
  g.fillStyle='#141b24';g.beginPath();g.arc(85,h/2,22,0,7);g.fill();g.fillStyle=accent;g.fillRect(150,0,w-170,16);
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const cx=(w+130)/2;
  g.font=`800 46px "Inter Display"`;g.fillText(top,cx,80);let fs=150;g.font=`900 ${fs}px "Inter Display"`;while(g.measureText(big).width>w-200){fs-=4;g.font=`900 ${fs}px "Inter Display"`}g.fillText(big,cx,h*0.56);
  g.globalAlpha=0.75;g.font=`700 34px "DejaVu Sans Mono"`;g.fillText(sub,cx,h-56);g.globalAlpha=1;tag.userData.t.needsUpdate=true}
const tagA=makeTag(),tagB=makeTag();


// ---------- tax blocks ----------
function blockTex(name,sub,bg,fg){const t=canvasTex(512,512,(g,W2,H2)=>{g.fillStyle=bg;g.fillRect(0,0,W2,H2);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,0,W2,18);
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let fs=150;g.font=`900 ${fs}px "Inter Display"`;while(g.measureText(name).width>W2-60){fs-=6;g.font=`900 ${fs}px "Inter Display"`}g.fillText(name,W2/2,H2*0.45);
  if(sub){g.font=`800 44px "Inter Display"`;g.globalAlpha=0.85;g.fillText(sub,W2/2,H2*0.78);g.globalAlpha=1}});t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t}
function makeBlock(name,sub,bg,fg,size=0.2){const t=blockTex(name,sub,bg,fg);const side=M(bg,.5);
  const m=new THREE.Mesh(new RoundedBoxGeometry(size,size,size,4,0.02),[side,side,side,side,new THREE.MeshStandardMaterial({map:t,roughness:.45}),side]);sh(m);m.visible=false;scene.add(m);return m}
const bCBS=makeBlock('CBS','federal',ACC,'#1a1408',0.24);
// year sign
const YW=900,YH=260;const yearT=canvasTex(YW,YH,()=>{});yearT.wrapS=yearT.wrapT=THREE.ClampToEdgeWrapping;
const yearS=new THREE.Mesh(new THREE.PlaneGeometry(0.62,0.18),new THREE.MeshBasicMaterial({map:yearT,transparent:true,toneMapped:false}));yearS.position.set(0,1.66,0.2);yearS.visible=false;scene.add(yearS);
function drawYear(txt,col){const g=yearT.userData.g;g.clearRect(0,0,YW,YH);g.fillStyle='rgba(15,20,22,.88)';g.beginPath();g.roundRect(0,0,YW,YH,40);g.fill();g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.font=`900 150px "Inter Display"`;g.fillText(txt,YW/2,YH*0.55);yearT.needsUpdate=true}

// ---------- products on the counter ----------
const prods=new THREE.Group();scene.add(prods);
const labT=(txt,bg,fg)=>{const t=canvasTex(512,256,(g,W2,H2)=>{g.fillStyle=bg;g.fillRect(0,0,W2,H2);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font=`900 ${H2*0.42}px "Inter Display"`;g.fillText(txt,W2/2,H2*0.55)});t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t};
const beerL=labT('CERVEJA','#e9c46a','#3a2a10'),sodaL=labT('REFRI','#d6453d','#fff');
function bottle(x,z){const g=new THREE.Group();const glass=M('#6b3a12',.15,{metalness:.1,transparent:true,opacity:.92});
  const body=new THREE.Mesh(new THREE.CylinderGeometry(0.038,0.038,0.16,24),glass);body.position.y=0.08;g.add(body);
  const sh2=new THREE.Mesh(new THREE.CylinderGeometry(0.016,0.038,0.05,24),glass);sh2.position.y=0.185;g.add(sh2);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(0.014,0.016,0.05,16),glass);neck.position.y=0.235;g.add(neck);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(0.016,0.016,0.012,16),M('#c9a24a',.3,{metalness:.8}));cap.position.y=0.265;g.add(cap);
  const lab=new THREE.Mesh(new THREE.CylinderGeometry(0.0385,0.0385,0.06,24,1,true),new THREE.MeshStandardMaterial({map:beerL,roughness:.6}));lab.position.y=0.08;g.add(lab);
  g.position.set(x,TOPY,z);prods.add(g);return g}
function can(x,z){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(0.033,0.033,0.12,24),[new THREE.MeshStandardMaterial({map:sodaL,roughness:.3,metalness:.4}),M('#cfd3d8',.25,{metalness:.9}),M('#cfd3d8',.25,{metalness:.9})]);b.position.y=0.06;g.add(b);g.position.set(x,TOPY,z);g.rotation.y=-1.4;prods.add(g);return g}
const beers=[bottle(-0.34,0.05),bottle(-0.26,0.12),bottle(-0.18,0.04)];
const sodas=[can(-0.02,0.1),can(0.06,0.04)];
const cigT=canvasTex(256,256,(g,W2,H2)=>{g.fillStyle='#f3eee6';g.fillRect(0,0,W2,H2);g.fillStyle='#8b1e1e';g.fillRect(0,0,W2,H2*0.45);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=`900 ${H2*0.16}px "Inter Display"`;g.fillText('CIGARRO',W2/2,H2*0.25)});
const cig=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.09,0.025),new THREE.MeshStandardMaterial({map:cigT,roughness:.6}));cig.position.set(0.2,TOPY+0.045,0.08);cig.rotation.y=-0.2;prods.add(cig);

sh(prods);prods.visible=false;
// ---------- gavel + calendar ----------
const wood=M('#5a3420',.45,{metalness:.05});
const gavel=new THREE.Group();
const gh=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.045,0.2,24),wood);gh.rotation.z=Math.PI/2;gavel.add(gh);
[-0.08,0.08].forEach(x=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(0.048,0.048,0.018,24),M('#c9a24a',.3,{metalness:.8}));r.rotation.z=Math.PI/2;r.position.x=x;gavel.add(r)});
const ghd=new THREE.Mesh(new THREE.CylinderGeometry(0.014,0.016,0.36,12),wood);ghd.position.set(0,0,0.2);ghd.rotation.x=Math.PI/2;gavel.add(ghd);
gavel.position.set(0,0,-0.36);
const gpiv=new THREE.Group();gpiv.add(gavel);scene.add(gpiv);sh(gpiv);gpiv.visible=false;
const block=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.1,0.04,32),wood);sh(block);block.visible=false;scene.add(block);
const calT=canvasTex(512,600,(g,W2,H2)=>{g.fillStyle='#f3eee6';g.fillRect(0,0,W2,H2);g.fillStyle=RED;g.fillRect(0,0,W2,150);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 90px "Inter Display"';g.fillText('JANEIRO',W2/2,80);
  g.fillStyle='#1a1408';g.font='900 300px "Inter Display"';g.fillText('1º',W2/2,350);g.font='800 70px "Inter Display"';g.globalAlpha=.7;g.fillText('2027',W2/2,530);g.globalAlpha=1});
const cal=new THREE.Mesh(new THREE.BoxGeometry(0.26,0.3,0.04),[M('#ddd6ca'),M('#ddd6ca'),M('#ddd6ca'),M('#ddd6ca'),new THREE.MeshStandardMaterial({map:calT,roughness:.6}),M('#ddd6ca')]);sh(cal);cal.visible=false;scene.add(cal);
// ---------- nota + figures + coins ----------
const notaT=canvasTex(400,520,(g,W2,H2)=>{g.fillStyle='#fbf8f2';g.fillRect(0,0,W2,H2);g.fillStyle=ACC;g.fillRect(0,0,W2,150);g.fillStyle='#1a1408';g.textAlign='center';g.textBaseline='middle';g.font='900 50px "Inter Display"';g.fillText('NOTA DE',W2/2,52);g.fillText('CRÉDITO',W2/2,108);
  g.fillStyle='#c9c2b5';for(let i=0;i<6;i++)g.fillRect(40,200+i*38,W2-80-(i%3)*60,14);g.fillStyle=RED;g.font='900 70px "Inter Display"';g.fillText('– R$',W2/2,H2-60)});
const nota=new THREE.Mesh(new THREE.PlaneGeometry(0.2,0.26),new THREE.MeshStandardMaterial({map:notaT,roughness:.7,side:THREE.DoubleSide}));nota.castShadow=true;nota.visible=false;scene.add(nota);
function figure(col,label){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CapsuleGeometry(0.07,0.12,6,16),M(col,.5));b.position.y=0.13;g.add(b);const h=new THREE.Mesh(new THREE.SphereGeometry(0.055,20,16),M(col,.5));h.position.y=0.3;g.add(h);
  const lt=canvasTex(420,120,(c,W2,H2)=>{c.fillStyle='rgba(15,20,22,.9)';c.beginPath();c.roundRect(0,0,W2,H2,30);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='900 64px "Inter Display"';c.fillText(label,W2/2,H2*0.55)});
  const lm=new THREE.Mesh(new THREE.PlaneGeometry(0.21,0.06),new THREE.MeshBasicMaterial({map:lt,transparent:true,toneMapped:false}));lm.position.y=0.43;g.add(lm);g.userData.lm=lm;sh(g);g.visible=false;scene.add(g);return g}
const youF=figure(ACC,'VOCÊ'),cliF=figure('#4a8fd6','CLIENTE');
const coinM=M('#e0b84a',.25,{metalness:.9});const coins=[];for(let i=0;i<4;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,0.01,28),coinM);c.castShadow=true;c.visible=false;scene.add(c);coins.push(c)}
const chkT=canvasTex(520,160,()=>{});chkT.wrapS=chkT.wrapT=THREE.ClampToEdgeWrapping;const chk=new THREE.Mesh(new THREE.PlaneGeometry(0.26,0.08),new THREE.MeshBasicMaterial({map:chkT,transparent:true,toneMapped:false}));chk.visible=false;scene.add(chk);
function drawChk(on){const g=chkT.userData.g;g.clearRect(0,0,520,160);g.fillStyle=on?GRN:'rgba(15,20,22,.9)';g.beginPath();g.roundRect(0,0,520,160,36);g.fill();g.strokeStyle='#fff';g.lineWidth=10;g.strokeRect(36,40,80,80);
  if(on){g.beginPath();g.moveTo(50,80);g.lineTo(72,104);g.lineTo(108,52);g.stroke()}g.fillStyle='#fff';g.font='900 74px "Inter Display"';g.textBaseline='middle';g.textAlign='left';g.fillText('ACEITE',150,84);chkT.needsUpdate=true}
