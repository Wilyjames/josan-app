// C2-PLAN-BILD · 23.12.2026 — LA PREUVE DE LA REPRISE PAR LIEU : après un geste, `bau` ne relit que les maisons touchées. Pour chaque geste, sur le monde
// inventé : (1) la reprise partielle, comme en direct ; (2) une lecture entière, contexte neuf. Les deux BAU doivent être égaux.
// Avec --vergleich, la première lecture après le geste est elle aussi entière : c'est la durée d'avant, dans le même état de l'app.
//   node scripts/planspiel-direkt-1223/bau-gesten.mjs <CLES….tsv> [--wart 80] [--nur zusage,absage] [--vergleich]
import path from "node:path"; import { kernStarten, abstand } from "./kern-bank.mjs";
const karte = path.resolve(process.argv[2]), wahl = (n, s) => { const i = process.argv.indexOf("--" + n); return i < 0 ? s : process.argv[i + 1]; };
const AN = ["planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:wenn_eins_1222", "planspiel:wenn_eins_optionen_1222", "fix:ersatz_echte_personen_1222", "planspiel:baustelle_weg_1222"];
const k = await kernStarten({ karte, an: AN, wart: +wahl("wart", 0) }), D = "/src/modules/planspielFassung/direkt/";
const [{ laufen, alleTeile }, { kontextNeu }, { mitLeseFenster }, F, { queryClient }, { gleicherWert }, S] = await Promise.all([k.L(D + "lauf.js"), k.L(D + "kontext.js"), k.L(D + "leseFenster.js"), k.L("/src/lib/frische.js"), k.L("/src/data/queryClient.js"), k.L(D + "vergleich.js"), k.L("/src/lib/storage.js")]);
const zeit = {}, basis = k.K.jetzt; let n = 0, gelesen = [];
/** Les Teile, chronométrés avec la vraie horloge (celle du banc est figée) ; `gelesen` : les maisons vraiment relues, avant que le moteur ne garde les anciennes égales. */
const teile = (await alleTeile()).teile.filter((t) => ["quellen", "appstand", "bau"].includes(t.name)).map((t) => ({ ...t, async rechne(K, o) {
  const t0 = performance.now(), r = await t.rechne(K, o); zeit[t.name] = Math.round(performance.now() - t0); if (t.name === "bau") gelesen = Object.keys(r.BAU).filter((x) => !(o && o.alt && o.alt.BAU) || r.BAU[x] !== o.alt.BAU[x]); return r; } }));
/** Un passage ; `tabellen` : après un changement. L'app oublie ce qu'elle gardait de la clé, comme son canal temps réel le lui dit. */
const lauf = async (alt, tabellen) => {
  for (const t of tabellen || [null]) F.frischEreignis(t && t.includes("#") ? { key: t.split("#")[1] } : null); queryClient.clear();
  const K = kontextNeu({ sb: k.supabase, jetzt: basis + ++n, profil: "chefin", alt }), r0 = k.info.rufe, t0 = performance.now(); gelesen = []; for (const x in zeit) delete zeit[x];
  const r = await mitLeseFenster(k.supabase, () => laufen(K, teile, { tabellen, gleichzeitig: 3 })); 
  const schlecht = r.bericht.filter((e) => !["fertig", "behalten"].includes(e.zustand)); if (schlecht.length) console.log("  NICHT FERTIG", JSON.stringify(schlecht));
  return { K, ms: Math.round(performance.now() - t0), bau: zeit.bau || 0, zeit: { ...zeit }, gelesen, rufe: k.info.rufe - r0 };
};
const aendere = async (key, fn) => { const v = await S.sGet(key, null), neu = fn(structuredClone(v)); if (neu === undefined || gleicherWert(v, neu)) return false; await S.sSet(key, neu); return true; };
const erstes = (o, f) => { for (const [a, b] of Object.entries(o || {})) { const r = f(a, b); if (r) return r; } return null; };
const tt = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`, WOCHE = tt(k.K.montag) + "-";
/** Une réponse de la semaine affichée, retournée : [de, à]. */
const antwort = (von, zu) => (c) => (erstes(c, (w, e) => w.startsWith(WOCHE) && erstes(e && e.schichten, (_s, x) => (x && x.st === von ? ((x.st = zu), (x.ts = new Date(basis).toISOString()), true) : false))) ? c : undefined);
const inListe = (feld, f) => (o) => { const l = feld ? o && o[feld] : o; if (!Array.isArray(l) || !l.length) return undefined; f(l[0], l); return o; };
const GESTEN = {
  absage: ["state:conf2", antwort("bestaetigt", "abgelehnt")], zusage: ["state:conf2", antwort("abgelehnt", "bestaetigt")],
  durchfuehrung: ["state:durchfuehrung", (d) => (erstes(d, (w, e) => w.startsWith(WOCHE) && erstes(e && e.schichten, (_s, x) => (x && x.st === "durchgefuehrt" ? ((x.st = "nicht_durchgefuehrt"), true) : false))) ? d : undefined)],
  leistungsnachweis: ["state:ln", (l) => (erstes(l, (key, x) => (x && x.st && /\|\d+\|\d$/.test(key) ? ((x.st = x.st === "angenommen" ? "abgelehnt" : "angenommen"), true) : false)) ? l : undefined)],
  fahrzeug: ["state:fuhrpark", inListe("fahrzeuge", (f) => { f.status = f.status === "defekt" ? "aktiv" : "defekt"; })], tanken: ["state:fuelreq", inListe("anfragen", (a) => { a.status = a.status === "genehmigt" ? "abgelehnt" : "genehmigt"; })],
  unterkunft: ["state:unterkunft_zuordnungen", inListe("zuordnungen", (_, l) => { l.pop(); })], fahrgemeinschaft: ["state:fahrgemeinschaften", inListe("fahrgemeinschaften", (_, l) => { l.pop(); })],
  material: ["state:material", (m) => (erstes(m, (_, l) => Array.isArray(l) && l.length && l.pop()) ? m : undefined)], antrag: ["state:sonstige_antraege", inListe("antraege", (a) => { a.status = a.status === "genehmigt" ? "abgelehnt" : "genehmigt"; })],
  projekt: ["state:projekte", inListe(null, (p) => { p.name = `${p.name} neu`; })], nachtrag: ["state:nachtraege", inListe(null, (x) => { x.status = "genehmigt"; })],
  rechnung: ["state:rechnreg", inListe("rows", (r) => { r.status = "Bezahlt"; r.offen = 0; })], kosten: ["state:statistik", (s) => ({ ...(s || {}), eigeneKosten: [...((s && s.eigeneKosten) || []), { id: "bank-k1", titel: "Übung", kategorie: "sonstige", betrag: 7, datum: k.K.heute }] })],
  arbeitssumme: ["state:lohnkosten", (l) => ({ ...(l || {}), [k.K.heute.slice(0, 4)]: { "Musterstadt Gbf": 11 } })], abweichung: ["state:nichtkonformitaeten", (x) => (Array.isArray(x) ? inListe(null, (_, l) => { l.pop(); })(x) : erstes(x, (_, l) => Array.isArray(l) && l.length && l.pop()) ? x : undefined)],
  dokument: ["state:verwaltung", (v) => (Array.isArray(v && v.dokumente) && v.dokumente.length ? (v.dokumente.pop(), v) : undefined)], nachricht: ["state:msgs", (m) => (Array.isArray(m) ? [...m, { ...(m[0] || {}), id: "bank-m1", maId: "pa-ma-01", from: "ma", topic: "allgemein", ts: new Date(basis).toISOString(), text: "Übung" }] : undefined)],
  urlaub: ["state:antraege", (l) => (Array.isArray(l) && l[0] ? [...l, { ...l[0], id: "bank-u1" }] : undefined)],
  neuesBett: ["state:unterkunft_zuordnungen", (o) => { const l = Array.isArray(o) ? o : o && o.zuordnungen; if (!Array.isArray(l) || !l[0]) return undefined; l.push({ ...l[0], id: "bank-z1" }); return o; }],
  signal: ["state:notifv2", inListe(null, (_, l) => { l.pop(); })], name: ["app:stammdaten", (s) => { const m = s && s.mitarbeiter && s.mitarbeiter[7]; if (!m) return undefined; m.name = `${m.name} Neu`; return s; }],
};
const ohne = (p) => /\/ms$/.test(p) || /gelesenAm|quellenStand/.test(p), klar = (x) => JSON.parse(JSON.stringify(x)); const ALLES = process.argv.includes("--vergleich"); let rot = 0, alt = (await lauf(null, null)); console.log("erste Lesung", alt.ms, "ms, bau", alt.bau, "ms,", alt.rufe, "Anfragen"); const nur = wahl("nur", null);
{ const r = await lauf(alt.K, null); const d = abstand(klar(alt.K.BAU), klar(r.K.BAU), { ohne }); console.log("zweimal ganz gelesen:", d.length ? "UNGLEICH " + JSON.stringify(d) : "gleich", r.bau, "ms"); if (d.length) rot++; alt = r; }
for (const [name, [key, fn]] of Object.entries(GESTEN)) {
  if (nur && !nur.split(",").includes(name)) continue;
  let ging; try { ging = await aendere(key, fn); } catch (e) { console.log(name.padEnd(18), "Schreiben ging nicht:", String(e.message || e).slice(0, 120)); continue; } if (!ging) { console.log(name.padEnd(18), "nicht spielbar in dieser Welt"); continue; }
  const teil = await lauf(ALLES ? null : alt.K, ["app_state#" + key]), davor = alt.K.BAU, neu = teil.K.BAU;
  const ganz = await lauf(null, null), d = abstand(klar(ganz.K.BAU), klar(neu), { ohne, max: 400 }), wirk = new Set(abstand(klar(davor), klar(ganz.K.BAU), { ohne, max: 4000 }).map(([p]) => p.split("/").slice(1, p.startsWith("/profil/") ? 3 : 2).join("/")));
  if (d.length) rot++;
  console.log(name.padEnd(18), d.length ? "UNGLEICH " + JSON.stringify([...new Set(d.map(([p]) => p.split("/").slice(1, 6).join("/")))].slice(0, 8)) : "gleich", `· gelesen ${teil.gelesen.length}/34, geändert ${wirk.size} · bau ${teil.bau} statt ${ganz.bau} ms · Durchgang ${teil.ms} statt ${ganz.ms} ms · Anfragen ${teil.rufe} statt ${ganz.rufe} · ${JSON.stringify(teil.zeit)}`);
  alt = ganz;
}
console.log(rot ? `${rot} UNGLEICH` : "alles gleich"); await k.zu(); process.exit(rot ? 1 : 0);
