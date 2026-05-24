// Landing.jsx — cajaarequipa.pe/qu/ · Plan de negocio real · Datos SBS verificados
// Fuentes reales: Apoyo & Asociados Dic 2024, SBS, Memoria 2022, ComparaBancaPeru 2026
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend, PieChart, Pie, Cell, RadialBarChart, RadialBar,
} from 'recharts';

const NAVY = '#003366'; const TEAL = '#009688'; const T2 = '#00BCD4';
const GOLD = '#FFB300'; const RED  = '#E53935'; const GRN = '#2E7D32';

// ── DATOS REALES SBS ────────────────────────────────────
// Fuente: Apoyo & Asociados Dic 2024, Memoria 2022, SBS, cajaarequipa.pe
const COLOCACIONES = [
  {a:'2018',v:5420},{a:'2019',v:6050},{a:'2020',v:6980},
  {a:'2021',v:7018},{a:'2022',v:7631},{a:'2023',v:8480},{a:'2024e',v:8900},
];
const MORA_COMP = [
  {a:'2020',caja:4.8,sistema:6.1},{a:'2021',caja:5.8,sistema:6.4},
  {a:'2022',caja:5.4,sistema:6.2},{a:'2023',caja:5.2,sistema:6.0},{a:'2024',caja:5.4,sistema:6.0},
];
const ROE_ROA = [
  {a:'2019',roe:12.1,roa:1.9},{a:'2020',roe:10.8,roa:1.6},{a:'2021',roe:11.2,roa:1.7},
  {a:'2022',roe:10.9,roa:1.2},{a:'2023',roe:7.7,roa:0.8},{a:'2024',roe:9.9,roa:0.9},
];
const COMPOSICION = [
  {seg:'Pequeña empresa',pct:45.2,color:NAVY},{seg:'Microempresa',pct:29.9,color:TEAL},
  {seg:'Consumo',pct:14.8,color:T2},{seg:'Hipotecario',pct:6.1,color:GOLD},
  {seg:'Mediana/Grande',pct:4.0,color:'#9CA3AF'},
];
// Tasas reales 2025-2026 (SBS / ComparaBancaPeru)
const TASAS_AHORROS = [
  {producto:'Ahorro libre',tea_s:'2.50%',tea_d:'0.25%',tipo:'libre'},
  {producto:'Plazo Fijo 30-89 d',tea_s:'3.75%',tea_d:'0.50%',tipo:'plazo'},
  {producto:'Plazo Fijo 90-179 d',tea_s:'4.25%',tea_d:'0.75%',tipo:'plazo'},
  {producto:'Plazo Fijo 180-359 d',tea_s:'4.75%',tea_d:'1.00%',tipo:'plazo'},
  {producto:'Plazo Fijo 360 d',tea_s:'5.00%',tea_d:'1.25%',tipo:'plazo'},
  {producto:'Plazo Fijo 720 d',tea_s:'5.25%',tea_d:'1.50%',tipo:'plazo'},
  {producto:'CTS',tea_s:'7.00%–9.00%',tea_d:'1.50%',tipo:'cts'},
];

// Traducciones ES / QU
const T = {
  es: { neg:'Negocios',per:'Personas',prod:'Productos ▾',can:'Canales Digitales',ben:'Beneficios',ag:'Nuestras Agencias',
    pide:'Pide tu crédito',banca:'Banca por Internet',es:'Español',qu:'Quechua',
    hero_h:'¡Madres que transforman vidas!',
    hero_s:'Porque siempre sacas adelante a tu familia y a tu negocio, pide tu crédito y participa por S/500 + cartera Crepier.',
    btn1:'Solicita tu crédito aquí',btn2:'Ver términos',
    preap:'¡Consulta si tienes un crédito pre-aprobado!',nom:'Nombres',ape:'Apellidos',
    d:'DNI',cons:'CONSULTAR',acep:'He leído y acepto los',priv:'términos y condiciones',
    pas_h:'Sigue estos pasos y solicita un préstamo:',
    p1:'Ingresa tus datos',p1d:'En minutos validamos tu usuario y una oferta pre-aprobada para ti.',
    p2:'Completa la información',p2d:'Si ya cuentas con una oferta, ingresa los datos del crédito a solicitar.',
    p3:'Evaluación',p3d:'Un asesor se contactará para coordinar la evaluación de tu solicitud.',
    sim_h:'Simulador de Crédito',sim_s:'Calcula tu cuota mensual · TEA referencial',
    monto:'Monto del crédito',plazo:'Plazo (meses)',cuota_h:'Cuota mensual estimada',
    totpag:'Total a pagar',totint:'Total intereses',tea:'TEA 28%',
    sol:'Solicitar este crédito →',
    ben_h:'Beneficios de Caja Arequipa',
    b1:'Créditos según tu necesidad',b1d:'Brindamos créditos según la necesidad de nuestros clientes.',
    b2:'Paga tu cuota',b2d:'Mira el estado de tu crédito sin salir de tu negocio o casa.',
    b3:'Facilidades de pago',b3d:'100% seguro · Supervisado SBS · FONDO FSD',
    mas:'Más soluciones y préstamos online pensados en ti',pneg:'Para Negocios',pper:'Para Personas',
    cdig_h:'Canales Digitales',cdig_s:'Tus operaciones 100% online, sin filas, los 7 días de la semana',
    tasa_h:'Tasas de ahorro reales 2025–2026',tasa_s:'Fuente: SBS Perú · Supervisado · FONDO FSD garantizado',
    tsoles:'T.E.A. Soles',tdolares:'T.E.A. Dólares',
    plan_h:'Plan de Negocio · Indicadores Reales CMAC Arequipa',plan_s:'Fuente: Apoyo & Asociados Dic 2024 · SBS · Memoria Anual 2022',
    evol:'Evolución cartera bruta (S/ MM)',mora:'Mora: Caja Arequipa vs Sistema CM (%)',
    rent:'Rentabilidad ROE y ROA histórico (%)',comp:'Composición de cartera por segmento',
    eva_h:'¿Ya conoces Eva Whatsapp?',eva_s:'Abre una Cuenta de ahorros, obtén un Crédito pre-aprobado y más.',
    eva_b:'CONTÁCTANOS',eva_n:'Escribe al 915.079.000 y te ayudaremos en todo lo que necesitas.',
    apr_h:'Aprovecha los beneficios de ser nuestro cliente',apr_b:'Conoce los descuentos aquí',
    inc_h:'40 años de inclusión financiera',inc_b:'Conoce nuestra historia',
    ck:'Tu privacidad es importante. Usamos cookies para mejorar tu experiencia.',
    ck_a:'Aceptar todo',ck_p:'Personalizar',
    foot:'Copyright 2025 – Todos los derechos reservados',ruc:'Caja Arequipa S.A. · RUC N° 20100209641',
    libro:'Libro de reclamaciones',nota_sbs:'Regulado por la SBS · Resolución SBS N° 11356-2008',
  },
  qu: { neg:'Llank\'ay',per:'Runakunapaq',prod:'Ruwaykuna ▾',can:'Digital Ñankunan',ben:'Allinninkunan',ag:'Llank\'anapunchikuna',
    pide:'Mañakuy crédito',banca:'Internet Bankan',es:'Español',qu:'Quechua',
    hero_h:'¡Mamakuna kawsayta tikranku!',
    hero_s:'Ñawpaq apamuqtiyki familiaykitataqmi llank\'aynikita, créditota mañakuy.',
    btn1:'Mañakuyta qallariy',btn2:'Imaymana nisqata qhaway',
    preap:'¡Qhaway pre-aprobado crédito kanchu!',nom:'Sutikuna',ape:'Apellidokuna',
    d:'DNI',cons:'TAPUKUY',acep:'Ñawirini asintini',priv:'términos y condicioneskuna',
    pas_h:'Kay pasoskunata katiy préstamo mañakunaykipaq:',
    p1:'Datoskiyta yaykuchiy',p1d:'Pisi minutospi usuariuykita validasunchik.',
    p2:'Informacionta hunt\'achiy',p2d:'Ofertayuqtiyki karqanman, crédito datosta yaykuchiy.',
    p3:'Evaluacion',p3d:'Huk asesorninchik qampim rimaykusunki solicitudniykita evaluakunaypaq.',
    sim_h:'Crédito Simulador',sim_s:'Cuotaykita yachasunchik · TEA referencial',
    monto:'Crédito qolqen',plazo:'Plazo (kilakuna)',cuota_h:'Cuotayki estimado',
    totpag:'Llapan paganki',totint:'Llapan intereses',tea:'TEA 28%',
    sol:'Kay créditota mañakuy →',
    ben_h:'Caja Arequipa allinninkunan',
    b1:'Necesidadniykipi créditos',b1d:'Clientekunapaq necesidadninku hina créditos qunchik.',
    b2:'Cuotaykita paga',b2d:'Crédituykipa estadonta llank\'ayniykimantam qhawariy.',
    b3:'Pagay facilidades',b3d:'100% seguro · SBS · FSD waqaychakusqa',
    mas:'Aswan soluciones prestamoskunam qanpaq',pneg:'Llank\'aykunapaq',pper:'Runakunapaq',
    cdig_h:'Digital Ñankunan',cdig_s:'Operacionniykikuna 100% online, 7 punchaytinpi',
    tasa_h:'Ahorro tasas 2025–2026',tasa_s:'Taqe: SBS Perú · FSD waqaychakusqa',
    tsoles:'T.E.A. Soles',tdolares:'T.E.A. Dolares',
    plan_h:'Negocio Plan · CMAC Arequipa Indicadores',plan_s:'Taqe: Apoyo & Asociados Dic 2024 · SBS',
    evol:'Cartera evolución (S/ MM)',mora:'Mora: Caja Arequipa vs Sistema (%)',
    rent:'ROE y ROA histórico (%)',comp:'Cartera composición',
    eva_h:'¿Eva Whatsapp-ta riqsinkichu?',eva_s:'Ahorro cuentata kichariy, crédito pre-aprobado hukllariy.',
    eva_b:'RIMAYKUYKUWAY',eva_n:'915.079.000-man qillqay.',
    apr_h:'Clienteninchik allinninkunata hukllariy',apr_b:'Descuentokunata riqsiy',
    inc_h:'40 wata financiero inclusion',inc_b:'Historianchikta riqsiy',
    ck:'Privacidadniyki importasqam. Cookies apachishan.',
    ck_a:'Llapan aceptay',ck_p:'Personalizay',
    foot:'Copyright 2025 – Llapan derecho waqaychaska',ruc:'Caja Arequipa S.A. · RUC N° 20100209641',
    libro:'Reclamos librón',nota_sbs:'SBS kamachiyman sujetasqa · Res. SBS 11356-2008',
  },
};

const calcCuota = (M,n,tea=0.28)=>{const tem=Math.pow(1+tea,1/12)-1;return M*tem*Math.pow(1+tem,n)/(Math.pow(1+tem,n)-1);};
const fmt = n => n.toLocaleString('es-PE',{minimumFractionDigits:2,maximumFractionDigits:2});

const SLIDES=[
  {bg:`linear-gradient(135deg,${NAVY} 0%,#004488 55%,${TEAL} 100%)`,h:'¡Madres que transforman vidas!',s:'Pide tu crédito y participa por S/500 + cartera Crepier.',img:'👩‍👩‍👧‍👦'},
  {bg:`linear-gradient(135deg,#003d7a 0%,${TEAL} 100%)`,h:'Cumple tus sueños con préstamos y cuentas de ahorro',s:'Remodela tu hogar, salud para tu familia, el viaje que tanto deseas.',img:'🏡'},
  {bg:`linear-gradient(135deg,${NAVY} 0%,${GRN} 100%)`,h:'40 años impulsando la inclusión financiera',s:'La Caja Municipal N°1 del Perú. Más de 1.8 millones de clientes confían en nosotros.',img:'🏆'},
];

const PRODS_NEG=[
  {ic:'🏪',t:'Crédito Capital de Trabajo',d:'Financia insumos y gastos operativos de tu MYPE. Requisitos mínimos.',tasa:'Desde 28% TEA',c:NAVY},
  {ic:'⚙️',t:'Mype Maquinaria y Equipo',d:'Adquiere activos fijos y maquinaria productiva con cuotas accesibles.',tasa:'Desde 30% TEA',c:'#1565C0'},
  {ic:'🌾',t:'Crédito Agropecuario',d:'Diseñado para el ciclo productivo del campo y ganadería.',tasa:'Desde 24% TEA',c:GRN},
  {ic:'🏗️',t:'Caja Construye',d:'Amplía o remodela tu local comercial y vivienda.',tasa:'Desde 32% TEA',c:'#E65100'},
  {ic:'🌿',t:'Ecoenergia',d:'Paneles solares, riego tecnificado y proyectos ecoeficientes.',tasa:'Desde 22% TEA',c:TEAL},
  {ic:'🤝',t:'Convenio Viga / Planilla',d:'Descuento directo en planilla para empleados de empresas convenio.',tasa:'Desde 18% TEA',c:'#7C3AED'},
];
const PRODS_PER=[
  {ic:'🏠',t:'Crédito Caja Construye',d:'Construye, amplía o mejora tu vivienda con cuotas fijas.',tasa:'Desde 32% TEA',c:'#E65100'},
  {ic:'🏡',t:'Crédito MiVivienda',d:'Programa gubernamental con tasas preferenciales para primera vivienda.',tasa:'Desde 12% TEA',c:GRN},
  {ic:'❤️',t:'Crédito Personal Directo',d:'Sin garantías. Para salud, educación, viajes y emergencias.',tasa:'Desde 35% TEA',c:RED},
  {ic:'📚',t:'Quintuplica tu Sueldo',d:'Hasta 5 veces tu sueldo. Descuento por planilla.',tasa:'Desde 28% TEA',c:'#1565C0'},
  {ic:'🚗',t:'Crédito Vehicular',d:'Moto o vehículo de trabajo hasta 60 meses sin aval.',tasa:'Desde 30% TEA',c:'#4A148C'},
  {ic:'💊',t:'Seguro Vida Caja',d:'Protege a tu familia ante cualquier imprevisto. Desde S/ 8/mes.',tasa:'Desde S/ 8/mes',c:T2},
];

const MENUS=[
  {g:'Consumo',its:['Microconsumo','Crédito Personal Directo','Quintuplica tu Sueldo','Líneas CTS y Plazo Fijo','Convenio Descuento por Planilla']},
  {g:'Empresa / MYPE',its:['Capital de Trabajo','Mype para Maquinaria y Equipo','Agropecuario','Ecoenergia','Convenio Viga']},
  {g:'Vivienda',its:['Caja Construye','MiVivienda','Crédito Hipotecario','Techo Propio']},
];

export default function Landing() {
  const navigate=useNavigate();
  const [lang,setLang]=useState('es');
  const [tab,setTab]=useState('negocios');
  const [sli,setSli]=useState(0);
  const [pt,setPt]=useState('neg');
  const [menu,setMenu]=useState(false);
  const [ck,setCk]=useState(true);
  const [form,setForm]=useState({nom:'',ape:'',dni:'',ac:false});
  const [mont,setMont]=useState(15000);
  const [plaz,setPlaz]=useState(24);
  const t=T[lang];
  const prods=pt==='neg'?PRODS_NEG:PRODS_PER;
  const cuota=calcCuota(mont,plaz,0.28);
  const sl=SLIDES[sli];

  useEffect(()=>{const id=setInterval(()=>setSli(s=>(s+1)%SLIDES.length),5500);return()=>clearInterval(id);},[]);

  // ── KPIs reales CMAC Arequipa ──
  const KPIS=[
    {ic:'💼',val:'S/ 8,900 MM',lab:'Cartera bruta (Dic 2024 est.)',sub:'Fuente: Apoyo & Asociados',c:NAVY},
    {ic:'👥',val:'1.8 M',lab:'Clientes activos',sub:'Créditos y ahorros',c:TEAL},
    {ic:'🏆',val:'#1 CM Perú',lab:'22% participación sistema CM',sub:'Mayor caja municipal del país',c:GOLD},
    {ic:'📈',val:'ROE 9.9%',lab:'Rentabilidad 2024',sub:'Sistema CM: 8.5%',c:'#7C3AED'},
    {ic:'⚠️',val:'5.4%',lab:'Mora cartera atrasada',sub:'Sistema CM: 6.0% · Mejor índice',c:RED},
    {ic:'🔒',val:'10.5%',lab:'Ratio de capital global',sub:'Regulación SBS mín. 10%',c:GRN},
    {ic:'🏢',val:'200+',lab:'Puntos de atención',sub:'Presencia nacional · 25 regiones',c:'#F97316'},
    {ic:'🏛️',val:'40 años',lab:'Desde marzo 1986',sub:'Arequipa → Todo el Perú',c:'#6366F1'},
  ];

  return (
    <div style={{fontFamily:"'DM Sans',sans-serif",color:'#1a1a2e',background:'#fff',overflowX:'hidden'}}>

      {/* TOPBAR */}
      <div style={{background:NAVY,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'5px 44px',fontSize:13}}>
        <div style={{display:'flex',gap:2}}>
          {[['negocios',t.neg],['personas',t.per]].map(([k,v])=>(
            <button key={k} onClick={()=>setTab(k)} style={{background:'none',border:'none',cursor:'pointer',padding:'5px 14px',fontFamily:'inherit',fontSize:13,fontWeight:600,color:tab===k?'#fff':'rgba(255,255,255,.5)',borderBottom:tab===k?`2px solid ${T2}`:'2px solid transparent',transition:'.2s'}}>{v}</button>
          ))}
        </div>
        <div style={{display:'flex',alignItems:'center',gap:14}}>
          <div style={{display:'flex',gap:2}}>
            {[['es',t.es],['qu',t.qu]].map(([k,v])=>(
              <button key={k} onClick={()=>setLang(k)} style={{background:'none',border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:12.5,color:lang===k?'#fff':'rgba(255,255,255,.45)',fontWeight:lang===k?700:400,padding:'2px 8px',borderBottom:lang===k?`1px solid ${T2}`:'1px solid transparent'}}>{v}</button>
            ))}
          </div>
          <span style={{color:'rgba(255,255,255,.3)'}}>|</span>
          <span style={{color:'rgba(255,255,255,.7)',fontSize:12.5}}>📞 (51)(54) 380670</span>
          <span style={{color:'rgba(255,255,255,.5)',fontSize:12}}>0800-00-234</span>
        </div>
      </div>

      {/* NAV */}
      <nav style={{background:'#fff',padding:'0 44px',display:'flex',alignItems:'center',justifyContent:'space-between',height:68,borderBottom:'1px solid #e8edf2',boxShadow:'0 2px 8px rgba(0,0,0,.05)',position:'sticky',top:0,zIndex:100}}>
        <div style={{display:'flex',alignItems:'center',gap:12,cursor:'pointer'}} onClick={()=>window.scrollTo(0,0)}>
          <div style={{background:NAVY,borderRadius:8,width:36,height:36,display:'flex',alignItems:'center',justifyContent:'center',fontSize:18}}>🏦</div>
          <div>
            <div style={{fontFamily:"'Sora',sans-serif",fontSize:21,fontWeight:900,color:NAVY,lineHeight:1}}>caja</div>
            <div style={{fontSize:8.5,fontWeight:700,color:T2,letterSpacing:'.15em',textTransform:'uppercase'}}>arequipa</div>
          </div>
          <div style={{background:'#e8f4fd',color:NAVY,fontSize:11,fontWeight:700,padding:'2px 8px',borderRadius:4}}>40</div>
        </div>
        <div style={{display:'flex',alignItems:'center'}}>
          <div style={{position:'relative'}}>
            <button onClick={()=>setMenu(!menu)} style={{background:'none',border:'none',cursor:'pointer',padding:'8px 14px',fontSize:14,color:'#222',fontFamily:'inherit',fontWeight:500}}>{t.prod}</button>
            {menu&&(
              <div style={{position:'absolute',top:'100%',left:0,background:'#fff',borderRadius:14,boxShadow:'0 12px 40px rgba(0,0,0,.15)',padding:24,width:640,zIndex:200,display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:20}}>
                {MENUS.map(({g,its})=>(
                  <div key={g}>
                    <div style={{fontSize:11.5,fontWeight:700,color:NAVY,marginBottom:10,textTransform:'uppercase',letterSpacing:'.05em'}}>{g} <span style={{color:TEAL}}>›</span></div>
                    {its.map(it=>(
                      <div key={it} style={{fontSize:13.5,color:'#444',padding:'5px 0',cursor:'pointer',transition:'.15s'}}
                        onMouseEnter={e=>e.target.style.color=TEAL} onMouseLeave={e=>e.target.style.color='#444'}>{it}</div>
                    ))}
                  </div>
                ))}
                <div style={{gridColumn:'span 3',borderTop:'1px solid #eee',paddingTop:14,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <span style={{fontSize:13,color:'#888'}}>Conoce nuestros canales digitales.</span>
                  <button style={{background:T2,border:'none',color:'#fff',padding:'7px 18px',borderRadius:50,cursor:'pointer',fontSize:13,fontWeight:600}}>Conoce más</button>
                </div>
              </div>
            )}
          </div>
          {[t.can,t.ben,t.ag].map(l=>(
            <button key={l} style={{background:'none',border:'none',cursor:'pointer',padding:'8px 14px',fontSize:14,color:'#222',fontFamily:'inherit',fontWeight:500}}>{l}</button>
          ))}
        </div>
        <div style={{display:'flex',gap:10}}>
          <button onClick={()=>navigate('/homebanking')} style={{border:`1.5px solid ${NAVY}`,background:'transparent',color:NAVY,padding:'8px 18px',borderRadius:50,cursor:'pointer',fontFamily:'inherit',fontSize:13.5,fontWeight:700}}>👤 {t.pide}</button>
          <button onClick={()=>navigate('/login')} style={{background:T2,border:'none',color:'#fff',padding:'8px 18px',borderRadius:50,cursor:'pointer',fontFamily:'inherit',fontSize:13.5,fontWeight:700}}>🖥️ {t.banca}</button>
        </div>
      </nav>
      {menu&&<div style={{position:'fixed',inset:0,zIndex:99}} onClick={()=>setMenu(false)}/>}

      {/* HERO */}
      <div style={{background:sl.bg,minHeight:240,display:'flex',alignItems:'stretch',position:'relative',overflow:'hidden',transition:'background .6s'}}>
        <div style={{position:'absolute',right:-60,top:-60,width:300,height:300,borderRadius:'50%',background:'rgba(255,255,255,.04)'}}/>
        <div style={{position:'absolute',left:-80,bottom:-80,width:250,height:250,borderRadius:'50%',background:'rgba(0,188,212,.06)'}}/>
        <div style={{flex:1,padding:'44px 56px',display:'flex',flexDirection:'column',justifyContent:'center',maxWidth:520,position:'relative',zIndex:1}}>
          <h1 style={{fontFamily:"'Sora',sans-serif",fontSize:'clamp(20px,2.4vw,34px)',fontWeight:900,color:'#fff',lineHeight:1.18,marginBottom:12}}>{t.hero_h}</h1>
          <p style={{color:'rgba(255,255,255,.82)',fontSize:14.5,lineHeight:1.65,marginBottom:26}}>{t.hero_s}</p>
          <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
            <button onClick={()=>navigate('/login')} style={{background:GOLD,border:'none',color:'#fff',padding:'11px 26px',borderRadius:50,cursor:'pointer',fontFamily:'inherit',fontSize:14,fontWeight:800}}>{t.btn1}</button>
            <button style={{background:'rgba(255,255,255,.12)',border:'1.5px solid rgba(255,255,255,.3)',color:'#fff',padding:'10px 22px',borderRadius:50,cursor:'pointer',fontFamily:'inherit',fontSize:14,fontWeight:600}}>{t.btn2}</button>
          </div>
          <div style={{display:'flex',gap:8,marginTop:22}}>
            {SLIDES.map((_,i)=><div key={i} onClick={()=>setSli(i)} style={{width:i===sli?22:8,height:8,borderRadius:4,background:i===sli?'#fff':'rgba(255,255,255,.35)',cursor:'pointer',transition:'.3s'}}/>)}
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',fontSize:100,opacity:0.08,userSelect:'none',padding:'0 40px'}}>{sl.img}</div>
        {/* Formulario pre-aprobado */}
        <div style={{width:295,flexShrink:0,padding:'24px 20px',display:'flex',alignItems:'center',position:'relative',zIndex:1}}>
          <div style={{background:'rgba(255,255,255,.97)',borderRadius:18,padding:'20px 18px',width:'100%',boxShadow:'0 12px 40px rgba(0,0,0,.25)'}}>
            <p style={{fontFamily:"'Sora',sans-serif",fontSize:14,fontWeight:700,color:NAVY,textAlign:'center',marginBottom:12,lineHeight:1.4}}>{t.preap}</p>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:8}}>
              <input value={form.nom} onChange={e=>setForm(f=>({...f,nom:e.target.value}))} placeholder={t.nom} style={{border:'1px solid #ddd',borderRadius:6,padding:'8px 9px',fontSize:12.5,outline:'none',width:'100%',boxSizing:'border-box'}}/>
              <input value={form.ape} onChange={e=>setForm(f=>({...f,ape:e.target.value}))} placeholder={t.ape} style={{border:'1px solid #ddd',borderRadius:6,padding:'8px 9px',fontSize:12.5,outline:'none',width:'100%',boxSizing:'border-box'}}/>
            </div>
            <input value={form.dni} onChange={e=>setForm(f=>({...f,dni:e.target.value.replace(/\D/,'').slice(0,8)}))} placeholder={t.d} style={{width:'100%',border:'1px solid #ddd',borderRadius:6,padding:'8px 9px',fontSize:12.5,outline:'none',marginBottom:9,boxSizing:'border-box'}}/>
            <label style={{display:'flex',alignItems:'flex-start',gap:6,fontSize:11.5,color:'#555',marginBottom:9,cursor:'pointer'}}>
              <input type="checkbox" checked={form.ac} onChange={e=>setForm(f=>({...f,ac:e.target.checked}))} style={{marginTop:2,flexShrink:0,accentColor:T2}}/>
              <span>{t.acep} <span style={{color:TEAL,textDecoration:'underline'}}>{t.priv}</span></span>
            </label>
            <div style={{border:'1px solid #ddd',borderRadius:7,padding:'9px 10px',display:'flex',justifyContent:'space-between',alignItems:'center',background:'#fafafa',marginBottom:9}}>
              <div style={{display:'flex',alignItems:'center',gap:7,fontSize:12.5,color:'#333'}}>
                <div style={{width:18,height:18,border:'2px solid #ccc',borderRadius:3}}/>No soy un robot
              </div>
              <div style={{fontSize:9,color:'#aaa',textAlign:'right'}}>🔄<br/>reCAPTCHA</div>
            </div>
            <button onClick={()=>navigate('/register')} style={{width:'100%',background:GOLD,border:'none',color:'#fff',padding:'10px',borderRadius:8,cursor:'pointer',fontFamily:'inherit',fontSize:13.5,fontWeight:800,letterSpacing:'.04em'}}>{t.cons}</button>
          </div>
        </div>
      </div>

      {/* PASOS + SIMULADOR */}
      <div style={{background:'#f7f9fc',padding:'44px 56px',display:'grid',gridTemplateColumns:'1fr 1fr',gap:48,alignItems:'start'}}>
        <div>
          <p style={{fontSize:15,fontWeight:600,color:'#333',marginBottom:22}}>{t.pas_h}</p>
          {[[1,t.p1,t.p1d,T2],[2,t.p2,t.p2d,TEAL],[3,t.p3,t.p3d,NAVY]].map(([n,h,d,c])=>(
            <div key={n} style={{display:'flex',gap:14,marginBottom:22}}>
              <div style={{width:30,height:30,borderRadius:'50%',background:c,color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:800,fontSize:14,flexShrink:0}}>{n}</div>
              <div>
                <div style={{fontWeight:700,color:NAVY,fontSize:14.5,marginBottom:4}}>{h}</div>
                <div style={{fontSize:13,color:'#666',lineHeight:1.55}}>{d}</div>
              </div>
            </div>
          ))}
        </div>
        {/* Simulador */}
        <div style={{background:'#fff',borderRadius:20,padding:26,boxShadow:'0 4px 20px rgba(0,0,0,.08)',border:'1px solid #e8edf2'}}>
          <div style={{fontFamily:"'Sora',sans-serif",fontSize:17,fontWeight:700,color:NAVY,marginBottom:4}}>🧮 {t.sim_h}</div>
          <div style={{fontSize:12.5,color:'#7B84A3',marginBottom:18}}>{t.sim_s}</div>
          <div style={{marginBottom:16}}>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:6}}>
              <span style={{color:'#374060',fontWeight:600}}>{t.monto}</span>
              <span style={{color:T2,fontWeight:700}}>S/ {mont.toLocaleString('es-PE')}</span>
            </div>
            <input type="range" min={500} max={100000} step={500} value={mont} onChange={e=>setMont(+e.target.value)} style={{width:'100%',accentColor:T2,height:5}}/>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:10.5,color:'#9CA3AF',marginTop:3}}><span>S/ 500</span><span>S/ 100,000</span></div>
          </div>
          <div style={{marginBottom:20}}>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:6}}>
              <span style={{color:'#374060',fontWeight:600}}>{t.plazo}</span>
              <span style={{color:T2,fontWeight:700}}>{plaz} meses</span>
            </div>
            <input type="range" min={3} max={84} step={1} value={plaz} onChange={e=>setPlaz(+e.target.value)} style={{width:'100%',accentColor:T2,height:5}}/>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:10.5,color:'#9CA3AF',marginTop:3}}><span>3m</span><span>84m</span></div>
          </div>
          <div style={{background:NAVY,borderRadius:14,padding:'16px 20px',textAlign:'center',marginBottom:14}}>
            <div style={{fontSize:11.5,color:'rgba(255,255,255,.6)',marginBottom:4}}>{t.cuota_h}</div>
            <div style={{fontFamily:"'Sora',sans-serif",fontSize:34,fontWeight:900,color:'#fff'}}>S/ {fmt(cuota)}</div>
            <div style={{fontSize:11,color:'rgba(255,255,255,.45)',marginTop:3}}>{t.tea} · Método francés · Sin comisiones</div>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:16}}>
            {[[t.totpag,`S/ ${Math.round(cuota*plaz).toLocaleString('es-PE')}`],[t.totint,`S/ ${Math.round(cuota*plaz-mont).toLocaleString('es-PE')}`]].map(([l,v])=>(
              <div key={l} style={{background:'#F4F6FB',borderRadius:9,padding:12,textAlign:'center'}}>
                <div style={{fontSize:11,color:'#7B84A3'}}>{l}</div>
                <div style={{fontSize:14,fontWeight:700,color:NAVY,marginTop:2}}>{v}</div>
              </div>
            ))}
          </div>
          <button onClick={()=>navigate('/login')} style={{width:'100%',background:GOLD,border:'none',color:'#fff',padding:'12px',borderRadius:11,cursor:'pointer',fontFamily:'inherit',fontSize:14,fontWeight:800}}>{t.sol}</button>
        </div>
      </div>

      {/* TASAS REALES AHORRO (datos SBS 2025-2026) */}
      <div style={{background:'#fff',padding:'50px 56px'}}>
        <div style={{textAlign:'center',marginBottom:28}}>
          <div style={{display:'inline-block',background:'#E0F2F1',color:TEAL,fontSize:12,fontWeight:700,padding:'4px 16px',borderRadius:50,marginBottom:12,textTransform:'uppercase',letterSpacing:'.08em'}}>📊 Tasas Vigentes · SBS</div>
          <h2 style={{fontFamily:"'Sora',sans-serif",fontSize:24,fontWeight:800,color:NAVY,marginBottom:6}}>{t.tasa_h}</h2>
          <p style={{color:'#7B84A3',fontSize:13.5}}>{t.tasa_s}</p>
        </div>
        <div style={{overflowX:'auto',maxWidth:900,margin:'0 auto'}}>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:14}}>
            <thead>
              <tr style={{background:NAVY,color:'#fff'}}>
                {['Producto de Ahorro',t.tsoles,t.tdolares,'Tipo'].map(h=>(
                  <th key={h} style={{padding:'12px 16px',textAlign:'left',fontSize:12.5,fontWeight:700,letterSpacing:'.04em'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TASAS_AHORROS.map((r,i)=>(
                <tr key={r.producto} style={{background:i%2===0?'#f7f9fc':'#fff',borderBottom:'1px solid #e8edf2'}}>
                  <td style={{padding:'11px 16px',fontWeight:600,color:NAVY}}>{r.producto}</td>
                  <td style={{padding:'11px 16px',fontWeight:700,color:GRN,fontSize:15}}>{r.tea_s}</td>
                  <td style={{padding:'11px 16px',fontWeight:600,color:TEAL}}>{r.tea_d}</td>
                  <td style={{padding:'11px 16px'}}>
                    <span style={{background:r.tipo==='cts'?'#FEF3C7':r.tipo==='plazo'?'#DCFCE7':'#E0F2F1',color:r.tipo==='cts'?'#92400E':r.tipo==='plazo'?GRN:TEAL,fontSize:11.5,fontWeight:700,padding:'3px 10px',borderRadius:50}}>
                      {r.tipo==='cts'?'CTS':r.tipo==='plazo'?'Plazo Fijo':'Libre'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{textAlign:'center',marginTop:14,fontSize:12,color:'#9CA3AF'}}>
          Depósito mínimo desde S/ 500 · FONDO DE SEGURO DE DEPÓSITOS (FSD) garantiza tu ahorro · Datos 2025-2026
        </div>
      </div>

      {/* PLAN DE NEGOCIO — DATOS REALES SBS */}
      <div style={{background:NAVY,padding:'56px 56px'}}>
        <div style={{textAlign:'center',marginBottom:36}}>
          <div style={{display:'inline-block',background:'rgba(0,188,212,.15)',color:T2,fontSize:12,fontWeight:700,padding:'4px 16px',borderRadius:50,marginBottom:12,textTransform:'uppercase',letterSpacing:'.08em'}}>📊 {t.plan_h}</div>
          <h2 style={{fontFamily:"'Sora',sans-serif",fontSize:28,fontWeight:800,color:'#fff',marginBottom:8}}>Indicadores financieros verificados</h2>
          <p style={{color:'rgba(255,255,255,.6)',fontSize:14}}>{t.plan_s}</p>
        </div>
        {/* KPIs */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:14,marginBottom:40}}>
          {KPIS.map(k=>(
            <div key={k.lab} style={{background:'rgba(255,255,255,.06)',border:'1px solid rgba(255,255,255,.1)',borderRadius:16,padding:'20px 16px',textAlign:'center',transition:'.25s',cursor:'default'}}
              onMouseEnter={e=>{e.currentTarget.style.background='rgba(255,255,255,.12)';e.currentTarget.style.transform='translateY(-3px)';}}
              onMouseLeave={e=>{e.currentTarget.style.background='rgba(255,255,255,.06)';e.currentTarget.style.transform='none';}}>
              <div style={{fontSize:26,marginBottom:8}}>{k.ic}</div>
              <div style={{fontFamily:"'Sora',sans-serif",fontSize:22,fontWeight:900,color:'#fff',marginBottom:4}}>{k.val}</div>
              <div style={{fontSize:12,fontWeight:600,color:T2,marginBottom:3}}>{k.lab}</div>
              <div style={{fontSize:10.5,color:'rgba(255,255,255,.4)'}}>{k.sub}</div>
            </div>
          ))}
        </div>
        {/* Gráficos 2x2 */}
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,marginBottom:20}}>
          {/* Colocaciones */}
          <div style={{background:'rgba(255,255,255,.05)',borderRadius:18,padding:24,border:'1px solid rgba(255,255,255,.08)'}}>
            <div style={{fontFamily:"'Sora',sans-serif",fontSize:14,fontWeight:700,color:'#fff',marginBottom:4}}>{t.evol}</div>
            <div style={{fontSize:11.5,color:'rgba(255,255,255,.45)',marginBottom:16}}>Fuente: Memoria Anual 2022 · Apoyo & Asociados 2024</div>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={COLOCACIONES}>
                <defs><linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={T2} stopOpacity={0.3}/><stop offset="95%" stopColor={T2} stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)"/>
                <XAxis dataKey="a" tick={{fill:'rgba(255,255,255,.5)',fontSize:10}}/>
                <YAxis tick={{fill:'rgba(255,255,255,.5)',fontSize:10}} tickFormatter={v=>`${v}MM`}/>
                <Tooltip contentStyle={{background:'#1a2a4a',border:'none',borderRadius:8,color:'#fff'}} formatter={v=>[`S/ ${v.toLocaleString()} MM`,'Cartera']}/>
                <Area type="monotone" dataKey="v" stroke={T2} strokeWidth={2.5} fill="url(#gc)" dot={{fill:T2,r:3}}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {/* Mora */}
          <div style={{background:'rgba(255,255,255,.05)',borderRadius:18,padding:24,border:'1px solid rgba(255,255,255,.08)'}}>
            <div style={{fontFamily:"'Sora',sans-serif",fontSize:14,fontWeight:700,color:'#fff',marginBottom:4}}>{t.mora}</div>
            <div style={{fontSize:11.5,color:'rgba(255,255,255,.45)',marginBottom:16}}>Caja Arequipa siempre por debajo del sistema · Fuente: SBS</div>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={MORA_COMP}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)"/>
                <XAxis dataKey="a" tick={{fill:'rgba(255,255,255,.5)',fontSize:10}}/>
                <YAxis tick={{fill:'rgba(255,255,255,.5)',fontSize:10}} tickFormatter={v=>`${v}%`} domain={[4,7]}/>
                <Tooltip contentStyle={{background:'#1a2a4a',border:'none',borderRadius:8}} formatter={(v,n)=>[`${v}%`,n==='caja'?'Caja Arequipa':'Sistema CM']}/>
                <Legend formatter={v=>v==='caja'?<span style={{color:T2}}>Caja Arequipa</span>:<span style={{color:RED}}>Sistema CM</span>}/>
                <Line type="monotone" dataKey="caja" stroke={T2} strokeWidth={2.5} dot={{fill:T2,r:4}}/>
                <Line type="monotone" dataKey="sistema" stroke={RED} strokeWidth={2} dot={{fill:RED,r:3}} strokeDasharray="5 5"/>
              </LineChart>
            </ResponsiveContainer>
          </div>
          {/* ROE/ROA */}
          <div style={{background:'rgba(255,255,255,.05)',borderRadius:18,padding:24,border:'1px solid rgba(255,255,255,.08)'}}>
            <div style={{fontFamily:"'Sora',sans-serif",fontSize:14,fontWeight:700,color:'#fff',marginBottom:4}}>{t.rent}</div>
            <div style={{fontSize:11.5,color:'rgba(255,255,255,.45)',marginBottom:16}}>ROE: Rentabilidad sobre patrimonio · ROA: Sobre activos · Fuente: Apoyo & Asociados</div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={ROE_ROA}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)"/>
                <XAxis dataKey="a" tick={{fill:'rgba(255,255,255,.5)',fontSize:10}}/>
                <YAxis tick={{fill:'rgba(255,255,255,.5)',fontSize:10}} tickFormatter={v=>`${v}%`}/>
                <Tooltip contentStyle={{background:'#1a2a4a',border:'none',borderRadius:8}} formatter={(v,n)=>[`${v}%`,n.toUpperCase()]}/>
                <Legend/>
                <Bar dataKey="roe" fill={GOLD} radius={[3,3,0,0]} name="roe"/>
                <Bar dataKey="roa" fill={T2}   radius={[3,3,0,0]} name="roa"/>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {/* Composición + plan negocio */}
          <div style={{background:'rgba(255,255,255,.05)',borderRadius:18,padding:24,border:'1px solid rgba(255,255,255,.08)'}}>
            <div style={{fontFamily:"'Sora',sans-serif",fontSize:14,fontWeight:700,color:'#fff',marginBottom:4}}>{t.comp}</div>
            <div style={{fontSize:11.5,color:'rgba(255,255,255,.45)',marginBottom:14}}>75.1% foco MYPE · Estrategia microfinanzas · Fuente: SBS Dic 2024</div>
            <div style={{display:'flex',alignItems:'center',gap:16}}>
              <ResponsiveContainer width="50%" height={150}>
                <PieChart>
                  <Pie data={COMPOSICION} dataKey="pct" cx="50%" cy="50%" outerRadius={68} innerRadius={34}>
                    {COMPOSICION.map((c,i)=><Cell key={i} fill={c.color}/>)}
                  </Pie>
                  <Tooltip contentStyle={{background:'#1a2a4a',border:'none'}} formatter={(v,n)=>[`${v}%`,n]}/>
                </PieChart>
              </ResponsiveContainer>
              <div style={{flex:1}}>
                {COMPOSICION.map(c=>(
                  <div key={c.seg} style={{display:'flex',alignItems:'center',gap:6,marginBottom:8}}>
                    <div style={{width:9,height:9,borderRadius:'50%',background:c.color,flexShrink:0}}/>
                    <span style={{fontSize:12,color:'rgba(255,255,255,.75)',flex:1}}>{c.seg}</span>
                    <span style={{fontSize:12,fontWeight:700,color:'#fff'}}>{c.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        {/* Checklist plan negocio */}
        <div style={{background:'rgba(0,188,212,.08)',borderRadius:18,padding:24,border:'1px solid rgba(0,188,212,.2)'}}>
          <div style={{fontSize:12,fontWeight:700,color:T2,textTransform:'uppercase',letterSpacing:'.08em',marginBottom:14}}>📋 Estrategia y Plan de Negocio · CMAC Arequipa 2024–2026</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            {[
              ['Rating A+ (Apoyo & Asociados)','Clasificación crediticia Dic 2024 · Perspectiva estable'],
              ['#1 Caja Municipal del Perú','22% participación en cartera del sistema CM'],
              ['ROE 9.9% · ROA 0.9%','Por encima del sistema CM (8.5% y 0.9%)'],
              ['Capital Global 10.5%','Holgura sobre mínimo SBS del 10%'],
              ['Mora 5.4% vs. sistema 6.0%','Mejor índice entre las principales cajas municipales'],
              ['Fondos disponibles S/ 732 MM','Liquidez sólida al cierre Dic 2024'],
              ['75.1% cartera MYPE','Foco estratégico microfinanzas · Tercer lugar sistema financiero'],
              ['Plazo Fijo hasta 5.25% TEA','Mayor tasa entre cajas · Fuente ComparaBancaPeru 2026'],
              ['CTS hasta 9% TEA','Líder en tasas CTS del sistema financiero peruano'],
              ['200+ puntos de atención','Presencia en todas las 25 regiones del Perú'],
              ['Ingresos financieros S/ 1,552 MM','Crecimiento 17.6% en 2023 vs 2022 · Fuente: SMV'],
              ['Plan estratégico 2024–2026','Crecimiento ordenado, gestión de riesgos y fortalecimiento patrimonial'],
            ].map(([t1,t2])=>(
              <div key={t1} style={{display:'flex',gap:10,alignItems:'flex-start',padding:'8px 0',borderBottom:'1px solid rgba(255,255,255,.05)'}}>
                <span style={{color:T2,fontSize:16,flexShrink:0}}>✓</span>
                <div>
                  <div style={{fontSize:13,fontWeight:700,color:'#fff'}}>{t1}</div>
                  <div style={{fontSize:11.5,color:'rgba(255,255,255,.5)'}}>{t2}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PRODUCTOS */}
      <div style={{padding:'56px 56px',background:'#f7f9fc'}}>
        <div style={{textAlign:'center',marginBottom:28}}>
          <p style={{fontSize:19,fontWeight:600,color:'#333',marginBottom:18}}>{t.mas}</p>
          <div style={{display:'inline-flex',border:'1px solid #ddd',borderRadius:50,overflow:'hidden'}}>
            {[['neg',t.pneg],['per',t.pper]].map(([k,v])=>(
              <button key={k} onClick={()=>setPt(k)} style={{padding:'9px 28px',border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:14,fontWeight:600,background:pt===k?T2:'transparent',color:pt===k?'#fff':'#333',transition:'.2s'}}>{v}</button>
            ))}
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:18}}>
          {prods.map(p=>(
            <div key={p.t} style={{background:'#fff',borderRadius:18,overflow:'hidden',boxShadow:'0 2px 12px rgba(0,0,0,.07)',transition:'.25s',cursor:'pointer'}}
              onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-5px)';e.currentTarget.style.boxShadow='0 12px 32px rgba(0,0,0,.14)';}}
              onMouseLeave={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 2px 12px rgba(0,0,0,.07)';}}>
              <div style={{height:120,background:`linear-gradient(135deg,${p.c},${p.c}BB)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:52}}>{p.ic}</div>
              <div style={{padding:'18px 18px 20px'}}>
                <div style={{fontWeight:700,color:NAVY,fontSize:15,marginBottom:6}}>{p.t}</div>
                <div style={{fontSize:13,color:'#666',lineHeight:1.5,marginBottom:12}}>{p.d}</div>
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                  <span style={{fontSize:12.5,fontWeight:700,color:p.c}}>📈 {p.tasa}</span>
                  <button style={{background:p.c,border:'none',color:'#fff',padding:'6px 14px',borderRadius:50,cursor:'pointer',fontSize:12,fontWeight:700}}>Saber más</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BENEFICIOS */}
      <div style={{padding:'50px 56px',background:'#fff'}}>
        <h2 style={{fontFamily:"'Sora',sans-serif",fontSize:24,fontWeight:700,color:NAVY,textAlign:'center',marginBottom:32}}>{t.ben_h}</h2>
        <div style={{display:'flex',gap:20,justifyContent:'center'}}>
          {[[t.b1,t.b1d,'💳',T2],[t.b2,t.b2d,'📱',NAVY],[t.b3,t.b3d,'🔒',GOLD]].map(([h,d,ic,c])=>(
            <div key={h} style={{width:260,border:'1.5px solid #e8edf2',borderRadius:18,padding:26,textAlign:'center',transition:'.2s'}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=c;e.currentTarget.style.boxShadow=`0 8px 28px ${c}22`;}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor='#e8edf2';e.currentTarget.style.boxShadow='none';}}>
              <div style={{width:64,height:64,background:c+'18',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:30,margin:'0 auto 16px'}}>{ic}</div>
              <div style={{fontWeight:700,color:NAVY,fontSize:15,marginBottom:8}}>{h}</div>
              <div style={{fontSize:13,color:'#666',lineHeight:1.55}}>{d}</div>
            </div>
          ))}
        </div>
      </div>

      {/* CANALES */}
      <div style={{background:'#EBF8F6',padding:'50px 56px'}}>
        <div style={{display:'grid',gridTemplateColumns:'1fr 2fr',gap:44,alignItems:'center'}}>
          <div>
            <div style={{fontSize:12,fontWeight:700,color:TEAL,textTransform:'uppercase',letterSpacing:'.1em',marginBottom:10}}>{t.cdig_h}</div>
            <h2 style={{fontFamily:"'Sora',sans-serif",fontSize:26,fontWeight:700,color:NAVY,lineHeight:1.25,marginBottom:12}}>{t.cdig_s}</h2>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16}}>
            {[['🖥️','Banca por internet','Realiza tus operaciones desde tu celular, laptop o Tablet.',NAVY],['📱','APP Caja Arequipa Móvil','Realiza tus operaciones desde la aplicación móvil.',TEAL],['💸','Desembolso 100% Digital','Realiza tu desembolso desde nuestra APP Móvil.',T2]].map(([ic,ti,di,cl])=>(
              <div key={ti} style={{background:'#fff',borderRadius:16,overflow:'hidden',boxShadow:'0 2px 12px rgba(0,0,0,.07)'}}>
                <div style={{height:100,background:`linear-gradient(135deg,${cl},${cl}AA)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:40}}>{ic}</div>
                <div style={{padding:14}}>
                  <div style={{fontWeight:700,color:NAVY,fontSize:14,marginBottom:6}}>{ti}</div>
                  <div style={{fontSize:12.5,color:'#666',lineHeight:1.45}}>{di}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* EVA */}
      <div style={{padding:'28px 56px',background:'#fff'}}>
        <div style={{display:'flex',alignItems:'center',gap:24,background:'linear-gradient(135deg,#E8F5E9,#EBF8F6)',borderRadius:20,padding:'24px 32px'}}>
          <div style={{width:70,height:70,background:'#25D366',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:34,flexShrink:0}}>💬</div>
          <div style={{flex:1}}>
            <div style={{fontFamily:"'Sora',sans-serif",fontSize:18,fontWeight:700,color:NAVY,marginBottom:4}}>{t.eva_h}</div>
            <div style={{fontSize:14,color:'#555',marginBottom:3}}>{t.eva_s}</div>
            <div style={{fontSize:13,color:'#888'}}>{t.eva_n}</div>
          </div>
          <button style={{background:'#25D366',border:'none',color:'#fff',padding:'11px 28px',borderRadius:50,cursor:'pointer',fontFamily:'inherit',fontSize:14,fontWeight:700,flexShrink:0}}>{t.eva_b}</button>
        </div>
      </div>

      {/* BANNERS */}
      <div style={{padding:'10px 56px 44px',display:'grid',gridTemplateColumns:'1fr 1fr',gap:18}}>
        {[[t.apr_h,t.apr_b,`linear-gradient(135deg,${NAVY},#004d99)`],[t.inc_h,t.inc_b,`linear-gradient(135deg,${TEAL},${T2})`]].map(([h,b,bg])=>(
          <div key={h} style={{background:bg,borderRadius:20,padding:'26px 32px',color:'#fff',display:'flex',justifyContent:'space-between',alignItems:'center',minHeight:120}}>
            <div style={{fontFamily:"'Sora',sans-serif",fontSize:19,fontWeight:700,lineHeight:1.3,maxWidth:260}}>{h}</div>
            <button style={{background:GOLD,border:'none',color:'#fff',padding:'9px 22px',borderRadius:50,cursor:'pointer',fontFamily:'inherit',fontSize:13.5,fontWeight:700,flexShrink:0,marginLeft:20}}>{b}</button>
          </div>
        ))}
      </div>

      {/* FOOTER */}
      <footer style={{background:'#f7f9fc',borderTop:'1px solid #e0e0e0',padding:'20px 56px 16px'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
          <div style={{fontSize:12.5,color:'#666'}}>{t.foot}<br/>{t.ruc}</div>
          <div style={{display:'flex',gap:18,alignItems:'center'}}>
            <span style={{fontSize:13,color:NAVY,fontWeight:600,cursor:'pointer'}}>📋 {t.libro}</span>
            <div style={{display:'flex',gap:10}}>
              {['🔒 SBS','🛡️ FSD','✅ A+'].map(b=><span key={b} style={{background:'#e8edf2',color:'#555',fontSize:11,padding:'3px 9px',borderRadius:6}}>{b}</span>)}
            </div>
          </div>
        </div>
        <p style={{fontSize:11.5,color:'#aaa',lineHeight:1.6,margin:0}}>
          El otorgamiento del crédito está sujeto a evaluación y aprobación de Caja Arequipa. {t.nota_sbs}.
          {' '}<span style={{color:TEAL,cursor:'pointer',textDecoration:'underline'}}>Política de privacidad y cookies.</span>
        </p>
      </footer>

      {/* COOKIES */}
      {ck&&(
        <div style={{position:'fixed',bottom:0,left:0,right:0,background:'#fff',borderTop:'1px solid #e0e0e0',padding:'12px 56px',display:'flex',alignItems:'center',justifyContent:'space-between',zIndex:999,boxShadow:'0 -4px 18px rgba(0,0,0,.08)',gap:20,flexWrap:'wrap'}}>
          <p style={{fontSize:13,color:'#555',margin:0,flex:1}}>{t.ck} <span style={{color:TEAL,cursor:'pointer',textDecoration:'underline'}}>Política de Cookies</span>.</p>
          <div style={{display:'flex',gap:8}}>
            <button onClick={()=>setCk(false)} style={{background:T2,border:'none',color:'#fff',padding:'8px 20px',borderRadius:6,cursor:'pointer',fontFamily:'inherit',fontSize:13,fontWeight:600}}>{t.ck_a}</button>
            <button onClick={()=>setCk(false)} style={{background:'transparent',border:'1px solid #ccc',color:'#555',padding:'8px 20px',borderRadius:6,cursor:'pointer',fontFamily:'inherit',fontSize:13}}>{t.ck_p}</button>
          </div>
        </div>
      )}
    </div>
  );
}
