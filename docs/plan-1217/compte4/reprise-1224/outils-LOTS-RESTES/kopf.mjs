const [baum, karte, name, fall] = process.argv.slice(2), S = process.env.BILD;
const { bankStarten } = await import(baum + "/scripts/planspiel-abnahme-1222/bank.mjs");
const { MONTAG } = await import(baum + "/scripts/planspiel-abnahme-1222/woche.mjs");
const { LNW_VORLAGE_ID } = await import(baum + "/src/lib/lnwVordruck.js");
const { PROJEKTE, projektEintrag, BAUSTELLEN: BST } = await import(baum + "/scripts/daten/offenbach-projekte-anlegen.mjs");
const plus = (i, n) => { const d = new Date(i + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const t2 = (i) => i.slice(8, 10) + "." + i.slice(5, 7), tag = (m) => `${t2(m)}-${t2(plus(m, 6))}.${plus(m, 6).slice(2, 4)}`;
let db0; const welt = async (db) => { db0 = db;
  const holen = async (k) => { const r = (await db.query("select value from public.app_state where key=$1", [k])).rows[0]; let v = r && r.value; if (typeof v === "string") v = JSON.parse(v); return v; };
  const setz = (k, w) => db.query("insert into public.app_state(key,value,version) values($1,$2,900001) on conflict(key) do update set value=excluded.value, version=public.app_state.version+1", [k, JSON.stringify(w)]);
  const B = ["F", "K", "L", "M"], P = ((await holen("state:projekte")) || []).filter((p) => !(p.baustellen || []).some((x) => /Musterstadt|Beispielhausen|Probeheim|Testdorf/.test(x)));
  await setz("state:projekte", [...P, ...PROJEKTE.map((p, i) => ({ ...projektEintrag(p, { jetzt: "2026-12-04T10:00:00.000Z" }), baustellen: [...BST[p.pnr]], ln_buchstabe: B[i], nachtragModell: true }))]);
  const D = ((await holen("state:dokumente")) || []).filter((d) => !/\|[0-3]$/.test(d.baustelle || ""));
  PROJEKTE.forEach((p, i) => { const m = plus(MONTAG, [0, -7, -14, 0][i]); const bi = fall === "verwaist" ? i + 20 : i;
    D.push({ id: `dok-off-${i}`, wurzel: `dok-off-${i}`, version: 1, vorlage: LNW_VORLAGE_ID("InfraGO"), baustelle: `${tag(m)}|${bi}`, zeitraum: { von: m, bis: plus(m, 6) }, zustand: "zu ergänzen", kunde: "Infrago",
      felder: { baustelle: { wert: p.name }, auftraggeber: { wert: "Infrago" }, projektNr: { wert: p.pnr } }, zuErgaenzen: [{ feld: "sakra", label: "Sakra", pflicht: true, grund: "kein Sakra im Plan" }], unterschriften: [], entscheidungen: [], erstelltAm: m + "T08:00:00.000Z", von: "Wochenplan (automatisch)", ...(fall === "mit" ? { lnProjekt: `offenbach-${p.pnr.toLowerCase()}`, lnNummer: `${B[i]}-2026-000${i + 1}` } : {}) }); });
  const G = JSON.parse((await import('node:fs')).readFileSync('/tmp/claude-0/s/241824184706/scratchpad/geburt.json','utf8')); const mv = plus(MONTAG, -7);
  PROJEKTE.forEach((p, i) => { const g = JSON.parse(JSON.stringify(G).replaceAll("Kaiserlei", p.name)); const zu = g.zuErgaenzen.filter((z) => i === 3 || z.feld !== "sakra");
    const L = [["Alba Testmann","Enno Sandmark"],["Cleo Musterfeld","Linus Tannreich"],["Arvid Brachfeld","Elif Übungsberg"],["P-Arbeiter Muster","P-Sakra Muster"]][i]; for (const z of g.tabellen.blatt1) if (z.name) { z.name = L[/Arbeiter/.test(z.name) ? 0 : 1]; if (i < 3) Object.assign(z, { von: "00:00", bis: "08:00", pause: "30", svs: "7,5" }); }
    if (i < 3) { const z0 = g.tabellen.blatt1[0]; z0.von = null; z0.bis = null; z0.pause = null; z0.svs = null; zu.push({ feld: "zeit_s-0", label: `Arbeitszeit — ${L[0]}, 14.12.2026`, pflicht: true, grund: "Im Wochenplan ist für diese Schicht keine Uhrzeit eingetragen." }); }
    if (i === 0) zu.push({ feld: "funktion_275", label: "Funktionscode 275 → infrago", pflicht: true, grund: "Keine anerkannte Zuordnung." });
    D[D.findIndex((d) => d.id === "dok-off-" + i)] = { ...g, zuErgaenzen: zu, id: "dok-off-" + i, wurzel: "dok-off-" + i, baustelle: tag(mv) + "|" + i, lnProjekt: "offenbach-" + p.pnr.toLowerCase(), lnNummer: B[i] + "-2026-000" + (i + 1) }; });
  await setz("state:dokumente", D); return `4 projets Offenbach (${fall}), ${D.length} documents`;
};
const { KONTEN } = await import(baum + "/scripts/r33/boot-bank/welt.mjs");
for (const [i, id] of ["linus-tannreich"].entries()) KONTEN.push({ id: `00000000-0000-4000-8000-00000000f1${10 + i}`, email: `person-${id}@bank.test`, rolle: "Mitarbeiter", drole: "mitarbeiter", role: "mitarbeiter", person: id });
const welt2 = async (db) => { const t = await welt(db); for (const x of KONTEN.filter((y) => y.person)) { await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [x.id, x.email]);
  await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, 'mitarbeiter', null, $3, true) on conflict (id) do update set role = excluded.role, mitarbeiter_id = excluded.mitarbeiter_id", [x.id, x.email, x.person]); } return t; };
const bank = await bankStarten({ karte, welt: welt2, dist: process.env.DIST });

let breite = +process.env.BREITEN; const BREITE0 = breite, D0 = "dok-off-1", t0 = Date.now();
let s, p; const auf = async (o) => { breite = o.breite || BREITE0; s = await bank.sitzung({ planspiel: false, ...o, breite }); p = s.page; log("offen", o.person || o.drole, breite); };
const amt = () => auf({ drole: process.env.DROLE || "chefin" });
const log = (...x) => console.log(((Date.now() - t0) / 1000).toFixed(0) + "s", ...x);
const warte = async (t = 600) => { await p.waitForTimeout(t); await s.ruhig(6000, 400); };
let nb = 0; const bild = async (n) => p.screenshot({ path: `${S}/akz-${name}-${breite}-${String(++nb).padStart(2, "0")}-${n}.jpg`, type: "jpeg", quality: 75 });
const sicht = (sel) => p.locator(sel + ":visible");
const tip = async (l) => { await l.scrollIntoViewIfNeeded(); if (breite <= 414) await l.tap({ timeout: 6000 }); else await l.click({ timeout: 6000 }); };
const da = async (sel, max = 12000) => { const bis = Date.now() + max; while (Date.now() < bis) { if (await sicht(sel).count()) return true; await p.waitForTimeout(200); } return false; };
const klick = async (was, l) => { try { const x = typeof l === "string" ? sicht(l).first() : l; if (!(await x.count())) { log("FEHLT", was); return false; } if (!(await x.isEnabled())) { log("ZU", was, "·", await x.getAttribute("title")); return false; } await tip(x); await warte(); log("ok", was); return true; } catch (e) { log("KO", was, String(e).slice(0, 260).replace(/\n/g, " ")); return false; } };
const wort = (re) => p.getByRole("button", { name: re }).filter({ visible: true }).first();
const dok = async () => { const r = (await db0.query("select value from public.app_state where key='state:dokumente'")).rows[0].value; const d = (typeof r === "string" ? JSON.parse(r) : r).find((x) => x.id === D0) || {}; return JSON.stringify({ v: d.version, z: d.zustand, u: (d.unterschriften || []).map((u) => u.zone + ":" + (u.geraet ? JSON.stringify(u.geraet).slice(0, 60) : "")), e: (d.entscheidungen || []).map((x) => x.art), k: d.kontrolle, archiv: d.archiviertAm || null }); };
const knoepfe = async (re) => p.evaluate((q) => [...new Set([...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().width > 0).map((x) => x.innerText.trim().replace(/\s+/g, " ") + (x.disabled ? " [zu: " + (x.title || "") + "]" : "")))].filter((x) => new RegExp(q, "i").test(x)), re);
const strich = async () => { const c = sicht("canvas").last(); if (!(await c.count())) { log("FEHLT canvas"); return false; } await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); const b = await c.boundingBox(); const P = [...Array(16)].map((_, n) => [b.x + 25 + n * Math.min(14, (b.width - 50) / 16), b.y + b.height / 2 + (n % 2 ? 18 : -18)]);
  if (breite <= 414) { const cdp = await p.context().newCDPSession(p); await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: P[0][0], y: P[0][1] }] }); for (const [x, y] of P) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] }); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); }
  else { await p.mouse.move(...P[0]); await p.mouse.down(); for (const q of P) await p.mouse.move(...q); await p.mouse.up(); } await p.waitForTimeout(400);
  const n = await c.evaluate((e) => { const d = e.getContext("2d").getImageData(0, 0, e.width, e.height).data; let k = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) k++; return k; }); log("Strich", n, "Bildpunkte, Fläche", Math.round(b.width) + "x" + Math.round(b.height)); return n > 0; };
const zone = (z) => p.evaluate((t) => { const b = [...document.querySelectorAll("button")].filter((x) => !x.closest(".seg2") && !x.closest("nav.menu,aside") && x.innerText.trim().replace(/^\d+\s*/, "").startsWith(t) && x.getBoundingClientRect().width > 0 && !/Archiviert|Protokoll/.test(x.innerText))[0]; if (b) b.click(); return !!b; }, z);
const seg = async (x) => { await p.evaluate((y) => { const b = [...document.querySelectorAll('[data-ln-seg="' + y + '"]')].find((e) => e.getBoundingClientRect().width > 0); if (b) b.click(); }, x); await warte(900); };
const ende = async () => { log("4xx", s.http4.slice(-4).join(" || ").slice(0, 500), "· Konsole", s.konsole.slice(-3).join(" || ").slice(0, 400)); await s.zu().catch(() => 0); await bank.zu(); process.exit(0); };
