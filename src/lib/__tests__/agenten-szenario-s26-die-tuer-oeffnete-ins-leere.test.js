// ============================================================
//  04.09.2026 · SCÉNARIO TERRAIN S26 — « Krank um 05:12 : die AU, die
//  Mahnung, die Eskalation ».
//
//  CE QUE L'ÉCRAN A MONTRÉ. Le scénario commence par le geste d'Adem Kılıç :
//  à 05 h 12, dans son lit, il ouvre l'app et déclare Krank. Le mesureur n'a
//  jamais pu jouer ce premier acte. Le compte `p-rolle-mitarbeiter` (témoin
//  `w3a8s42`) se connecte — Supabase accepte le mot de passe, la session naît,
//  `profiles` rend `role:"mitarbeiter"` — et l'écran suivant reste sur
//
//      « Lädt … »
//
//  POUR TOUJOURS. Mesuré DEUX fois, sur deux couloirs de profil distincts,
//  jusqu'à 60 s d'attente chacun. Aucun onglet de travail, aucun menu du bas,
//  aucun bouton 🤒 : rien de S26 n'était atteignable.
//
//  CAUSE, famille (ii) — un fait établi que personne ne lit. Le reset du 04.09
//  au soir a emporté le témoin que ce compte désignait : `mitarbeiter_id`
//  pointe vers une fiche qui n'existe plus. Le routeur de `App.jsx` cherchait
//  la fiche, ne la trouvait pas, et NE FAISAIT RIEN — pas de session. Le garde
//  suivant (`if(account&&!session&&…)`) rendait alors le sablier. Le silence
//  prenait la forme du chargement, c'est-à-dire d'un mensonge : rien n'était
//  en train de charger, et rien n'allait plus jamais arriver.
//
//  RÉFÉRENCE — même famille, un étage plus haut : le n°57 (« le réseau ne doit
//  pas se faire passer pour un compte ») et le n°165 (« accuser exige un fait
//  établi »). Ils ont appris à la PORTE à ne pas confondre « je ne sais pas »
//  et « tu n'as pas le droit ». Celui-ci lui apprend à ne pas confondre
//  « j'attends les données » et « les données sont là, et ta fiche n'y est
//  pas ». Trois faits, trois écrans — et le sablier n'est plus le repli.
//
//  LA RÉPARATION. La règle descend dans `lib/profil-laden.js`
//  (`maStartZiel`), à côté de ses deux sœurs, lisible sans DOM ni Supabase ;
//  les DEUX surfaces d'App.jsx qui la redisaient (le routeur, l'écran de
//  repli) l'appellent au lieu de recopier chacune son `find`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { maStartZiel, authAnzeige, profilLadeErgebnis } from "../profil-laden.js";
import { krankOhneAU, AU_MAHN_STUFEN, AU_ESKALATION_EMPFAENGER } from "../../modules/abwesenheit/logic.js";

// Les 66 fiches réelles de la maison ne sont JAMAIS acteurs ici : le banc ne
// joue que des semis préfixés, comme le terrain.
const FICHES = [
  { id: "p-kette-s26-1", name: "P-KETTE-S26 Adem", email: "p-kette-s26-adem@josan-test.invalid" },
  { id: "p-kette-s26-2", name: "P-KETTE-S26 Grzegorz", email: "p-kette-s26-grz@josan-test.invalid" },
];
const KONTO_WAISE = { role: "mitarbeiter", mitarbeiter_id: "w3a8s42", email: "p-rolle-mitarbeiter@josan-test.invalid" };

describe("S26 · UNIT — le sablier n'est plus le repli d'une fiche introuvable", () => {
  it("① LE DÉFAUT REJOUÉ : id orphelin, fiches chargées → « keine_akte », jamais l'attente", () => {
    const ziel = maStartZiel({ role: KONTO_WAISE.role, mitarbeiterId: KONTO_WAISE.mitarbeiter_id,
      email: KONTO_WAISE.email, mitarbeiter: FICHES });
    expect(ziel.ziel).toBe("keine_akte");
    expect(ziel.name).toBeNull();   // on n'invente aucune identité de repli
  });

  it("② et « j'attends » reste vrai tant que les données ne sont pas là", () => {
    // C'est le SEUL cas où « Lädt … » ne ment pas. `null` = pas encore chargé.
    expect(maStartZiel({ role: "mitarbeiter", mitarbeiterId: "w3a8s42", mitarbeiter: null }).ziel)
      .toBe("warten");
    expect(maStartZiel({ role: "mitarbeiter", mitarbeiterId: "w3a8s42" }).ziel).toBe("warten");
  });

  it("③ une liste VIDE est une réponse, pas une attente — le reset ne rend pas le sablier", () => {
    // Le cas exact du 04.09 au soir poussé à son extrême : la base répond, il
    // n'y a plus personne. « Lädt … » serait de nouveau un mensonge.
    expect(maStartZiel({ role: "mitarbeiter", mitarbeiterId: "w3a8s42", mitarbeiter: [] }).ziel)
      .toBe("keine_akte");
  });

  it("④ mesure de contrôle : une fiche qui EXISTE ouvre bien la vue, sous son nom", () => {
    const ziel = maStartZiel({ role: "mitarbeiter", mitarbeiterId: "p-kette-s26-1",
      email: "p-kette-s26-adem@josan-test.invalid", mitarbeiter: FICHES });
    expect(ziel).toEqual({ ziel: "ma", name: "P-KETTE-S26 Adem" });
  });

  it("⑤ le repli par e-mail tient quand l'id manque — et il ne se trompe pas d'homme", () => {
    const parMail = maStartZiel({ role: "mitarbeiter", mitarbeiterId: null,
      email: "  P-KETTE-S26-GRZ@josan-test.invalid  ", mitarbeiter: FICHES });
    expect(parMail).toEqual({ ziel: "ma", name: "P-KETTE-S26 Grzegorz" });
    // un e-mail inconnu ne prend pas la première fiche venue
    expect(maStartZiel({ role: "mitarbeiter", mitarbeiterId: null,
      email: "niemand@josan-test.invalid", mitarbeiter: FICHES }).ziel).toBe("keine_akte");
  });

  it("⑥ une fiche trouvée mais SANS nom ne fait pas naître une session anonyme", () => {
    // `setSession({role:"ma",name:undefined})` ouvrait un plan qui n'est celui
    // de personne : pire que le sablier.
    expect(maStartZiel({ role: "mitarbeiter", mitarbeiterId: "x1",
      mitarbeiter: [{ id: "x1", name: "   " }] }).ziel).toBe("keine_akte");
  });

  it("⑦ un rôle qui n'est pas un métier se dit, il ne s'attend pas", () => {
    for (const role of ["", null, "verwaltung", "inconnu"]) {
      expect(maStartZiel({ role, mitarbeiterId: "p-kette-s26-1", mitarbeiter: FICHES }).ziel,
        `role=${String(role)}`).toBe("rolle_unbekannt");
    }
    // la casse et les espaces du champ `profiles.role` ne changent pas le métier
    expect(maStartZiel({ role: " Mitarbeiter ", mitarbeiterId: "p-kette-s26-1", mitarbeiter: FICHES }).ziel)
      .toBe("ma");
  });

  it("⑧ AUCUNE entrée ne peut produire un quatrième silence", () => {
    const entrees = [
      {}, { role: "mitarbeiter" }, { role: "mitarbeiter", mitarbeiter: [] },
      { role: "mitarbeiter", mitarbeiter: [null, undefined] },
      { role: "mitarbeiter", mitarbeiterId: 0, mitarbeiter: [{ id: 0, name: "Null" }] },
      { role: "mitarbeiter", mitarbeiterId: "", email: "", mitarbeiter: FICHES },
    ];
    for (const e of entrees) {
      const z = maStartZiel(e).ziel;
      expect(["warten", "ma", "keine_akte", "rolle_unbekannt"], JSON.stringify(e)).toContain(z);
    }
    // un id numérique et sa fiche numérique se retrouvent quand même
    expect(maStartZiel({ role: "mitarbeiter", mitarbeiterId: 0,
      mitarbeiter: [{ id: 0, name: "Null" }] }).ziel).toBe("ma");
  });
});

// ------------------------------------------------------------
//  KETTE — de la porte à l'écran. La règle ne sert à rien si les deux
//  surfaces d'App.jsx continuent chacune à recopier son `find`.
// ------------------------------------------------------------
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("S26 · KETTE — la porte, le routeur, l'écran de repli", () => {
  it("⑨ la porte laisse bien entrer ce compte : le défaut n'est PAS un refus d'accès", () => {
    // Mesuré à l'écran : le mot de passe est accepté, `profiles` répond. Si la
    // porte refusait, l'homme lirait déjà « Konto noch nicht freigeschaltet ».
    const erg = profilLadeErgebnis({ error: null, data: { role: "mitarbeiter", mitarbeiter_id: "w3a8s42", aktiv: true } });
    expect(authAnzeige({ session: { user: { id: "u-1" } }, zustand: erg.zustand, profil: erg.profil }))
      .toBe("app");
  });

  it("⑩ App.jsx décide par la règle — dans le routeur ET dans l'écran de repli", () => {
    expect(APP).toMatch(/import\s*\{[^}]*maStartZiel[^}]*\}\s*from\s*["']\.\.\/lib\/profil-laden\.js["']/);
    expect([...APP.matchAll(/maStartZiel\(/g)].length,
      "les DEUX surfaces doivent appeler la règle").toBeGreaterThanOrEqual(2);
  });

  it("⑪ le motif du défaut a disparu : plus un seul `find` de fiche recopié dans App.jsx", () => {
    // La forme exacte qui laissait tomber le compte sans rien faire.
    expect(APP).not.toMatch(/mas\.find\(x\s*=>\s*x\.id\s*===\s*account\.mitarbeiter_id\)/);
    expect(APP).not.toMatch(/\.some\(x\s*=>\s*x\.id\s*===\s*account\.mitarbeiter_id/);
  });

  it("⑫ l'homme sans fiche lit ce qui ne va pas, et peut RESSORTIR", () => {
    const bloc = (APP.match(/if\(maOhneAkte\)[\s\S]*?<\/div><\/div>\);/) || [""])[0];
    expect(bloc, "l'écran de repli a disparu d'App.jsx").not.toBe("");
    expect(bloc).toMatch(/Kein Mitarbeiter-Datensatz/);
    expect(bloc).toMatch(/onClick=\{onSignOut\}/);      // la porte de sortie
    expect(bloc).toMatch(/account\.email/);             // l'adresse qu'il doit citer
  });

  it("⑬ et le sablier ne garde QUE l'attente vraie", () => {
    // Le garde du sablier existe toujours — c'est l'attente légitime — mais
    // l'écran nommé passe AVANT lui : sinon on n'y arriverait jamais.
    const iRepli = APP.indexOf("if(maOhneAkte)");
    const iSablier = APP.search(/if\(account&&!session&&screen!=="profilwahl"\)/);
    expect(iRepli).toBeGreaterThan(-1);
    expect(iSablier).toBeGreaterThan(-1);
    expect(iRepli, "le sablier passerait avant l'écran nommé").toBeLessThan(iSablier);
  });

  it("⑭ le routage ne se referme QUE sur une fiche trouvée — sinon rien ne rattraperait", () => {
    // Le jour où la Verwaltung rattache une fiche à ce compte, le prochain
    // passage des données doit poser la session sans recharger la page.
    const bloc = (APP.match(/\}else if\(account\.role==="mitarbeiter"\)\{[\s\S]*?\n {4}\}/) || [""])[0];
    expect(bloc).not.toBe("");
    expect(bloc).toMatch(/if\(ziel\.ziel!=="ma"\)return;/);
    const nachRueckgabe = bloc.slice(bloc.indexOf('if(ziel.ziel!=="ma")return;'));
    expect(nachRueckgabe).toMatch(/routedRef\.current=true/);
    // 16.10.2026 · BUGS-947 · L01 — LA SECONDE MOITIE DE CETTE MESURE ETAIT
    // UN RACCOURCI : « aucun routedRef avant le retour ». C'etait un PROXY
    // du vrai fait — « ne pas refermer le routage tant qu'une fiche peut
    // encore arriver » — et le proxy interdisait plus que le fait.
    // S013-6 pose maintenant `routedRef.current=true` dans la garde de
    // MONDE, tout en haut : un compte Mitarbeiter dans le monde de la
    // Disposition est un refus DEFINITIF (aucune fiche rattachee plus tard
    // n'y changera rien), et sans cette marque le refus repartait a CHAQUE
    // passage des donnees — c'est le defaut S013-6 de mon lot.
    // On DERIVE donc le fait exact : c'est le chemin « pas encore de
    // fiche » qui ne doit rien refermer. On mesure la fenetre qui le porte,
    // depuis la recherche de la fiche jusqu'a son retour.
    const iSuche = bloc.indexOf("const ziel=maStartZiel(");
    const iRetour = bloc.indexOf('if(ziel.ziel!=="ma")return;');
    expect(iSuche, "la recherche de la fiche a disparu").toBeGreaterThan(-1);
    expect(iSuche, "le retour ne suit plus la recherche").toBeLessThan(iRetour);
    expect(bloc.slice(iSuche, iRetour),
      "le routage se referme alors qu'une fiche peut encore arriver")
      .not.toMatch(/routedRef\.current=true/);
    // Et la garde de monde, elle, DOIT se refermer : son refus est definitif.
    expect(bloc.slice(0, iSuche),
      "le refus de monde repartirait a chaque passage des donnees")
      .toMatch(/if\(kontoWelt!==WELT_MA\)\{routedRef\.current=true;/);
  });
});

// ------------------------------------------------------------
//  LE SECOND ROUGE DU MESUREUR — les paliers J+3/J+7/J+14. Il porte
//  `ecran_manquant:false` et son motif est exact : aucune horloge pilotée
//  n'est exposée À L'ÉCRAN, donc une session réelle ne peut pas franchir
//  quatorze jours. Ce n'est pas un défaut de l'app. La machine, elle, prend
//  un `now` et se mesure ici — sans rejouer ce que le banc R04 tient déjà
//  (clôture à 30 jours, dépôt d'AU, dédoublonnage) : on ne vérifie que les
//  trois cellules du tableau d'impact de S26.
// ------------------------------------------------------------
const KRANK = [{ id: "p-kette-s26-krank", typ: "krank", status: "genehmigt",
  name: "P-KETTE-S26 Adem", von: "2026-09-07", bis: "2026-09-11" }];
const AM = (iso) => krankOhneAU(KRANK, new Date(iso + "T09:00:00"))[0];

describe("S26 · machine — les trois étages et les deux destinataires", () => {
  it("⑮ J+3 normal, J+7 wichtig, J+14 kritisch — et jamais un quatrième étage", () => {
    expect(AM("2026-09-10").stufe).toMatchObject({ tage: 3, prioritaet: "normal" });
    expect(AM("2026-09-14").stufe).toMatchObject({ tage: 7, prioritaet: "wichtig" });
    expect(AM("2026-09-21").stufe).toMatchObject({ tage: 14, prioritaet: "kritisch" });
    expect(AU_MAHN_STUFEN).toHaveLength(3);
  });

  it("⑯ la veille de chaque étage, l'étage n'est pas encore là", () => {
    expect(AM("2026-09-07").stufe).toBeNull();          // le jour même : rien
    expect(AM("2026-09-09").stufe).toBeNull();
    expect(AM("2026-09-13").stufe.tage).toBe(3);
    expect(AM("2026-09-20").stufe.tage).toBe(7);
  });

  it("⑰ un seul étage à la fois — le plus haut, jamais les trois le quatorzième jour", () => {
    const ligne = AM("2026-09-21");
    expect(Array.isArray(ligne.stufe)).toBe(false);
    expect(ligne.stufe.prioritaet).toBe("kritisch");
  });

  it("⑱ l'escalade part chez DEUX profils : verwaltung et lohn — pas un, pas cinq", () => {
    expect(AU_ESKALATION_EMPFAENGER).toEqual(["verwaltung", "lohn"]);
  });

  it("⑲ mesure de contrôle : l'AI déposée éteint la relance — la ligne quitte la liste", () => {
    const mitAU = [{ ...KRANK[0], fileId: "au-kilic-0709.pdf" }];
    expect(krankOhneAU(mitAU, new Date("2026-09-21T09:00:00"))).toHaveLength(0);
  });
});
