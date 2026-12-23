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
import { schalterAn } from "../../lib/schalterKarte.js";

// 28.10.2026 · R3.5.5 · Audit P20 — l'écouteur posé au démarrage reste léger
// (`aufSchreiben` + la table des domaines, sans import). Les producteurs
// (semis, propositions, et derrière eux repository, lecteur, registre,
// semaine, postfach LN) viennent au PREMIER passage, quand une clé source est
// écrite dans ce tab. Un import qui échoue tombe dans le `catch` du passage :
// le rapport le dit, et le passage suivant réessaie (doctrine B).
const saatLaden = () => import("./registerSaat.js");
const vorschlagLaden = () => import("./vorschlagLauf.js");

// V6.verw.2 (17.12.2026, B5) — LE NIVEAU RÉGLÉ GOUVERNE L'INSCRIPTION ET LES PROPOSITIONS (D4.datencenter.registerNachfuehrung).
// Seulement sous concept:vernetzung_1217 + vernetzung:wirkung_verw_1217 : clés AUS, rien n'est importé, rien ne change.
// Clés AN : un niveau jamais réglé ne change rien (lauf.js automatikStufe → null). Réglé sous 4, l'inscription ne part plus
// seule : un semis à blanc compte les pièces neuves et le Zwilling demande le Ja (wirkung/verwRegister.js). Sous 2, aucune
// proposition de Zeiger ne part.
const ABLAUF_NACHFUEHRUNG = "D4.datencenter.registerNachfuehrung";
const vernetzungAn = () => { try { return schalterAn("concept:vernetzung_1217") === true && schalterAn("vernetzung:wirkung_verw_1217") === true; } catch { return false; } };
async function automatik(schritt) {
  if (!vernetzungAn()) return null;
  try { const m = await import("../../lib/vernetzung/lauf.js"); return m.automatikStufe({ ablauf: ABLAUF_NACHFUEHRUNG, schritt }); } catch { return null; }
}
const suchenServerAn = () => { try { return schalterAn("zuordnung:suchen_server_1223") === true; } catch { return false; } };
const wartend = new Map();
let kontext = null;
/** V6.verw.2 : les domaines dont l'inscription attend un Ja (niveau réglé sous 4). */
export const nachfuehrungWartend = () => [...wartend.values()].map((w) => ({ domaene: w.d.id, neu: w.neu, stufe: w.stufe }));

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
  kontext = { weeksLesen, von };
  const lauf = async (d) => {
    geplant.delete(d.id);
    if (laufend.has(d.id)) { plane(d); return; }
    laufend.add(d.id);
    try {
      const weeks = (() => { try { const w = weeksLesen(); return Array.isArray(w) ? w : []; } catch { return []; } })();
      const vonWert = typeof von === "function" ? von() : von;
      const stufe = await automatik("datencenter.registerNachfuehren");   // V6.verw.2 : null = comme avant
      if (stufe != null && stufe < 4) await nurZaehlen(d, weeks, vonWert, stufe);
      else await einschreiben(d, weeks, vonWert);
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

/** L'inscription et ses propositions : le corps d'avant V6.verw.2. Sous les clés, les propositions ne partent pas sous 2. */
async function einschreiben(d, weeks, vonWert) {
  // 26.10.2026 · W2 P02 — seules les sources que le domaine LIT (`d.lesen`)
  // partent : pour les Tankbelege, `state:fuelreq` au lieu des seize magasins.
  const { registerSaen } = await saatLaden();
  const bericht = await registerSaen({ weeks, dry: false, module: [...d.module], quellen: d.lesen ? [...d.lesen] : null,
    von: vonWert });
  letzte.set(d.id, { am: bericht.gelesenAm, dokumente: bericht.dokumente, zeiger: bericht.zeiger,
    fehler: bericht.fehler, vollstaendig: bericht.vollstaendig });
  // K3 : une pièce NEUVE au registre reçoit ses propositions de rattachement
  // (décision 55). Le passage est idempotent et ne fait sonner personne deux
  // fois ; un échec ne défait pas l inscription.
  if (bericht.dokumente && bericht.dokumente.neu > 0) {
    const vStufe = await automatik("datencenter.vorschlaegeAuto");   // V6.verw.2 : null = comme avant
    if (vStufe != null && vStufe < 2) return bericht;
    if (suchenServerAn()) return bericht;   // C2-BLOCKADEN 23.12 : le serveur cherche chaque heure ; ce navigateur ne propose plus en double
    try {
      const { vorschlaegeErzeugen } = await vorschlagLaden();
      const v = await vorschlaegeErzeugen({ weeks, von: vonWert });
      letzte.set(d.id, { ...letzte.get(d.id), vorschlaege: { gesetzt: v.gesetzt, schon: v.schon, abgelehnt: v.abgelehnt.length } });
    } catch (e) {
      letzte.set(d.id, { ...letzte.get(d.id), vorschlaege: { fehler: String((e && e.message) || e) } });
    }
  }
  return bericht;
}

/** V6.verw.2 : niveau réglé sous 4 — un semis à blanc compte les pièces neuves ; l'inscription attend le Ja. */
async function nurZaehlen(d, weeks, vonWert, stufe) {
  const { registerSaen } = await saatLaden();
  const probe = await registerSaen({ weeks, dry: true, module: [...d.module], quellen: d.lesen ? [...d.lesen] : null, von: vonWert });
  const neu = (probe.dokumente && probe.dokumente.neu) || 0;
  if (neu > 0) wartend.set(d.id, { d, neu, stufe }); else wartend.delete(d.id);
  letzte.set(d.id, { am: probe.gelesenAm, dokumente: probe.dokumente, zeiger: probe.zeiger, fehler: probe.fehler,
    vollstaendig: probe.vollstaendig, wartet: neu > 0, stufe });
}

/** V6.verw.2 : l'inscription d'un domaine en attente, après le Ja — le même chemin que l'inscription seule. */
export async function nachfuehrungNachholen(domaene) {
  const w = wartend.get(String(domaene || ""));
  if (!w || !kontext) throw new Error("nichts_wartet");
  const weeks = (() => { try { const x = kontext.weeksLesen(); return Array.isArray(x) ? x : []; } catch { return []; } })();
  const v = kontext.von;
  const bericht = await einschreiben(w.d, weeks, typeof v === "function" ? v() : v);
  wartend.delete(w.d.id);
  return { domaene: w.d.id, neu: (bericht.dokumente && bericht.dokumente.neu) || 0 };
}
