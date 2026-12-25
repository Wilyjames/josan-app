// ============================================================
//  JOSAN · L'OUTILLAGE DES LECTEURS DE QUESTIONS (S1-FRAGEN, 23.12.2026). PUR, aucune lecture de réseau.
//  Un lecteur = { titel, quelle, ansicht, braucht, gern, leser(x) } :
//    quelle   d'où vient la réponse, en clair ; ansicht  la vue du menu qui porte le DROIT (null = pour soi-même) ;
//    braucht  les sources sans lesquelles il n'y a pas de réponse (« nicht gelesen ») ; gern : celles qui la complètent.
//  x = { f (la question comprise), welt, kontext, drole, q (sources lues), weeks, sd, leute, jetzt, heute }.
//  La réponse : satz(kopf, zeilen, { ziel, grenze, max }) — la tête RÉPOND, les lignes prouvent.
// ============================================================
import { isoDay, dayDate, berlinTag, berlinTagPlus } from "../../../dates.js";
import { weekEinsaetze, geplanteSchicht } from "../../../woche.js";
import { gleicherName } from "../../../format.js";
import { antwort, zahlWort } from "../vertrag.js";
import { offenePosten as offenePostenPlan } from "../../../../modules/einsatzsteuerung/wochePruefen.js";
import { schichtenOhneFunktion } from "../../../planung/wochenVorschlag.js";
import { funktionsLabel as fnLabel } from "../../../funktionen.js";
import { DROLE_LABEL } from "../../../roles.js";

export { zahlWort };
export const txt = (s) => String(s == null ? "" : s).trim();
export const liste = (l) => (Array.isArray(l) ? l.filter(Boolean) : []);
export const lebt = (o) => !!o && !o.deletedAt && !o.geloescht;
const WT = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const MONAT = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
/** AAAA-MM-JJ → TT.MM.JJJJ ; ce qui n'est pas une date reste vide. */
export const datum = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
export const tagWort = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(iso)); return m ? `${WT[(new Date(+m[1], +m[2] - 1, +m[3], 12).getDay() + 6) % 7]}, ${datum(iso)}` : ""; };
export const monatWort = (mk) => { const m = /^(\d{4})-(\d{2})/.exec(txt(mk)); return m ? `${MONAT[+m[2] - 1]} ${m[1]}` : ""; };
export const spanne = (von, bis) => { const a = datum(von), b = datum(bis || von); return a && b && a !== b ? `${a} bis ${b}` : a; };
export const wocheWort = (w) => `KW ${w.kw} (${datum(w.montag)} bis ${datum(w.sonntag)})`;
export const plusTage = (iso, n) => berlinTagPlus(iso, n);
/** Un instant → « 18.12.2026, 14:05 Uhr » (heure de Berlin). */
export const zeitpunkt = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) + " Uhr"; };
export const tagVon = (instant) => { const d = new Date(instant); return isNaN(d) ? "" : berlinTag(d); };
export const zahl = (n, stellen = 0) => Number(n).toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
export { euro } from "../../../format.js";
export const stunden = (min) => `${zahl(min / 60, Number.isInteger(min / 60) ? 0 : 1)} h`;
export const satz = antwort;
/** Une personne dite deux fois se compte une fois. */
/** Wer an der Spitze einer sortierten Liste steht, auch zu mehreren : bei Gleichstand nur einen zu nennen wäre falsch (Z0, 25.12.). */
export const spitze = (l, wert, name) => { const v = l.filter((e) => wert(e) === wert(l[0])).map(name); return { n: v.length, wort: v.length > 3 ? `${v.length} zugleich (${v.slice(0, 3).join(", ")} und ${v.length - 3} weitere)` : v.length > 1 ? `${v.slice(0, -1).join(", ")} und ${v[v.length - 1]}` : v[0] || "" }; };
export const einmal = (l) => [...new Set(l.map(txt).filter(Boolean))];
export const zaehlen = (l, von) => { const m = new Map(); for (const x of l) { const k = von(x); if (k) m.set(k, (m.get(k) || 0) + 1); } return [...m].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]))); };

/** La période de la question : le jour dit, sinon la semaine ou le mois dit, sinon `sonst` (« tag », « woche », « monat »). */
export function zeitraum(f, sonst = "woche") {
  const z = f.zeit, art = z.genannt || sonst; if (!z.genannt && z.jahrSpanne) return { art: "jahr", ...z.jahrSpanne }; if (art === "spanne") return { art, ...z.spanne };
  if (art === "tag") { const t = z.tag || z.heute; return { art, von: t, bis: t, wort: tagWort(t) }; }
  if (art === "monat") { const [j, m] = z.monat.split("-").map(Number), n = new Date(j, m, 0, 12).getDate(); return { art, von: `${z.monat}-01`, bis: `${z.monat}-${n}`, wort: monatWort(z.monat) }; }
  return { art: "woche", von: z.woche.montag, bis: z.woche.sonntag, wort: wocheWort(z.woche) };
}
/** Eine Frage nach EINEM Tag : der genannte, bei einer Spanne ihr erster Tag (heute, wenn sie schon läuft) ; null = kein Tag genannt. */
export const einTag = (x) => { const z = x.f.zeit; return z.genannt === "tag" ? z.tag : z.genannt === "spanne" ? (z.spanne.von <= x.heute && z.spanne.bis >= x.heute ? x.heute : z.spanne.von) : null; };
export const inZeit = (iso, z) => { const t = txt(iso).slice(0, 10); return !!t && t >= z.von && t <= z.bis && (!z.nur || z.nur.includes(t)); };
/** Deux intervalles se touchent (dates AAAA-MM-JJ). */
export const beruehrt = (von, bis, z) => { const a = txt(von).slice(0, 10), b = txt(bis || von).slice(0, 10); return !!a && a <= z.bis && b >= z.von; };

/** Les semaines du plan touchées par la période, et celles qui manquent au chargement. */
/** Der Montag einer Woche als Tag : in der App ist er ein Datum, kein Text (« Mindestens 58 Schichten, 1 Woche fehlt » bei ganzer Woche, 24.12.). */
export const montagVon = (w) => isoDay(dayDate(w.monday, 0));
export function wochenIn(x, z) {
  return x.weeks.filter((w) => w && w.monday && isoDay(dayDate(w.monday, 0)) <= z.bis && isoDay(dayDate(w.monday, 6)) >= z.von);
}
/** Les semaines d'une période, avec `rand` jours de chaque côté : ce qui se lit hors de la période ne se calcule pas. */
export const wochenUm = (x, von, bis, rand = 7) => wochenIn(x, { von: plusTage(von, -rand), bis: plusTage(bis, rand) });
/** Par Baustelle, seulement SES Kästen (les places restent, les autres sont vides) : une question sur toutes les Baustellen lit chaque Kasten une fois, pas une fois par Baustelle.
 *  `schluesselDer(weeks)` rend les clés de Baustelle de semaines (baustellenAusWochen) : la même règle que l'Audit-Mappe. */
export function wochenJeBaustelle(weeks, schluesselDer) {
  const je = new Map();
  for (const w of liste(weeks)) {
    if (!w || !Array.isArray(w.blocks)) continue;
    const hier = new Map();
    w.blocks.forEach((b, i) => { if (b) for (const k of schluesselDer([{ ...w, blocks: [b] }])) { if (!hier.has(k)) hier.set(k, new Set()); hier.get(k).add(i); } });
    for (const [k, nur] of hier) { if (!je.has(k)) je.set(k, []); je.get(k).push({ ...w, blocks: w.blocks.map((b, i) => (nur.has(i) ? b : null)) }); }
  }
  return (k) => je.get(k) || [];
}
/** Les Schichten planifiées de la période (la règle de la Lage : geplanteSchicht), chacune avec son jour `iso`. */
export function schichtenIn(x, z, { alle = false } = {}) {
  return wochenIn(x, z).flatMap((w) => weekEinsaetze(w).filter((e) => e && txt(e.name) && (alle || geplanteSchicht(e)))
    .map((e) => ({ ...e, iso: isoDay(dayDate(w.monday, e.tag)), week: w }))).filter((e) => inZeit(e.iso, z));
}
/** « wartet seit 3 Tagen » (jours de Berlin) ; aujourd'hui : « seit heute » ; date illisible : rien. */
export const wartetSeit = (x, instant) => { const t = tagVon(instant); if (!t || t > x.heute) return ""; const n = Math.round((Date.parse(x.heute) - Date.parse(t)) / 864e5); return n ? `wartet seit ${zahlWort(n, "Tag", "Tagen")}` : "wartet seit heute"; };
/** La prochaine Schicht de cette personne à partir d'aujourd'hui, ou null. Elle dit pourquoi un manque presse. */
export const naechsteSchicht = (x, name, maId) => { const l = (x.kommend ||= schichtenIn(x, { von: x.heute, bis: plusTage(x.heute, 28) }).sort((a, b) => a.iso.localeCompare(b.iso))); return l.find((e) => (txt(maId) && txt(e.maId) ? txt(e.maId) === txt(maId) : gleicherName(e.name, name))) || null; };
/** La même période juste avant, seulement si TOUTES ses semaines sont chargées : sinon null, et rien n'est comparé. */
export function zeitraumDavor(x, z) {
  let d = null;
  if (z.art === "woche") d = { von: plusTage(z.von, -7), bis: plusTage(z.bis, -7), wort: "in der Woche davor" };
  if (z.art === "monat") { const [j, m] = z.von.split("-").map(Number), n = new Date(j, m - 1, 0, 12), k = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}`; d = { von: `${k}-01`, bis: `${k}-${n.getDate()}`, wort: `im ${monatWort(k)}` }; }
  if (!d) return null;
  const da = new Set(wochenIn(x, d).map((w) => isoDay(dayDate(w.monday, 0)))); if (!da.size) return null;
  for (const m of [...da].sort().slice(0, 1)) if (m > d.von) return null;
  for (let t = [...da].sort()[0]; t <= d.bis; t = plusTage(t, 7)) if (!da.has(t)) return null;
  return d;
}
/** « , 12 mehr als in der Woche davor » ; rien sans période d'avant. */
export const bewegung = (d, jetzt, alt, wort = (n) => zahl(n)) => (!d ? "" : jetzt === alt ? `, gleich viel wie ${d.wort}` : `, ${wort(Math.abs(jetzt - alt))} ${jetzt > alt ? "mehr" : "weniger"} als ${d.wort}`);
export const istOrt = (x, name) => !x.f.baustelle || txt(name).toLowerCase() === x.f.baustelle.toLowerCase();
export const istPerson = (x, name, maId) => {
  if (!x.f.person) return true;
  if (txt(maId)) { const m = x.leute.find((p) => txt(p.id) === txt(maId)); if (m) return gleicherName(m.name, x.f.person); }
  return gleicherName(txt(name), x.f.person);
};
export const nameVon = (x, maId, sonst = "") => txt((x.leute.find((m) => txt(m.id) === txt(maId)) || {}).name) || txt(sonst) || "nicht mehr in den Stammdaten";
export const aktive = (x) => x.leute.filter((m) => m.aktiv !== false && !m.archiviert && !m.ausgetreten);
export const uhr = (e) => (e.von && e.bis ? `${e.von}–${e.bis}` : txt(e.uhrzeit));
/** La question a besoin d'une case que la phrase n'a pas : on la nomme, on ne devine pas. */
export const rueckfrage = (kopf, namen = []) => ({ gemessen: true, rueckfrage: true, kopf, zeilen: namen.slice(0, 8).map((n) => ({ text: n })) });
/** La source répond « refusé » ou « éteint » : la réponse le dit, jamais zéro. */
export const nichtGelesen = (titel, warum = "", ziel = null) => ({ gemessen: false, kopf: `${titel}: nicht gelesen.`, zeilen: [], grenze: warum || "Diese Angabe konnte gerade nicht gelesen werden. Das ist keine Null.", ...(ziel ? { ziel } : {}) });
/** Gelesen, aber leer (N1, 24.12) : was fehlt und wo man es einträgt. Nie « nicht gelesen », nie eine Null. */
export const leerImFeld = (kopf, ziel = null, zeilen = []) => ({ gemessen: true, leer: true, kopf, zeilen, ...(ziel ? { ziel, grenze: "Eintragen kann es, wer diesen Bereich bearbeiten darf." } : {}) });
/** Für diese Zeit steht keine Woche im Plan : ist sie gefallen, « nicht gelesen » (Josan holt sie selbst nach) ; ist der Plan gelesen, gibt es sie noch nicht. */
export const ohnePlan = (x, titel, z = null, ziel = null) => { const U = x.welt && x.welt.ungelesen; return U && (U.fehlt("plan", z) || (!z && /Wochen/.test(U.teil("plan")))) ? nichtGelesen(titel, "Der Wochenplan ist gerade nicht geladen.", ziel) : leerImFeldOhneOrt(z && z.von && z.wort ? `${z.wort}: Dafür gibt es noch keinen Wochenplan.` : "Für diese Zeit gibt es noch keinen Wochenplan.", ziel); };
const leerImFeldOhneOrt = (kopf, ziel) => ({ gemessen: true, leer: true, kopf, zeilen: [], ...(ziel ? { ziel } : {}) });
/** Ce profil ne voit pas (ou pas tout) : la réponse le dit et nomme qui le voit, jamais « nichts ». */
export const siehtNicht = (was, grenze, ziel = null) => ({ gemessen: false, recht: true, kopf: `${was} siehst du mit deinem Profil nicht vollständig.`, zeilen: [], grenze, ...(ziel ? { ziel } : {}) });

/** Qui peut voir ce que ce profil ne voit pas : d'abord le métier du sujet, puis l'Einsatzleitung et la direction ; deux noms au plus, jamais « master ». Aucun droit n'est changé, il est seulement nommé. */
const FACH = { plan: "einsatzleiter", pers: "verwaltung", ln: "lnb", lohn: "lohn", mat: "material", fz: "fuhrpark", fuel: "kraftstoff", unt: "unterkunft", fg: "fahrgemeinschaft", wi: "statistiker", pro: "projektmanager", qm: "qm" };
const DANN = ["einsatzleiter", "chefin", "teamleiter", "qm"];
export function sehenKann(profile, eigenes = null, id = "") {
  const fach = FACH[String(id).split("-")[0]], rang = (p) => (p === fach ? -1 : DANN.includes(p) ? DANN.indexOf(p) : DANN.length);
  const l = einmal(liste(profile)).filter((p) => p && p !== "master" && p !== "mitarbeiter" && p !== eigenes).sort((a, b) => rang(a) - rang(b) || a.localeCompare(b));
  const n = l.map((p) => DROLE_LABEL[p] || p).slice(0, 2); return n.length ? `Sehen ${n.length > 1 ? "können" : "kann"} es: ${n.join(" oder ")}.` : "Frag die Geschäftsführung.";
}

/**
 *  24.12.2026 · LES POSTES OUVERTS POUR JOSAN : ceux du Wochenplan (une fonction posée sans personne, wochePruefen.js) PLUS les
 *  Schichten sans personne ET sans fonction (lib/planung/wochenVorschlag.js#schichtenOhneFunktion). Sans elles, Josan disait
 *  « Alle geplanten Posten sind besetzt » et « 100 Prozent besetzt » à côté de Schichten vides. Une telle Schicht compte un poste.
 */
export const offenePostenMit = (w) => [...(offenePostenPlan(w) || []), ...schichtenOhneFunktion(w).map((p) => ({ block: p.bi, baustelle: p.baustelle, iso: p.datum, tag: p.d, uhrzeit: p.uhrzeit, funktionen: [], offen: [{ code: "", anzahl: 1 }], ohneFunktion: true }))];
/** « Der Zwilling löst » (lib/zwilling/loesen/vertrag.js, DING) : la chose du moteur derrière une ligne, jamais montrée. Sans identifiant : rien, la ligne n'a pas de geste du registre. `grund` : pourquoi la ligne est là, le registre n'offre alors que ce qui y répond. */
export const ding = (id, name = "", wer = null, grund = "") => (id ? { ding: { id, ...(name ? { name } : {}), ...(wer && wer.id ? { leute: [txt(wer.id)] } : {}), ...(wer && wer.name ? { namen: [txt(wer.name)] } : {}), ...(grund ? { grund } : {}) } } : {});
/** Un jour d'une case du Wochenplan : « schicht:<Montag>:<Kasten>-<Tag> » (ou « ln: »). */
export const tagDing = (art, iso, bi) => { if (!/^\d{4}-\d\d-\d\d$/.test(iso || "") || !Number.isInteger(bi)) return ""; const d = (new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7; return `${art}:${plusTage(iso, -d)}:${bi}-${d}`; };
/** « 2 × Sicherungsposten ohne Person » ou « niemand eingeteilt, Funktion fehlt ». */
export const offenWort = (p) => (p && p.ohneFunktion ? "niemand eingeteilt, Funktion fehlt" : `${(p.offen || []).map((o) => `${o.anzahl} × ${fnLabel(o.code)}`).join(", ")} ohne Person`);

