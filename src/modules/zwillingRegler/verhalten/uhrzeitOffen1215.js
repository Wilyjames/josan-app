// ============================================================
//  HOTFIX 15.12 — `hotfix:uhrzeit_lesen_1215` (lib/hotfixUhrzeitLesen1215.js ; fiche docs/schalter/hotfix-uhrzeit-lesen-1215.md).
//  CE QUI RESTE ILLISIBLE, RENDU VISIBLE À LA LEITUNG (affichage seul, au-dessus du Wochenplan, sous l'Abdeckung et ses Ausfälle).
//  Une Schicht avec une personne dont l'heure n'a pas de fin (« AB 08:00 », « 21:00 ») ou est vide compte 0 Std. — au
//  jumeau et à la paie, sauf Ist « ok ». Rien n'est inventé : on le DIT, avec la liste KW / date / Baustelle / texte de
//  l'heure, sans nom. Fenêtre : du 1er du mois en cours (Berlin) à six semaines devant ; une Schicht stornierte ou
//  « Ausfall · unbezahlt » (sans paie) n'est pas listée.
//  Logique PURE : `uhrzeitOffen(weeks, heute)` lit le plan que l'écran a déjà (weekEinsaetze, la même lecture que la
//  paie et le jumeau, donc AVEC la lecture complémentaire de la clé) ; `uhrzeitOffenBefund(daten)` fait la carte.
// ============================================================
import { weekEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { kwVon } from "../etape6/vorausblick.js";

const VORAUS_TAGE = 42;
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const deKurz = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
const text = (u) => String(u ?? "").replace(/\s+/g, " ").trim();

/**
 * Les Schichten (une par personne, comme la paie) dont l'heure reste illisible, du 1er du mois de `heute` à six
 * semaines devant, triées par date puis Baustelle. Rend [] si le plan n'est pas lu.
 * Chaque entrée : { key, kw, datum, wochentag, baustelle, uhrzeit, leer, wochenIndex }.
 */
export function uhrzeitOffen(weeks, heute) {
  if (!Array.isArray(weeks) || !/^\d{4}-\d{2}-\d{2}$/.test(String(heute || ""))) return [];
  const ab = `${heute.slice(0, 7)}-01`;
  const bis = plusTage(heute, VORAUS_TAGE);
  const out = [];
  weeks.forEach((w, wi) => {
    if (!w) return;
    let liste = [];
    try { liste = weekEinsaetze(w); } catch { liste = []; }
    for (const e of liste) {
      if (e.von && e.bis) continue;
      const wirk = statusWirkung(e.status);
      if (wirk.lohn === false && !wirk.pending) continue;
      const d = dayDate(w.monday, e.tag);
      const datum = d ? isoDay(d) : "";
      if (!datum || datum < ab || datum > bis) continue;
      const uhrzeit = text(e.uhrzeit);
      out.push({ key: e.id, kw: kwVon(datum), datum, wochentag: TAGE[e.tag] || "", baustelle: text(e.baustelle) || "—", uhrzeit, leer: !uhrzeit, wochenIndex: wi });
    }
  });
  return out.sort((a, b) => (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : a.baustelle.localeCompare(b.baustelle, "de")));
}

const EINE_ZEIT = /\d{1,2}\s*[:.hH]\s*\d{2}/;
const schichten = (n) => `${n} ${n === 1 ? "Schicht" : "Schichten"}`;
const kw = (n) => `KW ${String(n).padStart(2, "0")}`;

/**
 * `daten` : { liste (uhrzeitOffen), heute (le même que pour la liste), oeffnen(wochenIndex)? } → le Befund (avec `kurz1215`, la ligne compacte).
 * Liste vide → null (rien à dire, aucune ligne).
 */
export function uhrzeitOffenBefund({ liste = [], oeffnen = null, heute = "" } = {}) {
  if (!Array.isArray(liste) || !liste.length) return null;
  const n = liste.length;
  const leer = liste.filter((x) => x.leer).length;
  const satz = `${schichten(n)} ohne vollständige Uhrzeit (Ende fehlt${leer ? " oder leer" : ""}) — zählen 0 Std., auch im Lohn: bitte im Wochenplan ergänzen`;
  const wochen = [...new Set(liste.map((x) => x.kw))];
  const kontext = `${wochen.map(kw).join(", ")} · ab ${deKurz(`${(/^\d{4}-\d{2}/.test(String(heute)) ? String(heute) : liste[0].datum).slice(0, 7)}-01`)}${leer ? ` · davon ${leer} ohne Uhrzeit` : ""}`;
  const erste = liste[0];
  const aktion = typeof oeffnen === "function"
    ? { text: `${kw(erste.kw)} im Plan öffnen`, title: `Öffnet ${kw(erste.kw)} im Wochenplan.`, los: () => oeffnen(erste.wochenIndex), anker: "zwilling.uhrzeit-offen-oeffnen" }
    : null;
  const warum = [
    "Ohne Beginn UND Ende rechnet die App 0 Std. — im Zwilling und in der Lohnabrechnung.",
    "Nur eine bestätigte Ist-Zeit (Status „ok“) ersetzt die Uhrzeit des Plans im Lohn.",
    "Die App rät kein Ende und setzt keine Standarddauer: Trag Beginn und Ende ein, z. B. „08:00-16:30“.",
  ];
  return {
    titel: `${schichten(n)} ohne vollständige Uhrzeit`,
    sub: "Diese Schichten zählen 0 Std., auch im Lohn, solange Beginn und Ende fehlen. Ergänze sie im Wochenplan.",
    zahlen: [
      { n: n - leer, text: "Ende fehlt oder nicht lesbar", ton: n - leer ? "orange" : "ok" },
      { n: leer, text: "Uhrzeit leer", ton: leer ? "orange" : "ok" },
    ],
    zeilen: liste.map((x) => ({
      key: x.key, tag: kw(x.kw), klein: `${x.wochentag} ${deKurz(x.datum)}`, was: x.baustelle,
      grund: x.leer ? "Uhrzeit leer — zählt 0 Std." : `„${x.uhrzeit}“ — ${EINE_ZEIT.test(x.uhrzeit) ? "Ende fehlt" : "keine lesbare Uhrzeit"}, zählt 0 Std.`, ton: "orange", warum,
    })),
    listeLabel: "Schichten ohne vollständige Uhrzeit",
    kurz1215: { satz, kontext, ton: "orange", aktion },
  };
}
