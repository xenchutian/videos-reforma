// ---------- narration-driven timeline ----------
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const T=await (await fetch('voz/timing.json')).json();const ph=T.phrases;window.DUR=T.dur;
const S=p=>ph[p].words[0][0],E=p=>ph[p].words[ph[p].words.length-1][1];
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9,%]/g,'');
const P=s=>ph.findIndex(p=>norm(p.disp).includes(norm(s)));
const K=(p,k,fb=0.5)=>{const w=ph[p].words.find(w=>norm(w[2]).includes(norm(k)));return w?w[0]:S(p)+(E(p)-S(p))*fb};


const F1=K(9,'segue',0.6),F2=K(23,'perfil',0.4),HOM=K(5,'homologou',0.3),MAR=K(6,'marco',0.5),MUD=S(0)+0.15;
const SCR={p:V(0.75,2.08,0.75),l:V(0.75,2.04,-1.56),fov:52};
const shots=[
 {t:0,d:0.01,p:V(0.08,1.58,2.25),l:V(0.02,1.26,0.12)},
 {t:S(7)-0.15,d:0.8,p:V(0,1.66,3.05),l:V(0,1.36,0.1)},
 {t:S(9)-0.15,d:0.8,...SCR},
 {t:S(16)-0.15,d:0.8,p:V(0.05,1.58,2.2),l:V(0,1.26,0.12)},
 {t:S(20)-0.15,d:0.8,...SCR},
];
function cam(t){let i=0;for(let k=0;k<shots.length;k++)if(t>=shots[k].t)i=k;
  const s=shots[i],pv=shots[Math.max(0,i-1)];const a=sm(prog(t,s.t,s.t+s.d));
  const p=pv.p.clone().lerp(s.p,a),l=pv.l.clone().lerp(s.l,a);if((pv.fov||s.fov)&&a>0&&a<1)p.y+=0.4*Math.sin(Math.PI*a);
  const el=Math.min(8,t-s.t);const off=p.clone().sub(l);off.applyAxisAngle(V(0,1,0),el*0.012);off.multiplyScalar(1-el*(i===0?0.015:0.01));
  camera.fov=(pv.fov||38)+((s.fov||38)-(pv.fov||38))*a;camera.updateProjectionMatrix();const cp=l.clone().add(off);cp.y+=Math.sin(t*0.4)*0.008;camera.position.copy(cp);camera.lookAt(l);return l}

function drawScreen(t){const g=scrT.userData.g,w=MW,h=MH;g.fillStyle='#0f1416';g.fillRect(0,0,w,h);g.textAlign='left';g.textBaseline='middle';
  const L=(txt,x,y,sz,col='#fff',wt=900)=>{g.fillStyle=col;g.font=`${wt} ${sz}px "Inter Display"`;g.fillText(txt,x,y)};
  const mode=t>=S(22)?'save':t>=S(20)?'todo':t>=S(16)?'dim':t>=S(13)?'traps':t>=S(11)?'janfev':t>=S(9)?'week':'dim';
  if(mode==='dim'){g.globalAlpha=0.25;g.textAlign='center';L('REFORMA TRIBUTÁRIA',w/2,h*0.72,80,ACC);g.textAlign='left';g.globalAlpha=1}
  if(mode==='week'){L('TODA SEMANA',70,150,96);L('1 REGRA DA REFORMA',70,280,84,ACC);g.fillStyle='#cfd6d9';g.font=`700 38px "DejaVu Sans Mono"`;g.fillText('PRO SEU NEGÓCIO',70,370);
    ['LOJA','SERVIÇO','MERCADO','INDÚSTRIA'].forEach((s,i)=>{const on=t>=S(10)+i*0.3;g.fillStyle=on?ACC:'#2c3438';g.fillRect(70+(i%2)*530,460+Math.floor(i/2)*150,500,120);
      g.fillStyle=on?'#1a1408':'#7d878b';g.font=`900 56px "Inter Display"`;g.fillText((on?'✓ ':'· ')+s,100+(i%2)*530,522+Math.floor(i/2)*150)})}
  if(mode==='janfev'){L('CONTINUA VALENDO',70,130,74,ACC);
    const ws=[['PIS','pis'],['COFINS','cofins'],['IPI','ipi'],['ICMS','icms'],['ISS','iss']];ws.forEach(([n,k],i)=>{const tt=K(12,k,S(12)+i*0.4)-0.1;const al=clamp(prog(t,tt,tt+0.25));if(al<=0)return;g.globalAlpha=al;
      const x=70+(i%3)*360,y=270+Math.floor(i/3)*190;g.fillStyle='#26333a';g.fillRect(x,y,330,160);L(n,x+30,y+82,72,'#fff');g.globalAlpha=1});
    if(t>=K(12,'tudo',S(12)+3)-0.1){g.fillStyle=GRN;g.fillRect(70,680,1060,140);L('✓ TUDO COMO ESTÁ',110,752,70,'#fff')}}
  if(mode==='traps'){
    [['1','AINDA PASSA PELO','PLENÁRIO DO STF',S(14)],['2','NÃO É HORA','DE PARAR',S(16)]].forEach(([n,a,b,tt],i)=>{if(t<tt-0.1)return;const al=clamp(prog(t,tt-0.1,tt+0.2));g.globalAlpha=al;const y=90+i*330;
      g.fillStyle=i?RED:'#26333a';g.fillRect(70,y,1060,280);g.fillStyle='#fff';g.fillRect(70,y,170,280);L(n,125,y+142,130,i?RED:'#1a1408');L(a,280,y+100,62);L(b,280,y+190,62,i?'#fff':ACC);g.globalAlpha=1})}
  if(mode==='todo'){L('2 MESES A MAIS',70,110,86,ACC);[['ACERTE O SISTEMA','CBS destacada em toda nota',K(20,'sistema',S(20)+2)-0.3,ACC],['COM O CONTADOR','revise cadastro e notas',K(21,'contador',S(21)+0.5)-0.3,GRN]].forEach(([a,b,tt,c],i)=>{if(t>=tt){const al=clamp(prog(t,tt,tt+0.3));g.globalAlpha=al;const y=230+i*300;
      g.fillStyle=c;g.fillRect(70,y,1060,250);L('✓',110,y+125,140,'#1a1408');L(a,260,y+95,66,'#1a1408');L(b,260,y+175,46,'#1a1408',800);g.globalAlpha=1}})}
  if(mode==='save'){L('SALVA ESSE VÍDEO',70,170,92);L('COBRANÇA EM',70,320,110,ACC);L('1º DE MARÇO',70,450,110,ACC);
    const a=0.5+0.5*Math.sin(t*5);g.fillStyle=`rgba(255,176,32,${0.6+0.4*a})`;g.fillRect(70,620,700,110);g.fillStyle='#1a1408';g.font=`900 56px "Inter Display"`;g.fillText('+ SEGUIR O PERFIL',100,676)}
  scrT.needsUpdate=true}
// ---------- captions / heads / ui ----------
const caps=ph.map((p,i)=>{const s=S(i),e=E(i),nx=i+1<ph.length?S(i+1):e+0.8;const disp=p.disp.split(' ');const same=disp.length===p.words.length;
  const wt=disp.map((w,k)=>same?p.words[k][0]:s+(e-s)*k/disp.length);return {s:s-0.06,e:Math.min(nx-0.02,e+0.35),disp,wt}});


const heads=[
 {t:S(0)+0.05,a:'MUDOU TUDO',b:'NÃO É MAIS 1º DE JANEIRO',bt:K(1,'janeiro',0.8)},
 {t:S(2),a:'NOSSO ÚLTIMO VÍDEO',b:'FICOU DESATUALIZADO',bt:K(2,'desatualizado',0.6)},
 {t:S(3),a:'O QUE VALE',b:'AGORA',bt:K(3,'agora',0.8)},
 {t:S(4),a:'STF HOMOLOGOU',b:'ACORDO EM 21/12',bt:HOM},
 {t:S(6),a:'COBRANÇA COMEÇA EM',b:'1º DE MARÇO DE 2027',bt:MAR},
 {t:S(7),a:'VALE PARA',b:'CBS, IBS E SELETIVO',bt:K(8,'seletivo',0.8)},
 {t:S(9),a:'TEM EMPRESA?',b:'SEGUE O PERFIL',bt:F1},
 {t:S(10),a:'TODA SEMANA',b:'1 REGRA PRO SEU NEGÓCIO',bt:K(10,'regra',0.8)},
 {t:S(11),a:'JANEIRO E FEVEREIRO',b:'REGRAS DE HOJE',bt:K(11,'hoje',0.8)},
 {t:S(13),a:'AGORA AS',b:'PEGADINHAS',bt:K(13,'pegadinhas',0.6)},
 {t:S(14),a:'DATA IMPRORROGÁVEL',b:'MAS FALTA O PLENÁRIO',bt:K(15,'plenario',0.6)},
 {t:S(16),a:'NÃO É HORA',b:'DE PARAR',bt:K(16,'parar',0.6)},
 {t:S(18),a:'MAIS DE 40% AINDA',b:'SEM CBS NAS NOTAS',bt:K(19,'notas',0.8)},
 {t:S(20),a:'USE OS 2 MESES',b:'PRA ACERTAR AS NOTAS',bt:K(20,'notas',0.8)},
 {t:S(21),a:'CONFIRA',b:'COM O CONTADOR',bt:K(21,'contador',0.6)},
 {t:S(22),a:'SALVA ESSE VÍDEO',b:'E SEGUE O PERFIL',bt:F2}];
const chips=[[0,'ATUALIZAÇÃO'],[S(4),'STF'],[S(9),'SEGUE AÍ'],[S(11),'JAN E FEV'],[S(13),'PEGADINHAS'],[S(20),'O QUE FAZER'],[S(22),'SALVA']];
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
let ck='',tk=-1;
function animate(t){
  drawScreen(t);
  // calendar: JANEIRO -> flip -> MARÇO
  const e1=S(7)-0.1;
  pop(cal,t,0.02,e1,1.25);const fl=prog(t,MAR-0.45,MAR+0.05);const half=fl>=0.5;const want=half?'m':'j';
  if(ck!==want){ck=want;want==='m'?drawCal('MARÇO',GRN):drawCal('JANEIRO',RED)}
  cal.position.set(-0.13,TOPY+0.19+0.06*Math.sin(Math.PI*fl),0.08);cal.rotation.set(0,0.16+Math.sin(t*1.1)*0.03+Math.PI*2*sm(fl),0);
  stampAt(stampNo,t,MUD,S(4)-0.15,V(-0.13,TOPY+0.17,0.16),-0.2,0.9);
  // gavel
  const bv=pop(block,t,S(4)-0.1,e1);block.position.set(0.24,TOPY+0.02,0.14);
  const gv=pop(gpiv,t,S(4),e1);gpiv.position.set(0.24,TOPY+0.085,0.14+0.36);
  const up=sm(prog(t,S(4)+0.2,HOM-0.35)),hit=prog(t,HOM-0.12,HOM),rel=sm(prog(t,HOM+0.15,HOM+0.6));
  gpiv.rotation.x=t<HOM?0.75*up*(1-hit):0.12*rel;
  if(t>HOM&&t<HOM+0.15)cal.position.y+=0.006*Math.sin(t*90);
  // blocks CBS / IBS / IS
  const e2=S(9)-0.1;
  [[bCBS,K(7,'cbs',S(7)+1)-0.2,-0.26],[bIBS,K(8,'ibs',S(8)+1)-0.2,0.02],[bIS,K(8,'seletivo',S(8)+2)-0.2,0.28]].forEach(([b,t0,x],i)=>{pop(b,t,t0,e2,1.1);b.position.set(x,TOPY+0.13+Math.sin(t*1.6+i)*0.008,0.1);b.rotation.y=0.15-i*0.15+Math.sin(t*0.9+i)*0.08});
  if(tk!==0){tk=0;drawTag(tagA,{top:'COBRANÇA A PARTIR DE',big:'1º MARÇO',sub:'acordo homologado no STF',accent:GRN})}
  if(t>=S(7)&&t<e2){pop(tagA,t,S(7)+0.1,e2,0.8);tagA.position.set(0.02,1.52+Math.sin(t*1.3)*0.01,0.1);tagA.rotation.set(0,Math.sin(t*0.8)*0.06,Math.sin(t*1.1)*0.03)}else tagA.visible=false;
  tagB.visible=false;
  // nota fiscal + stamp 40%
  const e4=S(20)-0.1;const nv=pop(nota,t,S(16)-0.05,e4,1.6);
  nota.position.set(0,TOPY+0.26+Math.sin(t*2)*0.008,0.14);nota.rotation.set(-0.1,Math.sin(t*1.2)*0.12,Math.sin(t*1.0)*0.03);
  stampAt(stampNo2,t,K(18,'40',S(18)+1),e4,V(0,TOPY+0.2,0.32),-0.12,1);
  youF.visible=cliF.visible=chk.visible=false;coins.forEach(c=>c.visible=false);
  yearS.visible=false;
  dust.forEach(s=>{const u=s.userData;s.position.set(u.x+Math.sin(t*u.sp*3+u.ph)*0.15,u.y+((t*u.sp)%1)*0.2,u.z+Math.cos(t*u.sp*2+u.ph)*0.1)});
}
camera.fov=38;camera.near=0.05;camera.updateProjectionMatrix();
window.renderAt=(t)=>{const l=cam(t);animate(t);bokeh.uniforms.focus.value=camera.position.distanceTo(l);grade.uniforms.time.value=t;composer.render();ui(t);return true};
document.fonts.ready.then(()=>{window.ready=true});
