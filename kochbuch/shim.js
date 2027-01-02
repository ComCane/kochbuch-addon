// Stellt der Kochbuch-Seite Datenbank, Bilder, Import und Listen des Add-ons bereit.
(() => {
  // Eigene Startseite auf dem Handy (start.html): zeigt das Kochbuch ohne die Seite von Home Assistant
  const shell = (() => { try { return window.parent !== window ? window.parent.kochbuch : null; } catch { return null; } })();
  const call = async (path, options = {}, again) => {
    const r = await fetch(path, options);
    if (r.status === 401 && shell && !again && (await shell.renew())) return call(path, options, true);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw { code: j.code || "unavailable", message: j.error || "Home Assistant antwortet gerade nicht." };
    return j;
  };
  const post = (path, body, signal) =>
    call(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal });

  const docs = new Map(), subs = new Set();
  let rev = 0, ready = false, running = null;
  const poll = () => (running ??= (async () => {
    try {
      const j = await call("api/changes?since=" + rev);
      for (const d of j.docs) d.data ? docs.set(d.path, d.data) : docs.delete(d.path);
      const fresh = !ready || j.docs.length;
      rev = j.rev; ready = true;
      if (fresh) for (const f of [...subs]) f();
      if (shell) requestAnimationFrame(() => setTimeout(shell.ready));
    } finally { running = null; }
  })());
  const tick = () => { if (!document.hidden) poll().catch(() => {}); };
  setInterval(tick, 4000);
  document.addEventListener("visibilitychange", tick);
  tick();

  const write = async (op, path, data) => {
    await post("api/doc", { op, path, data });
    await running?.catch(() => {});
    await poll().catch(() => {});
  };
  const snap = (path) => ({ id: path.split("/").pop(), exists: docs.has(path), data: () => docs.get(path), metadata: { fromCache: false } });
  const listen = (make) => (next) => {
    const f = () => next(make());
    subs.add(f);
    if (ready) f();
    return () => subs.delete(f);
  };
  const doc = (path) => ({
    set: (d) => write("set", path, d), update: (d) => write("update", path, d), delete: () => write("delete", path),
    onSnapshot: listen(() => snap(path)),
  });
  const collection = (name) => {
    let test = () => true;
    const q = {
      where(field, op, value) { if (op === ">=") test = (d) => d[field] >= value; return q; },
      limit: () => q,
      onSnapshot: listen(() => ({
        docs: [...docs.keys()].filter((p) => p.startsWith(name + "/") && test(docs.get(p))).map(snap),
        metadata: { fromCache: false },
      })),
    };
    return q;
  };
  const caps = {
    db: { doc, collection },
    assets: { upload: (blob) => call("api/asset", { method: "POST", headers: { "content-type": blob.type }, body: blob }) },
  };
  window.claude = { use: async (n) => caps[n] || null };
  // Home Assistant: obere Leiste auf dem Handy ausblenden (offizieller Kiosk-Modus für Apps), Menü öffnen
  const host = window.parent !== window ? window.parent : null;
  const ask = (type, more) => host?.postMessage({ type: "home-assistant/" + type, ...more }, location.origin);
  const stored = () => { try { return localStorage.getItem("kb-bar"); } catch { return null; } };
  const small = () => { try { return host.innerWidth <= 870; } catch { return innerWidth <= 870; } };
  let hidden = null;
  const bar = () => {
    if (!host) return;
    const hide = stored() !== "show" && small();
    if (hide === hidden) return;
    if (hide) ask("subscribe-properties", { kioskMode: true });
    else if (hidden) ask("unsubscribe-properties");
    hidden = hide;
  };
  bar();
  addEventListener("resize", bar);
  const start = () => { try { return "/" + host.location.pathname.split("/").filter(Boolean).join("/"); } catch { return ""; } };
  const own = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const companion = /Home Assistant\//.test(navigator.userAgent);
  const place = () => (/^(\/[\w-]{1,80}){0,3}\/[0-9a-z]+_[\w-]{1,80}$/.test(start()) ? start() : "");
  const direct = {
    can: !!host && !companion && "serviceWorker" in navigator && !!place(),
    inside: !!shell,
    on: () => !!own("kb-start"),
    key: () => own("kb-start")?.key,
    log: () => own("kb-start-log"),
    signedIn: () => { try { return !!localStorage.getItem("hassTokens"); } catch { return false; } },
    // look: Symbol und Hintergrund für hell und dunkel. Das Skript wird bei jedem Start aufgefrischt.
    set: async (look) => {
      await navigator.serviceWorker.register("sw.js?start=" + encodeURIComponent(place()), { scope: place() });
      if (look) localStorage.setItem("kb-start", JSON.stringify(look));
    },
    off: async () => {
      localStorage.removeItem("kb-start"); localStorage.removeItem("kb-start-log");
      for (const r of await navigator.serviceWorker.getRegistrations()) if (r.scope === location.origin + place()) await r.unregister();
    },
  };
  // „Menü öffnen“ aus der eigenen Startseite: erst Home Assistant laden, dann dort das Menü aufklappen
  try { if (host && !shell && sessionStorage.getItem("kb-menu")) { sessionStorage.removeItem("kb-menu"); setTimeout(() => ask("toggle-menu"), 400); } } catch {}
  let offer = null;
  const askChrome = (href) => new Promise((done) => {
    if (!host) return done(null);
    const link = host.document.querySelector("link[rel=manifest]"), old = [link.getAttribute("href"), link.getAttribute("crossorigin")];
    const end = (e) => { clearTimeout(wait); host.removeEventListener("beforeinstallprompt", got); if (!e) back(); done(e); };
    const got = (e) => { e.preventDefault(); if (link.href === href) end(e); };
    const back = () => { link.setAttribute("href", old[0]); old[1] == null ? link.removeAttribute("crossorigin") : link.setAttribute("crossorigin", old[1]); };
    const wait = setTimeout(() => end(null), 4000);
    host.addEventListener("beforeinstallprompt", got);
    addEventListener("pagehide", back);
    link.setAttribute("crossorigin", "use-credentials");
    link.setAttribute("href", href);
  });
  window.KB = {
    embedded: !!host,
    companion, direct,
    bar: (show) => { try { localStorage.setItem("kb-bar", show ? "show" : ""); } catch {} bar(); },
    barShown: () => stored() === "show",
    menu: () => {
      if (!shell) return ask("toggle-menu");
      try { sessionStorage.setItem("kb-menu", "1"); } catch {}
      host.location.href = start() + "?ha";
    },
    asset: (blob) => caps.assets.upload(blob),
    // Die Seite von Home Assistant bekommt kurz die App-Beschreibung des Kochbuchs, dann bietet Chrome es direkt an. Sonst hilft die eigene Seite.
    install: async (any, mask, bg) => {
      const q = new URLSearchParams({ start: /^(\/[\w-]{1,80}){1,4}$/.test(start()) ? start() : "/", any, mask, bg });
      try { offer ??= await askChrome(new URL("app.webmanifest?" + q, location.href).href); } catch {}
      if (!offer) return void ((host || window).location.href = new URL("app?" + q, location.href).href);
      try { await offer.prompt(); } catch { return "again"; }
      const { outcome } = await offer.userChoice;
      offer = null;
      return outcome;
    },
    import: (body, signal) => post("api/import", body, signal),
    kptncook: (body) => (body ? post("api/kptncook", body) : call("api/kptncook")),
    enrich: (body) => (body ? post("api/enrich", body) : call("api/enrich")),
    alternatives: (body) => post("api/alternatives", body),
    tips: (id) => post("api/tips", { id }),
    timer: (body) => post("api/timer", body),
    notifiers: () => call("api/notifiers"),
    lists: () => call("api/lists"),
    hyphens: (words) => post("api/hyphens", { words }),
    send: (list, items) => post("api/send", { list, items }),
  };
})();
