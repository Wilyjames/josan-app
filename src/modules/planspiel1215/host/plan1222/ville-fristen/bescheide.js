// ============================================================
//  VILLE-FRISTEN — LES RÈGLES DE NOTIFICATION (concept V2 §12.3). PUR : rien n'est envoyé ici, aucune horloge.
//   1. un Bescheid dit ce qui a changé, QUI doit agir et AVANT QUAND, et mène au dossier (la ligne de « Was abläuft ») ;
//   2. les nouvelles informatives sont regroupées ; une limite, une personne ou un responsable qui change est dit à part ;
//   3. gelesen · übernommen · ausgeführt · Ergebnis geprüft : quatre états distincts (v2/anschluss/marken.js, propagation/benachrichtigung.js) ;
//   4. l'affaire réglée rend son Bescheid inutile ; une réponse donnée sur une version dépassée est montrée SANS fermer l'actuelle ;
//   5. les alertes prioritaires (accident, danger) n'entrent pas ici : elles gardent leur voie.
//  La version d'un dossier = sa limite, son responsable, les personnes ou lits touchés. Le libellé n'en fait pas partie (§16.8).
//  Le Bescheid lui-même est une Aufgabe de l'app (hand, art aufgabe.zuweisen) : même cloche, même Frist, même rappel, même retrait.
// ============================================================
import { fnv64 } from "../../../../v2/kern/verdikt.js";
import { signalZustand } from "../../../../v2/propagation/benachrichtigung.js";
import { berlinTeile } from "../../../../v2/kern/zeit.js";
import { liste, txt, datumDe, wannText } from "./zeit.js";

const ENDE = new Set(["erledigt", "geprueft", "storniert", "verworfen"]), TRENNER = " · entscheiden bis ";
const version = (z) => fnv64(JSON.stringify([z.entscheidenBis.minute, z.wer, [...liste(z.betroffen)].map(txt).sort()]));
export const dossierId = (z) => `frist:${fnv64(z.id)}:${version(z)}`;

const kern = (z) => (z.dienst ? `${z.titel} am ${datumDe(z.iso)}` : z.titel);
const bisText = (z) => { const m = z.entscheidenBis.minute, t = berlinTeile(m); return z.entscheidenBis.ganzerTag ? datumDe(t.tag) : `${datumDe(t.tag)}, ${t.uhr} Uhr`; };
/** L'action « Bescheid geben » pour hand/ : le même objet que tout « Übernehmen ». */
export function bescheidAktion(z) {
  return { art: "aufgabe.zuweisen", objekt: { typ: "aufgabe", id: z.id }, werte: { besitzerRolle: z.wer, titel: kern(z) + TRENNER + bisText(z), beschreibung: `${z.warum}. ${z.danach}`, prioritaet: z.zustand === "dringend" ? "wichtig" : "info", deadline: new Date(z.entscheidenBis.minute * 60000).toISOString() } };
}
const AUS_AUFGABE = { in_arbeit: ["uebernommen"], blockiert: ["uebernommen"], unzureichend: ["uebernommen"], erledigt: ["uebernommen", "ausgefuehrt"], geprueft: ["uebernommen", "ausgefuehrt", "ergebnisGeprueft"] };
const teilen = (t) => { const i = txt(t && t.titel).indexOf(TRENNER); return i < 0 ? null : [txt(t.titel).slice(0, i), txt(t.titel).slice(i + TRENNER.length)]; };

/** Tout ce qu'on sait du Bescheid d'une option. `todos` null = Aufgaben non lues ; `marken` null = marques non lues. */
export function bescheidVon(z, { marken = null, todos = null } = {}) {
  if (z.entscheidenBis.minute == null) return null;
  const dossier = dossierId(z), basis = dossier.slice(0, dossier.lastIndexOf(":") + 1), m = (marken || {})[`${dossier}|${z.wer}`] || {};
  const alteAntwort = Object.entries(marken || {}).some(([k, x]) => k.startsWith(basis) && k.endsWith(`|${z.wer}`) && !k.startsWith(`${dossier}|`) && (x.uebernommen || x.ausgefuehrt));
  let aktuell = null; const alte = [];
  for (const t of liste(todos)) { const p = teilen(t); if (!p || p[0] !== kern(z)) continue; if (p[1] === bisText(z) && t.besitzerRolle === z.wer) aktuell = t; else if (!ENDE.has(t.status)) alte.push(t); }
  // les marques sont lisibles par le profil visé seulement ; pour les autres, l'état de l'Aufgabe dit la prise en charge et l'exécution
  const stand = { ...m }; for (const k of (aktuell && AUS_AUFGABE[aktuell.status]) || []) stand[k] = true;
  return { dossier, an: z.wer, bis: z.entscheidenBis, marken: stand, zustand: marken || aktuell ? signalZustand(stand) : null, aufgabe: aktuell, alte, gelesen: Array.isArray(todos),
    hinweis: alteAntwort ? "Eine Antwort gilt noch dem alten Stand. Diese Anfrage bleibt offen." : aktuell && ["erledigt", "geprueft"].includes(aktuell.status) ? "Die Aufgabe ist als erledigt gemeldet, die Lösung fehlt aber noch. Diese Anfrage bleibt offen." : "" };
}

/** Les Bescheide encore ouverts dont l'affaire n'existe plus (réglée ou passée) : à retirer. Seulement si tout a été lu et si le profil voit tout : ce qu'on ne voit pas n'est pas réglé. */
export function ueberfluessig(optionen, todos) {
  if (!optionen || !optionen.gelesen || optionen.nichtGelesen.length || liste(optionen.verborgen).length || !Array.isArray(todos)) return [];
  const da = new Set([...optionen.zeilen, ...optionen.abgelaufen, ...optionen.ohneUhrzeit].map(kern));
  return todos.filter((t) => { const p = teilen(t); return p && !ENDE.has(t.status) && !da.has(p[0]); });
}

// ---------- « Neu seit deinem letzten Blick » ----------
const QUELLE = { ersatz: ["plan", "abwesenheit"], bestaetigung: ["plan", "abwesenheit"], bett: ["unterkunft"], vertrag: ["unterkunft"], kuendigung: ["unterkunft"], nachweis: ["nachweise"], tuev: ["fuhrpark"] };
const alle = (o) => [...o.zeilen, ...o.ohneUhrzeit];
/** Ce que l'appareil retient : ni nom ni motif, des empreintes. */
export const merkenAus = (o, annahmen) => ({ a: fnv64(JSON.stringify(annahmen || {})), z: Object.fromEntries(alle(o).map((z) => [z.id, { v: version(z), bis: z.entscheidenBis.minute, tag: z.entscheidenBis.ganzerTag, wer: z.wer, b: fnv64(JSON.stringify([...liste(z.betroffen)].sort())), art: z.art }])) });
/**
 * → { einzeln: [{ id, titel, was, wer, bis }], neu: n, weg: n } ; null : jamais regardé, ou les hypothèses de calcul ont changé (rien à comparer).
 * einzeln = changement important (limite, personnes, responsable) ou nouvelle affaire urgente ; neu et weg = informatif, regroupé.
 */
export function neuesSeit(o, gemerkt, { gelesen = {}, annahmen, jetzt, profilName = (x) => x } = {}) {
  if (!gemerkt || !gemerkt.z || gemerkt.a !== fnv64(JSON.stringify(annahmen || {}))) return null;
  const jetztDa = merkenAus(o, annahmen).z, einzeln = []; let neu = 0, weg = 0;
  for (const z of alle(o)) {
    const alt = gemerkt.z[z.id], x = jetztDa[z.id], sagen = (was) => einzeln.push({ id: z.id, titel: z.titel, was, wer: z.wer, bis: z.entscheidenBis.text });
    if (!alt) { if (z.zustand === "dringend") sagen("neu"); else neu += 1; continue; }
    if (alt.v === x.v) continue;
    const teile = [];
    if (alt.bis !== x.bis) teile.push(`Grenze jetzt ${z.entscheidenBis.text}, vorher ${wannText(alt.bis, jetzt, { ganzerTag: alt.tag })}`);
    if (alt.wer !== x.wer) teile.push(`zuständig jetzt ${profilName(x.wer)}, vorher ${profilName(alt.wer)}`);
    if (alt.b !== x.b) teile.push("andere Personen oder Posten betroffen");
    if (teile.length) sagen(teile.join(" · "));
  }
  const da = new Set([...alle(o), ...o.abgelaufen].map((z) => z.id));
  for (const [id, alt] of Object.entries(gemerkt.z)) if (!da.has(id) && (QUELLE[alt.art] || ["plan"]).every((q) => gelesen[q] === true)) weg += 1;
  return { einzeln, neu, weg };
}
