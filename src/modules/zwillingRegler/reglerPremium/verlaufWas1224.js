// ============================================================
//  JUMEAU-3 (24.12.2026) — LE DOSSIER DES RÉGLAGES DIT CE QUI A ÉTÉ RÉGLÉ. Avant : seize lignes « Soll gesetzt · neu: 0 % · „Standardwert“ »
//  sans dire quel objectif (et « 0 % » pour un nombre de cas), et « Eine Zeile des Katalogs » pour un Bereich ou un Stopp réglé sur la
//  Zwilling-Steuerung. Ici : le nom lisible de la cible d'une ligne de zwilling_regler_verlauf, et sa valeur dans son unité.
//  PUR. Rien n'est lu au serveur ; une cible inconnue rend null : la ligne se dit alors comme avant.
// ============================================================
import { DROLE_LABEL } from "../../../lib/roles.js";
import { PROFIL_REGELKREISE } from "../etape4/profilRegelkreis.js";
import { BEDINGUNGEN } from "../stundenKette.js";

/** Les Bereiche, aux mots de la Zwilling-Steuerung (zwillingNeu/steuerung/namen.js BEREICH_NAME ; banc d'égalité). */
export const BEREICH_WORT = Object.freeze({ plan: "Planung", terrain: "Mitarbeiter & Baustelle", res: "Ressourcen", ln: "Leistungsnachweise", geld: "Geld", verw: "Verwaltung",
  komm: "Kommunikation", projekte: "Projekte", netz: "Abläufe", notation: "Bewertung", lohn: "Lohn" });
/** Le nom d'un Bereich dans la table des niveaux → son domaine (planspiel1215/host/pupitre/regeln.js BEREICH_VON, à l'envers ; banc d'égalité). */
export const DOMAENE_VON = Object.freeze({ ablaeufe: "netz", planung: "plan", terrain: "terrain", leistung: "ln", ressourcen: "res", konformitaet: "verw", kommunikation: "komm" });
/** Les objectifs séparés (leitstand/ziele.js GETRENNT ; banc d'égalité). */
export const ZIEL_GETRENNT = Object.freeze({ "material:rueckgabe_ende": "Rückgaben nach jedem Baustellenende", "material:miete": "Kein Mietmaterial verspätet zurückgegeben",
  "fahrgemeinschaft:fahrt_person": "Jede geplante Person mit bestätigter Fahrt", "fahrgemeinschaft:gruppe_fahrer": "Keine Gruppe ohne Fahrer nach einer Änderung" });

const bereichWort = (id) => (id === "global" ? "Alle Bereiche" : id === "zentral" ? "Zentrale" : BEREICH_WORT[DOMAENE_VON[id]] || BEREICH_WORT[id] || null);
const faelle = (n) => (Number(n) === 0 ? "kein offener Fall" : `${String(n).replace(".", ",")} ${Number(n) === 1 ? "offener Fall" : "offene Fälle"}`);

/** @returns {string|null} le nom de ce que la ligne a réglé ; null = pas une cible connue ici. */
export function verlaufWas(h) {
  const z = String((h && h.ziel) || ""), art = h && h.art;
  let m = /^profilziel:([a-z_]+):([a-z0-9_]+)$/.exec(z);
  if (m) {
    const def = PROFIL_REGELKREISE[m[1]], zl = def && def.ziele.find((x) => x.id === m[2]), text = (zl && zl.text) || ZIEL_GETRENNT[`${m[1]}:${m[2]}`] || "";
    return [DROLE_LABEL[m[1]] || "", text || "Ziel des Profils"].filter(Boolean).join(" · ");
  }
  if (z === "gesamt") return "Gesamtziel";
  m = /^bedingung:([a-z_]+)$/.exec(z);
  if (m) { const b = BEDINGUNGEN.find((x) => x.key === m[1]); return b ? `Bedingung · ${b.label}` : null; }
  if (art !== "autonomie") return null;
  m = /^bereich:(.+)$/.exec(z);
  if (m) { const w = bereichWort(m[1]); return w ? (m[1] === "global" ? w : `Bereich ${w}`) : null; }
  m = /^stopp:(.+)$/.exec(z);
  if (m) { const w = BEREICH_WORT[m[1]] || bereichWort(m[1]); return w ? `Stopp · ${w}` : null; }
  return null;
}

/** @returns {string|null} la valeur d'avant ou d'après, dans l'unité de cette cible ; null = la forme d'avant vaut. */
export function verlaufWasWert(h, x) {
  const z = String((h && h.ziel) || "");
  if (!x) return null;
  if (/^stopp:/.test(z) && typeof x.gestoppt === "boolean") return x.gestoppt ? "Angehalten" : "In Betrieb";
  if (/^profilziel:/.test(z) && x.wert != null && Number.isFinite(Number(x.wert))) return faelle(Number(x.wert));
  if (/^bereich:/.test(z) && h.art === "autonomie" && x.stufe == null) return "wie überall";
  return null;
}
