
// =======================
// ELEMENT REFERENCES
// =======================
const recipientInput = document.getElementById("recipient");
const subjectInput = document.getElementById("subject");
const bodyInput = document.getElementById("body");
const form = document.getElementById("form");
const nameInput = document.getElementById("name");

// =======================
// MODE & STATE
// =======================
const MODE = {
  COMMAND: "COMMAND",
  DICTATE: "DICTATE",
};
let lastFinalTranscript = "";
let currentMode = MODE.COMMAND;
let activeField = null;

// =======================
// AUDIO (BEEPS)
// =======================
const beepOn = new Audio("./audio/beep2.mp3"); // listening start
const beepDictate = new Audio("./audio/beep.mp3"); // dictation feedback

beepOn.preload = "auto";
beepDictate.preload = "auto";

// =======================
// SPEECH STATE FLAGS
// =======================
let shouldListen = true;
let isSpeaking = false;

// =======================
// LOG THE SPEECH
// =======================
function logRecognitionState({ transcript = "", isFinal = false } = {}) {
  console.group("🎤 VOICE DEBUG");
  console.log("Mode:", currentMode);
  console.log("Should Listen:", shouldListen);
  console.log("Is Speaking:", isSpeaking);

  if (transcript) {
    console.log("Transcript:", transcript);
    console.log("Result Type:", isFinal ? "FINAL" : "INTERIM");
  }

  console.groupEnd();
}

// =======================
// SPEECH RECOGNITION SETUP
// =======================
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SpeechRecognition) {
  alert("Speech Recognition not supported");
}

const recognition = new SpeechRecognition();
recognition.lang = "en-US";
recognition.continuous = true;
recognition.interimResults = true; // CRITICAL FIX

// =======================
// SAFE START WRAPPER
// =======================
function safeStartRecognition() {
  try {
    recognition.start();
  } catch (e) {
    // ignored intentionally
  }
}

// =======================
// UTILITY FUNCTIONS
// =======================
function focusField(field) {
  activeField = field;
  field.focus();
}

function removeSpacesFromRecipient() {
  recipientInput.value = recipientInput.value.replace(/\s+/g, "");
}

function deleteLastWord(text) {
  return text.replace(/\s*\S+\s*$/, "");
}

function deleteLastLine(text) {
  if (!text) return text;

  const lastDotIndex = text.lastIndexOf(".");
  const lastNewLineIndex = text.lastIndexOf("\n");

  // If newline occurs after dot, remove from newline
  if (lastNewLineIndex > lastDotIndex) {
    return text.substring(0, lastNewLineIndex).trim();
  }

  // If dot exists, keep the dot and remove after it
  if (lastDotIndex !== -1) {
    return text.substring(0, lastDotIndex + 1).trim();
  }

  // No dot or newline → clear everything
  return "";
}

// =======================
// SPEECH SYNTHESIS (TTS)
// =======================
function speakText(text,onEnd) {
  shouldListen = false;
  recognition.stop();
  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.6;

  utterance.onstart = () => {
    isSpeaking = true;
  };

  utterance.onend = () => {
    isSpeaking = false;
    shouldListen = true;

    setTimeout(() => {
      safeStartRecognition();
    }, 400);
  };

  if (onEnd) {
     utterance.onend = onEnd;
   }
  speechSynthesis.speak(utterance);
}

// =======================
// SPELL RECIPIENT
// =======================
function readRecipientCharacterByCharacter() {
  const value = recipientInput.value.trim();
  if (!value) {
    speakText("Recipient field is empty");
    return;
  }

  const charMap = {
    "@": "at",
    ".": "dot",
    _: "underscore",
    "-": "dash",
  };

  let index = 0;
  shouldListen = false;
  recognition.stop();
  speechSynthesis.cancel();

  function speakNext() {
    if (index >= value.length) {
      shouldListen = true;
      setTimeout(safeStartRecognition, 300);
      return;
    }

    const char = charMap[value[index]] || value[index];
    const u = new SpeechSynthesisUtterance(char);
    u.rate = 0.8;

    u.onend = () => {
      index++;
      setTimeout(speakNext, 150);
    };

    speechSynthesis.speak(u);
  }

  speakNext();
}

// =======================
// SEND EMAIL
// =======================
function sendEmail() {
  if (currentMode !== MODE.COMMAND) {
    speakText("Please switch to command mode");
    return;
  }
  
  if (!nameInput.value.trim()) {
     speakText("Name field is empty");
     return;
   }

  if (!recipientInput.value.trim()) {
    speakText("Recipient field is empty");
    return;
  }

  if (!subjectInput.value.trim()) {
    speakText("Subject field is empty");
    return;
  }

  if (!bodyInput.value.trim()) {
    speakText("Body field is empty");
    return;
  }
  let subject = subjectInput.value;
  let body = bodyInput.value;

  // Replace ALL newlines
  subject = subject.replace(/\n/g, "\\n");
  body = body.replace(/\n/g, "<br>");

  // Optional: put back into inputs
  subjectInput.value = subject;
  bodyInput.value = body;

  form.submit();
  speakText("Sending Email");
}

// =======================
// COMMAND HANDLER
// =======================
function handleCommand(command) {
  if (command.includes("change mode")||command.includes("change mod")) {
    currentMode = currentMode === MODE.COMMAND ? MODE.DICTATE : MODE.COMMAND;
    speakText(`Mode changed to ${currentMode.toLowerCase()}`);
    return true;
  }

  if (command === "send email") {
    sendEmail();
    return true;
  }

  if (command.includes("email logs") || command.includes("email inbox")) {
    speakText("Redirecting To Email Logs",()=>{
		    window.location.href = "/email-logs";
	});
  }
  
  if (command.includes("spell recipient")) {
    readRecipientCharacterByCharacter();
    return true;
  }

  if (currentMode !== MODE.COMMAND) return false;

  if (command.includes("select recipient")) {
    focusField(recipientInput);
    speakText("Recipient selected");
    return true;
  }

  if (command.includes("select subject")) {
    focusField(subjectInput);
    speakText("Subject selected");
    return true;
  }

  if (command.includes("select body")) {
    focusField(bodyInput);
    speakText("Body selected");
    return true;
  }

  if (command.includes("read recipient")) {
    speakText(recipientInput.value);
    return true;
  }
  if (command.includes("read body")) {
    speakText(bodyInput.value);
    return true;
  }

  if (command.includes("read subject")) {
    speakText(subjectInput.value);
    return true;
  }

  if (command.includes("confirm recipient")) {
    removeSpacesFromRecipient();
    speakText("Recipient confirmed");
    return true;
  }

  if (command.includes("delete recipient")) {
    recipientInput.value = "";
    speakText("recipient cleared");
    return;
  }
  if (command.includes("delete subject")) {
    subjectInput.value = "";
    speakText("subject cleared");
    return;
  }
  if (command.includes("delete body")) {
    bodyInput.value = "";
    speakText("body cleared");
    return;
  }

  if (command.includes("select name")) {
     focusField(nameInput);
     speakText("Name selected");
     return true;
   }

   if (command.includes("delete name")) {
     nameInput.value = "";
     speakText("name cleared");
     return true;
   }

   if (command.includes("read name")) {
     speakText(nameInput.value);
     return true;
   }
  
  if (activeField === subjectInput || activeField === bodyInput || activeField ===nameInput) {
    if (command.includes("delete last word")) {
      activeField.value = deleteLastWord(activeField.value);
      speakText("Last word deleted");
      return true;
    }

    if (command.includes("delete last line")) {
      activeField.value = deleteLastLine(activeField.value);
      speakText("Last line deleted");
      return true;
    }

    if (command.includes("line break")) {
      activeField.value += "\n";
      speakText("New line");
      return true;
    }

    if (command.includes("end line")||command.includes("and line")) {
      activeField.value += ".";
      speakText("Sentence ended");
      return true;
    }
  }

  return false;
}

// =======================
// DICTATION HANDLER
// =======================
function handleDictation(text) {
  if (currentMode !== MODE.DICTATE || !activeField) return;

  activeField.value +=
    (activeField.value.endsWith(" ") || activeField.value === "" ? "" : " ") +
    text;
  beepDictate.play().catch(() => {});
}

// =======================
// SPEECH EVENTS
// =======================
recognition.onstart = () => {
  beepOn.currentTime = 0;
  beepOn.play().catch(() => {});
};

recognition.onresult = (event) => {
  const result = event.results[event.results.length - 1];

  // Ignore interim results completely
  if (!result.isFinal) return;

  const transcript = result[0].transcript.trim().toLowerCase();

  // Prevent duplicate logging
  // if (transcript === lastFinalTranscript) return;
  lastFinalTranscript = transcript;

  console.log("🎤 FINAL RESULT");
  console.log("Mode:", currentMode);
  console.log("Transcript:", transcript);

  const isCommand = handleCommand(transcript);

  if (!isCommand) {
    handleDictation(transcript);
  }
};

recognition.onerror = () => {
  if (shouldListen) {
    setTimeout(safeStartRecognition, 800);
  }
};

recognition.onend = () => {
  if (shouldListen) {
    setTimeout(safeStartRecognition, 500);
  }
};

// =======================
// START AFTER USER INTERACTION
// =======================
document.body.addEventListener(
  "click",
  () => {
    safeStartRecognition();
  },
  { once: true },
);
