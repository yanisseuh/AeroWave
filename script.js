"use strict";

const desktop = document.getElementById("desktop");
const startMenu = document.getElementById("startMenu");
const startButton = document.getElementById("startButton");
const taskbar = document.querySelector(".task-apps");
const shortcuts = document.querySelector(".shortcuts");
const apps = new Map();
const tasks = new Map();
const compact = matchMedia("(max-width: 800px), (max-height: 500px)");
const projects = document.querySelectorAll("#projets details");

// Une seule liste d'applications, trois emplacements pour les ouvrir.
function shortcut(panel, action) {
    const button = document.createElement("button");
    const name = panel.getAttribute("aria-label");
    const label = document.createElement("span");
    label.textContent = name;
    button.dataset[action] = panel.dataset.app;
    button.title = name;
    button.setAttribute("aria-label", name);
    button.setAttribute("aria-controls", panel.id);
    button.append(panel.querySelector(".ico").cloneNode(true), label);
    return button;
}

for (const panel of document.querySelectorAll(".window")) {
    const id = panel.dataset.app;
    apps.set(id, panel);
    const task = shortcut(panel, "toggle");
    tasks.set(id, task);
    taskbar.append(task);
    startMenu.append(shortcut(panel, "open"));
    if (!["notes", "calculator"].includes(id)) {
        shortcuts.append(shortcut(panel, "open"));
    }
}

// La dernière fenêtre de la pile est au premier plan.
// Une fenêtre réduite quitte la pile mais garde son bouton actif dans la barre.
let stack = [];
const running = new Set();

function active() {
    return stack[stack.length - 1];
}

function render() {
    for (const [id, panel] of apps) {
        const level = stack.indexOf(id);
        const current = id === active();
        panel.hidden = level < 0 || (compact.matches && !current);
        panel.classList.toggle("active", current);
        panel.style.zIndex = level + 2;
        const task = tasks.get(id);
        task.classList.toggle("running", running.has(id));
        task.setAttribute("aria-pressed", String(current));
        task.setAttribute("aria-expanded", String(!panel.hidden));
    }
}

function closeMenu() {
    startMenu.hidden = true;
    startButton.setAttribute("aria-expanded", "false");
}

function updateAddress(route, addEntry) {
    const hash = "#" + route;
    if (location.hash === hash) return;
    try {
        if (addEntry) history.pushState(null, "", hash);
        else history.replaceState(null, "", hash);
    } catch {
        // Certains navigateurs limitent l'historique pour les fichiers locaux.
    }
}

function show(id, focus = true) {
    if (!apps.has(id)) return;
    closeMenu();
    running.add(id);
    stack = stack.filter(item => item !== id);
    stack.push(id);
    render();
    const panel = apps.get(id);
    keepOnScreen(panel);
    if (focus) panel.focus({ preventScroll: true });
}

function openApp(id) {
    show(id);
    updateAddress(apps.get(id).id, true);
}

function hide(id, close) {
    stack = stack.filter(item => item !== id);
    if (close) running.delete(id);
    render();
    const next = apps.get(active());
    updateAddress(next ? next.id : "bureau", false);
    (next || startButton).focus({ preventScroll: true });
}

function readAddress() {
    const route = location.hash.slice(1);
    if (route === "bureau") {
        stack = [];
        render();
        closeMenu();
        startButton.focus({ preventScroll: true });
        return;
    }

    const selected = Array.from(projects).find(project => project.id === route);
    if (selected) {
        show("projects");
        for (const project of projects) project.open = project.id === route;
        const summary = selected.querySelector("summary");
        summary.focus({ preventScroll: true });
        summary.scrollIntoView({ block: "nearest" });
        return;
    }

    const panel = document.getElementById(route || "profil");
    show(panel?.dataset.app || "welcome");
}

window.addEventListener("hashchange", readAddress);

desktop.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        updateAddress(link.hash.slice(1), true);
        readAddress();
        return;
    }

    const button = event.target.closest("button");
    if (!button) return;
    const {open, toggle, minimize, close} = button.dataset;
    if (open) openApp(open);
    if (toggle && toggle === active()) hide(toggle, false);
    else if (toggle) openApp(toggle);
    if (minimize) hide(minimize, false);
    if (close) hide(close, true);
});

for (const project of projects) {
    project.addEventListener("toggle", () => {
        if (active() !== "projects") return;
        const selected = document.querySelector("#projets details[open]");
        updateAddress(selected?.id || "projets", false);
        keepOnScreen(apps.get("projects"));
    });
}

startButton.addEventListener("click", () => {
    if (!startMenu.hidden) {
        closeMenu();
        return;
    }
    startMenu.hidden = false;
    startButton.setAttribute("aria-expanded", "true");
    startMenu.querySelector("button").focus({ preventScroll: true });
});

function dismissMenu(event) {
    if (!startMenu.hidden && !startMenu.contains(event.target) && !startButton.contains(event.target)) {
        closeMenu();
    }
}

document.addEventListener("pointerdown", dismissMenu);
document.addEventListener("focusin", dismissMenu);
startMenu.addEventListener("keydown", event => {
    if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    const items = Array.from(startMenu.querySelectorAll("button"));
    const step = event.key === "ArrowDown" ? 1 : -1;
    const index = (items.indexOf(document.activeElement) + step + items.length) % items.length;
    items[index].focus();
});

document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.repeat) return;
    if (!startMenu.hidden) {
        closeMenu();
        startButton.focus();
    } else if (active()) {
        hide(active(), true);
    }
});

// Un déplacement reste limité à la surface disponible au-dessus de la barre des tâches.
function positionPanel(panel, x, y) {
    const maxX = desktop.clientWidth - panel.offsetWidth;
    const maxY = document.querySelector(".taskbar").offsetTop - panel.offsetHeight;
    panel.style.transform = "none";
    panel.style.left = Math.max(0, Math.min(x, maxX)) + "px";
    panel.style.top = Math.max(0, Math.min(y, maxY)) + "px";
}

function keepOnScreen(panel) {
    if (!panel.hidden && panel.style.left && !compact.matches) {
        positionPanel(panel, panel.offsetLeft, panel.offsetTop);
    }
}

for (const [id, panel] of apps) {
    const bar = panel.querySelector(".window-bar");
    function raise() {
        if (id === active()) return;
        show(id, false);
        updateAddress(panel.id, false);
    }
    panel.addEventListener("pointerdown", raise);
    panel.addEventListener("focusin", raise);

    bar.addEventListener("pointerdown", event => {
        if (compact.matches || event.button !== 0 || !event.isPrimary || event.target.closest("button")) return;
        const bounds = panel.getBoundingClientRect();
        const dx = event.clientX - bounds.left;
        const dy = event.clientY - bounds.top;
        bar.setPointerCapture(event.pointerId);
        bar.onpointermove = move => {
            if (move.pointerId === event.pointerId) positionPanel(panel, move.clientX - dx, move.clientY - dy);
        };
        bar.onlostpointercapture = () => { bar.onpointermove = null; };
    });

    bar.addEventListener("dblclick", event => {
        if (!event.target.closest("button")) center(panel);
    });
}

function center(panel) {
    panel.style.removeProperty("left");
    panel.style.removeProperty("top");
    panel.style.removeProperty("transform");
}

compact.addEventListener("change", () => {
    for (const panel of apps.values()) center(panel);
    render();
});
window.addEventListener("resize", () => {
    for (const panel of apps.values()) keepOnScreen(panel);
});

// Les aiguilles et la date partagent l'heure locale du visiteur.
const clockFormat = new Intl.DateTimeFormat("fr-FR", {hour: "2-digit", minute: "2-digit"});
const dateFormat = new Intl.DateTimeFormat("fr-FR", {weekday: "long", day: "numeric", month: "long"});
let clockTimer;

function updateClock() {
    clearTimeout(clockTimer);
    if (document.hidden) return;
    const now = new Date();
    const minutes = now.getMinutes();
    document.querySelector(".hour").style.transform = "rotate(" + (now.getHours() * 30 + minutes / 2) + "deg)";
    document.querySelector(".minute").style.transform = "rotate(" + minutes * 6 + "deg)";
    document.getElementById("taskTime").textContent = clockFormat.format(now);
    const date = document.getElementById("widgetDate");
    date.textContent = dateFormat.format(now);
    date.dateTime = now.toISOString();
    clockTimer = setTimeout(updateClock, 60000 - now.getSeconds() * 1000 - now.getMilliseconds());
}

document.addEventListener("visibilitychange", updateClock);
updateClock();

let toastTimer;
function notify(message) {
    const feedback = document.getElementById("feedback");
    feedback.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { feedback.textContent = ""; }, 3000);
}

for (const button of document.querySelectorAll(".copy")) {
    button.addEventListener("click", async () => {
        const address = button.previousElementSibling;
        try {
            await navigator.clipboard.writeText(address.textContent);
            notify("Adresse e-mail copiée");
        } catch {
            const range = document.createRange();
            range.selectNodeContents(address);
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
            notify("Adresse sélectionnée. Utilise la commande Copier.");
        }
    });
}

document.getElementById("print").addEventListener("click", () => window.print());

// Le bureau reste utilisable quand le stockage du navigateur est désactivé.
function readStorage(key) {
    try { return localStorage.getItem(key); }
    catch { return null; }
}

function save(key, value) {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch {
        return false;
    }
}

const note = document.getElementById("noteText");
const statusText = document.getElementById("saveStatus");
note.value = readStorage("aerowave-note") || "";

function saveNote() {
    const saved = save("aerowave-note", note.value);
    statusText.textContent = saved ? "Enregistré dans ce navigateur" : "Stockage bloqué. Note non enregistrée.";
}
note.addEventListener("input", saveNote);
document.getElementById("clearNote").addEventListener("click", () => {
    if (note.value && confirm("Effacer toutes les notes ?")) {
        note.value = "";
        saveNote();
    }
    note.focus();
});

const themes = document.querySelectorAll("button[data-theme]");
function setTheme(theme, persist = true) {
    if (!["aqua", "mint", "dusk"].includes(theme)) theme = "aqua";
    desktop.dataset.theme = theme;
    for (const button of themes) {
        button.setAttribute("aria-pressed", String(button.dataset.theme === theme));
    }
    if (persist) {
        document.getElementById("themeStatus").textContent = save("aerowave-theme", theme)
            ? "" : "Ce thème restera actif pendant cette visite.";
    }
}

for (const button of themes) {
    button.addEventListener("click", () => setTheme(button.dataset.theme));
}
document.getElementById("resetTheme").addEventListener("click", () => setTheme("aqua"));
setTheme(readStorage("aerowave-theme"), false);

const calculator = createCalculator();
function inputKey(key) {
    calculator.press(key);
    document.getElementById("operation").textContent = calculator.expression;
    document.getElementById("calcDisplay").textContent = calculator.value.replace(".", ",");
}

document.getElementById("calcKeys").addEventListener("click", event => {
    if (!event.target.dataset.key) return;
    inputKey(event.target.dataset.key);
    if (event.detail > 0) apps.get("calculator").focus({preventScroll: true});
});

apps.get("calculator").addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Enter" && event.target.closest("button") && event.target.matches(":focus-visible")) return;
    const aliases = {Enter: "=", Backspace: "back", Delete: "clear", c: "clear", C: "clear", ",": "."};
    const key = aliases[event.key] || event.key;
    if (!/^[0-9+*/%=.-]$/.test(key) && key !== "back" && key !== "clear") return;
    event.preventDefault();
    inputKey(key);
});

desktop.classList.add("ready");
show("welcome", false);
if (location.hash) readAddress();
