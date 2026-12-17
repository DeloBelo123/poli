import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';

test('vollständiger Unterrichtsablauf mit 18 Lernenden, Schutz privater Antworten und Wiederaufnahme', async t => {
  process.env.NODE_ENV = 'test';
  process.env.POLITIK_DATA_DIR = mkdtempSync(join(tmpdir(), 'politik-test-'));
  const { server } = await import('../server.mjs');
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  t.after(() => new Promise(resolve => { server.closeAllConnections(); server.close(resolve); }));
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = async (path, method = 'GET', body, token = '') => {
    const res = await fetch(base + path, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    return { status: res.status, data: await res.json() };
  };
  const { data: room } = await request('/api/rooms', 'POST', {});
  const path = `/api/rooms/${room.code}`;
  const groups = ['china', 'france', 'russia', 'uk', 'usa'];
  const people = [];
  for (let i = 0; i < 18; i++) people.push((await request(path + '/join', 'POST', { name: `Test ${i}`, groupId: groups[i % 5] })).data);
  const student = people[0].token;
  const patch = body => request(path + '/state', 'PATCH', body, room.teacherKey);

  await t.test('flexible Gruppengröße und geschützter Moderationszugang', async () => {
    const snap = (await request(path)).data;
    assert.equal(snap.participantCount, 18);
    assert.deepEqual(snap.groups.map(g => g.count), [4, 4, 4, 3, 3]);
    assert.equal(snap.teacher, null); assert.equal(snap.me, null);
    assert.equal((await request(path + '/state', 'PATCH', { phase: 7 }, student)).status, 403);
    assert.equal((await request(path, 'GET', undefined, 'ä'.repeat(48))).status, 200);
  });
  await t.test('persönliche Antwort bleibt bis zur Freigabe aus öffentlicher Antwort entfernt', async () => {
    const result = await request(path + '/answer', 'POST', { kind: 'initial', data: { position: 'limit', reason: 'Meine vertrauliche Testbegründung.' } }, student);
    assert.equal(result.status, 200); assert.equal(result.data.me.answers.initial.position, 'limit');
    const publicSnap = (await request(path)).data;
    assert.equal(publicSnap.initial.counts, undefined);
    assert.equal(JSON.stringify(publicSnap).includes('vertrauliche'), false);
    await patch({ reveals: { initial: true } });
    assert.equal((await request(path)).data.initial.counts.limit, 1);
  });
  await t.test('spätere Aufgaben gesperrt; Buchantwort wird in der eigenen Gruppe geteilt', async () => {
    assert.equal((await request(path + '/answer', 'POST', { kind: 'book1', data: { goals: 'Zu früh.' } }, student)).status, 409);
    await patch({ phase: 1 });
    await request(path + '/answer', 'POST', { kind: 'book1', data: { goals: 'Frieden, Menschenrechte, Kooperation (Art. 1).', compare: 'Generalversammlung und Sicherheitsrat.', tension: 'Gleichheit und Sonderbefugnisse.' } }, student);
    const peer = people[5].token;
    assert.ok((await request(path, 'GET', undefined, peer)).data.me.groupAnswers.book1.goals.includes('Art. 1'));
    assert.equal((await request(path)).data.spotlight, null);
    await patch({ spotlight: { kind: 'book1', groupId: 'china' } });
    assert.ok((await request(path)).data.spotlight.data.goals.includes('Art. 1'));
    await patch({ spotlight: null });
  });
  await t.test('Delegationsstimmen bleiben blind; eine Stimme pro Gruppe; korrekte Vetoauswertung', async () => {
    await patch({ phase: 2 });
    assert.equal((await request(path + '/group', 'POST', { groupId: 'usa' }, student)).status, 409);
    const choices = ['abstain', 'yes', 'no', 'yes', 'yes'];
    for (let i = 0; i < 5; i++) assert.equal((await request(path + '/vote', 'POST', { round: 1, choice: choices[i], reason: 'Testbegründung.' }, people[i].token)).status, 200);
    assert.equal((await request(path)).data.council.votes, null);
    await patch({ reveals: { council: true } });
    const council = (await request(path)).data.council;
    assert.equal(council.submitted, 5); assert.equal(council.withVeto.accepted, false); assert.equal(council.withoutVeto.accepted, true);
    assert.equal((await request(path + '/vote', 'POST', { round: 1, choice: 'yes' }, student)).status, 409);
    await patch({ round: 2 });
    assert.equal((await request(path)).data.council.submitted, 0);
    assert.equal((await request(path + '/vote', 'POST', { round: 1, choice: 'yes' }, student)).status, 400);
  });
  await t.test('Urteil, Export und Pausenzustand', async () => {
    await patch({ phase: 6, paused: true });
    const answer = { kind: 'judgement', data: { position: 'limit', text: 'Ein begründetes Testurteil mit Hinweis auf Wirksamkeit, Legitimität und den Reformweg nach Artikel 108.' } };
    assert.equal((await request(path + '/answer', 'POST', answer, student)).status, 409);
    await patch({ paused: false });
    assert.equal((await request(path + '/answer', 'POST', answer, student)).status, 200);
    assert.equal(JSON.stringify((await request(path)).data).includes('Testurteil'), false);
    assert.equal((await request(path + '/export', 'GET', undefined, student)).status, 403);
    const exported = (await request(path + '/export', 'GET', undefined, room.teacherKey)).data;
    assert.equal(JSON.stringify(exported).includes(room.teacherKey), false);
    assert.equal(JSON.stringify(exported).includes(student), false);
    assert.ok(exported.participants[0].answers.judgement.text.includes('Testurteil'));
  });
  await t.test('anonymer Beitritt ohne Name und Gruppe, Gruppe später wählen', async () => {
    const anon = await request(path + '/join', 'POST', {});
    assert.equal(anon.status, 201);
    assert.match(anon.data.snapshot.me.name, /^Anonym \d{3}$/);
    assert.equal(anon.data.snapshot.me.groupId, null);
    const grouped = await request(path + '/group', 'POST', { groupId: 'usa' }, anon.data.token);
    assert.equal(grouped.status, 200); assert.equal(grouped.data.me.groupId, 'usa');
  });
  await t.test('Daten nach erneutem Laden des Servers vorhanden; Originalseiten erreichbar', async () => {
    const saved = JSON.parse(readFileSync(join(process.env.POLITIK_DATA_DIR, 'rooms.json'), 'utf8'));
    assert.equal(saved[room.code].participants[people[0].participantId].answers.initial.position, 'limit');
    const restored = await import('../server.mjs?restored=1');
    restored.server.listen(0, '127.0.0.1'); await once(restored.server, 'listening');
    const res = await fetch(`http://127.0.0.1:${restored.server.address().port}${path}`, { headers: { Authorization: `Bearer ${student}` } });
    const snap = await res.json();
    assert.equal(snap.phase, 6); assert.equal(snap.me.answers.initial.position, 'limit'); assert.ok(snap.me.answers.judgement.text.includes('Testurteil'));
    await new Promise(resolve => { restored.server.closeAllConnections(); restored.server.close(resolve); });
    for (const page of [468, 469, 484, 485]) { const image = await fetch(`${base}/assets/book/${page}.jpg`); assert.equal(image.status, 200); assert.equal(image.headers.get('content-type'), 'image/jpeg'); }
    const qr = await fetch(base + '/api/qr?url=' + encodeURIComponent(base + '/?room=' + room.code));
    assert.equal(qr.status, 200); assert.ok((await qr.text()).includes('<svg'));
  });
});
