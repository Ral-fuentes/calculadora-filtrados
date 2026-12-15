// Calculadora de filtrados: datos, cálculo de recetas, cronómetro y extracción.
{
const $=i=>document.getElementById(i);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const fmt=t=>{t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const nf=v=>String(Math.round(v*10)/10).replace('.',',');
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));

const M={
 v60:{n:'V60',g:650,d:15,fin:[180,210],sh:'cone',i:'Cono de 60° con estrías en espiral y un solo orificio grande: el flujo depende sobre todo de tu vertido y de la molienda.'},
 kalita:{n:'Kalita Wave',g:700,d:15,fin:[195,225],sh:'flat',i:'Fondo plano con tres orificios y filtro ondulado: lecho parejo y extracción uniforme; perdona más los vertidos irregulares.'},
 origami:{n:'Origami',g:660,d:15,fin:[180,210],sh:'cone',i:'Cono acanalado que acepta filtros cónicos u ondulados; con filtro cónico suele drenar más rápido que un V60.'},
 chemex:{n:'Chemex',g:850,d:25,fin:[240,285],sh:'chemex',i:'Filtro de papel grueso que retiene más aceites y finos: taza muy limpia, cuerpo ligero y drenado más lento.'},
 clever:{n:'Clever',g:800,d:15,fin:[180,210],sh:'clever',i:'Inmersión con válvula: el café reposa en el agua y drena al apoyar el Clever sobre la taza.'},
 aeropress:{n:'AeroPress',g:550,d:11,t:4,fin:[180,180],sh:'aero',i:'Inmersión con prensado manual y filtro de papel: rápida, tolerante y muy limpia. En posición estándar admite unos 250 g de agua.'}
};
const R={
 clara:{n:'Clara',c:'#b47d4e',t:95,g:-40,r:0,bl:3,bt:45,w:'grano denso y poco soluble: agua muy caliente, molienda más fina y bloom de 3 veces el peso del café.'},
 mclara:{n:'Media-clara',c:'#8f5a33',t:93,g:-20,r:0,bl:3,bt:45,w:'todavía densa: agua caliente, molienda un poco más fina y bloom generoso.'},
 media:{n:'Media',c:'#6b3f21',t:91,g:0,r:0,bl:2.5,bt:40,w:'punto de partida neutro en temperatura y molienda.'},
 moscura:{n:'Media-oscura',c:'#4a2915',t:88,g:40,r:.5,bl:2.5,bt:35,w:'más soluble: bajamos la temperatura y abrimos la molienda para no sacar amargor.'},
 oscura:{n:'Oscura',c:'#2c170b',t:86,g:70,r:.5,bl:2,bt:30,w:'muy soluble: agua más fría, molienda gruesa, ratio más largo y poca agitación.'}
};
const P={
 lavado:{n:'Lavado',t:0,g:0,w:'taza limpia que resalta acidez y claridad.'},
 honey:{n:'Honey',t:0,g:10,w:'más dulzor y cuerpo; molienda apenas más gruesa.'},
 natural:{n:'Natural',t:-1,g:20,w:'más soluble y frutal: 1 °C menos y molienda algo más gruesa para no sobre-extraer.'},
 anaer:{n:'Anaeróbico',t:-2,g:30,w:'fermentación intensa: 2 °C menos y molienda más abierta para que no se vuelva licoroso ni astringente.'}
};
const A={
 baja:{n:'Menos de 1.200 m',t:-1,g:15,w:'grano menos denso: 1 °C menos y molienda algo más gruesa.'},
 media:{n:'1.200–1.600 m',t:0,g:0,w:''},
 alta:{n:'1.600–2.000 m',t:1,g:-15,w:'grano denso: 1 °C más y molienda algo más fina.'},
 muy:{n:'Más de 2.000 m',t:1,g:-25,w:'grano muy denso: 1 °C más y molienda más fina.'}
};
const N={floral:['Floral',2],citrico:['Cítrico',1],frutos:['Frutos rojos',1],tropical:['Tropical',0],vinoso:['Vinoso',0],panela:['Panela y caramelo',-1],chocolate:['Chocolate',-2],nuez:['Nuez',-1]};
const GO={
 claridad:{n:'Claridad y acidez',s:2,r:.5,g:20,w:'ratio un poco más largo para una taza ligera y transparente.'},
 equilibrio:{n:'Equilibrio',s:0,r:0,g:0,w:'ratio estándar para filtrado.'},
 cuerpo:{n:'Dulzor y cuerpo',s:-2,r:-1,g:-20,w:'ratio más corto y molienda más fina: más dulzor, textura e intensidad.'}
};
const T={
 pulsos:{n:'Pulsos',g:0,d:'Bloom y cuatro vertidos iguales. Más agitación y contacto: realza dulzor y cuerpo.',w:'más vertidos dan más agitación y contacto, y eso saca dulzor y cuerpo.'},
 clasico:{n:'Bloom + 2 vertidos',g:0,d:'Bloom, vertido hasta el 60 % y luego hasta el 100 %, con un remolino final (Rao spin) para dejar la cama plana. Poca agitación y fácil de repetir; ideal para tostiones oscuras.',w:'pocos vertidos y poca agitación para no sacar amargor; fácil de repetir.'},
 m46:{n:'4:6 de Tetsu Kasuya',g:150,d:'Receta original: 20 g, 300 g (1:15), 92 °C, molienda gruesa como sal marina y 5 vertidos de 60 g cada 45 s. El primer 40 % del agua regula acidez y dulzor; el 60 % final, cuerpo e intensidad.',w:'divide el agua en dos fases: el 40 % inicial regula acidez y dulzor, y el 60 % final, el cuerpo.'},
 continuo:{n:'Vertido continuo',g:30,d:'Bloom y un solo vertido lento y constante, con remolino final (Rao spin). Poca agitación: taza limpia y notas delicadas.',w:'flujo estable y poca agitación para que se lean las notas delicadas.'},
 inmersion:{n:'Inmersión',g:0,d:'Todo el agua de una vez, reposo y drenado. Muy tolerante, extracción pareja y buen cuerpo.',w:'todo el café está en contacto el mismo tiempo: extracción pareja y tolerante a errores.'},
 aero:{n:'Máxima claridad',g:0,d:'Receta de tu cuaderno: 11 g, 200 g (1:18,1), 99 °C, molienda media-fina y doble filtro de papel purgado. Todo el agua de golpe, sello con el émbolo, infusión quieta hasta 2:00, remolino, reposo y prensado suave hasta oír el siseo.',w:'infusión quieta, sin remover, y prensado suave: taza muy limpia y clara.'}
};
const GR={
 um:{n:'Solo micras',f:null},
 com:{n:'Comandante C40',f:u=>Math.round(u/30)+' clics'},
 tim:{n:'Timemore C2',f:u=>Math.round(u/40)+' clics'},
 enc:{n:'Baratza Encore',f:u=>'posición '+clamp(Math.round((u-230)/26),1,40)},
 ode:{n:'Fellow Ode Gen 2',f:u=>{const k=clamp(Math.round((u-250)/85*3),3,33);return 'posición '+Math.floor(k/3)+['','⅓','⅔'][k%3]}}
};
const PRE=[
 {n:'Lavado floral de altura',x:'Jazmín y limón; tipo geisha o caturra de más de 2.000 m',p:{roast:'clara',proc:'lavado',alt:'muy',notes:['floral','citrico'],goal:'claridad'}},
 {n:'Natural frutal',x:'Frutos rojos, dulce y jugoso',p:{roast:'mclara',proc:'natural',alt:'alta',notes:['frutos','vinoso'],goal:'equilibrio'}},
 {n:'Clásico de panela',x:'Caramelo y chocolate para todos los días',p:{roast:'media',proc:'lavado',alt:'media',notes:['panela','chocolate'],goal:'cuerpo'}},
 {n:'Fermentado intenso',x:'Anaeróbico, tropical y vinoso',p:{roast:'mclara',proc:'anaer',alt:'alta',notes:['tropical','vinoso'],goal:'claridad'}},
 {n:'Honey dulce',x:'Panela, frutos rojos y cuerpo sedoso',p:{roast:'media',proc:'honey',alt:'alta',notes:['panela','frutos'],goal:'cuerpo'}},
 {n:'Tostión oscura',x:'Chocolate amargo y nuez',p:{roast:'oscura',proc:'lavado',alt:'baja',notes:['chocolate','nuez'],goal:'cuerpo'}}
];
const TASTE=[
 {h:'Agrio o salado',x:'Subextracción: acidez punzante, sin dulzor, postgusto corto y cuerpo ralo',d:{g:-40,t:1}},
 {h:'Amargo o seco',x:'Sobreextracción: astringencia secante, ceniza o madera; plano y pesado',d:{g:40,t:-1}},
 {h:'Aguado',x:'Le falta intensidad',d:{r:-.5}},
 {h:'Muy intenso',x:'Pesado o concentrado',d:{r:.5}},
 {h:'Drena muy lento',x:'Se pasa del tiempo objetivo',d:{g:50}},
 {h:'Drena muy rápido',x:'Termina antes de tiempo',d:{g:-50}}
];
const REF={
 k46:{n:'4:6 de Tetsu Kasuya',x:'20 g · 300 g · 92 °C · molienda gruesa · 5 vertidos de 60 g cada 45 s',temp:92,um:900,set:{m:'v60',dose:20,ratio:15,tech:'m46',goal:'equilibrio'}},
 aero:{n:'AeroPress de máxima claridad',x:'11 g · 200 g · 99 °C · molienda media-fina · infusión de 2:00 y prensado suave',temp:99,um:550,set:{m:'aeropress',dose:11,ratio:200/11,tech:'aero'}}
};
const DEF={m:'v60',dose:15,ratio:16,tech:'continuo',roast:'mclara',proc:'lavado',alt:'alta',notes:['floral','citrico'],goal:'equilibrio',gr:'com',off:{g:0,t:0},snd:true,ref:null,tds:null,bev:null};
const KEY='filtrados.v1',KC='filtrados.cafes.v1';
const ls={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

let s=Object.assign(clone(DEF),ls.get(KEY,{})||{});
function fix(){
 if(!M[s.m])s.m='v60';if(!R[s.roast])s.roast='mclara';if(!P[s.proc])s.proc='lavado';if(!A[s.alt])s.alt='alta';if(!GO[s.goal])s.goal='equilibrio';if(!GR[s.gr])s.gr='com';if(!T[s.tech])s.tech='pulsos';
 if(!Array.isArray(s.notes))s.notes=[];s.notes=s.notes.filter(k=>N[k]);
 if(!s.off||typeof s.off!=='object')s.off={g:0,t:0};s.off={g:+s.off.g||0,t:+s.off.t||0};
 s.dose=clamp(+s.dose||15,5,80);s.ratio=clamp(+s.ratio||16,12,19);s.snd=s.snd!==false;
 if(!REF[s.ref])s.ref=null;s.tds=+s.tds>0?+s.tds:null;s.bev=+s.bev>0?+s.bev:null;
}
fix();
let cafes=ls.get(KC,[]);if(!Array.isArray(cafes))cafes=[];
let hist=[],log='',rec=null,DG=null,X=t=>0,Y=g=>0;
let run=false,el=0,t0=0,raf=0,lastIdx=-2,ac=null;

const techs=()=>s.m==='clever'?['inmersion']:s.m==='aeropress'?['aero']:['pulsos','clasico','m46','continuo'];
function sug(){
 const go=GO[s.goal],r=R[s.roast];
 const ns=clamp(s.notes.reduce((a,k)=>a+N[k][1],0),-2,2);
 const a=go.s+ns;
 let t;
 if(s.m==='clever')t='inmersion';
 else if(s.m==='aeropress')t='aero';
 else if(s.roast==='oscura'||s.roast==='moscura')t='clasico';
 else if(s.m==='chemex')t=a>=1?'continuo':'clasico';
 else if(a>=2)t='continuo';
 else if(a<=-2)t='pulsos';
 else if(s.m==='kalita')t='pulsos';
 else t='m46';
 const ratio=t==='m46'?15:t==='aero'?200/11:Math.round((16+go.r+r.r)*2)/2;
 return {ratio,tech:t};
}
const baseOf=()=>s.ref?{ratio:REF[s.ref].set.ratio,tech:REF[s.ref].set.tech}:sug();

function sched(C,W,r,m,sh){
 const st=[];let to=0;
 const pour=(t,target,h,x,dur)=>{const add=target-to;to=target;st.push({t:Math.round(t),add,to,h,x,dur:dur||Math.max(6,Math.round(add/5))})};
 const note=(t,h,x)=>st.push({t:Math.round(t),add:0,to,h,x,dur:0});
 const b=Math.round(C*r.bl),bt=r.bt;
 let fin=[m.fin[0]+sh,m.fin[1]+sh];
 if(s.tech==='pulsos'){
  const gap=s.m==='chemex'?35:25;
  pour(0,b,'Bloom','Moja todo el café y haz un remolino suave para que no queden grumos secos.');
  for(let i=1;i<=4;i++)pour(bt+(i-1)*gap,i<4?Math.round(b+(W-b)*i/4):W,'Vertido '+i,i<4?'En círculos pequeños desde el centro, sin tocar el papel.':'Último vertido; al terminar, remolino suave (Rao spin) para aplanar la cama.');
 }else if(s.tech==='clasico'){
  pour(0,b,'Bloom','Moja todo el café y haz un remolino suave.');
  pour(bt,Math.round(W*.6),'Primer vertido','En espiral y constante hasta el 60 % del agua.');
  pour(bt+(s.m==='chemex'?60:45),W,'Segundo vertido','Completa el agua en espiral y termina con un remolino suave (Rao spin).');
 }else if(s.tech==='m46'){
  const w4=W*.4,f=s.goal==='cuerpo'?5/12:s.goal==='claridad'?7/12:.5;
  pour(0,Math.round(w4*f),'Vertido 1 · fase 40 %','Hace de bloom. '+(f<.5?'Más pequeño que el segundo: más dulzor.':f>.5?'Más grande que el segundo: más acidez y brillo.':'Igual al segundo: equilibrio entre acidez y dulzor.'));
  pour(45,Math.round(w4),'Vertido 2 · fase 40 %','Completa el primer 40 % del agua.');
  const n=s.goal==='claridad'?2:3;
  [90,135,180].slice(0,n).forEach((t,i)=>pour(t,i<n-1?Math.round(w4+W*.6*(i+1)/n):W,'Vertido '+(i+3)+' · fase 60 %',i===0?(n===2?'Fase 2 en dos vertidos: menos cuerpo, taza más ligera.':'Fase 2 en tres vertidos: más cuerpo e intensidad.'):'En espiral, sin prisa.'));
  fin=[210,225];
 }else if(s.tech==='continuo'){
  const bb=Math.max(b,Math.round(C*3));
  pour(0,bb,'Bloom','Moja todo el café y haz un remolino firme.');
  const dur=clamp(Math.round((W-bb)/3.5),40,110);
  pour(bt,W,'Vertido continuo','Lento y constante, en círculos pequeños, durante unos '+fmt(dur)+'.',dur);
  note(bt+dur+5,'Rao spin','Gira suavemente el gotero para aplanar la cama y evitar canales por las paredes; deja drenar.');
 }else if(s.tech==='aero'){
  pour(0,W,'Todo el agua','Rápido y con decisión para mojar toda la cama, sin remover.',10);
  note(10,'Sellar','Pon el émbolo 1 cm dentro de la cámara para hacer vacío y que no gotee. Infusión quieta, sin tocar, hasta 2:00.');
  note(120,'Remolino','Sujeta cámara y émbolo juntos, haz un remolino suave de 3 s para bajar los finos de las paredes y deja reposar.');
  note(150,'Prensar','Presión constante y moderada durante unos 30 s.');
  fin=[180,180];
 }else{
  const steep={clara:150,mclara:135,media:120,moscura:105,oscura:90}[s.roast];
  pour(0,W,'Todo el agua','Sobre el café, en unos 20 s, con el Clever apoyado en la mesa.',20);
  note(30,'Remover','Remueve suavemente 3 veces para mojar todo el café y tapa.');
  note(steep,'Romper la costra','Remueve 3 veces más y deja que se asiente unos segundos.');
  note(steep+15,'Drenar','Coloca el Clever sobre la taza para abrir la válvula.');
  fin=[steep+75,steep+105];
 }
 note(fin[0],'Fin',s.tech==='aero'?'Detente al oír el siseo del aire: forzar el final pasa aceites amargos a la taza.':'El drenado debería terminar entre '+fmt(fin[0])+' y '+fmt(fin[1])+'.');
 return {st,fin};
}

function recipe(){
 const m=M[s.m],r=R[s.roast],p=P[s.proc],al=A[s.alt],go=GO[s.goal],tc=T[s.tech];
 const C=s.dose,W=Math.round(C*s.ratio);
 const ref=REF[s.ref];
 let temp=Math.round(r.t+p.t+al.t+(m.t||0)+s.off.t),um=Math.round((m.g+r.g+p.g+al.g+go.g+tc.g+(C-m.d)*5+s.off.g)/10)*10;
 if(ref){temp=ref.temp+s.off.t;um=ref.um+s.off.g}
 temp=clamp(temp,80,100);um=clamp(um,350,1400);
 const sh=clamp(Math.round((C-m.d)*4),-20,60);
 const {st,fin}=sched(C,W,r,m,sh);
 return {C,W,temp,um,steps:st,fin,cup:Math.max(0,Math.round(W-C*2))};
}

const gdesc=u=>u<550?'Fina-media, como sal fina':u<700?'Media-fina, como azúcar':u<850?'Media, como arena de playa':u<1000?'Media-gruesa, como sal marina':'Gruesa, como sal en grano';
const bean=c=>`<svg class="bean" width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><ellipse cx="10" cy="10" rx="6.5" ry="9" transform="rotate(28 10 10)" fill="${c}" stroke="currentColor" stroke-opacity=".25"/><path d="M8 3.5q5 6.5-.5 13" fill="none" stroke="#f7ede4" stroke-opacity=".55" stroke-width="1.3" transform="rotate(28 10 10)"/></svg>`;
const chip=(k,label,on)=>`<button type="button" class="chip" data-k="${k}" aria-pressed="${on}">${label}</button>`;
const same=(p)=>p.roast===s.roast&&p.proc===s.proc&&p.alt===s.alt&&p.goal===s.goal&&p.notes.length===s.notes.length&&p.notes.every(n=>s.notes.includes(n));
const offText=d=>{const o=[];if(d.g)o.push(d.g<0?`molienda ${-d.g} µm más fina`:`molienda ${d.g} µm más gruesa`);if(d.t)o.push(`${d.t>0?'+':'−'}${Math.abs(d.t)} °C`);if(d.r)o.push(d.r<0?'ratio medio punto más corto':'ratio medio punto más largo');const t=o.join(', ');return t.charAt(0).toUpperCase()+t.slice(1)};

function dripSVG(){
 const sh=M[s.m].sh,ch=sh==='chemex';
 const G=ch?{top:6,bot:66,ctop:70,cbot:146}:sh==='aero'?{top:10,bot:98,ctop:116,cbot:148}:{top:20,bot:sh==='cone'?104:100,ctop:116,cbot:148};
 const body={cone:'M8 20H112L70 104H50Z',flat:'M12 20H108L90 100H30Z',clever:'M10 20H110L86 100H34Z',chemex:'M14 6H106L66 66H54Z',aero:'M34 10H86V98H34Z'}[sh];
 const cup=ch?'M54 66H66L104 132Q108 146 94 146H26Q12 146 16 132Z':'M28 116H92V140Q92 148 84 148H36Q28 148 28 140Z';
 let o=`<defs><clipPath id="cb"><path d="${body}"/></clipPath><clipPath id="cc"><path d="${cup}"/></clipPath></defs>`;
 o+=`<g clip-path="url(#cc)"><rect id="dc" x="0" width="120" y="${G.cbot}" height="0" fill="#9a5b33"/></g>`;
 o+=`<path d="${cup}" fill="none" stroke="#f7ede4" stroke-width="2.5" stroke-linejoin="round"/>`;
 if(!ch)o+=`<path d="M92 122h6q8 0 8 8v2q0 8-8 8h-6" fill="none" stroke="#f7ede4" stroke-width="2.5"/>`;
 o+=`<g clip-path="url(#cb)"><rect id="dw" x="0" width="120" y="${G.bot}" height="0" fill="#c98a55" opacity=".8"/><rect x="0" width="120" y="${G.bot-20}" height="20" fill="#5b3720"/></g>`;
 if(s.m==='origami')for(let k=1;k<6;k++)o+=`<line x1="${8+k*104/6}" y1="20" x2="${50+k*20/6}" y2="104" stroke="#f7ede4" stroke-opacity=".3"/>`;
 if(s.m==='kalita')o+=`<path d="M20 30q4 6 0 12t0 12M100 30q-4 6 0 12t0 12" fill="none" stroke="#f7ede4" stroke-opacity=".35"/>`;
 o+=`<path d="${body}" fill="none" stroke="#f7ede4" stroke-width="2.5" stroke-linejoin="round"/>`;
 o+=ch?`<path d="M50 57H70L76 76H44Z" fill="#b07444"/><circle cx="60" cy="80" r="2.5" fill="#b07444"/>`:sh==='aero'?`<path d="M26 10H94" stroke="#f7ede4" stroke-width="3" stroke-linecap="round"/><rect x="30" y="${G.bot}" width="60" height="7" rx="2" fill="#f7ede4"/>`:`<rect x="34" y="${G.bot}" width="52" height="6" rx="2" fill="#f7ede4"/>`;
 $('drip').innerHTML=o;DG=G;
}

function draw(){
 const svg=$('chart'),w=svg.clientWidth||600,h=220,W=rec.W,fin=rec.fin;
 const pl=4,pr=8,pt=28,pb=30,tmax=fin[1]+20;
 X=t=>pl+(w-pl-pr)*clamp(t,0,tmax)/tmax;Y=g=>h-pb-(h-pt-pb)*g/W;
 const pts=[[0,0]];let prev=0;
 const pours=rec.steps.filter(p=>p.add>0);
 pours.forEach(p=>{pts.push([p.t,prev],[p.t+p.dur,p.to]);prev=p.to});
 pts.push([tmax,prev]);
 const d='M'+pts.map(([t,g])=>X(t).toFixed(1)+','+Y(g).toFixed(1)).join('L');
 const fx=X(fin[0]),fw=Math.max(4,X(fin[1])-fx);
 let o=`<rect x="${fx}" y="${pt}" width="${fw}" height="${h-pt-pb}" rx="3" fill="#ff6b5e" opacity=".2"/>`;
 o+=`<text x="${Math.min(w-pr,fx+fw)}" y="${pt-10}" text-anchor="end" fill="#ffb3a9" font-size="13" font-weight="700">Fin ${fmt(fin[0])}${fin[1]>fin[0]?'–'+fmt(fin[1]):''}</text>`;
 o+=`<line x1="${pl}" x2="${w-pr}" y1="${h-pb}" y2="${h-pb}" stroke="#cdb6a4" stroke-opacity=".45"/>`;
 for(let t=0;t<=tmax;t+=30){const x=X(t);o+=`<line x1="${x}" x2="${x}" y1="${h-pb}" y2="${h-pb+(t%60?4:7)}" stroke="#cdb6a4" stroke-opacity=".6"/>`;if(t%60===0)o+=`<text x="${x}" y="${h-8}" text-anchor="${t===0?'start':'middle'}" fill="#cdb6a4" font-size="13">${fmt(t)}</text>`}
 o+=`<path d="${d}L${X(tmax)},${Y(0)}L${X(0)},${Y(0)}Z" fill="#e9b27f" opacity=".2"/><path d="${d}" fill="none" stroke="#e9b27f" stroke-width="2.5" stroke-linejoin="round"/>`;
 pours.forEach((p,i)=>{
  const x0=X(p.t+p.dur),x1=i<pours.length-1?X(pours[i+1].t):w,txt=p.to+' g',tw=txt.length*7.6;
  if(x1-x0<tw+8&&i<pours.length-1)return;
  let y=Y(p.to)+18;if(y>h-pb-4)y=Y(p.to)-8;
  const end=x0+5+tw>w-pr;
  o+=`<text x="${end?w-pr:x0+5}" y="${y}" text-anchor="${end?'end':'start'}" fill="#f7ede4" font-size="13" font-weight="700">${txt}</text>`;
 });
 o+=`<line id="ph" y1="${pt-4}" y2="${h-pb}" x1="${X(0)}" x2="${X(0)}" stroke="#ff6b5e" stroke-width="2"/><circle id="pd" r="5.5" cx="${X(0)}" cy="${Y(0)}" fill="#ff6b5e" stroke="#26150c" stroke-width="2"/>`;
 svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.setAttribute('height',h);
 svg.innerHTML=o;
}

function poured(t){let v=0;for(const p of rec.steps){if(!p.add)continue;if(t>=p.t+p.dur)v=p.to;else{if(t>p.t)v+=p.add*(t-p.t)/p.dur;break}}return v}
const lbl=p=>p.add?`${p.h} → ${p.to} g`:p.h;

function upd(){
 const t=el,st=rec.steps,W=rec.W,fin0=rec.fin[0];
 let idx=-1;if(run||t>0)st.forEach((p,i)=>{if(p.t<=t)idx=i});
 const pg=poured(t);
 $('clock').textContent=fmt(Math.floor(t));
 $('scale').textContent='En la báscula: '+Math.round(pg)+' g de '+W+' g';
 if(idx<0){$('now').textContent='Listo para empezar';$('tip').textContent='Filtro enjuagado, café nivelado y báscula en cero.';$('next').textContent='Primer paso: '+lbl(st[0])}
 else{
  const p=st[idx],n=st[idx+1];
  $('now').textContent=p.add?`${p.h}: vierte hasta ${p.to} g`:p.h;
  $('tip').textContent=p.x;
  $('next').textContent=n?`Siguiente en ${fmt(Math.ceil(n.t-t))}: ${lbl(n)}`:(t<rec.fin[1]?'Deja que termine de drenar.':'Listo: sirve y prueba.');
 }
 const ph=$('ph'),pd=$('pd');
 if(ph){const x=X(t);ph.setAttribute('x1',x);ph.setAttribute('x2',x);pd.setAttribute('cx',x);pd.setAttribute('cy',Y(pg))}
 const fc=Math.max(1,W-2*s.dose),imm=s.tech==='inmersion'||s.tech==='aero';let dr;
 if(imm){const td=(st.find(p=>p.h==='Drenar'||p.h==='Prensar')||{t:fin0-60}).t;dr=t<td?0:fc*clamp((t-td)/Math.max(1,fin0-td),0,1)}
 else dr=Math.min(Math.max(0,pg-2*s.dose),fc*clamp((t-20)/Math.max(1,fin0-20),0,1));
 const lv=clamp((pg-dr)/(W*(imm?1:.6)),0,1),cl=clamp(dr/fc,0,1);
 const dw=$('dw'),dc=$('dc');
 if(dw){const y=DG.bot-20-lv*(DG.bot-20-DG.top-4);dw.setAttribute('y',y);dw.setAttribute('height',DG.bot-y);const cy=DG.cbot-cl*(DG.cbot-DG.ctop-4);dc.setAttribute('y',cy);dc.setAttribute('height',DG.cbot-cy)}
 if(idx!==lastIdx){if(run&&idx>lastIdx)beep();lastIdx=idx;mark(idx)}
 $('go').textContent=run?'Pausar':el>0?'Seguir':'Iniciar';
}
function mark(idx){[...$('steps').children].forEach((li,i)=>{li.classList.toggle('on',i===idx);li.classList.toggle('done',i<idx)})}
function beep(){if(!s.snd||!ac)return;try{const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.frequency.value=880;g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.25,n+.02);g.gain.exponentialRampToValueAtTime(.0001,n+.35);o.connect(g);g.connect(ac.destination);o.start(n);o.stop(n+.4)}catch(e){}}
function loop(){el=(performance.now()-t0)/1000;upd();if(run)raf=requestAnimationFrame(loop)}

function render(src){
 const g=sug();
 if(!techs().includes(s.tech))s.tech=g.tech;
 rec=recipe();
 $('meth').innerHTML=Object.entries(M).map(([k,v])=>chip(k,v.n,s.m===k)).join('');
 $('doses').innerHTML=[12,15,18,20,25,30].map(d=>chip(d,d+' g',s.dose===d)).join('');
 if(src!=='dose')$('dose').value=s.dose;
 if(src!=='water')$('water').value=rec.W;
 $('ratio').value=s.ratio;$('rout').textContent='1:'+nf(s.ratio);
 const bs=baseOf(),ref=REF[s.ref];
 const rs=$('rsug');rs.hidden=s.ratio===bs.ratio;rs.textContent=(ref?'Usar el de la receta 1:':'Usar sugerido 1:')+nf(bs.ratio);
 $('temp').textContent=rec.temp+' °C';
 $('temps').textContent=rec.temp>=95?'Agua casi hirviendo':rec.temp>=90?'Hervida y reposada cerca de 1 min':'Hervida y reposada 2 a 3 min';
 $('grind').textContent=rec.um+' µm';$('grinds').textContent=gdesc(rec.um);
 $('gr').value=s.gr;$('grv').textContent=GR[s.gr].f?'≈ '+GR[s.gr].f(rec.um):'';
 $('cup').textContent='≈ '+rec.cup+' ml';
 $('time').textContent=rec.fin[0]===rec.fin[1]?fmt(rec.fin[0]):fmt(rec.fin[0])+'–'+fmt(rec.fin[1]);
 $('times').textContent=T[s.tech].n;
 $('tech').innerHTML=techs().map(k=>chip(k,T[k].n+(k===g.tech?' <span class="tag">sugerida</span>':''),s.tech===k)).join('');
 $('refs').innerHTML=Object.entries(REF).map(([k,r])=>`<button type="button" class="ref" data-k="${k}" aria-pressed="${s.ref===k}"><b>${r.n}</b><span>${r.x}</span><em>${s.ref===k?'Receta cargada':'Cargar receta'}</em></button>`).join('');
 $('minfo').innerHTML=`<b>${M[s.m].n}:</b> ${M[s.m].i}`;
 $('tdesc').textContent=T[s.tech].d;
 $('steps').innerHTML=rec.steps.map(p=>`<li><time>${fmt(p.t)}</time><div><b>${p.h}</b><span>${p.x}</span></div><div class="tgt">${p.add?p.to+' g<small>+'+p.add+' g</small>':''}</div></li>`).join('');
 const nl=s.notes.map(k=>N[k][0].toLowerCase());
 let why;
 if(ref)why=[`<b>Receta de tu cuaderno:</b> ${ref.n}. La temperatura (${ref.temp} °C) y la molienda (${ref.um} µm) son las de la receta y no dependen del perfil del café; si cambias el perfil, vuelves a la receta sugerida.`,`<b>${T[s.tech].n}:</b> ${T[s.tech].w}`];
 else{
  why=[`<b>Tostión ${R[s.roast].n.toLowerCase()}:</b> ${R[s.roast].w}`,`<b>${P[s.proc].n}:</b> ${P[s.proc].w}`];
  if(A[s.alt].w)why.push(`<b>${A[s.alt].n}:</b> ${A[s.alt].w}`);
  why.push(techs().length>1?`<b>${T[g.tech].n}</b> por ${GO[s.goal].n.toLowerCase()}${nl.length?' y notas '+nl.join(', '):''}: ${T[g.tech].w}`:`<b>${T[g.tech].n}:</b> ${T[g.tech].w}`);
  why.push(`<b>Ratio 1:${nf(g.ratio)}:</b> ${g.tech==='m46'?'la proporción del 4:6 original.':g.tech==='aero'?'la proporción de la receta de AeroPress de tu cuaderno (11 g para 200 g).':GO[s.goal].w+(R[s.roast].r?' Con tostión oscura se alarga medio punto para suavizar el amargor.':'')}`);
  if(s.tech!==g.tech)why.push(`<b>Elegiste ${T[s.tech].n}:</b> la sugerida para este café es ${T[g.tech].n}.`);
  if(rec.temp<90)why.push('<b>Por debajo de 90 °C:</b> tu cuaderno recomienda trabajar entre 90 y 96 °C; bajar de ahí solo se justifica en tostiones oscuras o cafés muy solubles.');
 }
 if(s.m==='aeropress'&&rec.W>250)why.push('<b>AeroPress llena:</b> en posición estándar caben unos 250 g de agua; baja la dosis o el ratio.');
 if(s.m==='chemex'&&s.dose<20)why.push('<b>Chemex con poca dosis:</b> su filtro grueso drena muy rápido con menos de 20 g; sube la dosis o afina la molienda.');
 if(s.m==='clever')why.push('<b>Clever:</b> el tiempo de reposo cambia con la tostión; más claro, más reposo.');
 $('why').innerHTML=why.map(x=>`<li>${x}</li>`).join('');
 $('pre').innerHTML=PRE.map((p,i)=>`<button type="button" class="pre" data-i="${i}" aria-pressed="${same(p.p)}"><b>${p.n}</b><span>${p.x}</span></button>`).join('');
 $('roast').innerHTML=Object.entries(R).map(([k,v])=>chip(k,bean(v.c)+v.n,s.roast===k)).join('');
 $('proc').innerHTML=Object.entries(P).map(([k,v])=>chip(k,v.n,s.proc===k)).join('');
 $('alt').innerHTML=Object.entries(A).map(([k,v])=>chip(k,v.n,s.alt===k)).join('');
 $('notes').innerHTML=Object.entries(N).map(([k,v])=>chip(k,v[0],s.notes.includes(k))).join('');
 $('goal').innerHTML=Object.entries(GO).map(([k,v])=>chip(k,v.n,s.goal===k)).join('');
 $('saved').innerHTML=cafes.length?cafes.map((c,i)=>`<div class="sv"><div><b>${esc(c.n)}</b><span>${esc((M[c.p.m]||M.v60).n)} · ${esc(nf(+c.p.dose||0))} g · 1:${esc(nf(+c.p.ratio||0))} · tostión ${esc(((R[c.p.roast]||R.media).n).toLowerCase())}</span></div><button type="button" class="chip" data-a="load" data-i="${i}">Cargar</button><button type="button" class="chip" data-a="del" data-i="${i}" aria-label="Borrar ${esc(c.n)}">Borrar</button></div>`).join(''):'<p class="empty">Guarda aquí los cafés que tienes en casa con su receta ya ajustada.</p>';
 $('taste').innerHTML=TASTE.map((t,i)=>`<button type="button" class="tb" data-i="${i}"><b>${t.h}</b><span>${t.x}</span><em>${offText(t.d)}</em></button>`).join('');
 const parts=[];
 if(s.off.g)parts.push(`molienda ${s.off.g>0?'+':'−'}${Math.abs(s.off.g)} µm`);
 if(s.off.t)parts.push(`${s.off.t>0?'+':'−'}${Math.abs(s.off.t)} °C`);
 if(s.ratio!==bs.ratio)parts.push(`ratio 1:${nf(s.ratio)} (base 1:${nf(bs.ratio)})`);
 if(s.tech!==bs.tech)parts.push(T[s.tech].n);
 $('adj').textContent=(log?log+'. ':'')+(parts.length?'Cambios sobre la receta base: '+parts.join(' · '):'Estás en la receta base.');
 $('undo').disabled=!hist.length;$('base').disabled=!parts.length;
 $('snd').checked=s.snd;
 dripSVG();draw();lastIdx=-2;upd();xcalc();drawEC();
 ls.set(KEY,s);
}

let XE={ey:0,tds:0};
function xcalc(){
 const tE=$('tds'),bE=$('bev'),tds=s.tds??1.35,bev=s.bev??rec.cup;
 if(document.activeElement!==tE)tE.value=s.tds??1.35;
 if(document.activeElement!==bE)bE.value=s.bev??rec.cup;
 const n=[];if(s.tds==null)n.push('TDS de ejemplo: escribe el que mediste.');if(s.bev==null)n.push('Bebida estimada como agua menos 2 veces el café; pésala para más precisión.');
 $('xnote').textContent=n.join(' ');
 const ey=bev*tds/s.dose;XE={ey,tds};
 $('eyv').textContent=nf(ey)+' %';$('tdsv').textContent=tds.toFixed(2).replace('.',',')+' %';
 const lo=ey<18,hi=ey>22,wk=tds<1.15,st=tds>1.45,fx=[];
 if(lo)fx.push(0);if(hi)fx.push(1);if(wk)fx.push(2);if(st)fx.push(3);
 $('diag').textContent=fx.length?(lo?'Subextraído':hi?'Sobreextraído':'Extracción en rango')+' y '+(wk?'débil':st?'fuerte':'fuerza en rango')+'.':'En la zona objetivo SCA: mantén los parámetros y anótalos para repetirlos.';
 $('xfix').innerHTML=fx.map(i=>`<button type="button" class="chip" data-i="${i}">Aplicar: ${offText(TASTE[i].d).toLowerCase()}</button>`).join('');
}
function drawEC(){
 const svg=$('ec'),w=svg.clientWidth||500,h=260,pl=44,pr=10,pt=12,pb=42;
 const ex=v=>pl+(w-pl-pr)*(clamp(v,14,26)-14)/12,ty=v=>h-pb-(h-pt-pb)*(clamp(v,.9,1.7)-.9)/.8;
 const tx=(x,y,t,a,st)=>`<text x="${x}" y="${y}" text-anchor="${a||'middle'}" font-size="13" style="fill:var(--mut);${st||''}">${t}</text>`;
 let o='';
 for(let e=14;e<=26;e+=2){const x=ex(e);o+=`<line x1="${x}" x2="${x}" y1="${pt}" y2="${h-pb}" style="stroke:var(--line)"/>`+tx(x,h-pb+18,e)}
 for(const t of [.9,1.1,1.3,1.5,1.7]){const y=ty(t);o+=`<line x1="${pl}" x2="${w-pr}" y1="${y}" y2="${y}" style="stroke:var(--line)"/>`+tx(pl-8,y+4,t.toFixed(1).replace('.',','),'end')}
 const bw=ex(22)-ex(18);
 o+=`<rect x="${ex(18)}" y="${ty(1.45)}" width="${bw}" height="${ty(1.15)-ty(1.45)}" rx="4" style="fill:var(--acc);fill-opacity:.12;stroke:var(--acc)"/>`;
 o+=tx(ex(20),ty(1.45)+17,bw>110?'Objetivo SCA':'SCA','middle','fill:var(--acc);font-weight:700');
 o+=tx(ex(16),ty(1.3)+4,'Subextraído')+tx(ex(24),ty(1.3)+4,'Sobreextraído')+tx(ex(20),ty(1.62)+4,'Fuerte')+tx(ex(20),ty(.98)+4,'Débil');
 o+=tx((pl+w-pr)/2,h-4,'Rendimiento EY (%)')+tx(pl+6,pt+16,'TDS (%)','start');
 const px=ex(XE.ey),py=ty(XE.tds),rt=px<w-90;
 o+=`<circle cx="${px}" cy="${py}" r="7" style="fill:var(--ink);stroke:var(--bg);stroke-width:2"/>`+tx(rt?px+12:px-12,py-10,'Tu taza',rt?'start':'end','fill:var(--ink);font-weight:700');
 svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.setAttribute('height',h);svg.innerHTML=o;
}
function applyTaste(i){
 const t=TASTE[i];
 hist.push({off:{...s.off},ratio:s.ratio,tech:s.tech});
 s.off.g+=t.d.g||0;s.off.t+=t.d.t||0;s.ratio=clamp(s.ratio+(t.d.r||0),12,19);
 log=`${t.h}: ${offText(t.d).toLowerCase()}`;render();
}

function reSug(){const g=sug();s.ratio=g.ratio;s.tech=g.tech;s.ref=null;hist=[];log=''}
const pick=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b)fn(b)});

$('gr').innerHTML=Object.entries(GR).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');
pick('meth',b=>{s.m=b.dataset.k;s.ref=null;s.tech=sug().tech;render()});
pick('refs',b=>{const r=REF[b.dataset.k];Object.assign(s,clone(r.set));s.ref=b.dataset.k;s.off={g:0,t:0};hist=[];log='Receta de tu cuaderno: '+r.n;render()});
pick('doses',b=>{s.dose=+b.dataset.k;render()});
$('dm').onclick=()=>{s.dose=clamp(Math.ceil(s.dose)-1,5,80);render()};
$('dp').onclick=()=>{s.dose=clamp(Math.floor(s.dose)+1,5,80);render()};
$('dose').addEventListener('input',e=>{const v=parseFloat(e.target.value);if(v>=5&&v<=80){s.dose=v;render('dose')}});
$('dose').addEventListener('change',()=>render());
$('water').addEventListener('input',e=>{const v=parseFloat(e.target.value);if(v>=50&&v<=1600){s.dose=clamp(Math.round(v/s.ratio*10)/10,5,80);render('water')}});
$('water').addEventListener('change',()=>render());
$('ratio').addEventListener('input',e=>{s.ratio=+e.target.value;render()});
$('rsug').onclick=()=>{s.ratio=sug().ratio;render()};
$('gr').addEventListener('change',e=>{s.gr=e.target.value;render()});
pick('tech',b=>{s.tech=b.dataset.k;if(s.ref&&REF[s.ref].set.tech!==s.tech)s.ref=null;render()});
['roast','proc','alt','goal'].forEach(k=>pick(k,b=>{s[k]=b.dataset.k;reSug();render()}));
pick('notes',b=>{const k=b.dataset.k;s.notes=s.notes.includes(k)?s.notes.filter(n=>n!==k):[...s.notes,k];reSug();render()});
pick('pre',b=>{Object.assign(s,clone(PRE[+b.dataset.i].p));s.off={g:0,t:0};reSug();log='Perfil: '+PRE[+b.dataset.i].n;render()});
$('sf').addEventListener('submit',e=>{
 e.preventDefault();
 const n=$('cname').value.trim()||`${R[s.roast].n}, ${P[s.proc].n.toLowerCase()}`;
 const item={n,p:{m:s.m,dose:s.dose,ratio:s.ratio,tech:s.tech,roast:s.roast,proc:s.proc,alt:s.alt,notes:[...s.notes],goal:s.goal,off:{...s.off},ref:s.ref}};
 const i=cafes.findIndex(c=>c.n.toLowerCase()===n.toLowerCase());
 if(i>=0)cafes[i]=item;else cafes.unshift(item);
 ls.set(KC,cafes);$('cname').value='';log='Guardado: '+n;render();
});
pick('saved',b=>{
 const i=+b.dataset.i,c=cafes[i];if(!c)return;
 if(b.dataset.a==='load'){Object.assign(s,clone(c.p));s.ref=c.p.ref||null;fix();hist=[];log='Cargado: '+c.n;render();return}
 if(b.dataset.arm){cafes.splice(i,1);ls.set(KC,cafes);render();return}
 b.dataset.arm='1';b.textContent='¿Borrar?';setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.textContent='Borrar'}},3000);
});
pick('taste',b=>applyTaste(+b.dataset.i));
pick('xfix',b=>applyTaste(+b.dataset.i));
$('tds').addEventListener('input',e=>{const v=parseFloat(e.target.value);s.tds=v>0&&v<5?v:null;xcalc();drawEC();ls.set(KEY,s)});
$('bev').addEventListener('input',e=>{const v=parseFloat(e.target.value);s.bev=v>0?v:null;xcalc();drawEC();ls.set(KEY,s)});
$('undo').onclick=()=>{const h=hist.pop();if(h){s.off=h.off;s.ratio=h.ratio;s.tech=h.tech;log='Último ajuste deshecho'}render()};
$('base').onclick=()=>{hist.push({off:{...s.off},ratio:s.ratio,tech:s.tech});const g=baseOf();s.off={g:0,t:0};s.ratio=g.ratio;s.tech=g.tech;log='De vuelta a la receta base';render()};
$('snd').addEventListener('change',e=>{s.snd=e.target.checked;ls.set(KEY,s)});
$('go').onclick=()=>{
 if(run){run=false;cancelAnimationFrame(raf);upd();return}
 try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume&&ac.resume()}catch(e){ac=null}
 run=true;t0=performance.now()-el*1000;loop();
};
$('rs').onclick=()=>{run=false;cancelAnimationFrame(raf);el=0;lastIdx=-2;upd()};
$('cp').onclick=()=>{
 const b=$('cp'),gf=GR[s.gr].f;
 const L=[`${M[s.m].n} · ${T[s.tech].n}`,`${nf(s.dose)} g de café · ${rec.W} g de agua · 1:${nf(s.ratio)}`,`${rec.temp} °C · molienda ${rec.um} µm${gf?' (≈ '+gf(rec.um)+' en '+GR[s.gr].n+')':''}`,''];
 rec.steps.forEach(p=>L.push(`${fmt(p.t)}  ${p.h}${p.add?' → '+p.to+' g (+'+p.add+' g)':''}`));
 const txt=L.join('\n'),done=ok=>{b.textContent=ok?'Copiada':'No se pudo copiar';setTimeout(()=>b.textContent='Copiar receta',1800)};
 try{navigator.clipboard.writeText(txt).then(()=>done(1),()=>done(0))}catch(e){done(0)}
};
const ro=new ResizeObserver(()=>{if(rec){draw();upd();drawEC()}});
ro.observe($('chart'));ro.observe($('ec'));
render();
try{if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
}
