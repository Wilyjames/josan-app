// ============================================================
//  DER ZWILLING ALS LEITSTAND (Schlüssel zwilling:leitstand_1226, 26.12.2026) — PUR : kein Bildschirm, kein Netz, keine Datenbank.
//  Auftrag : reprise/plan-1217, compte4/reprise-1224/ZWILLING-LEITSTAND-1226.md, Teile A (die Lage in einem Satz), B (« Jetzt entscheiden »), E (ein Panel, eine Form).
//  Die App und die Stadt rufen dieselben Funktionen (direkt/kern/eingang.js → seite/kern/kern.js) : eine Zahl, eine Quelle. Kein Satz steht hier fertig da, jeder entsteht aus gelesenen Werten.
//  Zeiten sind Minuten wie im Rechenkern (v2/kern/zeit.js), Stunden sind Minuten Arbeit.
// ============================================================
import { berlinTeile, plusTage } from "../../v2/kern/zeit.js";

const L = (x) => (Array.isArray(x) ? x : []), da = (x) => typeof x === "number" && Number.isFinite(x);
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
export const mehrzahl = (n, eins, viele) => `${n.toLocaleString("de-DE")} ${n === 1 ? eins : viele}`;
export const stdWort = (min) => (Math.round(min / 6) / 10).toLocaleString("de-DE") + " Std.";
export const uhrWort = (um) => berlinTeile(um).uhr;

/** Der Tag eines Zeitpunkts, von heute aus gesehen : heute · morgen · gestern · Mo 28.12. */
export function tagWort(um, jetzt) {
  const t = berlinTeile(um).tag, h = berlinTeile(jetzt).tag;
  if (t === h) return "heute"; if (t === plusTage(h, 1)) return "morgen"; if (t === plusTage(h, -1)) return "gestern";
  return `${WT[new Date(t + "T12:00:00Z").getUTCDay()]} ${t.slice(8)}.${t.slice(5, 7)}.`;
}
/** Ein Zeitpunkt mit Uhrzeit ; 23:59 heißt im Plan „der ganze Tag“ und steht deshalb ohne Uhrzeit */
const punktWort = (um, jetzt) => `${tagWort(um, jetzt)}${uhrWort(um) === "23:59" ? "" : `, ${uhrWort(um)} Uhr`}`;
/** Wie lange noch, nur solange es hilft (bis zwölf Stunden) : „27 Min.“ · „1 Std. 5 Min.“ · „8 Std.“ */
export function nochWort(min) {
  const m = Math.round(min); if (!(m > 0) || m > 720) return "";
  if (m < 60) return `${m} Min.`; const h = Math.floor(m / 60), r = m % 60; return h < 3 && r ? `${h} Std. ${r} Min.` : `${Math.round(m / 60)} Std.`;
}
/** Ein Beginn : „in 27 Min.“ · „heute um 22:00 Uhr, in 8 Std.“ · „morgen um 06:00 Uhr“ */
export function beginnWort(um, jetzt) {
  if (uhrWort(um) === "23:59") return tagWort(um, jetzt); const noch = nochWort(um - jetzt); if (noch && um - jetzt < 60) return `in ${noch}`;
  return `${tagWort(um, jetzt)} um ${uhrWort(um)} Uhr${noch ? `, in ${noch}` : ""}`;
}

/* ---------- A · Die Lage in einem Satz ---------- */
/**
 * @param o.gelesen    false : der Wochenplan ist nicht gelesen. Dann steht das da, nie „alles läuft“.
 * @param o.teil       true : ein Teil der Daten fehlt (Fälle, Unterkunft …). Dann heißt jede Zahl „mindestens“.
 * @param o.gefahr     [{ von, bis, min }] die Schichten in Gefahr ab jetzt, dieselbe Liste wie überall (KLAR.gefahr)
 * @param o.wartet     [{ von, bis, min }] besetzt, die Zusage fehlt noch
 * @param o.eigene     { n, was, frist, liste } nur für ein Profil, das nicht leitet : was es selbst entscheiden kann. undefined : das Profil leitet.
 * @param o.betrieb    false : dieses Profil sieht den Betrieb nicht (Mitarbeiter). Dann steht darüber auch kein Satz.
 * @param o.naechster  { was, um } der nächste Punkt, wenn nichts in Gefahr ist
 * @param o.ueberfaellig { n, was } was im Betrieb überfällig ist, die erste Sache mit Namen: Dann heißt es nicht „Alles läuft“
 * @returns { ton: 'rot'|'gelb'|'gut'|'frage', kopf, folge, n, min, laufen, erste }
 */
const satzEnde = (s) => String(s).replace(/([^.!?])$/, "$1.");
export function lageSatz({ gelesen = true, teil = false, gefahr = [], wartet = [], eigene, betrieb: zeigtBetrieb = true, naechster = null, ueberfaellig = null, jetzt }) {
  const g = L(gefahr).filter((s) => da(s.von) && (!da(s.bis) || s.bis > jetzt)).sort((a, b) => a.von - b.von), n = g.length, min = g.reduce((m, s) => m + (s.min || 0), 0);
  const laufen = g.filter((s) => s.von <= jetzt).length, erste = g.find((s) => s.von > jetzt) || null, mind = teil ? "Mindestens " : "";
  const rot = `${mind}${mehrzahl(n, "Schicht", "Schichten")} in Gefahr`, gemein = { n, min, laufen, erste: erste ? erste.von : null };
  if (!gelesen) return { ton: "frage", kopf: "Die Lage ist nicht gelesen", folge: "Der Wochenplan fehlt. Ob eine Schicht in Gefahr ist, ist deshalb nicht bekannt.", ...gemein };
  if (eigene) {
    const f0 = eigene.frist && !/^keine /.test(eigene.frist) && !(/überfällig/.test(eigene.was || "") && /überfällig/.test(eigene.frist)) ? eigene.frist : "", betrieb = !zeigtBetrieb ? "" : n ? `Im Betrieb ${n === 1 ? "ist" : "sind"} ${teil ? "mindestens " : ""}${mehrzahl(n, "Schicht", "Schichten")} in Gefahr.` : teil ? "" : "Im Betrieb ist keine Schicht in Gefahr.";
    if (eigene.n > 0) return { ton: n && zeigtBetrieb ? "rot" : "gelb", kopf: eigene.n === 1 ? "1 Entscheidung wartet auf dich" : `${eigene.n.toLocaleString("de-DE")} Entscheidungen warten auf dich`, folge: [eigene.was ? satzEnde(`Zuerst: ${eigene.was}${f0 ? `, ${f0}` : ""}`) : "", betrieb].filter(Boolean).join(" "), ...gemein };
    // Sein Profil hat eine eigene Liste (QM, Unterkunft): Dann heißt es nicht „Kein Fall“, sondern was im Betrieb gilt, und wo seine Sachen stehen
    if (eigene.liste && zeigtBetrieb && !teil) return { ton: n ? "rot" : "gut", kopf: n ? rot : "Keine Schicht ist in Gefahr", folge: "Was bei dir ansteht, steht in deiner Liste.", ...gemein };
    return { ton: teil ? "frage" : "gut", kopf: teil ? "Für dich ist nichts gemeldet" : "Kein Fall wartet auf dich", folge: betrieb || (teil ? "Ein Teil der Daten ist nicht gelesen." : "Wartet etwas auf dich, steht es hier."), ...gemein };
  }
  if (n) {
    const anfang = laufen === n ? (n === 1 ? `Sie läuft schon, noch bis ${uhrWort(g[0].bis)} Uhr.` : "Sie laufen alle schon.") : laufen ? `${laufen} ${laufen === 1 ? "läuft" : "laufen"} schon. Die nächste beginnt ${beginnWort(erste.von, jetzt)}` : `${n === 1 ? "Sie" : "Die erste"} beginnt ${beginnWort(erste.von, jetzt)}`;
    return { ton: "rot", kopf: rot, folge: /\.$/.test(anfang) ? anfang : anfang + ".", ...gemein };
  }
  if (teil) return { ton: "frage", kopf: "Im Wochenplan ist nichts in Gefahr", folge: "Ein Teil der Daten ist nicht gelesen. Es kann mehr sein.", ...gemein };
  const w = L(wartet).filter((s) => s.von > jetzt).sort((a, b) => a.von - b.von);
  // Überfälliges und „Alles läuft“ passen nicht zusammen: Dann laufen nur die Schichten (Chef-Bild, 26.12.2026)
  const spaet = ueberfaellig && ueberfaellig.n > 0 ? ueberfaellig : null;
  if (spaet) return { ton: "gelb", kopf: "Die Schichten laufen", folge: [spaet.n === 1 && spaet.was ? satzEnde(`Überfällig: ${spaet.was}`) : `${spaet.n.toLocaleString("de-DE")} ${spaet.n === 1 ? "Sache ist" : "Sachen sind"} überfällig${spaet.was ? `, zuerst: ${spaet.was}` : ""}.`, w.length ? `Bei ${mehrzahl(w.length, "Schicht", "Schichten")} fehlt noch eine Zusage.` : ""].filter(Boolean).join(" "), ...gemein };
  if (w.length) return { ton: "gelb", kopf: "Alles läuft", folge: `Bei ${mehrzahl(w.length, "Schicht", "Schichten")} fehlt noch eine Zusage. ${w.length === 1 ? "Sie" : "Die erste"} beginnt ${beginnWort(w[0].von, jetzt)}`.replace(/([^.])$/, "$1."), ...gemein };
  return { ton: "gut", kopf: "Alles läuft", folge: naechster && naechster.was ? `Nächster Punkt: ${naechster.was}${da(naechster.um) && naechster.um > jetzt ? `, ${beginnWort(naechster.um, jetzt)}` : ""}`.replace(/([^.])$/, "$1.") : "Diese Woche ist nichts offen.", ...gemein };
}

/* ---------- B · Jetzt entscheiden ---------- */
/** Bis wann zu entscheiden ist.
 *  @param o.um  letzter Zeitpunkt, an dem die Entscheidung noch wirkt (Abfahrt des Ersatzes, sonst Beginn, sonst Frist) · o.von/o.bis  die nächste Schicht · o.ueber  ihr Ablauf ist überfällig seit
 *  @returns { wort, eilt } */
export function fristWort({ um = null, von = null, bis = null, ueber = null, jetzt }) {
  if (da(um) && um > jetzt) { const noch = uhrWort(um) === "23:59" ? "" : nochWort(um - jetzt); return { wort: `bis ${punktWort(um, jetzt)}${noch ? `, noch ${noch}` : ""}`, eilt: um - jetzt <= 720 }; }
  if (da(von) && von <= jetzt && da(bis) && bis > jetzt) return { wort: `sofort, Ende um ${uhrWort(bis)} Uhr`, eilt: true };
  if (da(um)) return { wort: "sofort", eilt: true };
  if (da(ueber)) return { wort: `überfällig seit ${tagWort(ueber, jetzt) === "heute" ? `heute, ${uhrWort(ueber)} Uhr` : tagWort(ueber, jetzt)}`, eilt: true };
  return { wort: "keine Frist eingetragen", eilt: false };
}
/** Was die Entscheidung NETTO bringt : Fahrt, Ruhezeit, Qualifikation und Ankunft sind schon abgezogen.
 *  @param o.offen   { schichten, min } was auf dem Spiel steht
 *  @param o.rettet  null : wird noch gerechnet oder ist nicht zu rechnen · { schichten, min, wartet, weg, zusage, verliert, eur, eurTeil }
 *  @param o.rechnet true : die Rechnung läuft
 *  @param o.sonst   der Satz des Falls, wenn keine Stunden daran hängen
 *  @returns { stand: 'rettet'|'nichts'|'rechnet'|'folge', wort, dazu: [Text] } */
export function wirkungWort({ offen = null, rettet = null, rechnet = false, sonst = "" }) {
  const spiel = offen && offen.min ? `${stdWort(offen.min)} in ${mehrzahl(offen.schichten, "Schicht", "Schichten")}` : "";
  if (rettet && rettet.min > 0) {
    const dazu = [];
    if (rettet.weg) dazu.push(`${rettet.weg === 1 ? "1 Schicht ist" : `${rettet.weg} Schichten sind`} nicht mehr zu erreichen`);
    if (rettet.verliert) dazu.push(`dafür fehlen anderswo ${stdWort(rettet.verliert)}`);
    if (rettet.eurTeil && !rettet.eur && da(rettet.eur)) dazu.push("Mehrkosten: Der Preis fehlt noch"); else if (da(rettet.eur)) dazu.push(`Mehrkosten ${rettet.eurTeil ? "mindestens " : ""}${rettet.eur.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`);
    return { stand: "rettet", wort: `${rettet.wartet ? "bis zu " : ""}${stdWort(rettet.min)} in ${mehrzahl(rettet.schichten, "Schicht", "Schichten")} zu retten`, dazu };
  }
  if (rettet) return { stand: "nichts", wort: spiel ? `${spiel} in Gefahr` : sonst, dazu: [rettet.weg ? "Kein Ersatz ist noch rechtzeitig da" : "Bisher kein Ersatz gefunden"] };
  if (rechnet) return { stand: "rechnet", wort: spiel ? `${spiel} in Gefahr` : sonst, dazu: ["Was davon zu retten ist, wird gerechnet"] };
  return { stand: "folge", wort: sonst || (spiel ? `${spiel} in Gefahr` : "Folge nicht eingetragen"), dazu: sonst && spiel && !sonst.includes("Std.") ? [`${spiel} hängen daran`] : [] };
}
/** Höchstens drei Sachen, nach Frist, Wirkung und ob man etwas tun kann. Wer nicht leitet, sieht zuerst, was er selbst entscheidet.
 *  Eine Sache mit einem Ja geht heraus, die nächste rückt auf. Solange unter den Dringendsten noch gerechnet wird, gilt, was auf dem Spiel steht : So springt keine Karte unter dem Finger.
 *  Was in der nächsten Stunde entschieden sein muss und noch etwas rettet, geht in seiner Stufe vor : Danach ist die Wirkung weg.
 *  @param liste  [{ id, stufe 0–3, art 0–2, heute, frist, offen, rettet, kann, mein, entschieden }]
 *  @returns { jetzt: [..max], weitere: n, davonHeute: n, alle: [ganze Ordnung] } */
export function entscheiden(liste, { leitet = true, max = 3, jetzt = null } = {}) {
  const l = L(liste).filter((x) => x && !x.entschieden), rechnet = l.some((x) => x.stufe <= 1 && x.rechnet);
  const wert = (x) => (!rechnet && x.rettet ? x.rettet.min : (x.offen || {}).min || 0), zahl = (b) => (b ? 0 : 1), fr = (x) => (da(x.frist) ? x.frist : 1e12), eile = (x) => zahl(!rechnet && da(jetzt) && x.rettet && x.rettet.min > 0 && fr(x) <= jetzt + 60);
  const alle = l.map((x, i) => ({ x, i })).sort((a, b) => (leitet ? 0 : zahl(a.x.mein) - zahl(b.x.mein)) || a.x.stufe - b.x.stufe || a.x.art - b.x.art || (a.x.stufe < 2 ? zahl(a.x.heute) - zahl(b.x.heute) : 0) || eile(a.x) - eile(b.x) || wert(b.x) - wert(a.x) || (b.x.kann || 0) - (a.x.kann || 0) || fr(a.x) - fr(b.x) || a.i - b.i).map((q) => q.x);
  const rest = alle.slice(max); return { jetzt: alle.slice(0, max), weitere: rest.length, davonHeute: rest.filter((x) => x.stufe === 0 || (x.stufe === 1 && x.heute)).length, alle };
}

/* ---------- E · Ein Panel, eine Form ---------- */
/** Die Reihenfolge gilt für jede Sache : Fall, Schicht, Fahrzeug, Haus. */
export const PANEL = [["los", "Was ist los"], ["warum", "Warum"], ["ohne", "Ohne Entscheidung"], ["wer", "Wer ist dran"], ["wege", "Möglichkeiten"]];
const kern = (t) => String(t || "").replace(/<[^>]*>/g, " ").toLowerCase().replace(/[^a-zäöüß0-9]+/g, " ").trim();
const saetzeVon = (t) => { const aus = []; let ab = 0; const s = String(t || ""); for (let i = s.indexOf(" "); i >= 0; i = s.indexOf(" ", i + 1)) if (/[a-zäöüß)“]{2}[.!?]$/.test(s.slice(Math.max(0, i - 4), i)) && !/(?:Std|Min|Nr|ca)\.$/.test(s.slice(0, i)) && /^[A-ZÄÖÜ„]/.test(s.slice(i + 1))) { aus.push(s.slice(ab, i)); ab = i + 1; } aus.push(s.slice(ab)); return aus.map((x) => x.trim()).filter(Boolean); };
/** Kein Satz zweimal : Was ein früherer Teil schon sagt, fällt im späteren weg. Zahlen und Namen bleiben, wie sie sind. */
export function panelTeile(teile) {
  const gesagt = [], aus = {};
  for (const [k] of PANEL) { if (k === "wege") { aus[k] = teile[k]; continue; } const l = saetzeVon(teile[k]).filter((s) => { const q = kern(s); if (!q || gesagt.some((g) => g === q || (q.length > 14 && g.includes(q)))) return false; gesagt.push(q); return true; }); aus[k] = l.join(" "); }
  return aus;
}
/** Was ohne Entscheidung passiert, mit Uhrzeit.  @param o.offen { schichten, min } · o.von/o.bis die nächste Schicht · o.sonst der Satz des Falls */
export function ohneWort({ offen = null, von = null, bis = null, sonst = "", jetzt }) {
  if (!offen || !offen.schichten || !offen.min || !da(von)) return sonst;
  const n = offen.schichten, std = stdWort(offen.min), punkt = (s) => s.replace(/([^.])$/, "$1.");
  if (von <= jetzt) return `${punkt(`${n === 1 ? "Die Schicht fällt" : `${n} Schichten fallen`} aus, ${std}`)} ${n === 1 ? "Sie" : "Die erste"} läuft schon${da(bis) ? ` und endet um ${uhrWort(bis)} Uhr` : ""}.`;
  return punkt(`Ab ${tagWort(von, jetzt)}, ${uhrWort(von)} Uhr, ${n === 1 ? "fällt die Schicht" : `fallen ${n} Schichten`} aus, ${std}`);
}
