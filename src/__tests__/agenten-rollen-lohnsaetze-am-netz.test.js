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
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DISPO_ALLOW } from "../lib/roles.js";
import { LOHN_FELDER, LOHNSAETZE_KEY, darfLohnsaetze, verschmelzen } from "../lib/lohnsaetze.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

const Q23 = lies("../../supabase/migrations/20260902190000_q23_lohn_lesen_einsatzleitung.sql");
const SERRURE_1308 = lies("../../supabase/migrations/20260813120000_app_state_lohn_rollen.sql");
const APP = lies("../legacy/App.jsx");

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
  it.fails("① qui LIT la clé des taux horaires est exactement qui VOIT l'écran des taux", () => {
    // La matrice de l'app : les profils Dispo qui ouvrent « loehne ».
    const ecran = Object.keys(DISPO_ALLOW).filter((d) => DISPO_ALLOW[d].includes("loehne"));
    // Leur nom côté serveur (correspondance du n°389, recopiée du 24.07).
    const ALS_ROLLE = { master: "administrator", chefin: "geschaeftsfuehrung", lohn: "lohn" };
    const attendu = ecran.map((d) => ALS_ROLLE[d]).sort();
    const reel = [...mitLohnSelect(SERRURE_1308), ...mitLohnSelect(Q23)].sort();
    expect(reel).toEqual(attendu);
  });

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
