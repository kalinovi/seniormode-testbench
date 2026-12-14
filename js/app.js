/* Sitzungssteuerung: verbindet Panel, Logger und Engine. */
(() => {
  const $ = id => document.getElementById(id);
  let timer = null;

  $('btn-start').onclick = () => {
    const id = $('pid').value.trim() || 'P?';
    const task = $('task').value;
    const offen = Logger.unsavedRows();
    if (offen > 0 && !confirm(
        'Es liegen ' + offen + ' noch nicht exportierte Ereignisse vor.\n\n' +
        'OK  = behalten und neue Aufgabe anhängen\n' +
        'Abbrechen = erst exportieren')) return;
    Logger.start(id, 'IST');
    Logger.startTask(task);
    Engine.load(REFERENZ_A[task]);
    $('live').hidden = false;
    $('done-note').hidden = true;
    $('feed').innerHTML = '';
    clearInterval(timer);
    timer = setInterval(tick, 500);
  };

  $('btn-reset').onclick = () => {
    if (!confirm('Aufzeichnung dieser Sitzung löschen?')) return;
    Logger.clear(); clearInterval(timer);
    $('live').hidden = true; $('feed').innerHTML = '';
    $('screen').innerHTML = ''; $('done-note').hidden = true;
    $('task-text').textContent = 'Sitzung noch nicht gestartet.';
  };

  $('btn-ev').onclick = () => Logger.exportEvents();
  $('btn-me').onclick = () => Logger.exportMetrics();
  $('btn-js').onclick = () => Logger.exportJSON();

  function tick() {
    const m = Logger.current();
    if (!m) return;
    const rows = Logger.rows();
    const last = rows[rows.length - 1];
    const ms = last && last.msTask !== '' ? last.msTask : 0;
    $('m-time').textContent = fmt(ms);
    $('m-taps').textContent = m.taps;
    $('m-screens').textContent = m.screens;
    $('m-back').textContent = m.backNavigations;
    $('m-corr').textContent = m.fieldCorrections;
    $('m-dead').textContent = m.deadEnds;
  }
  const fmt = ms => {
    const s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };

  window.addEventListener('sm-log', e => {
    const r = e.detail;
    const li = document.createElement('li');
    li.textContent = `${fmt(r.msTask || 0)} · ${r.type}${r.target ? ' · ' + r.target : ''}`;
    if (r.type === 'dead_end') li.className = 'warn';
    $('feed').prepend(li);
    tick();
  });
})();

/* ---------- Testmodus ----------
   Blendet das Cockpit aus, damit die Testperson nur den Prototyp sieht.
   Rückkehr über zwei Sekunden Halten in der linken oberen Ecke. */
(() => {
  const $ = id => document.getElementById(id);
  const esc = $('escape');
  let t = null;

  /* Vollbild, damit Adressleiste und Systemleiste verschwinden.
     Scheitert es (iOS, Berechtigung), läuft der Testmodus trotzdem:
     die Klasse am body bleibt die einzige Quelle der Wahrheit. */
  const goFullscreen = () => {
    const el = document.documentElement;
    const fn = el.requestFullscreen || el.webkitRequestFullscreen;
    if (fn) { try { fn.call(el, { navigationUI: 'hide' }); } catch (e) {} }
    if (screen.orientation && screen.orientation.lock) {
      try { screen.orientation.lock('portrait'); } catch (e) {}
    }
  };
  const exitFullscreen = () => {
    const fn = document.exitFullscreen || document.webkitExitFullscreen;
    if (fn && (document.fullscreenElement || document.webkitFullscreenElement)) {
      try { fn.call(document); } catch (e) {}
    }
  };

  const enter = () => {
    document.body.classList.add('testmode');
    goFullscreen();
    Logger.record('testmode', { detail: 'an' });
    const n = document.createElement('div');
    n.className = 'escape-hint';
    n.textContent = 'Testmodus aktiv';
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 1800);
  };
  const leave = () => {
    document.body.classList.remove('testmode');
    exitFullscreen();
    Logger.record('testmode', { detail: 'aus' });
  };

  $('btn-test').onclick = () => {
    if (!Logger.rows().length) { alert('Bitte zuerst die Aufgabe starten.'); return; }
    enter();
  };

  /* Halten mit sichtbarer Rückmeldung. mouseleave bricht bewusst nicht ab,
     sonst reicht ein Pixel Mausbewegung, um den Vorgang abzubrechen. */
  const hold = (ev) => {
    ev.preventDefault();
    esc.classList.add('holding');
    t = setTimeout(() => { esc.classList.remove('holding'); leave(); }, 1500);
  };
  const stop = () => { clearTimeout(t); esc.classList.remove('holding'); };
  ['mousedown', 'touchstart'].forEach(e => esc.addEventListener(e, hold, { passive: false }));
  ['mouseup', 'touchend', 'touchcancel'].forEach(e => esc.addEventListener(e, stop));
  document.addEventListener('mouseup', stop);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('testmode')) leave();
  });
})();

/* Aufgaben ohne Endbildschirm (etwa Verständnisfragen) beendet
   die Testleitung, sobald die Person geantwortet hat. */
(() => {
  const $ = id => document.getElementById(id);
  const fin = $('btn-finish');
  $('btn-start').addEventListener('click', () => { fin.hidden = false; });
  /* Zuerst den Testmodus verlassen, damit das Feld nie auf dem
     Gerät erscheint, solange die Testperson es in der Hand hält. */
  fin.onclick = () => {
    if (document.body.classList.contains('testmode'))
      document.body.classList.remove('testmode');
    fin.hidden = true;
    $('answer').hidden = false;
    $('answer-text').value = '';
    $('answer-text').focus();
  };

  const close = (text) => {
    Logger.record('answer', { detail: text });
    Logger.endTask('von Testleitung beendet');
    $('answer').hidden = true;
    $('done-note').hidden = false;
  };
  $('btn-answer-save').onclick = () => close($('answer-text').value.trim());
  $('btn-answer-skip').onclick = () => close('');
  $('answer-text').addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) $('btn-answer-save').click();
  });
})();
