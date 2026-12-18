/* ===== Portfolio AI Assistant — frontend =====
   Self-contained: builds its own DOM, needs only chatbot.css and the /api/chat
   backend. No API keys here — the backend holds them. */
(function () {
  "use strict";

  var CONFIG = {
    endpoint: "/api/chat",
    name: "Mathangi's AI Assistant",
    subtitle: "Answers from her portfolio",
    welcome:
      "Hi! I'm Mathangi's AI Assistant. Ask me anything about her skills, projects, education or experience.",
    suggestions: [
      "What are her skills?",
      "Tell me about her AI Data Analyst project",
      "Is she available for internships?",
      "How can I contact her?",
    ],
    placeholder: "Ask about Mathangi…",
    nudge: "Hi! Ask me anything about Mathangi.",
    maxHistory: 8,
    maxInput: 500,
    timeoutMs: 30000,
  };

  var ICONS = {
    chat:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-8.9 8.4 8.9 8.9 0 0 1-3.6-.8L3 21l1.9-5A8.4 8.4 0 0 1 3.7 11 8.5 8.5 0 0 1 12.2 3a8.4 8.4 0 0 1 8.8 8.5z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" stroke-width="2.4"/></svg>',
    close:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    bot:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="8" width="16" height="11" rx="3.5"/><path d="M12 8V5"/><circle cx="12" cy="4" r="1.2" fill="currentColor"/><circle cx="9" cy="13.2" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="13.2" r="1.1" fill="currentColor" stroke="none"/><path d="M9.5 16.2h5" /><path d="M2 12.5v2M22 12.5v2"/></svg>',
    clear:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 10v6M14 10v6"/></svg>',
    send:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  };

  /* ---------- Safe text formatting (escape first, then allow a tiny subset) ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function inline(s) {
    s = esc(s);
    s = s.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(
      /(https?:\/\/[^\s<]+[^\s<.,;:!?)\]])/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
    );
    s = s.replace(
      /(^|[\s(])([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g,
      '$1<a href="mailto:$2">$2</a>'
    );
    return s;
  }
  function format(text) {
    var out = [], list = [], para = [];
    function flushList() { if (list.length) { out.push("<ul>" + list.join("") + "</ul>"); list = []; } }
    function flushPara() { if (para.length) { out.push("<p>" + para.join("<br>") + "</p>"); para = []; } }
    String(text).replace(/\r/g, "").split("\n").forEach(function (line) {
      var m = line.match(/^\s*[-*•]\s+(.*)$/);
      if (m) { flushPara(); list.push("<li>" + inline(m[1]) + "</li>"); }
      else if (!line.trim()) { flushList(); flushPara(); }
      else { flushList(); para.push(inline(line.trim())); }
    });
    flushList(); flushPara();
    return out.join("");
  }

  /* ---------- Build DOM ---------- */
  var root = document.createElement("div");
  root.className = "mvc-root";
  root.innerHTML =
    '<div class="mvc-nudge" role="status"></div>' +
    '<section class="mvc-window" id="mvc-window" role="dialog" aria-modal="false" aria-label="' + esc(CONFIG.name) + '">' +
      '<header class="mvc-header">' +
        '<div class="mvc-avatar">' + ICONS.bot + "</div>" +
        '<div class="mvc-title"><strong>' + esc(CONFIG.name) + "</strong><span>" + esc(CONFIG.subtitle) + "</span></div>" +
        '<button type="button" class="mvc-hbtn mvc-clear" aria-label="Clear chat" title="Clear chat">' + ICONS.clear + "</button>" +
        '<button type="button" class="mvc-hbtn mvc-min" aria-label="Minimize chat" title="Minimize">' + ICONS.close + "</button>" +
      "</header>" +
      '<div class="mvc-messages" role="log" aria-live="polite" aria-relevant="additions"></div>' +
      '<form class="mvc-form" autocomplete="off">' +
        '<textarea class="mvc-input" rows="1" maxlength="' + CONFIG.maxInput + '" placeholder="' + esc(CONFIG.placeholder) + '" aria-label="Type your question"></textarea>' +
        '<button type="submit" class="mvc-send" aria-label="Send message">' + ICONS.send + "</button>" +
      "</form>" +
      '<div class="mvc-foot">AI-generated answers based on Mathangi\u2019s portfolio.</div>' +
    "</section>" +
    '<button type="button" class="mvc-launcher" aria-label="Open chat with Mathangi\u2019s AI Assistant" aria-expanded="false" aria-controls="mvc-window">' +
      ICONS.chat + ICONS.close +
    "</button>";
  document.body.appendChild(root);

  var $ = function (sel) { return root.querySelector(sel); };
  var launcher = $(".mvc-launcher"), win = $(".mvc-window"), box = $(".mvc-messages"),
      form = $(".mvc-form"), input = $(".mvc-input"), sendBtn = $(".mvc-send"),
      nudge = $(".mvc-nudge"), clearBtn = $(".mvc-clear"), minBtn = $(".mvc-min");
  var launcherIcons = launcher.querySelectorAll("svg");
  launcherIcons[0].classList.add("mvc-ico-chat");
  launcherIcons[1].classList.add("mvc-ico-close");

  nudge.textContent = CONFIG.nudge;

  /* ---------- State ---------- */
  var history = [];     // [{role, content}] real exchanges only
  var busy = false;
  var session = 0;      // bumped on clear so stale replies are ignored
  var controller = null;

  /* ---------- Rendering ---------- */
  function scrollDown() { box.scrollTop = box.scrollHeight; }

  function addRow(role, html, extraClass) {
    var row = document.createElement("div");
    row.className = "mvc-row " + (role === "user" ? "mvc-user" : "mvc-bot");
    if (role !== "user") {
      var mini = document.createElement("div");
      mini.className = "mvc-mini";
      mini.innerHTML = ICONS.bot;
      row.appendChild(mini);
    }
    var bubble = document.createElement("div");
    bubble.className = "mvc-bubble" + (extraClass ? " " + extraClass : "");
    bubble.innerHTML = html;
    row.appendChild(bubble);
    box.appendChild(row);
    scrollDown();
    return row;
  }

  function addTyping() {
    return addRow("bot", '<span class="mvc-typing" role="status" aria-label="Assistant is typing"><i></i><i></i><i></i></span>');
  }

  function showSuggestions() {
    var wrap = document.createElement("div");
    wrap.className = "mvc-suggest";
    CONFIG.suggestions.forEach(function (text) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "mvc-chip";
      b.textContent = text;
      b.addEventListener("click", function () { send(text); });
      wrap.appendChild(b);
    });
    box.appendChild(wrap);
    scrollDown();
  }
  function removeSuggestions() {
    var s = box.querySelector(".mvc-suggest");
    if (s) s.remove();
  }

  function reset() {
    session++;
    if (controller) controller.abort();
    history = [];
    busy = false;
    sendBtn.disabled = false;
    box.innerHTML = "";
    addRow("bot", format(CONFIG.welcome));
    showSuggestions();
  }

  /* ---------- Open / close ---------- */
  function setOpen(open) {
    root.classList.toggle("mvc-open", open);
    launcher.setAttribute("aria-expanded", open ? "true" : "false");
    launcher.setAttribute("aria-label", (open ? "Minimize" : "Open") + " chat with Mathangi\u2019s AI Assistant");
    if (open) {
      hideNudge();
      setTimeout(function () { input.focus({ preventScroll: true }); scrollDown(); }, 200);
    }
  }
  function isOpen() { return root.classList.contains("mvc-open"); }

  function hideNudge() { nudge.classList.remove("mvc-show"); }
  function maybeShowNudge() {
    try { if (sessionStorage.getItem("mvc-nudged")) return; sessionStorage.setItem("mvc-nudged", "1"); } catch (e) {}
    setTimeout(function () { if (!isOpen()) nudge.classList.add("mvc-show"); }, 3500);
    setTimeout(hideNudge, 11000);
  }

  /* ---------- Networking ---------- */
  function friendlyError(status) {
    if (status === 429) return "I'm getting a lot of questions right now. Please wait a moment and try again.";
    if (status === 503) return "The assistant isn't set up yet. Please use the Contact page to reach Mathangi directly.";
    return "Sorry, I couldn't get an answer just now. Please try again, or use the Contact page to reach Mathangi directly.";
  }

  function send(text) {
    text = (text || "").trim();
    if (!text || busy) return;
    busy = true;
    sendBtn.disabled = true;
    removeSuggestions();
    addRow("user", esc(text).replace(/\n/g, "<br>"));
    history.push({ role: "user", content: text });
    input.value = "";
    autosize();

    var mySession = session;
    var typing = addTyping();
    controller = new AbortController();
    var timeout = setTimeout(function () { controller.abort(); }, CONFIG.timeoutMs);

    fetch(CONFIG.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-CONFIG.maxHistory) }),
      signal: controller.signal,
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!res.ok || !data.reply) { var e = new Error("http"); e.status = res.status; throw e; }
          return data.reply;
        });
      })
      .then(function (reply) {
        if (mySession !== session) return;
        typing.remove();
        history.push({ role: "assistant", content: reply });
        addRow("bot", format(reply));
      })
      .catch(function (err) {
        if (mySession !== session) return;
        typing.remove();
        history.pop(); // drop the unanswered question so history stays valid
        addRow("bot", esc(friendlyError(err && err.status)), "mvc-error");
      })
      .then(function () {
        clearTimeout(timeout);
        if (mySession !== session) return;
        busy = false;
        sendBtn.disabled = false;
        if (isOpen()) input.focus({ preventScroll: true });
      });
  }

  /* ---------- Input behaviour ---------- */
  function autosize() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 96) + "px";
  }
  input.addEventListener("input", autosize);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : send(input.value); }
  });
  form.addEventListener("submit", function (e) { e.preventDefault(); send(input.value); });

  launcher.addEventListener("click", function () { setOpen(!isOpen()); });
  minBtn.addEventListener("click", function () { setOpen(false); launcher.focus(); });
  clearBtn.addEventListener("click", function () { reset(); input.focus({ preventScroll: true }); });
  nudge.addEventListener("click", function () { setOpen(true); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isOpen()) { setOpen(false); launcher.focus(); }
  });

  /* ---------- Init ---------- */
  reset();
  maybeShowNudge();
})();
