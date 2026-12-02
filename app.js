const $ = (id) => document.getElementById(id);
const form = $("chatForm");
const input = $("messageInput");
const messagesEl = $("messages");
const welcome = $("welcome");
const sendBtn = $("sendBtn");
const historyList = $("historyList");
const toastEl = $("toast");

let messages = [];
let chats = JSON.parse(localStorage.getItem("nova-chats") || "[]");
let deferredInstallPrompt = null;

function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  setTimeout(() => toastEl.classList.remove("show"), 2400);
}
function saveChats() {
  localStorage.setItem("nova-chats", JSON.stringify(chats.slice(0, 15)));
  renderHistory();
}
function renderHistory() {
  historyList.innerHTML = "";
  if (!chats.length) {
    historyList.innerHTML = '<p class="empty-history">Your recent chats will appear here.</p>';
    return;
  }
  chats.forEach((chat, index) => {
    const button = document.createElement("button");
    button.className = "history-item";
    button.textContent = chat.title;
    button.title = chat.title;
    button.addEventListener("click", () => {
      messages = chat.messages || [];
      renderMessages();
      $("sidebar").classList.remove("open");
    });
    historyList.appendChild(button);
  });
}
function addMessage(role, content) {
  messages.push({ role, content });
  renderMessages();
}
function renderMessages() {
  welcome.hidden = messages.length > 0;
  messagesEl.innerHTML = "";
  messages.forEach((message) => {
    const row = document.createElement("div");
    row.className = `message ${message.role}`;
    const who = document.createElement("div");
    who.className = "who";
    who.textContent = message.role === "assistant" ? "✦" : "Y";
    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.textContent = message.content;
    row.append(who, bubble);
    if (message.role === "assistant") {
      const actions = document.createElement("div");
      actions.className = "message-actions";
      const copy = document.createElement("button");
      copy.className = "copy-btn";
      copy.textContent = "Copy response";
      copy.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(message.content); toast("Copied."); }
        catch { toast("Copy isn't available in this browser."); }
      });
      actions.appendChild(copy);
      bubble.appendChild(actions);
    }
    messagesEl.appendChild(row);
  });
  window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
}
function saveCurrentChat() {
  if (!messages.length) return;
  const title = (messages.find(m => m.role === "user")?.content || "New chat").slice(0, 42);
  chats = [{ title, messages: [...messages] }, ...chats.filter(c => c.title !== title)];
  saveChats();
}
async function sendMessage(text) {
  const content = text.trim();
  if (!content || sendBtn.disabled) return;
  addMessage("user", content);
  input.value = "";
  input.style.height = "auto";
  sendBtn.disabled = true;
  const typing = document.createElement("div");
  typing.className = "typing";
  typing.textContent = "NOVA is thinking…";
  messagesEl.appendChild(typing);
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: messages.slice(-20) })
    });
    const data = await response.json();
    typing.remove();
    if (!response.ok) throw new Error(data.error || "Something went wrong.");
    addMessage("assistant", data.reply);
    saveCurrentChat();
  } catch (error) {
    typing.remove();
    addMessage("assistant", `Sorry — ${error.message}`);
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
}
form.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(input.value);
});
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});
input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 140)}px`;
});
document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt));
});
$("newChat").addEventListener("click", () => {
  saveCurrentChat();
  messages = [];
  renderMessages();
  $("sidebar").classList.remove("open");
  input.focus();
});
$("menuBtn").addEventListener("click", () => $("sidebar").classList.toggle("open"));
$("themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("light");
  localStorage.setItem("nova-theme", document.body.classList.contains("light") ? "light" : "dark");
});
if (localStorage.getItem("nova-theme") === "light") document.body.classList.add("light");
renderHistory();

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  $("installBtn").hidden = false;
});
$("installBtn").addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  $("installBtn").hidden = true;
});
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}