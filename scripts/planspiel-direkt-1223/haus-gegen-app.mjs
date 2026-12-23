// ============================================================
//  C2-PS-INNEN-W1 · 23.12.2026 — CHAQUE CHIFFRE D'UNE MAISON = CELUI DE L'ÉCRAN, AU MÊME INSTANT (docs/plan-1217/planspiel-direkt-1223, ligne 21).
//  Une seule base PGlite INVENTÉE (scripts/planspiel-abnahme-1222/bank.mjs), deux lecteurs en même temps :
//   · l'app montée (vraie coque, vraie connexion) dont on lit le TEXTE des écrans ;
//   · un service Node (ce fichier avec --dienst) qui appelle les modules de l'app comme les Teile du direct (innenLesen, par REST, mêmes droits).
//  L'app écrit en s'ouvrant (Planungs-Fälle…) : c'est pour cela que les deux partagent la base. Aucune requête hors 127.0.0.1, rien en staging ni en prod.
//  Usage : node scripts/planspiel-direkt-1223/haus-gegen-app.mjs --karte <CLES-CONTROLE….tsv> [--aus <dossier>] [--versatz <Stunden>]      sortie 0 = tout égal
//  BANK_TMP : où le build et le monde sont gardés.
// ============================================================
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { spawn } from "node:child_process"; import { fileURLToPath } from "node:url";
const HIER = path.dirname(fileURLToPath(import.meta.url)), WURZEL = path.resolve(HIER, "../.."), arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const ruf = (port, pfad, b) => new Promise((ja, nein) => { const q = http.request({ host: "127.0.0.1", port, path: pfad, method: "POST" }, (a) => { const l = []; a.on("data", (d) => l.push(d)); a.on("end", () => { try { ja(JSON.parse(Buffer.concat(l).toString())); } catch (e) { nein(e); } }); }); q.on("error", nein); q.end(b); });

/** --versatz <Stunden> : l'horloge de tout le banc avance (Node, service, navigateur), pour juger le jour comme la nuit. */
const uhrVor = (ms) => { const D = globalThis.Date; globalThis.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + ms); } static now() { return D.now() + ms; } }; };
const VERSATZ = (Number(arg("--versatz")) || 0) * 3600000; if (VERSATZ) uhrVor(VERSATZ);

if (process.argv.includes("--dienst")) await dienst(Number(arg("--dienst"))); else await vergleich();

/** Les maisons, calculées par les modules de l'app dans Node ; le résultat part en JSON sur la sortie standard. */
async function dienst(port) {
  process.chdir(WURZEL); process.env.TZ = "Europe/Berlin";
  Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_KEY: "bidon" });
  const { KONTEN, PASSWORT } = await import("../r33/boot-bank/welt.mjs");
  globalThis.fetch = async (url, init = {}) => {
    const u = typeof url === "string" ? url : url.url || String(url); if (!u.startsWith("https://bank.supabase.co/")) throw new TypeError("kein Netz");
    const h = {}; new Headers(init.headers || url.headers || {}).forEach((v, k) => (h[k] = v)); let b = init.body; if (b && typeof b !== "string") b = Buffer.from(await new Response(b).arrayBuffer()).toString();
    const a = await ruf(port, "/rest", JSON.stringify({ method: init.method || "GET", url: u, headers: h, body: b || null }));
    return new Response([204, 304].includes(a.status) ? null : a.body, { status: a.status, headers: { "content-type": "application/json", ...(a.headers || {}) } });
  };
  const { createServer } = await import("vite"), vite = await createServer({ root: WURZEL, logLevel: "error", mode: "development", server: { middlewareMode: true, hmr: false, watch: null }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } });
  await import("./huelle.mjs");
  const L = (p) => vite.ssrLoadModule(p), P = "chefin", { supabase } = await L("/src/supabase.js"), k = KONTEN.find((x) => x.drole === P);
  const an = await supabase.auth.signInWithPassword({ email: k.email, password: PASSWORT }); if (!an.data || !an.data.session) throw new Error("Anmeldung: " + (an.error && an.error.message));
  await (await L("/src/data/backendFlag.js")).leseReadFrom();
  const { berlinTag } = await L("/src/lib/dates.js"), H = berlinTag(new Date()), I = await L("/src/modules/planspiel1215/host/innen.js"), Q = await (await L("/src/modules/planspiel1215/host/quellen.js")).quellenLesen({ profil: P, heute: H });
  const woche = (Q.leitstand.weeks || []).find((w) => { const m = String(w.monday).slice(0, 10), t = (Date.parse(H) - Date.parse(m)) / 864e5; return t >= -1 && t < 7; }); if (woche) await (await L("/src/lib/v2Zufuhr.js")).v2BestaetigungLaden(woche.tag);
  const ST = await I.innenStammdatenLesen(), IQ = I.innenQuellen(Q, { stammdatenMitarbeiter: ST.mitarbeiter || null, baustellenNamen: ST.carnet || null }), meldungenWer = (await L("/src/modules/planspiel1215/host/innenMeldungen1220.js")).sitzungsWer(P), aus = { heute: H };
  for (const [n, ref] of Object.entries({ einsatzleitung: { domaene: "profil", ziel: "einsatzleiter" }, wochenplan: { domaene: "wochenplan" }, baustelle: { domaene: "baustelle", ziel: null }, mitarbeiter: { domaene: "mitarbeiter", ziel: null }, projektmanager: { domaene: "profil", ziel: "projektmanager" }, projekte: { domaene: "projekte" }, teamleiter: { domaene: "profil", ziel: "teamleiter" }, antraege: { domaene: "antraege" } })) {
    const r = await I.innenLesen(ref, { profil: P, heute: H, q: Q, quellen: IQ, meldungenWer }); aus[n] = (r && r.modell && r.modell.modell1222) || null;
  }
  fs.writeFileSync(arg("--datei"), JSON.stringify(aus)); process.exit(0);
}

async function vergleich() {
  const karte = arg("--karte"); if (!karte) throw new Error("--karte <CLES-CONTROLE….tsv> fehlt");
  const { bankStarten, KONTEN } = await import("../planspiel-abnahme-1222/bank.mjs"), { PgRest } = await import("../r33/boot-bank/pgrest.mjs");
  const AUS = path.resolve(arg("--aus") || path.join(process.env.BANK_TMP || "/tmp/planspiel-abnahme", "haus-gegen-app")); fs.mkdirSync(AUS, { recursive: true });
  const bank = await bankStarten({ karte: path.resolve(karte) }), rest = new PgRest(bank.db, new Map(KONTEN.map((k) => [k.email, k])));
  const tuer = http.createServer((q, a) => { let t = ""; q.on("data", (d) => (t += d)); q.on("end", async () => { let r; try { r = await rest.behandeln(JSON.parse(t)); } catch (e) { r = { status: 500, body: JSON.stringify({ message: String(e.message) }) }; } a.end(JSON.stringify(r)); }); });
  await new Promise((r) => tuer.listen(0, "127.0.0.1", r));
  const s = await bank.sitzung({ drole: "chefin", breite: 1440, hoehe: 1400, planspiel: false, uhr: VERSATZ ? new Date() : null }), T = {};
  const lies = async (runde) => { for (const o of ["plan", "cockpit", "unbest", "durchfuehrung", "projekte", "antr", "abwesenheiten", "ln"]) { await s.geh("/" + o); await s.page.waitForTimeout(1500); await s.ruhig(); T[o] = (await s.page.evaluate(() => (document.querySelector("main") || document.body).innerText)).replace(/\u00a0/g, " ").split("\n").map((z) => z.trim()).filter(Boolean).join("\n"); if (runde) await s.bild(path.join(AUS, o + ".png")).catch(() => {}); } };
  await lies(0); await lies(1);   // deux fois : l'app range ses Fälle au premier passage
  const datei = path.join(AUS, "haeuser.json"); fs.rmSync(datei, { force: true });
  await new Promise((ja, nein) => spawn(process.execPath, [fileURLToPath(import.meta.url), "--dienst", String(tuer.address().port), "--datei", datei, "--versatz", String(VERSATZ / 3600000)], { stdio: ["ignore", "ignore", "inherit"] }).on("exit", (c) => (c === 0 ? ja() : nein(new Error("Dienst: " + c)))));
  const M = JSON.parse(fs.readFileSync(datei, "utf8")), zeilen = urteile(M, T);
  fs.writeFileSync(path.join(AUS, "ergebnis.json"), JSON.stringify(zeilen, null, 1));
  for (const z of zeilen) console.log(`${z.gleich ? "✓" : "✗"} ${z.haus} · ${z.was}: Haus ${z.imHaus} · App ${z.inApp} (${z.schirm})`);
  const n = zeilen.filter((z) => z.gleich).length; console.log(`${n}/${zeilen.length} gleich · fremde Hosts ${s.fremd.length}`);
  await bank.zu(); tuer.close(); process.exit(n === zeilen.length ? 0 : 1);
}

/** PUR : les maisons contre le texte des écrans. Un chiffre introuvable dans l'écran est un écart, pas un succès. */
export function urteile(M, T) {
  const aus = [], de = (t) => Number(String(t).replace(/\./g, "").replace(",", ".")), hm = (t) => { const [h, m] = t.split(":").map(Number); return h + m / 60; }, sum = (l) => Math.round(l.reduce((a, b) => a + (b || 0), 0) * 100) / 100;
  const f = (schirm, re, wie = (m) => de(m[1])) => { const m = re.exec(T[schirm] || ""); return m ? wie(m) : "nicht gefunden"; };
  const da = (haus, was, imHaus, schirm, inApp) => aus.push({ haus, was, imHaus, inApp, schirm, gleich: imHaus === inApp || (typeof imHaus === "number" && typeof inApp === "number" && Math.abs(imHaus - inApp) < 0.051) });
  const O = (h, art, w = () => true) => ((M[h] && M[h].objekte) || []).filter((o) => o.art === art && w(o)), bed = (o, id) => (o.bedingungen || []).find((b) => b.id === id), kette = (n) => { const k = ((M.einsatzleitung || {}).kette || []).find((x) => x.name === n); const m = k && /^([\d.,]+)/.exec(k.text); return m ? de(m[1]) : "nicht gelesen"; };
  // Stunden der Woche
  const geplant = f("plan", /([\d.]+:\d\d) h geplant/, (m) => hm(m[1])), best = f("plan", /Leute bestätigt · ([\d.]+:\d\d) Std\./, (m) => hm(m[1]));
  da("wochenplan", "Stunden geplant", sum(O("wochenplan", "schicht").map((o) => o.stunden)), "plan", geplant); da("baustelle", "Stunden geplant", sum(O("baustelle", "baustelle").map((o) => o.stunden)), "plan", geplant);
  da("mitarbeiter", "Stunden geplant", sum(O("mitarbeiter", "person").map((o) => o.stunden)), "plan", geplant); da("einsatzleitung", "Stunden geplant", kette("Geplant"), "plan", geplant); da("einsatzleitung", "Stunden bestätigt", kette("Bestätigt"), "plan", best);
  // Zusagen
  const mitS = O("mitarbeiter", "person", (o) => bed(o, "bestaetigt"));
  da("mitarbeiter", "Leute bestätigt", `${mitS.filter((o) => bed(o, "bestaetigt").zustand === "ok").length}/${mitS.length}`, "plan", f("plan", /(\d+\/\d+) Leute bestätigt/, (m) => m[1]));
  const stand = (T.unbest || "").split("ZWILLING · VOR MONTAG")[0].split("\n");
  for (const o of mitS) { const i = stand.indexOf(o.name), m = /^(\d+)\/(\d+)$/.exec(stand[i + 1] || ""), h = /(\d+) von (\d+)/.exec(o.fuenf.beweise); da("mitarbeiter", `Zusagen ${o.name}`, h ? `${h[1]}/${h[2]}` : "?", "unbest", m ? m[0] : "nicht gefunden"); }
  // offene Posten, Durchführung, Leute heute
  const fehlt = (o) => sum([...(((bed(o, "besetzt") || {}).name || "").matchAll(/(\d+) × /g))].map((m) => +m[1])), vorbei = O("wochenplan", "schicht").map((o) => /festgestellt: (\d+) von (\d+)(?:, (\d+) nicht)?/.exec((bed(o, "durchgefuehrt") || {}).name || "")).filter(Boolean);
  da("wochenplan", "Posten offen", sum(O("wochenplan", "schicht").map(fehlt)), "plan", f("plan", /Offene Posten (\d+)/)); da("einsatzleitung", "Posten offen", sum(O("einsatzleitung", "schicht").map((o) => sum([...((/eingeteilt, es fehlt ([^"]*)/.exec(JSON.stringify(o)) || [0, ""])[1].matchAll(/(\d+) × /g))].map((m) => +m[1])))), "plan", f("plan", /Offene Posten (\d+)/));
  da("wochenplan", "Einsätze beendet", sum(vorbei.map((m) => +m[2])), "durchfuehrung", f("durchfuehrung", /(\d+)\nBEENDET/i)); da("wochenplan", "Einsätze durchgeführt", sum(vorbei.map((m) => +m[1])), "durchfuehrung", f("durchfuehrung", /(\d+)\nDURCHGEFÜHRT/i));
  da("wochenplan", "Einsätze noch offen", sum(vorbei.map((m) => +m[2] - +m[1] - +(m[3] || 0))), "durchfuehrung", f("durchfuehrung", /(\d+)\nNOCH OFFEN/i)); da("einsatzleitung", "Stunden durchgeführt", kette("Durchgeführt"), "durchfuehrung", f("durchfuehrung", /(\d+)\nDURCHGEFÜHRT/i, (m) => +m[1] * 7.5));   // le monde inventé : 7,5 Std. chaque Einsatz
  const heute = M.heute.split("-").reverse().join("."); da("wochenplan", "Einsätze heute", sum(O("wochenplan", "schicht", (o) => (o.unter || "").startsWith(heute) && o.zustand !== "ohne").map((o) => o.links.filter((l) => l.startsWith("mitarbeiter:")).length)), "durchfuehrung", sum([...(T.durchfuehrung || "").matchAll(new RegExp(`\\w\\w ${heute.replace(/\./g, "\\.")}\\n(?:.*\\n){1,3}?geplant:\\n(\\d+)`, "g"))].map((m) => +m[1])));
  // Anträge, Abwesenheiten
  const A = O("antraege", "antrag"), abw = (l) => l.filter((o) => o.id.startsWith("abwesenheit:")).length; da("antraege", "Abwesenheiten offen", abw(A.filter((o) => o.stufe !== "erledigt")), "antr", f("antr", /\nOFFEN \((\d+)\)/i)); da("antraege", "Abwesenheiten genehmigt", abw(A.filter((o) => o.stufe === "erledigt")), "antr", f("antr", /\nGENEHMIGT \((\d+)\)/i));
  da("antraege", "Tausch offen", A.filter((o) => o.id.startsWith("antrag:") && o.stufe !== "erledigt").length, "antr", f("antr", /SCHICHT-TAUSCH \((\d+) offen\)/i)); da("wochenplan", "heute abwesend", O("wochenplan", "person", (o) => o.id.endsWith(":" + M.heute)).length, "abwesenheiten", f("abwesenheiten", /Heute abwesend \((\d+)\)/i));
  for (const o of A.filter((x) => x.id.startsWith("abwesenheit:") && x.stufe !== "erledigt")) { const wer = o.name.split(" – ")[1], teil = ((T.antr || "").split("\n" + wer + " · ")[1] || "").split("Ablehnen")[0], m = /Auswirkungen: (\d+) Schicht/.exec(teil); da("antraege", `Stunden im Plan ${wer}`, o.stunden || 0, "antr", m ? +m[1] * 7.5 : 0); }
  // Projekte : l'écran, la maison Projekte et la maison Projektmanager
  for (const o of O("projekte", "projekt")) { const i = (T.projekte || "").lastIndexOf("\n" + o.name + "\n"), k = (T.projekte || "").slice(i, i + 500), m = /([\d.,]+) \/ ([\d.,]+) (?:Std\.|h)/.exec(k), v = (bed(o, "verbrauch") || {}).name || "", h = /: ([\d.,]+) Std/.exec(v), pm = O("projektmanager", "projekt", (x) => x.id === o.id)[0], app = m ? de(m[1]) : "nicht gefunden", w = /AUFTRAGSWERT\n([\d.,]+) €/i.exec(k), gw = pm && /Vertrag ([\d.,]+)/.exec([].concat(pm.fuenf.geplant).join(" "));
    da("projekte", `Stunden ${o.name}`, h ? de(h[1]) : "nicht gelesen", "projekte", app); da("projektmanager", `Stunden ${o.name}`, pm ? pm.stunden : "fehlt", "projekte", app); da("projektmanager", `Auftragswert ${o.name}`, gw ? de(gw[1]) : "fehlt", "projekte", w ? de(w[1]) : "nicht gefunden");
    da("projekte", `Stunden im Vertrag ${o.name}`, de((/: ([\d.,]+) Std/.exec((bed(o, "vertrag") || {}).name || "") || [0, "NaN"])[1]), "projekte", m ? de(m[2]) : "nicht gefunden"); }
  // Leistungsnachweise de la semaine à vérifier ; teamleiter : rien n'attend là où l'app ne lui confie rien
  da("wochenplan", "LN zu prüfen", O("wochenplan", "schicht", (o) => /noch nicht geprüft/.test((bed(o, "nachweis") || {}).name || "")).length, "ln", sum([...(T.ln || "").split(/aus anderen Wochen/)[0].matchAll(/\n[^\n]+ \((\d+)\)\n(?:Mo|Di|Mi|Do|Fr|Sa|So) /g)].map((m) => +m[1])));
  return aus;
}
