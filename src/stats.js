// Two-proportion comparison for an A/B test. Pure functions, no DOM.
// Uses the normal approximation, so it asks for a minimum sample before calling a winner.

export const MIN_VISITORS = 100;
export const MIN_CONVERSIONS = 10;

/** Standard normal CDF (Abramowitz & Stegun 7.1.26, error < 1.5e-7). */
export function normCdf(z) {
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const erf = 1 - poly * Math.exp(-(z * z) / 2);
  return z >= 0 ? (1 + erf) / 2 : (1 - erf) / 2;
}

/**
 * Compares version B against version A.
 * Returns rates, the absolute difference (B − A) with a 95% interval, relative lift,
 * a two-sided p-value and a plain verdict: 'invalid' | 'too-early' | 'a-ahead' | 'b-ahead' | 'no-clear-winner'.
 */
export function compare({ aVisitors, aConversions, bVisitors, bConversions }) {
  const nums = [aVisitors, aConversions, bVisitors, bConversions];
  if (!nums.every((n) => Number.isInteger(n) && n >= 0) || aVisitors === 0 || bVisitors === 0
    || aConversions > aVisitors || bConversions > bVisitors) {
    return { verdict: 'invalid' };
  }
  const pa = aConversions / aVisitors;
  const pb = bConversions / bVisitors;
  const diff = pb - pa;
  const lift = pa > 0 ? diff / pa : null;

  // 95% interval for the difference (unpooled standard error).
  const se = Math.sqrt((pa * (1 - pa)) / aVisitors + (pb * (1 - pb)) / bVisitors);
  const ci = [diff - 1.96 * se, diff + 1.96 * se];

  // Two-sided z-test with the pooled standard error.
  const pooled = (aConversions + bConversions) / (aVisitors + bVisitors);
  const sePooled = Math.sqrt(pooled * (1 - pooled) * (1 / aVisitors + 1 / bVisitors));
  const z = sePooled > 0 ? diff / sePooled : 0;
  const pValue = sePooled > 0 ? 2 * (1 - normCdf(Math.abs(z))) : 1;

  const enough = aVisitors >= MIN_VISITORS && bVisitors >= MIN_VISITORS
    && aConversions >= MIN_CONVERSIONS && bConversions >= MIN_CONVERSIONS;
  let verdict;
  if (!enough) verdict = 'too-early';
  else if (pValue < 0.05) verdict = diff > 0 ? 'b-ahead' : 'a-ahead';
  else verdict = 'no-clear-winner';

  return { pa, pb, diff, lift, ci, z, pValue, verdict };
}
