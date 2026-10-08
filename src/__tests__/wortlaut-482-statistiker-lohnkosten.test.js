// ============================================================
//  WORTLAUT 482, DÉCISION 3 DU CONCEPT LAUF 3 · LE STATISTIKER REÇOIT LA
//  SOMME, ET JAMAIS LES FICHES.
//
//  « s il ya les decisions a prendre tu les prend selon ton vorschlag »
//  (08.10.2026, Wilfrid, CEO, fenêtre du test d'entreprise)
//
//  LE DÉFAUT DE CLASSE A, MESURÉ LE 13.09.2026. Même écran, même jour, même
//  monde, la ligne « Summe » de « Rentabilität je Baustelle » rendait deux
//  vérités : le master lisait Lohn 88 131,80 € et Kosten 131 181,80 €, le
//  Statistiker lisait Lohn 0,00 € et Kosten 43 050,00 €, soit 77 % de marge
//  au lieu de 30,89 %. Cause : `rateFor` (src/lib/lohn.js, `sd.loehne?.[maId]`)
//  rend zéro sans le dire quand le barème n'est pas accordé au profil.
//
//  CE QUE CE BANC PROUVE, ET D'OÙ IL TIRE SES CHIFFRES. Il ne recopie aucune
//  implémentation. Ses nombres viennent de DEUX sources que la maison tient
//  pour vraies :
//   · `src/__tests__/vt2609/welt/orakel.json` — `ziel` (les cibles du cahier
//     CAHIER-V10-14-TAGE.md recopiées pour être comparées), `lohnBaustelle`,
//     `lohnTotal` et `transport`, la matrice homme × chantier dont le cahier
//     fait son §2 B et son §5 I ;
//   · `docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md` §11 décision 3,
//     qui dit en toutes lettres ce que la porte doit rendre.
//  Le texte de la migration est lu comme un FICHIER, sans base et sans
//  réseau : ce que le monde porte vraiment est mesuré ailleurs, en lecture
//  seule, et la pose est à la coordination.
//
//  LA MAILLE DU SEUIL EST (CHANTIER, MOIS), JAMAIS (CHANTIER, PÉRIODE). Un
//  chantier à trois personnes un mois et à une seule le mois suivant a une
//  cellule qui EST un salaire ; compter les têtes sur la période entière
//  l'aurait laissée passer. Le banc le joue dans les deux sens.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  KOEPFE, MIN_KOEPFE, GRUND, normLohnkosten, gleich,
  zellenVon, agregatAusMonaten, monateDerPeriode,
} from "../modules/statistik/lohnkosten.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");

const ORAKEL = JSON.parse(lies("src/__tests__/vt2609/welt/orakel.json"));
const DATENSATZ = JSON.parse(lies("src/__tests__/vt2609/welt/datensatz.json"));
const KONZEPT = lies("docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md");

const MIGRATION = "supabase/migrations/20261008130000_w482_statistiker_lohnkosten_je_baustelle.sql";
const RETOUR = "docs/AUTOPILOT/MIGRATION-477/retour/20261008130000-retour.sql";
const SQL = lies(MIGRATION);
/** Le texte qui AGIT : commentaires de ligne retirés (même lecture que le
 *  banc W477, pour qu'un mot cité dans un commentaire ne prouve rien). */
const wirkt = (t) => t.replace(/--[^\n]*/g, " ");
const AGIT = wirkt(SQL);

const NOM = Object.fromEntries(DATENSATZ.baustellen.map((b) => [b.key, b.name]));
const KEYS = DATENSATZ.baustellen.map((b) => b.key);
const ct = (eur) => Math.round(eur * 100);
const E2 = (x) => Math.round(x * 100) / 100;

/** Les têtes par chantier, DÉRIVÉES de la matrice de transport de l'oracle :
 *  un homme compte pour ce chantier dès qu'il y porte un euro. C'est la même
 *  définition que celle du dépôt (« les personnes qui PORTENT de la paie dans
 *  la cellule »), et elle est lue chez l'oracle, pas chez le code. */
const KOEPFE_ORAKEL = (() => {
  const n = {};
  for (const parB of Object.values(ORAKEL.transport)) {
    for (const [k, eur] of Object.entries(parB)) {
      if (k === "_" || !(eur > 0)) continue;
      n[k] = (n[k] || 0) + 1;
    }
  }
  return n;
})();

/** La cellule mensuelle telle qu'un dépôt la porte, bâtie sur les nombres de
 *  l'oracle. `part` permet de couper la somme de la période en deux mois. */
const zelle = (part = 1, koepfe = KOEPFE_ORAKEL) => {
  const z = { [KOEPFE]: {} };
  for (const k of KEYS) {
    z[NOM[k]] = Math.round(ct(ORAKEL.lohnBaustelle[k]) * part);
    z[KOEPFE][NOM[k]] = koepfe[k];
  }
  return z;
};

// ============================================================
describe("W482 ① la décision est écrite, et la porte rend ce qu'elle dit", () => {
  it("le concept §11 décision 3 : la somme par Baustelle et par mois, sans les fiches", () => {
    expect(KONZEPT).toMatch(/Le Statistiker reçoit le coût AGRÉGÉ de la main d'œuvre par chantier/);
    expect(KONZEPT).toMatch(/sans accès aux fiches de paie individuelles/);
    expect(KONZEPT).toMatch(/ne rend que la somme par Baustelle et par mois/);
  });

  it("la porte rend CINQ colonnes nommées, et pas une de plus", () => {
    const m = /returns table \(([^)]*)\)/i.exec(AGIT);
    expect(m, "la signature de retour se lit").toBeTruthy();
    expect(m[1].split(",").map((x) => x.trim().split(/\s+/)[0]))
      .toEqual(["baustelle", "lohn_ct", "koepfe", "grund", "stand"]);
  });

  it("aucune colonne ne nomme une personne, un taux ou une heure", () => {
    const m = /returns table \(([^)]*)\)/i.exec(AGIT);
    expect(m[1]).not.toMatch(/mitarbeiter|name|satz|stunde|std|person|lohnsatz/i);
  });
});

// ============================================================
describe("W482 ② le Statistiker lit le bon total, au centime", () => {
  const UN_MOIS = ORAKEL.periode.monate[0];
  const AUTRE = ORAKEL.periode.monate[1];

  it("la somme par chantier est celle de l'oracle, chantier par chantier", () => {
    const { agregat } = agregatAusMonaten({ [UN_MOIS]: zellenVon(zelle(1)) });
    for (const k of KEYS) {
      expect(agregat[NOM[k]], `${k} · Lohn`).toBe(ct(ORAKEL.lohnBaustelle[k]));
    }
  });

  it("deux mois qui se suivent s'additionnent à l'euro de l'oracle (le mois change pendant la période)", () => {
    // La période de l'oracle couvre septembre ET octobre (§3 du concept) : la
    // porte rend un mois à la fois, et l'écran les additionne. 40 % / 60 %
    // n'est pas une donnée du monde, c'est une coupe arbitraire de la somme
    // de l'oracle — ce qui est prouvé ici, c'est que l'addition ne perd pas
    // un centime, pas la répartition entre les deux mois.
    const { agregat } = agregatAusMonaten({
      [UN_MOIS]: zellenVon(zelle(0.4)),
      [AUTRE]: zellenVon(zelle(0.6)),
    });
    for (const k of KEYS) {
      const attendu = Math.round(ct(ORAKEL.lohnBaustelle[k]) * 0.4)
                    + Math.round(ct(ORAKEL.lohnBaustelle[k]) * 0.6);
      expect(agregat[NOM[k]], `${k} · deux mois`).toBe(attendu);
      expect(attendu, `${k} · pas un centime perdu`).toBe(ct(ORAKEL.lohnBaustelle[k]));
    }
  });

  it("le total est le `lohnTotal` de l'oracle, et c'est la cible du cahier", () => {
    const { agregat } = agregatAusMonaten({ [UN_MOIS]: zellenVon(zelle(1)) });
    const total = E2(Object.values(agregat).reduce((s, v) => s + v, 0) / 100);
    expect(total).toBe(ORAKEL.lohnTotal);
    expect(total).toBe(ORAKEL.ziel.lohnTotal);
    expect(total).toBe(91500);
  });

  it("la marge redevient celle du cahier, au lieu de doubler quand le Lohn manque", () => {
    const { agregat } = agregatAusMonaten({ [UN_MOIS]: zellenVon(zelle(1)) });
    const lohn = E2(Object.values(agregat).reduce((s, v) => s + v, 0) / 100);
    const erloes = ORAKEL.ziel.erloesTotal;
    // Les coûts du cahier portent le Lohn ; sans lui, c'est le calcul que le
    // profil statistiker faisait le 13.09.
    const avec = E2(((erloes - ORAKEL.ziel.kostenTotal) / erloes) * 10000) / 100;
    const sans = ((erloes - (ORAKEL.ziel.kostenTotal - lohn)) / erloes) * 100;
    expect(E2(avec)).toBe(ORAKEL.ziel.marge);
    expect(E2(avec)).toBe(30.89);
    expect(sans, "sans le Lohn, la marge passe au-dessus de 79 %").toBeGreaterThan(79);
    expect(sans / avec, "plus du double : c'est l'ordre de grandeur du défaut").toBeGreaterThan(2);
  });
});

// ============================================================
describe("W482 ③ aucune donnée individuelle ne sort", () => {
  const LIGNES = zellenVon(zelle(1));

  it("chaque ligne porte exactement cinq champs, les mêmes que la porte serveur", () => {
    for (const l of LIGNES) {
      expect(Object.keys(l).sort()).toEqual(["baustelle", "grund", "koepfe", "lohn_ct", "stand"]);
    }
  });

  it("aucun identifiant ni nom de Mitarbeiter n'apparaît dans ce qui sort", () => {
    const texte = JSON.stringify(LIGNES);
    for (const m of DATENSATZ.mitarbeiter) {
      expect(texte, `id ${m.id}`).not.toContain(m.id);
      for (const mot of String(m.name).split(/\s+/).filter((w) => w.length > 2)) {
        expect(texte, `nom ${m.name}`).not.toContain(mot);
      }
    }
  });

  it("aucun montant rendu n'est la paie d'une personne, ni son euro sur un chantier", () => {
    const rendus = new Set(LIGNES.map((l) => l.lohn_ct).filter((v) => v != null));
    const individuels = new Set();
    for (const parB of Object.values(ORAKEL.transport)) {
      let total = 0;
      for (const [k, eur] of Object.entries(parB)) {
        if (k === "_") continue;
        individuels.add(ct(eur));   // son euro sur CE chantier
        total += eur;
      }
      individuels.add(ct(E2(total)));   // sa paie de la période
    }
    for (const v of rendus) expect(individuels.has(v), `${v} centimes`).toBe(false);
  });

  it("la somme d'un chantier ne se retrouve pas à partir des euros d'un seul homme", () => {
    // La condition qui rend cela vrai est structurelle et se mesure chez
    // l'oracle : chaque chantier du monde VT2609 porte au moins deux hommes.
    for (const k of KEYS) {
      expect(KOEPFE_ORAKEL[k], `${k} · têtes`).toBeGreaterThanOrEqual(MIN_KOEPFE);
    }
  });
});

// ============================================================
describe("W482 ④ le seuil : une cellule d'une seule personne ne sort pas", () => {
  it("une tête : aucun montant, et le motif le dit", () => {
    const z = zelle(1, { ...KOEPFE_ORAKEL, B04: 1 });
    const l = zellenVon(z).find((x) => x.baustelle === NOM.B04);
    expect(l.lohn_ct).toBe(null);
    expect(l.koepfe).toBe(1);
    expect(l.grund).toBe(GRUND.EINZELPERSON);
  });

  it("deux têtes : le montant sort, parce que la somme n'est alors le salaire de personne", () => {
    const z = zelle(1, { ...KOEPFE_ORAKEL, B04: 2 });
    const l = zellenVon(z).find((x) => x.baustelle === NOM.B04);
    expect(l.lohn_ct).toBe(ct(ORAKEL.lohnBaustelle.B04));
    expect(l.grund).toBe(null);
  });

  it("des têtes inconnues se lisent comme inconnues, jamais comme « beaucoup »", () => {
    const z = zelle(1);
    delete z[KOEPFE];                     // un dépôt d'un client d'avant le 08.10
    for (const l of zellenVon(z)) {
      expect(l.lohn_ct).toBe(null);
      expect(l.grund).toBe(GRUND.KOEPFE_UNBEKANNT);
    }
  });

  it("caché un seul mois, caché pour toute la période : jamais une somme partielle qui se dit complète", () => {
    const [m1, m2] = ORAKEL.periode.monate;
    const { agregat, grundJeBaustelle } = agregatAusMonaten({
      [m1]: zellenVon(zelle(0.5)),                                       // trois têtes
      [m2]: zellenVon(zelle(0.5, { ...KOEPFE_ORAKEL, B04: 1 })),          // une seule
    });
    expect(agregat[NOM.B04], "B04 ne rend pas la moitié de sa somme").toBe(undefined);
    expect(grundJeBaustelle[NOM.B04]).toBe(GRUND.EINZELPERSON);
    // Les autres chantiers ne sont pas punis pour B04.
    for (const k of KEYS.filter((x) => x !== "B04")) {
      expect(agregat[NOM[k]], `${k} · intact`).toBe(ct(ORAKEL.lohnBaustelle[k]));
    }
  });

  it("le seuil vaut deux, et il est écrit au même endroit des deux côtés", () => {
    expect(MIN_KOEPFE).toBe(2);
    expect(AGIT).toMatch(/k\.n >= 2/);
    expect(AGIT).toMatch(/when k\.n < 2\s*then 'einzelperson'/);
    expect(AGIT).toMatch(/then 'koepfe_unbekannt'/);
  });
});

// ============================================================
describe("W482 ⑤ la porte ne rend que des mois, et elle le dit", () => {
  it("« Monat » rend son mois ; « Jahr » rend les mois qui portent des Einsätze", () => {
    expect(monateDerPeriode("monat", new Date(2026, 9, 15))).toEqual(["2026-10"]);
    const einsaetze = [
      { date: new Date(2026, 8, 30) }, { date: new Date(2026, 9, 1) },
      { date: new Date(2026, 9, 7) }, { date: new Date(2025, 9, 7) },
    ];
    expect(monateDerPeriode("jahr", new Date(2026, 9, 15), einsaetze))
      .toEqual(["2026-09", "2026-10"]);
  });

  it("« Tag » et « Woche » ne se recomposent pas à partir de mois", () => {
    expect(monateDerPeriode("tag", new Date(2026, 9, 15))).toBe(null);
    expect(monateDerPeriode("woche", new Date(2026, 9, 15))).toBe(null);
  });

  it("le SQL refuse tout ce qui n'est pas un mois AAAA-MM, avant même de lire un droit", () => {
    const i = AGIT.indexOf("[0-9]{4}");
    const j = AGIT.indexOf("authorize('lohnkosten.select')");
    expect(i).toBeGreaterThan(0);
    expect(j).toBeGreaterThan(0);
    expect(i, "le mois se verifie avant le droit").toBeLessThan(j);
    expect(AGIT).toMatch(/\^\[0-9\]\{4\}-\(0\[1-9\]\|1\[0-2\]\)\$/);
  });
});

// ============================================================
describe("W482 ⑥ un profil sans le droit est refusé, avec son motif", () => {
  it("le refus est une exception qui nomme le rôle et la permission attendue", () => {
    const m = /if not public\.authorize\('lohnkosten\.select'\) then\s*raise exception\s*('(?:[^']|'')*')/i.exec(AGIT);
    expect(m, "le refus se lit dans la source").toBeTruthy();
    expect(m[1]).toMatch(/lohnkosten\.select/);
    expect(m[1]).toMatch(/refuse le role/);
    // Le rôle refusé est interpolé : un motif qui ne nomme pas le refusé ne
    // sert à rien quand deux profils se ressemblent.
    expect(AGIT).toMatch(/public\.jwt_rolle\(\)/);
  });

  it("le refus n'est PAS un zéro ligne : zéro ligne se lirait « ce mois n'a rien coûté »", () => {
    const corps = AGIT.slice(AGIT.indexOf("as $fn$"));
    const refus = corps.indexOf("raise exception");
    const retour = corps.indexOf("return query");
    expect(refus).toBeGreaterThan(0);
    expect(refus, "le refus leve avant toute lecture").toBeLessThan(retour);
  });

  it("cinq rôles portent la permission, et aucun autre", () => {
    const bloc = /insert into public\.role_permissions \(rolle, permission\) values([\s\S]*?)on conflict do nothing;/i.exec(AGIT);
    const roles = [...bloc[1].matchAll(/\('([a-z_]+)',\s*'lohnkosten\.select'\)/g)].map((x) => x[1]).sort();
    expect(roles).toEqual([
      "administrator", "geschaeftsfuehrung", "lohn", "projektmanager", "statistiker",
    ]);
  });

  it("le dépannage du 13.09 est retiré aux deux seuls profils qui l'avaient reçu", () => {
    const d = /delete from public\.role_permissions\s*where permission = 'lohn\.select'\s*and rolle::text in \(([^)]*)\)/i.exec(AGIT);
    expect(d, "le retrait se lit").toBeTruthy();
    expect([...d[1].matchAll(/'([a-z_]+)'/g)].map((x) => x[1]).sort())
      .toEqual(["projektmanager", "statistiker"]);
    // Et c'est bien ce que la migration du 13.09 avait donné, pas davantage.
    const neuf = lies("supabase/migrations/20260913160000_statistiker_projektmanager_lohn_select.sql");
    expect([...wirkt(neuf).matchAll(/\('([a-z_]+)',\s*'lohn\.select'\)/g)].map((x) => x[1]).sort())
      .toEqual(["projektmanager", "statistiker"]);
  });
});

// ============================================================
describe("W482 ⑦ l'étroitesse de la porte, lue dans son texte", () => {
  it("l'appelant ne nomme jamais sa clé : le jeu est fermé à deux noms littéraux", () => {
    const cles = [...AGIT.matchAll(/'((?:demo:)?state:[a-z_]+)'/g)].map((x) => x[1]).sort();
    expect([...new Set(cles)]).toEqual(["demo:state:lohnkosten", "state:lohnkosten"]);
    // Aucun paramètre ne porte une clé, et la clé lue n'est jamais concaténée.
    const sig = /create or replace function public\.lohnkosten_je_baustelle\(([\s\S]*?)\)\s*returns/i.exec(AGIT);
    expect(sig[1]).not.toMatch(/key|schluessel|cle/i);
    expect(AGIT).not.toMatch(/a\.key\s*=\s*p_/);
    expect(AGIT).toMatch(/a\.key = v_key/);
  });

  it("une seule table est lue, et c'est `app_state`", () => {
    const tables = [...AGIT.matchAll(/\bfrom\s+public\.([a-z_]+)/gi)].map((x) => x[1]);
    expect([...new Set(tables)].sort()).toEqual(["app_state", "role_permissions"]);
  });

  it("security definer avec son search_path, et rien pour PUBLIC ni pour anon", () => {
    expect(AGIT).toMatch(/security definer/i);
    expect(AGIT).toMatch(/set search_path = public, pg_temp/i);
    expect(AGIT).toMatch(/revoke execute on function public\.lohnkosten_je_baustelle\(text, boolean\) from public, anon;/i);
    expect(AGIT).toMatch(/grant\s+execute on function public\.lohnkosten_je_baustelle\(text, boolean\) to authenticated, service_role;/i);
    expect(/grant[^;]*\bto\s+public\b/i.test(AGIT)).toBe(false);
  });

  it("elle ne recalcule aucune paie : pas un taux, pas une heure, pas une majoration", () => {
    expect(/\bzuschlag|\bpausen|\bstunden|\bnetto|rate_for|\bsatz\b/i.test(AGIT)).toBe(false);
  });

  it("elle est rejouable, et son retour existe", () => {
    expect(AGIT).toMatch(/create or replace function/i);
    expect(AGIT).toMatch(/on conflict do nothing/i);
    expect(/\r/.test(SQL), "pas de retour chariot").toBe(false);
    expect(existsSync(join(RACINE, RETOUR))).toBe(true);
    const r = lies(RETOUR);
    // Le retour repose le droit d'avant AVANT de faire tomber la porte :
    // entre les deux, le Statistiker lit par un chemin ou par l'autre.
    expect(r.indexOf("insert into public.role_permissions"))
      .toBeLessThan(r.indexOf("drop function if exists public.lohnkosten_je_baustelle"));
  });

  it("elle se relit elle-même après la pose", () => {
    expect(AGIT).toMatch(/to_regprocedure\('public\.lohnkosten_je_baustelle\(text, boolean\)'\)/);
    expect(AGIT).toMatch(/has_function_privilege\('anon'/);
  });
});

// ============================================================
describe("W482 ⑧ ce que le transport porte, et ce qu'il ne perd pas", () => {
  it("`_koepfe` traverse la normalisation, et aucun nom ne s'y glisse", () => {
    const brut = { "2026-10": { [NOM.B01]: 1480000, [KOEPFE]: { [NOM.B01]: 4 }, _ts: "2026-10-08T09:00:00.000Z" } };
    const n = normLohnkosten(brut);
    expect(n["2026-10"][KOEPFE][NOM.B01]).toBe(4);
    expect(n["2026-10"][NOM.B01]).toBe(1480000);
    expect(n["2026-10"]._ts).toBe("2026-10-08T09:00:00.000Z");
    // Un dépôt bricolé qui porterait autre chose qu'un nombre de têtes le perd.
    const sale = normLohnkosten({ "2026-10": { [KOEPFE]: { [NOM.B01]: "Ali Yilmaz" } } });
    expect(sale["2026-10"][KOEPFE]).toEqual({});
  });

  it("deux cellules identiques se reconnaissent, têtes comprises : un écran ouvert dix fois n'écrit pas dix fois", () => {
    const a = { [NOM.B01]: 1480000, [KOEPFE]: { [NOM.B01]: 4 }, _ts: "2026-10-08T09:00:00.000Z" };
    const b = { [NOM.B01]: 1480000, [KOEPFE]: { [NOM.B01]: 4 }, _ts: "2026-10-08T11:00:00.000Z" };
    expect(gleich(a, b), "le `_ts` ne compte pas").toBe(true);
    expect(gleich(a, { ...b, [KOEPFE]: { [NOM.B01]: 3 } }), "une tête de moins compte").toBe(false);
    expect(gleich(a, { ...b, [NOM.B01]: 1480001 }), "un centime compte").toBe(false);
  });

  it("la date rendue est celle de la photo la plus ancienne des mois additionnés", () => {
    const [m1, m2] = ORAKEL.periode.monate;
    const z1 = { ...zelle(0.5), _ts: "2026-10-08T07:00:00.000Z" };
    const z2 = { ...zelle(0.5), _ts: "2026-10-08T09:00:00.000Z" };
    const { stand } = agregatAusMonaten({ [m1]: zellenVon(z1), [m2]: zellenVon(z2) });
    expect(stand).toBe("2026-10-08T07:00:00.000Z");
  });
});
