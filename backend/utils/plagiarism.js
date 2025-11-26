// Simple n-gram shingle + Jaccard similarity implementation
function tokenize(code) {
  // Normalize: remove extra whitespace and comments (naive)
  return code.replace(/\/\*(.|\n|\r)*?\*\//g, '') // remove /* */
    .replace(/\/\/.*$/gm, '') // remove // comments
    .replace(/\s+/g, ' ') // collapse whitespace
    .trim();
}

function shingles(code, k = 5) {
  const t = tokenize(code);
  const s = new Set();
  for (let i = 0; i + k <= t.length; i++) {
    s.add(t.substring(i, i + k));
  }
  return s;
}

function jaccard(a, b) {
  if (!a || !b) return 0;
  const Ai = Array.from(a);
  const Bi = new Set(b);
  let intersect = 0;
  for (const x of Ai) if (Bi.has(x)) intersect++;
  const union = new Set([...Ai, ...Bi]).size;
  return union === 0 ? 0 : intersect / union;
}

function similarityScore(codeA, codeB, k = 5) {
  try {
    const shA = shingles(codeA, k);
    const shB = shingles(codeB, k);
    return jaccard(shA, shB);
  } catch (err) {
    return 0;
  }
}

module.exports = { similarityScore };
