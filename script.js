const desktop = document.getElementById("desktop");
const windows = document.querySelectorAll(".window");
const taskButtons = document.querySelectorAll("[data-toggle]");
const startButton = document.getElementById("startButton");
const startMenu = document.getElementById("startMenu");
let activeWindow = null;
const openApps = new Set(["welcome"]);

// Ouvrir, fermer et réduire les fenêtres
function updateTasks() {
    taskButtons.forEach(function (button) {
        const id = button.dataset.toggle;
        button.classList.toggle("running", openApps.has(id));
        button.classList.toggle("focused", id === activeWindow);
    });
}

function focusWindow(id) {
    windows.forEach(function (windowElement) {
        windowElement.classList.remove("active");
    });
    const windowElement = document.getElementById(id);
    windowElement.classList.add("active");
    const orderedWindows = Array.from(windows).filter(function (item) {
        return item !== windowElement;
    });
    orderedWindows.sort(function (a, b) {
        return Number(a.style.zIndex) - Number(b.style.zIndex);
    });
    orderedWindows.forEach(function (item, index) {
        item.style.zIndex = index + 2;
    });
    windowElement.style.zIndex = windows.length + 2;
    activeWindow = id;
    updateTasks();
}

function openWindow(id) {
    const windowElement = document.getElementById(id);
    windowElement.hidden = false;
    openApps.add(id);
    focusWindow(id);
    closeMenu();
}

function hideWindow(id, close) {
    document.getElementById(id).hidden = true;
    if (close) openApps.delete(id);
    if (activeWindow === id) {
        activeWindow = null;
        const visibleWindows = Array.from(windows).filter(function (windowElement) {
            return !windowElement.hidden;
        });
        visibleWindows.sort(function (a, b) {
            return Number(b.style.zIndex) - Number(a.style.zIndex);
        });
        if (visibleWindows.length > 0) focusWindow(visibleWindows[0].id);
    }
    updateTasks();
}

document.querySelectorAll("[data-open]").forEach(function (button) {
    button.addEventListener("click", function () {
        openWindow(button.dataset.open);
    });
});
document.querySelectorAll("[data-close]").forEach(function (button) {
    button.addEventListener("click", function () {
        hideWindow(button.dataset.close, true);
    });
});
document.querySelectorAll("[data-minimize]").forEach(function (button) {
    button.addEventListener("click", function () {
        hideWindow(button.dataset.minimize, false);
    });
});
taskButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        const id = button.dataset.toggle;
        if (activeWindow === id) hideWindow(id, false);
        else openWindow(id);
    });
});

// Menu des applications
function closeMenu() {
    startMenu.hidden = true;
    startButton.setAttribute("aria-expanded", "false");
}
startButton.addEventListener("click", function () {
    startMenu.hidden = !startMenu.hidden;
    startButton.setAttribute("aria-expanded", String(!startMenu.hidden));
});
document.addEventListener("click", function (event) {
    if (!startMenu.contains(event.target) && !startButton.contains(event.target)) {
        closeMenu();
    }
});
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenu();
});

// Déplacer les fenêtres en tenant la barre de titre
windows.forEach(function (windowElement) {
    windowElement.addEventListener("pointerdown", function () {
        focusWindow(windowElement.id);
    });
    const bar = windowElement.querySelector(".window-bar");
    bar.addEventListener("pointerdown", function (event) {
        if (event.target.closest("button") || window.innerWidth <= 800) return;
        const rect = windowElement.getBoundingClientRect();
        const offsetX = event.clientX - rect.left;
        const offsetY = event.clientY - rect.top;
        windowElement.style.transform = "none";
        windowElement.style.left = rect.left + "px";
        windowElement.style.top = rect.top + "px";
        bar.setPointerCapture(event.pointerId);

        function move(moveEvent) {
            const x = Math.max(0, Math.min(moveEvent.clientX - offsetX, desktop.clientWidth - rect.width));
            const y = Math.max(0, Math.min(moveEvent.clientY - offsetY, desktop.clientHeight - rect.height - 75));
            windowElement.style.left = x + "px";
            windowElement.style.top = y + "px";
        }
        function stop() {
            bar.removeEventListener("pointermove", move);
            bar.removeEventListener("pointerup", stop);
            bar.removeEventListener("pointercancel", stop);
        }
        bar.addEventListener("pointermove", move);
        bar.addEventListener("pointerup", stop);
        bar.addEventListener("pointercancel", stop);
    });
});
window.addEventListener("resize", function () {
    windows.forEach(function (windowElement) {
        windowElement.style.removeProperty("left");
        windowElement.style.removeProperty("top");
        windowElement.style.removeProperty("transform");
    });
});

// Horloge locale
function updateClock() {
    const now = new Date();
    const time = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    document.getElementById("widgetTime").textContent = time;
    document.getElementById("taskTime").textContent = time;
    document.getElementById("widgetDate").textContent = now.toLocaleDateString("fr-FR", {
        weekday: "long", day: "numeric", month: "long"
    });
}
updateClock();
setInterval(updateClock, 1000);

// Les notes sont conservées dans le navigateur, sans serveur.
function readStorage(key) {
    try { return localStorage.getItem(key); }
    catch (error) { return null; }
}
function writeStorage(key, value) {
    try { localStorage.setItem(key, value); return true; }
    catch (error) { return false; }
}
const noteText = document.getElementById("noteText");
const saveStatus = document.getElementById("saveStatus");
noteText.value = readStorage("aerowave-note") || "";
function saveNote() {
    const saved = writeStorage("aerowave-note", noteText.value);
    saveStatus.textContent = saved ? "Enregistré sur cet appareil" : "Stockage indisponible";
}
noteText.addEventListener("input", saveNote);
document.getElementById("clearNote").addEventListener("click", function () {
    if (noteText.value && !confirm("Effacer toutes les notes ?")) return;
    noteText.value = "";
    saveNote();
});

// Choisir une couleur pour le bureau
function setTheme(theme) {
    if (!["aqua", "mint", "dusk"].includes(theme)) theme = "aqua";
    desktop.dataset.theme = theme;
    writeStorage("aerowave-theme", theme);
    document.querySelectorAll("[data-theme]").forEach(function (button) {
        if (button.tagName === "BUTTON") {
            button.classList.toggle("selected", button.dataset.theme === theme);
            button.setAttribute("aria-pressed", String(button.dataset.theme === theme));
        }
    });
}
document.querySelectorAll("button[data-theme]").forEach(function (button) {
    button.addEventListener("click", function () { setTheme(button.dataset.theme); });
});
document.getElementById("resetTheme").addEventListener("click", function () { setTheme("aqua"); });
setTheme(readStorage("aerowave-theme") || "aqua");

// Calculatrice
const display = document.getElementById("calcDisplay");
let current = "0";
let previous = null;
let operator = null;
let newNumber = false;

function calculate(a, b, operation) {
    if (operation === "+") return a + b;
    if (operation === "-") return a - b;
    if (operation === "*") return a * b;
    if (operation === "/") return b === 0 ? NaN : a / b;
    return b;
}

function formatNumber(number) {
    return Number.isFinite(number) ? String(Number(number.toPrecision(10))) : "Erreur";
}

function pressKey(key) {
    if (key === "clear") {
        current = "0"; previous = null; operator = null; newNumber = false;
    } else if (key === "back") {
        if (current === "Erreur" || newNumber) current = "0";
        else current = current.slice(0, -1) || "0";
        newNumber = false;
    } else if (key === "%") {
        current = formatNumber(Number(current) / 100);
    } else if (["+", "-", "*", "/"].includes(key)) {
        if (current === "Erreur") return;
        if (operator && previous !== null && !newNumber) current = formatNumber(calculate(previous, Number(current), operator));
        previous = Number(current);
        operator = key;
        newNumber = true;
    } else if (key === "=") {
        if (operator && previous !== null) current = formatNumber(calculate(previous, Number(current), operator));
        previous = null; operator = null; newNumber = true;
    } else {
        if (current === "Erreur" || newNumber) { current = "0"; newNumber = false; }
        if (key === "." && current.includes(".")) return;
        if (current.length < 12) current = current === "0" && key !== "." ? key : current + key;
    }
    display.textContent = current;
}
document.querySelectorAll("[data-key]").forEach(function (button) {
    button.addEventListener("click", function () { pressKey(button.dataset.key); });
});

focusWindow("welcome");

// Coordonnées communes au profil et au CV
const github = "yanisseuh";
const email = "yanisse956@gmail.com";
document.querySelectorAll(".contact").forEach(function (zone) {
    function addLink(label, url) {
        const link = document.createElement("a");
        link.href = url;
        link.textContent = label;
        zone.appendChild(link);
        zone.hidden = false;
    }
    if (github) addLink("@" + github, "https://github.com/" + encodeURIComponent(github));
    if (email) addLink(email, "mailto:" + email);
});
document.getElementById("print").addEventListener("click", function () {
    window.print();
});

// Garder les fiches dépliées dans la zone de travail après un déplacement.
document.querySelectorAll("details").forEach(function (fiche) {
    fiche.addEventListener("toggle", function () {
        const panel = document.getElementById("projects");
        if (panel.style.top && !panel.hidden) {
            const maximum = desktop.clientHeight - panel.offsetHeight - 65;
            panel.style.top = Math.max(0, Math.min(panel.offsetTop, maximum)) + "px";
        }
    });
});
