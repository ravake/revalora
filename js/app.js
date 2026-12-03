// REVALORA: estado, navegación, guardado local y etiqueta ampliada de la prenda.
// Depende de js/data.js (glossary, data, chainStages, STATUS).

const STORE_KEY='revalora-etiqueta-v1';
const LAST_STEP=4;

const state={step:0,reached:0,initial:'',materials:[],openMaterial:'',tensions:[],fibers:[{fiber:'',pct:'',origin:'',status:'pending'}],fields:{}};

// ---------- Utilidades ----------
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function $(id){return document.getElementById(id)}
function val(id){const el=$(id);return el?String(el.value||'').trim():''}
function statusOptions(selected){return Object.entries(STATUS).map(([k,s])=>`<option value="${k}"${k===selected?' selected':''}>${esc(s.label)}</option>`).join('')}
function badge(status){const s=STATUS[status]||STATUS.pending;return `<span class="st st-${status in STATUS?status:'pending'}">${esc(s.label)}</span>`}

// ---------- Guardado local ----------
// Durante el ejemplo no se guarda nada: así las respuestas propias quedan intactas
function save(){if(state.demo)return;try{const {demo,...s}=state;localStorage.setItem(STORE_KEY,JSON.stringify(s))}catch(e){/* almacenamiento no disponible: se sigue sin guardar */}}
function load(){
  try{const raw=localStorage.getItem(STORE_KEY);if(!raw)return;const s=JSON.parse(raw);Object.assign(state,s);if(!Array.isArray(state.fibers)||!state.fibers.length)state.fibers=[{fiber:'',pct:'',origin:'',status:'pending'}];}
  catch(e){/* datos dañados: se empieza de cero */}
}
function restoreFields(){
  Object.entries(state.fields).forEach(([id,v])=>{const el=$(id);if(!el)return;if(el.type==='checkbox')el.checked=!!v;else el.value=v;});
}
function resetAll(){
  if(state.demo){exitDemo();return}
  if(!confirm('Se borrarán tus respuestas guardadas en este navegador. ¿Empezar de nuevo?'))return;
  try{localStorage.removeItem(STORE_KEY)}catch(e){}
  location.reload();
}
function onFieldChange(e){
  const el=e.target;
  if(el.dataset.fiber!==undefined){
    const i=+el.dataset.fiber,k=el.dataset.key;
    if(state.fibers[i]){state.fibers[i][k]=el.value;updateFiberSum();}
  }else if(el.id){
    state.fields[el.id]=el.type==='checkbox'?el.checked:el.value;
  }
  save();
}
document.addEventListener('input',onFieldChange);
document.addEventListener('change',onFieldChange);

// ---------- Navegación ----------
function validate(step){
  if(step===1&&!state.initial)return 'Antes de seguir, registra tu primera elección: Material A o Material B.';
  if(step===2&&state.materials.length<2)return 'Para contrastar, añade al menos dos materiales desde sus fichas.';
  return '';
}
function showMsg(text){const p=document.querySelector(`.panel[data-panel="${state.step}"] .nav-msg`);if(p)p.textContent=text}
function go(step,{focus=true}={}){
  state.step=step;state.reached=Math.max(state.reached,step);
  render(focus);save();
}
function next(){const msg=validate(state.step);if(msg){showMsg(msg);return}showMsg('');if(state.step<LAST_STEP)go(state.step+1)}
function back(){if(state.step>0)go(state.step-1)}

function render(focus){
  document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',+p.dataset.panel===state.step));
  document.querySelectorAll('.step-tab').forEach(b=>{
    const i=+b.dataset.step;
    b.classList.toggle('done',i<state.step);
    b.disabled=i>state.reached;
    if(i===state.step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
  });
  if(state.step===2){renderExploreBridge();renderLibrary();}
  if(state.step===3){renderComparison();renderImpacts();renderTensions();}
  if(state.step===4)renderRecap();
  if(focus){
    const h=$('h-'+state.step);
    document.querySelector('.stepper').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
    if(h)h.focus({preventScroll:true});
  }
}
document.querySelectorAll('.step-tab').forEach(b=>b.addEventListener('click',()=>{const t=+b.dataset.step;if(t<=state.reached)go(t)}));

// ---------- Reconocer ----------
function chooseInitial(which){
  state.initial=which;
  ['A','B'].forEach(k=>{const el=$('pick'+k);el.classList.toggle('selected',k===which);el.setAttribute('aria-pressed',String(k===which))});
  const box=$('initialReflection');
  box.classList.remove('hidden');
  $('initialChosenTitle').textContent='Elegiste el Material '+which+'. Ahora mira cómo llegaste ahí';
  showMsg('');save();
}

// ---------- Explorar ----------
function renderExploreBridge(){
  const el=$('exploreBridge');
  if(!state.initial){el.textContent='';return}
  const desc=state.initial==='A'?'«fibra natural, precio más alto»':'«fibra reciclada, precio más bajo»';
  el.textContent=`En Reconocer elegiste el Material ${state.initial}, que solo conocías como ${desc}. Esa descripción habla de la fibra y del precio, pero no dice nada del tejido, de quién lo fabricó ni de cómo se comportará en tu prenda. Mientras exploras, fíjate en qué nivel de información responde cada dato.`;
}
function buildLibrary(){
  $('materialLibrary').innerHTML=Object.entries(data).map(([id,m])=>`<button type="button" class="mat" data-mat="${id}" aria-expanded="false" aria-controls="materialDetail" onclick="showMaterial('${id}')"><span class="swatch ${esc(m.swatch)}" aria-hidden="true"></span><span class="mat-name">${esc(m.name)}</span><span class="mat-type">${esc(m.type)}</span><span class="mat-flag">En comparación</span></button>`).join('');
}
function renderLibrary(){
  document.querySelectorAll('#materialLibrary .mat').forEach(b=>{
    const id=b.dataset.mat,open=state.openMaterial===id;
    b.classList.toggle('open',open);b.classList.toggle('in-cmp',state.materials.includes(id));
    b.setAttribute('aria-expanded',String(open));
  });
  if(state.openMaterial)renderFicha(state.openMaterial);else $('materialDetail').classList.add('hidden');
  updateSelected();
}
function showMaterial(id){
  state.openMaterial=state.openMaterial===id?'':id;save();renderLibrary();
  // En pantallas pequeñas la ficha queda bajo la biblioteca: se lleva a la vista
  if(state.openMaterial){const el=$('materialDetail'),r=el.getBoundingClientRect();if(r.top>innerHeight*.6)el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}
}
function renderFicha(id){
  const m=data[id];if(!m)return;
  const inCmp=state.materials.includes(id);
  const terms=(m.terms||[]).map(t=>glossary[t]).filter(Boolean).map(g=>`<details class="term"><summary>${esc(g.name)}</summary><p>${esc(g.what)}</p><p><b>Por qué varía:</b> ${esc(g.varies)}</p><p><b>Qué pedir al proveedor:</b> ${esc(g.ask)}</p></details>`).join('');
  const el=$('materialDetail');
  el.innerHTML=`<div class="ficha-head"><div><h4>${esc(m.name)}</h4><p class="hint">${esc(m.type)}</p></div><button type="button" id="fichaToggle" class="btn${inCmp?'':' primary'}" onclick="toggleMaterial('${id}')">${inCmp?'Quitar de la comparación':'Añadir a la comparación'}</button></div>
  <div class="layers">
    <section class="layer l-fiber"><h5>Lo general de la fibra</h5><p>${esc(m.composition)}</p><ul>${m.properties.map(p=>`<li>${esc(p)}</li>`).join('')}</ul><p><b>Usos frecuentes:</b> ${esc(m.use)}</p></section>
    <section class="layer l-fabric"><h5>Lo que depende del tejido o del proveedor</h5><p>${esc(m.varies)}</p></section>
    <section class="layer l-ask"><h5>Qué confirmar antes de afirmarlo</h5><ul>${m.ask.map(a=>`<li>${esc(a)}</li>`).join('')}</ul></section>
  </div>
  ${lifecycleHTML(id)}
  ${terms?`<div class="terms"><h5>Para entender esta ficha</h5>${terms}</div>`:''}
  <p class="hint">Esta ficha es una introducción general. No es una certificación ni una evaluación ambiental comparativa.</p>`;
  el.classList.remove('hidden');
}
// Origen, durabilidad, cuidados, reparación y fin de vida: solo los campos que existen
const LIFECYCLE_FIELDS=[['origin','Origen y procesos de producción'],['durability','Durabilidad y resistencia'],['care','Cuidados y mantención'],['repair','Posibilidades de reparación'],['end','Fin de vida']];
function lifecycleHTML(id){
  const lc=lifecycle[id]||{};
  const rows=LIFECYCLE_FIELDS.filter(([k])=>lc[k]).map(([k,label])=>`<div><dt>${esc(label)}</dt><dd>${esc(lc[k])}</dd></div>`).join('');
  return rows?`<section class="lifecycle"><h5>Más allá de sus propiedades</h5><dl>${rows}</dl><p class="hint">Antecedentes generales de la fibra. Solo se muestran los aspectos sobre los que hay información.</p></section>`:'';
}
function toggleMaterial(id){
  if(state.materials.includes(id))state.materials=state.materials.filter(x=>x!==id);else state.materials.push(id);
  showMsg('');save();renderLibrary();
  const t=$('fichaToggle');if(t)t.focus();
}
function updateSelected(){$('selectedMaterials').textContent=state.materials.length?state.materials.map(x=>data[x]?.name).filter(Boolean).join(', '):'Aún no has añadido materiales.'}

// ---------- Contrastar ----------
function renderComparison(){
  const status=$('compareStatus'),holder=$('compareTable');
  const chosen=state.materials.filter(id=>data[id]);
  if(chosen.length<2){status.textContent='Vuelve a Explorar y añade al menos dos materiales.';holder.classList.add('hidden');holder.innerHTML='';return}
  status.textContent='Información general de cada fibra. Las cualidades reales de un tejido deben confirmarse con su ficha técnica y sus ensayos.'+(chosen.length>3?' Desliza la tabla hacia el lado para ver todos los materiales.':'');
  const rows=[
    ['Tipo de fibra',m=>esc(m.type)],
    ['Cualidades generales',m=>esc(m.properties.join('; '))],
    ['Depende del tejido o proveedor',m=>esc(m.varies)],
    ['Qué preguntar',m=>'<ul>'+m.ask.map(a=>`<li>${esc(a)}</li>`).join('')+'</ul>']
  ];
  holder.innerHTML='<table><thead><tr><th scope="col">Aspecto</th>'+chosen.map(id=>`<th scope="col">${esc(data[id].name)}</th>`).join('')+'</tr></thead><tbody>'+
    rows.map(r=>`<tr><th scope="row">${esc(r[0])}</th>`+chosen.map(id=>`<td>${r[1](data[id])}</td>`).join('')+'</tr>').join('')+'</tbody></table>';
  holder.classList.remove('hidden');
}
// Actores marcados en Tu prenda (más el que la persona haya escrito)
function selectedActors(){
  const list=actors.filter(a=>$('act-'+a.id)?.checked);
  const other=val('act-other');
  if(other)list.push({id:'otro',name:other,aspects:'Actor o entorno que agregaste tú.',custom:true});
  return list;
}
const impactBadge=k=>`<span class="st imp-${k}">${esc(IMPACT[k].label)}</span>`;
function renderImpacts(){
  const chosen=state.materials.filter(id=>data[id]);
  const holder=$('impactTable');
  if(chosen.length<2){holder.innerHTML='<p class="hint pad">Añade al menos dos materiales en Explorar para ver sus actores e impactos.</p>';$('actorQuestions').innerHTML='';return}
  const marked=selectedActors(),markedIds=marked.map(a=>a.id);
  // Primero los actores que la persona identificó; luego el resto, para no ocultarlos
  const rows=[...marked,...actors.filter(a=>!markedIds.includes(a.id))];
  holder.innerHTML='<table class="impact-table"><thead><tr><th scope="col">Actor</th>'+chosen.map(id=>`<th scope="col">${esc(data[id].name)}</th>`).join('')+'</tr></thead><tbody>'+
    rows.map(a=>`<tr class="${markedIds.includes(a.id)?'is-marked':''}"><th scope="row"><span class="actor-name">${esc(a.name)}</span>${markedIds.includes(a.id)?'<span class="actor-flag">Lo identificaste al inicio</span>':''}<span class="actor-aspects">${esc(a.aspects)}</span></th>`+
      chosen.map(id=>{const items=a.custom?[]:((impacts[id]||{})[a.id]||[]);
        return `<td>${items.length?'<ul class="impact-items">'+items.map(([lvl,txt])=>`<li>${impactBadge(lvl)}<span>${esc(txt)}</span></li>`).join('')+'</ul>':`<p class="impact-none">${impactBadge('none')}</p>`}</td>`}).join('')+'</tr>').join('')+
    '</tbody></table>';
  // Una pregunta abierta por cada actor identificado
  const qs=$('actorQuestions');
  qs.innerHTML=marked.length
    ?'<h4>¿Cómo podría tu decisión involucrar a cada actor que identificaste?</h4>'+marked.map(a=>`<div class="field"><label for="q-act-${a.id}">${esc(a.name)}</label><textarea id="q-act-${a.id}" rows="2">${esc(state.fields['q-act-'+a.id]||'')}</textarea></div>`).join('')
    :`<p class="hint">En Tu prenda no marcaste actores. <button type="button" class="link-btn" onclick="go(0)">Vuelve a Tu prenda</button> para identificarlos.</p>`;
}
function renderTensions(){
  $('tensionList').innerHTML=tensions.map(t=>{const on=state.tensions.includes(t.id);
    return `<li class="tension-card${on?' on':''}"><p class="tension-pair"><span>${esc(t.a)}</span><span class="tension-sign" aria-hidden="true">↔</span><span class="sr">frente a</span><span>${esc(t.b)}</span></p><p>${esc(t.q)}</p><button type="button" class="btn small-btn tension-btn" aria-pressed="${on}" onclick="toggleTension('${t.id}')">${on?'Aparece en mi decisión':'Marcar si aparece en mi decisión'}</button></li>`}).join('');
}
function toggleTension(id){
  state.tensions=state.tensions.includes(id)?state.tensions.filter(x=>x!==id):[...state.tensions,id];
  save();renderTensions();
  const b=document.querySelector(`.tension-btn[onclick="toggleTension('${id}')"]`);if(b)b.focus();
}
function buildChain(){
  // Contenido fijo generado desde data.js
  $('actorChecks').innerHTML=actors.map(a=>`<label class="check actor-check"><input type="checkbox" id="act-${a.id}" value="${esc(a.name)}"><span><b>${esc(a.name)}</b><span class="actor-aspects">${esc(a.aspects)}</span></span></label>`).join('');
  $('impactLegend').innerHTML=Object.keys(IMPACT).map(k=>`<div><dt>${impactBadge(k)}</dt><dd>${esc(IMPACT[k].help)}</dd></div>`).join('');
  $('statusGuide').innerHTML=Object.entries(STATUS).map(([k,s])=>`<div><dt>${badge(k)}</dt><dd>${esc(s.help)}</dd></div>`).join('');
  $('absenceNote').textContent=ABSENCE_NOTE;
  $('statusLegend').innerHTML=Object.entries(STATUS).map(([k,s])=>`<div><dt>${badge(k)}</dt><dd>${esc(s.help)}</dd></div>`).join('');
  $('chainRows').innerHTML=chainStages.map(s=>`<div class="chain-row">
    <div class="chain-name"><span id="cn-${s.id}">${esc(s.name)}</span><span class="hint">${esc(s.ask)}</span></div>
    <div class="chain-fields">
      <label class="sr" for="chain-${s.id}-note">Qué se sabe: ${esc(s.name)}</label>
      <input type="text" id="chain-${s.id}-note" placeholder="Qué se sabe (lugar, empresa, dato)">
      <label class="sr" for="chain-${s.id}-status">Tipo de información: ${esc(s.name)}</label>
      <select id="chain-${s.id}-status" class="status-select">${statusOptions('pending')}</select>
    </div></div>`).join('');
  ['l-certs-status','l-care-status','l-end-status'].forEach(id=>{$(id).innerHTML=statusOptions('pending')});
}

// ---------- Decidir ----------
function renderRecap(){
  const items=[
    ['Primera elección',state.initial?'Material '+state.initial:''],
    ['Por qué la elegiste',val('r-why')],
    ['Qué diste por hecho',val('r-info')],
    ['Qué pudiste dejar fuera',val('r-left')],
    ['Tu duda',val('r-doubt')]
  ];
  $('recap').innerHTML=items.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${v?esc(v):'<span class="muted">Sin registrar</span>'}</dd></div>`).join('');
  // Lo anotado en Contrastar se ofrece como punto de partida, solo si el campo está vacío
  const prefill=(to,from)=>{if(!val(to)&&val(from)){$(to).value=val(from);state.fields[to]=val(from);}};
  prefill('d-material','c-material');
  prefill('l-care','chain-cuidado-note');prefill('l-end','chain-fin-note');
  [['l-care-status','chain-cuidado-status'],['l-end-status','chain-fin-status']].forEach(([to,from])=>{if(!(to in state.fields)){$(to).value=val(from)||'pending';state.fields[to]=$(to).value;}});
  save();
  renderFibers();
}
function renderFibers(){
  $('fiberRows').innerHTML=state.fibers.map((f,i)=>`<div class="fiber-row">
    <div class="f-cell f-fiber"><label for="f-${i}-fiber">Fibra</label><input id="f-${i}-fiber" data-fiber="${i}" data-key="fiber" type="text" value="${esc(f.fiber)}" placeholder="Ej. algodón"></div>
    <div class="f-cell f-pct"><label for="f-${i}-pct">%</label><input id="f-${i}-pct" data-fiber="${i}" data-key="pct" type="number" inputmode="decimal" min="0" max="100" value="${esc(f.pct)}"></div>
    <div class="f-cell f-origin"><label for="f-${i}-origin">Origen conocido</label><input id="f-${i}-origin" data-fiber="${i}" data-key="origin" type="text" value="${esc(f.origin)}" placeholder="País, región o proveedor"></div>
    <div class="f-cell f-status"><label for="f-${i}-status">Estado</label><select id="f-${i}-status" data-fiber="${i}" data-key="status" class="status-select">${statusOptions(f.status)}</select></div>
    ${state.fibers.length>1?`<button type="button" class="icon-btn" onclick="removeFiber(${i})" aria-label="Quitar fibra ${i+1}">Quitar</button>`:''}
  </div>`).join('');
  updateFiberSum();
}
function addFiber(){state.fibers.push({fiber:'',pct:'',origin:'',status:'pending'});save();renderFibers();const el=$('f-'+(state.fibers.length-1)+'-fiber');if(el)el.focus()}
function removeFiber(i){state.fibers.splice(i,1);save();renderFibers()}
function fiberTotal(){return state.fibers.reduce((s,f)=>s+(parseFloat(f.pct)||0),0)}
function updateFiberSum(){
  const t=Math.round(fiberTotal()*10)/10,el=$('fiberSum');if(!el)return;
  el.textContent=t===100?'Suma informada: 100%.':t>100?`La suma es ${pct(t)}. Revisa los porcentajes.`:`Suma informada: ${pct(t)}. El ${pct(100-t)} restante aparecerá como «No informado».`;
}

// ---------- Etiqueta ampliada ----------
// Los datos de la etiqueta (sin las notas del proceso) viajan dentro del QR,
// comprimidos en el fragmento de la URL (#e=...). No se guardan en ningún servidor.
const S2C={verified:'v',declared:'d',estimated:'e',pending:'p'};
const C2S={v:'verified',d:'declared',e:'estimated',p:'pending'};
function stOf(text,status){return text?(status in STATUS?status:'pending'):'pending'}
const str=x=>typeof x==='string'?x.trim():(x==null?'':String(x).trim());
function fmtDate(iso){const d=new Date(String(iso)+'T12:00:00');return isNaN(d)?'Fecha no informada':d.toLocaleDateString('es-CL',{day:'numeric',month:'long',year:'numeric'})}
const round1=n=>Math.round(n*10)/10;
const pct=n=>round1(n).toLocaleString('es-CL',{maximumFractionDigits:1})+'%'; // 33,3% (coma decimal)

// Datos mínimos de la etiqueta, en formato compacto para el QR
function collectRaw(){
  const pair=(t,s)=>[val(t),S2C[val(s)]||'p'];
  return {
    v:1,n:val('g-name')||val('d-material'),d:val('g-designer'),c:val('g-client'),
    // El ejemplo usa una fecha fija: así su QR simple apunta siempre al mismo archivo publicado
    t:state.demo?DEMO.date:new Date().toISOString().slice(0,10),x:state.demo?1:0,
    f:state.fibers.filter(f=>str(f.fiber)||f.pct).map(f=>[str(f.fiber),parseFloat(f.pct)||null,str(f.origin),S2C[f.status]||'p']),
    ch:chainStages.map(s=>pair(`chain-${s.id}-note`,`chain-${s.id}-status`)),
    s:val('l-supplier'),ce:pair('l-certs','l-certs-status'),ca:pair('l-care','l-care-status'),en:pair('l-end','l-end-status'),
    p:val('l-pending'),
    // Material elegido y si la persona reconoce que aún le falta información (campos opcionales:
    // las etiquetas antiguas sin ellos se siguen leyendo igual)
    m:val('d-material'),u:$('d-insufficient')?.checked?1:0
  };
}
// Reconstruye la etiqueta completa a partir de los datos compactos.
// Se usa al generar la etiqueta y al abrirla desde el QR (datos no confiables: todo se normaliza).
function modelFromRaw(r){
  r=r&&typeof r==='object'?r:{};
  const arr=x=>Array.isArray(x)?x:[];
  const st=c=>C2S[c]||'pending';
  const item=x=>{x=arr(x);const text=str(x[0]);return {text,status:stOf(text,st(x[1]))}};
  const fibers=arr(r.f).map(x=>{x=arr(x);const fiber=str(x[0]),origin=str(x[2]),pct=Number(x[1]);
    return {fiber:fiber||'Fibra no informada',pct:x[1]!=null&&isFinite(pct)?pct:null,origin,status:stOf(origin||fiber,st(x[3]))}});
  const total=fibers.reduce((s,f)=>s+(f.pct||0),0);
  const chain=chainStages.map((s,i)=>{const it=item(arr(r.ch)[i]);return {id:s.id,name:s.name,note:it.text,status:it.status}});
  const certs=item(r.ce),care=item(r.ca),end=item(r.en),supplier=str(r.s);
  const pending=[];
  if(!fibers.length)pending.push('Composición de la prenda');
  fibers.forEach(f=>{if(!f.origin)pending.push(`Origen de la fibra: ${f.fiber.toLowerCase()}`);else if(f.status==='pending')pending.push(`Confirmar el origen de la fibra: ${f.fiber.toLowerCase()}`)});
  if(fibers.length&&total<100)pending.push(`${pct(100-total)} de la composición sin informar`);
  chain.filter(c=>!['cuidado','fin'].includes(c.id)).forEach(c=>{if(c.status==='pending')pending.push(c.name)});
  if(certs.status==='pending')pending.push('Certificaciones o ensayos');
  if(care.status==='pending')pending.push('Instrucciones de cuidado');
  if(end.status==='pending')pending.push('Reparación y fin de vida');
  if(!supplier)pending.push('Proveedor o fuente de la información');
  str(r.p).split(/\n+/).map(x=>x.trim()).filter(Boolean).forEach(x=>pending.push(x));
  return {name:str(r.n)||'Prenda sin nombre',designer:str(r.d),client:str(r.c),date:fmtDate(r.t),demo:!!r.x,
    material:str(r.m),undecided:r.u===1,
    fibers,total,chain,supplier,certs,care,end,pending:[...new Set(pending)]};
}
// Valor de un campo aunque no esté dibujado en pantalla (las preguntas por actor se generan al entrar a Contrastar)
const fv=id=>val(id)||str(state.fields[id]);
function processNotes(){
  const req=[...document.querySelectorAll('[id^="req-"]:checked')].map(x=>x.value);
  const acts=selectedActors();
  return [
    {title:'Contexto del proyecto',items:[['Prenda',val('g-name')],['Tipo',val('g-type')],['Uso',val('g-context')],['Función principal',val('g-function')],['Requisitos',req.join(', ')],['Presupuesto',val('g-budget')],['Disponibilidad',val('g-availability')],['Exigencias del proyecto',val('g-brief')],['Cliente',val('g-client')],['Actores y entornos identificados',acts.map(a=>a.name).join(', ')]]},
    {title:'Primera elección (Reconocer)',items:[['Elección',state.initial?'Material '+state.initial:''],['Por qué',val('r-why')],['Qué consideró y qué dio por hecho',val('r-info')],['Qué pudo dejar fuera',val('r-left')],['Duda que tenía',val('r-doubt')],['Asociaciones que reconoce',val('r-assoc')]]},
    {title:'Lo que aprendió (Explorar)',items:[['Materiales revisados',state.materials.map(x=>data[x]?.name).filter(Boolean).join(', ')],['Aprendizaje',val('e-learn')]]},
    {title:'Actores, tensiones y responsabilidades (Contrastar)',items:[
      ...acts.map(a=>[`Cómo involucra a: ${a.name}`,fv('q-act-'+a.id)]),
      ['Tensiones que reconoce',tensions.filter(t=>state.tensions.includes(t.id)).map(t=>`${t.a} y ${t.b}`).join('; ')],
      ['Cómo considerará las tensiones',val('q-tension')],
      ['Material examinado',val('c-material')],['Criterio priorizado y a quién beneficia',val('q-priority')],['Etapas o impactos que pueden quedar fuera',val('q-left')],['Si conociera el origen o la fabricación',val('q-origin')],['Lo que puede explicar y respaldar',val('q-explain')],['Lo que no debe afirmar sin evidencia',val('q-claim')],['Lo que debe pedir al proveedor',val('q-ask')]]},
    {title:'Decisión',items:[['Material o mezcla',val('d-material')],['Qué cambió o se mantuvo, y por qué',val('d-why')],['¿Tiene información suficiente para decidir?',$('d-insufficient')?.checked?'Todavía no':'']]}
  ];
}
function labelModel(){return Object.assign(modelFromRaw(collectRaw()),{process:processNotes()})}

// Código de control: huella corta de los datos codificados en el QR.
// Permite comprobar que la etiqueta en pantalla es la misma que la impresa; no certifica los datos.
function controlCode(text){
  let h1=0xdeadbeef,h2=0x41c6ce57;
  for(let i=0;i<text.length;i++){const ch=text.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
  h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  const hex=((h2>>>0).toString(16).padStart(8,'0')+(h1>>>0).toString(16).padStart(8,'0')).toUpperCase();
  return hex.slice(0,4)+'-'+hex.slice(4,8);
}

// Codificación compacta para la URL del QR
const b64u={
  enc(bytes){let s='';for(let i=0;i<bytes.length;i++)s+=String.fromCharCode(bytes[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
  dec(t){t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const s=atob(t);return Uint8Array.from(s,c=>c.charCodeAt(0))}
};
async function pipeBytes(bytes,stream){return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer())}
// Base32 en mayúsculas (RFC 4648, sin relleno): el QR lo guarda en modo
// alfanumérico, que ocupa ~17 % menos que base64 en modo byte.
const B32='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const b32={
  enc(bytes){let out='',bits=0,val=0;for(const b of bytes){val=(val<<8)|b;bits+=8;while(bits>=5){out+=B32[(val>>>(bits-5))&31];bits-=5}}if(bits>0)out+=B32[(val<<(5-bits))&31];return out},
  dec(t){const out=[];let bits=0,val=0;for(const ch of t){const i=B32.indexOf(ch);if(i<0)throw new Error('base32');val=(val<<5)|i;bits+=5;if(bits>=8){out.push((val>>>(bits-8))&255);bits-=8}}return Uint8Array.from(out)}
};
// Formatos: 'b' = comprimido + base32 (actual) · 'z' = comprimido + base64 · 'j' = sin comprimir.
// Los dos últimos se siguen leyendo para que los QR ya impresos funcionen.
async function encodePayload(json){
  const bytes=new TextEncoder().encode(json);
  if('CompressionStream' in window){try{return 'b'+b32.enc(await pipeBytes(bytes,new CompressionStream('deflate-raw')))}catch(e){/* sin compresión */}}
  return 'j'+b64u.enc(bytes);
}
async function decodePayload(p){
  const kind=p[0],body=p.slice(1);
  if(kind==='b')return new TextDecoder().decode(await pipeBytes(b32.dec(body),new DecompressionStream('deflate-raw')));
  if(kind==='z')return new TextDecoder().decode(await pipeBytes(b64u.dec(body),new DecompressionStream('deflate-raw')));
  if(kind==='j')return new TextDecoder().decode(b64u.dec(body));
  throw new Error('formato desconocido');
}

// Dirección pública donde está publicada la página (necesaria para que el QR abra en un teléfono)
// Orden: dirección escrita por la persona > dirección actual si es pública > versión publicada en GitHub Pages
const DEFAULT_PUBLIC_URL='https://ravake.github.io/revalora/';
function publicBase(){
  const c=val('l-baseurl');
  if(/^https?:\/\//i.test(c))return c.split('#')[0];
  const here=location.origin+location.pathname;
  return isReachable(here)?here:DEFAULT_PUBLIC_URL;
}
function isReachable(u){return /^https?:\/\//i.test(u)&&!/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/i.test(u)}

// QR: matriz de módulos con la biblioteca qrcode-generator (js/vendor/qrcode.js)
function makeQR(text){
  if(typeof qrcode!=='function')throw new Error('Falta la biblioteca del QR (js/vendor/qrcode.js).');
  qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];
  // La dirección va en modo byte y los datos en base32, en modo alfanumérico (más compacto)
  const m=text.match(/^(.*#e=b)([A-Z2-7]+)$/);
  const build=level=>{try{const q=qrcode(0,level);if(m){q.addData(m[1],'Byte');q.addData(m[2],'Alphanumeric')}else q.addData(text,'Byte');q.make();return q}catch(e){return null}};
  // Corrección M (resiste más daño); L solo si achica el código en 2 versiones o más
  const qM=build('M'),qL=build('L');
  let q=qM||qL;
  if(qM&&qL&&qM.getModuleCount()-qL.getModuleCount()>=8)q=qL;
  if(!q)throw new Error('La etiqueta tiene demasiado texto para caber en un QR. Acorta las notas de la cadena o los campos más largos.');
  const n=q.getModuleCount(),cells=[];
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))cells.push([c,r]);
  return {n,cells};
}
// Tamaño mínimo de impresión: ~0,35 mm por módulo para que un teléfono lo lea de cerca
function qrMinMM(qr){return Math.max(20,Math.ceil((qr.n+8)*0.35))} // nunca menos de 2 cm sobre tela
function qrSVG(qr,{margin=4,caption=''}={}){
  const s=qr.n+margin*2,h=caption?s+7:s;
  const mm=caption?` width="${qrMinMM(qr)}mm" height="${(qrMinMM(qr)*h/s).toFixed(1)}mm"`:'';
  const d=qr.cells.map(([c,r])=>`M${c+margin},${r+margin}h1v1h-1z`).join('');
  const text=caption?`<text x="${s/2}" y="${s+2.2}" font-family="Arial,Helvetica,sans-serif" font-size="2.6" font-weight="700" text-anchor="middle">Etiqueta ampliada</text><text x="${s/2}" y="${s+5.4}" font-family="Arial,Helvetica,sans-serif" font-size="2.4" text-anchor="middle">Código ${esc(caption)}</text>`:'';
  return `<svg xmlns="http://www.w3.org/2000/svg"${mm} viewBox="0 0 ${s} ${h}" shape-rendering="crispEdges" role="img" aria-label="Código QR de la etiqueta ampliada"><rect width="${s}" height="${h}" fill="#fff"/><path d="${d}" fill="#000"/>${text}</svg>`;
}

function qrSectionHTML({code,qr,qrMM,qrError,qrWarn,mode,id,url}){
  const cm=(qrMM/10).toLocaleString('es-CL');
  const sw=`<div class="qr-mode no-print" role="group" aria-label="Tipo de QR">
      <button type="button" class="qr-opt" aria-pressed="${mode==='simple'}" onclick="setQRMode('simple')">QR simple (recomendado)</button>
      <button type="button" class="qr-opt" aria-pressed="${mode==='full'}" onclick="setQRMode('full')">QR con todos los datos</button>
    </div>`;
  const text=qrError?`<p class="qr-error">${esc(qrError)}</p>`
    :mode==='simple'
    ?`<p>Fácil de escanear: el código solo lleva un enlace corto. Imprímelo de al menos ${cm} cm de lado junto al código de control.</p>
      <div class="no-print"><p><b>Para que funcione, publica el archivo de esta etiqueta:</b></p>
      <ol class="qr-steps"><li>Descarga el archivo <b>${esc(id)}.json</b>.</li><li>En tu repositorio de GitHub, entra a la carpeta <b>etiquetas</b> y súbelo con <i>Add file → Upload files</i>.</li><li>Espera un par de minutos y <a href="${esc(url)}" target="_blank" rel="noopener">abre el enlace del QR</a> para comprobarlo.</li></ol>
      <button type="button" class="btn primary small-btn" onclick="downloadJSON()">Descargar ${esc(id)}.json</button></div>`
    :`<p>Lleva todos los datos dentro del código: funciona sin publicar nada, pero es más denso y cuesta más escanearlo. Imprímelo de al menos ${cm} cm de lado.</p>`;
  return `<section class="lqr-wrap">${sw}<div class="lqr">${qr?`<div class="qr-box" style="--qr-mm:${qrMM}mm">${qr}</div>`:''}<div class="lqr-text"><h4>Etiqueta en línea</h4>${text}<p>Código de control: <b class="code">${esc(code)}</b></p>${qrWarn?`<p class="qr-warn">${esc(qrWarn)}</p>`:''}</div></div></section>`;
}
function labelHTML(m,{notes=true,code='',qrInfo=null,viewer=false,stored=false}={}){
  const row=(name,text,status,empty)=>`<div class="lrow"><dt>${esc(name)}</dt><dd><span class="ltext${text?'':' unknown'}">${esc(text||empty)}</span>${badge(status)}</dd></div>`;
  const comp=m.fibers.length?m.fibers.map(f=>row(`${f.fiber}${f.pct!=null?' '+pct(f.pct):''}`,f.origin?'Origen: '+f.origin:'',f.status,'Origen no informado')).join('')+(m.total<100?row(`${pct(100-m.total)} restante`,'','pending','No informado'):''):row('Composición','','pending','No informado');
  const prod=m.chain.filter(c=>['fibra','proceso','tejido','tenido','confeccion','transporte'].includes(c.id)).map(c=>row(c.name,c.note,c.status,'No informado')).join('');
  const use=m.chain.find(c=>c.id==='uso');
  const proc=notes&&m.process?`<details class="lnotes"><summary>Cómo se tomó esta decisión (notas del proceso de diseño)</summary>${m.process.map(s=>`<section class="lproc"><h4>${esc(s.title)}</h4><dl>${s.items.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${v?esc(v):'<span class="muted">Sin registrar</span>'}</dd></div>`).join('')}</dl></section>`).join('')}</details>`:'';
  const verify=viewer
    ?`<section class="lverify"><h4>Comprueba esta etiqueta</h4><p>Código de control: <b class="code">${esc(code)}</b></p>${stored?`<p class="ok-note">Los datos publicados coinciden con este código: no se modificaron desde que se generó la etiqueta.</p>`:''}<p>Compáralo con el código impreso junto al QR en la prenda. Si coinciden, estás viendo la misma etiqueta que preparó quien diseñó la prenda. El código no certifica que los datos sean ciertos: para eso mira el estado de cada dato.</p></section>`
    :(qrInfo?qrSectionHTML(qrInfo):'');
  return `<header class="lhead">
    <div class="lbrand"><img class="llogo" src="media/img/revalora-logo.png" alt="" width="36" height="36"><span>REVALORA</span></div>
    <p class="lkind">Etiqueta ampliada de la prenda${m.demo?' (ejemplo con datos ficticios)':''}</p>
    <h3 id="label-title">${esc(m.name)}</h3>
    ${m.material?`<p class="lmaterial">Material: ${esc(m.material)}</p>`:''}
    <p class="lmeta">${m.designer?'Preparada por '+esc(m.designer)+'. ':''}${m.client?'Para '+esc(m.client)+'. ':''}${esc(m.date)}.</p>
  </header>
  ${m.undecided?'<p class="lundecided">Quien diseñó esta prenda indica que aún no cuenta con información suficiente para cerrar la decisión del material.</p>':''}
  <div class="llegend" aria-label="Cómo leer esta etiqueta">${badge('verified')}${badge('declared')}${badge('estimated')}${badge('pending')}</div>
  <p class="labsence">${esc(ABSENCE_NOTE)}</p>
  <section class="lsec"><h4>Composición</h4><dl>${comp}</dl></section>
  <section class="lsec"><h4>Origen y fabricación</h4><dl>${prod}</dl></section>
  <section class="lsec"><h4>Proveedor o fuente de la información</h4><p class="${m.supplier?'':'unknown'}">${esc(m.supplier||'No informado')}</p></section>
  <section class="lsec"><h4>Certificaciones y ensayos</h4><dl>${row('Documentos',m.certs.text,m.certs.status,'No informado')}</dl></section>
  <section class="lsec"><h4>Cuidado, reparación y fin de vida</h4><dl>${row('Uso previsto',use.note,use.status,'No informado')}${row('Instrucciones de cuidado',m.care.text,m.care.status,'Pendiente de confirmar')}${row('Reparación y fin de vida',m.end.text,m.end.status,'Pendiente de confirmar')}</dl></section>
  <section class="lsec lpending"><h4>Información pendiente o no disponible</h4>${m.pending.length?'<ul>'+m.pending.map(p=>`<li>${esc(p)}</li>`).join('')+'</ul>':'<p>No se registró información pendiente.</p>'}</section>
  <p class="ldisclaimer">Esta etiqueta informa lo que se conoce sobre la composición y la procedencia de la prenda al ${esc(m.date)}. No es una certificación ética ni ambiental. Los datos marcados como declarados o estimados no han sido comprobados de forma independiente.</p>
  ${verify}
  ${proc}`;
}

// Dos QR por etiqueta:
//  simple: solo un enlace corto (#l=ID); la etiqueta se lee de etiquetas/ID.json publicado en GitHub.
//          ID = código de control sin guion, así la página comprueba que el archivo no fue modificado.
//  full:   todos los datos dentro del enlace (#e=...); no necesita publicar nada, pero es más denso.
let current=null; // última etiqueta generada: {m, json, code, id, simple:{url,qr}, full:{url,qr}, url, qr}
function selectQR(){
  if(!current)return;
  const mode=state.qrMode==='full'?'full':'simple';
  const pick=current[mode]||{url:'',qr:null};
  current.mode=mode;current.url=pick.url;current.qr=pick.qr;
}
function renderLabel(){
  if(!current)return;
  selectQR();
  const base=publicBase();
  const qrWarn=current.qr&&!isReachable(base)?'Este QR apunta a una dirección que un teléfono no puede abrir. Escribe la dirección pública de REVALORA en «Dirección pública para el QR».':'';
  const qrError=current.qr?'':(current.error||'No se pudo generar el QR.');
  $('labelOut').innerHTML=labelHTML(current.m,{code:current.code,qrInfo:{code:current.code,qr:current.qr?qrSVG(current.qr):'',qrMM:current.qr?qrMinMM(current.qr):0,qrError,qrWarn,mode:current.mode,id:current.id,url:current.url}});
  document.querySelectorAll('.qr-dl').forEach(b=>b.disabled=!current.qr);
}
function setQRMode(mode){
  state.qrMode=mode;save();renderLabel();
  const b=document.querySelector(`.qr-opt[onclick="setQRMode('${mode}')"]`);if(b)b.focus();
}
function downloadJSON(){
  if(!current)return;
  downloadBlob(new Blob([current.json],{type:'application/json'}),current.id+'.json');
}
async function makeLabel(){
  const raw=collectRaw(),json=JSON.stringify(raw);
  const m=Object.assign(modelFromRaw(raw),{process:processNotes()});
  const code=controlCode(json),base=publicBase(),id=code.replace('-','');
  current={m,json,code,id,simple:null,full:null,error:''};
  try{const url=base+'#l='+id;current.simple={url,qr:makeQR(url)}}catch(e){current.error=e.message}
  try{const url=base+'#e='+await encodePayload(json);current.full={url,qr:makeQR(url)}}catch(e){current.error=current.error||e.message}
  renderLabel();
  const wrap=$('labelWrap');
  wrap.classList.remove('hidden');
  document.body.classList.add('has-label');
  wrap.classList.remove('reveal');void wrap.offsetWidth;wrap.classList.add('reveal');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  wrap.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
  const h=$('label-title');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}
}
function labelText(m,{code='',url=''}={}){
  const L=[];const st=s=>STATUS[s]?.label||STATUS.pending.label;
  L.push('ETIQUETA AMPLIADA DE LA PRENDA'+(m.demo?' (EJEMPLO CON DATOS FICTICIOS)':''),'',`Prenda: ${m.name}`);
  if(m.designer)L.push(`Preparada por: ${m.designer}`);
  if(m.client)L.push(`Para: ${m.client}`);
  if(m.material)L.push(`Material: ${m.material}`);
  L.push(`Fecha: ${m.date}`);
  if(m.undecided)L.push('Quien diseñó esta prenda indica que aún no cuenta con información suficiente para cerrar la decisión del material.');
  if(code)L.push(`Código de control: ${code}`);
  if(url)L.push(`Ver en línea: ${url}`);
  L.push('','Cómo leer esta etiqueta:');
  Object.values(STATUS).forEach(s=>L.push(`  [${s.label}] ${s.help}`));
  L.push(`  ${ABSENCE_NOTE}`);
  L.push('','COMPOSICIÓN');
  if(m.fibers.length){m.fibers.forEach(f=>L.push(`- ${f.fiber}${f.pct!=null?' '+pct(f.pct):''}. Origen: ${f.origin||'No informado'} [${st(f.status)}]`));if(m.total<100)L.push(`- ${pct(100-m.total)} restante: No informado`)}
  else L.push('- No informado');
  L.push('','ORIGEN Y FABRICACIÓN');
  m.chain.filter(c=>!['uso','cuidado','fin'].includes(c.id)).forEach(c=>L.push(`- ${c.name}: ${c.note||'No informado'} [${st(c.status)}]`));
  L.push('','PROVEEDOR O FUENTE DE LA INFORMACIÓN',`- ${m.supplier||'No informado'}`);
  L.push('','CERTIFICACIONES Y ENSAYOS',`- ${m.certs.text||'No informado'} [${st(m.certs.status)}]`);
  const use=m.chain.find(c=>c.id==='uso');
  L.push('','CUIDADO, REPARACIÓN Y FIN DE VIDA',`- Uso previsto: ${use.note||'No informado'} [${st(use.status)}]`,`- Instrucciones de cuidado: ${m.care.text||'Pendiente de confirmar'} [${st(m.care.status)}]`,`- Reparación y fin de vida: ${m.end.text||'Pendiente de confirmar'} [${st(m.end.status)}]`);
  L.push('','INFORMACIÓN PENDIENTE O NO DISPONIBLE');
  (m.pending.length?m.pending:['No se registró información pendiente.']).forEach(p=>L.push(`- ${p}`));
  L.push('','Esta etiqueta informa lo que se conoce sobre la composición y la procedencia de la prenda. No es una certificación ética ni ambiental. Los datos declarados o estimados no han sido comprobados de forma independiente.');
  if(m.process){
    L.push('','','CÓMO SE TOMÓ ESTA DECISIÓN (NOTAS DEL PROCESO DE DISEÑO)');
    m.process.forEach(s=>{L.push('',s.title);s.items.forEach(([k,v])=>L.push(`- ${k}: ${v||'Sin registrar'}`))});
  }
  return L.join('\n');
}
function downloadBlob(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function downloadLabel(){
  const c=current||{m:labelModel()};
  downloadBlob(new Blob([labelText(c.m,{code:c.code,url:c.url})],{type:'text/plain;charset=utf-8'}),'etiqueta-ampliada-prenda.txt');
}
function downloadQR(kind){
  if(!current||!current.qr)return;
  const name='qr-etiqueta-ampliada-'+current.code;
  if(kind==='svg'){downloadBlob(new Blob([qrSVG(current.qr,{caption:current.code})],{type:'image/svg+xml'}),name+'.svg');return}
  // PNG a 12 px por módulo, con el código de control debajo
  const px=12,m=4,s=(current.qr.n+m*2)*px,extra=7*px;
  const cv=document.createElement('canvas');cv.width=s;cv.height=s+extra;
  const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#000';
  current.qr.cells.forEach(([c,r])=>g.fillRect((c+m)*px,(r+m)*px,px,px));
  g.textAlign='center';g.font=`700 ${2.6*px}px Arial,Helvetica,sans-serif`;g.fillText('Etiqueta ampliada',s/2,s+2.2*px);
  g.font=`${2.4*px}px Arial,Helvetica,sans-serif`;g.fillText('Código '+current.code,s/2,s+5.4*px);
  cv.toBlob(b=>downloadBlob(b,name+'.png'),'image/png');
}

// ---------- Vista pública (al escanear el QR) ----------
const home=()=>location.href.split('#')[0];
function viewerHost(){document.body.classList.add('viewer');const h=$('viewer');h.classList.remove('hidden');return h}
function viewerError(title,msg){
  viewerHost().innerHTML=`<div class="viewer-error"><h1>${esc(title)}</h1><p>${esc(msg)}</p><p><a href="${esc(home())}">Ir a REVALORA</a></p></div>`;
}
function renderViewer(json,{stored=false}={}){
  const raw=JSON.parse(json);
  if(!raw||raw.v!==1)throw new Error('version');
  const m=modelFromRaw(raw);
  document.title='Etiqueta ampliada: '+m.name;
  viewerHost().innerHTML=`<article class="label-out zigzag" aria-labelledby="label-title">${labelHTML(m,{notes:false,code:controlCode(json),viewer:true,stored})}</article>
    <p class="viewer-foot">Etiqueta preparada con <a href="${esc(home())}">REVALORA</a>, una metodología para decidir materiales de prendas con información.</p>`;
}
// QR con todos los datos (#e=...)
async function openViewer(payload){
  viewerHost();
  try{
    if(!('DecompressionStream' in window)&&'bz'.includes(payload[0]))throw new Error('old');
    renderViewer(await decodePayload(payload));
  }catch(e){
    viewerError('No se pudo abrir esta etiqueta',e.message==='old'?'Tu navegador no puede leer el código. Actualízalo o ábrelo en otro navegador.':'El enlace está incompleto o dañado. Vuelve a escanear el QR de la prenda.');
  }
}
// QR simple (#l=ID): lee etiquetas/ID.json y comprueba que su huella sea el ID
function getText(url){
  return new Promise((res,rej)=>{
    const x=new XMLHttpRequest();
    x.open('GET',url+'?t='+Date.now()); // evita la copia en caché
    x.onload=()=>(x.status===200||(x.status===0&&x.responseText))?res(x.responseText):rej(new Error('missing'));
    x.onerror=()=>rej(new Error('missing'));
    x.send();
  });
}
async function openStored(id){
  viewerHost().innerHTML='<p class="viewer-foot">Cargando la etiqueta…</p>';
  let text;
  try{text=await getText(`etiquetas/${id}.json`)}
  catch(e){return viewerError('Esta etiqueta todavía no está publicada',`Quien diseñó la prenda debe subir el archivo «${id}.json» a la carpeta «etiquetas» de REVALORA. Vuelve a escanear el código en unos minutos.`)}
  const json=text.trim();
  if(controlCode(json).replace('-','')!==id)return viewerError('Los datos publicados no coinciden con esta prenda','El archivo publicado se modificó después de generar el QR o no corresponde a esta prenda. Por eso no se muestra.');
  try{renderViewer(json,{stored:true})}
  catch(e){viewerError('No se pudo abrir esta etiqueta','El archivo publicado está dañado.')}
}

// ---------- Ejemplo completo ----------
function clearInputs(){
  document.querySelectorAll('.app input, .app textarea, .app select').forEach(el=>{
    if(el.type==='checkbox')el.checked=false;
    else if(el.classList.contains('status-select'))el.value='pending';
    else if(el.tagName==='SELECT')el.selectedIndex=0;
    else el.value='';
  });
}
function startDemo(){
  state.demo=true;
  Object.assign(state,{step:0,reached:LAST_STEP,initial:'',materials:[...DEMO.materials],openMaterial:DEMO.openMaterial,
    fibers:DEMO.fibers.map(f=>({...f})),fields:{...DEMO.fields},tensions:[...(DEMO.tensions||[])]});
  clearInputs();restoreFields();
  chooseInitial(DEMO.initial);
  renderFibers();
  $('labelWrap').classList.add('hidden');document.body.classList.remove('has-label');current=null;
  $('demoBar').classList.remove('hidden');
  go(0);
}
function demoToLabel(){go(LAST_STEP);return makeLabel()}
function exitDemo(){location.reload()}

// Al imprimir o guardar en PDF, las notas del proceso salen desplegadas
let notesWereClosed=false;
window.addEventListener('beforeprint',()=>{const d=document.querySelector('.lnotes');if(d&&!d.open){notesWereClosed=true;d.open=true}});
window.addEventListener('afterprint',()=>{const d=document.querySelector('.lnotes');if(d&&notesWereClosed){d.open=false;notesWereClosed=false}});

// ---------- Inicio ----------
const viewerMatch=location.hash.match(/^#e=([A-Za-z0-9_-]+)$/);
const storedMatch=location.hash.match(/^#l=([0-9A-F]{8})$/i);
if(storedMatch){
  openStored(storedMatch[1].toUpperCase());
}else if(viewerMatch){
  openViewer(viewerMatch[1]);
}else{
  buildChain();
  buildLibrary();
  load();
  delete state.demo;
  restoreFields();
  if(state.initial)chooseInitial(state.initial);
  go(state.step,{focus:false});
}
