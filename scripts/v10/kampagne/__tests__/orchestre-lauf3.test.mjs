// ============================================================
//  LAUF 3, §4 et §8 de l'orchestre (08.10.2026) — bancs des parties pures de
//  tag.mjs, spielen.mjs/deckung-plan.mjs, SANS Chrome, SANS staging.
//
//  Chaque fait porte un témoin positif (ça marche) et un témoin négatif
//  (ça refuse, ou ça ne ment pas) — jamais un banc qui ne ferait que relire
//  l'implémentation : les données d'entrée sont construites ici, pas
//  copiées du code testé.
// ============================================================
import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { lireDrehbuch, periodeEtJours, PROFILE_C, VAGUE_DOCUMENTAIRE, vagueDocumentaireTrouvee, preflightVagueDocumentaire,
  plafondDesVoies, paquets, PLAFOND_DEFAUT, PLAFOND_MAX, REQUETES_VOLUME } from "../tag.mjs";
import { planDeCouverture } from "../deckung-plan.mjs";
import { momentDeFamilie } from "../spielen.mjs";

describe("periodeEtJours (LAUF 3, §4 point 1 : la fenêtre n'est plus en dur)", () => {
  const drehbuch = { periode: { von: "2026-11-26", bis: "2026-11-28" }, tage: [{ datum: "2026-11-26" }, { datum: "2026-11-27" }, { datum: "2026-11-28" }] };

  it("témoin positif : sans --tag ni --von/--bis, rend toute la période du Drehbuch", () => {
    expect(periodeEtJours(drehbuch, {})).toEqual(["2026-11-26", "2026-11-27", "2026-11-28"]);
  });

  it("témoin positif : --tag choisit un seul jour, lu dans le Drehbuch", () => {
    expect(periodeEtJours(drehbuch, { tag: "2026-11-27" })).toEqual(["2026-11-27"]);
  });

  it("témoin négatif : un jour absent du Drehbuch (un registre d'un autre lauf) est refusé, jamais deviné", () => {
    expect(() => periodeEtJours(drehbuch, { tag: "2026-09-24" })).toThrow(/absent du Drehbuch/);
  });

  it("témoin négatif : --bis hors Drehbuch est refusé même si --von y est", () => {
    expect(() => periodeEtJours(drehbuch, { von: "2026-11-26", bis: "2026-12-09" })).toThrow(/absent du Drehbuch/);
  });

  // 08.10.2026 (relecture de la phase 0) — LE TROU ENTRE LES DEUX BORNES.
  // Les deux cas ci-dessus éprouvaient les BORNES ; aucun n'éprouvait un jour
  // DÉRIVÉ de l'intervalle. Un Drehbuch dont `tage` saute un jour de sa propre
  // période passait donc la garde et rendait un jour que le lauf ne joue pas.
  const troue = { periode: { von: "2026-11-26", bis: "2026-11-28" }, tage: [{ datum: "2026-11-26" }, { datum: "2026-11-28" }] };

  it("témoin négatif : un jour du milieu que `tage` ne liste pas fait REFUSER, il n'est jamais rendu", () => {
    expect(() => periodeEtJours(troue, {})).toThrow(/2026-11-27/);
    expect(() => periodeEtJours(troue, {})).toThrow(/jour dérivé/);
  });

  it("témoin positif : les deux bornes d'un Drehbuch troué restent jouables une par une", () => {
    expect(periodeEtJours(troue, { tag: "2026-11-26" })).toEqual(["2026-11-26"]);
    expect(periodeEtJours(troue, { tag: "2026-11-28" })).toEqual(["2026-11-28"]);
  });
});

describe("le plafond des voies (clause 198, concept §8) — 08.10.2026, relecture de la phase 0", () => {
  it("témoin positif : rien de posé rend le plafond par défaut, et il vaut trois (clause 198)", () => {
    expect(plafondDesVoies(undefined)).toBe(PLAFOND_DEFAUT);
    expect(plafondDesVoies("")).toBe(3);
    expect(plafondDesVoies("6")).toBe(6);
  });

  it("témoin négatif : une valeur qui n'est pas un entier REFUSE, elle ne retombe pas en silence sur trois", () => {
    // LE DÉFAUT QUE CE CAS GARDE. `Number("drei")` vaut NaN ; le découpage
    // d'origine faisait alors `slice(i, i + NaN)` — un paquet vide — puis
    // `i += NaN`, qui sort de la boucle au premier tour. Les quatorze profils
    // de la vague parallèle n'étaient jamais joués, et la journée se terminait
    // sans une seule ligne « C ».
    for (const mauvais of ["drei", "3 voies", "0", "2,5", "-1", "7"]) {
      expect(() => plafondDesVoies(mauvais), `JOSAN_V10_VOIES = ${mauvais}`).toThrow(/JOSAN_V10_VOIES/);
    }
  });

  it("témoin négatif : aucun paquet ne vaut NaN ni le vide — tous les profils partent, exactement une fois", () => {
    for (let p = 1; p <= PLAFOND_MAX; p++) {
      const groupes = paquets(PROFILE_C, p);
      expect(groupes.every((g) => g.length >= 1 && g.length <= p), `plafond ${p}`).toBe(true);
      expect(groupes.flat(), `plafond ${p}`).toEqual(PROFILE_C);
    }
  });

  it("la LOI du §8 : le Statistiker ne part JAMAIS dans le même paquet que le Fuhrpark — pour tout plafond admis", () => {
    // La loi ne vit pas dans l'ordre de la liste (que le banc d'à côté relit)
    // mais dans l'arithmétique du découpage. Au-delà de neuf voies les deux
    // repartiraient ensemble, et le Statistiker relirait un écran vide : c'est
    // pour cela que le plafond est BORNÉ, et c'est ce que ce cas prouve.
    for (let p = 1; p <= PLAFOND_MAX; p++) {
      const groupes = paquets(PROFILE_C, p);
      const iF = groupes.findIndex((g) => g.includes("fuhrpark"));
      const iS = groupes.findIndex((g) => g.includes("statistiker"));
      expect(iF, `plafond ${p} : le Fuhrpark doit précéder le Statistiker, paquet entier`).toBeLessThan(iS);
    }
    // Témoin négatif : la loi casserait si le plafond n'était pas borné.
    expect(paquets(PROFILE_C, PLAFOND_MAX).findIndex((g) => g.includes("statistiker")))
      .toBeGreaterThan(paquets(PROFILE_C, PLAFOND_MAX).findIndex((g) => g.includes("fuhrpark")));
    expect(() => paquets(PROFILE_C, 14)).toThrow(/JOSAN_V10_VOIES/);
  });
});

describe("la mesure de volume ne LIT que (LAUF 3, §4 point 4)", () => {
  // `sql()` de sql-mondes.mjs exécute la chaîne qu'on lui passe, quelle
  // qu'elle soit : la lecture seule n'était promise que par un commentaire.
  // Ce cas relit les quatre requêtes mot pour mot (la quatrième, 08.10 au
  // soir : la clef des documents dérivés du plan, state:dokumente).
  const ECRITURES = /\b(insert|update|delete|truncate|drop|alter|create|grant|revoke|copy|merge|vacuum|refresh|set\s+role|do\b)\b/i;

  it("témoin positif : les quatre requêtes commencent par select et ne portent aucun verbe d'écriture", () => {
    const toutes = Object.entries(REQUETES_VOLUME);
    expect(toutes.map(([n]) => n).sort()).toEqual(["dix_plus_lourdes", "documents_derives", "par_prefixe", "total"]);
    for (const [nom, q] of toutes) {
      expect(q.trim().toLowerCase().startsWith("select"), `${nom} : « ${q.slice(0, 40)} »`).toBe(true);
      expect(ECRITURES.test(q), `${nom} porte un verbe d'écriture`).toBe(false);
      expect(q.split(";").filter((x) => x.trim()).length, `${nom} : une seule instruction, jamais deux enchaînées`).toBe(1);
    }
  });

  it("témoin négatif : le garde ci-dessus reconnaît bien une écriture quand on lui en montre une", () => {
    expect(ECRITURES.test("select 1; update public.app_state set value = '{}'")).toBe(true);
    expect(ECRITURES.test("delete from public.app_state")).toBe(true);
    expect("select 1; update x set a=1".split(";").filter((x) => x.trim()).length).toBe(2);
  });
});

describe("lireDrehbuch (08.10.2026)", () => {
  it("témoin positif : lit periode et tage depuis un dossier donné", () => {
    const tmp = mkdtempSync(join(tmpdir(), "l3-drehbuch-"));
    writeFileSync(join(tmp, "DREHBUCH-14-TAGE.json"), JSON.stringify({ periode: { von: "a", bis: "b" }, tage: [{ datum: "a" }] }));
    const d = lireDrehbuch(tmp);
    expect(d.periode.von).toBe("a");
    expect(d.tage.length).toBe(1);
  });

  it("témoin négatif : un dossier sans DREHBUCH-14-TAGE.json lève plutôt que de rendre un Drehbuch vide inventé", () => {
    const tmp = mkdtempSync(join(tmpdir(), "l3-drehbuch-vide-"));
    expect(() => lireDrehbuch(tmp)).toThrow();
  });
});

describe("l'ordre des vagues (LAUF 3, §8 de l'orchestre)", () => {
  it("témoin positif : qm (voie 6) est dans le paquet parallèle, avant statistiker", () => {
    expect(PROFILE_C).toContain("qm");
    expect(PROFILE_C.indexOf("qm")).toBeLessThan(PROFILE_C.indexOf("statistiker"));
  });

  it("témoin positif : fuhrpark précède statistiker (§8 point 7 : la vague Statistiker vient après la voie 4)", () => {
    expect(PROFILE_C.indexOf("fuhrpark")).toBeLessThan(PROFILE_C.indexOf("statistiker"));
  });

  it("témoin négatif : statistiker n'est jamais le premier du paquet (il doit rester dernier, leçon du 30.09)", () => {
    expect(PROFILE_C[0]).not.toBe("statistiker");
  });

  it("témoin positif : la vague documentaire porte ses quatre pas, dans l'ordre du concept §8 point 6 (LNW, Sakra, Postfach, Nachweis)", () => {
    expect(VAGUE_DOCUMENTAIRE.map((v) => v.familieDevine)).toEqual(["lnw-vorbereitung", "sakra-unterschrift", "postfach-zuordnung", "nachweis-paket"]);
  });

  it("témoin positif : chaque entrée de la vague documentaire porte sa clef du Drehbuch (kette, maillon), jamais seulement un nom deviné", () => {
    for (const v of VAGUE_DOCUMENTAIRE) { expect(v.kette).toBeTruthy(); expect(typeof v.maillon).toBe("number"); }
  });

  it("témoin négatif : la vague documentaire ne nomme jamais le profil einsatzleiter (la voie 1 pose et constate, elle ne documente pas)", () => {
    expect(VAGUE_DOCUMENTAIRE.map((v) => v.profil)).not.toContain("einsatzleiter");
  });
});

describe("vagueDocumentaireTrouvee / preflightVagueDocumentaire (rattrapage 08.10.2026) — un nom qui ne joue rien se dit, jamais un silence", () => {
  const drehbuchAvecMaillon = { tage: [
    { datum: "2026-11-27", profile: { lnb: [{ text: "T1 ⑦ ...", kette: "T1", maillon: 7 }] } },
    { datum: "2026-11-28", profile: { lnb: [{ text: "autre geste", kette: "T4", maillon: 2 }] } },
  ] };

  it("témoin positif : trouve le jour exact d'une entrée par sa clef (kette, maillon), jamais par un nom de famille", () => {
    const jour = vagueDocumentaireTrouvee(drehbuchAvecMaillon, { profil: "lnb", kette: "T1", maillon: 7 });
    expect(jour).toBe("2026-11-27");
  });

  it("témoin négatif : une entrée dont la clef n'existe nulle part dans le Drehbuch rend null (jamais un jour deviné)", () => {
    const jour = vagueDocumentaireTrouvee(drehbuchAvecMaillon, { profil: "lnb", kette: "T1", maillon: 99 });
    expect(jour).toBeNull();
  });

  it("témoin négatif : le préflight nomme les entrées introuvables au lieu de les laisser silencieuses", () => {
    const manquantes = preflightVagueDocumentaire(drehbuchAvecMaillon, [
      { profil: "lnb", kette: "T1", maillon: 7, familieDevine: "lnw-vorbereitung" },
      { profil: "master", kette: "T1", maillon: 11, familieDevine: "nachweis-paket" },
    ]);
    expect(manquantes.map((m) => m.familieDevine)).toEqual(["nachweis-paket"]);
  });

  it("témoin positif : le préflight ne signale rien quand toutes les entrées existent", () => {
    expect(preflightVagueDocumentaire(drehbuchAvecMaillon, [{ profil: "lnb", kette: "T1", maillon: 7, familieDevine: "lnw-vorbereitung" }])).toEqual([]);
  });
});

describe("momentDeFamilie (rattrapage 08.10.2026, concept §8 points 2 et 4) — le matin et le soir du Mitarbeiter", () => {
  it("témoin positif : les familles du soir (Tankbeleg, Rückgabe, Abweichung) sont classées « soir »", () => {
    expect(momentDeFamilie("ma-tankbeleg")).toBe("soir");
    expect(momentDeFamilie("ma-rueckgabe")).toBe("soir");
    expect(momentDeFamilie("kette-T7")).toBe("soir");
  });

  it("témoin négatif : une famille non déclarée (y compris la confirmation de Schicht) reste « matin » par défaut, sans rien déplacer du LAUF 2", () => {
    expect(momentDeFamilie("ma-tag")).toBe("matin");
    expect(momentDeFamilie("une-famille-jamais-vue")).toBe("matin");
  });
});

describe("planDeCouverture (LAUF 3, §5 et §5 bis) sur un petit exemple construit ici", () => {
  // 08.10.2026 — CE BLOC A ÉTÉ RÉÉCRIT AVEC L'OUTIL, ET VOICI POURQUOI.
  // Le Drehbuch v3 écrit enfin le champ `deckt`, et deux choses ont changé
  // dans le contrat que ce banc garde :
  //   ① un identifiant d'élément est `art:id` (les identifiants de
  //      l'inventaire ne sont uniques que préfixés de leur art), et `deckt`
  //      est une LISTE (un geste couvre les treize fonctions d'un écran) ;
  //   ② la liste 1 ne se compte plus à la maille du PROFIL mais à celle de la
  //      FONCTION, et elle se lit dans l'inventaire des 1 300, pas dans le
  //      registre de couverture local — qui est une photo et qui bouge.
  // La maille du profil n'est pas perdue : elle devient `profilsSansVoie`, et
  // ce banc la garde aussi, parce qu'elle dit autre chose (un profil qu'aucune
  // voie n'orchestre n'a sûrement aucune de ses fonctions jouée).
  const abdeckungMini = { zeilen: [
    { szenario: "el-couvert", anker: "x-connu", profil: "mitarbeiter", funktion: "une fonction jouée" },
    { szenario: "el-orphelin", anker: "x-inconnu", profil: "profil-fantome", funktion: "une fonction d'un profil que rien ne joue" },
  ] };
  const drehbuchMini = { tage: [
    { datum: "2026-11-26", profile: { mitarbeiter: [{ text: "ceci ne correspond à aucune famille connue", ref: null }] } },
  ] };
  const strukturMini = { elemente: [
    { id: "el-couvert", art: "funktion", titel: "couvert par un geste", profile: ["mitarbeiter"] },
    { id: "el-motif", art: "funktion", titel: "couvert par un motif prozess", profile: ["mitarbeiter"] },
    { id: "el-orphelin", art: "funktion", titel: "ni geste ni motif", profile: ["profil-fantome"] },
  ] };
  // Le geste porte `deckt` sous sa forme réelle : une LISTE de `art:id`.
  const drehbuchAvecDeckt = { tage: [
    ...drehbuchMini.tage,
    { datum: "2026-11-27", profile: { master: [{ text: "geste qui couvre el-couvert", ref: null, deckt: ["funktion:el-couvert"] }] } },
  ] };
  const motifsMini = [{ id: "funktion:el-motif", motif: "prozess", texte: "ordre de méthode, rien à l'écran" }];

  it("témoin positif : un élément couvert par un geste `deckt` n'apparaît jamais dans les orphelins", () => {
    const plan = planDeCouverture({ abdeckung: abdeckungMini, drehbuch: drehbuchAvecDeckt, struktur: strukturMini, motifs: motifsMini });
    const ids = plan.elements1300.elementsSansGesteNiMotif.map((e) => e.id);
    expect(ids).not.toContain("funktion:el-couvert");
    expect(ids).not.toContain("funktion:el-motif");
  });

  it("témoin négatif : un élément sans geste et sans motif ressort bien comme orphelin (le refus ne se tait jamais)", () => {
    const plan = planDeCouverture({ abdeckung: abdeckungMini, drehbuch: drehbuchAvecDeckt, struktur: strukturMini, motifs: motifsMini });
    const ids = plan.elements1300.elementsSansGesteNiMotif.map((e) => e.id);
    expect(ids).toContain("funktion:el-orphelin");
    expect(plan.ok).toBe(false);
  });

  it("témoin négatif : un `deckt` lu comme une CHAÎNE au lieu d'une liste ne couvrirait rien — la liste est bien dépliée", () => {
    const deuxEnUn = { tage: [{ datum: "2026-11-27", profile: { master: [{ text: "un geste, deux éléments",
      deckt: ["funktion:el-couvert", "funktion:el-motif"] }] } }] };
    const plan = planDeCouverture({ abdeckung: abdeckungMini, drehbuch: deuxEnUn, struktur: strukturMini, motifs: [] });
    expect(plan.elements1300.couvertsParGeste).toBe(2);
    expect(plan.elements1300.elementsSansGesteNiMotif.map((e) => e.id)).toEqual(["funktion:el-orphelin"]);
  });

  it("témoin positif : une fonction que `deckt` nomme n'est pas dite « sans geste »", () => {
    const plan = planDeCouverture({ abdeckung: abdeckungMini, drehbuch: drehbuchAvecDeckt, struktur: strukturMini, motifs: motifsMini });
    expect(plan.fonctionsSansGeste.some((f) => f.id === "el-couvert")).toBe(false);
  });

  it("témoin négatif : une fonction de l'inventaire qu'aucun geste ne nomme ressort « sans geste », avec son ancre lue au registre", () => {
    const plan = planDeCouverture({ abdeckung: abdeckungMini, drehbuch: drehbuchAvecDeckt, struktur: strukturMini, motifs: motifsMini });
    const sans = plan.fonctionsSansGeste.find((f) => f.id === "el-orphelin");
    expect(sans).toBeTruthy();
    expect(sans.anker).toBe("x-inconnu");
  });

  it("témoin négatif : un profil qu'AUCUNE voie n'orchestre est nommé à part (la maille du profil n'est pas perdue)", () => {
    const plan = planDeCouverture({ abdeckung: abdeckungMini, drehbuch: drehbuchAvecDeckt, struktur: strukturMini, motifs: motifsMini });
    expect(plan.profilsSansVoie).toContain("profil-fantome");
    expect(plan.profilsSansVoie).not.toContain("mitarbeiter");
  });

  it("témoin négatif : un motif hors de la liste fermée (prozess, banc, ausgeschlossen, teil-von) fait lever l'outil plutôt que l'accepter en silence", () => {
    expect(() => planDeCouverture({ abdeckung: abdeckungMini, drehbuch: drehbuchAvecDeckt, struktur: strukturMini, motifs: [{ id: "funktion:el-motif", motif: "pas-dans-la-liste" }] })).toThrow(/motif/);
  });

  it("témoin négatif : un motif teil-von dont la cible n'a elle-même aucun geste reste un orphelin (la règle de APP-STRUKTUR-LAUF-3.md §2)", () => {
    const struktur = { elemente: [...strukturMini.elemente, { id: "el-teil", art: "komponente", titel: "partie d'un écran" }] };
    const motifs = [...motifsMini, { id: "komponente:el-teil", motif: "teil-von", cible: "funktion:el-sans-geste-du-tout" }];
    const plan = planDeCouverture({ abdeckung: abdeckungMini, drehbuch: drehbuchAvecDeckt, struktur, motifs });
    expect(plan.elements1300.elementsSansGesteNiMotif.some((e) => e.id === "komponente:el-teil")).toBe(true);
  });

  it("témoin positif : le même motif teil-von, mais vers une cible QUI a un geste, est accepté", () => {
    const struktur = { elemente: [...strukturMini.elemente, { id: "el-teil", art: "komponente", titel: "partie d'un écran" }] };
    const motifs = [...motifsMini, { id: "komponente:el-teil", motif: "teil-von", cible: "funktion:el-couvert" }];
    const plan = planDeCouverture({ abdeckung: abdeckungMini, drehbuch: drehbuchAvecDeckt, struktur, motifs });
    expect(plan.elements1300.elementsSansGesteNiMotif.some((e) => e.id === "komponente:el-teil")).toBe(false);
    expect(plan.elements1300.parMotif["teil-von"]).toBe(1);
  });
});
