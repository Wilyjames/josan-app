// ============================================================
//  LOT 523 (08.10.2026), CLASSE A : LE LECTEUR DU MITARBEITER N'AVAIT PAS
//  D'ECRIVAIN.
//
//  MESURE. La section « MEINE UNTERWEISUNGEN & SCHULUNGEN » lisait la table
//  public.schulungen. Rien ne remplit cette table pour un homme : la
//  Verwaltung enregistre ses Schulungen dans le magasin state:verwaltung
//  (verwaltungRepository.schulungSpeichern, cle `schulungen`), et le miroir
//  vers la table ne part que sous le drapeau v2:write_to = tables, sans
//  jamais porter mitarbeiter_id (la correspondance des identifiants n'existe
//  pas). La politique schulungen_eigene_select ne trouvait donc aucune ligne,
//  et l'ecran affirmait « Noch keine Unterweisung eingetragen » a un homme
//  instruit.
//
//  CE QUE LE MITARBEITER PEUT LIRE, SANS DROIT NOUVEAU. state:verwaltung est
//  lisible par tout compte connecte (app_state_lesbar, migration
//  20260912130000 : seule l'ECRITURE est reservee a verwaltung.write), et la
//  session du Mitarbeiter le lit deja pour la Vorlage du Urlaubsantrag. Le
//  dossier medical n'y vit plus depuis le n°403 (02.09) : il est dans
//  state:personalakte, ferme par RLS. On lit donc la vraie source, et l'ecran
//  ne montre que SES lignes : celles qui le nomment, et la Gruppenschulung
//  qui ne nomme personne (n°425, decision 19 : « alle » veut dire chacun).
//
//  CE QU'IL DIT QUAND IL NE PEUT PAS. « Aucune » et « non lisible » sont deux
//  verdicts distincts : `ok: false` porte TOUJOURS la phrase de la cause
//  (quelle source, pourquoi illisible), jamais un zero.
//
//  Ce module est pur (aucun client, aucun DOM) : un banc le lit tel quel.
// ============================================================
import { unterweisungStand } from "./unterweisung-stand.js";

/** La source que la Verwaltung ecrit. Litterale ici : importer le
 *  repository de la Verwaltung tirerait tout le module dans un banc. */
export const UNTERWEISUNG_QUELLE = "state:verwaltung";

/** Les causes d'illisibilite, en allemand, passees a `tt` au rendu. */
export const UW_GRUND = Object.freeze({
  KEIN_PROFIL: "Dein Konto ist mit keinem Mitarbeiter-Profil verknüpft, die Schulungen der Verwaltung lassen sich dir nicht zuordnen.",
  ABLAGE_FEHLT: "Deine Schulungen und Unterweisungen von der Verwaltung konnten gerade nicht geladen werden. Versuch es später noch einmal.",
  LISTE_UNLESBAR: "Die Schulungsliste der Verwaltung hat eine unlesbare Form.",
});

const txt = (v) => (v == null ? "" : String(v).trim());

/** Les Unterweisungen d'UN Mitarbeiter, lues dans le magasin de la
 *  Verwaltung. Rend `{ ok, zeilen, grund }`.
 *  · `ablage` : la valeur lue a state:verwaltung (null = rien n'a pu etre lu) ;
 *  · `maId`   : l'identifiant du dossier du Mitarbeiter connecte. */
export function unterweisungenAusAblage(ablage, maId, heute = new Date()) {
  const id = txt(maId);
  if (!id) return { ok: false, zeilen: [], grund: UW_GRUND.KEIN_PROFIL };
  if (!ablage || typeof ablage !== "object" || Array.isArray(ablage))
    return { ok: false, zeilen: [], grund: UW_GRUND.ABLAGE_FEHLT };
  // Le magasin normalise `schulungen` a [] (repository, norm) : une cle
  // absente veut dire que la Verwaltung n'a encore rien ecrit, un vrai zero.
  const liste = ablage.schulungen == null ? [] : ablage.schulungen;
  if (!Array.isArray(liste)) return { ok: false, zeilen: [], grund: UW_GRUND.LISTE_UNLESBAR };
  const zeilen = liste
    .filter((s) => s && typeof s === "object" && !s.deletedAt)
    .filter((s) => (txt(s.mitarbeiterId) ? txt(s.mitarbeiterId) === id : true))
    .map((s) => {
      const ablaufAm = s.ablaufAm || null;
      return {
        id: txt(s.id) || txt(s.thema),
        thema: txt(s.thema),
        datum: s.von || s.datum || null,
        bis: s.bis || s.bisDatum || null,
        ablaufAm,
        notiz: txt(s.notiz) || null,
        // la Gruppenschulung : elle ne nomme personne, elle vaut pour chacun
        gruppe: !txt(s.mitarbeiterId),
        ...unterweisungStand(ablaufAm, heute),
      };
    })
    .sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")));
  return { ok: true, zeilen, grund: null };
}

/** Ajoute les lignes de la table que le magasin ne porte pas deja (source_key = id de la ligne du magasin : pas de doublon).
 *  A3-lib-03 (13.11) : la politique NE suffit PAS — schulungen_select et schulungen_eigene_select s'ADDITIONNENT, un compte
 *  qui porte schulungen.select recevait les lignes des AUTRES et les effacees. `nurEigene` (vrai par defaut ; l'appelant le
 *  lit a l'interrupteur `unterweisung:nur_eigene`, AUS = faux = comme avant) ne garde que la ligne vivante qui NOMME `maId`. */
export function tabellenZeilenErgaenzen(ausAblage, tabellenZeilen, heute = new Date(), { maId = "", nurEigene = true } = {}) {
  if (!ausAblage || !ausAblage.ok || !Array.isArray(tabellenZeilen) || !tabellenZeilen.length) return ausAblage;
  const bekannt = new Set(ausAblage.zeilen.map((z) => z.id));
  const neu = tabellenZeilen
    .filter((z) => z && !bekannt.has(txt(z.source_key)) && !bekannt.has(txt(z.id)) && (!nurEigene || (!z.deleted_at && !!txt(maId) && txt(z.mitarbeiter_id) === txt(maId))))
    .map((z) => ({
      id: txt(z.id), thema: txt(z.thema), datum: z.datum || null, bis: null,
      ablaufAm: z.ablauf_am || null, notiz: txt(z.notiz) || null, gruppe: false,
      ...unterweisungStand(z.ablauf_am, heute),
    }));
  if (!neu.length) return ausAblage;
  return { ...ausAblage, zeilen: [...ausAblage.zeilen, ...neu]
    .sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || ""))) };
}
