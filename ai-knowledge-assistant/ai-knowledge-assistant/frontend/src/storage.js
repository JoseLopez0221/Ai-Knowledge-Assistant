const NOTES_KEY = 'kai_notes';
const KEY_KEY   = 'kai_api_key';

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export const storage = {
  getNotes() {
    try {
      return JSON.parse(localStorage.getItem(NOTES_KEY) || '[]');
    } catch { return []; }
  },

  saveNote(note) {
    const notes = this.getNotes();
    const now = new Date().toISOString();
    if (note.id) {
      const idx = notes.findIndex(n => n.id === note.id);
      const updated = { ...note, updatedAt: now };
      if (idx >= 0) notes[idx] = updated;
      else notes.unshift(updated);
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
      return updated;
    } else {
      const newNote = { ...note, id: uid(), createdAt: now, updatedAt: now };
      notes.unshift(newNote);
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
      return newNote;
    }
  },

  deleteNote(id) {
    const notes = this.getNotes().filter(n => n.id !== id);
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  },

  getApiKey() {
    return localStorage.getItem(KEY_KEY) || '';
  },

  setApiKey(key) {
    localStorage.setItem(KEY_KEY, key);
  },
};
