// ============================================================
//  V2 · ANSICHT · zeitluecken1220/naechste24.js (compte 3, 20.12.2026) — concept §13.1 l. 932 (13-05) « Prochaines 24 h » :
//  heures de départ, confirmations, ressources retenues, délais de secours ; calcul précis par intervalle.
//  Clé concept:v2_naechste_24_std_1220 (AUS) ET concept:v2_echte_daten_1217 : sinon l'écran Zeit rend ce qu'il rendait hier, à l'octet.
//  SOURCE RÉELLE : le calcul de la semaine déjà fait pour les autres écrans (anschluss/echt.js `lauf`, même cache), sur l'état
//  que le relais du Wochenplan a déposé (anschluss/appStand.js). Aucune lecture réseau, aucune écriture, aucune migration.
//  CE QUI EST LU : l'intervalle de chaque Schicht, ses postes demandés et tenus au plan, son verdict (bereit / zu bestätigen /
//  nicht möglich, le même que dans Lage et Wochenplan). L'intervalle couvert = les jours des semaines vraiment déposées
//  (la semaine montrée, et ses voisines seulement si elles sont déposées : le calcul lit J−1 et J+1).
//  CE QUI N'EST PAS LU : l'heure de départ (aucune source de l'app ne la porte par Schicht) → « Abfahrt: nicht gelesen » ;
//  le délai minimal pour trouver un secours (aucune décision métier) → « Vorlauf für Ersatz: nicht festgelegt ». Le temps qui
//  reste jusqu'au début de chaque Schicht est, lui, calculé. Aucun nom, aucun id, aucune Baustelle, aucun montant.
//  PUR (le calcul `lauf` est passé par l'hôte).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { nachbarWochen } from "../../anschluss/quellenZeit.js";
import { datumUhr } from "../../anschluss/quellenZeitVoll.js";
import { anzeigeEcht } from "../../anschluss/echt.js";
import { berlinMinuten, plusTage, istIsoTag, stundenText } from "../../kern/zeit.js";
import { naechste24 } from "../../zeit/naechste24.js";

export const V2_NAECHSTE_24 = "concept:v2_naechste_24_std_1220";
export const NICHT_GELESEN = "nicht gelesen";
/** AN seulement si la clé est « an » strict ET concept:v2_echte_daten_1217 « an » strict (toute erreur → AUS). */
export const naechste24An = () => { try { return schalterAn(V2_NAECHSTE_24) === true && v2EchteDatenAn(); } catch { return false; } };

export const ABFAHRT_TEXT = `Abfahrt: ${NICHT_GELESEN}`;
export const VORLAUF_TEXT = "Vorlauf für Ersatz: nicht festgelegt";
const ZUSTAND_TEXT = Object.freeze({ bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" });
const spanne = (von, bis) => `${datumUhr(von)} – ${datumUhr(bis)}`;

/** L'intervalle (minutes) que la lecture couvre vraiment : la semaine montrée si elle est déposée, ± 1 jour si la voisine l'est. */
export function gelesenesIntervall(l, weeks) {
  if (!l || !l.gelesen || !istIsoTag(l.von) || !istIsoTag(l.bis) || !Array.isArray(weeks)) return null;
  const eigen = nachbarWochen(weeks, plusTage(l.von, -7)).folgewoche.gelesen;   // la semaine montrée elle-même est-elle déposée ?
  if (!eigen) return null;
  const nb = nachbarWochen(weeks, l.von);
  return { von: berlinMinuten(nb.vorwoche.gelesen ? plusTage(l.von, -1) : l.von), bis: berlinMinuten(nb.folgewoche.gelesen ? plusTage(l.bis, 2) : plusTage(l.bis, 1)) };
}

/** Les Schichten du calcul, réduites à ce que l'écran peut montrer : intervalle, postes demandés / tenus, verdict. */
export function schichtenAus(l) {
  const a = l && l.a && l.a.eingabe ? l.a.eingabe : null;
  if (!a || !Array.isArray(a.bedarfe)) return [];
  const zu = Array.isArray(a.zuteilungen) ? a.zuteilungen : [];
  const verdikte = l.r && Array.isArray(l.r.verdikte) ? l.r.verdikte : [];
  return a.bedarfe.filter((b) => b && b.segment).map((b) => {
    const im = zu.filter((z) => z.engagementId === b.engagementId && !z.zweitfunktion);
    const posten = (b.posten || []).reduce((s, p) => s + (Number.isInteger(p.anzahl) ? p.anzahl : 0), 0);
    const besetzt = (b.posten || []).reduce((s, p) => s + Math.min(Number.isInteger(p.anzahl) ? p.anzahl : 0, im.filter((z) => z.rolle === p.funktion).length), 0);
    const v = verdikte.find((x) => x.engagementId === b.engagementId);
    let zustand = null;
    if (v) { try { zustand = anzeigeEcht(v, l.a, b, l).zustand; } catch { zustand = null; } }
    return { von: b.segment.von, bis: b.segment.bis, posten, besetzt, zustand };
  });
}

/**
 * @param o { stand (appStand), L (lecteur), l (le calcul `lauf` de la semaine), jetzt (minute) }
 * @returns null (sans heure de jugement) | { art, text, abdeckung, luecken[], zeilen[{ zeit, text, zustand }], abfahrt, vorlauf }
 */
export function naechste24Modell({ stand = null, L = null, l = null, jetzt } = {}) {
  if (!Number.isInteger(jetzt)) return null;
  const titel = "Nächste 24 Std.";
  const leer = (art, text) => ({ art, text, abdeckung: "nicht_gelesen", luecken: [], zeilen: [], abfahrt: ABFAHRT_TEXT, vorlauf: VORLAUF_TEXT });
  if (!L || L.gelesen === false) return leer("nicht_gelesen", `${titel}: ${NICHT_GELESEN} · Rechte ${NICHT_GELESEN}`);
  if (!L.darf || L.darf.plan !== true) return leer("kein_zugriff", `${titel}: keine Berechtigung für den Wochenplan, hier wird nichts angezeigt`);
  const n = naechste24({ schichten: schichtenAus(l), jetzt, gelesen: gelesenesIntervall(l, stand && stand.weeks) });
  if (n.abdeckung === "nicht_gelesen") return leer("nicht_gelesen", `${titel} (${spanne(n.von, n.bis)}): ${NICHT_GELESEN} · keine gelesene Woche enthält dieses Zeitfenster`);
  const s = n.summe;
  const teile = [`${s.schichten} ${s.schichten === 1 ? "Schicht" : "Schichten"}`, `${s.bereit} bereit`, `${s.zuBestaetigen} zu bestätigen`, `${s.nichtMoeglich} nicht möglich`];
  if (s.ohneVerdikt) teile.push(`${s.ohneVerdikt} Verdikt ${NICHT_GELESEN}`);
  teile.push(s.offenePosten == null ? `offene Posten ${NICHT_GELESEN}` : `${s.offenePosten} Posten offen`);
  const umfang = n.abdeckung === "ganz" ? `gelesen ${spanne(n.von, n.bis)}` : `gelesen ${spanne(n.gelesenVon, n.gelesenBis)}`;
  const zeilen = n.zeilen.map((z) => {
    const beginn = z.laeuft ? "läuft" : `beginnt in ${stundenText(z.bisBeginn)}`;
    const posten = z.posten == null || z.besetzt == null ? `Posten ${NICHT_GELESEN}` : `${z.besetzt} von ${z.posten} Posten besetzt`;
    const verdikt = z.zustand ? ZUSTAND_TEXT[z.zustand] : `Verdikt ${NICHT_GELESEN}`;
    const ersatz = z.laeuft ? "Zeit für Ersatz: keine, die Schicht läuft" : `Zeit für Ersatz: ${stundenText(z.bisBeginn)} bis Beginn`;
    return { zeit: spanne(z.von, z.bis), zustand: z.zustand, text: `${beginn} · ${posten} · ${verdikt} · ${ersatz}` };
  });
  return { art: n.abdeckung, abdeckung: n.abdeckung, text: `${titel}: ${teile.join(" · ")} · ${umfang}`,
    luecken: n.luecken.map((x) => `${spanne(x.von, x.bis)}: ${NICHT_GELESEN}`), zeilen, abfahrt: ABFAHRT_TEXT, vorlauf: VORLAUF_TEXT };
}
