document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Real-time Clock ---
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
            const isOverdue = new Date(task.date) < new Date(new Date().setHours(0,0,0,0));
            
            if (task.completed) {
                li.classList.add('completed');
            } else if (isOverdue) {
                li.classList.add('overdue');
            }

            li.innerHTML = `
                <div class="task-actions">
                    <input type="checkbox" class="checkbox-custom" 
                        ${task.completed ? 'checked' : ''} 
                        onchange="toggleComplete(${task.id})">
                        
                    <div class="task-info">
                        <span class="task-title">${task.title}</span>
                        <span class="task-date">
                            Due: ${task.date} 
                            ${isOverdue && !task.completed ? '<span style="color: var(--danger); font-weight: bold;">(Overdue!)</span>' : ''}
                        </span>
                    </div>
                </div>
                <button class="delete-btn" onclick="deleteAssignment(${task.id})">✖</button>
            `;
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

    window.toggleComplete = function(id) {
        assignments = assignments.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        saveAssignments();
    }

    window.deleteAssignment = function(id) {
        assignments = assignments.filter(task => task.id !== id);
        saveAssignments();
    }

    // --- 4. Notes Logic ---
    const noteForm = document.getElementById('noteForm');
    const noteInput = document.getElementById('noteInput');
    const notesContainer = document.getElementById('notesContainer');

    let notes = JSON.parse(localStorage.getItem('notes')) || [];

    function saveNotes() {
        localStorage.setItem('notes', JSON.stringify(notes));
        renderNotes();
    }

    function renderNotes() {
        notesContainer.innerHTML = '';
        notes.forEach(note => {
            const div = document.createElement('div');
            div.className = 'note-item';
            div.innerHTML = `
                <p class="note-text">${note.text}</p>
                <button class="delete-btn" onclick="deleteNote(${note.id})" style="position: absolute; top: 5px; right: 5px;">✖</button>
            `;
            notesContainer.appendChild(div);
        });
    }

    noteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newNote = {
            id: Date.now(),
            text: noteInput.value
        };
        notes.push(newNote);
        noteInput.value = '';
        saveNotes();
    });

    window.deleteNote = function(id) {
        notes = notes.filter(note => note.id !== id);
        saveNotes();
    }

    // Initial render
    renderAssignments();
    renderNotes();
});