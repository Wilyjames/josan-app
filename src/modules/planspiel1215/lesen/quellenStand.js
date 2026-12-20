// ============================================================
//  PLANSPIEL-2 · AUDIT 18.12.2026 · C2 — LECTEUR PUR « quellenStand » : les 6 états de source (étude V2·3 §E4 ; CV:931, CV:949-956).
//  Clé planspiel:audit_1218 (AUS) : aucun fichier de l'app ne l'appelle tant que l'hôte (PLANSPIEL) ne lui passe pas l'heure
//  et l'issue de chaque lecture (host/leser.js).
//  Entrée : quellen.lesungen = [{ quelle, titel?, kritisch?, gelesenAm: ISO|null, ergebnis, maxAlterMinuten?, letzterWert? }]
//    ergebnis ∈ "voll" (lue, complète — vide compris : `leer: true`), "teil" (lue en partie), "fehler" / "offline" (non lue),
//    "verweigert" (droits), "widerspruch" (deux sources se contredisent) ; absent → non lue.
//    `jetzt` (ISO) arrive en option : sans lui, aucune lecture n'est jugée « veraltet » (rien n'est deviné).
//  Sortie : { eintraege: [{ quelle, titel, zustand, wort, zeichen, stand, grund, kritisch }], gesamt: { aktuell, text } }.
//  Règles : état = mot + icône (jamais la couleur seule) ; « nicht erlaubt » ne dit QUE le statut (ni compte, ni détail,
//  ni heure : CV:956) ; « nicht gelesen » garde la dernière heure lue et dit « neu lesen » (CV:953) ; AUCUNE pastille globale
//  « aktuell » si une source critique est veraltet, nicht gelesen ou widersprüchlich (CV:931).
//  Pur : ni React, ni réseau, ni horloge.
// ============================================================
import { NICHT_GELESEN, txt, liste, istObj } from "./innen/_innen.js";

/** Clé de l'audit (C2) : le lecteur du fil (C1) a cédé la place à celui de V2 (E3, lesen/fil.js), décision COORD 18.12. 22:18. */
export const AUDIT_PLANSPIEL_SCHALTER = "planspiel:audit_1218";

export const ZUSTAENDE = Object.freeze({
  vollstaendig: { wort: "vollständig gelesen", zeichen: "✓" },
  teilweise: { wort: "teilweise gelesen", zeichen: "◐" },
  nicht_gelesen: { wort: "nicht gelesen", zeichen: "○" },
  veraltet: { wort: "veraltet", zeichen: "◷" },
  widerspruechlich: { wort: "widersprüchlich", zeichen: "⇄" },
  nicht_erlaubt: { wort: "nicht freigegeben", zeichen: "·" },
});
const ms = (iso) => { const d = typeof iso === "string" && iso ? Date.parse(iso) : NaN; return Number.isFinite(d) ? d : null; };
const FMT = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const standText = (iso) => (ms(iso) == null ? NICHT_GELESEN : `Stand ${FMT.format(new Date(ms(iso))).replace(",", "")}`);

export function zustandVon(l, jetzt) {
  const e = txt(l && l.ergebnis);
  if (e === "verweigert") return "nicht_erlaubt";
  if (e === "widerspruch") return "widerspruechlich";
  if (e !== "voll" && e !== "teil") return "nicht_gelesen";
  if (ms(l.gelesenAm) == null) return "nicht_gelesen";
  const max = Number.isFinite(l.maxAlterMinuten) && l.maxAlterMinuten > 0 ? l.maxAlterMinuten : null;
  if (max != null && ms(jetzt) != null && ms(jetzt) - ms(l.gelesenAm) > max * 60000) return "veraltet";
  return e === "voll" ? "vollstaendig" : "teilweise";
}

export function lesenQuellenStand(quellen = {}, { profil = null, heute = null, jetzt = null } = {}) {   // eslint-disable-line no-unused-vars
  const q = istObj(quellen) ? quellen : {};
  if (!Array.isArray(q.lesungen)) return { eintraege: [], gesamt: { aktuell: null, text: "Quellen nicht gelesen" } };
  const eintraege = liste(q.lesungen).filter((l) => istObj(l) && txt(l.quelle)).map((l) => {
    const z = zustandVon(l, jetzt);
    const kritisch = l.kritisch === true;
    if (z === "nicht_erlaubt") return { quelle: txt(l.quelle), titel: txt(l.titel) || txt(l.quelle), zustand: z, ...ZUSTAENDE[z], stand: null, grund: null, kritisch };
    const grund = z === "nicht_gelesen" ? (ms(l.gelesenAm) != null ? `zuletzt gelesen: ${standText(l.gelesenAm)} · neu lesen` : "noch nie gelesen · neu lesen")
      : z === "veraltet" ? `älter als ${l.maxAlterMinuten} Min.` : z === "teilweise" ? "nur ein Teil gelesen" : z === "widerspruechlich" ? "Quellen widersprechen sich" : l.leer === true ? "gelesen, leer" : null;
    return { quelle: txt(l.quelle), titel: txt(l.titel) || txt(l.quelle), zustand: z, ...ZUSTAENDE[z], stand: standText(l.gelesenAm), grund, kritisch };
  });
  const schlecht = eintraege.filter((x) => x.kritisch && ["veraltet", "nicht_gelesen", "widerspruechlich"].includes(x.zustand));
  const gesamt = !eintraege.length ? { aktuell: null, text: "Quellen nicht gelesen" }
    : schlecht.length ? { aktuell: false, text: `Nicht aktuell: ${schlecht.map((x) => x.titel).join(", ")}` }
      : { aktuell: null, text: "Stand je Quelle" };
  return { eintraege, gesamt };
}
