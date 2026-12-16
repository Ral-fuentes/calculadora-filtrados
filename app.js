// Calculadora de filtrados: navegación móvil, cálculo de recetas, cronómetro con Wake Lock y extracción SCA.
{
const $=i=>document.getElementById(i);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const fmt=t=>{t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const nf=v=>String(Math.round(v*10)/10).replace('.',',');
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const sameRatio=(a,b)=>Math.abs(a-b)<0.005;

const M={
 v60:{n:'V60',g:650,d:15,fin:[180,210],sh:'cone',i:'Cono de 60° con estrías en espiral y un solo orificio grande: el flujo depende sobre todo de tu vertido y de la molienda.'},
 kalita:{n:'Kalita Wave',g:700,d:15,fin:[195,225],sh:'flat',i:'Fondo plano con tres orificios y filtro ondulado: lecho parejo y extracción uniforme; perdona más los vertidos irregulares.'},
 origami:{n:'Origami',g:660,d:15,fin:[180,210],sh:'origami',i:'Cono acanalado que acepta filtros cónicos u ondulados; con filtro cónico suele drenar más rápido que un V60.'},
 chemex:{n:'Chemex',g:850,d:25,fin:[240,285],sh:'chemex',i:'Filtro de papel grueso que retiene más aceites y finos: taza muy limpia, cuerpo ligero y drenado más lento.'},
 clever:{n:'Clever',g:800,d:15,fin:[180,210],sh:'clever',i:'Inmersión con válvula: el café reposa en el agua y drena al apoyar el Clever sobre la taza.'},
 aeropress:{n:'AeroPress',g:550,d:11,t:4,fin:[180,180],sh:'aero',i:'Inmersión con prensado manual y doble filtro de papel purgado a 95 °C: rápida, tolerante y muy limpia. En posición estándar admite unos 250 g de agua.'},
 cupping:{n:'Cupping SCA',g:850,d:8.25,fin:[240,240],sh:'cupping',i:'Protocolo físico de cata SCA (Ted Lingle): 8,25 g por 150 ml (0,055 g/ml), molienda 850 µm (70–75 % pasa Mesh 20) y 4:00 de infusión estática.'}
};
const R={
 clara:{n:'Clara',c:'#b47d4e',t:95,g:-40,r:0,bl:3,bt:45,w:'grano denso y poco soluble: agua muy caliente, molienda más fina y bloom de 3 veces el peso del café.'},
 mclara:{n:'Media-clara',c:'#8f5a33',t:93,g:-20,r:0,bl:3,bt:45,w:'todavía densa: agua caliente, molienda un poco más fina y bloom generoso.'},
 media:{n:'Media',c:'#6b3f21',t:91,g:0,r:0,bl:2.5,bt:40,w:'punto de partida neutro en temperatura y molienda.'},
 moscura:{n:'Media-oscura',c:'#4a2915',t:88,g:40,r:.5,bl:2.5,bt:35,w:'más soluble: bajamos la temperatura y abrimos la molienda para no sacar amargor.'},
 oscura:{n:'Oscura',c:'#2c170b',t:86,g:70,r:.5,bl:2,bt:30,w:'muy soluble: agua más fría, molienda gruesa, ratio más largo y poca agitación.'}
};
const P={
 lavado:{n:'Lavado',t:0,g:0,w:'despulpado inmediato y lavado: resalta la acidez más pura, brillo y características del terroir.'},
 honey:{n:'Honey',t:0,g:10,w:'conserva mucílago (Yellow/Red/Black Honey): balance entre claridad del lavado y cuerpo/dulzor del natural.'},
 natural:{n:'Natural',t:-1,g:20,w:'secado en cereza entera: cuerpo pesado, frutos rojos maduros y mayor solubilidad; 1 °C menos y molienda algo más gruesa.'},
 anaer:{n:'Anaeróbico',t:-2,g:30,w:'fermentación intensa: 2 °C menos y molienda más abierta para que no se vuelva licoroso ni astringente.'},
 carb:{n:'Maceración carbónica',t:-2,g:25,w:'fermentación controlada sin oxígeno (estilo Sasa Sestic): alta solubilidad y aromas complejos; 2 °C menos y molienda algo más gruesa.'}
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
 aero:{n:'Máxima claridad',g:0,d:'Receta de tu Bóveda (Gagné / Hoffmann): 11 g, 200 g (1:18,2), 99 °C, molienda media-fina y doble filtro de papel purgado a 95 °C. Todo el agua de golpe, sello 1 cm con el émbolo, infusión quieta hasta 2:00, remolino 3 s, reposo y prensado suave hasta oír el siseo.',w:'infusión quieta, sin remover, y prensado suave: taza muy limpia y clara.'},
 cupping:{n:'Protocolo Cupping SCA',g:0,d:'Protocolo físico de cata (Ted Lingle): 8,25 g por 150 ml (0,055 g/ml), molienda 850 µm (Mesh 20). Infusión de 4:00 sin tocar, romper costra con 3 empujes suaves, limpiar espuma y evaluar a 70 °C, 60 °C y 35–40 °C.',w:'inmersión sin filtro de papel para evaluar aroma, acidez, cuerpo y balance puros.'}
};
const fmtKUltra=c=>c<100?(c/10).toFixed(1):(Math.floor(c/10)+'.'+(c%10));
const dialKUltra=c=>Math.floor(c/100)+'.'+Math.floor((c%100)/10)+'.'+(c%10);
const fmtOde=k=>Math.floor(k/3)+['','⅓','⅔'][k%3];
const GR={
 kultra:{
  n:'1Zpresso K-Ultra',hint:'Externo: 100 clics/vuelta · 0,02 mm/clic',min:25,max:140,step:1,
  fromUm:u=>clamp(Math.round((u+20)/9.2),25,140),
  toUm:v=>Math.round(v*9.2-20),
  fmt:v=>fmtKUltra(v),
  sub:v=>`${v} clics · dial ${dialKUltra(v)}`,
  f:u=>{const c=clamp(Math.round((u+20)/9.2),25,140);return `${fmtKUltra(c)} (${c} clics)`}
 },
 kmax:{
  n:'1Zpresso K-Max / K-Plus',hint:'Externo: 90 clics/vuelta · 0,022 mm/clic',min:22,max:125,step:1,
  fromUm:u=>clamp(Math.round((u+20)/10.1),22,125),
  toUm:v=>Math.round(v*10.1-20),
  fmt:v=>(v/10).toFixed(1),
  sub:v=>`${v} clics (9 números/vuelta)`,
  f:u=>(clamp(Math.round((u+20)/10.1),22,125)/10).toFixed(1)+' en dial'
 },
 com:{
  n:'Comandante C40',hint:'Clics desde el cero (30 µm/clic)',min:10,max:45,step:1,
  fromUm:u=>clamp(Math.round(u/30),10,45),
  toUm:v=>Math.round(v*30),
  fmt:v=>v+' clics',
  sub:v=>'Comandante C40 estándar',
  f:u=>Math.round(u/30)+' clics'
 },
 zp6:{
  n:'1Zpresso ZP6 Special',hint:'Externo: 90 clics/vuelta · 0,022 mm/clic',min:20,max:85,step:1,
  fromUm:u=>clamp(Math.round((u+60)/16),20,85),
  toUm:v=>Math.round(v*16-60),
  fmt:v=>(v/10).toFixed(1),
  sub:v=>`${v} clics en dial ZP6`,
  f:u=>(clamp(Math.round((u+60)/16),20,85)/10).toFixed(1)+' en dial'
 },
 xultra:{
  n:'1Zpresso X-Ultra / X-Pro S',hint:'Externo: 60 clics/vuelta · 0,0125 mm/clic',min:45,max:195,step:1,
  fromUm:u=>clamp(Math.round((u+10)/5.8),45,195),
  toUm:v=>Math.round(v*5.8-10),
  fmt:v=>`${Math.floor(v/60)}.${Math.floor((v%60)/10)}.${v%10}`,
  sub:v=>`${v} clics (6 números/vuelta)`,
  f:u=>{const c=clamp(Math.round((u+10)/5.8),45,195);return `${Math.floor(c/60)}.${Math.floor((c%60)/10)}.${c%10} (${c} clics)`}
 },
 q2:{
  n:'1Zpresso Q Series / Q Air',hint:'Interno: 30 clics/vuelta · 0,025 mm/clic',min:18,max:80,step:1,
  fromUm:u=>clamp(Math.round(u/14),18,80),
  toUm:v=>Math.round(v*14),
  fmt:v=>v+' clics',
  sub:v=>`${Math.floor(v/30)} vuelta${Math.floor(v/30)===1?'':'s'} + ${v%30} clics`,
  f:u=>clamp(Math.round(u/14),18,80)+' clics'
 },
 k6:{
  n:'KINGrinder K6',hint:'Clics totales (60 clics/vuelta)',min:35,max:170,step:1,
  fromUm:u=>clamp(Math.round(u/7.8),35,170),
  toUm:v=>Math.round(v*7.8),
  fmt:v=>v+' clics',
  sub:v=>`${Math.floor(v/60)} vuelta${Math.floor(v/60)===1?'':'s'} + ${v%60}`,
  f:u=>clamp(Math.round(u/7.8),35,170)+' clics'
 },
 tim:{
  n:'Timemore C2 / C3',hint:'Clics desde el cero',min:8,max:34,step:1,
  fromUm:u=>clamp(Math.round(u/40),8,34),
  toUm:v=>Math.round(v*40),
  fmt:v=>v+' clics',
  sub:v=>'Timemore Chestnut C2 / C3',
  f:u=>Math.round(u/40)+' clics'
 },
 ode:{
  n:'Fellow Ode Gen 2',hint:'Posiciones 1 a 11 (en tercios)',min:3,max:33,step:1,
  fromUm:u=>clamp(Math.round((u-250)/85*3),3,33),
  toUm:v=>Math.round(250+(v/3)*85),
  fmt:v=>'pos. '+fmtOde(v),
  sub:v=>'Dial externo Fellow Ode Gen 2',
  f:u=>'pos. '+fmtOde(clamp(Math.round((u-250)/85*3),3,33))
 },
 enc:{
  n:'Baratza Encore',hint:'Posiciones 1 a 40',min:1,max:40,step:1,
  fromUm:u=>clamp(Math.round((u-230)/26),1,40),
  toUm:v=>Math.round(230+v*26),
  fmt:v=>'pos. '+v,
  sub:v=>'Anillo de ajuste Baratza Encore',
  f:u=>'pos. '+clamp(Math.round((u-230)/26),1,40)
 },
 um:{
  n:'Solo micras (µm)',hint:'Tamaño de partícula directo',min:250,max:1300,step:10,
  fromUm:u=>clamp(Math.round(u/10)*10,250,1300),
  toUm:v=>Math.round(v),
  fmt:v=>v+' µm',
  sub:v=>'Referencia directa en micras',
  f:null
 }
};
const K_RANGES=[
 {n:'Espresso',r:'3.0 – 4.5 (30–45 clics)',mid:38},
 {n:'Moka / Italiana',r:'5.0 – 6.0 (50–60 clics)',mid:55},
 {n:'AeroPress',r:'5.5 – 7.0 (55–70 clics)',mid:63},
 {n:'V60 / Origami',r:'7.0 – 8.2 (70–82 clics)',mid:76},
 {n:'Kalita / Clever',r:'7.8 – 9.0 (78–90 clics)',mid:84},
 {n:'Cupping SCA',r:'9.0 – 9.6 (850 µm · Mesh 20)',mid:94},
 {n:'Chemex / 4:6',r:'8.8 – 10.0 (88–100 clics)',mid:95},
 {n:'Cold Brew / Prensa',r:'10.5 – 12.0 (105–120 clics)',mid:112}
];
const PRE=[
 {n:'Etiopía lavado',x:'Yirgacheffe / Guji: jazmín, bergamota, té negro y cítricos finos',p:{roast:'clara',proc:'lavado',alt:'muy',notes:['floral','citrico'],goal:'claridad'}},
 {n:'Kenia SL28 / SL34',x:'Nyeri: acidez fosfórica brillante, grosella negra y cítricos',p:{roast:'clara',proc:'lavado',alt:'alta',notes:['frutos','citrico'],goal:'claridad'}},
 {n:'Colombia Huila / Nariño',x:'Caramelo, panela, manzana roja y gran balance diario',p:{roast:'media',proc:'lavado',alt:'alta',notes:['panela','chocolate'],goal:'equilibrio'}},
 {n:'Exótico fermentado',x:'Geisha / Bourbon Rosado en anaeróbico o maceración carbónica',p:{roast:'mclara',proc:'carb',alt:'alta',notes:['tropical','vinoso'],goal:'claridad'}},
 {n:'Honey dulce',x:'Yellow / Red Honey: panela, frutos rojos y cuerpo sedoso',p:{roast:'media',proc:'honey',alt:'alta',notes:['panela','frutos'],goal:'cuerpo'}},
 {n:'Tostión oscura',x:'Cerca del 2° crack (~224 °C): chocolate amargo y nuez',p:{roast:'oscura',proc:'lavado',alt:'baja',notes:['chocolate','nuez'],goal:'cuerpo'}}
];
const TASTE=[
 {h:'Agrio o salado',x:'Subextracción: solo salieron ácidos rápidos; faltan azúcares y dulzor',d:{g:-40,t:1}},
 {h:'Amargo o seco',x:'Sobreextracción: astringencia secante, ceniza/madera o ácido quínico',d:{g:40,t:-1}},
 {h:'Aguado',x:'Le falta fuerza (TDS bajo)',d:{r:-.5}},
 {h:'Muy intenso',x:'Pesado o concentrado (TDS alto)',d:{r:.5}},
 {h:'Agrio y amargo a la vez',x:'Canalización / lecho obstruido por finos (< 100 µm): engrosa y baja la altura del vertido',d:{g:60}},
 {h:'Drena muy lento',x:'Se pasa del tiempo objetivo o hay migración de finos',d:{g:50}},
 {h:'Drena muy rápido',x:'Termina antes de tiempo (baja permeabilidad / muy grueso)',d:{g:-50}}
];
const REF={
 k46:{n:'4:6 de Tetsu Kasuya',x:'20 g · 300 g (1:15) · 92 °C (Philocoffea: 93/88/83 °C) · 5×60 g cada 45 s · agua blanda 30–50 mg/L',temp:92,um:900,sh:'cone',set:{m:'v60',dose:20,ratio:15,tech:'m46',goal:'equilibrio'}},
 v60_155:{n:'V60 clásico 15,5 g',x:'15,5 g · 248 g (1:16 tipo Hoffmann) · bloom 45–50 g / 45 s · ~7.4 en K-Ultra',temp:93,um:660,sh:'cone',set:{m:'v60',dose:15.5,ratio:16,tech:'clasico',goal:'equilibrio'}},
 aero:{n:'AeroPress máxima claridad',x:'11 g · 200 g (1:18,2) · 99 °C · doble filtro purgado a 95 °C · infusión 2:00 + swirl 3 s',temp:99,um:550,sh:'aero',set:{m:'aeropress',dose:11,ratio:200/11,tech:'aero'}},
 cupping:{n:'Cupping SCA (Ted Lingle)',x:'8,25 g · 150 ml (0,055 g/ml) · 93 °C · 850 µm (Mesh 20) · 4:00 sin tocar + 3 empujes',temp:93,um:850,sh:'cupping',set:{m:'cupping',dose:8.25,ratio:150/8.25,tech:'cupping'}}
};
const DEF={m:'v60',dose:15,ratio:16,tech:'continuo',roast:'mclara',proc:'lavado',alt:'alta',notes:['floral','citrico'],goal:'equilibrio',gr:'kultra',off:{g:0,t:0},snd:true,ref:null,tds:null,bev:null};
const KEY='filtrados.v1',KC='filtrados.cafes.v1';
const ls={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

let s=Object.assign(clone(DEF),ls.get(KEY,{})||{});
function fix(){
 if(!M[s.m])s.m='v60';if(!R[s.roast])s.roast='mclara';if(!P[s.proc])s.proc='lavado';if(!A[s.alt])s.alt='alta';if(!GO[s.goal])s.goal='equilibrio';if(!GR[s.gr])s.gr='kultra';if(!T[s.tech])s.tech='pulsos';
 if(!Array.isArray(s.notes))s.notes=[];s.notes=s.notes.filter(k=>N[k]);
 if(!s.off||typeof s.off!=='object')s.off={g:0,t:0};s.off={g:+s.off.g||0,t:+s.off.t||0};
 s.dose=clamp(+s.dose||15,5,80);s.ratio=clamp(+s.ratio||16,12,19);s.snd=s.snd!==false;
 if(!REF[s.ref])s.ref=null;
 const tds=+s.tds;s.tds=tds>=0.3&&tds<=5?tds:null;
 const bev=+s.bev;s.bev=bev>=10&&bev<=1500?bev:null;
}
fix();
let cafes=ls.get(KC,[]);
if(!Array.isArray(cafes))cafes=[];
cafes=cafes.filter(c=>c&&typeof c.n==='string'&&c.p&&typeof c.p==='object');

let hist=[],log='',rec=null,DG=null,X=t=>0,Y=g=>0;
let run=false,el=0,t0=0,raf=0,lastIdx=-2,ac=null,wakeLock=null;
let activeView='brew',toastTimer=0;
let conv={from:'com',val:24,to:s.gr==='um'?'kultra':s.gr};

const techs=()=>s.m==='clever'?['inmersion']:s.m==='aeropress'?['aero']:s.m==='cupping'?['cupping']:['pulsos','clasico','m46','continuo'];
function sug(){
 const go=GO[s.goal],r=R[s.roast];
 const ns=clamp(s.notes.reduce((a,k)=>a+N[k][1],0),-2,2);
 const a=go.s+ns;
 let t;
 if(s.m==='clever')t='inmersion';
 else if(s.m==='aeropress')t='aero';
 else if(s.m==='cupping')t='cupping';
 else if(s.roast==='oscura'||s.roast==='moscura')t='clasico';
 else if(s.m==='chemex')t=a>=1?'continuo':'clasico';
 else if(a>=2)t='continuo';
 else if(a<=-2)t='pulsos';
 else if(s.m==='kalita')t='pulsos';
 else t='m46';
 const ratio=t==='m46'?15:t==='aero'?200/11:t==='cupping'?150/8.25:Math.round((16+go.r+r.r)*2)/2;
 return {ratio,tech:t};
}
const baseOf=()=>s.ref?{ratio:REF[s.ref].set.ratio,tech:REF[s.ref].set.tech}:sug();

// Calcula los pasos sin solapamientos de vertido ni cierres prematuros incluso en dosis grandes.
function sched(C,W,r,m,sh){
 const st=[];let to=0,lastEnd=0;
 const pour=(t,target,h,x,dur)=>{
  const start=Math.max(Math.round(t),lastEnd);
  const add=Math.max(0,target-to);
  to=target;
  const d=dur||Math.max(6,Math.round(add/5));
  st.push({t:start,add,to,h,x,dur:d});
  lastEnd=start+d;
 };
 const note=(t,h,x)=>{
  const start=Math.max(Math.round(t),lastEnd);
  st.push({t:start,add:0,to,h,x,dur:0});
 };
 const b=Math.round(C*r.bl),bt=r.bt;
 let fin=[m.fin[0]+sh,m.fin[1]+sh];
 if(s.tech==='pulsos'){
  const gap=s.m==='chemex'?35:25;
  pour(0,b,'Bloom','Moja todo el café y haz un remolino suave para que no queden grumos secos.');
  for(let i=1;i<=4;i++){
   const target=i<4?Math.round(b+(W-b)*i/4):W;
   const tStart=Math.max(bt+(i-1)*gap,lastEnd+4);
   pour(tStart,target,'Vertido '+i,i<4?'En círculos pequeños desde el centro, sin tocar el papel.':'Último vertido; al terminar, remolino suave (Rao spin) para aplanar la cama.');
  }
 }else if(s.tech==='clasico'){
  pour(0,b,'Bloom','Moja todo el café y haz un remolino suave.');
  pour(Math.max(bt,lastEnd+4),Math.round(W*.6),'Primer vertido','En espiral y constante hasta el 60 % del agua.');
  const t2=Math.max(bt+(s.m==='chemex'?60:45),lastEnd+6);
  pour(t2,W,'Segundo vertido','Completa el agua en espiral y termina con un remolino suave (Rao spin).');
 }else if(s.tech==='m46'){
  const w4=W*.4,f=s.goal==='cuerpo'?5/12:s.goal==='claridad'?7/12:.5;
  pour(0,Math.round(w4*f),'Vertido 1 · fase 40 %','Hace de bloom. '+(f<.5?'Más pequeño que el segundo: más dulzor.':f>.5?'Más grande que el segundo: más acidez y brillo.':'Igual al segundo: equilibrio entre acidez y dulzor.'));
  pour(Math.max(45,lastEnd+4),Math.round(w4),'Vertido 2 · fase 40 %','Completa el primer 40 % del agua.');
  const n=s.goal==='claridad'?2:3;
  [90,135,180].slice(0,n).forEach((t,i)=>pour(Math.max(t,lastEnd+4),i<n-1?Math.round(w4+W*.6*(i+1)/n):W,'Vertido '+(i+3)+' · fase 60 %',i===0?(n===2?'Fase 2 en dos vertidos: menos cuerpo, taza más ligera.':'Fase 2 en tres vertidos: más cuerpo e intensidad.'):'En espiral, sin prisa.'));
  fin=[210+Math.max(0,sh),225+Math.max(0,sh)];
 }else if(s.tech==='continuo'){
  const bb=Math.max(b,Math.round(C*3));
  pour(0,bb,'Bloom','Moja todo el café y haz un remolino firme.');
  const dur=clamp(Math.round((W-bb)/3.5),40,110);
  pour(Math.max(bt,lastEnd+4),W,'Vertido continuo','Lento y constante, en círculos pequeños, durante unos '+fmt(dur)+'.',dur);
  note(lastEnd+5,'Rao spin','Gira suavemente el gotero para aplanar la cama y evitar canales por las paredes; deja drenar.');
 }else if(s.tech==='aero'){
  pour(0,W,'Todo el agua','Rápido y con decisión para mojar toda la cama, sin remover.',10);
  note(10,'Sellar','Pon el émbolo 1 cm dentro de la cámara para hacer vacío y que no gotee. Infusión quieta hasta 2:00.');
  note(120,'Remolino','Sujeta cámara y émbolo juntos, remolino suave de 3 s para bajar los finos y deja reposar.');
  note(150,'Prensar','Presión constante y moderada durante unos 30 s.');
  fin=[180,180];
 }else if(s.tech==='cupping'){
  pour(0,W,'Vertido inicial','Vierte todo el agua sobre el café recién molido (850 µm / Mesh 20) y deja reposar sin tocar.',15);
  note(240,'Romper la costra','3 empujes suaves con la cuchara evaluando aroma; luego limpia la espuma superficial.');
  note(420,'Cata a 70 °C','Primer sorbo: evalúa aroma y sabor principal.');
  note(600,'Cata a 60 °C','Segundo sorbo: evalúa acidez (cítrica, málica, fosfórica) y cuerpo.');
  fin=[720,780];
 }else{
  const steep={clara:150,mclara:135,media:120,moscura:105,oscura:90}[s.roast];
  pour(0,W,'Todo el agua','Sobre el café, en unos 20 s, con el Clever apoyado en la mesa.',20);
  note(30,'Remover','Remueve suavemente 3 veces para mojar todo el café y tapa.');
  note(steep,'Romper la costra','Remueve 3 veces más y deja que se asiente unos segundos.');
  note(steep+15,'Drenar','Coloca el Clever sobre la taza para abrir la válvula.');
  fin=[steep+75,steep+105];
 }
 // Garantizar que el drenado final siempre ocurra después del último vertido/nota
 const minFin=s.tech==='aero'?180:s.tech==='cupping'?720:Math.max(lastEnd+25,(st[st.length-1]?.t||0)+15);
 if(fin[0]<minFin){const diff=fin[1]-fin[0];fin=[minFin,minFin+diff]}
 note(fin[0],'Fin',s.tech==='aero'?'Detente al oír el siseo del aire: forzar el final pasa aceites amargos a la taza.':s.tech==='cupping'?'Evalúa balance y dulzor al enfriar hasta 35–40 °C (escala SCA de 10 atributos).':'El drenado debería terminar entre '+fmt(fin[0])+' y '+fmt(fin[1])+'.');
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
const bean=c=>`<svg class="bean" width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><ellipse cx="10" cy="10" rx="6.5" ry="9" transform="rotate(28 10 10)" fill="${c}" stroke="#000" stroke-width="1.3"/><path d="M8 3.5q5 6.5-.5 13" fill="none" stroke="#FFFAE6" stroke-opacity=".75" stroke-width="1.4" transform="rotate(28 10 10)"/></svg>`;
const chip=(k,label,on)=>`<button type="button" class="chip" data-k="${k}" aria-pressed="${on}">${label}</button>`;
const same=(p)=>p.roast===s.roast&&p.proc===s.proc&&p.alt===s.alt&&p.goal===s.goal&&p.notes.length===s.notes.length&&p.notes.every(n=>s.notes.includes(n));
const clickHint=dg=>{
 if(!dg||s.gr==='um'||!rec)return '';
 const g=GR[s.gr];if(!g||!g.fromUm)return '';
 const diff=Math.abs(g.fromUm(rec.um+dg)-g.fromUm(rec.um));
 if(!diff)return '';
 const dir=dg<0?'baja':'sube';
 const unit=s.gr==='ode'||s.gr==='enc'?'pos.':'clic'+(diff===1?'':'s');
 return ` (${dir} ~${diff} ${unit} en ${g.n.replace('1Zpresso ','')})`;
};
const offText=d=>{const o=[];if(d.g)o.push((d.g<0?`molienda ${-d.g} µm más fina`:`molienda ${d.g} µm más gruesa`)+clickHint(d.g));if(d.t)o.push(`${d.t>0?'+':'−'}${Math.abs(d.t)} °C`);if(d.r)o.push(d.r<0?'ratio medio punto más corto':'ratio medio punto más largo');const t=o.join(', ');return t.charAt(0).toUpperCase()+t.slice(1)};

function methodIcon(sh,active){
 const stroke=active?'#FFFAE6':'#000000';
 const acc='#FF5C01';
 const map={
  cone:`<path d="M8 10h32L28 34h-8Z" fill="${acc}" stroke="${stroke}" stroke-width="2.6" stroke-linejoin="round"/><rect x="14" y="34" width="20" height="4" rx="2" fill="${stroke}"/>`,
  origami:`<path d="M8 10h32L28 34h-8Z" fill="${acc}" stroke="${stroke}" stroke-width="2.6" stroke-linejoin="round"/><path d="M16 10l5 24M24 10v24M32 10l-5 24" stroke="${stroke}" stroke-width="1.8" stroke-opacity=".6"/><rect x="14" y="34" width="20" height="4" rx="2" fill="${stroke}"/>`,
  flat:`<path d="M10 10h28l-5 24H15Z" fill="${acc}" stroke="${stroke}" stroke-width="2.6" stroke-linejoin="round"/><path d="M13 15q2 3 0 6t0 6M35 15q-2 3 0 6t0 6" fill="none" stroke="${stroke}" stroke-width="1.7"/><rect x="13" y="34" width="22" height="4" rx="2" fill="${stroke}"/>`,
  chemex:`<path d="M11 6h26L27 21h-6Z" fill="${acc}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/><path d="M21 21h6l10 17q1 4-3 4H14q-4 0-3-4Z" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/><rect x="19" y="18" width="10" height="7" rx="1.5" fill="${stroke}"/>`,
  clever:`<path d="M9 10h30l-7 24H16Z" fill="${acc}" stroke="${stroke}" stroke-width="2.6" stroke-linejoin="round"/><path d="M37 15h3a4 4 0 0 1 0 8h-5" fill="none" stroke="${stroke}" stroke-width="2.4"/><rect x="15" y="34" width="18" height="5" rx="2" fill="${stroke}"/>`,
  aero:`<rect x="15" y="8" width="18" height="26" rx="2" fill="${acc}" stroke="${stroke}" stroke-width="2.6"/><path d="M11 8h26" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/><rect x="13" y="34" width="22" height="5" rx="2" fill="${stroke}"/>`,
  cupping:`<path d="M9 16h30v10a12 12 0 0 1-12 12h-6A12 12 0 0 1 9 26Z" fill="${acc}" stroke="${stroke}" stroke-width="2.6" stroke-linejoin="round"/><path d="M17 10c0-2 2-2 2-4M25 10c0-2 2-2 2-4M31 10c0-2 2-2 2-4" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>`
 };
 return `<svg viewBox="0 0 48 48" aria-hidden="true">${map[sh]||map.cone}</svg>`;
}

function dripSVG(){
 const rawSh=M[s.m].sh;
 const sh=rawSh==='origami'?'cone':rawSh==='cupping'?'clever':rawSh,ch=sh==='chemex';
 const G=ch?{top:6,bot:66,ctop:70,cbot:146}:sh==='aero'?{top:10,bot:98,ctop:116,cbot:148}:{top:20,bot:sh==='cone'?104:100,ctop:116,cbot:148};
 const body={cone:'M8 20H112L70 104H50Z',flat:'M12 20H108L90 100H30Z',clever:'M10 20H110L86 100H34Z',chemex:'M14 6H106L66 66H54Z',aero:'M34 10H86V98H34Z'}[sh];
 const cup=ch?'M54 66H66L104 132Q108 146 94 146H26Q12 146 16 132Z':'M28 116H92V140Q92 148 84 148H36Q28 148 28 140Z';
 let o=`<defs><clipPath id="cb"><path d="${body}"/></clipPath><clipPath id="cc"><path d="${cup}"/></clipPath></defs>`;
 o+=`<g clip-path="url(#cc)"><rect id="dc" x="0" width="120" y="${G.cbot}" height="0" fill="#2c170b"/></g>`;
 o+=`<path d="${cup}" fill="none" stroke="#FFFAE6" stroke-width="3" stroke-linejoin="round"/>`;
 if(!ch)o+=`<path d="M92 122h6q8 0 8 8v2q0 8-8 8h-6" fill="none" stroke="#FFFAE6" stroke-width="3"/>`;
 o+=`<g clip-path="url(#cb)"><rect id="dw" x="0" width="120" y="${G.bot}" height="0" fill="#FFFAE6" opacity=".88"/><rect x="0" width="120" y="${G.bot-20}" height="20" fill="#2c170b"/></g>`;
 if(s.m==='origami')for(let k=1;k<6;k++)o+=`<line x1="${8+k*104/6}" y1="20" x2="${50+k*20/6}" y2="104" stroke="#FFFAE6" stroke-opacity=".35"/>`;
 if(s.m==='kalita')o+=`<path d="M20 30q4 6 0 12t0 12M100 30q-4 6 0 12t0 12" fill="none" stroke="#FFFAE6" stroke-opacity=".4"/>`;
 o+=`<path d="${body}" fill="none" stroke="#FFFAE6" stroke-width="3" stroke-linejoin="round"/>`;
 o+=ch?`<path d="M50 57H70L76 76H44Z" fill="#000"/><circle cx="60" cy="80" r="3" fill="#FFFAE6"/>`:sh==='aero'?`<path d="M26 10H94" stroke="#FFFAE6" stroke-width="3.5" stroke-linecap="round"/><rect x="30" y="${G.bot}" width="60" height="7" rx="2" fill="#FFFAE6"/>`:`<rect x="34" y="${G.bot}" width="52" height="6" rx="2" fill="#FFFAE6"/>`;
 $('drip').innerHTML=o;DG=G;
}

function draw(){
 const svg=$('chart');if(!svg)return;
 const w=svg.clientWidth||560,h=185,W=rec.W,fin=rec.fin;
 const pl=6,pr=8,pt=24,pb=26,tmax=fin[1]+20;
 X=t=>pl+(w-pl-pr)*clamp(t,0,tmax)/tmax;Y=g=>h-pb-(h-pt-pb)*g/W;
 const pts=[[0,0]];let prev=0;
 const pours=rec.steps.filter(p=>p.add>0);
 pours.forEach(p=>{pts.push([p.t,prev],[p.t+p.dur,p.to]);prev=p.to});
 pts.push([tmax,prev]);
 const d='M'+pts.map(([t,g])=>X(t).toFixed(1)+','+Y(g).toFixed(1)).join('L');
 const fx=X(fin[0]),fw=Math.max(6,X(fin[1])-fx);
 let o=`<rect x="${fx}" y="${pt}" width="${fw}" height="${h-pt-pb}" rx="4" fill="#4E9F3D" opacity=".22"/>`;
 o+=`<text x="${Math.min(w-pr,fx+fw)}" y="${pt-8}" text-anchor="end" fill="#4E9F3D" font-size="12" font-weight="700">Fin ${fmt(fin[0])}${fin[1]>fin[0]?'–'+fmt(fin[1]):''}</text>`;
 o+=`<line x1="${pl}" x2="${w-pr}" y1="${h-pb}" y2="${h-pb}" stroke="#000" stroke-opacity=".28"/>`;
 for(let t=0;t<=tmax;t+=30){
  const x=X(t);
  o+=`<line x1="${x}" x2="${x}" y1="${h-pb}" y2="${h-pb+(t%60?4:7)}" stroke="#000" stroke-opacity=".35"/>`;
  if(t%60===0)o+=`<text x="${x}" y="${h-6}" text-anchor="${t===0?'start':'middle'}" fill="#595243" font-size="11.5" font-weight="600">${fmt(t)}</text>`;
 }
 o+=`<path d="${d}L${X(tmax)},${Y(0)}L${X(0)},${Y(0)}Z" fill="#FF5C01" opacity=".18"/><path d="${d}" fill="none" stroke="#FF5C01" stroke-width="3" stroke-linejoin="round"/>`;
 pours.forEach((p,i)=>{
  const x0=X(p.t+p.dur),x1=i<pours.length-1?X(pours[i+1].t):w,txt=p.to+' g',tw=txt.length*7.2;
  if(x1-x0<tw+8&&i<pours.length-1)return;
  let y=Y(p.to)+16;if(y>h-pb-4)y=Y(p.to)-8;
  const end=x0+5+tw>w-pr;
  o+=`<text x="${end?w-pr:x0+5}" y="${y}" text-anchor="${end?'end':'start'}" fill="#000" font-size="12" font-weight="700">${txt}</text>`;
 });
 o+=`<line id="ph" y1="${pt-4}" y2="${h-pb}" x1="${X(0)}" x2="${X(0)}" stroke="#000" stroke-width="2"/><circle id="pd" r="5.5" cx="${X(0)}" cy="${Y(0)}" fill="#000" stroke="#FFFAE6" stroke-width="2"/>`;
 svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.setAttribute('height',h);
 svg.innerHTML=o;
}

function poured(t){let v=0;for(const p of rec.steps){if(!p.add)continue;if(t>=p.t+p.dur)v=p.to;else{if(t>p.t)v+=p.add*(t-p.t)/p.dur;break}}return v}
const lbl=p=>p.add?`${p.h} → ${p.to} g`:p.h;

function currentIdx(t){
 let idx=-1;
 if(run||t>0)rec.steps.forEach((p,i)=>{if(p.t<=t)idx=i});
 return idx;
}

function upd(silent){
 const t=el,st=rec.steps,W=rec.W,fin0=rec.fin[0];
 const idx=currentIdx(t);
 const pg=poured(t);
 const clockStr=fmt(Math.floor(t));
 $('clock').textContent=clockStr;
 $('scale').textContent='En la báscula: '+Math.round(pg)+' g de '+W+' g';
 if(idx<0){
  $('now').textContent='Listo para empezar';
  $('tip').textContent='Filtro enjuagado, café nivelado y báscula en cero.';
  $('next').textContent='Primer paso: '+lbl(st[0]);
 }else{
  const p=st[idx],n=st[idx+1];
  $('now').textContent=p.add?`${p.h}: vierte hasta ${p.to} g`:p.h;
  $('tip').textContent=p.x;
  $('next').textContent=n?`Siguiente en ${fmt(Math.ceil(n.t-t))}: ${lbl(n)}`:(t<rec.fin[1]?'Deja que termine de drenar.':'¡Listo! Sirve y prueba.');
 }
 const ph=$('ph'),pd=$('pd');
 if(ph){const x=X(t);ph.setAttribute('x1',x);ph.setAttribute('x2',x);pd.setAttribute('cx',x);pd.setAttribute('cy',Y(pg))}
 const fc=Math.max(1,W-2*s.dose),imm=s.tech==='inmersion'||s.tech==='aero'||s.tech==='cupping';let dr;
 if(s.tech==='cupping')dr=0;
 else if(imm){const td=(st.find(p=>p.h==='Drenar'||p.h==='Prensar')||{t:fin0-60}).t;dr=t<td?0:fc*clamp((t-td)/Math.max(1,fin0-td),0,1)}
 else dr=Math.min(Math.max(0,pg-2*s.dose),fc*clamp((t-20)/Math.max(1,fin0-20),0,1));
 const lv=clamp((pg-dr)/(W*(imm?1:.6)),0,1),cl=clamp(dr/fc,0,1);
 const dw=$('dw'),dc=$('dc');
 if(dw&&DG){const y=DG.bot-20-lv*(DG.bot-20-DG.top-4);dw.setAttribute('y',y);dw.setAttribute('height',DG.bot-y);const cy=DG.cbot-cl*(DG.cbot-DG.ctop-4);dc.setAttribute('y',cy);dc.setAttribute('height',DG.cbot-cy)}
 if(silent){lastIdx=idx;mark(idx)}
 else if(idx!==lastIdx){if(run&&idx>lastIdx)beep();lastIdx=idx;mark(idx)}
 const label=run?'Pausar':el>0?'Seguir':'Iniciar';
 $('go').textContent=label;
 // Mini-cronómetro flotante cuando estás fuera de Preparar
 const showMini=(run||el>0)&&activeView!=='brew';
 $('miniTimer').hidden=!showMini;
 document.body.classList.toggle('has-mini',showMini);
 if(showMini){
  $('miniClock').textContent=clockStr;
  $('miniStep').textContent=idx>=0?lbl(st[idx]):lbl(st[0]);
  $('miniToggle').textContent=run?'Pausar':'Seguir';
 }
}

function mark(idx){[...$('steps').children].forEach((li,i)=>{li.classList.toggle('on',i===idx);li.classList.toggle('done',i<idx)})}

function beep(){
 if(!s.snd||!ac)return;
 try{
  if(ac.state==='suspended')ac.resume().catch(()=>{});
  const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;
  o.frequency.value=880;
  g.gain.setValueAtTime(.0001,n);
  g.gain.exponentialRampToValueAtTime(.25,n+.02);
  g.gain.exponentialRampToValueAtTime(.0001,n+.35);
  o.connect(g);g.connect(ac.destination);o.start(n);o.stop(n+.4);
 }catch(e){}
}

// Screen Wake Lock para mantener la pantalla encendida durante la extracción en el celular
async function setWake(on){
 if(!('wakeLock' in navigator))return;
 if(on){
  if(wakeLock)return;
  try{
   wakeLock=await navigator.wakeLock.request('screen');
   $('wakeTag').hidden=false;
   wakeLock.addEventListener('release',()=>{wakeLock=null;$('wakeTag').hidden=true});
  }catch(e){$('wakeTag').hidden=true}
 }else if(wakeLock){
  try{await wakeLock.release()}catch(e){}
  wakeLock=null;$('wakeTag').hidden=true;
 }
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&run)setWake(true)});

function loop(){el=(performance.now()-t0)/1000;upd(false);if(run)raf=requestAnimationFrame(loop)}

function toggleTimer(){
 if(run){run=false;cancelAnimationFrame(raf);setWake(false);upd(true);return}
 try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume&&ac.resume()}catch(e){ac=null}
 run=true;t0=performance.now()-el*1000;setWake(true);loop();
}

function toast(msg){
 const t=$('toast');t.textContent=msg;t.hidden=false;
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>{t.hidden=true},2200);
}

// Preserva el foco de teclado cuando un contenedor reconstruye sus chips
function captureFocus(){
 const ae=document.activeElement;
 if(!ae||ae===document.body||ae.tagName==='INPUT'||ae.tagName==='SELECT')return null;
 const parent=ae.closest('[id]');
 if(!parent)return null;
 return {pid:parent.id,k:ae.dataset.k,i:ae.dataset.i,a:ae.dataset.a};
}
function restoreFocus(f){
 if(!f)return;
 const p=$(f.pid);if(!p)return;
 let sel='button';
 if(f.k!==undefined)sel+=`[data-k="${CSS.escape(f.k)}"]`;
 if(f.i!==undefined)sel+=`[data-i="${CSS.escape(f.i)}"]`;
 if(f.a!==undefined)sel+=`[data-a="${CSS.escape(f.a)}"]`;
 const elFound=p.querySelector(sel);
 if(elFound)elFound.focus({preventScroll:true});
}

function setView(v){
 activeView=v;
 document.querySelectorAll('.view').forEach(sec=>{
  const on=sec.dataset.view===v;
  sec.hidden=!on;
  sec.classList.toggle('is-active',on);
 });
 document.querySelectorAll('.dlink,.tab').forEach(b=>{
  if(b.dataset.view===v)b.setAttribute('aria-current','page');
  else b.removeAttribute('aria-current');
 });
 const activeTab=document.querySelector(`.tab[data-view="${v}"]`);
 if(activeTab)activeTab.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});
 closeDrawer();
 closeQuick();
 window.scrollTo({top:0,behavior:'instant'});
 // Redibuja los SVG al volver visible su vista para que tomen el ancho real
 if(rec){
  if(v==='brew'){draw();upd(true)}
  else if(v==='extract'){drawEC();upd(true)}
  else upd(true);
 }
}

function openDrawer(){
 $('scrim').hidden=false;
 requestAnimationFrame(()=>{$('scrim').classList.add('is-open');$('drawer').classList.add('is-open')});
 $('drawer').setAttribute('aria-hidden','false');
 $('menuBtn').setAttribute('aria-expanded','true');
 document.body.classList.add('drawer-open');
}
function closeDrawer(){
 $('scrim').classList.remove('is-open');
 $('drawer').classList.remove('is-open');
 $('drawer').setAttribute('aria-hidden','true');
 $('menuBtn').setAttribute('aria-expanded','false');
 document.body.classList.remove('drawer-open');
 setTimeout(()=>{if(!$('drawer').classList.contains('is-open'))$('scrim').hidden=true},220);
}
function closeQuick(){
 $('quickMenu').hidden=true;
 $('quickBtn').setAttribute('aria-expanded','false');
}

function render(src){
 const focusSnap=captureFocus();
 const g=sug();
 if(!techs().includes(s.tech))s.tech=g.tech;
 rec=recipe();

 // Métodos en carrusel horizontal
 $('meth').innerHTML=Object.entries(M).map(([k,v])=>{
  const on=s.m===k;
  return `<button type="button" class="mcard" data-k="${k}" aria-pressed="${on}"><div class="mcard-ico">${methodIcon(v.sh,on)}</div><span>${v.n}</span></button>`;
 }).join('');

 $('doses').innerHTML=[12,15,18,20,25,30].map(d=>chip(d,d+' g',s.dose===d)).join('');
 if(src!=='dose')$('dose').value=s.dose;
 if(src!=='water')$('water').value=rec.W;
 $('ratio').value=s.ratio;
 $('rout').textContent='1:'+nf(s.ratio);

 const bs=baseOf(),ref=REF[s.ref];
 const rs=$('rsug');
 rs.hidden=sameRatio(s.ratio,bs.ratio);
 rs.textContent=(ref?'Usar el de la receta 1:':'Usar sugerido 1:')+nf(bs.ratio);

 const timeStr=rec.fin[0]===rec.fin[1]?fmt(rec.fin[0]):fmt(rec.fin[0])+'–'+fmt(rec.fin[1]);
 $('timerBadge').textContent=`${M[s.m].n} · ${T[s.tech].n}`;
 $('timerGoal').textContent=timeStr;
 $('profilePill').textContent=`${R[s.roast].n} · ${P[s.proc].n}`;

 $('temp').textContent=rec.temp+' °C';
 $('temps').textContent=rec.temp>=95?'Agua casi hirviendo':rec.temp>=90?'Hervida y reposada ~1 min':'Hervida y reposada 2–3 min';
 $('grind').textContent=rec.um+' µm';
 $('grinds').textContent=gdesc(rec.um);
 $('gr').value=s.gr;
 $('grv').textContent=GR[s.gr].f?'≈ '+GR[s.gr].f(rec.um):'';
 $('cup').textContent='≈ '+rec.cup+' ml';
 $('time').textContent=timeStr;
 $('times').textContent=T[s.tech].n;

 // Resumen en vista Tu café y Mis cafés
 $('coffeeSummary').innerHTML=`<span>Receta actual:</span> <strong>${rec.temp} °C</strong> · <strong>${rec.um} µm</strong> · <strong>1:${nf(s.ratio)}</strong> · ${T[s.tech].n}`;
 $('saveMeta').textContent=`${M[s.m].n} · ${nf(s.dose)} g · 1:${nf(s.ratio)} · ${rec.temp} °C`;

 $('tech').innerHTML=techs().map(k=>chip(k,T[k].n+(k===g.tech?' <span class="tag">sugerida</span>':''),s.tech===k)).join('');
 $('refs').innerHTML=Object.entries(REF).map(([k,r])=>`<button type="button" class="ref" data-k="${k}" aria-pressed="${s.ref===k}"><div class="ref-body"><b>${r.n}</b><span>${r.x}</span><em>${s.ref===k?'Receta cargada':'Cargar receta →'}</em></div><div class="ref-art">${methodIcon(r.sh,true)}</div></button>`).join('');
 $('minfo').innerHTML=`<b>${M[s.m].n}:</b> ${M[s.m].i}`;
 $('tdesc').textContent=T[s.tech].d;
 $('steps').innerHTML=rec.steps.map(p=>`<li><time>${fmt(p.t)}</time><div><b>${p.h}</b><span>${p.x}</span></div><div class="tgt">${p.add?p.to+' g<small>+'+p.add+' g</small>':''}</div></li>`).join('');

 const nl=s.notes.map(k=>N[k][0].toLowerCase());
 let why;
 if(ref){
  const hasOff=s.off.t||s.off.g;
  why=[
   `<b>Receta de tu cuaderno:</b> ${ref.n}. Parte de ${ref.temp} °C y ${ref.um} µm${hasOff?` (ajustada ahora a ${rec.temp} °C y ${rec.um} µm)`:''}; si cambias el perfil del café, vuelves a la receta sugerida.`,
   `<b>${T[s.tech].n}:</b> ${T[s.tech].w}`
  ];
 }else{
  why=[`<b>Tostión ${R[s.roast].n.toLowerCase()}:</b> ${R[s.roast].w}`,`<b>${P[s.proc].n}:</b> ${P[s.proc].w}`];
  if(A[s.alt].w)why.push(`<b>${A[s.alt].n}:</b> ${A[s.alt].w}`);
  why.push(techs().length>1?`<b>${T[g.tech].n}</b> por ${GO[s.goal].n.toLowerCase()}${nl.length?' y notas '+nl.join(', '):''}: ${T[g.tech].w}`:`<b>${T[g.tech].n}:</b> ${T[g.tech].w}`);
  why.push(`<b>Ratio 1:${nf(g.ratio)}:</b> ${g.tech==='m46'?'la proporción del 4:6 original.':g.tech==='aero'?'la proporción de la receta de AeroPress de tu Bóveda (11 g para 200 g).':g.tech==='cupping'?'el estándar de Cupping SCA (8,25 g por 150 ml = 0,055 g/ml).':GO[s.goal].w+(R[s.roast].r?' Con tostión oscura se alarga medio punto para suavizar el amargor.':'')}`);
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

 $('saved').innerHTML=cafes.length?cafes.map((c,i)=>`<div class="sv"><div class="sv-info"><b>${esc(c.n)}</b><span>${esc((M[c.p.m]||M.v60).n)} · ${esc(nf(+c.p.dose||0))} g · 1:${esc(nf(+c.p.ratio||0))} · tostión ${esc(((R[c.p.roast]||R.media).n).toLowerCase())}</span></div><div class="sv-acts"><button type="button" class="chip" data-a="load" data-i="${i}">Cargar</button><button type="button" class="chip" data-a="del" data-i="${i}" aria-label="Borrar ${esc(c.n)}">Borrar</button></div></div>`).join(''):'<p class="empty">Guarda aquí los cafés que tienes en casa con su receta ya ajustada.</p>';
 $('taste').innerHTML=TASTE.map((t,i)=>`<button type="button" class="tb" data-i="${i}"><b>${t.h}</b><span>${t.x}</span><em>${offText(t.d)}</em></button>`).join('');

 const parts=[];
 if(s.off.g)parts.push(`molienda ${s.off.g>0?'+':'−'}${Math.abs(s.off.g)} µm`);
 if(s.off.t)parts.push(`${s.off.t>0?'+':'−'}${Math.abs(s.off.t)} °C`);
 if(!sameRatio(s.ratio,bs.ratio))parts.push(`ratio 1:${nf(s.ratio)} (base 1:${nf(bs.ratio)})`);
 if(s.tech!==bs.tech)parts.push(T[s.tech].n);
 $('adj').textContent=(log?log+'. ':'')+(parts.length?'Cambios sobre la receta base: '+parts.join(' · '):'Estás en la receta base.');
 $('undo').disabled=!hist.length;
 $('base').disabled=!parts.length;
 $('snd').checked=s.snd;

 dripSVG();
 draw();
 upd(true);
 xcalc();
 drawEC();
 renderConv();
 ls.set(KEY,s);
 restoreFocus(focusSnap);
}

let XE={ey:0,tds:0};
function xcalc(){
 const tE=$('tds'),bE=$('bev'),tds=s.tds??1.35,bev=s.bev??rec.cup;
 if(document.activeElement!==tE)tE.value=tds;
 if(document.activeElement!==bE)bE.value=bev;
 const n=[];
 if(s.tds==null)n.push('TDS de ejemplo: escribe el que mediste.');
 if(s.bev==null)n.push('Bebida estimada como agua menos 2× café; pésala para más precisión.');
 $('xnote').textContent=n.join(' ');
 const ey=bev*tds/s.dose;XE={ey,tds};
 $('eyv').textContent=nf(ey)+' %';
 $('tdsv').textContent=tds.toFixed(2).replace('.',',')+' %';
 const lo=ey<18,hi=ey>22,wk=tds<1.15,st=tds>1.45,fx=[];
 if(lo)fx.push(0);if(hi)fx.push(1);if(wk)fx.push(2);if(st)fx.push(3);
 const dEl=$('diag');
 dEl.classList.toggle('is-ok',!fx.length);
 dEl.textContent=fx.length?(lo?'Subextraído':hi?'Sobreextraído':'Extracción en rango')+' y '+(wk?'débil':st?'fuerte':'fuerza en rango')+'.':'En la zona objetivo SCA: mantén los parámetros y guárdalos en Mis cafés.';
 $('xfix').innerHTML=fx.map(i=>`<button type="button" class="chip" data-i="${i}">Aplicar: ${offText(TASTE[i].d).toLowerCase()}</button>`).join('');
}

function drawEC(){
 const svg=$('ec');if(!svg)return;
 const w=svg.clientWidth||460,h=260,pl=44,pr=12,pt=14,pb=40;
 const ex=v=>pl+(w-pl-pr)*(clamp(v,14,26)-14)/12,ty=v=>h-pb-(h-pt-pb)*(clamp(v,.9,1.7)-.9)/.8;
 const tx=(x,y,t,a,st)=>`<text x="${x}" y="${y}" text-anchor="${a||'middle'}" font-size="12" style="fill:#595243;${st||''}">${t}</text>`;
 let o='';
 for(let e=14;e<=26;e+=2){const x=ex(e);o+=`<line x1="${x}" x2="${x}" y1="${pt}" y2="${h-pb}" stroke="#000" stroke-opacity=".12"/>`+tx(x,h-pb+17,e)}
 for(const t of [.9,1.1,1.3,1.5,1.7]){const y=ty(t);o+=`<line x1="${pl}" x2="${w-pr}" y1="${y}" y2="${y}" stroke="#000" stroke-opacity=".12"/>`+tx(pl-8,y+4,t.toFixed(1).replace('.',','),'end')}
 const bw=ex(22)-ex(18);
 o+=`<rect x="${ex(18)}" y="${ty(1.45)}" width="${bw}" height="${ty(1.15)-ty(1.45)}" rx="6" fill="#4E9F3D" fill-opacity=".18" stroke="#4E9F3D" stroke-width="2"/>`;
 o+=tx(ex(20),ty(1.15)-7,bw>100?'Objetivo SCA':'SCA','middle','fill:#4E9F3D;font-weight:700');
 o+=tx(ex(16),ty(1.3)+4,'Subextraído')+tx(ex(24),ty(1.3)+4,'Sobreextraído')+tx(ex(20),ty(1.62)+4,'Fuerte')+tx(ex(20),ty(.98)+4,'Débil');
 o+=tx((pl+w-pr)/2,h-4,'Rendimiento EY (%)','middle','font-weight:600')+tx(pl+6,pt+14,'TDS (%)','start','font-weight:600');
 const px=ex(XE.ey),py=ty(XE.tds),rt=px<w-86,ly=py<pt+24?py+20:py-11;
 o+=`<circle cx="${px}" cy="${py}" r="7.5" fill="#FF5C01" stroke="#000" stroke-width="2.2"/>`+tx(rt?px+12:px-12,ly,'Tu taza',rt?'start':'end','fill:#000;font-weight:700;paint-order:stroke;stroke:#FFFAE6;stroke-width:4px;stroke-linejoin:round');
 svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.setAttribute('height',h);svg.innerHTML=o;
}

function applyTaste(i){
 const t=TASTE[i];
 hist.push({off:{...s.off},ratio:s.ratio,tech:s.tech});
 s.off.g+=t.d.g||0;s.off.t+=t.d.t||0;s.ratio=clamp(s.ratio+(t.d.r||0),12,19);
 log=`${t.h}: ${offText(t.d).toLowerCase()}`;
 render();
 toast('Ajustado: '+offText(t.d).toLowerCase());
}

function copyRecipe(){
 const gf=GR[s.gr].f;
 const L=[`${M[s.m].n} · ${T[s.tech].n}`,`${nf(s.dose)} g de café · ${rec.W} g de agua · 1:${nf(s.ratio)}`,`${rec.temp} °C · molienda ${rec.um} µm${gf?' (≈ '+gf(rec.um)+' en '+GR[s.gr].n+')':''}`,''];
 rec.steps.forEach(p=>L.push(`${fmt(p.t)}  ${p.h}${p.add?' → '+p.to+' g (+'+p.add+' g)':''}`));
 const txt=L.join('\n'),b=$('cp');
 const done=ok=>{
  toast(ok?'Receta copiada al portapapeles':'No se pudo copiar');
  if(b){b.textContent=ok?'Copiada':'Error';setTimeout(()=>b.textContent='Copiar receta',1800)}
 };
 try{navigator.clipboard.writeText(txt).then(()=>done(1),()=>done(0))}catch(e){done(0)}
}

function reSug(){const g=sug();s.ratio=g.ratio;s.tech=g.tech;s.ref=null;hist=[];log=''}
const pick=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b)fn(b)});

// Eventos de navegación
$('menuBtn').onclick=openDrawer;
$('closeDrawer').onclick=closeDrawer;
$('scrim').onclick=closeDrawer;
$('brandBtn').onclick=()=>setView('brew');
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeDrawer();closeQuick()}});
pick('drawerNav',b=>setView(b.dataset.view));
pick('tabNav',b=>setView(b.dataset.view));
document.addEventListener('click',e=>{
 const jump=e.target.closest('[data-go-view]');
 if(jump){setView(jump.dataset.goView);return}
 if(!e.target.closest('.quick-wrap'))closeQuick();
});
$('quickBtn').onclick=()=>{
 const open=$('quickMenu').hidden;
 $('quickMenu').hidden=!open;
 $('quickBtn').setAttribute('aria-expanded',String(open));
};
pick('quickMenu',b=>{
 const act=b.dataset.quick;
 closeQuick();
 if(act==='saved')setView('saved');
 else if(act==='save-now'){setView('saved');setTimeout(()=>$('cname').focus(),60)}
 else if(act==='copy')copyRecipe();
});

const zoneOf=u=>u<380?'Espresso':u<500?'Moka / AeroPress fina':u<620?'AeroPress / V60 fina':u<780?'V60 / Origami / Kalita':u<950?'Chemex / Clever / 4:6':'Prensa francesa / Cold Brew';

function renderConv(){
 const fg=GR[conv.from]||GR.com,tg=GR[conv.to]||GR.kultra;
 conv.val=clamp(conv.val,fg.min,fg.max);
 const um=clamp(Math.round(fg.toUm(conv.val)/10)*10,250,1300);
 const tv=tg.fromUm(um);
 $('cFrom').value=conv.from;
 $('cTo').value=conv.to;
 $('cFromUnit').textContent=fg.hint;
 $('cFromVal').textContent=fg.fmt(conv.val);
 $('cFromUm').textContent='≈ '+um+' µm';
 const sl=$('cSlider');
 sl.min=fg.min;sl.max=fg.max;sl.step=fg.step;sl.value=conv.val;
 $('cToBig').textContent=tg.fmt(tv);
 $('cToSub').textContent=tg.sub(tv);
 $('cUmPill').textContent='≈ '+um+' µm';
 $('cZonePill').textContent=zoneOf(um);
 $('cTex').textContent=gdesc(um);
 $('cAll').innerHTML=Object.entries(GR).filter(([k])=>k!=='um').map(([k,g])=>{
  const v=g.fromUm(um);
  return `<button type="button" class="eq-card${k===conv.to?' is-mine':''}" data-k="${k}"><span>${g.n}</span><b>${g.fmt(v)}</b></button>`;
 }).join('');
 $('kRanges').innerHTML=K_RANGES.map((kr,i)=>`<button type="button" class="kr-row" data-i="${i}"><b>${kr.n}</b><span>${kr.r}</span></button>`).join('');
}

// Eventos de receta y controles
const grOpts=Object.entries(GR).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');
$('gr').innerHTML=grOpts;
$('cFrom').innerHTML=grOpts;
$('cTo').innerHTML=grOpts;
$('cFrom').addEventListener('change',e=>{
 const prevUm=GR[conv.from].toUm(conv.val);
 conv.from=e.target.value;
 conv.val=GR[conv.from].fromUm(prevUm);
 renderConv();
});
$('cTo').addEventListener('change',e=>{
 conv.to=e.target.value;
 if(conv.to!=='um'){s.gr=conv.to;render()}
 else renderConv();
});
$('cSlider').addEventListener('input',e=>{conv.val=+e.target.value;renderConv()});
$('cMinus').onclick=()=>{const g=GR[conv.from];conv.val=clamp(conv.val-g.step,g.min,g.max);renderConv()};
$('cPlus').onclick=()=>{const g=GR[conv.from];conv.val=clamp(conv.val+g.step,g.min,g.max);renderConv()};
$('cSwap').onclick=()=>{
 const um=GR[conv.from].toUm(conv.val);
 const oldFrom=conv.from;
 conv.from=conv.to;
 conv.to=oldFrom;
 conv.val=GR[conv.from].fromUm(um);
 renderConv();
};
$('cApply').onclick=()=>{
 const targetUm=clamp(Math.round(GR[conv.from].toUm(conv.val)/10)*10,350,1400);
 const baseUm=rec.um-s.off.g;
 hist.push({off:{...s.off},ratio:s.ratio,tech:s.tech});
 s.off.g=Math.round((targetUm-baseUm)/10)*10;
 const tg=GR[conv.to];
 if(conv.to!=='um')s.gr=conv.to;
 log=`Conversor (${GR[conv.from].n} ${GR[conv.from].fmt(conv.val)}): ${tg.fmt(tg.fromUm(targetUm))} en ${tg.n}`;
 render();
 toast(`Molienda aplicada: ${tg.fmt(tg.fromUm(targetUm))}`);
};
pick('cAll',b=>{
 const um=GR[conv.from].toUm(conv.val);
 conv.from=b.dataset.k;
 conv.val=GR[conv.from].fromUm(um);
 renderConv();
});
pick('kRanges',b=>{
 const kr=K_RANGES[+b.dataset.i];if(!kr)return;
 conv.from='kultra';conv.val=kr.mid;conv.to='kultra';
 renderConv();
 toast(`K-Ultra · ${kr.n}: ${fmtKUltra(kr.mid)}`);
});
pick('meth',b=>{s.m=b.dataset.k;s.ref=null;s.tech=sug().tech;render()});
pick('refs',b=>{const r=REF[b.dataset.k];Object.assign(s,clone(r.set));s.ref=b.dataset.k;s.off={g:0,t:0};hist=[];log='Receta de tu cuaderno: '+r.n;render();toast('Cargada: '+r.n)});
pick('doses',b=>{s.dose=+b.dataset.k;render()});
$('dm').onclick=()=>{s.dose=clamp(Math.ceil(s.dose)-1,5,80);render()};
$('dp').onclick=()=>{s.dose=clamp(Math.floor(s.dose)+1,5,80);render()};
$('dose').addEventListener('input',e=>{const v=parseFloat(e.target.value);if(v>=5&&v<=80){s.dose=v;render('dose')}});
$('dose').addEventListener('change',()=>render());
$('water').addEventListener('input',e=>{const v=parseFloat(e.target.value);if(v>=50&&v<=1600){s.dose=clamp(Math.round(v/s.ratio*10)/10,5,80);render('water')}});
$('water').addEventListener('change',()=>render());
$('ratio').addEventListener('input',e=>{s.ratio=+e.target.value;render()});
$('rsug').onclick=()=>{s.ratio=baseOf().ratio;render()};
$('gr').addEventListener('change',e=>{s.gr=e.target.value;if(s.gr!=='um')conv.to=s.gr;render()});
pick('tech',b=>{s.tech=b.dataset.k;if(s.ref&&REF[s.ref].set.tech!==s.tech)s.ref=null;render()});
['roast','proc','alt','goal'].forEach(k=>pick(k,b=>{s[k]=b.dataset.k;reSug();render()}));
pick('notes',b=>{const k=b.dataset.k;s.notes=s.notes.includes(k)?s.notes.filter(n=>n!==k):[...s.notes,k];reSug();render()});
pick('pre',b=>{const pr=PRE[+b.dataset.i];Object.assign(s,clone(pr.p));s.off={g:0,t:0};reSug();log='Perfil: '+pr.n;render();toast('Perfil: '+pr.n)});

$('sf').addEventListener('submit',e=>{
 e.preventDefault();
 const n=$('cname').value.trim()||`${R[s.roast].n}, ${P[s.proc].n.toLowerCase()}`;
 const item={n,p:{m:s.m,dose:s.dose,ratio:s.ratio,tech:s.tech,roast:s.roast,proc:s.proc,alt:s.alt,notes:[...s.notes],goal:s.goal,off:{...s.off},ref:s.ref}};
 const i=cafes.findIndex(c=>c.n.toLowerCase()===n.toLowerCase());
 if(i>=0)cafes[i]=item;else cafes.unshift(item);
 ls.set(KC,cafes);$('cname').value='';log='Guardado: '+n;render();toast('Guardado: '+n);
});

pick('saved',b=>{
 const i=+b.dataset.i,c=cafes[i];if(!c)return;
 if(b.dataset.a==='load'){Object.assign(s,clone(c.p));s.ref=c.p.ref||null;fix();hist=[];log='Cargado: '+c.n;render();toast('Cargado: '+c.n);setView('brew');return}
 if(b.dataset.arm){cafes.splice(i,1);ls.set(KC,cafes);render();toast('Café borrado');return}
 b.dataset.arm='1';b.textContent='¿Borrar?';setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.textContent='Borrar'}},3000);
});

pick('taste',b=>applyTaste(+b.dataset.i));
pick('xfix',b=>applyTaste(+b.dataset.i));
$('tds').addEventListener('input',e=>{const v=parseFloat(e.target.value);s.tds=v>=0.3&&v<=5?v:null;xcalc();drawEC();ls.set(KEY,s)});
$('tds').addEventListener('change',()=>xcalc());
$('bev').addEventListener('input',e=>{const v=parseFloat(e.target.value);s.bev=v>=10&&v<=1500?v:null;xcalc();drawEC();ls.set(KEY,s)});
$('bev').addEventListener('change',()=>xcalc());

$('undo').onclick=()=>{const h=hist.pop();if(h){s.off=h.off;s.ratio=h.ratio;s.tech=h.tech;log='Último ajuste deshecho';toast('Ajuste deshecho')}render()};
$('base').onclick=()=>{hist.push({off:{...s.off},ratio:s.ratio,tech:s.tech});const g=baseOf();s.off={g:0,t:0};s.ratio=g.ratio;s.tech=g.tech;log='De vuelta a la receta base';render();toast('Receta base restaurada')};
$('snd').addEventListener('change',e=>{s.snd=e.target.checked;ls.set(KEY,s)});
$('go').onclick=toggleTimer;
$('miniToggle').onclick=toggleTimer;
$('rs').onclick=()=>{run=false;cancelAnimationFrame(raf);setWake(false);el=0;lastIdx=-2;upd(true)};
$('cp').onclick=copyRecipe;

// Calculadora de Cold Brew Cítrico (1:8) de tu Bóveda
const cb={type:'naranja',dose:100};
function renderCB(){
 const W=cb.dose*8,hot=Math.round(W*.2),cold=W-hot,f=cb.dose/100;
 const sugar=Math.round(18*f);
 const isN=cb.type==='naranja';
 $('cbTime').textContent=isN?'14–16 h a 4 °C':'12–14 h a 4 °C';
 [...$('cbType').children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.k===cb.type)));
 [...$('cbDoses').children].forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.k===cb.dose)));
 $('cbOut').innerHTML=`
  <div class="cb-nums">
   <div class="cb-num"><span>Agua total (1:8)</span><b>${W} g</b></div>
   <div class="cb-num"><span>Bloom 90 °C (45 s)</span><b>${hot} g</b></div>
   <div class="cb-num"><span>Agua fría + hielo</span><b>${cold} g</b></div>
  </div>
  <ul class="cb-list">
   <li><b>Perfil ideal:</b> ${isN?'tueste medio, notas a chocolate y nuez; agua baja en alcalinidad.':'tueste claro-medio, perfil floral/frutal; agua rica en magnesio (Mg²⁺).'}</li>
   <li><b>Cítrico (solo flavedo, sin lo blanco):</b> ${isN?`piel de ${nf(Math.max(.5,1*f))} ${f>1?'naranjas grandes':'naranja grande'} + ${Math.max(1,Math.round(2*f))} ${Math.round(2*f)===1?'rodaja deshidratada':'rodajas deshidratadas'} (60 °C × 2 h).`:`piel de ${nf(Math.max(1,2*f))} ${2*f===1?'mandarina fresca':'mandarinas frescas'} + ${Math.max(1,Math.round(1*f))} ${Math.round(1*f)===1?'gajo machacado':'gajos machacados'} suavemente.`}</li>
   <li><b>Especiado opcional:</b> ${isN?'1 rama pequeña de canela Ceylán o 2 vainas de cardamomo abiertas.':'1 estrella de anís o 3 granos de pimienta rosa machacados.'}</li>
   <li><b>Oleo-Saccharum previo:</b> macera las pieles con <b>${sugar} g</b> de panela o azúcar morena 2–4 h antes de añadir el café.</li>
   <li><b>Doble filtrado final:</b> pasa por colador de malla fina y luego por filtro de papel V60/Chemex enjuagado.</li>
  </ul>`;
}
pick('cbType',b=>{cb.type=b.dataset.k;renderCB()});
pick('cbDoses',b=>{cb.dose=+b.dataset.k;renderCB()});
$('loadCupping').onclick=()=>{
 const r=REF.cupping;
 Object.assign(s,clone(r.set));s.ref='cupping';s.off={g:0,t:0};
 hist=[];log='Protocolo Cupping SCA (Ted Lingle)';
 render();toast('Cupping SCA 4:00 cargado');setView('brew');
};
renderCB();

const ro=new ResizeObserver(()=>{if(rec){if(activeView==='brew'){draw();upd(true)}if(activeView==='extract')drawEC()}});
ro.observe($('chart'));ro.observe($('ec'));

render();
try{
 if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
 }
}catch(e){}
}
