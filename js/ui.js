/* DOM helpers, icons, formatting. */

(function () {
  // ---------- Tiny DOM builder ----------
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "style") el.style.cssText = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat(9)) {
      if (c == null || c === false) continue;
      el.append(c.nodeType ? c : document.createTextNode(c));
    }
    return el;
  }

  // ---------- Icons (24x24 stroke, round caps; drawn to echo the app's SF Symbols) ----------
  const PATHS = {
    inbox: '<path d="M3 13h4l2.2 3h5.6L17 13h4"/><path d="M5.5 5.5h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z"/>',
    send: '<path d="M21 3 10.5 13.5"/><path d="M21 3 14 21l-3.5-7.5L3 10z"/>',
    contacts: '<circle cx="9" cy="8" r="3.4"/><path d="M2.8 19.4c.9-3 3.2-4.6 6.2-4.6s5.3 1.6 6.2 4.6"/><path d="M15.5 5.2a3.4 3.4 0 0 1 0 5.7"/><path d="M17.5 14.9c2 .6 3.3 2 3.9 4.2"/>',
    gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    compose: '<path d="M16 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9"/><path d="M19.6 3.2a1.6 1.6 0 0 1 2.2 2.2L13 14.2 9.5 15l.8-3.5z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.4-4.4"/>',
    "arrow-in": '<path d="M17 7 7 17"/><path d="M15.5 17H7v-8.5"/>',
    "arrow-out": '<path d="M7 17 17 7"/><path d="M8.5 7H17v8.5"/>',
    warn: '<path d="M12 3.5 22 20H2z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="17" r=".4" fill="currentColor"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    "check-bold": '<path d="m4.5 12.5 5 5 10-11" stroke-width="3.4"/>',
    "chev-r": '<path d="m9 5 7 7-7 7"/>',
    "chev-l": '<path d="m15 5-7 7 7 7"/>',
    "chev-ud": '<path d="m8 9.5 4-4 4 4M8 14.5l4 4 4-4"/>',
    plus: '<path d="M12 4.5v15M4.5 12h15"/>',
    x: '<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>',
    phone: '<path d="M6.8 3.5c.6 0 1.5 1.6 2 2.9.4 1-.2 1.8-1 2.5.8 2.1 2.6 4.1 4.4 5 .7-.8 1.5-1.5 2.4-1 1.2.5 2.9 1.4 2.9 2 0 1.6-1.6 3.6-3.3 3.6-4.8 0-10.7-5.9-10.7-11C3.5 5.5 5.3 3.5 6.8 3.5z"/>',
    "phone-in": '<path d="M15.5 3.5v5h5"/><path d="M21 3l-5.5 5.5"/><path d="M6.8 5.5c.6 0 1.4 1.4 1.8 2.5.4.9-.2 1.6-.9 2.2.8 1.9 2.3 3.6 3.9 4.5.7-.7 1.4-1.3 2.2-.9 1.1.4 2.6 1.2 2.6 1.8 0 1.5-1.5 3.2-3 3.2-4.3 0-9.5-5.3-9.5-9.9 0-1.6 1.6-3.4 2.9-3.4z"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2.5h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
    tap: '<path d="M9.5 11.5v-6a1.8 1.8 0 0 1 3.6 0v5l3.8.9c1 .3 1.7 1.2 1.6 2.3l-.4 3.8a2.5 2.5 0 0 1-2.5 2.3H11c-.8 0-1.6-.4-2-1.1l-2.8-4.1 1.1-1.1c.5-.5 1.3-.6 2-.3z"/><path d="M6.5 6.5a4.2 4.2 0 0 1 6-.1"/>',
    share: '<path d="M12 3.5v11"/><path d="m8 7 4-3.5L16 7"/><path d="M5.5 11.5v7a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-7"/>',
    star: '<path d="m12 3.6 2.5 5.3 5.8.7-4.3 4 1.1 5.7-5.1-2.9-5.1 2.9 1.1-5.7-4.3-4 5.8-.7z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M20 18.5V21H6.5A2.5 2.5 0 0 1 4 18.5"/>',
    doc: '<path d="M7 3h7l4 4v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    hand: '<path d="M8 11.5V5.8a1.4 1.4 0 0 1 2.8 0v4.9M10.8 10V4.3a1.4 1.4 0 0 1 2.8 0V10M13.6 10.3V5.6a1.4 1.4 0 0 1 2.8 0v6.9c0 4-2.3 6.5-5.6 6.5-2.6 0-4-1.1-5.4-3.6L4 12.6c-.5-.9.1-2 1.1-2.1.6 0 1.2.2 1.5.7l1.4 2.1"/>',
    scan: '<path d="M8 3.5H5.5a2 2 0 0 0-2 2V8M16 3.5h2.5a2 2 0 0 1 2 2V8M8 20.5H5.5a2 2 0 0 1-2-2V16M16 20.5h2.5a2 2 0 0 0 2-2V16"/><path d="M8.5 9.5h7v6h-7z"/>',
    photo: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m5 17 4.5-4 3.5 3 3-2.5 3.5 3.5"/>',
    folder: '<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    crop: '<path d="M7 3v14h14"/><path d="M3 7h14v14"/>',
    sign: '<path d="M3.5 19c3-1 4.5-5 5.5-9 .4-1.7 2-1.6 2 .2 0 2.4-.6 5 .6 5 1.5 0 1.2-2.6 2.8-2.6 1.3 0 .8 2.6 2.4 2.6 1 0 1.8-.8 3.7-.6"/><path d="m16 5 3 3"/>',
    trash: '<path d="M4.5 6.5h15M9.5 6V4.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V6M7 6.5l.8 12.1a2 2 0 0 0 2 1.9h4.4a2 2 0 0 0 2-1.9L17 6.5"/><path d="M10 10.5v6M14 10.5v6"/>',
    retry: '<path d="M19.5 11.5a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 3.5v4h-4"/>',
    zap: '<path d="M13 2.5 5 13.5h5.5L10.5 21.5 19 10.5h-5.5z"/>',
    dots: '<circle cx="6" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="18" cy="12" r="1" fill="currentColor"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.2l3.4 2"/>',
    seal: '<path d="m12 2.8 2 1.6 2.5-.3 1 2.3 2.3 1-.3 2.5 1.6 2-1.6 2 .3 2.5-2.3 1-1 2.3-2.5-.3-2 1.6-2-1.6-2.5.3-1-2.3-2.3-1 .3-2.5-1.6-2 1.6-2-.3-2.5 2.3-1 1-2.3 2.5.3z"/><path d="m8.8 12.2 2.2 2.2 4.2-4.6"/>',
    spinner: '<path d="M12 3.5v3.4M12 17.1v3.4M3.5 12h3.4M17.1 12h3.4M6 6l2.4 2.4M15.6 15.6 18 18M6 18l2.4-2.4M15.6 8.4 18 6" stroke-linecap="round"/>',
    expand: '<path d="m4 14 0 6 6 0M20 10l0-6-6 0"/><path d="M4 20 10 14M20 4l-6 6"/>',
    undo: '<path d="M8.5 5.5 4 10l4.5 4.5"/><path d="M4 10h9.5a6 6 0 0 1 0 12H9"/>',
  };

  function icon(name, size = 22, cls = "") {
    const span = document.createElement("span");
    span.className = cls;
    span.style.cssText = `display:inline-flex;flex:none;width:${size}px;height:${size}px`;
    span.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] || ""}</svg>`;
    return span;
  }

  // ---------- Formatting (mirrors Formatting in Theme.swift) ----------
  function fmtPhone(e164) {
    if (!e164) return "Unknown";
    const d = (e164 + "").replace(/\D/g, "");
    if (d.length === 11 && d[0] === "1") return `(${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7)}`;
    if (d.length === 10) return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
    return e164;
  }
  function relTime(ts) {
    const s = Math.max(1, Math.round((Date.now() - ts) / 1000));
    if (s < 60) return `${s}s ago`;
    const m = Math.round(s / 60);
    if (m < 60) return `${m}m ago`;
    const hrs = Math.round(m / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.round(hrs / 24)}d ago`;
  }
  function fullDate(ts) {
    const d = new Date(ts);
    const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    return `${date} at ${time}`;
  }
  const pages = (n) => (n === 1 ? "1 page" : `${n} pages`);

  // ---------- Sheets ----------
  // Dialog standards: Esc closes, focus moves in and back out, the page
  // behind stops scrolling, and back-button navigation dismisses them all.
  const openSheets = new Set();
  function syncSheetState() {
    document.documentElement.classList.toggle("sheet-open", openSheets.size > 0);
    const lenis = window.App && window.App.lenis;
    if (lenis) openSheets.size ? lenis.stop() : lenis.start();
  }
  function openSheet(contentEl, { onClose } = {}) {
    const host = document.getElementById("sheets");
    const backdrop = h("div", { class: "sheet-backdrop" });
    // data-lenis-prevent: Lenis otherwise eats wheel events, which made tall
    // sheets unscrollable on desktop; the attribute hands them back natively.
    const sheet = h("div", { class: "sheet", role: "dialog", "aria-modal": "true", tabindex: "-1", "data-lenis-prevent": "" }, h("div", { class: "grabber" }), contentEl);
    backdrop.append(sheet);
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) close(); });
    const prevFocus = document.activeElement;
    const onKey = (e) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", onKey);
    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      removeEventListener("keydown", onKey);
      openSheets.delete(close);
      syncSheetState();
      backdrop.remove();
      if (prevFocus && prevFocus.isConnected) prevFocus.focus({ preventScroll: true });
      onClose && onClose();
    }
    openSheets.add(close);
    syncSheetState();
    host.append(backdrop);
    sheet.focus({ preventScroll: true });
    return { close, el: sheet };
  }
  const closeAllSheets = () => [...openSheets].forEach((c) => c());

  // ---------- Reveal on scroll ----------
  // AOS-style: tag an element with data-reveal (stagger via --reveal-delay).
  // The router rescans after each render; reduced motion shows all at once.
  let revealIO = null;
  function watchReveals() {
    if (!("IntersectionObserver" in window)) return;
    revealIO = revealIO || new IntersectionObserver((ents) => {
      for (const en of ents) if (en.isIntersecting) { en.target.classList.add("revealed"); revealIO.unobserve(en.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll("[data-reveal]:not(.revealed)").forEach((el) => revealIO.observe(el));
  }

  // ---------- Toast ----------
  function toast(text, iconName = "seal", ms = 2600) {
    const host = document.getElementById("toasts");
    const t = h("div", { class: "toast" }, icon(iconName, 22), text);
    host.append(t);
    setTimeout(() => { t.style.opacity = "0"; t.style.transition = "opacity .3s"; setTimeout(() => t.remove(), 320); }, ms);
  }

  // Status meta for list rows
  function statusMeta(r) {
    if (r.direction === "inbound") return { label: "Received", color: "var(--success)" };
    switch (r.status) {
      case "delivered": return { label: "Delivered", color: "var(--success)" };
      case "failed": return { label: "Failed", color: "var(--danger)" };
      case "queued": return { label: "Queued", color: "var(--ink3)" };
      default: return { label: "Sending", color: "var(--warning)" };
    }
  }

  window.UI = { h, icon, fmtPhone, relTime, fullDate, pages, openSheet, closeAllSheets, watchReveals, toast, statusMeta };
})();
