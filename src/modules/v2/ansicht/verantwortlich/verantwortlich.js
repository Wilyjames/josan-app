// ============================================================
//  V2 · KRISE · verantwortlich.js (compte 2, lot F37 = audit P lot P-C, concept 9.5 l. 694 et l. 821) — PUR.
//  ① 16:12 « le dossier indique le responsable de CHAQUE confirmation » : chaque confirmation reçoit une stelle
//     responsable. Défaut posé = la fonction du bureau qui porte la ressource (libellés de roles.js DROLE_LABEL recopiés : roles.js tire un fichier de paie, il n'est PAS importé) ; il reste marqué
//     « vorgeschlagen » tant qu'un humain ne l'a pas fixé par le geste « Verantwortlich festlegen » (SUR LA COPIE).
//  ② « Échec partiel » : réussies / refusées / en attente / SANS RÉPONSE, avec le responsable de reprise. « ohne Antwort »
//     est distinct de « offen » : la demande est partie et le délai de réponse est dépassé sans réponse.
//  Clé concept:v2_bestaetigung_verantwortlich_1219, livrée AUS : AUS = KriseChronik à l'octet (banc). Aucune écriture,
//  aucun envoi, aucune lecture réseau. Ne lit ni bestaetigung/** ni aucun fichier de paie.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_BESTAETIGUNG_VERANTWORTLICH = "concept:v2_bestaetigung_verantwortlich_1219";
export const verantwortlichAn = () => { try { return schalterAn(V2_BESTAETIGUNG_VERANTWORTLICH) === true; } catch { return false; } };

/** Délai de réponse avant « ohne Antwort ». Source : concept 9.5 — les réponses arrivent 8 et 13 Min. après la décision
 *  de 16:12 (16:20, 16:25) ; 15 Min. est le premier quart d'heure plein au-delà de la réponse la plus lente. */
export const ANTWORT_MINUTEN = 15;

/** Les stelles proposées par le geste (boutons, pas de liste déroulante). « Disposition » : le mot du concept (16:20, mandat). */
const LABEL = Object.freeze({ einsatzleiter: "Einsatzleitung", fuhrpark: "Fuhrpark", unterkunft: "Unterkunft" });   // = roles.js DROLE_LABEL (l. 42)
export const STELLEN = Object.freeze(["Disposition", LABEL.einsatzleiter, LABEL.fuhrpark, LABEL.unterkunft]);

/** Défaut par confirmation, avec sa source. E-A : le concept (16:20). V-L : le profil Fuhrpark (véhicules).
 *  Bett-C : le profil Unterkunft (logements). Jamais une personne : une fonction. */
export const VORSCHLAG = Object.freeze({
  "E-A": { stelle: "Disposition", quelle: "Konzept 9.5 (16:20)" },
  "V-L": { stelle: LABEL.fuhrpark, quelle: "Zuständigkeit des Profils Fuhrpark" },
  "Bett-C": { stelle: LABEL.unterkunft, quelle: "Zuständigkeit des Profils Unterkunft" },
});

/** « Mo 14.12., 16:20 » / « 16:20 » → minutes ; « Di … » → après toute la journée du lundi. */
export function minuteVon(zeit) {
  const s = String(zeit || "");
  if (/^Di\b/.test(s)) return 48 * 60;
  const m = s.match(/(\d{1,2}):(\d{2})\s*$/);
  return m ? 24 * 60 + Number(m[1]) * 60 + Number(m[2]) : null;
}

/** La stelle d'une confirmation : fixée sur la copie, sinon la stelle déjà écrite dans la condition, sinon le défaut. */
export function stelleVon(b, stellen = {}) {
  if (stellen && stellen[b.option]) return { stelle: stellen[b.option], stand: "festgelegt", quelle: "auf der Kopie festgelegt" };
  if (b.verantwortlich && b.verantwortlich !== "nicht festgelegt") return { stelle: b.verantwortlich, stand: "festgelegt", quelle: "Dossier" };
  const v = VORSCHLAG[b.option];
  return v ? { stelle: v.stelle, stand: "vorgeschlagen", quelle: v.quelle } : { stelle: "nicht festgelegt", stand: "offen", quelle: "nicht gelesen" };
}

/** Le geste « Verantwortlich festlegen », SUR LA COPIE : rend une nouvelle table, l'ancienne reste intacte. */
export function verantwortlichSetzen(stellen = {}, option, stelle) {
  if (!option || !STELLEN.includes(stelle)) return { ...stellen };
  return { ...stellen, [option]: stelle };
}

/**
 * L'état de chaque confirmation au pas `n` de la chronologie.
 * @param bedingungen [{ option, was, verantwortlich, frist }]
 * @param schritte    [{ zeit, art, option? }] (chronikBild().schritte, dans l'ordre)
 * @param o { n, stellen, jetzt?, antwortMinuten? } — `jetzt` (« 16:30 ») remplace l'heure du pas si donné
 * @returns { zeilen: [{ option, was, frist, zustand: "erhalten"|"gescheitert"|"offen"|"ohne_antwort", angefragt, antwortBis,
 *            stelle, stand, quelle, reprise }], gruppen: { erhalten, gescheitert, offen, ohne_antwort }, schreibt: false }
 */
export function bestaetigungsStand(bedingungen = [], schritte = [], { n = 0, stellen = {}, jetzt = null, antwortMinuten = ANTWORT_MINUTEN } = {}) {
  const bis = Math.max(-1, Math.min(n, schritte.length - 1));
  const nun = jetzt != null ? minuteVon(jetzt) : bis >= 0 ? minuteVon(schritte[bis].zeit) : null;
  const z = new Map(bedingungen.map((b) => [b.option, { zustand: "offen", angefragt: null }]));
  for (let i = 0; i <= bis; i++) {
    const s = schritte[i];
    const t = minuteVon(s.zeit);
    if (s.art === "entscheidung") for (const x of z.values()) if (x.angefragt == null && x.zustand === "offen") x.angefragt = t;
    if (s.art === "bestaetigt" && z.has(s.option)) z.set(s.option, { zustand: "erhalten", angefragt: z.get(s.option).angefragt });
    if (s.art === "gescheitert" && z.has(s.option)) z.set(s.option, { zustand: "gescheitert", angefragt: z.get(s.option).angefragt });
    if (s.art === "angebot" && z.has(s.option)) z.set(s.option, { zustand: "offen", angefragt: t });   // nouvelle offre : nouvelle attente
    if (s.art === "alle_bestaetigt") for (const [k, x] of z) z.set(k, { zustand: "erhalten", angefragt: x.angefragt });
  }
  const hhmm = (m) => (m == null ? null : `${String(Math.floor((m % (24 * 60)) / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  const zeilen = bedingungen.map((b) => {
    const x = z.get(b.option);
    const ohne = x.zustand === "offen" && x.angefragt != null && nun != null && nun - x.angefragt > antwortMinuten;
    const zustand = ohne ? "ohne_antwort" : x.zustand;
    const st = stelleVon(b, stellen);
    return {
      option: b.option, was: b.was, frist: b.frist, zustand,
      angefragt: hhmm(x.angefragt), antwortBis: x.angefragt == null ? null : hhmm(x.angefragt + antwortMinuten),
      ...st,
      reprise: zustand === "gescheitert" || zustand === "ohne_antwort" ? { stelle: st.stelle, stand: st.stand } : null,
    };
  });
  const gruppe = (k) => zeilen.filter((x) => x.zustand === k).map((x) => x.option);
  return { zeilen, gruppen: { erhalten: gruppe("erhalten"), gescheitert: gruppe("gescheitert"), offen: gruppe("offen"), ohne_antwort: gruppe("ohne_antwort") }, antwortMinuten, kopie: true, schreibt: false };
}

export const ZUSTAND_TEXT = Object.freeze({ erhalten: "erhalten", gescheitert: "gescheitert", offen: "offen", ohne_antwort: "ohne Antwort" });
