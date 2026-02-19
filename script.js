// Notes App - Main Application Logic
class NotesApp {
    constructor() {
        this.notes = this.loadNotes();
        this.currentNoteId = null;
        this.deleteNoteId = null;
        this.autoSaveTimer = null;
        this.selectedColor = '#fff';
        
        this.initElements();
        this.initEventListeners();
        this.loadDarkMode();
        this.renderNotes();
    }

    // Initialize DOM elements
    initElements() {
        this.notesGrid = document.getElementById('notesGrid');
        this.emptyState = document.getElementById('emptyState');
        this.addNoteBtn = document.getElementById('addNoteBtn');
        this.noteModal = document.getElementById('noteModal');
        this.confirmModal = document.getElementById('confirmModal');
        this.closeModal = document.getElementById('closeModal');
        this.saveNoteBtn = document.getElementById('saveNoteBtn');
        this.cancelBtn = document.getElementById('cancelBtn');
        this.noteTitle = document.getElementById('noteTitle');
        this.noteContent = document.getElementById('noteContent');
        this.searchInput = document.getElementById('searchInput');
        this.sortSelect = document.getElementById('sortSelect');
        this.darkModeToggle = document.getElementById('darkModeToggle');
        this.charCounter = document.getElementById('charCounter');
        this.modalTitle = document.getElementById('modalTitle');
        this.colorBtns = document.querySelectorAll('.color-btn');
        this.cancelDelete = document.getElementById('cancelDelete');
        this.confirmDelete = document.getElementById('confirmDelete');
    }

    // Initialize event listeners
    initEventListeners() {
        // Add note button
        this.addNoteBtn.addEventListener('click', () => this.openModal());
        
        // Modal controls
        this.closeModal.addEventListener('click', () => this.closeModalHandler());
        this.cancelBtn.addEventListener('click', () => this.closeModalHandler());
        this.saveNoteBtn.addEventListener('click', () => this.saveNote());
        
        // Close modal on outside click
        this.noteModal.addEventListener('click', (e) => {
            if (e.target === this.noteModal) this.closeModalHandler();
        });
        
        // Search functionality
        this.searchInput.addEventListener('input', (e) => this.searchNotes(e.target.value));
        
        // Sort functionality
        this.sortSelect.addEventListener('change', () => this.renderNotes());
        
        // Dark mode toggle
        this.darkModeToggle.addEventListener('click', () => this.toggleDarkMode());
        
        // Character counter and auto-save
        this.noteContent.addEventListener('input', () => {
            this.updateCharCounter();
            this.autoSave();
        });
        
        this.noteTitle.addEventListener('input', () => this.autoSave());
        
        // Color picker
        this.colorBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.selectColor(e.target));
        });
        
        // Event delegation for note actions
        this.notesGrid.addEventListener('click', (e) => this.handleNoteAction(e));
        
        // Delete confirmation
        this.cancelDelete.addEventListener('click', () => this.closeConfirmModal());
        this.confirmDelete.addEventListener('click', () => this.confirmDeleteNote());
        this.confirmModal.addEventListener('click', (e) => {
            if (e.target === this.confirmModal) this.closeConfirmModal();
        });
    }

    // Load notes from LocalStorage
    loadNotes() {
        const notes = localStorage.getItem('notes');
        return notes ? JSON.parse(notes) : [];
    }

    // Save notes to LocalStorage
    saveNotes() {
        localStorage.setItem('notes', JSON.stringify(this.notes));
    }

    // Generate unique ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Open modal for new or edit note
    openModal(noteId = null) {
        this.currentNoteId = noteId;
        
        if (noteId) {
            const note = this.notes.find(n => n.id === noteId);
            this.modalTitle.textContent = 'Edit Note';
            this.noteTitle.value = note.title;
            this.noteContent.value = note.content;
            this.selectedColor = note.color;
            this.highlightColorBtn(note.color);
        } else {
            this.modalTitle.textContent = 'New Note';
            this.noteTitle.value = '';
            this.noteContent.value = '';
            this.selectedColor = '#fff';
            this.highlightColorBtn('#fff');
        }
        
        this.updateCharCounter();
        this.noteModal.classList.add('show');
        this.noteTitle.focus();
    }

    // Close modal
    closeModalHandler() {
        this.noteModal.classList.remove('show');
        this.currentNoteId = null;
        clearTimeout(this.autoSaveTimer);
    }

    // Save note
    saveNote() {
        const title = this.noteTitle.value.trim();
        const content = this.noteContent.value.trim();
        
        if (!title && !content) {
            alert('Please add a title or content');
            return;
        }
        
        const now = new Date();
        
        if (this.currentNoteId) {
            // Edit existing note
            const note = this.notes.find(n => n.id === this.currentNoteId);
            note.title = title || 'Untitled';
            note.content = content;
            note.color = this.selectedColor;
            note.updatedAt = now.toISOString();
        } else {
            // Create new note
            const newNote = {
                id: this.generateId(),
                title: title || 'Untitled',
                content: content,
                color: this.selectedColor,
                createdAt: now.toISOString(),
                updatedAt: now.toISOString(),
                pinned: false
            };
            this.notes.unshift(newNote);
        }
        
        this.saveNotes();
        this.renderNotes();
        this.closeModalHandler();
    }

    // Auto-save functionality
    autoSave() {
        if (!this.currentNoteId) return;
        
        clearTimeout(this.autoSaveTimer);
        this.autoSaveTimer = setTimeout(() => {
            const note = this.notes.find(n => n.id === this.currentNoteId);
            if (note) {
                note.title = this.noteTitle.value.trim() || 'Untitled';
                note.content = this.noteContent.value.trim();
                note.color = this.selectedColor;
                note.updatedAt = new Date().toISOString();
                this.saveNotes();
            }
        }, 1000);
    }

    // Handle note card actions
    handleNoteAction(e) {
        const noteCard = e.target.closest('.note-card');
        if (!noteCard) return;
        
        const noteId = noteCard.dataset.id;
        
        if (e.target.closest('.pin-btn')) {
            e.stopPropagation();
            this.togglePin(noteId);
        } else if (e.target.closest('.edit-btn')) {
            e.stopPropagation();
            this.openModal(noteId);
        } else if (e.target.closest('.delete-btn')) {
            e.stopPropagation();
            this.deleteNote(noteId);
        } else {
            this.openModal(noteId);
        }
    }

    // Toggle pin
    togglePin(noteId) {
        const note = this.notes.find(n => n.id === noteId);
        note.pinned = !note.pinned;
        this.saveNotes();
        this.renderNotes();
    }

    // Delete note with confirmation
    deleteNote(noteId) {
        this.deleteNoteId = noteId;
        this.confirmModal.classList.add('show');
    }

    // Confirm delete
    confirmDeleteNote() {
        const noteCard = document.querySelector(`[data-id="${this.deleteNoteId}"]`);
        noteCard.classList.add('deleting');
        
        setTimeout(() => {
            this.notes = this.notes.filter(n => n.id !== this.deleteNoteId);
            this.saveNotes();
            this.renderNotes();
            this.closeConfirmModal();
        }, 300);
    }

    // Close confirm modal
    closeConfirmModal() {
        this.confirmModal.classList.remove('show');
        this.deleteNoteId = null;
    }

    // Search notes
    searchNotes(query) {
        const filtered = this.notes.filter(note => 
            note.title.toLowerCase().includes(query.toLowerCase()) ||
            note.content.toLowerCase().includes(query.toLowerCase())
        );
        this.renderNotes(filtered);
    }

    // Sort notes
    sortNotes(notes) {
        const sortValue = this.sortSelect.value;
        const sorted = [...notes];
        
        // Separate pinned and unpinned
        const pinned = sorted.filter(n => n.pinned);
        const unpinned = sorted.filter(n => !n.pinned);
        
        // Sort each group
        const sortFn = sortValue === 'newest' 
            ? (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
            : (a, b) => new Date(a.createdAt) - new Date(b.createdAt);
        
        pinned.sort(sortFn);
        unpinned.sort(sortFn);
        
        return [...pinned, ...unpinned];
    }

    // Format date
    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        
        if (days === 0) {
            const hours = Math.floor(diff / (1000 * 60 * 60));
            if (hours === 0) {
                const minutes = Math.floor(diff / (1000 * 60));
                return minutes === 0 ? 'Just now' : `${minutes}m ago`;
            }
            return `${hours}h ago`;
        } else if (days === 1) {
            return 'Yesterday';
        } else if (days < 7) {
            return `${days}d ago`;
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        }
    }

    // Render notes
    renderNotes(notesToRender = this.notes) {
        const sorted = this.sortNotes(notesToRender);
        
        if (sorted.length === 0) {
            this.emptyState.classList.add('show');
            this.notesGrid.innerHTML = '';
            return;
        }
        
        this.emptyState.classList.remove('show');
        
        this.notesGrid.innerHTML = sorted.map(note => `
            <div class="note-card ${note.pinned ? 'pinned' : ''}" data-id="${note.id}" style="background: ${note.color}">
                <div class="note-header">
                    <h3 class="note-title">${this.escapeHtml(note.title)}</h3>
                    <div class="note-actions">
                        <button class="action-btn pin-btn" title="${note.pinned ? 'Unpin' : 'Pin'}">${note.pinned ? '📌' : '📍'}</button>
                        <button class="action-btn edit-btn" title="Edit">✏️</button>
                        <button class="action-btn delete-btn" title="Delete">🗑️</button>
                    </div>
                </div>
                <p class="note-content">${this.escapeHtml(note.content)}</p>
                <div class="note-footer">
                    <span>${this.formatDate(note.createdAt)}</span>
                    <span>${note.content.length} chars</span>
                </div>
            </div>
        `).join('');
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Select color
    selectColor(btn) {
        this.selectedColor = btn.dataset.color;
        this.highlightColorBtn(this.selectedColor);
    }

    // Highlight selected color button
    highlightColorBtn(color) {
        this.colorBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.color === color);
        });
    }

    // Update character counter
    updateCharCounter() {
        const count = this.noteContent.value.length;
        this.charCounter.textContent = `${count} character${count !== 1 ? 's' : ''}`;
    }

    // Toggle dark mode
    toggleDarkMode() {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('darkMode', isDark);
        this.darkModeToggle.textContent = isDark ? '☀️' : '🌙';
    }

    // Load dark mode preference
    loadDarkMode() {
        const isDark = localStorage.getItem('darkMode') === 'true';
        if (isDark) {
            document.body.classList.add('dark-mode');
            this.darkModeToggle.textContent = '☀️';
        }
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new NotesApp();
});
