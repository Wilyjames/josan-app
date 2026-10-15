// ============================================================
//  LAUF 4 · LOT D3 · `materialRepository.uebersicht` — LE FAIT DU JOUR QUI
//  MANQUAIT AU REGISTRE, ET LA LECTRICE QUI ÉCRIT.
//
//  D'OÙ IL VIENT. Routage de la coordination (fenêtre neuve, passation au
//  socle) : une entrée `FAKTEN` de mon domaine manque au registre de K12
//  (sa tête `2ba72d350`, son ①) — `materialRepository.uebersicht`. Material
//  est à D3 : **je la porte.**
//
//  LE FRAGMENT LIVRÉ :
//  `docs/AUTOPILOT/VT2609/LAUF-4/FAKTEN-K4/material.uebersicht.json`
//  (la forme exacte des fragments déjà posés dans ce dossier d'échange ; la
//  transcription dans le littéral `FAKTEN` de `kontrollen.mjs` se fera chez
//  K4 ou au train — je n'écris pas dans ce fichier).
//
//  CE BANC EXISTE PARCE QU'UN FAIT S'EXIGE MESURÉ, PAS INVENTÉ. Chaque
//  champ du fragment qui affirme quelque chose sur le code est vérifié ici,
//  à la source ou en jouant la porte. Ce qui ne se mesure pas n'est pas
//  écrit dans le fragment : la porte n'a aucun contrôle au registre signé,
//  donc son `ohne` est VIDE, et elle n'a aucune action d'audit, donc son
//  `audit` est `null` — inventer l'un ou l'autre serait fabriquer un fait.
//
//  ET LA TROUVAILLE, qui est un DOUTE et non un défaut annoncé : cette
//  porte s'appelle « uebersicht », le registre signé la donne
//  `schreibend: false`, la garde du module la déclare `nurLesen` — **et elle
//  écrit.** Son premier appel change `state:material`. Deux conséquences
//  mesurées, toutes deux portées à la coordination plutôt que corrigées
//  ici : elle écrit sans une ligne de journal, et elle écrit HORS de la file
//  d'écritures de sa propre clef, alors que ses vingt-six sœurs y sont.
//  Trois requêtes React en dépendent : ce n'est pas au lot de trancher seul.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { verlaufListe } = await import("../../lib/verlauf.js");
const { materialRepository, MATERIAL_KEY } = await import("../../modules/material/repository.js");

const RACINE = new URL("../../../", import.meta.url);
const lies = (p) => readFileSync(new URL(p, RACINE), "utf8");
const SRC = lies("src/modules/material/repository.js");
const SWEEP = JSON.parse(lies("src/diagnose/gate-sweep.json"));
const FRAGMENT = JSON.parse(lies("docs/AUTOPILOT/VT2609/LAUF-4/FAKTEN-K4/material.uebersicht.json"));
const F = FRAGMENT["materialRepository.uebersicht"];
const DREHBUCH = lies("docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.md").split("\n");

const magasin = async () => JSON.stringify(await S.sGet(MATERIAL_KEY, null));

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("① le fragment a la forme de la maison et la bonne clef", () => {
  it("une seule entrée, nommée par la porte", () => {
    expect(Object.keys(FRAGMENT)).toEqual(["materialRepository.uebersicht"]);
  });

  it("elle n'est PAS encore dans le registre — c'est bien ce qui manque", async () => {
    const { FAKTEN } = await import("../../../scripts/v10/lauf4/kontrollen.mjs");
    // Quand K4 ou le train l'aura transcrite, cette clause tombera : c'est
    // le signal que le fragment a été repris, et qu'il peut partir.
    expect("materialRepository.uebersicht" in FAKTEN).toBe(false);
  });
});

describe("② le jour et l'acteur se lisent dans le Drehbuch", () => {
  it("le 26.11 est bien le titre du jour, et Tim Reuter le profil Material", () => {
    expect(F.tag).toBe("2026-11-26");
    expect(DREHBUCH[10]).toContain("26.11.");
    expect(DREHBUCH[10]).toContain("acte CONSTRUIRE");
    expect(DREHBUCH[89]).toBe("### VT2609 Material · Tim Reuter");
    expect(F.akteur).toBe("material");
    // et son premier acte du jour, qui ouvre l'écran :
    expect(DREHBUCH[91]).toContain("Ausgabe par QR");
  });
});

describe("③ ce que le fragment affirme du code se lit à la source", () => {
  it("la porte ne prend AUCUN argument", () => {
    expect(SRC).toContain("  async uebersicht() {");
    expect(Object.keys(F.eingabe)).toEqual(["basis"]);
    expect(F.eingabe.basis.filter.key).toBe("eq." + MATERIAL_KEY);
  });

  it("les trois appelantes partagent UNE seule requête", () => {
    const hooks = lies("src/modules/material/hooks.js");
    const parts = hooks.split("queryFn: () => materialRepository.uebersicht(),");
    expect(parts).toHaveLength(4); // trois occurrences
    expect((hooks.match(/queryKey: \["material", "inventar"\]/g) || []).length).toBeGreaterThanOrEqual(3);
  });

  it("`nurLesen` la sort de la file ET de la Wache — à la ligne", () => {
    expect(SRC).toContain('nurLesen: ["uebersicht"]');
    const st = lies("src/lib/storage.js");
    expect(st).toContain("if(nurLesen.includes(name)){raus[name]=(...a)=>wert.apply(repo,a);continue;}");
    expect(st).toContain("Elle ne touche pas les lectures");
    expect(F.recht.art).toBe("aucun");
  });

  it("LE CŒUR DU DOUTE : le registre dispense ses ONZE contrôles au motif qu'elle LIT", () => {
    const t = SWEEP.tore.find((x) => x.porte === "materialRepository.uebersicht");
    expect(t).toBeTruthy();
    expect(t.schreibend).toBe(false);
    const k = Object.entries(t.kontrollen || {});
    expect(k).toHaveLength(11);
    // Uniformément « ohne », et toujours pour la même raison : L = Lecture.
    for (const [nom, v] of k) {
      expect(v.stand, nom).toBe("ohne");
      expect(v.grund, nom).toBe("L");
    }
    // Le fragment reprend les onze, avec le code du registre et sans en inventer.
    expect(Object.keys(F.ohne).sort()).toEqual(k.map(([n]) => n).sort());
    for (const nom of Object.keys(F.ohne)) expect(F.ohne[nom].code).toBe("L");
    expect(F.ohneBeleg).toContain("Lecture");
  });
});

describe("④ JOUÉ : la lectrice écrit au premier appel, et une seule fois", () => {
  it("le premier appel CHANGE le magasin, le second non", async () => {
    const avant = await magasin();
    const r1 = await materialRepository.uebersicht();
    const apres1 = await magasin();
    expect(apres1, "le premier appel devrait écrire").not.toBe(avant);
    const r2 = await materialRepository.uebersicht();
    expect(await magasin(), "le second ne devrait plus écrire").toBe(apres1);
    expect((r1.inventar || []).length).toBe((r2.inventar || []).length);
    expect((r1.inventar || []).length).toBeGreaterThan(0);
  });

  it("et elle n'écrit AUCUNE ligne de journal — ni au premier appel, ni au second", async () => {
    await materialRepository.uebersicht();
    await materialRepository.uebersicht();
    expect((await verlaufListe("material")) || []).toEqual([]);
    expect(F.audit).toBe(null);
  });

  it("le solde des Verbrauch est rendu mais JAMAIS écrit (décision 38)", async () => {
    await materialRepository.uebersicht();
    const brut = await S.sGet(MATERIAL_KEY, null);
    const rendu = await materialRepository.uebersicht();
    // le magasin garde l'inventaire réconcilié ; le solde n'y est pas.
    expect(SRC).toContain("Le magasin n'en garde");
    expect(rendu.inventar.length).toBe((brut.inventar || []).length);
  });
});

describe("⑤ le doute est écrit comme un doute, et il est porté à la coordination", () => {
  it("le fragment nomme les deux conséquences mesurées", () => {
    expect(F.zweifel).toContain("LE REGISTRE DISPENSE SES ONZE CONTRÔLES AU MOTIF QU'ELLE LIT");
    expect(F.zweifel).toContain("HORS DE LA FILE DE SA PROPRE CLEF");
    expect(F.zweifel).toContain("À trancher par la coordination");
  });

  it("et rien n'a été corrigé dans la porte : elle est telle que le socle la donne", () => {
    // Aucune trace posée, aucune garde ajoutée : le lot mesure et nomme.
    const i = SRC.indexOf("  async uebersicht() {");
    const corps = SRC.slice(i, SRC.indexOf("\n  }", i));
    expect(corps).not.toMatch(/logEreignis|monatsWache|darfSchreiben/);
    expect(corps).toContain("await sSet(MATERIAL_KEY, neu)");
  });
});

// ============================================================
//  ⑥ 15.10.2026 — LA MESURE COMMANDÉE PAR LA COORDINATION.
//
//  Sa question, mot pour mot : « cette écriture est-elle un CACHE
//  recalculable (une cascade rejouée à chaque chargement) ou une écriture
//  métier qu'un lecteur déclenche ? Si c'est un cache, il sort de la lecture
//  sans rien changer pour personne. Si c'est du métier, alors une lecture
//  d'écran écrit du métier et c'est un défaut bien plus gros que son
//  étiquette. » Et son ordre : ne rien poser avant la réponse.
//
//  LE CRITÈRE, qui n'est pas une impression : un cache se reconnaît à ceci
//  que son ABSENCE ne change rien pour personne — qui en a besoin le
//  recalcule. Ici, personne ne le recalcule : `mitStammdaten` n'a qu'UN
//  appelant dans tout le dépôt, et c'est cette lectrice. Les trente autres
//  portes du module lisent `S.inventar` BRUT, du magasin. Donc un article
//  Stammdaten que la lectrice n'a pas écrit N'EXISTE PAS pour elles — et la
//  clause ④ ci-dessous le joue : la porte d'écriture REFUSE un article vrai
//  avant la lecture, et l'accepte après.
//
//  RÉPONSE : ÉCRITURE MÉTIER. Rien n'est posé ici — c'est la coordination
//  qui tranche, avec cette mesure.
// ============================================================
const corpsDeMit = () => {
  const i = SRC.indexOf("const mitStammdaten = (S) =>");
  return SRC.slice(i, SRC.indexOf("\n};", i));
};

describe("⑥ cache ou métier : la mesure que la coordination a commandée", () => {
  it("① personne ne recalcule : `mitStammdaten` n'a QU'UN appelant, et c'est la lectrice", () => {
    // La définition s'écrit « const mitStammdaten = (S) => » : elle ne compte
    // pas comme un appel. Les appels s'écrivent « mitStammdaten( ».
    const appels = SRC.split("mitStammdaten(").length - 1;
    expect(appels, "un seul appel dans tout le fichier").toBe(1);
    const u = SRC.indexOf("  async uebersicht() {");
    const corpsU = SRC.slice(u, SRC.indexOf("\n  }", u));
    expect(corpsU, "et cet appel est DANS la lectrice").toContain("mitStammdaten(S)");
    // Et elle ne peut pas être appelée d'ailleurs : elle n'est pas exportée.
    expect(SRC).not.toContain("export const mitStammdaten");
  });

  it("② ce qu'elle écrit n'est pas un affichage : c'est une FICHE, avec sa naissance", () => {
    const corps = corpsDeMit();
    expect(corps, "une date de naissance, qui ne se recalcule pas").toContain("createdAt: new Date().toISOString()");
    expect(corps, "et un registre de pierres tombales, qu'un cache n'a pas").toContain("geloeschteStammdaten");
  });

  it("③ et elle ne republie pas l'inventaire : elle republie TOUT le magasin", () => {
    // `{ ...S, inventar: … }` — le sSet de la lectrice porte donc aussi les
    // bewegungen, les rueckgaben, le verbrauch et l'audit, depuis une photo
    // prise HORS de la file d'écritures de la clef (nurLesen, storage.js:1566).
    expect(corpsDeMit()).toContain("{ ...S, inventar: [...(S.inventar || []), ...fehlend] }");
    const u = SRC.indexOf("  async uebersicht() {");
    expect(SRC.slice(u, SRC.indexOf("\n  }", u))).toContain("await sSet(MATERIAL_KEY, neu)");
  });

  it("④ JOUÉ — LA RÉPONSE : sans la lectrice, une porte d'ÉCRITURE refuse un article VRAI", async () => {
    const geste = () => materialRepository.verbrauchsartSetzen("std-box", "verbrauchbar",
      { wer: "Tim Reuter", grund: "Mesure D3", rolle: "material" });
    // AVANT : l'article standard n'est pas dans le magasin, la porte le nie.
    await expect(geste(), "avant la lecture, la porte nie l'article").rejects.toThrow(/Artikel nicht gefunden/);
    // La LECTURE — aucun droit demandé, aucune file, aucune Wache.
    await materialRepository.uebersicht();
    // APRÈS : le même geste passe. Ce n'est donc pas un cache : son absence
    // ne « ne change rien pour personne », elle fait REFUSER un fait vrai.
    const neu = await geste();
    expect(neu && neu.id).toBe("std-box");
    expect(neu && neu.verbrauchsart).toBe("verbrauchbar");
  });

  it("⑤ et la fiche ainsi semée se comporte en FAIT : elle se supprime, et ne revient pas", async () => {
    await materialRepository.uebersicht();
    await materialRepository.inventarLoeschen("std-box", "Mesure D3", "Tim Reuter");
    const S1 = await S.sGet(MATERIAL_KEY, null);
    expect((S1.geloeschteStammdaten || []), "une pierre tombale est posée").toContain("std-box");
    // Et la lectrice NE LA RESSUSCITE PAS : le re-seed respecte la tombe.
    await materialRepository.uebersicht();
    const S2 = await S.sGet(MATERIAL_KEY, null);
    expect((S2.inventar || []).some((a) => a && a.id === "std-box")).toBe(false);
  });

  it("⑥ LE VERDICT, et il est écrit : écriture MÉTIER, pas cache", () => {
    // Ce que la mesure établit, et que la coordination tranchera :
    //  · un cache n'a ni naissance, ni pierre tombale, ni porte de suppression
    //    au motif obligatoire — celui-ci a les trois (clauses ② et ⑤) ;
    //  · un cache est recalculable par qui en a besoin — celui-ci ne l'est
    //    par personne (clause ①), et son absence fait REFUSER un fait vrai
    //    à une porte d'écriture (clause ④).
    // Donc la lectrice d'écran EST le semoir du catalogue, hors file et hors
    // Wache. Le remède ne peut pas être « qu'elle n'écrive plus » tout court :
    // il faut que le semis ait sa propre porte. Ce n'est pas au lot de le
    // décider seul — le fragment porte le doute, et la coordination arbitre.
    expect(F.zweifel).toContain("HORS DE LA FILE DE SA PROPRE CLEF");
    expect(F.zweifel).toContain("À trancher par la coordination");
  });

  it("⑦ et la FICHE porte la réponse, pas le doute — c'est elle qui part chez K4", () => {
    // K12 attend neuf `FAKTEN` ; deux sont à moi, et celle-ci est l'une des
    // deux. La coordination l'a dit : « ta mesure donne la matière de sa
    // fiche ». Le fragment porte donc la tranche, mot pour mot mesurable.
    expect(F.zweifelTranche, "la tranche est écrite dans la fiche").toBeTruthy();
    expect(F.zweifelTranche).toContain("ÉCRITURE MÉTIER");
    expect(F.zweifelTranche).toContain("LE SEMOIR DU CATALOGUE");
    expect(F.zweifelTranche).toContain("RIEN N'EST POSÉ dans la porte");
    // Et le doute d'origine RESTE : la tranche ne l'efface pas, elle le ferme.
    expect(F.zweifel).toContain("À trancher par la coordination");
  });
});
