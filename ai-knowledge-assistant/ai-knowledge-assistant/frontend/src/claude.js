const API_URL = 'https://api.anthropic.com/v1/messages';

const SYSTEM = (notesContext) => `You are a personal AI knowledge assistant. You help the user think, learn, and synthesize ideas.

${notesContext
  ? `The user has the following notes in their knowledge base. Use them as context when answering:\n\n${notesContext}\n\n---\n\n`
  : ''}
Guidelines:
- Be concise and direct. Avoid filler phrases.
- When referencing a specific note, mention it by name.
- If the user asks to summarize, synthesize, or connect ideas across notes, do so thoughtfully.
- Format responses clearly — use line breaks between paragraphs.
- If you don't know something or it isn't in the notes, say so honestly.`;

export async function streamChat({ apiKey, messages, notesContext, onToken, signal }) {
  const res = await fetch(API_URL, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: SYSTEM(notesContext),
      stream: true,
      messages: messages.slice(-20), // keep last 20 for context window
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API error ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop();

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const data = line.slice(6).trim();
      if (data === '[DONE]') return;
      try {
        const parsed = JSON.parse(data);
        if (parsed.type === 'content_block_delta' &&
            parsed.delta?.type === 'text_delta') {
          onToken(parsed.delta.text);
        }
      } catch {}
    }
  }
}

export async function oneShot({ apiKey, prompt, system }) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      system: system || 'You are a helpful assistant.',
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  const data = await res.json();
  return data.content?.[0]?.text || '';
}
