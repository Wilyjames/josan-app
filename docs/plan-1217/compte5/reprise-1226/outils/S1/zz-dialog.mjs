// S1 · 24.12.2026 — alle freien Fragen, jedes Profil seine eigenen, in der montierten App (erfundene Welt). Zählt « nicht gelesen ».
//  [LANGSAM=4] [AN=clé,clé] [PANNE=1] KARTE=<cles.tsv> BANK_TMP=<dossier> node scripts/smart-fragen-1223/alle-1224.mjs <sortie.json> <fichier profil|phrase> [profil,…] [breite]
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus, datei, nur = "", breite = "1440"] = process.argv.slice(2), je = new Map();
for (const l of fs.readFileSync(datei, "utf8").split("\n")) { const [p, q] = l.split("|").map((x) => x && x.trim()); if (p && q && (!nur || nur.split(",").includes(p))) je.set(p, [...(je.get(p) || []), q]); }
// PANNE=1 : bei jeder Frage fällt jede Lesung einmal (503) ; Josan muss sie selbst nachholen. Die Kontenliste (Edge-Funktion) kommt aus der erfundenen Datenbank, nur für die Administration.
const konten = (drole) => async ({ pfad, body }, rest) => { if (!/functions\/v1\/admin-accounts/.test(pfad)) return null; const b = JSON.parse(body || "{}"); if (b.action !== "list" || drole !== "master") return { status: 403, body: '{"error":"kein Recht"}' };
  const r = await rest.db.query("select to_jsonb(p) as p from public.profiles p"); return { status: 200, body: JSON.stringify({ profiles: r.rows.map((z, i) => ({ aktiv: true, ...z.p, last_sign_in_at: i % 3 ? new Date(Date.now() - i * 36e5).toISOString() : null })) }) }; };
const bank = await bankStarten({ karte: process.env.KARTE, an: (process.env.AN || "").split(",").filter(Boolean) }), bericht = [];   // AN=clé,clé : des clés allumées en plus de la carte
for (const [p, fragen] of je) { const drole = p === "ma" ? "mitarbeiter" : p, B = p === "ma" ? 390 : +breite; try {
  const s = await bank.sitzung({ drole, breite: B, hoehe: 900, planspiel: false, fremdRest: konten(drole) });
  if (p !== "ma") await s.geh("/assistent"); else { await s.page.getByText("Heute", { exact: true }).first().click(); await s.ruhig(8000, 600); await s.page.locator('[data-anker="heute.josan"]').first().click(); }
  await s.ruhig(15000, 900);
  if (process.env.LANGSAM) { const c = await s.page.context().newCDPSession(s.page); await c.send("Emulation.setCPUThrottlingRate", { rate: +process.env.LANGSAM }); }   // LANGSAM=4 : ein Telefon, viermal langsamer als diese Maschine
  const weg = new Set(); let mark = 0; if (process.env.PANNE) s.stoerung = (pfad, m, voll) => { if (!/\/rest\/v1\//.test(pfad) || /schreiben|setzen|senden/.test(pfad)) return false; const k = `${mark}|${voll.slice(0, 300)}`; if (weg.has(k)) return false; weg.add(k); return true; };
  for (const g of fragen) { mark += 1; const zug = [];
    if (p !== "ma" && mark > 1) { await s.geh("/assistent"); await s.ruhig(15000, 700); const neuK = s.page.getByRole("button", { name: /Neue Unterhaltung|Neues Gespräch|Verlauf leeren|Neu beginnen/ }).first(); if (await neuK.count().catch(() => 0)) { await neuK.click({ timeout: 2000 }).catch(() => {}); await s.page.waitForTimeout(300); } }
    for (const q of g.split(" >> ").map((x) => x.trim())) {
      const vorher = await s.page.evaluate(() => { const a = [...document.querySelectorAll(".ja-antwort")]; return `${a.length}|${a.length ? a[a.length - 1].innerText.replace(/\s+/g, " ").slice(0, 900) : ""}`; });
      const kn = /^\[(.+)\]$/.exec(q);
      if (kn) { const b = s.page.getByRole("button", { name: kn[1], exact: false }).last(); if (await b.count()) await b.click({ timeout: 4000 }).catch((e) => zug.push({ q, r: "KLICK " + String(e.message).slice(0, 80) })); else zug.push({ q, r: "KEIN KNOPF" }); }
      else { const feld = s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first(); await feld.fill(q, { timeout: 8000 }).catch(async (e) => { await s.page.screenshot({ path: aus.replace(".json", "-fehler.png") }).catch(() => {}); zug.push({ q, r: "FELD " + String(e.message).slice(0, 900) }); bericht.push({ p, zug }); fs.writeFileSync(aus, JSON.stringify(bericht)); throw e; }); await feld.press("Enter"); }
      const t0 = Date.now(), lesen = () => s.page.evaluate((n) => { const a = [...document.querySelectorAll(".ja-antwort")], t = a.length ? a[a.length - 1].innerText.replace(/\s+/g, " ").slice(0, 900) : ""; return `${a.length}|${t}` === n ? "" : t; }, vorher); let r = "";
      do { await s.page.waitForTimeout(120); r = await lesen(); } while ((/wird gelesen|Ich schaue in den Zwilling|denkt nach|noch nicht gelesen. Kommt/.test(r) || !r) && Date.now() - t0 < (kn ? 6000 : 12000));
      const ms = Date.now() - t0; await s.page.waitForTimeout(250); r = (await lesen()) || r;
      if (!r || kn) { const kt = await s.page.evaluate(() => { const a = [...document.querySelectorAll('[data-anker="assistent.befehl"]')]; return a.length ? a[a.length - 1].innerText.replace(/\s+/g, " ").slice(0, 900) : ""; }); r = kt ? "⟂ " + kt : r || "⟂ LEER"; }
      zug.push({ q, ms, r });
    }
    bericht.push({ p, zug });
  }
  await s.zu?.();
} catch (e) { bericht.push({ p, fehler: String(e && e.message).slice(0, 300) }); } fs.writeFileSync(aus, JSON.stringify(bericht)); }
await bank.zu?.(); process.exit(0);
