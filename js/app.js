// PHP Excellence Learning Course - Main Application
(function() {
    'use strict';

    // Theme Management
    const ThemeManager = {
        init() {
            const savedTheme = localStorage.getItem('php-course-theme') || 'light';
            this.setTheme(savedTheme);
            this.bindToggle();
        },

        setTheme(theme) {
            document.documentElement.setAttribute('data-theme', theme);
            localStorage.setItem('php-course-theme', theme);
        },

        toggle() {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            this.setTheme(newTheme);
        },

        bindToggle() {
            const toggleBtn = document.querySelector('.theme-toggle');
            if (toggleBtn) {
                toggleBtn.addEventListener('click', () => this.toggle());
            }
        }
    };

    // Code Copy Functionality
    const CodeCopy = {
        init() {
            this.createCopyButtons();
        },

        createCopyButtons() {
            document.querySelectorAll('.code-block').forEach(block => {
                const header = block.querySelector('.code-header');
                if (header && !header.querySelector('.copy-button')) {
                    const copyBtn = document.createElement('button');
                    copyBtn.className = 'copy-button';
                    copyBtn.innerHTML = `
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                        <span>Copy</span>
                    `;
                    copyBtn.addEventListener('click', () => this.copyCode(block, copyBtn));
                    header.appendChild(copyBtn);
                }
            });
        },

        async copyCode(block, button) {
            const code = block.querySelector('code');
            if (!code) return;

            try {
                await navigator.clipboard.writeText(code.textContent);
                button.classList.add('copied');
                button.querySelector('span').textContent = 'Copied!';

                setTimeout(() => {
                    button.classList.remove('copied');
                    button.querySelector('span').textContent = 'Copy';
                }, 2000);
            } catch (err) {
                console.error('Failed to copy:', err);
            }
        }
    };

    // Quiz Functionality
    const Quiz = {
        init() {
            this.bindQuizzes();
        },

        bindQuizzes() {
            document.querySelectorAll('.quiz-question').forEach(question => {
                const options = question.querySelectorAll('.quiz-option');
                const submitBtn = question.querySelector('.quiz-submit');
                const feedback = question.querySelector('.quiz-feedback');

                options.forEach(option => {
                    option.addEventListener('click', () => {
                        options.forEach(o => o.classList.remove('selected'));
                        option.classList.add('selected');
                        option.querySelector('input').checked = true;
                    });
                });

                if (submitBtn) {
                    submitBtn.addEventListener('click', () => {
                        const selected = question.querySelector('.quiz-option.selected');
                        if (!selected) return;

                        const isCorrect = selected.dataset.correct === 'true';

                        options.forEach(o => {
                            o.classList.remove('selected');
                            if (o.dataset.correct === 'true') {
                                o.classList.add('correct');
                            } else if (o === selected && !isCorrect) {
                                o.classList.add('incorrect');
                            }
                        });

                        if (feedback) {
                            feedback.classList.add('show');
                            feedback.classList.remove('correct', 'incorrect');
                            feedback.classList.add(isCorrect ? 'correct' : 'incorrect');
                            feedback.textContent = isCorrect
                                ? 'Correct! Well done.'
                                : `Incorrect. ${feedback.dataset.explanation || 'Try again!'}`;
                        }

                        submitBtn.disabled = true;
                    });
                }
            });
        }
    };

    // Data Export/Import
    const DataManager = {
        init() {
            this.bindButtons();
        },

        bindButtons() {
            const exportBtn = document.querySelector('#export-progress');
            const importBtn = document.querySelector('#import-progress');
            const importFile = document.querySelector('#import-file');
            const resetBtn = document.querySelector('#reset-progress');

            if (exportBtn) {
                exportBtn.addEventListener('click', () => this.exportData());
            }

            if (importBtn && importFile) {
                importBtn.addEventListener('click', () => importFile.click());
                importFile.addEventListener('change', (e) => this.importData(e));
            }

            if (resetBtn) {
                resetBtn.addEventListener('click', () => this.resetData());
            }
        },

        exportData() {
            const data = {
                progress: JSON.parse(localStorage.getItem('php-course-progress') || '{}'),
                notes: JSON.parse(localStorage.getItem('php-course-notes') || '{}'),
                exportDate: new Date().toISOString()
            };

            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `php-course-backup-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
        },

        importData(event) {
            const file = event.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);

                    if (data.progress) {
                        localStorage.setItem('php-course-progress', JSON.stringify(data.progress));
                    }
                    if (data.notes) {
                        localStorage.setItem('php-course-notes', JSON.stringify(data.notes));
                    }

                    alert('Progress imported successfully! Page will reload.');
                    window.location.reload();
                } catch (err) {
                    alert('Failed to import data. Please check the file format.');
                }
            };
            reader.readAsText(file);
        },

        resetData() {
            if (confirm('Are you sure you want to reset all progress and notes? This cannot be undone.')) {
                localStorage.removeItem('php-course-progress');
                localStorage.removeItem('php-course-notes');
                alert('All progress has been reset. Page will reload.');
                window.location.reload();
            }
        }
    };

    // Smooth Scroll for anchor links
    const SmoothScroll = {
        init() {
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function(e) {
                    e.preventDefault();
                    const target = document.querySelector(this.getAttribute('href'));
                    if (target) {
                        target.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }
                });
            });
        }
    };

    // Initialize all modules on DOM ready
    document.addEventListener('DOMContentLoaded', function() {
        ThemeManager.init();
        CodeCopy.init();
        Quiz.init();
        DataManager.init();
        SmoothScroll.init();

        // Re-initialize code copy buttons after Prism highlights
        if (typeof Prism !== 'undefined') {
            Prism.hooks.add('complete', function() {
                CodeCopy.init();
            });
        }
    });

    // Expose for external use
    window.PHPCourse = {
        ThemeManager,
        CodeCopy,
        Quiz,
        DataManager
    };
})();
