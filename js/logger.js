/* =========================================================
   EREIGNISPROTOKOLLIERUNG
   Zeichnet den Bedienverlauf auf. Kennt die Screens nicht.
   Alles bleibt lokal im Browser, Export nur auf Knopfdruck.
   ========================================================= */
const Logger = (() => {
  const KEY = 'sm_testbench_log';
  let session = null;

  const now = () => Date.now();
  const load = () => JSON.parse(localStorage.getItem(KEY) || '[]');
  const save = (rows) => localStorage.setItem(KEY, JSON.stringify(rows));

  function start(participant, condition) {
    session = {
      participant: participant || 'P?',
      condition: condition || 'IST',
      sessionStart: now(),
      taskStart: null,
      task: null,
      seq: 0
    };
    record('session_start', {});
  }

  function startTask(taskId) {
    session.task = taskId;
    session.taskStart = now();
    session.seq = 0;
    record('task_start', { task: taskId });
  }

  function endTask(outcome) {
    record('task_end', { task: session.task, outcome: outcome });
    session.task = null;
    session.taskStart = null;
  }

  /* Kernfunktion. Jedes Ereignis bekommt zwei Zeitachsen:
     seit Sitzungsbeginn und seit Aufgabenbeginn.            */
  function record(type, payload) {
    if (!session) return;
    const t = now();
    const row = {
      participant: session.participant,
      condition: session.condition,
      task: session.task || '',
      seq: ++session.seq,
      type: type,
      screen: payload.screen || '',
      target: payload.target || '',
      detail: payload.detail || '',
      msSession: t - session.sessionStart,
      msTask: session.taskStart ? t - session.taskStart : '',
      iso: new Date(t).toISOString()
    };
    const rows = load();
    rows.push(row);
    save(rows);
    window.dispatchEvent(new CustomEvent('sm-log', { detail: row }));
    return row;
  }

  /* Abgeleitete Kennzahlen je Aufgabe.
     «Zeit ohne Bedienhandlung» trennt Lesezeit von Aufwand. */
  function metrics() {
    const rows = load();
    const tasks = [...new Set(rows.map(r => r.task).filter(Boolean))];
    return tasks.map(task => {
      const r = rows.filter(x => x.task === task);
      const taps = r.filter(x => x.type === 'tap');
      const screens = [...new Set(r.map(x => x.screen).filter(Boolean))];
      const end = r.find(x => x.type === 'task_end');
      const back = r.filter(x => x.type === 'tap' && x.target === 'back').length;
      const corr = r.filter(x => x.type === 'field_correction').length;
      const dead = r.filter(x => x.type === 'dead_end').length;

      /* Lücken über 2 s zwischen zwei Bedienhandlungen gelten als Lesezeit */
      let idle = 0;
      for (let i = 1; i < taps.length; i++) {
        const gap = taps[i].msTask - taps[i - 1].msTask;
        if (gap > 2000) idle += gap;
      }
      return {
        task,
        screens: screens.length,
        taps: taps.length,
        durationMs: end ? end.msTask : '',
        idleMs: idle,
        activeMs: end ? end.msTask - idle : '',
        backNavigations: back,
        fieldCorrections: corr,
        deadEnds: dead,
        outcome: end ? end.detail || 'abgeschlossen' : 'offen'
      };
    });
  }

  const csv = (rows) => {
    if (!rows.length) return '';
    const head = Object.keys(rows[0]);
    const esc = v => `"${String(v).replace(/"/g, '""')}"`;
    return [head.join(';'), ...rows.map(r => head.map(h => esc(r[h])).join(';'))].join('\n');
  };

  function download(name, text, mime) {
    const b = new Blob(['﻿' + text], { type: mime + ';charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

  return {
    start, startTask, endTask, record, metrics,
    rows: load,
    exportEvents: () => download(`events_${stamp()}.csv`, csv(load()), 'text/csv'),
    exportMetrics: () => download(`kennzahlen_${stamp()}.csv`, csv(metrics()), 'text/csv'),
    exportJSON: () => download(`session_${stamp()}.json`,
      JSON.stringify({ events: load(), metrics: metrics() }, null, 2), 'application/json'),
    clear: () => { localStorage.removeItem(KEY); session = null; }
  };
})();
