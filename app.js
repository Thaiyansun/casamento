/* Site de casamento Bruna & Thaiyan. Um script para todas as páginas; cada página tem data-page no <body>. */
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const brl = v => Number(v).toLocaleString("pt-BR", {style:"currency", currency:"BRL"});
const uid = () => Math.random().toString(36).slice(2, 10);
const codigoConvite = () => Array.from(crypto.getRandomValues(new Uint8Array(7)), b => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
const PAGE = document.body.dataset.page;

/* ===== Conteúdo inicial. Tudo isto é editável na Área dos noivos. ===== */
const PADRAO = {
  rascunho: true,
  historiaIntro: "Um pouquinho de como chegamos até aqui.",
  historia: [
    {id:"h1", quando:"Como nos conhecemos", texto:"Texto de exemplo: o dia, o lugar e a primeira impressão de cada um."},
    {id:"h2", quando:"O primeiro encontro", texto:"Texto de exemplo: onde foram, o que comeram, quem chegou atrasado."},
    {id:"h3", quando:"A vida a dois", texto:"Texto de exemplo: as viagens, a rotina, o que aprenderam juntos."},
    {id:"h4", quando:"O pedido", texto:"Texto de exemplo: como foi o pedido e a reação."}
  ],
  fimTitulo: "E decidimos nos casar",
  fimTexto: "Juntos com nossas famílias, queremos celebrar esse dia com você.",
  recados: [
    {id:"r1", titulo:"Horário", texto:"A recepção começa às 18h. Chegue com calma para aproveitar desde o início."},
    {id:"r2", titulo:"Local", texto:"Iate Clube de Brasília, salão da sede antiga.", link:"https://www.google.com/maps/search/?api=1&query=Iate+Clube+de+Bras%C3%ADlia"},
    {id:"r3", titulo:"Um jantar em família", texto:"Será algo pequeno e íntimo, só com as pessoas que fazem parte da nossa história."}
  ],
  prazoRSVP: "",
  pix: {qr:"qr-pix.png", copiaECola:"", titular:""},
  presentes: [
    {id:"g1", nome:"Jantar a dois na lua de mel", valor:150, texto:"Uma noite especial para comemorar.", icone:"plate", img:""},
    {id:"g2", nome:"Café da manhã na cama", valor:60, texto:"Para o primeiro domingo de casados.", icone:"cup", img:""},
    {id:"g3", nome:"Passeio de barco", valor:200, texto:"Um fim de tarde na água, como no dia do casamento.", icone:"boat", img:""},
    {id:"g4", nome:"Taças para brindar", valor:90, texto:"Para os brindes que ainda vêm por aí.", icone:"glass", img:""},
    {id:"g5", nome:"Vinho para o primeiro mês", valor:120, texto:"Para abrir no dia 15 de junho.", icone:"wine", img:""},
    {id:"g6", nome:"Ajuda com as passagens", valor:400, texto:"Um pedacinho da viagem de lua de mel.", icone:"plane", img:""},
    {id:"g7", nome:"Jogo de cama novo", valor:180, texto:"Lençóis macios para a vida a dois.", icone:"bed", img:""},
    {id:"g8", nome:"Panela boa de verdade", valor:250, texto:"Para os jantares de família lá em casa.", icone:"pot", img:""}
  ]
};

const ICON = {
  plate:'<circle cx="24" cy="24" r="13"/><circle cx="24" cy="24" r="8"/><path d="M6 10v10M4 10v6a2 2 0 0 0 4 0v-6M6 20v18M42 10c-3 2-4 6-4 10h4v18"/>',
  cup:'<path d="M10 18h24v8a12 12 0 0 1-24 0z"/><path d="M34 21h3a4 4 0 0 1 0 8h-4M16 8c0 3 3 3 3 6M23 8c0 3 3 3 3 6M10 42h24"/>',
  boat:'<path d="M24 6v26M24 8l-12 22h12M26 12l10 18H26M8 34h32l-5 7H13z"/>',
  glass:'<path d="M14 6h20l-2 12a8 8 0 0 1-16 0zM24 26v14M16 42h16"/>',
  wine:'<path d="M20 4h8v8c4 3 6 6 6 11v19H14V23c0-5 2-8 6-11zM14 26h20"/>',
  plane:'<path d="M6 28l36-14-6 22-11-7-5 9v-11l16-13-20 11z"/>',
  bed:'<path d="M6 36V12M6 30h36v6M6 24h36v6M10 24v-5a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v5"/>',
  pot:'<path d="M8 20h32v12a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8zM4 22h4M40 22h4M18 14h12M24 10v4"/>',
  gift:'<path d="M8 20h32v8H8zM10 28h28v14H10zM24 20v22M24 20c-4-8-12-8-12-3s8 3 12 3c4 0 12 2 12-3s-8-5-12 3"/>',
  heart:'<path d="M24 40S6 29 6 17a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 12-18 23-18 23z"/>'
};
const ICONES = {plate:"Prato", cup:"Xícara", boat:"Barco", glass:"Taça", wine:"Vinho", plane:"Avião", bed:"Cama", pot:"Panela", gift:"Presente", heart:"Coração"};
const svg = k => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k] || ICON.gift}</svg>`;
const https = u => /^https:\/\//.test(u || "");

/* ===== Armazenamento: Supabase quando configurado (config.js); senão, só neste navegador ===== */
const CFG = window.SITE_CONFIG || {};
const sb = (CFG.supabaseUrl && CFG.supabaseKey && window.supabase) ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey) : null;
const KEY = "casamento-bt-v2";
const local = {get(){ try{ return JSON.parse(localStorage.getItem(KEY)); }catch(e){ return null; } }, set(v){ try{ localStorage.setItem(KEY, JSON.stringify(v)); }catch(e){} }};
let S = {conteudo:structuredClone(PADRAO), confirmacoes:[], privado:{convidados:[]}, contagem:{}, presenteados:[]};
if(!sb){ const l = local.get(); if(l && l.conteudo) S = {...S, ...l}; }
const C = () => S.conteudo;
let sessao = null, admin = false, tSalvar = null;
const status = t => { if($("salvo")) $("salvo").textContent = t; };

function salvar(){
  if(!sb){ local.set(S); return; }
  if(!admin) return;
  status("Salvando...");
  clearTimeout(tSalvar);
  tSalvar = setTimeout(async () => {
    const a = await sb.from("conteudo").upsert({id:1, dados:S.conteudo, atualizado:new Date().toISOString()});
    const b = await sb.from("privado").upsert({id:1, dados:S.privado, atualizado:new Date().toISOString()});
    status(a.error || b.error ? "Não foi possível salvar. Confira a internet e tente de novo." : "Tudo salvo.");
  }, 800);
}
async function carregar(){
  if(!sb) return;
  try{
    const {data} = await sb.from("conteudo").select("dados").eq("id", 1).maybeSingle();
    if(data && data.dados) S.conteudo = {...structuredClone(PADRAO), ...data.dados, pix:{...PADRAO.pix, ...(data.dados.pix || {})}};
  }catch(e){}
  await carregarContagem();
}
async function carregarContagem(){
  if(!sb) return;
  try{ const {data} = await sb.rpc("contagem_presentes"); if(data){ S.contagem = {}; for(const x of data) S.contagem[x.presente_id] = Number(x.qtd); } }catch(e){}
}
/* Quantos ainda podem dar este presente. Estoque vazio conta como 1. */
const restam = g => Math.max(0, (parseInt(g.estoque) || 1) - (S.contagem[g.id] || 0));
async function registrarPresente(r){
  if(!sb){ S.contagem[r.presente_id] = (S.contagem[r.presente_id] || 0) + 1; S.presenteados.push({...r, id:uid(), criado_em:new Date().toISOString()}); local.set(S); return true; }
  const {error} = await sb.from("presenteados").insert(r);
  if(!error) await carregarContagem();
  return !error;
}
async function carregarAdmin(){
  if(!sb){ admin = true; return; }
  if(!sessao){ admin = false; return; }
  const me = await sb.from("admins").select("email").limit(1);
  admin = !me.error && me.data.length > 0;
  if(!admin) return;
  const [c, p] = await Promise.all([sb.from("confirmacoes").select("*").order("criado"), sb.from("privado").select("dados").eq("id", 1).maybeSingle()]);
  if(!c.error){ const m = new Map(); for(const x of c.data) m.set(x.convite || x.nome.trim().toLowerCase(), {...x, quando:new Date(x.criado).toLocaleString("pt-BR")}); S.confirmacoes = [...m.values()]; }
  if(p.data && p.data.dados) S.privado = {convidados:[], ...p.data.dados};
  const g = await sb.from("presenteados").select("*").order("criado_em");
  if(!g.error) S.presenteados = g.data;
}
async function enviarRSVP(r){
  if(!sb){ S.confirmacoes = S.confirmacoes.filter(x => x.nome.toLowerCase() !== r.nome.toLowerCase()).concat({...r, id:uid(), quando:new Date().toLocaleString("pt-BR")}); local.set(S); return true; }
  const {error} = await sb.from("confirmacoes").insert(r);
  return !error;
}

/* ===== Comum ===== */
for(const a of document.querySelectorAll("#links a")) if(a.dataset.p === PAGE) a.setAttribute("aria-current", "page");
function comum(){ $("draft").hidden = !C().rascunho; }

/* ===== Início ===== */
function renderInicio(){
  $("histLead").textContent = C().historiaIntro || "";
  const fotos = v => String(v || "").split(/[\s,]+/).filter(u => https(u) || /^fotos\/[\w.-]+$/.test(u));
  const fundo = f => f.length ? `<div class="fundo" aria-hidden="true" data-fotos="${esc(f.join(" "))}"></div>` : "";
  $("caps").innerHTML = C().historia.map((h, i) => { const f = fotos(h.foto); return `<section class="band${i % 2 ? "" : " hist"}${f.length ? " comfoto" : ""}">${fundo(f)}<div class="cap"><p class="q">${esc(h.quando)}</p>${h.titulo ? `<h3 class="t">${esc(h.titulo)}</h3>` : ""}<p class="tx">${esc(h.texto)}</p></div></section>`; }).join("");
  carrossel();
  $("fimTitulo").textContent = C().fimTitulo || "";
  $("fimTexto").textContent = C().fimTexto || "";
  $("recs").innerHTML = C().recados.map(r => `<div class="rec"><h3>${esc(r.titulo)}</h3><p>${esc(r.texto)}</p>${https(r.link) ? `<p><a href="${esc(r.link)}">${/confirmar/.test(r.link) ? "Confirmar agora" : /maps/.test(r.link) ? "Abrir no mapa" : "Abrir link"}</a></p>` : ""}</div>`).join("");
  $("recados").hidden = !C().recados.length;
  const DIA = new Date(2027, 4, 15, 18, 0);
  const tick = () => {
    const ms = DIA - new Date();
    if(ms <= 0){ $("count").innerHTML = "<div>Hoje é o dia!</div>"; return; }
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
    $("count").innerHTML = [[d, "dias"], [h, "horas"], [m, "minutos"]].map(([n, l]) => `<div>${n}<span>${l}</span></div>`).join("");
  };
  tick(); if(!renderInicio.t) renderInicio.t = setInterval(tick, 30000);
}

/* Fotos no fundo: faixas de fotos que andam sozinhas e um pouco mais quando a pessoa rola a página.
   No celular a seção é alta e estreita, então viram várias faixas baixas em vez de uma faixa da altura toda. */
/* Celular: usa as fotos pequenas de fotos/leve/ e só monta o capítulo quando ele está chegando na tela.
   Foto sem versão leve (nova, ou de outro site) cai na original. No computador nada muda. */
const LEVE = Math.min(screen.width, screen.height, innerWidth) < 700;
const imgFundo = u => {
  const leve = LEVE && /^fotos\/[\w.-]+\.jpe?g$/i.test(u) ? u.replace(/^fotos\/(.+)\.jpe?g$/i, "fotos/leve/$1.webp") : "";
  return leve ? `<img src="${esc(leve)}" alt="" decoding="async" onerror="this.onerror=null;this.src='${esc(u)}'">` : `<img src="${esc(u)}" alt="">`;
};
const chegando = LEVE && "IntersectionObserver" in window ? new IntersectionObserver(es => {
  const novos = es.filter(e => e.isIntersecting);
  for(const e of novos){ e.target.dataset.perto = 1; chegando.unobserve(e.target); }
  if(novos.length) montarFundos();
}, {rootMargin:"100% 0px"}) : null;
function montarFundos(){
  const larg = innerWidth;
  for(const fd of document.querySelectorAll(".fundo")){
    if(chegando && !fd.dataset.perto){ chegando.observe(fd); continue; }
    const f = fd.dataset.fotos.split(" ").filter(Boolean), alt = fd.offsetHeight;
    const alvo = larg < 700 ? 230 : 520;
    const n = larg < 700 ? Math.max(1, Math.round(alt / alvo)) : 1;
    if(fd.dataset.n == n && fd.dataset.w == larg) continue;
    fd.dataset.n = n; fd.dataset.w = larg;
    fd.innerHTML = Array.from({length:n}, (_, r) => {
      const g = f.map((_, i) => f[(i + r * 2) % f.length]);
      const reps = Math.max(3, Math.ceil(larg * 3 / (alvo * .8 * g.length)) + 1);
      return `<div class="trilho" style="height:${100 / n}%">${Array.from({length:reps}, () => g.map(imgFundo).join("")).join("")}</div>`;
    }).join("");
    fd.querySelectorAll(".trilho").forEach(t => t.reps = t.children.length / f.length);
  }
}
function carrossel(){
  montarFundos();
  if(!carrossel.ok){ carrossel.ok = 1; let w = innerWidth; addEventListener("resize", () => { if(innerWidth !== w){ w = innerWidth; montarFundos(); } }); addEventListener("load", montarFundos); }
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let ult = performance.now(), y = scrollY;
  if(carrossel.raf) cancelAnimationFrame(carrossel.raf);
  const passo = agora => {
    const dt = Math.min(agora - ult, 100) / 1000, dy = Math.abs(scrollY - y); ult = agora; y = scrollY;
    const vel = innerWidth < 700 ? 28 : 18;
    document.querySelectorAll(".fundo .trilho").forEach((t, i) => {
      const r = t.getBoundingClientRect();
      if(r.bottom < 0 || r.top > innerHeight) return;
      const volta = t.scrollWidth / t.reps;
      if(!volta) return;
      t.pos = (((t.pos || 0) + vel * dt + dy * .5) % volta + volta) % volta;
      t.style.transform = `translate3d(${i % 2 ? t.pos - volta : -t.pos}px,0,0)`;
    });
    carrossel.raf = requestAnimationFrame(passo);
  };
  carrossel.raf = requestAnimationFrame(passo);
}

/* ===== Presentes ===== */
function verso(valor, k){
  const p = C().pix;
  const qr = p.qr ? `<img src="${esc(p.qr)}" alt="QR Code Pix" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'O QR Code Pix aparece aqui em breve.'}))">` : "<span>O QR Code Pix aparece aqui em breve.</span>";
  return `<div class="qrimg">${qr}</div>
    <div class="v">${valor == null ? "Valor livre" : brl(valor)}</div>
    <p class="note">Leia o QR Code no app do seu banco e digite ${valor == null ? "o valor que quiser" : "este valor"}.</p>
    ${p.titular ? `<p class="note">Recebedor: ${esc(p.titular)}</p>` : ""}
    ${p.copiaECola ? `<button class="btn" type="button" data-copy="1">Copiar Pix copia e cola</button>` : ""}
    <div class="reg"><p class="note">Depois de fazer o Pix, avise aqui para tirarmos o presente da lista.</p>
      <input type="text" data-nome="${k}" placeholder="Seu nome" maxlength="120" autocomplete="name">
      <button class="btn o" type="button" data-reg="${k}">Já enviei o Pix</button></div>
    <button class="lnk" type="button" data-volta="${k}">Voltar</button>`;
}
function renderPresentes(){
  $("shop").innerHTML = C().presentes.map((g, k) => { const r = restam(g), est = parseInt(g.estoque) || 1; return `
    <article class="card${r ? "" : " esgotado"}" id="c${k}"><div class="flip">
      <div class="face"><div class="art">${https(g.img) ? `<img src="${esc(g.img)}" alt="">` : svg(g.icone)}</div>
        <div class="body"><h3>${esc(g.nome)}</h3><p>${esc(g.texto)}</p>
        ${r && est > 1 ? `<p class="estq">${r === 1 ? "Resta 1" : `Restam ${r}`}</p>` : ""}
        <div class="price"><b>${brl(g.valor)}</b>${r ? `<button class="btn" type="button" data-vira="${k}">Presentear</button>` : `<span class="dado">Já presenteado</span>`}</div></div></div>
      <div class="face back" aria-hidden="true">${verso(g.valor, k)}</div>
    </div></article>`; }).join("") + `
    <article class="card livre" id="cL"><div class="flip">
      <div class="face"><div class="art">${svg("heart")}</div>
        <div class="body"><h3>Valor livre</h3><p>Prefere escolher o valor? Fique à vontade.</p>
        <div class="price"><b>Você escolhe</b><button class="btn" type="button" data-vira="L">Presentear</button></div></div></div>
      <div class="face back" aria-hidden="true">${verso(null, "L")}</div>
    </div></article>`;
}
function initPresentes(){
  const shop = $("shop");
  shop.addEventListener("click", async e => {
    const t = e.target.closest("button"); if(!t) return;
    const card = t.closest(".card");
    if(t.dataset.vira != null || t.dataset.volta != null){
      const on = t.dataset.vira != null;
      for(const c of shop.querySelectorAll(".card.on")) if(c !== card){ c.classList.remove("on"); c.querySelector(".back").setAttribute("aria-hidden", "true"); }
      card.classList.toggle("on", on);
      card.querySelector(".back").setAttribute("aria-hidden", String(!on));
      card.querySelector(".face").setAttribute("aria-hidden", String(on));
    }
    if(t.dataset.reg != null){
      const k = t.dataset.reg, g = k === "L" ? {id:"livre"} : C().presentes[+k];
      const inp = card.querySelector(`[data-nome="${k}"]`), nome = inp.value.trim();
      if(!nome){ inp.focus(); inp.placeholder = "Digite seu nome, por favor"; return; }
      t.disabled = true; t.textContent = "Enviando...";
      const ok = await registrarPresente({presente_id:g.id, nome});
      if(!ok){ t.disabled = false; t.textContent = "Não foi possível enviar. Tente de novo"; return; }
      card.querySelector(".reg").innerHTML = `<p class="ok">Obrigado, ${esc(nome)}! Recebemos seu carinho.</p>`;
      setTimeout(() => { if(k !== "L") renderPresentes(); }, 2500);
    }
    if(t.dataset.copy){
      try{ await navigator.clipboard.writeText(C().pix.copiaECola); t.textContent = "Copiado"; }
      catch(err){ t.textContent = "Não foi possível copiar"; }
    }
  });
}

/* ===== Confirmar presença ===== */
function renderConfirmar(){
  $("rsvpLead").textContent = C().prazoRSVP ? `Por favor, confirme até ${C().prazoRSVP}.` : "Conte para nós se você vem. Leva menos de um minuto.";
}
function initConfirmar(){
  let CV = null;
  const vai = () => { const sim = $("rSim").checked; for(const id of ["rMais", "rAcompL", "rRestL"]) $(id).hidden = !sim; if(CV && CV.nomes && CV.nomes.length){ $("rQuem").hidden = !sim; $("rAcompL").hidden = true; } };
  $("rSim").addEventListener("change", vai); $("rNao").addEventListener("change", vai); vai();
  const usar = cv => {
    CV = cv; $("busca").hidden = true; $("rsvp").hidden = false; $("rNomeL").hidden = true; $("rNome").value = cv.nome;
    $("rOla").hidden = false; $("rOlaNome").textContent = `Olá, ${cv.nome}!`;
    $("rOlaTxt").textContent = cv.qtd > 1 ? `Reservamos ${cv.qtd} lugares para vocês. Contem para a gente quem vem.` : "Reservamos um lugar para você.";
    $("rQtd").innerHTML = Array.from({length:cv.qtd}, (_, i) => `<option>${i + 1}</option>`).join(""); $("rQtd").value = cv.qtd;
    $("rQtdL").hidden = cv.qtd < 2;
    if(cv.qtd < 2) $("rAcompL").style.display = "none";
    const ns = (cv.nomes || []).slice(0, Math.max(cv.qtd, 1));
    if(ns.length){
      $("rQuemL").innerHTML = ns.map(n => `<label><input type="checkbox" checked value="${esc(n)}"> ${esc(n)}</label>`).join("");
      $("rQtdL").hidden = true; $("rAcompL").style.display = "none";
      $("rOlaTxt").textContent = ns.length > 1 ? "Este convite é para vocês. Contem para a gente quem vem." : "Este convite é para você.";
    }
    vai();
  };
  if(sb){
    $("rsvp").hidden = true;
    const cod = new URLSearchParams(location.search).get("c");
    const buscar = () => { $("busca").hidden = false; $("bNome").focus(); };
    if(cod) sb.rpc("buscar_convite", {cod}).then(({data}) => { if(data && data.nome) usar(data); else { buscar(); $("bNote").textContent = "Não reconhecemos este link. Digite seu nome para encontrar seu convite."; } });
    else buscar();
    $("busca").addEventListener("submit", async e => {
      e.preventDefault();
      const nome = $("bNome").value.trim();
      if(nome.split(/\s+/).filter(w => w.length > 1).length < 2){ $("bNote").textContent = "Escreva nome e sobrenome, por favor."; return; }
      $("bNote").textContent = "Procurando...";
      const {data, error} = await sb.rpc("buscar_convite", {nome});
      if(error) $("bNote").textContent = "Não conseguimos procurar agora. Verifique a internet e tente de novo.";
      else if(data && data.varios) $("bNote").textContent = "Encontramos mais de um convite com esse nome. Escreva seu nome completo.";
      else if(data && data.nome){ $("bNote").textContent = ""; usar(data); }
      else $("bNote").textContent = "Não encontramos esse nome na lista de convidados. Confira se está escrito como no convite ou fale com os noivos.";
    });
  }
  $("rsvp").addEventListener("submit", async e => {
    e.preventDefault();
    const nome = $("rNome").value.trim();
    if(nome.length < 3){ $("rNote").textContent = "Escreva seu nome completo, por favor."; $("rNome").focus(); return; }
    const sim = $("rSim").checked;
    const r = {nome, vai: sim ? "sim" : "nao", qtd: sim ? Number($("rQtd").value) : 0, tel: $("rTel").value.trim(),
      acomp: sim ? $("rAcomp").value.trim() : "", rest: sim ? $("rRest").value.trim() : "", msg: $("rMsg").value.trim()};
    if(CV) r.convite = CV.codigo;
    if(sim && CV && CV.nomes && CV.nomes.length){
      const q = [...$("rQuemL").querySelectorAll("input:checked")].map(i => i.value);
      if(!q.length){ $("rNote").textContent = "Marque quem vai, ou escolha \"Não poderei ir\"."; return; }
      r.qtd = q.length; r.acomp = q.join(", ");
    }
    const btn = $("rsvp").querySelector("[type=submit]"); btn.disabled = true; $("rNote").textContent = "Enviando...";
    const ok = await enviarRSVP(r); btn.disabled = false;
    if(!ok){ $("rNote").textContent = "Não conseguimos enviar agora. Verifique a internet e tente de novo."; return; }
    $("rsvp").hidden = true; $("rOla").hidden = true; $("rNote").textContent = "";
    const box = $("rOk"); box.hidden = false;
    box.innerHTML = `<h3>${sim ? "Que alegria!" : "Obrigado por avisar"}</h3><p style="margin-top:10px"></p>${sb ? "" : '<p class="note" style="margin-top:12px">Rascunho: esta confirmação ficou salva só neste navegador.</p>'}<p style="margin-top:16px"><a href="presentes.html">Ver lista de presentes</a> · <button class="lnk" type="button" id="rOutra">Mudar a resposta</button></p>`;
    box.querySelector("p").textContent = sim ? `${nome}, sua presença está confirmada. Até 15 de maio!` : `${nome}, sentiremos sua falta. Obrigado pelo carinho.`;
    $("rOutra").addEventListener("click", () => { box.hidden = true; $("rsvp").hidden = false; if(CV) $("rOla").hidden = false; });
  });
}

/* ===== Área dos noivos ===== */
const panes = ["conf", "conv", "hist", "rec", "pres"];
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
const lista = (nome, itens, campos, rotulo) => itens.map((x, i) => `<div class="ed">${campos.map(([f, l, tipo, extra]) =>
    tipo === "area" ? `<label>${l}<textarea data-l="${nome}" data-i="${i}" data-f="${f}">${esc(x[f])}</textarea></label>`
  : tipo === "icone" ? `<label>${l}<select data-l="${nome}" data-i="${i}" data-f="${f}">${Object.entries(ICONES).map(([k, v]) => `<option value="${k}"${k === x[f] ? " selected" : ""}>${v}</option>`).join("")}</select></label>`
  : `<label>${l}<input data-l="${nome}" data-i="${i}" data-f="${f}" value="${esc(x[f])}"${extra || ""}></label>`).join("")}
  <div class="row"><button class="lnk" type="button" data-up="${nome}" data-i="${i}">Subir</button><button class="lnk" type="button" data-del="${nome}" data-i="${i}">Remover</button></div></div>`).join("") +
  `<button class="btn o" type="button" data-add="${nome}">${rotulo}</button>`;

function renderAdm(){
  $("admLead").textContent = sb ? "Tudo o que vocês mudarem aqui aparece no site na hora." : "Rascunho: o que vocês mudarem aqui fica só neste navegador.";
  const cf = S.confirmacoes, sim = cf.filter(x => x.vai === "sim"), conv = S.privado.convidados;
  const pessoas = sim.reduce((a, x) => a + x.qtd, 0), esperadas = conv.reduce((a, x) => a + (Number(x.qtd) || 0), 0);
  $("p-conf").innerHTML = `<div class="kpis"><div><b>${pessoas}</b><span>pessoas confirmadas</span></div><div><b>${sim.length}</b><span>respostas sim</span></div><div><b>${cf.length - sim.length}</b><span>não vão</span></div><div><b>${esperadas || 80}</b><span>${esperadas ? "convidados na lista" : "convidados previstos"}</span></div></div>` +
    (cf.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Nome</th><th>Resposta</th><th>Pessoas</th><th>Acompanhantes</th><th>Restrição</th><th>Recado</th><th>Telefone</th><th>Quando</th></tr></thead><tbody>${
      cf.slice().reverse().map(x => `<tr><td>${esc(x.nome)}</td><td><span class="tag ${x.vai === "sim" ? "sim" : "nao"}">${x.vai === "sim" ? "vai" : "não vai"}</span></td><td>${x.qtd || ""}</td><td>${esc(x.acomp)}</td><td>${esc(x.rest)}</td><td>${esc(x.msg)}</td><td>${esc(x.tel)}</td><td>${esc(x.quando)}</td></tr>`).join("")}</tbody></table></div>`
      : `<p class="empty">Nenhuma confirmação ainda. Elas aparecem aqui assim que os convidados responderem.</p>`);

  let novos = false;
  for(const x of conv) if(!x.codigo){ x.codigo = codigoConvite(); novos = true; }
  if(novos) salvar();
  const base = location.href.replace(/noivos\.html.*$/, "") + "confirmar.html?c=";
  const situ = c => { const k = norm(c.nome); const r = cf.find(x => x.convite === c.codigo) || (k ? cf.find(x => !x.convite && (norm(x.nome) === k || norm(x.nome).startsWith(k) || k.startsWith(norm(x.nome)))) : null); return r ? r.vai : ""; };
  $("p-conv").innerHTML = `<div class="edh"><h3>Lista de convidados</h3><button class="btn" type="button" id="cAdd">Adicionar convidado</button></div>` +
    (conv.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Convidado ou família</th><th>Quem está no convite</th><th>Lado</th><th>Pessoas</th><th>Situação</th><th>Link pessoal</th><th></th></tr></thead><tbody>${
      conv.map(x => { const s = situ(x); return `<tr><td><input data-c="${esc(x.id)}" data-f="nome" value="${esc(x.nome)}" aria-label="Nome"></td><td><input data-c="${esc(x.id)}" data-f="nomes" value="${esc(x.nomes || "")}" placeholder="Ex.: João Silva, Maria Silva" aria-label="Quem está no convite"></td><td><select data-c="${esc(x.id)}" data-f="lado" aria-label="Lado">${["Noiva", "Noivo", "Ambos"].map(o => `<option${o === x.lado ? " selected" : ""}>${o}</option>`).join("")}</select></td><td><input data-c="${esc(x.id)}" data-f="qtd" inputmode="numeric" value="${esc(x.qtd)}" aria-label="Pessoas" style="max-width:80px"></td><td><span class="tag ${s}">${s === "sim" ? "confirmou" : s === "nao" ? "não vai" : "aguardando"}</span></td><td><button class="lnk" type="button" data-copy="${esc(base + x.codigo)}">Copiar link</button></td><td><button class="lnk" type="button" data-del-c="${esc(x.id)}">Remover</button></td></tr>`; }).join("")}</tbody></table></div>`
      : `<p class="empty">A lista está vazia. Adicionem convidados aqui, ou peçam ao Claude para trazer a lista de envio dos convites.</p>`) +
    `<p class="note" style="margin-top:12px">Só vocês veem esta lista. Cada convite tem um link pessoal: quem abre já cai no próprio nome. Quem entrar pelo QR Code do convite precisa digitar um nome que esteja aqui. Por isso, em "Quem está no convite", escrevam o nome de cada pessoa da família.</p>`;

  $("p-hist").innerHTML = `<div class="ed"><label>Frase da capa<input data-k="historiaIntro" value="${esc(C().historiaIntro)}"></label></div>` +
    lista("historia", C().historia, [["quando", "Data ou momento"], ["titulo", "Título"], ["texto", "Texto", "area"], ["foto", "Fotos (opcional, separadas por vírgula)", "", ' placeholder="fotos/nome.jpg, fotos/outra.jpg"']], "Adicionar capítulo") +
    `<div class="ed" style="margin-top:14px"><h3>Fechamento, antes da data</h3><label>Título<input data-k="fimTitulo" value="${esc(C().fimTitulo)}"></label><label>Texto<textarea data-k="fimTexto">${esc(C().fimTexto)}</textarea></label></div>`;

  $("p-rec").innerHTML = `<div class="ed"><label>Prazo para confirmar presença<input data-k="prazoRSVP" value="${esc(C().prazoRSVP)}" placeholder="Ex.: 15 de abril"></label><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="rasc" style="width:auto;min-height:0"${C().rascunho ? " checked" : ""}> Mostrar faixa de rascunho no topo do site</label></div>` +
    lista("recados", C().recados, [["titulo", "Título"], ["texto", "Texto", "area"], ["link", "Link (opcional)", "", ' placeholder="https://"']], "Adicionar recado");

  $("p-pres").innerHTML = `<div class="ed"><h3>Pix</h3><label>Pix copia e cola (opcional)<input data-pix="copiaECola" value="${esc(C().pix.copiaECola)}"></label><label>Nome de quem recebe (opcional)<input data-pix="titular" value="${esc(C().pix.titular)}"></label><p class="note">A imagem do QR Code fica no arquivo qr-pix.png do site.</p></div>` +
    lista("presentes", C().presentes, [["nome", "Presente"], ["valor", "Valor (R$)", "", ' inputmode="decimal"'], ["texto", "Descrição"], ["estoque", "Quantas pessoas podem dar", "", ' inputmode="numeric" placeholder="1"'], ["icone", "Desenho", "icone"], ["img", "Foto (link https, opcional)", "", ' placeholder="https://"']], "Adicionar presente") +
    `<div class="ed" style="margin-top:14px"><h3>Quem já presenteou</h3>${S.presenteados.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Quem</th><th>Presente</th><th>Quando</th><th></th></tr></thead><tbody>${S.presenteados.map(x => { const g = C().presentes.find(p => p.id === x.presente_id); return `<tr><td>${esc(x.nome)}</td><td>${x.presente_id === "livre" ? "Valor livre" : esc(g ? `${g.nome} (${brl(g.valor)})` : "Presente removido")}</td><td>${new Date(x.criado_em).toLocaleString("pt-BR")}</td><td><button class="lnk" type="button" data-delp="${x.id}">Apagar</button></td></tr>`; }).join("")}</tbody></table></div><p class="note">Apagar devolve o presente para a lista. Confira no extrato do banco se o Pix chegou.</p>` : `<p class="note">Ninguém avisou que presenteou ainda.</p>`}</div>`;
}
function initNoivos(){
  for(const p of panes) $("t-" + p).addEventListener("click", () => { for(const q of panes){ $("t-" + q).setAttribute("aria-selected", q === p); $("p-" + q).classList.toggle("on", q === p); } });
  const body = $("admBody");
  body.addEventListener("input", e => {
    const t = e.target, d = t.dataset;
    if(t.id === "rasc") C().rascunho = t.checked;
    else if(d.k) C()[d.k] = t.value;
    else if(d.pix) C().pix[d.pix] = t.value;
    else if(d.l && d.f === "estoque") C()[d.l][+d.i][d.f] = Math.max(1, parseInt(t.value) || 1);
    else if(d.l) C()[d.l][+d.i][d.f] = d.f === "valor" ? (parseFloat(t.value.replace(/\./g, "").replace(",", ".")) || 0) : t.value;
    else if(d.c){ const x = S.privado.convidados.find(c => c.id === d.c); if(x){ x[d.f] = t.value; if(d.f === "nomes"){ const k = t.value.split(/[,;\n]/).filter(w => w.trim()).length; if(k > (parseInt(x.qtd) || 0)) x.qtd = k; } } }
    else return;
    salvar(); comum();
  });
  body.addEventListener("change", e => { if(e.target.dataset.c) renderAdm(); });
  body.addEventListener("click", e => {
    const d = e.target.dataset, L = C();
    if(d.copy){ navigator.clipboard.writeText(d.copy).then(() => { e.target.textContent = "Copiado!"; setTimeout(() => e.target.textContent = "Copiar link", 1500); }, () => prompt("Copie o link:", d.copy)); return; }
    if(d.delp){ (async () => { if(sb){ const {error} = await sb.from("presenteados").delete().eq("id", d.delp); if(error) return; } S.presenteados = S.presenteados.filter(x => String(x.id) !== d.delp); renderAdm(); })(); return; }
    const novo = {historia:{quando:"", titulo:"", texto:"", foto:""}, recados:{titulo:"", texto:"", link:""}, presentes:{nome:"", valor:100, estoque:1, texto:"", icone:"gift", img:""}};
    if(d.add) L[d.add].push({id:uid(), ...novo[d.add]});
    else if(d.del) L[d.del].splice(+d.i, 1);
    else if(d.up && +d.i > 0){ const a = L[d.up]; [a[+d.i - 1], a[+d.i]] = [a[+d.i], a[+d.i - 1]]; }
    else if(e.target.id === "cAdd") S.privado.convidados.push({id:uid(), nome:"", lado:"Ambos", qtd:1});
    else if(d.delC) S.privado.convidados = S.privado.convidados.filter(c => c.id !== d.delC);
    else return;
    salvar(); renderAdm();
  });
  $("login").addEventListener("submit", async e => {
    e.preventDefault();
    const email = $("lEmail").value.trim();
    if(!/^\S+@\S+\.\S+$/.test(email)){ $("lNote").textContent = "Digite um e-mail válido."; return; }
    $("lNote").textContent = "Enviando...";
    const {error} = await sb.auth.signInWithOtp({email, options:{emailRedirectTo: location.origin + location.pathname}});
    $("lNote").textContent = error ? "Não foi possível enviar o link agora. Tente de novo em alguns minutos." : "Pronto! Abra o link que enviamos para " + email + ".";
  });
  $("sair").addEventListener("click", async () => { await sb.auth.signOut(); location.reload(); });
}
async function abrirNoivos(){
  await carregarAdmin();
  $("login").hidden = admin; $("admBody").hidden = !admin; $("sair").hidden = !sessao;
  if(admin){ renderAdm(); status(""); }
  else $("admLead").textContent = sessao ? "Este e-mail não tem acesso à área dos noivos." : "Digite seu e-mail. Vamos mandar um link para você entrar.";
}

/* ===== Início da página ===== */
const render = {inicio:renderInicio, presentes:renderPresentes, confirmar:renderConfirmar}[PAGE];
({presentes:initPresentes, confirmar:initConfirmar, noivos:initNoivos}[PAGE] || (() => {}))();
if(render && !sb) render();
comum();
(async () => {
  await carregar();
  if(render) render();
  comum();
  if(PAGE === "noivos"){
    if(sb){
      const {data} = await sb.auth.getSession(); sessao = data.session;
      sb.auth.onAuthStateChange((ev, s) => { const antes = sessao?.user?.id; sessao = s; if(antes !== s?.user?.id) abrirNoivos(); });
    }
    abrirNoivos();
  }
})();
}
