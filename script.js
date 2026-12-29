const grid = document.querySelector("#daysGrid");
const completedCount = document.querySelector("#completedCount");
const progressPercent = document.querySelector("#progressPercent");
const progressFill = document.querySelector("#progressFill");
const progressTrack = document.querySelector(".progress-track");
const resetButton = document.querySelector("#resetButton");
const saveButton = document.querySelector("#saveButton");
const saveStatus = document.querySelector("#saveStatus");

const storageKey = "money-savings-2027";
const storedProgress = JSON.parse(localStorage.getItem(storageKey) || "{}");
const savedDays = new Map(
  Array.isArray(storedProgress)
    ? storedProgress.map((day) => [Number(day), new Date().toISOString()])
    : Object.entries(storedProgress).map(([day, savedAt]) => [Number(day), savedAt])
);
let hasUnsavedChanges = false;

function formatSavedDate(savedAt) {
  return new Date(savedAt).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function isToday(day) {
  const now = new Date();
  return (
    now.getFullYear() === 2027 &&
    day ===
      Math.floor(
        (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) -
          Date.UTC(2027, 0, 1)) /
          86400000
      ) +
        1
  );
}

function updateProgress() {
  const count = savedDays.size;
  const percent = Math.round((count / 365) * 100);

  completedCount.textContent = count;
  progressPercent.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
  progressTrack.setAttribute("aria-valuenow", count);
}

function updateDayLabel(button, day) {
  const savedAt = savedDays.get(day);
  if (savedAt) {
    const savedDate = formatSavedDate(savedAt);
    button.classList.add("completed");
    button.title = `Day ${day} saved on ${savedDate}`;
    button.setAttribute("aria-label", `Day ${day}, savings completed on ${savedDate}`);
  } else {
    button.classList.remove("completed");
    button.removeAttribute("title");
    button.setAttribute("aria-label", `Day ${day}, not completed`);
  }
}

function markUnsaved() {
  hasUnsavedChanges = true;
  saveButton.disabled = false;
  saveStatus.textContent = "Unsaved changes";
  saveStatus.classList.add("unsaved");
  updateProgress();
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(savedDays)));
  } catch (error) {
    console.error("Could not save savings progress.", error);
    saveStatus.textContent = "Could not save. Allow browser storage and try again.";
    saveStatus.classList.add("unsaved");
    return;
  }
  hasUnsavedChanges = false;
  saveButton.disabled = true;
  saveStatus.textContent = "Progress saved";
  saveStatus.classList.remove("unsaved");
}

for (let day = 1; day <= 365; day += 1) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "day";
  button.textContent = day;
  button.dataset.day = day;

  updateDayLabel(button, day);
  if (isToday(day)) {
    button.classList.add("today");
  }

  button.addEventListener("click", () => {
    const dayNumber = Number(button.dataset.day);
    if (savedDays.has(dayNumber)) {
      savedDays.delete(dayNumber);
    } else {
      savedDays.set(dayNumber, new Date().toISOString());
    }
    updateDayLabel(button, dayNumber);
    markUnsaved();
  });

  grid.appendChild(button);
}

resetButton.addEventListener("click", () => {
  savedDays.clear();
  document.querySelectorAll(".day").forEach((button) => {
    const day = Number(button.dataset.day);
    updateDayLabel(button, day);
  });
  markUnsaved();
  saveStatus.textContent = "Reset is not saved yet";
});

saveButton.addEventListener("click", saveProgress);

window.addEventListener("beforeunload", (event) => {
  if (hasUnsavedChanges) {
    event.preventDefault();
  }
});

updateProgress();
saveStatus.textContent = "All changes saved";
