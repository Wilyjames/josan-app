// ============================================================
//  S2-HANDELN 24.12.2026 (ordre du Chef) — CHAQUE ORDRE DU CATALOGUE JUSQU'AU BOUT, dans l'app montée (PGlite, personnes inventées) :
//  la phrase → la carte → « Ja, ausführen » → la donnée de la base a-t-elle changé ? → « Ja, rückgängig machen » → est-elle revenue ?
//    BANK_TMP=<d> node scripts/josan-handeln-1223/bis-zum-ende.mjs --karte <CLES.tsv> --drole master --aus <resultat.jsonl> [--nur plan-a1,…] [--saetze bis-zum-ende.json] [--breite 1440] [--bilder <dossier>]
//  Le jugement ne vient pas de l'écran seul : `getan` nomme les clés et tables qui ont vraiment changé, `rest` ce qui diffère encore après le retour.
// ============================================================
import fs from "node:fs"; process.env.TZ = "Europe/Berlin";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, drole = arg("drole", "master"), breite = +arg("breite", "1440"), aus = arg("aus"), bilder = arg("bilder"), nur = (arg("nur", "") || "").split(",").filter(Boolean);
const SAETZE = JSON.parse(fs.readFileSync(arg("saetze") || new URL("./bis-zum-ende.json", import.meta.url), "utf8")), KARTE = arg("karte"); const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte: KARTE, an: ["josan:zwilling_eins_1223"], ohne: [], weltFertig: async (db) => {   // deux tâches données à ce profil par quelqu'un d'autre : pour « verschieben » et « ablehnen »
  const roh = (await db.query("select value from public.app_state where key='state:koordination'")).rows[0].value, text = typeof roh === "string", w = text ? JSON.parse(roh) : roh, t = w.todos[0], jetzt = new Date().toISOString();
  const fremd = drole === "verwaltung" ? "fuhrpark" : "verwaltung";   // « Schlüssel zählen » : donnée par ce profil à un autre (verschieben) ; « Ordner sortieren » : reçue d'un autre (ablehnen)
  for (const [i, titel] of ["Schlüssel zählen", "Ordner sortieren"].entries()) w.todos.push({ ...t, id: `s2-ende-${i}`, titel, besitzerId: null, besitzerRolle: i ? drole : fremd, status: "zugewiesen", quelle: "zugewiesen", gesetztVon: "Übung", zugewiesenVon: i ? fremd : drole, refTabelle: null, refId: null, deadline: null, abhaengigVon: null, beschreibung: "", erledigtAm: null, createdAt: jetzt, updatedAt: jetzt });
  await db.query("update public.app_state set value = ($1::text)::jsonb where key='state:koordination'", [text ? JSON.stringify(JSON.stringify(w)) : JSON.stringify(w)]);
  try { await db.query("select public.kv_spiegel_angleichen('state:koordination', true)"); } catch { /* sans miroir : la clé suffit */ }
} }), db = bank.db; fs.writeFileSync(aus, "");
const LAERM = /^(event_log|josan_|smart_|app_state_signal|app_state_datei|push|client_|netz_|zwilling_(?!fall|entscheid)|kv_|vernetzung|signale|waechter|app_state$|app_state_hist|edge_|tagesbericht_|jumeau|ma_quittung|chat_kv|.*_kv_|.*_uhr$|.*_kopf_|dokumente_kopf|schicht_zeilen|plan_bloecke|plan_wochen|ist_zeiten|app_config|gestern|presence|geo_|audit_kette|event_idempotenz|aufgaben_kv)/;
const LAERM_KEY = /^(state:eventlog|state:dispopraesenz|geo:|state:smart|state:josan|state:hinweise$|plan:index|state:aufgabenerinnerung|state:notif)/;
const TAB = (await db.query("select relname r from pg_class c join pg_namespace s on s.oid=c.relnamespace where s.nspname='public' and c.relkind='r' order by 1")).rows.map((x) => x.r).filter((r) => !LAERM.test(r));
const SUMME = TAB.map((t) => `select '${t}' t, count(*) n, coalesce(sum(hashtext(x::text)::bigint),0)::text h from public."${t}" x`).join(" union all "); const WERT = new Map();
async function stand(erst = false) {
  const k = new Map((await db.query("select key, md5(value::text) h from public.app_state")).rows.filter((x) => !LAERM_KEY.test(x.key)).map((x) => [x.key, x.h])), t = new Map((await db.query(SUMME)).rows.map((x) => [x.t, `${x.n}/${x.h}`]));
  const v = new Map(); for (const [key, h] of k) { const da = WERT.get(key); if (da && da.h === h) { v.set(key, da); continue; } const w = (await db.query("select value from public.app_state where key=$1", [key])).rows[0].value; const e = { h, w: typeof w === "string" ? (() => { try { return JSON.parse(w); } catch { return w; } })() : w }; WERT.set(key, e); v.set(key, e); } if (erst) WERT.size; return { t, v };
}
const glocken = async () => { const w = ((await db.query("select value from public.app_state where key='state:notifv2'")).rows[0] || {}).value, l = typeof w === "string" ? JSON.parse(w) : w; return Array.isArray(l) ? l.length : l && typeof l === "object" ? Object.values(l).flat().length : 0; };
const kurz = (x) => { const s = JSON.stringify(x === undefined ? null : x); return s.length > 90 ? s.slice(0, 90) + "…" : s; };
/** Ce qui diffère entre deux valeurs, en chemins ; les listes par `id`. Cinq lignes au plus. */
function diff(a, b, weg = "", out = []) {
  if (out.length >= 5 || JSON.stringify(a) === JSON.stringify(b)) return out;
  if (Array.isArray(a) && Array.isArray(b)) { const id = (x) => x && typeof x === "object" && (x.id || x.key); if ([...a, ...b].every(id)) { const A = new Map(a.map((x) => [id(x), x])), B = new Map(b.map((x) => [id(x), x])); for (const [i, x] of B) if (!A.has(i)) out.push(`+${weg}[${i}] ${kurz(x)}`); else diff(A.get(i), x, `${weg}[${i}]`, out); for (const i of A.keys()) if (!B.has(i)) out.push(`-${weg}[${i}]`); return out.slice(0, 5); } }
  if (a && b && typeof a === "object" && typeof b === "object") { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!/^(updatedAt|ts|rev|version|stand|geaendertAm)$/.test(k)) diff(a[k], b[k], `${weg}.${k}`, out); return out.slice(0, 5); }
  out.push(`${weg}: ${kurz(a)} → ${kurz(b)}`); return out;
}
const vergleich = (a, b) => { const o = []; for (const k of new Set([...a.v.keys(), ...b.v.keys()])) { const x = a.v.get(k), y = b.v.get(k); if ((x && x.h) !== (y && y.h)) { const d = diff(x && x.w, y && y.w); if (d.length) o.push(`${k} ${d.join(" ; ")}`); } } for (const k of new Set([...a.t.keys(), ...b.t.keys()])) if (a.t.get(k) !== b.t.get(k)) o.push(`TABLE ${k} ${String(a.t.get(k)).split("/")[0]}→${String(b.t.get(k)).split("/")[0]}`); return o; };

/** La KI du banc : elle ne sait que rendre le texte avec la langue devant ; les nombres et les jetons reviennent donc tels quels (aucun appel dehors). */
const kiBank = (r) => { if (!/\/functions\/v1\/assistent-ki$/.test(r.pfad)) return null; let b = {}; try { b = JSON.parse(r.body || "{}"); } catch { b = {}; } return { status: 200, body: JSON.stringify(b.aufgabe === "uebersetzen" ? { art: "uebersetzung", text: `(${b.ziel}) ${b.text}` } : { art: "unklar" }) }; };
const s = await bank.sitzung({ drole, breite, ...(breite <= 414 ? { hoehe: 780 } : {}), planspiel: false, fremdRest: kiBank }), p = s.page; let ki = 0; p.on("request", (r) => { if (/assistent-ki/.test(r.url())) ki += 1; });
p.on("filechooser", (f) => f.setFiles({ name: "uebung.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>") }).catch(() => {})); s.ctx.on("page", (q) => q.close().catch(() => {})); p.on("dialog", (d) => d.accept().catch(() => {}));
const ma = drole === "mitarbeiter"; const hin = async () => { if (ma) return; if (!/\/assistent/.test(new URL(p.url()).pathname)) { await s.geh("/assistent"); await s.ruhig(8000, 600); } };
await s.ruhig(20000); if (ma) { await p.locator("[data-anker='ma-tab-heute']").first().click(); await s.ruhig(9000, 900); await p.locator("[data-anker='heute.josan']").first().click(); } else { await s.geh("/assistent"); await s.ruhig(15000, 1500); }
const letzte = () => p.evaluate(() => { const l = document.querySelectorAll("[data-anker='assistent.faden'] .ja-wechsel"), e = l[l.length - 1]; if (!e) return { n: 0, t: "" }; const h = (a) => !!e.querySelector(`[data-anker='${a}']`); return { n: l.length, t: e.innerText.replace(/\s+/g, " ").trim(), karte: h("assistent.befehl"), ja: h("assistent.befehl.ja"), zurueck: h("assistent.befehl.zurueck"), pfad: location.pathname }; });
const tippen = async (q) => { await hin(); await p.locator("[data-anker='assistent.frage'] input, [data-anker='assistent.eingabe']").last().fill(q); await p.locator("[data-anker='assistent.fragen']").last().click(); await p.waitForTimeout(400); await s.ruhig(9000, 700); };
const druck = async (a) => { await p.locator(`[data-anker='${a}']`).last().click({ timeout: 8000 }); await p.waitForTimeout(500); for (let i = 0; i < 45; i += 1) { await s.ruhig(4000, 900); const y = await letzte(); if (!/\/assistent/.test(y.pfad) && !ma) break; if (!(a.endsWith(".ja") ? y.ja : y.zurueck)) break; await p.waitForTimeout(1000); } await s.ruhig(8000, 900); };
const L = Object.entries(SAETZE).filter(([id]) => !nur.length || nur.includes(id) || nur.includes(id.split("-")[0])); let nr = 0;
for (const [id, roh] of L) {
  const x = { id, drole, satz: roh }; const t0 = performance.now(); try {
    const S = Array.isArray(roh) ? roh : [roh], v0 = await stand(), k0 = ki, f0 = s.http4.length; for (const q of S) await tippen(q); let y = await letzte(); x.karte = y.t.slice(0, 700); x.pfad = y.pfad; x.ki = ki > k0; const v1 = await stand(); const vorher = vergleich(v0, v1); if (vorher.length) x.vorDemJa = vorher.slice(0, 4);
    if (!/\/assistent/.test(y.pfad || "") && !ma) { x.ergebnis = "schirm"; } else if (!y.ja) x.ergebnis = y.karte ? "keinJa" : "antwort";
    else { const g0 = await glocken(); await druck("assistent.befehl.ja"); const weg = new URL(p.url()).pathname; if (!ma && !/\/assistent/.test(weg)) { x.schirm = weg; x.schirmText = await p.evaluate(() => { const e = document.querySelector("[data-anker='planung.satz-antwort'], .pa2-satz-antwort, [data-anker^='planung.satz']"); return e ? e.innerText.replace(/\s+/g, " ").slice(0, 300) : ""; }); await hin(); } y = await letzte(); const v2 = await stand(); x.nachher = y.t.slice(-520); x.getan = vergleich(v1, v2).slice(0, 8); x.ergebnis = x.schirm ? "schirm-nach-ja" : /Nicht vollständig ausgeführt|Nicht ausgeführt/i.test(y.t) ? "gescheitert" : /Ausgeführt/i.test(y.t) ? "ausgeführt" : "offen"; x.pfadNachher = y.pfad;
      if (bilder) await p.screenshot({ path: `${bilder}/${id}-${drole}.png` });
      x.glocken = await glocken() - g0; if (y.zurueck) { await druck("assistent.befehl.zurueck"); y = await letzte(); const v3 = await stand(); x.zurueck = y.t.slice(-330); x.rest = vergleich(v1, v3).slice(0, 6); x.zurueckGetan = vergleich(v2, v3).length > 0; } else x.ohneZurueck = true; }
    x.http = s.http4.slice(f0).filter((z) => !/client_fehler/.test(z)).slice(0, 4);
  } catch (e) { x.ergebnis = "fehler"; x.fehler = String((e && e.message) || e).slice(0, 300); try { await p.keyboard.press("Escape"); await hin(); } catch { /* weiter */ } }
  x.ms = Math.round(performance.now() - t0); fs.appendFileSync(aus, JSON.stringify(x) + "\n"); nr += 1; console.log(`${id} ${x.ergebnis}${x.getan ? ` · ${x.getan.length} geändert` : ""}${x.zurueck ? ` · zurück, Rest ${x.rest.length}` : ""} · ${x.ms} ms`);
}
const f = s.konsole.filter((z) => /pageerror/.test(z)); if (f.length) console.log("Fehler der Seite", f.slice(0, 5)); await bank.zu(); process.exit(0);
