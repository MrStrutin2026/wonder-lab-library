// Child-friendly iPad Read Aloud powered by Web Speech API (speechSynthesis)

let currentSpeakingId = null;
let statusListener = null;

export function onSpeechChange(callback) {
  statusListener = callback;
}

function notify(id) {
  currentSpeakingId = id;
  if (typeof statusListener === 'function') {
    statusListener(id);
  }
}

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking() {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
  notify(null);
}

export function speakText(text, itemId = null) {
  if (!isSpeechSupported()) return;

  if (itemId && currentSpeakingId === itemId) {
    stopSpeaking();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.92;
  utterance.pitch = 1.04;

  // Prefer a clear, natural English voice on iPadOS/macOS when available
  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((v) => /samantha|ava|karen|allison|google us english/i.test(v.name)) ||
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
  if (preferred) {
    utterance.voice = preferred;
  }

  utterance.onstart = () => notify(itemId || '__active__');
  utterance.onend = () => notify(null);
  utterance.onerror = () => notify(null);

  window.speechSynthesis.speak(utterance);
}

export function buildItemAnnouncement(item) {
  const parts = [item.name, item.category];
  if (item.status === 'out_of_stock') {
    parts.push(
      item.comingSoonNote
        ? `Out of stock right now. ${item.comingSoonNote}`
        : 'Out of stock right now. Coming back soon!'
    );
  } else if (item.rareOrDonated || item.status === 'low_supply') {
    parts.push('Low supply item. Only a few left, limit one.');
  } else {
    parts.push('In stock.');
  }
  if (item.teacherHelp) {
    parts.push('Ask a teacher to help you use this tool.');
  }
  if (item.description) {
    parts.push(item.description);
  }
  return parts.join('. ');
}
