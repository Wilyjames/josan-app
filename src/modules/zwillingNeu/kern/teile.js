// ZWILLING NEU — ce que l'app tient déjà, sous les noms du direct, pour wasLiegtBei(). AUCUNE lecture de plus : la file du serveur que la coque
// relit toutes les 2 minutes (zwillingZustand), par la fonction du Planspiel (stunde/anschluss.js), donc avec la même porte de droits et les mêmes « Später ».
// `dazu` : ce que l'écran a lu lui-même ({ DRAN, FAELLE, MA }) ; absent = « nicht gelesen », et la liste le dit.
import { aufschuebeLesen } from "../../../lib/smart/aufschub.js";
import { faelleDesProfils } from "../../planspiel1215/host/plan1222/stunde/anschluss.js";
import { geraeteSpeicher } from "../../smart/speicher.js";
import { zustandStand } from "../../zwillingZustand/zustand.js";
import { wasLiegtBei } from "./liste.js";

/** `speicher` : où sont les reports (celui du Kompass par défaut : par compte quand sa clé est allumée, sinon l'appareil) ; `dazu.SPAETER` passe avant, par exemple une liste lue au serveur (S2). */
export function teileAusApp(profil, { jetzt = Date.now(), dazu = {}, stand = zustandStand(), speicher = geraeteSpeicher() } = {}) {
  const f = faelleDesProfils(profil, stand, { jetzt: new Date(jetzt), speicher: null });   // la file entière : la liste met elle-même les reports à part
  return { SPAETER: aufschuebeLesen(speicher), ...dazu, FILES: { ...(dazu.FILES || {}), [profil]: { faelle: f.faelle, am: f.am, grund: f.faelle ? null : "nicht gelesen" } } };
}
/** La liste d'un profil depuis l'app, en un appel. */
export const listeAusApp = (profil, { jetzt = Date.now(), personId = null, ...o } = {}) => wasLiegtBei({ profil, personId, jetzt, teile: profil === "mitarbeiter" ? o.dazu || {} : teileAusApp(profil, { jetzt, ...o }) });
