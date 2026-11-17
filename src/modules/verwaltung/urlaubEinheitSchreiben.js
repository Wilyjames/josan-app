// ============================================================
//  T44 · P1 P54 (d2) · 3/3 — LA PORTE D'ÉCRITURE DE LA CONVERSION.
//
//  M5 (gsb5, point 4) : « l'écriture passe par l'APP — une fonction du
//  repository, tracée au Verlauf — jamais par SQL ». Cette porte-ci EST cette
//  fonction. Elle vit dans son propre module, et je dis pourquoi : le fichier
//  `repository.js` est cité PAR NUMÉRO DE LIGNE par les bancs « le 1:1 » de
//  SIM5 (4122 lignes, à l'unité) ; il ne peut donc pas gagner une méthode.
//  Même magasin, même clé, même trace : seule l'adresse du code diffère.
//
//  POURQUOI PAS `urlaubSpeichern`, puisqu'elle écrit déjà des comptes. Mesuré,
//  pas supposé : elle RECONSTRUIT le compte champ par champ à partir de
//  `bisher` (le compte DÉJÀ au magasin) et d'une liste fermée de champs lus sur
//  l'argument — `anspruch`, `genommen`, `uebertrag`, `jahr`. Un champ inconnu
//  de cette liste (`einheit`, `convertiAm`) survit s'il est déjà au magasin,
//  mais il ne peut pas y ENTRER par cette porte : il est jeté en silence.
//  (C'est l'exact complément du banc ㉑ : la fiche § 10.9 a raison sur la
//  SURVIE, et c'est bien une porte d'entrée qui manquait.)
//
//  L'ORDRE, qui ne se négocie pas : **mesurer en lecture seule
//  (`umstellungMessen`) → montrer au propriétaire → écrire en une fois**.
//  Cette porte est la troisième marche, et elle reste ÉTEINTE : sans les deux
//  clés, elle ne lit même pas le magasin et rend `0`.
//
//  CE QU'ELLE NE FAIT PAS, ET C'EST VOULU :
//   · elle n'écrit QUE les comptes convertibles — les autres ne sont pas
//     réécrits du tout (pas même à l'identique) ;
//   · elle ne touche jamais `genommenJahre` ni `anspruch` : années closes et
//     décision humaine restent intactes (`kontoUmstellen`) ;
//   · rejouée, elle ne fait rien et ne réécrit pas `convertiAm` : le second
//     passage mesure « déjà en jours-personne » et s'arrête.
//
//  droits : `urlaubkonto` (lecture seule d'un droit existant — la même clé que
//  `urlaubSpeichern`, aucune clé neuve, aucun droit ajouté ni retiré).
//
//  Fiche : docs/schalter/lohn-urlaub-regel-tage.md
// ============================================================
import { sGet, sSet } from "../../lib/storage.js";
import { logEreignis, ohneWarten, verlaufAkteur } from "../../lib/verlauf.js";
import { darfSchreiben } from "../../lib/roles.js";
import { urlaubRegelTageAn } from "../../lib/arbeitstage.js";
import { kontoEinheit, kontoMessen, kontoUmstellen, EINHEIT_PERSON } from "./urlaubEinheit.js";
//  Un seul sens : ce module lit la clé du repository, le repository ne connaît
//  pas ce module. Si un jour il doit l'appeler, la clé déménage d'abord.
import { VERWALTUNG_KEY } from "./repository.js";

export const EINHEIT_AKTION = "urlaub_einheit_umgestellt";
export const EINHEIT_BEREICH = "urlaubkonto";

export const UMSTELLUNG_AUS = "aus";
export const UMSTELLUNG_KEIN_RECHT = "kein recht";
export const UMSTELLUNG_NICHTS = "nichts umzustellen";
export const UMSTELLUNG_OK = "umgestellt";

/** Trace best-effort, calquée sur `spure` du repository — jamais bloquante :
 *  une cloche muette ne doit pas faire échouer une écriture déjà faite. */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: "verwaltung", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[verwaltung] Verlauf unité", err); }
}

/** LA CONVERSION, écrite en une fois.
 *
 *  @param mitarbeiter  les fiches (il faut `id` et le calendrier de travail)
 *  @param akteur       qui agit — pour `vorher/nachher` au Verlauf
 *  @param drole        le droit de l'acteur ; absent = pas de contrôle ici
 *                      (l'appelant l'a déjà fait, comme ailleurs dans ce module)
 *  @param jetzt        l'horloge, injectable pour le banc
 *  @param regel        la règle appliquée, écrite au compte et à la trace
 *  @returns { geschrieben, zeilen, grund }
 */
export async function einheitUmstellen({ mitarbeiter = [], akteur = null, drole = null,
  jetzt = null, regel = null } = {}) {
  //  Éteint : on ne lit même pas le magasin.
  if (!urlaubRegelTageAn()) return { geschrieben: 0, zeilen: [], grund: UMSTELLUNG_AUS };
  if (drole != null && !darfSchreiben(EINHEIT_BEREICH, drole)) {
    return { geschrieben: 0, zeilen: [], grund: UMSTELLUNG_KEIN_RECHT };
  }
  const wann = jetzt || new Date().toISOString();
  const S = (await sGet(VERWALTUNG_KEY, null)) || {};
  const konten = S.urlaubKonto || {};
  const neu = {};
  const zeilen = [];
  for (const m of mitarbeiter || []) {
    if (!m || !m.id) continue;
    const k = konten[m.id];
    if (!k) continue;
    const mess = kontoMessen(k, m);
    if (!mess.umstellbar) continue;
    const umgestellt = kontoUmstellen(k, m, wann, regel);
    if (!umgestellt) continue;
    neu[m.id] = umgestellt;
    zeilen.push({ maId: m.id, jahr: k.jahr ?? null, alt: mess.alt, neu: mess.neu,
      abweichung: mess.abweichung, vorher: kontoEinheit(k), nachher: EINHEIT_PERSON });
  }
  //  Rien à faire : AUCUNE écriture. Rejouée, la porte s'arrête ici.
  if (!zeilen.length) return { geschrieben: 0, zeilen: [], grund: UMSTELLUNG_NICHTS };
  await sSet(VERWALTUNG_KEY, { ...S, urlaubKonto: { ...konten, ...neu } });
  const wer = (akteur && akteur.name) || (verlaufAkteur() && verlaufAkteur().name) || "Verwaltung";
  for (const z of zeilen) {
    //  La ligne dit les DEUX soldes, les DEUX unités et la règle appliquée :
    //  relue dans six mois, elle doit se suffire à elle-même.
    await spure({ aktion: EINHEIT_AKTION, akteur: wer,
      ref: { mitarbeiterId: z.maId, jahr: z.jahr },
      vorher: `${z.alt} (${z.vorher})`,
      nachher: `${z.neu} (${z.nachher})`,
      details: { mitarbeiterId: z.maId, jahr: z.jahr, alt: z.alt, neu: z.neu,
        abweichung: z.abweichung, einheit: z.nachher, regel: regel || null, convertiAm: wann } });
  }
  return { geschrieben: zeilen.length, zeilen, grund: UMSTELLUNG_OK };
}
