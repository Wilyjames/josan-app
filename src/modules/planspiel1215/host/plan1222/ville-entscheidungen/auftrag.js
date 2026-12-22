// ============================================================
//  PLANSPIEL 1222 · K10 — « EINEN AUFTRAG ANNEHMEN » (concept V2 1.2, 7.4, 7.6, 7.7).
//  Entrée : période, équipe demandée, jours d'affilée, véhicule, logement, date de réponse du client.
//  Sortie : ce qui est faisable EN PLUS de la semaine lue, ce qui manque, la date de réponse et les conditions de l'offre.
//  Moteur : v2/szenario/neueBaustelle.js#neueBaustellePruefen (les services déjà promis sont recalculés avec), sur une copie.
//  PUR : la semaine et l'heure sont données ; rien n'est réservé.
// ============================================================
import { neueBaustellePruefen } from "../../../../v2/szenario/neueBaustelle.js";
import { gesamtPruefen } from "../../../../v2/szenario/gesamt.js";
import { letzterMoment } from "../../../../v2/resilienz/letzterMoment.js";
import { schichtSegment, berlinMinuten, plusTage, tagVon } from "../../../../v2/kern/index.js";
import { funktionText, mitJahr } from "../../../../v2/ansicht/szenarienEcht/modell.js";
import { grundText } from "../../../../v2/personal/motor.js";
import { nameVon, std } from "./dienst.js";
import { stufeVon, gewissheit } from "./gewissheit.js";

export const UHRZEITEN = Object.freeze(["06:00-14:00", "07:00-15:00", "14:00-22:00", "22:00-06:00"]);
export const MAX_TAGE = 5, MAX_JE_FUNKTION = 9;
const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
export const tagText = (iso) => { const [y, m, d] = iso.split("-"); return `${WT[new Date(Date.UTC(+y, +m - 1, +d)).getUTCDay()]} ${d}.${m}.${y}`; };
const NEU = "neuer-auftrag";

/**
 * Le monde de la semaine sans les personnes dont le titre n'est pas enregistré (7.4 : une donnée absente n'est pas un oui) ;
 * qui tient déjà un poste au plan le garde.
 */
export function weltMitNachweis(welt) {
  const p = welt.personal || {}, haelt = new Set(liste(p.zuteilungen).map((z) => `${z.ressourceId}|${z.rolle}`));
  return { ...welt, personal: { ...p, ressourcen: liste(p.ressourcen).map((r) => {
    const f = r && r.eigenschaften && r.eigenschaften.funktionen; if (!f || Array.isArray(f)) return r;
    return { ...r, eigenschaften: { ...r.eigenschaften, funktionen: Object.fromEntries(Object.entries(f).map(([k, q]) => {
      const ohne = haelt.has(`${r.id}|${k}`) ? [] : [...liste(q.fehlt), ...liste(q.abgelaufen)];
      return [k, ohne.length ? { ...q, offen: liste(q.offen).filter((s) => !ohne.some((x) => x.von === s.von && x.bis === s.bis)) } : q]; })) } };
  }) } };
}
/** Les fonctions de la semaine lue, la plus fréquente d'abord : [{ code, text, anzahl }]. */
export function funktionenDerWoche(l) {
  const n = new Map(); for (const b of liste(l.a.eingabe.bedarfe)) for (const p of liste(b.posten)) n.set(p.funktion, (n.get(p.funktion) || 0) + (Number(p.anzahl) || 0));
  return [...n].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([code, anzahl]) => ({ code, text: funktionText(code), anzahl }));
}
/** L'équipe la plus courante de la semaine : le point de départ de la saisie, visible et modifiable. */
export function teamVorschlag(l) {
  const n = new Map();
  for (const b of liste(l.a.eingabe.bedarfe)) { const je = {}; for (const p of liste(b.posten)) je[p.funktion] = (je[p.funktion] || 0) + (Number(p.anzahl) || 0); const k = JSON.stringify(Object.entries(je).sort()); n.set(k, (n.get(k) || 0) + 1); }
  const erste = [...n].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
  return erste ? Object.fromEntries(JSON.parse(erste[0])) : {};
}
/** Les jours de départ possibles de la semaine lue : tout le séjour doit tenir dedans, et ne pas être déjà commencé. */
export function starttage(w, { tage = 1, uhr, jetzt }) {
  const out = []; for (let d = w.von; d <= w.bis; d = plusTage(d, 1)) if (plusTage(d, tage - 1) <= w.bis && schichtSegment(d, ...uhr.split("-")).von > jetzt) out.push(d);
  return out;
}

/** Pourquoi personne ne tient ce poste : ceux qui ont le titre, et ce qui les retient (compté, jamais nommé ici). */
function warumLeer(p) {
  const n = new Map(), OHNE = ["FUNKTION_FEHLT", "SCHEIN_ABGELAUFEN", "DOSSIER_GESPERRT"]; let mit = 0;
  for (const k of liste(p.kandidaten)) { const g = liste(k.gruende); if (g.some((c) => OHNE.includes(c))) continue; mit += 1; const c = g.find((y) => ["ANDERWEITIG_EINGEPLANT", "IN_LOESUNG_ANDERSWO", "RUHE", "NICHT_VERFUEGBAR", "GESPERRT"].includes(y)); const w = { ANDERWEITIG_EINGEPLANT: "schon eingeplant", IN_LOESUNG_ANDERSWO: "schon eingeplant", RUHE: "in der Ruhezeit", NICHT_VERFUEGBAR: "nicht verfügbar", GESPERRT: "nicht verfügbar" }[c] || (k.zulaessig ? "schon in diesem Team" : "aus anderem Grund nicht möglich"); n.set(w, (n.get(w) || 0) + 1); }
  return mit ? `Mit Nachweis: ${mit}, davon ${[...n].sort((a, b) => b[1] - a[1]).map(([w, z]) => `${z} ${w}`).join(", ")}` : "Niemand hat dafür einen gültigen Nachweis";
}

/** Un seul départ. `basis` = gesamtPruefen(welt), fait une fois par l'appelant. */
export function startPruefen(h, welt, basis, eingabe, iso) {
  const [von, bis] = eingabe.uhr.split("-"), l = h.w.l;
  const posten = Object.entries(eingabe.posten).filter(([, n]) => n > 0).map(([funktion, anzahl]) => ({ funktion, anzahl, pflicht: true }));
  const vorlage = { engagementId: NEU, baustelle: "Neuer Auftrag", posten, tage: eingabe.tage, uhr: { von, bis }, ...(eingabe.fahrzeug && welt.fahrzeug ? { fahrzeug: {} } : {}) };
  const s = neueBaustellePruefen(welt, vorlage, [schichtSegment(iso, von, bis)], { basis }).spalten[0];
  const meine = s.ergebnis.jeEngagement.filter((x) => x.engagementId.startsWith(`${NEU}@`)), P = meine.map((x) => x.domaene.personal);
  const ungelesen = [...new Set(P.flatMap((v) => Object.keys(v.quellen || {}).filter((q) => v.quellen[q] !== "gelesen")))].sort();
  const team = P.map((v, i) => ({ tag: tagText(tagVon(meine[i].segment.von)), posten: v.detail.teams.flatMap((t) => t.posten).map((p) => ({ funktion: funktionText(p.funktion), code: p.funktion, wer: p.ressourceId ? nameVon(h.w, p.ressourceId) : null, id: p.ressourceId, sicher: !!p.sicher, warum: p.ressourceId ? "" : warumLeer(p),
    vorbehalt: p.ressourceId && !p.sicher ? [...new Set(liste((p.kandidaten.find((k) => k.ressourceId === p.ressourceId) || {}).gruende))].filter((g) => g !== "IN_LOESUNG_ANDERSWO").map((g) => grundText(g, funktionText(p.funktion))).join(", ") : "" })) }));
  const fehlt = {}; for (const t of team) for (const p of t.posten) if (!p.wer) (fehlt[p.funktion] = fehlt[p.funktion] || []).push(t.tag);
  const autoFehlt = meine.filter((x) => x.domaene.fahrzeug && x.domaene.fahrzeug.zustand === "nicht_moeglich").map((x) => tagText(tagVon(x.segment.von)));
  const orte = new Map(liste(l.a.eingabe.bedarfe).map((b) => [b.engagementId, `${txt(b.baustelle) || "Baustelle ohne Namen"}, ${mitJahr(b.segment)}`])), sicht = new Set(liste(h.verdikte).map((v) => v.engagementId));
  const baustelleVon = new Map(liste(l.a.eingabe.bedarfe).map((b) => [b.engagementId, txt(b.baustelle)]));
  const schlechter = s.verletzt.map((v) => (sicht.has(v.engagementId) ? orte.get(v.engagementId) : null) || "ein anderer Einsatz");
  const leer = P.some((v) => v.detail.teams.some((t) => t.posten.some((p) => !p.ressourceId && !p.kandidaten.some((k) => k.zulaessig))));
  // un service déjà promis qui se dégrade n'est jamais un gain (7.4, dernier point)
  const zustand = s.zustand === "nicht_moeglich" ? "nicht_moeglich" : schlechter.length || s.zustand !== "bereit" ? "zu_bestaetigen" : "bereit";
  const stufe = stufeVon({ zustand, codes: P.flatMap((v) => v.gruende.map((g) => g.code)), ungelesen, vollstaendig: s.ergebnis.personal.suche.vollstaendig, belegt: leer, andere: autoFehlt.length > 0 });
  return { iso, tag: tagText(iso), zustand, stufe, minuten: s.minuten, team, fehlt: Object.entries(fehlt).map(([funktion, tage]) => ({ funktion, anzahl: tage.length / new Set(tage).size, tage: [...new Set(tage)] })),
    autoFehlt, schlechter: [...new Set(schlechter)], schlechterIds: s.verletzt.map((v) => ({ id: v.engagementId, baustelle: baustelleVon.get(v.engagementId) || "" })), ungelesen, beginn: s.start.von };
}

/** Ce qu'on répond au client : la réponse, la date et les conditions. `S` : les départs calculés ; `eingabe` : la saisie. */
export function antwortAn(S, eingabe, h, { fahrzeugGelesen = false } = {}) {
  const rang = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 }, x = [...S].sort((a, b) => rang[a.zustand] - rang[b.zustand] || a.schlechter.length - b.schlechter.length || (a.iso < b.iso ? -1 : 1))[0];
  if (!x) return null;
  const kopf = Object.values(eingabe.posten).reduce((a, b) => a + b, 0), B = [];
  for (const f of x.fehlt) B.push(`Verstärkung: ${f.anzahl % 1 ? "" : `${f.anzahl} × `}${f.funktion} für ${f.tage.join(", ")}`);
  const offen = [...new Set(x.team.flatMap((t) => t.posten.filter((p) => p.wer && !p.sicher).map((p) => `${p.wer} (${p.funktion}): ${p.vorbehalt || "Bestätigung fehlt"}`)))];
  for (const o of offen) B.push(`Bestätigen lassen: ${o}`);
  if (eingabe.fahrzeug) { if (!fahrzeugGelesen) B.push("Fahrzeug: nicht gelesen, im Fuhrpark prüfen"); else if (x.autoFehlt.length) B.push(`Fahrzeug mit Fahrer für ${x.autoFehlt.join(", ")}`); }
  if (eingabe.unterkunft) B.push(`Unterkunft für ${kopf} ${kopf === 1 ? "Person" : "Personen"} und ${eingabe.tage} ${eingabe.tage === 1 ? "Nacht" : "Nächte"} finden, für den neuen Ort ist noch keine erfasst`);
  if (x.ungelesen.length) B.push(`Noch lesen: ${x.ungelesen.join(", ")}`);
  if (x.schlechter.length) B.push(`Vorher klären, sonst leidet: ${x.schlechter.join("; ")}`);
  const geht = x.zustand !== "nicht_moeglich", bedingt = geht && (x.zustand !== "bereit" || B.length > 0);
  const bis = eingabe.frist ? Math.min(berlinMinuten(eingabe.frist, "23:59"), x.beginn) : x.beginn;
  const lm = letzterMoment({ beginn: x.beginn, fristen: eingabe.frist ? [{ name: "Antwortfrist des Kunden", bis }] : [], jetzt: h.jetzt });
  const andere = S.filter((y) => y !== x && y.zustand !== "nicht_moeglich").map((y) => y.tag);
  return { start: x, art: !geht ? "nein" : bedingt ? "bedingt" : "ja",
    wort: !geht ? "So nicht zusagen" : bedingt ? "Nur unter Bedingungen zusagen" : "Zusagen ist möglich",
    satz: geht ? `Beginn ${x.tag}, ${eingabe.tage} ${eingabe.tage === 1 ? "Tag" : "Tage"}, ${kopf} ${kopf === 1 ? "Person" : "Personen"}.`
      : eingabe.fest ? `Am ${x.tag} ist das ganze Team nicht zusätzlich frei.` : "An keinem Tag dieser Woche ist das ganze Team zusätzlich frei.",
    kapazitaet: `${std(x.minuten.bereit)} sicher, ${std(x.minuten.bedingt)} unter Bedingungen, von ${std(x.minuten.gefordert)}`,
    fahrzeug: !eingabe.fahrzeug ? "nicht verlangt" : !fahrzeugGelesen ? "nicht gelesen" : x.autoFehlt.length ? "fehlt" : "mitgerechnet, eines ist zusätzlich möglich",
    bedingungen: B, andere,
    frist: eingabe.frist ? (lm.zustand === "nicht_moeglich" ? "Die Antwortfrist ist schon vorbei." : `Antwort an den Kunden bis ${tagText(eingabe.frist)}${bedingt ? ", bis dahin müssen die Bedingungen geklärt sein" : ""}. Noch ${std(lm.margeMin ?? bis - h.jetzt)} Zeit.`)
      : `Der Kunde hat keine Frist genannt: frag danach. Spätestens zum Beginn (${x.tag}) ist es zu spät.`,
    gewissheit: gewissheit(bedingt && x.stufe === "bereit" ? "bedingt" : x.stufe, { wann: x.tag, gelesen: h.gelesen, ungelesen: x.ungelesen, bedingungen: B.length ? ["alle Bedingungen unten"] : [], mangel: x.fehlt.length ? `Zur selben Zeit fehlt: ${x.fehlt.map((f) => f.funktion).join(", ")}, wenn alle schon versprochenen Dienste bleiben.` : "" }) };
}
export const basisRechnen = (welt) => gesamtPruefen(welt);
