// PHP Excellence Learning Course - Progress Tracking
(function() {
    'use strict';

    const STORAGE_KEY = 'php-course-progress';

    // Module definitions with lesson counts
    const MODULES = {
        'module-1': { title: 'OOP Fundamentals', lessons: 4 },
        'module-2': { title: 'Advanced OOP', lessons: 5 },
        'module-3': { title: 'Design Patterns', lessons: 5 },
        'module-4': { title: 'MVC Architecture Theory', lessons: 4 },
        'module-5': { title: 'Building MVC from Scratch', lessons: 5 },
        'module-6': { title: 'Database Layer & PDO', lessons: 4 },
        'module-7': { title: 'Security Best Practices', lessons: 5 },
        'module-8': { title: 'PHPUnit Testing', lessons: 5 },
        'module-9': { title: 'Advanced Topics', lessons: 4 },
        'module-10': { title: 'Building a Complete Project', lessons: 3 }
    };

    const Progress = {
        data: {},

        init() {
            this.load();
            this.bindCheckboxes();
            this.updateAllDisplays();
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

        toggleLesson(moduleId, lessonId) {
            if (!this.data[moduleId]) {
                this.data[moduleId] = {};
            }

            this.data[moduleId][lessonId] = !this.data[moduleId][lessonId];
            this.save();
            this.updateAllDisplays();
        },

        isLessonComplete(moduleId, lessonId) {
            return this.data[moduleId] && this.data[moduleId][lessonId] === true;
        },

        getModuleProgress(moduleId) {
            const module = MODULES[moduleId];
            if (!module) return { completed: 0, total: 0, percentage: 0 };

            const moduleData = this.data[moduleId] || {};
            let completed = 0;

            for (let i = 1; i <= module.lessons; i++) {
                if (moduleData[`lesson-${i}`]) {
                    completed++;
                }
            }

            return {
                completed,
                total: module.lessons,
                percentage: Math.round((completed / module.lessons) * 100)
            };
        },

        getTotalProgress() {
            let totalLessons = 0;
            let completedLessons = 0;

            Object.keys(MODULES).forEach(moduleId => {
                const progress = this.getModuleProgress(moduleId);
                totalLessons += progress.total;
                completedLessons += progress.completed;
            });

            return {
                completed: completedLessons,
                total: totalLessons,
                percentage: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0
            };
        },

        bindCheckboxes() {
            document.querySelectorAll('.lesson-checkbox').forEach(checkbox => {
                const moduleId = checkbox.dataset.module;
                const lessonId = checkbox.dataset.lesson;

                // Set initial state
                if (this.isLessonComplete(moduleId, lessonId)) {
                    checkbox.classList.add('completed');
                }

                // Bind click handler
                checkbox.addEventListener('click', () => {
                    this.toggleLesson(moduleId, lessonId);
                    checkbox.classList.toggle('completed');
                });
            });
        },

        updateAllDisplays() {
            // Update main progress bar (on index page)
            const mainProgressBar = document.querySelector('.progress-bar');
            const mainProgressValue = document.querySelector('.progress-value');

            if (mainProgressBar && mainProgressValue) {
                const total = this.getTotalProgress();
                mainProgressBar.style.width = `${total.percentage}%`;
                mainProgressValue.textContent = `${total.percentage}%`;
            }

            // Update hero stats
            const completedLessonsEl = document.querySelector('[data-stat="completed-lessons"]');
            if (completedLessonsEl) {
                const total = this.getTotalProgress();
                completedLessonsEl.textContent = total.completed;
            }

            // Update module cards on index page
            document.querySelectorAll('.module-card').forEach(card => {
                const moduleId = card.dataset.module;
                if (!moduleId) return;

                const progress = this.getModuleProgress(moduleId);
                const progressFill = card.querySelector('.module-progress-fill');
                const progressText = card.querySelector('.module-progress-text');

                if (progressFill) {
                    progressFill.style.width = `${progress.percentage}%`;
                }
                if (progressText) {
                    progressText.textContent = `${progress.completed}/${progress.total} lessons completed`;
                }
            });

            // Update module page header progress
            const moduleProgressBar = document.querySelector('.module-header .progress-bar');
            const moduleProgressText = document.querySelector('.module-header .progress-text');

            if (moduleProgressBar && moduleProgressText) {
                const moduleId = document.body.dataset.module;
                if (moduleId) {
                    const progress = this.getModuleProgress(moduleId);
                    moduleProgressBar.style.width = `${progress.percentage}%`;
                    moduleProgressText.textContent = `${progress.completed}/${progress.total} completed`;
                }
            }
        }
    };

    // Initialize on DOM ready
    document.addEventListener('DOMContentLoaded', () => {
        Progress.init();
    });

    // Expose for external use
    window.PHPCourseProgress = Progress;
})();
