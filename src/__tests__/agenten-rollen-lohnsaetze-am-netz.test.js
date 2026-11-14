// ============================================================
//  ROLLEN · L'ÉCRAN CACHE LES TAUX HORAIRES, LE RÉSEAU LES DONNE.
//
//  CE QUI L'A FAIT NAÎTRE. Le n°370 (28.08.2026) a sorti les taux horaires
//  nominatifs de `app:stammdaten` — que nulle serrure ne couvrait — pour
//  `state:lohnsaetze`, que la serrure du 13.08 couvre par son `like
//  'state:lohn%'`. Les n°388 et n°389 ont rendu cette serrure étanche.
//  Depuis, seul un rôle portant la permission `lohn.select` lisait les clés
//  de paie, et la migration du 13.08 en nommait TROIS :
//  `lohn`, `geschaeftsfuehrung`, `administrator` — exactement les trois
//  profils que `DISPO_ALLOW` laisse entrer dans la vue « loehne »
//  (Stundenlöhne). L'écran et le réseau disaient la même chose.
//
//  Le 02.09.2026, la migration Q23
//  (`20260902190000_q23_lohn_lesen_einsatzleitung.sql`) a ajouté un
//  quatrième nom à cette liste :
//
//      insert into public.role_permissions (rolle, permission) values
//        ('einsatzleiter', 'lohn.select')
//
//  Sa raison était nommée et légitime — le Bloc 15 (mission 48) du Wortlaut :
//  « Le suivi doit être accessible au : Lohnmanager ; Einsatzleiter ;
//  Geschäftsführer ; Admin. » Et son propre texte annonçait la limite qu'elle
//  s'imposait : « CE QU'ELLE NE FAIT PAS : elle ne découpe pas les clés de
//  paie en deux étages (le "suivi" d'un côté, les salaires de l'autre) ».
//
//  Or `state:lohnsaetze` ne porte NI Verdienst NI Lohnkosten : elle porte
//  `LOHN_FELDER` — `["loehne","zuschlaege","funktionsZusaetze"]` —, les taux
//  NOMINATIFS, salarié par salarié. En ouvrant le SUIVI, Q23 avait ouvert les
//  BARÈMES par la même porte : ce que l'écran cachait, le réseau le donnait
//  (rubrique A1 du dossier R6 ; étalon fondateur n°155 — la porte du réseau
//  est la vraie). Ce banc a tenu cet écart debout, en `it.fails`, pendant que
//  la question partait à Proprietaire : elle porte sur QUI voit un taux horaire
//  nominatif, donc sur de l'argent, donc elle ne se tranche pas seule.
//
// ============================================================
//  03.09.2026 — PROPRIETAIRE A TRANCHÉ (Q15), ET LES TROIS PREUVES SE RETOURNENT.
//
//  Décision, telle qu'elle est écrite dans
//  `docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-31-2026-09-03.md` et appliquée par
//  `supabase/migrations/20260903091000_q15_lohnsatz_select.sql` : la paie se
//  lit à DEUX ÉTAGES.
//
//   ① les EUROS DU SUIVI (Verdienst, Lohnkosten — `state:lohn`,
//      `state:nachweis`) restent à l'Einsatzleitung : `lohn.select` lui est
//      LAISSÉ, la décision du 02.09 tient entière ;
//   ② les TAUX NOMINATIFS (`state:lohnsaetze`) passent derrière une
//      permission NEUVE, `lohnsatz.select`, tenue aux trois métiers de la
//      paie — `administrator`, `geschaeftsfuehrung`, `lohn` — c'est-à-dire
//      exactement les trois profils que l'écran laissait déjà entrer.
//
//  `app_state_lesbar` gagne donc une branche, EN TÊTE (l'ordre EST la règle :
//  un CASE rend la première branche vraie, et `state:lohnsaetze` satisfait
//  AUSSI le `like 'state:lohn%'` qui la suit).
//
//  CE QUE CELA CHANGE ICI, banc par banc :
//
//  ① et ② lisaient la mauvaise migration. Elles interrogeaient `lohn.select`
//     (13.08 + Q23) et le prédicat du n°403 (02.09) — l'état d'AVANT la
//     décision. Elles lisent maintenant Q15 : la permission qui gouverne les
//     TAUX, et la dernière définition en date de `app_state_lesbar`. L'écart
//     qu'elles mesuraient est comblé, elles redeviennent des `it()` verts —
//     et elles restent des VIGIES : rouvrir `lohnsatz.select` à un quatrième
//     rôle, ou reperdre la branche de tête, les rallume.
//
//  ③ « côté client, la fusion des Stammdaten ignore le profil » est jugée sur
//     le CODE, et le verdict est : LE RÉSEAU SUFFIT, la fusion n'a pas à
//     connaître le profil. Trois faits, tous mesurés plus bas :
//
//     · LA PORTE EST FERMÉE EN AMONT. `stammdatenLesen` fait deux `sGet` ;
//       depuis Q15 celui de `state:lohnsaetze` rend ZÉRO LIGNE à qui n'a pas
//       `lohnsatz.select`, donc `null`, et `verschmelzen(blob, null)` n'a rien
//       à recopier. Ce n'est pas une confiance accordée au serveur : c'est
//       l'étalon n°155 appliqué à l'endroit — la serrure est là où on ne peut
//       pas la contourner en ouvrant la console.
//
//     · LE REPLI NE FUITE PLUS. Le seul autre chemin par lequel un taux
//       pourrait entrer dans la fusion est le blob (garde-fou ③ du n°370 : la
//       clé neuve fait foi, le blob est le repli). Or `app:stammdaten` ne
//       porte plus un seul des trois champs : la migration
//       `20260828120000_n370_…_blob_raeumen.sql` les a retirés en production
//       (en REFUSANT plutôt que d'en perdre un), et `stammdatenSchreiben`
//       repasse `ohneLohnTeil` à CHAQUE écriture — la porte du blob se
//       referme d'elle-même à la première sauvegarde de n'importe qui.
//
//     · UN GARDE POSÉ DANS LA FUSION SERAIT UNE PANNE, pas un correctif, et
//       le banc le JOUE au lieu de l'affirmer. L'effet qui charge (App.jsx
//       l.623, `useEffect` fermé sur `[]`) tourne UNE fois au montage, quand
//       `session` vaut encore `null` (l.375) : `darfLohnsaetze(undefined)`
//       rend `false`, le garde couperait pour TOUT LE MONDE, Lohnmanager
//       compris. Et comme `stammdatenSchreiben` dépose `lohnTeil(sd)` dès que
//       `darfLohnsaetze(drole)` dit oui, la première sauvegarde du
//       Lohnmanager écrirait `{}` sur `state:lohnsaetze` : la disparition
//       silencieuse d'un salaire, que le garde-fou ② du n°370 existe
//       précisément pour empêcher. On ne troque pas une faille contre une
//       panne (règle du 13.08). Le test le montre au centime.
//
//     Sa 3ᵉ assertion d'hier — « `verschmelzen(sd, ls)` cesse de recopier
//     `loehne` » — contredisait de surcroît, mot pour mot, le garde-fou ③
//     épinglé par `src/lib/__tests__/n370-die-loehne-hinter-dem-schloss.test.js`
//     l.61-71. Elle disparaît : un défaut ne se répare pas en en fabriquant
//     un autre chez le voisin.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { bisMarke } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync, readdirSync } from "node:fs";
import { DISPO_ALLOW } from "../lib/roles.js";
import { setDemo, MEM, sSet, sGet } from "../lib/storage.js";
import {
  LOHN_FELDER, LOHNSAETZE_KEY, STAMMDATEN_KEY, darfLohnsaetze, verschmelzen,
  ohneLohnTeil, lohnTeil, stammdatenLesen, stammdatenSchreiben, lohnsaetzeVergessen,
} from "../lib/lohnsaetze.js";
import { VW15_SCHALTER } from "../lib/lohnsaetze.js";   // VW-15 (14.11.2026) : la branche EIN de la clause du nettoyage, plus bas
import { _readFromFuerBank } from "../data/backendFlag.js";   // VW-15 : le levier d'interrupteur du banc

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

const Q23 = lies("../../supabase/migrations/20260902190000_q23_lohn_lesen_einsatzleitung.sql");
const SERRURE_1308 = lies("../../supabase/migrations/20260813120000_app_state_lohn_rollen.sql");
// 03.09 (Q15) : l'étage NEUF — la permission qui gouverne les TAUX horaires.
const Q15_DATEI = "20260903091000_q15_lohnsatz_select.sql";
const Q15 = lies("../../supabase/migrations/" + Q15_DATEI);
// 01.10.2026 · QM1 — le quinzieme profil lit la paie sur ordre de Proprietaire
// (« nn il doit lire ca..pour pouvoir signaler quand linfo est manquante »).
// Les permissions se donnent en DEUX fichiers maintenant, Q15 pour les trois
// roles d hier et celui-ci pour le Qualitaetsmanagement : le banc lit donc la
// SOMME, parce que la regle qu il tient est « qui voit l ecran a le droit au
// serveur », et non « un seul fichier le dit ».
const QM1_DATEI = "20261001120200_qm1_lohn_lesen_qualitaetsmanagement.sql";
const QM1 = lies("../../supabase/migrations/" + QM1_DATEI);
// 12.09.2026 : l'étage qui FERME le contournement par le préfixe de la
// démonstration. C'est lui qui pose désormais la dernière définition de
// `app_state_lesbar` — voir le banc ② et son ② bis.
const DEMO_DATEI = "20260912130000_demo_praefix_umgeht_lohn_und_personal_nicht_mehr.sql";
const DEMO_SQL = lies("../../supabase/migrations/" + DEMO_DATEI);
// 09.10.2026 : `state:lohnkosten` sort de `lohn.select` (statistiker et
// projektmanager lisaient les bulletins par elle). Dernière définition.
const LOHNKOSTEN_DATEI = "20261009150000_lohnkosten_ohne_die_ganze_paie.sql";
const LOHNKOSTEN_SQL = lies("../../supabase/migrations/" + LOHNKOSTEN_DATEI);
const APP = lies("../legacy/App.jsx");
// 03.09 : l'écran du SUIVI — le seul du module Lohn que l'Einsatzleitung ouvre.
const BUERO = lies("../modules/lohn/components/BueroTab.jsx");

/** Les rôles serveur à qui une migration donne la permission nommée. */
const mitRecht = (sql, recht) =>
  [...sql.matchAll(new RegExp("\\(\\s*'([a-z_]+)'\\s*,\\s*'" + recht.replace(".", "\\.") + "'\\s*\\)", "g"))]
    .map((m) => m[1]);

const mitLohnSelect = (sql) => mitRecht(sql, "lohn.select");
/** 03.09 (Q15) : le droit de lire les BARÈMES, distinct de celui du suivi. */
const mitLohnsatzSelect = (sql) => mitRecht(sql, "lohnsatz.select");

/** Le prédicat de la serrure attrape-t-il cette clé ? (texte du 13.08) */
const serrureFaengt = (key) =>
  /like\s+'state:lohn%'/.test(SERRURE_1308) && key.startsWith("state:lohn");

/** Le corps de `app_state_lesbar` tel que cette migration-là le pose. */
const lesbarKorpus = (sql) => {
  const debut = sql.indexOf("create or replace function public.app_state_lesbar");
  if (debut < 0) return "";
  return sql.slice(debut, sql.indexOf("$$;", debut));
};

/** Le fichier de migration qui pose la DERNIÈRE définition de `app_state_lesbar`. */
const letzteLesbarMigration = () => {
  const dir = new URL("../../supabase/migrations/", import.meta.url);
  return readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .filter((f) => readFileSync(new URL(f, dir), "utf8")
      .includes("create or replace function public.app_state_lesbar"))
    .sort()
    .pop();
};

describe("ROLLEN · garde-fou du banc — on mesure bien les vraies sources", () => {
  it("la serrure du 13.08 attrape bien la clé des taux horaires du n°370", () => {
    expect(LOHNSAETZE_KEY).toBe("state:lohnsaetze");
    expect(serrureFaengt(LOHNSAETZE_KEY)).toBe(true);
  });

  it("Q23 ajoute bien un quatrième nom à `lohn.select` — et Q15 ne le lui retire pas", () => {
    expect(mitLohnSelect(SERRURE_1308).sort()).toEqual(
      ["administrator", "geschaeftsfuehrung", "lohn"]
    );
    expect(mitLohnSelect(Q23)).toContain("einsatzleiter");
    // 03.09 (Q15) : la décision du 02.09 tient — l'Einsatzleitung GARDE le
    // suivi. Q15 ne révoque rien, elle ajoute l'étage qui manquait.
    expect(Q15).not.toMatch(/delete\s+from\s+public\.role_permissions/i);
    expect(mitLohnSelect(Q15)).toEqual([]);
  });

  it("SAIN — l'écran tient l'Einsatzleitung hors des TAUX : aucune vue de barème, seulement le suivi", () => {
    const allow = DISPO_ALLOW.einsatzleiter;
    // G40 (Proprietaire 09.11, remplace Q23) : « l'Einsatzleitung ne voit EN AUCUN CAS les salaires » — plus même le suivi.
    expect(allow).not.toContain("lohnauto");
    expect(allow).not.toContain("loehne");          // les Stundenlöhne
    expect(allow).not.toContain("lohn");
    expect(allow).not.toContain("lohnmonat");
    expect(darfLohnsaetze("einsatzleiter")).toBe(false);
  });

  it("SAIN — l'écriture reste fermée : Q23 sépare `lohn.write` et n'y met pas l'Einsatzleitung", () => {
    const ecrit = [...Q23.matchAll(/\(\s*'([a-z_]+)'\s*,\s*'lohn\.write'\s*\)/g)].map((m) => m[1]);
    expect(ecrit.sort()).toEqual(["administrator", "geschaeftsfuehrung", "lohn"]);
    expect(ecrit).not.toContain("einsatzleiter");
    // 03.09 (Q15, § « L'ÉCRITURE N'EST PAS TOUCHÉE ») : la liste voulue et la
    // liste effective coïncidant déjà, aucune branche `lohnsatz.write` n'est
    // née — une seconde vérité à tenir sans un seul verdict changé.
    expect(mitRecht(Q15, "lohnsatz.write")).toEqual([]);
  });

  // 06.09.2026 — RESSERRÉ (BEFUND LNS-005 · décision 31 de Proprietaire). Ce banc
  // épinglait TROIS noms et les trois du n°370 seulement. Le régime du
  // Verpflegungsmehraufwand — `{modus, satz, schwelle, gueltigAb}` — est entré
  // derrière la même serrure : il décide si 14,00 € par jour se VERSENT ou
  // s'impriment seulement, donc c'est un réglage de PAIE. Le laisser dans le
  // blob `app:stammdaten` aurait donné au rôle `verwaltung`, qui n'a aucun
  // droit sur la paie, le pouvoir d'ouvrir un versement.
  //
  // Le banc ne se DÉSARME pas, il se resserre : les trois noms du n°370 sont
  // toujours exigés un par un, la liste reste close (aucun quatrième nom autre
  // que `vma`), et les deux mesures qui comptent — « rien n'atteint ce
  // navigateur » (l.266) et « la porte du blob se referme » (l.289) — bouclent
  // sur `LOHN_FELDER` : elles couvrent donc `vma` d'office, sans une ligne de
  // plus. Un champ ajouté ici sans droit associé ferait rougir celle-ci.
  it("SAIN — les champs déménagés par le n°370 sont les taux nominatifs, et le VMA les a rejoints", () => {
    for (const f of ["loehne", "zuschlaege", "funktionsZusaetze"])
      expect(LOHN_FELDER, `${f} : déménagé par le n°370, il ne revient jamais au blob`).toContain(f);
    expect(LOHN_FELDER).toEqual(["loehne", "zuschlaege", "funktionsZusaetze", "vma"]);
    // Et le quatrième vit bien sous le MÊME droit que les trois autres : la
    // porte du régime refuse tout rôle qui ne tient pas les taux.
    expect(darfLohnsaetze("verwaltung")).toBe(false);
    expect(darfLohnsaetze("lohn")).toBe(true);
  });
});

describe("ROLLEN · A1 — ce que l'écran cache, le réseau le cache aussi (Q15, 03.09)", () => {
  // 03.09 — LA PREUVE SE RETOURNE. Elle interrogeait `lohn.select` : la
  // permission du SUIVI, que Q23 a ouverte à un quatrième rôle. Depuis Q15,
  // la clé des TAUX a sa permission à elle, et c'est celle-là qu'il faut
  // compter. Le banc reste une vigie : un quatrième `lohnsatz.select` le
  // rallume à l'instant.
  it("① qui LIT la clé des taux horaires est exactement qui VOIT l'écran des taux", () => {
    // La matrice de l'app : les profils Dispo qui ouvrent « loehne ».
    const ecran = Object.keys(DISPO_ALLOW).filter((d) => DISPO_ALLOW[d].includes("loehne"));
    // Leur nom côté serveur (correspondance du n°389, recopiée du 24.07).
    const ALS_ROLLE = { master: "administrator", chefin: "geschaeftsfuehrung", lohn: "lohn",
      qm: "qualitaetsmanagement" };
    const attendu = ecran.map((d) => ALS_ROLLE[d]).sort();
    // Le droit qui ouvre `state:lohnsaetze` depuis Q15 — et lui seul.
    const reel = [...mitLohnsatzSelect(Q15), ...mitLohnsatzSelect(QM1)].sort();
    expect(reel).toEqual(attendu);
    expect(reel).not.toContain("einsatzleiter");
    // Et personne d'autre dans le dépôt n'en distribue : la liste est ICI,
    // en clair, et nulle part ailleurs (règle du 13.08 reprise par Q15).
    expect(mitLohnsatzSelect(SERRURE_1308)).toEqual([]);
    expect(mitLohnsatzSelect(Q23)).toEqual([]);
  });

  // 03.09 — LA PREUVE SE RETOURNE. La branche manquante ne pouvait naître que
  // dans une migration : elle est née, et l'ORDRE de ses branches est la
  // migration même — `state:lohnsaetze` satisfait AUSSI le `like
  // 'state:lohn%'` qui la suit, un CASE rend la PREMIÈRE branche vraie.
  it("② le prédicat de lecture distingue les taux du reste de la paie", () => {
    // On lit la DERNIÈRE définition en date, pas une définition au hasard :
    // c'est elle qui est en base après `supabase db push`.
    //
    // 12.09.2026 — CETTE DERNIÈRE A CHANGÉ, et pour une raison qui vaut d'être
    // écrite ici. Le verrou de la paie reconnaît sa donnée par le TEXTE de son
    // nom (`like 'state:lohn%'`). Le monde de démonstration écrit les MÊMES
    // données sous un nom préfixé, `demo:state:lohnsaetze`, qui ne ressemble
    // plus au motif : il tombait donc dans le `else true` final, c'est-à-dire
    // « lisible par tout compte connecté ». Et l'ouverture de la démonstration
    // recopie le réel clef par clef (`globalDemoAktivieren` parcourt
    // BACKUP_KEYS) : salaires et dossiers du personnel devenaient lisibles par
    // n'importe qui, sans message d'erreur, un refus de lecture se présentant
    // comme une liste vide. Mesuré en base le 12.09 :
    //   app_state_lesbar('demo:state:lohnsaetze')   -> true
    //   app_state_lesbar('demo:state:personalakte') -> true
    // La migration du 12.09 normalise le nom avant de le juger. Ce banc suit
    // la dernière définition, et garde EN PLUS que le préfixe n'échappe plus.
    // 09.10.2026 : la dernière définition est celle de `state:lohnkosten`, qui
    // recopie ces branches à l'identique et en ajoute une, juste après les taux.
    //
    // 16.10.2026 · BUGS-947 (L15) — CE BANC EPINGLAIT UN NOM DE FICHIER, et
    // c'est moi qui l'ai fait rougir. Il affirmait que la DERNIERE definition
    // vivait dans `20261009150000` ; ma T2 du 16.10 la redefinit
    // legitimement. Un nom de fichier ne mesure pas un verrou : il mesure qui
    // l'a pose en dernier, et toute migration correcte le fait donc rougir —
    // la meme maladie qu'une citation par numero de ligne.
    //
    // CE QUE LA NOUVELLE FORME GARDE, et c'est ce qu'on affirme maintenant :
    // les quatre branches nommees y sont OCTET POUR OCTET et dans le MEME
    // ORDRE (verifie par diff), et le seul etage ajoute ne parle que lorsqu'il
    // a un verdict (`is not null`), le repli restant `else true`. Aucun droit
    // n'est retire. Le banc juge donc desormais la derniere definition par SON
    // CONTENU, et verifie en plus que la migration de reference a bien pose
    // ces branches elle-meme.
    const derniere = lesbarKorpus(lies("../../supabase/migrations/" + letzteLesbarMigration()));
    expect(derniere, "la derniere definition de app_state_lesbar est illisible").not.toBe("");
    expect(lesbarKorpus(DEMO_SQL)).not.toBe("");
    const korpus = lesbarKorpus(LOHNKOSTEN_SQL);
    expect(korpus).not.toBe("");
    // LES MEMES GARANTIES SUR LA DERNIERE DEFINITION, pas seulement sur celle
    // du 09.10 : c'est elle qui est en base apres `supabase db push`.
    expect(derniere).toMatch(/'state:lohnsaetze'\s*\n?\s*then\s+public\.authorize\('lohnsatz\.select'\)/);
    expect(derniere.indexOf("'state:lohnsaetze'")).toBeLessThan(derniere.indexOf("app_state_ist_lohn"));
    expect(derniere.indexOf("'state:lohnkosten'")).toBeLessThan(derniere.indexOf("app_state_ist_lohn"));
    expect(derniere).toContain("public.authorize('personalkosten.select')");
    expect(derniere).toMatch(/app_state_ist_lohn\(p_key\)\s*then\s+public\.authorize\('lohn\.select'\)/);
    expect(derniere).toMatch(/app_state_ist_personal\(p_key\)\s*then\s+public\.authorize\('personal\.select'\)/);
    expect(derniere).toMatch(/app_state_grundschluessel\(p_key\)/);
    // PERF 03.11 (20261103120000) : la branche générique « else true » devient « else coalesce(ma_lese_urteil, lese_urteil, true) » — même verdict, toujours APRÈS les branches nommées
    expect(derniere).toMatch(/else\s+(true|coalesce\([\s\S]*?,\s*true\))\s+end/);
    // Elle nomme la clé des taux, et l'envoie sur SA permission.
    expect(korpus).toMatch(/'state:lohnsaetze'/);
    expect(korpus).toMatch(/'state:lohnsaetze'\s*\n?\s*then\s+public\.authorize\('lohnsatz\.select'\)/);
    // L'ordre : les taux AVANT le reste de la paie, sinon la branche est morte.
    expect(korpus.indexOf("'state:lohnsaetze'"))
      .toBeLessThan(korpus.indexOf("app_state_ist_lohn"));
    // Les deux étages suivants du n°403 sont intacts — rien d'autre ne bouge.
    expect(korpus).toMatch(/app_state_ist_lohn\(p_key\)\s*then\s+public\.authorize\('lohn\.select'\)/);
    expect(korpus).toMatch(/app_state_ist_personal\(p_key\)\s*then\s+public\.authorize\('personal\.select'\)/);
    expect(korpus).toMatch(/else\s+true\s+end/);
    // L'étage du 03.09 n'a pas été perdu en chemin : la migration du 12.09
    // REPOSE la branche des taux, elle ne se contente pas de l'invoquer.
    expect(lesbarKorpus(Q15)).toMatch(/'state:lohnsaetze'/);
  });

  // 12.09.2026 — LA GARANTIE NEUVE : le nom est normalisé avant d'être jugé.
  it("② bis le préfixe du monde de démonstration n'échappe plus au verrou", () => {
    // La normalisation existe, et elle retire exactement ce préfixe-là.
    expect(DEMO_SQL).toMatch(/create or replace function public\.app_state_grundschluessel/);
    expect(DEMO_SQL).toMatch(/'demo:%'/);
    // Les TROIS reconnaissances jugent le nom réel : la paie, le personnel, et
    // l'égalité stricte sur les taux. Il suffirait qu'une seule garde le nom
    // brut pour que le trou reste ouvert par elle.
    const lohn = DEMO_SQL.slice(DEMO_SQL.indexOf("function public.app_state_ist_lohn"));
    expect(lohn.slice(0, lohn.indexOf("$$;"))).toMatch(/app_state_grundschluessel\(p_key\)\s*like\s*'state:lohn%'/);
    const perso = DEMO_SQL.slice(DEMO_SQL.indexOf("function public.app_state_ist_personal"));
    expect(perso.slice(0, perso.indexOf("$$;"))).toMatch(/app_state_grundschluessel\(p_key\)\s*=\s*'state:personalakte'/);
    expect(lesbarKorpus(DEMO_SQL)).toMatch(/app_state_grundschluessel\(p_key\)\s*=\s*'state:lohnsaetze'/);
    // Et l'écriture aussi : lire n'est pas le seul dommage, écrire dans la
    // paie d'autrui sous un nom préfixé serait pire.
    const schreib = DEMO_SQL.slice(DEMO_SQL.indexOf("function public.app_state_schreibbar"));
    expect(schreib.slice(0, schreib.indexOf("$$;"))).toMatch(/app_state_grundschluessel\(p_key\)\s*=\s*'state:verwaltung'/);
  });

  // 03.09 — LA PREUVE SE RETOURNE EN TEST SAIN, et change de camp : elle
  // n'accuse plus la fusion, elle épingle POURQUOI le réseau suffit et ce que
  // coûterait un garde posé au client. Voir l'en-tête, § ③.
  describe("③ côté client — la fusion n'a pas à connaître le profil, et voici pourquoi", () => {
    beforeEach(() => {
      setDemo(true);
      for (const k of Object.keys(MEM)) delete MEM[k];
      lohnsaetzeVergessen();
    });

    it("SAIN — la lecture reste sans profil, et c'est ASSUMÉ : la serrure est en amont", () => {
      // Le constat d'hier, inchangé : aucun `darfLohnsaetze` ne garde la lecture.
      expect(APP).toContain("await stammdatenLesen()");
      expect(APP).not.toMatch(/darfLohnsaetze[\s\S]{0,200}stammdatenLesen/);
      // Ce n'est pas un oubli : Q15 a mis la serrure là où on ne la contourne
      // pas en ouvrant la console — l'étalon n°155, la porte du réseau est la
      // vraie. L'Einsatzleitung a le suivi et n'a PAS les barèmes.
      expect(mitLohnSelect(Q23)).toContain("einsatzleiter");
      expect(mitLohnsatzSelect(Q15)).not.toContain("einsatzleiter");
    });

    it("SAIN — clé refusée par la RLS : la fusion ne recopie rien, et rien ne casse", async () => {
      // La RLS rend ZÉRO LIGNE sur `state:lohnsaetze` : côté client, `sGet`
      // rend donc son repli — `null`. On le joue en ne posant QUE le blob.
      await sSet(STAMMDATEN_KEY, { mitarbeiter: [{ id: "m1", name: "Sakra Josan" }], psa: { std: 3 } });
      const vu = await stammdatenLesen();
      for (const f of LOHN_FELDER) expect(vu[f], f + " ne doit pas atteindre ce navigateur").toBeUndefined();
      // Et l'app reste utilisable : le reste des Stammdaten arrive entier.
      expect(vu.mitarbeiter).toHaveLength(1);
      expect(vu.psa).toEqual({ std: 3 });
    });

    it("SAIN — le REPLI par le blob ne fuite plus : la porte du blob se referme à chaque écriture", async () => {
      // Garde-fou ③ du n°370 : le blob est le repli tant que la migration de
      // données n'a pas couru. C'est le SEUL autre chemin vers la fusion.
      const avecTaux = { mitarbeiter: [{ id: "m1" }], loehne: { m1: { std: 18.5 } } };
      expect(verschmelzen(avecTaux, null).loehne).toEqual({ m1: { std: 18.5 } });
      // Mais ce chemin est fermé des deux côtés. En base : la migration
      // `…_n370_lohnsaetze_geste4_blob_raeumen.sql` retire les trois champs,
      // et REFUSE plutôt que d'en perdre un.
      const GESTE4 = lies("../../supabase/migrations/20260828120000_n370_lohnsaetze_geste4_blob_raeumen.sql");
      expect(GESTE4).toMatch(/array\['loehne',\s*'zuschlaege',\s*'funktionsZusaetze'\]/);
      expect(GESTE4).toMatch(/raise exception/);
      // Et dans le code : toute écriture repasse `ohneLohnTeil`. Un blob
      // hérité se nettoie donc à la première sauvegarde de N'IMPORTE QUI —
      // ici la Verwaltung, qui n'a aucun droit sur la paie.
      await sSet(STAMMDATEN_KEY, avecTaux);
      lohnsaetzeVergessen();
      await stammdatenSchreiben(await stammdatenLesen(), { schreiben: sSet, drole: "verwaltung" });
      for (const f of LOHN_FELDER) expect((await sGet(STAMMDATEN_KEY, null))[f]).toBeUndefined();
      expect(ohneLohnTeil(avecTaux).loehne).toBeUndefined();
    });

    //  VW-15 (TRAIN-42 l.110, 14.11.2026, décidé par le propriétaire) — LA
    //  BRANCHE EIN DE LA CLAUSE CI-DESSUS. Elle ne la remplace pas : à AUS,
    //  la phrase « un blob hérité se nettoie à la première sauvegarde de
    //  N'IMPORTE QUI » reste vraie, mot pour mot, et le cas au-dessus la tient
    //  toujours. Ce qui s'ajoute, c'est l'autre état du monde.
    //
    //  POURQUOI il fallait un second état : au SERVEUR, ce retrait est refusé
    //  à qui n'a pas `config.write` — projection `"loehne":{"g":"-"}`
    //  (20261028020400), mesurée sous un vrai Postgres par
    //  `p059-1-lohn-darf-blob-ein-pglite` ③ : la Verwaltung reçoit `42501`.
    //  Le client nettoyait donc ce que le serveur lui refusait de nettoyer,
    //  et tant que la reprise n'a pas couru le blob est le SEUL porteur des
    //  taux. Interrupteur `verwaltung:loehne_nicht_purgen`, AUS par défaut.
    it("VW-15 — EIN : la sauvegarde de la Verwaltung ne purge plus les taux qu'elle n'a pas le droit de retirer", async () => {
      const avecTaux = { mitarbeiter: [{ id: "m1" }], loehne: { m1: { std: 18.5 } }, funktionsZusaetze: { 150: 2.5 } };
      _readFromFuerBank({ [VW15_SCHALTER]: "an" });
      try {
        await sSet(STAMMDATEN_KEY, avecTaux);
        lohnsaetzeVergessen();
        const vu = await stammdatenLesen();
        await stammdatenSchreiben(vu, { schreiben: sSet, drole: "verwaltung" });
        const blob = await sGet(STAMMDATEN_KEY, null);
        expect(blob.loehne, "ce que le blob portait reste : le serveur refuse ce retrait à la Verwaltung").toEqual({ m1: { std: 18.5 } });
        expect(blob.funktionsZusaetze).toEqual({ 150: 2.5 });
        // Et elle n'a RIEN gagné au passage : la valeur reposée vient du
        // magasin (`letzterBlob`), jamais de l'écran — n°370 n'est pas rouvert.
        await stammdatenSchreiben({ ...vu, loehne: { m1: { std: 99 } } }, { schreiben: sSet, drole: "verwaltung" });
        expect((await sGet(STAMMDATEN_KEY, null)).loehne, "un taux proposé par la Verwaltung n'entre pas dans le blob").toEqual({ m1: { std: 18.5 } });
      } finally { _readFromFuerBank(null); }
    });

    it("VW-15 — AUS reste AUS : l'interrupteur absent ne change rien à la clause du nettoyage", async () => {
      _readFromFuerBank({});
      try {
        const avecTaux = { mitarbeiter: [{ id: "m1" }], loehne: { m1: { std: 18.5 } } };
        await sSet(STAMMDATEN_KEY, avecTaux);
        lohnsaetzeVergessen();
        await stammdatenSchreiben(await stammdatenLesen(), { schreiben: sSet, drole: "verwaltung" });
        for (const f of LOHN_FELDER) expect((await sGet(STAMMDATEN_KEY, null))[f], f + " : le nettoyage d'aujourd'hui").toBeUndefined();
      } finally { _readFromFuerBank(null); }
    });

    it("SAIN — un garde `darfLohnsaetze` DANS la fusion effacerait un salaire : mesuré", async () => {
      // Le garde qu'on aurait pu poser, écrit tel qu'il serait.
      const mitGardeAmClient = (sd, ls, drole) =>
        darfLohnsaetze(drole) ? verschmelzen(sd, ls) : ohneLohnTeil(verschmelzen(sd, ls));
      // La maison a un taux réglé, du bon côté de la serrure.
      await sSet(STAMMDATEN_KEY, { mitarbeiter: [{ id: "m1", name: "Sakra Josan" }] });
      await sSet(LOHNSAETZE_KEY, { loehne: { m1: { std: 18.5 } } });
      // AU MONTAGE, `session` vaut `null` (App.jsx l.375) et l'effet de
      // chargement est fermé sur `[]` (l.682) : le garde ne connaît AUCUN
      // profil, et coupe — pour le Lohnmanager comme pour les autres.
      expect(darfLohnsaetze(undefined)).toBe(false);
      const vuAuMontage = mitGardeAmClient(
        await sGet(STAMMDATEN_KEY, null), await sGet(LOHNSAETZE_KEY, null), undefined
      );
      expect(vuAuMontage.loehne).toBeUndefined();
      // Puis le Lohnmanager s'identifie et enregistre une seule fois. Comme
      // `stammdatenSchreiben` dépose `lohnTeil(sd)` dès que le droit est là…
      expect(lohnTeil(vuAuMontage)).toEqual({});
      lohnsaetzeVergessen();
      await stammdatenSchreiben(vuAuMontage, { schreiben: sSet, drole: "lohn" });
      // … les 18,50 € ont disparu du magasin, sans un message.
      expect(await sGet(LOHNSAETZE_KEY, null)).toEqual({});
      // C'est le garde-fou ② du n°370 retourné contre lui-même : on ne troque
      // pas une faille contre une panne. La serrure reste au réseau.
    });
  });
});

// ============================================================
//  03.09.2026 — L'ÉTAT MESURÉ APRÈS Q15.
//  Les mêmes trois faits qu'hier, relus après la décision : ils disent
//  maintenant une maison cohérente, et ils resteront la sonnette si un des
//  deux côtés repart de son côté.
// ============================================================
describe("ROLLEN · 03.09 — l'état mesuré, tel qu'il est", () => {
  it("MESURÉ — 3 rôles lisent les TAUX, 3 profils voient leur écran ; 4 gardent le SUIVI", () => {
    const profils = Object.keys(DISPO_ALLOW);
    // 01.10.2026 : quinze profils depuis le Qualitatsmanagement (Wortlaut 286).
    expect(profils.length).toBe(15);
    // L'écran des taux nominatifs (Stundenlöhne) : trois profils, inchangé.
    // 01.10.2026, CORRECTION DE PROPRIETAIRE : « nn il doit lire ca..pour pouvoir
    // signaler quand linfo est manquante ». Le Qualitatsmanagement LIT le taux
    // et sa date d effet, parce que l exemple 9 du concept lui fait relever
    // « 144 € calcules au lieu de 152 € » quand un taux a change. Il LIT, il
    // ne corrige pas : aucun domaine d ecriture de la paie ne le nomme, et le
    // cas suivant le mesure.
    expect(profils.filter((d) => DISPO_ALLOW[d].includes("loehne")).sort())
      .toEqual(["chefin", "lohn", "master", "qm"]);
    // Le SUIVI (Bloc 15) : G40 (Proprietaire 09.11) l'a RETIRÉ à l'Einsatzleitung — elle ne voit en aucun cas les salaires.
    expect(profils.filter((d) => DISPO_ALLOW[d].includes("lohnauto")).sort())
      .toEqual(["chefin", "lohn", "master", "qm"]);
    // Le réseau connaît maintenant DEUX permissions au lieu d'une : 4 pour le
    // suivi, 3 pour les barèmes. Les deux nombres de l'écran, retrouvés.
    expect([...mitLohnSelect(SERRURE_1308), ...mitLohnSelect(Q23)].length).toBe(4);
    expect(mitLohnsatzSelect(Q15).length).toBe(3);
  });

  it("MESURÉ — la lecture des Stammdaten ne sait pas QUI lit ; l'écriture, elle, le sait", () => {
    // Deux appels dans App.jsx (chargement initial, démarrage à vide), sans
    // un seul argument : le profil n'atteint jamais la lecture. Depuis Q15
    // c'est un CHOIX tenu, pas un écart — voir ③ ci-dessus.
    const lesen = [...APP.matchAll(/stammdatenLesen\(([^)]*)\)/g)].map((m) => m[1].trim());
    expect(lesen.length).toBeGreaterThanOrEqual(2);
    expect(lesen.every((a) => a === "")).toBe(true);
    // L'écriture, elle, porte `drole` — parce qu'elle, elle peut EFFACER.
    const schreiben = [...APP.matchAll(/stammdatenSchreiben\(/g)]
      .map((m) => APP.slice(m.index, m.index + 140));
    expect(schreiben.length).toBeGreaterThanOrEqual(2);
    expect(schreiben.every((s) => /drole\s*:/.test(s))).toBe(true);
  });

  it("MESURÉ — l'écran du suivi ne blanchit plus les euros de l'Einsatzleitung, et son bandeau ne ment plus", () => {
    // n°392 (28.08) : le drapeau qui remplaçait chaque montant par « — ». Il
    // vit toujours, se lit toujours au RÔLE, et dit toujours non à ce profil.
    expect(BUERO).toMatch(/darfLohnsaetze\(drole\)/);
    expect(darfLohnsaetze("einsatzleiter")).toBe(false);
    // Q15/Q16 (03.09) : ce que ce drapeau garde a RÉTRÉCI aux taux. Les deux
    // colonnes € de la ventilation ne sont plus derrière lui — un suivi sans
    // euros n'est pas un suivi (décision de Proprietaire, Bloc 15).
    expect(BUERO).toMatch(/const betragZeigen\s*=\s*\(betrag,\s*stunden\)\s*=>\s*saetzeLesbar\s*\|\|/);
    // Et le bandeau ne nomme plus `lohn.select` comme le droit qui manque :
    // ce serait faux depuis Q23, qui l'a donné à ce profil-là.
    const i = BUERO.indexOf("const N392_HINWEIS");
    expect(i).toBeGreaterThan(-1);
    expect(bisMarke(BUERO, i, ";\n")).not.toMatch(/lohn\.select/);
    expect(mitLohnSelect(Q23)).toContain("einsatzleiter");
  });
});
