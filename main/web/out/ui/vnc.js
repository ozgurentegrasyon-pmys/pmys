import { loadDeviceInventory } from "./cihazlar.js";

function validId(value) {
  return typeof value === "string" && value.trim() && value !== "." && value !== "..";
}

async function connection(deviceId, uuid, signal) {
  const response = await fetch("/api/vnc/gateway", { signal, cache: "no-store" });
  if (response.status === 403) return { error: "Uzak masaüstü için yetkiniz yok." };
  if (!response.ok) throw new Error();
  const { url, builtin } = await response.json();
  if (!url) {
    if (builtin !== true) return { error: "Güvenli VNC ağ geçidi yapılandırılmamış." };
    if (!validId(deviceId)) return { error: "İstemcinin panel kaydı bulunamadı." };
    return { builtin: true, src: "/api/vnc/console/" + encodeURIComponent(deviceId) };
  }
  const base = new URL(url);
  if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash) {
    throw new Error();
  }
  if (!uuid && validId(deviceId)) {
    const inventory = await loadDeviceInventory("ai", { signal });
    const item = inventory.devices.find((row) => row.device.id === deviceId);
    if (item?.enabled) uuid = item.record?.uuid;
  }
  if (!validId(uuid)) return { error: "İstemcinin ağ geçidi kaydı bulunamadı." };
  base.pathname = base.pathname.replace(/\/$/, "") + "/session/" + encodeURIComponent(uuid);
  return { src: base.href };
}

const paths = {
  monitor: "M5 3h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M8 21h8m-4-4v4",
  fit: "M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M7 8h10v8H7z",
  expand: "M3 9V3h6M3 3l7 7m11 5v6h-6m6 0-7-7",
  shrink: "M10 4v6H4m6 0L3 3m11 17v-6h6m-6 0 7 7",
  eye: "M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  control: "m4 3 6 17 3-7 7-3L4 3Zm9 10 7 7",
  close: "m6 6 12 12M6 18 18 6",
  time: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2",
  quality: "M4 19v-3m5 3v-7m5 7V8m5 11V4",
};

export function createVncDialog(React) {
  const h = React.createElement;
  function icon(name) {
    return h(
      "svg",
      {
        viewBox: "0 0 24 24",
        width: 17,
        height: 17,
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
      },
      h("path", { d: paths[name] }),
    );
  }
  function Remaining({ since }) {
    const [left, setLeft] = React.useState(900);
    React.useEffect(() => {
      const update = () => setLeft(Math.max(0, 900 - Math.floor((Date.now() - since) / 1000)));
      update();
      const interval = setInterval(update, 1000);
      return () => clearInterval(interval);
    }, [since]);
    const time = [Math.floor(left / 60), left % 60]
      .map((n) => String(n).padStart(2, "0"))
      .join(":");
    return h(
      "span",
      {
        className: "pm-vnc-time",
        title: "Kalan süre",
        "aria-label": "Kalan süre " + time,
        "data-ending": left <= 60,
      },
      icon("time"),
      time,
    );
  }

  return function VncDialog({ deviceId, uuid, name, onClose }) {
    const modal = React.useRef(null);
    const stage = React.useRef(null);
    const frame = React.useRef(null);
    const dismiss = React.useRef(onClose);
    dismiss.current = onClose;
    const [session, setSession] = React.useState(null);
    const [active, setActive] = React.useState(null);
    const [size, setSize] = React.useState("");
    const [fullscreen, setFullscreen] = React.useState(false);
    const [wide, setWide] = React.useState(false);

    function send(type, value) {
      frame.current?.contentWindow?.postMessage(
        { from: "pmys-console", type, value },
        location.origin,
      );
    }
    function close() {
      if (session?.builtin) send("close");
      dismiss.current();
    }
    async function toggleFullscreen() {
      if (document.fullscreenElement === stage.current) {
        await document.exitFullscreen().catch(() => {});
      } else if (document.fullscreenEnabled && stage.current.requestFullscreen) {
        try {
          await stage.current.requestFullscreen();
        } catch {
          setWide((value) => !value);
        }
      } else {
        setWide((value) => !value);
      }
    }

    React.useLayoutEffect(() => {
      const dialog = modal.current;
      dialog.showModal();
      const changed = () => setFullscreen(document.fullscreenElement === stage.current);
      document.addEventListener("fullscreenchange", changed);
      return () => {
        document.removeEventListener("fullscreenchange", changed);
        dialog.close();
      };
    }, []);
    React.useEffect(() => {
      const controller = new AbortController();
      const { signal } = controller;
      setSession(null);
      setActive(null);
      const timer = setTimeout(() => {
        controller.abort();
        setSession({ error: "Ağ geçidi zamanında yanıt vermedi." });
      }, 15000);
      connection(deviceId, uuid, signal)
        .catch(() => ({ error: "VNC ağ geçidi adresi alınamadı." }))
        .then((result) => {
          clearTimeout(timer);
          if (!signal.aborted) setSession(result);
        });
      return () => {
        clearTimeout(timer);
        controller.abort();
      };
    }, [deviceId, uuid]);

    React.useLayoutEffect(() => {
      if (!session?.builtin) return;
      const theme = () =>
        send("theme", document.documentElement.classList.contains("dark") ? "dark" : "light");
      const observer = new MutationObserver(theme);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      function receive(event) {
        const data = event.data;
        if (
          event.origin !== location.origin ||
          !frame.current ||
          event.source !== frame.current.contentWindow ||
          data?.from !== "pmys-desktop"
        )
          return;
        if (data.type === "loaded") theme();
        if (data.type === "cancel") dismiss.current();
        if (data.type === "compact") {
          setActive(null);
          setSize("");
          setWide(false);
          if (document.fullscreenElement === stage.current)
            document.exitFullscreen().catch(() => {});
        }
        if (data.type === "connected") {
          setActive({
            locked: !!data.readOnly,
            observe: !!data.readOnly,
            quality: data.quality,
            fit: data.fit,
            since: Date.now(),
          });
        }
        if (data.type === "size" && data.width > 0 && data.height > 0)
          setSize(data.width + " × " + data.height);
      }
      window.addEventListener("message", receive);
      return () => {
        observer.disconnect();
        window.removeEventListener("message", receive);
      };
    }, [session]);

    function adjust(type, value) {
      if (!active || (type === "observe" && active.locked)) return;
      send(type, value);
      setActive({ ...active, [type]: value });
    }
    const full = wide || fullscreen;
    const large = active || (session?.src && !session.builtin);
    const permission = active?.observe ? "Yalnızca izleme" : "Tam denetim";
    const change = active?.locked
      ? "Kullanıcı yalnızca izleme izni verdi"
      : active?.observe
        ? "Denetime dön"
        : "Yalnızca izlemeye geç";
    const fitLabel = active?.fit ? "Gerçek boyutta göster" : "Ekrana sığdır";
    const fullLabel = full ? "Tam ekrandan çık" : "Tam ekran";
    const action = (label, children, click, rest = {}) =>
      h(
        "button",
        {
          type: "button",
          "aria-label": label,
          title: label,
          onClick: click,
          ...rest,
        },
        children,
      );
    return h(
      "dialog",
      {
        className: "pm-vnc-dialog",
        ref: modal,
        "aria-labelledby": "pm-vnc-title",
        "data-size": wide ? "wide" : large ? "large" : "small",
        onCancel: (event) => {
          event.preventDefault();
          if (full) toggleFullscreen();
          else close();
        },
      },
      h("link", { rel: "stylesheet", href: new URL("./vnc.css", import.meta.url).href }),
      h(
        "div",
        { ref: stage, className: "pm-vnc-stage" },
        h(
          "header",
          { className: "pm-vnc-bar" },
          h(
            "div",
            { className: "pm-vnc-name" },
            h("span", { className: "pm-vnc-monitor" }, icon("monitor")),
            h("h2", { id: "pm-vnc-title", title: name }, name || "Uzak masaüstü"),
            active &&
              h("span", { className: "pm-vnc-live", title: "Bağlandı", "aria-label": "Bağlandı" }),
            active && size && h("span", { className: "pm-vnc-resolution" }, size),
          ),
          active &&
            h(
              "div",
              { className: "pm-vnc-options" },
              h(Remaining, { since: active.since }),
              action(
                change,
                h(
                  React.Fragment,
                  null,
                  icon(active.observe ? "eye" : "control"),
                  h("span", null, permission),
                ),
                () => adjust("observe", !active.observe),
                {
                  className: "pm-vnc-mode",
                  disabled: active.locked,
                  "aria-pressed": active.observe,
                  "data-locked": active.observe,
                },
              ),
              h(
                "label",
                { className: "pm-vnc-quality", title: "Görüntü kalitesi" },
                icon("quality"),
                h(
                  "select",
                  {
                    "aria-label": "Görüntü kalitesi",
                    value: active.quality,
                    onChange: (event) => adjust("quality", event.target.value),
                  },
                  h("option", { value: "fast" }, "Hızlı"),
                  h("option", { value: "balanced" }, "Dengeli"),
                  h("option", { value: "sharp" }, "Yüksek kalite"),
                ),
              ),
              action(fitLabel, active.fit ? "1:1" : icon("fit"), () => adjust("fit", !active.fit), {
                "aria-pressed": !active.fit,
              }),
            ),
          h(
            "div",
            { className: "pm-vnc-end" },
            large &&
              action(fullLabel, icon(full ? "shrink" : "expand"), toggleFullscreen, {
                "aria-pressed": full,
              }),
            action("Kapat", icon("close"), close, {
              className: "pm-vnc-close",
              title: active ? "Bağlantıyı kes" : "Kapat",
            }),
          ),
        ),
        session?.src
          ? h("iframe", {
              key: session.src,
              ref: frame,
              title: "VNC konsolu",
              src: session.src,
              referrerPolicy: "no-referrer",
              allowFullScreen: true,
            })
          : h(
              "p",
              { role: session?.error ? "alert" : "status" },
              session?.error || "Bağlantı hazırlanıyor…",
            ),
      ),
    );
  };
}
