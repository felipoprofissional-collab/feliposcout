/* Felipo | Performance Analysis — portfólio profissional
   Dados: banco do artifact (claude.use('db')) quando publicado; localStorage quando aberto como arquivo local. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => /^https:\/\/[^\s<>"']+$/i.test(String(u || '').trim()) ? String(u).trim() : '';
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const lines = t => String(t || '').split('\n').map(s => s.trim()).filter(Boolean);
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fmtMonth = s => { if (!s) return ''; const m = String(s).match(/^(\d{4})-(\d{2})/); return m ? MESES[+m[2] - 1] + '/' + m[1] : String(s); };
const fmtDate = s => { if (!s) return ''; const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '/' + m[2] + '/' + m[1] : fmtMonth(s); };
const todayStr = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
const digits = s => String(s || '').replace(/\D/g, '');
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

/* ---------- catálogos ---------- */
const VIEWS = [
  ['home', 'Início'], ['sobre', 'Sobre'], ['portfolio', 'Portfólio'], ['servicos', 'Serviços'],
  ['experiencia', 'Experiência'], ['contato', 'Contato']
];
const TYPES = { scout: 'Relatório de scout', individual: 'Análise individual', coletiva: 'Análise coletiva', partida: 'Estudo de partida', adversario: 'Análise de adversário', outro: 'Outro' };
const SPORTS = { futebol: 'Futebol', futsal: 'Futsal', ambos: 'Futebol e futsal' };
const EDU_KINDS = { graduacao: 'Graduação', curso: 'Cursos', certificacao: 'Certificações', qualificacao: 'Qualificações', outro: 'Outras formações' };
const EDU_STATUS = { andamento: 'Em andamento', concluido: 'Concluído', trancado: 'Trancado', previsto: 'Previsto' };
const EXP_KINDS = { projeto: 'Projeto', pratica: 'Experiência prática', estagio: 'Estágio', voluntario: 'Trabalho voluntário', trabalho: 'Trabalho realizado', outro: 'Outro' };
const ICONS = {
  quantitativa: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  qualitativa: '<circle cx="12" cy="12" r="3"/><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/>',
  individual: '<circle cx="12" cy="7" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  coletiva: '<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M7 7l10 0M6 8l5 8M18 8l-5 8"/>',
  adversario: '<path d="M3 12h13M12 7l5 5-5 5"/><path d="M20 4v16"/>',
  outro: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 12h8M12 8v8"/>'
};
const DEF_SERVICES = [
  { id: 'def-quanti', kind: 'quantitativa', title: 'Análise quantitativa', sport: 'ambos', desc: 'Coleta e organização de indicadores técnicos e táticos da partida ou do período, com leitura dos números no contexto do jogo.', deliverables: 'Indicadores definidos com a comissão\nTabelas e gráficos comparativos\nRelatório em PDF' },
  { id: 'def-quali', kind: 'qualitativa', title: 'Análise qualitativa', sport: 'ambos', desc: 'Leitura dos comportamentos táticos por fases e momentos do jogo, a partir do vídeo e do modelo de jogo da equipe.', deliverables: 'Análise por momentos do jogo\nRecortes de vídeo comentados\nRelatório em PDF' },
  { id: 'def-indiv', kind: 'individual', title: 'Análise individual', sport: 'ambos', desc: 'Acompanhamento do desempenho de um atleta: ações, tomada de decisão e pontos de evolução na função.', deliverables: 'Mapa de ações do atleta\nPontos fortes e de evolução\nVídeo individual e relatório' },
  { id: 'def-colet', kind: 'coletiva', title: 'Análise coletiva', sport: 'ambos', desc: 'Organização da equipe com e sem bola, transições e bolas paradas, relacionada aos princípios do modelo de jogo.', deliverables: 'Comportamentos coletivos por momento\nPadrões recorrentes\nApresentação para a comissão' },
  { id: 'def-adv', kind: 'adversario', title: 'Análise de adversários', sport: 'ambos', desc: 'Estudo do próximo adversário para a preparação da semana: estrutura, padrões, atletas-chave e bolas paradas.', deliverables: 'Relatório pré-jogo\nVídeo de padrões do adversário\nPontos de atenção para a estratégia' }
];
const DEF_PROFILE = { name: 'Felipo', headline: 'Análise de desempenho no futebol e no futsal', positioning: '', availability: '', city: '', about: '', objectives: '', focus: '', tools: '', email: '', whatsapp: '', instagram: '', linkedin: '', otherLink: '', photoId: '' };

/* ---------- estado ---------- */
const st = {
  mode: 'loading', db: null, user: null, assets: null, uid: null, canEdit: false, edit: false,
  sport: 'all', type: 'all', q: '',
  profile: { ...DEF_PROFILE }, works: [], services: null, edu: [], exp: [], leads: [], loaded: false
};
try { st.sport = localStorage.getItem('fpa_sport') || 'all'; } catch (e) { }
try { st.edit = sessionStorage.getItem('fpa_edit') === '1'; } catch (e) { }

/* ---------- armazenamento ---------- */
const LKEY = 'fpa_local_v1';
const local = {
  load() { try { return JSON.parse(localStorage.getItem(LKEY)) || {}; } catch (e) { return {}; } },
  save(o) { try { localStorage.setItem(LKEY, JSON.stringify(o)); } catch (e) { throw Object.assign(new Error('Armazenamento local cheio'), { code: 'local_full' }); } }
};
const Store = {
  async getDoc(path) {
    if (st.db) { const s = await st.db.doc(path).get(); return s.exists ? { ...s.data() } : null; }
    return local.load()[path] || null;
  },
  async setDoc(path, data) {
    if (st.db) return st.db.doc(path).set(data);
    const o = local.load(); o[path] = data; local.save(o);
  },
  async list(col) {
    if (st.db) { const s = await st.db.collection(col).get(); return s.docs.map(d => ({ ...d.data(), id: d.id })); }
    return Object.entries(local.load()).filter(([k]) => k.startsWith(col + '/') && k.split('/').length === 2).map(([k, v]) => ({ ...v, id: k.split('/')[1] }));
  },
  put(col, id, data) { const c = { ...data }; delete c.id; return this.setDoc(col + '/' + id, c); },
  async del(col, id) {
    if (st.db) return st.db.doc(col + '/' + id).delete();
    const o = local.load(); delete o[col + '/' + id]; local.save(o);
  },
  async upload(file) {
    if (st.assets) { const r = await st.assets.upload(file); return r.id; }
    if (st.db) throw Object.assign(new Error('Envio de arquivos indisponível nesta visualização.'), { code: 'noassets' });
    if (file.size > 3.5e6) throw Object.assign(new Error('No modo local, use arquivos de até 3,5 MB.'), { code: 'local_big' });
    const url = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(file); });
    const id = 'local_' + newId(); const o = local.load(); o['_files/' + id] = url; local.save(o); return id;
  },
  url(id) {
    if (!id) return '';
    if (String(id).startsWith('local_')) return local.load()['_files/' + id] || '';
    if (st.mode === 'public') return (st.files && st.files[id]) || '';
    return '/_blob/' + encodeURIComponent(id);
  }
};
const errMsg = e => {
  const c = e && e.code;
  if (c === 'invalid_argument' || c === 'permission_denied') return 'Sem permissão para gravar aqui.';
  if (c === 'quota_exceeded') return 'Limite de armazenamento atingido.';
  if (c === 'resource_exhausted') return 'Muitas gravações seguidas. Aguarde alguns segundos.';
  if (c === 'unsupported_type') return e.message;
  return (e && e.message) || 'Não foi possível concluir agora. Tente novamente.';
};

/* ---------- utilidades de interface ---------- */
let toastT;
function toast(msg, bad) {
  let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.classList.toggle('err', !!bad); t.classList.remove('hide');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hide'), 3800);
}
let modalKey;
function closeModal() { $('#modalRoot').innerHTML = ''; document.removeEventListener('keydown', modalKey); document.body.style.overflow = ''; }
function openModal(title, inner, { wide } = {}) {
  closeModal();
  $('#modalRoot').innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="dlg ${wide ? 'wide' : ''}"><header><h3>${esc(title)}</h3><button class="icon-btn" type="button" data-close aria-label="Fechar">✕</button></header>${inner}</div></div>`;
  const m = $('#modalRoot .modal');
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) closeModal(); });
  modalKey = e => { if (e.key === 'Escape') closeModal(); };
  document.addEventListener('keydown', modalKey);
  document.body.style.overflow = 'hidden';
  const f = m.querySelector('input,select,textarea'); if (f && matchMedia('(min-width:700px)').matches) f.focus();
  return m.querySelector('.dlg');
}
function ask(text, okLabel = 'Excluir') {
  return new Promise(res => {
    const d = openModal('Confirmar', `<p>${esc(text)}</p><div class="formfoot"><button class="btn" type="button" data-close>Cancelar</button><button class="btn pri" type="button" id="okBtn">${esc(okLabel)}</button></div>`);
    let done = false;
    d.querySelector('#okBtn').onclick = () => { done = true; closeModal(); res(true); };
    const obs = new MutationObserver(() => { if (!$('#modalRoot .modal')) { obs.disconnect(); if (!done) res(false); } });
    obs.observe($('#modalRoot'), { childList: true });
  });
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast('Copiado.'); }
  catch (e) { toast('Não foi possível copiar automaticamente. Selecione o texto e copie.', true); }
}

/* ---------- formulários genéricos ---------- */
function field(f, v) {
  const val = v ?? f.def ?? '';
  const cls = 'f' + (f.full ? ' full' : '');
  const hint = f.hint ? `<span class="hint">${esc(f.hint)}</span>` : '';
  const req = f.req ? ' required' : '';
  if (f.t === 'textarea') return `<label class="${cls}">${esc(f.l)}${f.req ? ' *' : ''}<textarea class="i" name="${f.k}" placeholder="${esc(f.ph || '')}"${req}>${esc(val)}</textarea>${hint}</label>`;
  if (f.t === 'select') return `<label class="${cls}">${esc(f.l)}<select class="i" name="${f.k}">${Object.entries(f.opts).map(([k, l]) => `<option value="${esc(k)}"${k === val ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>${hint}</label>`;
  if (f.t === 'check') return `<label class="check ${f.full ? 'full' : ''}" style="grid-column:1/-1"><input type="checkbox" name="${f.k}"${val ? ' checked' : ''}> ${esc(f.l)}</label>`;
  if (f.t === 'file') {
    const cur = v ? `<span class="badge g">Arquivo anexado${f.nameKey ? '' : ''}</span><label class="check" style="min-height:0"><input type="checkbox" name="${f.k}__rm"> remover</label>` : '<span>Nenhum arquivo</span>';
    return `<div class="f ${f.full ? 'full' : ''}" style="grid-column:1/-1"><span class="f" style="margin-bottom:6px">${esc(f.l)}</span><div class="filebox">${cur}<input type="file" name="${f.k}" accept="${f.accept || '*/*'}"></div>${hint}</div>`;
  }
  return `<label class="${cls}">${esc(f.l)}${f.req ? ' *' : ''}<input class="i" type="${f.t || 'text'}" name="${f.k}" value="${esc(val)}" placeholder="${esc(f.ph || '')}"${req}${f.t === 'url' ? ' inputmode="url"' : ''}>${hint}</label>`;
}
function formHtml(fields, data, extra = '') {
  return `<form id="mform" novalidate><div class="grid2">${fields.map(f => field(f, data[f.k])).join('')}</div>${extra}<div class="formfoot">${data.id ? '<button class="btn danger" type="button" id="delBtn">Excluir</button>' : ''}<span style="flex:1"></span><button class="btn" type="button" data-close>Cancelar</button><button class="btn pri" type="submit">Salvar</button></div></form>`;
}
async function readForm(form, fields, prev) {
  const fd = new FormData(form), out = {};
  for (const f of fields) {
    if (f.t === 'check') out[f.k] = fd.get(f.k) === 'on';
    else if (f.t === 'file') {
      const file = fd.get(f.k);
      if (file && file.size) {
        if (f.accept && !f.accept.split(',').some(a => { a = a.trim(); return a.endsWith('/*') ? file.type.startsWith(a.slice(0, -1)) : file.type === a; })) throw new Error(`Formato não aceito em "${f.l}".`);
        toast('Enviando arquivo…');
        out[f.k] = await Store.upload(file);
        if (f.nameKey) out[f.nameKey] = file.name;
      } else if (fd.get(f.k + '__rm') === 'on') { out[f.k] = ''; if (f.nameKey) out[f.nameKey] = ''; }
      else { out[f.k] = prev[f.k] || ''; if (f.nameKey) out[f.nameKey] = prev[f.nameKey] || ''; }
    } else out[f.k] = String(fd.get(f.k) ?? '').trim();
    if (f.t === 'url' && out[f.k] && !safeUrl(out[f.k])) throw new Error(`"${f.l}" precisa começar com https://`);
    if (f.req && !out[f.k]) throw new Error(`Preencha "${f.l}".`);
  }
  return out;
}
function editDialog({ title, fields, data = {}, col, onSave, onDelete, wide, extra, validate }) {
  const d = openModal(title, formHtml(fields, data, extra || ''), { wide });
  const form = d.querySelector('#mform');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('[type=submit]'); btn.disabled = true;
    try {
      const vals = await readForm(form, fields, data);
      if (validate) validate(vals, form);
      const rec = { ...data, ...vals, updatedAt: new Date().toISOString() };
      if (!rec.createdAt) rec.createdAt = rec.updatedAt;
      const id = data.id || newId();
      if (onSave) await onSave(rec, id); else await Store.put(col, id, rec);
      closeModal(); toast('Salvo.'); await reload();
    } catch (err) { toast(errMsg(err), true); btn.disabled = false; }
  });
  const del = d.querySelector('#delBtn');
  if (del) del.onclick = async () => {
    if (!(await ask('Excluir este item? Esta ação não pode ser desfeita.'))) return;
    try { if (onDelete) await onDelete(data.id); else await Store.del(col, data.id); toast('Excluído.'); await reload(); }
    catch (err) { toast(errMsg(err), true); }
  };
  return d;
}

/* ---------- ilustrações (campo e quadra) ---------- */
function pitchLines(sport, W, H) {
  const s = 'fill="none" stroke="rgba(255,255,255,.2)" stroke-width="2"';
  if (sport === 'futsal') {
    const k = W / 40, cy = H / 2, r6 = 6 * k, post = 1.5 * k;
    const area = x0 => { const dir = x0 === 0 ? 1 : -1; return `<path ${s} d="M${x0},${cy - post - r6} A${r6},${r6} 0 0 ${dir > 0 ? 1 : 0} ${x0 + dir * r6},${cy - post} L${x0 + dir * r6},${cy + post} A${r6},${r6} 0 0 ${dir > 0 ? 1 : 0} ${x0},${cy + post + r6}"/><circle cx="${x0 + dir * 6 * k}" cy="${cy}" r="3" fill="rgba(255,255,255,.3)"/><circle cx="${x0 + dir * 10 * k}" cy="${cy}" r="3" fill="rgba(255,255,255,.3)"/>`; };
    return `<rect x="0" y="0" width="${W}" height="${H}" ${s}/><line x1="${W / 2}" y1="0" x2="${W / 2}" y2="${H}" ${s}/><circle cx="${W / 2}" cy="${cy}" r="${3 * k}" ${s}/>${area(0)}${area(W)}`;
  }
  const k = W / 105, cy = H / 2;
  const box = (x0, dir) => {
    const pa = 16.5 * k, pw = 40.3 * k, ga = 5.5 * k, gw = 18.3 * k, ps = 11 * k;
    const x = dir > 0 ? x0 : x0 - pa, gx = dir > 0 ? x0 : x0 - ga;
    return `<rect x="${x}" y="${cy - pw / 2}" width="${pa}" height="${pw}" ${s}/><rect x="${gx}" y="${cy - gw / 2}" width="${ga}" height="${gw}" ${s}/><circle cx="${x0 + dir * ps}" cy="${cy}" r="3" fill="rgba(255,255,255,.3)"/><path ${s} d="M${x0 + dir * pa},${cy - 7.3 * k} A${9.15 * k},${9.15 * k} 0 0 ${dir > 0 ? 1 : 0} ${x0 + dir * pa},${cy + 7.3 * k}"/>`;
  };
  return `<rect x="0" y="0" width="${W}" height="${H}" ${s}/><line x1="${W / 2}" y1="0" x2="${W / 2}" y2="${H}" ${s}/><circle cx="${W / 2}" cy="${cy}" r="${9.15 * k}" ${s}/><circle cx="${W / 2}" cy="${cy}" r="3" fill="rgba(255,255,255,.3)"/>${box(0, 1)}${box(W, -1)}`;
}
function heroSvg(sport) {
  const fs = sport === 'futsal', W = fs ? 1000 : 1050, H = fs ? 500 : 680, pad = 50;
  const N = fs
    ? [[.06, .5], [.28, .22], [.3, .8], [.55, .45], [.82, .5]]
    : [[.05, .5], [.2, .2], [.18, .5], [.2, .8], [.4, .35], [.42, .65], [.6, .15], [.62, .5], [.64, .85], [.82, .4], [.84, .62]];
  const E = fs ? [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [1, 2]] : [[0, 2], [1, 2], [2, 3], [1, 4], [2, 4], [2, 5], [3, 5], [4, 5], [4, 6], [4, 7], [5, 7], [5, 8], [7, 9], [7, 10], [6, 9], [8, 10]];
  const P = N.map(([x, y]) => [x * W, y * H]);
  const zones = [1, 2].map(i => `<line x1="${W * i / 3}" y1="0" x2="${W * i / 3}" y2="${H}" stroke="rgba(47,224,124,.14)" stroke-dasharray="6 10"/>`).join('') +
    [1, 2, 3, 4].map(i => `<line x1="0" y1="${H * i / 5}" x2="${W}" y2="${H * i / 5}" stroke="rgba(47,224,124,.09)" stroke-dasharray="6 10"/>`).join('');
  const heat = (fs ? [[.55, .45, 150], [.3, .78, 110]] : [[.62, .5, 170], [.42, .35, 130], [.84, .62, 110]]).map(([x, y, r]) => `<circle cx="${x * W}" cy="${y * H}" r="${r}" fill="url(#hg)"/>`).join('');
  const links = E.map(([a, b], i) => `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="rgba(47,224,124,${.25 + (i % 4) * .1})" stroke-width="${2 + (i % 3) * 1.5}" stroke-linecap="round"/>`).join('');
  const nodes = P.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${fs ? 16 : 14}" fill="#0d1411" stroke="#2fe07c" stroke-width="3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-family="Inter,sans-serif" font-weight="700" fill="#e9fff2">${i + 1}</text>`).join('');
  const a = fs ? [P[1], P[4]] : [P[5], P[9]];
  const arrow = `<path class="flow" d="M${a[0][0]},${a[0][1]} Q${(a[0][0] + a[1][0]) / 2},${Math.min(a[0][1], a[1][1]) - 120} ${a[1][0] - 20},${a[1][1]}" fill="none" stroke="#e9fff2" stroke-width="3" stroke-dasharray="10 10" marker-end="url(#ar)"/>`;
  return `<svg viewBox="${-pad} ${-pad} ${W + pad * 2} ${H + pad * 2}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
<defs><radialGradient id="hg"><stop offset="0" stop-color="#2fe07c" stop-opacity=".38"/><stop offset="1" stop-color="#2fe07c" stop-opacity="0"/></radialGradient>
<marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#e9fff2"/></marker>
<style>.flow{animation:dash 1.6s linear infinite}@keyframes dash{to{stroke-dashoffset:-40}}@media(prefers-reduced-motion:reduce){.flow{animation:none}}</style></defs>
${zones}${pitchLines(sport, W, H)}${heat}${links}${arrow}${nodes}</svg>`;
}
function coverSvg(w, uid) {
  const sport = w.sport === 'futsal' ? 'futsal' : 'futebol', W = sport === 'futsal' ? 1000 : 1050, H = sport === 'futsal' ? 500 : 680;
  const r = rng(hash(w.id || w.title || 'x')), g = 'g' + uid;
  let m = '';
  if (w.type === 'individual' || w.type === 'scout') {
    const cx = (.3 + r() * .5) * W, cy = (.2 + r() * .6) * H;
    for (let i = 0; i < 6; i++) m += `<circle cx="${cx + (r() - .5) * 300}" cy="${cy + (r() - .5) * 220}" r="${80 + r() * 90}" fill="url(#${g})"/>`;
    if (w.type === 'scout') m += `<circle cx="${cx}" cy="${cy}" r="22" fill="#0d1411" stroke="#2fe07c" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="48" fill="none" stroke="#2fe07c" stroke-opacity=".5" stroke-width="3" stroke-dasharray="8 8"/>`;
  } else if (w.type === 'coletiva') {
    const P = Array.from({ length: 9 }, () => [(.1 + r() * .8) * W, (.12 + r() * .76) * H]);
    P.forEach((p, i) => P.slice(i + 1).forEach(q => { if (Math.hypot(p[0] - q[0], p[1] - q[1]) < W * .33) m += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#2fe07c" stroke-opacity="${.3 + r() * .5}" stroke-width="${3 + r() * 6}"/>`; }));
    m += P.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="16" fill="#0d1411" stroke="#2fe07c" stroke-width="4"/>`).join('');
  } else if (w.type === 'adversario') {
    for (let i = 0; i < 4; i++) { const y = (.15 + r() * .7) * H, x = (.2 + r() * .3) * W; m += `<path d="M${x},${y} Q${x + 200},${y - 120 + r() * 240} ${x + 380 + r() * 120},${(.2 + r() * .6) * H}" fill="none" stroke="${i ? '#2fe07c' : '#e9fff2'}" stroke-opacity="${i ? .55 : .9}" stroke-width="6" stroke-linecap="round" marker-end="url(#a${uid})"/>`; }
  } else if (w.type === 'partida') {
    const n = 18, bw = W / n;
    for (let i = 0; i < n; i++) { const v = (r() - .45) * H * .55; m += `<rect x="${i * bw + 6}" y="${v > 0 ? H / 2 - v : H / 2}" width="${bw - 12}" height="${Math.abs(v)}" fill="${v > 0 ? '#2fe07c' : '#5d6a64'}" opacity=".8" rx="4"/>`; }
    m += `<line x1="0" y1="${H / 2}" x2="${W}" y2="${H / 2}" stroke="#e9fff2" stroke-opacity=".5" stroke-width="2"/>`;
  } else {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m += `<rect x="${i * W / 3 + 8}" y="${j * H / 3 + 8}" width="${W / 3 - 16}" height="${H / 3 - 16}" fill="#2fe07c" opacity="${(r() * .35).toFixed(2)}" rx="10"/>`;
  }
  return `<svg viewBox="-40 -40 ${W + 80} ${H + 80}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="${g}"><stop offset="0" stop-color="#2fe07c" stop-opacity=".45"/><stop offset="1" stop-color="#2fe07c" stop-opacity="0"/></radialGradient><marker id="a${uid}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#2fe07c"/></marker></defs><rect x="-40" y="-40" width="${W + 80}" height="${H + 80}" fill="#0f1713"/>${pitchLines(sport, W, H)}${m}</svg>`;
}

/* ---------- filtros ---------- */
const sportOk = s => st.sport === 'all' || !s || s === 'ambos' || s === st.sport;
const visibleWorks = () => st.works.filter(w => (st.edit || !w.draft));
const services = () => st.services && st.services.length ? st.services : DEF_SERVICES.map(s => ({ ...s, _def: true }));

/* ---------- renderização ---------- */
function renderNav() {
  const cur = currentView();
  const html = VIEWS.map(([k, l]) => `<a href="#${k}"${k === cur ? ' aria-current="page"' : ''}>${esc(l)}</a>`).join('');
  $$('nav.tabs').forEach(n => n.innerHTML = html);
  $$('.seg [data-sport]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sport === st.sport)));
  $('#editToggle').classList.toggle('hide', !st.canEdit);
  $('#editToggle').setAttribute('aria-pressed', String(st.edit));
  $('#editBar').classList.toggle('hide', !st.edit);
  $$('.owner').forEach(el => el.classList.toggle('hide', !st.edit));
  $('#editBarTxt').textContent = st.mode === 'local' ? 'Modo edição (local): os dados ficam só neste navegador.' : 'Modo edição ativo: os visitantes não veem estes controles.';
}
function renderHome() {
  const p = st.profile;
  const short = String(p.name || 'Felipo').split('|')[0].trim() || 'Felipo';
  $('#brandName').textContent = short.toUpperCase();
  $('#footName').textContent = short + ' | Performance Analysis';
  $('#hName').firstChild.textContent = p.name || 'Felipo';
  $('#hHeadline').textContent = p.headline || DEF_PROFILE.headline;
  $('#hAvail').textContent = p.availability || 'Análise de desempenho · Futebol e Futsal';
  $('#hPos').textContent = p.positioning || 'Scout, estudos de partida e análise de adversários para apoiar as decisões da comissão técnica.';
  $('#heroPitch').innerHTML = heroSvg(st.sport === 'futsal' ? 'futsal' : 'futebol') + `<span class="cap">Ilustração · ${st.sport === 'futsal' ? 'quadra de futsal' : 'campo de futebol'}, rede de passes e zonas</span>`;
  const nW = visibleWorks().filter(w => sportOk(w.sport)).length, nS = services().filter(s => sportOk(s.sport)).length;
  const sc = [
    ['sobre', 'Sobre', 'Trajetória, objetivos e apresentação.', ''],
    ['portfolio', 'Portfólio', 'Relatórios, análises e estudos em PDF.', nW ? nW + (nW > 1 ? ' trabalhos' : ' trabalho') : ''],
    ['servicos', 'Serviços', 'Quantitativa, qualitativa, individual, coletiva e adversários.', nS ? nS + ' modalidades' : ''],
    ['experiencia', 'Experiência', 'Projetos e trabalhos práticos.', st.exp.length ? st.exp.length + (st.exp.length > 1 ? ' registros' : ' registro') : ''],
    ['contato', 'Contato', 'Formulário de interesse e canais diretos.', '']
  ];
  $('#shortcuts').innerHTML = sc.map(([k, t, d, n]) => `<a class="sc" href="#${k}"><span class="n">${esc(n || ' ')}</span><h3>${esc(t)}</h3><p>${esc(d)}</p><span class="arrow" aria-hidden="true">→</span></a>`).join('');
  const feat = visibleWorks().filter(w => w.featured && sportOk(w.sport)).sort(byDateDesc).slice(0, 3);
  $('#featBand').classList.toggle('hide', !feat.length && !st.edit);
  $('#featured').innerHTML = feat.length ? feat.map((w, i) => workCard(w, 'f' + i)).join('') : `<div class="empty" style="grid-column:1/-1"><b>Nenhum destaque ainda</b>Marque "Destacar na página inicial" ao adicionar ou editar um trabalho.</div>`;
}
function renderAbout() {
  const p = st.profile;
  const photo = p.photoId ? Store.url(p.photoId) : '';
  $('#photo').innerHTML = photo ? `<img src="${esc(photo)}" alt="Foto de ${esc(p.name || 'Felipo')}">` : `<span class="mono">${esc((p.name || 'F')[0])}</span>`;
  const t = $('#aboutTxt');
  if (p.about) t.textContent = p.about;
  else t.innerHTML = st.edit ? `<div class="owner-note">Escreva aqui sua trajetória e apresentação pessoal em "Editar esta seção". Nada é preenchido automaticamente.</div>` : `<p class="mut">Apresentação em atualização.</p>`;
  const blocks = [['Objetivos', lines(p.objectives)], ['Áreas de foco', lines(p.focus)], ['Ferramentas', lines(p.tools)], ['Localização', p.city ? [p.city] : []]].filter(([, l]) => l.length);
  $('#facts').innerHTML = blocks.map(([h, l]) => `<div class="card"><h4>${esc(h)}</h4><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('') +
    (st.edit && blocks.length < 4 ? `<div class="owner-note" style="margin:0">Objetivos, áreas de foco, ferramentas e localização aparecem aqui quando preenchidos no perfil.</div>` : '');
}
const byDateDesc = (a, b) => String(b.date || b.createdAt || '').localeCompare(String(a.date || a.createdAt || ''));
function workCard(w, uid) {
  const cover = w.coverId ? `<img src="${esc(Store.url(w.coverId))}" alt="" loading="lazy">` : coverSvg(w, uid);
  const meta = [fmtDate(w.date), w.team, w.competition].filter(Boolean).map(esc).join(' · ');
  return `<article class="work" data-id="${esc(w.id)}">
<button class="cover" type="button" data-open="${esc(w.id)}" aria-label="Abrir ${esc(w.title)}">${cover}<span class="tags"><span class="badge g">${esc(TYPES[w.type] || 'Trabalho')}</span><span class="badge">${esc(SPORTS[w.sport] || '')}</span>${w.draft ? '<span class="badge w">Rascunho</span>' : ''}</span></button>
<div class="body">${meta ? `<div class="meta">${meta}</div>` : ''}<h3>${w.featured ? '<span class="feat-star" title="Destaque">★ </span>' : ''}${esc(w.title)}</h3>${w.summary ? `<p>${esc(w.summary)}</p>` : ''}
<div class="foot">${w.pdfId ? `<button class="btn sm pri" type="button" data-pdf="${esc(w.id)}">Ver PDF</button>` : ''}<button class="btn sm" type="button" data-open="${esc(w.id)}">Detalhes</button>${st.edit ? `<button class="btn sm ghost" type="button" data-editwork="${esc(w.id)}">Editar</button>` : ''}</div></div></article>`;
}
function renderPortfolio() {
  const counts = {}; visibleWorks().filter(w => sportOk(w.sport)).forEach(w => counts[w.type] = (counts[w.type] || 0) + 1);
  $('#typeChips').innerHTML = [['all', 'Todos']].concat(Object.entries(TYPES)).map(([k, l]) => `<button class="chip" type="button" data-type="${k}" aria-pressed="${st.type === k}">${esc(l)}${k !== 'all' && counts[k] ? ' · ' + counts[k] : ''}</button>`).join('');
  const q = st.q.toLowerCase();
  const list = visibleWorks().filter(w => sportOk(w.sport) && (st.type === 'all' || w.type === st.type) &&
    (!q || [w.title, w.team, w.competition, w.summary, w.tags, w.method].join(' ').toLowerCase().includes(q))).sort(byDateDesc);
  const el = $('#works');
  if (list.length) { el.innerHTML = list.map((w, i) => workCard(w, 'w' + i)).join(''); return; }
  if (!st.works.length) el.innerHTML = st.edit
    ? `<div class="empty" style="grid-column:1/-1"><b>Seu portfólio está vazio</b>Use "+ Adicionar trabalho" para inserir relatórios de scout, análises e estudos, com PDF e capa.</div>`
    : `<div class="empty" style="grid-column:1/-1"><b>Portfólio em construção</b>Os trabalhos serão publicados em breve.</div>`;
  else el.innerHTML = `<div class="empty" style="grid-column:1/-1"><b>Nenhum trabalho com esses filtros</b>Troque a modalidade, o tipo ou a busca.</div>`;
}
function renderServices() {
  const list = services().filter(s => sportOk(s.sport));
  $('#services').innerHTML = (st.edit && !(st.services && st.services.length) ? `<div class="owner-note" style="grid-column:1/-1">Estes cinco textos são sugestões de descrição das modalidades que você pediu. Edite ou exclua à vontade: ao salvar o primeiro, todos passam a ser seus.</div>` : '') +
    (list.length ? list.map(s => `<div class="card"><div class="ico"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[s.kind] || ICONS.outro}</svg></div>
<h3>${esc(s.title)}</h3>${s.sport && s.sport !== 'ambos' ? `<span class="badge" style="align-self:flex-start">${esc(SPORTS[s.sport])}</span>` : ''}<p>${esc(s.desc)}</p>
${lines(s.deliverables).length ? `<ul>${lines(s.deliverables).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${s.format ? `<p class="small">${esc(s.format)}</p>` : ''}
<div class="foot"><button class="btn sm pri" type="button" data-interest="${esc(s.title)}">Tenho interesse</button>${st.edit ? `<button class="btn sm ghost" type="button" data-editsvc="${esc(s.id)}">Editar</button>` : ''}</div></div>`).join('')
      : `<div class="empty" style="grid-column:1/-1"><b>Nenhum serviço para esta modalidade</b></div>`);
  const sel = $('#svcSelect'), cur = sel.value;
  sel.innerHTML = '<option value="">Selecione</option>' + services().map(s => `<option>${esc(s.title)}</option>`).join('') + '<option>Outro / ainda não sei</option>';
  if (cur) sel.value = cur;
}
function eduWhen(e) {
  const a = fmtMonth(e.start), b = fmtMonth(e.end);
  if (e.kind === 'graduacao') return [a, b ? 'previsão ' + b : ''].filter(Boolean).join(' · ') || '—';
  return a && b ? a + ' – ' + b : (b || a || '—');
}
function eduStatus(e) {
  let s = e.status || 'andamento';
  if (e.kind === 'graduacao' && s === 'concluido') s = 'andamento';
  return EDU_STATUS[s] || '';
}
function renderEdu() {
  const el = $('#edu'); if (!el) return;
  if (!st.edu.length) { el.innerHTML = st.edit ? `<div class="empty"><b>Nenhuma formação cadastrada</b>Adicione sua graduação (sempre exibida como em andamento), cursos, certificações e qualificações.</div>` : `<div class="empty"><b>Formação em atualização</b></div>`; return; }
  el.innerHTML = Object.keys(EDU_KINDS).map(k => {
    const items = st.edu.filter(e => (e.kind || 'outro') === k).sort((a, b) => String(b.start || '').localeCompare(String(a.start || '')));
    if (!items.length) return '';
    return `<div class="tl-group"><h3>${esc(EDU_KINDS[k])}</h3><div class="tl">${items.map(e => `<div class="tl-item"><div class="when">${esc(eduWhen(e))}</div><div>
<h4>${esc(e.title)}</h4><div class="org">${esc([e.institution, e.hours ? e.hours + ' h' : ''].filter(Boolean).join(' · '))}</div>${e.desc ? `<div class="desc">${esc(e.desc)}</div>` : ''}
<div class="bot"><span class="badge ${eduStatus(e) === 'Concluído' ? 'g' : 'w'}">${esc(eduStatus(e))}</span>${e.certId ? `<button class="btn sm" type="button" data-file="${esc(e.certId)}" data-ftitle="${esc(e.title)}" data-fname="${esc(e.certName || '')}">Ver documento</button>` : ''}${safeUrl(e.link) ? `<a class="btn sm ghost" href="${esc(safeUrl(e.link))}" target="_blank" rel="noopener">Link</a>` : ''}${st.edit ? `<button class="btn sm ghost" type="button" data-editedu="${esc(e.id)}">Editar</button>` : ''}</div></div></div>`).join('')}</div></div>`;
  }).join('');
}
function renderExp() {
  const el = $('#exp');
  const list = st.exp.filter(e => sportOk(e.sport)).sort((a, b) => (b.current ? 1 : 0) - (a.current ? 1 : 0) || String(b.start || '').localeCompare(String(a.start || '')));
  if (!list.length) { el.innerHTML = st.exp.length ? `<div class="empty"><b>Nenhuma experiência nesta modalidade</b></div>` : st.edit ? `<div class="empty"><b>Nenhuma experiência cadastrada</b>Adicione projetos, experiências práticas e trabalhos realizados. Só aparece o que você inserir.</div>` : `<div class="empty"><b>Experiências em atualização</b></div>`; return; }
  el.innerHTML = list.map(e => {
    const rel = (e.works || []).map(id => st.works.find(w => w.id === id && (st.edit || !w.draft))).filter(Boolean);
    const when = [fmtMonth(e.start), e.current ? 'atual' : fmtMonth(e.end)].filter(Boolean).join(' – ') || '—';
    return `<div class="tl-item"><div class="when">${esc(when)}</div><div><h4>${esc(e.title)}</h4><div class="org">${esc([e.role, e.org].filter(Boolean).join(' · '))}</div>
${e.desc ? `<div class="desc">${esc(e.desc)}</div>` : ''}<div class="bot"><span class="badge g">${esc(EXP_KINDS[e.kind] || 'Experiência')}</span>${e.sport ? `<span class="badge">${esc(SPORTS[e.sport])}</span>` : ''}
${rel.map(w => `<button class="btn sm" type="button" data-open="${esc(w.id)}">${esc(w.title)}</button>`).join('')}${safeUrl(e.link) ? `<a class="btn sm ghost" href="${esc(safeUrl(e.link))}" target="_blank" rel="noopener">Link</a>` : ''}${st.edit ? `<button class="btn sm ghost" type="button" data-editexp="${esc(e.id)}">Editar</button>` : ''}</div></div></div>`;
  }).join('');
}
const IC = {
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  wa: '<path d="M20 11.5a8.5 8.5 0 01-12.6 7.4L3 20l1.2-4.2A8.5 8.5 0 1120 11.5z"/>',
  ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
  in: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 014 0v4M12 10v7"/>',
  link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'
};
const ico = k => `<span class="ico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg></span>`;
function waLink(text) { const d = digits(st.profile.whatsapp); return d.length >= 10 ? 'https://wa.me/' + d + (text ? '?text=' + encodeURIComponent(text) : '') : ''; }
function renderContact() {
  const p = st.profile, ch = [];
  if (p.email) ch.push(`<div class="ch">${ico('mail')}<div style="flex:1"><small>E-mail</small><b>${esc(p.email)}</b></div><button class="btn sm" type="button" data-copy="${esc(p.email)}">Copiar</button></div>`);
  if (waLink()) ch.push(`<a class="ch" href="${esc(waLink('Olá! Vi seu portfólio de análise de desempenho e gostaria de conversar.'))}" target="_blank" rel="noopener">${ico('wa')}<div><small>WhatsApp</small><b>${esc(p.whatsapp)}</b></div></a>`);
  const ig = String(p.instagram || '').replace(/^@/, '').replace(/^https:\/\/(www\.)?instagram\.com\//, '').replace(/\/$/, '');
  if (ig && /^[\w.]+$/.test(ig)) ch.push(`<a class="ch" href="https://instagram.com/${esc(ig)}" target="_blank" rel="noopener">${ico('ig')}<div><small>Instagram</small><b>@${esc(ig)}</b></div></a>`);
  if (safeUrl(p.linkedin)) ch.push(`<a class="ch" href="${esc(safeUrl(p.linkedin))}" target="_blank" rel="noopener">${ico('in')}<div><small>LinkedIn</small><b>Ver perfil</b></div></a>`);
  if (safeUrl(p.otherLink)) ch.push(`<a class="ch" href="${esc(safeUrl(p.otherLink))}" target="_blank" rel="noopener">${ico('link')}<div><small>Link</small><b>${esc(safeUrl(p.otherLink).replace(/^https:\/\//, ''))}</b></div></a>`);
  if (p.city) ch.push(`<div class="ch">${ico('pin')}<div><small>Localização</small><b>${esc(p.city)}</b></div></div>`);
  $('#channels').innerHTML = ch.length ? ch.join('') : st.edit ? `<div class="owner-note" style="margin:0">Nenhum canal cadastrado. Em "Editar canais", informe e-mail, WhatsApp (com DDI e DDD), Instagram e LinkedIn.</div>` : `<div class="card mut">Use o formulário para enviar seu interesse.</div>`;
}
function renderAll() {
  renderNav(); renderHome(); renderAbout(); renderPortfolio(); renderServices(); renderEdu(); renderExp(); renderContact();
  const s = $('#status');
  s.textContent = st.mode === 'online' || st.mode === 'public' ? '' : st.mode === 'local' ? 'Modo local: dados salvos neste navegador' : st.mode === 'offline' ? 'Conteúdo indisponível nesta visualização. Entre na sua conta para ver os trabalhos.' : 'Carregando conteúdo…';
  if (st.edit && st.canEdit) { const n = st.leads.reduce((a, l) => a + (l.items || []).length, 0); $('#leadCount').textContent = n ? '(' + n + ')' : ''; }
}

/* ---------- roteamento ---------- */
function currentView() { const h = location.hash.slice(1); return VIEWS.some(([k]) => k === h) ? h : 'home'; }
function showView() {
  const v = currentView();
  $$('section.view').forEach(s => s.classList.toggle('on', s.dataset.view === v));
  renderNav();
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

/* ---------- visualizador ---------- */
let pdfTask = null;
const canOpen = u => u.startsWith('/_blob/') || u.startsWith('files/');
function closeViewer() { const v = $('.viewer'); if (v) v.remove(); if (pdfTask) { try { pdfTask.destroy(); } catch (e) { } pdfTask = null; } document.body.style.overflow = ''; document.removeEventListener('keydown', viewerKey); }
function viewerKey(e) { if (e.key === 'Escape') closeViewer(); }
async function openViewer(fileId, title, fileName) {
  closeViewer();
  const url = Store.url(fileId);
  const isImg = /\.(png|jpe?g|webp|gif)$/i.test(fileName || '') || /^data:image\//.test(url);
  const v = document.createElement('div'); v.className = 'viewer'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Visualizador: ' + title);
  v.innerHTML = `<div class="vbar"><span class="t"></span>${isImg ? '' : `<span class="small mut" id="pgInfo"></span><button class="btn sm" type="button" data-z="-1" aria-label="Diminuir zoom">−</button><button class="btn sm" type="button" data-z="0">Ajustar</button><button class="btn sm" type="button" data-z="1" aria-label="Aumentar zoom">+</button>`}${canOpen(url) ? `<a class="btn sm" href="${esc(url)}" target="_blank" rel="noopener">Abrir original</a>` : ''}<button class="btn sm pri" type="button" id="vClose">Fechar</button></div><div class="pages"></div>`;
  v.querySelector('.t').textContent = title || 'Documento';
  document.body.append(v); document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', viewerKey);
  v.querySelector('#vClose').onclick = closeViewer;
  const pages = v.querySelector('.pages');
  if (isImg) { pages.innerHTML = `<img class="vimg" src="${esc(url)}" alt="">`; return; }
  pages.innerHTML = '<div class="msg">Carregando documento…</div>';
  const lib = window.pdfjsLib;
  if (!lib) { pages.innerHTML = `<div class="msg">O visualizador não carregou. ${canOpen(url) ? 'Use "Abrir original".' : ''}</div>`; return; }
  try {
    lib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
    pdfTask = lib.getDocument({ url, isEvalSupported: false });
    const pdf = await pdfTask.promise;
    let zoom = 1; const rendered = new Map();
    const info = v.querySelector('#pgInfo');
    const base = () => Math.min(pages.clientWidth - 40, 1000);
    const slots = [];
    pages.innerHTML = '';
    for (let i = 1; i <= pdf.numPages; i++) { const c = document.createElement('canvas'); c.dataset.p = i; c.style.width = base() * zoom + 'px'; c.style.aspectRatio = '1/1.414'; pages.append(c); slots.push(c); }
    const draw = async c => {
      const n = +c.dataset.p, key = n + '@' + zoom; if (rendered.get(n) === key) return; rendered.set(n, key);
      const page = await pdf.getPage(n), vp0 = page.getViewport({ scale: 1 });
      const cssW = base() * zoom, scale = cssW / vp0.width, dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vp = page.getViewport({ scale: scale * dpr });
      c.width = vp.width; c.height = vp.height; c.style.width = cssW + 'px'; c.style.aspectRatio = vp.width + '/' + vp.height;
      await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
    };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { draw(e.target).catch(() => { }); if (info) info.textContent = `Página ${e.target.dataset.p} de ${pdf.numPages}`; } }), { root: pages, rootMargin: '400px 0px' });
    slots.forEach(c => io.observe(c));
    if (info) info.textContent = `Página 1 de ${pdf.numPages}`;
    v.querySelectorAll('[data-z]').forEach(b => b.onclick = () => {
      const z = +b.dataset.z; zoom = z === 0 ? 1 : Math.max(.5, Math.min(3, zoom + z * .25));
      slots.forEach(c => { c.style.width = base() * zoom + 'px'; });
      rendered.clear(); slots.forEach(c => { io.unobserve(c); io.observe(c); });
    });
  } catch (e) {
    pages.innerHTML = `<div class="msg">Não foi possível abrir este PDF aqui.${canOpen(url) ? ' Use "Abrir original".' : ''}</div>`;
  }
}

/* ---------- diálogos de edição ---------- */
const sportOpts = { futebol: 'Futebol', futsal: 'Futsal' };
function workFields() {
  return [
    { k: 'title', l: 'Título', req: true, full: true, ph: 'Ex.: Relatório pré-jogo — adversário da 12ª rodada' },
    { k: 'type', l: 'Tipo de trabalho', t: 'select', opts: TYPES, def: 'scout' },
    { k: 'sport', l: 'Modalidade', t: 'select', opts: sportOpts, def: st.sport === 'futsal' ? 'futsal' : 'futebol' },
    { k: 'date', l: 'Data', t: 'date' },
    { k: 'competition', l: 'Competição / categoria', ph: 'Ex.: Sub-17, estadual' },
    { k: 'team', l: 'Equipe ou atleta analisado', full: true, hint: 'Confirme se você pode divulgar nomes e dados de clubes e atletas.' },
    { k: 'summary', l: 'Resumo', t: 'textarea', full: true, ph: 'Objetivo da análise, contexto e principais conteúdos do material.' },
    { k: 'method', l: 'Metodologia e ferramentas', t: 'textarea', full: true, ph: 'Ex.: análise por momentos do jogo, indicadores usados, softwares.' },
    { k: 'tags', l: 'Palavras-chave', full: true, ph: 'Separadas por vírgula: bola parada, transição, pressão…' },
    { k: 'pdfId', nameKey: 'pdfName', l: 'Documento em PDF', t: 'file', accept: 'application/pdf' },
    { k: 'coverId', l: 'Imagem de capa (opcional)', t: 'file', accept: 'image/png,image/jpeg,image/webp', hint: 'Sem imagem, uma capa ilustrada é gerada pelo tipo de trabalho.' },
    { k: 'link', l: 'Link externo (vídeo, apresentação)', t: 'url', full: true, ph: 'https://' },
    { k: 'featured', l: 'Destacar na página inicial', t: 'check' },
    { k: 'draft', l: 'Rascunho (não aparece para visitantes)', t: 'check' }
  ];
}
function editWork(w = {}) { editDialog({ title: w.id ? 'Editar trabalho' : 'Novo trabalho', fields: workFields(), data: w, col: 'works', wide: true }); }
function showWork(id) {
  const w = st.works.find(x => x.id === id); if (!w) return;
  const meta = [['Tipo', TYPES[w.type]], ['Modalidade', SPORTS[w.sport]], ['Data', fmtDate(w.date)], ['Competição / categoria', w.competition], ['Equipe ou atleta', w.team]].filter(([, v]) => v);
  const tags = String(w.tags || '').split(',').map(s => s.trim()).filter(Boolean);
  const d = openModal(w.title, `<div style="border-radius:12px;overflow:hidden;aspect-ratio:16/7;margin-bottom:18px;background:#101513">${w.coverId ? `<img src="${esc(Store.url(w.coverId))}" alt="" style="width:100%;height:100%;object-fit:cover">` : coverSvg(w, 'd')}</div>
<div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:10px;margin-bottom:16px">${meta.map(([k, v]) => `<div><div class="small mut">${esc(k)}</div><div>${esc(v)}</div></div>`).join('')}</div>
${w.summary ? `<h4 style="margin:0 0 6px;color:var(--g)">Resumo</h4><p style="white-space:pre-line">${esc(w.summary)}</p>` : ''}
${w.method ? `<h4 style="margin:12px 0 6px;color:var(--g)">Metodologia e ferramentas</h4><p style="white-space:pre-line">${esc(w.method)}</p>` : ''}
${tags.length ? `<div class="chips" style="margin:12px 0">${tags.map(t => `<span class="badge">${esc(t)}</span>`).join('')}</div>` : ''}
<div class="formfoot">${st.edit ? `<button class="btn ghost" type="button" data-editwork="${esc(w.id)}">Editar</button>` : ''}${safeUrl(w.link) ? `<a class="btn" href="${esc(safeUrl(w.link))}" target="_blank" rel="noopener">Abrir link</a>` : ''}${w.pdfId ? `<button class="btn pri" type="button" data-pdf="${esc(w.id)}">Ver PDF</button>` : ''}</div>`, { wide: true });
  return d;
}
function editProfile() {
  const fields = [
    { k: 'name', l: 'Nome de exibição', req: true },
    { k: 'headline', l: 'Título profissional', ph: 'Como você quer ser apresentado' },
    { k: 'availability', l: 'Linha de destaque (acima do nome)', full: true, ph: 'Ex.: Disponível para projetos em 2027' },
    { k: 'positioning', l: 'Posicionamento (texto da página inicial)', t: 'textarea', full: true },
    { k: 'about', l: 'Trajetória e apresentação pessoal', t: 'textarea', full: true, hint: 'Lembre: a graduação aparece como em andamento.' },
    { k: 'objectives', l: 'Objetivos (um por linha)', t: 'textarea', full: true },
    { k: 'focus', l: 'Áreas de foco (uma por linha)', t: 'textarea' },
    { k: 'tools', l: 'Ferramentas e softwares (um por linha)', t: 'textarea' },
    { k: 'city', l: 'Cidade / estado' },
    { k: 'email', l: 'E-mail profissional', t: 'email' },
    { k: 'whatsapp', l: 'WhatsApp', t: 'tel', ph: '+55 11 90000-0000', hint: 'Com DDI e DDD, para o link direto funcionar.' },
    { k: 'instagram', l: 'Instagram', ph: '@usuario' },
    { k: 'linkedin', l: 'LinkedIn', t: 'url', ph: 'https://linkedin.com/in/…' },
    { k: 'otherLink', l: 'Outro link', t: 'url', ph: 'https://' },
    { k: 'photoId', l: 'Foto', t: 'file', accept: 'image/png,image/jpeg,image/webp' }
  ];
  editDialog({ title: 'Perfil e contatos', fields, data: { ...st.profile, id: undefined }, wide: true, onSave: rec => { delete rec.id; return Store.setDoc('site/profile', rec); } });
}
async function materializeServices() {
  if (st.services && st.services.length) return;
  for (const s of DEF_SERVICES) await Store.put('services', s.id, { ...s, createdAt: new Date().toISOString() });
}
function editService(s = {}) {
  const fields = [
    { k: 'title', l: 'Nome do serviço', req: true, full: true },
    { k: 'kind', l: 'Ícone', t: 'select', opts: { quantitativa: 'Quantitativa', qualitativa: 'Qualitativa', individual: 'Individual', coletiva: 'Coletiva', adversario: 'Adversário', outro: 'Outro' } },
    { k: 'sport', l: 'Modalidade', t: 'select', opts: SPORTS, def: 'ambos' },
    { k: 'desc', l: 'Descrição', t: 'textarea', full: true },
    { k: 'deliverables', l: 'Entregas (uma por linha)', t: 'textarea', full: true },
    { k: 'format', l: 'Formato / observação', full: true, ph: 'Ex.: prazo combinado por demanda' }
  ];
  const data = { ...s }; delete data._def;
  editDialog({
    title: s.id ? 'Editar serviço' : 'Novo serviço', fields, data,
    onSave: async (rec, id) => { await materializeServices(); delete rec._def; await Store.put('services', id, rec); },
    onDelete: async id => { await materializeServices(); await Store.del('services', id); }
  });
}
function editEdu(e = {}) {
  const fields = [
    { k: 'title', l: 'Curso / formação', req: true, full: true },
    { k: 'institution', l: 'Instituição' },
    { k: 'kind', l: 'Tipo', t: 'select', opts: { graduacao: 'Graduação', curso: 'Curso', certificacao: 'Certificação', qualificacao: 'Qualificação', outro: 'Outro' }, def: 'curso' },
    { k: 'status', l: 'Situação', t: 'select', opts: EDU_STATUS, def: 'andamento', hint: 'Graduação nunca é exibida como concluída.' },
    { k: 'hours', l: 'Carga horária (h)', t: 'number' },
    { k: 'start', l: 'Início', t: 'month' },
    { k: 'end', l: 'Conclusão ou previsão', t: 'month' },
    { k: 'desc', l: 'Descrição', t: 'textarea', full: true },
    { k: 'certId', nameKey: 'certName', l: 'Certificado ou comprovante (PDF ou imagem)', t: 'file', accept: 'application/pdf,image/png,image/jpeg,image/webp' },
    { k: 'link', l: 'Link de verificação', t: 'url', full: true, ph: 'https://' }
  ];
  editDialog({ title: e.id ? 'Editar formação' : 'Nova formação', fields, data: e, col: 'edu', validate: v => { if (v.kind === 'graduacao' && v.status === 'concluido') v.status = 'andamento'; } });
}
function editExp(x = {}) {
  const fields = [
    { k: 'title', l: 'Projeto / experiência', req: true, full: true },
    { k: 'kind', l: 'Tipo', t: 'select', opts: EXP_KINDS, def: 'projeto' },
    { k: 'sport', l: 'Modalidade', t: 'select', opts: SPORTS, def: 'ambos' },
    { k: 'org', l: 'Clube / instituição' },
    { k: 'role', l: 'Sua função' },
    { k: 'start', l: 'Início', t: 'month' },
    { k: 'end', l: 'Fim', t: 'month' },
    { k: 'current', l: 'Em andamento atualmente', t: 'check' },
    { k: 'desc', l: 'O que foi feito', t: 'textarea', full: true },
    { k: 'link', l: 'Link', t: 'url', full: true, ph: 'https://' }
  ];
  const ws = st.works;
  const extra = ws.length ? `<div style="margin-top:14px"><span class="f" style="font-size:13.5px;color:var(--mut)">Trabalhos do portfólio ligados a esta experiência</span><div class="chips" style="margin-top:8px">${ws.map(w => `<label class="check" style="min-height:36px;border:1px solid var(--line);border-radius:999px;padding:0 12px"><input type="checkbox" name="__w" value="${esc(w.id)}"${(x.works || []).includes(w.id) ? ' checked' : ''}> ${esc(w.title)}</label>`).join('')}</div></div>` : '';
  editDialog({ title: x.id ? 'Editar experiência' : 'Nova experiência', fields, data: x, col: 'exp', extra, wide: true, validate: (v, form) => { v.works = new FormData(form).getAll('__w'); } });
}
async function showLeads() {
  try { st.leads = await Store.list('leads'); } catch (e) { toast(errMsg(e), true); }
  const items = st.leads.flatMap(l => (l.items || []).map((it, i) => ({ ...it, _doc: l.id, _i: i }))).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const d = openModal('Contatos recebidos', items.length ? `<div class="leads">${items.map(it => {
    const wa = digits(it.telefone).length >= 10 ? 'https://wa.me/' + digits(it.telefone) : '';
    return `<div class="lead"><div class="l1"><b>${esc(it.nome)}</b><span class="small mut">${esc(new Date(it.at).toLocaleString('pt-BR'))}</span></div>
<div class="small mut">${esc([it.funcao, it.clube, it.modalidade, it.servico].filter(Boolean).join(' · '))}</div>
<div class="small">${esc([it.email, it.telefone].filter(Boolean).join(' · '))}</div><div class="msgtxt">${esc(it.mensagem)}</div>
<div class="row-act" style="margin-top:10px">${it.email ? `<button class="btn sm" type="button" data-copy="${esc(it.email)}">Copiar e-mail</button>` : ''}${wa ? `<a class="btn sm" href="${esc(wa)}" target="_blank" rel="noopener">Responder no WhatsApp</a>` : ''}<button class="btn sm ghost danger" type="button" data-dellead="${esc(it._doc)}">Apagar contato</button></div></div>`;
  }).join('')}</div>` : `<div class="empty"><b>Nenhum contato recebido ainda</b>Mensagens do formulário de interesse aparecem aqui.</div>`, { wide: true });
  d.addEventListener('click', async e => {
    const b = e.target.closest('[data-dellead]'); if (!b) return;
    if (!(await ask('Apagar todas as mensagens desta pessoa?', 'Apagar'))) return;
    try { await Store.del('leads', b.dataset.dellead); toast('Contato apagado.'); await reload(); showLeads(); } catch (err) { toast(errMsg(err), true); }
  });
}

/* ---------- formulário de contato ---------- */
async function submitContact(e) {
  e.preventDefault();
  const form = e.target, fd = new FormData(form), out = $('#formResult');
  const it = Object.fromEntries(['nome', 'clube', 'funcao', 'modalidade', 'email', 'telefone', 'servico', 'mensagem'].map(k => [k, String(fd.get(k) || '').trim().slice(0, k === 'mensagem' ? 3000 : 200)]));
  if (!it.nome || !it.mensagem) return toast('Preencha nome e mensagem.', true);
  if (!it.email && !it.telefone) return toast('Informe um e-mail ou telefone para retorno.', true);
  if (it.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(it.email)) return toast('Confira o e-mail informado.', true);
  it.at = new Date().toISOString();
  const text = `Olá! Sou ${it.nome}${it.funcao ? ' (' + it.funcao + ')' : ''}${it.clube ? ', do ' + it.clube : ''}.\n${it.servico ? 'Interesse: ' + it.servico + '\n' : ''}${it.modalidade ? 'Modalidade: ' + it.modalidade + '\n' : ''}\n${it.mensagem}\n\nContato: ${[it.email, it.telefone].filter(Boolean).join(' / ')}`;
  const btn = form.querySelector('[type=submit]'); btn.disabled = true;
  let saved = false;
  try {
    let key = 'local';
    if (st.mode === 'public') throw new Error('public');
    if (st.db) { key = st.uid; if (!key) throw new Error('noid'); }
    const prev = await Store.getDoc('leads/' + key).catch(() => null);
    const items = ((prev && prev.items) || []).slice(-19).concat(it);
    await Store.setDoc('leads/' + key, { items, updatedAt: it.at });
    saved = true;
  } catch (err) { saved = false; }
  btn.disabled = false;
  const wa = waLink(text), em = st.profile.email;
  out.innerHTML = `<div class="owner-note" style="margin:16px 0 0;${saved ? '' : 'border-color:var(--warn);color:#f6dfa6;background:rgba(242,193,78,.06)'}">${saved ? '<b>Interesse registrado.</b> A mensagem já está no painel de contatos do portfólio.' : (st.mode === 'public' ? '<b>Mensagem pronta.</b> Escolha como enviar:' : '<b>Não foi possível registrar por aqui.</b> Envie a mensagem por um dos canais abaixo.')}
<div class="row-act" style="margin-top:10px">${wa ? `<a class="btn sm pri" href="${esc(wa)}" target="_blank" rel="noopener">${saved ? 'Também avisar no WhatsApp' : 'Enviar pelo WhatsApp'}</a>` : ''}<button class="btn sm" type="button" data-copy="${esc(text)}">Copiar mensagem</button>${em ? `<button class="btn sm" type="button" data-copy="${esc(em)}">Copiar e-mail: ${esc(em)}</button>` : ''}</div></div>`;
  if (saved) { form.reset(); if (st.edit) reload(); }
}

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return;
  const d = t.dataset;
  if (d.sport) { st.sport = d.sport; try { localStorage.setItem('fpa_sport', st.sport); } catch (x) { } renderAll(); return; }
  if (d.type) { st.type = d.type; renderPortfolio(); return; }
  if (d.open) { showWork(d.open); return; }
  if (d.pdf) { const w = st.works.find(x => x.id === d.pdf); if (w) { closeModal(); openViewer(w.pdfId, w.title, w.pdfName || 'doc.pdf'); } return; }
  if (d.file) { openViewer(d.file, d.ftitle, d.fname); return; }
  if (d.copy !== undefined && t.tagName === 'BUTTON') { copyText(d.copy); return; }
  if (d.interest) { const sel = $('#svcSelect'); location.hash = 'contato'; setTimeout(() => { sel.value = d.interest; $('#contactForm [name=mensagem]').focus({ preventScroll: true }); }, 50); return; }
  if (!st.canEdit) return;
  if (d.editwork) { editWork(st.works.find(x => x.id === d.editwork)); return; }
  if (d.editsvc) { editService(services().find(x => x.id === d.editsvc)); return; }
  if (d.editedu) { editEdu(st.edu.find(x => x.id === d.editedu)); return; }
  if (d.editexp) { editExp(st.exp.find(x => x.id === d.editexp)); return; }
  const act = d.act;
  if (act === 'profile') editProfile();
  else if (act === 'addWork') editWork();
  else if (act === 'addService') editService();
  else if (act === 'addEdu') editEdu();
  else if (act === 'addExp') editExp();
  else if (act === 'leads') showLeads();
});
$('#editToggle').addEventListener('click', () => { st.edit = !st.edit; try { sessionStorage.setItem('fpa_edit', st.edit ? '1' : '0'); } catch (x) { } renderAll(); if (st.edit) Store.list('leads').then(l => { st.leads = l; renderAll(); }).catch(() => { }); });
$('#q').addEventListener('input', e => { st.q = e.target.value; renderPortfolio(); });
$('#contactForm').addEventListener('submit', submitContact);
window.addEventListener('hashchange', showView);

/* ---------- carga ---------- */
async function reload() {
  const safe = p => p.catch(e => { console.warn(e); return null; });
  const [prof, works, svc, edu, exp] = await Promise.all([safe(Store.getDoc('site/profile')), safe(Store.list('works')), safe(Store.list('services')), safe(Store.list('edu')), safe(Store.list('exp'))]);
  st.profile = { ...DEF_PROFILE, ...(prof || {}) };
  st.works = works || []; st.services = svc || []; st.edu = edu || []; st.exp = exp || [];
  if (st.canEdit && st.edit) st.leads = (await safe(Store.list('leads'))) || [];
  st.loaded = true;
  renderAll();
}
async function init() {
  showView(); renderAll();
  const pub = await fetch('data/site.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null);
  if (pub && pub.profile) {
    st.mode = 'public'; st.canEdit = false; st.edit = false; st.files = pub.files || {};
    st.profile = { ...DEF_PROFILE, ...pub.profile };
    st.works = (pub.works || []).filter(w => !w.draft); st.services = pub.services || []; st.edu = pub.edu || []; st.exp = pub.exp || [];
    st.loaded = true; renderAll(); return;
  }
  if (!(window.claude && window.claude.use)) {
    st.mode = 'local'; st.canEdit = true;
  } else {
    const timeout = new Promise(r => setTimeout(() => r(null), 20000));
    const db = await Promise.race([window.claude.use('db'), timeout]);
    if (!db) { st.mode = 'offline'; st.edit = false; renderAll(); return; }
    st.db = db; st.mode = 'online';
    st.user = await Promise.race([window.claude.use('user'), new Promise(r => setTimeout(() => r(null), 8000))]);
    if (st.user) {
      st.canEdit = !!((await st.user.isOwner().catch(() => false)) || (await st.user.canEdit().catch(() => false)));
      st.uid = await st.user.id().catch(() => null);
    }
    if (st.canEdit) st.assets = await window.claude.use('assets').catch(() => null);
  }
  if (!st.canEdit) st.edit = false;
  await reload();
}
init();
}
