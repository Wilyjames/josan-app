// ============================================================
//  MIGRATIONEN · LES TROIS DÉCISIONS DU 03.09.2026, LUES À LA SOURCE.
//
//  03.09.2026 — PROPRIETAIRE TRANCHE : « toutes les questions ont comme réponse ta
//  recommandation », « tout ce qui doit encore être tranché se tranche selon ta
//  recommandation, et tu implémentes tout ». Trois fichiers sont nés le même
//  matin, et ce banc mesure ce qu'ils DISENT — leur effet sur une vraie base
//  est mesuré ailleurs, sous Postgres, par scripts/db-test.mjs (section Y :
//  double application, 61 assertions, les deux côtés de chaque porte).
//
//  POURQUOI DEUX BANCS ET PAS UN. Ils ne répondent pas à la même question.
//  · db-test.mjs répond « la base se comporte-t-elle ainsi ? » — il applique,
//    il rejoue, il interroge sous vrais claims JWT. C'est la preuve.
//  · celui-ci répond « le texte du dépôt dit-il encore la décision ? » — il
//    lit les fichiers et la matrice de l'app côte à côte. C'est le garde-fou :
//    le jour où quelqu'un retouche DISPO_ALLOW sans toucher la migration (ou
//    l'inverse), c'est ICI que l'écart se voit, sans Postgres et en une
//    seconde. Les deux profils perdus le 09.08 (n°389, réparés ce matin par
//    20260903031700) sont nés exactement de cet écart-là, resté muet 25 jours.
//
//  CE QU'IL NE MESURE PAS : si la migration a été APPLIQUÉE. Un fichier au
//  dépôt n'est pas un droit en base — la leçon n°367 vaut pour toujours. C'est
//  la garde scripts/v10/balayage/migrations-wache.mjs (dépôt ↔ base) et la
//  phase MIGRATIONS-ENDPRÜFUNG qui répondent à celle-là.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { DISPO_ALLOW, STATS_BASE } from "../lib/roles.js";

const MIGRATIONEN = new URL("../../supabase/migrations/", import.meta.url);
const lies = (datei) => readFileSync(new URL(datei, MIGRATIONEN), "utf8");
const DATEIEN = readdirSync(MIGRATIONEN).filter((f) => f.endsWith(".sql")).sort();

const Q13 = lies("20260903090000_q13_drei_profile_rechte.sql");
const Q15 = lies("20260903091000_q15_lohnsatz_select.sql");
const R26 = lies("20260903092000_renvoi26_kosten_zuordnung_manuell_text.sql");

/** Les couples (rôle, permission) qu'un fichier de migration accorde. */
const rechteAus = (sql) =>
  [...sql.matchAll(/\(\s*'([a-z_]+)'\s*,\s*'([a-z_.]+)'\s*\)/g)].map((m) => [m[1], m[2]]);
const rechteVon = (sql, rolle) =>
  rechteAus(sql).filter(([r]) => r === rolle).map(([, p]) => p).sort();

/**
 * L'AUTORITÉ, C'EST LA DERNIÈRE PAROLE (même règle que le banc
 * agenten-rollen-serverrolle.test.js) : sous `create or replace`, Postgres ne
 * garde que la définition la plus tardive. On lit donc les fichiers dans
 * l'ordre d'application et on retient la dernière qui redéfinit la fonction —
 * sinon le banc mesurerait un corps que la base a déjà remplacé.
 */
const letzteDefinition = (fnName) => {
  const marke = `create or replace function public.${fnName}`;
  for (let k = DATEIEN.length - 1; k >= 0; k--) {
    const text = lies(DATEIEN[k]);
    const i = text.indexOf(marke);
    if (i < 0) continue;
    return { datei: DATEIEN[k], korpus: text.slice(i, text.indexOf("$$;", i)) };
  }
  return { datei: null, korpus: "" };
};

// ------------------------------------------------------------
//  Q13 — LE MIROIR EXACT DE CE QUE L'APP MONTRE DÉJÀ.
//
//  La migration 20260903031700 (ce matin) a rendu leur rôle serveur aux trois
//  profils et disait sa propre limite : « ELLE NE DONNE AUCUN DROIT … ces
//  trois-là comptent aujourd'hui ZÉRO ligne » dans role_permissions. Q13
//  remplit ce vide, et rien d'autre : la matrice serveur recopie l'inventaire
//  des écrans, écran par écran. Le masquage d'écran n'est pas une frontière
//  (TEST 2, 13.08) — mais il est un INVENTAIRE fidèle, et c'est à ce titre
//  qu'il sert de source ici.
// ------------------------------------------------------------
describe("MIGRATIONEN · Q13 — les trois profils reçoivent le miroir de leurs écrans", () => {
  // La traduction écran → permission, déclarée en clair : c'est elle qu'on
  // relit le jour où un écran s'ajoute à l'un de ces trois profils.
  const ANSICHT_RECHT = {
    plan: "plan.select",           // le Wochenplan en lecture (+ mitarbeiter.select, cf. le seed)
    abwesenheiten: "presence.select",
    fzliste: "fuhrpark.select",
    fzzuord: "fuhrpark.select",
    rentab: "rentabilitaet.select",
  };
  const spiegelVon = (drole) => {
    const rechte = new Set();
    for (const ansicht of DISPO_ALLOW[drole]) {
      if (ANSICHT_RECHT[ansicht]) rechte.add(ANSICHT_RECHT[ansicht]);
    }
    // Le seed 20260718990000 donne `plan.select` et `mitarbeiter.select` aux
    // douze MÊMES rôles : un planning sans le nom des personnes est une grille
    // vide. Les deux vont donc ensemble ici aussi.
    if (rechte.has("plan.select")) rechte.add("mitarbeiter.select");
    return [...rechte].sort();
  };

  for (const drole of ["unterkunft", "fahrgemeinschaft", "projektmanager"]) {
    it(`${drole} : la migration accorde EXACTEMENT le miroir de DISPO_ALLOW`, () => {
      expect(rechteVon(Q13, drole)).toEqual(spiegelVon(drole));
    });
  }

  it("le Wochenplan est bien dans le menu des trois (STATS_BASE), donc plan.select est mérité", () => {
    expect(STATS_BASE).toContain("plan");
    for (const drole of ["unterkunft", "fahrgemeinschaft", "projektmanager"]) {
      expect(DISPO_ALLOW[drole]).toContain("plan");
      expect(rechteVon(Q13, drole)).toContain("plan.select");
    }
  });

  it("la flotte ne va qu'à la Fahrgemeinschaft — elle seule a fzliste/fzzuord", () => {
    expect(DISPO_ALLOW.fahrgemeinschaft).toContain("fzliste");
    expect(DISPO_ALLOW.unterkunft).not.toContain("fzliste");
    expect(rechteVon(Q13, "fahrgemeinschaft")).toContain("fuhrpark.select");
    expect(rechteVon(Q13, "unterkunft")).not.toContain("fuhrpark.select");
    expect(rechteVon(Q13, "projektmanager")).not.toContain("fuhrpark.select");
  });

  it("la rentabilité ne va qu'au Projektmanager — lui seul a `rentab`", () => {
    expect(DISPO_ALLOW.projektmanager).toContain("rentab");
    expect(rechteVon(Q13, "projektmanager")).toContain("rentabilitaet.select");
    expect(rechteVon(Q13, "unterkunft")).not.toContain("rentabilitaet.select");
    expect(rechteVon(Q13, "fahrgemeinschaft")).not.toContain("rentabilitaet.select");
  });

  it("les absences vont aux deux satellites d'exploitation, en LECTURE seule", () => {
    expect(DISPO_ALLOW.unterkunft).toContain("abwesenheiten");
    expect(DISPO_ALLOW.projektmanager).not.toContain("abwesenheiten");
    expect(rechteVon(Q13, "unterkunft")).toContain("presence.select");
    expect(rechteVon(Q13, "projektmanager")).not.toContain("presence.select");
    // Décider une Freigabe reste gardé ailleurs (einsatzleiter/master/chefin).
    expect(Q13).not.toMatch(/'presence\.write'/);
  });

  it("AUCUN des trois n'approche la paie, ni l'écriture d'un territoire", () => {
    for (const [rolle, recht] of rechteAus(Q13)) {
      expect(["unterkunft", "fahrgemeinschaft", "projektmanager"]).toContain(rolle);
      expect(recht.startsWith("lohn")).toBe(false);
      expect(recht).not.toBe("verwaltung.write");
      expect(recht).not.toBe("personal.select");
      // Rien qui écrive : ce sont trois métiers qui LISENT le planning.
      expect(/\.(write|anlegen|zuordnen|bearbeiten|planen|status)$/.test(recht)).toBe(false);
    }
  });

  it("elle est idempotente par construction (on conflict do nothing, aucun delete)", () => {
    const inserts = Q13.match(/insert into public\.role_permissions/g) || [];
    const conflits = Q13.match(/on conflict do nothing/g) || [];
    expect(inserts.length).toBe(3);
    expect(conflits.length).toBe(3);
    expect(Q13).not.toMatch(/\bdelete\b/i);
  });
});

// ------------------------------------------------------------
//  Q15 — LA PAIE À DEUX ÉTAGES.
//
//  Q23 (02.09) a donné `lohn.select` à l'Einsatzleitung pour le SUIVI, que le
//  Bloc 15 lui promet mot pour mot. Mais `app_state_ist_lohn` attrape
//  `state:lohn%` par un LIKE, et `state:lohnsaetze` — les taux horaires sortis
//  du blob par le n°370 — tombe dedans : la même permission ouvrait les deux.
//  Q15 pose l'étage manquant. Personne ne perd rien sauf l'Einsatzleitung, qui
//  n'avait ces taux que depuis la veille : c'est la moitié de Q23 qui n'avait
//  pas encore été écrite.
// ------------------------------------------------------------
describe("MIGRATIONEN · Q15 — les taux horaires ont leur propre serrure", () => {
  it("`lohnsatz.select` va aux TROIS rôles d'hier, et à personne d'autre", () => {
    const porteurs = rechteAus(Q15).filter(([, p]) => p === "lohnsatz.select").map(([r]) => r).sort();
    expect(porteurs).toEqual(["administrator", "geschaeftsfuehrung", "lohn"]);
    expect(porteurs).not.toContain("einsatzleiter");
  });

  it("l'Einsatzleitung n'y est nommée nulle part — elle garde le suivi, pas les barèmes", () => {
    expect(rechteAus(Q15).map(([r]) => r)).not.toContain("einsatzleiter");
  });

  it("la dernière définition d'`app_state_lesbar` est bien celle qu'on croit", () => {
    // 12.09.2026 — ELLE A CHANGÉ, et il fallait qu'elle change. Le verrou de la
    // paie reconnaît sa donnée au TEXTE de son nom de clef ; le monde de
    // démonstration écrit les mêmes données sous un nom préfixé « demo: », qui
    // ne ressemblait plus au motif et tombait dans le « sinon, lisible par
    // tous ». Mesuré en base avant correction :
    //   app_state_lesbar('demo:state:lohnsaetze')   -> true
    //   app_state_lesbar('demo:state:personalakte') -> true
    // Et l'ouverture de la démonstration recopie le réel clef par clef.
    // Ce banc suit donc la dernière définition, qui normalise le nom avant de
    // le juger. Ce qu'il garde n'a pas bougé d'un pouce : l'ORDRE des branches
    // du test suivant s'y applique tel quel.
    // 09.10.2026 — elle a changé une seconde fois : `state:lohnkosten` (les
    // sommes par chantier) a sa propre branche, pour que le statistiker et le
    // projektmanager la lisent sans porter `lohn.select` (qui leur ouvrait
    // les bulletins). Le reste du CASE est recopié tel quel.
    //
    // 16.10.2026 · BUGS-947 (L15) — ET CE BANC EPINGLAIT UN NOM DE FICHIER.
    //
    // Il affirmait `datei === "20261009150000_…"`. Toute migration qui
    // REDEFINIT legitimement ce predicat le faisait donc rougir, en accusant
    // du SQL correct — la meme maladie qu'une citation par numero de ligne :
    // il ne mesurait pas le verrou, il mesurait QUI l'avait pose en dernier.
    // C'est arrive avec la T2 du 16.10 (`app_state_lesematrix`), qui recopie
    // les quatre branches nommees OCTET POUR OCTET, dans le MEME ORDRE, et
    // n'ajoute qu'un etage avant le repli final.
    //
    // CE BANC NOMME DONC MAINTENANT CE QUE LA DERNIERE DEFINITION GARDE, et
    // plus qui l'a ecrite. C'est plus fort que le nom de fichier : le nom ne
    // disait rien du contenu.
    const { datei, korpus } = letzteDefinition("app_state_lesbar");
    expect(datei, "aucune migration ne definit plus app_state_lesbar").toMatch(/^\d{14}_.*\.sql$/);
    // ① LES QUATRE SERRURES NOMMEES, chacune sur SA permission.
    expect(korpus).toMatch(/'state:lohnsaetze'\s*\n?\s*then\s+public\.authorize\('lohnsatz\.select'\)/);
    expect(korpus).toContain("public.authorize('personalkosten.select')");
    expect(korpus).toMatch(/app_state_ist_lohn\(p_key\)\s*then\s+public\.authorize\('lohn\.select'\)/);
    expect(korpus).toMatch(/app_state_ist_personal\(p_key\)\s*then\s+public\.authorize\('personal\.select'\)/);
    // ② L'ORDRE, qui EST la regle : `state:lohnkosten` AVANT le LIKE de la
    //    paie, sinon les sommes par chantier retombent sur `lohn.select` et
    //    le statistiker — qui ne l'a plus depuis le 09.10 — perd son ecran.
    expect(korpus.indexOf("'state:lohnkosten'")).toBeLessThan(korpus.indexOf("app_state_ist_lohn"));
    // ③ ET TOUT ETAGE AJOUTE APRES LES QUATRE NE PEUT RIEN RETIRER : il ne
    //    parle que lorsqu'il a un verdict (`is not null`), et le repli reste
    //    `else true`. Sans cette clause, une migration future pourrait glisser
    //    un refus sec apres les quatre serrures et vider un ecran en silence —
    //    une lecture refusee ne leve pas, elle rend zero ligne.
    const apresLesQuatre = korpus.slice(korpus.indexOf("app_state_ist_personal"));
    const etagesEnPlus = apresLesQuatre.split(/\bwhen\b/).slice(1);
    for (const e of etagesEnPlus) {
      expect(e, `un etage ajoute apres les quatre serrures ne retombe pas sur le repli : ${e.trim().slice(0, 80)}`)
        .toMatch(/is\s+not\s+null/);
    }
    // PERF 03.11 (20261103120000) : « else coalesce(ma_lese_urteil, lese_urteil, true) » — même verdict, toujours la DERNIÈRE branche
    expect(korpus).toMatch(/else\s+(true|coalesce\([\s\S]*?,\s*true\))\s+end/);
  });

  it("12.09 — et cette dernière définition normalise le nom avant de le juger", () => {
    const { korpus } = letzteDefinition("app_state_lesbar");
    // Sans cette normalisation, tout préfixe futur rouvrirait la même porte.
    expect(korpus).toContain("app_state_grundschluessel(p_key)");
  });

  it("l'ORDRE des branches EST la règle : les taux passent AVANT le LIKE de la paie", () => {
    const { korpus } = letzteDefinition("app_state_lesbar");
    const iTaux = korpus.indexOf("state:lohnsaetze");
    const iPaie = korpus.indexOf("app_state_ist_lohn");
    const iPerso = korpus.indexOf("app_state_ist_personal");
    expect(iTaux).toBeGreaterThan(-1);
    // Un CASE rend la PREMIÈRE branche vraie : placée après, la branche des
    // taux serait morte à l'écriture même, puisque `state:lohnsaetze`
    // satisfait aussi le LIKE `state:lohn%`.
    expect(iTaux).toBeLessThan(iPaie);
    expect(iPaie).toBeLessThan(iPerso);
    expect(korpus).toContain("public.authorize('lohnsatz.select')");
    // Les deux branches héritées du n°403 sortent d'ici inchangées.
    expect(korpus).toContain("public.authorize('lohn.select')");
    expect(korpus).toContain("public.authorize('personal.select')");
    expect(korpus).toMatch(/else\s+(true|coalesce\([\s\S]*?,\s*true\))\s+end/);   // PERF 03.11 : « else coalesce(…, true) end » — même verdict
  });

  it("elle ne touche AUCUNE policy : les trois portes appellent déjà la fonction par son nom", () => {
    expect(Q15).not.toMatch(/create policy|drop policy|alter policy/i);
  });

  it("l'écriture n'est pas retouchée — `lohn.write` porte déjà exactement ces trois-là", () => {
    expect(Q15).not.toContain("create or replace function public.app_state_schreibbar");
    const Q23 = lies("20260902190000_q23_lohn_lesen_einsatzleitung.sql");
    const ecrivains = rechteAus(Q23).filter(([, p]) => p === "lohn.write").map(([r]) => r).sort();
    expect(ecrivains).toEqual(["administrator", "geschaeftsfuehrung", "lohn"]);
  });
});

// ------------------------------------------------------------
//  RENVOI #26 — LA RPC ATTENDAIT DES UUID, L'APP LUI ENVOYAIT DU TEXTE.
//
//  L'appelant (src/modules/statistik/repository.js:250) envoie `args.kostenId`
//  — une clef de KV, « kp-1 » — et `r.baustelle` — un NOM de chantier,
//  « Karlsruhe Gbf ». La signature du 18.07 prenait (uuid, uuid, text) : elle
//  ne pouvait que refuser, avant même que son corps s'exécute.
// ------------------------------------------------------------
describe("MIGRATIONEN · renvoi #26 — la RPC accepte ce que l'application envoie", () => {
  const REPO = readFileSync(new URL("../modules/statistik/repository.js", import.meta.url), "utf8");

  it("l'appelant envoie bien du TEXTE des deux côtés (la mesure, chez lui)", () => {
    expect(REPO).toContain('rpc("kosten_zuordnung_manuell", { p_zuordnung: args.kostenId, '
      + "p_baustelle: r.baustelle, p_client_request_id: uid() })");
    // Le jeu de démonstration du même fichier nomme les deux formes.
    expect(REPO).toContain('"kp-1": { status: "manuell", baustelle: "Karlsruhe Gbf"');
  });

  it("l'ancienne signature (uuid, uuid, text) est déposée, la neuve est en texte", () => {
    expect(R26).toContain("drop function if exists public.kosten_zuordnung_manuell(uuid, uuid, text);");
    expect(R26).toContain("grant execute on function public.kosten_zuordnung_manuell(text, text, text)");
  });

  it("UNE seule signature au dépôt : PostgREST doit pouvoir choisir sa fonction", () => {
    // Deux fonctions aux mêmes NOMS de paramètres et de types différents
    // laissent PostgREST sans candidat (PGRST203) — la surcharge aurait cassé
    // aussi l'appel qui marchait.
    const declarations = DATEIEN
      .map((f) => [f, lies(f)])
      .filter(([, t]) => /function public\.kosten_zuordnung_manuell\s*\(/.test(t));
    const lebende = declarations[declarations.length - 1];
    expect(lebende[0]).toBe("20260903092000_renvoi26_kosten_zuordnung_manuell_text.sql");
    expect(lebende[1]).toMatch(/create or replace function public\.kosten_zuordnung_manuell\(\s*\n?\s*p_zuordnung\s+text/);
  });

  it("elle REFUSE plutôt que de deviner — l'introuvable et l'ambigu lèvent, ils n'écrivent pas", () => {
    expect(R26).toContain("nicht gefunden (weder UUID noch source_key noch Name)");
    expect(R26).toContain("ist nicht eindeutig");
    // Un coût imputé au mauvais chantier se lit comme un chiffre juste : on
    // n'ordonne pas la liste pour en prendre le premier.
    expect(R26).not.toMatch(/order by[\s\S]{0,40}limit 1/i);
  });

  it("la garde de rôle, la trace et l'idempotence survivent au changement de signature", () => {
    expect(R26).toContain("public.authorize('kosten.zuordnen')");
    expect(R26).toContain("42501");
    expect(R26).toContain("public.log_event('kosten.zuordnung_manuell'");
    expect(R26).toContain("client_request_id = coalesce(client_request_id, p_client_request_id)");
    // Un chantier supprimé ne reçoit plus d'euros : ils s'y perdraient.
    expect(R26).toMatch(/deleted_at is null/);
  });

  it("les deux RPC voisines ne sont PAS touchées — le renvoi #26 n'en nomme qu'une", () => {
    expect(R26).not.toContain("function public.kosten_zuordnung_bestaetigen");
    expect(R26).not.toContain("function public.kosten_zuordnung_ablehnen");
  });
});
