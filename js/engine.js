/* =========================================================
   SCREEN-ENGINE
   Rendert Bildschirme aus Daten und meldet jede Handlung
   an den Logger. Kennt keine konkrete Anwendung.
   ========================================================= */
const Engine = (() => {
  let wf = null, cur = null, state = {}, touched = {}, seen = {}, hist = [];

  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const screenEl = () => document.getElementById('screen');

  function load(workflow) {
    wf = workflow; state = {}; touched = {}; seen = {}; hist = [];
    go(wf.start, 'start');
    document.getElementById('task-text').textContent = wf.task;
  }

  function go(id, via, isBack) {
    const s = wf.screens[id];
    if (!s) return;
    if (!isBack && cur && cur !== id) hist.push(cur);
    if (s.deadEnd) Logger.record('dead_end', { screen: id, detail: s.deadEnd });
    cur = id;
    Logger.record('screen_view', { screen: id, detail: via || '' });
    render(s);
    seen[id] = (seen[id] || 0) + 1;
    if (s.final) {
      Logger.endTask('abgeschlossen');
      document.getElementById('done-note').hidden = false;
    }
  }

  function back() {
    if (!hist.length) return;
    const prev = hist.pop();
    Logger.record('tap', { screen: cur, target: 'back' });
    go(prev, 'back', true);
  }

  /* Prüfung erfolgt bewusst erst beim Absenden, nie während der Eingabe.
     Genau diese Verzögerung ist der untersuchte Reibungspunkt. */
  const clean = v => (v || '').replace(/\s+/g, '');

  function checkField(inp) {
    const v = inp.value.trim();
    if (inp.dataset.required && !v) return 'Pflichtfeld';
    if (!v) return null;
    if (inp.dataset.validate === 'iban') {
      const raw = clean(v);
      if (raw.length < 21) return 'IBAN zu kurz';
      if (!/^CH\d{19}$/i.test(raw)) return 'Ungültige IBAN';
    }
    if (inp.dataset.validate === 'amount') {
      const n = parseFloat(v.replace(',', '.'));
      if (isNaN(n) || n <= 0) return 'Ungültiger Betrag';
    }
    return null;
  }

  function validateScreen() {
    const root = screenEl();
    const inputs = [...root.querySelectorAll('[data-field]')];
    let first = null, count = 0;
    inputs.forEach(inp => {
      const msg = checkField(inp);
      const box = root.querySelector('[data-error-for="' + inp.dataset.field + '"]');
      if (msg) {
        count++;
        if (!first) first = inp;
        inp.classList.add('is-error');
        if (box) { box.textContent = msg; box.hidden = false; }
        Logger.record('validation_error', { screen: cur, target: inp.dataset.field, detail: msg });
      } else {
        inp.classList.remove('is-error');
        if (box) { box.hidden = true; box.textContent = ''; }
      }
    });
    const banner = root.querySelector('.form-banner');
    if (count) {
      if (banner) banner.hidden = false;
      if (first) { first.focus(); first.scrollIntoView({ block: 'center' }); }
    } else if (banner) banner.hidden = true;
    return count === 0;
  }

  function tap(target, to) {
    Logger.record('tap', { screen: cur, target: target });
    if (to) go(to, target);
  }

  function render(s) {
    const root = screenEl();
    root.innerHTML = '';
    const top = el('div', 'topbar');
    if (s.title) {
      if (hist.length) {
        const bb = el('button', 'tb-back', '‹');
        bb.setAttribute('aria-label', 'Zurück');
        bb.onclick = back;
        top.appendChild(bb);
      } else {
        top.appendChild(el('span', 'tb-back dim', '‹'));
      }
      top.appendChild(el('span', 'tb-title', s.title));
    }
    root.appendChild(top);
    const body = el('div', 'body');
    (s.body || []).forEach(c => body.appendChild(comp(c)));
    root.appendChild(body);
    if (s.tabbar) {
      const tb = el('div', 'tabbar');
      s.tabbar.forEach(i => {
        const b = el('button', 'tab');
        b.innerHTML = Icons.svg(i.icon) + '<span>' + i.label + '</span>';
        b.onclick = () => tap(i.target, i.to);
        tb.appendChild(b);
      });
      root.appendChild(tb);
    }
  }

  function comp(c) {
    switch (c.type) {
      case 'spacer':   { const d = el('div'); d.style.height = c.h + 'px'; return d; }
      case 'brand':    return el('div', 'brand', c.text);
      case 'text': {
        const p = el('p', 'txt' + (c.muted ? ' muted' : ''), c.value);
        if (c.size) p.style.fontSize = c.size + 'px';
        if (c.align) p.style.textAlign = c.align;
        return p;
      }
      case 'hint':     return el('p', 'hint', c.value);
      case 'skeleton': { const d = el('div', 'skeleton'); for (let i = 0; i < c.rows; i++) d.appendChild(el('span')); return d; }

      case 'balance': {
        const d = el('div', 'balance');
        d.appendChild(el('div', 'bal-label', c.label));
        d.appendChild(el('div', 'bal-sub', c.sub));
        d.appendChild(el('div', 'bal-amount', c.amount));
        return d;
      }

      case 'quickrow': {
        const d = el('div', 'quickrow' + (c.variant === 'card' ? ' card-actions' : ''));
        c.items.forEach(i => {
          const b = el('button', 'quick');
          b.innerHTML = Icons.svg(i.icon) + '<span>' + i.label + '</span>';
          b.onclick = () => tap(i.target, i.to);
          d.appendChild(b);
        });
        return d;
      }

      case 'list': {
        const d = el('div', 'list' + (c.dense ? ' dense' : ''));
        c.items.forEach(i => {
          const b = el('button', 'row');
          if (i.icon) { const ib = el('span', 'row-ic'); ib.innerHTML = Icons.svg(i.icon); b.appendChild(ib); }
          const L = el('span', 'row-main');
          L.appendChild(el('span', 'row-label', i.label));
          if (i.sub) L.appendChild(el('span', 'row-sub', i.sub));
          b.appendChild(L);
          if (i.right) b.appendChild(el('span', 'row-right', i.right));
          b.appendChild(el('span', 'row-chev', '›'));
          b.onclick = () => tap(i.target, i.to);
          d.appendChild(b);
        });
        return d;
      }

      case 'form': {
        const d = el('div', 'form');
        const bn = el('div', 'form-banner', 'Bitte überprüfen Sie Ihre Eingaben.');
        bn.hidden = true;
        d.appendChild(bn);
        c.fields.forEach(f => {
          const w = el('label', 'field');
          w.appendChild(el('span', 'f-label', f.label + (f.required ? ' *' : '')));
          let inp;
          if (f.select) {
            inp = el('select');
            f.select.forEach(o => { const op = el('option', null, o); inp.appendChild(op); });
          } else {
            inp = el('input');
            inp.type = f.numeric ? 'text' : 'text';
            if (f.numeric) inp.inputMode = 'decimal';
          }
          inp.name = f.name;
          inp.addEventListener('focus', () => Logger.record('field_focus', { screen: cur, target: f.name }));
          inp.addEventListener('input', () => {
            if (f.validate === 'iban') {
              const atEnd = inp.selectionStart === inp.value.length;
              const grouped = inp.value.replace(/\s+/g, '').toUpperCase()
                .replace(/(.{4})/g, '$1 ').trim();
              if (atEnd && grouped !== inp.value) {
                inp.value = grouped;
                inp.setSelectionRange(grouped.length, grouped.length);
              }
            }
            const v = inp.value;
            if (touched[f.name] != null && clean(v).length < clean(touched[f.name]).length)
              Logger.record('field_correction', { screen: cur, target: f.name });
            touched[f.name] = v; state[f.name] = v;
          });
          inp.addEventListener('blur', () => Logger.record('field_blur', { screen: cur, target: f.name, detail: String(inp.value.length) }));
          inp.dataset.field = f.name;
          if (f.required) inp.dataset.required = '1';
          if (f.validate) inp.dataset.validate = f.validate;
          w.appendChild(inp);
          const err = el('div', 'f-error');
          err.dataset.errorFor = f.name;
          err.hidden = true;
          w.appendChild(err);
          d.appendChild(w);
        });
        return d;
      }

      case 'toggle': {
        const w = el('label', 'toggle');
        w.appendChild(el('span', null, c.label));
        const i = el('input'); i.type = 'checkbox';
        i.onchange = () => Logger.record('toggle', { screen: cur, target: c.name, detail: i.checked ? 'an' : 'aus' });
        w.appendChild(i);
        return w;
      }

      case 'field-inline': {
        const w = el('div', 'inline');
        w.appendChild(el('span', 'in-label', c.label));
        w.appendChild(el('span', 'in-val', c.value));
        return w;
      }

      case 'summary': {
        const d = el('div', 'summary');
        const add = (k, v) => { const r = el('div', 'sum-row'); r.appendChild(el('span', 'sum-k', k)); r.appendChild(el('span', 'sum-v', v || '—')); d.appendChild(r); };
        add('Betrag', state.betrag ? 'CHF ' + state.betrag : '—');
        add('An', state.name);
        add('IBAN', state.iban);
        add('Ort', state.ort);
        add('Ausführung', 'sofort');
        return d;
      }

      case 'modal': {
        if (c.once && (seen[cur] || 0) >= 1) return el('div');
        const back = el('div', 'modal');
        const box = el('div', 'modal-box');
        box.appendChild(el('div', 'modal-title', c.title));
        const row = el('div', 'modal-actions');
        c.actions.forEach(a => {
          const b = el('button', 'modal-btn', a.label);
          b.onclick = () => { Logger.record('tap', { screen: cur, target: a.target }); back.remove(); };
          row.appendChild(b);
        });
        box.appendChild(row);
        const x = el('button', 'modal-x', '✕');
        x.setAttribute('aria-label', 'Schliessen');
        x.onclick = () => { Logger.record('tap', { screen: cur, target: 'umfrage-schliessen' }); back.remove(); };
        box.appendChild(x);
        back.appendChild(box);
        return back;
      }

      case 'promo': {
        const d = el('div', 'promo');
        const x = el('button', 'promo-x', '✕');
        x.setAttribute('aria-label', 'Werbung schliessen');
        x.onclick = () => { Logger.record('tap', { screen: cur, target: 'promo-schliessen' }); d.remove(); };
        d.appendChild(x);
        d.appendChild(el('div', 'promo-tag', 'Aktion'));
        d.appendChild(el('div', 'promo-title', c.title));
        d.appendChild(el('div', 'promo-text', c.text));
        const b = el('button', 'promo-cta', c.cta);
        b.onclick = () => Logger.record('tap', { screen: cur, target: 'promo-cta' });
        d.appendChild(b);
        return d;
      }

      case 'card': {
        const d = el('div', 'bankcard ' + (c.variant || 'credit'));
        d.appendChild(el('div', 'bc-type', c.type_));
        d.appendChild(el('div', 'bc-num', c.number));
        const f = el('div', 'bc-foot');
        f.appendChild(el('span', 'bc-name', c.holder));
        f.appendChild(el('span', 'bc-brand', c.brand));
        d.appendChild(f);
        return d;
      }

      case 'kv': {
        const d = el('div', 'kv');
        c.rows.forEach(r => {
          const w = el('div', 'kv-row');
          w.appendChild(el('span', 'kv-k', r[0]));
          w.appendChild(el('span', 'kv-v', r[1]));
          d.appendChild(w);
        });
        return d;
      }

      /* Buchungsliste. Belastung und Gutschrift unterscheiden sich
         ausschliesslich durch das Minuszeichen, wie im Original. */
      case 'transactions': {
        const d = el('div', 'tx');
        c.items.forEach(i => {
          if (i.group) { d.appendChild(el('div', 'tx-group', i.group)); return; }
          const r = el('div', 'tx-row');
          const L = el('div', 'tx-left');
          L.appendChild(el('div', 'tx-name', i.name));
          L.appendChild(el('div', 'tx-ref', i.ref));
          L.appendChild(el('div', 'tx-date', i.date));
          const R = el('div', 'tx-right');
          R.appendChild(el('div', 'tx-amount', i.amount));
          R.appendChild(el('div', 'tx-run', i.running));
          r.appendChild(L); r.appendChild(R);
          d.appendChild(r);
        });
        return d;
      }

      /* Entscheidungsdialog: die umkehrbare Variante steht als
         Hauptschaltfläche, die endgültige als Textlink darunter. */
      case 'decision': {
        const back = el('div', 'modal');
        const box = el('div', 'modal-box');
        box.appendChild(el('div', 'dec-icon', 'i'));
        box.appendChild(el('div', 'modal-title', c.title));
        box.appendChild(el('div', 'dec-text', c.text));
        const p = el('button', 'dec-primary', c.primary.label);
        p.onclick = () => { Logger.record('tap', { screen: cur, target: c.primary.target }); back.remove(); };
        box.appendChild(p);
        const sec = el('button', 'dec-secondary', c.secondary.label);
        sec.onclick = () => { Logger.record('tap', { screen: cur, target: c.secondary.target }); go(c.secondary.to, c.secondary.target); };
        box.appendChild(sec);
        const x = el('button', 'modal-x', '✕');
        x.setAttribute('aria-label', 'Schliessen');
        x.onclick = () => { Logger.record('tap', { screen: cur, target: 'dec-schliessen' }); back.remove(); };
        box.appendChild(x);
        back.appendChild(box);
        return back;
      }

      /* Endgültige Bestätigung. Die Adresse wird wiederholt,
         ist hier aber nicht änderbar, wie im Original. */
      case 'confirm': {
        const back = el('div', 'modal');
        const box = el('div', 'modal-box');
        box.appendChild(el('div', 'modal-title', c.title));
        box.appendChild(el('div', 'dec-text', c.text));
        if (c.address) {
          const a = el('div', 'conf-addr');
          a.appendChild(el('div', 'conf-addr-label', 'Versandadresse'));
          c.address.forEach(l => a.appendChild(el('div', 'conf-addr-line', l)));
          box.appendChild(a);
        }
        if (c.note) box.appendChild(el('div', 'conf-note', c.note));
        const p = el('button', 'conf-danger', c.confirm.label);
        p.onclick = () => { Logger.record('tap', { screen: cur, target: c.confirm.target }); go(c.confirm.to, c.confirm.target); };
        box.appendChild(p);
        const sec = el('button', 'dec-secondary', c.cancel.label);
        sec.onclick = () => { Logger.record('tap', { screen: cur, target: c.cancel.target }); go(c.cancel.to, c.cancel.target, true); };
        box.appendChild(sec);
        back.appendChild(box);
        return back;
      }

      case 'danger': {
        const b = el('button', 'btn danger');
        b.innerHTML = '<span>' + c.label + '</span>';
        b.onclick = () => tap(c.target, c.to);
        return b;
      }

      /* Kachel mit Betrag, Vergleich und Miniaturdiagramm.
         Erhöht die visuelle Last der Startseite, wie im Original. */
      case 'module': {
        const d = el('div', 'mod');
        const h = el('div', 'mod-head');
        h.appendChild(el('span', 'mod-title', c.title));
        h.appendChild(el('span', 'mod-chev', '›'));
        d.appendChild(h);
        d.appendChild(el('div', 'mod-amount', c.amount));
        if (c.compare) d.appendChild(el('div', 'mod-compare', c.compare));
        if (c.bars) {
          const ch = el('div', 'chart');
          const max = Math.max(...c.bars.map(b => b.v));
          c.bars.forEach(b => {
            const col = el('div', 'chart-col');
            const bar = el('div', 'chart-bar' + (b.now ? ' now' : ''));
            bar.style.height = Math.round((b.v / max) * 46) + 'px';
            col.appendChild(bar);
            col.appendChild(el('span', 'chart-lbl', b.m));
            ch.appendChild(col);
          });
          d.appendChild(ch);
        }
        if (c.subs) {
          const l = el('div', 'subs');
          c.subs.forEach(x => {
            const r = el('div', 'sub-row');
            const t = el('span', 'sub-logo', x.name.charAt(0));
            t.style.background = x.color;
            r.appendChild(t);
            const m = el('span', 'sub-main');
            m.appendChild(el('span', 'sub-name', x.name));
            m.appendChild(el('span', 'sub-cycle', x.cycle));
            r.appendChild(m);
            r.appendChild(el('span', 'sub-amount', x.amount));
            l.appendChild(r);
          });
          d.appendChild(l);
        }
        d.onclick = () => Logger.record('tap', { screen: cur, target: c.target });
        return d;
      }

      case 'button': {
        const b = el('button', 'btn' + (c.ghost ? ' ghost' : ''));
        b.innerHTML = (c.icon ? Icons.svg(c.icon) : '') + '<span>' + (c.label || 'Weiter') + '</span>';
        b.onclick = () => {
          if (c.validates && !validateScreen()) {
            Logger.record('tap', { screen: cur, target: c.target + '-abgewiesen' });
            return;
          }
          tap(c.target, c.to);
        };
        return b;
      }
      default: return el('div');
    }
  }

  return { load, go, back, state: () => state };
})();
