export const ELECTED_VOTES = ['yes', 'yes', 'yes', 'yes', 'yes', 'yes', 'yes', 'no', 'no', 'abstain'];
export function evaluateCouncil(permanentVotes, electedVotes = ELECTED_VOTES, withVeto = true) {
  const permanent = Array.isArray(permanentVotes) ? permanentVotes : Object.values(permanentVotes);
  const values = permanent.map(v => typeof v === 'string' ? v : v?.choice).filter(Boolean);
  const all = [...values, ...electedVotes];
  const yes = all.filter(v => v === 'yes').length;
  const no = all.filter(v => v === 'no').length;
  const abstain = all.filter(v => v === 'abstain').length;
  const vetoes = values.filter(v => v === 'no').length;
  const complete = values.length === 5 && electedVotes.length === 10;
  return { yes, no, abstain, vetoes, complete, accepted: complete && yes >= 9 && (!withVeto || vetoes === 0), withVeto, missing: Math.max(0, 5 - values.length) };
}
