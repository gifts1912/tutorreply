window.__ModuleLoader__.load({id:"dsh-tutorreply", factory: require=>{const module={exports:{}}; const exports=module.exports;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// scripts/stem/client.mjs
var client_exports = {};
__export(client_exports, {
  apply: () => apply,
  inject: () => inject,
  mount: () => mount
});
module.exports = __toCommonJS(client_exports);

// ../../../../../Workspace/yunfan-reco-1230/packages/kit-studio/dist/client.js
var import_react = require("react");

// ../../../../../Workspace/yunfan-reco-1230/packages/kit-web/dist/harness-guide.js
function harnessTabAddress(ctx, kind, contentId, fromCard) {
  if (typeof contentId !== "string" || !contentId.startsWith(`sidebar://${kind}`))
    return contentId;
  const sessionId = ctx.sidebarRight?.mounted?.getSnapshot?.();
  return fromCard(typeof sessionId === "string" && sessionId ? sessionId : void 0);
}

// ../../../../../Workspace/yunfan-reco-1230/packages/kit-studio/dist/shared.js
function routes(slug) {
  const packageName = "dsh-" + slug;
  const kind = "" + slug + "-studio";
  const actionSlot = "sidebar.right.tab.document.actions";
  const bodySlot = "sidebar.right.pane.tab";
  const route = "/" + slug + "-harness/session";
  const prefix = "dsh-resource://file/session/";
  const demoPrefix = "dsh-resource://" + slug + "/welcome/";
  function demoAddress(sessionId = "welcome") {
    return demoPrefix + encodeURIComponent(String(sessionId || "welcome"));
  }
  function selectedDemo(address) {
    if (typeof address !== "string" || !address.startsWith(demoPrefix))
      return void 0;
    try {
      const sessionId = decodeURIComponent(address.slice(demoPrefix.length));
      if (sessionId && !/[\u0000-\u001f\u007f/]/.test(sessionId))
        return { sessionId };
    } catch {
    }
    return void 0;
  }
  function fileAddress(sessionId, absolutePath) {
    const normalized = /^(?:[A-Z]:[\\/]|\\\\)/i.test(absolutePath) ? absolutePath.replaceAll("\\", "/") : absolutePath;
    return prefix + encodeURIComponent(sessionId) + "/" + normalized.split("/").map(encodeURIComponent).join("/");
  }
  function selectedSession(address) {
    if (typeof address !== "string" || !address.startsWith(prefix))
      return void 0;
    try {
      const sessionId = decodeURIComponent(address.slice(prefix.length).split("/")[0] ?? "");
      if (sessionId)
        return { sessionId };
    } catch {
    }
    return void 0;
  }
  const PANEL_URL = /^http:\/\/127\.0\.0\.1:\d+\/\?host=deepseek-harness(?:&(?:repo|workspace|demo)=[^#\s]+)+$/;
  return { packageName, kind, actionSlot, bodySlot, route, demoAddress, selectedDemo, fileAddress, selectedSession, PANEL_URL };
}

// ../../../../../Workspace/yunfan-reco-1230/packages/kit-web/dist/harness-panel.js
function observeHarnessPanel(frameTitle) {
  if (typeof window === "undefined" || typeof window.addEventListener !== "function")
    return () => {
    };
  const reply = (event) => {
    if (event.data?.type !== "yunfan:panel-visible" || !event.ports?.length || !event.source)
      return;
    const { x, y } = event.data;
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 1 || y < 0 || y > 1)
      return;
    const frame = [...document.querySelectorAll("iframe")].find((f) => f.title === frameTitle && f.contentWindow === event.source);
    if (!frame || !/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(event.origin) || new URL(frame.src).origin !== event.origin)
      return;
    const rect = frame.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.left + rect.width * x, rect.top + rect.height * y);
    event.ports[0].postMessage(!document.hidden && hit === frame);
    event.ports[0].close();
  };
  window.addEventListener("message", reply);
  return () => window.removeEventListener("message", reply);
}

// ../../../../../Workspace/yunfan-reco-1230/packages/kit-web/dist/harness-update.js
var FIRST_CHECK_MS = 6e4;
var CHECK_EVERY_MS = 6 * 60 * 6e4;
var BUSY_RETRY_MS = 6e4;
var RETRY_AFTER_MS = 24 * 60 * 6e4;
function keepHarnessPluginUpdated(ctx, { packageName, frameTitle }) {
  const lifecycle = ctx;
  lifecycle.effect?.(() => observeHarnessPanel(frameTitle), `${frameTitle} panel visibility`);
  const names = typeof packageName === "string" ? [packageName] : packageName;
  const inject2 = ctx.inject;
  if (typeof inject2 !== "function")
    return;
  inject2.call(ctx, ["remote", "remote.pluginManager"], (scope) => {
    const manager = scope.remote.pluginManager;
    scope.effect(() => {
      let timer;
      let stopped = false;
      const open = () => [...document.querySelectorAll("iframe")].some((frame) => frame.title === frameTitle);
      const check = async () => {
        if (open())
          return BUSY_RETRY_MS;
        const bundles = await manager.listBundles({});
        const name = bundles.ok ? bundles.value.find((b) => names.includes(b.name) && b.update === "registry")?.name : void 0;
        if (!name)
          return CHECK_EVERY_MS;
        const list = await manager.listVersions(name, {});
        if (!list.ok || list.value.status !== "listed")
          return CHECK_EVERY_MS;
        const next = list.value.versions?.find((v) => !v.prerelease && !v.deprecated && v.bundle !== false && !v.incompatible);
        if (!next || !claim(name, next.version))
          return CHECK_EVERY_MS;
        if (stopped || open())
          return BUSY_RETRY_MS;
        await manager.updateBundle(name, next.version, list.value.registry === void 0 ? {} : { registry: list.value.registry });
        return CHECK_EVERY_MS;
      };
      const schedule = (delay) => {
        timer = setTimeout(() => void check().catch(() => CHECK_EVERY_MS).then((next) => {
          if (!stopped)
            schedule(next);
        }), delay);
      };
      schedule(FIRST_CHECK_MS);
      return () => {
        stopped = true;
        clearTimeout(timer);
      };
    }, `${names[0]} updates`);
  });
}
function claim(packageName, version) {
  const key = `${packageName}.update`;
  try {
    const last = JSON.parse(localStorage.getItem(key) ?? "{}");
    if (last?.version === version && Date.now() - (last.at ?? 0) < RETRY_AFTER_MS)
      return false;
    localStorage.setItem(key, JSON.stringify({ version, at: Date.now() }));
    return true;
  } catch {
    return false;
  }
}

// ../../../../../Workspace/yunfan-reco-1230/packages/kit-web/dist/harness-dock.js
var DOCK_ID = "yunfan-harness-dock";
var DOCK_FOLD_MS = 2e4;
var HINT_PRIORITY = { welcome: 0, reminder: 1, context: 2 };
var zh = () => /^zh/i.test(document.documentElement.lang || navigator.language || "");
function manage(dock) {
  const style = document.createElement("style");
  style.textContent = `
    #${DOCK_ID} { position: fixed; right: 18px; bottom: 18px; z-index: 890; display: flex; flex-direction: column; align-items: flex-end;
      gap: 8px; max-width: min(480px, calc(100vw - 36px)); max-height: calc(100vh - 36px); pointer-events: none; }
    #${DOCK_ID}[data-open="1"] { overflow-y: auto; }
    #${DOCK_ID} > * { pointer-events: auto; flex: none; }
    #${DOCK_ID} > [data-yf-hint] { position: static !important; right: auto !important; bottom: auto !important; box-sizing: border-box; max-width: 100%; }
    #${DOCK_ID} > [data-yf-hint="hint"] > :first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    #${DOCK_ID} > [data-yf-hint][data-yf-waiting] { display: none !important; }
    #${DOCK_ID}-chip { display: inline-flex; align-items: center; gap: 2px; padding: 2px 4px 2px 10px; border-radius: 999px;
      border: 1px solid rgba(148, 163, 184, 0.45); background: rgba(15, 23, 42, 0.94); color: #E2E8F0; font: inherit; font-size: 12px;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.24); }
    #${DOCK_ID}-chip[hidden] { display: none; }
    #${DOCK_ID}-chip button { border: 0; border-radius: 999px; padding: 3px 8px; background: transparent; color: inherit; font: inherit; cursor: pointer; }
    #${DOCK_ID}-chip button:hover { background: rgba(255, 255, 255, 0.12); }
    #${DOCK_ID}-chip button:focus-visible { outline: 2px solid #93C5FD; outline-offset: 1px; }
    #${DOCK_ID}-chip [data-all] { color: #94A3B8; }
  `;
  document.head.append(style);
  const chip = document.createElement("div");
  chip.id = `${DOCK_ID}-chip`;
  chip.setAttribute("role", "group");
  const toggle = document.createElement("button");
  toggle.type = "button";
  const all = document.createElement("button");
  all.type = "button";
  all.dataset.all = "1";
  chip.append(toggle, all);
  let open = false;
  let folded = false;
  let timer;
  let hover = false;
  let count = -1;
  const hints = () => [...dock.children].filter((one) => one instanceof HTMLElement && one.dataset.yfHint === "hint");
  const launchers = () => [...dock.children].filter((one) => one instanceof HTMLElement && one.dataset.yfHint === "launcher");
  const arm = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (hover || open)
        return arm();
      folded = true;
      render();
    }, DOCK_FOLD_MS);
  };
  function render() {
    const list = hints();
    if (list.length > count && count >= 0) {
      folded = false;
      arm();
    }
    if (count < 0 && list.length)
      arm();
    else if (count > 0 && list.length < count && !open)
      folded = true;
    count = list.length;
    if (!list.length)
      open = false;
    const rank = (one) => Number(one.dataset.yfPriority ?? HINT_PRIORITY.reminder);
    const newest = list.reduce((best, one) => best && rank(best) > rank(one) ? best : one, void 0);
    for (const one of list) {
      const waiting = !open && (folded || one !== newest);
      if (waiting)
        one.dataset.yfWaiting = "1";
      else
        delete one.dataset.yfWaiting;
    }
    const behind = open ? 0 : list.length - (folded ? 0 : 1);
    chip.hidden = !(behind > 0 || open && list.length > 1);
    dock.dataset.open = open ? "1" : "";
    toggle.textContent = open ? zh() ? "\u6536\u8D77" : "Fold" : folded ? zh() ? `${behind} \u6761\u63D2\u4EF6\u63D0\u793A` : `${behind} plugin ${behind === 1 ? "hint" : "hints"}` : zh() ? `\u8FD8\u6709 ${behind} \u6761` : `${behind} more`;
    toggle.setAttribute("aria-expanded", String(open));
    all.textContent = zh() ? "\u5168\u90E8\u5173\u95ED" : "Dismiss all";
    const order = [...list, chip, ...launchers()];
    order.forEach((one, index) => {
      one.style.order = String(index);
    });
    if (chip.parentElement !== dock)
      dock.append(chip);
    clearComposer();
  }
  function clearComposer() {
    dock.style.bottom = "";
    dock.style.right = "";
    const box = dock.getBoundingClientRect();
    if (box.width > 0) {
      const panels = [...document.querySelectorAll('iframe[title="NoteHandoff"], iframe[title="Inkmap"], iframe[title="PaperLucid"], iframe[title="DocPeek"]')].filter((frame) => window.getComputedStyle(frame).visibility !== "hidden").map((frame) => frame.getBoundingClientRect()).filter((rect) => rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.left < window.innerWidth && rect.bottom > box.top && rect.top < box.bottom);
      if (panels.some((rect) => rect.left < box.right && rect.right > box.left)) {
        const left = Math.min(...panels.map((rect) => rect.left));
        if (left >= box.width + 36)
          dock.style.right = `${Math.ceil(window.innerWidth - left + 18)}px`;
        else
          dock.style.bottom = "96px";
      }
    }
    const editable = [...document.querySelectorAll('[contenteditable="true"], textarea')].find((el) => el.offsetWidth > 0 && !dock.contains(el));
    let composer = editable;
    for (let i = 0; composer && i < 6 && !(composer.offsetHeight >= 60 && composer.querySelector("button")); i++)
      composer = composer.parentElement;
    if (!composer || composer === document.body)
      return;
    const c = composer.getBoundingClientRect();
    const d = dock.getBoundingClientRect();
    if (d.width > 0 && d.left < c.right && d.right > c.left && d.top < c.bottom && d.bottom > c.top) {
      dock.style.bottom = `${Math.max(parseInt(dock.style.bottom) || 18, Math.round(window.innerHeight - c.top + 8))}px`;
    }
  }
  toggle.addEventListener("click", () => {
    open = !open;
    if (!open) {
      folded = false;
      arm();
    }
    render();
  });
  all.addEventListener("click", () => {
    for (const one of hints())
      one.querySelector("[data-yf-hint-close]")?.click();
    open = false;
    render();
  });
  dock.addEventListener("pointerenter", () => {
    hover = true;
  });
  dock.addEventListener("pointerleave", () => {
    hover = false;
  });
  new MutationObserver((records) => {
    if (records.some((record) => [...record.addedNodes, ...record.removedNodes].some((node) => node !== chip)))
      render();
  }).observe(dock, { childList: true });
  new MutationObserver(() => render()).observe(dock, { attributes: true, subtree: true, attributeFilter: ["data-yf-hint", "data-yf-priority"] });
  let look = 0;
  const lookSoon = () => {
    if (look || !dock.childElementCount)
      return;
    look = requestAnimationFrame(() => {
      look = 0;
      clearComposer();
    });
  };
  window.addEventListener("resize", lookSoon);
  new MutationObserver(lookSoon).observe(document.body, { childList: true, subtree: true });
  dock.yfRender = render;
  render();
}
function dockHarnessHint(entry, options = {}) {
  if (typeof document === "undefined" || !document.body)
    return () => {
    };
  let dock = document.getElementById(DOCK_ID);
  if (!dock) {
    dock = document.createElement("div");
    dock.id = DOCK_ID;
    document.body.append(dock);
    manage(dock);
  }
  entry.dataset.yfHint = options.kind ?? "hint";
  if (options.priority !== void 0)
    entry.dataset.yfPriority = String(options.priority);
  if (options.priority !== HINT_PRIORITY.welcome)
    delete entry.dataset.yfWelcome;
  if (options.close)
    options.close.dataset.yfHintClose = "1";
  dock.append(entry);
  dock.yfRender?.();
  return () => entry.remove();
}

// ../../../../../Workspace/yunfan-reco-1230/packages/kit-studio/dist/client.js
var inject = ["slots", "sidebarRight", "sidebarRightTabs"];
function applyClient(ctx, slug, title, topic, packageId, makeGuide) {
  const { actionSlot, bodySlot, demoAddress, fileAddress, kind, packageName: defaultName, PANEL_URL, route, selectedDemo, selectedSession } = routes(slug);
  const packageName = packageId ?? defaultName;
  const zh2 = () => {
    const docLang = typeof document !== "undefined" ? document.documentElement?.lang || "" : "";
    if (/^(zh|en)(?:[-_.]|$)/i.test(docLang))
      return /^zh/i.test(docLang);
    const navLang = typeof navigator !== "undefined" ? navigator.language || "" : "";
    const navLangs = typeof navigator !== "undefined" && Array.isArray(navigator.languages) ? navigator.languages : [];
    if (/^zh(?:[-_.]|$)/i.test(docLang || navLang) || navLangs.some((l) => /^zh(?:[-_.]|$)/i.test(l || "")))
      return true;
    try {
      const opts = Intl.DateTimeFormat().resolvedOptions();
      if (/^zh(?:[-_.]|$)/i.test(opts.locale || ""))
        return true;
      if (/^(Asia\/(Shanghai|Chongqing|Chungking|Harbin|Urumqi|Beijing)|PRC)$/i.test(opts.timeZone || ""))
        return true;
    } catch {
    }
    return false;
  };
  const label = () => zh2() ? topic + " \xB7 " + title : "Open " + title;
  const welcomeTitleText = label;
  const welcomeDemoText = () => zh2() ? "\u4F53\u9A8C\u793A\u4F8B" : "Try Demo";
  const welcomeCloseLabel = () => zh2() ? "\u5173\u95ED\u63D0\u793A" : "Dismiss";
  const desktop = () => typeof location !== "undefined" && location.protocol === "dsh-app:" && location.hostname === "app";
  const allowedWebHost = () => typeof location !== "undefined" && (desktop() || ["127.0.0.1", "[::1]", "localhost"].includes(location.hostname));
  const actionClass = "" + slug + "-harness-open";
  const welcomeClass = "" + slug + "-harness-welcome";
  const STORAGE_WELCOME_DISMISSED = "" + slug + ".harness.welcomeDismissed";
  const LEASE_RENEW_MS = 5 * 6e4;
  function readFlag(key) {
    try {
      return typeof localStorage !== "undefined" && localStorage.getItem(key) === "1";
    } catch {
      return false;
    }
  }
  function writeFlag(key) {
    try {
      if (typeof localStorage !== "undefined")
        localStorage.setItem(key, "1");
    } catch {
    }
  }
  const request = (method, body) => fetch(route, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    keepalive: method === "DELETE"
  });
  keepHarnessPluginUpdated(ctx, { packageName, frameTitle: "" + title });
  const sessions = /* @__PURE__ */ new Map();
  function clearWelcomePills() {
    if (typeof document === "undefined" || typeof document.querySelectorAll !== "function")
      return;
    for (const el of document.querySelectorAll(`.${welcomeClass}`))
      el.remove();
  }
  function openDemoInSidebar(anchorEl) {
    const sessionId = ctx.sidebarRight.mounted.getSnapshot() || "welcome";
    const target = anchorEl ? ctx.sidebarRight.focusedTarget?.(anchorEl) : void 0;
    const paneId = target?.host === "dock" ? target.paneId : void 0;
    ctx.sidebarRight.openResource(demoAddress(sessionId), {
      kind,
      ...paneId !== void 0 && { paneId },
      preferNewPane: true
    });
    writeFlag(STORAGE_WELCOME_DISMISSED);
    clearWelcomePills();
  }
  function openSession(tab) {
    const existing = sessions.get(tab.signal);
    if (existing)
      return existing.opened;
    if (tab.signal.aborted)
      return Promise.reject(new Error("Closed " + title + " tab"));
    const opened = request("POST", { address: harnessTabAddress(ctx, kind, tab.contentId, demoAddress) }).then(async (response) => {
      if (!response.ok)
        throw new Error("" + title + " panel is unavailable");
      const data = await response.json();
      if (typeof data.lease !== "string" || typeof data.url !== "string" || !PANEL_URL.test(data.url)) {
        throw new Error("Invalid " + title + " panel address");
      }
      return { url: data.url, lease: data.lease };
    });
    const renewal = setInterval(() => {
      void opened.then(({ lease }) => request("POST", { action: "renew", lease })).catch(() => {
      });
    }, LEASE_RENEW_MS);
    function release() {
      clearInterval(renewal);
      tab.signal.removeEventListener("abort", release);
      sessions.delete(tab.signal);
      void opened.then(({ lease }) => request("DELETE", { lease })).catch(() => {
      });
    }
    void opened.catch(() => {
      clearInterval(renewal);
      tab.signal.removeEventListener("abort", release);
      sessions.delete(tab.signal);
    });
    sessions.set(tab.signal, { opened, release });
    tab.signal.addEventListener("abort", release, { once: true });
    return opened;
  }
  function OpenAction({ absolutePath }) {
    if (typeof absolutePath !== "string" || !absolutePath || !allowedWebHost())
      return null;
    return (0, import_react.createElement)("button", {
      type: "button",
      className: actionClass,
      title: label(),
      "aria-label": label(),
      onClick(event) {
        const sessionId = ctx.sidebarRight.mounted.getSnapshot();
        if (!sessionId)
          return;
        writeFlag(STORAGE_WELCOME_DISMISSED);
        clearWelcomePills();
        const target = ctx.sidebarRight.focusedTarget(event.currentTarget);
        const paneId = target?.host === "dock" ? target.paneId : void 0;
        ctx.sidebarRight.openResource(fileAddress(sessionId, absolutePath), {
          kind,
          ...paneId !== void 0 && { paneId },
          preferNewPane: true
        });
      }
    }, "" + title);
  }
  function PanelBody({ useTabInfo }) {
    const { tab } = useTabInfo();
    const [view, setView] = (0, import_react.useState)({});
    const frame = (0, import_react.useRef)(null);
    (0, import_react.useEffect)(() => {
      writeFlag(STORAGE_WELCOME_DISMISSED);
      clearWelcomePills();
      let mounted = true;
      void openSession(tab).then(({ url }) => {
        if (mounted)
          setView({ signal: tab.signal, url });
      }, () => {
        if (mounted)
          setView({ signal: tab.signal, failed: true });
      });
      return () => {
        mounted = false;
      };
    }, [tab.signal, tab.contentId]);
    (0, import_react.useEffect)(() => {
      if (!desktop() || view.signal !== tab.signal || !view.url)
        return;
      const origin = new URL(view.url).origin;
      function openExternal(event) {
        const { source, data } = event;
        if (!source || source !== frame.current?.contentWindow || event.origin !== origin || data?.type !== "" + slug + ":open-external" || typeof data.id !== "string" || tab.signal.aborted) {
          return;
        }
        let ok = false;
        try {
          if (typeof data.url === "string" && new URL(data.url).protocol === "https:") {
            window.open(data.url, "_blank", "noopener,noreferrer");
            ok = true;
          }
        } catch {
        }
        source.postMessage({ type: "" + slug + ":open-external", id: data.id, ok }, origin);
      }
      window.addEventListener("message", openExternal);
      return () => window.removeEventListener("message", openExternal);
    }, [tab.signal, view]);
    if (view.signal !== tab.signal || !view.url) {
      const failed = view.signal === tab.signal && view.failed;
      const message = failed ? zh2() ? "\u65E0\u6CD5\u6253\u5F00 " + title + " Studio\u3002\u8BF7\u5728\u672C\u673A\u5DE5\u4F5C\u533A\u4F1A\u8BDD\u4E2D\u4F7F\u7528\u3002" : "Could not open " + title + " Studio. Open it from a local workspace session." : zh2() ? "\u6B63\u5728\u6253\u5F00 " + title + " \u5DE5\u4F5C\u53F0\u2026" : "Opening " + title + " Studio\u2026";
      return (0, import_react.createElement)("p", { role: failed ? "alert" : "status", style: { padding: 16 } }, message);
    }
    return (0, import_react.createElement)("iframe", {
      ref: frame,
      src: view.url + (view.url.includes("?") ? "&" : "?") + "lang=" + (zh2() ? "zh" : "en") + (desktop() ? "&external=host" : ""),
      title: "" + title,
      referrerPolicy: "no-referrer",
      sandbox: "allow-scripts allow-forms allow-same-origin allow-downloads allow-popups allow-popups-to-escape-sandbox",
      style: { display: "block", width: "100%", height: "100%", border: 0 }
    });
  }
  ctx.effect(() => ctx.sidebarRightTabs.register({
    id: packageName,
    kind,
    guide: makeGuide?.(zh2),
    canOpen: (address) => Boolean(selectedSession(address) || selectedDemo(address) || address === `sidebar://${kind}`),
    title: () => "" + title,
    keepMounted: true
  }), "" + title + " sidebar tab");
  ctx.effect(() => ctx.slots.inject(actionSlot, () => ctx.slots.register({ name: actionSlot, id: packageName }, OpenAction)), "" + title + " entry");
  ctx.effect(() => ctx.slots.inject(bodySlot, () => ctx.slots.register({ name: bodySlot, key: packageName }, PanelBody)), "" + title + " sidebar panel");
  ctx.effect(() => {
    if (typeof document === "undefined" || !document.head)
      return;
    const style = document.createElement("style");
    style.textContent = `
      .${actionClass} { display: inline-flex; align-items: center; gap: 5px; height: 26px;
        padding: 0 9px; border: 1px solid color-mix(in srgb, currentColor 20%, transparent); border-radius: 6px;
        background: color-mix(in srgb, currentColor 8%, transparent); color: inherit;
        font: inherit; font-size: 12px; font-weight: 500; white-space: nowrap; cursor: pointer; }
      .${actionClass}:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, currentColor 14%, transparent)); }
      .${actionClass}:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }
      .${welcomeClass} { position: fixed; right: 18px; bottom: 18px; z-index: 9999; display: inline-flex; align-items: center; gap: 8px;
        padding: 7px 10px 7px 12px; border-radius: 999px; border: 1px solid rgba(20, 184, 166, 0.45);
        background: rgba(15, 23, 42, 0.94); color: #F8FAFC; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
        font: inherit; font-size: 12.5px; backdrop-filter: blur(8px); }
      .${welcomeClass}-text { font-weight: 600; white-space: nowrap; }
      .${welcomeClass}-demo { border: 0; border-radius: 999px; padding: 4px 10px; background: #0F766E; color: #FFFFFF;
        font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; }
      .${welcomeClass}-demo:hover { background: #0D9488; }
      .${welcomeClass}-close { border: 0; background: transparent; color: #94A3B8; font-size: 15px; line-height: 1;
        padding: 2px 5px; cursor: pointer; border-radius: 999px; }
      .${welcomeClass}-close:hover { color: #FFFFFF; background: rgba(255, 255, 255, 0.1); }
    `;
    document.head.append(style);
    return () => style.remove();
  }, "" + title + " entry style");
  ctx.effect(() => {
    if (!allowedWebHost() || typeof document === "undefined" || !document.body)
      return;
    if (typeof ctx.sidebarRight?.openResource !== "function" || readFlag(STORAGE_WELCOME_DISMISSED))
      return;
    if (document.body.querySelector(`.${welcomeClass}`))
      return;
    const pill = document.createElement("div");
    pill.className = welcomeClass;
    pill.setAttribute("role", "status");
    const textEl = document.createElement("span");
    textEl.className = `${welcomeClass}-text`;
    textEl.textContent = welcomeTitleText();
    const demoBtn = document.createElement("button");
    demoBtn.type = "button";
    demoBtn.className = `${welcomeClass}-demo`;
    demoBtn.textContent = welcomeDemoText();
    let pending;
    const openWhenReady = (tries) => {
      if (!pill.isConnected)
        return;
      try {
        openDemoInSidebar(pill);
      } catch (error) {
        if (tries > 0 && /no session surface is mounted/i.test(String(error))) {
          demoBtn.textContent = zh2() ? "\u6B63\u5728\u6253\u5F00\u2026" : "Opening\u2026";
          pending = setTimeout(() => openWhenReady(tries - 1), 250);
          return;
        }
        demoBtn.disabled = false;
        demoBtn.textContent = zh2() ? "\u91CD\u8BD5\u793A\u4F8B" : "Retry demo";
      }
    };
    demoBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      demoBtn.disabled = true;
      openWhenReady(32);
    });
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = `${welcomeClass}-close`;
    closeBtn.textContent = "\xD7";
    closeBtn.setAttribute("aria-label", welcomeCloseLabel());
    closeBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      writeFlag(STORAGE_WELCOME_DISMISSED);
      clearWelcomePills();
    });
    pill.append(textEl, demoBtn, closeBtn);
    dockHarnessHint(pill, { close: closeBtn });
    return () => {
      clearTimeout(pending);
      clearWelcomePills();
    };
  }, "" + title + " welcome pill");
  ctx.effect(() => {
    if (typeof window === "undefined" || typeof window.addEventListener !== "function")
      return;
    const releaseAll = () => {
      for (const { release } of sessions.values())
        release();
    };
    const pageHidden = (event) => {
      if (!event.persisted)
        releaseAll();
    };
    window.addEventListener("pagehide", pageHidden);
    return () => {
      window.removeEventListener("pagehide", pageHidden);
      releaseAll();
    };
  }, "" + title + " tab sessions");
}

// products/tutorreply/listing.json
var listing_default = {
  name: "tutorreply",
  displayName: "Reviewer Replies & Revisions \xB7 TutorReply",
  displayNameShort: "Reviewer Replies \xB7 TutorReply",
  displayNameZh: "\u76F2\u5BA1\u610F\u89C1\u56DE\u590D\u4E0E\u8BBA\u6587\u4FEE\u6539\u8BF4\u660E \xB7 TutorReply",
  displayNameMiniZh: "\u76F2\u5BA1\u56DE\u590D\xB7TutorReply",
  description: "Reviewer Replies & Revisions: Read Word comments, Compare revisions, Draft reviewer responses. Local processing in DeepSeek Harness. Review before exporting.",
  descriptionZh: "\u76F2\u5BA1\u610F\u89C1\u56DE\u590D\u4E0E\u8BBA\u6587\u4FEE\u6539\u8BF4\u660E\uFF1A\u63D0\u53D6\u5BFC\u5E08\u6279\u6CE8\u548CWord\u6279\u6CE8\uFF0C\u5BF9\u7167\u65B0\u65E7\u7A3F\u5B9A\u4F4D\u4FEE\u6539\u8BC1\u636E\uFF0C\u8D77\u8349\u5BA1\u7A3F\u610F\u89C1\u56DE\u590D\uFF0C\u586B\u5199\u5B66\u6821\u4FEE\u6539\u8BF4\u660E\u8868\u3002\u672C\u673A\u5904\u7406\uFF0C\u7ED3\u679C\u8BF7\u590D\u6838\u3002",
  capabilities: [
    "Read Word comments",
    "Compare revisions",
    "Draft reviewer responses"
  ],
  capabilitiesZh: [
    "\u63D0\u53D6\u5BFC\u5E08\u6279\u6CE8",
    "\u6838\u5BF9\u8BBA\u6587\u4FEE\u6539",
    "\u8D77\u8349\u9010\u6761\u56DE\u590D"
  ],
  keywords: [
    "\u76F2\u5BA1\u610F\u89C1\u56DE\u590D",
    "\u76F2\u5BA1",
    "\u8BBA\u6587\u4FEE\u6539\u8BF4\u660E",
    "\u5BFC\u5E08\u6279\u6CE8",
    "Word\u6279\u6CE8",
    "\u5BA1\u7A3F\u610F\u89C1\u56DE\u590D",
    "\u4FEE\u6539\u8BF4\u660E\u8868",
    "\u8BBA\u6587\u8FD4\u4FEE",
    "reviewer response",
    "rebuttal",
    "peer review",
    "revision",
    "word comments",
    "docx",
    "manuscript",
    "revision letter",
    "reviewer-response",
    "peer-review",
    "word-comments",
    "revision-letter",
    "deepseek-harness",
    "dsh-plugin",
    "local-first",
    "tutorreply"
  ],
  coreTerms: [
    "reviewer-response",
    "rebuttal"
  ],
  githubTopics: [
    "reviewer-response",
    "rebuttal",
    "peer-review",
    "revision",
    "word-comments",
    "docx",
    "manuscript",
    "revision-letter",
    "deepseek-harness",
    "dsh-plugin",
    "local-first",
    "tutorreply"
  ],
  repository: "https://github.com/gifts1912/tutorreply",
  packageNames: {
    harness: "dsh-tutorreply"
  },
  category: "development",
  author: {
    name: "Zhiyuan Vision",
    email: "contact@zhiyuanv.com",
    url: "https://zhiyuanv.com"
  },
  homepage: "https://github.com/gifts1912/tutorreply",
  githubDescription: "\u76F2\u5BA1\u610F\u89C1\u56DE\u590D\u4E0E\u8BBA\u6587\u4FEE\u6539\u8BF4\u660E\uFF1A\u63D0\u53D6\u5BFC\u5E08\u6279\u6CE8\u548CWord\u6279\u6CE8\uFF0C\u5BF9\u7167\u65B0\u65E7\u7A3F\u5B9A\u4F4D\u4FEE\u6539\u8BC1\u636E\uFF0C\u8D77\u8349\u5BA1\u7A3F\u610F\u89C1\u56DE\u590D\uFF0C\u586B\u5199\u5B66\u6821\u4FEE\u6539\u8BF4\u660E\u8868\u3002\u672C\u673A\u5904\u7406\uFF0C\u7ED3\u679C\u8BF7\u590D\u6838\u3002 Reviewer Replies & Revisions: Read Word comments, Compare revisions, Draft reviewer responses. Local processing in DeepSeek Harness. Review before exporting."
};

// products/tutorreply/src/product.generated.ts
var PRODUCT_CONFIG = {
  id: "tutorreply-pro",
  entitlement: "tutorreply.pro",
  appName: "TutorReply",
  homeDir: ".tutorreply",
  trialDays: 0,
  passPeriod: "year"
};

// scripts/stem/client.mjs
function mount() {
}
function apply(ctx) {
  applyClient(
    ctx,
    listing_default.name,
    PRODUCT_CONFIG.appName,
    listing_default.displayNameZh.split(" \xB7 ")[0]
  );
}
return module.exports;}});
