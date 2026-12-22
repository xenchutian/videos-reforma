// bokeh dust
const dot=canvasTex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.55,'rgba(255,255,255,.85)');r.addColorStop(.7,'rgba(255,255,255,.25)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
seed=99;const dust=[];for(let i=0;i<26;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,color:rnd()>.7?'#ffd9a8':'#cfe6ee',transparent:true,opacity:.18+rnd()*.22,depthWrite:false,blending:THREE.AdditiveBlending}));
  const sc=0.02+rnd()*0.05;s.scale.set(sc,sc,sc);s.userData={x:-1.2+rnd()*2.4,y:1.05+rnd()*1.5,z:-1.3+rnd()*2.6,sp:0.02+rnd()*0.05,ph:rnd()*6.28};scene.add(s);dust.push(s)}

// ---------- post ----------
const composer=new EffectComposer(renderer);composer.setPixelRatio(1);composer.setSize(W,H);
composer.addPass(new RenderPass(scene,camera));
const bokeh=new BokehPass(scene,camera,{focus:1.0,aperture:0.0045,maxblur:0.008});composer.addPass(bokeh);
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},time:{value:0}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float time;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec4 c=texture2D(tDiffuse,vUv);vec2 d=vUv-.5;d.x*=.75;float v=smoothstep(.85,.28,length(d));
  c.rgb*=mix(.42,1.,v);c.rgb=mix(c.rgb,c.rgb*vec3(.92,1.,1.06),.25*(1.-v));
  float top=smoothstep(.62,1.,vUv.y);c.rgb=mix(c.rgb,vec3(.03,.07,.08),top*.55);
  c.rgb+=(h(vUv*vec2(720.,1280.)+time)-.5)*.035;gl_FragColor=c;}`});
composer.addPass(grade);composer.addPass(new OutputPass());

