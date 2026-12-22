// ---------- narration-driven timeline ----------
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const T=await (await fetch('voz/timing.json')).json();const ph=T.phrases;window.DUR=T.dur;
const S=p=>ph[p].words[0][0],E=p=>ph[p].words[ph[p].words.length-1][1];
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9,%]/g,'');
const P=s=>ph.findIndex(p=>norm(p.disp).includes(norm(s)));
const K=(p,k,fb=0.5)=>{const w=ph[p].words.find(w=>norm(w[2]).includes(norm(k)));return w?w[0]:S(p)+(E(p)-S(p))*fb};


const F1=K(8,'segue',0.6),F2=K(26,'perfil',0.4),NEG=K(4,'negou',0.3),JAN=K(5,'janeiro',0.6),N10=K(7,'10',0.8);
const SCR={p:V(0.75,2.08,0.75),l:V(0.75,2.04,-1.56),fov:52};
const shots=[
 {t:0,d:0.01,p:V(0,1.6,3.3),l:V(0,1.38,0.2)},
 {t:K(0,'novidades',0.8)-0.2,d:0.8,...SCR},
 {t:S(3)-0.15,d:0.8,p:V(0.12,1.6,2.3),l:V(0.04,1.24,0.12)},
 {t:S(6)-0.15,d:0.8,p:V(-0.25,1.62,2.25),l:V(0,1.3,0.12)},
 {t:S(8)-0.15,d:0.8,...SCR},
 {t:S(11)-0.15,d:0.8,p:V(0.05,1.6,2.3),l:V(0,1.3,0.1)},
 {t:S(16)-0.15,d:0.8,p:V(0,1.72,3.05),l:V(0,1.34,0.1)},
 {t:S(23)-0.15,d:0.8,...SCR},
];
function cam(t){let i=0;for(let k=0;k<shots.length;k++)if(t>=shots[k].t)i=k;
  const s=shots[i],pv=shots[Math.max(0,i-1)];const a=sm(prog(t,s.t,s.t+s.d));
  const p=pv.p.clone().lerp(s.p,a),l=pv.l.clone().lerp(s.l,a);if((pv.fov||s.fov)&&a>0&&a<1)p.y+=0.4*Math.sin(Math.PI*a);
  const el=Math.min(8,t-s.t);const off=p.clone().sub(l);off.applyAxisAngle(V(0,1,0),el*0.012);off.multiplyScalar(1-el*(i===0?0.02:0.01));
  camera.fov=(pv.fov||38)+((s.fov||38)-(pv.fov||38))*a;camera.updateProjectionMatrix();const cp=l.clone().add(off);cp.y+=Math.sin(t*0.4)*0.008;camera.position.copy(cp);camera.lookAt(l);return l}

function drawScreen(t){const g=scrT.userData.g,w=MW,h=MH;g.fillStyle='#0f1416';g.fillRect(0,0,w,h);g.textAlign='left';g.textBaseline='middle';
  const L=(txt,x,y,sz,col='#fff',wt=900)=>{g.fillStyle=col;g.font=`${wt} ${sz}px "Inter Display"`;g.fillText(txt,x,y)};
  const mode=t>=S(25)?'save':t>=S(23)?'todo':t>=S(11)?'dim':t>=S(8)?'week':t>=S(3)?'dim':'list';
  if(mode==='dim'){g.globalAlpha=0.25;g.textAlign='center';L('REFORMA TRIBUTÁRIA',w/2,h*0.72,80,ACC);g.textAlign='left';g.globalAlpha=1}
  if(mode==='list'){const t0=K(0,'novidades',0.8);
    [['1','STF'],['2','CBS'],['3','SELETIVO'],['4','A QUE MAIS PEGA']].forEach(([n,lab],i)=>{const tt=i<3?t0+i*0.25:S(2)+0.2;const al=clamp(prog(t,tt,tt+0.3));if(al<=0)return;g.globalAlpha=al;const y=60+i*205,hot=i===3;
      g.fillStyle=hot?RED:'#26333a';g.fillRect(70,y,1060,180);g.fillStyle=hot?'#fff':ACC;g.fillRect(70,y,150,180);L(n,112,y+92,110,hot?RED:'#1a1408');L(lab,260,y+92,hot?66:76,'#fff');g.globalAlpha=1})}
  if(mode==='week'){L('TODA SEMANA',70,150,96);L('1 REGRA DA REFORMA',70,280,84,ACC);g.fillStyle='#cfd6d9';g.font=`700 38px "DejaVu Sans Mono"`;g.fillText('PRO SEU NEGÓCIO',70,370);
    ['LOJA','SERVIÇO','MERCADO','INDÚSTRIA'].forEach((s,i)=>{const on=t>=S(9)+i*0.3;g.fillStyle=on?ACC:'#2c3438';g.fillRect(70+(i%2)*530,460+Math.floor(i/2)*150,500,120);
      g.fillStyle=on?'#1a1408':'#7d878b';g.font=`900 56px "Inter Display"`;g.fillText((on?'✓ ':'· ')+s,100+(i%2)*530,522+Math.floor(i/2)*150)})}
  if(mode==='todo'){L('ANTES DE JANEIRO',70,110,72);[['COMBINE O ACEITE','com quem compra de você',K(23,'combina',0.2),ACC],['CONFIRA','com o contador',K(24,'contador',0.5)-0.3,GRN]].forEach(([a,b,tt,c],i)=>{if(t>=tt){const al=clamp(prog(t,tt,tt+0.3));g.globalAlpha=al;const y=230+i*300;
      g.fillStyle=c;g.fillRect(70,y,1060,250);L('✓',110,y+125,140,'#1a1408');L(a,260,y+95,66,'#1a1408');L(b,260,y+175,46,'#1a1408',800);g.globalAlpha=1}})}
  if(mode==='save'){L('SALVA ESSE VÍDEO',70,170,92);L('FALTAM',70,320,120,ACC);L('10 DIAS',70,450,120,ACC);
    const a=0.5+0.5*Math.sin(t*5);g.fillStyle=`rgba(255,176,32,${0.6+0.4*a})`;g.fillRect(70,620,700,110);g.fillStyle='#1a1408';g.font=`900 56px "Inter Display"`;g.fillText('+ SEGUIR O PERFIL',100,676)}
  scrT.needsUpdate=true}
// ---------- captions / heads / ui ----------
const caps=ph.map((p,i)=>{const s=S(i),e=E(i),nx=i+1<ph.length?S(i+1):e+0.8;const disp=p.disp.split(' ');const same=disp.length===p.words.length;
  const wt=disp.map((w,k)=>same?p.words[k][0]:s+(e-s)*k/disp.length);return {s:s-0.06,e:Math.min(nx-0.02,e+0.35),disp,wt}});


const heads=[
 {t:S(0)+0.05,a:'FALTAM 10 DIAS',b:'4 NOVIDADES DA REFORMA',bt:K(0,'novidades',0.8)},
 {t:S(1),a:'SAIBA ANTES',b:'DE JANEIRO',bt:K(1,'janeiro',0.8)},
 {t:S(2),a:'A ÚLTIMA É A',b:'QUE MAIS PEGA',bt:K(2,'pega',0.8)},
 {t:S(3),a:'1 · O STF',b:'MANTEVE A DATA',bt:K(3,'data',0.8)},
 {t:S(4),a:'PEDIDO PARA ADIAR',b:'NEGADO',bt:NEG},
 {t:S(5),a:'CBS COMEÇA',b:'1º DE JANEIRO',bt:JAN},
 {t:S(6),a:'2 · SAIU',b:'O NÚMERO',bt:K(6,'numero',0.8)},
 {t:S(7),a:'CBS EM 2027',b:'10,5%',bt:N10},
 {t:S(8),a:'TEM EMPRESA?',b:'SEGUE O PERFIL',bt:F1},
 {t:S(9),a:'TODA SEMANA',b:'1 REGRA PRO SEU NEGÓCIO',bt:K(9,'regra',0.8)},
 {t:S(11),a:'3 · IMPOSTO',b:'DO PECADO',bt:K(11,'pecado',0.8)},
 {t:S(12),a:'ALÍQUOTAS DO SELETIVO',b:'APROVADAS',bt:K(12,'aprovou',0.4)},
 {t:S(13),a:'O TEXTO FOI',b:'PARA SANÇÃO',bt:K(13,'sancao',0.8)},
 {t:S(14),a:'EM JANEIRO',b:'AINDA VALE O IPI',bt:K(14,'ipi',0.6)},
 {t:S(15),a:'SELETIVO COMEÇA',b:'2 DE FEVEREIRO',bt:K(15,'fevereiro',0.8)},
 {t:S(16),a:'4 · A QUE',b:'MAIS PEGA',bt:K(16,'pega',0.8)},
 {t:S(17),a:'EMITIU UMA',b:'NOTA DE CRÉDITO?',bt:K(17,'credito',0.6)},
 {t:S(19),a:'A REDUÇÃO SÓ VALE',b:'COM O ACEITE DO CLIENTE',bt:K(20,'aceite',0.6)},
 {t:S(21),a:'SEM ACEITE',b:'O IMPOSTO NÃO VOLTA',bt:K(22,'volta',0.6)},
 {t:S(23),a:'COMBINE COM',b:'QUEM COMPRA DE VOCÊ',bt:K(23,'compra',0.7)},
 {t:S(24),a:'E CONFIRA',b:'COM O CONTADOR',bt:K(24,'contador',0.8)},
 {t:S(25),a:'SALVA ESSE VÍDEO',b:'E SEGUE O PERFIL',bt:F2}];
const chips=[[0,'4 NOVIDADES'],[S(3),'NOVIDADE 1/4'],[S(6),'NOVIDADE 2/4'],[S(8),'SEGUE AÍ'],[S(11),'NOVIDADE 3/4'],[S(16),'NOVIDADE 4/4'],[S(23),'O QUE FAZER'],[S(25),'SALVA']];
const tags=[];
const headEl=document.getElementById('head'),capEl=document.getElementById('cap'),chipEl=document.getElementById('chipTxt'),tagsEl=document.getElementById('tags'),fadeEl=document.getElementById('fade');
document.getElementById('series').textContent='REFORMA NA PRÁTICA';
const fb=document.createElement('div');fb.style.cssText="position:absolute;left:50%;top:858px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;background:#FFB020;color:#1a1408;font:800 30px 'Inter Display';letter-spacing:.5px;padding:14px 34px 14px 26px;border-radius:40px;box-shadow:0 8px 30px rgba(0,0,0,.45);opacity:0";
fb.innerHTML='<span style="font-size:36px;line-height:0">+</span><span id="fbt">SEGUIR</span>';document.getElementById('ui').appendChild(fb);
const ring=document.createElement('div');ring.style.cssText="position:absolute;left:50%;top:888px;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;border:4px solid #fff;opacity:0";document.getElementById('ui').appendChild(ring);
function follow(t,F,end){const fa=outBack(prog(t,F-0.2,F+0.15)),tap=F+0.8;const press=t>tap&&t<tap+0.18?0.92:1;if(!(t>=F-0.2&&t<end))return false;
  fb.style.opacity=clamp(fa)*(1-prog(t,end-0.4,end));fb.style.transform=`translateX(-50%) scale(${(0.7+0.3*fa)*press})`;
  const done=t>=tap+0.1;fb.style.background=done?'#0c1418':'#FFB020';fb.style.color=done?'#f3eee6':'#1a1408';fb.style.border=done?'2px solid rgba(255,255,255,.3)':'none';
  fb.querySelector('#fbt').textContent=done?'SEGUINDO ✓':'SEGUIR';fb.firstChild.style.display=done?'none':'inline';
  const rp=prog(t,tap,tap+0.5);ring.style.opacity=t>tap&&rp<1?(1-rp)*0.9:0;ring.style.transform=`scale(${0.4+rp*1.8})`;return true}
function ui(t){
  let ch=chips[0][1];chips.forEach(c=>{if(t>=c[0])ch=c[1]});chipEl.textContent=ch;
  let hi=-1;heads.forEach((h,k)=>{if(t>=h.t)hi=k});
  if(hi<0){headEl.innerHTML=''}else{const h=heads[hi],a=outCubic(prog(t,h.t,h.t+0.25)),b=outBack(prog(t,h.bt,h.bt+0.3));
    const fsz=x=>x.length>22?36:x.length>15?42:x.length>12?50:58;
    headEl.innerHTML=`<div class="hl l1" style="font-size:${fsz(h.a)}px;opacity:${a};transform:translateY(${(1-a)*14}px)">${h.a}</div>`+
     (t>=h.bt?`<div class="hl l2" style="font-size:${fsz(h.b)}px;opacity:${clamp(b)};transform:scale(${0.85+0.15*b})">${h.b}</div>`:'')}
  const c=caps.find(c=>t>=c.s&&t<c.e);
  if(!c){capEl.style.opacity=0}else{capEl.style.opacity=1;capEl.innerHTML=c.disp.map((w,i)=>`<span class="w ${t>=c.wt[i]-0.02?'on':''}">${w}</span>`).join(' ')}
  tagsEl.innerHTML=tags.filter(g=>t>=g.t&&t<g.e+0.2).map(g=>{const p=g.pos().project(camera);const x=(p.x*.5+.5)*W,y=(-p.y*.5+.5)*H;
    const a=outBack(prog(t,g.t,g.t+0.3))*(1-prog(t,g.e,g.e+0.2));return `<div class="tag ${g.dark?'dark':''}" style="left:${x}px;top:${y}px;opacity:${clamp(a)};transform:translate(-50%,-50%) scale(${0.7+0.3*a})">${g.txt}</div>`}).join('');
  if(!follow(t,F1,S(11)-0.1)&&!follow(t,F2,T.dur)){fb.style.opacity=0;ring.style.opacity=0}
  fadeEl.style.opacity=Math.max(1-sm(prog(t,0,0.35)),0.85*sm(prog(t,T.dur-0.55,T.dur)));
}
function stampAt(m,t,t0,t1,pos,rz,sc=1){const on=t>=t0&&t<t1;m.visible=on;if(!on)return;const a=prog(t,t0,t0+0.18),o=1-prog(t,t1-0.25,t1);
  m.position.copy(pos);m.lookAt(camera.position);m.rotateZ(rz);m.scale.setScalar(sc*(1+(1-a)*1.2));m.material.opacity=clamp(a)*o*0.95}



function pop(m,t,t0,t1,sc=1){const a=outBack(prog(t,t0,t0+0.35)),o=1-sm(prog(t,t1-0.3,t1));const v=Math.max(0,clamp(a)*o);m.visible=v>0.01;m.scale.setScalar(Math.max(0.001,v*sc));return v}
function fitSign(txt,col){const g=yearT.userData.g;g.clearRect(0,0,YW,YH);g.fillStyle='rgba(15,20,22,.88)';g.beginPath();g.roundRect(0,0,YW,YH,40);g.fill();g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';let fs=150;g.font=`900 ${fs}px "Inter Display"`;while(g.measureText(txt).width>YW-80){fs-=4;g.font=`900 ${fs}px "Inter Display"`}g.fillText(txt,YW/2,YH*0.55);yearT.needsUpdate=true}
let sk='',ck=-1;
function animate(t){
  drawScreen(t);
  // intro countdown sign
  const sv=pop(yearS,t,0.05,K(0,'novidades',0.8)+0.6);if(sk!=='a'){sk='a';fitSign('FALTAM 10 DIAS',ACC)}yearS.position.set(0,1.42,0.2);
  // seg 1: calendar + gavel
  const e1=S(6)-0.1;
  const cv=pop(cal,t,S(3)-0.1,e1);cal.position.set(-0.16,TOPY+0.15,0.08);cal.rotation.y=0.18+Math.sin(t*1.1)*0.03;
  const bv=pop(block,t,S(3)+0.1,e1);block.position.set(0.24,TOPY+0.02,0.14);
  const gv=pop(gpiv,t,S(3)+0.2,e1);gpiv.position.set(0.24,TOPY+0.085,0.14+0.36);gpiv.rotation.y=0;
  const up=sm(prog(t,S(3)+0.4,NEG-0.35)),hit=prog(t,NEG-0.12,NEG),rel=sm(prog(t,NEG+0.15,NEG+0.6)),hit2=prog(t,JAN-0.12,JAN),up2=sm(prog(t,NEG+0.6,JAN-0.4));
  let ang=0.75*up*(1-hit);if(t>NEG)ang=0.75*up2*(1-hit2)+0.15*rel*(1-up2);gpiv.rotation.x=ang;
  const shake=(t>NEG&&t<NEG+0.15?1:0)+(t>JAN&&t<JAN+0.15?1:0);cal.position.y+=shake*0.006*Math.sin(t*90);
  stampAt(stampNo,t,JAN,e1,V(-0.16,TOPY+0.13,0.14),-0.2,0.9);
  // seg 2: CBS block + tag
  const e2=S(8)-0.1;const cb=pop(bCBS,t,S(6)+0.2,e2,1.2);bCBS.position.set(-0.12,TOPY+0.145+Math.sin(t*1.6)*0.008,0.1);bCBS.rotation.y=0.3+Math.sin(t*0.9)*0.1;
  // tags
  let tk=t<S(11)?0:t<S(15)?1:2;if(tk!==ck){ck=tk;
    if(tk===0)drawTag(tagA,{top:'CBS 2027',big:'10,5%',sub:'resolução do Senado'});
    else{drawTag(tagA,{top:'JANEIRO',big:'IPI',sub:'ainda vale',accent:'#8a949a'});drawTag(tagB,{top:'2 DE FEVEREIRO',big:'SELETIVO',sub:'começa a cobrança',accent:RED,bg:'#fbe9e7'})}}
  const ta=t>=S(6)&&t<e2?pop(tagA,t,N10-0.4,e2,0.8):t>=S(11)&&t<S(16)?pop(tagA,t,S(14)-0.1,S(16)-0.1,0.7):(tagA.visible=false,0);
  if(t<e2){tagA.position.set(0.24,1.43+Math.sin(t*1.3)*0.01,0.12);tagA.rotation.set(0,-0.15+Math.sin(t*0.8)*0.06,Math.sin(t*1.1)*0.03)}
  else{tagA.position.set(-0.2,1.42+Math.sin(t*1.3)*0.01,0.12);tagA.rotation.set(0,0.1+Math.sin(t*0.8)*0.06,Math.sin(t*1.1)*0.03)}
  if(t>=S(11)&&t<S(16)){pop(tagB,t,S(15)-0.1,S(16)-0.1,0.7);tagB.position.set(0.2,1.46+Math.sin(t*1.2+1)*0.01,0.14);tagB.rotation.set(0,-0.12+Math.sin(t*0.7)*0.06,Math.sin(t*1.0)*0.03)}else tagB.visible=false;
  // seg 3: products
  const pv=pop(prods,t,S(11)+0.1,S(16)-0.1);prods.position.y=0;
  // seg 4: nota flow
  const e4=S(23)-0.1;
  [youF,cliF].forEach((f,i)=>{pop(f,t,S(16)+0.15+i*0.15,e4);f.position.set(i?0.36:-0.36,TOPY,0.1);f.rotation.y=i?-0.35:0.35;f.userData.lm.lookAt(camera.position)});
  const nt0=K(17,'nota',0.3),nfly=sm(prog(t,S(18),E(18)-0.2));const nv=pop(nota,t,nt0-0.1,e4,1);
  nota.position.set(-0.26+0.5*nfly,TOPY+0.22+0.12*Math.sin(Math.PI*nfly)+Math.sin(t*2)*0.006,0.16);nota.rotation.set(-0.12,0.15-0.3*nfly+Math.sin(t*1.4)*0.05,Math.sin(t*1.2)*0.04);
  const acc=K(20,'aceite',0.5),cfly=sm(prog(t,acc+0.15,acc+0.9)),sem=S(21);
  const showC=t>=S(19)-0.1&&t<sem;coins.forEach((c,i)=>{c.visible=showC;if(!showC)return;const a=outBack(prog(t,S(19)+i*0.08,S(19)+i*0.08+0.3));c.scale.setScalar(Math.max(0.001,clamp(a)*1.5));
    const x0=0.12,x1=-0.3;c.position.set(x0+(x1-x0)*cfly+(i-1.5)*0.02,TOPY+0.06+i*0.012+0.18*Math.sin(Math.PI*cfly)*(1+i*0.1),0.24);c.rotation.set(0.3*cfly*i,t*2,0)});
  const chv=pop(chk,t,S(20),sem+0.05);chk.position.set(0.36,TOPY+0.52,0.1);chk.lookAt(camera.position);const on=t>=acc;if(chk.userData.on!==on){chk.userData.on=on;drawChk(on)}
  stampAt(stampNo2,t,sem+0.05,e4,V(0,TOPY+0.32,0.3),-0.08,1);
  dust.forEach(s=>{const u=s.userData;s.position.set(u.x+Math.sin(t*u.sp*3+u.ph)*0.15,u.y+((t*u.sp)%1)*0.2,u.z+Math.cos(t*u.sp*2+u.ph)*0.1)});
}
camera.fov=38;camera.near=0.05;camera.updateProjectionMatrix();
window.renderAt=(t)=>{const l=cam(t);animate(t);bokeh.uniforms.focus.value=camera.position.distanceTo(l);grade.uniforms.time.value=t;composer.render();ui(t);return true};
document.fonts.ready.then(()=>{window.ready=true});
