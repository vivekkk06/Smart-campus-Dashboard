document.addEventListener('DOMContentLoaded', () => {

    //  1. Real-time Clock 
    const clockElement = document.getElementById('digitalClock');
    function updateClock() {
        const now = new Date();
        clockElement.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
    setInterval(updateClock, 1000);
    updateClock();

    // --- 2. Dark Mode Toggle ---
    const themeToggleBtn = document.getElementById('themeToggle');
    const body = document.body;

    if (localStorage.getItem('theme') === 'dark') {
        body.classList.add('dark-theme');
        themeToggleBtn.textContent = '☀️';
    }

    themeToggleBtn.addEventListener('click', () => {
        body.classList.toggle('dark-theme');
        if (body.classList.contains('dark-theme')) {
            localStorage.setItem('theme', 'dark');
            themeToggleBtn.textContent = '☀️';
        } else {
            localStorage.setItem('theme', 'light');
            themeToggleBtn.textContent = '🌙';
        }
    });

    // --- 3. Assignments Logic ---
    const assignmentForm = document.getElementById('assignmentForm');
    const taskInput = document.getElementById('taskInput');
    const dateInput = document.getElementById('dateInput');
    const assignmentList = document.getElementById('assignmentList');
    const assignmentCount = document.getElementById('assignmentCount');
    const showMoreBtn = document.getElementById('showMoreBtn');

    let showAllAssignments = false;
    const MAX_ITEMS_TO_SHOW = 2;
    let assignments = JSON.parse(localStorage.getItem('assignments')) || [];

    function saveAssignments() {
        localStorage.setItem('assignments', JSON.stringify(assignments));
        renderAssignments();
    }

    function renderAssignments() {
        assignmentList.innerHTML = '';
        const pendingCount = assignments.filter(task => !task.completed).length;
        assignmentCount.textContent = `${pendingCount} Pending`;
        assignments.sort((a, b) => new Date(a.date) - new Date(b.date));

        let tasksToRender = assignments;
        if (assignments.length > MAX_ITEMS_TO_SHOW) {
            showMoreBtn.classList.remove('hidden');
            if (!showAllAssignments) {
                tasksToRender = assignments.slice(0, MAX_ITEMS_TO_SHOW);
                showMoreBtn.textContent = 'Show More ⏷';
            } else {
                showMoreBtn.textContent = 'Show Less ⏶';
            }
        } else {
            showMoreBtn.classList.add('hidden');
        }

        tasksToRender.forEach((task) => {
            const li = document.createElement('li');
            const isOverdue = new Date(task.date) < new Date(new Date().setHours(0, 0, 0, 0));
            if (task.completed) li.classList.add('completed');
            else if (isOverdue) li.classList.add('overdue');

            const MAX_TITLE = 28;
            const isTruncated = task.title.length > MAX_TITLE;
            const displayTitle = isTruncated ? task.title.slice(0, MAX_TITLE) + '…' : task.title;
            const overdueHTML = isOverdue && !task.completed
                ? `<span style="color:var(--danger);font-weight:bold;">(Overdue!)</span>` : '';

            li.innerHTML = `
                <div class="task-actions">
                    <input type="checkbox" class="checkbox-custom"
                        ${task.completed ? 'checked' : ''}
                        onchange="toggleComplete(${task.id})">
                    <div class="task-info">
                        <span class="task-title">${displayTitle}</span>
                        <span class="task-date">Due: ${task.date} ${overdueHTML}</span>
                    </div>
                </div>
                <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
                    ${isTruncated ? `<button class="note-expand-btn task-expand-btn" data-id="${task.id}">more</button>` : ''}
                    <button class="delete-btn" data-id="${task.id}">✖</button>
                </div>
            `;

            // Click the whole row (except buttons) to open modal if title is long
            li.addEventListener('click', (e) => {
                if (e.target.closest('.delete-btn') || e.target.closest('.checkbox-custom')) return;
                if (isTruncated) {
                    openModal(`
                        <p style="font-size:13px;font-weight:600;color:var(--primary);margin:0 0 6px">Assignment</p>
                        <p style="font-size:16px;font-weight:600;color:var(--text-main);margin:0 0 12px;word-break:break-word">${task.title}</p>
                        <p style="font-size:13px;color:var(--text-muted);margin:0">Due: ${task.date} ${overdueHTML}</p>
                    `);
                }
            });

            // Delete listener
            li.querySelector('.delete-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                deleteAssignment(task.id);
            });

            assignmentList.appendChild(li);
        });
    }

    showMoreBtn.addEventListener('click', () => {
        showAllAssignments = !showAllAssignments;
        renderAssignments();
    });

    assignmentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newTask = {
            id: Date.now(),
            title: taskInput.value,
            date: dateInput.value,
            completed: false
        };
        assignments.push(newTask);
        taskInput.value = '';
        dateInput.value = '';
        saveAssignments();
    });

    window.toggleComplete = function (id) {
        assignments = assignments.map(task =>
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveAssignments();
    };

    function deleteAssignment(id) {
        assignments = assignments.filter(task => task.id !== id);
        saveAssignments();
    }
    window.deleteAssignment = deleteAssignment;

    // --- 4. Notes Logic ---
    const noteForm = document.getElementById('noteForm');
    const noteInput = document.getElementById('noteInput');
    const notesContainer = document.getElementById('notesContainer');

    let notes = JSON.parse(localStorage.getItem('notes')) || [];

    // ── Shared Modal (used by both Assignments and Notes) ──
    const sharedModal = document.createElement('div');
    sharedModal.id = 'sharedModal';
    sharedModal.className = 'note-modal hidden';
    sharedModal.innerHTML = `
        <div class="note-modal-backdrop"></div>
        <div class="note-modal-box">
            <button class="note-modal-close" id="sharedModalClose">✕</button>
            <div class="note-modal-text" id="sharedModalText"></div>
        </div>
    `;
    document.body.appendChild(sharedModal);

    function openModal(contentHTML) {
        document.getElementById('sharedModalText').innerHTML = contentHTML;
        sharedModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        sharedModal.classList.add('hidden');
        document.body.style.overflow = '';
    }

    document.getElementById('sharedModalClose').addEventListener('click', closeModal);
    sharedModal.querySelector('.note-modal-backdrop').addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

    // Keep old note modal refs pointing to shared modal
    function openNoteModal(text) {
        openModal(`<p style="white-space:pre-wrap;word-break:break-word;margin:0;font-size:15px;line-height:1.75;color:var(--text-main)">${text}</p>`);
    }

    function saveNotes() {
        localStorage.setItem('notes', JSON.stringify(notes));
        renderNotes();
    }

    function renderNotes() {
        notesContainer.innerHTML = '';

        if (notes.length === 0) {
            notesContainer.innerHTML = `<p class="notes-empty">No notes yet. Add one above!</p>`;
            return;
        }

        notes.forEach(note => {
            const div = document.createElement('div');
            div.className = 'note-item';
            div.title = 'Click to expand';

            // Preview: first 60 chars
            const preview = note.text.length > 60 ? note.text.slice(0, 60) + '…' : note.text;

            div.innerHTML = `
                <p class="note-text">${preview}</p>
                <div class="note-footer">
                    <button class="note-expand-btn" data-id="${note.id}">Read more</button>
                    <button class="delete-btn note-delete-btn" data-id="${note.id}">✖</button>
                </div>
            `;

            // Expand on click (whole card)
            div.addEventListener('click', (e) => {
                // Don't open if clicking delete
                if (e.target.closest('.note-delete-btn')) return;
                openNoteModal(note.text);
            });

            notesContainer.appendChild(div);
        });

        // Delete button listeners
        notesContainer.querySelectorAll('.note-delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteNote(parseInt(btn.dataset.id));
            });
        });
    }

    noteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!noteInput.value.trim()) return;
        const newNote = {
            id: Date.now(),
            text: noteInput.value.trim()
        };
        notes.push(newNote);
        noteInput.value = '';
        saveNotes();
    });

    function deleteNote(id) {
        notes = notes.filter(note => note.id !== id);
        saveNotes();
    }

    window.deleteNote = deleteNote;

    // Initial render
    renderAssignments();
    renderNotes();

    // 5. Timetable Logic
    const timetableList  = document.getElementById('timetableList');
    const timetableForm  = document.getElementById('timetableForm');
    const ttTimeInput    = document.getElementById('ttTimeInput');
    const ttSubjectInput = document.getElementById('ttSubjectInput');
    const ttEmptyMsg     = document.getElementById('ttEmptyMsg');

    let slots = JSON.parse(localStorage.getItem('timetable')) || [];

    function saveSlots() {
        localStorage.setItem('timetable', JSON.stringify(slots));
        renderTimetable();
    }

    function renderTimetable() {
        timetableList.innerHTML = '';
        slots.sort((a, b) => a.time.localeCompare(b.time));

        if (slots.length === 0) {
            ttEmptyMsg.classList.remove('hidden');
            return;
        }
        ttEmptyMsg.classList.add('hidden');

        const now = new Date();
        const nowMins = now.getHours() * 60 + now.getMinutes();

        slots.forEach((slot) => {
            const [h, m] = slot.time.split(':').map(Number);
            const slotMins = h * 60 + m;
            const isActive = slotMins <= nowMins && nowMins < slotMins + 90;

            const d = new Date();
            d.setHours(h, m, 0);
            const displayTime = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            const li = document.createElement('li');
            if (isActive) li.classList.add('tt-active');

            li.innerHTML = `
                <div class="tt-left">
                    <span class="tt-time">${displayTime}</span>
                    <span class="tt-subject">${slot.subject}</span>
                </div>
                <button class="delete-btn tt-delete" title="Remove">✖</button>
            `;

            li.querySelector('.tt-delete').addEventListener('click', () => {
                slots = slots.filter(s => s.id !== slot.id);
                saveSlots();
            });

            timetableList.appendChild(li);
        });
    }

    timetableForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const time    = ttTimeInput.value.trim();
        const subject = ttSubjectInput.value.trim();
        if (!time || !subject) return;
        slots.push({ id: Date.now(), time, subject });
        ttTimeInput.value    = '';
        ttSubjectInput.value = '';
        saveSlots();
    });

    renderTimetable();
});