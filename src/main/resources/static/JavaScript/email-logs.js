let emailData = null;
let isReading = false;
let recognition = null;
let isSpeaking = false;

/* ---------------- GET ID FROM URL ---------------- */

const params = new URLSearchParams(window.location.search);
const id = params.get("id");

if (!id) {
  alert("Email ID missing in URL");
}

/* ---------------- FETCH EMAIL ---------------- */

fetch(`/api/emails/${id}`)
  .then(res => res.json())
  .then(data => {
    emailData = data;
    renderEmail();
  })
  .catch(err => console.error("Fetch error:", err));

/* ---------------- RENDER EMAIL ---------------- */

function renderEmail() {
  document.getElementById("id").textContent = emailData.id ?? "N/A";
  document.getElementById("name").textContent = emailData.name ?? "N/A";
  document.getElementById("email").textContent = emailData.reciepient ?? "N/A";
  document.getElementById("subject").textContent = emailData.subject ?? "N/A";
  document.getElementById("body").textContent = stripHTML(emailData.body) ?? "N/A";
  document.getElementById("sentAt").textContent = formatTime(emailData.sentAt);
}

/* ---------------- INIT VOICE SYSTEM ---------------- */

document.addEventListener("click", () => {
  if (!recognition) {
    startListening();
    speak("Voice control activated. Say read email, home, or email logs.");
  }
});

/* ---------------- SPEECH RECOGNITION ---------------- */

function startListening() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Speech recognition not supported");
    return;
  }

  recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.continuous = true;
  recognition.interimResults = false;

  recognition.onresult = (event) => {
    if (isSpeaking) return; // HARD BLOCK

    const command =
      event.results[event.results.length - 1][0].transcript
        .toLowerCase()
        .trim();

    console.log("Heard:", command);
    handleCommand(command);
  };

  recognition.onerror = (e) => {
    console.error("Recognition error:", e);
  };

  recognition.onend = () => {
    if (!isSpeaking) {
      recognition.start(); // auto-restart listening
    }
  };

  recognition.start();
}

/* ---------------- COMMAND HANDLER ---------------- */

function handleCommand(command) {

  if (command.includes("read")) {
    if (!isReading && emailData) {
      isReading = true;
      readEmailForBlindUser();
    }
    return;
  }

  if (command.includes("home")) {
    redirectHome();
    return;
  }

  if (
    command.includes("email") &&
    (command.includes("log") || command.includes("inbox"))
  ) {
    redirectToEmailLogs();
    return;
  }
}

/* ---------------- READ EMAIL ---------------- */

function readEmailForBlindUser() {
  const cleanBody = htmlToSpeechText(emailData.body);

  const text = `
    Reading email number ${emailData.id}.
    Sender name ${emailData.name}.
    Recipient email ${normalizeEmail(emailData.reciepient)}.
    Subject ${emailData.subject}.
    Body ${cleanBody}.
    Sent at ${formatTime(emailData.sentAt)}.
  `;

  speak(text, () => {
    isReading = false;
  });
}

/* ---------------- REDIRECTS ---------------- */

function redirectHome() {
  speak("Redirecting to home.", () => {
    window.location.href = "/form";
  });
}

function redirectToEmailLogs() {
  speak("Redirecting to email logs.", () => {
    window.location.href = "/email-logs";
  });
}

/* ---------------- SPEAK (CRITICAL FIX) ---------------- */

function speak(text, onEnd) {
  isSpeaking = true;

  if (recognition) recognition.stop(); // STOP LISTENING

  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.pitch = 1;

  utterance.onend = () => {
    isSpeaking = false;

    if (recognition) recognition.start(); // RESUME LISTENING
    if (onEnd) onEnd();
  };

  speechSynthesis.speak(utterance);
}

/* ---------------- TEXT SANITIZATION ---------------- */

function stripHTML(html) {
  if (!html) return "";
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.textContent || div.innerText || "";
}

function htmlToSpeechText(html) {
  if (!html) return "";
  return stripHTML(html.replace(/<br\s*\/?>/gi, ". "));
}

/* ---------------- HELPERS ---------------- */

function normalizeEmail(email) {
  if (!email) return "email not available";
  return email.replace("@", " at ").replace(/\./g, " dot ");
}

function formatTime(ts) {
  if (!ts) return "unknown time";
  const d = new Date(ts);
  let h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}