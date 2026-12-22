// ---------- room ----------
const M=(c,r=.9,extra={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...extra});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(12,12),M('#ffffff',.95,{map:floorTex}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const wallMat=M('#2a474d',.95);
const back=new THREE.Mesh(new THREE.PlaneGeometry(12,6),wallMat);back.position.set(0,3,-1.6);back.receiveShadow=true;scene.add(back);
const left=new THREE.Mesh(new THREE.PlaneGeometry(8,6),wallMat);left.position.set(-2.2,3,1.5);left.rotation.y=Math.PI/2;left.receiveShadow=true;scene.add(left);
// baseboard
const bb=new THREE.Mesh(new THREE.BoxGeometry(12,0.12,0.03),M('#1e3236'));bb.position.set(0,0.06,-1.585);scene.add(bb);

// counter
const counter=new THREE.Group();scene.add(counter);
const body=new THREE.Mesh(new THREE.BoxGeometry(2.3,0.96,0.72),[M('#fff',.85,{map:woodFront}),M('#fff',.85,{map:woodFront}),M('#7a5240'),M('#7a5240'),M('#fff',.85,{map:woodFront}),M('#fff',.85,{map:woodFront})]);
body.position.set(0,0.48,0);body.castShadow=body.receiveShadow=true;counter.add(body);
const top=new THREE.Mesh(new THREE.BoxGeometry(2.42,0.05,0.82),[M('#7a5240'),M('#7a5240'),M('#fff',.7,{map:woodTop}),M('#7a5240'),M('#7a5240'),M('#7a5240')]);
top.position.set(0,0.985,0.02);top.castShadow=top.receiveShadow=true;counter.add(top);
const TOPY=1.01;

// card machine
const mach=new THREE.Group();const mb=new THREE.Mesh(new THREE.BoxGeometry(0.11,0.035,0.2),M('#20292c',.5));mb.castShadow=true;mach.add(mb);
const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.08,0.07),M('#000',.3,{emissive:new THREE.Color(ACC),emissiveIntensity:.55}));scr.rotation.x=-Math.PI/2;scr.position.set(0,0.0185,-0.05);mach.add(scr);
mach.position.set(0.82,TOPY+0.0175,0.12);mach.rotation.y=-0.35;scene.add(mach);

// shelves with stock on back wall (left)
function kraft(w,h,d,c='#b98d62'){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c,.95));b.castShadow=b.receiveShadow=true;g.add(b);
  const tape=new THREE.Mesh(new THREE.BoxGeometry(w*0.18,0.002,d+0.002),M('#d8c2a0',.6));tape.position.y=h/2;g.add(tape);return g}
for(let s=0;s<2;s++){const y=1.35+s*0.55;const sh=new THREE.Mesh(new THREE.BoxGeometry(1.3,0.035,0.3),M('#5c4033',.8));sh.position.set(-0.85,y,-1.45);sh.castShadow=sh.receiveShadow=true;scene.add(sh);
  let x=-1.42;seed=11+s*5;while(x<-0.3){const w=0.16+rnd()*0.14,h=0.14+rnd()*0.2,b=kraft(w,h,0.22,rnd()>.5?'#b98d62':'#a87d55');b.position.set(x+w/2,y+0.0175+h/2,-1.44);scene.add(b);x+=w+0.03}}

