// ================= ESTADO =================
let tasks = [];
let selectedPriority = "alta";
let currentPage = 1;
let tasksPerPage = 5;
let currentDate = new Date();
let selectedDate = null;

// ================= ELEMENTOS =================
const elements = {
  form: document.getElementById("taskForm"),
  input: document.getElementById("taskInput"),
  dateInput: document.getElementById("date"),
  timeInput: document.getElementById("time"),
  list: document.getElementById("taskList"),
  count: document.getElementById("taskCount"),
  perPageInput: document.getElementById("tasksPerPage"),
  prevPage: document.getElementById("prevPage"),
  nextPage: document.getElementById("nextPage"),
  pageInfo: document.getElementById("pageInfo"),
  calendarGrid: document.getElementById("calendarGrid"),
  monthYear: document.getElementById("monthYear"),
  prevMonth: document.getElementById("prevMonth"),
  nextMonth: document.getElementById("nextMonth"),
  settingsBtn: document.getElementById("settingsBtn"),
  settingsPanel: document.getElementById("settingsPanel"),
  closeSettings: document.getElementById("closeSettings")
};

const colorInputs = {
  bgColor: document.getElementById("bgColor"),
  cardColor: document.getElementById("cardColor"),
  highColor: document.getElementById("highColor"),
  mediumColor: document.getElementById("mediumColor"),
  lowColor: document.getElementById("lowColor")
};

// ================= INICIALIZAÇÃO =================
function init() {
  const now = new Date();
  elements.dateInput.value = now.toISOString().split("T")[0];
  elements.timeInput.value = now.toTimeString().slice(0, 5);
  
  setupListeners();
  renderAll();
}

function setupListeners() {
  // Botões de Prioridade
  document.querySelectorAll(".priority-btn").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll(".priority-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      selectedPriority = btn.dataset.value;
    };
  });

  // Criar Tarefa
  elements.form.onsubmit = (e) => {
    e.preventDefault();
    const text = elements.input.value.trim();
    if (!text) return;

    tasks.push({
      id: Date.now(),
      text,
      date: elements.dateInput.value,
      time: elements.timeInput.value,
      priority: selectedPriority,
      completed: false
    });

    elements.input.value = "";
    renderAll();
  };

  // Menu de Cores Dinâmico
  const setVar = (name, val) => document.documentElement.style.setProperty(name, val);
  const colorMap = {
    bgColor: "--bg-color",
    cardColor: "--card-color",
    highColor: "--alta",
    mediumColor: "--media",
    lowColor: "--baixa"
  };

  Object.keys(colorInputs).forEach(key => {
    colorInputs[key].oninput = (e) => setVar(colorMap[key], e.target.value);
  });

  // Abrir/Fechar Configurações
  elements.settingsBtn.onclick = () => elements.settingsPanel.classList.toggle("hidden");
  elements.closeSettings.onclick = () => elements.settingsPanel.classList.add("hidden");
  
  // Navegação Calendário
  elements.prevMonth.onclick = () => { currentDate.setMonth(currentDate.getMonth() - 1); renderAll(); };
  elements.nextMonth.onclick = () => { currentDate.setMonth(currentDate.getMonth() + 1); renderAll(); };

  // Paginação
  elements.perPageInput.oninput = () => {
    tasksPerPage = parseInt(elements.perPageInput.value) || 5;
    currentPage = 1;
    renderAll();
  };
}

// ================= RENDERIZAÇÃO =================
function renderTasks() {
  elements.list.innerHTML = "";
  const filtered = selectedDate ? tasks.filter(t => t.date === selectedDate) : tasks;
  
  const totalPages = Math.max(1, Math.ceil(filtered.length / tasksPerPage));
  if (currentPage > totalPages) currentPage = totalPages;

  const start = (currentPage - 1) * tasksPerPage;
  const paginated = filtered.slice(start, start + tasksPerPage);

  paginated.forEach(task => {
    const li = document.createElement("li");
    li.className = `task ${task.priority} ${task.completed ? "completed" : ""}`;
    li.innerHTML = `
      <div style="flex: 1">
        <div style="font-weight: 600; font-size: 0.9rem">${task.text}</div>
        <small style="font-size: 0.7rem; opacity: 0.7">🕒 ${task.time} • ${task.date.split("-").reverse().slice(0,2).join("/")}</small>
      </div>
      <div style="display: flex; gap: 10px; margin-left: 10px">
        <button onclick="toggleTask(${task.id})" style="border:none; background:none; cursor:pointer; font-size: 1rem">✔</button>
        <button onclick="deleteTask(${task.id})" style="border:none; background:none; cursor:pointer; font-size: 1rem">🗑️</button>
      </div>
    `;
    elements.list.appendChild(li);
  });

  elements.count.innerText = `📋 ${filtered.length} tarefas`;
  elements.pageInfo.innerText = `${currentPage} / ${totalPages}`;
  
  elements.prevPage.onclick = () => { if(currentPage > 1) { currentPage--; renderAll(); }};
  elements.nextPage.onclick = () => { if(currentPage < totalPages) { currentPage++; renderAll(); }};
}

function renderCalendar() {
  elements.calendarGrid.innerHTML = "";
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  elements.monthYear.innerText = currentDate.toLocaleDateString("pt-BR", { month: "short", year: "numeric" });

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < firstDay; i++) {
    elements.calendarGrid.appendChild(document.createElement("div"));
  }

  for (let day = 1; day <= lastDate; day++) {
    const fullDate = `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
    const hasTask = tasks.some(t => t.date === fullDate);
    
    const div = document.createElement("div");
    div.className = `day ${hasTask ? "has-task" : ""} ${selectedDate === fullDate ? "selected" : ""}`;
    div.innerText = day;
    
    div.onclick = () => {
      selectedDate = (selectedDate === fullDate) ? null : fullDate;
      currentPage = 1;
      renderAll();
    };
    elements.calendarGrid.appendChild(div);
  }
}

// ================= GLOBAIS =================
window.toggleTask = (id) => {
  const task = tasks.find(t => t.id === id);
  if(task) task.completed = !task.completed;
  renderAll();
};

window.deleteTask = (id) => {
  tasks = tasks.filter(t => t.id !== id);
  renderAll();
};

function renderAll() {
  renderCalendar();
  renderTasks();
}

init();