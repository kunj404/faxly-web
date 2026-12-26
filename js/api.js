/* Mock backend for the Faxly web flow.
   Mirrors the iOS client's /v1 wire contract (Endpoints.swift) so the fetch layer can later be
   pointed at the real server: every public function maps 1:1 to a route and returns a Promise. */

(function () {
  const KEY = "faxly.web.v1";
  const now = () => Date.now();
  const min = 60 * 1000, hr = 60 * min, day = 24 * hr;

  // ---------- Seed data (matches the demo content in the iOS screenshots) ----------
  function seedRecords() {
    return [
      { id: "in1", direction: "inbound", peer: "+14155550190", pages: 3, status: "received", at: now() - 8 * min,  read: false },
      { id: "in2", direction: "inbound", peer: "+18005550111", pages: 1, status: "received", at: now() - 3 * hr,  read: false },
      { id: "in3", direction: "inbound", peer: "+16505550164", pages: 5, status: "received", at: now() - 1 * day, read: true },
      { id: "in4", direction: "inbound", peer: "+12025550178", pages: 2, status: "received", at: now() - 2 * day, read: true },
      { id: "in5", direction: "inbound", peer: "+14085550129", pages: 8, status: "received", at: now() - 4 * day, read: true },
      { id: "out1", direction: "outbound", peer: "+18005550111", pages: 4,  status: "delivered", at: now() - 2 * hr,  read: true },
      { id: "out2", direction: "outbound", peer: "+16505550164", pages: 1,  status: "delivered", at: now() - 1 * day, read: true },
      { id: "out3", direction: "outbound", peer: "+12025550178", pages: 3,  status: "failed", failure: "busy",    at: now() - 2 * day, read: true },
      { id: "out4", direction: "outbound", peer: "+12125550188", pages: 42, status: "failed", failure: "size",    at: now() - 3 * day, read: true },
      { id: "out5", direction: "outbound", peer: "+13105550143", pages: 1,  status: "failed", failure: "invalid", at: now() - 4 * day, read: true },
      { id: "out6", direction: "outbound", peer: "+14085550129", pages: 2,  status: "delivered", at: now() - 5 * day, read: true },
      { id: "out7", direction: "outbound", peer: "+16175550172", pages: 2,  status: "failed", failure: "limit",   at: now() - 6 * day, read: true },
    ];
  }

  // Same six fixtures the iOS app seeds (system-contacts set, see the ss round of 2026-12-25).
  const CONTACTS = [
    { id: "c1", name: "Anna Haro", numbers: [{ label: "home fax", e164: "+15555228243" }] },
    { id: "c2", name: "Daniel Higgins Jr.", numbers: [
      { label: "home",     e164: "+15554787672" },
      { label: "mobile",   e164: "+14085555270" },
      { label: "home fax", e164: "+14085553514" }] },
    { id: "c3", name: "David Taylor", numbers: [{ label: "home", e164: "+15556106679" }] },
    { id: "c4", name: "Hank M. Zakroff", numbers: [
      { label: "work", e164: "+15557664823" },
      { label: "home", e164: "+17075551854" }] },
    { id: "c5", name: "John Appleseed", numbers: [
      { label: "mobile", e164: "+18885555512" },
      { label: "home",   e164: "+18885551212" }] },
    { id: "c6", name: "Kate Bell", numbers: [
      { label: "mobile", e164: "+15555648583" },
      { label: "main",   e164: "+14155553695" }] },
  ];

  const AVAILABLE_NUMBERS = [
    { e164: "+14155550134", city: "San Francisco, CA", region: "CA", suggested: true },
    { e164: "+12125550188", city: "New York, NY", region: "NY" },
    { e164: "+13105550143", city: "Los Angeles, CA", region: "CA" },
    { e164: "+13125550196", city: "Chicago, IL", region: "IL" },
    { e164: "+16175550172", city: "Boston, MA", region: "MA" },
  ];

  const PLANS = [
    { id: "yearly",  name: "Yearly",  price: "$199.00", per: "year",  cta: "$199.00 / year",  best: true },
    { id: "monthly", name: "Monthly", price: "$29.00",  per: "month", cta: "$29.00 / month" },
    { id: "weekly",  name: "Weekly",  price: "$9.00",   per: "week",  cta: "$9.00 / week" },
  ];

  const FAILURES = {
    size:    { title: "File too large",      sub: "This fax is too large to send. Remove some pages and try again.", action: "edit" },
    busy:    { title: "Line busy",           sub: "The fax line was busy. Give it a minute and send again.",         action: "retry" },
    invalid: { title: "Number not reachable", sub: "That number doesn't answer as a fax line. Check it and try again.", action: "edit" },
    limit:   { title: "Daily limit reached", sub: "Today's sending limit has been reached. Please try again tomorrow.", action: "none" },
  };

  // Verbatim from the iOS app's FaxFacts.swift, same rotation content on both platforms.
  const FACTS = [
    "The fax is older than the telephone: Alexander Bain patented the first one in 1843, 33 years before Bell's phone.",
    "The first commercial fax line opened in 1865 between Paris and Lyon, running on telegraph wires.",
    "'Fax' is short for facsimile, Latin for 'make it similar'.",
    "That classic fax squeal is the two machines negotiating speed and quality before the first page moves.",
    "The Group 3 standard from 1980 still carries most of the world's fax traffic today.",
    "Faxes travel as sound. Your pages are literally sung down the line as audio tones.",
    "In the 1930s, radio stations broadcast whole newspapers overnight to home fax printers.",
    "Ships at sea still receive weather maps by radio fax, decades after it was invented.",
    "Fine mode doubles a fax's detail: standard is about 100 lines per inch, fine is around 200.",
    "Error Correction Mode quietly re-sends any chunk the line garbles, so noise doesn't ruin the page.",
    "Faxes fake gray with patterns of tiny black dots, the same trick newspapers use for photos.",
    "A mostly blank page sends much faster than a dense one: fax compression skips the white space.",
    "The first office fax machines in the 1960s were the size of a desk. Yours now fits in a pocket.",
    "Xerox called its 1966 machine the Telecopier, one of the first to fax over an ordinary phone call.",
    "Japan loved fax partly because handwritten kanji were easier to send as an image than to type.",
    "At the fax boom's peak, almost every business in Japan kept a machine humming.",
    "US law banned unsolicited ad faxes in 1991, years before anyone wrote an email spam law.",
    "Faxed signatures were accepted as binding in many countries long before e-signatures existed.",
    "The opening beeps have names: the calling machine chirps CNG, the answering one replies with CED.",
    "To the fax protocol, a machine across the planet is no different from one across the street.",
    "Space probes in the 1960s sent photos home with fax-style scanning, one line at a time.",
    "Amateur radio operators still swap pictures over the air using slow-scan modes, cousins of fax.",
    "In the 1980s artists exchanged artworks by fax across continents, a movement known as fax art.",
    "A fax page is rebuilt line by line at the far end, like a remote printer fed by sound.",
    "Doctors' offices remain among the world's heaviest fax users for moving medical records.",
    "Fax numbers are just phone numbers. A fax call and a voice call are identical until the squeal starts.",
    "Early fax pages took about six minutes each. Modern ones go through in under a minute.",
    "Contracts moved by fax for decades because a faxed page can't be silently edited on the way.",
    "Your fax ends its journey as warbling tones on a phone line, even when it starts from an iPhone.",
    "Global committees spent years agreeing fax standards so machines from any maker could talk.",
  ];

  // ---------- Persistence ----------
  function freshState() {
    return {
      onboarded: false,
      plan: null,              // {id, since}
      number: null,            // {e164, city}
      numberState: "none",     // none | provisioning | active | grace
      graceUntil: null,
      pendingNumber: AVAILABLE_NUMBERS[0].e164,
      records: seedRecords(),
      prefs: { push: true, haptics: true, appearance: "system" },
      jobs: [],                // active outbound jobs
      contacts: [],            // contacts the user added here (seed set stays in code)
    };
  }

  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || freshState(); }
  catch { S = freshState(); }
  // Drop any live jobs from a previous session.
  S.jobs = [];
  (S.contacts || []).forEach(c => CONTACTS.push(c));

  function save() {
    // Page images are nice-to-have: if the browser's quota is hit, drop them
    // from stored records rather than losing the records themselves.
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch {
      S.records.forEach(r => { delete r.images; });
      try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage off: run in memory */ }
    }
  }

  // ---------- Event bus ----------
  const listeners = new Set();
  function emit(type, payload) { listeners.forEach(fn => fn(type, payload)); }

  const wait = (ms) => new Promise(r => setTimeout(r, ms));

  // WAITING beat before a send concludes. Default 7.6 s; open the page with
  // ?wait=60 (seconds) to hold it longer, so the "Still sending / Close" leave
  // affordance can actually be exercised (web twin of iOS -dummyDeliverAfter).
  const CONFIRM_WAIT = (() => {
    const s = Number(new URLSearchParams(location.search).get("wait"));
    return s > 0 ? s * 1000 : 7600;
  })();

  // ---------- Job engine: queued -> prepared -> sending(page x/y) -> delivered/failed ----------
  function failureFor(e164, pages) {
    if (pages >= 40) return "size";
    if (e164.endsWith("0178")) return "busy";
    if (e164.endsWith("0143")) return "invalid";
    if (e164.endsWith("0172")) return "limit";
    return null;
  }

  async function runJob(job) {
    const step = async (ms, patch) => {
      await wait(ms);
      Object.assign(job, patch);
      emit("job", job);
    };
    const fail = failureFor(job.to, job.pages);
    // Each failure concludes where it really happens, so the machine never
    // animates pages that were never sent (the Sent timeline says "Stopped"):
    // limit/size bounce on the POST before anything dials; busy/invalid die
    // during the call, after the dial beat but before any page moves.
    if (fail === "limit" || fail === "size") {
      await wait(1200);
    } else if (fail) {
      await step(2600, {});                    // dial choreography + ringback play out
      await wait(1600);                        // the line rings, nobody answers as a fax
    } else {
      await step(1600, { stage: "prepared" });
      await step(1400, { stage: "sending", page: 1 });
      for (let p = 2; p <= job.pages; p++) await step(1700, { page: p });
      await step(1800, { stage: "confirming" });
      // A long WAITING beat (iOS holds it too): the sonar pings get room, and the
      // "Still sending" leave affordance appears at 6 s before the conclusion.
      await wait(CONFIRM_WAIT);
    }
    job.stage = fail ? "failed" : "delivered";
    job.failure = fail || undefined;
    const rec = {
      id: "r" + Math.random().toString(36).slice(2, 8),
      direction: "outbound", peer: job.to, pages: job.pages,
      status: fail ? "failed" : "delivered", failure: fail || undefined,
      // ?? not ||: an empty cover note is still a cover page (cover-only faxes).
      at: now(), read: true, cover: job.cover ?? null, images: job.images || undefined,
    };
    job.recordId = rec.id;
    S.records.unshift(rec);
    S.jobs = S.jobs.filter(j => j.id !== job.id);
    save();
    emit("job", job);
    emit("records");
  }

  // ---------- Public API (1:1 with /v1 routes) ----------
  window.API = {
    PLANS, FAILURES, FACTS, CONTACTS,

    addContact({ first, last, company, numbers }) {
      const name = [first, last].filter(Boolean).join(" ").trim() || company || "Unnamed";
      const c = { id: "c" + Math.random().toString(36).slice(2, 8), name, company: company || null, numbers };
      CONTACTS.push(c);
      (S.contacts = S.contacts || []).push(c);
      save();
      return c;
    },

    state: () => S,

    // GET /v1/health
    async health() { await wait(700); return { ok: true }; },

    // GET /v1/dids/available
    async availableNumbers() { await wait(500); return AVAILABLE_NUMBERS; },

    // POST /v1/dids/reserve
    async reserveNumber(e164) {
      const n = AVAILABLE_NUMBERS.find(x => x.e164 === e164) || AVAILABLE_NUMBERS[0];
      S.number = { e164: n.e164, city: n.city, region: n.region };
      S.numberState = "provisioning";
      save(); emit("account");
      setTimeout(() => {
        if (S.numberState === "provisioning") {
          S.numberState = S.plan ? "active" : "grace";
          save(); emit("account");
        }
      }, 6000);
      return S.number;
    },

    // POST /v1/subscriptions/verify (the mock IAP purchase)
    async purchase(planId) {
      await wait(1800);
      S.plan = { id: planId, since: now() };
      if (S.number) S.numberState = "active";
      S.graceUntil = null;
      save(); emit("account");
      return S.plan;
    },

    async cancelPlan() {   // demo helper: puts the account in the reclaim state
      S.plan = null;
      if (S.number) { S.numberState = "grace"; S.graceUntil = now() + 20 * hr - 1 * min; }
      save(); emit("account");
    },

    // GET /v1/fax/records
    records(direction) {
      const rs = S.records.filter(r => !direction || r.direction === direction);
      return rs.sort((a, b) => b.at - a.at);
    },
    record(id) { return S.records.find(r => r.id === id); },

    // POST /v1/fax/records/:id/read
    markRead(id) {
      const r = this.record(id);
      if (r && !r.read) { r.read = true; save(); emit("records"); }
    },
    markAllRead() { S.records.forEach(r => r.read = true); save(); emit("records"); },

    // DELETE /v1/fax/records/:id
    deleteRecord(id) {
      S.records = S.records.filter(r => r.id !== id);
      save(); emit("records");
    },

    unreadCount() { return S.records.filter(r => r.direction === "inbound" && !r.read).length; },

    // POST /v1/fax/send
    sendFax({ to, pages, cover, images }) {
      const job = {
        id: "j" + Math.random().toString(36).slice(2, 8),
        to, pages, cover, images: images || null, stage: "queued", page: 0, startedAt: now(),
      };
      S.jobs.push(job);
      emit("job", job);
      runJob(job);
      return job;
    },
    job(id) { return S.jobs.find(j => j.id === id); },
    jobs() { return S.jobs.slice(); },

    // Prefs + lifecycle
    setPref(k, v) { S.prefs[k] = v; save(); emit("prefs"); },
    finishOnboarding() { S.onboarded = true; save(); emit("account"); },
    reset() { localStorage.removeItem(KEY); location.hash = ""; location.reload(); },

    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
})();
