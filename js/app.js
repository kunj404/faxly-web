/* Router + theme. Hash routes:
   #/ (home) #/send #/inbox #/sent #/contacts #/contact/<id> #/fax/<id>
   #/pricing #/settings #/transmit/<jobId> #/legal/<kind> */

(function () {
  const root = document.getElementById("app");

  // Dev aid: surface runtime errors on the page itself.
  addEventListener("error", (e) => {
    const box = document.createElement("pre");
    box.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;z-index:99;background:#B23A34;color:#fff;padding:10px;border-radius:8px;font-size:11px;white-space:pre-wrap";
    box.textContent = e.message + "\n" + (e.filename || "") + ":" + e.lineno;
    document.body.append(box);
  });

  const App = {
    memory: {},   // per-session UI memory (wizard draft, filters, search)

    applyTheme() {
      const pref = API.state().prefs.appearance;
      const dark = pref === "dark" || (pref === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
      document.documentElement.dataset.theme = dark ? "dark" : "light";
    },

    route() {
      const hash = location.hash || "#/";
      const [, a, b] = hash.split("/");
      const S = Screens;
      switch (a) {
        case "": case undefined: return S.Home();
        case "send": return S.SendWizard();
        case "inbox": return S.Inbox();
        case "sent": return S.Sent();
        case "contacts": return S.Contacts();
        case "contact": return S.ContactDetail(b);
        case "settings": return S.Settings();
        case "pricing": return S.Pricing();
        case "transmit": return S.Transmit(b);
        case "fax": return S.FaxDetail(b);
        case "legal": return S.Legal(b);
        default: return S.Home();
      }
    },

    // Browser-tab title per route, the web convention hash routers skip.
    retitle() {
      const seg = (location.hash || "#/").split("/")[1] || "";
      const t = {
        send: "Send a fax", inbox: "Inbox", sent: "Sent", contacts: "Contacts",
        contact: "Contact", settings: "Settings", pricing: "Pricing",
        transmit: "Sending a fax", fax: "Fax", legal: "Legal",
      }[seg];
      document.title = t ? `${t} · Fax` : "Fax · Send and receive faxes online";
    },

    rerender(keep) {
      // keep === true preserves scroll: in-place updates (page add, reorder,
      // crop, sign, live list refresh) must not yank the view to the top.
      // hashchange passes an Event here, so navigation still scrolls to top.
      const y = keep === true ? scrollY : 0;
      App.retitle();
      root.innerHTML = "";
      try {
        root.append(App.route());
      } catch (err) {
        const box = document.createElement("pre");
        box.style.cssText = "margin:40px;padding:16px;background:#B23A34;color:#fff;border-radius:10px;white-space:pre-wrap;font-size:12px";
        box.textContent = "Render error on " + location.hash + "\n" + (err.stack || err.message);
        root.append(box);
      }
      if (App.lenis) App.lenis.scrollTo(y, { immediate: true, force: true });
      else scrollTo({ top: y, left: 0, behavior: "instant" });
      App.refreshPill();
      UI.watchReveals();
    },

    // The floating "sending" pill lives OUTSIDE the screen root, so it survives
    // every rerender and shows on every page while jobs are in flight.
    refreshPill() {
      let holder = document.getElementById("status-pill-holder");
      if (!holder) {
        holder = document.createElement("div");
        holder.id = "status-pill-holder";
        document.body.append(holder);
      }
      holder.innerHTML = "";
      const pill = Screens.statusPill && Screens.statusPill();
      if (pill) holder.append(pill);
    },
  };

  window.App = App;

  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", App.applyTheme);
  // Navigating (including the back button) dismisses any open sheet first.
  addEventListener("hashchange", () => { UI.closeAllSheets(); App.rerender(); });

  // A file dropped outside the dropzone must never replace the page.
  addEventListener("dragover", (e) => e.preventDefault());
  addEventListener("drop", (e) => e.preventDefault());

  // Keep list screens live while jobs progress or records change. Settings and
  // Pricing listen too: entitlement changes (an App Store purchase syncing in,
  // a cancellation landing) must repaint them without a manual reload.
  API.on((type) => {
    const h2 = location.hash;
    if ((type === "records" || type === "account") && /#\/(inbox|sent|contacts|settings|pricing)?$/.test(h2)) App.rerender(true);
    if (type === "job" && /#\/(inbox|sent)$/.test(h2)) App.rerender(true);
    if (type === "job" || type === "records") App.refreshPill();
  });

  // Lenis inertia scrolling (vendored). Wheel only: touch stays native, and
  // reduced-motion users keep plain scrolling. Sheets stop it while open.
  if (window.Lenis && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    App.lenis = new Lenis({ autoRaf: true });
  }

  // Back to top: one shared floating button outside #app, so it survives
  // rerenders like the sending pill. Shows once the page is most of a
  // viewport deep; raised on the wizard to clear the sticky bar.
  const toTop = UI.h("button", {
    class: "to-top", "aria-label": "Back to top",
    onclick: () => App.lenis ? App.lenis.scrollTo(0) : scrollTo({ top: 0, behavior: "smooth" }),
  }, UI.icon("chev-u", 22));
  document.body.append(toTop);
  const syncToTop = () => {
    toTop.classList.toggle("show", scrollY > innerHeight * 0.5);
    toTop.classList.toggle("raised", (location.hash || "").startsWith("#/send"));
  };
  addEventListener("scroll", syncToTop, { passive: true });
  addEventListener("hashchange", syncToTop);
  syncToTop();

  App.applyTheme();
  if (!location.hash || location.hash.startsWith("#/boot") || location.hash.startsWith("#/onboarding") || location.hash.startsWith("#/compose") || location.hash.startsWith("#/paywall")) {
    location.hash = "#/";
  }
  App.rerender();
})();
