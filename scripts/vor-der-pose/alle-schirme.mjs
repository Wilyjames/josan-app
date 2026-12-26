// ============================================================
//  AVANT CHAQUE POSE · Z3, 25.12.2026 — L'app construite et montée, chaque profil, chaque écran de son menu, dans un monde inventé MÉCHANT (welt-boese.mjs).
//  Pourquoi : dans la nuit du 25.12. une page entière tombait (un objet affiché comme texte dans la Lage de la direction) et aucun essai ne l'avait vu.
//    node scripts/vor-der-pose/alle-schirme.mjs <CLES-PROD….tsv>
//  Sortie 0 : tout s'ouvre. Sortie 1 : une ligne par faute — profil, écran, phrase, fichier:ligne. Sortie 2 : l'essai lui-même n'a pas pu tourner.
//  Une faute : un filet de React a attrapé une erreur (même quand l'écran d'avant la cache), « Dieser Bereich konnte nicht geladen werden », une erreur de page, un écran vide, « [object Object] ».
//  Sans rien de plus : 16 profils sur leurs écrans principaux, tout le menu pour l'administration, moins de 5 minutes avec le build. --alles : chaque profil sur tout son menu, deux mondes (environ 9 minutes).
//  --tief [--part 1/14, environ 5 minutes chacune] : le second essai, dans chaque écran chaque onglet, chaque partie à déplier, chaque bouton et sa fenêtre. --stadt [--part 1/10, 6 à 8 minutes] : la ville, chaque moteur, chaque cause, chaque bâtiment, 1440 et 390.
//  Choix : --profile a,b · --schirme a,b · --welt boese|leer · --breite 390 · --teile n (essais côte à côte) · --dist <dossier> (un build déjà fait par ce script : dist-spur-karten connaît aussi les lignes) · --bilder <dossier>
//  Aucune requête hors 127.0.0.1 ; la base est inventée et vit en mémoire. Rien n'est écrit dans l'arbre.
// ============================================================
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { spawn } from "node:child_process";
const T0 = Date.now(), arg = (n, d = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, liste = (n) => (arg(n) || "").split(",").filter(Boolean);
const karteRoh = process.argv[2]; if (!karteRoh || karteRoh.startsWith("--")) { console.error("Usage : node scripts/vor-der-pose/alle-schirme.mjs <fichier des clés de la production, .tsv>"); process.exit(2); }
/** Les écrans principaux (COORD, 25.12.) : Lage, Zwilling, Wily, Plan, LN, Anträge, Lohn, Finanzen, Ressourcen, et l'écran de métier de chacun. */
const HAUPT = "lage mein_zwilling assistent plan ln antr abwesenheiten lohnauto lohn finanzen gfcockpit fzliste material unterkunft fahrgemeinschaft fuel dokumente qmcockpit".split(" ");
/** Qui ouvre quoi, sans --alles : tout le menu avec des valeurs manquantes pour l'administration ; ailleurs les écrans principaux ; listes vides : l'administration, la paie, l'app du Mitarbeiter. Les longs d'abord, pour que les essais finissent ensemble. */
const GANZ = { boese: ["master"], leer: [] }, LEER = ["master", "lohn", "mitarbeiter"], ALLES = process.argv.includes("--alles");
/** flach : chaque écran s'ouvre ; tief : ses onglets, ses parties, ses boutons et leurs fenêtres (tief.mjs) ; stadt : la ville (stadt.mjs) ; inventar : ce qui se voit, pour vergleich.mjs. En parties, l’une après l’autre : --part 1/14. */
const ART = process.argv.includes("--tief") ? "tief" : process.argv.includes("--stadt") ? "stadt" : arg("inventar") ? "inventar" : "flach", [PART, PARTS] = (arg("part") || "1/1").split("/").map(Number);
const karte = path.resolve(karteRoh), sek = () => Math.round((Date.now() - T0) / 1000), bilder = arg("bilder") && path.resolve(arg("bilder"));
const { bankStarten, appBauen, KONTEN, WURZEL } = await import("../planspiel-abnahme-1222/bank.mjs"); const { weltBoese } = await import("./welt-boese.mjs"); const { prodRechtePosen } = await import("../c2-rollen16/prod-rechte.mjs");

// ---------- un essai parmi plusieurs : sa base, son navigateur ; le parent lui donne un profil après l'autre ----------
if (process.argv.includes("--kind")) {
  const NUR = liste("schirme"), breiteFest = Number(arg("breite", 0)); let bank = null, bankWelt = null;
  const holen = async (welt) => { if (bankWelt === welt) return bank; if (bank) await bank.zu(); bank = await bankStarten({ karte, dist: arg("dist"), bauen: false, welt: async (db) => `${await prodRechtePosen(db)} ; ${welt === "gut" ? "la semaine inventée" : await weltBoese({ leer: welt === "leer" })(db)}` }); bankWelt = welt; return bank; };
  const { gangAuf } = await import("./gang.mjs"), sende = (wo) => process.send({ wo });
  const lauf = async (m) => { const { drole, welt } = m, will = (v) => (NUR.length ? NUR.includes(v) : ALLES || ART === "inventar" || GANZ[welt].includes(drole) || HAUPT.includes(v)), t = Date.now(), b = await holen(welt), g = await gangAuf(b, { ...m, breite: breiteFest || m.breite, streng: ART === "tief" || ART === "stadt" }, { sende, bilder });
    if (ART === "tief") await (await import("./tief.mjs")).tief(g, { von: m.von, aus: m.aus, will }); else if (ART === "stadt") await (await import("./stadt.mjs")).stadt(g); else if (ART === "inventar") await (await import("./inventar.mjs")).inventar(g, { will, aus: path.resolve(arg("inventar")) });
    else { await g.ankommen(); if (drole === "mitarbeiter") { for (const n of await g.reiterMa()) if (!NUR.length || NUR.includes(n)) { await g.geheMa(n); await g.messen(n); } } else for (const v of await g.menue()) if (will(v)) { if (!(await g.gehe(v))) break; await g.messen(v); } }
    g.aus.sek = Math.round((Date.now() - t) / 1000); await g.s.zu(); return g.aus; };
  process.on("message", (m) => { lauf(m).then((r) => process.send(r), (e) => process.send({ ...m, abbruch: String((e && e.stack) || e).slice(0, 700) })); });
  process.send("bereit"); await new Promise(() => {});
}

// ---------- le parent : build et monde en même temps, puis les profils se partagent ----------
let dist = arg("dist") && path.resolve(arg("dist"));
const TMP = path.resolve(process.env.BANK_TMP || "/tmp/planspiel-abnahme"), sage = (x) => console.log(`[${String(sek()).padStart(3)} s] ${x}`);
try {
  sage("construire l'app et le monde inventé…");
  const weltKind = new Promise((ok, nein) => { const k = spawn(process.execPath, ["--input-type=module", "-e", `const { weltHolen } = await import(${JSON.stringify(path.join(WURZEL, "scripts/planspiel-abnahme-1222/bank.mjs"))}); const db = await weltHolen(); await db.close(); process.exit(0);`], { cwd: WURZEL, stdio: ["ignore", "ignore", "pipe"] }); let t = ""; k.stderr.on("data", (d) => { t += d; }); k.on("exit", (c) => (c ? nein(new Error("monde : " + t.slice(-500))) : ok())); });
  weltKind.catch(() => {}); await new Promise((r) => setTimeout(r, 300));
  if (!dist) dist = appBauen({ dist: path.join(TMP, "dist-spur"), spur: true });
  await weltKind; sage("app et monde prêts");
} catch (e) { console.error("L'essai n'a pas pu commencer : " + String((e && e.message) || e).replace(/\x1b\[[0-9;]*m/g, "").slice(-1200)); process.exit(2); }

const NURP = liste("profile"), welten = arg("welt") ? [arg("welt")] : ["boese", "leer"];
const LANG = ["master", "qm", "chefin", "teamleiter", "lohn", "einsatzleiter"], rang = (d) => (LANG.includes(d) ? LANG.indexOf(d) : 99);
const profile = [...new Set(KONTEN.filter((k) => !k.person).map((k) => k.drole))].filter((d) => !NURP.length || NURP.includes(d)).sort((a, b) => rang(a) - rang(b));
/** Les tranches d'un profil pour --tief : plus il a d'écrans, plus il y en a. */
const TRANCHEN = { master: 18, qm: 6, chefin: 7, teamleiter: 6, einsatzleiter: 5, lohn: 4, verwaltung: 4, mitarbeiter: 3 };
const gesamt = ART === "inventar" ? profile.flatMap((drole) => (drole === "mitarbeiter" ? [390] : arg("breite") ? [Number(arg("breite"))] : [1440, 390]).map((breite) => ({ drole, welt: arg("welt") || "gut", breite })))   // la semaine inventée ordinaire : les deux états lisent la même
  : ART === "stadt" ? [1440, 390].flatMap((breite) => profile.filter((d) => d !== "mitarbeiter").map((drole) => ({ drole, welt: "boese", breite })))   // l'app du Mitarbeiter n'a pas la ville
  : ART === "tief" ? profile.flatMap((drole) => Array.from({ length: TRANCHEN[drole] || 2 }, (_, von, n = TRANCHEN[drole] || 2) => ({ drole, welt: arg("welt") || "boese", von, aus: n })))
  : welten.flatMap((welt) => profile.filter((d) => welt === "boese" || ALLES || NURP.length || LEER.includes(d)).map((drole) => ({ drole, welt })));
const gesagt = new Set(), schlange = gesamt.filter((_, i) => i % PARTS === PART - 1), ergebnis = [], teile = Math.max(1, Math.min(schlange.length, Number(arg("teile", Math.max(1, Math.min({ flach: 5, tief: 4, stadt: 3, inventar: 4 }[ART], os.cpus().length + 1))))));
await Promise.all(Array.from({ length: teile }, (_, nr) => new Promise((ok) => {
  let meine = nr || !schlange.some((x) => x.welt === "leer") ? "boese" : "leer"; const naechste = () => { const i = schlange.findIndex((x) => x.welt === meine), x = schlange.splice(Math.max(0, i), 1)[0] || null; if (x) meine = x.welt; return x; };   // chacun garde son monde tant qu'il y a du travail : en changer coûte dix secondes
  const starten = () => { const kind = spawn(process.execPath, [new URL(import.meta.url).pathname, karte, "--kind", "--dist", dist, ...(ALLES ? ["--alles"] : []), ...(ART === "flach" ? [] : ART === "inventar" ? ["--inventar", path.resolve(arg("inventar"))] : ["--" + ART]), ...["schirme", "breite", "bilder"].flatMap((n) => (arg(n) ? ["--" + n, arg(n)] : []))], { cwd: process.cwd(), stdio: ["ignore", "ignore", "pipe", "ipc"] });
  let akt = null, laut = "", uhr = null, ort = "", hing = false; kind.stderr.on("data", (d) => { laut = (laut + d).slice(-900); });
  const wache = () => { clearTimeout(uhr); uhr = setTimeout(() => { hing = true; kind.kill("SIGKILL"); }, !ort ? 180000 : ART === "stadt" ? 150000 : 60000); };   // un écran qui ne finit pas en 60 s (la ville : 150 s ; le tout premier, sur une machine froide : 180 s) : cet essai s'arrête, son nom est dit
  const weiter = () => { clearTimeout(uhr); akt = naechste(); if (!akt) { kind.kill("SIGKILL"); return ok(); } wache(); kind.send(akt); };
  kind.on("message", (m) => { if (m.wo) { ort = m.wo; return wache(); } if (m !== "bereit" && m.abbruch && !m.nochmal) { sage(`${m.drole} : arrêt, un second essai`); const { abbruch: _a, ...x } = m; schlange.unshift({ ...x, nochmal: true }); } else if (m !== "bereit") { ergebnis.push(m); sage(`${m.drole} (${m.welt === "leer" ? "listes vides" : "valeurs manquantes"}${ART === "stadt" || ART === "inventar" ? `, ${m.breite}` : ART === "tief" ? `, tranche ${m.tranche || `${m.von + 1}/${m.aus}`}` : ""}) : ${m.abbruch ? "ARRÊT" : `${m.schirme.length} écrans, ${m.fehler.length} faute(s), ${m.sek} s${m.orte ? `, ${m.orte} lieux de la ville` : ""}${m.rest ? " ; la page entière tombe, le reste n'est pas ouvert" : ""}${m.ohneMenue ? ` ; écrans sans menu : ${[...new Set(m.ohneMenue)].join(" | ")}` : ""}`}`); for (const f of m.fehler || []) { const k = `${f.art} : ${f.text}`.replace(/\s+/g, " ").slice(0, 150); if (!gesagt.has(k)) { gesagt.add(k); console.log(`        ${f.schirm} — ${k}`); } } akt = null; } weiter(); });
  kind.on("exit", () => { clearTimeout(uhr); if (akt && !akt.nochmal) { sage(`${akt.drole} : arrêt à « ${ort} », un second essai`); schlange.unshift({ ...akt, nochmal: true }); return starten(); } if (akt) { ergebnis.push({ ...akt, abbruch: `${hing ? "plus de réponse" : "le processus s'est arrêté"}, dernier endroit « ${ort} »${hing ? "" : ` : ${laut.slice(-400)}`}` }); sage(`${akt.drole} : ARRÊT à « ${ort} »`); if (schlange.length) return starten(); } ok(); }); };   // un arrêt ne coûte que son profil : un nouvel essai prend la suite
  starten();
})));
while (schlange.length) ergebnis.push({ ...schlange.shift(), abbruch: "pas joué" });

// ---------- la ligne du code : les cartes des sources du build ----------
// Un écran rouge : le même build une seconde fois, avec les cartes (les fichiers portent les mêmes noms) ; vert, personne n'attend pour elles.
const mitZeile = ergebnis.some((r) => !r.abbruch && r.fehler.some((f) => f.stapel || f.teile)); let kartenDist = dist;
if (mitZeile && !arg("dist")) { sage("des fautes : je cherche les lignes du code (2 minutes)…"); try { kartenDist = appBauen({ dist: path.join(TMP, "dist-spur-karten"), spur: true, karten: true }); } catch (e) { sage("cartes impossibles : " + String(e.message).slice(0, 120)); } }
const { TraceMap, originalPositionFor } = await import("@jridgewell/trace-mapping"); const karten = new Map();
const ort = (z) => { const m = z.match(/\/assets\/([^:?)\s]+\.js)[^:]*:(\d+):(\d+)/); if (!m) return null; const f = path.join(kartenDist, "assets", m[1] + ".map"); if (!karten.has(f)) karten.set(f, fs.existsSync(f) ? new TraceMap(fs.readFileSync(f, "utf8")) : null); const k = karten.get(f); if (!k) return null; const o = originalPositionFor(k, { line: +m[2], column: +m[3] - 1 }); return o.source ? { datei: path.relative(WURZEL, path.resolve(path.dirname(f), o.source)), zeile: o.line } : null; };
const stelle = (f) => { for (const t of [f.stapel, f.teile]) for (const z of t.split("\n")) { const o = ort(z); if (o && /^src\//.test(o.datei) && !/FaulerBildschirm|Rueckfall|errorLog/.test(o.datei)) return `${o.datei}:${o.zeile}`; const v = z.match(/\/planspiel-fassung\/([^:?)\s]+\.js)[^:]*:(\d+:\d+)/); if (v) return `public/planspiel-fassung/${v[1]}:${v[2]}`; } return "ligne inconnue"; };
const klar = (t) => { const m = t.match(/Minified React error #(\d+);.*?errors\/\d+\?(\S*)/); return m ? `React #${m[1]}${m[1] === "31" ? " (un objet affiché comme texte)" : ""} : ${decodeURIComponent(m[2].replace(/args\[\]=/g, "").replace(/&/g, " · ")).slice(0, 160)}` : t.replace(/\s+/g, " ").slice(0, 200); };
const gruppen = new Map(); let schirme = 0; const abbruch = ergebnis.filter((r) => r.abbruch);
for (const r of ergebnis) if (!r.abbruch) { schirme += r.schirme.length; for (const f of r.fehler) { const wo = f.stapel || f.teile ? stelle(f) : "", k = `${wo}|${f.art}|${f.text.slice(0, 120)}`; if (!gruppen.has(k)) gruppen.set(k, { wo, art: f.art, text: klar(f.text), bei: new Set() }); gruppen.get(k).bei.add(`${r.drole} › ${f.schirm}${r.welt === "leer" ? " (listes vides)" : ""}${ART === "stadt" ? ` (${r.breite})` : ""}`); } }
console.log("");
for (const g of gruppen.values()) { const b = [...g.bei]; console.log(`FAUTE  ${g.wo || "—"}\n       ${g.art} : ${g.text}\n       ${b.slice(0, 6).join(" ; ")}${b.length > 6 ? ` ; et ${b.length - 6} autres` : ""}`); }
for (const r of abbruch) console.log(`ARRÊT  ${r.drole} (${r.welt}) : ${r.abbruch}`);
console.log(`\n${PARTS > 1 ? `Partie ${PART} sur ${PARTS} · ` : ""}${gruppen.size || abbruch.length ? "ROUGE" : "VERT"} : ${profile.length} profils, ${schirme} écrans ouverts, ${gruppen.size} faute(s), ${abbruch.length} arrêt(s), ${sek()} s`);
process.exit(gruppen.size ? 1 : abbruch.length ? 2 : 0);
