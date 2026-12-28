/* Fax web screens. Real website layout: top nav, marketing home, 3-step send wizard,
   master lists with sidebar, pricing with number purchase, settings, transmit scene.
   Visual DNA (palette, type, mono figures) ported from the iOS app. */

(function () {
  const { h, icon, fmtPhone, relTime, fullDate, pages, openSheet, toast, statusMeta } = UI;

  const go = (hash) => { location.hash = hash; };
  const paid = () => !!API.state().plan;
  const planOf = (id) => API.PLANS.find(p => p.id === id);
  const renewDate = (ts) => new Date(ts).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  // iOS StoreManager.disclosureText twin (the Guideline 3.1.2 point-of-purchase line).
  const disclosure = (p) => `${p.name}: ${p.cta} \u2022 Auto-renews until cancelled \u2022 Cancel anytime`;

  // ================================================================ chrome
  function brand() {
    // The mark is the real iOS app icon, not a stand-in glyph: one brand
    // across the website, the App Store and the home screen.
    return h("a", { class: "brand", href: "#/" },
      h("span", { class: "mark" }, h("img", { src: "img/app-icon-72.png", alt: "" })), "Fax");
  }

  function topbar(active) {
    // Unread counts exist only once subscribed: unpaid users have no real inbox (iOS parity).
    const unread = paid() ? API.unreadCount() : 0;
    const s = API.state();
    const link = (href, label, key, badge) =>
      h("a", { href, class: active === key ? "on" : "" }, label,
        badge ? h("span", { class: "mini-badge" }, badge) : null);

    const right = h("div", { class: "right" });
    if (s.number) {
      right.append(h("a", { class: "number-chip", href: "#/settings", title: "Your fax number", style: "text-decoration:none" },
        h("span", { class: "dot", style: `background:${s.numberState === "active" ? "var(--success)" : "var(--warning)"}` }),
        fmtPhone(s.number.e164)));
    } else {
      right.append(h("span", { class: "trust-chip" }, icon("seal", 18), "Secure connection"));
    }
    if (!paid()) right.append(h("a", { class: "btn btn-primary topbar-cta", style: "min-height:44px", href: "#/pricing" }, "Get your number"));
    right.append(h("a", { class: "icon-btn gear-btn", href: "#/settings", "aria-label": "Settings" }, icon("gear", 22)));
    right.append(h("button", { class: "icon-btn menu-btn", "aria-label": "Menu", onclick: menuSheet }, icon("dots", 22)));

    return h("header", { class: "topbar" },
      h("div", { class: "container inner" },
        brand(),
        h("nav", { class: "topnav", "aria-label": "Main" },
          link("#/send", "Send a fax", "send"),
          link("#/inbox", "Inbox", "inbox", unread || null),
          link("#/sent", "Sent", "sent"),
          link("#/contacts", "Contacts", "contacts"),
          // iOS parity: a paid user never sees a paywall entry; billing lives in Settings.
          paid() ? null : link("#/pricing", "Pricing", "pricing")),
        right));
  }

  function menuSheet() {
    const item = (href, name, ic, badge) =>
      h("a", { class: "row", href, style: "text-decoration:none", onclick: () => sheet.close() },
        icon(ic, 22, "muted"), h("span", { class: "headline" }, name),
        badge ? h("span", { class: "mini-badge", style: "margin-left:8px" }, badge) : null,
        h("span", { class: "grow" }), icon("chev-r", 18, "chev"));
    const unread = paid() ? API.unreadCount() : 0;
    const sheet = openSheet(h("div", null,
      h("div", { class: "sheet-head" }, h("span", { class: "title" }, "Menu")),
      item("#/send", "Send a fax", "send"),
      item("#/inbox", "Inbox", "inbox", unread || null),
      item("#/sent", "Sent", "arrow-out"),
      item("#/contacts", "Contacts", "contacts"),
      paid() ? null : item("#/pricing", "Pricing", "zap"),
      item("#/settings", "Settings", "gear")));
  }

  // Local twins of the pages the iPhone app opens (SettingsView.swift). The
  // same /support/ /terms/ /privacy/ paths keep working if this repo moves to
  // the postman001995-a11y user site, so shipped builds never hit a dead link.
  const IOS_LINKS = {
    help: "support/",
    terms: "terms/",
    privacy: "privacy/",
    appStore: "https://apps.apple.com/app/id6812736386",
  };

  function footer() {
    return h("footer", { class: "footer" },
      h("div", { class: "container cols" },
        h("div", null,
          brand(),
          h("p", { class: "subhead muted", style: "max-width:300px;margin-top:12px" },
            "Send and receive faxes from your browser. Encrypted in transit and at rest."),
          appStoreBadge()),
        h("div", null,
          h("div", { class: "eyebrow", style: "margin-bottom:8px" }, "Product"),
          h("a", { href: "#/send" }, "Send a fax"),
          paid() ? null : h("a", { href: "#/pricing" }, "Pricing"),
          h("a", { href: "#/inbox" }, "Inbox")),
        h("div", null,
          h("div", { class: "eyebrow", style: "margin-bottom:8px" }, "Company"),
          // Same targets the iPhone app opens from Settings; ours now, so same tab.
          h("a", { href: IOS_LINKS.help }, "Help & Support"),
          h("a", { href: IOS_LINKS.terms }, "Terms of Service"),
          h("a", { href: IOS_LINKS.privacy }, "Privacy Policy"),
          h("a", { href: "mailto:customerCare@faxly.com" }, "Contact Us")),
        h("div", { class: "caption faint", style: "align-self:flex-end" }, "© 2026 Fax. Demo build.")));
  }

  // One FAQ accordion row: native <details>, house chrome (Home and Pricing).
  // Down chevron = expands in place; right chevron stays the navigate-away sign.
  function faqItem(q, a) {
    return h("details", { class: "faq" },
      h("summary", null, q, icon("chev-d", 18, "chev")),
      h("p", null, a));
  }

  // Apple's own badge artwork (toolbox.marketingtools.apple.com), the standard
  // download UI across the web; the gray border is part of the art, never redrawn.
  function appStoreBadge() {
    return h("a", { class: "appstore-badge", href: IOS_LINKS.appStore, target: "_blank", rel: "noopener" },
      h("img", { src: "img/appstore-badge.svg", alt: "Download on the App Store", width: "150", height: "50" }));
  }

  // ---------------- iOS unpaid-state twins ----------------
  // SpotlightCard (Components.swift): the whole card is the button, bolt-led CTA inside.
  function upsell(eyebrow, title, message, cta) {
    return h("a", { class: "spotlight upsell", href: "#/pricing" },
      h("div", { class: "eyebrow" }, eyebrow),
      h("h2", { class: "display-m", style: "margin-top:10px" }, title),
      h("p", { class: "body-text", style: "margin-top:8px;max-width:560px" }, message),
      h("span", { class: "btn btn-ondark", style: "margin-top:18px" }, icon("zap", 18), cta || "Subscribe"));
  }

  // PreviewFaxRow + DemoChip (FaxComponents.swift): dimmed teaser, never interactive.
  function previewFaxRow(number, pgs) {
    return h("div", { class: "preview-row", "aria-hidden": "true" },
      h("span", { class: "bubble round in" }, icon("arrow-in", 20)),
      h("span", { class: "grow" },
        h("div", { class: "flex gap10" },
          h("span", { class: "headline mono" }, number),
          h("span", { class: "demo-chip" }, "DEMO"),
          h("span", { class: "grow" }),
          h("span", { class: "meta mono faint" }, "now")),
        h("div", { class: "flex gap10", style: "margin-top:5px" },
          h("span", { class: "status-pill ok" }, "Received"),
          h("span", { class: "meta muted" }, pages(pgs)))));
  }

  // IncludedBenefitsBanner (PaywallComponents.swift).
  function benefitsCard() {
    return h("div", { class: "card card-pad" },
      h("div", { class: "eyebrow mono-eyebrow", style: "margin-bottom:8px" }, "WHAT'S INCLUDED"),
      ...FEATURES.map(f => h("div", { class: "checkline" }, h("span", { class: "ck" }, icon("check", 16)), f)));
  }

  function page(active, ...body) {
    return h("div", { class: "screen" }, topbar(active), ...body);
  }

  // In-flight faxes get the floating dock from App.refreshPill (statusPill
  // below); the old per-page card doubled it in the same corner.

  // ================================================================ fax machine
  // The iOS app's machine art with the same runtime overlays FaxMachineView.swift
  // paints. Key centers and the LCD/LED/START landmarks are that file's source
  // pixels (art is 1199 wide), converted to cqw here.
  const FXKEYS = {
    "1": [816, 492], "2": [939, 492], "3": [1062, 492],
    "4": [816, 592], "5": [939, 592], "6": [1062, 592],
    "7": [816, 693], "8": [939, 693], "9": [1062, 693],
    "*": [816, 793], "0": [939, 793], "#": [1062, 793],
  };

  function faxMachine(init) {
    // Icons inside the machine scale with the art (cqw sizing), so the icon()
    // wrapper's fixed pixel size is replaced with a percentage of its slot.
    const fxIcon = (name, pct) => {
      const sp = icon(name, 24);
      sp.style.cssText = `display:inline-flex;flex:none;width:${pct};height:${pct}`;
      return sp;
    };
    const led = h("span", { class: "led" });
    const line1 = h("div", { class: "line1" });
    const line2 = h("div", { class: "line2" });
    const segs = h("div", { class: "segs" }, ...Array.from({ length: 12 }, () => h("i")));
    const lcd = h("div", { class: "fxm-lcd" }, led, h("div", null, line1, line2, segs));
    const d1 = h("span", { class: "fxm-dot d1" });
    const d2 = h("span", { class: "fxm-dot d2" });
    const d3 = h("span", { class: "fxm-dot d3" });
    const startEl = h("div", { class: "fxm-start" });
    const feedPage = h("div", { class: "fxm-feedpage" },
      h("div", { class: "t" }, "Document"),
      h("div", { class: "m" }, init.feedMeta || "Ready to send"),
      h("p", null, "Please find the attached pages. Kindly confirm receipt at your earliest convenience."),
      h("p", null, "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore."));
    // The rest of the job waits behind the active sheet (iOS feeder stack).
    const ghost2 = h("div", { class: "fxm-ghost g2 fxm-hide" });
    const ghost1 = h("div", { class: "fxm-ghost g1 fxm-hide" });
    // The body's shadow lives INSIDE each sheet (iOS outLayer overlay): it tilts,
    // splays and clips with the paper, and the eject keyframes counter-slide it
    // so it stays pinned at the slot while the paper moves underneath.
    const sheetShade = () => h("div", { class: "shade" });
    const outPage = h("div", { class: "fxm-outpage fxm-hide" }, sheetShade());
    // The landed pile: stays put under the next emerging sheet, so the tray is
    // never empty mid-send (iOS keeps every landed page in the out ZStack).
    const outBase = h("div", { class: "fxm-outpage base fxm-hide" }, sheetShade());
    let outHasSheet = false;
    const glowIn = h("div", { class: "fxm-glow gin" });
    const glowOut = h("div", { class: "fxm-glow gout" });
    const flash = h("div", { class: "fxm-keyflash", style: "opacity:0;left:0;top:0" });
    const el = h("div", { class: "fxm" },
      h("img", { class: "art", src: "img/fx_machine_full.png", alt: "Fax machine", draggable: "false" }),
      h("div", { class: "fxm-feedclip" }, ghost2, ghost1, feedPage),
      glowOut,
      h("div", { class: "fxm-outclip" }, outBase, outPage),
      glowIn, lcd, d1, d2, d3, startEl, flash);

    function set(o) {
      if (o.lcd != null) line1.textContent = o.lcd;
      if (o.sub != null) line2.textContent = o.sub;
      if (o.progress !== undefined) {
        segs.style.visibility = o.progress == null ? "hidden" : "visible";
        if (o.progress != null) {
          const on = Math.round(o.progress * 12);
          segs.querySelectorAll("i").forEach((b, i) => b.classList.toggle("on", i < on));
        }
      }
      if (o.state) {
        const s = o.state;   // ready | busy | fail | done
        lcd.classList.toggle("fail", s === "fail");
        led.className = `led ${s === "busy" ? "busy" : s === "fail" ? "fail" : ""}`;
        led.innerHTML = "";
        led.append(fxIcon(s === "fail" ? "warn" : s === "busy" ? "dots" : "check-bold", "62%"));
        d1.className = `fxm-dot d1 ${s === "ready" || s === "done" ? "on-ok" : ""}`;
        d2.className = `fxm-dot d2 ${s === "busy" ? "on-busy" : ""}`;
        d3.className = `fxm-dot d3 ${s === "fail" ? "on-fail" : ""}`;
      }
      if (o.startIcon || o.startLabel) {
        startEl.innerHTML = "";
        startEl.append(fxIcon(o.startIcon === "check" ? "check-bold" : (o.startIcon || "send"), "28%"), o.startLabel || "START");
      }
      if (o.breathe !== undefined) startEl.classList.toggle("breathe", !!o.breathe);
      if (o.feed !== undefined) feedPage.classList.toggle("fxm-hide", !o.feed);
      if (o.out !== undefined) {
        outPage.classList.toggle("fxm-hide", !o.out);
        if (!o.out) { outBase.classList.add("fxm-hide"); outHasSheet = false; }
      }
      if (o.stack !== undefined) {
        ghost1.classList.toggle("fxm-hide", o.stack < 1);
        ghost2.classList.toggle("fxm-hide", o.stack < 2);
      }
      if (o.glowIn !== undefined) glowIn.classList.toggle("on", !!o.glowIn);
      if (o.glowOut !== undefined) glowOut.classList.toggle("on", !!o.glowOut);
      if (o.sink !== undefined) feedPage.style.transform = `rotate(-8deg) translateY(${o.sink * 20}cqw)`;
      if (o.outImg) {
        outPage.innerHTML = "";
        outPage.append(h("img", { src: o.outImg, alt: "", draggable: "false" }));
      }
    }
    let feedTimer = null;
    // Failure: the page rises back out of the intake slot, the iOS scene's
    // "returned cover page" beat. Exact reverse of the sink.
    function returnPage(imgUrl, durMs) {
      clearTimeout(feedTimer);
      feedPage.classList.remove("fxm-hide");
      setSheetImg(imgUrl);
      glowIn.classList.remove("on");
      feedPage.style.transition = "none";
      feedPage.style.transform = "rotate(-8deg) translateY(58cqw)";
      void feedPage.offsetWidth;
      feedPage.style.transition = `transform ${durMs}ms var(--spring)`;
      feedPage.style.transform = "rotate(-8deg) translateY(0)";
    }
    function flashKey(k) {
      const spot = FXKEYS[k];
      if (!spot) { flash.style.opacity = "0"; return; }
      flash.textContent = k;
      flash.style.left = (spot[0] / 1199 * 100 - 4) + "cqw";
      flash.style.top = (spot[1] / 1199 * 100 - 4) + "cqw";
      flash.style.opacity = "1";
    }
    function flashOff() { flash.style.opacity = "0"; }
    // Per-page primitives, timed by the screen's choreography script exactly
    // like iOS runTransmission: lift (spring up), sink (0.5 s swallow), eject
    // (receipt slides onto the tray). The sheet hides itself after the sink.
    let seatedImg = null;
    function setSheetImg(imgUrl) {
      if (!imgUrl || imgUrl === seatedImg) return;
      seatedImg = imgUrl;
      feedPage.classList.add("has-img");
      feedPage.innerHTML = "";
      feedPage.append(h("img", { src: imgUrl, alt: "", draggable: "false" }));
    }
    // Seat a page standing in the hopper with no animation: iOS keeps the next
    // page visible behind the one being swallowed, so the feeder is never empty.
    function pageSeat(imgUrl) {
      clearTimeout(feedTimer);
      feedPage.classList.remove("fxm-hide");
      setSheetImg(imgUrl);
      feedPage.style.transition = "none";
      feedPage.style.transform = "rotate(-8deg) translateY(0)";
    }
    function pageLift(imgUrl) {
      if (feedPage.classList.contains("fxm-hide")) pageSeat(imgUrl);
      else setSheetImg(imgUrl);
      void feedPage.offsetWidth;
      feedPage.style.transition = "transform .38s var(--spring-firm)";
      feedPage.style.transform = "rotate(-6deg) translateY(-5cqw)";
    }
    function pageSink() {
      feedPage.style.transition = "transform .5s cubic-bezier(.55,0,.85,.45)";
      feedPage.style.transform = "rotate(-8deg) translateY(58cqw)";
      feedTimer = setTimeout(() => feedPage.classList.add("fxm-hide"), 520);
    }
    function ejectOut(imgUrl) {
      // Last landed sheet drops into the pile layer BEFORE the new content
      // goes in, so it stays visible under the emerging page.
      if (outHasSheet) {
        outBase.innerHTML = outPage.innerHTML;
        outBase.classList.remove("fxm-hide");
      }
      if (imgUrl) {
        outPage.innerHTML = "";
        outPage.append(h("img", { src: imgUrl, alt: "", draggable: "false" }), sheetShade());
      }
      outHasSheet = true;
      outPage.classList.remove("fxm-hide");
      outPage.classList.remove("eject");
      void outPage.offsetWidth;
      outPage.classList.add("eject");
    }
    // Delivery celebration, ported from iOS FXPaperConfetti: two staggered side
    // cannons of paper slips, chads and ribbons, a soft rain up top, sparkles
    // between. One shot, nothing drawn after 2.4 s. Drag physics in closed form.
    function confetti() {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const cv = h("canvas", { class: "fxm-confetti" });
      el.append(cv);
      const W = cv.offsetWidth || 500, H = cv.offsetHeight || 560;
      cv.width = W * 2; cv.height = H * 2;
      const ctx2 = cv.getContext("2d");
      if (!ctx2 || typeof ctx2.save !== "function") { cv.remove(); return; }
      ctx2.scale(2, 2);
      const m = Math.min(W, H);
      let sd = 7;
      const rnd = () => (sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
      const colors = ["#F7F5F0", "#F7F5F0", "#34D399", "#34D399", "#A7F3D0", "#F5B029", "#1F2430"];
      const pieces = [];
      for (let side = 0; side < 2; side++) {
        for (let k = 0; k < 26; k++) {
          const spread = (rnd() - 0.5) * 1.1;
          const speed = (0.9 + rnd() * 0.9) * m;
          const up = -(0.9 + rnd() * 0.7) * m;
          pieces.push({
            kind: rnd() < 0.2 ? "chad" : rnd() < 0.25 ? "ribbon" : "slip",
            x0: side === 0 ? -0.03 * W : 1.03 * W, y0: 0.74 * H,
            vx: (side === 0 ? 1 : -1) * speed * (1 - Math.abs(spread) * 0.5),
            vy: up * (1 - Math.abs(spread) * 0.3),
            delay: (side === 0 ? 0 : 0.15) + rnd() * 0.12,
            life: 1.5 + rnd() * 0.7,
            s: (0.014 + rnd() * 0.012) * m,
            rot: rnd() * Math.PI, rv: (rnd() - 0.5) * 9,
            c: colors[Math.floor(rnd() * colors.length)],
          });
        }
      }
      for (let k = 0; k < 16; k++) pieces.push({
        kind: "slip", x0: rnd() * W, y0: -0.05 * H, vx: (rnd() - 0.5) * 0.1 * m, vy: 0.12 * m,
        delay: rnd() * 0.8, life: 1.6 + rnd() * 0.8, s: (0.01 + rnd() * 0.008) * m,
        rot: rnd() * Math.PI, rv: (rnd() - 0.5) * 5, c: colors[Math.floor(rnd() * colors.length)],
      });
      const vT = 0.5 * m, lam = 2.2, t0 = performance.now();
      (function frame(nowMs) {
        const t = (nowMs - t0) / 1000;
        if (t >= 2.4) { cv.remove(); return; }
        ctx2.clearRect(0, 0, W, H);
        for (const p of pieces) {
          const tL = t - p.delay;
          if (tL <= 0 || tL >= p.life) continue;
          const a = tL > p.life - 0.55 ? (p.life - tL) / 0.55 : 1;
          const ex = (1 - Math.exp(-lam * tL)) / lam;
          const x = p.x0 + p.vx * ex;
          const y = p.y0 + (p.vy - vT) * ex + vT * tL;
          ctx2.save();
          ctx2.globalAlpha = a;
          ctx2.translate(x, y);
          ctx2.rotate(p.rot + p.rv * tL);
          ctx2.fillStyle = p.c;
          if (p.kind === "chad") { ctx2.beginPath(); ctx2.arc(0, 0, p.s * 0.45, 0, 7); ctx2.fill(); }
          else if (p.kind === "ribbon") ctx2.fillRect(-p.s * 0.16, -p.s * 1.4, p.s * 0.32, p.s * 2.8);
          else {
            // A paper slip: white ones get a faint printed line, like iOS's inked slips.
            ctx2.fillRect(-p.s * 0.7, -p.s * 0.45, p.s * 1.4, p.s * 0.9);
            if (p.c === "#F7F5F0") { ctx2.fillStyle = "rgba(31,36,48,.4)"; ctx2.fillRect(-p.s * 0.45, -p.s * 0.1, p.s * 0.9, p.s * 0.12); }
          }
          ctx2.restore();
        }
        requestAnimationFrame(frame);
      })(t0);
    }
    set({ progress: null, state: "ready", startIcon: "send", startLabel: "START", ...init });
    return { el, set, returnPage, pageSeat, pageLift, pageSink, ejectOut, flashKey, flashOff, confetti, outPage };
  }

  function Home() {
    const s = API.state();
    return h("div", { class: "screen" },
      topbar("home"),
      h("section", { class: "hero" },
        h("div", { class: "container grid" },
          h("div", null,
            h("div", { class: "eyebrow mono-eyebrow" }, "ONLINE FAX, NO MACHINE"),
            h("h1", { class: "display-xl", style: "margin-top:14px" }, "Your browser is a fax machine now."),
            h("p", { class: "lede" },
              "Send a fax in three steps, and get a real fax number that receives for you around the clock. No hardware, no phone line, no toner tantrums."),
            h("div", { class: "ctas" },
              h("a", { class: "btn btn-primary btn-big", href: "#/send" }, icon("send", 20), "Send a fax now"),
              paid()
                ? h("a", { class: "btn btn-secondary btn-big", href: "#/inbox" }, "Open your inbox")
                : h("a", { class: "btn btn-secondary btn-big", href: "#/pricing" }, "Get your fax number")),
            h("div", { class: "assurance" }, icon("seal", 18), "Encrypted in transit and at rest. HIPAA-friendly workflow.")),
          h("div", null, faxMachine({ lcd: "READY", sub: "Fax from your browser", breathe: true, feed: true, feedMeta: "4 pages · 312 kB" }).el))),
      h("div", { class: "strip" },
        h("div", { class: "container inner" },
          h("span", null, icon("doc", 20), "PDF, Word, Excel and photos"),
          h("span", null, icon("zap", 20), "Delivery confirmation in minutes"),
          h("span", null, icon("phone-in", 20), "A real number that receives 24/7"))),
      h("div", { class: "marquee", "aria-hidden": "true" },
        h("div", { class: "track" },
          // Two identical halves: the keyframe slides -50% for a seamless loop.
          ...[0, 1].flatMap(() =>
            ["SEND A FAX", "GET YOUR NUMBER", "SIGN ONLINE", "DELIVERY RECEIPTS", "NO HARDWARE", "NO PHONE LINE"]
              .map(t => h("span", null, `${t} ·`))))),
      h("section", { class: "section" },
        h("div", { class: "container" },
          h("div", { class: "section-head" },
            h("h2", { class: "display-l" }, "Everything a fax machine does. Nothing it smells like."),
            h("p", null, "Fax covers both directions: send one-off faxes right away, and keep a dedicated line for everything that comes back.")),
          h("div", { class: "feature-grid" },
            h("div", { class: "card", "data-reveal": "" },
              h("span", { class: "bubble", style: "background:var(--success-soft);color:var(--success)" }, icon("arrow-out", 22)),
              h("h3", null, "Send in three steps"),
              h("p", null, "Upload the document, type the number, press send. Watch every page go through live, with a delivery receipt at the end.")),
            h("div", { class: "card", "data-reveal": "", style: "--reveal-delay:.08s" },
              h("span", { class: "bubble", style: "background:var(--warning-soft);color:var(--warning)" }, icon("phone-in", 22)),
              h("h3", null, "Receive on your own number"),
              h("p", null, "Pick a number in the city you like. Incoming faxes land in your inbox as clean PDFs, with an unread badge so nothing slips.")),
            h("div", { class: "card", "data-reveal": "", style: "--reveal-delay:.16s" },
              h("span", { class: "bubble", style: "background:var(--accent-soft)" }, icon("sign", 22)),
              h("h3", null, "Sign and fix before sending"),
              h("p", null, "Add a cover page, crop a crooked scan, and draw your signature right on the page. No printer round-trips.")))),
      ),
      h("section", { class: "section", style: "padding-top:30px" },
        h("div", { class: "container narrow" },
          h("div", { class: "section-head" },
            h("h2", { class: "display-l" }, "How sending works"),
            h("p", null, "The whole flow takes about a minute.")),
          h("div", { class: "card", "data-reveal": "" },
            ...[["1", "Upload your document", "Drop in a PDF, Word file or photos. We flatten everything to crisp fax pages."],
              ["2", "Enter the fax number", "Type it or pick a saved contact. Add an optional cover page note."],
              ["3", "Press send and watch", "Pages stream one by one. You get a confirmation the other machine answered."],
            ].map(([n, t, sub], i) =>
              h("div", { class: "row", style: `padding:22px 26px;${i ? "border-top:1px solid var(--hairline)" : ""}` },
                h("span", { class: "step on", style: "flex:none" }, h("span", { class: "n" }, n)),
                h("span", { class: "grow", style: "margin-left:6px" },
                  h("div", { class: "card-title" }, t),
                  h("div", { class: "subhead muted mt6" }, sub))))),
          h("div", { style: "text-align:center;margin-top:34px" },
            h("a", { class: "btn btn-primary btn-big", href: "#/send" }, "Start a fax")))),
      h("section", { class: "section", style: "padding-top:20px" },
        h("div", { class: "container" },
          h("div", { class: "spotlight", "data-reveal": "", style: "padding:46px;display:flex;gap:40px;align-items:center;flex-wrap:wrap" },
            h("div", { style: "flex:1;min-width:280px" },
              h("div", { class: "eyebrow" }, "YOUR NUMBER"),
              h("h2", { class: "display-m", style: "margin-top:10px" }, s.number ? "Your line is set up." : "Faxes find you."),
              h("p", { class: "body-text", style: "margin-top:10px;max-width:520px" },
                s.number
                  ? `You are receiving on ${fmtPhone(s.number.e164)}. Everything that arrives lands in your inbox as a PDF.`
                  : "Claim a dedicated fax number and we answer it for you around the clock. Incoming pages become searchable PDFs in your inbox."),
              h("a", { class: "btn btn-ondark", style: "margin-top:24px", href: s.number ? "#/inbox" : "#/pricing" },
                s.number ? "Open your inbox" : "Pick your number")),
            h("div", { class: "card", style: "background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.14);padding:24px 28px;min-width:260px" },
              h("div", { class: "flex gap14" },
                h("span", { class: "bubble round in" }, icon("arrow-in", 20)),
                h("span", null,
                  h("div", { class: "headline", style: "color:#fff" }, fmtPhone("+14155550134")),
                  h("div", { class: "meta", style: "color:rgba(255,255,255,.6)" }, "Received · 2 pages · just now"))),
              h("div", { class: "flex gap14 mt14" },
                h("span", { class: "bubble round in" }, icon("arrow-in", 20)),
                h("span", null,
                  h("div", { class: "headline", style: "color:#fff" }, fmtPhone("+16505550164")),
                  h("div", { class: "meta", style: "color:rgba(255,255,255,.6)" }, "Received · 5 pages · 1h ago"))))))),
      h("section", { class: "section", style: "padding-top:20px" },
        h("div", { class: "container" },
          h("div", { class: "section-head" },
            h("h2", { class: "display-l" }, "Built like a vault, not a copier."),
            h("p", null, "Faxing survives in medicine and law because it is point to point. We keep that promise on the web.")),
          h("div", { class: "trust-grid" },
            ...[["lock", "Encrypted in transit", "Every page travels over an encrypted connection from your browser to the far machine."],
              ["shield", "Encrypted at rest", "Stored faxes stay encrypted until you open them. Delete one and it is gone."],
              ["check", "Delivery receipts", "A timestamped receipt records the moment the receiving machine answered."],
              ["seal", "HIPAA-friendly workflow", "Point-to-point delivery with an audit trail: the reason regulated teams still fax."],
            ].map(([ic, t, sub], i) => h("div", { class: "card", "data-reveal": "", style: `--reveal-delay:${i * 0.07}s` },
              h("span", { class: "bubble" }, icon(ic, 22)),
              h("h3", null, t),
              h("p", null, sub)))))),
      h("section", { class: "section", style: "padding-top:20px" },
        h("div", { class: "container narrow", "data-reveal": "", style: "text-align:center" },
          h("div", { class: "eyebrow mono-eyebrow" }, "PRICING"),
          h("h2", { class: "display-l", style: "margin-top:12px" }, "One product. Three billing speeds."),
          h("p", { class: "subhead muted", style: "margin-top:10px" },
            `From ${API.PLANS.find(p => p.id === "weekly").price} a week. No setup fee, no per-page fees, cancel anytime.`),
          h("a", { class: "btn btn-primary btn-big", style: "margin-top:24px", href: "#/pricing" }, "See pricing"))),
      h("section", { class: "section", style: "padding-top:20px" },
        h("div", { class: "container narrow" },
          h("div", { class: "section-head" },
            h("h2", { class: "display-l" }, "Questions, answered.")),
          h("div", { class: "card faq-card", "data-reveal": "" },
            faqItem("Can I really send a fax from my browser?",
              "Yes. Upload a PDF, Word file or photos, type the number and press send. The pages transmit over a real fax line and you watch them go through live."),
            faqItem("Is online faxing secure?",
              "Faxes are encrypted in transit and at rest, and every delivery gets a timestamped receipt. Faxing stays point to point: there is no inbox sitting in the middle."),
            faqItem("Do I need a phone line or any hardware?",
              "No. The dialing, handshake and busy-line retries all happen on our side. Your browser is the whole machine."),
            faqItem("How do I receive faxes?",
              "Subscribe to claim your own number. Anything sent to it lands in your inbox as a clean PDF, and your iPhone gets a push the second it arrives."),
            faqItem("Does it work with the iPhone app?",
              "Yes. The web and the iPhone app share one account: your number, inbox and sent faxes stay in sync, so a fax started on one is waiting on the other.")))),
      h("section", { class: "section", style: "padding-top:20px" },
        h("div", { class: "container narrow" },
          h("div", { class: "card app-dl", "data-reveal": "" },
            h("img", { class: "app-dl-icon", src: "img/app-icon-192.png", alt: "Fax app icon" }),
            h("div", { class: "eyebrow mono-eyebrow", style: "margin-top:20px" }, "IPHONE APP"),
            h("h2", { class: "display-m", style: "margin-top:12px" }, "Take Fax with you."),
            h("p", { class: "subhead muted", style: "margin-top:10px;max-width:460px;margin-left:auto;margin-right:auto" },
              "The same account in your pocket: your number, inbox and sent faxes stay in sync. Send from Files, Photos or a scan, and a push tells you the second a fax arrives."),
            appStoreBadge()))),
      footer());
  }

  // ================================================================ send wizard
  function wiz() {
    if (!App.memory.wizard) App.memory.wizard = { step: 1, to: "", coverOn: false, cover: "", pages: [] };
    return App.memory.wizard;
  }

  // ---------------- page engine ----------------
  // Every wizard page is a real raster (JPEG data URL), whether it came from a
  // picked photo, a PDF page, a text file or the demo generator: crop, signature,
  // reorder and the transmit feed all work on the same object shape.
  const PAGE_W = 620, PAGE_H = 804;
  const MAX_PAGES = 20;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function newPage(img, name) {
    return {
      id: "p" + Math.random().toString(36).slice(2, 7),
      img, name: name || "Document",
      kB: Math.max(8, Math.round(img.length * 0.75 / 1024)),
    };
  }

  function pageCanvas(hgt) {
    const c = document.createElement("canvas");
    c.width = PAGE_W; c.height = hgt || PAGE_H;
    const x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
    return [c, x];
  }

  // iOS FaxExport.grayscaleOriginal twin: a fax is always grayscale, so pages
  // flatten to gray PIXELS at import. Done per pixel (Rec.601 luma) because
  // ctx.filter = "grayscale(1)" is a silent no-op in Safari.
  function grayCanvas(c) {
    const x = c.getContext("2d");
    if (!x || !x.getImageData) return c;
    const d = x.getImageData(0, 0, c.width, c.height);
    const p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const g = (p[i] * 299 + p[i + 1] * 587 + p[i + 2] * 114) / 1000;
      p[i] = p[i + 1] = p[i + 2] = g;
    }
    x.putImageData(d, 0, 0);
    return c;
  }

  function samplePage(idx) {
    const [c, x] = pageCanvas();
    x.fillStyle = "#1c1c1e"; x.font = "700 30px 'Hanken Grotesk', sans-serif";
    x.fillText("Document", 48, 80);
    x.fillStyle = "#9a9aa0"; x.font = "500 16px 'IBM Plex Mono', monospace";
    x.fillText(`Page ${(idx || 0) + 1}`, 48, 110);
    x.strokeStyle = "#e4e4e8"; x.beginPath(); x.moveTo(48, 134); x.lineTo(PAGE_W - 48, 134); x.stroke();
    x.fillStyle = "#55555a"; x.font = "400 16px 'Hanken Grotesk', sans-serif";
    const words = ("lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt " +
      "ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris").split(" ");
    let line = "", y = 176, wi = ((idx || 0) * 5) % words.length;
    while (y < PAGE_H - 70) {
      line += words[wi % words.length] + " "; wi++;
      if (x.measureText(line).width > PAGE_W - 110) { x.fillText(line, 48, y); line = ""; y += 28; }
    }
    return newPage(c.toDataURL("image/jpeg", 0.8));
  }

  function coverImage(note, toStr, fromStr) {
    const [c, x] = pageCanvas();
    x.fillStyle = "#1c1c1e"; x.font = "700 34px 'Hanken Grotesk', sans-serif";
    x.fillText("Fax cover page", 48, 92);
    x.fillStyle = "#9a9aa0"; x.font = "500 16px 'IBM Plex Mono', monospace";
    x.fillText(`TO    ${toStr}`, 48, 142);
    x.fillText(`FROM  ${fromStr}`, 48, 170);
    x.strokeStyle = "#e4e4e8"; x.beginPath(); x.moveTo(48, 198); x.lineTo(PAGE_W - 48, 198); x.stroke();
    x.fillStyle = "#2c2c2e"; x.font = "500 19px 'Hanken Grotesk', sans-serif";
    let line = "", y = 246;
    for (const word of (note || "").split(/\s+/)) {
      const probe = line ? line + " " + word : word;
      if (x.measureText(probe).width > PAGE_W - 110) { x.fillText(line, 48, y); line = word; y += 30; }
      else line = probe;
      if (y > PAGE_H - 70) break;
    }
    if (line && y <= PAGE_H - 70) x.fillText(line, 48, y);
    return newPage(c.toDataURL("image/jpeg", 0.85), "Cover page");
  }

  function faxifyToPage(imgEl, name) {
    const [c, x] = pageCanvas();
    const s = Math.min(PAGE_W / imgEl.width, PAGE_H / imgEl.height);
    const w2 = imgEl.width * s, h2 = imgEl.height * s;
    x.drawImage(imgEl, (PAGE_W - w2) / 2, (PAGE_H - h2) / 2, w2, h2);
    return newPage(grayCanvas(c).toDataURL("image/jpeg", 0.8), name);
  }

  // pdf.js only loads the moment the first PDF is picked.
  let pdfjsLoading = null;
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve();
    if (!pdfjsLoading) pdfjsLoading = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
      s.onload = () => {
        pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        res();
      };
      s.onerror = () => { pdfjsLoading = null; rej(new Error("pdf.js failed to load")); };
      document.head.append(s);
    });
    return pdfjsLoading;
  }

  async function pdfToPages(file, room) {
    await loadPdfJs();
    const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
    const out = [];
    for (let p = 1; p <= Math.min(pdf.numPages, room); p++) {
      const page = await pdf.getPage(p);
      const scale = PAGE_W / page.getViewport({ scale: 1 }).width;
      const vp = page.getViewport({ scale });
      const c = document.createElement("canvas");
      c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      const x = c.getContext("2d");
      x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: x, viewport: vp }).promise;
      out.push(newPage(grayCanvas(c).toDataURL("image/jpeg", 0.8), file.name));
    }
    return out;
  }

  async function textToPages(file, room) {
    const text = await file.text();
    const lines = text.split(/\r?\n/);
    const out = [];
    let li = 0;
    while (li < lines.length && out.length < room) {
      const [c, x] = pageCanvas();
      x.fillStyle = "#2c2c2e"; x.font = "400 15px 'IBM Plex Mono', monospace";
      for (let y = 64; y < PAGE_H - 50 && li < lines.length; y += 24, li++) {
        x.fillText(lines[li].slice(0, 64), 44, y);
      }
      out.push(newPage(c.toDataURL("image/jpeg", 0.8), file.name));
    }
    return out.length ? out : [newPage(pageCanvas()[0].toDataURL("image/jpeg", 0.8), file.name)];
  }

  function placeholderPage(file) {
    const [c, x] = pageCanvas();
    x.fillStyle = "#1c1c1e"; x.font = "700 26px 'Hanken Grotesk', sans-serif";
    x.fillText(file.name.slice(0, 32), 48, 90);
    x.fillStyle = "#9a9aa0"; x.font = "400 16px 'Hanken Grotesk', sans-serif";
    x.fillText("Preview not available in the demo.", 48, 130);
    x.fillText("This file renders to fax pages on the server.", 48, 156);
    return newPage(c.toDataURL("image/jpeg", 0.8), file.name);
  }

  async function filesToPages(files, room) {
    const out = [];
    for (const f of files) {
      if (out.length >= room) break;
      try {
        if (f.type.startsWith("image/")) {
          const url = URL.createObjectURL(f);
          const im = await new Promise((res, rej) => {
            const i = new Image();
            i.onload = () => res(i); i.onerror = rej; i.src = url;
          });
          out.push(faxifyToPage(im, f.name));
          URL.revokeObjectURL(url);
        } else if (f.type === "application/pdf" || /\.pdf$/i.test(f.name)) {
          out.push(...await pdfToPages(f, room - out.length));
        } else if (f.type.startsWith("text/") || /\.(txt|csv|md)$/i.test(f.name)) {
          out.push(...await textToPages(f, room - out.length));
        } else {
          out.push(placeholderPage(f));
        }
      } catch {
        out.push(placeholderPage(f));
      }
    }
    return out.slice(0, room);
  }

  function stepper(step) {
    const st = (n, t) => h("span", { class: `step ${step === n ? "on" : step > n ? "done" : ""}` },
      h("span", { class: "n" }, step > n ? icon("check", 18) : String(n)), h("span", { class: "t" }, t));
    return h("div", { class: "stepper" }, st(1, "Upload"), h("span", { class: "step-line" }), st(2, "Fax number"), h("span", { class: "step-line" }), st(3, "Send"));
  }

  function SendWizard() {
    const w = wiz();
    const body = w.step === 1 ? stepUpload(w) : w.step === 2 ? stepNumber(w) : stepReview(w);
    return h("div", { class: "screen" },
      topbar("send"),
      h("div", { class: "container", style: "padding:30px 0 10px" }, stepper(w.step)),
      body);
  }

  function wizardBar(hint, backStep, nextLabel, nextOk, onNext) {
    return h("div", { class: "wizard-bar" },
      h("div", { class: "container inner" },
        h("span", { class: "hint" }, hint),
        h("span", { class: "flex gap10" },
          backStep != null ? h("button", { class: "btn btn-ghost", onclick: () => { wiz().step = backStep; App.rerender(); } }, icon("chev-l", 18), "Back") : null,
          h("button", { class: "btn btn-primary btn-big", disabled: !nextOk || null, onclick: onNext }, nextLabel, icon("chev-r", 18)))));
  }

  function stepUpload(w) {
    let busy = false;
    async function addFiles(fileList) {
      const files = Array.from(fileList || []);
      if (!files.length || busy) return;
      const room = MAX_PAGES - w.pages.length;
      if (room <= 0) { toast(`${MAX_PAGES} pages is the limit`, "warn"); return; }
      busy = true;
      toast("Preparing pages", "doc");
      try {
        const made = await filesToPages(files, room);
        w.pages.push(...made);
        toast(`${pages(made.length)} added`, "doc");
      } catch {
        toast("Could not read that file", "warn");
      }
      busy = false;
      App.rerender(true);
    }
    const fileInput = h("input", {
      type: "file", multiple: true, accept: ".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv,.md,image/*",
      style: "display:none",
      onchange: (e) => { const picked = Array.from(e.target.files); e.target.value = ""; addFiles(picked); },
    });
    const zone = h("div", {
      class: "dropzone",
      ondragover: (e) => { e.preventDefault(); zone.classList.add("over"); },
      ondragleave: () => zone.classList.remove("over"),
      ondrop: (e) => { e.preventDefault(); zone.classList.remove("over"); addFiles(e.dataTransfer.files); },
    },
      icon("scan", 44, "muted"),
      h("h3", null, "Drop your document here"),
      h("p", null, "or press the button below to pick it from your computer"),
      h("button", { class: "btn btn-primary btn-big", style: "margin-top:22px", onclick: () => fileInput.click() }, icon("doc", 20), "Choose a document"),
      fileInput);

    // Drag a thumb to reorder: the page follows the pointer, the thumb under it
    // is marked as the drop slot, and the order commits on release. A click
    // without movement opens the page preview (crop / sign / remove).
    let grid = null;
    function thumbDrag(e, el, i) {
      if (e.button) return;
      const sx = e.clientX, sy = e.clientY;
      let moving = false, target = -1;
      el.setPointerCapture(e.pointerId);
      const clearMarks = () => grid && grid.querySelectorAll(".drop-target").forEach(n => n.classList.remove("drop-target"));
      const move = (ev) => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moving && Math.hypot(dx, dy) > 8) { moving = true; el.classList.add("drag-live"); }
        if (!moving) return;
        ev.preventDefault();
        el.style.transform = `translate(${dx}px,${dy}px) rotate(2deg)`;
        const under = document.elementFromPoint(ev.clientX, ev.clientY);
        const t = under && under.closest ? under.closest(".page-thumb[data-i]") : null;
        clearMarks();
        target = -1;
        if (t && t !== el) { t.classList.add("drop-target"); target = +t.dataset.i; }
      };
      const up = () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.removeEventListener("pointercancel", up);
        if (!moving) { openPagePreview(w, i); return; }
        el.classList.remove("drag-live");
        el.style.transform = "";
        clearMarks();
        if (target >= 0 && target !== i) {
          const [pg] = w.pages.splice(i, 1);
          w.pages.splice(target, 0, pg);
          App.rerender(true);
        }
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
    }
    const thumb = (p, i) => {
      const el = h("div", { class: "page-thumb", "data-i": i, role: "button", tabindex: "0", "aria-label": `Page ${i + 1}: preview, or drag to reorder` },
        h("img", { src: p.img, alt: "", draggable: "false" }),
        h("button", {
          class: "rm", "aria-label": "Remove page",
          onpointerdown: (e) => e.stopPropagation(),
          onclick: (e) => { e.stopPropagation(); w.pages.splice(i, 1); App.rerender(true); },
        }, icon("x", 14)),
        h("span", { class: "n" }, i + 1));
      el.addEventListener("pointerdown", (e) => thumbDrag(e, el, i));
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPagePreview(w, i); } });
      return el;
    };
    const thumbs = w.pages.length ? h("div", null,
      h("div", { class: "flex", style: "justify-content:space-between;margin:28px 0 14px" },
        h("span", { class: "section-title" }, "Your pages"),
        h("span", { class: "mono meta faint" }, "tap a page to crop or sign · drag to reorder")),
      grid = h("div", { class: "page-grid" },
        ...w.pages.map(thumb),
        h("button", { class: "page-thumb add-tile", "aria-label": "Add pages", onclick: () => fileInput.click() }, icon("plus", 26)))) : null;

    return h("div", null,
      h("div", { class: "container narrow", style: "padding-top:34px" },
        h("div", { class: "card card-pad" },
          h("div", { class: "flex", style: "justify-content:space-between;margin-bottom:18px" },
            h("span", { class: "card-title" }, "Your document"),
            h("span", { class: "mono meta faint" }, `${w.pages.length} of 20 pages`)),
          zone,
          h("p", { class: "subhead muted", style: "margin-top:18px" },
            "Works with PDF, Word (DOCX), Excel (XLSX), text files and photos (JPG, PNG, HEIC, TIFF) up to 25 MB each. Photos are shrunk to fax size automatically. Everything you upload is encrypted."),
          thumbs)),
      wizardBar(
        // A cover-only fax is valid (iOS ComposeModel.hasContent): pages are optional.
        w.pages.length ? `${pages(w.pages.length)} ready` : "Add a document, or continue with just a cover page",
        null, "Next: fax number", true,
        () => { w.step = 2; App.rerender(); }));
  }

  function openPagePreview(w, i) {
    const p = w.pages[i];
    if (!p) return;
    const sheet = openSheet(h("div", null,
      h("div", { class: "sheet-head" },
        h("span", { class: "title" }, `Page ${i + 1} of ${w.pages.length}`),
        h("button", { class: "icon-btn", "aria-label": "Close", onclick: () => sheet.close() }, icon("x", 20))),
      h("div", { class: "preview-wrap" }, h("img", { src: p.img, alt: `Page ${i + 1}`, draggable: "false" })),
      h("div", { class: "caption faint", style: "text-align:center;margin-top:10px" }, `${p.name} · ${p.kB} kB${p.signed ? " · signed" : ""}`),
      h("div", { class: "flex gap10 mt14", style: "justify-content:center;flex-wrap:wrap" },
        h("button", { class: "btn btn-secondary", onclick: () => { sheet.close(); openCrop(w, i); } }, icon("crop", 18), "Crop"),
        h("button", { class: "btn btn-secondary", onclick: () => { sheet.close(); openSign(w, i); } }, icon("sign", 18), "Sign"),
        h("button", { class: "btn btn-ghost", style: "color:var(--danger)", onclick: () => { w.pages.splice(i, 1); sheet.close(); App.rerender(true); } }, icon("x", 18), "Remove"))));
  }

  function openCrop(w, i) {
    const p = w.pages[i];
    if (!p) return;
    const rect = { x: 8, y: 8, w: 84, h: 84 };   // percent of the page
    const frame = h("div", { class: "crop-box" },
      ...["nw", "ne", "sw", "se"].map(hn => h("span", { class: `ch ch-${hn}`, "data-h": hn })));
    const stage = h("div", { class: "crop-stage2" },
      h("img", { src: p.img, alt: "Page to crop", draggable: "false" }),
      frame);
    const paint = () => {
      frame.style.left = rect.x + "%"; frame.style.top = rect.y + "%";
      frame.style.width = rect.w + "%"; frame.style.height = rect.h + "%";
    };
    paint();
    stage.addEventListener("pointerdown", (e) => {
      const hn = e.target.dataset ? e.target.dataset.h : null;
      if (e.target !== frame && !hn) return;
      e.preventDefault();
      e.target.setPointerCapture(e.pointerId);
      const r0 = { ...rect };
      const b = stage.getBoundingClientRect();
      const sx = e.clientX, sy = e.clientY;
      const move = (ev) => {
        const dx = (ev.clientX - sx) / b.width * 100, dy = (ev.clientY - sy) / b.height * 100;
        if (!hn) {
          rect.x = clamp(r0.x + dx, 0, 100 - r0.w);
          rect.y = clamp(r0.y + dy, 0, 100 - r0.h);
        } else {
          if (hn.includes("w")) { const nx = clamp(r0.x + dx, 0, r0.x + r0.w - 15); rect.w = r0.w + (r0.x - nx); rect.x = nx; }
          if (hn.includes("e")) rect.w = clamp(r0.w + dx, 15, 100 - r0.x);
          if (hn.includes("n")) { const ny = clamp(r0.y + dy, 0, r0.y + r0.h - 15); rect.h = r0.h + (r0.y - ny); rect.y = ny; }
          if (hn.includes("s")) rect.h = clamp(r0.h + dy, 15, 100 - r0.y);
        }
        paint();
      };
      const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); };
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
    });
    function apply() {
      const im = new Image();
      im.onload = () => {
        const c = document.createElement("canvas");
        c.width = Math.max(60, Math.round(im.width * rect.w / 100));
        c.height = Math.max(60, Math.round(im.height * rect.h / 100));
        const x = c.getContext("2d");
        x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
        x.drawImage(im, im.width * rect.x / 100, im.height * rect.y / 100,
          im.width * rect.w / 100, im.height * rect.h / 100, 0, 0, c.width, c.height);
        const img = c.toDataURL("image/jpeg", 0.85);
        // Cropping bakes any signature layer into the new raster (the layer's
        // normalized coordinates no longer match the cropped base).
        w.pages[i] = { ...p, img, base: null, sigs: [], kB: Math.max(8, Math.round(img.length * 0.75 / 1024)) };
        sheet.close();
        toast("Page cropped", "crop");
        App.rerender(true);
      };
      im.src = p.img;
    }
    const sheet = openSheet(h("div", null,
      h("div", { class: "sheet-head" },
        h("span", { class: "title" }, "Crop page"),
        h("button", { class: "icon-btn", "aria-label": "Close", onclick: () => sheet.close() }, icon("x", 20))),
      h("p", { class: "caption faint", style: "text-align:center" }, "Drag the frame to move it, the corners to resize."),
      stage,
      h("div", { class: "flex gap10 mt14", style: "justify-content:flex-end" },
        h("button", { class: "btn btn-ghost", onclick: () => sheet.close() }, "Cancel"),
        h("button", { class: "btn btn-primary", onclick: apply }, icon("crop", 18), "Apply crop"))));
  }

  // iOS SignatureSheet twin. Signatures are a LAYER over the page base, each
  // one a normalized center + width fraction: tap to select, drag to move,
  // corner handle to resize, X to delete, ink shades for the selected one,
  // "Add signature" for more. Apply composites base + layer into the page
  // image but keeps the layer, so reopening stays editable.
  const INK_SHADES = [0, 0.33, 0.66, 1];

  function loadImg(src) {
    return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  }

  // UIImage.tintedByAlpha twin: recolour strokes, keep their alpha shape.
  async function tintMask(maskUrl, shade) {
    const im = await loadImg(maskUrl);
    const c = document.createElement("canvas");
    c.width = im.width; c.height = im.height;
    const x = c.getContext("2d");
    const v = Math.round(shade * 255);
    x.fillStyle = `rgb(${v},${v},${v})`;
    x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = "destination-in";
    x.drawImage(im, 0, 0);
    return c.toDataURL("image/png");
  }

  function openSign(w, i) {
    const p = w.pages[i];
    if (!p) return;
    const base = p.base || p.img;
    const sigs = (p.sigs || []).map(s => ({ ...s }));
    let sel = sigs.length ? sigs[sigs.length - 1].id : null;

    const root = h("div", null);
    const sheet = openSheet(root);

    // ---------------- edit view: page with the signature layer ----------------
    const pageIm = h("img", { src: base, alt: "Page", draggable: "false" });
    const stage = h("div", { class: "sign-stage" }, pageIm);
    pageIm.addEventListener("load", () => {
      stage.style.aspectRatio = `${pageIm.naturalWidth} / ${pageIm.naturalHeight}`;
      renderSigs();
    });
    stage.addEventListener("pointerdown", (e) => { if (e.target === stage) select(null); });

    const swatchRow = h("div", { class: "flex", style: "gap:8px" });

    function stageBox() { return stage.getBoundingClientRect(); }

    function placeEl(el, s) {
      const R = stageBox();
      const w2 = s.wf * R.width, h2 = w2 * s.ar;
      el.style.left = (s.cx * R.width - w2 / 2) + "px";
      el.style.top = (s.cy * R.height - h2 / 2) + "px";
      el.style.width = w2 + "px";
      el.style.height = h2 + "px";
    }

    function select(id) {
      sel = id;
      stage.querySelectorAll(".sig-item").forEach(el => el.classList.toggle("sel", el.dataset.id === id));
      syncBar();
    }

    function renderSigs() {
      stage.querySelectorAll(".sig-item").forEach(el => el.remove());
      if (!stageBox().width) return;
      for (const s of sigs) {
        const el = h("div", { class: "sig-item" + (s.id === sel ? " sel" : "") },
          h("img", { src: s.url, alt: "Signature", draggable: "false" }),
          h("button", { class: "sig-x", "aria-label": "Delete signature" }, icon("x", 12)),
          h("div", { class: "sig-rs", "aria-label": "Resize signature" }));
        el.dataset.id = s.id;
        placeEl(el, s);

        el.addEventListener("pointerdown", (e) => {
          if (e.target.closest(".sig-x") || e.target.closest(".sig-rs")) return;
          e.preventDefault();
          select(s.id);
          el.setPointerCapture(e.pointerId);
          const R = stageBox();
          const start = { cx: s.cx, cy: s.cy, px: e.clientX, py: e.clientY };
          const move = (ev) => {
            s.cx = Math.min(Math.max(start.cx + (ev.clientX - start.px) / R.width, 0), 1);
            s.cy = Math.min(Math.max(start.cy + (ev.clientY - start.py) / R.height, 0), 1);
            placeEl(el, s);
          };
          const up = () => {
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerup", up);
            el.removeEventListener("pointercancel", up);
          };
          el.addEventListener("pointermove", move);
          el.addEventListener("pointerup", up);
          el.addEventListener("pointercancel", up);
        });

        el.querySelector(".sig-x").addEventListener("click", (e) => {
          e.stopPropagation();
          const idx = sigs.findIndex(t => t.id === s.id);
          if (idx < 0) return;
          sigs.splice(idx, 1);
          sel = sigs.length ? sigs[Math.min(idx, sigs.length - 1)].id : null;
          renderSigs(); syncBar();
        });

        const rs = el.querySelector(".sig-rs");
        rs.addEventListener("pointerdown", (e) => {
          e.stopPropagation(); e.preventDefault();
          select(s.id);
          rs.setPointerCapture(e.pointerId);
          const move = (ev) => {
            const R = stageBox();
            const half = Math.max(ev.clientX - R.left - s.cx * R.width, 8);
            s.wf = Math.min(Math.max(half * 2 / R.width, 0.08), 1);
            placeEl(el, s);
          };
          const up = () => {
            rs.removeEventListener("pointermove", move);
            rs.removeEventListener("pointerup", up);
            rs.removeEventListener("pointercancel", up);
          };
          rs.addEventListener("pointermove", move);
          rs.addEventListener("pointerup", up);
          rs.addEventListener("pointercancel", up);
        });

        stage.append(el);
      }
    }

    function syncBar() {
      swatchRow.innerHTML = "";
      const cur = sigs.find(t => t.id === sel);
      for (const shade of INK_SHADES) {
        const dot = h("span", { class: "dot" });
        dot.style.background = `rgb(${Math.round(shade * 255)},${Math.round(shade * 255)},${Math.round(shade * 255)})`;
        const b = h("button", { class: "ink-swatch" + (cur && Math.abs(cur.shade - shade) < 0.05 ? " sel" : ""), "aria-label": "Ink shade" }, dot);
        if (!cur) b.disabled = true;
        b.addEventListener("click", async () => {
          const s2 = sigs.find(t => t.id === sel);
          if (!s2) return;
          s2.shade = shade;
          s2.url = await tintMask(s2.mask, shade);
          const im2 = stage.querySelector(`.sig-item[data-id="${s2.id}"] img`);
          if (im2) im2.src = s2.url;
          syncBar();
        });
        swatchRow.append(b);
      }
    }

    async function apply() {
      try {
        const im = await loadImg(base);
        const c = document.createElement("canvas");
        c.width = im.width; c.height = im.height;
        const x = c.getContext("2d");
        x.drawImage(im, 0, 0);
        for (const s of sigs) {
          const si = await loadImg(s.url);
          const w2 = s.wf * c.width, h2 = w2 * s.ar;
          x.drawImage(si, s.cx * c.width - w2 / 2, s.cy * c.height - h2 / 2, w2, h2);
        }
        const img = c.toDataURL("image/jpeg", 0.85);
        w.pages[i] = { ...p, img, base, sigs, signed: sigs.length > 0, kB: Math.max(8, Math.round(img.length * 0.75 / 1024)) };
        sheet.close();
        toast(sigs.length ? "Page signed" : "Signatures removed", "sign");
        App.rerender(true);
      } catch {
        toast("Could not apply the signature", "sign");
      }
    }

    function showEdit() {
      root.innerHTML = "";
      root.append(
        h("div", { class: "sheet-head" },
          h("span", { class: "title" }, "Signature"),
          h("button", { class: "icon-btn", "aria-label": "Close", onclick: () => sheet.close() }, icon("x", 20))),
        h("p", { class: "caption faint", style: "text-align:center" }, "Tap a signature to select it. Drag to move, corner to resize."),
        stage,
        h("div", { class: "flex mt14", style: "justify-content:space-between;align-items:center" },
          swatchRow,
          h("button", { class: "btn btn-ghost", onclick: () => showDraw() }, icon("plus", 18), "Add signature")),
        h("div", { class: "flex gap10 mt14", style: "justify-content:flex-end" },
          h("button", { class: "btn btn-ghost", onclick: () => sheet.close() }, "Cancel"),
          h("button", { class: "btn btn-primary", onclick: apply }, icon("sign", 18), "Apply")));
      syncBar();
      requestAnimationFrame(renderSigs);
    }

    // ---------------- draw view: the add-signature pad ----------------
    function showDraw() {
      root.innerHTML = "";
      const pad = h("canvas", { class: "sig-pad" });
      let drew = false, ctx = null;
      function addFromPad() {
        if (!drew || !ctx) { toast("Draw a signature first", "sign"); return; }
        // Trim to the ink's bounding box so resizing scales strokes, not padding.
        const d = ctx.getImageData(0, 0, pad.width, pad.height).data;
        let minX = pad.width, minY = pad.height, maxX = 0, maxY = 0;
        for (let yy = 0; yy < pad.height; yy++) {
          for (let xx = 0; xx < pad.width; xx++) {
            if (d[(yy * pad.width + xx) * 4 + 3] > 10) {
              if (xx < minX) minX = xx;
              if (xx > maxX) maxX = xx;
              if (yy < minY) minY = yy;
              if (yy > maxY) maxY = yy;
            }
          }
        }
        if (maxX <= minX || maxY <= minY) { toast("Draw a signature first", "sign"); return; }
        const pw = maxX - minX + 1, ph = maxY - minY + 1;
        const m = Math.round(Math.max(pw, ph) * 0.04);
        const c = document.createElement("canvas");
        c.width = pw + m * 2; c.height = ph + m * 2;
        c.getContext("2d").drawImage(pad, minX, minY, pw, ph, m, m, pw, ph);
        const mask = c.toDataURL("image/png");
        const s = { id: "s" + Math.random().toString(36).slice(2, 7), mask, url: mask, shade: 0, cx: 0.5, cy: 0.5, wf: 0.35, ar: c.height / c.width };
        sigs.push(s);
        sel = s.id;
        showEdit();
      }
      root.append(
        h("div", { class: "sheet-head" },
          h("span", { class: "title" }, "Add signature"),
          h("button", { class: "icon-btn", "aria-label": "Close", onclick: () => sheet.close() }, icon("x", 20))),
        h("p", { class: "caption faint", style: "text-align:center" }, "Draw with your mouse or finger."),
        pad,
        h("div", { class: "flex gap10 mt14", style: "justify-content:flex-end" },
          h("button", { class: "btn btn-ghost", onclick: () => { if (ctx) { ctx.clearRect(0, 0, pad.width, pad.height); drew = false; } } }, "Clear"),
          h("button", { class: "btn btn-ghost", onclick: showEdit }, "Back"),
          h("button", { class: "btn btn-primary", onclick: addFromPad }, icon("plus", 18), "Add to page")));
      // The canvas gets its real size once laid out in the sheet.
      requestAnimationFrame(() => {
        const r = pad.getBoundingClientRect();
        if (!r.width) return;
        pad.width = Math.round(r.width * devicePixelRatio);
        pad.height = Math.round(r.height * devicePixelRatio);
        ctx = pad.getContext("2d");
        ctx.lineWidth = 2.8 * devicePixelRatio;
        ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.strokeStyle = "#101418";
        let last = null;
        const pt = (e) => { const b = pad.getBoundingClientRect(); return [(e.clientX - b.left) * devicePixelRatio, (e.clientY - b.top) * devicePixelRatio]; };
        pad.addEventListener("pointerdown", (e) => { e.preventDefault(); pad.setPointerCapture(e.pointerId); last = pt(e); });
        pad.addEventListener("pointermove", (e) => {
          if (!last) return;
          const n = pt(e);
          ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(n[0], n[1]); ctx.stroke();
          last = n; drew = true;
        });
        pad.addEventListener("pointerup", () => { last = null; });
        pad.addEventListener("pointercancel", () => { last = null; });
      });
    }

    // Like iOS: nothing on the page yet means the only step is adding one.
    if (sigs.length) showEdit(); else showDraw();
  }

  const digitsOk = (v) => { const d = (v || "").replace(/\D/g, ""); return d.length === 10 || (d.length === 11 && d[0] === "1"); };
  function liveFormat(input, w) {
    const d = input.value.replace(/\D/g, "").slice(0, 11);
    w.to = d;
    const ten = d.length === 11 && d[0] === "1" ? d.slice(1) : d;
    let out = ten;
    if (ten.length > 6) out = `(${ten.slice(0, 3)}) ${ten.slice(3, 6)}-${ten.slice(6)}`;
    else if (ten.length > 3) out = `(${ten.slice(0, 3)}) ${ten.slice(3)}`;
    input.value = out;
  }

  function stepNumber(w) {
    let nextBtn = null;
    const sync = () => { if (nextBtn) nextBtn.disabled = !digitsOk(w.to); };
    const input = h("input", {
      type: "tel", placeholder: "+1 (555) 123-4567",
      oninput: (e) => { liveFormat(e.target, w); sync(); },
      onkeydown: (e) => { if (e.key === "Enter" && digitsOk(w.to)) { w.step = 3; App.rerender(); } },
    });
    if (w.to) { input.value = w.to; liveFormat(input, w); }

    const count = h("div", { class: "cover-count" }, `${w.cover.length}/1,000`);
    const coverArea = h("textarea", {
      maxlength: 1000, placeholder: "A short note for the cover page (optional)",
      oninput: (e) => { w.cover = e.target.value; count.textContent = `${w.cover.length}/1,000`; },
    }, w.cover);
    const coverBody = h("div", { class: w.coverOn ? "" : "hidden" }, coverArea, count);

    // One row per contact; several lines open the same picker the detail screen uses.
    const fill = (e164, name) => {
      input.value = e164;
      liveFormat(input, w); sync();
      toast(`Sending to ${name}`, "contacts");
    };
    const contactRows = API.CONTACTS.map(c =>
      h("button", {
        class: "row row-sep",
        onclick: () => c.numbers.length === 1 ? fill(c.numbers[0].e164, c.name) : openLinePicker(c, (e164) => fill(e164, c.name)),
      },
        h("span", { class: "avatar", style: "width:40px;height:40px;font-size:17px;border-radius:12px" }, c.name[0]),
        h("span", { class: "grow" },
          h("div", { class: "headline" }, c.name),
          h("div", { class: "meta muted mono" }, c.numbers.length === 1 ? fmtPhone(c.numbers[0].e164) : `${fmtPhone(c.numbers[0].e164)} · ${c.numbers.length} numbers`)),
        icon("chev-r", 18, "chev")));

    // Category picker (Fax.Plus/iFax): recents from send history fill in for the
    // device address book the web doesn't have; saved contacts sit below them.
    const recents = API.recents(5);
    const recentsCard = recents.length ? h("div", { class: "card" },
      h("div", { class: "row" }, h("span", { class: "card-title" }, "Recents")),
      ...recents.map(rc => h("button", { class: "row row-sep", onclick: () => fill(rc.e164, rc.name || fmtPhone(rc.e164)) },
        h("span", { class: "bubble" }, icon("clock", 20)),
        h("span", { class: "grow" },
          h("div", { class: `headline ${rc.name ? "" : "mono"}`, style: rc.name ? "" : "font-weight:500" }, rc.name || fmtPhone(rc.e164)),
          h("div", { class: "meta muted" }, relTime(rc.at))),
        icon("chev-r", 18, "chev")))) : null;
    const savedCard = API.CONTACTS.length ? h("div", { class: "card" },
      h("div", { class: "row" },
        h("span", { class: "card-title grow" }, "Saved contacts"),
        h("button", { class: "icon-btn", "aria-label": "New contact", onclick: () => openAddContact() }, icon("plus", 20))),
      ...contactRows) : null;
    const pickerEmpty = !recentsCard && !savedCard ? h("div", { class: "card card-pad" },
      h("div", { class: "card-title" }, "No contacts yet"),
      h("p", { class: "subhead muted mt6" }, "Everyone you fax shows up here as a recent, and you can save a contact any time."),
      h("button", { class: "btn btn-secondary mt14", onclick: () => openAddContact() }, icon("plus", 18), "New contact")) : null;

    const bar = wizardBar("Who gets this fax?", 1, "Next: review", digitsOk(w.to), () => { w.step = 3; App.rerender(); });
    nextBtn = bar.querySelector(".btn-primary");

    return h("div", null,
      h("div", { class: "container narrow", style: "padding-top:34px" },
        h("div", { class: "two-col" },
          h("div", null,
            h("div", { class: "card card-pad" },
              h("div", { class: "card-title", style: "margin-bottom:14px" }, "Recipient fax number"),
              h("div", { class: "field" }, icon("phone", 20, "faint"), input),
              h("p", { class: "caption faint", style: "margin-top:10px" }, "US and Canada numbers in this demo. We dial, handshake and retry busy lines for you.")),
            h("div", { class: "card", style: "margin-top:20px" },
              h("label", { class: "row", style: "cursor:pointer" },
                icon("doc", 22, "muted"),
                h("span", { class: "grow headline" }, "Include cover page"),
                h("span", { class: "switch" },
                  h("input", { type: "checkbox", checked: w.coverOn || null, onchange: (e) => { w.coverOn = e.target.checked; coverBody.classList.toggle("hidden", !w.coverOn); } }),
                  h("span", { class: "track" }, h("span", { class: "knob" })))),
              h("div", { class: "cover-box" }, coverBody))),
          h("div", { style: "align-self:start;display:grid;gap:20px" },
            recentsCard, savedCard, pickerEmpty))),
      bar);
  }

  function stepReview(w) {
    const s = API.state();
    // A cover-only fax is valid (iOS ComposeModel.hasContent): the toggle alone adds the page.
    const total = w.pages.length + (w.coverOn ? 1 : 0);
    const ten = w.to.length === 11 ? w.to.slice(1) : w.to;
    const e164 = "+1" + ten;
    function sendNow() {
      if (w.sent) return;   // double-click guard: one job per wizard run
      w.sent = true;
      if (window.FX) FX.start();   // the click is the gesture the autoplay policy wants
      const images = w.pages.map(p => p.img);
      if (w.coverOn) images.unshift(coverImage(w.cover, fmtPhone(e164), s.number ? fmtPhone(s.number.e164) : "Fax shared line").img);
      const job = API.sendFax({ to: e164, pages: total, cover: w.coverOn ? w.cover : null, images });
      App.memory.wizard = null;
      App.memory.freshTransmit = job.id;   // first viewing: no replay stage strip
      go("#/transmit/" + job.id);
    }
    const line = (k, v, mono) => h("div", { class: "row row-sep", style: "padding:16px 26px" },
      h("span", { class: "subhead muted", style: "width:150px;flex:none" }, k),
      h("span", { class: `headline ${mono ? "mono" : ""}`, style: mono ? "font-weight:500" : "" }, v));
    return h("div", null,
      h("div", { class: "container tight", style: "padding-top:34px" },
        // iOS ComposeView: unpaid compose stays editable, but sending needs the subscription
        // (senderReady). The locked card leads to pricing; the draft survives in App.memory.
        !paid() ? h("div", { style: "margin-bottom:20px" },
          upsell("LOCKED", "Subscribe to send",
            "Get your fax number to send this fax. Your draft stays right here.")) : null,
        h("div", { class: "card" },
          h("div", { class: "row" }, h("span", { class: "card-title" }, "Review your fax")),
          line("To", fmtPhone(e164), true),
          // iOS compose shows the From line only once a number exists (fromNumber is nil unpaid).
          s.number ? line("From", fmtPhone(s.number.e164), true) : null,
          line("Pages", `${pages(total)}${w.coverOn ? " · includes cover page" : ""}`),
          w.coverOn && w.cover ? h("div", { class: "row row-sep", style: "padding:16px 26px;align-items:flex-start" },
            h("span", { class: "subhead muted", style: "width:150px;flex:none" }, "Cover note"),
            h("span", { class: "subhead", style: "white-space:pre-wrap" }, w.cover)) : null),
        paid() ? h("div", { class: "card card-pad mt20", style: "background:var(--surface2);border-style:dashed" },
          h("div", { class: "eyebrow mono-eyebrow" }, "DEMO TIP"),
          h("p", { class: "subhead muted", style: "margin-top:8px" },
            "Any number delivers. To see failure handling, send to a number ending 0178 (line busy), 0143 (not reachable), 0172 (daily limit), or send 40+ pages (too large).")) : null,
        h("div", { class: "page-grid mt26" },
          // The cover is page 1 of the transmission, so it carries the "1" badge and
          // the document pages shift by one, exactly like the iOS compose grid.
          w.coverOn ? h("div", { class: "page-thumb cover-tile" }, icon("doc", 26), h("span", { class: "meta" }, "Cover"), h("span", { class: "n" }, 1)) : null,
          ...w.pages.slice(0, 7).map((p, i) => h("div", { class: "page-thumb" },
            h("img", { src: p.img, alt: `Page ${i + 1 + (w.coverOn ? 1 : 0)}`, draggable: "false" }),
            h("span", { class: "n" }, i + 1 + (w.coverOn ? 1 : 0)))),
          w.pages.length > 7 ? h("div", { class: "page-thumb add-tile" }, h("span", { class: "headline muted" }, `+${w.pages.length - 7}`)) : null)),
      wizardBar(
        !paid() ? "Subscribe to send this fax. Your draft stays right here."
          : total ? `Sending ${pages(total)} to ${fmtPhone(e164)}` : "Add pages or turn on the cover page",
        2, "Send fax", paid() && total > 0, sendNow));
  }

  // ================================================================ app pages (lists)
  function numberStateLine(s) {
    const map = {
      active: ["var(--success)", "Active · receiving"],
      provisioning: ["var(--warning)", "Provisioning"],
      grace: ["var(--warning)", "Expiring soon"],
      none: ["var(--ink3)", "Not assigned"],
    };
    const [c, label] = map[s.numberState] || map.none;
    return h("div", { class: "state" }, h("span", { class: "dot", style: `background:${c}` }), label);
  }

  function shell(active, ...content) {
    return h("div", { class: "screen" },
      topbar(active),
      h("main", { class: "container", style: "padding:32px 0 70px" }, ...content));
  }

  function faxRow(r) {
    const m = statusMeta(r);
    const dirIcon = r.direction === "inbound"
      ? h("span", { class: "bubble round in" }, icon("arrow-in", 20))
      : h("span", { class: `bubble round ${r.status === "failed" ? "out-failed" : ""}` },
        icon(r.status === "failed" ? "warn" : "arrow-out", 20));
    return h("button", { class: "fax-tr", onclick: () => go("#/fax/" + r.id) },
      r.direction === "inbound" && !r.read ? h("span", { class: "unread-bar" }) : null,
      dirIcon,
      h("span", null,
        h("span", { class: "num" }, fmtPhone(r.peer)),
        h("span", { class: "meta muted", style: "display:block;margin-top:2px" }, pages(r.pages))),
      h("span", { class: "mono-col" }, r.direction === "inbound" ? "to your number" : "from your account"),
      h("span", { class: "pill-col" }, h("span", { class: `status-pill ${r.status === "failed" ? "bad" : "ok"}` }, m.label)),
      h("span", { class: "when" }, relTime(r.at)),
      icon("chev-r", 18, "chev"));
  }

  // ================================================================ inbox / sent
  function Inbox() {
    // iOS InboxView unpaidContent: upsell, a dimmed DEMO teaser, benefits. No real-looking
    // records, no search, no menu until the user actually has a number that receives.
    if (!paid()) {
      return shell("inbox",
        h("div", { class: "content-head" }, h("h1", { class: "page-title" }, "Inbox")),
        upsell("GO UNLIMITED", "Your inbox is ready",
          "Subscribe to get your own fax number. Anything sent to it lands right here."),
        h("div", { class: "eyebrow mono-eyebrow", style: "margin:26px 0 10px" }, "WHAT YOUR INBOX WILL LOOK LIKE"),
        h("div", { class: "card card-pad", style: "padding-top:8px;padding-bottom:8px" },
          previewFaxRow("(415) 555-0134", 3),
          previewFaxRow("(202) 555-0192", 6),
          previewFaxRow("(213) 555-0144", 2)),
        h("div", { class: "mt20" }, benefitsCard()));
    }
    const all = API.records("inbound");
    const unread = API.unreadCount();
    let q = App.memory.inboxQuery || "";

    let list;
    const render = () => {
      const rows = all.filter(r => !q || r.peer.includes(q.replace(/\D/g, "") || "§") || fmtPhone(r.peer).toLowerCase().includes(q.toLowerCase()));
      list.innerHTML = "";
      if (!rows.length) {
        list.append(h("div", { class: "center-state", style: "padding:60px 20px" },
          icon("inbox", 40, "faint"), h("h2", { style: "font-size:22px" }, "No faxes found"),
          h("p", null, q ? "Try a different search." : "Faxes sent to your number appear here.")));
      } else {
        rows.forEach(r => list.append(faxRow(r)));
        list.append(h("div", { class: "table-foot" }, `${unread} unread · ${all.length} total`));
      }
    };

    const search = h("div", { class: "search" }, icon("search", 19),
      h("input", { placeholder: "Search faxes", value: q, oninput: (e) => { q = App.memory.inboxQuery = e.target.value; render(); } }));

    const menu = h("button", {
      class: "icon-btn", "aria-label": "Inbox menu", onclick: () => {
        const sh = openSheet(h("div", null,
          h("div", { class: "sheet-head" }, h("span", { class: "title" }, "Inbox")),
          h("button", { class: "row", onclick: () => { API.markAllRead(); sh.close(); toast("All marked as read", "check"); } },
            icon("check", 22, "muted"), h("span", { class: "headline" }, "Mark all as read"))));
      },
    }, icon("dots", 22));

    const el = shell("inbox",
      h("div", { class: "content-head" },
        h("h1", { class: "page-title" }, "Inbox"),
        search, menu),
      h("div", { class: "meta mono faint", style: "margin-bottom:14px" }, `${unread} unread · ${all.length} total`),
      list = h("div", { class: "fax-table" }));
    render();
    return el;
  }

  function Sent() {
    // iOS SentView unpaidContent: upsell + benefits, no record list before a subscription.
    if (!paid()) {
      return shell("sent",
        h("div", { class: "content-head" }, h("h1", { class: "page-title" }, "Sent")),
        upsell("GO UNLIMITED", "Send in under a minute",
          "Pick a recipient, attach a document, hit send. We handle the encryption and the dial tone."),
        h("div", { class: "mt20" }, benefitsCard()));
    }
    const all = API.records("outbound");
    const failed = all.filter(r => r.status === "failed").length;
    const f = App.memory.sentFilter || "all";
    const chips = [["all", "All"], ["sending", "Sending"], ["delivered", "Delivered"], ["failed", "Failed"]];
    const jobs = API.jobs();

    const rows = all.filter(r => f === "all" || r.status === f);
    const jobRows = (f === "all" || f === "sending") ? jobs.map(j =>
      h("button", { class: "fax-tr", onclick: () => go("#/transmit/" + j.id) },
        h("span", { class: "bubble round out-sending" }, h("span", { class: "spin" }, icon("spinner", 20))),
        h("span", null,
          h("span", { class: "num" }, fmtPhone(j.to)),
          h("span", { class: "meta muted", style: "display:block;margin-top:2px" }, `Sending · ${pages(j.pages)}`)),
        h("span", { class: "mono-col" }, j.stage),
        h("span", { class: "pill-col" }, h("span", { class: "status-pill warn" }, "Sending")),
        h("span", { class: "when" }, "now"),
        icon("chev-r", 18, "chev"))) : [];

    return shell("sent",
      h("div", { class: "content-head" },
        h("h1", { class: "page-title" }, "Sent"),
        h("a", { class: "btn btn-primary", href: "#/send" }, icon("send", 18), "Send a fax")),
      h("div", { class: "meta mono faint", style: "margin-bottom:14px" }, `${failed} failed · ${all.length} total`),
      h("div", { class: "filters", style: "margin-bottom:18px" },
        ...chips.map(([k, label]) => h("button", {
          class: `filter ${f === k ? "on" : ""}`,
          onclick: () => { App.memory.sentFilter = k; App.rerender(); },
        }, label))),
      h("div", { class: "fax-table" },
        ...jobRows,
        ...(rows.length || jobRows.length ? rows.map(faxRow) : [
          h("div", { class: "center-state", style: "padding:60px 20px" },
            icon("send", 40, "faint"), h("h2", { style: "font-size:22px" }, "Nothing here yet"),
            h("p", null, "Faxes you send appear here with their delivery status."))])));
  }

  // ================================================================ contacts
  // iOS line-picker sheet: one contact, several lines, pick which to fax.
  function openLinePicker(c, onPick) {
    const sheet = openSheet(h("div", null,
      h("div", { class: "sheet-head" },
        h("span", { class: "title" }, "Contact"),
        h("button", { class: "icon-btn", "aria-label": "Close", onclick: () => sheet.close() }, icon("x", 20))),
      h("h2", { class: "display-m", style: "font-size:26px" }, `Send to ${c.name}`),
      h("p", { class: "caption faint mono" }, `${c.numbers.length} fax numbers, choose which line to use.`),
      h("div", { class: "card mt14" },
        ...c.numbers.map((n, i) => h("button", {
          class: `row ${i ? "row-sep" : ""}`,
          onclick: () => { sheet.close(); onPick(n.e164); },
        },
          h("span", { class: "bubble" }, icon("send", 18)),
          h("span", { class: "grow" },
            h("div", { class: "headline mono", style: "font-weight:500" }, fmtPhone(n.e164)),
            h("div", { class: "meta muted" }, n.label)),
          icon("chev-r", 18, "chev")))),
      h("button", { class: "btn btn-secondary btn-big mt20", style: "width:100%", onclick: () => sheet.close() }, "Cancel")));
  }

  // Import flow, category norm (Fax.Plus "Import from Excel" popup with a sample file,
  // iFax "Import Multiple Contacts" CSV): the fax number is the only must, bad rows skip.
  function parseContactsFile(text) {
    const rows = []; let skipped = 0;
    const norm = (raw) => {
      const d = (raw || "").replace(/\D/g, "");
      if (d.length === 10) return "+1" + d;
      if (d.length === 11 && d[0] === "1") return "+" + d;
      return null;
    };
    if (/BEGIN:VCARD/i.test(text)) {
      text.split(/BEGIN:VCARD/i).slice(1).forEach(b => {
        const name = (b.match(/^FN[^:]*:(.+)$/im) || [])[1];
        const fax = [...b.matchAll(/^TEL[^:]*:(.+)$/gim)].map(m => norm(m[1])).find(Boolean);
        if (fax) rows.push({ name: (name || "").trim() || fmtPhone(fax), e164: fax });
        else skipped++;
      });
      return { rows, skipped };
    }
    const split = (l) => l.split(/[;,\t]/).map(c => c.replace(/^"|"$/g, "").trim());
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    lines.forEach((l, i) => {
      const cells = split(l);
      const fax = cells.map(norm).find(Boolean);
      if (!fax) {
        if (i !== 0) skipped++;   // a first line with no number is the header, not an error
        return;
      }
      const name = (cells.find(x => x && !norm(x)) || "").trim();
      rows.push({ name: name || fmtPhone(fax), e164: fax });
    });
    return { rows, skipped };
  }

  function openImportContacts() {
    const SAMPLE = "name,fax number\nElena Reyes,+15555228243\nCity Records Office,(202) 555-0178\n";
    const resultWrap = h("div", null);
    let pending = null;
    const fileInput = h("input", {
      type: "file", accept: ".csv,.vcf,.txt,text/csv,text/vcard,text/plain", style: "display:none",
      onchange: async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        const { rows, skipped } = parseContactsFile(await f.text());
        const seen = new Set();
        const fresh = []; let dupes = 0;
        rows.forEach(r => {
          if (API.contactFor(r.e164) || seen.has(r.e164)) { dupes++; return; }
          seen.add(r.e164); fresh.push(r);
        });
        pending = fresh;
        resultWrap.innerHTML = "";
        const bits = [`${fresh.length} ready to import`];
        if (skipped) bits.push(`${skipped} skipped (no valid number)`);
        if (dupes) bits.push(`${dupes} already saved`);
        resultWrap.append(h("div", { class: "card card-pad mt14" },
          h("div", { class: "card-title" }, f.name),
          h("p", { class: "meta muted mono", style: "margin-top:6px" }, bits.join(" · ")),
          ...fresh.slice(0, 3).map(r => h("div", { class: "row", style: "padding:10px 0 0" },
            icon("contacts", 18, "faint"),
            h("span", { class: "headline", style: "font-size:16px" }, r.name),
            h("span", { class: "grow" }),
            h("span", { class: "meta muted mono" }, fmtPhone(r.e164)))),
          fresh.length > 3 ? h("p", { class: "caption faint", style: "margin-top:8px" }, `and ${fresh.length - 3} more`) : null,
          h("button", {
            class: "btn btn-primary btn-big mt14", style: "width:100%", disabled: !fresh.length || null,
            onclick: () => {
              const n = API.importContacts(pending);
              sheet.close();
              toast(n === 1 ? "1 contact imported." : `${n} contacts imported.`, "contacts");
              App.rerender(true);
            },
          }, fresh.length ? `Import ${fresh.length === 1 ? "1 contact" : fresh.length + " contacts"}` : "Nothing to import")));
      },
    });
    const sheet = openSheet(h("div", null,
      h("div", { class: "sheet-head" },
        h("span", { class: "title" }, "Import contacts"),
        h("button", { class: "icon-btn", "aria-label": "Close", onclick: () => sheet.close() }, icon("x", 20))),
      h("p", { class: "subhead muted" },
        "A CSV from Excel, Sheets or Numbers, or a vCard export. The fax number is the only must; rows without a valid US or Canada number are skipped."),
      h("div", { class: "card mt14" },
        h("button", {
          class: "row", onclick: () => {
            const a = h("a", { href: "data:text/csv;charset=utf-8," + encodeURIComponent(SAMPLE), download: "fax-contacts-sample.csv" });
            document.body.append(a); a.click(); a.remove();
          },
        }, icon("doc", 22, "muted"), h("span", { class: "headline grow" }, "Download sample CSV"), icon("chev-r", 18, "chev"))),
      fileInput,
      h("button", { class: "btn btn-primary btn-big mt14", style: "width:100%", onclick: () => fileInput.click() },
        icon("share", 20), "Choose a file"),
      resultWrap));
  }

  // Web twin of the iOS "+" New Contact form: name, company, any number of labeled lines.
  function openAddContact(prefillE164) {
    const LABELS = ["fax", "home fax", "work", "home", "mobile", "main", "other"];
    // A string means "save this recipient" (from a sent fax); anything else is a blank form.
    const pre = typeof prefillE164 === "string" ? prefillE164.replace(/^\+1/, "") : "";
    const numbers = [{ digits: pre, label: "fax" }];
    const first = h("input", { placeholder: "First name" });
    const last = h("input", { placeholder: "Last name" });
    const company = h("input", { placeholder: "Company (optional)" });
    const numWrap = h("div", null);
    let saveBtn;
    const validNums = () => numbers
      .map(n => ({ label: n.label, digits: n.digits.replace(/\D/g, "") }))
      .filter(n => n.digits.length === 10 || (n.digits.length === 11 && n.digits[0] === "1"));
    const sync = () => { saveBtn.disabled = !(validNums().length && (first.value.trim() || last.value.trim() || company.value.trim())); };
    const paintNums = () => {
      numWrap.innerHTML = "";
      numbers.forEach((n, i) => numWrap.append(h("div", { class: "flex gap10 mt10" },
        h("div", { class: "field", style: "flex:1" },
          icon("phone", 18, "faint"),
          h("input", {
            type: "tel", placeholder: "+1 (555) 123-4567", value: n.digits,
            oninput: (e) => { n.digits = e.target.value; sync(); },
          })),
        h("select", {
          style: "background:var(--surface2);border:0;border-radius:10px;padding:9px 12px;font-weight:600",
          onchange: (e) => { n.label = e.target.value; },
        }, ...LABELS.map(l => h("option", { value: l, selected: n.label === l || null }, l))),
        numbers.length > 1 ? h("button", {
          class: "icon-btn", "aria-label": "Remove number",
          onclick: () => { numbers.splice(i, 1); paintNums(); sync(); },
        }, icon("x", 18)) : null)));
    };
    paintNums();
    const sheet = openSheet(h("div", null,
      h("div", { class: "sheet-head" },
        h("span", { class: "title" }, "New contact"),
        h("button", { class: "icon-btn", "aria-label": "Close", onclick: () => sheet.close() }, icon("x", 20))),
      h("div", { class: "field" }, icon("contacts", 18, "faint"), first),
      h("div", { class: "field mt10" }, icon("contacts", 18, "faint"), last),
      h("div", { class: "field mt10" }, icon("doc", 18, "faint"), company),
      h("div", { class: "eyebrow mono-eyebrow", style: "margin:18px 0 4px" }, "FAX NUMBERS"),
      numWrap,
      h("button", { class: "btn btn-ghost mt10", onclick: () => { numbers.push({ digits: "", label: "fax" }); paintNums(); } }, icon("plus", 18), "Add another number"),
      saveBtn = h("button", {
        class: "btn btn-primary btn-big mt20", style: "width:100%", disabled: true,
        onclick: () => {
          const nums = validNums().map(n => ({ label: n.label, e164: "+1" + (n.digits.length === 11 ? n.digits.slice(1) : n.digits) }));
          const c = API.addContact({ first: first.value.trim(), last: last.value.trim(), company: company.value.trim(), numbers: nums });
          sheet.close();
          toast(`${c.name} saved`, "contacts");
          App.rerender(true);
        },
      }, "Save contact")));
    first.addEventListener("input", sync);
    last.addEventListener("input", sync);
    company.addEventListener("input", sync);
  }

  function Contacts() {
    let q = "";
    let listWrap;
    const render = () => {
      const groups = {};
      API.CONTACTS.filter(c => !q || c.name.toLowerCase().includes(q.toLowerCase())).forEach(c => {
        const l = c.name[0].toUpperCase();
        (groups[l] = groups[l] || []).push(c);
      });
      listWrap.innerHTML = "";
      Object.keys(groups).sort().forEach(l => {
        listWrap.append(h("div", { class: "letter-head" }, h("span", { class: "l" }, l), h("span", { class: "rule" }), h("span", { class: "n" }, groups[l].length)));
        listWrap.append(h("div", { class: "card" }, ...groups[l].map((c, i) =>
          h("button", { class: `row ${i ? "row-sep" : ""}`, onclick: () => go("#/contact/" + c.id) },
            h("span", { class: "avatar" }, c.name[0]),
            h("span", { class: "grow" },
              h("div", { class: "headline" }, c.name),
              h("div", { class: "meta muted" }, c.numbers.length === 1 ? fmtPhone(c.numbers[0].e164) : `${fmtPhone(c.numbers[0].e164)} · ${c.numbers.length} numbers`)),
            h("span", { class: "chip" }, "Send", icon("chev-r", 15))))));
      });
      if (!Object.keys(groups).length) listWrap.append(
        API.CONTACTS.length
          ? h("div", { class: "center-state" }, icon("contacts", 40, "faint"), h("h2", { style: "font-size:22px" }, "No matches"))
          : h("div", { class: "center-state" },
            icon("contacts", 40, "faint"),
            h("h2", { style: "font-size:22px" }, "No contacts yet"),
            h("p", { class: "subhead muted", style: "max-width:400px;margin-top:8px" },
              "Everyone you fax shows up as a recent when you compose, and any sent fax offers Save to contacts. Or add someone now."),
            h("div", { class: "flex gap10", style: "margin-top:18px;justify-content:center" },
              h("button", { class: "btn btn-primary", onclick: () => openAddContact() }, icon("plus", 18), "New contact"),
              h("button", { class: "btn btn-secondary", onclick: openImportContacts }, icon("share", 18), "Import contacts"))));
    };
    const n = API.CONTACTS.length;
    const el = shell("contacts",
      h("div", { class: "content-head" },
        h("h1", { class: "page-title" }, "Contacts"),
        h("div", { class: "flex gap10" },
          h("div", { class: "search" }, icon("search", 19), h("input", { placeholder: "Search contacts", oninput: (e) => { q = e.target.value; render(); } })),
          h("button", { class: "icon-btn", "aria-label": "Import contacts", onclick: openImportContacts }, icon("share", 22)),
          h("button", { class: "icon-btn", "aria-label": "Add contact", onclick: () => openAddContact() }, icon("plus", 22)))),
      n ? h("p", { class: "meta muted mono", style: "margin:2px 0 14px" }, n === 1 ? "1 saved recipient" : `${n} saved recipients`) : null,
      listWrap = h("div", null));
    render();
    return el;
  }

  function ContactDetail(id) {
    const c = API.CONTACTS.find(x => x.id === id);
    if (!c) return shell("contacts", h("div", { class: "center-state" }, h("h2", null, "Contact not found")));
    const sendTo = (e164) => {
      App.memory.wizard = { step: 1, to: e164.replace(/\D/g, ""), coverOn: false, cover: "", pages: [] };
      toast(`Recipient set to ${fmtPhone(e164)}`, "contacts");
      go("#/send");
    };
    return shell("contacts",
      h("a", { class: "btn btn-ghost", href: "#/contacts", style: "margin-bottom:14px" }, icon("chev-l", 18), "All contacts"),
      h("div", { class: "flex gap20", style: "margin-bottom:26px" },
        h("span", { class: "avatar big" }, c.name[0]),
        h("span", null,
          h("h1", { class: "page-title" }, c.name),
          h("p", { class: "subhead muted mt6" }, c.numbers.length === 1 ? "1 fax number" : `${c.numbers.length} fax numbers`))),
      h("div", { style: "margin-bottom:26px" },
        h("button", {
          class: "btn btn-primary btn-big",
          onclick: () => c.numbers.length === 1 ? sendTo(c.numbers[0].e164) : openLinePicker(c, sendTo),
        }, icon("send", 20), c.numbers.length > 1 ? "Send fax…" : "Send fax"),
        c.numbers.length > 1 ? h("p", { class: "caption faint", style: "margin-top:10px" }, "You'll choose which line to use.") : null),
      h("div", { class: "flex", style: "justify-content:space-between;max-width:560px;margin-bottom:10px" },
        h("span", { class: "eyebrow mono-eyebrow" }, "FAX NUMBERS"),
        h("span", { class: "caption faint mono" }, "Tap a line to fax it")),
      h("div", { class: "card", style: "max-width:560px" },
        ...c.numbers.map((n, i) => h("button", { class: `row ${i ? "row-sep" : ""}`, onclick: () => sendTo(n.e164) },
          h("span", { class: "bubble" }, icon("phone", 20)),
          h("span", { class: "grow" },
            h("div", { class: "headline mono", style: "font-weight:500" }, fmtPhone(n.e164)),
            h("div", { class: "meta muted", style: "text-transform:capitalize" }, n.label)),
          h("span", { class: "chip" }, "Send fax", icon("chev-r", 15))))),
      h("p", { class: "caption faint", style: "margin-top:12px" }, "Tap a line to start a fax to it."));
  }

  // ================================================================ detail
  function FaxDetail(id) {
    const r = API.record(id);
    if (!r) return page(null, h("div", { class: "center-state" }, h("h2", null, "Fax not found"), h("a", { class: "btn btn-secondary mt20", href: "#/inbox" }, "Back to inbox")));
    if (r.direction === "inbound" && !r.read) setTimeout(() => API.markRead(id), 400);

    const m = statusMeta(r);
    const fail = r.status === "failed" ? API.FAILURES[r.failure] : null;
    let cur = 0;
    const pageEl = h("div", { class: "doc-page" });
    const pagerEl = h("div", { class: "pager" });
    const renderPage = () => {
      pageEl.innerHTML = "";
      if (r.images && r.images[cur]) {
        // Faxes sent from this browser keep their real page rasters.
        pageEl.className = "doc-page photo";
        pageEl.append(h("img", { src: r.images[cur], alt: `Page ${cur + 1}`, draggable: "false" }));
      } else {
        pageEl.className = "doc-page";
        pageEl.append(
          h("div", { class: "t" }, r.direction === "inbound" ? "Received document" : "Sent document"),
          h("div", { class: "m" }, `${fmtPhone(r.peer)} · ${fullDate(r.at)} · page ${cur + 1} of ${r.pages}`),
          h("hr"),
          ...(cur === 0 && r.cover ? [h("p", { style: "font-weight:600" }, r.cover), h("hr")] : []),
          h("p", null, "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."),
          h("p", null, "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse."),
          h("p", null, "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum."),
          h("div", { class: "sig" }, "A. Sender"));
      }
      pagerEl.textContent = `${cur + 1} / ${r.pages}`;
    };
    renderPage();

    let retried = false;
    const retry = () => {
      if (retried) return;   // double-click guard
      retried = true;
      if (window.FX) FX.start();   // click gesture unlocks audio for the transmit scene
      const job = API.sendFax({ to: "+18005550111", pages: r.pages, cover: r.cover, images: r.images });
      toast("Retrying on a fresh line", "retry");
      App.memory.freshTransmit = job.id;   // first viewing: no replay stage strip
      go("#/transmit/" + job.id);
    };
    const editFax = () => {
      // Rebuild the wizard from the record's real rasters (skipping its cover,
      // which the wizard regenerates), or demo pages for seeded records.
      const docImgs = r.images ? r.images.slice(r.cover != null ? 1 : 0) : null;
      App.memory.wizard = {
        step: 1, to: r.peer.replace(/\D/g, ""), coverOn: r.cover != null, cover: r.cover || "",
        pages: docImgs && docImgs.length
          ? docImgs.map(img => newPage(img))
          : Array.from({ length: Math.min(r.pages, MAX_PAGES) }, (_, i) => samplePage(i)),
      };
      go("#/send");
    };

    const steps = r.direction === "inbound"
      ? [["Received", fullDate(r.at), true], ["Saved to inbox", "PDF ready", true]]
      : [["Submitted", fullDate(r.at), true],
        ["Transmitted", r.status === "failed" ? "Stopped" : `${pages(r.pages)} sent`, r.status !== "failed"],
        [r.status === "failed" ? "Not delivered" : "Delivered", r.status === "failed" ? fail.title : "Confirmed by the receiving machine", r.status !== "failed"]];

    return page(r.direction === "inbound" ? "inbox" : "sent",
      h("div", { class: "container", style: "padding:26px 0 60px" },
        h("a", { class: "btn btn-ghost", href: r.direction === "inbound" ? "#/inbox" : "#/sent", style: "margin-bottom:14px" },
          icon("chev-l", 18), r.direction === "inbound" ? "Inbox" : "Sent"),
        h("div", { class: "detail-grid" },
          h("div", null,
            fail ? h("div", { class: "fail-banner", style: "margin-bottom:26px" },
              h("span", { class: "bubble out-failed", style: "width:56px;height:56px;margin:0 auto" }, icon("warn", 26)),
              h("div", { style: "margin-top:14px" }, h("span", { class: "tag danger" }, "NOT DELIVERED")),
              h("h2", null, fail.title),
              h("p", null, fail.sub),
              fail.action === "retry" ? h("button", { class: "btn btn-primary", onclick: retry }, icon("retry", 19), "Try again") :
                fail.action === "edit" ? h("button", { class: "btn btn-primary", onclick: editFax }, icon("compose", 19), "Edit fax") : null) : null,
            h("div", { style: "max-width:560px;margin:0 auto" }, pageEl, pagerEl,
              h("div", { class: "flex gap10", style: "justify-content:center" },
                h("button", { class: "btn btn-secondary", onclick: () => { cur = Math.max(0, cur - 1); renderPage(); } }, icon("chev-l", 18), "Previous"),
                h("button", { class: "btn btn-secondary", onclick: () => { cur = Math.min(r.pages - 1, cur + 1); renderPage(); } }, "Next", icon("chev-r", 18))))),
          h("div", null,
            h("div", { class: "card card-pad" },
              h("div", { class: "eyebrow mono-eyebrow" }, r.direction === "inbound" ? "RECEIVED" : "SENT"),
              h("h2", { class: "display-m mono", style: "font-weight:500;margin-top:10px" }, fmtPhone(r.peer)),
              h("div", { class: "flex gap10 mt14", style: "flex-wrap:wrap" },
                h("span", { class: `status-pill ${r.status === "failed" ? "bad" : "ok"}` }, m.label),
                h("span", { class: "status-pill idle" }, pages(r.pages)),
                h("span", { class: "status-pill idle mono" }, relTime(r.at))),
              h("div", { class: "eyebrow mono-eyebrow", style: "margin:26px 0 6px" }, "STATUS"),
              h("div", { class: "status-steps" },
                ...steps.flatMap(([t, sub, done], i) => [
                  i ? h("div", { class: "vline" }) : null,
                  h("div", { class: `status-step ${done ? "" : "pending"}` },
                    h("span", { class: "ic" }, icon(done ? "check" : "clock", 17)),
                    h("span", null, h("div", { class: "t", style: "font-size:16.5px" }, t), h("div", { class: "s" }, sub)))]))),
            h("div", { class: "card mt20" },
              h("button", { class: "row", onclick: () => toast("PDF download is stubbed in the demo", "share") },
                icon("share", 22, "muted"), h("span", { class: "headline grow" }, "Download PDF"), icon("chev-r", 18, "chev")),
              r.direction === "outbound" && r.status !== "failed" ? h("button", { class: "row row-sep", onclick: editFax },
                icon("retry", 22, "muted"), h("span", { class: "headline grow" }, "Send again"), icon("chev-r", 18, "chev")) : null,
              // iFax-style save-on-send, offered on the receipt instead of forced at compose.
              r.direction === "outbound" && !API.contactFor(r.peer) ? h("button", { class: "row row-sep", onclick: () => openAddContact(r.peer) },
                icon("contacts", 22, "muted"), h("span", { class: "headline grow" }, "Save to contacts"), icon("chev-r", 18, "chev")) : null,
              h("button", {
                class: "row row-sep", style: "color:var(--danger)", onclick: () => {
                  API.deleteRecord(r.id); toast("Fax deleted", "trash"); go(r.direction === "inbound" ? "#/inbox" : "#/sent");
                },
              }, icon("trash", 22), h("span", { class: "headline grow" }, "Delete fax")))))));
  }

  // ================================================================ pricing + checkout
  // Verbatim from the iOS paywall bullet list (PaywallComponents.swift), scan swapped for web sources.
  const FEATURES = [
    "Unlimited sending, no per-page fees",
    "Unlimited receiving on your own number",
    "Delivery tracking on every fax",
    "Send from PDF, Word, Excel or photos",
    "No ads, ever",
  ];

  function Pricing() {
    const s = API.state();
    const grace = s.numberState === "grace" && s.graceUntil;
    const appleBilled = s.plan && s.plan.source === "appstore";
    return page("pricing",
      h("div", { class: "container", style: "padding:60px 0 20px" },
        h("div", { class: "section-head" },
          h("div", { class: "eyebrow mono-eyebrow" }, "PRICING"),
          h("h1", { class: "display-l", style: "margin-top:12px" }, s.plan ? `You're on the ${planOf(s.plan.id).name} plan.` : "Go unlimited."),
          h("p", null, "One product, three billing speeds. Every option includes the full product.")),
        grace ? h("div", { class: "card card-pad", style: "max-width:560px;margin:0 auto 30px;border-color:var(--warning)" },
          h("div", { class: "eyebrow mono-eyebrow", style: "color:var(--warning)" }, "YOUR NUMBER IS STILL YOURS"),
          h("div", { class: "number-panel" }, h("div", { class: "big" }, fmtPhone(s.number.e164))),
          h("p", { class: "subhead muted", style: "margin-top:8px" }, `Resubscribe to keep it. Expires in ${graceLeft(s)}.`)) : null,
        // A plan billed by Apple can't be changed or cancelled from the web (the
        // category norm: Fax.Plus and iFax hide web plan controls for App Store
        // subs), so the picker gives way to a management card.
        appleBilled ? appStoreManagedCard(s) : planPicker(s),
        h("div", { class: "card card-pad", style: "max-width:560px;margin:34px auto 0" },
          h("div", { class: "card-title", style: "margin-bottom:10px" }, "Every plan includes"),
          ...FEATURES.map(f => h("div", { class: "checkline" }, h("span", { class: "ck" }, icon("check", 16)), f))),
        h("div", { class: "reassure" },
          ...["No setup fee", "No per-page fees", "Cancel anytime"].map(t =>
            h("span", { class: "checkline" }, h("span", { class: "ck" }, icon("check", 16)), t))),
        h("div", { class: "card faq-card", style: "max-width:560px;margin:26px auto 0" },
          faqItem("When am I billed?",
            "Today, then automatically at the start of each period until you cancel. This demo checkout never charges a real card."),
          faqItem("I already subscribed in the iPhone app. Do I pay again?",
            "No. One subscription covers every device. Tap Restore below and your App Store plan unlocks the web too. Apple keeps handling that plan's billing."),
          faqItem("What happens to my number if I cancel?",
            "It enters a short grace period and stays reserved for you. Resubscribe before the grace runs out and it is yours again."),
          faqItem("Can I switch billing speeds?",
            "Anytime for plans billed here: pick another plan and checkout replaces your current one. A plan billed through the App Store changes in your iPhone's subscription settings instead.")),
        h("p", { class: "caption faint", style: "text-align:center;margin-top:18px" },
          "Demo checkout, no real charge. Auto-renews until cancelled. Cancel anytime."),
        h("div", { class: "flex", style: "justify-content:space-between;max-width:560px;margin:22px auto 0" },
          h("a", { class: "subhead muted", href: IOS_LINKS.terms, target: "_blank", rel: "noopener" }, "Terms of Use"),
          h("button", {
            class: "subhead muted", style: "background:none;border:0;cursor:pointer;padding:0;font:inherit",
            onclick: restorePurchases,
          }, "Restore"),
          h("a", { class: "subhead muted", href: IOS_LINKS.privacy, target: "_blank", rel: "noopener" }, "Privacy Policy"))),
      footer());
  }

  // Web twin of iOS app.restorePurchases(): asks the server to re-check the
  // account's entitlement.
  let restoring = false;
  async function restorePurchases() {
    if (restoring) return;
    restoring = true;
    toast("Checking your subscription", "retry");
    const r = await API.restore().catch(() => ({ found: false }));
    restoring = false;
    if (r.found && r.imported) toast("Restored your App Store subscription.", "seal");
    else if (r.found) toast("Your subscription is active.", "seal");
    else toast("No subscription found to restore.", "retry");
    App.rerender(true);
  }

  // The read-only card shown instead of the plan picker while Apple bills the
  // plan: Apple alone can change or cancel it, exactly like the real services.
  function appStoreManagedCard(s) {
    const p = planOf(s.plan.id);
    return h("div", { class: "card card-pad", style: "max-width:560px;margin:0 auto" },
      h("div", { class: "flex gap10" },
        h("span", { class: "tag" }, "APP STORE"),
        h("span", { class: "tag success" }, "ACTIVE")),
      h("h2", { class: "display-m", style: "margin-top:14px" }, `Fax ${p.name} \u00b7 ${p.price} / ${p.per}`),
      h("p", { class: "subhead muted", style: "margin-top:10px" },
        "You subscribed in the iPhone app, so Apple handles the billing. Change or cancel the plan on your iPhone in Settings > Apple ID > Subscriptions; this page follows along on its own."),
      h("p", { class: "caption faint", style: "margin-top:12px" },
        "Every device on this account is covered: nothing to buy here."));
  }

  // iOS PlanPicker twin: the cards select (radio top-right, ink border like
  // every web select-card) and one CTA below buys the selection. Yearly is
  // pre-selected, exactly like the app's paywall.
  function planPicker(s) {
    let sel = "yearly";
    const cards = {};
    let cta, terms;
    const current = (id) => s.plan && s.plan.id === id;
    const paint = () => {
      API.PLANS.forEach(p => {
        cards[p.id].classList.toggle("on", p.id === sel);
        cards[p.id].querySelector(".radio").classList.toggle("on", p.id === sel);
        cards[p.id].setAttribute("aria-pressed", p.id === sel);
      });
      const p = planOf(sel);
      cta.disabled = current(sel);
      // iOS subscribeCTA twin; a holder of a web plan switches instead of re-buying.
      cta.textContent = current(sel) ? "Current plan"
        : s.plan ? `Switch to ${p.name} \u00b7 ${p.cta}`
        : `Subscribe \u00b7 ${p.cta}`;
      terms.textContent = current(sel)
        ? `Your plan renews on ${renewDate(s.plan.renewsAt)}. Manage it in Settings.`
        : disclosure(p);
    };
    const grid = h("div", { class: "plan-grid", style: "max-width:980px;margin:0 auto" },
      ...API.PLANS.map(p => {
        const card = h("button", {
          class: `card plan-card selectable ${p.best ? "best" : ""}`,
          onclick: () => { sel = p.id; paint(); },
        },
          p.best ? h("span", { class: "flag" }, h("span", { class: "tag", style: "background:var(--accent);color:var(--on-accent)" }, "BEST VALUE")) : null,
          h("span", { class: "radio" }, icon("check", 15)),
          h("div", { class: "card-title" }, p.name),
          h("div", { class: "price" }, p.price),
          h("div", { class: "per" }, `per ${p.per} · auto-renews until cancelled`),
          p.save ? h("div", { class: "save-tag" }, p.save) : null,
          current(p.id) ? h("div", { class: "meta", style: "color:var(--success);font-weight:700;margin-top:6px" }, "Your current plan") : null);
        cards[p.id] = card;
        return card;
      }));
    cta = h("button", {
      class: "btn btn-primary btn-big",
      style: "display:flex;justify-content:center;margin:28px auto 0;min-width:300px",
      onclick: () => startSubscribe(sel),
    });
    // The point-of-purchase disclosure rides with the button, like the iOS paywall.
    terms = h("p", { class: "caption faint", style: "text-align:center;margin-top:12px" });
    paint();
    return h("div", null, grid, cta, terms);
  }

  function graceLeft(s) {
    const ms = Math.max(0, (s.graceUntil || 0) - Date.now());
    const hrs = Math.floor(ms / 3600000), mins = Math.round(ms % 3600000 / 60000);
    return `${hrs} hr, ${mins} min`;
  }

  // Subscribe: (pick number if none) -> checkout modal -> provisioning
  function startSubscribe(planId) {
    const s = API.state();
    if (s.plan && s.plan.id === planId) { toast("You're already on this plan", "check"); return; }
    if (s.plan && s.plan.source === "appstore") { toast("This plan is billed by Apple. Change it on your iPhone.", "phone"); return; }
    if (!s.number) numberPicker(planId);
    else checkout(planId, null);
  }

  // ---------------- card form (shared by checkout and the update-card sheet) ----------------
  function cardBrandOf(digits) {
    if (/^3[47]/.test(digits)) return "Amex";
    if (/^4/.test(digits)) return "Visa";
    if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return "Mastercard";
    if (/^6/.test(digits)) return "Discover";
    return null;
  }

  function luhnOk(digits) {
    let sum = 0, dbl = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let n = +digits[i];
      if (dbl) { n *= 2; if (n > 9) n -= 9; }
      sum += n; dbl = !dbl;
    }
    return digits.length > 0 && sum % 10 === 0;
  }

  // Validated card fields: live grouping and brand on the number (Luhn-checked),
  // auto "MM / YY" expiry that must be current or later, 3-digit CVC (4 on Amex).
  function cardForm(onChange) {
    const state = { digits: "", brand: null };
    const brandEl = h("span", { class: "brand" });
    const numEl = h("input", {
      inputmode: "numeric", autocomplete: "cc-number", placeholder: "Card number", "aria-label": "Card number",
      oninput: () => {
        const d = numEl.value.replace(/\D/g, "").slice(0, state.brand === "Amex" ? 15 : 16);
        state.digits = d;
        state.brand = cardBrandOf(d);
        brandEl.textContent = state.brand || "";
        numEl.value = state.brand === "Amex"
          ? d.replace(/(\d{4})(\d{0,6})(\d{0,5}).*/, (_, a, b2, c) => [a, b2, c].filter(Boolean).join(" "))
          : d.replace(/(\d{4})(?=\d)/g, "$1 ");
        sync();
      },
    });
    const expEl = h("input", {
      inputmode: "numeric", autocomplete: "cc-exp", placeholder: "MM / YY", "aria-label": "Expiry date",
      oninput: () => {
        const d = expEl.value.replace(/\D/g, "").slice(0, 4);
        expEl.value = d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
        sync();
      },
    });
    const cvcEl = h("input", {
      inputmode: "numeric", autocomplete: "cc-csc", placeholder: "CVC", "aria-label": "Security code",
      oninput: () => { cvcEl.value = cvcEl.value.replace(/\D/g, "").slice(0, state.brand === "Amex" ? 4 : 3); sync(); },
    });
    const numField = h("div", { class: "field" }, icon("doc", 18, "faint"), numEl, brandEl);
    const expField = h("div", { class: "field", style: "flex:1" }, expEl);
    const cvcField = h("div", { class: "field", style: "flex:1" }, cvcEl);
    const el = h("div", null, numField, h("div", { class: "flex gap10 mt10" }, expField, cvcField));

    function expiryOk() {
      const d = expEl.value.replace(/\D/g, "");
      if (d.length !== 4) return false;
      const mm = +d.slice(0, 2), yy = +d.slice(2);
      if (mm < 1 || mm > 12) return false;
      const t = new Date();
      return yy * 100 + mm >= (t.getFullYear() % 100) * 100 + (t.getMonth() + 1);
    }
    function validity() {
      const lenOk = state.digits.length === (state.brand === "Amex" ? 15 : 16);
      return {
        number: lenOk && luhnOk(state.digits),
        expiry: expiryOk(),
        cvc: cvcEl.value.length === (state.brand === "Amex" ? 4 : 3),
      };
    }
    function sync() {
      const v = validity();
      // A field only turns red once it is filled out and still wrong.
      numField.classList.toggle("invalid", !v.number && state.digits.length >= (state.brand === "Amex" ? 15 : 16));
      expField.classList.toggle("invalid", !v.expiry && expEl.value.length === 7);
      onChange && onChange(v.number && v.expiry && v.cvc);
    }
    function fill(number, exp, cvc) {
      numEl.value = number; numEl.dispatchEvent(new Event("input"));
      expEl.value = exp; expEl.dispatchEvent(new Event("input"));
      cvcEl.value = cvc; cvcEl.dispatchEvent(new Event("input"));
    }
    return {
      el, fill,
      isValid: () => { const v = validity(); return v.number && v.expiry && v.cvc; },
      values: () => ({ number: state.digits, brand: state.brand || "Card" }),
      markDeclined: () => { numField.classList.add("invalid"); el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); },
    };
  }

  function numberPicker(planId) {
    const listEl = h("div", { class: "mt14", style: "display:flex;flex-direction:column;gap:12px" },
      h("div", { class: "flex gap10", style: "justify-content:center;padding:26px" }, h("span", { class: "spin" }, icon("spinner", 22)), h("span", { class: "muted" }, "Finding numbers near you")));
    let selected = null, cta;
    const sheet = openSheet(h("div", null,
      h("div", { class: "sheet-head" },
        h("span", { class: "title" }, "Pick your fax number"),
        h("button", { class: "icon-btn", onclick: () => sheet.close(), "aria-label": "Close" }, icon("x", 20))),
      h("p", { class: "subhead muted" }, "This becomes your permanent line. You keep it as long as you subscribe."),
      listEl,
      cta = h("button", { class: "btn btn-primary btn-big", style: "width:100%;margin-top:18px", disabled: true, onclick: () => { sheet.close(); checkout(planId, selected); } }, "Continue")));
    API.availableNumbers().then(nums => {
      selected = (nums.find(n => n.suggested) || nums[0]).e164;
      const paint = () => {
        listEl.innerHTML = "";
        nums.forEach(n => listEl.append(h("button", { class: `select-card ${selected === n.e164 ? "on" : ""}`, onclick: () => { selected = n.e164; paint(); } },
          h("span", { class: `radio ${selected === n.e164 ? "on" : ""}` }, selected === n.e164 ? icon("check", 15) : null),
          h("span", { class: "grow" }, h("div", { class: "num" }, fmtPhone(n.e164)), h("div", { class: "city" }, n.city)),
          n.suggested ? h("span", { class: "badge-soft" }, "SUGGESTED") : null)));
        cta.disabled = false;
        cta.textContent = `Continue with ${fmtPhone(selected)}`;
      };
      paint();
    });
  }

  function checkout(planId, numberE164) {
    const s = API.state();
    const plan = API.PLANS.find(p => p.id === planId);
    const switching = s.plan && s.plan.id !== planId ? planOf(s.plan.id) : null;
    const renewsAt = Date.now() + plan.periodDays * 24 * 3600 * 1000;
    let payBtn, busy = false;

    const errEl = h("div", { class: "form-error hidden" }, icon("warn", 17), h("span", null));
    const form = cardForm((ok) => { if (!busy) payBtn.disabled = !ok; });
    const payLabel = `${switching ? "Switch & pay" : "Pay"} ${plan.price}`;

    const sheet = openSheet(h("div", null,
      h("div", { class: "sheet-head" },
        h("span", { class: "title" }, "Checkout"),
        h("button", { class: "icon-btn", onclick: () => sheet.close(), "aria-label": "Close" }, icon("x", 20))),
      h("div", { class: "card card-pad", style: "background:var(--surface2)" },
        h("div", { class: "flex", style: "justify-content:space-between" },
          h("span", { class: "headline" }, `Fax ${plan.name}`),
          h("span", { class: "headline mono" }, plan.price)),
        switching ? h("div", { class: "flex mt10", style: "justify-content:space-between" },
          h("span", { class: "subhead muted" }, "Replaces"),
          h("span", { class: "subhead" }, `Fax ${switching.name}`)) : null,
        numberE164 ? h("div", { class: "flex mt10", style: "justify-content:space-between" },
          h("span", { class: "subhead muted" }, "Your new number"),
          h("span", { class: "subhead mono" }, fmtPhone(numberE164))) : null,
        h("div", { class: "flex mt10", style: "justify-content:space-between" },
          h("span", { class: "subhead muted" }, "Due today"),
          h("span", { class: "subhead mono" }, plan.price)),
        // The 3.1.2-style disclosure, stated at the point of purchase like iOS.
        h("div", { class: "caption faint mt10" }, `Renews ${renewDate(renewsAt)}, then every ${plan.per} until cancelled. Cancel anytime.`)),
      h("div", { class: "mt20" }, form.el),
      errEl,
      payBtn = h("button", { class: "btn btn-primary btn-big", style: "width:100%;margin-top:20px", disabled: true, onclick: pay }, payLabel),
      h("div", { class: "flex gap10 mt14", style: "justify-content:center" },
        h("span", { class: "caption faint flex gap6" }, icon("seal", 15, "faint"), "Encrypted checkout")),
      h("p", { class: "caption faint", style: "text-align:center;margin-top:8px" },
        "Demo checkout, no card charged. 4242\u2026 pays, 4000 0000 0000 0002 declines.")));

    // Prefilled with the passing test card so the demo flows in one tap; swap in
    // the decline number above to see the failure path.
    form.fill("4242 4242 4242 4242", "12 / 29", "424");

    function fail(msg) {
      errEl.classList.remove("hidden");
      errEl.lastChild.textContent = msg;
      form.markDeclined();
      busy = false;
      payBtn.disabled = false;
      payBtn.textContent = payLabel;
    }

    async function pay() {
      if (busy || !form.isValid()) return;
      busy = true;
      errEl.classList.add("hidden");
      payBtn.disabled = true;
      payBtn.innerHTML = "";
      payBtn.append(h("span", { class: "spin", style: "color:currentColor" }, icon("spinner", 18)), "Processing\u2026");
      try {
        await API.purchase(planId, form.values());
      } catch (e) {
        fail(e.message || "Payment failed. Try again.");
        return;
      }
      // A short confirmation beat on the button itself before the sheet leaves.
      payBtn.classList.add("paid-ok");
      payBtn.innerHTML = "";
      payBtn.append(icon("check-bold", 18), switching ? "Plan switched" : "Subscribed");
      await new Promise(r => setTimeout(r, 700));
      sheet.close();
      if (numberE164) {
        provisioning(numberE164);
      } else {
        toast(switching ? `You're on Fax ${plan.name} now.` : "Your subscription is active.", "seal");
        App.rerender();
      }
    }
  }

  function provisioning(e164) {
    const sheet = openSheet(h("div", { style: "text-align:center;padding:26px 0 14px" },
      h("div", { class: "spin big", style: "margin:0 auto" }, icon("spinner", 30)),
      h("h2", { class: "display-m", style: "margin-top:18px" }, "Reserving your number."),
      h("div", { class: "card card-pad mt20", style: "background:var(--surface2)" },
        h("div", { class: "eyebrow mono-eyebrow" }, "RESERVING"),
        h("div", { class: "number-panel" }, h("div", { class: "big" }, fmtPhone(e164)))),
      h("p", { class: "subhead muted mt14" }, "Registering your line with the carrier. This takes a few seconds.")));
    API.reserveNumber(e164);
    const unsub = API.on((type) => {
      if (type === "account" && API.state().numberState === "active") {
        unsub();
        sheet.close();
        // iOS parity (ComposeView): the paywall is a cover over compose, so paying lands
        // back on the draft. A waiting draft resumes at review, send now unlocked.
        const d = App.memory.wizard;
        if (d && !d.sent && (d.pages.length || d.to)) {
          d.step = 3;
          toast("Your number is live. Your draft is ready to send.", "seal");
          go("#/send");
        } else {
          toast("Your number is live.", "seal");
          go("#/inbox");
        }
        App.rerender();
      }
    });
  }

  // ================================================================ settings
  function Settings() {
    const s = API.state();
    const pref = (k) => s.prefs[k];

    const toggleRow = (name, ic, key, sep) => h("label", { class: `row ${sep ? "row-sep" : ""}`, style: "cursor:pointer" },
      icon(ic, 22, "muted"), h("span", { class: "grow headline" }, name),
      h("span", { class: "switch" },
        h("input", { type: "checkbox", checked: pref(key) || null, onchange: (e) => API.setPref(key, e.target.checked) }),
        h("span", { class: "track" }, h("span", { class: "knob" }))));

    const numberCard = h("div", { class: "card card-pad number-panel" },
      h("div", { class: "label" }, s.numberState === "grace" ? "Your number is still yours" : "Your number"),
      h("div", { class: "big" }, s.number ? fmtPhone(s.number.e164) : "(···) ···-····"),
      numberStateLine(s),
      s.numberState === "grace" ? h("p", { class: "subhead muted mt10" }, `Resubscribe to keep it. Expires in ${graceLeft(s)}.`) : null,
      s.number && s.numberState === "active" ? h("p", { class: "caption faint mt10" }, s.number.city || "") : null,
      !s.number || s.numberState === "grace"
        ? h("div", { class: "mt14" }, h("a", { class: "btn btn-primary", href: "#/pricing" }, s.numberState === "grace" ? "Resubscribe" : "Subscribe to activate"))
        : null);

    return page("settings",
      h("div", { class: "container tight", style: "padding:34px 0 60px" },
        h("h1", { class: "page-title", style: "margin-bottom:24px" }, "Settings"),
        numberCard,
        h("div", { class: "eyebrow mono-eyebrow", style: "margin:30px 0 10px" }, "PREFERENCES"),
        h("div", { class: "card" },
          toggleRow("Notifications", "bell", "push", false),
          h("div", { class: "row row-sep" },
            icon("moon", 22, "muted"), h("span", { class: "grow headline" }, "Appearance"),
            h("select", {
              style: "background:var(--surface2);border:0;border-radius:10px;padding:9px 12px;font-weight:600",
              onchange: (e) => { API.setPref("appearance", e.target.value); App.applyTheme(); },
            },
              ...["system", "light", "dark"].map(v => h("option", { value: v, selected: pref("appearance") === v || null }, v[0].toUpperCase() + v.slice(1)))))),
        h("div", { class: "eyebrow mono-eyebrow", style: "margin:30px 0 10px" }, "PLAN"),
        planCard(s),
        h("div", { class: "eyebrow mono-eyebrow", style: "margin:30px 0 10px" }, "DEVICES"),
        h("div", { class: "card" },
          h("div", { class: "row" },
            icon("monitor", 22, "muted"),
            h("span", { class: "grow" },
              h("div", { class: "headline" }, "This browser"),
              h("div", { class: "meta muted mono" }, `WEB · ${deviceShort()}`)),
            h("span", { class: "chip" }, "This device"))),
        h("div", { class: "eyebrow mono-eyebrow", style: "margin:30px 0 10px" }, "GENERAL"),
        h("div", { class: "card" },
          h("button", { class: "row", onclick: shareApp },
            icon("share", 22, "muted"), h("span", { class: "headline grow", style: "text-align:left" }, "Share"), icon("chev-r", 18, "chev")),
          h("button", { class: "row row-sep", onclick: () => toast("Thanks! Ratings live on the app stores.", "star") },
            icon("star", 22, "muted"), h("span", { class: "headline grow", style: "text-align:left" }, "Rate Us"))),
        h("div", { class: "eyebrow mono-eyebrow", style: "margin:30px 0 10px" }, "ACCOUNT"),
        h("div", { class: "card" },
          !s.plan ? h("button", { class: "row", onclick: restorePurchases },
            icon("retry", 22, "muted"), h("span", { class: "headline grow", style: "text-align:left" }, "Restore Purchases")) : null,
          ...[["Help & Support", "help", IOS_LINKS.help], ["Terms of Service", "doc", IOS_LINKS.terms], ["Privacy Policy", "shield", IOS_LINKS.privacy]]
            .map(([n, ic2, href], i) => h("a", { class: `row ${i || !s.plan ? "row-sep" : ""}`, href, style: "text-decoration:none" },
              icon(ic2, 22, "muted"), h("span", { class: "headline grow" }, n), icon("chev-r", 18, "chev"))),
          h("button", { class: "row row-sep", style: "color:var(--danger)", onclick: confirmDeleteAccount },
            icon("trash", 22), h("span", { class: "headline grow", style: "text-align:left" }, "Delete Account"))),
        h("div", { class: "eyebrow mono-eyebrow", style: "margin:30px 0 10px" }, "DEMO CONTROLS"),
        h("div", { class: "card" },
          h("button", { class: "row", onclick: () => { API.reset(); } },
            icon("retry", 22, "muted"), h("span", { class: "headline grow", style: "text-align:left" }, "Reset demo data")),
          // The iPhone's side of the sync, playable: an App Store purchase landing
          // on the account (iOS -> web), and Apple cancelling it (webhook -> web).
          !s.phonePlan && !s.plan ? h("button", {
            class: "row row-sep", onclick: () => {
              API.simulatePhonePurchase("yearly");
              toast("iPhone bought Fax Yearly via the App Store. Tap Restore Purchases to bring the plan here.", "phone");
              App.rerender(true);
            },
          },
            icon("iphone", 22, "muted"), h("span", { class: "headline grow", style: "text-align:left" }, "Simulate an App Store purchase on the iPhone")) : null,
          s.plan && s.plan.source === "appstore" ? h("button", {
            class: "row row-sep", onclick: () => {
              API.simulatePhoneCancel();
              toast("App Store subscription cancelled. This page caught the change instantly.", "clock");
              App.rerender(true);
            },
          },
            icon("x", 22, "muted"), h("span", { class: "headline grow", style: "text-align:left" }, "Simulate cancelling in the App Store")) : null),
        h("div", { class: "mono caption faint", style: "text-align:center;margin-top:26px;line-height:1.7" },
          h("div", null, "v2.1.0 (web)"),
          h("div", null, `DEVICE ${deviceShort()}`))));
  }

  // The Settings PLAN card: name, billing source badge, renewal line, Manage.
  function planCard(s) {
    const p = s.plan ? planOf(s.plan.id) : null;
    const apple = s.plan && s.plan.source === "appstore";
    return h("div", { class: "card" },
      h("div", { class: "row" },
        icon("zap", 22, "muted"),
        h("span", { class: "grow" },
          h("div", { class: "flex gap10" },
            h("span", { class: "headline" }, p ? `Fax ${p.name}` : "No subscription"),
            s.plan ? h("span", { class: `tag ${apple ? "" : "success"}` }, apple ? "APP STORE" : "WEB") : null),
          h("div", { class: "meta muted" }, s.plan
            ? (apple ? "Billed through the App Store on your iPhone" : `${p.cta} · renews ${renewDate(s.plan.renewsAt)}`)
            : "Subscribe to activate your number")),
        s.plan
          ? h("button", { class: "chip", style: "cursor:pointer", onclick: manageSubscription }, "Manage")
          : h("a", { class: "chip", href: "#/pricing", style: "text-decoration:none" }, "See plans")));
  }

  // Manage mirrors the category's split billing: a web plan is handled right
  // here (plan change, card, cancel); an Apple plan is read-only on the web.
  function manageSubscription() {
    const s = API.state();
    if (!s.plan) return;
    const p = planOf(s.plan.id);
    const apple = s.plan.source === "appstore";
    const row = (ic, head, sub, right, onclick, sep) => h(onclick ? "button" : "div",
      { class: `row ${sep ? "row-sep" : ""}`, onclick },
      icon(ic, 22, "muted"),
      h("span", { class: "grow" },
        h("div", { class: "headline", style: onclick ? "text-align:left" : "" }, head),
        sub ? h("div", { class: "meta muted", style: onclick ? "text-align:left" : "" }, sub) : null),
      right || (onclick ? icon("chev-r", 18, "chev") : null));
    const sheet = openSheet(h("div", null,
      h("div", { class: "sheet-head" },
        h("span", { class: "title" }, "Your subscription"),
        h("button", { class: "icon-btn", "aria-label": "Close", onclick: () => sheet.close() }, icon("x", 20))),
      h("div", { class: "card" },
        row("zap", `Fax ${p.name}`, apple
          ? "Billed through the App Store"
          : `${p.cta} · renews ${renewDate(s.plan.renewsAt)}`,
        h("span", { class: "tag success" }, "ACTIVE"))),
      apple
        ? h("div", null,
          h("p", { class: "subhead muted mt14" },
            "Apple handles this plan's billing. Change or cancel it on your iPhone in Settings > Apple ID > Subscriptions. Whatever you decide there shows up here on its own."),
          h("p", { class: "caption faint", style: "margin-top:10px" },
            "Cancelling with Apple starts the same grace period for your fax number."))
        : h("div", { class: "card mt14" },
          row("doc", "Payment method",
            s.plan.card ? `${s.plan.card.brand} ···· ${s.plan.card.last4}` : "Card on file",
            null, () => { sheet.close(); updateCardSheet(); }, false),
          row("retry", "Change plan", "Pick another billing speed", null, () => { sheet.close(); go("#/pricing"); }, true),
          h("button", { class: "row row-sep", style: "color:var(--danger)", onclick: () => { sheet.close(); confirmCancelPlan(); } },
            icon("x", 22), h("span", { class: "headline grow", style: "text-align:left" }, "Cancel subscription"))),
      h("button", { class: "btn btn-secondary btn-big mt20", style: "width:100%", onclick: () => sheet.close() }, "Done")));
  }

  function updateCardSheet() {
    let saveBtn;
    const form = cardForm((ok) => { saveBtn.disabled = !ok; });
    const sheet = openSheet(h("div", null,
      h("div", { class: "sheet-head" },
        h("span", { class: "title" }, "Payment method"),
        h("button", { class: "icon-btn", "aria-label": "Close", onclick: () => sheet.close() }, icon("x", 20))),
      h("p", { class: "subhead muted" }, "Future renewals bill this card."),
      h("div", { class: "mt14" }, form.el),
      saveBtn = h("button", {
        class: "btn btn-primary btn-big", style: "width:100%;margin-top:20px", disabled: true,
        onclick: () => {
          const v = form.values();
          API.setCard({ brand: v.brand, last4: v.number.slice(-4) });
          sheet.close();
          toast(`${v.brand} ···· ${v.number.slice(-4)} saved.`, "check");
          App.rerender(true);
        },
      }, "Save card"),
      h("p", { class: "caption faint", style: "text-align:center;margin-top:12px" }, "Demo checkout. No card is charged.")));
  }

  function confirmCancelPlan() {
    const s = API.state();
    const sheet = openSheet(h("div", null,
      h("div", { class: "sheet-head" },
        h("span", { class: "title" }, "Cancel your subscription?"),
        h("button", { class: "icon-btn", "aria-label": "Close", onclick: () => sheet.close() }, icon("x", 20))),
      h("p", { class: "subhead muted" },
        s.number
          ? `Sending and receiving stop right away. ${fmtPhone(s.number.e164)} stays reserved for a short grace period. Resubscribe before it runs out and the number is yours again.`
          : "Sending and receiving stop right away. You can resubscribe anytime."),
      h("div", { class: "flex gap10 mt20", style: "justify-content:flex-end" },
        h("button", { class: "btn btn-ghost", onclick: () => sheet.close() }, "Keep my plan"),
        h("button", {
          class: "btn btn-primary", style: "background:var(--danger);border-color:var(--danger)",
          onclick: async () => {
            await API.cancelPlan();
            sheet.close();
            toast("Subscription cancelled. Your number enters a grace period.", "clock");
            App.rerender(true);
          },
        }, "Cancel subscription"))));
  }

  // Web twin of the iOS settings footer id: an 8-char id that is stable per browser.
  function deviceShort() {
    let d = null;
    try { d = localStorage.getItem("faxly.device"); } catch { /* storage off */ }
    if (!d) {
      d = Math.random().toString(16).slice(2, 10).toUpperCase();
      try { localStorage.setItem("faxly.device", d); } catch { /* keep in-memory for this view */ }
    }
    return d;
  }

  function shareApp() {
    const url = location.origin + location.pathname;
    if (navigator.share) { navigator.share({ title: "Fax", url }).catch(() => {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast("Link copied", "share")).catch(() => toast(url, "share"));
    else toast(url, "share");
  }

  function confirmDeleteAccount() {
    const sheet = openSheet(h("div", null,
      h("div", { class: "sheet-head" },
        h("span", { class: "title" }, "Delete your account?"),
        h("button", { class: "icon-btn", "aria-label": "Close", onclick: () => sheet.close() }, icon("x", 20))),
      h("p", { class: "subhead muted" },
        "Your account, fax number, and sent and received faxes are removed for good. This can't be undone. In this demo it resets the browser data."),
      h("div", { class: "flex gap10 mt20", style: "justify-content:flex-end" },
        h("button", { class: "btn btn-ghost", onclick: () => sheet.close() }, "Cancel"),
        h("button", { class: "btn btn-primary", style: "background:var(--danger);border-color:var(--danger)", onclick: () => { sheet.close(); API.reset(); } },
          icon("trash", 18), "Delete Account"))));
  }

  // ================================================================ transmit
  function Transmit(jobId) {
    const job = API.job(jobId);
    if (!job) {
      // Finished while away: show the latest receipt instead.
      const rec = API.records("outbound")[0];
      setTimeout(() => go(rec ? "#/fax/" + rec.id : "#/sent"), 0);
      return h("div", { class: "screen" });
    }

    const eyebrow = h("div", { class: "eyebrow" }, "CONNECTING TO");
    const caption = h("div", { class: "t-caption" }, "Warming up the line");
    const line = h("div", { class: "t-line" }, h("span", { class: "fill" }),
      h("span", { class: "t-pulse" }),
      ...[0, 1, 2].map(k => h("span", { class: "t-packet", style: `animation-delay:${-k * 0.74}s` })));
    const docNode = h("div", { class: "t-node done" }, icon("doc", 24));
    const phoneNode = h("div", { class: "t-node dim" }, icon("phone", 24));
    const track = h("div", { class: "t-track st-dial" }, docNode, line, phoneNode);
    // iOS FXConnectionStrip states: dial = one amber pulse sliding back and
    // forth; send = three comet packets; wait = sonar rings off the phone.
    function setLineState(s) {
      track.className = "t-track st-" + s;
      caption.classList.toggle("dial", s === "dial");
      phoneNode.classList.remove("pulse", "dim", "done");
      if (s === "dial" || s === "fail") phoneNode.classList.add("dim");
      if (s === "wait") phoneNode.classList.add("pulse");
      if (s === "done") phoneNode.classList.add("done");
    }

    // Reopened from the sending dock: pin the backend stage, like the iOS replay strip.
    // The flag is CONSUMED here: only the push straight from the wizard is the fresh
    // choreography; any later visit (Close, nav away, dock or sheet tap) is a replay,
    // exactly like iOS, whose replayStatus is set on every pill reopen.
    const fresh = App.memory.freshTransmit === jobId;
    App.memory.freshTransmit = null;
    const stageLabels = ["Queued", "Prepared", "Sending", "Delivered"].map(n => h("b", null, n));
    const stageEls = stageLabels.map(b => h("span", { class: "st" }, h("i"), b));
    const strip = h("div", { class: "t-stagestrip" + (fresh ? " hidden" : "") }, ...stageEls);
    function setStage(rank, failed) {
      strip.classList.toggle("fail", !!failed);
      if (failed) stageLabels[3].textContent = "Failed";
      stageEls.forEach((el2, i2) => el2.classList.toggle("on", i2 <= rank));
    }

    // The real first-page raster stands in the hopper from the very first
    // frame (iOS shows the actual stack during dialing, never a placeholder).
    const seatAtOpen = job.stage === "queued" ? 0
      : (job.stage === "prepared" || job.stage === "sending") ? Math.max(0, (job.page || 1) - 1)
      : null;
    const fxm = faxMachine({
      lcd: "DIALING", sub: "Fax from your browser", state: "busy", progress: .04,
      startIcon: "clock", startLabel: "BUSY", feed: true, feedMeta: `${pages(job.pages)} · queued`,
    });
    // The pages waiting behind the active sheet, like the iOS feeder stack.
    fxm.set({ stack: Math.min(2, job.pages - 1) });
    if (seatAtOpen != null && job.images) fxm.pageSeat(job.images[seatAtOpen]);

    // Sound choreography mirrors iOS FaxSendConfirmationScreen: DTMF per digit,
    // ringback, handshake, feed/burst per page, pings while confirming, then
    // success or the busy cadence. FX is absent only in the headless test shims.
    const fx = window.FX || null;
    if (fx) fx.start();
    let pingTimer = null;

    // Dialing, feeding and ejecting are a self-driven script now (see play()
    // below), ported beat for beat from iOS runTransmission.
    const dialTimer = null;

    let fi = Math.floor(Math.random() * API.FACTS.length);   // random start, like iOS
    const factEl = h("div", { class: "fact" }, API.FACTS[fi]);
    const factTimer = setInterval(() => {
      factEl.style.opacity = "0";
      setTimeout(() => { fi = (fi + 1) % API.FACTS.length; factEl.textContent = API.FACTS[fi]; factEl.style.opacity = "1"; }, 400);
    }, 7000);

    const doneBtn = h("button", { class: "btn btn-ondark btn-big hidden", onclick: finish }, "See the receipt");
    // Stands in for the iPhone's silent switch (iOS uses the .ambient session).
    const sndBtn = !fx ? null : h("button", {
      class: "btn btn-ondark mono", style: "font-size:12.5px;letter-spacing:.08em",
      onclick: () => { fx.setMuted(!fx.muted()); sndBtn.textContent = fx.muted() ? "SOUND OFF" : "SOUND ON"; },
    }, fx.muted() ? "SOUND OFF" : "SOUND ON");
    const stillEl = h("div", { class: "t-still hidden", style: "white-space:pre-line" },
      "Still sending. You can close this screen.\nDelivery continues and Sent tracks it.");
    const closeBtn = h("button", { class: "btn btn-ondark hidden", onclick: () => { cleanup(); go("#/sent"); } }, "Close");
    // On a reopen the way out is there from the first frame (iOS shows the leave
    // control whenever replayStatus != nil); only the fresh run earns it at 6 s.
    if (!fresh) closeBtn.classList.remove("hidden");
    // A real fax delivers in minutes, not the animation's seconds: 6 s into the
    // WAITING beat, offer the way out (iOS showLeave). The job keeps sending.
    let longWait = null;
    let cleaned = false;
    function cleanup() {
      if (cleaned) return;
      cleaned = true;
      clearInterval(factTimer); clearInterval(dialTimer); clearTimeout(longWait);
      clearInterval(pingTimer);
      // Grace before suspending: the success bells / busy cadence ring out.
      // A new send in that window self-heals: play() resumes a suspended context.
      if (fx) setTimeout(() => fx.stop(), 1600);
      removeEventListener("hashchange", onAway);
      unsub();
    }
    // Leaving mid-send through the top nav must silence the machine too.
    function onAway() { cleanup(); }
    addEventListener("hashchange", onAway);

    function setProgress(p) { line.style.setProperty("--p", String(p)); }

    // ---------- choreography: a 1:1 port of iOS runTransmission ----------
    // The machine plays its own linear script (dial, handshake, then per page:
    // lift 420 ms, swallow 550, burst 150, emerge 600, land 300); the backend
    // job only decides the ENDING, applied once the script reaches WAITING and
    // WAITING has held at least 1.5 s, exactly like the iOS screen.
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const imgFor = (i) => job.images ? job.images[i] : null;
    let waitingAt = 0, conclusion = null, concluded = false;

    async function play() {
      const st0 = job.stage;
      if (st0 === "delivered" || st0 === "failed") { waitingAt = 1; conclusion = job; maybeConclude(); return; }
      let startPage = 0;
      if (st0 === "queued") {
        await sleep(600); if (cleaned) return;   // settle beat before the machine starts itself
        let dialed = "";
        for (const d of job.to.replace(/\D/g, "").slice(-10)) {
          dialed += d;
          fxm.set({ lcd: dialed });
          fxm.flashKey(d);
          if (fx) fx.keyTap(d);
          await sleep(110); if (cleaned) return;
          fxm.flashOff();
          await sleep(55); if (cleaned) return;
        }
        fxm.set({ lcd: "DIALING..." });
        caption.textContent = `Dialing ${fmtPhone(job.to)}`;
        caption.classList.add("dial");   // amber, like the iOS ledBusy status line
        if (fx) fx.ringback();
        await sleep(800); if (cleaned) return;
        if (fx) fx.handshake();
      } else if (st0 === "confirming") {
        startPage = job.pages;   // reopened late: everything is already through
        fxm.set({ out: true, outImg: imgFor(job.pages - 1) });
      } else {
        startPage = Math.max(0, (job.page || 1) - 1);   // reopened mid-send
      }

      if (startPage < job.pages) {
        eyebrow.textContent = "SENDING TO";
        setLineState("send");
        for (let i = startPage; i < job.pages; i++) {
          caption.textContent = `Transmitting page ${i + 1} of ${job.pages}`;
          fxm.set({ lcd: `SEND P.${i + 1}/${job.pages}`, progress: .12 + .7 * (i / job.pages), stack: Math.min(2, job.pages - i - 1) });
          fxm.pageLift(imgFor(i));
          await sleep(420); if (cleaned) return;
          fxm.set({ glowIn: true });
          if (fx) fx.pageFeed();
          fxm.pageSink();
          await sleep(550); if (cleaned) return;
          // The next page is already standing the moment this one is through:
          // iOS keeps the whole stack in the hopper, never an empty feeder.
          if (i + 1 < job.pages) {
            fxm.pageSeat(imgFor(i + 1));
            fxm.set({ stack: Math.min(2, Math.max(0, job.pages - i - 2)) });
          }
          fxm.set({ glowIn: false });
          if (fx) fx.dataBurst();
          await sleep(150); if (cleaned) return;
          fxm.set({ glowOut: true, out: true });
          fxm.ejectOut(imgFor(i));
          if (fx) fx.pageOut();
          await sleep(600); if (cleaned) return;
          fxm.set({ glowOut: false });
          if (fx) fx.pageLand();
          setProgress((i + 1) / job.pages);   // the fill is pages actually through, like iOS
          await sleep(300); if (cleaned) return;
        }
      }

      eyebrow.textContent = "SENDING TO";
      caption.textContent = "Waiting for delivery confirmation";
      setLineState("wait");
      setProgress(1);
      fxm.set({ lcd: "WAITING...", progress: .9, stack: 0, feed: false });
      // One ping per sonar ring while the receiver confirms (iOS: every 740 ms),
      // and the leave affordance 6 s in (iOS showLeave).
      if (fx && !pingTimer) { fx.waitPing(); pingTimer = setInterval(() => fx.waitPing(), 740); }
      if (!longWait) longWait = setTimeout(() => { stillEl.classList.remove("hidden"); closeBtn.classList.remove("hidden"); }, 6000);
      waitingAt = Date.now();
      maybeConclude();
    }

    function maybeConclude() {
      if (!waitingAt || !conclusion || concluded) return;
      const hold = waitingAt === 1 ? 0 : Math.max(0, 1500 - (Date.now() - waitingAt));
      setTimeout(() => { if (!concluded && !cleaned) conclude(conclusion); }, hold);
    }

    function conclude(j) {
      if (concluded) return;
      concluded = true;
      clearInterval(pingTimer); clearTimeout(longWait);
      stillEl.classList.add("hidden"); closeBtn.classList.add("hidden");
      if (j.stage === "delivered") {
        setStage(3);
        eyebrow.textContent = "DELIVERED TO";
        caption.textContent = `All ${pages(j.pages)} delivered`;
        setLineState("done");
        setProgress(1);
        phoneNode.innerHTML = ""; phoneNode.append(icon("check", 24));
        fxm.set({
          lcd: "DELIVERED", state: "done", progress: 1, startIcon: "check", startLabel: "SENT",
          breathe: true, feed: false, out: true, stack: 0, glowOut: true,
          outImg: j.images ? j.images[j.images.length - 1] : null,
        });
        fxm.confetti();
        if (fx) fx.success();
        setTimeout(() => fxm.set({ glowOut: false }), 1600);
        doneBtn.classList.remove("hidden");
        setTimeout(() => { if (location.hash === "#/transmit/" + jobId) finish(); }, 3800);
      } else {
        // In-scene failure, like iOS: red ERROR LCD, red Fax LED, red track,
        // the first page returned by the feeder, then the receipt by hand.
        if (fx) fx.failure();
        const f = API.FAILURES[j.failure] || { sub: "The fax could not be delivered." };
        eyebrow.textContent = "COULD NOT SEND TO";
        caption.textContent = f.sub;
        caption.classList.remove("dial");
        caption.classList.add("fail");
        setLineState("fail");
        line.classList.add("fail");
        setProgress(1);
        setStage(3, true);
        docNode.classList.add("fail");
        fxm.flashOff();
        fxm.set({
          lcd: "ERROR", state: "fail", progress: null, stack: 0, glowIn: false, glowOut: false,
          startIcon: "clock", startLabel: "START", breathe: false, out: false,
        });
        fxm.returnPage(j.images ? j.images[0] : null, 900);
        doneBtn.classList.remove("hidden");
      }
      cleanup();
    }

    // The backend feeds only the replay strip and the ending.
    function render(j) {
      const st = j.stage;
      if (st === "queued") setStage(0);
      if (st === "prepared") setStage(1);
      if (st === "sending" || st === "confirming") setStage(2);
      if (st === "delivered" || st === "failed") { conclusion = j; maybeConclude(); }
    }

    function finish() {
      cleanup();
      if (job.recordId) go("#/fax/" + job.recordId);
      else go("#/sent");
    }

    const unsub = API.on((type, j) => { if (type === "job" && j && j.id === jobId) render(j); });
    render(job);
    play();

    return h("div", { class: "screen" },
      topbar("send"),
      h("div", { class: "transmit" },
        h("div", { class: "inner" },
          h("div", null,
            eyebrow,
            h("div", { class: "to" }, fmtPhone(job.to)),
            h("div", { class: "pages" }, `${pages(job.pages)}${job.cover != null ? " · includes cover page" : ""}`),
            strip,
            track,
            caption,
            stillEl,
            h("div", { class: "t-didyou" }, h("div", { class: "k" }, "DID YOU KNOW"), factEl),
            h("div", { class: "flex gap10", style: "margin-top:30px" }, doneBtn, closeBtn, sndBtn)),
          fxm.el)));
  }

  // ================================================================ legal
  function Legal(kind) {
    const T = {
      help: ["Help Center", [
        ["Sending your first fax", "Open Send a fax, drop in a PDF or photos, type the recipient's number and press Send. You can watch each page transmit and you'll get a delivery receipt."],
        ["Getting a fax number", "Pick a plan on the Pricing page. During checkout you choose a number in the city you like; it activates within seconds in this demo."],
        ["Why did my fax fail?", "Busy lines, disconnected numbers and oversized documents are the usual suspects. The receipt page tells you exactly what happened and what to do next."],
      ]],
      terms: ["Terms of Use", [
        ["The demo", "This is a demonstration build. No real faxes are sent and no payments are processed."],
        ["Your subscription", "Plans renew automatically until cancelled. Cancelling keeps your number reserved for a short grace period."],
        ["Fair use", "Outgoing pages are capped per plan to keep lines fast for everyone."],
      ]],
      privacy: ["Privacy Policy", [
        ["What we store", "Your faxes, your contacts and your preferences. In this demo everything stays in your browser's local storage."],
        ["Encryption", "Documents are encrypted in transit and at rest in the production service."],
        ["Deleting data", "Delete any fax from its receipt page, or use Reset demo data in Settings to wipe everything."],
      ]],
    }[kind] || ["Help Center", []];
    return page(null,
      h("div", { class: "container tight", style: "padding:44px 0 60px" },
        h("h1", { class: "page-title" }, T[0]),
        ...T[1].map(([t, b]) => h("div", { class: "mt26" },
          h("h2", { class: "section-title" }, t),
          h("p", { class: "body-text muted mt6" }, b)))),
      footer());
  }

  // ================================================================ status pill
  // Web twin of the iOS FloatingStatusPill (MainTabView): rides over every page
  // while outbound faxes are in flight; one job reopens its machine directly,
  // several open a sheet whose rows pick one. The transmit replay then shows
  // the stage strip, since the job is no longer "fresh".
  const STAGE_LABEL = { queued: "Queued", prepared: "Preparing", sending: "Sending", confirming: "Waiting for confirmation" };
  function statusPill() {
    const jobs = API.jobs();
    if (!jobs.length || location.hash.startsWith("#/transmit")) return null;
    const one = jobs.length === 1 ? jobs[0] : null;
    // On the wizard the dock rides ABOVE the sticky bar, like the iOS pill
    // above the tab bar; flat on the bar it covers the Next/Send buttons.
    return h("button", {
      class: "fax-dock" + (location.hash.startsWith("#/send") ? " raised" : ""),
      "aria-label": "Sending status",
      onclick: () => one ? go("#/transmit/" + one.id) : openActiveFaxes(),
    },
      h("span", { class: "bubble" }, icon("send", 18)),
      h("span", { class: "grow", style: "text-align:left;min-width:0" },
        h("div", { class: "headline", style: "font-size:14.5px" }, one ? `Sending to ${fmtPhone(one.to)}` : `Sending ${jobs.length} faxes`),
        h("div", { class: "meta muted mono" }, one
          ? (one.stage === "sending" ? `Sending page ${one.page} of ${one.pages}` : STAGE_LABEL[one.stage] || "Sending")
          : "Tap to see all")),
      h("span", { class: "pill-spin" }, icon("spinner", 18, "muted")));
  }
  // iOS ActiveFaxesSheet twin: every in-flight send on its own four-step
  // progression, rows live-update, a tapped row reopens that job's machine.
  const JOB_RANK = { queued: 0, prepared: 1, sending: 2, confirming: 2 };
  function openActiveFaxes() {
    const body = h("div", { class: "card" });
    const paint = () => {
      // Newest first, like iOS activeJobs. The sheet never closes itself:
      // when the last fax lands it shows the iOS "Nothing sending" empty
      // state until Done or the backdrop dismisses it.
      const jobs = API.jobs().reverse();
      body.innerHTML = "";
      if (!jobs.length) {
        body.append(h("div", { class: "center-state", style: "padding:44px 24px" },
          icon("send", 40, "faint"),
          h("h2", { style: "font-size:22px" }, "Nothing sending"),
          h("p", { style: "font-size:15.5px" }, "You're all caught up. Nothing is being sent right now.")));
        return;
      }
      jobs.forEach((j, i) => {
        const rank = JOB_RANK[j.stage] ?? 2;
        body.append(h("button", {
          class: `row ${i ? "row-sep" : ""}`,
          onclick: () => { sheet.close(); go("#/transmit/" + j.id); },
        },
          h("span", { class: "grow" },
            h("div", { class: "flex", style: "justify-content:space-between;gap:10px" },
              h("span", { class: "headline mono" }, fmtPhone(j.to)),
              h("span", { class: "flex gap6" },
                h("span", { class: "meta muted" }, j.stage === "sending" ? `Page ${j.page} of ${j.pages}` : STAGE_LABEL[j.stage] || "Sending"),
                icon("chev-r", 16, "chev"))),
            h("div", { class: "job-stages" },
              ...["Queued", "Prepared", "Sending", "Delivered"].map((s, k) =>
                h("span", { class: `js-st ${k <= rank ? "on" : ""}` }, h("i"), s))))));
      });
    };
    const unsub = API.on((type) => { if (type === "job") paint(); });
    const sheet = openSheet(h("div", null,
      h("div", { class: "sheet-head" },
        h("span", { class: "title" }, "Active faxes"),
        h("button", { class: "icon-btn", "aria-label": "Done", onclick: () => sheet.close() }, icon("x", 20))),
      body), { onClose: unsub });
    paint();
  }

  window.Screens = { Home, SendWizard, Inbox, Sent, Contacts, ContactDetail, FaxDetail, Pricing, Settings, Transmit, Legal, statusPill };
})();
