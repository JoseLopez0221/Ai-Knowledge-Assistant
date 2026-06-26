/**
 * Lightweight full-text search for notes.
 * Uses TF-IDF-inspired scoring: terms weighted by frequency in note
 * vs. rarity across corpus.
 */

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 2);
}

function termFreq(tokens, term) {
  const count = tokens.filter(t => t === term).length;
  return count / tokens.length;
}

function inverseDocFreq(notes, term) {
  const docsWithTerm = notes.filter(n => {
    const tokens = tokenize(`${n.title} ${n.content} ${n.tags?.join(' ') || ''}`);
    return tokens.includes(term);
  }).length;
  if (docsWithTerm === 0) return 0;
  return Math.log(notes.length / docsWithTerm);
}

export function searchNotes(notes, query) {
  if (!query.trim() || notes.length === 0) return notes;

  const queryTerms = tokenize(query);

  const scored = notes.map(note => {
    const text = `${note.title} ${note.title} ${note.content} ${note.tags?.join(' ') || ''}`;
    const tokens = tokenize(text);

    let score = 0;
    for (const term of queryTerms) {
      const tf  = termFreq(tokens, term);
      const idf = inverseDocFreq(notes, term);
      score += tf * idf;

      // Bonus for title match
      if (note.title?.toLowerCase().includes(term)) score += 0.5;
      // Bonus for tag match
      if (note.tags?.some(t => t.toLowerCase().includes(term))) score += 0.3;
    }

    return { ...note, _score: score };
  });

  return scored
    .filter(n => n._score > 0)
    .sort((a, b) => b._score - a._score);
}
