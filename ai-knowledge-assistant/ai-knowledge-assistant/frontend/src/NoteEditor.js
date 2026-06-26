import { useState, useEffect } from 'react';
import styles from './NoteEditor.module.css';
import { oneShot } from './claude';
import { storage } from './storage';

export default function NoteEditor({ note, onSave, onDelete, onBack }) {
  const [title,    setTitle]    = useState(note?.title    || '');
  const [content,  setContent]  = useState(note?.content  || '');
  const [tags,     setTags]     = useState(note?.tags?.join(', ') || '');
  const [tagging,  setTagging]  = useState(false);
  const [saved,    setSaved]    = useState(false);
  const [dirty,    setDirty]    = useState(false);

  useEffect(() => {
    setTitle(note?.title || '');
    setContent(note?.content || '');
    setTags(note?.tags?.join(', ') || '');
    setDirty(false);
  }, [note?.id]);

  function markDirty() { setDirty(true); setSaved(false); }

  function handleSave() {
    onSave({
      ...(note || {}),
      title: title || 'Untitled',
      content,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
    });
    setDirty(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function autoTag() {
    if (!content.trim()) return;
    const apiKey = storage.getApiKey();
    if (!apiKey) return;
    setTagging(true);
    try {
      const result = await oneShot({
        apiKey,
        prompt: `Read this note and suggest 3–5 short tags (single words or short phrases) that categorize it. Return ONLY the tags as a comma-separated list, nothing else.\n\nNote:\n${content.slice(0, 1000)}`,
        system: 'You generate concise topic tags for notes. Return only comma-separated tags.',
      });
      setTags(result.trim());
      markDirty();
    } catch (e) {
      console.error(e);
    } finally {
      setTagging(false);
    }
  }

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div className={styles.editor}>
      <div className={styles.toolbar}>
        <button className={styles.backBtn} onClick={onBack}>← Notes</button>
        <div className={styles.toolbarRight}>
          <span className={styles.wordCount}>{wordCount} words</span>
          {dirty && (
            <button className={styles.saveBtn} onClick={handleSave}>Save</button>
          )}
          {saved && <span className={styles.savedLabel}>Saved ✓</span>}
          {note?.id && (
            <button className={styles.deleteBtn}
              onClick={() => { if (window.confirm('Delete this note?')) onDelete(note.id); }}>
              Delete
            </button>
          )}
        </div>
      </div>

      <div className={styles.body}>
        <input
          className={styles.titleInput}
          placeholder="Note title"
          value={title}
          onChange={e => { setTitle(e.target.value); markDirty(); }}
        />

        <div className={styles.tagRow}>
          <input
            className={styles.tagInput}
            placeholder="Tags (comma-separated)"
            value={tags}
            onChange={e => { setTags(e.target.value); markDirty(); }}
          />
          <button className={styles.aiTagBtn} onClick={autoTag} disabled={tagging || !content.trim()}>
            {tagging ? 'Tagging…' : '✦ AI tag'}
          </button>
        </div>

        <textarea
          className={styles.contentArea}
          placeholder="Write your note here…"
          value={content}
          onChange={e => { setContent(e.target.value); markDirty(); }}
          onKeyDown={e => {
            if ((e.metaKey || e.ctrlKey) && e.key === 's') {
              e.preventDefault(); handleSave();
            }
          }}
        />
      </div>
    </div>
  );
}
