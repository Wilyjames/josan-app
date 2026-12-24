// ============================================================
//  Z1 · F5b (13.12.2026) — RESSOURCEN · MATERIAL (concept ch. 6 : « Besoin déduit du plan et de la Projektierung.
//  Mindestbestand prévu. Retours lancés à la Baustellenende. »). Clé zwilling:modul_verhalten_1213. Logique PURE.
//
//  Matière : l'inventaire tel que l'écran le compte déjà (material/logic.js#lagerInventar : `verfuegbar`, `mindest`),
//  les mouvements (ausgabe / rueckgabe, horodatés), le plan (Schichten par jour) et les retours dus
//  (material/logic.js#offeneRueckgaben : Baustelle finie, trop longtemps dehors, chantier supprimé).
//   · DÉBIT : sorties nettes (ausgabe − rueckgabe) des 56 derniers jours, par jour ;
//   · BESOIN DU PLAN : le débit est mis à l'échelle de la charge prévue — Schichten des 14 prochains jours rapportées
//     aux Schichten des 56 derniers (par jour). Sans passé de plan : facteur 1 (rien d'inventé) ;
//   · MINDESTBESTAND PRÉVU : jours avant que `verfuegbar` passe sous `mindest` = (verfuegbar − mindest) / débit prévu.
//     Déjà dessous → rouge ; dans les 21 jours → orange, avec la date ; sans débit : rien ;
//   · RETOURS : les retours dus (offeneRueckgaben, `ueberfaellig`), le plus ancien d'abord.
//  La Projektierung (besoin d'un dossier) n'est pas relue ici : son écran la compare déjà au Lager (bedarfLager.js).
//  Aucun montant (le prix de l'article n'est jamais lu).
// ============================================================
import { materialInfo } from "./ressourcenInfo1223.js";   // ressourcen:info_1223 (AUS : le Befund tel quel)
import { materialBefund1215 } from "../../../lib/hotfixChiffresRessourcen1215.js"; import { ueberfaelligGrundLabel } from "../../material/logic.js"; import { berlinTag } from "../../../lib/dates.js"; const TAG = 86400000; import { nichtAllesGeladen, QUELLE } from "../../../lib/planUngelesen.js"; import { wahrerSatz } from "../../../lib/kohaerenz1216.js";   // hotfix:chiffres_ressourcen_1215 R5
const FENSTER = 56;
const VORLAUF = 14;
const WARN = 21;
const tagMs = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || "")); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
const kurz = (ms) => { const d = new Date(ms); return `${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}.`; };
// A4 (23.12) : les motifs du module sont des codes (« alter ») ; et « zu lange draußen » se date du jour de SORTIE, pas de la fin du chantier à venir.
const rueckTag = (r) => { const t = tagMs(berlinTag(new Date((!r.einsatzVorbei && r.grund === "alter" ? r.seit : r.ende) || NaN)) || ""); return Number.isFinite(t) ? kurz(t) : "fällig"; };
const zahl = (n) => (Math.round(n * 10) / 10).toLocaleString("de-DE");

/** La charge prévue : Schichten/jour des 14 prochains jours rapportées à celles des 56 derniers. */
export function planFaktor(schichten = [], heute = "") {
  const h = tagMs(heute);
  let vor = 0, nach = 0;
  for (const s of Array.isArray(schichten) ? schichten : []) {
    const t = tagMs(s && s.datum);
    if (!Number.isFinite(t)) continue;
    if (t < h && t >= h - FENSTER * TAG) vor++;
    else if (t >= h && t < h + VORLAUF * TAG) nach++;
  }
  if (!vor) return { faktor: 1, vor, nach };
  return { faktor: (nach / VORLAUF) / (vor / FENSTER), vor, nach };
}

/** Le débit net (unités/jour) d'un article sur les 56 derniers jours. */
export function tagesVerbrauch(artikelId, bewegungen = [], heute = "") {
  const h = tagMs(heute);
  let netto = 0;
  for (const b of Array.isArray(bewegungen) ? bewegungen : []) {
    if (!b || b.artikelId !== artikelId || b.geplantAb) continue;
    const t = tagMs(String(b.ts || "").slice(0, 10));
    if (!Number.isFinite(t) || t >= h || t < h - FENSTER * TAG) continue;
    if (b.typ === "ausgabe") netto += +b.menge || 0;
    else if (b.typ === "rueckgabe") netto -= +b.menge || 0;
  }
  return Math.max(0, netto) / FENSTER;
}

/** Le Befund de l'écran Material (`nurRueckgaben` : l'écran Material-QR, les retours seuls). */
export function materialBefund({ inventar = [], bewegungen = [], schichten = [], rueckgaben = [], heute = "", nurRueckgaben = false, zuSeg = null, engpass = [], imAlarm = false } = {}) {
  const h = tagMs(heute);
  const pf = planFaktor(schichten, heute);
  const zeilen = [];
  let unter = 0, bald = 0;
  if (!nurRueckgaben) for (const a of Array.isArray(inventar) ? inventar : []) {
    if (!a || ((a.mindest == null || a.mindest === "") && a.mindestStandard == null) || !Number.isFinite(+a.verfuegbar)) continue;
    const mindest = +(a.mindest || a.mindestStandard || 0), verf = +a.verfuegbar;
    const rate = tagesVerbrauch(a.id, bewegungen, heute) * pf.faktor;
    const warum = [!rate && nichtAllesGeladen(QUELLE.material) ? "Verbrauch gerade nicht gelesen" : `${zahl(rate)} ${a.einheit || "Stück"} pro Tag erwartet (Verbrauch der letzten 8 Wochen${pf.vor ? `, Plan der nächsten 14 Tage ×${zahl(pf.faktor)}` : ""})`];
    if (verf < mindest) {
      unter++;
      zeilen.push({ key: a.id, tag: "jetzt", klein: "unter Minimum", wer: a.name || "Artikel", was: `${verf} von mindestens ${mindest}`, grund: `${mindest - verf} ${a.einheit || "Stück"} ${mindest - verf === 1 ? "fehlt" : "fehlen"} zum Mindestbestand`, warum, ton: "rot", rang: 0, t: 0 });
      continue;
    }
    if (rate <= 0) continue;
    const tage = (verf - mindest) / rate;
    if (tage <= WARN) {
      bald++;
      const am = h + Math.max(0, Math.floor(tage)) * TAG;
      zeilen.push({ key: a.id, tag: kurz(am), klein: tage < 1 ? "heute" : Math.floor(tage) === 1 ? "in 1 Tag" : `in ${Math.floor(tage)} Tagen`, wer: a.name || "Artikel", was: `${verf} verfügbar, Minimum ${mindest}`, grund: verf === mindest ? "steht genau auf dem Mindestbestand" : `erreicht den Mindestbestand voraussichtlich ${tage < 1 ? "heute" : `am ${kurz(am)}`}`, warum, ton: "orange", rang: 1, t: am });
    }
  }
  const faellig = (Array.isArray(rueckgaben) ? rueckgaben : []).filter((r) => r && r.ueberfaellig && !r.inPruefung);
  for (const r of [...faellig].sort((a, b) => String(a.ende || a.seit || "").localeCompare(String(b.ende || b.seit || "")))) {
    zeilen.push({ key: `r|${r.artikelId}|${r.baustelle}`, tag: rueckTag(r), klein: r.einsatzVorbei ? "Baustellenende" : r.baustelleEntfallen ? "Baustelle entfallen" : "zu lange draußen", wer: r.name || "Artikel", was: `${r.menge} auf ${r.baustelle}`, grund: ueberfaelligGrundLabel(r.grund) || r.grund || "Rückgabe fällig", ton: "orange", rang: 2, t: 0 });
  }
  zeilen.sort((a, b) => (a.rang - b.rang) || (a.t - b.t));
  const inPruefung = (Array.isArray(rueckgaben) ? rueckgaben : []).filter((r) => r && r.ueberfaellig && r.inPruefung).length;   // A4 23.12 : « Keine Rückgabe überfällig » au-dessus de « Überfällig 1 »
  const pruefSatz = inPruefung ? `${inPruefung} überfällige ${inPruefung === 1 ? "Rückgabe ist" : "Rückgaben sind"} gemeldet und ${inPruefung === 1 ? "wartet" : "warten"} auf die Prüfung` : "";
  const titel = unter ? `${unter} ${unter === 1 ? "Artikel liegt" : "Artikel liegen"} unter dem Mindestbestand` : bald ? `${bald} ${bald === 1 ? "Artikel erreicht" : "Artikel erreichen"} bald den Mindestbestand` : faellig.length ? `${faellig.length} ${faellig.length === 1 ? "Rückgabe ist" : "Rückgaben sind"} fällig` : "Bestand und Rückgaben im Plan";
  return materialInfo(materialBefund1215({
    titel,
    ruhig: !zeilen.length,
    ...(inPruefung ? { ruhigOffen: true } : {}),   // pas de point vert tant qu'une rückgabe dépassée attend le contrôle
    ruhigText: nurRueckgaben ? pruefSatz || "Keine Rückgabe überfällig" : `Kein Artikel erreicht in den nächsten 3 Wochen den Mindestbestand, ${pruefSatz || "keine Rückgabe überfällig"}`,
    sub: wahrerSatz(nurRueckgaben   // FIX-COHÉRENCE 16.12 (hotfix:wahre_worte_1216) : « angezeigt », rien n'est déclenché ; AUS : tel quel
      ? "Rückgaben am Baustellenende ausgelöst; überfällige zuerst."
      : "Mindestbestand vorhergesagt aus dem Verbrauch der letzten 8 Wochen und dem Plan der nächsten 14 Tage; Rückgaben am Baustellenende ausgelöst."),
    zahlen: nurRueckgaben
      ? []
      : [
        { n: unter, text: "unter Minimum", ton: unter ? "rot" : "ok" },
        { n: bald, text: "in 3 Wochen am Minimum", ton: bald ? "orange" : "ok" },
        { n: faellig.length, text: "Rückgaben fällig", ton: faellig.length ? "orange" : "ok" },
      ],
    zeilen,
    listeLabel: "Material nach Dringlichkeit",
    aktion: typeof zuSeg !== "function" ? null
      : unter + bald ? { text: "Zu Bestand & Radar", anker: "zwilling.mat-bestand", los: () => zuSeg("bestand") }
        : faellig.length ? { text: "Zu den Rückgaben", anker: "zwilling.mat-rueckgaben", los: () => zuSeg("ar") } : null,
  }, nurRueckgaben ? null : inventar), { inventar, rueckgaben, engpass, heute, zuSeg, imAlarm });
}
