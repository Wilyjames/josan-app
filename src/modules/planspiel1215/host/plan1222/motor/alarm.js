// ============================================================
//  PLANSPIEL 1222 · MOTOR ⑥ — le canal d'alarme direct (konzept §4 fin, ch. 12) : Arbeitsunfall ou Sicherheitsrisiko, en
//  tête, chez la Geschäftsführung, au-dessus de tous les niveaux. PUR. Aucun délai, aucun tri par heures, aucun niveau.
//   · Sicherheitsrisiko : les faits ouverts de la file (herkunft « sicherheitsrisiko »), adressés à la seule GF ;
//   · Arbeitsunfall     : le Verlauf (« arbeitsunfall_gemeldet », 14 jours) : jour, heure, Baustelle. Jamais la personne ni la
//                         blessure. La file n'en porte pas (décision du 13.12.) ; si elle en porte un jour, il compte une fois.
//  « Alles ruhig » n'est dit que si les DEUX sources ont été lues.
// ============================================================
import { txt, obj, arr, zeitMs, zeitDe, mehrzahl, TAG } from "./_form.js";

export const ALARM_PROFIL = "chefin";
export const UNFALL_TAGE = 14;
const OBJEKT = Object.freeze({ schicht: "Schicht", baustelle: "Baustelle", fahrzeug: "Fahrzeug", unterkunft: "Unterkunft", projekt: "Projekt" });

/** `stand` = la file ; `unfaelle` = [{ id, ts, baustelle }] ou null ; `profil` = le profil connecté. */
export function alarmModell({ stand = null, unfaelle = null } = {}, { jetzt, profil = "" } = {}) {
  if (profil !== ALARM_PROFIL) return { darf: false, zustand: "fremd", meldungen: [], akut: 0, nichtGelesen: [], satz: "Arbeitsunfall und Sicherheitsrisiko gehen direkt an die Geschäftsführung." };
  const fakten = obj(stand) ? arr(stand.fakten) : null, U = arr(unfaelle);
  const nichtGelesen = [];
  if (!fakten) nichtGelesen.push({ id: "fakten", text: "Sicherheitsrisiken" });
  if (!U) nichtGelesen.push({ id: "unfaelle", text: "Arbeitsunfälle" });
  const m = new Map();
  for (const f of fakten || []) {
    if (!obj(f) || f.offen === false || txt(f.herkunft) !== "sicherheitsrisiko") continue;
    const z = zeitMs(f.erste_am);
    m.set(`risiko:${f.id}`, { id: `risiko:${f.id}`, art: "sicherheitsrisiko", titel: "Sicherheitsrisiko", ort: [OBJEKT[f.objekt_art] || "Objekt", txt(f.objekt_ref)].filter(Boolean).join(" "), zeit: z, zeitText: zeitDe(z), offen: true, akut: true });
  }
  for (const u of U || []) {
    const z = obj(u) ? zeitMs(u.ts) : null; if (z == null || z > jetzt || jetzt - z > UNFALL_TAGE * TAG) continue;
    m.set(`unfall:${u.id}`, { id: `unfall:${u.id}`, art: "arbeitsunfall", titel: "Arbeitsunfall", ort: txt(u.baustelle) || "Baustelle nicht angegeben", zeit: z, zeitText: zeitDe(z), offen: null, akut: jetzt - z <= TAG });
  }
  const gemeldet = [...m.values()].some((x) => x.art === "arbeitsunfall");
  if (!gemeldet) for (const f of fakten || []) if (obj(f) && f.offen !== false && txt(f.herkunft) === "arbeitsunfall") { const z = zeitMs(f.erste_am); m.set(`unfall:${f.id}`, { id: `unfall:${f.id}`, art: "arbeitsunfall", titel: "Arbeitsunfall", ort: "Baustelle nicht angegeben", zeit: z, zeitText: zeitDe(z), offen: true, akut: true }); }
  const meldungen = [...m.values()].sort((a, b) => Number(b.akut) - Number(a.akut) || (b.zeit || 0) - (a.zeit || 0) || a.id.localeCompare(b.id));   // garde:null-ok tri seulement
  const akut = meldungen.filter((x) => x.akut).length;
  const zustand = akut ? "alarm" : nichtGelesen.length ? "ungelesen" : "ruhig";
  return { darf: true, zustand, meldungen, akut, nichtGelesen,
    satz: akut ? `${mehrzahl(akut, "Alarm", "Alarme")}: direkt bei dir, vor allem anderen.`
      : nichtGelesen.length ? `Alarmkanal nicht vollständig gelesen: ${nichtGelesen.map((x) => x.text).join(", ")}.`
        : meldungen.length ? `Kein neuer Alarm. ${mehrzahl(meldungen.length, "Arbeitsunfall", "Arbeitsunfälle")} in den letzten ${UNFALL_TAGE} Tagen.` : "Kein Alarm: kein offenes Sicherheitsrisiko, im Verlauf kein Arbeitsunfall seit 14 Tagen." };
}
