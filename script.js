const grid = document.querySelector("#daysGrid");
const completedCount = document.querySelector("#completedCount");
const progressPercent = document.querySelector("#progressPercent");
const progressFill = document.querySelector("#progressFill");
const progressTrack = document.querySelector(".progress-track");
const resetButton = document.querySelector("#resetButton");

const storageKey = "money-savings-2027";
const savedDays = new Set(
  JSON.parse(localStorage.getItem(storageKey) || "[]")
);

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

function saveProgress() {
  localStorage.setItem(storageKey, JSON.stringify([...savedDays]));
  updateProgress();
}

for (let day = 1; day <= 365; day += 1) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "day";
  button.textContent = day;
  button.setAttribute("aria-label", `Day ${day}${savedDays.has(day) ? ", savings completed" : ", not completed"}`);
  button.dataset.day = day;

  if (savedDays.has(day)) {
    button.classList.add("completed");
  }
  if (isToday(day)) {
    button.classList.add("today");
  }

  button.addEventListener("click", () => {
    const dayNumber = Number(button.dataset.day);
    if (savedDays.has(dayNumber)) {
      savedDays.delete(dayNumber);
      button.classList.remove("completed");
      button.setAttribute("aria-label", `Day ${dayNumber}, not completed`);
    } else {
      savedDays.add(dayNumber);
      button.classList.add("completed");
      button.setAttribute("aria-label", `Day ${dayNumber}, savings completed`);
    }
    saveProgress();
  });

  grid.appendChild(button);
}

resetButton.addEventListener("click", () => {
  savedDays.clear();
  document.querySelectorAll(".day").forEach((button) => {
    const day = Number(button.dataset.day);
    button.classList.remove("completed");
    button.setAttribute("aria-label", `Day ${day}, not completed`);
  });
  saveProgress();
});

updateProgress();
