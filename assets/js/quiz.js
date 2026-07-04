/* ============================================================
   quiz.js  ·  Solar-Check Engine
   In index.html einbinden:  <script src="assets/js/quiz.js" defer></script>
   Nach dem Injizieren von quiz.html in app.js aufrufen:  initSolarCheck();
   (Fallback: initialisiert sich selbst per DOMContentLoaded, falls
    #solar-check bereits im DOM ist.)
   ============================================================ */
(function () {
  const steps = [
    { key:'wohn', title:'Wie wohnen Sie?', sub:'Solar lohnt sich vor allem für Eigentümer.',
      opts:[
        {ic:'🏡',b:'Eigenheim',s:'Freistehendes Haus'},
        {ic:'🏘️',b:'Doppel-/Reihenhaus',s:'Eigene Dachhälfte'},
        {ic:'🏢',b:'Eigentumswohnung',s:'Mit Dachanteil'},
        {ic:'🔑',b:'Zur Miete',s:'Kein eigenes Dach'},
      ]},
    { key:'dach', title:'Wie ist Ihr Dach ausgerichtet?', sub:'Keine Sorge – „weiß nicht" ist völlig okay.',
      opts:[
        {ic:'☀️',b:'Nach Süden',s:'Ideal für Ertrag'},
        {ic:'🌗',b:'Ost & West',s:'Sehr gut geeignet'},
        {ic:'🧭',b:'Nach Norden',s:'Auch möglich'},
        {ic:'🤷',b:'Weiß ich nicht',s:'Prüfen wir für Sie'},
      ]},
    { key:'strom', title:'Wie hoch ist Ihre Stromrechnung?', sub:'Etwa pro Monat – eine grobe Angabe reicht.',
      opts:[
        {ic:'💡',b:'Bis 80 €',s:'im Monat',save:750},
        {ic:'🔌',b:'80 – 150 €',s:'im Monat',save:1200},
        {ic:'⚡',b:'150 – 250 €',s:'im Monat',save:1900},
        {ic:'🔋',b:'Über 250 €',s:'im Monat',save:2800},
      ]},
    { type:'reveal' },
    { key:'ziel', title:'Was interessiert Sie am meisten?', sub:'Wählen Sie, was am besten passt.',
      opts:[
        {ic:'🌞',b:'Nur Photovoltaik',s:'Strom vom Dach'},
        {ic:'🔋',b:'PV + Stromspeicher',s:'Auch abends eigener Strom'},
        {ic:'🌡️',b:'PV + Wärmepumpe',s:'Heizen inklusive'},
        {ic:'📦',b:'Komplettpaket',s:'Alles aus einer Hand'},
      ]},
    { key:'zeit', title:'Wann möchten Sie starten?', sub:'Das hilft uns, den passenden Betrieb zu finden.',
      opts:[
        {ic:'🚀',b:'So schnell wie möglich',s:''},
        {ic:'📅',b:'In 1 – 3 Monaten',s:''},
        {ic:'🗓️',b:'Dieses Jahr',s:''},
        {ic:'📖',b:'Erst mal informieren',s:''},
      ]},
    { key:'plz', type:'plz', title:'Für welche Region?', sub:'Wir vermitteln nur geprüfte Fachbetriebe aus Ihrer Nähe.' },
    { key:'kontakt', type:'contact', title:'Fast geschafft! 🎉', sub:'Wohin dürfen wir Ihre kostenlose Einschätzung senden?' },
  ];

  function initSolarCheck() {
    const root = document.getElementById('solar-check');
    if (!root || root.dataset.ready) return;   // schon initialisiert? -> raus
    root.dataset.ready = '1';

    root.innerHTML = `
      <div class="sc-head">
        <div class="sc-top">
          <div class="sc-brand">
            <svg width="26" height="26" viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="9" fill="#0C1E36"/><circle cx="20" cy="16" r="6" fill="#FF9F1C"/><path d="M6 29 Q9 26 12 29 T18 29 T24 29 T30 29 T34 29" stroke="#FF9F1C" stroke-width="2.3" fill="none" stroke-linecap="round"/></svg>
            Solar-Check
          </div>
          <span class="sc-badge">🔒 Kostenlos · 60 Sek.</span>
        </div>
        <div class="sc-bar"><i data-bar></i></div>
        <div class="sc-steplbl" data-steplbl>Schritt 1 von 7</div>
      </div>
      <div class="sc-bodywrap" data-body></div>
      <div class="sc-foot">
        <button class="sc-back" data-back hidden>← Zurück</button>
        <span class="sc-trust" data-trust>🛡️ DSGVO-konform · unverbindlich</span>
      </div>`;

    const body = root.querySelector('[data-body]'),
          bar = root.querySelector('[data-bar]'),
          back = root.querySelector('[data-back]'),
          stepLbl = root.querySelector('[data-steplbl]'),
          trust = root.querySelector('[data-trust]');
    const totalQ = 7;
    const answers = {};
    let i = 0;

    function progressIndex(){
      let c = 0;
      for (let k = 0; k <= i && k < steps.length; k++) if (steps[k].type !== 'reveal') c++;
      return Math.min(c, totalQ);
    }
    function next(){ if (i < steps.length - 1){ i++; render(); } }

    back.addEventListener('click', () => { if (i > 0){ i--; render(); } });

    function render(){
      const s = steps[i];
      body.className = 'sc-bodywrap sc-fade';
      const p = progressIndex();
      bar.style.width = Math.max(8, (p / totalQ) * 100) + '%';
      back.hidden = i === 0;
      stepLbl.textContent = s.type === 'reveal' ? 'Ihr Ergebnis' : `Schritt ${p} von ${totalQ}`;
      trust.style.display = '';

      if (s.type === 'reveal')  return renderReveal();
      if (s.type === 'plz')     return renderPlz(s);
      if (s.type === 'contact') return renderContact(s);
      if (s.type === 'success') return renderSuccess();

      body.innerHTML = `
        <div class="sc-title">${s.title}</div>
        <div class="sc-sub">${s.sub}</div>
        <div class="sc-opts ${s.opts.length === 4 ? 'two' : ''}">
          ${s.opts.map((o, idx) => `
            <button class="sc-opt ${answers[s.key] === idx ? 'sel' : ''}" data-idx="${idx}">
              <span class="ic">${o.ic}</span>
              <span class="txt"><b>${o.b}</b>${o.s ? `<small>${o.s}</small>` : ''}</span>
            </button>`).join('')}
        </div>`;
      body.querySelectorAll('.sc-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = +btn.dataset.idx;
          answers[s.key] = idx;
          if (s.key === 'strom') answers._save = s.opts[idx].save;
          body.querySelectorAll('.sc-opt').forEach(b => b.classList.remove('sel'));
          btn.classList.add('sel');
          setTimeout(next, 240);
        });
      });
    }

    function renderReveal(){
      trust.style.display = 'none';
      const target = answers._save || 1200;
      body.innerHTML = `
        <div class="sc-reveal">
          <div class="em">☀️</div>
          <div class="sc-title sc-mb-sm">Ihr Dach hat Potenzial!</div>
          <div class="sc-savenum"><span data-cnt>0</span> €</div>
          <div class="sc-savelbl">geschätzte Stromkosten-Ersparnis pro Jahr</div>
          <div class="sc-fine">Grobe Schätzung auf Basis Ihrer Angaben. Ihr genauer Wert folgt in der kostenlosen Einschätzung.</div>
        </div>
        <button class="sc-cta sc-mt-md" data-revnext>Weiter – nur noch 3 Fragen →</button>`;
      const el = body.querySelector('[data-cnt]');
      let cur = 0, step = Math.ceil(target / 45);
      const t = setInterval(() => { cur += step; if (cur >= target){ cur = target; clearInterval(t); } el.textContent = cur.toLocaleString('de-DE'); }, 18);
      body.querySelector('[data-revnext]').addEventListener('click', next);
    }

    function renderPlz(s){
      body.innerHTML = `
        <div class="sc-title">${s.title}</div>
        <div class="sc-sub">${s.sub}</div>
        <div class="sc-field">
          <label>Ihre Postleitzahl</label>
          <input class="sc-plz" data-plz inputmode="numeric" maxlength="5" placeholder="z. B. 80331" value="${answers.plz || ''}">
        </div>
        <button class="sc-cta" data-plznext ${answers.plz && answers.plz.length === 5 ? '' : 'disabled'}>Weiter →</button>`;
      const inp = body.querySelector('[data-plz]'), btn = body.querySelector('[data-plznext]');
      inp.focus();
      inp.addEventListener('input', () => {
        inp.value = inp.value.replace(/\D/g, '').slice(0, 5);
        answers.plz = inp.value;
        btn.disabled = inp.value.length !== 5;
      });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !btn.disabled) next(); });
      btn.addEventListener('click', next);
    }

    function renderContact(s){
      trust.style.display = 'none';
      body.innerHTML = `
        <div class="sc-title">${s.title}</div>
        <div class="sc-sub">${s.sub}</div>
        <div class="sc-field"><label>Name</label><input data-name placeholder="Max Mustermann" value="${answers.name || ''}"></div>
        <div class="sc-field"><label>E-Mail</label><input data-mail type="email" placeholder="max@email.de" value="${answers.mail || ''}"></div>
        <div class="sc-field"><label>Telefon</label><input data-tel type="tel" placeholder="0170 0000000" value="${answers.tel || ''}"></div>
        <button class="sc-cta" data-send disabled>Kostenlose Einschätzung anfordern</button>
        <p class="sc-fine sc-center">Mit dem Absenden stimmen Sie der Datenschutzerklärung zu. Keine Weitergabe an Dritte außer dem vermittelten Fachbetrieb.</p>`;
      const n = body.querySelector('[data-name]'), m = body.querySelector('[data-mail]'),
            t = body.querySelector('[data-tel]'), btn = body.querySelector('[data-send]');
      function check(){
        answers.name = n.value; answers.mail = m.value; answers.tel = t.value;
        const ok = n.value.trim().length > 1 && /\S+@\S+\.\S+/.test(m.value) && t.value.replace(/\D/g, '').length >= 6;
        btn.disabled = !ok;
      }
      [n, m, t].forEach(el => el.addEventListener('input', check)); check();
      btn.addEventListener('click', () => {
        /* [ANPASSEN] Lead an CRM / Webhook senden, z.B.:
           fetch('/api/lead', { method:'POST', headers:{'Content-Type':'application/json'},
                                body: JSON.stringify(answers) });
        */
        submitLead(answers);
        steps.push({ type:'success' }); i = steps.length - 1; render();
      });
    }

    function renderSuccess(){
      back.hidden = true; trust.style.display = 'none';
      bar.style.width = '100%'; stepLbl.textContent = 'Fertig';
      const region = answers.plz ? `aus dem Raum ${answers.plz}` : 'aus Ihrer Region';
      const vorname = answers.name ? answers.name.trim().split(' ')[0] : '';
      body.innerHTML = `
        <div class="sc-done">
          <div class="sc-check"><svg viewBox="0 0 24 24" fill="none"><path d="M4 12.5l5 5 11-11" stroke="#1FA971" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
          <h3>Vielen Dank${vorname ? ', ' + vorname : ''}! ✅</h3>
          <p>Ihre Anfrage ist eingegangen. Ein <span class="region">geprüfter Fachbetrieb ${region}</span> meldet sich in Kürze mit Ihrer kostenlosen Einschätzung.</p>
          <p class="sc-note">Übergabe in Echtzeit · exklusiv · unverbindlich</p>
        </div>`;
    }

    render();
  }

  // Lead-Übergabe – hier später echte CRM-/Webhook-Anbindung einbauen
  function submitLead(data){
    // console.log('Lead:', data);
    // Beispiel:
    // fetch('/api/lead', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data)});
  }

  // Global verfügbar machen, damit app.js es nach dem Injizieren aufrufen kann
  window.initSolarCheck = initSolarCheck;

  // Wartet, bis der Quiz-Abschnitt auf der Seite ist, und startet dann automatisch.
  // Funktioniert unabhängig davon, wie app.js die Komponenten lädt.
  const _scWatch = setInterval(function () {
    if (document.getElementById('solar-check')) {
      clearInterval(_scWatch);
      initSolarCheck();
    }
  }, 150);
  // Sicherheitsnetz: nach 15 Sek. aufhören zu warten
  setTimeout(function () { clearInterval(_scWatch); }, 15000);
})();
