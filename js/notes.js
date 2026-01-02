// PHP Excellence Learning Course - Notes Functionality
(function() {
    'use strict';

    const STORAGE_KEY = 'php-course-notes';

    const Notes = {
        data: {},
        saveTimeout: null,

        init() {
            this.load();
            this.bindTextareas();
        },

        load() {
            try {
                const saved = localStorage.getItem(STORAGE_KEY);
                this.data = saved ? JSON.parse(saved) : {};
            } catch (e) {
                this.data = {};
            }
        },

        save() {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
        },

        getNote(moduleId) {
            return this.data[moduleId] || '';
        },

        setNote(moduleId, content) {
            this.data[moduleId] = content;
            this.save();
        },

        bindTextareas() {
            document.querySelectorAll('.notes-textarea').forEach(textarea => {
                const moduleId = textarea.dataset.module;
                const status = textarea.parentElement.querySelector('.notes-status');

                // Load saved note
                textarea.value = this.getNote(moduleId);

                // Auto-save on input with debounce
                textarea.addEventListener('input', () => {
                    if (status) {
                        status.textContent = 'Saving...';
                        status.classList.remove('saved');
                    }

                    // Clear previous timeout
                    if (this.saveTimeout) {
                        clearTimeout(this.saveTimeout);
                    }

                    // Save after 500ms of no typing
                    this.saveTimeout = setTimeout(() => {
                        this.setNote(moduleId, textarea.value);

                        if (status) {
                            status.textContent = 'Saved automatically';
                            status.classList.add('saved');
                        }
                    }, 500);
                });

                // Save on blur immediately
                textarea.addEventListener('blur', () => {
                    if (this.saveTimeout) {
                        clearTimeout(this.saveTimeout);
                    }
                    this.setNote(moduleId, textarea.value);

                    if (status) {
                        status.textContent = 'Saved';
                        status.classList.add('saved');
                    }
                });
            });
        }
    };

    // Initialize on DOM ready
    document.addEventListener('DOMContentLoaded', () => {
        Notes.init();
    });

    // Expose for external use
    window.PHPCourseNotes = Notes;
})();
