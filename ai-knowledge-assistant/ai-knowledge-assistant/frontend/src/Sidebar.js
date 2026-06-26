import styles from './Sidebar.module.css';

export default function Sidebar({
  view, notes, query, onSearch, onSelectView,
  onSelectNote, onNewNote, onSetKey, activeNoteId,
}) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandMark}>◆</span>
        <span className={styles.brandName}>Knowledge</span>
      </div>

      <nav className={styles.nav}>
        <button
          className={`${styles.navBtn} ${view==='chat'?styles.active:''}`}
          onClick={() => onSelectView('chat')}>
          <span className={styles.navIcon}>◇</span> Chat
        </button>
        <button
          className={`${styles.navBtn} ${view==='notes'||view==='note'?styles.active:''}`}
          onClick={() => onSelectView('notes')}>
          <span className={styles.navIcon}>▦</span> Notes
          {notes.length > 0 && <span className={styles.count}>{notes.length}</span>}
        </button>
      </nav>

      <div className={styles.searchWrap}>
        <input
          className={styles.search}
          placeholder="Search notes…"
          value={query}
          onChange={e => onSearch(e.target.value)}
        />
      </div>

      {notes.length > 0 && (
        <div className={styles.noteList}>
          {notes.slice(0, 12).map(n => (
            <button
              key={n.id}
              className={`${styles.noteItem} ${activeNoteId===n.id?styles.noteActive:''}`}
              onClick={() => onSelectNote(n)}
            >
              <span className={styles.noteItemTitle}>{n.title || 'Untitled'}</span>
              {n.tags?.length > 0 && (
                <span className={styles.noteItemTag}>{n.tags[0]}</span>
              )}
            </button>
          ))}
        </div>
      )}

      <div className={styles.sidebarFooter}>
        <button className={styles.newNoteBtn} onClick={onNewNote}>+ New note</button>
        <button className={styles.keyBtn} onClick={onSetKey} title="Update API key">
          ⚙ API key
        </button>
      </div>
    </aside>
  );
}
