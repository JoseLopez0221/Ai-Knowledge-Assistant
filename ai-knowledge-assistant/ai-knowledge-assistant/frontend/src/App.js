import { useState, useEffect, useRef, useCallback } from 'react';
import styles from './App.module.css';
import Chat from './Chat';
import Sidebar from './Sidebar';
import NoteEditor from './NoteEditor';
import { storage } from './storage';
import { searchNotes } from './search';

export default function App() {
  const [notes,       setNotes]       = useState([]);
  const [activeNote,  setActiveNote]  = useState(null);
  const [view,        setView]        = useState('chat'); // 'chat' | 'notes' | 'note'
  const [query,       setQuery]       = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [apiKey,      setApiKey]      = useState('');
  const [showKeyModal,setShowKeyModal]= useState(false);

  useEffect(() => {
    const saved = storage.getNotes();
    setNotes(saved);
    const key = storage.getApiKey();
    if (key) setApiKey(key);
    else setShowKeyModal(true);
  }, []);

  function saveApiKey(key) {
    storage.setApiKey(key);
    setApiKey(key);
    setShowKeyModal(false);
  }

  function handleSaveNote(note) {
    const updated = storage.saveNote(note);
    setNotes(storage.getNotes());
    setActiveNote(updated);
    setView('note');
  }

  function handleDeleteNote(id) {
    storage.deleteNote(id);
    setNotes(storage.getNotes());
    if (activeNote?.id === id) { setActiveNote(null); setView('notes'); }
  }

  function handleNewNote() {
    setActiveNote(null);
    setView('note');
  }

  function handleSearch(q) {
    setQuery(q);
    if (!q.trim()) { setSearchResults(null); return; }
    setSearchResults(searchNotes(storage.getNotes(), q));
  }

  const notesContext = notes.map(n =>
    `[Note: "${n.title}"]\n${n.content}`
  ).join('\n\n---\n\n');

  return (
    <div className={styles.app}>
      {showKeyModal && (
        <KeyModal onSave={saveApiKey} />
      )}

      <Sidebar
        view={view}
        notes={searchResults ?? notes}
        query={query}
        onSearch={handleSearch}
        onSelectView={setView}
        onSelectNote={n => { setActiveNote(n); setView('note'); }}
        onNewNote={handleNewNote}
        onSetKey={() => setShowKeyModal(true)}
        activeNoteId={activeNote?.id}
      />

      <main className={styles.main}>
        {view === 'chat' && (
          <Chat apiKey={apiKey} notesContext={notesContext} notes={notes}
            onSaveNote={handleSaveNote} />
        )}
        {(view === 'notes') && (
          <NoteGrid notes={searchResults ?? notes} query={query}
            onSelect={n => { setActiveNote(n); setView('note'); }}
            onNew={handleNewNote} onDelete={handleDeleteNote} />
        )}
        {view === 'note' && (
          <NoteEditor note={activeNote} onSave={handleSaveNote}
            onDelete={handleDeleteNote} onBack={() => setView('notes')} />
        )}
      </main>
    </div>
  );
}

function NoteGrid({ notes, query, onSelect, onNew, onDelete }) {
  return (
    <div className={styles.noteGrid}>
      <div className={styles.noteGridHeader}>
        <h1 className={styles.gridTitle}>
          {query ? `Results for "${query}"` : 'Your knowledge base'}
        </h1>
        <button className={styles.newNoteBtn} onClick={onNew}>+ New note</button>
      </div>
      {notes.length === 0 ? (
        <div className={styles.empty}>
          <p>{query ? 'No notes match that search.' : 'No notes yet.'}</p>
          {!query && <button className={styles.emptyBtn} onClick={onNew}>Create your first note</button>}
        </div>
      ) : (
        <div className={styles.grid}>
          {notes.map(n => (
            <div key={n.id} className={styles.noteCard} onClick={() => onSelect(n)}>
              <div className={styles.noteCardTitle}>{n.title || 'Untitled'}</div>
              <div className={styles.noteCardPreview}>
                {n.content?.slice(0, 120)}{n.content?.length > 120 ? '…' : ''}
              </div>
              <div className={styles.noteCardMeta}>
                <span>{n.tags?.map(t => <span key={t} className={styles.tag}>{t}</span>)}</span>
                <span className={styles.noteDate}>{new Date(n.updatedAt).toLocaleDateString()}</span>
              </div>
              <button className={styles.deleteBtn}
                onClick={e => { e.stopPropagation(); onDelete(n.id); }}
                aria-label="Delete note">✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function KeyModal({ onSave }) {
  const [val, setVal] = useState('');
  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <h2 className={styles.modalTitle}>Add your Anthropic API key</h2>
        <p className={styles.modalDesc}>
          Your key is stored only in your browser's localStorage — never sent anywhere except directly to Anthropic.
          Get one at <a href="https://console.anthropic.com" target="_blank" rel="noreferrer">console.anthropic.com</a>.
        </p>
        <input className={styles.modalInput} type="password"
          placeholder="sk-ant-..." value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && val.startsWith('sk-') && onSave(val)} />
        <button className={styles.modalBtn}
          disabled={!val.startsWith('sk-')}
          onClick={() => onSave(val)}>Save key and start</button>
      </div>
    </div>
  );
}
