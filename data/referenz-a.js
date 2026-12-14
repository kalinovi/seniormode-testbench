/* =========================================================
   REFERENZ-INTERFACE A  ·  IST-Zustand
   Neutrale Rekonstruktion eines Schweizer Grossbank-Workflows.
   Grundlage: dokumentierte Workflow-Analyse vom 17.08.2026.
   Keine Marken, keine Logos, keine Originalfarben.
   ========================================================= */
const REFERENZ_A = {

ueberweisung: {
  id: 'ueberweisung',
  title: 'Überweisung',
  task: 'Überweisen Sie 50 Franken an Markus Müller. Seine IBAN finden Sie auf der Karte neben Ihnen.',
  start: 'login',
  screens: {

    login: {
      title: '',
      body: [
        { type: 'spacer', h: 90 },
        { type: 'brand', text: 'BANK' },
        { type: 'text', value: 'Guten Tag', size: 26, align: 'center' },
        { type: 'text', value: 'Willkommen im Mobile Banking', muted: true, align: 'center' },
        { type: 'spacer', h: 140 },
        { type: 'button', label: 'Login mit Sicherheits-App', icon:'lock', to: 'home', target: 'login' },
        { type: 'text', value: 'Sie werden zur Sicherheits-App weitergeleitet', muted: true, size: 11, align: 'center' }
      ]
    },

    home: {
      title: 'Startseite',
      body: [
        { type: 'modal', id: 'umfrage', once: true, title: 'Gefällt Ihnen unser Mobile Banking?',
          actions: [ { label: 'Nicht besonders', target: 'umfrage-nein' },
                     { label: 'Ja, sehr', target: 'umfrage-ja' } ] },
        { type: 'quickrow', items: [
            { label: 'Scan & Upload', icon:'scan', target: 'quick-scan' },
            { label: 'Kontoübertrag', icon:'exchange', to: 'uebertrag', target: 'quick-kontouebertrag' },
            { label: 'Zahlung an Karte', icon:'cardpay', target: 'quick-karte' } ] },
        { type: 'balance', label: 'Total Konten', sub: '1 Bankbeziehung', amount: 'CHF 15’224.80' },
        { type: 'promo', title: 'Jetzt 2.9 % Zins sichern',
          text: 'Eröffnen Sie das Sparkonto plus und profitieren Sie bis zum 31. August von einem Vorzugszins.',
          cta: 'Mehr erfahren' },
        { type: 'module', title: 'Transaktionen', target: 'mod-transaktionen',
          amount: 'CHF 2’478.19', compare: '▼ CHF 484.17 gegenüber Vormonat',
          bars: [ { m: 'Apr', v: 2960 }, { m: 'Mai', v: 3310 }, { m: 'Jun', v: 2740 },
                  { m: 'Jul', v: 2962 }, { m: 'Aug', v: 2478, now: true } ] },
        { type: 'module', title: 'Abos', target: 'mod-abos',
          amount: 'CHF 94.65', compare: 'Bezahlt im laufenden Monat',
          subs: [ { name: 'Spotify', cycle: 'monatlich · 12. des Monats', amount: 'CHF 12.95', color: '#1db954' },
                  { name: 'Adobe', cycle: 'monatlich · 3. des Monats', amount: 'CHF 24.20', color: '#da1f26' },
                  { name: 'Netflix', cycle: 'monatlich · 8. des Monats', amount: 'CHF 19.90', color: '#b81d24' },
                  { name: 'Fitnessabo', cycle: 'monatlich · 1. des Monats', amount: 'CHF 37.60', color: '#2c4a6e' } ] },
        { type: 'text', value: 'Konten', muted: true, size: 11 },
        { type: 'list', items: [
            { label: 'Privatkonto', icon: 'accounts', sub: 'CH00 0000 0000 0000 0000 0', right: 'CHF 3’184.60', to: 'privatkonto', target: 'home-privat' },
            { label: 'Sparkonto', icon: 'accounts', sub: 'CH00 0000 0000 0000 0000 1', right: 'CHF 12’040.20', to: 'sparkonto', target: 'home-spar' },
            { label: 'Vorsorgekonto 3a', icon: 'shield', sub: 'CH00 0000 0000 0000 0000 2', right: 'CHF 0.00', target: 'home-3a' } ] }
      ],
      tabbar: [ { label: 'Home', icon:'home', to: 'home', target: 'tab-home' },
                { label: 'Zahlungen', icon:'payments', to: 'zahlungsarten', target: 'tab-zahlungen' },
                { label: 'Konten', icon:'accounts', target: 'tab-konten' },
                { label: 'Karten', icon:'cards', target: 'tab-karten' },
                { label: 'Mehr', icon:'more', target: 'tab-mehr' } ]
    },

    /* Sackgasse: die Bezeichnung legt die richtige Handlung nahe,
       die Funktion erlaubt jedoch nur Umbuchungen zwischen eigenen Konten. */
    uebertrag: {
      title: 'Kontoübertrag',
      deadEnd: 'Kontoübertrag erlaubt nur eigene Konten',
      body: [
        { type: 'text', value: 'Übertrag zwischen eigenen Konten', size: 15 },
        { type: 'list', items: [
            { label: 'Privatkonto', icon:'accounts', sub: 'CHF 3’184.60', target: 'ue-privat' },
            { label: 'Sparkonto', icon:'accounts', sub: 'CHF 12’040.20', target: 'ue-spar' },
            { label: 'Vorsorgekonto 3a', icon:'shield', sub: 'CHF 0.00', target: 'ue-3a' } ] },
        { type: 'hint', value: 'Für Zahlungen an Dritte verwenden Sie bitte den Bereich Zahlungen.' },
        { type: 'button', label: 'Zurück', to: 'home', target: 'ue-zurueck', ghost: true }
      ]
    },

    zahlungsarten: {
      title: 'Neue Zahlung',
      body: [
        { type: 'list', dense: true, items: [
            { label: 'Ihre Empfänger', icon:'users', target: 'za-empfaenger' },
            { label: 'Kontoübertrag', icon:'exchange', to: 'uebertrag', target: 'za-kontouebertrag' },
            { label: 'Inlandzahlung', icon:'pin', to: 'konto-wahl', target: 'za-inland' },
            { label: 'Auslandzahlung', icon:'globe', target: 'za-ausland' },
            { label: 'Zahlung an Karte', icon:'cardpay', target: 'za-karte' },
            { label: 'Vorsorge 3a-Einzahlung', icon:'shield', target: 'za-3a' },
            { label: 'QR-Zahlung', icon:'qr', target: 'za-qr' } ] }
      ]
    },

    'konto-wahl': {
      title: 'Zahlung von',
      body: [
        { type: 'text', value: 'Konten', muted: true, size: 11 },
        { type: 'list', items: [
            { label: 'Privatkonto', icon:'accounts', sub: 'CHF 3’184.60', to: 'empfaenger', target: 'kw-privat' },
            { label: 'Sparkonto', icon:'accounts', sub: 'CHF 12’040.20', to: 'empfaenger', target: 'kw-spar' },
            { label: 'Vorsorgekonto 3a', icon:'shield', sub: 'CHF 0.00', to: 'empfaenger', target: 'kw-3a' } ] }
      ]
    },

    empfaenger: {
      title: 'Empfänger erfassen',
      body: [
        { type: 'form', fields: [
            { name: 'name',    label: 'Name des Empfängers', required: true },
            { name: 'strasse', label: 'Strasse' },
            { name: 'nummer',  label: 'Nummer' },
            { name: 'plz',     label: 'PLZ' },
            { name: 'ort',     label: 'Ort', required: true },
            { name: 'land',    label: 'Land', required: true, select: ['Schweiz','Deutschland','Österreich','Frankreich','Italien'] },
            { name: 'iban',    label: 'IBAN', required: true, validate: 'iban' } ] },
        { type: 'button', label: 'Fertig', to: 'betrag', target: 'emp-fertig', validates: true }
      ]
    },

    betrag: {
      title: 'Betrag',
      body: [
        { type: 'form', fields: [ { name: 'betrag', label: 'Betrag CHF', required: true, numeric: true, validate: 'amount' } ] },
        { type: 'button', label: 'Weiter', to: 'optionen', target: 'betrag-weiter', validates: true }
      ]
    },

    optionen: {
      title: 'Inlandzahlung',
      body: [
        { type: 'toggle', label: 'Termin-Zahlung', name: 'termin' },
        { type: 'field-inline', label: 'Ausführungsdatum', value: 'sofort' },
        { type: 'toggle', label: 'Dauerauftrag', name: 'dauer' },
        { type: 'field-inline', label: 'Mitteilung für Empfänger', value: 'optional' },
        { type: 'field-inline', label: 'Referenznummer (ESR)', value: 'optional' },
        { type: 'button', label: 'Weiter', to: 'pruefen', target: 'opt-weiter' }
      ]
    },

    pruefen: {
      title: 'Überprüfen',
      body: [
        { type: 'summary' },
        { type: 'button', label: 'Bestätigen', to: 'fertig', target: 'pruefen-bestaetigen' },
        { type: 'button', label: 'Bearbeiten', to: 'empfaenger', target: 'pruefen-bearbeiten', ghost: true }
      ]
    },

    fertig: {
      title: '',
      final: true,
      body: [
        { type: 'spacer', h: 120 },
        { type: 'text', value: 'Auftrag erstellt', size: 20, align: 'center' },
        { type: 'text', value: 'Ihr Auftrag wurde entgegengenommen und wird bei entsprechendem Guthaben ausgeführt.', muted: true, align: 'center', size: 12 }
      ]
    }
  }
},

kartensperrung: {
  id: 'kartensperrung',
  title: 'Kartensperrung',
  task: 'Ihre Kreditkarte ist nicht mehr auffindbar. Sperren Sie die Karte und lassen Sie eine neue zusenden.',
  start: 'login',
  screens: {

    login: {
      title: '',
      body: [
        { type: 'spacer', h: 90 },
        { type: 'brand', text: 'BANK' },
        { type: 'text', value: 'Guten Tag', size: 26, align: 'center' },
        { type: 'text', value: 'Willkommen im Mobile Banking', muted: true, align: 'center' },
        { type: 'spacer', h: 140 },
        { type: 'button', label: 'Login mit Sicherheits-App', icon: 'lock', to: 'home', target: 'login' }
      ]
    },

    home: {
      title: 'Startseite',
      body: [
        { type: 'modal', once: true, title: 'Gefällt Ihnen unser Mobile Banking?',
          actions: [ { label: 'Nicht besonders', target: 'umfrage-nein' },
                     { label: 'Ja, sehr', target: 'umfrage-ja' } ] },
        { type: 'quickrow', items: [
            { label: 'Scan & Upload', icon: 'scan', target: 'quick-scan' },
            { label: 'Kontoübertrag', icon: 'exchange', target: 'quick-kontouebertrag' },
            { label: 'Zahlung an Karte', icon: 'cardpay', target: 'quick-karte' } ] },
        { type: 'balance', label: 'Total Konten', sub: '1 Bankbeziehung', amount: 'CHF 15’224.80' },
        { type: 'promo', title: 'Reisen Sie sorgenfrei',
          text: 'Mit der Kreditkarte Gold inklusive Reiseversicherung. Jetzt upgraden.',
          cta: 'Angebot ansehen' },
        { type: 'module', title: 'Transaktionen', target: 'mod-transaktionen',
          amount: 'CHF 2’478.19', compare: '▼ CHF 484.17 gegenüber Vormonat',
          bars: [ { m: 'Apr', v: 2960 }, { m: 'Mai', v: 3310 }, { m: 'Jun', v: 2740 },
                  { m: 'Jul', v: 2962 }, { m: 'Aug', v: 2478, now: true } ] },
        { type: 'module', title: 'Abos', target: 'mod-abos',
          amount: 'CHF 94.65', compare: 'Bezahlt im laufenden Monat',
          subs: [ { name: 'Spotify', cycle: 'monatlich · 12. des Monats', amount: 'CHF 12.95', color: '#1db954' },
                  { name: 'Adobe', cycle: 'monatlich · 3. des Monats', amount: 'CHF 24.20', color: '#da1f26' },
                  { name: 'Netflix', cycle: 'monatlich · 8. des Monats', amount: 'CHF 19.90', color: '#b81d24' },
                  { name: 'Fitnessabo', cycle: 'monatlich · 1. des Monats', amount: 'CHF 37.60', color: '#2c4a6e' } ] },
        { type: 'text', value: 'Konten', muted: true, size: 11 },
        { type: 'list', items: [
            { label: 'Privatkonto', icon: 'accounts', sub: 'CH00 0000 0000 0000 0000 0', right: 'CHF 3’184.60',  target: 'home-privat' },
            { label: 'Sparkonto', icon: 'accounts', sub: 'CH00 0000 0000 0000 0000 1', right: 'CHF 12’040.20',  target: 'home-spar' },
            { label: 'Vorsorgekonto 3a', icon: 'shield', sub: 'CH00 0000 0000 0000 0000 2', right: 'CHF 0.00', target: 'home-3a' } ] }
      ],
      tabbar: [ { label: 'Home', icon:'home', to: 'home', target: 'tab-home' },
                { label: 'Zahlungen', icon:'payments', target: 'tab-zahlungen' },
                { label: 'Konten', icon:'accounts', to: 'konten', target: 'tab-konten' },
                { label: 'Karten', icon:'cards', to: 'karten', target: 'tab-karten' },
                { label: 'Mehr', icon:'more', target: 'tab-mehr' } ]
    },

    karten: {
      title: 'Karten',
      body: [
        { type: 'text', value: 'Kreditkarten', muted: true, size: 11 },
        { type: 'list', items: [
            { label: 'Standard', icon: 'cards', sub: '•••• 3152 · Kevin A. Muster', to: 'kreditkarte', target: 'k-kredit' } ] },
        { type: 'text', value: 'Debitkarten', muted: true, size: 11 },
        { type: 'list', items: [
            { label: 'Debit Mastercard', icon: 'cards', sub: '•••• 3061 · Kevin A. Muster', to: 'debitkarte', target: 'k-debit' } ] }
      ],
      tabbar: [ { label: 'Home', icon:'home', to: 'home', target: 'tab-home' },
                { label: 'Zahlungen', icon:'payments', target: 'tab-zahlungen' },
                { label: 'Konten', icon:'accounts', to: 'konten', target: 'tab-konten' },
                { label: 'Karten', icon:'cards', to: 'karten', target: 'tab-karten' },
                { label: 'Mehr', icon:'more', target: 'tab-mehr' } ]
    },

    kreditkarte: {
      title: 'Kreditkarte',
      body: [
        { type: 'card', variant: 'credit', type_: 'Standard', number: '•••• •••• •••• 3152',
          holder: 'KEVIN A. MUSTER', brand: 'Kreditkarte' },
        { type: 'quickrow', variant: 'card', items: [
            { label: 'Details', icon: 'eye', target: 'kk-details' },
            { label: 'Sperren', icon: 'lock', to: 'dialog', target: 'kk-sperren' },
            { label: 'Zahlung', icon: 'cardpay', target: 'kk-zahlung' } ] },
        { type: 'kv', rows: [
            ['Monatslimite', 'CHF 2’000.00'],
            ['Kartensaldo', 'CHF 0.00'],
            ['Verfügbar', 'CHF 2’000.00'],
            ['Aktueller Abrechnungszeitraum', 'keine Transaktionen'] ] },
        { type: 'list', dense: true, items: [
            { label: 'Zur Wallet hinzufügen', icon: 'cardpay', target: 'kk-wallet' },
            { label: 'PIN anzeigen', icon: 'lock', target: 'kk-pin' },
            { label: 'Limite anpassen', icon: 'more', target: 'kk-limite' } ] }
      ]
    },

    debitkarte: {
      title: 'Debitkarte',
      body: [
        { type: 'card', variant: 'debit', type_: 'Debit Mastercard', number: '•••• •••• •••• 3061',
          holder: 'KEVIN A. MUSTER', brand: 'Debitkarte' },
        { type: 'kv', rows: [
            ['Verknüpftes Konto', 'Privatkonto'],
            ['Kontostand', 'CHF 3’184.60'] ] },
        { type: 'hint', value: 'Die Verwaltung von Debitkarten erfolgt im Bereich Konten.' },
        { type: 'button', label: 'Zurück zu Karten', to: 'karten', target: 'dk-zurueck', ghost: true }
      ]
    },

    dialog: {
      title: 'Karte sperren',
      body: [
        { type: 'decision',
          title: 'Karte sperren oder temporär deaktivieren?',
          text: 'Anstatt die Karte zu sperren, können Sie sie innerhalb von Sekunden für Einkäufe, digitale Wallets und Bargeldbezüge temporär deaktivieren. So können Sie die Karte einfach selbst reaktivieren. Für deaktivierte Karten fallen dieselben Gebühren an wie für aktivierte.',
          primary: { label: 'Temporär deaktivieren', target: 'dlg-temporaer' },
          secondary: { label: 'Sperren und ersetzen', to: 'sperren', target: 'dlg-sperren' } },
        { type: 'text', value: 'Kartenverwaltung', muted: true, size: 11 }
      ]
    },

    sperren: {
      title: 'Karte sperren',
      body: [
        { type: 'text', value: 'Karte sperren und kostenlos eine neue erhalten', size: 15 },
        { type: 'card', variant: 'blocked', type_: 'Standard', number: '•••• •••• •••• 3152',
          holder: 'KEVIN A. MUSTER', brand: 'wird ersetzt' },
        { type: 'kv', rows: [
            ['Versandadresse', 'Musterweg 5, 5722 Musterhausen'],
            ['Lieferung', '5 bis 7 Arbeitstage'] ] },
        { type: 'hint', value: 'Sollen wir die neue Karte an eine andere Adresse senden? Aktualisieren Sie dafür Ihre Domizil- oder Versandadresse im Profil.' },
        { type: 'danger', label: 'Karte sperren und ersetzen', to: 'bestaetigen', target: 'sp-weiter' },
        { type: 'button', label: 'Abbrechen', to: 'kreditkarte', target: 'sp-abbrechen', ghost: true }
      ]
    },

    bestaetigen: {
      title: 'Karte sperren',
      body: [
        { type: 'text', value: 'Karte sperren und kostenlos eine neue erhalten', size: 15 },
        { type: 'card', variant: 'blocked', type_: 'Standard', number: '•••• •••• •••• 3152',
          holder: 'KEVIN A. MUSTER', brand: 'wird ersetzt' },
        { type: 'confirm',
          title: 'Karte endgültig sperren?',
          text: 'Die Karte kann danach nicht mehr verwendet werden. Laufende Daueraufträge und hinterlegte Zahlungen werden ungültig.',
          address: ['Kevin A. Muster', 'Musterweg 5', '5722 Musterhausen'],
          confirm: { label: 'Jetzt sperren', to: 'fertig', target: 'best-sperren' },
          cancel:  { label: 'Abbrechen', to: 'sperren', target: 'best-abbrechen' } }
      ]
    },

    fertig: {
      title: '',
      final: true,
      body: [
        { type: 'spacer', h: 120 },
        { type: 'text', value: 'Karte gesperrt', size: 20, align: 'center' },
        { type: 'text', value: 'Die Ersatzkarte wird an die hinterlegte Versandadresse geschickt.', muted: true, align: 'center', size: 12 }
      ]
    }
  }
},

kontouebersicht: {
  id: 'kontouebersicht',
  title: 'Kontoübersicht',
  task: 'Finden Sie heraus, wie viel Geld Ihnen auf dem Privatkonto heute tatsächlich zur Verfügung steht.',
  start: 'login',
  screens: {

    login: {
      title: '',
      body: [
        { type: 'spacer', h: 90 },
        { type: 'brand', text: 'BANK' },
        { type: 'text', value: 'Guten Tag', size: 26, align: 'center' },
        { type: 'spacer', h: 160 },
        { type: 'button', label: 'Login mit Sicherheits-App', icon: 'lock', to: 'home', target: 'login' }
      ]
    },

    home: {
      title: 'Startseite',
      body: [
        { type: 'modal', once: true, title: 'Gefällt Ihnen unser Mobile Banking?',
          actions: [ { label: 'Nicht besonders', target: 'umfrage-nein' },
                     { label: 'Ja, sehr', target: 'umfrage-ja' } ] },
        { type: 'quickrow', items: [
            { label: 'Scan & Upload', icon: 'scan', target: 'quick-scan' },
            { label: 'Kontoübertrag', icon: 'exchange', target: 'quick-kontouebertrag' },
            { label: 'Zahlung an Karte', icon: 'cardpay', target: 'quick-karte' } ] },
        { type: 'balance', label: 'Total Konten', sub: '1 Bankbeziehung', amount: 'CHF 15’224.80' },
        { type: 'promo', title: 'Ihr Vorsorge-Check',
          text: 'Prüfen Sie in drei Minuten, ob Ihre Vorsorge auf Kurs ist.', cta: 'Check starten' },
        { type: 'module', title: 'Transaktionen', target: 'mod-transaktionen',
          amount: 'CHF 2’478.19', compare: '▼ CHF 484.17 gegenüber Vormonat',
          bars: [ { m: 'Apr', v: 2960 }, { m: 'Mai', v: 3310 }, { m: 'Jun', v: 2740 },
                  { m: 'Jul', v: 2962 }, { m: 'Aug', v: 2478, now: true } ] },
        { type: 'module', title: 'Abos', target: 'mod-abos',
          amount: 'CHF 94.65', compare: 'Bezahlt im laufenden Monat',
          subs: [ { name: 'Spotify', cycle: 'monatlich · 12. des Monats', amount: 'CHF 12.95', color: '#1db954' },
                  { name: 'Adobe', cycle: 'monatlich · 3. des Monats', amount: 'CHF 24.20', color: '#da1f26' },
                  { name: 'Netflix', cycle: 'monatlich · 8. des Monats', amount: 'CHF 19.90', color: '#b81d24' },
                  { name: 'Fitnessabo', cycle: 'monatlich · 1. des Monats', amount: 'CHF 37.60', color: '#2c4a6e' } ] },
        { type: 'text', value: 'Konten', muted: true, size: 11 },
        { type: 'list', items: [
            { label: 'Privatkonto', icon: 'accounts', sub: 'CH00 0000 0000 0000 0000 0', right: 'CHF 3’184.60',  target: 'home-privat' },
            { label: 'Sparkonto', icon: 'accounts', sub: 'CH00 0000 0000 0000 0000 1', right: 'CHF 12’040.20',  target: 'home-spar' },
            { label: 'Vorsorgekonto 3a', icon: 'shield', sub: 'CH00 0000 0000 0000 0000 2', right: 'CHF 0.00', target: 'home-3a' } ] }
      ],
      tabbar: [ { label: 'Home', icon:'home', to: 'home', target: 'tab-home' },
                { label: 'Zahlungen', icon:'payments', target: 'tab-zahlungen' },
                { label: 'Konten', icon:'accounts', to: 'konten', target: 'tab-konten' },
                { label: 'Karten', icon:'cards', to: 'karten', target: 'tab-karten' },
                { label: 'Mehr', icon:'more', target: 'tab-mehr' } ]
    },

    konten: {
      title: 'Konten',
      body: [
        { type: 'list', items: [
            { label: 'Privatkonto', icon: 'accounts', sub: 'CH00 0000 0000 0000 0000 0', right: 'CHF 3’184.60', to: 'privatkonto', target: 'kt-privat' },
            { label: 'Sparkonto', icon: 'accounts', sub: 'CH00 0000 0000 0000 0000 1', right: 'CHF 12’040.20', to: 'sparkonto', target: 'kt-spar' },
            { label: 'Vorsorgekonto 3a', icon: 'shield', sub: 'CH00 0000 0000 0000 0000 2', right: 'CHF 0.00', target: 'kt-3a' } ] }
      ],
      tabbar: [ { label: 'Home', icon:'home', to: 'home', target: 'tab-home' },
                { label: 'Zahlungen', icon:'payments', target: 'tab-zahlungen' },
                { label: 'Konten', icon:'accounts', to: 'konten', target: 'tab-konten' },
                { label: 'Karten', icon:'cards', to: 'karten', target: 'tab-karten' },
                { label: 'Mehr', icon:'more', target: 'tab-mehr' } ]
    },

    /* Der Kontosaldo weicht vom Betrag auf der Startseite ab.
       Welcher Wert verfügbar ist, wird nicht erklärt. */
    privatkonto: {
      title: 'Privatkonto',
      body: [
        { type: 'balance', label: 'Kontosaldo', sub: 'CH00 0000 0000 0000 0000 0', amount: 'CHF 3’179.05' },
        { type: 'transactions', items: [
            { group: 'Heute' },
            { name: 'ALDI SUISSE 58', ref: '20414306-0 12/27, Zahlung D...', date: '19.08.2026', amount: 'CHF -51.25', running: 'CHF 3’179.05' },
            { name: 'MICROSOFT*XBOX G...', ref: '20414306-0 12/27, Zahlung D...', date: '19.08.2026', amount: 'CHF -19.77', running: 'CHF 3’230.30' },
            { group: 'Gestern' },
            { name: 'MUSTER, ANNA', ref: 'Gutschrift TWINT', date: '18.08.2026', amount: 'CHF 19.90', running: 'CHF 3’250.07' },
            { name: 'COOP-5528 ZH BIRME...', ref: '20414306-0 12/27, Zahlung De...', date: '18.08.2026', amount: 'CHF -5.95', running: 'CHF 3’230.17' },
            { name: 'UBER *EATS PENDI...', ref: '20414306-0 12/27, Zahlung D...', date: '18.08.2026', amount: 'CHF -69.10', running: 'CHF 3’236.12' },
            { group: 'Letzte Woche' },
            { name: 'MUSTER, PETER', ref: 'Gutschrift TWINT', date: '15.08.2026', amount: 'CHF 24.00', running: 'CHF 3’305.22' },
            { name: 'LE CAFE BAR', ref: '20414306-0 12/27, Zahlung D...', date: '15.08.2026', amount: 'CHF -14.95', running: 'CHF 3’281.22' },
            { name: 'KIOSK SMOKING, ACKER...', ref: '20414306-0 12/27, Zahlung D...', date: '15.08.2026', amount: 'CHF -11.00', running: 'CHF 3’296.17' } ] }
      ],
      tabbar: [ { label: 'Home', icon:'home', to: 'home', target: 'tab-home' },
                { label: 'Zahlungen', icon:'payments', target: 'tab-zahlungen' },
                { label: 'Konten', icon:'accounts', to: 'konten', target: 'tab-konten' },
                { label: 'Karten', icon:'cards', target: 'tab-karten' },
                { label: 'Mehr', icon:'more', target: 'tab-mehr' } ]
    },

    sparkonto: {
      title: 'Sparkonto',
      body: [
        { type: 'balance', label: 'Kontosaldo', sub: 'CH00 0000 0000 0000 0000 1', amount: 'CHF 12’040.20' },
        { type: 'text', value: 'Keine Bewegungen im gewählten Zeitraum.', muted: true },
        { type: 'button', label: 'Zurück zu Konten', to: 'konten', target: 'sp-zurueck', ghost: true }
      ],
      tabbar: [ { label: 'Home', icon:'home', to: 'home', target: 'tab-home' },
                { label: 'Zahlungen', icon:'payments', target: 'tab-zahlungen' },
                { label: 'Konten', icon:'accounts', to: 'konten', target: 'tab-konten' },
                { label: 'Karten', icon:'cards', target: 'tab-karten' },
                { label: 'Mehr', icon:'more', target: 'tab-mehr' } ]
    }
  }
}

};