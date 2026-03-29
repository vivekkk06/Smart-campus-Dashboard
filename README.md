# 🎓 Smart Campus Dashboard

A modern, responsive **Campus Dashboard** web app designed to help students manage their academic life efficiently.
It combines a **timetable, assignments tracker, and quick notes system** into one clean and interactive interface.

---

## 🚀 Features

### ⏰ Real-Time Clock

* Displays current time (updates every second)

### 🌙 Dark Mode

* Toggle between light and dark themes
* Saves user preference using `localStorage`

### 📅 Timetable Management

* Add daily classes with time and subject
* Delete classes easily
* Data persists using `localStorage`

### 📝 Assignments Tracker

* Add assignments with due dates
* Mark tasks as completed ✅
* Automatically detects **overdue assignments** 🔴
* "Show More / Show Less" feature for better UI
* Truncated titles with **expand modal view**
* Displays pending task count

### 🗒️ Quick Notes

* Add short notes instantly
* Notes are previewed with truncation (2-line clamp)
* Click to **expand full note in modal**
* Delete notes easily
* Stored in `localStorage`

### 💡 Interactive UI

* Smooth animations & transitions
* Clean glassmorphism design
* Responsive layout (mobile + desktop)

---

## 🛠️ Tech Stack

* **HTML5**
* **CSS3** (Custom properties, Flexbox, Grid)
* **JavaScript (Vanilla JS)**
* **LocalStorage API**

---

## 📁 Project Structure

```
📦 smart-campus-dashboard
 ┣ 📄 index.html
 ┣ 📄 style.css
 ┣ 📄 script.js
 ┗ 📄 README.md
```

---

## ⚙️ How to Run

1. Download or clone the repository
2. Open the folder
3. Double-click `index.html`

OR

```bash
git clone <https://github.com/vivekkk06/Smart-campus-Dashboard.git>
cd smart-campus-dashboard
open index.html
```

---

## 🧠 How It Works

* Data (assignments, notes, timetable) is stored in **browser localStorage**
* UI updates dynamically using JavaScript DOM manipulation
* Modal system is shared between:

  * Assignments (expanded title)
  * Notes (full content)

---

## ✨ Key UI Concepts Used

* Glassmorphism design
* CSS variables for theming
* Line clamping (`-webkit-line-clamp`)
* Conditional rendering (JS)
* Responsive grid layout

---

## ⚠️ Known Limitations

* Data is stored only in browser (no backend)
* No sync across devices
* Limited browser support for line clamp (best in Chrome)

---

## 🔮 Future Improvements

* Backend integration (Firebase / Node.js)
* User authentication
* Drag & drop timetable
* Notifications / reminders
* PWA support (installable app)

---

## 👨‍💻 Author

Vivek Badgujar and Tanuj Nagar

---

