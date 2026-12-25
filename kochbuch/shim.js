// Stellt der Kochbuch-Seite Datenbank, Bilder, Import und Listen des Add-ons bereit.
(() => {
  const call = async (path, options = {}) => {
    const r = await fetch(path, options);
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
  window.KB = {
    import: (body, signal) => post("api/import", body, signal),
    kptncook: (body) => (body ? post("api/kptncook", body) : call("api/kptncook")),
    enrich: (body) => (body ? post("api/enrich", body) : call("api/enrich")),
    alternatives: (body) => post("api/alternatives", body),
    tips: (id) => post("api/tips", { id }),
    timer: (body) => post("api/timer", body),
    notifiers: () => call("api/notifiers"),
    lists: () => call("api/lists"),
    send: (list, items) => post("api/send", { list, items }),
  };
})();
