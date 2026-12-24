// ============================================================
//  JOSAN HANDELN 15 (A4, 24.12.2026, N3) — Fuhrpark, Kraftstoff, Material : lire soi-même, puis dire ce qui manque. Rien n'est écrit ici.
//  Une source pas encore là : Josan la lit, une seconde fois si elle tombe ; seulement ensuite une phrase, avec « Nochmal lesen ».
// ============================================================
import { selbstLesen, NOCHMAL } from "../../../lib/assistent/selbstLesen1224.js"; import { darfSchreiben } from "../../../lib/roles.js";
import { urteil, ANTWORT_FEHLT } from "../../../lib/assistent/antwortFehlt.js"; import { spurJetzt } from "../../../lib/antwortSpur.js";
import { txt, nein, sdVon } from "../handelnBueroHilfe.js"; import { antwortBauen } from "./rechnen.js";

const WAS = Object.freeze({ r_fuhrpark: "Der Fuhrpark", r_kraftstoff: "Der Kraftstoff", r_material: "Das Material", r_unterkunft: "Die Unterkunft", korb: "Der Papierkorb" });
export const stumm = (name) => `${WAS[name] || "Der Server"} antwortet gerade nicht. Wily hat es zweimal versucht. Es wird nichts geändert.`;
/** Le refus d'une lecture tombée deux fois, avec le bouton qui repose la même phrase. */
export const ausfall = (name, satz) => ({ halt: stumm(name), ausfall: true, weiter: antwortBauen(stumm(name), { mehr: ["Das heißt nicht, dass es nichts gibt."], chips: [{ text: NOCHMAL, frage: txt(satz) }] }) });

const ganz = (d, listen) => !!d && !d.leseFehler && listen.every((k) => Array.isArray(d[k]));
/** Les vraies lectures, entières et du moment : ce que l'écran lit aussi. `null` : pas lu. */
export const RS_LESEN = Object.freeze({
  rsFuhrpark: async () => { const [{ fuhrparkRepository }, { leseFehlerFuer }] = await Promise.all([import("../../fuhrpark/repository.js"), import("../../../lib/leseFehler.js")]); const d = await fuhrparkRepository.uebersicht(); return ganz(d, ["fahrzeuge", "zuordnungen", "ereignisse"]) && !leseFehlerFuer(["state:fuhrpark"]) ? d : null; },
  rsKraftstoff: async () => { const [{ kraftstoffRepository }, { leseFehlerFuer }] = await Promise.all([import("../../kraftstoff/repository.js"), import("../../../lib/leseFehler.js")]); const d = await kraftstoffRepository.leitstand(); return ganz(d, ["anfragen"]) && !leseFehlerFuer(["state:fuelreq"]) ? d : null; },
  rsMaterial: async () => { const [{ materialRepository }, { leseFehlerFuer }] = await Promise.all([import("../../material/repository.js"), import("../../../lib/leseFehler.js")]); const d = await materialRepository.uebersicht(); return ganz(d, ["inventar", "bewegungen"]) && !leseFehlerFuer(["state:material"]) ? d : null; },
  rsUnterkunft: async () => { const r = await import("../../unterkunft/repository.js"); const [unterkuenfte, entscheidungen, regeln] = await Promise.all([r.unterkunftRepository.liste(), r.unterkunftEntscheidungRepository.liste(), r.unterkunftEntscheidungRegelnRepository.lesen()]); return Array.isArray(unterkuenfte) && Array.isArray(entscheidungen) ? { unterkuenfte, entscheidungen, regeln } : null; },
});
const NAME = { rsFuhrpark: "r_fuhrpark", rsKraftstoff: "r_kraftstoff", rsMaterial: "r_material", rsUnterkunft: "r_unterkunft" };
/** { q } ou le refus. `o.lesen[was]` : la vraie lecture, ou celle d'un banc. */
export async function holen(o, was) { const f = (o.lesen && o.lesen[was]) || RS_LESEN[was]; const r = await selbstLesen(() => f(), o.lesen && o.lesen.rsPause != null ? { pause: o.lesen.rsPause } : undefined); return r.da ? { q: r.wert } : ausfall(NAME[was], o.satz); }

/** Un geste écrit sur `welt.wissen[name]` : si la source manque, elle est lue ici, puis le geste continue. */
export const mitQuelle = (name, lesen) => async (o) => {
  const w = (o.welt && o.welt.wissen) || {}; if (w[name]) return lesen(o);
  const r = await selbstLesen(async () => (await import("../wissen/quellen-ressourcen.js")).QUELLEN[name]({ drole: o.kontext && o.kontext.drole }), o.lesen && o.lesen.rsPause != null ? { pause: o.lesen.rsPause } : undefined);
  return r.da ? lesen({ ...o, welt: { ...o.welt, wissen: { ...w, [name]: r.wert } } }) : ausfall(name, o.satz);
};

export const recht = (o) => ({ profil: o.kontext.drole, schreibRechte: (sdVon(o.welt) || {}).schreibrechte || o.kontext.schreibRechte || null });
/** Les portes du Material n'interrogent pas toutes le droit : ici oui, la même règle que l'écran. */
export const ohneRecht = (bereich, { profil, schreibRechte } = {}) => { try { if (darfSchreiben(bereich, profil, schreibRechte || undefined)) return null; } catch { /* unten */ } return nein("kein_recht", "Dein Profil darf das nicht ändern."); };
/** Une écriture : passée, refusée avec le mot de la porte, ou sans réponse. */
export async function schreiben(tun) { const ab = spurJetzt(); try { return await tun(); } catch (e) { return urteil(e, ab).art === "nein" ? nein("abgelehnt", txt(e && e.message) || "Das wurde nicht gespeichert.") : nein(ANTWORT_FEHLT.code, ANTWORT_FEHLT.text); } }
/** Relire avant d'écrire, dans la porte. */
export async function frisch(was) { const r = await selbstLesen(() => RS_LESEN[was]()); return r.da ? { q: r.wert } : { zu: nein("nicht_gelesen", stumm(NAME[was])) }; }
export const GEAENDERT = "Das hat sich inzwischen geändert. Es wird nichts überschrieben. Frag bitte noch einmal.";
export const oeffnen = (view, text) => ({ porte: "gehZu", args: { ziel: view, view }, text });
