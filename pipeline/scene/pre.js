import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W=720,H=1280, ACC='#FFB020', PAPER='#F3E7D4', INK='#3b4549';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const prog=(t,a,b)=>clamp((t-a)/(b-a));
const sm=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)};
const outBack=x=>{x=clamp(x);const c1=1.6,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const outCubic=x=>1-Math.pow(1-clamp(x),3);
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};

// ---------- renderer ----------
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(W,H,false);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();
scene.background=new THREE.Color('#0d1a1e');
scene.fog=new THREE.Fog('#0d1a1e',3.2,7.5);
const camera=new THREE.PerspectiveCamera(38,W/H,0.05,30);

// ---------- textures ----------
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.userData={c,g};return t}
function woodTex(base,dark,lines,wav){return canvasTex(1024,1024,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let i=0;i<lines;i++){const y0=i*h/lines;g.strokeStyle=dark;g.globalAlpha=.55;g.lineWidth=h/lines*0.42;g.beginPath();
    for(let x=0;x<=w;x+=8){const y=y0+Math.sin(x*0.012+i*0.7)*wav+Math.sin(x*0.031+i*1.9)*wav*0.35;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
  g.globalAlpha=1})}
const woodTop=woodTex('#a8775a','#7a5240',46,7); woodTop.wrapS=woodTop.wrapT=THREE.RepeatWrapping; woodTop.repeat.set(1.6,1);
const woodFront=woodTex('#8e6248','#6a4535',60,5); woodFront.wrapS=woodFront.wrapT=THREE.RepeatWrapping; woodFront.repeat.set(2,1);
const floorTex=woodTex('#3b2f2a','#2c2320',40,4); floorTex.wrapS=floorTex.wrapT=THREE.RepeatWrapping; floorTex.repeat.set(3,3);

