/* ===== Utilidades ===== */
const $ = s => document.querySelector(s);
const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\u00a0/g, ' ');
const digits = s => s.replace(/\D/g, '');
const LS = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
let cart = LS.get('rp_cart', []);          // carrinho persistido
const saveCart = () => LS.set('rp_cart', cart);

/* ===== Cabeçalho / status ===== */
function initHero() {
  $('#nome').textContent = CONFIG.nome;
  $('#slogan').textContent = CONFIG.slogan;
  $('#endereco').textContent = CONFIG.endereco;
  $('#maps').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(CONFIG.endereco);
  $('#tempo').textContent = '🛵 Entrega: ' + CONFIG.tempoEstimado;
  const h = new Date().getHours(), open = h >= CONFIG.abre && h < CONFIG.fecha;
  const st = $('#status');
  st.className = 'pill ' + (open ? 'open' : 'closed');
  st.textContent = (open ? '● Aberto agora' : '● Fechado agora') + ` · ${CONFIG.abre}h às ${CONFIG.fecha}h`;
}

/* ===== Cardápio ===== */
function initMenu() {
  $('#cats').innerHTML = CATEGORIES.map(c => `<button data-cat="${c.id}"><b>${c.icone}</b><span>${c.nome}</span></button>`).join('');
  const feat = PRODUCTS.filter(p => p.tag && p.img && p.disponivel);
  $('#menu').innerHTML = (feat.length ? `<section id="destaques"><h2><span>⭐</span>Destaques</h2><div class="rail">${feat.map(card).join('')}</div></section>` : '') + CATEGORIES.map(c => {
    const list = PRODUCTS.filter(p => p.cat === c.id);
    if (!list.length) return '';
    return `<section id="cat-${c.id}"><h2><span>${c.icone}</span>${c.nome}<i>${list.length} ${list.length > 1 ? 'opções' : 'opção'}</i></h2><div class="grid">${list.map(card).join('')}</div></section>`;
  }).join('');
  // navegação por categorias (rola só a barra, sem brigar com a página)
  let lock = 0;
  const nav = $('#cats');
  const setActive = id => document.querySelectorAll('#cats button').forEach(b => {
    const on = b.dataset.cat === id; b.classList.toggle('on', on);
    if (on) nav.scrollTo({ left: b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
  });
  nav.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    lock = Date.now() + 900; setActive(b.dataset.cat); $('#cat-' + b.dataset.cat)?.scrollIntoView();
  };
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting && Date.now() > lock) setActive(en.target.id.slice(4));
  }), { rootMargin: '-30% 0px -60% 0px' });
  document.querySelectorAll('section[id^=cat-]').forEach(s => io.observe(s));
  $('#menu').onclick = e => {
    const c = e.target.closest('.card'); if (c && !c.classList.contains('off')) openProduct(+c.dataset.id);
  };
}
function card(p) {
  const thumb = p.img ? `<div class="thumb"><img src="${p.img}" alt="${p.nome}" loading="lazy">${p.tag && p.disponivel ? `<em class="tag">${p.tag}</em>` : ''}</div>` : '';
  return `<div class="card ${p.disponivel ? '' : 'off'} ${p.img ? '' : 'txt'}" data-id="${p.id}" role="button" tabindex="0">
    ${thumb}
    <div class="body"><h3>${p.nome}</h3><p>${p.desc}</p>
    <div class="foot"><span class="price">${brl(p.preco)}</span>
    ${p.disponivel ? '<button class="add" aria-label="Adicionar ' + p.nome + '">+</button>' : '<button class="add" disabled>Esgotado</button>'}</div></div></div>`;
}

/* ===== Modal genérico ===== */
function showModal(html) {
  $('#modal').innerHTML = html;
  $('#modal').classList.add('show'); $('#overlay').classList.add('show');
  document.body.style.overflow = 'hidden';
  $('#modal').scrollTop = 0;
}
function closeAll() {
  ['#modal', '#cart', '#overlay'].forEach(s => $(s).classList.remove('show', 'open'));
  document.body.style.overflow = '';
}
$('#overlay').onclick = closeAll;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
let tt;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ===== Modal do produto (personalização) ===== */
function openProduct(id) {
  const p = PRODUCTS.find(x => x.id === id);
  const sel = {}; let qty = 1;
  p.opcoes.forEach(g => { sel[g.id] = new Set(); if (g.tipo === 'unica') sel[g.id].add(0); });
  const unit = () => p.preco + p.opcoes.reduce((s, g) => s + [...sel[g.id]].reduce((a, i) => a + g.itens[i].preco, 0), 0);

  const isDrink = p.cat === 'bebidas';
  const groups = isDrink ? '' : p.opcoes.map(g => `<div class="grp" data-g="${g.id}"><h4>${g.titulo}<em>Opcional</em></h4>
    ${g.itens.map((it, i) => `<label class="opt"><span><input type="checkbox" name="g-${g.id}" value="${i}">${it.nome}</span>
    <span class="p">${it.preco ? '+ ' + brl(it.preco) : ''}</span></label>`).join('')}</div>`).join('');
  const drinkType = isDrink && p.tipoBebida ? `<div class="f"><label for="drinkType">Tipo / sabor *</label><input id="drinkType" type="text" maxlength="60" placeholder="Digite o tipo ou sabor desejado"><small class="field-hint">Informe o sabor desejado.</small></div>` : '';
  const foodNote = isDrink ? '' : `<div class="f"><label for="pnote">Observações</label><textarea id="pnote" placeholder="Ex: sem tomate, sem cebola..."></textarea></div>`;

  showModal(`<div class="mhead"><div><h2>${p.nome}</h2><p class="desc">${p.desc}</p></div><button class="x" data-close>✕</button></div>
    ${groups}
    ${drinkType}
    ${foodNote}
    <div class="mfoot"><div class="qty"><button data-q="-1">−</button><span id="pq">1</span><button data-q="1">+</button></div>
    <button class="btn gold" id="padd"></button></div>`);

  const upd = () => { $('#pq').textContent = qty; $('#padd').textContent = `Adicionar · ${brl(unit() * qty)}`; };
  upd();
  const m = $('#modal');
  m.onchange = e => {
    const inp = e.target, gEl = inp.closest('.grp'); if (!gEl) return;
    const g = p.opcoes.find(x => x.id === gEl.dataset.g), i = +inp.value;
    if (g.tipo === 'unica') sel[g.id] = new Set([i]);
    else if (inp.checked) {
      if (g.max && sel[g.id].size >= g.max) { inp.checked = false; toast(`Máximo de ${g.max} opções`); return; }
      sel[g.id].add(i);
    } else sel[g.id].delete(i);
    upd();
  };
  m.onclick = e => {
    if (e.target.closest('[data-close]')) return closeAll();
    const q = e.target.closest('[data-q]');
    if (q) { qty = Math.max(1, Math.min(20, qty + +q.dataset.q)); upd(); }
    if (e.target.id === 'padd') {
      const opts = isDrink
        ? (p.tipoBebida ? [{ t: 'Tipo / sabor', v: [$('#drinkType').value.trim()] }] : [])
        : p.opcoes.map(g => ({ t: g.titulo, v: [...sel[g.id]].map(i => g.itens[i].nome) })).filter(o => o.v.length);
      if (isDrink && p.tipoBebida && !$('#drinkType').value.trim()) {
        $('#drinkType').focus(); toast('Informe o tipo/sabor da bebida'); return;
      }
      const note = isDrink ? '' : $('#pnote').value.trim();
      addToCart({ id: p.id, nome: p.nome, unit: unit(), qty, opts, note });
      closeAll(); toast('✓ ' + p.nome + ' adicionado');
    }
  };
}

/* ===== Carrinho ===== */
function addToCart(it) {
  it.key = JSON.stringify([it.id, it.opts, it.note]);
  const ex = cart.find(c => c.key === it.key);
  ex ? ex.qty += it.qty : cart.push(it);
  renderCart();
}
const subtotal = () => cart.reduce((s, c) => s + c.unit * c.qty, 0);
const count = () => cart.reduce((s, c) => s + c.qty, 0);

function renderCart() {
  saveCart();
  const n = count(), sub = subtotal(), taxa = CONFIG.taxaEntrega;
  $('#cartItems').innerHTML = cart.length ? cart.map(c => `<div class="it" data-k='${c.key.replace(/'/g, '&#39;')}'>
    <div class="top"><span>${c.nome}</span><span>${brl(c.unit * c.qty)}</span></div>
    ${c.opts.map(o => `<small>${o.t}: ${o.v.join(', ')}</small>`).join('')}
    ${c.note ? `<small>Obs: ${c.note}</small>` : ''}
    <div class="row"><div class="qty"><button data-a="-">−</button><span>${c.qty}</span><button data-a="+">+</button></div>
    <span><button class="edit" data-a="note">Obs.</button><button class="rm" data-a="rm">Remover</button></span></div></div>`).join('')
    : '<p class="empty">Sua sacola está vazia.<br>Escolha algo no cardápio 😋</p>';
  $('#sum').innerHTML = cart.length ? `<div><span>Subtotal</span><span>${brl(sub)}</span></div>
    <div><span>Entrega</span><span>${taxa == null ? 'a confirmar' : brl(taxa)}</span></div>
    <div class="tot"><span>Total</span><span>${brl(sub + (taxa || 0))}</span></div>` : '';
  $('#checkoutBtn').disabled = $('#clearBtn').hidden = !cart.length;
  const bar = $('#bar'); bar.hidden = !n;
  bar.innerHTML = `<span>Ver sacola</span><span>${n} ${n > 1 ? 'itens' : 'item'}</span><span>${brl(sub)}</span>`;
}
$('#cartItems').onclick = e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const key = b.closest('.it').dataset.k, c = cart.find(x => x.key === key), a = b.dataset.a;
  if (a === '+') c.qty++;
  else if (a === '-') c.qty > 1 ? c.qty-- : cart = cart.filter(x => x !== c);
  else if (a === 'rm') cart = cart.filter(x => x !== c);
  else if (a === 'note') return editNote(c);
  renderCart();
};
function editNote(c) {
  closeAll();
  showModal(`<div class="mhead"><h2>Observação</h2><button class="x" data-close>✕</button></div>
    <div class="f"><label>${c.nome}</label><textarea id="nt">${c.note}</textarea></div>
    <button class="btn gold block" id="nsave">Salvar</button>`);
  $('#modal').onclick = e => {
    if (e.target.closest('[data-close]')) return closeAll();
    if (e.target.id === 'nsave') {
      c.note = $('#nt').value.trim(); c.key = JSON.stringify([c.id, c.opts, c.note]);
      renderCart(); closeAll(); toast('Observação salva');
    }
  };
}
$('#clearBtn').onclick = () => { if (confirm('Limpar toda a sacola?')) { cart = []; renderCart(); toast('Sacola limpa'); } };
$('#bar').onclick = () => { $('#cart').classList.add('open'); $('#overlay').classList.add('show'); document.body.style.overflow = 'hidden'; };
document.querySelector('[data-close=cart]').onclick = closeAll;

/* ===== Checkout ===== */
function openCheckout() {
  if (!cart.length) return;
  const sv = LS.get('rp_cliente', {});
  let tipo = 'Entrega';
  closeAll();
  showModal(`<div class="mhead"><h2>Finalizar pedido</h2><button class="x" data-close>✕</button></div>
    <div class="f"><label>Seu nome *</label><input id="fn" value="${sv.nome || ''}" autocomplete="name"><span class="err">Informe seu nome</span></div>
    <div class="f"><label>Telefone (WhatsApp) *</label><input id="ft" inputmode="tel" placeholder="(41) 99999-9999" value="${sv.tel || ''}" autocomplete="tel"><span class="err">Informe um telefone válido com DDD</span></div>
    <div class="seg" id="seg"><button class="on" data-t="Entrega">🛵 Entrega</button><button data-t="Retirada">🏪 Retirada</button></div>
    <div id="addr">
      <div class="f"><label>Rua *</label><input id="fr" value="${sv.rua || ''}" autocomplete="street-address"><span class="err">Informe a rua</span></div>
      <div class="two"><div class="f"><label>Número *</label><input id="fnum" inputmode="numeric" value="${sv.num || ''}"><span class="err">Informe o número</span></div>
      <div class="f"><label>Bairro *</label><input id="fb" value="${sv.bairro || ''}"><span class="err">Informe o bairro</span></div></div>
      <div class="f"><label>Complemento / referência</label><input id="fc" value="${sv.comp || ''}"></div>
    </div>
    <div class="f"><label>Forma de pagamento *</label><select id="fp"><option value="">Selecione…</option><option>Pix</option><option>Cartão (na entrega/retirada)</option><option>Dinheiro</option></select><span class="err">Escolha a forma de pagamento</span></div>
    <div class="f" id="troco" hidden><label>Troco para quanto?</label><input id="ftr" inputmode="decimal" placeholder="Ex: 100"></div>
    <div class="f"><label>Observações gerais</label><textarea id="fo"></textarea></div>
    <div class="sum" id="csum"></div>
    <button class="btn gold block" id="send">Enviar pedido pelo WhatsApp</button>`);

  const taxa = () => tipo === 'Entrega' ? CONFIG.taxaEntrega : 0;
  const sumUpd = () => {
    const t = taxa(), sub = subtotal();
    $('#csum').innerHTML = `<div><span>Subtotal</span><span>${brl(sub)}</span></div>
      <div><span>${tipo}</span><span>${t == null ? 'a confirmar' : brl(t)}</span></div>
      <div class="tot"><span>Total</span><span>${brl(sub + (t || 0))}</span></div>`;
  };
  sumUpd();
  const m = $('#modal');
  m.oninput = e => {
    if (e.target.id === 'ft') {   // máscara de telefone
      const d = digits(e.target.value).slice(0, 11);
      e.target.value = d.length > 10 ? d.replace(/(\d\d)(\d{5})(\d{4})/, '($1) $2-$3') : d.length > 2 ? d.replace(/(\d\d)(\d{4})(\d{0,4})/, '($1) $2-$3').replace(/-$/, '') : d;
    }
    e.target.closest('.f')?.classList.remove('bad');
  };
  m.onchange = e => { if (e.target.id === 'fp') $('#troco').hidden = e.target.value !== 'Dinheiro'; };
  m.onclick = e => {
    if (e.target.closest('[data-close]')) return closeAll();
    const t = e.target.closest('[data-t]');
    if (t) {
      tipo = t.dataset.t;
      document.querySelectorAll('#seg button').forEach(b => b.classList.toggle('on', b === t));
      $('#addr').hidden = tipo !== 'Entrega'; sumUpd();
    }
    if (e.target.id === 'send') submit(tipo, taxa());
  };
}
$('#checkoutBtn').onclick = openCheckout;

function submit(tipo, taxa) {
  const v = id => $('#' + id).value.trim();
  const need = [['fn', v('fn').length > 1], ['ft', digits(v('ft')).length >= 10], ['fp', !!v('fp')]];
  if (tipo === 'Entrega') need.push(['fr', !!v('fr')], ['fnum', !!v('fnum')], ['fb', !!v('fb')]);
  let first = null;
  need.forEach(([id, ok]) => { if (!ok) { $('#' + id).closest('.f').classList.add('bad'); first = first || $('#' + id); } });
  if (first) { first.focus(); return toast('Preencha os campos obrigatórios'); }

  LS.set('rp_cliente', { nome: v('fn'), tel: v('ft'), rua: v('fr'), num: v('fnum'), bairro: v('fb'), comp: v('fc') });
  const sub = subtotal(), total = sub + (taxa || 0);
  let msg = `Olá! Gostaria de fazer um pedido.\n\n*DADOS DO CLIENTE*\nNome: ${v('fn')}\nTelefone: ${v('ft')}\nTipo: ${tipo}\n`;
  if (tipo === 'Entrega') {
    msg += `Endereço: ${v('fr')}, ${v('fnum')}\nBairro: ${v('fb')}\n`;
    if (v('fc')) msg += `Complemento: ${v('fc')}\n`;
  }
  msg += `\n*MEU PEDIDO*\n\n` + cart.map(c =>
    `${c.qty}x ${c.nome}\n` + c.opts.map(o => `${o.t}: ${o.v.join(', ')}\n`).join('') +
    (c.note ? `Observação: ${c.note}\n` : '') + `Valor: ${brl(c.unit * c.qty)}\n`).join('\n');
  msg += `\n*RESUMO*\nSubtotal: ${brl(sub)}\n`;
  msg += tipo === 'Entrega' ? `Entrega: ${taxa == null ? 'a confirmar' : brl(taxa)}\n` : `Retirada no local\n`;
  msg += `*TOTAL: ${brl(total)}${taxa == null && tipo === 'Entrega' ? ' + entrega' : ''}*\n\nPagamento: ${v('fp')}`;
  if (v('fp') === 'Dinheiro' && v('ftr')) msg += `\nTroco para: R$ ${v('ftr')}`;
  if (v('fo')) msg += `\nObservações: ${v('fo')}`;

  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
  cart = []; renderCart(); closeAll();
  toast('Pedido pronto! Confirme o envio no WhatsApp');
}

/* ===== Início ===== */
initHero(); initMenu(); renderCart();
