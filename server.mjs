import http from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { networkInterfaces } from 'node:os';
import QRCode from 'qrcode';
import { PHASES, GROUPS, POSITIONS, RUBRIC } from './public/content.mjs';
import { evaluateCouncil } from './lib/voting.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const PUBLIC = join(ROOT, 'public');
const DATA = process.env.POLITIK_DATA_DIR || join(ROOT, '.data');
const FILE = join(DATA, 'rooms.json');
const secret = () => randomBytes(24).toString('hex');
const same = (a, b) => typeof a === 'string' && typeof b === 'string' && Buffer.byteLength(a) === Buffer.byteLength(b) && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const text = (v, max = 8000) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const groupExists = id => GROUPS.some(g => g.id === id);
const positionExists = id => POSITIONS.some(p => p.id === id);
let rooms = {};
mkdirSync(DATA, { recursive: true });
if (existsSync(FILE)) {
  try { rooms = JSON.parse(readFileSync(FILE, 'utf8')); }
  catch { throw new Error('Gespeicherte Kursräume konnten nicht gelesen werden. Bitte .data/rooms.json prüfen; die Datei wurde nicht überschrieben.'); }
}
const clients = new Set();
function save() {
  writeFileSync(FILE + '.tmp', JSON.stringify(rooms), { mode: 0o600 });
  renameSync(FILE + '.tmp', FILE);
}
function newRoom(demo = false) {
  let code;
  do { code = Array.from(randomBytes(6), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 31]).join(''); } while (rooms[code]);
  const room = {
    code, teacherKey: secret(), createdAt: Date.now(), updatedAt: Date.now(), demo,
    phase: 0, unlocked: demo ? 7 : 0, round: 1, paused: false,
    reveals: { initial: false, book1: false, council: false, book2: false, final: false },
    timer: { endsAt: null, remaining: 0, running: false },
    resolution: '', spotlight: null, participants: {}, groups: Object.fromEntries(GROUPS.map(g => [g.id, { answers: {}, votes: {} }]))
  };
  if (demo) {
    const positions = ['abolish', 'abolish', 'keep', 'limit', 'unsure', 'limit', 'abolish', 'keep', 'limit', 'limit', 'unsure', 'abolish', 'limit', 'keep', 'abolish', 'limit', 'limit', 'unsure'];
    positions.forEach((position, i) => {
      const id = randomBytes(8).toString('hex');
      room.participants[id] = { id, token: secret(), name: `Demo ${i + 1}`, groupId: GROUPS[i % 5].id, answers: { initial: { position, reason: 'Gekennzeichnete Beispieldaten zur Vorschau.' } }, joinedAt: Date.now() };
    });
    GROUPS.forEach((g, i) => room.groups[g.id].votes['1'] = { choice: ['abstain', 'yes', 'no', 'yes', 'yes'][i], reason: 'Gekennzeichnete Modellabstimmung in der Demo.', submittedAt: Date.now() });
    room.reveals.initial = true;
    room.reveals.council = true;
  }
  rooms[code] = room;
  save();
  return room;
}
function auth(room, token) {
  if (same(token, room.teacherKey)) return { teacher: true };
  const participant = Object.values(room.participants).find(p => same(token, p.token));
  return participant ? { participant } : {};
}
function requireTeacher(access) { if (!access.teacher) throw Object.assign(new Error('Nur die Moderation kann diese Aktion ausführen.'), { status: 403 }); }
function requireParticipant(access) { if (!access.participant) throw Object.assign(new Error('Bitte tritt dem Kursraum zuerst als lernende Person bei.'), { status: 403 }); return access.participant; }
function tally(room, key) {
  const counts = Object.fromEntries(POSITIONS.map(p => [p.id, 0]));
  for (const p of Object.values(room.participants)) {
    const value = p.answers[key]?.position;
    if (Object.hasOwn(counts, value)) counts[value]++;
  }
  return { counts, total: Object.values(counts).reduce((a, b) => a + b, 0) };
}
function snapshot(room, access = {}) {
  const me = access.participant;
  const teacher = !!access.teacher;
  const group = me?.groupId ? room.groups[me.groupId] : null;
  const allVotes = Object.fromEntries(GROUPS.filter(g => room.groups[g.id].votes[room.round]).map(g => [g.id, room.groups[g.id].votes[room.round]]));
  const allSubmitted = Object.values(room.participants);
  let spotlight = null;
  if (room.spotlight) {
    const item = room.groups[room.spotlight.groupId]?.answers[room.spotlight.kind];
    if (item) spotlight = { ...room.spotlight, data: item };
  }
  return {
    code: room.code, demo: room.demo, phase: room.phase, unlocked: room.unlocked, round: room.round, paused: room.paused,
    reveals: room.reveals, timer: room.timer, resolution: room.resolution, updatedAt: room.updatedAt, serverTime: Date.now(),
    participantCount: allSubmitted.length,
    groups: GROUPS.map(g => ({ ...g, count: allSubmitted.filter(p => p.groupId === g.id).length,
      submitted: Object.keys(room.groups[g.id].answers), voted: !!room.groups[g.id].votes[room.round] })),
    initial: teacher || room.reveals.initial ? tally(room, 'initial') : { total: tally(room, 'initial').total },
    final: teacher || room.reveals.final ? tally(room, 'judgement') : { total: tally(room, 'judgement').total },
    council: {
      submitted: Object.keys(allVotes).length,
      votes: teacher || room.reveals.council ? allVotes : null,
      withVeto: teacher || room.reveals.council ? evaluateCouncil(allVotes) : null,
      withoutVeto: teacher || room.reveals.council ? evaluateCouncil(allVotes, undefined, false) : null
    },
    spotlight,
    me: me ? { id: me.id, name: me.name, groupId: me.groupId, answers: me.answers, groupAnswers: group?.answers || {}, ownVote: group?.votes[room.round] || null } : null,
    teacher: teacher ? {
      participants: allSubmitted.map(p => ({ id: p.id, name: p.name, groupId: p.groupId, submitted: Object.keys(p.answers) })),
      groupAnswers: Object.fromEntries(GROUPS.map(g => [g.id, room.groups[g.id].answers])),
      progress: Object.fromEntries(['initial', 'interim', 'retrieval', 'theory', 'judgement', 'feedback'].map(k => [k, allSubmitted.filter(p => p.answers[k]).length]))
    } : null
  };
}
function publish(room) {
  room.updatedAt = Date.now(); save();
  for (const client of clients) if (client.code === room.code) {
    const access = auth(room, client.token);
    try { client.res.write(`data: ${JSON.stringify(snapshot(room, access))}\n\n`); } catch { clients.delete(client); }
  }
}
async function body(req) {
  let data = '';
  for await (const chunk of req) {
    data += chunk;
    if (Buffer.byteLength(data) > 160000) throw Object.assign(new Error('Die Eingabe ist zu groß.'), { status: 413 });
  }
  try { return data ? JSON.parse(data) : {}; } catch { throw Object.assign(new Error('Ungültige Eingabe.'), { status: 400 }); }
}
function json(res, code, payload) { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(payload)); }
const phaseForAnswer = { initial: 0, book1: 1, interim: 3, retrieval: 4, theory: 4, book2: 5, reform: 5, judgement: 6, feedback: 7 };
const limits = new Map();
function rateLimit(req) {
  const ip = req.socket.remoteAddress;
  const value = limits.get(ip) || { at: Date.now(), count: 0 };
  if (Date.now() - value.at > 3600000) { value.at = Date.now(); value.count = 0; }
  value.count++; limits.set(ip, value);
  if (value.count > 80) throw Object.assign(new Error('Zu viele neue Kursräume. Bitte später erneut versuchen.'), { status: 429 });
}
export const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'");
  try {
    if (url.pathname === '/api/health') return json(res, 200, { ok: true });
    if (url.pathname === '/api/network') {
      const port = server.address()?.port || 4173;
      const addresses = Object.values(networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => `http://${i.address}:${port}`);
      return json(res, 200, { addresses });
    }
    if (url.pathname === '/api/qr') {
      const value = url.searchParams.get('url') || '';
      if (value.length > 2000 || !/^https?:\/\//.test(value)) return json(res, 400, { error: 'Ungültiger QR-Link.' });
      const svg = await QRCode.toString(value, { type: 'svg', margin: 2, color: { dark: '#122b50', light: '#ffffff' } });
      res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'no-store' }); return res.end(svg);
    }
    if (url.pathname === '/api/rooms' && req.method === 'POST') {
      rateLimit(req);
      const input = await body(req); const room = newRoom(input.demo === true);
      return json(res, 201, { code: room.code, teacherKey: room.teacherKey });
    }
    const match = url.pathname.match(/^\/api\/rooms\/([A-Z0-9]{6})(?:\/(\w+))?$/);
    if (match) {
      const room = rooms[match[1]];
      if (!room) return json(res, 404, { error: 'Dieser Kursraum wurde nicht gefunden. Prüfe den sechsstelligen Raumcode.' });
      const action = match[2] || '';
      const token = req.headers.authorization?.replace(/^Bearer /, '') || url.searchParams.get('token') || '';
      const access = auth(room, token);
      if (action === 'join' && req.method === 'POST') {
        const input = await body(req);
        const name = text(input.name, 32);
        if (!name) return json(res, 400, { error: 'Bitte wähle einen Anzeigenamen oder ein Kürzel.' });
        if (Object.keys(room.participants).length >= 100) return json(res, 409, { error: 'Dieser Kursraum ist voll.' });
        const groupId = groupExists(input.groupId) ? input.groupId : null;
        const id = randomBytes(8).toString('hex');
        const person = { id, token: secret(), name, groupId, answers: {}, joinedAt: Date.now() };
        room.participants[id] = person; publish(room);
        return json(res, 201, { participantId: id, token: person.token, snapshot: snapshot(room, { participant: person }) });
      }
      if (action === 'events' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'Connection': 'keep-alive' });
        res.write(`data: ${JSON.stringify(snapshot(room, access))}\n\n`);
        const client = { res, code: room.code, token }; clients.add(client);
        const heartbeat = setInterval(() => res.write(': heartbeat\n\n'), 20000);
        req.on('close', () => { clearInterval(heartbeat); clients.delete(client); });
        return;
      }
      if (action === 'export' && req.method === 'GET') {
        requireTeacher(access);
        const clean = { code: room.code, demo: room.demo, createdAt: room.createdAt, phase: room.phase, resolution: room.resolution,
          participants: Object.values(room.participants).map(({ token, ...p }) => p), groups: room.groups };
        res.setHeader('Content-Disposition', `attachment; filename="politik-${room.code}.json"`);
        return json(res, 200, clean);
      }
      if (!action && req.method === 'GET') return json(res, 200, snapshot(room, access));
      if (action === 'state' && req.method === 'PATCH') {
        requireTeacher(access); const input = await body(req);
        if ('phase' in input) {
          if (!Number.isInteger(input.phase) || !PHASES[input.phase]) return json(res, 400, { error: 'Ungültige Unterrichtsphase.' });
          if (room.phase !== input.phase) room.spotlight = null;
          room.phase = input.phase; room.unlocked = Math.max(room.unlocked, input.phase);
        }
        if ('paused' in input) room.paused = input.paused === true;
        if ('round' in input && [1, 2].includes(input.round)) { room.round = input.round; room.reveals.council = false; }
        if ('resolution' in input) room.resolution = text(input.resolution, 6000);
        if (input.reveals && typeof input.reveals === 'object') for (const k of Object.keys(room.reveals)) if (typeof input.reveals[k] === 'boolean') room.reveals[k] = input.reveals[k];
        if ('spotlight' in input) {
          room.spotlight = input.spotlight && groupExists(input.spotlight.groupId) && ['book1', 'book2', 'reform'].includes(input.spotlight.kind) ? { groupId: input.spotlight.groupId, kind: input.spotlight.kind } : null;
        }
        if (input.timer) {
          if (input.timer.action === 'start') {
            const seconds = Math.max(10, Math.min(3600, Number(input.timer.seconds) || room.timer.remaining || 300));
            room.timer = { remaining: seconds, endsAt: Date.now() + seconds * 1000, running: true };
          } else if (input.timer.action === 'pause') {
            room.timer = { remaining: Math.max(0, Math.ceil((room.timer.endsAt - Date.now()) / 1000)), endsAt: null, running: false };
          } else if (input.timer.action === 'reset') room.timer = { remaining: 0, endsAt: null, running: false };
        }
        publish(room); return json(res, 200, snapshot(room, access));
      }
      if (action === 'group' && req.method === 'POST') {
        const person = requireParticipant(access); const input = await body(req);
        if (!groupExists(input.groupId)) return json(res, 400, { error: 'Bitte wähle eine der fünf Gruppen.' });
        if (room.phase === 2) return json(res, 409, { error: 'Während der Simulation bleibt die Delegationszuordnung bestehen.' });
        person.groupId = input.groupId; publish(room); return json(res, 200, snapshot(room, access));
      }
      if (action === 'answer' && req.method === 'POST') {
        const person = requireParticipant(access); const input = await body(req);
        const expected = phaseForAnswer[input.kind];
        if (expected === undefined) return json(res, 400, { error: 'Unbekannte Aufgabe.' });
        if (room.phase !== expected || room.paused) return json(res, 409, { error: 'Diese Aufgabe ist gerade nicht zur Bearbeitung geöffnet. Dein Entwurf bleibt auf diesem Gerät erhalten.' });
        if (!input.data || typeof input.data !== 'object' || Array.isArray(input.data)) return json(res, 400, { error: 'Ungültige Antwort.' });
        const data = Object.fromEntries(Object.entries(input.data).slice(0, 20).map(([k, v]) => [text(k, 40), text(v, 12000)]));
        if (Object.values(data).every(v => !v)) return json(res, 400, { error: 'Bitte trage zuerst eine Antwort ein.' });
        if (['initial', 'judgement'].includes(input.kind) && !positionExists(data.position)) return json(res, 400, { error: 'Bitte wähle deine Position.' });
        if (input.kind === 'initial' && !data.reason) return json(res, 400, { error: 'Bitte begründe deine erste Position kurz.' });
        if (input.kind === 'judgement' && !data.text) return json(res, 400, { error: 'Bitte formuliere dein Schlussurteil.' });
        if (input.kind === 'feedback' && RUBRIC.some(([key]) => !['1', '2', '3', '4', '5', 'skip'].includes(data[key]))) return json(res, 400, { error: 'Bitte bewerte alle Bereiche oder wähle „Noch nicht beurteilbar“.' });
        if (['book1', 'book2', 'reform'].includes(input.kind)) {
          if (!person.groupId) return json(res, 400, { error: 'Bitte wähle zuerst deine Gruppe.' });
          room.groups[person.groupId].answers[input.kind] = { ...data, updatedAt: Date.now() };
        } else person.answers[input.kind] = { ...data, updatedAt: Date.now() };
        publish(room); return json(res, 200, snapshot(room, access));
      }
      if (action === 'vote' && req.method === 'POST') {
        const person = requireParticipant(access); const input = await body(req);
        if (room.phase !== 2 || room.paused) return json(res, 409, { error: 'Die Delegationsabstimmung ist gerade geschlossen.' });
        if (!person.groupId) return json(res, 400, { error: 'Bitte wähle zuerst eine Delegation.' });
        if (!['yes', 'no', 'abstain'].includes(input.choice) || Number(input.round) !== room.round) return json(res, 400, { error: 'Ungültige Stimme oder veraltete Abstimmungsrunde.' });
        if (room.reveals.council) return json(res, 409, { error: 'Diese Runde wurde bereits veröffentlicht. Die Moderation kann eine neue Runde öffnen.' });
        room.groups[person.groupId].votes[room.round] = { choice: input.choice, reason: text(input.reason, 1000), submittedAt: Date.now() };
        publish(room); return json(res, 200, snapshot(room, access));
      }
      return json(res, 404, { error: 'Diese Aktion wurde nicht gefunden.' });
    }
    if (url.pathname.startsWith('/api/')) return json(res, 404, { error: 'Nicht gefunden.' });
    const candidate = resolve(PUBLIC, '.' + decodeURIComponent(url.pathname));
    if (!candidate.startsWith(PUBLIC + sep) && candidate !== PUBLIC) return json(res, 403, { error: 'Kein Zugriff.' });
    const path = extname(candidate) ? candidate : join(PUBLIC, 'index.html');
    const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
    let data;
    try { data = readFileSync(path); } catch { return json(res, 404, { error: 'Datei nicht gefunden.' }); }
    res.writeHead(200, { 'Content-Type': mime[extname(path)] || 'application/octet-stream', 'Cache-Control': extname(path) === '.jpg' ? 'public, max-age=86400' : 'no-cache' });
    res.end(data);
  } catch (error) {
    if (!res.headersSent) json(res, error.status || 500, { error: error.status ? error.message : 'Die Anfrage konnte nicht gespeichert werden. Bitte erneut versuchen.' });
    else res.end();
    if (!error.status) console.error(error.message);
  }
});

if (process.env.NODE_ENV !== 'test') {
  const port = Number(process.env.PORT) || 4173;
  server.listen(port, '0.0.0.0', () => {
    console.log(`Politik · Veto-Labor\nLokal: http://localhost:${port}`);
    for (const iface of Object.values(networkInterfaces()).flat()) if (iface && iface.family === 'IPv4' && !iface.internal) console.log(`Im gleichen WLAN: http://${iface.address}:${port}`);
    console.log('Kursräume werden lokal in .data/rooms.json gespeichert.');
  });
}
