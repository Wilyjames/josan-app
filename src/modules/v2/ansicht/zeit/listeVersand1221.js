// ============================================================
//  C2-NICHT-GELESEN P6 (22.12.2026, compte 2) — clé fix:v2_zeit_liste_versand_1221 (AUS par défaut).
//  Constat du recensement (NICHT-GELESEN-1221.md n° 64) : sur le Wochenplan V2, l'écran Zeit (concept §13.1, curseur « Bezugszeit »)
//  dit « Liste: nicht gelesen » pour GF, Einsatzleitung et Verwaltung : sa liste « Plan, Entwurf und Annahme getrennt » n'a qu'une
//  source de COPIE (kopie.js). Les Schichten réelles sont pourtant lues (relais du Wochenplan), et leur état d'envoi existe dans
//  l'app (« Plan senden » : state:wa et la marque « nicht gesendet » de la grille), seulement il n'était pas donné à la V2.
//  RÈGLE (validée par COORD2, 22.12 06:38Z) :
//    · Schicht envoyée à chacune de ses personnes et inchangée depuis      → « veröffentlichter Plan » ;
//    · pas envoyée, ou changée après l'envoi (ou sans destinataire, ou sans personne) → « Planentwurf » ;
//    · « Annahme » : aucune source ne la porte → jamais affirmée ici.
//  Lecture SEULE : la porte v2Zufuhr (src/lib/v2Zufuhr.js#v2PlanVersandLaden, hors V2 : elle seule touche planSenden et le storage)
//  rend un résultat pur { [weekTag]: { gesendet, offen[] } } ; rien n'est écrit, aucun nom ne sort (titre = Baustelle).
//  Jamais deviné : semaine sans résultat d'envoi → ses Schichten n'entrent pas dans la liste ; porte absente ou en échec → la
//  liste reste « nicht gelesen » ; Rückblick (« ce que Josan savait ») : l'heure de réception n'est pas lue → « nicht gelesen ».
//  Bezugszeit hors des semaines jugées (par exemple « 30 Tage ») : « nicht gelesen », jamais « 0 Zeilen ».
//  Clé AUS ou données de copie : rien n'est lu, l'écran d'hier à l'octet. Profil sans droit « plan » : rien n'est lu.
// ============================================================
import { useEffect, useState, useSyncExternalStore } from "react";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { appStand } from "../../anschluss/appStand.js"; import { appStandLesend } from "../../anschluss/wocheSelbst1221.js";
import { appTorTeil } from "../../kern/appTor.js";
import { useLeser } from "../../anschluss/leserHook.js";
import { wocheEntpacken } from "../../ziel/lesen/wocheEntpacken.js";
import { schichtenAusWochen } from "../../personal/lesen/wocheLesen.js";
import { berlinMinuten, plusTage, tagVon } from "../../kern/zeit.js";

export const ZEIT_LISTE_VERSAND_SCHALTER = "fix:v2_zeit_liste_versand_1221";
/** AN : la clé « an » strict ET les données réelles (toute erreur → AUS). */
export const listeVersandAn = () => { try { return schalterAn(ZEIT_LISTE_VERSAND_SCHALTER) === true && v2EchteDatenAn() === true; } catch { return false; } };

const UHR = /^\d{1,2}:\d{2}$/;
const minute = (tag, uhr) => { try { return UHR.test(String(uhr || "")) ? berlinMinuten(tag, uhr) : null; } catch { return null; } };

const entpackt = (weeks) => (Array.isArray(weeks) ? weeks : []).map((w) => { try { return wocheEntpacken(w); } catch { return null; } }).filter(Boolean);

/**
 * Les lignes de la liste, à partir des Schichten lues et du résultat d'envoi. PUR.
 * @param o { weeks (relais), versand ({ [weekTag]: { gesendet, offen[] } } ou null) }
 * @returns null (rien de lisible) | [{ id, titel, von, bis, stand }]
 */
export function versandEintraege({ weeks = null, versand = null } = {}) {
  if (!versand || typeof versand !== "object" || !Array.isArray(weeks)) return null;
  const out = [];
  for (const s of schichtenAusWochen(entpackt(weeks))) {
    if (!s || s.storniert) continue;
    const [tag, bi, d] = String(s.engagementId || "").split("|");
    const v = versand[tag];
    if (!v || !Array.isArray(v.offen)) continue;                       // semaine non jugée : rien d'affirmé
    const von = minute(s.datum, s.von);
    let bis = minute(s.datum, s.bis);
    if (von == null || bis == null) continue;                          // Schicht sans heure : pas de place sur l'axe
    if (bis <= von) bis = minute(plusTage(s.datum, 1), s.bis);         // de nuit : finit le lendemain
    if (bis == null || bis <= von) continue;
    const stand = v.gesendet === true && (s.personen || []).length > 0 && !v.offen.includes(`${bi}_${d}`) ? "veroeffentlicht" : "entwurf";
    out.push({ id: s.engagementId, titel: s.baustelle || "—", von, bis, stand });
  }
  return out;
}

/** Les lundis des semaines jugées (lues ET avec un résultat d'envoi) : hors d'elles, la liste ne sait rien. PUR. */
export function versandWochen({ weeks = null, versand = null } = {}) {
  return entpackt(weeks).filter((w) => versand && versand[w.tag] && Array.isArray(versand[w.tag].offen)).map((w) => montagVon(w)).filter(Boolean);
}
/** Le lundi (jour de Berlin) d'une semaine lue ; illisible → "". */
const montagVon = (w) => { const t = Date.parse((w && w.monday) || ""); return Number.isFinite(t) ? tagVon(Math.floor(t / 60000)) : ""; };
const montagDes = (tag) => plusTage(tag, -((new Date(tag + "T12:00:00Z").getUTCDay() + 6) % 7));

/**
 * Le modèle de la liste en données réelles (même forme que schnittModell de V2ZeitBand). PUR.
 * Bezugszeit dans une semaine non jugée → null : « 0 Zeilen » y serait un faux 0. La veille compte aussi (Schicht de nuit).
 * Les deux calculs de audit13.js arrivent de l'hôte V2ZeitBand (son seul importeur, garde zeit-audit13-1219).
 * @param echt { eintraege (versandEintraege), wochen (versandWochen) }
 * @returns null (rester sur « Liste: nicht gelesen ») | { liste, fehler }
 */
export function echtSchnitt(echt, bezug, jetzt, { zeitSchnitt, fehlerJeHorizont }) {
  const { eintraege = null, wochen = [] } = echt || {};
  if (!Array.isArray(eintraege) || !Number.isInteger(bezug) || !Number.isInteger(jetzt)) return null;
  const s = zeitSchnitt(eintraege, bezug, jetzt);
  if (s.art === "rueckblick") return null;                             // l'heure de réception n'est pas lue : pas de « ce que Josan savait »
  const tag = tagVon(bezug);
  if (![tag, plusTage(tag, -1)].every((t) => wochen.includes(montagDes(t)))) return null;
  const titel = new Map(eintraege.map((e) => [e.id, e.titel]));
  return { liste: { art: s.art, text: s.text, zeilen: s.zeilen.map((z) => ({ ...z, titel: titel.get(z.id) || "—" })), spaeter: [] }, fehler: fehlerJeHorizont([]) };
}

/**
 * Le crochet : sous la clé AN, en données réelles et avec le droit « plan », lit l'état d'envoi par la porte v2Zufuhr pour les
 * semaines du relais, et rend les lignes (ou null). Clé AUS / copie / sans droit : null, aucune lecture.
 */
export function useListeVersand(aktiv) {
  const an = aktiv === true && listeVersandAn();
  const stand = useSyncExternalStore(appStandLesend, appStand, appStand);
  const L = useLeser();
  const darf = !!(L && L.darf && L.darf.plan);
  const [r, setR] = useState(null);
  const weeks = an && darf && stand ? stand.weeks : null;
  const sd = an && darf && stand ? stand.sd : null;
  useEffect(() => {
    if (!an || !darf || !Array.isArray(weeks)) { setR(null); return undefined; }
    let weg = false;
    const laden = appTorTeil("v2Zufuhr");
    if (typeof laden !== "function") { setR(null); return undefined; }
    Promise.resolve().then(() => laden())
      .then((m) => (m && typeof m.v2PlanVersandLaden === "function" ? m.v2PlanVersandLaden({ weeks: entpackt(weeks), sd }) : null))
      .then((versand) => { if (!weg) setR(versand ? { eintraege: versandEintraege({ weeks, versand }), wochen: versandWochen({ weeks, versand }) } : null); }, () => { if (!weg) setR(null); });
    return () => { weg = true; };
  }, [an, darf, weeks, sd]);
  return an && darf ? r : null;
}
