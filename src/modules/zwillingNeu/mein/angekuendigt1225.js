// ============================================================
//  ZWILLING-SMART-3 · 25.12.2026 — « ANGEKÜNDIGT » : ce que le Zwilling fera seul, tant qu'on peut encore dire non.
//  CLÉ NEUVE, ÉTEINTE : zwilling:angekuendigt_1225. Fiche : docs/schalter/zwilling-angekuendigt-1225.md.
//  PUR : une liste d'ordres lue (zwilling_auftraege_lesen, « einspruch_frist ») → les lignes de CETTE personne. Rien n'est lu ni écrit ici.
//   · à elle : son métier porte l'Ablauf (zustaendig.gen.json), le serveur le dit (`fuer_dich`), ou elle est à la direction ;
//   · le délai passé : la ligne n'y est plus (un Einspruch n'aurait plus d'effet) ; le Lohn : seulement chez qui a l'écran Lohn et voit les montants (`lohn`), et sans nom ni montant : le mois ;
//   · pas lu : null, jamais « rien d'annoncé ».
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { istLohnAuftrag } from "../../planspiel1215/host/plan1222/motor/lauf.js";
import { darfEntscheiden, inhaltVon, NICHT_DU } from "./auftraege.js";

export const ANGEKUENDIGT_SCHALTER = "zwilling:angekuendigt_1225";
export const angekuendigtAn = (lies = schalterAn) => { try { return lies(ANGEKUENDIGT_SCHALTER) === true; } catch { return false; } };
/** Combien de lignes se montrent d'abord ; les autres d'un appui. */
export const VORN = 3;

const L = (x) => (Array.isArray(x) ? x : []);
/** @param gestoppt Set des Bereiche arrêtés, null : pas lu · @returns [{ id, was, worauf, bis, angehalten, entscheidet, auftrag }], la fin la plus proche d'abord | null */
export function angekuendigtVon(liste, { profil = null, leitung = false, zustaendig = null, jetzt, gesteVon = () => null, gestoppt = null, domaeneVon = () => null, namen = {}, lohn = false } = {}) {
  if (!Array.isArray(liste)) return null;
  const meine = new Set(L(zustaendig && zustaendig[profil]));
  return liste.filter((a) => a && a.status === "einspruch_frist" && Date.parse(a.einspruch_bis) > jetzt && (istLohnAuftrag(a) ? lohn : leitung || a.fuer_dich === true || meine.has(a.ablauf)))
    .sort((a, b) => Date.parse(a.einspruch_bis) - Date.parse(b.einspruch_bis) || String(a.id).localeCompare(String(b.id)))
    .map((a) => {
      const g = gesteVon(a.geste), d = domaeneVon(a.ablauf);
      return { id: a.id, was: (g && g.text) || "Schritt ohne Beschreibung", worauf: namen[a.id] || a.worauf || inhaltVon(a.entwurf), bis: Date.parse(a.einspruch_bis), angehalten: !!(gestoppt && d && gestoppt.has(d)), ...(darfEntscheiden(a) ? {} : { entscheidet: a.entscheidet || NICHT_DU }), auftrag: a };
    });
}
/** La prochaine fin de délai : passé cet instant, l'écran relit. */
export const naechstesEnde = (zeilen) => (L(zeilen).length ? Math.min(...zeilen.map((z) => z.bis)) : null);

/** Un Einspruch, et sa preuve : l'ordre est RELU. Il n'attend plus : « ok ». Il attend encore, ou le serveur a dit non : « nein ». Relecture tombée : « offen », jamais « ok ».
 *  @returns { stand: "ok" | "nein" | "vorbei" | "offen", liste: Array | null } */
export async function einspruchEinlegen(auftrag, { nein, lesen }) {
  let r; try { r = await nein(auftrag); } catch { r = null; }
  let liste; try { liste = await lesen(); } catch { liste = null; }
  if (!Array.isArray(liste)) return { stand: r && r.lief ? "offen" : "nein", liste: null, grund: r && r.grund };
  const wartet = liste.some((a) => a && a.id === auftrag.id);
  return { stand: r && r.lief ? (wartet ? "nein" : "ok") : wartet ? "nein" : "vorbei", liste, grund: r && r.grund };
}
/** « ok » n'est pas ici : la ligne dit « Erledigt bei …: gestoppt. » (Angekuendigt1225.jsx). */
export const ANTWORT = Object.freeze({
  offen: "Einspruch gesendet. Ob er gespeichert ist, ließ sich noch nicht lesen.",
  vorbei: "Nicht mehr möglich: Die Frist ist vorbei, oder jemand hat schon entschieden.",
  nein: "Der Einspruch ist nicht gespeichert. Bitte noch einmal versuchen.",
});
