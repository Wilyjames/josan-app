// ZWILLING NEU — ce que l'app tient déjà, sous les noms du direct, pour wasLiegtBei(). AUCUNE lecture de plus : la file du serveur que la coque
// relit toutes les 2 minutes (zwillingZustand), par la fonction du Planspiel (stunde/anschluss.js), donc avec la même porte de droits et les mêmes « Später ».
// `dazu` : ce que l'écran a lu lui-même ({ DRAN, FAELLE, MA }) ; absent = « nicht gelesen », et la liste le dit.
import { zielFuer } from "../../../lib/entscheidungen.js"; import { ansichtenVon } from "../../../lib/roles.js";
import { aufschuebeLesen } from "../../../lib/smart/aufschub.js";
import { VORWARNUNG } from "./worte.js";
import { faelleDesProfils } from "../../planspiel1215/host/plan1222/stunde/anschluss.js";
import { geraeteSpeicher } from "../../smart/speicher.js";
import { abgleichStand, eigeneMessung, erledigtHier, gemesseneRegeln, messungJetzt, nichtSelbst, standMitEigenen, zustandStand } from "../../zwillingZustand/zustand.js"; import { verlaufAkteur } from "../../../lib/verlauf.js";
import { wasLiegtBei } from "./liste.js";
import { quellenFertig } from "./quellenStand.js";

/** Un préavis (« Frist morgen: … ») est l'ombre d'un autre fait : le serveur le nomme, la file de la coque ne garde pas ce nom. Il lui est rendu ici, avec le lieu et la personne de ce fait. */
function mitQuelle(faelle, stand) {
  if (!faelle || !faelle.some((f) => f.regel === VORWARNUNG)) return faelle;
  const roh = new Map(((stand && stand.fakten) || []).map((f) => [String(f.id).toLowerCase(), f]));
  return faelle.map((f) => { const d = f.regel === VORWARNUNG && ((roh.get(String(f.id).toLowerCase()) || {}).daten || {}); if (!d || !d.quelle_regel) return f;
    const id = String(d.quelle_fakt || ""), q = (roh.get(id.toLowerCase()) || {}).daten || {};
    return { ...f, quelle: { id: id.replace(/^kompass:/, ""), regel: d.quelle_regel }, baustelle: f.baustelle || q.baustelle || null, person: f.person || q.person || null, sid: f.sid || q.sid || null, tag: f.tag || q.tag || null, beginn: f.beginn || q.beginn || null }; });
}
/**
 * Un compte à plusieurs profils : le serveur ne sert que la file du profil PRINCIPAL (fix:nur_hauptprofil_1213). Dans un autre de ses profils, la liste prend ce que
 * CETTE app a mesuré avec les droits de ce profil, les faits de ses règles à lui. Un profil que le compte n'a pas, ou rien de mesuré : comme avant, « nicht gelesen ».
 */
export function standFuer(profil, stand, { messung = messungJetzt(), akteur = verlaufAkteur() } = {}) {
  if (!stand || stand.ich.includes(profil) || !messung || !akteur || akteur.drole !== profil || !(akteur.droles || []).includes(profil)) return stand;
  // ce que ce profil ne mesure pas lui-même (« Rechnung fehlt » sans l'écran des LN) : le nombre que CE compte a déjà reçu du serveur, si la règle va aussi à ce profil
  const fremd = nichtSelbst(profil).filter((r) => ansichtenVon(profil).includes(zielFuer(r, profil))), dazu = stand.fakten.filter((f) => f && fremd.includes(f.regel));
  return { ich: [profil], gelesenAm: stand.gelesenAm, fakten: [...dazu, ...messung.fakten.filter((f) => !fremd.includes(f.regel) && (f.inhaber || []).includes(profil)).map((f) => ({ ...f, id: `kompass:${f.id}`, quelle: "kompass" }))] };
}
/** `speicher` : où sont les reports (celui du Kompass par défaut : par compte quand sa clé est allumée, sinon l'appareil) ; `dazu.SPAETER` passe avant, par exemple une liste lue au serveur (S2). */
export function teileAusApp(profil, { jetzt = Date.now(), dazu = {}, stand: roh = zustandStand(), speicher = geraeteSpeicher() } = {}) {
  // was hier eben gemessen wurde, steht gleich darin ; ganz ist es, wenn alle Quellen da sind und der Server nichts anderes mehr sagen kann (sonst : wenn er geantwortet hat)
  const eigene = abgleichStand() || erledigtHier().size ? standMitEigenen(profil, roh) : null, stand = eigene ? eigene.stand : standFuer(profil, roh), alles = quellenFertig(profil), ruhig = !abgleichStand() || (!!eigene && eigene.gewiss), tot = alles && abgleichStand() === "fehler";   // `tot` : le serveur ne répond pas ; ce que cet appareil a mesuré est là, le nombre ne l'attend plus
  const f = faelleDesProfils(profil, stand, { jetzt: new Date(jetzt), speicher: null });   // la file entière : la liste met elle-même les reports à part
  f.faelle = mitQuelle(f.faelle, stand); const eigen = f.faelle && eigeneMessung(profil, stand);
  return { SPAETER: aufschuebeLesen(speicher), ...dazu, FILES: { ...(dazu.FILES || {}), [profil]: { faelle: f.faelle, ...(eigen ? { ungelesen: eigen.ungelesen } : {}), am: f.am, grund: f.faelle ? null : "nicht gelesen", abgeglichen: gemesseneRegeln() !== null && alles && ruhig, abgleicht: !alles || (!ruhig && abgleichStand() === "laeuft"), ...(tot ? { abgleichTot: true } : {}) } } };
}
/** La liste d'un profil depuis l'app, en un appel. */
export const listeAusApp = (profil, { jetzt = Date.now(), personId = null, ...o } = {}) => wasLiegtBei({ profil, personId, jetzt, teile: profil === "mitarbeiter" ? o.dazu || {} : teileAusApp(profil, { jetzt, ...o }) });
