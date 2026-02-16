const STORAGE_KEY = "dream-journal.entries.v1";

const form = document.getElementById("dream-form");
const dreamList = document.getElementById("dream-list");
const emptyState = document.getElementById("empty-state");
const searchInput = document.getElementById("search");
const template = document.getElementById("dream-template");

const entries = loadEntries();
setDefaultDate();
renderEntries();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const newEntry = {
    id: crypto.randomUUID(),
    title: formData.get("title").toString().trim(),
    date: formData.get("date").toString(),
    mood: formData.get("mood").toString(),
    details: formData.get("details").toString().trim(),
    tags: toTags(formData.get("tags").toString()),
    createdAt: Date.now(),
  };

  entries.unshift(newEntry);
  saveEntries(entries);
  form.reset();
  setDefaultDate();
  renderEntries();
});

searchInput.addEventListener("input", () => {
  renderEntries();
});

dreamList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".delete-btn");
  if (!deleteButton) {
    return;
  }

  const item = deleteButton.closest(".dream-item");
  const id = item?.dataset.id;

  if (!id) {
    return;
  }

  const nextEntries = entries.filter((entry) => entry.id !== id);
  entries.splice(0, entries.length, ...nextEntries);
  saveEntries(entries);
  renderEntries();
});

function renderEntries() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = entries.filter((entry) => {
    if (!query) {
      return true;
    }

    const haystack = [entry.title, entry.details, entry.tags.join(" "), entry.mood]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });

  dreamList.innerHTML = "";

  filtered.forEach((entry) => {
    const node = template.content.firstElementChild.cloneNode(true);
    node.dataset.id = entry.id;

    node.querySelector("h3").textContent = entry.title;
    node.querySelector(".meta").textContent = `${formatDate(entry.date)} • ${entry.mood}`;
    node.querySelector(".details").textContent = entry.details;

    const tagList = node.querySelector(".tag-list");
    if (entry.tags.length === 0) {
      tagList.classList.add("hidden");
    } else {
      entry.tags.forEach((tag) => {
        const pill = document.createElement("span");
        pill.className = "tag";
        pill.textContent = `#${tag}`;
        tagList.appendChild(pill);
      });
    }

    dreamList.appendChild(node);
  });

  emptyState.classList.toggle("hidden", filtered.length > 0);
}

function toTags(rawValue) {
  return rawValue
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 10);
}

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((item) => item && item.id && item.title && item.date && item.details);
  } catch {
    return [];
  }
}

function saveEntries(nextEntries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextEntries));
}

function setDefaultDate() {
  const input = document.getElementById("date");
  if (!input.value) {
    input.value = new Date().toISOString().slice(0, 10);
  }
}
