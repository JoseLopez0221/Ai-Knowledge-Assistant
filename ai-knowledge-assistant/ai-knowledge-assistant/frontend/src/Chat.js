import { useState, useRef, useEffect } from 'react';
import styles from './Chat.module.css';
import { streamChat } from './claude';

const SUGGESTIONS = [
  'Summarize everything I know about machine learning',
  'What are the key ideas across my notes?',
  'Help me understand the connections between my topics',
  'Create a study plan based on my notes',
];

export default function Chat({ apiKey, notesContext, notes, onSaveNote }) {
  const [messages,  setMessages]  = useState([]);
  const [input,     setInput]     = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error,     setError]     = useState('');
  const bottomRef = useRef(null);
  const abortRef  = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send(text) {
    const q = (text || input).trim();
    if (!q || streaming) return;
    setInput('');
    setError('');

    const userMsg = { role: 'user', content: q, id: Date.now() };
    const assistantMsg = { role: 'assistant', content: '', id: Date.now() + 1 };
    setMessages(prev => [...prev, userMsg, assistantMsg]);
    setStreaming(true);

    const history = messages.map(m => ({ role: m.role, content: m.content }));

    try {
      abortRef.current = new AbortController();
      await streamChat({
        apiKey,
        messages: [...history, { role: 'user', content: q }],
        notesContext,
        onToken: token => {
          setMessages(prev => prev.map(m =>
            m.id === assistantMsg.id
              ? { ...m, content: m.content + token }
              : m
          ));
        },
        signal: abortRef.current.signal,
      });
    } catch (e) {
      if (e.name !== 'AbortError') {
        setError(e.message || 'Something went wrong. Check your API key.');
        setMessages(prev => prev.filter(m => m.id !== assistantMsg.id));
      }
    } finally {
      setStreaming(false);
    }
  }

  function handleSaveLastResponse() {
    const last = [...messages].reverse().find(m => m.role === 'assistant');
    if (!last) return;
    const userQ = [...messages].reverse().find(m => m.role === 'user');
    onSaveNote({
      title: userQ?.content?.slice(0, 60) || 'AI response',
      content: last.content,
      tags: ['ai-generated'],
    });
  }

  function clearChat() {
    if (streaming) abortRef.current?.abort();
    setMessages([]);
    setError('');
  }

  const hasMessages = messages.length > 0;

  return (
    <div className={styles.chat}>
      <div className={styles.chatHeader}>
        <div>
          <div className={styles.chatTitle}>Ask anything</div>
          <div className={styles.chatSub}>
            {notes.length > 0
              ? `Your ${notes.length} note${notes.length===1?'':'s'} are included as context`
              : 'Add notes to give the AI context about your knowledge'}
          </div>
        </div>
        {hasMessages && (
          <div className={styles.chatActions}>
            <button className={styles.actionBtn} onClick={handleSaveLastResponse}>
              Save response as note
            </button>
            <button className={styles.actionBtn} onClick={clearChat}>
              Clear
            </button>
          </div>
        )}
      </div>

      <div className={styles.messages}>
        {!hasMessages && (
          <div className={styles.welcome}>
            <div className={styles.welcomeIcon}>◆</div>
            <h2 className={styles.welcomeTitle}>Your personal AI assistant</h2>
            <p className={styles.welcomeDesc}>
              Ask questions, explore ideas, and synthesize your knowledge.
              {notes.length > 0 && ' Your notes are already loaded as context.'}
            </p>
            <div className={styles.suggestions}>
              {SUGGESTIONS.map(s => (
                <button key={s} className={styles.suggestion} onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map(m => (
          <div key={m.id} className={`${styles.message} ${styles[m.role]}`}>
            <div className={styles.msgAvatar}>
              {m.role === 'user' ? 'You' : 'AI'}
            </div>
            <div className={styles.msgBody}>
              <MessageContent content={m.content} />
              {m.role === 'assistant' && m.content === '' && streaming && (
                <span className={styles.cursor} />
              )}
            </div>
          </div>
        ))}

        {error && (
          <div className={styles.error}>
            <strong>Error:</strong> {error}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className={styles.inputRow}>
        <textarea
          className={styles.input}
          placeholder="Ask a question or explore an idea…"
          value={input}
          rows={1}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
          }}
        />
        <button
          className={styles.sendBtn}
          disabled={!input.trim() || streaming}
          onClick={() => send()}
          aria-label="Send"
        >
          {streaming ? '◼' : '↑'}
        </button>
      </div>
    </div>
  );
}

function MessageContent({ content }) {
  if (!content) return null;
  const parts = content.split(/```([\s\S]*?)```/g);
  return (
    <div className={styles.msgContent}>
      {parts.map((part, i) =>
        i % 2 === 1
          ? <pre key={i} className={styles.code}><code>{part}</code></pre>
          : <span key={i}>{part.split('\n').map((line, j) =>
              <span key={j}>{line}{j < part.split('\n').length-1 && <br/>}</span>)}</span>
      )}
    </div>
  );
}
