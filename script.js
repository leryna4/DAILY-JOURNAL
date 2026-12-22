
/* =====================================
   DAILY ROUTINE JOURNAL V2
   PART 1/3 🌷
===================================== */

const $ = id => document.getElementById(id);

const STORAGE_KEY = "dailyRoutineJournalV2";

let database = JSON.parse(
  localStorage.getItem(STORAGE_KEY) || "{}"
);

database.days ||= {};
database.books ||= [];
database.calendar ||= {};

let selectedDate = new Date().toLocaleDateString("en-CA");
let calendarDate = new Date();
let currentBookId = null;
let currentPage = 0;
let selectedMood = "";
let waterCount = 0;

const motivations = [
  "You don't have to do everything today. Just do what you can. 🤍",
  "A slow day is still a day worth living.",
  "Little progress is still progress. Keep going. 🌷",
  "Be proud of yourself for trying, even when things feel difficult.",
  "Your life doesn't have to look perfect to be beautiful.",
  "Take your time. Good things grow slowly. 🌱",
  "One day at a time. That's enough.",
  "You deserve the same kindness you give to others. 🎀",
  "Not every day needs to be productive. Sometimes resting is enough.",
  "Keep showing up for yourself, even in small ways."
];

const stickers = [
  "🌷", "🎀", "🧸", "🦢", "🌸",
  "🍓", "🩰", "🐇", "🦋", "🤍",
  "🌼", "☁️", "💌", "🪞", "🕯️"
];

function escapeHTML(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]
  );
}

function persist() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(database)
  );
}

function getDay(date = selectedDate) {
  if (!database.days[date]) {
    database.days[date] = {
      mood: "",
      tasks: [],
      schedule: [],
      tomorrow: [],
      water: [],
      memorize: "",
      memorizeNote: "",
      special: "",
      bad: "",
      diary: "",
      reflection: "",
      songName: ""
    };
  }

  return database.days[date];
}


/* =====================================
   NAVIGATION
===================================== */

function showSection(id) {
  const sections = [
    "journal",
    "calendarSection",
    "books",
    "reader",
    "music",
    "settings"
  ];

  sections.forEach(section => {
    $(section).classList.add("hidden");
  });

  $(id).classList.remove("hidden");

  if (id === "books") renderBookshelf();
  if (id === "calendarSection") renderCalendar();
  if (id === "settings") loadSettings();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


/* =====================================
   OPENING PAGE
===================================== */

function initOpening() {
  $("openingDate").textContent =
    new Date().toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

  $("openButton").addEventListener("click", () => {
    $("opening").classList.add("hidden");
    $("app").classList.remove("hidden");

    $("currentDate").textContent =
      new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      });

    loadDay(selectedDate);
    newMotivation();
    getWeather();
  });

  $("openingFile").addEventListener("change", event => {
    const file = event.target.files[0];

    if (file) {
      const url = URL.createObjectURL(file);
      $("openingAudio").src = url;
      $("openingAudio").play().catch(() => {});
    }
  });
}


/* =====================================
   DAILY MOTIVATION
===================================== */

function newMotivation() {
  const index = Math.floor(
    Math.random() * motivations.length
  );

  $("motivation").textContent = motivations[index];
}


/* =====================================
   DATE MANAGEMENT
===================================== */

function todayDate() {
  selectDate(new Date().toLocaleDateString("en-CA"));
}

function moveDate(amount) {
  const date = new Date(selectedDate + "T12:00:00");

  date.setDate(date.getDate() + amount);

  selectDate(date.toLocaleDateString("en-CA"));
}

function selectDate(date) {
  selectedDate = date;
  $("datePicker").value = date;

  loadDay(date);
}

$("datePicker").addEventListener("change", event => {
  if (event.target.value) {
    selectDate(event.target.value);
  }
});


/* =====================================
   LOAD DAILY JOURNAL
===================================== */

function loadDay(date) {
  const day = getDay(date);

  selectedMood = day.mood || "";
  waterCount = day.water.length;

  $("memorize").value = day.memorize || "";
  $("memorizeNote").value = day.memorizeNote || "";
  $("special").value = day.special || "";
  $("bad").value = day.bad || "";
  $("diary").value = day.diary || "";
  $("reflection").value = day.reflection || "";
  $("songName").value = day.songName || "";

  renderTasks();
  renderSchedule();
  renderTomorrow();
  renderMood();
  renderWater();
}


/* =====================================
   AUTOMATIC SAVING
===================================== */

const fields = [
  "memorize",
  "memorizeNote",
  "special",
  "bad",
  "diary",
  "reflection",
  "songName"
];

fields.forEach(id => {
  $(id).addEventListener("input", () => {
    getDay()[id] = $(id).value;
    persist();
  });
});


/* =====================================
   MOOD EMOJI
===================================== */

function renderMood() {
  document.querySelectorAll(".mood").forEach(button => {
    button.classList.toggle(
      "selected",
      button.textContent === selectedMood
    );
  });

  $("moodResult").textContent = selectedMood
    ? "Today's mood: " + selectedMood + " ♡"
    : "Choose your mood ♡";
}

document.querySelectorAll(".mood").forEach(button => {
  button.addEventListener("click", () => {
    selectedMood = button.textContent;

    getDay().mood = selectedMood;

    persist();
    renderMood();
  });
});


/* =====================================
   DAILY ACTIVITIES
===================================== */

function addTask() {
  const input = $("taskInput");
  const value = input.value.trim();

  if (!value) return;

  getDay().tasks.push({
    id: crypto.randomUUID(),
    name: value,
    done: false
  });

  input.value = "";

  persist();
  renderTasks();
}

function renderTasks() {
  const tasks = getDay().tasks;

  $("taskList").innerHTML = tasks.map(task => `
    <div>
      <input
        type="checkbox"
        ${task.done ? "checked" : ""}
        onchange="toggleTask('${task.id}')"
      >

      <span class="${task.done ? "done" : ""}">
        ${escapeHTML(task.name)}
      </span>

      <button onclick="deleteTask('${task.id}')">
        ✕
      </button>
    </div>
  `).join("");

  const completed = tasks.filter(task => task.done).length;

  const percentage = tasks.length
    ? Math.round(completed / tasks.length * 100)
    : 0;

  $("taskProgress").textContent =
    `${completed} of ${tasks.length} activities completed ♡`;

  $("taskBar").style.width = percentage + "%";
}

function toggleTask(id) {
  const task = getDay().tasks.find(
    task => task.id === id
  );

  if (!task) return;

  task.done = !task.done;

  persist();
  renderTasks();
}

function deleteTask(id) {
  getDay().tasks = getDay().tasks.filter(
    task => task.id !== id
  );

  persist();
  renderTasks();
}

/* =====================================
   DAILY ROUTINE JOURNAL V2
   PART 2/3 🌷
===================================== */


/* =====================================
   DAILY SCHEDULE
===================================== */

function addSchedule() {
  const time = $("scheduleTime").value;
  const name = $("scheduleName").value.trim();

  if (!time || !name) {
    alert("Please enter time and activity ♡");
    return;
  }

  getDay().schedule.push({
    id: crypto.randomUUID(),
    time,
    name,
    done: false
  });

  $("scheduleTime").value = "";
  $("scheduleName").value = "";

  persist();
  renderSchedule();
}

function renderSchedule() {
  const items = [...getDay().schedule].sort(
    (a, b) => a.time.localeCompare(b.time)
  );

  $("scheduleList").innerHTML = items.map(item => `
    <div>
      <input type="checkbox"
        ${item.done ? "checked" : ""}
        onchange="toggleSchedule('${item.id}')">

      <span class="${item.done ? "done" : ""}">
        <strong>${escapeHTML(item.time)}</strong>
        — ${escapeHTML(item.name)}
      </span>

      <button onclick="deleteSchedule('${item.id}')">✕</button>
    </div>
  `).join("");
}

function toggleSchedule(id) {
  const item = getDay().schedule.find(x => x.id === id);
  if (!item) return;

  item.done = !item.done;

  persist();
  renderSchedule();
}

function deleteSchedule(id) {
  getDay().schedule = getDay().schedule.filter(
    x => x.id !== id
  );

  persist();
  renderSchedule();
}


/* =====================================
   TOMORROW'S SCHEDULE
===================================== */

function addTomorrow() {
  const time = $("tomorrowTime").value;
  const name = $("tomorrowName").value.trim();

  if (!time || !name) {
    alert("Please fill in tomorrow's schedule ♡");
    return;
  }

  getDay().tomorrow.push({
    id: crypto.randomUUID(),
    time,
    name,
    done: false
  });

  $("tomorrowTime").value = "";
  $("tomorrowName").value = "";

  persist();
  renderTomorrow();
}

function renderTomorrow() {
  const items = [...getDay().tomorrow].sort(
    (a, b) => a.time.localeCompare(b.time)
  );

  $("tomorrowList").innerHTML = items.map(item => `
    <div>
      <input type="checkbox"
        ${item.done ? "checked" : ""}
        onchange="toggleTomorrow('${item.id}')">

      <span class="${item.done ? "done" : ""}">
        <strong>${escapeHTML(item.time)}</strong>
        — ${escapeHTML(item.name)}
      </span>

      <button onclick="deleteTomorrow('${item.id}')">✕</button>
    </div>
  `).join("");
}

function toggleTomorrow(id) {
  const item = getDay().tomorrow.find(x => x.id === id);
  if (!item) return;

  item.done = !item.done;

  persist();
  renderTomorrow();
}

function deleteTomorrow(id) {
  getDay().tomorrow = getDay().tomorrow.filter(
    x => x.id !== id
  );

  persist();
  renderTomorrow();
}


/* =====================================
   WATER TRACKER 💧
===================================== */

function renderWater() {
  const water = getDay().water;

  $("water").innerHTML = Array.from(
    { length: 8 },
    (_, index) => `
      <button
        class="${water.includes(index) ? "full" : ""}"
        onclick="toggleWater(${index})"
        title="Glass ${index + 1}">
        ${water.includes(index) ? "💧" : "🥛"}
      </button>
    `
  ).join("");

  waterCount = water.length;

  $("waterCount").textContent =
    `${waterCount} / 8 glasses ${
      waterCount === 8 ? "🎉" : "♡"
    }`;

  $("waterBar").style.width =
    (waterCount / 8 * 100) + "%";
}

function toggleWater(index) {
  const water = getDay().water;

  if (water.includes(index)) {
    getDay().water = water.filter(
      x => x !== index
    );
  } else {
    water.push(index);
  }

  persist();
  renderWater();
}


/* =====================================
   AUTOMATIC WEATHER 🌤
   Open-Meteo API
===================================== */

async function getWeather() {
  $("weather").textContent =
    "Finding your weather... 🌷";

  if (!navigator.geolocation) {
    $("weather").textContent =
      "Location is not supported.";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async position => {
      try {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        const url =
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m&timezone=auto`;

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error("Weather unavailable");
        }

        const data = await response.json();
        const weather = data.current;

        const descriptions = {
          0: "Sunny ☀️",
          1: "Mostly clear 🌤",
          2: "Partly cloudy ⛅",
          3: "Cloudy ☁️",
          45: "Foggy 🌫",
          48: "Foggy 🌫",
          51: "Light drizzle 🌦",
          53: "Drizzle 🌦",
          55: "Heavy drizzle 🌧",
          61: "Light rain 🌧",
          63: "Rainy 🌧",
          65: "Heavy rain 🌧",
          71: "Light snow ❄️",
          73: "Snowy ❄️",
          75: "Heavy snow ❄️",
          80: "Rain showers 🌦",
          81: "Rain showers 🌧",
          82: "Heavy showers ⛈",
          95: "Thunderstorm ⛈",
          96: "Thunderstorm ⛈",
          99: "Thunderstorm ⛈"
        };

        $("weather").innerHTML = `
          <strong>
            ${descriptions[weather.weather_code] || "Weather 🌤"}
          </strong>
          <br>
          🌡 Temperature:
          ${weather.temperature_2m}°C
          <br>
          Feels like:
          ${weather.apparent_temperature}°C
          <br>
          💧 Humidity:
          ${weather.relative_humidity_2m}%
        `;

      } catch (error) {
        $("weather").textContent =
          "Couldn't load weather. Try again.";
      }
    },

    () => {
      $("weather").textContent =
        "Allow location access to see your weather ♡";
    },

    { timeout: 10000 }
  );
}


/* =====================================
   MEMORY CALENDAR 🗓
===================================== */

function changeMonth(amount) {
  calendarDate.setMonth(
    calendarDate.getMonth() + amount
  );

  renderCalendar();
}

function renderCalendar() {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  $("monthTitle").textContent =
    calendarDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric"
    });

  const firstDay = new Date(
    year,
    month,
    1
  ).getDay();

  const totalDays = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const names = [
    "Sun", "Mon", "Tue",
    "Wed", "Thu", "Fri", "Sat"
  ];

  let html = names.map(day =>
    `<div>${day}</div>`
  ).join("");

  for (let i = 0; i < firstDay; i++) {
    html += "<div></div>";
  }

  for (let day = 1; day <= totalDays; day++) {
    const date =
      `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    const marked =
      database.calendar[date]?.marked;

    const today =
      date === new Date().toLocaleDateString("en-CA");

    html += `
      <button
        class="${marked ? "marked" : ""} ${today ? "today" : ""}"
        onclick="selectCalendarDate('${date}')">

        ${day}
        ${marked ? "🌷" : ""}

      </button>
    `;
  }

  $("calendar").innerHTML = html;
}


/* =====================================
   SELECT CALENDAR DATE
===================================== */

function selectCalendarDate(date) {
  const entry = database.calendar[date] || {
    marked: false,
    description: ""
  };

  $("calendarDescription").innerHTML = `
    <h3>Memory on ${escapeHTML(date)}</h3>

    <label>
      <input
        type="checkbox"
        id="calendarMark"
        ${entry.marked ? "checked" : ""}
      >
      Mark / cross this date ♡
    </label>

    <textarea
      id="calendarNote"
      placeholder="Write something about this day..."
    >${escapeHTML(entry.description)}</textarea>

    <button
      class="primary"
      onclick="saveCalendar('${date}')">

      Save Memory ♡

    </button>
  `;
}


/* =====================================
   SAVE CALENDAR MEMORY
===================================== */

function saveCalendar(date) {
  database.calendar[date] = {
    marked: $("calendarMark").checked,
    description: $("calendarNote").value
  };

  persist();

  renderCalendar();
  selectCalendarDate(date);
}

/* =====================================
   DAILY ROUTINE JOURNAL V2
   PART 3/3 🌷
===================================== */


/* =====================================
   SAVE DAILY ROUTINE TO BOOKSHELF
===================================== */

function saveDay() {
  const day = getDay();

  const content = {
    date: selectedDate,
    mood: day.mood,
    tasks: JSON.parse(JSON.stringify(day.tasks)),
    schedule: JSON.parse(JSON.stringify(day.schedule)),
    tomorrow: JSON.parse(JSON.stringify(day.tomorrow)),
    water: [...day.water],
    memorize: day.memorize,
    memorizeNote: day.memorizeNote,
    special: day.special,
    bad: day.bad,
    diary: day.diary,
    reflection: day.reflection,
    songName: day.songName
  };

  const existing = database.books.find(
    book => book.date === selectedDate && book.dailyEntry
  );

  if (existing) {
    existing.content = content;

    alert("Your daily journal has been updated! ♡");
  } else {
    database.books.push({
      id: crypto.randomUUID(),
      title: "My Day - " + selectedDate,
      date: selectedDate,
      cover: "",
      coverImage: "",
      sticker: "🌷",
      dailyEntry: true,
      content
    });

    alert("Your day has been saved to your bookshelf! 📚");
  }

  persist();
}


/* =====================================
   CREATE A NEW BOOK
===================================== */

function createBook() {
  const book = {
    id: crypto.randomUUID(),
    title: "My Little Memories",
    date: new Date().toLocaleDateString("en-CA"),
    cover: "",
    coverImage: "",
    sticker: "🌷",
    dailyEntry: false,

    content: {
      diary: "Welcome to my little book. ♡",
      special: "",
      reflection: ""
    }
  };

  database.books.push(book);

  persist();
  renderBookshelf();
}


/* =====================================
   MY BOOKSHELF
===================================== */

function renderBookshelf() {
  const books = [...database.books].reverse();

  if (books.length === 0) {
    $("bookshelf").innerHTML = `
      <p>
        Your bookshelf is waiting for its first memories. 🌷
      </p>
    `;

    return;
  }

  $("bookshelf").innerHTML = books.map(book => `
    <div
      class="book-cover ${escapeHTML(book.cover || "")}"
      onclick="openBook('${book.id}')">

      ${
        book.coverImage
          ? `<img src="${book.coverImage}" alt="Book cover">`
          : ""
      }

      <div style="font-size:34px">
        ${escapeHTML(book.sticker || "🌷")}
      </div>

      <h3>${escapeHTML(book.title)}</h3>

      <small>${escapeHTML(book.date)}</small>

      <button
        onclick="event.stopPropagation(); openBook('${book.id}')">
        OPEN BOOK ♡
      </button>

      <button
        onclick="event.stopPropagation(); deleteBook('${book.id}')">
        DELETE
      </button>

    </div>
  `).join("");
}


/* =====================================
   DELETE BOOK
===================================== */

function deleteBook(id) {
  if (!confirm("Delete this book permanently?")) {
    return;
  }

  database.books = database.books.filter(
    book => book.id !== id
  );

  persist();
  renderBookshelf();
}


/* =====================================
   OPEN BOOK
===================================== */

function openBook(id) {
  currentBookId = id;
  currentPage = 0;

  const book = database.books.find(
    book => book.id === id
  );

  if (!book) return;

  showSection("reader");
  renderBookPage();
}


/* =====================================
   BOOK PAGES
===================================== */

function getBookPages(book) {
  const c = book.content || {};

  return [
    {
      title: book.title,
      text:
        `🌷 ${book.date}\n\n` +
        "A little collection of my memories.\n\n" +
        `${book.sticker || "🎀"}`
    },

    {
      title: "My Mood Today",
      text: c.mood || "A mood waiting to be written. ♡"
    },

    {
      title: "Today's Schedule",
      text: (c.schedule || []).map(item =>
        `${item.time} — ${item.name} ${item.done ? "✓" : ""}`
      ).join("\n") || "No schedule written."
    },

    {
      title: "Daily Activities",
      text: (c.tasks || []).map(item =>
        `${item.done ? "☑" : "□"} ${item.name}`
      ).join("\n") || "No activities written."
    },

    {
      title: "Memorizing Today",
      text:
        `${c.memorize || ""}\n\n` +
        `${c.memorizeNote || ""}`
    },

    {
      title: "Water Tracker",
      text: `${(c.water || []).length} / 8 glasses 💧`
    },

    {
      title: "Special Moments",
      text: c.special || "Little moments are still memories. ♡"
    },

    {
      title: "Not-so-good Moments",
      text: c.bad || "A page for difficult moments."
    },

    {
      title: "My Diary",
      text: c.diary || "Write your story here..."
    },

    {
      title: "Tomorrow's Plans",
      text: (c.tomorrow || []).map(item =>
        `${item.time} — ${item.name}`
      ).join("\n") || "A new day is waiting."
    },

    {
      title: "A Note to Myself",
      text: c.reflection || "Keep being yourself. 🌷"
    }
  ];
}


/* =====================================
   RENDER BOOK PAGES
===================================== */

function renderBookPage() {
  const book = database.books.find(
    book => book.id === currentBookId
  );

  if (!book) return;

  const pages = getBookPages(book);

  const left = pages[currentPage] || {
    title: "",
    text: ""
  };

  const right = pages[currentPage + 1] || {
    title: "The End ♡",
    text: "Thank you for reading my little memories. 🌷"
  };

  $("leftPage").innerHTML = `
    <h2>${escapeHTML(left.title)}</h2>

    <div class="page-text">
      ${escapeHTML(left.text)}
    </div>

    <div class="page-number">
      ${currentPage + 1}
    </div>
  `;

  $("rightPage").innerHTML = `
    <h2>${escapeHTML(right.title)}</h2>

    <div class="page-text">
      ${escapeHTML(right.text)}
    </div>

    <div class="page-number">
      ${currentPage + 2}
    </div>
  `;

  $("pageCount").textContent =
    `Pages ${currentPage + 1}–${currentPage + 2} / ${pages.length}`;
}


/* =====================================
   FLIP BOOK PAGES
===================================== */

function flipPage(amount) {
  const book = database.books.find(
    book => book.id === currentBookId
  );

  if (!book) return;

  const pages = getBookPages(book);

  currentPage += amount * 2;

  currentPage = Math.max(
    0,
    Math.min(
      currentPage,
      Math.floor((pages.length - 1) / 2) * 2
    )
  );

  renderBookPage();
}


/* =====================================
   EDIT BOOK
===================================== */

function editCurrentBook() {
  const book = database.books.find(
    book => book.id === currentBookId
  );

  if (!book) return;

  $("editor").classList.remove("hidden");

  $("editTitle").value = book.title;
  $("editCover").value = book.cover || "";

  $("stickerPicker").innerHTML = stickers.map(sticker => `
    <button
      type="button"
      onclick="chooseSticker('${sticker}')">
      ${sticker}
    </button>
  `).join("");

  $("pageEditors").innerHTML = `
    <h3>✍️ Edit Book Pages</h3>

    <label>Daily Diary</label>
    <textarea id="editDiary">${escapeHTML(book.content.diary || "")}</textarea>

    <label>Special Things</label>
    <textarea id="editSpecial">${escapeHTML(book.content.special || "")}</textarea>

    <label>Note to Myself</label>
    <textarea id="editReflection">${escapeHTML(book.content.reflection || "")}</textarea>
  `;
}


/* =====================================
   CHOOSE BOOK STICKER
===================================== */

function chooseSticker(sticker) {
  const book = database.books.find(
    book => book.id === currentBookId
  );

  if (!book) return;

  book.sticker = sticker;

  document.querySelectorAll(
    "#stickerPicker button"
  ).forEach(button => {
    button.style.outline =
      button.textContent === sticker
        ? "2px solid #c98299"
        : "none";
  });
}


/* =====================================
   UPLOAD BOOK COVER
===================================== */

$("coverFile").addEventListener("change", event => {
  const file = event.target.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select an image.");
    event.target.value = "";
    return;
  }

  if (file.size > 1500000) {
    alert("Choose an image smaller than 1.5 MB.");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    const book = database.books.find(
      book => book.id === currentBookId
    );

    if (book) {
      book.coverImage = reader.result;
    }
  };

  reader.readAsDataURL(file);
});


/* =====================================
   SAVE BOOK EDITS
===================================== */

function saveBookEdit() {
  const book = database.books.find(
    book => book.id === currentBookId
  );

  if (!book) return;

  book.title =
    $("editTitle").value.trim() ||
    "My Little Memories";

  book.cover = $("editCover").value;

  book.content.diary =
    $("editDiary").value;

  book.content.special =
    $("editSpecial").value;

  book.content.reflection =
    $("editReflection").value;

  persist();

  closeEditor();
  renderBookPage();

  alert("Your book has been updated! 🎀");
}

function closeEditor() {
  $("editor").classList.add("hidden");
}


/* =====================================
   JOURNAL SETTINGS
===================================== */

function loadSettings() {
  $("settingTitle").value =
    localStorage.getItem("journalTitle") ||
    "Daily Routine";

  $("settingSubtitle").value =
    localStorage.getItem("journalSubtitle") ||
    "My Routine During the Holidays";
}

function saveSettings() {
  const title = $("settingTitle").value.trim();

  const subtitle =
    $("settingSubtitle").value.trim();

  localStorage.setItem(
    "journalTitle",
    title
  );

  localStorage.setItem(
    "journalSubtitle",
    subtitle
  );

  $("mainTitle").textContent =
    title || "Daily Routine";

  $("mainSubtitle").textContent =
    subtitle || "My Routine During the Holidays";

  alert("Your journal settings have been saved! ♡");
}


/* =====================================
   SONG FOR TODAY 🎵
===================================== */

$("songFile").addEventListener("change", event => {
  const file = event.target.files[0];

  if (!file) return;

  const audioURL = URL.createObjectURL(file);

  $("songAudio").src = audioURL;

  $("songAudio").play().catch(() => {});
});


/* =====================================
   DOWNLOAD JOURNAL BACKUP
===================================== */

function downloadBackup() {
  const backup = JSON.stringify(
    database,
    null,
    2
  );

  const blob = new Blob(
    [backup],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download =
    "my-daily-routine-journal-backup.json";

  link.click();

  URL.revokeObjectURL(url);
}


/* =====================================
   RESTORE JOURNAL BACKUP
===================================== */

function restoreBackup() {
  const file = $("backupFile").files[0];

  if (!file) {
    alert("Please select a backup file.");
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    try {
      const restored = JSON.parse(reader.result);

      if (
        !restored.days ||
        !restored.books
      ) {
        throw new Error("Invalid backup");
      }

      if (
        !confirm(
          "Replace your current journal with this backup?"
        )
      ) {
        return;
      }

      database = restored;

      database.calendar ||= {};

      persist();

      alert("Your journal has been restored! 🌷");

      location.reload();

    } catch (error) {
      alert("Invalid backup file.");
    }
  };

  reader.readAsText(file);
}


/* =====================================
   INITIALIZE EVERYTHING
===================================== */

function initializeJournal() {
  $("datePicker").value = selectedDate;

  loadSettings();

  initOpening();

  renderCalendar();
  renderBookshelf();

  loadDay(selectedDate);

  persist();
}

initializeJournal();

/* =====================================
   END OF SCRIPT.JS 🌷
===================================== */
