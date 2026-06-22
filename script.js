const input = document.getElementById("todo-input");
const board = document.getElementById("todo-board");
const glow = document.getElementById("glow");
const modeBtn = document.getElementById("mode-toggle");
const analyticsPanel = document.getElementById("analytics-panel");

// --- THEME TOGGLE LOGIC ---
const modeToggle = document.getElementById("mode-toggle");

const updateTheme = () => {
  const isLight = document.body.classList.contains("light-mode");
  localStorage.setItem("theme", isLight ? "light" : "dark");
  if (splineChart) updateChartTheme();
};

modeToggle.onclick = () => {
  document.body.classList.toggle("light-mode");
  updateTheme();
};

// Apply saved theme on load
if (localStorage.getItem("theme") === "light") {
  document.body.classList.add("light-mode");
}

const COLORS = [
  { hex: "#8a2be2", label: "Priority" },
  { hex: "#00d2ff", label: "Logic" },
  { hex: "#3ae374", label: "Growth" },
  { hex: "#ff4d4d", label: "Urgent" },
  { hex: "#fff200", label: "Idea" },
];

let selectedColor = COLORS[0].hex;
let todos = JSON.parse(localStorage.getItem("neural-pro-v2")) || [];
let splineChart;

// --- THEME ---
modeBtn.onclick = () => {
  const isLight = document.body.classList.toggle("light-mode");
  localStorage.setItem("theme", isLight ? "light" : "dark");
  if (splineChart) updateChartTheme();
};
if (localStorage.getItem("theme") === "light")
  document.body.classList.add("light-mode");

// --- GLOW TRACKING ---
document.addEventListener("mousemove", (e) => {
  glow.style.left = e.clientX + "px";
  glow.style.top = e.clientY + "px";
});

// --- ENHANCED COLORFUL SPLINE GRAPH ---
function initSplineGraph() {
  const ctx = document.getElementById("splineChart").getContext("2d");
  const dataCounts = COLORS.map(
    (c) => todos.filter((t) => t.color === c.hex).length,
  );

  // Create Gradient Background
  const gradient = ctx.createLinearGradient(0, 0, 0, 200);
  gradient.addColorStop(0, "rgba(138, 43, 226, 0.3)");
  gradient.addColorStop(1, "rgba(138, 43, 226, 0)");

  if (splineChart) {
    splineChart.data.datasets[0].data = dataCounts;
    splineChart.update();
    return;
  }

// 1. Determine the theme-based color before creating the chart
const isLightMode = document.body.classList.contains('light-mode'); // or your specific logic
const tickColor = isLightMode ? "rgba(0, 0, 0, 0.6)" : "rgba(255, 255, 255, 0.7)";
const gridColor = isLightMode ? "rgba(0, 0, 0, 0.2)" : "rgba(255, 255, 255, 0.1)";

splineChart = new Chart(ctx, {
  type: "line",
  data: {
    labels: COLORS.map((c) => c.label),
    datasets: [{
      label: "Node Density",
      data: dataCounts,
      borderColor: "#8a2be2",
      borderWidth: 4,
      tension: 0.4,
      fill: true,
      backgroundColor: gradient,
      pointBackgroundColor: COLORS.map((c) => c.hex),
      pointBorderColor: "#fff",
      pointBorderWidth: 0,
      pointRadius: 6,
      pointHoverRadius: 9,
    }, ],
  },
  options: {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(0,0,0,0.8)",
        titleFont: { family: "Space Grotesk" },
        bodyFont: { family: "Space Grotesk" },
        padding: 12,
        displayColors: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: gridColor }, // Dynamic grid color
        ticks: {
          color: tickColor, // Dynamic tick color
          stepSize: 1,
          font: { family: "Space Grotesk" },
        },
      },
      x: {
        grid: {
          display: true,
          color: gridColor // Dynamic grid color
        },
        ticks: {
          color: tickColor, // Dynamic tick color
          font: { family: "Space Grotesk", weight: "bold" },
        },
      },
    },
  },
});
}

function updateChartTheme() {
    const isLight = document.body.classList.contains('light-mode');
    
    // Config colors
    const accent = isLight ? '#6200ea' : '#8a2be2';
    const text = isLight ? '#1a1a1a' : '#e0e0e0';
    // Dark lines for light mode, light lines for dark mode
    const gridLineColor = isLight ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.05)';

    splineChart.data.datasets[0].borderColor = accent;
    
    // Update Y-Axis
    splineChart.options.scales.y.ticks.color = text;
    splineChart.options.scales.y.grid.color = gridLineColor;

    // Update X-Axis (the "dark lines" you requested)
    splineChart.options.scales.x.ticks.color = text;
    splineChart.options.scales.x.grid.color = gridLineColor;

    splineChart.update();
}

// --- ANALYTICS ENGINE ---
function toggleAnalytics() {
  analyticsPanel.classList.toggle("open");
  if (analyticsPanel.classList.contains("open")) {
    updateDetailedStats();
    initSplineGraph();
  }
}

function updateDetailedStats() {
  const total = todos.length;
  document.getElementById("count-total").innerText = total;
  const density = Math.min(Math.round((total / 25) * 100), 100);
  document.getElementById("count-density").innerText = density + "%";

  const list = document.getElementById("color-distribution-list");
  list.innerHTML = COLORS.map((c) => {
    const count = todos.filter((t) => t.color === c.hex).length;
    const percent = total === 0 ? 0 : (count / total) * 100;
    return `
                    <div class="color-item">
                        <span style="width:60px">${c.label}</span>
                        <div class="color-bar-bg"><div class="color-bar-fill" style="background:${c.hex}; width:${percent}%"></div></div>
                        <span style="width:20px; text-align:right">${count}</span>
                    </div>
                `;
  }).join("");
}

// --- CORE FUNCTIONS ---
function initPalette() {
  const container = document.getElementById("global-palette");
  container.innerHTML = COLORS.map(
    (c) => `
                <div class="color-dot" style="width:20px; height:20px; border-radius:50%; background:${c.hex}; cursor:pointer; border: 2px solid transparent;" 
                     data-color="${c.hex}"></div>
            `,
  ).join("");

  const dots = container.querySelectorAll(".color-dot");
  dots.forEach((dot) => {
    if (dot.dataset.color === selectedColor)
      dot.style.borderColor = "var(--text)";
    dot.onclick = () => {
      dots.forEach((d) => (d.style.borderColor = "transparent"));
      dot.style.borderColor = "var(--text)";
      selectedColor = dot.dataset.color;
      input.focus();
    };
  });
}

function createTodo() {
  const val = input.value.trim();
  if (!val) return;
  const newTodo = {
    id: Date.now(),
    text: val,
    x: window.innerWidth / 2 - 100 + (Math.random() * 100 - 50),
    y: window.innerHeight / 2 + (Math.random() * 60 - 30),
    color: selectedColor,
  };
  todos.push(newTodo);
  localStorage.setItem("neural-pro-v2", JSON.stringify(todos));
  renderCard(newTodo);
  input.value = "";
  if (analyticsPanel.classList.contains("open")) {
    updateDetailedStats();
    initSplineGraph();
  }
}

function renderCard(todo) {
  const card = document.createElement("div");
  card.className = "todo-card";
  card.style.left = todo.x + "px";
  card.style.top = todo.y + "px";
  card.style.borderLeft = `4px solid ${todo.color}`;
  card.innerHTML = `
                <div contenteditable="true" class="todo-text" style="outline:none; min-height:30px; max-height:50px; color:var(--text);">${todo.text}</div>
                <div style="display:flex; justify-content:space-between; margin-top:20px; align-items:center;">
                    <span style="font-size:0.7rem; opacity:0.4">${new Date(todo.id).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                    <button class="del-btn" style="background:none; border:none; color:var(--text); opacity:0.3; cursor:pointer; font-size:0.7rem;">[ DISCARD ]</button>
                </div>
            `;

  card.querySelector(".del-btn").onclick = (e) => {
    e.stopPropagation();
    todos = todos.filter((t) => t.id !== todo.id);
    localStorage.setItem("neural-pro-v2", JSON.stringify(todos));
    card.remove();
    if (analyticsPanel.classList.contains("open")) {
      updateDetailedStats();
      initSplineGraph();
    }
  };

  card.onmousedown = (e) => {
    if (
      e.target.contentEditable === "true" ||
      e.target.classList.contains("del-btn")
    )
      return;
    let offX = e.clientX - card.offsetLeft;
    let offY = e.clientY - card.offsetTop;
    card.style.zIndex = 5000;

    const move = (m) => {
      todo.x = m.clientX - offX;
      todo.y = m.clientY - offY;
      card.style.left = todo.x + "px";
      card.style.top = todo.y + "px";
    };
    const stop = () => {
      card.style.zIndex = 10;
      localStorage.setItem("neural-pro-v2", JSON.stringify(todos));
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", stop);
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", stop);
  };

  board.appendChild(card);
}

document.getElementById("add-btn").addEventListener("click", createTodo);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") createTodo();
});

initPalette();
todos.forEach(renderCard);
