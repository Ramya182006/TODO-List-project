// DOM Elements
let taskInput = document.getElementById("taskInput");
let deadlineInput = document.getElementById("deadlineTime");
let alarmCheck = document.getElementById("alarmCheck");
let addBtn = document.getElementById("addBtn");
let taskList = document.getElementById("taskList");
let searchInput = document.getElementById("searchInput");
let categoryTitle = document.getElementById("categoryTitle");
let popup = document.getElementById("popup");
let progressText = document.getElementById("progressText");
let progressFill = document.getElementById("progressFill");
let prioritySelect = document.getElementById("prioritySelect");
let moodSelect = document.getElementById("moodSelect");
let streakBox = document.getElementById("streakBox");
let pointsBox = document.getElementById("pointsBox");
let quoteBox = document.getElementById("quoteBox");

let selectedCategory = "Day 1";

// Gamification
let points = parseInt(localStorage.getItem("points")) || 0;
let streak = parseInt(localStorage.getItem("streak")) || 0;

// Motivational quotes for planner
let quotes = [
  "Believe in yourself! Every day is a new opportunity.",
  "Success is not final, failure is not fatal: Keep going!",
  "Dream big, work hard, stay focused.",
  "The harder you work for something, the greater you'll feel when you achieve it.",
  "Don't watch the clock; do what it does. Keep going.",
  "Push yourself, because no one else is going to do it for you.",
  "Small steps every day lead to big results.",
  "Mistakes are proof that you are trying. Keep learning!"
];

// Load tasks
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Update streak and points display
function updateGamification() {
  streakBox.textContent = "🔥 Current Streak: " + streak;
  pointsBox.textContent = "⭐ Points: " + points;
}

// Add Task
addBtn.addEventListener("click", function () {
  let task = taskInput.value;
  let deadline = deadlineInput.value;
  let alarmEnabled = alarmCheck.checked;
  let priority = prioritySelect.value;
  let mood = moodSelect.value;

  if (!task || !deadline) { showPopup("⚠ Enter task + date/time!"); return; }

  let newTask = {
    task, deadline, priority, mood,
    category: selectedCategory,
    completed: false,
    alarm: alarmEnabled
  };

  tasks.push(newTask);
  localStorage.setItem("tasks", JSON.stringify(tasks));
  displayTasks();
  startDeadlineCheck(newTask);

  taskInput.value = "";
  deadlineInput.value = "";
  alarmCheck.checked = false;

  showPopup("✅ Task Added!");
});

// Display Tasks
function displayTasks() {
  let keyword = searchInput.value.toLowerCase();
  taskList.innerHTML = "";

  tasks
    .filter(t => t.category === selectedCategory)
    .filter(t => t.task.toLowerCase().includes(keyword))
    .forEach((t, index) => {
      let li = document.createElement("li");
      let color = t.priority === "High" ? "#f87171" : t.priority === "Medium" ? "#fbbf24" : "#34d399";
      li.innerHTML = `
        <b style="color:${color}">${t.task}</b>
        <br>⏳ Finish By: ${new Date(t.deadline).toLocaleString()}
        <br>Mood: ${t.mood === "happy" ? "😊" : t.mood === "neutral" ? "😐" : "😓"}
        <br>Status: ${t.completed ? "✅ Done" : "❌ Pending"}
        <br><br>
        <button onclick="markDone(${index})">✅ Done</button>
        <button onclick="deleteTask(${index})">❌ Delete</button>
      `;
      taskList.appendChild(li);
    });

  updateProgress();
}

// Search
searchInput.addEventListener("keyup", displayTasks);

// Category Switch
function selectCategory(category) {
  selectedCategory = category;
  categoryTitle.textContent = "Selected: " + category;
  displayTasks();
}

// Mark Done
function markDone(index) {
  if (!tasks[index].completed) {
    tasks[index].completed = true;
    points += 10; // 10 points per task
    streak += 1;
    localStorage.setItem("points", points);
    localStorage.setItem("streak", streak);
  }
  localStorage.setItem("tasks", JSON.stringify(tasks));
  displayTasks();
  updateGamification();
  showPopup("🎉 Task Completed! +10 Points");
}

// Delete Task
function deleteTask(index) {
  tasks.splice(index, 1);
  localStorage.setItem("tasks", JSON.stringify(tasks));
  displayTasks();
  showPopup("🗑 Task Deleted!");
}

// Progress Bar
function updateProgress() {
  let categoryTasks = tasks.filter(t => t.category === selectedCategory);
  let total = categoryTasks.length;
  let completed = categoryTasks.filter(t => t.completed).length;
  progressText.textContent = `Progress: ${completed}/${total} Completed`;
  let percent = total === 0 ? 0 : (completed / total) * 100;
  progressFill.style.width = percent + "%";
}

// Popup
function showPopup(message) {
  popup.style.display = "block";
  popup.textContent = message;
  setTimeout(() => popup.style.display = "none", 4000);
}

// Dark Mode
function toggleDarkMode() {
  document.body.classList.toggle("dark");
}

// Reminder & Alarm
function startDeadlineCheck(taskObj) {
  let interval = setInterval(() => {
    if (new Date() > new Date(taskObj.deadline) && !taskObj.completed) {
      showPopup("🔔 Reminder: " + taskObj.task);
      if (taskObj.alarm) {
        let audio = new Audio("alarm.mp3");
        audio.play();
      }
      clearInterval(interval);
    }
  }, 5000);
}

// Show motivational quote
function showQuote() {
  let randomIndex = Math.floor(Math.random() * quotes.length);
  quoteBox.textContent = quotes[randomIndex];
  quoteBox.style.display = "block";
}

// Initial Load
displayTasks();
tasks.forEach(t => startDeadlineCheck(t));
updateGamification();
