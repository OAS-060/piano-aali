"use strict";

const BAUD_RATE = 115200;

const connectButton = document.querySelector("#connect-button");
const connectLabel = document.querySelector("#connect-label");
const statusDot = document.querySelector("#status-dot");
const statusMessage = document.querySelector("#status-message");
const noteLight = document.querySelector("#note-light");
const activeNote = document.querySelector("#active-note");
const activeFrequency = document.querySelector("#active-frequency");
const pianoKeys = [...document.querySelectorAll(".piano-key")];
const melodyButtons = [...document.querySelectorAll(".melody-button")];
const shortcutCodes = {
  A: "KeyA",
  S: "KeyS",
  D: "KeyD",
  F: "KeyF",
  G: "KeyG",
  H: "KeyH",
  J: "KeyJ",
  K: "KeyK",
  L: "KeyL",
  ";": "Semicolon",
  Z: "KeyZ",
  X: "KeyX",
  C: "KeyC",
  V: "KeyV",
  B: "KeyB",
  W: "KeyW",
  E: "KeyE",
  T: "KeyT",
  Y: "KeyY",
  U: "KeyU",
  O: "KeyO",
  P: "KeyP",
  2: "Digit2",
  3: "Digit3",
  4: "Digit4",
};

const phrase = (notes, beat = 210, ending = 420) =>
  notes.split(" ").map((note, index, items) => ({
    note,
    duration: index === items.length - 1 ? ending : beat,
  }));

const phraseGap = { note: null, duration: 90 };

const SAUDI_ANTHEM = [
  ...phrase("G4 G4 G4", 180, 300), phraseGap,
  ...phrase("D4 G4 A4 B4 C5 D5", 210, 430), phraseGap,
  ...phrase("D5 E5 D5 C5 B4 A4 G4 F4 G4", 190, 480), phraseGap,
  ...phrase("G4 G4 G4", 180, 300), phraseGap,
  ...phrase("G4 G4 G4", 180, 300), phraseGap,
  ...phrase("D4 G4 A4 B4 C5 D5", 210, 430), phraseGap,
  ...phrase("D5 E5 D5", 210, 360), phraseGap,
  ...phrase("C5 B4 A4 G4", 210, 360), phraseGap,
  ...phrase("F4 G4", 260, 520), phraseGap,
  ...phrase("D5 D5", 240, 400), phraseGap,
  ...phrase("D5 E5 D5", 210, 360), phraseGap,
  ...phrase("C5 B4 G4 D5", 210, 430), phraseGap,
  ...phrase("D5 D5 G5 F5", 210, 420), phraseGap,
  ...phrase("E5 D5 C5 C5", 210, 380), phraseGap,
  ...phrase("C5 C5 E5 D5", 210, 380), phraseGap,
  ...phrase("C5 B4 G4 D5", 210, 420), phraseGap,
  ...phrase("E5 F5 G5", 230, 560), phraseGap,
  ...phrase("G4 G4 G4", 180, 300), phraseGap,
  ...phrase("D4 G4 A4 B4 C5 D5", 210, 400), phraseGap,
  ...phrase("D5 D5", 220, 330), phraseGap,
  ...phrase("D5 E5 D5 C5 D5", 200, 420), phraseGap,
  ...phrase("D5 D5 G5", 220, 560), phraseGap,
  ...phrase("G4 G4 G4", 180, 300), phraseGap,
  ...phrase("D4 G4 A4 B4 C5 D5", 210, 430), phraseGap,
  ...phrase("D5 E5 D5", 210, 360), phraseGap,
  ...phrase("C5 B4 A4 G4 F4 G4", 200, 470), phraseGap,
  ...phrase("D5 D5 D5 E5 D5 C5 B4 G4 D5", 180, 430), phraseGap,
  ...phrase("D5 D5 G5 F5", 210, 420), phraseGap,
  ...phrase("E5 D5 C5 C5", 210, 380), phraseGap,
  ...phrase("C5 C5 E5 D5", 210, 380), phraseGap,
  ...phrase("C5 B4 G4 D5", 210, 420), phraseGap,
  ...phrase("E5 F5 G5", 230, 560), phraseGap,
  ...phrase("G4 G4 G4", 180, 300), phraseGap,
  ...phrase("D4 G4 A4 B4 C5 D5 D5 D5", 190, 340), phraseGap,
  ...phrase("D5 E5 D5 C5 D5", 200, 430), phraseGap,
  ...phrase("D5 D5 G5 D5 D5", 210, 760),
];

const HAPPY_BIRTHDAY = [
  { note: "G4", duration: 260 }, { note: "G4", duration: 260 },
  { note: "A4", duration: 520 }, { note: "G4", duration: 520 },
  { note: "C5", duration: 520 }, { note: "B4", duration: 850 }, phraseGap,
  { note: "G4", duration: 260 }, { note: "G4", duration: 260 },
  { note: "A4", duration: 520 }, { note: "G4", duration: 520 },
  { note: "D5", duration: 520 }, { note: "C5", duration: 850 }, phraseGap,
  { note: "G4", duration: 260 }, { note: "G4", duration: 260 },
  { note: "G5", duration: 520 }, { note: "E5", duration: 520 },
  { note: "C5", duration: 520 }, { note: "B4", duration: 520 },
  { note: "A4", duration: 850 }, phraseGap,
  { note: "F5", duration: 260 }, { note: "F5", duration: 260 },
  { note: "E5", duration: 520 }, { note: "C5", duration: 520 },
  { note: "D5", duration: 520 }, { note: "C5", duration: 950 },
];

const MELODIES = {
  saudi: SAUDI_ANTHEM,
  birthday: HAPPY_BIRTHDAY,
};

const wait = (duration) => new Promise((resolve) => window.setTimeout(resolve, duration));

let port = null;
let writer = null;
let connected = false;
let connecting = false;
let pressedKey = null;
let activeKeyCode = null;
let activeMelody = null;
let playbackRun = 0;

function setStatus(message) {
  statusMessage.textContent = message;
}

function setConnectedState(value) {
  connected = value;
  connectButton.classList.toggle("connected", value);
  statusDot.classList.toggle("on", value);
  connectLabel.textContent = value ? "فصل الاتصال" : "وصل الأردوينو";
}

function setActiveMelody(melodyId) {
  activeMelody = melodyId;

  melodyButtons.forEach((button) => {
    const isPlaying = button.dataset.melody === melodyId;
    button.classList.toggle("playing", isPlaying);
    button.setAttribute("aria-pressed", String(isPlaying));
    button.querySelector("[data-melody-label]").textContent = isPlaying
      ? "اضغط للإيقاف"
      : "تشغيل";
  });
}

async function sendCommand(command) {
  if (!writer) return;

  try {
    await writer.write(new TextEncoder().encode(`${command}\n`));
  } catch (error) {
    console.error(error);
    playbackRun += 1;
    writer = null;
    port = null;
    setActiveMelody(null);
    clearActiveKey();
    setConnectedState(false);
    setStatus("انقطع الاتصال بالأردوينو");
  }
}

function showActiveKey(keyElement) {
  if (pressedKey && pressedKey !== keyElement) {
    pressedKey.classList.remove("pressed");
  }

  pressedKey = keyElement;
  keyElement.classList.add("pressed");
  noteLight.classList.add("active");
  activeNote.textContent = keyElement.dataset.note;
  activeFrequency.textContent = keyElement.dataset.frequency;
}

function playNote(keyElement) {
  playbackRun += 1;
  setActiveMelody(null);
  showActiveKey(keyElement);
  void sendCommand(`NOTE:${keyElement.dataset.frequency}`);
}

function clearActiveKey() {
  if (pressedKey) pressedKey.classList.remove("pressed");
  pressedKey = null;
  noteLight.classList.remove("active");
  activeNote.textContent = "—";
  activeFrequency.textContent = "0";
}

function stopNote() {
  clearActiveKey();
  void sendCommand("STOP");
}

function cancelPlayback() {
  playbackRun += 1;
  setActiveMelody(null);
  stopNote();
}

async function playMelody(melodyId) {
  if (!connected) {
    setStatus("وصل الأردوينو أولًا لتشغيل المعزوفة");
    return;
  }

  if (activeMelody === melodyId) {
    cancelPlayback();
    return;
  }

  const runId = playbackRun + 1;
  playbackRun = runId;
  setActiveMelody(melodyId);

  for (const step of MELODIES[melodyId]) {
    if (playbackRun !== runId) return;

    if (!step.note) {
      clearActiveKey();
      await sendCommand("STOP");
      await wait(step.duration);
      continue;
    }

    const keyElement = pianoKeys.find((item) => item.dataset.note === step.note);
    if (!keyElement) continue;

    showActiveKey(keyElement);
    await sendCommand(`NOTE:${keyElement.dataset.frequency}`);
    await wait(Math.max(60, step.duration * 0.84));

    if (playbackRun !== runId) return;
    clearActiveKey();
    await sendCommand("STOP");
    await wait(Math.max(25, step.duration * 0.16));
  }

  if (playbackRun === runId) {
    setActiveMelody(null);
    clearActiveKey();
    await sendCommand("STOP");
  }
}

async function connectArduino() {
  if (connected || connecting) return;

  if (!("serial" in navigator)) {
    setStatus("المتصفح لا يدعم الاتصال — استخدم Chrome أو Edge");
    return;
  }

  connecting = true;
  connectButton.disabled = true;
  connectLabel.textContent = "جارٍ الاتصال...";
  setStatus("اختر منفذ الأردوينو");

  try {
    port = await navigator.serial.requestPort();
    await port.open({ baudRate: BAUD_RATE });

    if (!port.writable) throw new Error("Serial port is not writable");

    writer = port.writable.getWriter();
    setConnectedState(true);
    setStatus("الأردوينو متصل");
  } catch (error) {
    port = null;
    writer = null;

    if (error.name === "NotFoundError") {
      setStatus("لم يتم اختيار منفذ");
    } else {
      console.error(error);
      setStatus("تعذر الاتصال — تأكد من إغلاق Serial Monitor");
    }
  } finally {
    connecting = false;
    connectButton.disabled = false;
    connectLabel.textContent = connected ? "فصل الاتصال" : "وصل الأردوينو";
  }
}

async function disconnectArduino() {
  cancelPlayback();

  try {
    if (writer) {
      writer.releaseLock();
      writer = null;
    }

    if (port) await port.close();
  } catch (error) {
    console.error(error);
  }

  port = null;
  setConnectedState(false);
  setStatus("تم فصل الأردوينو");
}

connectButton.addEventListener("click", () => {
  if (connected) {
    void disconnectArduino();
  } else {
    void connectArduino();
  }
});

melodyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    void playMelody(button.dataset.melody);
  });
});

pianoKeys.forEach((keyElement) => {
  keyElement.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    keyElement.setPointerCapture(event.pointerId);
    playNote(keyElement);
  });

  keyElement.addEventListener("pointerup", stopNote);
  keyElement.addEventListener("pointercancel", stopNote);
  keyElement.addEventListener("lostpointercapture", stopNote);
});

window.addEventListener("keydown", (event) => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

  const keyElement = pianoKeys.find(
    (item) => shortcutCodes[item.dataset.shortcut] === event.code,
  );
  if (!keyElement) return;

  event.preventDefault();
  activeKeyCode = event.code;
  playNote(keyElement);
});

window.addEventListener("keyup", (event) => {
  if (event.code !== activeKeyCode) return;

  activeKeyCode = null;
  stopNote();
});

window.addEventListener("blur", () => {
  activeKeyCode = null;
  cancelPlayback();
});

if ("serial" in navigator) {
  navigator.serial.addEventListener("disconnect", (event) => {
    if (event.target !== port) return;
    writer = null;
    port = null;
    setConnectedState(false);
    setStatus("تم فصل الأردوينو");
    cancelPlayback();
  });
}
