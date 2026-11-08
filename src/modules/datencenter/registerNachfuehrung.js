// ============================================================
//  K2 · 01.10.2026, LE REGISTRE SUIT L'ÉCRITURE DE SON DOMAINE.
//  (Concept Datencenter v3 §13 ; mission K2, livrable ① ; et la règle de la
//  maison : une règle que rien n'appelle ne vaut rien.)
//
//  LE DÉCLENCHEUR, ET POURQUOI CELUI-LÀ. Une pièce de Tankbeleg naît par six
//  portes différentes du module Kraftstoff (dépôt de Beleg, Beleg direct,
//  fichiers ajoutés, retrait, restauration…). Brancher le registre dans
//  chacune ferait six copies d'un même geste, et la septième porte l'oublierait.
//  Le seul point par où passe TOUTE écriture d'une clé est `sSet`, et la maison
//  y a déjà son écouteur (`aufSchreiben`, celui que le Datencenter emploie pour
//  la clause 20). La Nachführung écoute donc l'ÉCRITURE elle-même : quand la
//  clé source d'un domaine allumé est écrite DANS CE NAVIGATEUR, le semis de ce
//  domaine (et de lui seul) rejoue, après un court silence qui regroupe une
//  rafale d'écritures. Le semis est idempotent (K1) : rejouer n'inscrit rien
//  de neuf, et une pièce neuve est inscrite.
//
//  POURQUOI SEULEMENT LES ÉCRITURES LOCALES. Le navigateur qui a écrit la
//  pièce l'inscrit ; les autres la recevront par le registre lui-même. Faire
//  écrire chaque navigateur ouvert sur chaque écriture d'un collègue
//  multiplierait les écritures concurrentes du même blob.
//
//  QUI LE LANCE : `registerNachfuehrerStarten`, appelé UNE fois au démarrage
//  de l'application (ligne d'hôte dans `src/main.jsx`, rapportée par ancre de
//  texte : ce fichier ne touche à aucun hôte). Tant qu'elle n'est pas posée,
//  la Nachführung est un déclencheur livré et NON branché, et le rapport le
//  dit. QUI REÇOIT : le registre (`state:dokumentregister` et ses Zeiger),
//  donc le Datencenter et tout lecteur du contrat, qui lisent la pièce par sa
//  fiche, et le journal (`dokumentregister_saat`, une ligne par passage qui a
//  écrit quelque chose).
//
//  UNE ÉCRITURE QUI ÉCHOUE NE DÉFAIT RIEN (doctrine B) : la pièce reste chez
//  sa source, intacte, et le passage suivant l'inscrira.
// ============================================================
import { aufSchreiben } from "../../lib/storage.js";
import { domaenenFuerSchluessel } from "./domaenen.js";

// 28.10.2026 · R3.5.5 · Audit P20 — l'écouteur posé au démarrage reste léger
// (`aufSchreiben` + la table des domaines, sans import). Les producteurs
// (semis, propositions, et derrière eux repository, lecteur, registre,
// semaine, postfach LN) viennent au PREMIER passage, quand une clé source est
// écrite dans ce tab. Un import qui échoue tombe dans le `catch` du passage :
// le rapport le dit, et le passage suivant réessaie (doctrine B).
const saatLaden = () => import("./registerSaat.js");
const vorschlagLaden = () => import("./vorschlagLauf.js");

/** Le dernier rapport de chaque domaine, pour qui veut savoir ce que la
 *  Nachführung a fait (le panneau `?saat=1`, un banc). */
const letzte = new Map();
export const nachfuehrungsBericht = (domaene) => letzte.get(domaene) || null;

/**
 *  INSTALLE L'ÉCOUTEUR. Rend la fonction qui le retire.
 *
 *    registerNachfuehrerStarten({ weeksLesen, von, warteMs })
 *
 *  `weeksLesen()` rend le plan courant (les LN en ont besoin pour leurs
 *  Schichten ; les Tankbelege non). `von` est l'acteur du journal : une
 *  PERSONNE, ou `null` quand la session ne la connaît pas, jamais un rôle.
 */
export function registerNachfuehrerStarten({ weeksLesen = () => [], von = null, warteMs = 1500 } = {}) {
  const geplant = new Map();
  const laufend = new Set();
  const lauf = async (d) => {
    geplant.delete(d.id);
    if (laufend.has(d.id)) { plane(d); return; }
    laufend.add(d.id);
    try {
      const weeks = (() => { try { const w = weeksLesen(); return Array.isArray(w) ? w : []; } catch { return []; } })();
      // 26.10.2026 · W2 P02 — seules les sources que le domaine LIT (`d.lesen`)
      // partent : pour les Tankbelege, `state:fuelreq` au lieu des seize magasins.
      const { registerSaen } = await saatLaden();
      const bericht = await registerSaen({ weeks, dry: false, module: [...d.module], quellen: d.lesen ? [...d.lesen] : null,
        von: typeof von === "function" ? von() : von });
      letzte.set(d.id, { am: bericht.gelesenAm, dokumente: bericht.dokumente, zeiger: bericht.zeiger,
        fehler: bericht.fehler, vollstaendig: bericht.vollstaendig });
      // K3 : une pièce NEUVE au registre reçoit ses propositions de rattachement
      // (décision 55). Le passage est idempotent et ne fait sonner personne deux
      // fois ; un échec ne défait pas l inscription.
      if (bericht.dokumente && bericht.dokumente.neu > 0) {
        try {
          const { vorschlaegeErzeugen } = await vorschlagLaden();
          const v = await vorschlaegeErzeugen({ weeks, von: typeof von === "function" ? von() : von });
          letzte.set(d.id, { ...letzte.get(d.id), vorschlaege: { gesetzt: v.gesetzt, schon: v.schon, abgelehnt: v.abgelehnt.length } });
        } catch (e) {
          letzte.set(d.id, { ...letzte.get(d.id), vorschlaege: { fehler: String((e && e.message) || e) } });
        }
      }
    } catch (e) {
      letzte.set(d.id, { am: new Date().toISOString(), fehler: { nach: "lauf", text: String((e && e.message) || e) } });
    } finally {
      laufend.delete(d.id);
    }
  };
  const plane = (d) => {
    if (geplant.has(d.id)) clearTimeout(geplant.get(d.id));
    geplant.set(d.id, setTimeout(() => { lauf(d); }, Math.max(0, Number(warteMs) || 0)));
  };
  const ab = aufSchreiben((key) => {
    for (const d of domaenenFuerSchluessel(key)) plane(d);
  });
  return () => {
    try { ab(); } catch { /* déjà retiré */ }
    for (const t of geplant.values()) clearTimeout(t);
    geplant.clear();
  };
}
