// ============================================================
//  V2 · ANSCHLUSS · signale.js (plan 1217, V2-RACCORD LOT 5) — CONCEPT 12.3 : LES VERDICTS V2 DEVIENNENT DES SIGNAUX.
//  Chaîne, entièrement sur les moteurs V2 en prod (aucun recalcul ici) :
//   verdicts réels (echt.js) → événements (propagation/ereignisse.js : une Schicht qui ne peut pas être tenue =
//   « nicht_verfuegbar », Schicht ohne Besetzung, sans motif) → un dossier par incident (propagation/dossier.js) →
//   signaux (propagation/benachrichtigung.js `signaleBilden` : destinataire = un PROFIL, lieu = Mein Zwilling,
//   escalade seulement à l'échéance) → lignes de « Meine Signale » (forme de signale1216/anbindung.js).
//  Règles 12.3 tenues par les moteurs : qui agit et avant quand, regroupement des informatifs, quatre états, réponse qui
//  annule les rappels, voie prioritaire à part. Ici on ajoute : canal TOUJOURS « still » (visible dans l'app, ni son
//  ni Push : aucun envoi nouveau), aucun nom, aucun motif, jamais la paie. « zu bestätigen » ne fait pas de signal :
//  c'est une information, déjà dans l'écran (12.3 règle 2).
//  PUR : aucune horloge (`jetzt` en minutes est passé par l'appelant).
// ============================================================
import { lauf, segmentText } from "./echt.js";
import { ereignisseAusVerdikten } from "../propagation/ereignisse.js";
import { dossiersBilden } from "../propagation/dossier.js";
import { signaleBilden } from "../propagation/benachrichtigung.js";
import { ZUSTAND_WORT } from "./marken.js";   // R4

const txt = (v) => (v == null ? "" : String(v)).trim();

/** Les événements des verdicts : personal « nicht_moeglich » → « nicht_verfuegbar » (Schicht) ; les autres domaines par R-C. */
export function ereignisseAusEchten(verdikte = []) {
  const out = [];
  for (const v of Array.isArray(verdikte) ? verdikte : []) {
    if (!v || v.zustand !== "nicht_moeglich" || !v.segment) continue;
    if (v.domaene && v.domaene !== "personal") continue;
    out.push({ typ: "nicht_verfuegbar", objektArt: "schicht", objektRef: `schicht|${v.engagementId}`, engagementIds: [v.engagementId],
      segmente: (v.fehlend || []).map((f) => f.segment).filter(Boolean), frist: v.segment.von, kanal: "v2" });
  }
  return [...out, ...ereignisseAusVerdikten((verdikte || []).filter((v) => v && v.domaene && v.domaene !== "personal"))];
}

/**
 * Les signaux de la semaine réelle.
 * @param stand  l'état déposé (appStand) ou un état de même forme
 * @param o      { jetzt (minutes), heute, marken, antworten, erinnerungen }
 * → { signale, dossiers, baustelle: { [engagementId]: { baustelle, zeit } } }
 */
export function v2Signale(stand, { jetzt, heute = "", marken = {}, antworten = {}, erinnerungen = {} } = {}) {
  if (!Number.isInteger(jetzt)) throw new TypeError("v2Signale: jetzt (Minuten) fehlt");
  const { a, r, woche } = lauf(stand, { heute });   // LOT 6 : le MÊME calcul que les écrans (mémorisé)
  const verdikte = r.verdikte.filter((v) => !woche || woche.has(v.engagementId)).map((v) => ({ ...v, domaene: "personal" }));   // LOT 4f : la semaine, sans les bords
  const ereignisse = ereignisseAusEchten(verdikte);
  const segmenteJeEngagement = Object.fromEntries(a.eingabe.bedarfe.map((b) => [b.engagementId, [{ ...b.segment }]]));
  const { dossiers } = dossiersBilden({ ereignisse, zuteilungen: a.eingabe.zuteilungen, segmenteJeEngagement });
  const signale = signaleBilden(dossiers, { jetzt, marken, antworten, erinnerungen });
  const baustelle = Object.fromEntries(a.eingabe.bedarfe.map((b) => [b.engagementId, { baustelle: txt(b.baustelle) || "—", zeit: segmentText(b.segment) }]));
  return { signale, dossiers, baustelle };
}

const fristText = (min) => (Number.isInteger(min) ? segmentText({ von: min, bis: min + 1 }).replace(/–.*$/, " Uhr") : "ohne Frist");

/**
 * Les lignes de « Meine Signale » d'UN profil (forme de signale1216 : { typ, signalName, funktion, kanal, ablauf }).
 * Un profil ne voit que les signaux qui lui sont adressés ; l'escalade n'apparaît qu'au profil d'escalade, à l'échéance.
 */
export function meineV2Signale({ signale = [], dossiers = [], baustelle = {} } = {}, profil, { zustaende = false } = {}) {
  const p = txt(profil);
  if (!p) return [];
  const dJe = new Map(dossiers.map((d) => [d.id, d]));
  const out = [];
  for (const s of signale) {
    const d = dJe.get(s.dossierId);
    const wo = d ? d.engagements.map((id) => baustelle[id]).filter(Boolean) : [];
    const ort = wo.length ? ` · ${wo.map((x) => `${x.baustelle} · ${x.zeit}`).join("; ")}` : "";
    if (s.an.profil === p && s.zustand !== "ergebnis_geprueft") {
      const z = { typ: `v2:${s.id}`, signalName: `Schicht ohne Besetzung${ort}`, kanal: "still", ablauf: null, v2: true,
        funktion: `ohne Ton · ${s.handeln === "du" ? "du handelst" : `handelt: ${s.handeln}`} · bis ${fristText(s.bis)}${s.anzahl > 1 ? ` · ${s.anzahl} Meldungen` : ""}` };
      // R4 (clé concept:v2_signal_zustaende_1218) : l'état (4 marques, 12.3 r. 3), le dossier et le lien vers lui (12.3 r. 1)
      if (zustaende) {
        z.funktion += ` · ${ZUSTAND_WORT[s.zustand] || s.zustand} · Dossier im Wochenplan V2${s.hinweis ? ` · ${s.hinweis}` : ""}`;
        z.dossierId = s.dossierId;
        z.zustand = s.zustand;
        z.ziel = { view: "plan", anker: "v2.wochenplan.band", engagements: d ? [...d.engagements] : [] };
      }
      out.push(z);
    }
    if (s.eskalation && s.eskalation.an.profil === p) {
      out.push({ typ: `v2:${s.id}:eskalation`, signalName: `Frist erreicht, Ergebnis nicht geprüft${s.eskalation.ohneInhalt ? "" : ort}`, kanal: "still", ablauf: null, v2: true,
        funktion: `ohne Ton · Eskalation an dich · seit ${fristText(s.eskalation.ab)}` });
    }
  }
  return out;
}
