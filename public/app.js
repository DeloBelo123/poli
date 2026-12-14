import { QUESTION, PHASES, POSITIONS, GROUPS, BOOKS, TASKS, SOLUTIONS, CRITERIA, ROLES, RESOLUTION, REFORMS, RUBRIC, SOURCES, GLOSSARY } from './content.mjs';

const $ = s => document.querySelector(s);
const h = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const words = value => String(value || '').trim().split(/\s+/).filter(Boolean).length;
const store = { get(k, fallback = null) { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } }, set(k, value) { try { localStorage.setItem(k, JSON.stringify(value)); } catch {} } };
const S = { room: null, mode: 'student', token: '', snap: null, view: 0, stream: null, network: [], bookPage: 0, localQuiz: null, showScaffold: false, connected: false, print: false };
let modalTrigger = null;

const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const chevron = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 5 7 7-7 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const iconBook = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5c-3-2-7-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-2-1-6-1-9 1Zm0 0v15" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
const iconGroup = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="8" r="3" stroke="currentColor" stroke-width="1.5"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
const brand = (light = false) => `<a href="/" class="brand${light ? ' brand-light' : ''}" aria-label="Veto-Labor Startseite"><span class="brand-symbol">V<span></span></span><span>Veto<span class="brand-lightweight">Labor</span><small>POLITIK · Q2</small></span></a>`;
const button = (label, action, type = 'primary', extra = '') => `<button class="btn btn-${type}" data-action="${action}" ${extra}>${label}</button>`;
function toast(message, error = false) { const el = $('#toast'); el.textContent = message; el.className = `visible${error ? ' error' : ''}`; clearTimeout(toast.timer); toast.timer = setTimeout(() => el.className = '', 5000); }
async function api(path, options = {}) {
  const res = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', ...(S.token ? { Authorization: `Bearer ${S.token}` } : {}), ...options.headers } });
  const data = await res.json(); if (!res.ok) throw new Error(data.error || 'Die Anfrage ist fehlgeschlagen.'); return data;
}
const draftKey = kind => `veto-draft:${S.room}:${S.snap?.me?.id || 'preview'}:${kind}`;
const saved = kind => S.snap?.me?.groupAnswers?.[kind] || S.snap?.me?.answers?.[kind] || {};
const values = kind => ({ ...saved(kind), ...store.get(draftKey(kind), {}) });
const editable = phase => !!S.snap?.me && S.snap.phase === phase && !S.snap.paused;
function field(name, label, value = '', placeholder = '', rows = 4, extra = '') { return `<label class="field"><span>${label}</span><textarea name="${h(name)}" rows="${rows}" placeholder="${h(placeholder)}" maxlength="12000" ${extra}>${h(value)}</textarea></label>`; }
function submitRow(kind, group = false) {
  const done = !!Object.keys(saved(kind)).length;
  return `<div class="submit-row"><button type="submit" class="btn btn-primary">${done ? 'Antwort aktualisieren' : group ? 'Gruppenantwort speichern' : 'Meine Antwort speichern'} ${arrow}</button><span class="save-status">${done ? 'Auf dem Kursserver gespeichert' : group ? 'Eine gemeinsame Abgabe pro Gruppe' : 'Dein Urteil bleibt zunächst privat'}</span></div>`;
}
function lockedMessage(phase) {
  if (S.mode === 'teacher') return '<p class="form-hint">Vorschau des Arbeitsauftrags. Die Lernenden bearbeiten ihn auf ihren eigenen Geräten.</p>';
  if (S.snap.paused) return '<p class="form-hint">Die Moderation hat die Eingabe für die Gesprächsphase pausiert. Dein Entwurf bleibt erhalten.</p>';
  return `<p class="form-hint">Du kannst die Aufgabe ansehen. Bearbeitung und Abgabe öffnet die Moderation in ${PHASES[phase].id}.</p>`;
}
function formWrap(kind, inner, group = false) {
  const phase = { initial: 0, book1: 1, interim: 3, retrieval: 4, theory: 4, book2: 5, reform: 5, judgement: 6, feedback: 7 }[kind];
  return `<form data-form="${kind}" class="answer-form"><fieldset ${editable(phase) ? '' : 'disabled'}>${inner}${editable(phase) ? submitRow(kind, group) : lockedMessage(phase)}</fieldset></form>`;
}
function positionChoices(value, name = 'position') {
  return `<div class="position-grid">${POSITIONS.map((p, i) => `<label class="position-option"><input type="radio" name="${name}" value="${p.id}" ${value === p.id ? 'checked' : ''} required><span><b>0${i + 1}</b>${p.label}<i aria-hidden="true"></i></span></label>`).join('')}</div>`;
}
function tallyView(tally, title, allowed) {
  if (!allowed || !tally?.counts) return `<div class="sealed"><span class="sealed-glyph">◌</span><h3>Erst nachdenken. Dann vergleichen.</h3><p>${tally?.total || 0} Antworten sind eingegangen. Die Moderation öffnet das gemeinsame Meinungsbild.</p></div>`;
  return `<div class="tally"><div class="section-label">${title}<span>${tally.total} Stimmen</span></div>${POSITIONS.map(p => `<div class="tally-row"><div><span>${p.short}</span><strong>${tally.counts[p.id]}</strong></div><div class="bar-track"><span style="width:${tally.total ? tally.counts[p.id] / tally.total * 100 : 0}%;background:${p.color}"></span></div></div>`).join('')}</div>`;
}
function councilSvg(votes = null, full = false) {
  const colors = { yes: '#4778dc', no: '#c76a4e', abstain: '#a5b2c7' };
  const outer = Array.from({ length: 10 }, (_, i) => { const a = Math.PI + .15 + i * (Math.PI - .3) / 9; return { x: 200 + Math.cos(a) * 157, y: 205 + Math.sin(a) * 157 }; });
  const inner = GROUPS.map((g, i) => { const a = Math.PI + .25 + i * (Math.PI - .5) / 4; return { ...g, x: 200 + Math.cos(a) * 109, y: 205 + Math.sin(a) * 109 }; });
  const elected = ['yes', 'yes', 'yes', 'yes', 'yes', 'yes', 'yes', 'no', 'no', 'abstain'];
  return `<svg class="council-svg" viewBox="0 0 400 270" role="img" aria-label="Sitzordnung mit fünf ständigen und zehn gewählten Mitgliedern"><path d="M35 205a165 165 0 0 1 330 0" fill="none" stroke="currentColor" opacity=".1"/><path d="M82 205a118 118 0 0 1 236 0" fill="none" stroke="currentColor" opacity=".1"/>${outer.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="10" fill="${full ? colors[elected[i]] : '#aec4eb'}"/>`).join('')}${inner.map(g => `<circle cx="${g.x}" cy="${g.y}" r="17" fill="${full && votes?.[g.id] ? colors[votes[g.id].choice] : '#122b50'}"/><text x="${g.x}" y="${g.y + 4}" text-anchor="middle" fill="white" font-size="9" font-family="sans-serif">${g.code}</text>`).join('')}<text x="200" y="200" text-anchor="middle" fill="currentColor" font-size="47" font-family="Georgia,serif">15</text><text x="200" y="224" text-anchor="middle" fill="currentColor" opacity=".65" font-size="12" font-family="sans-serif">Stimmen im Sicherheitsrat</text><path d="M155 252h90" stroke="currentColor" opacity=".15"/></svg>`;
}
function landing() {
  const recent = store.get('veto-last-room');
  $('#app').innerHTML = `<div class="landing"><header class="landing-header">${brand()}<nav><button class="text-btn" data-action="sources">Quellen & Begriffe</button></nav></header><main id="main"><section class="landing-hero"><div class="hero-copy"><div class="eyebrow"><span></span> INTERNATIONALE FRIEDENS- UND SICHERHEITSPOLITIK</div><h1>Wer entscheidet<br>über <em>Frieden?</em></h1><p class="hero-question">${QUESTION}</p><p class="hero-description">Versteht die Regeln. Verhandelt im Sicherheitsrat. Entwickelt euer eigenes Urteil.</p><div class="hero-actions">${button('Das Labor erkunden '+arrow, 'demo', 'primary')}</div><div class="hero-facts"><span><b>135</b> Minuten Unterricht</span><span><b>2</b> Einheiten</span><span><b>1</b> gemeinsame Problemfrage</span></div></div><div class="hero-visual"><div class="council-paper"><div class="paper-top"><span>DER UN-SICHERHEITSRAT</span><span>ART. 27</span></div>${councilSvg()}<div class="council-legend"><span><i class="dot permanent"></i>5 ständige Mitglieder</span><span><i class="dot elected"></i>10 gewählte Mitglieder</span></div><div class="paper-bottom"><strong>Eine Gegenstimme kann reichen.</strong><p>Wann ermöglicht eine Regel Frieden?<br>Wann steht sie ihm im Weg?</p></div></div><div class="margin-note">Erst verstehen.<br>Dann urteilen.</div></div></section>${recent ? `<div class="recent-room"><span>Zuletzt geöffnet: <b>${h(recent.code)}</b></span>${button('Fortsetzen '+arrow,'resume','text')}</div>` : ''}</main><footer class="landing-footer"><span>Veto-Labor · Politik Q2</span><span>Ein Unterrichtsprojekt zur politischen Urteilsbildung</span></footer></div>`;
}
async function navigate(code, mode = 'student', token = '') {
  S.stream?.close(); S.room = code; S.mode = mode; S.token = token || store.get(`veto-auth:${code}:${mode}`, '');
  history.pushState({}, '', `/?room=${encodeURIComponent(code)}${mode === 'projector' ? '&mode=projector' : `&type=${mode === 'teacher' ? 1 : 2}`}`);
  await loadRoom();
}
async function loadRoom() {
  try {
    S.snap = await api(`/api/rooms/${S.room}`); S.view = S.snap.phase;
    if (S.mode === 'teacher' && !S.snap.teacher) { teacherDenied(); return; }
    if (S.mode === 'student' && !S.snap.me) { joinScreen(); return; }
    store.set('veto-last-room', { code: S.room, mode: S.mode });
    connect(); render();
  } catch (error) { landing(); toast(error.message, true); }
}
function joinScreen() {
  $('#app').innerHTML = `<div class="join-page"><header class="landing-header">${brand()}<a class="text-btn" href="/">Zur Startseite</a></header><main id="main" class="join-page-main"><div class="join-intro"><span class="eyebrow">KURSRAUM ${h(S.room)}</span><h1>Schön, dass<br>du <em>dabei bist.</em></h1><p>${QUESTION}</p><div class="join-note">${iconGroup}<span>Findet euch in fünf flexibel großen Gruppen zusammen. Die Namen der Ratsmitglieder braucht ihr erst für die Simulation.</span></div></div><form class="join-card" data-form="join"><h2>Dein Zugang</h2><label class="field"><span>Anzeigename oder Kürzel</span><input name="name" placeholder="Zum Beispiel Alex" maxlength="32" autocomplete="nickname" required></label><div class="field"><span>Wähle deine Gruppe</span><div class="group-grid">${S.snap.groups.map(g => `<label class="group-choice"><input type="radio" name="groupId" value="${g.id}" required><span><b>Gruppe ${g.letter}</b><small>${h(g.name)}</small><em>${g.count} dabei</em></span></label>`).join('')}</div></div><button class="btn btn-primary wide" type="submit">Zum Unterricht ${arrow}</button><p class="form-hint">Es gibt keine feste Personenzahl pro Gruppe. Die Moderation hilft bei der Verteilung.</p></form></main></div>`;
}
function connect() {
  S.stream?.close();
  S.stream = new EventSource(`/api/rooms/${S.room}/events${S.token ? '?token=' + encodeURIComponent(S.token) : ''}`);
  S.stream.onopen = () => { S.connected = true; updateConnection(); };
  S.stream.onerror = () => { S.connected = false; updateConnection(); };
  S.stream.onmessage = event => {
    const next = JSON.parse(event.data);
    const changed = !S.snap || next.phase !== S.snap.phase || next.round !== S.snap.round || next.paused !== S.snap.paused || JSON.stringify(next.reveals) !== JSON.stringify(S.snap.reveals);
    const previous = S.snap?.phase; S.snap = next;
    if (next.phase !== previous && S.mode !== 'teacher') { S.view = next.phase; S.bookPage = 0; closeModal(); }
    if (next.paused && changed) closeModal();
    const typing = document.activeElement?.matches('input, textarea, select');
    if (!typing || changed) render();
    updateConnection();
  };
}
function updateConnection() { document.querySelectorAll('[data-connection]').forEach(e => { e.textContent = S.connected ? 'Live verbunden' : 'Verbindung wird hergestellt'; e.classList.toggle('offline', !S.connected); }); }
function sideBar() {
  return `<aside class="sidebar">${brand()}<div class="sidebar-room"><span class="dot ${S.connected ? 'online' : ''}"></span><span data-connection>Live verbunden</span><b>${h(S.room)}</b></div><nav class="phase-nav" aria-label="Unterrichtsphasen">${[1, 2].map(lesson => `<div class="lesson-label">EINHEIT ${String(lesson).padStart(2, '0')}<span>${lesson === 1 ? '75' : '60'} Min.</span></div>${PHASES.map((p, i) => p.lesson === lesson ? `<button class="phase-link ${S.view === i ? 'selected' : ''} ${S.snap.phase === i ? 'live' : ''}" data-action="view-phase" data-phase="${i}" ${S.mode !== 'teacher' && i > S.snap.unlocked ? 'disabled' : ''}><span class="phase-number">${i < S.snap.phase ? '✓' : String(i + 1).padStart(2, '0')}</span><span>${p.title}</span>${S.snap.phase === i ? '<i class="live-dot" aria-label="Aktuelle Phase"></i>' : ''}</button>` : '').join('')}`).join('')}</nav><div class="sidebar-bottom"><button class="resource-link" data-action="sources">${iconBook}<span>Wissen & Quellen</span>${chevron}</button>${S.snap.me ? `<button class="my-group" data-action="change-group"><span class="avatar">${h(S.snap.me.name.slice(0, 1))}</span><span><b>${h(S.snap.me.name)}</b><small>Gruppe ${GROUPS.find(g => g.id === S.snap.me.groupId)?.letter || 'wählen'}</small></span>${chevron}</button>` : ''}<a href="/" class="leave-link">Zur Startseite</a></div></aside>`;
}
function render() {
  if (!S.snap) return;
  if (S.mode === 'projector') return projector();
  const p = PHASES[S.view];
  $('#app').innerHTML = `<div class="app-shell">${sideBar()}<div class="workspace">${S.mode === 'teacher' ? moderation() : ''}<div class="mobile-tools"><button data-action="sources">${iconBook} Wissen & Quellen</button></div><main id="main" class="main-content"><div class="phase-kicker"><span>${p.id} / ${p.short}</span><span>Einheit ${p.lesson} · ${p.duration}</span></div><div class="phase-heading"><h1>${p.heading.split('\n').map(h).join('<br>')}</h1><p>${p.description}</p></div>${S.snap.paused ? '<div class="discussion-banner">Gesprächsphase · Legt die Geräte beiseite und hört einander zu.</div>' : ''}${S.mode !== 'teacher' && S.view > S.snap.unlocked ? lockedScreen() : phaseContent()}</main><footer class="workspace-footer"><span>${QUESTION}</span><span>${p.id} / P8</span></footer></div></div>`;
  updateTimer(); updateConnection();
}
function moderation() {
  const live = PHASES[S.snap.phase];
  return `<div class="moderation-bar"><div><span class="mod-label">MODERATION</span><strong>Live: ${live.id} · ${live.title}</strong></div><div class="moderation-actions">${S.view !== S.snap.phase ? button(`${PHASES[S.view].id} jetzt freigeben`, 'activate-phase', 'primary') : `<span class="muted">${S.snap.participantCount} Lernende</span>`}${button(S.snap.paused ? 'Weiterarbeiten' : 'Gesprächspause', 'toggle-pause', 'outline')}${button('QR anzeigen', 'invite', 'outline')}${button('Steuerung', 'controls', 'outline')}</div></div>`;
}
function lockedScreen() {
  const target = PHASES[S.view]; const live = PHASES[S.snap.phase];
  return `<div class="sealed locked-screen"><span class="sealed-glyph">◌</span><h3>Phase ${target.id} ist noch nicht freigegeben.</h3><p>Die Moderation öffnet diese Phase im Unterricht, wenn es so weit ist. Ihr seid gerade bei <b>${live.id} · ${h(live.title)}</b> (Raumcode ${h(S.room)}). Diese Ansicht schaltet automatisch um, sobald ${target.id} freigegeben wird.</p>${S.view !== S.snap.phase ? button(`Zur aktuellen Phase ${live.id}`, 'view-phase', 'outline', `data-phase="${S.snap.phase}"`) : ''}</div>`;
}
function teacherDenied() {
  $('#app').innerHTML = `<div class="join-page"><header class="landing-header">${brand()}<a class="text-btn" href="/?room=${encodeURIComponent(S.room)}&type=2">Zum Kurs (Lernenden-Ansicht)</a></header><main id="main" class="join-page-main"><div class="join-intro"><span class="eyebrow">MODERATION · KURSRAUM ${h(S.room)}</span><h1>Kein Moderationszugang<br>auf diesem <em>Gerät.</em></h1><p>Für die Moderationsansicht (?type=1) liegt in diesem Browser kein gültiger Schlüssel vor. Bitte öffne den Link auf dem Gerät der präsentierenden Person.</p><p><a class="btn btn-primary" href="/?room=${encodeURIComponent(S.room)}&type=2">Zum Kurs (Lernenden-Ansicht)</a></p><p><a class="text-btn" href="/?type=1">Neuen Kursraum für die Moderation erstellen</a></p></div></main></div>`;
}
function phaseContent() { return [entry, bookOne, simulation, debrief, theory, bookTwo, judgement, feedback][S.view](); }
function entry() {
  const v = values('initial');
  return `<section class="opening-case"><div class="case-copy"><span class="section-label">EIN ECHTES ABSTIMMUNGSERGEBNIS</span><h2>Hat die Mehrheit<br>entschieden?</h2><p>Am 25. Februar 2022 stimmte der Sicherheitsrat über den Entwurf S/2022/155 zur russischen Aggression gegen die Ukraine ab.</p><details class="quiet-details"><summary>Fall auflösen</summary><p>Russland stimmte dagegen und verhinderte als ständiges Mitglied die Annahme. China, Indien und die Vereinigten Arabischen Emirate enthielten sich. Das Ergebnis belegt eine Blockade des Entwurfs, nicht die Wirkung einer möglichen Umsetzung.</p><a href="${SOURCES[2][1]}" target="_blank" rel="noreferrer">UN-Quelle öffnen ↗</a></details></div><div class="vote-numbers"><div><b>11</b><span>dafür</span></div><div class="negative"><b>01</b><span>dagegen</span></div><div><b>03</b><span>Enthaltungen</span></div></div></section><div class="content-grid"><section class="panel"><div class="panel-heading"><span class="step-label">DEIN ERSTES URTEIL</span><span class="private-label">Persönlich</span></div><h2>Was denkst du jetzt?</h2><p class="muted">${QUESTION} Halte deine erste Position fest, auch wenn noch Fragen offen sind.</p>${formWrap('initial', positionChoices(v.position) + field('reason', 'Mein bisher wichtigster Grund', v.reason, 'Ich denke das, weil …', 3, 'required'))}</section><aside class="panel panel-soft">${tallyView(S.snap.initial, 'Das erste Meinungsbild', S.mode === 'teacher' || S.snap.reveals.initial)}${S.mode === 'teacher' ? revealButton('initial', 'Meinungsbild') : ''}<div class="aside-note"><span>Offen bleiben</span><p>Eine unveränderte Position kann später besser begründet sein. Auch das ist Lernfortschritt.</p></div></aside></div>`;
}
function revealButton(key, label) { return button(`${S.snap.reveals[key] ? label + ' verbergen' : label + ' freigeben'}`, 'reveal', 'outline', `data-key="${key}"`); }
function bookMaterial(kind) {
  const book = BOOKS[kind]; const page = book.pages[S.bookPage % book.pages.length];
  return `<aside class="material-pane"><div class="material-top"><span>${iconBook} ORIGINALMATERIAL</span><div>${book.pages.map(p => `<button class="page-tab ${p === page ? 'active' : ''}" data-action="book-page" data-page="${book.pages.indexOf(p)}">${p}</button>`).join('')}</div></div><button class="book-image-button" data-action="open-book" data-page="${page}" aria-label="Buchseite ${page} groß öffnen"><img src="/assets/book/${page}.jpg" alt="Originalfoto der bereitgestellten Buchseite ${page}" loading="lazy"><span>Seite ${page} groß lesen ${arrow}</span></button><div class="material-note"><strong>${book.title}</strong><p>${book.focus}</p><small>Von dir bereitgestelltes Buchmaterial · ${book.materials}</small></div></aside>`;
}
function bookTask(kind) {
  const v = values(kind); const book = BOOKS[kind];
  const inner = `<div class="task-intro"><span class="step-label">GEMEINSAM ERARBEITEN</span><h2>Am Material begründen.</h2><p>${book.reading}</p></div>${TASKS[kind].map(t => `<section class="book-task"><span class="task-number">${t.title}</span><h3>${t.label}</h3><p>${t.prompt}</p>${field(t.key, 'Eure Antwort mit Materialbeleg', v[t.key], t.placeholder, 4)}</section>`).join('')}`;
  return `<section class="book-task-pane">${S.snap.me && !S.snap.me.groupId ? '<p class="notice">Wähle zuerst deine Gruppe, um gemeinsam abzugeben.</p>' : ''}${formWrap(kind, inner, true)}</section>`;
}
function solutionSection(kind) {
  return `<section class="knowledge-section"><div class="section-title"><div><span class="step-label">ERGEBNISSE SICHERN</span><h2>Unsere gemeinsame Grundlage.</h2></div>${S.mode === 'teacher' ? revealButton(kind, 'Sicherung') : ''}</div>${S.snap.reveals[kind] || S.mode === 'teacher' ? `<div class="solution-list">${SOLUTIONS[kind].map((s, i) => `<article><span>0${i + 1}</span><p>${s}</p></article>`).join('')}</div>${kind === 'book1' ? rulesPractice() : reformProcedure()}` : '<p class="locked-note">Die Sicherung öffnet die Moderation nach eurer Arbeitsphase. Nutzt zunächst die Buchseiten.</p>'}</section>`;
}
function groupReview(kind) {
  if (!S.snap.teacher) return S.snap.spotlight?.kind === kind ? spotlightView() : '';
  return `<section class="knowledge-section"><div class="section-title"><div><span class="step-label">GRUPPENERGEBNISSE / NUR MODERATION</span><h2>Welche Belege habt ihr gefunden?</h2></div></div><div class="proposal-board">${GROUPS.map(g => {
    const data = S.snap.teacher.groupAnswers[g.id]?.[kind];
    return `<article><div class="section-label">Gruppe ${g.letter}<span>${data ? 'Gespeichert' : 'Noch offen'}</span></div>${data ? TASKS[kind].map(t => `<details><summary>${t.label}</summary><p>${h(data[t.key] || 'Noch keine Antwort.')}</p></details>`).join('') + button('Am Beamer teilen', 'spotlight', 'outline', `data-group="${g.id}" data-kind="${kind}"`) : '<p class="muted">Hier erscheinen die abgegebenen Gruppenantworten.</p>'}</article>`;
  }).join('')}</div></section>`;
}
function bookOne() { return `<div class="assignment-banner">${iconBook}<div><b>Buchseiten 468–469</b><span>Individuell lesen, in der Gruppe bearbeiten, gemeinsam sichern.</span></div><span>15 Min.</span></div><div class="book-layout">${bookMaterial('book1')}${bookTask('book1')}</div>${groupReview('book1')}${solutionSection('book1')}`; }
function rulesPractice() {
  return `<div class="rule-card"><h3>Die Regel im Test</h3><p>Bei Sachentscheidungen: mindestens neun Ja-Stimmen und kein Nein eines ständigen Mitglieds. Eine Enthaltung ist kein Veto.</p><form data-form="rules"><div class="rule-questions">${[
    ['a', '9 Ja, eine Vetomacht enthält sich, kein P5-Nein'], ['b', '14 Ja, eine Vetomacht stimmt dagegen'], ['c', '8 Ja, kein Veto']
  ].map(([id, label]) => `<label>${label}<select name="${id}" required><option value="">Entscheide …</option><option value="yes">Angenommen</option><option value="no">Nicht angenommen</option></select></label>`).join('')}</div><button type="submit" class="btn btn-outline">Antworten prüfen</button><div class="quiz-feedback" aria-live="polite">${S.localQuiz || ''}</div></form><small>Bei Verfahrensfragen gilt kein Veto. Für bestimmte Streitentscheidungen enthält Art. 27 Abs. 3 eine Enthaltungsvorschrift. Unser Simulationsfall betrifft Kapitel VII.</small></div>`;
}
function councilResults() {
  const c = S.snap.council;
  if (!c.votes || (!S.snap.reveals.council && S.mode !== 'teacher')) return `<div class="sealed council-sealed">${councilSvg()}<h3>${c.submitted} von 5 Delegationen haben abgestimmt.</h3><p>Die Einzelstimmen bleiben bis zur Freigabe verborgen.</p></div>`;
  return `<div class="council-result-grid"><div>${councilSvg(c.votes, true)}<div class="vote-key"><span><i style="background:#4778dc"></i>Ja</span><span><i style="background:#c76a4e"></i>Nein</span><span><i style="background:#a5b2c7"></i>Enthaltung</span></div></div><div class="outcome-comparison">${[[c.withVeto, 'Mit Vetorecht'], [c.withoutVeto, 'Ohne Vetorecht · Modell']].map(([r, label]) => `<article class="outcome ${r?.complete && r.accepted ? 'accepted' : ''}"><span>${label}</span><h3>${!r?.complete ? 'Abstimmung läuft' : r.accepted ? 'Angenommen' : r.yes < 9 ? 'Zu wenige Ja-Stimmen' : 'Durch Veto blockiert'}</h3><p>${r?.yes || 0} Ja · ${r?.no || 0} Nein · ${r?.abstain || 0} Enthaltungen${r?.complete ? '' : ` · ${r?.missing} Stimmen fehlen`}</p></article>`).join('')}<small>Im Vergleichsmodell bleiben Entwurf, Stimmen und Neun-Stimmen-Schwelle gleich. Es ändert sich ausschließlich das besondere Blockaderecht.</small></div></div><div class="delegation-results">${GROUPS.map(g => `<div><span>${g.flag} ${g.name}</span><b>${{ yes: 'Ja', no: 'Nein', abstain: 'Enthaltung' }[c.votes[g.id]?.choice] || 'Offen'}</b></div>`).join('')}</div>`;
}
function simulation() {
  const group = GROUPS.find(g => g.id === S.snap.me?.groupId); const role = ROLES[group?.id];
  const own = S.snap.me?.ownVote;
  return `<div class="simulation-top"><section class="case-brief"><span class="step-label">FIKTIVER FALL / NORIA</span><h2>Schützen. Prüfen. Verhandeln.</h2><p>Ein bewaffneter Konflikt bedroht die Zivilbevölkerung. Berichte dokumentieren schwere Übergriffe. Der Rat verhandelt gezielte Maßnahmen. Manche Delegationen sorgen sich um die Beweislage, die Folgen und den eigenen Einfluss.</p><details open class="resolution"><summary>Resolutionsentwurf nach Kapitel VII</summary><p>${h(S.snap.resolution || RESOLUTION)}</p></details>${S.mode === 'teacher' ? button('Entwurf bearbeiten', 'edit-resolution', 'outline') : ''}<p class="model-note">Modellannahme: Die zehn gewählten Sitze geben sieben Ja-Stimmen, zwei Nein-Stimmen und eine Enthaltung ab. Die sieben Zustimmungen betonen Schutz, die Gegenstimmen mögliche Folgen und die Enthaltung die Beweislage. Es sind keine historischen Stimmen.</p></section><aside class="role-card"><span class="step-label">${group ? `EURE DELEGATION / ${group.code}` : 'EURE AUFGABE'}</span><h2>${group ? group.flag + ' ' + group.name : 'Fünf Delegationen'}</h2>${role ? `<h3>${role.headline}</h3><ul>${role.interests.map(i => `<li>${i}</li>`).join('')}</ul><div class="role-detail"><b>Besonders wichtig</b><p>${role.redline}</p><b>Möglicher Kompromiss</b><p>${role.compromise}</p></div>` : `<p>Jede Gruppe übernimmt einen ständigen Ratssitz. Einigt euch auf eine Position und begründet sie.</p><div class="role-list">${GROUPS.map(g => `<details><summary>${g.flag} ${g.name}</summary><p>${ROLES[g.id].headline}</p><p>${ROLES[g.id].compromise}</p></details>`).join('')}</div>`}<small>Didaktische Modellrolle. Keine Wiedergabe aktueller Regierungspositionen. Ein Veto ist keine Pflicht.</small></aside></div><section class="panel vote-panel"><div class="section-title"><div><span class="step-label">ABSTIMMUNG / RUNDE ${S.snap.round}</span><h2>Einigt euch auf eure Stimme.</h2></div>${S.mode === 'teacher' ? `<div class="button-row">${revealButton('council', 'Abstimmung')}${button(S.snap.round === 1 ? 'Runde 2 öffnen' : 'Runde 1 erneut öffnen', 'next-round', 'outline')}</div>` : ''}</div>${S.snap.me ? `<form data-form="council"><fieldset ${editable(2) && !S.snap.reveals.council ? '' : 'disabled'}><div class="council-choices">${[['yes', 'Dafür', 'Ja zum Entwurf'], ['no', 'Dagegen', 'Nein / Veto'], ['abstain', 'Enthaltung', 'Kein Veto']].map(([id, label, desc]) => `<label class="council-choice ${id}"><input type="radio" name="choice" value="${id}" ${own?.choice === id ? 'checked' : ''} required><span><b>${label}</b><small>${desc}</small></span></label>`).join('')}</div>${field('reason', 'Begründung eurer Delegation', own?.reason, 'Unsere Interessen und unser wichtigster Grund …', 2)}<button class="btn btn-primary" type="submit">${own ? 'Delegationsstimme aktualisieren' : 'Delegationsstimme abgeben'} ${arrow}</button><p class="form-hint">Eine Stimme pro Delegation. Bestimmt gemeinsam, wer sie abgibt.${S.snap.reveals.council ? ' Die veröffentlichte Runde ist geschlossen.' : ''}</p></fieldset></form>` : ''}${councilResults()}</section>`;
}
function criteriaGrid() { return `<div class="criteria-grid">${CRITERIA.map((c, i) => `<article><span>0${i + 1}</span><h3>${c.name}</h3><p>${c.question}</p><small>${c.detail}</small></article>`).join('')}</div>`; }
function debrief() {
  const v = values('interim');
  return `<section class="debrief-callout"><span class="step-label">ROLLEN ABLEGEN</span><h2>Was erklärt das Spiel?<br>Wo endet das Modell?</h2><p>Die Simulation zeigt Entscheidungsregeln und Interessen. Ob Sanktionen wirken, entscheidet sie nicht. Die UN besitzt keine eigene stehende Armee und ist für Friedensoperationen auf Beiträge ihrer Mitglieder angewiesen.</p></section>${criteriaGrid()}<section class="panel"><div class="section-title"><div><span class="step-label">BEOBACHTUNGEN</span><h2>Vergleicht eure Erfahrungen.</h2></div></div><div class="discussion-questions"><p>Wer konnte schon vor der Abstimmung Einfluss ausüben?</p><p>Was hat sich ohne Veto verändert? Was blieb offen?</p><p>Welche Perspektiven fehlen, wenn wir vor allem Großmächte spielen?</p><p>Wer müsste den Beschluss finanzieren, akzeptieren und umsetzen?</p></div></section><div class="content-grid"><section class="panel"><h2>Dein Zwischenfazit.</h2>${formWrap('interim', field('problem', 'Das Veto ist problematisch, weil …', v.problem, 'Beobachtung und Begründung …', 3) + field('benefit', 'Es könnte trotzdem sinnvoll sein, weil …', v.benefit, 'Ein ernst zu nehmendes Gegenargument …', 3) + field('question', 'Für mein endgültiges Urteil muss ich noch klären …', v.question, 'Meine offene Frage …', 2))}</section><aside class="panel panel-soft"><span class="step-label">FÜR DIE NÄCHSTE STUNDE</span><h2>Eine bessere Regel muss mehr können.</h2><p>Prüft Reformen nicht nur danach, ob mehr Beschlüsse zustande kommen. Bezieht Legitimität, Umsetzung und Zusammenarbeit ein.</p><a class="inline-source" href="${SOURCES[5][1]}" target="_blank" rel="noreferrer">UN: Personal und Umsetzung ↗</a></aside></div>`;
}
function theory() {
  const v = values('retrieval'); const t = values('theory');
  return `<section class="panel"><div class="section-label">ZUERST OHNE UNTERLAGEN</div><h2>Was ist hängen geblieben?</h2>${formWrap('retrieval', field('rule', 'Wie kommt eine Sachentscheidung im Sicherheitsrat zustande?', v.rule, 'Erinnere dich an die Regel …', 2) + field('problem', 'Was ist ein starkes Argument gegen das Veto?', v.problem, 'Mit einem Beispiel …', 2) + field('implementation', 'Warum garantiert ein Beschluss noch keine erfolgreiche Umsetzung?', v.implementation, 'Welche Voraussetzungen fehlen vielleicht?', 2))}</section><div class="theory-grid"><article class="theory-panel"><span class="step-label">ERKLÄRUNGSANSATZ 01</span><h2>Realismus</h2><p>Staaten verfolgen Sicherheitsinteressen und verfügen über unterschiedlich große Machtmittel. Eine übergeordnete Instanz kann Regeln nicht unabhängig von diesen Machtverhältnissen durchsetzen.</p><div><b>Auf den Rat angewendet</b><p>Die Abschaffung eines Blockaderechts beseitigt die Ressourcen und Interessen mächtiger Staaten nicht automatisch.</p></div></article><article class="theory-panel institutional"><span class="step-label">ERKLÄRUNGSANSATZ 02</span><h2>Institutionalismus</h2><p>Gemeinsame Regeln, Information, wiederholte Verhandlungen und verlässliche Erwartungen können Kooperation zwischen Staaten ermöglichen, die eigene Interessen verfolgen.</p><div><b>Auf den Rat angewendet</b><p>Die Gestaltung einer Institution beeinflusst Verhandlungen, Vertrauen und mögliche Kompromisse.</p></div></article></div><section class="panel"><h2>Erklärt eure Beobachtungen.</h2><p>Keine Theorie schreibt automatisch vor, ob das Veto bleiben oder verschwinden soll.</p>${formWrap('theory', field('realism', 'Eine Beobachtung aus realistischer Sicht', t.realism, 'In unserer Simulation … Das lässt sich erklären durch …', 3) + field('institutionalism', 'Eine Beobachtung aus institutionalistischer Sicht', t.institutionalism, 'Die Regeln oder Verhandlungen bewirkten …', 3) + field('limit', 'Welche Frage bleibt mit diesen Erklärungen offen?', t.limit, 'Erklären ist noch nicht beurteilen …', 2))}<a class="inline-source" href="${SOURCES[6][1]}" target="_blank" rel="noreferrer">bpb: UN und Theorieansätze ↗</a></section>`;
}
function reformProcedure() { return `<div class="procedure"><span class="step-label">ARTIKEL 108 / CHARTAÄNDERUNG</span><div><article><b>01</b><h3>Beschließen</h3><p>Zwei Drittel der UN-Mitglieder in der Generalversammlung müssen zustimmen.</p></article><article><b>02</b><h3>Ratifizieren</h3><p>Zwei Drittel der Mitglieder müssen nach nationalem Verfahren ratifizieren, einschließlich <strong>aller fünf ständigen Ratsmitglieder</strong>.</p></article></div><p>Diese Hürde betrifft Chartaänderungen. Ein freiwilliger politischer Vetoverzicht ist davon zu unterscheiden.</p><a class="inline-source" href="${SOURCES[1][1]}" target="_blank" rel="noreferrer">UN-Charta im Original ↗</a></div>`; }
function reformCards() { return `<div class="reform-grid">${REFORMS.map((r, i) => `<article class="reform-card"><span class="step-label">${r.type}</span><h3>${r.title}</h3><p>${r.text}</p><dl><dt>Mögliche Stärke</dt><dd>${r.opportunity}</dd><dt>Prüfpunkt</dt><dd>${r.challenge}</dd><dt>Umsetzung</dt><dd>${r.route}</dd></dl></article>`).join('')}</div>`; }
function bookTwo() {
  const v = values('reform');
  return `<div class="assignment-banner">${iconBook}<div><b>Buchseiten 484–485</b><span>Reformgründe erkennen, Verfahren erklären, Folgen beurteilen.</span></div><span>17 Min.</span></div><div class="book-layout">${bookMaterial('book2')}${bookTask('book2')}</div><details class="extension"><summary>Zusatzfrage: Wer spricht in M15?</summary><p>Der Text stammt vom Auswärtigen Amt. Welche politische Perspektive sollte man bei seiner Einordnung berücksichtigen?</p></details>${groupReview('book2')}${solutionSection('book2')}<section class="knowledge-section"><div class="section-title"><div><span class="step-label">REFORMWERKSTATT</span><h2>Vier Möglichkeiten. Offene Abwägungen.</h2></div></div>${reformCards()}${criteriaGrid()}<section class="panel"><h2>Bereitet euren Diskussionsbeitrag vor.</h2>${formWrap('reform', `<label class="field"><span>Unser bevorzugter Vorschlag</span><select name="model" required><option value="">Vorschlag wählen …</option>${REFORMS.map(r => `<option value="${r.id}" ${v.model === r.id ? 'selected' : ''}>${r.title}</option>`).join('')}</select></label>` + field('argument', 'Begründung mit Kriterien und Materialbeleg', v.argument, 'Wir gewichten … stärker, weil … (Material …)', 4) + field('objection', 'Der stärkste Einwand und unsere Antwort', v.objection, 'Dagegen spricht … Trotzdem / deshalb …', 3), true)}</section></section>`;
}
function sharedBoard() {
  const all = S.snap.teacher?.groupAnswers;
  if (!all) return S.snap.spotlight ? spotlightView() : '<div class="board-empty"><p>Die Moderation kann hier einen Gruppenvorschlag zur gemeinsamen Diskussion anzeigen.</p></div>';
  return `<div class="proposal-board">${GROUPS.map(g => { const a = all[g.id]?.reform; return `<article><div class="section-label">Gruppe ${g.letter}<span>${a ? 'Vorschlag gespeichert' : 'Noch offen'}</span></div><h3>${a ? h(REFORMS.find(r => r.id === a.model)?.title || a.model) : 'Ein Beitrag entsteht.'}</h3>${a ? `<p>${h(a.argument)}</p><details><summary>Einwand und Antwort</summary><p>${h(a.objection)}</p></details>${button('Am Beamer teilen', 'spotlight', 'outline', `data-group="${g.id}" data-kind="reform"`)}` : '<p class="muted">Die Gruppe speichert ihren Beitrag in P6.</p>'}</article>`; }).join('')}</div>`;
}
function spotlightView() {
  const spot = S.snap.spotlight; if (!spot) return '';
  const group = GROUPS.find(g => g.id === spot.groupId);
  return `<article class="spotlight"><span class="step-label">GEMEINSAM BESPRECHEN / GRUPPE ${group?.letter}</span>${Object.entries(spot.data).filter(([k]) => k !== 'updatedAt').map(([k, v]) => `<div><b>${h(({ model: 'Vorschlag', argument: 'Begründung', objection: 'Einwand', goals: 'Ziele', compare: 'Vergleich', tension: 'Spannungsverhältnis', reasons: 'Reformgründe', procedure: 'Reformweg', assessment: 'Beurteilung' })[k] || k)}</b><p>${h(k === 'model' ? REFORMS.find(r => r.id === v)?.title || v : v)}</p></div>`).join('')}</article>`;
}
function judgement() {
  const v = values('judgement'); const initial = S.snap.me?.answers.initial;
  return `<section class="knowledge-section"><div class="section-title"><div><span class="step-label">DISKUSSION</span><h2>Welche Reform überzeugt euch?</h2></div></div><p class="section-description">Jede Gruppe stellt ihren Vorschlag kurz vor. Fragt nach Kriterium, Beleg und Gegenargument. Sprecht jetzt als Lernende, nicht als Delegationen.</p>${sharedBoard()}</section><section class="judgement-panel"><div class="judgement-intro"><span class="step-label">DEIN ABSCHLIESSENDES URTEIL</span><h2>${QUESTION}</h2><p>Formuliere etwa 100–150 Wörter. Nutze mindestens zwei Kriterien, zwei konkrete Material- oder Fallbezüge und einen gewichtigen Einwand. Unterscheide wünschenswerte Lösung und politische Durchsetzbarkeit.</p><div class="judgement-checklist"><span>✓ Mindestens zwei Kriterien</span><span>✓ Zwei Material- oder Fallbezüge</span><span>✓ Gegenargument und Gewichtung</span><span>✓ Eigene Antwort auf die Leitfrage</span></div>${button(S.showScaffold ? 'Schreibhilfe schließen' : 'Schreibhilfe öffnen', 'scaffold', 'text')}${S.showScaffold ? '<div class="scaffold"><p>Für … spricht unter dem Kriterium …</p><p>Dagegen ist einzuwenden, dass …</p><p>Ich gewichte … stärker, weil …</p><p>Daraus folgt für mich …</p><p>Für die Umsetzung müsste …</p></div>' : ''}${initial ? `<div class="initial-reminder"><b>Deine Ausgangsposition</b><span>${h(POSITIONS.find(p => p.id === initial.position)?.label)}</span><p>${h(initial.reason)}</p></div>` : ''}</div><div class="judgement-writing">${formWrap('judgement', positionChoices(v.position) + field('text', 'Mein begründetes Urteil', v.text, 'Meine Antwort auf die Problemfrage …', 12, 'required data-word-count') + `<div class="word-count"><span data-word-output>${words(v.text)} Wörter</span><span>Orientierung: 100–150</span></div>`)}</div></section><section class="panel comparison-panel"><div class="section-title"><div><span class="step-label">POSITIONEN VERGLEICHEN</span><h2>Was hat sich entwickelt?</h2></div>${S.mode === 'teacher' ? revealButton('final', 'Schlussabstimmung') : ''}</div><div class="two-tallies">${tallyView(S.snap.initial, 'Am Anfang', S.mode === 'teacher' || S.snap.reveals.initial)}${tallyView(S.snap.final, 'Nach der Abwägung', S.mode === 'teacher' || S.snap.reveals.final)}</div><p class="form-hint">Eine Meinung muss sich nicht ändern. Entscheidend ist, wie gut du sie jetzt begründen kannst.</p></section>`;
}
function feedback() {
  const v = values('feedback');
  return `<div class="content-grid"><section class="panel"><span class="step-label">RÜCKMELDUNG</span><h2>Wie war unser Unterricht?</h2><p class="muted">1 = trifft gar nicht zu · 5 = trifft voll zu. Du kannst einen Bereich auch als noch nicht beurteilbar markieren.</p>${formWrap('feedback', `<div class="feedback-list">${RUBRIC.map(([id, name, desc]) => `<fieldset class="feedback-item"><legend><b>${name}</b><span>${desc}</span></legend><div class="rating">${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="${id}" value="${n}" ${v[id] === String(n) ? 'checked' : ''} required><span>${n}</span></label>`).join('')}<label class="rating-skip"><input type="radio" name="${id}" value="skip" ${v[id] === 'skip' ? 'checked' : ''}><span>Noch nicht beurteilbar</span></label></div></fieldset>`).join('')}</div>` + field('comment', 'Ein konkreter Verbesserungsvorschlag oder eine hilfreiche Beobachtung', v.comment, 'Das würde ich beibehalten / verändern …', 3))}</section><aside class="panel panel-soft takeaway"><span class="step-label">ZUM WEITERLERNEN</span><h2>Dein Wissen<br>zum Mitnehmen.</h2><p>Öffne die fachliche Lernübersicht mit deinem persönlichen Urteil. Du kannst sie ausdrucken oder über den Druckdialog als PDF speichern.</p>${button('Lernübersicht öffnen '+arrow, 'handout', 'primary')}<p class="form-hint">Dies ist die Lernübersicht der App. Das separat in OpenDesign erstellte Handout kann zusätzlich verwendet werden.</p><hr><h3>Ein Gedanke zum Schluss</h3><p>Politische Urteile verbinden Wissen und Werte. Gute Begründungen zeigen, welche Kriterien besonders wichtig sind und welche Einwände bestehen bleiben.</p></aside></div>`;
}
function joinUrl() { const base = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? S.network[0] || location.origin : location.origin; return `${base}/?room=${S.room}&type=2`; }
function projector() {
  const p = PHASES[S.snap.phase];
  let content;
  if (S.snap.spotlight) content = spotlightView();
  else if (S.snap.phase === 0) content = `<div class="projector-question">${QUESTION}</div>${tallyView(S.snap.initial, 'Eure erste Position', S.snap.reveals.initial)}`;
  else if ([2, 3].includes(S.snap.phase)) content = `<h1>Abstimmung · Runde ${S.snap.round}</h1>${councilResults()}`;
  else if (S.snap.phase === 6) content = `<h1>Wie urteilt ihr jetzt?</h1><div class="two-tallies">${tallyView(S.snap.initial, 'Am Anfang', S.snap.reveals.initial)}${tallyView(S.snap.final, 'Nach der Abwägung', S.snap.reveals.final)}</div>`;
  else if ([1, 5].includes(S.snap.phase)) { const kind = S.snap.phase === 1 ? 'book1' : 'book2'; content = `<h1>${BOOKS[kind].title}</h1><p class="projector-focus">${BOOKS[kind].focus}</p><div class="projector-tasks">${TASKS[kind].map((t, i) => `<article><b>0${i + 1}</b><div><h2>${t.label}</h2><p>${t.prompt}</p></div></article>`).join('')}</div>`; }
  else if (S.snap.phase === 4) content = `<h1>Macht und Kooperation erklären.</h1><div class="projector-lenses"><article><span>Realismus</span><p>Sicherheit, staatliche Interessen und Machtverhältnisse.</p></article><article><span>Institutionalismus</span><p>Gemeinsame Regeln, Information und verlässliche Kooperation.</p></article></div>`;
  else content = `<h1>Was bleibt von unserer Frage?</h1><p class="projector-focus">Sichert euer Urteil und gebt Rückmeldung in der App.</p><div class="projector-question">${QUESTION}</div>`;
  $('#app').innerHTML = `<main class="projector" id="main"><header>${brand(true)}<span>${p.id} · ${p.title}</span><span class="timer" data-timer></span></header>${S.snap.demo ? '<div class="projector-demo">Demo · ausdrücklich gekennzeichnete Beispieldaten</div>' : ''}${S.snap.paused ? '<div class="projector-pause">Gesprächsphase · Geräte beiseitelegen</div>' : ''}<div class="projector-body">${content}</div><footer><span>${QUESTION}</span><div><img src="/api/qr?url=${encodeURIComponent(joinUrl())}" alt="QR-Code zum Kursraum"><span>RAUMCODE <b>${S.room}</b><small>${S.snap.participantCount} Lernende</small></span></div></footer></main>`;
  updateTimer();
}
function modal(content, wide = false) {
  modalTrigger = document.activeElement;
  $('#modal-root').innerHTML = `<div class="modal-backdrop"><section class="modal ${wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true" aria-label="Dialog" tabindex="-1"><button class="modal-close" data-action="close-modal" aria-label="Dialog schließen">×</button>${content}</section></div>`;
  document.body.classList.add('modal-open'); $('.modal').focus();
}
function closeModal() { $('#modal-root').innerHTML = ''; document.body.classList.remove('modal-open'); modalTrigger?.focus(); }
function sourcesModal() { modal(`<span class="step-label">NACHSCHLAGEN</span><h2>Begriffe und Belege.</h2><div class="source-columns"><div><h3>Begriffe</h3>${GLOSSARY.map(([a, b]) => `<details class="glossary-item"><summary>${a}</summary><p>${b}</p></details>`).join('')}</div><div><h3>Verlässliche Quellen</h3><p class="muted">Die Buchseiten 468, 469, 484 und 485 stammen aus deinem bereitgestellten Material.</p>${SOURCES.map(([a, b]) => `<a class="source-link" href="${b}" target="_blank" rel="noreferrer">${a}<span>↗</span></a>`).join('')}<p class="form-hint">Fachliche Grundlage geprüft am 13.12.2026. Aktuelle Regierungspositionen sind nicht Gegenstand der Modellrollen.</p></div></div>`, true); }
function inviteModal() { const url = joinUrl(); modal(`<span class="step-label">GEMEINSAM STARTEN</span><h2>Euer Kursraum.</h2><div class="invite-layout"><img src="/api/qr?url=${encodeURIComponent(url)}" class="invite-qr" alt="QR-Code zum Kursraum"><div><span class="section-label">RAUMCODE</span><div class="big-code">${S.room}</div><p>Im selben WLAN öffnen. Auf anderen Geräten funktioniert ein localhost-Link nicht.</p><label class="field"><span>Link für die Lernenden</span><input readonly value="${h(url)}" id="invite-url"></label>${button('Einladungslink kopieren', 'copy-invite', 'primary')}<p class="form-hint">Der Kursserver muss auf diesem Rechner laufen. Schul-WLANs können direkte Verbindungen zwischen Geräten einschränken.</p></div></div><p class="notice">Der Moderationszugang ist auf diesem Browser gespeichert. Er wird nicht im Einladungslink weitergegeben.</p>`, true); }
function controlsModal() {
  modal(`<span class="step-label">KURS STEUERN</span><h2>Alles zur richtigen Zeit.</h2><section class="control-section"><h3>Arbeitszeit</h3><div class="button-row">${[3, 5, 10, 15, 17].map(n => button(`${n} Min.`, 'timer-start', 'outline', `data-seconds="${n * 60}"`)).join('')}</div><div class="button-row">${button('Timer pausieren', 'timer-pause', 'text')}${button('Timer zurücksetzen', 'timer-reset', 'text')}</div></section><section class="control-section"><h3>Gruppen und Arbeitsstand</h3><div class="roster-groups">${S.snap.groups.map(g => `<div><strong>Gruppe ${g.letter}</strong><span>${g.count} Lernende</span><small>${h(g.name)}</small></div>`).join('')}</div><p class="form-hint">Aufgaben und Abstimmungsgewicht sind unabhängig von der Gruppengröße.</p><div class="progress-list">${Object.entries(S.snap.teacher.progress).map(([k, n]) => `<div><span>${{ initial: 'Anfangsposition', interim: 'Zwischenfazit', retrieval: 'Wiederabruf', theory: 'Theorieanwendung', judgement: 'Schlussurteil', feedback: 'Feedback' }[k]}</span><b>${n} / ${S.snap.participantCount}</b></div>`).join('')}</div></section><section class="control-section"><h3>Ergebnisse sichern</h3>${button('Kursdaten herunterladen', 'export', 'outline')}${button('Geteilten Beitrag schließen', 'clear-spotlight', 'text')}<p class="form-hint">Der Export enthält abgegebene Antworten und Feedback. Zugangsschlüssel werden nicht exportiert.</p></section>`, true);
}
function changeGroupModal() { if (S.snap.phase === 2) return toast('Während der Simulation bleibt die Delegationszuordnung bestehen.', true); modal(`<span class="step-label">GRUPPEN</span><h2>Dein Team wählen.</h2><form data-form="group"><div class="group-grid">${S.snap.groups.map(g => `<label class="group-choice"><input type="radio" name="groupId" value="${g.id}" ${S.snap.me.groupId === g.id ? 'checked' : ''} required><span><b>Gruppe ${g.letter}</b><small>${h(g.name)}</small><em>${g.count} dabei</em></span></label>`).join('')}</div><button class="btn btn-primary" type="submit">Gruppe speichern</button></form>`); }
function handoutModal() {
  const own = S.snap.me?.answers.judgement;
  modal(`<div class="print-toolbar">${button('Drucken / als PDF speichern', 'print', 'primary')}</div><article class="handout"><div class="handout-page"><div class="section-label">VETO-LABOR · POLITIK Q2</div><h1>${QUESTION}</h1><h2>Die gemeinsame Grundlage</h2><div class="handout-columns"><section><h3>UN und Sicherheitsrat</h3><p>Die UN ist eine zwischenstaatliche Organisation. Sie soll Frieden und internationale Sicherheit wahren, Menschenrechte fördern und Zusammenarbeit ermöglichen.</p><p>Die Generalversammlung umfasst alle UN-Mitglieder. Der Sicherheitsrat hat 15 Mitglieder: fünf ständige und zehn für zwei Jahre gewählte Mitglieder. Er trägt die Hauptverantwortung für Frieden und internationale Sicherheit.</p><h3>Die Abstimmungsregel</h3><p>Bei Sachentscheidungen braucht es mindestens neun Ja-Stimmen und kein Nein eines ständigen Mitglieds. Eine Enthaltung ist kein Veto. Bei Verfahrensfragen gibt es kein Vetorecht.</p><p><b>Ständige Mitglieder:</b> China, Frankreich, Russland, Vereinigtes Königreich, USA.</p><h3>Warum gibt es das Veto?</h3><p>Die Sonderstellung soll die Mitwirkung und Zustimmung der Großmächte absichern. Sie kann zugleich Mehrheitsentscheidungen blockieren. Politische Befürchtungen über Rückzug oder Nichtbefolgung sind keine sicheren Prognosen.</p></section><section><h3>Zwei Erklärungsansätze</h3><p><b>Realismus:</b> Sicherheit, Eigeninteressen und Macht der Staaten prägen internationale Politik. Eine andere Regel hebt Machtunterschiede nicht auf.</p><p><b>Institutionalismus:</b> Regeln, Information und verlässliche Erwartungen können Kooperation ermöglichen. Das institutionelle Verfahren beeinflusst die Verhandlungen.</p><h3>Vier Kriterien</h3>${CRITERIA.map(c => `<p><b>${c.name}:</b> ${c.question}</p>`).join('')}<h3>Beschluss und Umsetzung</h3><p>Die Annahme eines Entwurfs garantiert keine Wirkung. Ressourcen, politische Unterstützung und Umsetzung müssen gesondert geprüft werden. Die UN hat keine eigene stehende Armee.</p></section></div></div><div class="handout-page"><div class="section-label">REFORMEN UND URTEIL</div><h2>Was soll sich verändern?</h2><div class="handout-reforms">${REFORMS.map(r => `<p><b>${r.title}:</b> ${r.text} ${r.challenge}</p>`).join('')}</div><h3>Artikel 108: Die Reformhürde</h3><p>Zuerst müssen zwei Drittel der UN-Mitglieder in der Generalversammlung zustimmen. Anschließend müssen zwei Drittel der Mitglieder ratifizieren, einschließlich aller fünf ständigen Ratsmitglieder. Ein freiwilliger politischer Vetoverzicht ist von einer Chartaänderung zu unterscheiden.</p><h3>Mein begründetes Urteil</h3>${own ? `<p><b>Meine Position:</b> ${h(POSITIONS.find(p => p.id === own.position)?.label)}</p><p class="own-judgement">${h(own.text)}</p>` : '<div class="handout-lines">Position: ___________________________________________<br>Entscheidendes Kriterium: ______________________________<br>Stärkster Einwand: ____________________________________</div>'}<p><b>Prüffragen:</b> Habe ich zwei Kriterien und zwei Material-/Fallbezüge genutzt? Habe ich einen Einwand abgewogen? Unterscheide ich Wunsch und Durchsetzbarkeit?</p><div class="handout-sources"><h3>Material und Quellen</h3><p>Buchseiten 468–469 sowie 484–485 aus dem bereitgestellten Material. Noria und die Rolleninteressen sind didaktische Modellannahmen. Unterschiedliche begründete Schlussurteile sind möglich.</p>${SOURCES.slice(0, 2).concat([SOURCES[5], SOURCES[6]]).map(([name, url]) => `<p>${name}: ${url}</p>`).join('')}</div></div></article>`, true);
}
function updateTimer() {
  if (!S.snap) return;
  const t = S.snap.timer; const remaining = t.running ? Math.max(0, Math.ceil((t.endsAt - Date.now()) / 1000)) : t.remaining;
  document.querySelectorAll('[data-timer]').forEach(el => { el.textContent = remaining || t.running ? `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}` : ''; el.classList.toggle('timer-ending', remaining > 0 && remaining < 30); });
}
setInterval(updateTimer, 1000);
async function patchState(input) { S.snap = await api(`/api/rooms/${S.room}/state`, { method: 'PATCH', body: JSON.stringify(input) }); render(); }
async function createRoom(demo = false) {
  const data = await api('/api/rooms', { method: 'POST', body: JSON.stringify({ demo }) });
  store.set(`veto-auth:${data.code}:teacher`, data.teacherKey);
  await navigate(data.code, 'teacher', data.teacherKey);
  if (!demo) inviteModal();
}
function download(name, text, mime = 'application/json') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 500); }
document.addEventListener('click', async event => {
  const el = event.target.closest('[data-action]'); if (!el) return;
  const action = el.dataset.action;
  try {
    if (action === 'demo') { el.disabled = true; await createRoom(true); }
    if (action === 'resume') { const r = store.get('veto-last-room'); if (r) await navigate(r.code, r.mode); }
    if (action === 'sources') sourcesModal();
    if (action === 'close-modal') closeModal();
    if (action === 'view-phase') { const i = Number(el.dataset.phase); if (S.mode === 'teacher' || i <= S.snap.unlocked) { S.view = i; S.bookPage = 0; S.localQuiz = null; render(); window.scrollTo({ top: 0, behavior: 'instant' }); } }
    if (action === 'activate-phase') { await patchState({ phase: S.view }); toast(`${PHASES[S.view].id} ist jetzt für alle geöffnet.`); }
    if (action === 'toggle-pause') await patchState({ paused: !S.snap.paused });
    if (action === 'reveal') { await patchState({ reveals: { [el.dataset.key]: !S.snap.reveals[el.dataset.key] } }); }
    if (action === 'invite') inviteModal();
    if (action === 'copy-invite') { const input = $('#invite-url'); try { await navigator.clipboard.writeText(input.value); toast('Einladungslink kopiert.'); } catch { input.focus(); input.select(); toast('Link markiert. Du kannst ihn jetzt kopieren.'); } }
    if (action === 'projector') window.open(`/?room=${S.room}&mode=projector`, '_blank', 'noopener');
    if (action === 'controls') controlsModal();
    if (action === 'timer-start') { await patchState({ timer: { action: 'start', seconds: Number(el.dataset.seconds) } }); closeModal(); }
    if (action === 'timer-pause') { await patchState({ timer: { action: 'pause' } }); closeModal(); }
    if (action === 'timer-reset') { await patchState({ timer: { action: 'reset' } }); closeModal(); }
    if (action === 'book-page') { S.bookPage = Number(el.dataset.page); render(); }
    if (action === 'open-book') modal(`<div class="book-reader-head"><span class="step-label">ORIGINALMATERIAL / SEITE ${h(el.dataset.page)}</span><a href="/assets/book/${el.dataset.page}.jpg" target="_blank" rel="noreferrer">Original in neuem Tab öffnen ↗</a></div><div class="book-reader"><img src="/assets/book/${el.dataset.page}.jpg" alt="Buchseite ${el.dataset.page} in voller Auflösung"></div>`, true);
    if (action === 'change-group') changeGroupModal();
    if (action === 'next-round') { await patchState({ round: S.snap.round === 1 ? 2 : 1 }); toast(`Runde ${S.snap.round} geöffnet. Die Stimmen dieser Runde sind zunächst verborgen.`); }
    if (action === 'edit-resolution') modal(`<span class="step-label">GEMEINSAMER ENTWURF</span><h2>Verhandlungsergebnis festhalten.</h2><form data-form="resolution">${field('text', 'Aktueller Resolutionsentwurf', S.snap.resolution || RESOLUTION, '', 10, 'required')}<button class="btn btn-primary" type="submit">Entwurf für alle speichern</button></form>`);
    if (action === 'scaffold') { S.showScaffold = !S.showScaffold; render(); }
    if (action === 'spotlight') { await patchState({ spotlight: { kind: el.dataset.kind, groupId: el.dataset.group } }); toast('Der Gruppenbeitrag ist jetzt gemeinsam sichtbar.'); }
    if (action === 'clear-spotlight') { await patchState({ spotlight: null }); closeModal(); }
    if (action === 'export') { const data = await api(`/api/rooms/${S.room}/export`); download(`politik-${S.room}.json`, JSON.stringify(data, null, 2)); }
    if (action === 'handout') handoutModal();
    if (action === 'print') window.print();
  } catch (error) { el.disabled = false; toast(error.message, true); }
});
document.addEventListener('submit', async event => {
  const form = event.target.closest('[data-form]'); if (!form) return;
  event.preventDefault(); const kind = form.dataset.form; const data = Object.fromEntries(new FormData(form));
  const submit = form.querySelector('[type=submit]'); if (submit) submit.disabled = true;
  try {
    if (kind === 'join') {
      const result = await api(`/api/rooms/${S.room}/join`, { method: 'POST', body: JSON.stringify(data) });
      store.set(`veto-auth:${S.room}:student`, result.token); S.token = result.token; await navigate(S.room, 'student', result.token);
    } else if (kind === 'group') { S.snap = await api(`/api/rooms/${S.room}/group`, { method: 'POST', body: JSON.stringify(data) }); closeModal(); render(); }
    else if (kind === 'resolution') { await patchState({ resolution: data.text }); closeModal(); toast('Resolutionsentwurf gespeichert.'); }
    else if (kind === 'rules') {
      const n = [data.a === 'yes', data.b === 'no', data.c === 'no'].filter(Boolean).length;
      S.localQuiz = `${n} von 3 richtig. Fall 1: angenommen, weil eine Enthaltung kein Veto ist. Fall 2: blockiert durch das P5-Nein. Fall 3: nicht angenommen, weil neun Ja-Stimmen fehlen.`;
      form.querySelector('.quiz-feedback').textContent = S.localQuiz;
    } else if (kind === 'council') { S.snap = await api(`/api/rooms/${S.room}/vote`, { method: 'POST', body: JSON.stringify({ ...data, round: S.snap.round }) }); render(); toast('Eure Delegationsstimme ist gespeichert.'); }
    else {
      S.snap = await api(`/api/rooms/${S.room}/answer`, { method: 'POST', body: JSON.stringify({ kind, data }) });
      store.set(draftKey(kind), data); render(); toast('Antwort auf dem Kursserver gespeichert.');
    }
  } catch (error) { toast(error.message, true); }
  finally { if (submit?.isConnected) submit.disabled = false; }
});
document.addEventListener('input', event => {
  const form = event.target.closest('form[data-form]'); if (!form) return;
  const kind = form.dataset.form;
  if (!['join', 'group', 'resolution', 'rules', 'council'].includes(kind)) store.set(draftKey(kind), Object.fromEntries(new FormData(form)));
  if (event.target.matches('[data-word-count]')) { const out = form.querySelector('[data-word-output]'); if (out) out.textContent = `${words(event.target.value)} Wörter`; }
});
document.addEventListener('keydown', event => {
  const dialog = $('.modal'); if (!dialog) return;
  if (event.key === 'Escape') closeModal();
  if (event.key === 'Tab') {
    const focusable = [...dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),textarea:not([disabled]),select:not([disabled]),summary,[tabindex="0"]')];
    const first = focusable[0], last = focusable.at(-1);
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }
});
window.addEventListener('popstate', boot);
async function boot() {
  S.stream?.close(); closeModal();
  try { S.network = (await api('/api/network')).addresses.sort((a, b) => Number(!a.includes('192.168.')) - Number(!b.includes('192.168.'))); } catch {}
  const url = new URL(location.href); const room = url.searchParams.get('room')?.toUpperCase();
  const type = url.searchParams.get('type');
  const requested = type === '1' ? 'teacher' : type === '2' ? 'student' : (['teacher', 'student', 'projector'].includes(url.searchParams.get('mode')) ? url.searchParams.get('mode') : null);
  if (requested === 'teacher' && (!room || !/^[A-Z0-9]{6}$/.test(room))) {
    const last = store.get('veto-last-room');
    if (last?.mode === 'teacher' && /^[A-Z0-9]{6}$/.test(last.code || '') && store.get(`veto-auth:${last.code}:teacher`)) {
      history.replaceState({}, '', `/?room=${encodeURIComponent(last.code)}&type=1`);
      S.room = last.code; S.mode = 'teacher'; S.token = store.get(`veto-auth:${last.code}:teacher`, '');
      await loadRoom(); return;
    }
    await createRoom(false); return;
  }
  if (!room || !/^[A-Z0-9]{6}$/.test(room)) { S.room = null; S.token = ''; landing(); return; }
  S.room = room; S.mode = requested || 'student';
  S.token = S.mode === 'projector' ? '' : store.get(`veto-auth:${room}:${S.mode}`, '');
  await loadRoom();
}
boot();
