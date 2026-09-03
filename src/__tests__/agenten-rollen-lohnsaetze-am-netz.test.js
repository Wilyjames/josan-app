// ============================================================
//  ROLLEN · L'ÉCRAN CACHE LES TAUX HORAIRES, LE RÉSEAU LES DONNE.
//
//  CE QUI L'A FAIT NAÎTRE. Le n°370 (28.08.2026) a sorti les taux horaires
//  nominatifs de `app:stammdaten` — que nulle serrure ne couvrait — pour
//  `state:lohnsaetze`, que la serrure du 13.08 couvre par son `like
//  'state:lohn%'`. Les n°388 et n°389 ont rendu cette serrure étanche.
//  Depuis, seul un rôle portant la permission `lohn.select` lit les clés
//  de paie, et la migration du 13.08 en nommait TROIS :
//  `lohn`, `geschaeftsfuehrung`, `administrator` — exactement les trois
//  profils que `DISPO_ALLOW` laisse entrer dans la vue « loehne »
//  (Stundenlöhne). L'écran et le réseau disaient la même chose.
//
//  Hier, 02.09.2026, la migration Q23
//  (`20260902190000_q23_lohn_lesen_einsatzleitung.sql`) a ajouté un
//  quatrième nom à cette liste :
//
//      insert into public.role_permissions (rolle, permission) values
//        ('einsatzleiter', 'lohn.select')
//
//  Sa raison est nommée et légitime — le Bloc 15 (mission 48) du Wortlaut :
//  « Le suivi doit être accessible au : Lohnmanager ; Einsatzleiter ;
//  Geschäftsführer ; Admin. » Et son propre texte annonce la limite qu'elle
//  s'impose : « CE QU'ELLE NE FAIT PAS : elle ne découpe pas les clés de
//  paie en deux étages (le "suivi" d'un côté, les salaires de l'autre) »,
//  puis nomme ce qu'elle accepte de montrer : « le suivi montre des euros —
//  Verdienst, Lohnkosten ».
//
//  CE QUI EST MESURÉ ICI, et rien d'autre : la clé `state:lohnsaetze` ne
//  porte NI Verdienst NI Lohnkosten. Elle porte `LOHN_FELDER` —
//  `["loehne","zuschlaege","funktionsZusaetze"]` (src/lib/lohnsaetze.js
//  l.77) : les taux horaires NOMINATIFS, salarié par salarié, ceux-là mêmes
//  que le n°370 a déménagés pour les mettre derrière une serrure. Et
//  `app_state_ist_lohn` les attrape par son `like 'state:lohn%'` — la même
//  permission `lohn.select` gouverne le suivi ET les taux.
//
//  LE SCÉNARIO, entrées → sortie fausse. Un compte Einsatzleitung ouvre
//  l'app. Côté ÉCRAN, la matrice le tient dehors : `DISPO_ALLOW.einsatzleiter`
//  ne contient ni « loehne », ni « lohn », ni « lohnmonat » (seulement
//  « lohnauto », le suivi), et `darfLohnsaetze("einsatzleiter")` — qui lit
//  cette même matrice (lohnsaetze.js l.105-107) — rend `false`. Côté RÉSEAU,
//  au tout premier chargement, `stammdatenLesen()` (App.jsx l.553, l.885)
//  fait `sGet("state:lohnsaetze")` pour TOUT profil, sans condition, et
//  `verschmelzen` recopie les trois champs dans les Stammdaten affichées.
//  Avant Q23 la RLS rendait zéro ligne et la fusion n'avait rien à fusionner.
//  Depuis Q23 elle rend la ligne : les taux horaires de toute la maison
//  arrivent dans le navigateur de l'Einsatzleitung, en une requête, sans
//  qu'un seul écran s'ouvre.
//
//  C'est la rubrique A1 du dossier R6, mot pour mot : « ce que l'écran cache
//  mais que le réseau accepte est un défaut de sécurité » — et c'est
//  l'étalon fondateur n°155 qui le dit : la porte du réseau est la vraie.
//
//  RÈGLE MÉTIER : OUI. Wilfrid a tranché le 02.09 « l'Einsatzleitung garde
//  le suivi, en lecture » ; il n'a pas tranché « l'Einsatzleitung lit les
//  taux horaires nominatifs ». Q23 elle-même écrit qu'elle ne sait pas
//  découper les clés en deux étages. Ce banc mesure l'écart entre la
//  décision et sa portée réelle ; il ne le comble pas.
//
// ============================================================
//  RELECTURE DU 03.09.2026 (nuit, agent de réparation). LES TROIS PREUVES
//  ①②③ RESTENT DEBOUT — et voici, noir sur blanc, pourquoi aucune main
//  d'agent ne les a retournées.
//
//  ① et ② : LEUR RÉPARATION N'EST PAS DANS `src/`. Fermer l'écart demande
//     soit d'ôter `einsatzleiter` de `lohn.select` (défaire une décision de
//     Wilfrid), soit de couper la paie en deux étages — une permission neuve
//     pour `state:lohnsaetze`, une branche de plus dans `app_state_lesbar` —
//     donc une MIGRATION. Q23 a écrit elle-même qu'elle ne sait pas faire ce
//     découpage. Le choix porte sur QUI voit un TAUX HORAIRE NOMINATIF : de
//     l'argent, et une règle de fond que personne n'a tranchée. Elle part
//     donc à Wilfrid avec ses chiffres, et la preuve reste `it.fails`.
//
//  ③ : SA RÉPARATION DÉPEND DE LA MÊME RÉPONSE, et sa FORME est démentie
//     par deux faits mesurés ce soir.
//
//     · La 3ᵉ assertion de ③ demande que `verschmelzen(sd, ls)` — DEUX
//       arguments — cesse de recopier `loehne`. Or `src/lib/__tests__/
//       n370-die-loehne-hinter-dem-schloss.test.js` l.61-71 épingle
//       exactement le contraire (`verschmelzen(blob, paie)` doit rendre le
//       fusionné) : c'est le garde-fou ③ du n°370, « la clé neuve fait foi,
//       le blob est le repli ». Retourner la preuve d'ici rendrait ROUGE la
//       preuve de là-bas. Un défaut ne se répare pas en en fabriquant un
//       autre chez le voisin.
//
//     · La 2ᵉ assertion demande un `darfLohnsaetze` au-dessus de
//       `stammdatenLesen`. Mais l'effet qui charge (App.jsx, `useEffect`
//       fermé sur `[]`) tourne UNE fois au montage, avant que la session
//       porte un `drole` — et le profil n'y est pas lisible. Un garde posé
//       là refuserait la fusion à un profil INCONNU ; et comme
//       `stammdatenSchreiben` écrit `lohnTeil(sd)` dès que `darfLohnsaetze`
//       dit oui, la première sauvegarde du Lohnmanager déposerait `{}` sur
//       `state:lohnsaetze` : la disparition silencieuse d'un salaire, que le
//       garde-fou ② du n°370 existe précisément pour empêcher. On ne troque
//       pas une faille contre une panne.
//
//  ET CE QUE LA RELECTURE A MESURÉ EN PLUS — le fait qui manquait à la
//  question, épinglé plus bas en tests VERTS : aujourd'hui l'Einsatzleitung
//  reçoit les taux PAR LE RÉSEAU et ne voit AUCUN euro À L'ÉCRAN. Le n°392
//  (28.08) a posé `saetzeLesbar = !drole || darfLohnsaetze(drole)` dans
//  BueroTab, et ce drapeau remplace chaque montant du suivi par « — », sous
//  un message qui dit « für die Euro-Spalten fehlt diesem Profil das Recht
//  (lohn.select) ». Depuis Q23 cette phrase est FAUSSE : ce profil a
//  `lohn.select`. L'état d'aujourd'hui est donc le pire des deux mondes —
//  la donnée passe le fil, l'écran la barre, et l'explication ment. Quelle
//  que soit la réponse de Wilfrid, un des deux côtés doit bouger ; c'est
//  LUI qui dit lequel.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DISPO_ALLOW } from "../lib/roles.js";
import { LOHN_FELDER, LOHNSAETZE_KEY, darfLohnsaetze, verschmelzen } from "../lib/lohnsaetze.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

const Q23 = lies("../../supabase/migrations/20260902190000_q23_lohn_lesen_einsatzleitung.sql");
const SERRURE_1308 = lies("../../supabase/migrations/20260813120000_app_state_lohn_rollen.sql");
const APP = lies("../legacy/App.jsx");
// 03.09 : l'écran du SUIVI — le seul du module Lohn que l'Einsatzleitung ouvre.
const BUERO = lies("../modules/lohn/components/BueroTab.jsx");

/** Les rôles serveur à qui une migration donne `lohn.select`. */
const mitLohnSelect = (sql) =>
  [...sql.matchAll(/\(\s*'([a-z_]+)'\s*,\s*'lohn\.select'\s*\)/g)].map((m) => m[1]);

/** Le prédicat de la serrure attrape-t-il cette clé ? (texte du 13.08) */
const serrureFaengt = (key) =>
  /like\s+'state:lohn%'/.test(SERRURE_1308) && key.startsWith("state:lohn");

describe("ROLLEN · garde-fou du banc — on mesure bien les vraies sources", () => {
  it("la serrure du 13.08 attrape bien la clé des taux horaires du n°370", () => {
    expect(LOHNSAETZE_KEY).toBe("state:lohnsaetze");
    expect(serrureFaengt(LOHNSAETZE_KEY)).toBe(true);
  });

  it("Q23 ajoute bien un quatrième nom à `lohn.select`", () => {
    expect(mitLohnSelect(SERRURE_1308).sort()).toEqual(
      ["administrator", "geschaeftsfuehrung", "lohn"]
    );
    expect(mitLohnSelect(Q23)).toContain("einsatzleiter");
  });

  it("SAIN — l'écran, lui, tient l'Einsatzleitung dehors : aucune vue de paie sauf le suivi", () => {
    const allow = DISPO_ALLOW.einsatzleiter;
    expect(allow).toContain("lohnauto");            // le suivi, décidé au Bloc 15
    expect(allow).not.toContain("loehne");          // les Stundenlöhne
    expect(allow).not.toContain("lohn");
    expect(allow).not.toContain("lohnmonat");
    expect(darfLohnsaetze("einsatzleiter")).toBe(false);
  });

  it("SAIN — l'écriture reste fermée : Q23 sépare `lohn.write` et n'y met pas l'Einsatzleitung", () => {
    const ecrit = [...Q23.matchAll(/\(\s*'([a-z_]+)'\s*,\s*'lohn\.write'\s*\)/g)].map((m) => m[1]);
    expect(ecrit.sort()).toEqual(["administrator", "geschaeftsfuehrung", "lohn"]);
    expect(ecrit).not.toContain("einsatzleiter");
  });

  it("SAIN — les trois champs déménagés par le n°370 sont bien les taux nominatifs", () => {
    expect(LOHN_FELDER).toEqual(["loehne", "zuschlaege", "funktionsZusaetze"]);
  });
});

describe("ROLLEN · A1 — ce que l'écran cache, le réseau le donne", () => {
  // 03.09 — QUESTION POSÉE À WILFRID (« Q-EL-TAUX »), chiffres au rapport :
  // 14 profils Dispo ; 3 voient l'écran des taux (chefin, lohn, master) ;
  // 4 rôles serveur lisent la clé des taux depuis Q23. La preuve reste
  // debout tant qu'il n'a pas dit lequel des deux nombres est le bon.
  it.fails("① qui LIT la clé des taux horaires est exactement qui VOIT l'écran des taux", () => {
    // La matrice de l'app : les profils Dispo qui ouvrent « loehne ».
    const ecran = Object.keys(DISPO_ALLOW).filter((d) => DISPO_ALLOW[d].includes("loehne"));
    // Leur nom côté serveur (correspondance du n°389, recopiée du 24.07).
    const ALS_ROLLE = { master: "administrator", chefin: "geschaeftsfuehrung", lohn: "lohn" };
    const attendu = ecran.map((d) => ALS_ROLLE[d]).sort();
    const reel = [...mitLohnSelect(SERRURE_1308), ...mitLohnSelect(Q23)].sort();
    expect(reel).toEqual(attendu);
  });

  // 03.09 — même question que ①, vue du côté SQL : la branche manquante ne
  // peut naître que dans une migration, hors de `src/`, et son existence même
  // est la décision qu'on demande à Wilfrid.
  it.fails("② le prédicat de lecture distingue les taux du reste de la paie", () => {
    // `app_state_lesbar`, dernière définition en date (n°403, 02.09) : trois
    // branches — paie, Personalakte, sinon vrai. Aucune ne nomme la clé des
    // taux horaires. Tant qu'elle n'a pas de branche à elle, la permission
    // qui ouvre le SUIVI ouvre aussi les Stundenlöhne.
    const N403 = lies("../../supabase/migrations/20260902140000_n403_personalakte.sql");
    const debut = N403.indexOf("create or replace function public.app_state_lesbar");
    const korpus = N403.slice(debut, N403.indexOf("$$;", debut));
    expect(debut).toBeGreaterThan(-1);
    expect(korpus).toMatch(/lohnsaetze|loehne|lohnsatz/);
  });

  // 03.09 — LA FORME de cette preuve est démentie (voir l'en-tête) : sa 3ᵉ
  // assertion contredit le garde-fou ③ du n°370, épinglé par un autre banc ;
  // sa 2ᵉ demande un profil que l'effet de chargement n'a pas encore. Et son
  // SENS dépend de la réponse à ① : si l'Einsatzleitung a droit aux taux,
  // c'est le blanchiment de l'écran qui doit tomber, pas la lecture.
  it.fails("③ côté client, rien ne rattrape : la fusion des Stammdaten ignore le profil", () => {
    // La lecture est inconditionnelle — aucun `darfLohnsaetze` ne la garde.
    expect(APP).toContain("await stammdatenLesen()");
    expect(APP).toMatch(/darfLohnsaetze[\s\S]{0,200}stammdatenLesen/);
    // Et la fusion recopie ce que le réseau a bien voulu rendre : depuis Q23,
    // pour l'Einsatzleitung, il rend la ligne.
    const blob = { mitarbeiter: [{ id: "m1", name: "Sakra Josan" }] };
    const ausDerSperre = { loehne: { m1: 18.5 }, zuschlaege: { nacht: 25 }, funktionsZusaetze: {} };
    expect(verschmelzen(blob, ausDerSperre).loehne).toBeUndefined();
  });
});

// ============================================================
//  03.09.2026 — CE QUE LA RELECTURE A MESURÉ EN PLUS.
//  Trois faits VRAIS aujourd'hui, épinglés pour que la question posée à
//  Wilfrid porte des chiffres et non une impression. Aucun code d'app n'a
//  bougé pour les obtenir : ils décrivent l'état tel qu'il est.
// ============================================================
describe("ROLLEN · 03.09 — l'état mesuré, tel qu'il est", () => {
  it("MESURÉ — 4 rôles LISENT la paie côté réseau, 3 profils seulement VOIENT l'écran des taux", () => {
    const profils = Object.keys(DISPO_ALLOW);
    expect(profils.length).toBe(14);
    // L'écran des taux nominatifs (Stundenlöhne) : trois profils, inchangé.
    expect(profils.filter((d) => DISPO_ALLOW[d].includes("loehne")).sort())
      .toEqual(["chefin", "lohn", "master"]);
    // Le SUIVI (Bloc 15) : quatre profils — l'Einsatzleitung est le quatrième.
    expect(profils.filter((d) => DISPO_ALLOW[d].includes("lohnauto")).sort())
      .toEqual(["chefin", "einsatzleiter", "lohn", "master"]);
    // Le réseau, lui, ne connaît qu'une seule permission pour les deux : 4.
    expect([...mitLohnSelect(SERRURE_1308), ...mitLohnSelect(Q23)].length).toBe(4);
  });

  it("MESURÉ — la lecture des Stammdaten ne sait pas QUI lit ; l'écriture, elle, le sait", () => {
    // Deux appels dans App.jsx (chargement initial, démarrage à vide), sans
    // un seul argument : le profil n'atteint jamais la lecture.
    const lesen = [...APP.matchAll(/stammdatenLesen\(([^)]*)\)/g)].map((m) => m[1].trim());
    expect(lesen.length).toBeGreaterThanOrEqual(2);
    expect(lesen.every((a) => a === "")).toBe(true);
    // Alors que CHAQUE écriture, elle, porte `drole` — c'est cette asymétrie,
    // et elle seule, que la preuve ③ dénonce.
    const schreiben = [...APP.matchAll(/stammdatenSchreiben\(/g)]
      .map((m) => APP.slice(m.index, m.index + 140));
    expect(schreiben.length).toBeGreaterThanOrEqual(2);
    expect(schreiben.every((s) => /drole\s*:/.test(s))).toBe(true);
  });

  it("MESURÉ — l'écran du suivi BLANCHIT déjà les euros de l'Einsatzleitung, et son explication ment", () => {
    // n°392 (28.08) : le drapeau qui remplace chaque montant du suivi par « — ».
    expect(BUERO).toMatch(/darfLohnsaetze\(drole\)/);
    expect((BUERO.match(/saetzeLesbar/g) || []).length).toBeGreaterThanOrEqual(3);
    // Il se lit au RÔLE, et pour l'Einsatzleitung il dit non.
    expect(darfLohnsaetze("einsatzleiter")).toBe(false);
    // Le message affiché nomme `lohn.select` comme le droit qui manque…
    expect(BUERO).toMatch(/lohn\.select/);
    // … or Q23 l'a donné à ce profil-là hier. La phrase est fausse depuis.
    expect(mitLohnSelect(Q23)).toContain("einsatzleiter");
  });
});
