import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateCouncil } from '../lib/voting.mjs';

test('ein P5-Nein blockiert trotz ausreichender Mehrheit; das Vergleichsmodell nimmt an', () => {
  const votes = ['yes', 'yes', 'no', 'yes', 'abstain'];
  assert.equal(evaluateCouncil(votes).yes, 10);
  assert.equal(evaluateCouncil(votes).accepted, false);
  assert.equal(evaluateCouncil(votes, undefined, false).accepted, true);
});
test('Enthaltung ist kein Veto', () => {
  const r = evaluateCouncil(['yes', 'yes', 'abstain', 'yes', 'yes']);
  assert.equal(r.vetoes, 0); assert.equal(r.accepted, true);
});
test('acht Ja-Stimmen reichen auch ohne Veto nicht', () => {
  const r = evaluateCouncil(['yes', 'abstain', 'abstain', 'abstain', 'abstain']);
  assert.equal(r.yes, 8); assert.equal(r.accepted, false);
});
test('ein unvollständiges Votum wird nicht als angenommen ausgewertet', () => {
  const r = evaluateCouncil(['yes', 'yes', 'yes', 'yes']);
  assert.equal(r.complete, false); assert.equal(r.accepted, false); assert.equal(r.missing, 1);
});
