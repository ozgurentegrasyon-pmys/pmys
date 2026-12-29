(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([[5409], {
  6493: (module, exports, require) => {
    "use strict";
    const React = require(4232);
    const h = React.createElement;
    const { Icon } = require(81011);
    const { Z: Card } = require(7822);
    const { d: CardHeader } = require(4270);
    const { U: CardBody } = require(7808);
    const { H: Scroll } = require(8080);
    const { T: Button } = require(7580);
    const { r: Input } = require(3960);
    const base = "/api/modules/ai/client/ai/";
    const subscribers = new Set();
    let status = "", timer, controller;

    function publish(value) {
      if (status === value) return;
      status = value;
      for (const notify of subscribers) notify();
    }
    function stopPolling() {
      clearTimeout(timer);
      if (controller) controller.abort();
      controller = null;
    }
    async function refresh() {
      clearTimeout(timer);
      if (controller || !subscribers.size || document.hidden) return;
      const current = new AbortController();
      controller = current;
      const timeout = setTimeout(() => current.abort(), 7000);
      let next = "unknown";
      try {
        const response = await fetch(base + "model_status/", {signal: current.signal, credentials: "same-origin", cache: "no-store"});
        if (response.ok) {
          const body = await response.json();
          if (["ready", "idle", "loading", "unavailable"].includes(body.status)) next = body.status;
        }
      } catch {
      } finally {
        clearTimeout(timeout);
        if (controller === current) {
          controller = null;
          publish(next);
          if (subscribers.size && !document.hidden) timer = setTimeout(refresh, next === "ready" ? 30000 : 3500);
        }
      }
    }
    function visibility() {
      if (document.hidden) stopPolling();
      else refresh();
    }
    function subscribe(notify) {
      subscribers.add(notify);
      if (subscribers.size === 1) {
        document.addEventListener("visibilitychange", visibility);
        refresh();
      }
      return () => {
        subscribers.delete(notify);
        if (!subscribers.size) {
          stopPolling();
          status = "";
          document.removeEventListener("visibilitychange", visibility);
        }
      };
    }
    function Status({waiting = false, streaming = false, compact = false}) {
      const value = React.useSyncExternalStore(subscribe, () => status, () => "");
      let label;
      if (streaming) return null;
      if (value === "loading") label = "Model belleğe yükleniyor…";
      else if (waiting) label = compact ? "" : "Yanıt hazırlanıyor…";
      else if (value === "ready") label = "Model hazır.";
      else if (value === "unavailable") label = "Model hizmetine ulaşılamıyor.";
      else if (value === "idle") label = "Model beklemede.";
      else if (value === "unknown") label = "Model durumu alınamadı.";
      return label ? h("p", {className:"text-xs text-default-500 px-3 py-1", role:"status"}, label) : null;
    }

    async function chat(message, clientUuid, signal, onText) {
      const response = await fetch(base + "chat/", {
        method: "POST", credentials: "same-origin", signal,
        headers: {"Content-Type": "application/json", Accept: "application/x-ndjson"},
        body: JSON.stringify({message, client_uuid: clientUuid || undefined}),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || body.detail || "Asistan isteği tamamlanamadı.");
      }
      if (!(response.headers.get("content-type") || "").includes("application/x-ndjson")) {
        const body = await response.json();
        if (typeof body.response !== "string" || !body.response.trim()) throw new Error("Yanıt alınamadı.");
        onText(body.response);
        return "";
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let pending = "", received = false;
      function line(text) {
        if (!text.trim()) return null;
        const event = JSON.parse(text);
        if (event.type === "text" && typeof event.text === "string") {
          if (event.text.trim() || (received && event.text)) {
            received = true;
            onText(event.text);
          }
        } else if (event.type === "error") {
          throw new Error(typeof event.error === "string" ? event.error : "Yanıt alınamadı.");
        } else if (event.type === "done") {
          if (!received) throw new Error("Yanıt alınamadı.");
          return event.partial ? "Yanıt tamamlanamadı." : "";
        }
        return null;
      }
      try {
        while (true) {
          const {value, done} = await reader.read();
          pending += done ? decoder.decode() : decoder.decode(value, {stream:true});
          const lines = pending.split("\n");
          pending = done ? "" : lines.pop();
          for (const entry of lines) {
            const result = line(entry);
            if (result !== null) return result;
          }
          if (done) throw new Error("Yanıt tamamlanmadan bağlantı kapandı.");
        }
      } finally {
        await reader.cancel().catch(() => {});
        reader.releaseLock();
      }
    }

    function Assistant({clientUuid}) {
      const [opened, open] = React.useState(false);
      const [messages, setMessages] = React.useState([{role:"bot", text:"Sistem durumu ve kayıtlar hakkında ne öğrenmek istiyorsunuz?"}]);
      const [draft, setDraft] = React.useState("");
      const [busy, setBusy] = React.useState(false);
      const request = React.useRef(null);
      const scroll = React.useRef(null);
      const opener = React.useRef(null);
      const [tools, setTools] = React.useState(null);
      React.useEffect(() => {
        setTools(document.getElementById("pm-assistant-tools"));
      }, []);
      React.useEffect(() => () => {
        const active = request.current;
        request.current = null;
        active?.abort();
      }, []);
      React.useEffect(() => {
        if (opened && scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
      }, [messages, opened]);
      function close() {
        open(false);
        requestAnimationFrame(() => opener.current?.focus({preventScroll:true}));
      }
      function stop() {
        const active = request.current;
        if (!active) return;
        request.current = null;
        active.abort();
        setMessages(old => [...old.slice(0, -1), {...old[old.length - 1], note:"Yanıt durduruldu."}]);
        setBusy(false);
      }
      async function send() {
        const message = draft.trim();
        if (!message || request.current) return;
        const active = new AbortController();
        request.current = active;
        refresh();
        setBusy(true);
        setDraft("");
        setMessages(old => [...old, {role:"user", text:message}, {role:"bot", text:""}]);
        function update(fields) {
          if (request.current !== active) return;
          setMessages(old => {
            const last = old[old.length - 1];
            return [...old.slice(0, -1), {...last, ...fields(last)}];
          });
        }
        const timeout = setTimeout(() => active.abort(), 430000);
        try {
          const note = await chat(message, clientUuid, active.signal, text => update(last => ({text:last.text + text})));
          if (note) update(() => ({note}));
        } catch (error) {
          const note = active.signal.aborted ? "Asistan isteği zaman aşımına uğradı." :
            error instanceof SyntaxError ? "Asistan yanıtı okunamadı." :
            error instanceof TypeError ? "Asistanla bağlantı kurulamadı." : error.message;
          update(() => ({note}));
        } finally {
          clearTimeout(timeout);
          if (request.current === active) {
            request.current = null;
            setBusy(false);
          }
        }
      }
      const last = messages[messages.length - 1];
      const trigger = h("button", {
        type: "button",
        ref: opener,
        className: "pm-assistant-trigger",
        "aria-label": opened ? "PMYS asistanını kapat" : "PMYS asistanını aç",
        "aria-expanded": opened,
        "aria-controls": opened ? "pm-assistant-chat" : undefined,
        onClick: () => opened ? close() : open(true),
      }, h(Icon, {name: "message-square", size: 17}), "Asistan");
      const button = tools ? require(8477).createPortal(trigger, tools) : trigger;
      if (!opened) return button;
      return h(React.Fragment, null, button, h("div", {
        id: "pm-assistant-chat",
        role: "dialog",
        "aria-label": "PMYS asistanı",
        className:"fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2",
        style: {right:"min(1.5rem, 4vw)", bottom:"min(1.5rem, 4dvh)"},
        onKeyDownCapture:event => {
          if (event.key === "Escape" && opened) {event.preventDefault(); event.stopPropagation(); close();}
        },
      }, h(Card, {style:{maxWidth:"92vw",maxHeight:"92dvh"}, className:"w-80 h-96 shadow-2xl border border-default-200"},
            h(CardHeader, {className:"bg-primary text-white font-bold flex justify-between py-3"},
              h("span", null, "PMYS asistanı"),
              busy && h("button", {type:"button", "aria-label":"Yanıtı durdur", onClick:stop,
                className:"text-xs font-medium px-2 py-1 rounded-lg border border-white/50"}, "Durdur"),
              h("button", {"data-tone":"neutral", "aria-label":"Sohbeti kapat", autoFocus:true, className:"pm-button pm-button-icon text-white/80 hover:text-white", onClick:close}, h(Icon, {name:"x", size:18}))),
            h(CardBody, {className:"p-0 overflow-hidden flex flex-col h-full"},
              h(Scroll, {ref:scroll,className:"flex-1 p-3 space-y-3 overflow-y-auto bg-content1"},
                messages.map(({role,text,note}, index) => (text || note) ? h("div", {key:index,className:"flex " + (role === "user" ? "justify-end" : "justify-start")},
                  h("div",{style:{overflowWrap:"anywhere"},className:"max-w-[85%] p-2 rounded-lg text-sm whitespace-pre-wrap " + (role === "user" ? "bg-primary text-white rounded-br-none" : "bg-default-100 text-default-800 rounded-bl-none")},
                    text, note && h("p",{role:"status",className:"text-xs"},note))) : null)),
              h(Status, {waiting:busy, streaming:busy && Boolean(last.text)}),
              h("form",{className:"p-2 border-t border-default-200 flex gap-2 bg-content2",onSubmit:event=>{event.preventDefault();send();}},
                h(Input, {"aria-label":"Mesajınız",placeholder:"Sorunuzu yazın",size:"sm",value:draft,onChange:event=>setDraft(event.target.value)}),
                h(Button, {type:"submit",className:"pm-button pm-button-icon","data-tone":"primary",isIconOnly:true,"aria-label":"Mesajı gönder",color:"primary",size:"sm",isDisabled:busy || !draft.trim()},h(Icon,{name:"send",size:16})))))
      ));
    }
    function Layout({children, clientUuid}) {
      return h(React.Fragment,null,children,h(Assistant,{clientUuid,key:clientUuid || "general"}));
    }
    require.d(exports, {A:() => Layout, ModelStatus:() => Status});
  },
}]);
