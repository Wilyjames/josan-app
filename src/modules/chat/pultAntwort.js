// ============================================================
//  01.11.2026 · r363.8 — LA RÉPONSE DU PULT VA AU PROPRIÉTAIRE DU FIL.
//
//  CONSTAT (Deploy, Staging, build 5640c48a4, sonde WF5) : un Mitarbeiter
//  écrit à l'Abteilung « Kraftstoff » (fil `a_kraftstoff_<slug>`, clé
//  `chat:konv:*`). Le profil Kraftstoff ouvre ce fil dans son Posteingang
//  (`DispoPosteingang`) et répond — et la réponse part dans `state:msgs`, au
//  nom d'UN AUTRE homme (toujours le même), que le propriétaire du fil ne
//  voit jamais et que l'autre homme, lui, lit chez lui.
//
//  CAUSE (code, pas le déménagement) : l'écran « Mitteilungen » monte TROIS
//  composants l'un sous l'autre (App.jsx, `view==="msgs"`) : les fils de
//  chantier, le Posteingang des Abteilungen (n°440, 8c629a36e, 12.09) et
//  l'ancien fil MA↔Disposition `MsgsView` (premier commit). `MsgsView` a sa
//  propre zone d'écriture, liée à SA sélection `sel` — qui vaut d'office le
//  PREMIER Mitarbeiter du registre (`useState(mas[0]?.id)`) et ignore le fil
//  ouvert au-dessus. Écrire dans cette zone pendant qu'un fil d'Abteilung est
//  ouvert posait donc `{maId: <premier MA>, topic: <premier sujet du profil>}`
//  dans `state:msgs`. Le chemin `kv_zeilen_setzen` n'a fait que transporter
//  fidèlement ce que l'écran lui donnait.
//
//  RÈGLE : tant qu'un fil d'Abteilung est ouvert, le destinataire d'une
//  réponse est le PROPRIÉTAIRE de ce fil, lu dans le fil lui-même (`konvId`,
//  et la fiche `maId` qu'il porte) — jamais la sélection d'un autre écran,
//  jamais « le premier trouvé ». La réponse va là où l'homme a écrit et où il
//  lit : `chat:konv:<konvId>`, par la même porte que le composant du fil
//  (`chatRepository.dispoSenden`). Aucune ligne n'est écrite dans
//  `state:msgs` sur ce chemin.
//
//  Sans fil ouvert, `MsgsView` garde EXACTEMENT son comportement d'hier.
// ============================================================
import { slug } from "../../lib/format.js";
import { maByName } from "../../lib/lohn.js";   // AUDIT-1111 komm C6 (lecture seule)
import { abteilungAusKonvId, istAbteilungFaden, partnerAus } from "./logic.js";

const clean = (s) => String(s == null ? "" : s).trim();

/** Le propriétaire d'un fil d'Abteilung, lu dans le FIL : sa fiche `maId`
 *  si le registre la connaît, sinon le slug du `konvId` — à la condition
 *  qu'UN SEUL homme du registre y réponde. Deux candidats (homonymes au slug)
 *  → `maId: null` : on ne devine pas, on ne prend pas le premier. */
export function pultFadenInhaber(faden, mitarbeiter = []) {
  if (!faden) return null;
  const konvId = clean(faden.konvId || faden.id);
  if (!istAbteilungFaden(konvId)) return null;
  const t = abteilungAusKonvId(konvId);
  if (!t) return null;
  const liste = (Array.isArray(mitarbeiter) ? mitarbeiter : []).filter(Boolean);
  const maIdFaden = clean(faden.maId);
  const perId = maIdFaden ? liste.find((m) => clean(m.id) === maIdFaden) : null;
  if (perId && slug(perId.name) === t.werSlug) {
    return { konvId, abteilungId: t.abteilungId, maId: clean(perId.id), name: perId.name };
  }
  const perSlug = liste.filter((m) => slug(m && m.name) === t.werSlug);
  if (perSlug.length === 1) {
    return { konvId, abteilungId: t.abteilungId, maId: clean(perSlug[0].id), name: perSlug[0].name };
  }
  return { konvId, abteilungId: t.abteilungId, maId: null, name: clean(faden.wer) || t.werSlug };
}

/** Où va ce que le Pult écrit dans la zone de `MsgsView`.
 *   · un fil d'Abteilung ouvert → `{weg:"faden", konvId, maId, name}` ;
 *   · sinon → `{weg:"msgs", maId: sel, name}` (le chemin d'hier, inchangé). */
export function pultAntwortZiel({ pultFaden = null, sel = "", mitarbeiter = [] } = {}) {
  const inhaber = pultFadenInhaber(pultFaden, mitarbeiter);
  if (inhaber) return { weg: "faden", ...inhaber };
  const ma = (mitarbeiter || []).find((m) => m && m.id === sel);
  return { weg: "msgs", maId: sel || "", name: (ma && ma.name) || "" };
}

/** La cloche d'un fil : l'id que le FIL porte (`team[i].id`) a le dernier mot
 *  sur une recherche par nom — `maByName` rend le premier homonyme. */
export function fadenGlockenEmpfaenger(data, team, michName) {
  return (team || [])
    .filter((m) => m && m.name && m.name !== michName)
    .map((m) => {
      const p = partnerAus(data, m.name);
      if (clean(m.id)) return { ...p, id: clean(m.id) };
      // AUDIT-1111 komm C6 : hors registre, partnerAus rend slug(nom) — une adresse que
      // personne ne porte. On ne sonne pas une adresse inventée, et on le dit.
      if (!maByName(data && data.stammdaten, m.name)) {
        console.warn("[chat] Glocke: kein Eintrag im Register für", m.name);
        return null;
      }
      return p;
    })
    .filter(Boolean);
}

/** Envoi de la zone de `MsgsView` quand un fil d'Abteilung est ouvert : la
 *  même porte que le composant du fil, le destinataire du fil, et RIEN dans
 *  `state:msgs`. Rend la réponse de la porte, ou `null` hors fil. */
export async function pultAntwortSenden({ ziel, text, vonId = null, vonName = "", drole = null, schreibRechte = null, nurLesen = false, chat }) {
  if (!ziel || ziel.weg !== "faden" || !chat) return null;
  const t = clean(text);
  if (!t) return null;
  return chat.dispoSenden(ziel.konvId,
    { text: t, vonId, vonName: vonName || drole || "" },
    { drole, schreibRechte, nurLesen, empfaenger: ziel.maId ? [{ id: ziel.maId, name: ziel.name }] : [] });
}
