import RFB from "./novnc-1.6.0.js";

const element = (id) => document.getElementById(id);
const screen = element("screen");
const message = element("message");
const retry = element("retry");
const cancel = element("cancel");
const id = location.pathname.split("/").pop();
const modes = { fast: [3, 6], balanced: [6, 2], sharp: [9, 1] };
const labels = {
  offline: ["İstemciye ulaşılamadı", "Ajan bağlantısı hazır olduğunda yeniden deneyin."],
  no_desktop: [
    "Masaüstü açık değil",
    "Kullanıcı Pardus’ta oturum açtıktan ve ekran kilidini kaldırdıktan sonra yeniden deneyin.",
  ],
  busy: ["İstemci meşgul", "Bu cihazda başka bir paylaşım veya bekleyen bağlantı isteği var."],
  reject: ["İstek reddedildi", "Kullanıcı ekran paylaşımına izin vermedi."],
  timeout: ["İstek zaman aşımına uğradı", "Kullanıcı 30 saniye içinde yanıt vermedi."],
  unavailable: [
    "Paylaşım başlatılamadı",
    "İstemcinin masaüstü oturumunu kontrol edip yeniden deneyin.",
  ],
  expired: ["Oturum süresi doldu", "Devam etmek için kullanıcıdan yeniden izin isteyin."],
  login: [
    "Oturum doğrulanamadı",
    "Panelde yeniden oturum açın ve yönetici yetkinizi kontrol edin.",
  ],
  lost: [
    "Bağlantı kesildi",
    "İstemciyle iletişim kesildi. Yeni bağlantı için tekrar izin gerekir.",
  ],
  ended: ["Paylaşım sona erdi", "Yeni bir bağlantı için kullanıcıdan tekrar izin isteyin."],
};
let current;
let countdown;
let timeout;
let quality = "balanced";
let fit = true;

function tell(type, extra = {}) {
  if (parent !== window)
    parent.postMessage({ from: "pmys-desktop", type, ...extra }, location.origin);
}

function stage(step, title, detail) {
  clearInterval(countdown);
  message.dataset.step = step;
  message.hidden = false;
  screen.hidden = true;
  element("heading").textContent = title;
  element("status").textContent = detail;
  element("ring").style.strokeDashoffset = "";
  retry.hidden = step !== "end" && step !== "error";
  cancel.hidden = !retry.hidden;
  tell("compact");
}

function startTimer(session, reason, delay) {
  clearTimeout(timeout);
  timeout = setTimeout(() => finish(session, reason), delay);
}

function awaitPermission(session) {
  startTimer(session, "timeout", 38000);
  stage(
    "pending",
    "Kullanıcı onayı bekleniyor",
    "Ekran paylaşımı için istemciye izin isteği gönderildi.",
  );
  const deadline = Date.now() + 30000;
  const update = () => {
    const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    element("count").textContent = left;
    element("ring").style.strokeDashoffset = String(30 - left);
    if (!left) clearInterval(countdown);
  };
  update();
  countdown = setInterval(update, 250);
}

function closeSession() {
  const last = current;
  current = null;
  clearTimeout(timeout);
  clearInterval(countdown);
  if (!last) return;
  last.observer?.disconnect();
  if (last.viewer && last.socket.readyState === WebSocket.OPEN) last.viewer.disconnect();
  if (last.socket.readyState < WebSocket.CLOSING) last.socket.close();
  screen.replaceChildren();
}

function finish(session, reason) {
  if (session !== current) return;
  closeSession();
  const info = labels[reason] || labels.unavailable;
  stage(["ended", "expired", "no_desktop", "reject"].includes(reason) ? "end" : "error", ...info);
  retry.hidden = reason === "login";
  if (reason === "login") {
    cancel.hidden = false;
    cancel.textContent = "Kapat";
  }
}

function applyDisplay(viewer) {
  const [level, compression] = modes[quality];
  viewer.qualityLevel = level;
  viewer.compressionLevel = compression;
  viewer.scaleViewport = fit;
  const pan = !fit && matchMedia("(pointer: coarse)").matches;
  viewer.clipViewport = pan;
  viewer.dragViewport = pan;
}

function showDesktop(session, readOnly) {
  startTimer(session, "lost", 15000);
  clearInterval(countdown);
  const socket = session.socket;
  screen.hidden = false;
  message.hidden = true;
  session.readOnly = readOnly;
  try {
    socket.send("start");
    const viewer = (session.viewer = new RFB(screen, socket, { shared: false }));
    viewer.viewOnly = readOnly;
    viewer.background = "#111827";
    viewer.resizeSession = false;
    applyDisplay(viewer);
    viewer.addEventListener("connect", () => {
      if (session !== current) return;
      clearTimeout(timeout);
      session.active = true;
      tell("connected", { readOnly, quality, fit });
      const canvas = screen.querySelector("canvas");
      if (canvas) {
        const update = () => tell("size", { width: canvas.width, height: canvas.height });
        session.observer = new MutationObserver(update);
        session.observer.observe(canvas, {
          attributes: true,
          attributeFilter: ["width", "height"],
        });
        update();
      }
      viewer.focus();
    });
    viewer.addEventListener("disconnect", () => {
      setTimeout(() => finish(session, session.reason || (session.active ? "ended" : "lost")), 0);
    });
  } catch {
    finish(session, "unavailable");
  }
}

function begin() {
  closeSession();
  stage("loading", "Bağlanılıyor", "İstemcinin bağlantısı kontrol ediliyor.");
  const csrf = document.cookie
    .split("; ")
    .find((s) => s.startsWith("pmys_csrf="))
    ?.slice(10);
  if (!csrf) return finish(null, "login");
  const url = new URL("/api/vnc/view/" + id, location.origin);
  url.protocol = location.protocol === "https:" ? "wss:" : "ws:";
  const socket = new WebSocket(url);
  const session = (current = { socket });
  socket.binaryType = "arraybuffer";
  startTimer(session, "offline", 20000);
  socket.addEventListener("open", () => {
    if (session === current) socket.send(decodeURIComponent(csrf));
  });
  socket.addEventListener("close", (event) => {
    if (session !== current) return;
    const reasons = { 4003: "login", 4008: "expired", 1008: "login", 1006: "lost", 1011: "lost" };
    session.reason = reasons[event.code] || (session.active ? "ended" : "lost");
    setTimeout(() => finish(session, session.reason), 0);
  });
  socket.onmessage = ({ data }) => {
    if (session !== current) return;
    if (data === "pending") return awaitPermission(session);
    if (data === "ready" || data === "view_only") return showDesktop(session, data === "view_only");
    finish(session, data);
  };
}

window.addEventListener("message", (event) => {
  if (
    event.origin !== location.origin ||
    event.source !== parent ||
    event.data?.from !== "pmys-console"
  )
    return;
  const { type, value } = event.data;
  if (type === "theme") document.documentElement.classList.toggle("dark", value === "dark");
  if (type === "close") return closeSession();
  if (!current?.active) return;
  const viewer = current.viewer;
  if (type === "quality" && Object.hasOwn(modes, value)) quality = value;
  else if (type === "fit" && typeof value === "boolean") fit = value;
  else if (type === "observe" && !current.readOnly && typeof value === "boolean")
    viewer.viewOnly = value;
  else return;
  applyDisplay(viewer);
  viewer.focus();
});
retry.addEventListener("click", begin);
cancel.addEventListener("click", () => {
  closeSession();
  tell("cancel");
});
window.addEventListener("pagehide", closeSession);
tell("loaded");
begin();
