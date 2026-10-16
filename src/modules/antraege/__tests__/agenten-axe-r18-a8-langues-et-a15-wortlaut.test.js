// ============================================================
//  R18 · ANTRÄGE ET ÉCHANGES — BATTERIE V10, 03.09.2026.
//  RUBRIQUES A8 (les six langues) et A15 (ses clauses du Wortlaut).
//
//  CE QUE LE DOSSIER DEMANDE, MOT POUR MOT :
//   A8  « Le formulaire du Mitarbeiter dans SES six langues ; les motifs de
//         refus traduits. »
//   A15 « Le territoire vit sous les clauses générales (le refus motivé, le
//         Verlauf l.12) ; chaque clause revendiquée par les voisins est LUE
//         ici quand le geste la traverse ; VERBATIM à la source. »
//
//  A8, CE QUI SE JOUE ICI ET POURQUOI. La campagne du 02.09 a laissé la
//  question ouverte : « une erreur levée par le magasin doit-elle être
//  traduite ? » Le CODE DE L'ÉCRAN a déjà répondu, et il faut le lire pour
//  s'en apercevoir : `MaSonstigeAntraege.jsx` fait `toast(tt(e.message))` —
//  il passe le message du magasin DANS le dictionnaire. Chaque phrase levée
//  par `repository.js` / `logic.js` / `timeline.js` est donc une CHAÎNE
//  VISIBLE au sens de la loi de la maison, et doit exister en cinq langues.
//  Ce banc les extrait de la source et le vérifie, une par une.
//
//  A15 : chaque clause est citée VERBATIM depuis sa source, puis JOUÉE par
//  les portes réelles — jamais résumée, jamais « vérifiée à la lecture ».
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MEM, setDemo } from "../../../lib/storage.js";
import auto from "../../../i18n.auto.js";
import { zustaendigFuer, kannBearbeiten, sichtbarTyp, abzugFaelligkeit } from "../logic.js";

const GESENDET = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; },
    zurueckziehen: async () => {} } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");

const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const src = (f) => readFileSync(fileURLToPath(new URL("../" + f, import.meta.url)), "utf8");
const QUELLEN = { "repository.js": src("repository.js"), "logic.js": src("logic.js"),
  "timeline.js": src("timeline.js") };
const ECRAN = src("components/MaSonstigeAntraege.jsx");

/** Toutes les phrases allemandes que ces trois fichiers LÈVENT ou RENDENT
 *  comme motif — c'est-à-dire tout ce que `tt(e.message)` peut afficher. */
function deutscheMeldungen() {
  const out = new Set();
  for (const q of Object.values(QUELLEN)) {
    for (const m of q.matchAll(/throw new Error\("([^"]{6,})"\)/g)) out.add(m[1]);
    for (const m of q.matchAll(/^\s*(?:return|\?|:)\s*"([^"]{10,})";?\s*$/gm))
      if (/[a-zäöüß]/.test(m[1]) && / /.test(m[1]) && !m[1].includes("//")) out.add(m[1]);
    // 03.09.2026 (réparation R18 ①②④) — LES MOTIFS NOMMÉS COMPTENT AUSSI.
    // Le magasin a cessé d'écrire ses phrases dans le `throw` : les fins non
    // décidées (`entfallen`) et le refus du dépôt croisé vivent maintenant
    // dans des CONSTANTES exportées, pour qu'un seul mot serve la cascade, la
    // trace et la cloche. Sans cette passe, cinq chaînes VISIBLES par le
    // Mitarbeiter — `tt(e.message)`, `tt(st.label)` — sortaient du champ du
    // garde par un simple changement de style d'écriture.
    for (const m of q.matchAll(/^export const [A-Z0-9_]+ =\s+"([^"]{10,})";/gm))
      if (/[a-zäöüß]/.test(m[1]) && / /.test(m[1])) out.add(m[1]);
    // 06.09.2026 · décision 37 — LE GARDE-CORPS LE PLUS COURANT LUI ÉCHAPPAIT.
    // La passe ci-dessus n'attrape un motif que lorsqu'il est SEUL sur sa
    // ligne. Or la forme la plus fréquente de ce module est la garde d'une
    // seule ligne — `if (…) return "…";` — et c'est celle qu'`antragFehler`
    // emploie : la phrase que l'écran du Mitarbeiter affiche sous le bouton
    // (`{tt(fehler)}`) sortait donc du champ du garde par un simple choix de
    // mise en page. Elle y entre.
    for (const m of q.matchAll(/\)\s*return "([^"]{10,})";/g))
      if (/[a-zäöüß]/.test(m[1]) && / /.test(m[1]) && !m[1].includes("//")) out.add(m[1]);
  }
  return [...out];
}

const ANNA = "p-a8-anna", BODO = "p-a8-bodo";
// 06.09.2026 · décision 37 — « Le dépôt exige Grund ET Schicht » : les témoins
// de ce banc nomment leur case, comme l'écran du Mitarbeiter la nomme.
const REF_A8 = { weekTag: "P-A8-WOCHE", block: 0, tag: 3 };
beforeEach(() => {
  setDemo(true); GESENDET.length = 0;
  for (const k of Object.keys(MEM)) delete MEM[k];
});

// ------------------------------------------------------------
//  A8 — LES SIX LANGUES
// ------------------------------------------------------------
describe("R18 · A8 — les motifs de refus, dans les six langues", () => {
  it("L'ÉCRAN PASSE LES MESSAGES DU MAGASIN DANS LE DICTIONNAIRE — ce sont donc des chaînes visibles", () => {
    // La règle laissée ouverte au 02.09 est tranchée par le code lui-même :
    // trois `catch` du formulaire du Mitarbeiter font `tt(e.message)`.
    expect(ECRAN.match(/toast\(tt\(e\.message\)/g) || [],
      "le formulaire traduit ce que le magasin lui lève")
      .not.toHaveLength(0);
    // …et le motif de validation pure passe par le même chemin.
    expect(ECRAN).toMatch(/\{tt\(fehler\)\}/);
  });

  // 03.09 (15 h 30) : la dette a été posée par la session, le banc mesure la
  // règle d'aujourd'hui. Les onze motifs que ce banc tenait en liste au matin
  // — mesurés ici, réparables dans `src/i18n.auto.js`, HORS de la propriété de
  // ce Revier — ont reçu leurs cinq traductions. Le compte est donc tombé à
  // zéro, exactement comme le banc l'annonçait. La liste RESTE, vide : c'est
  // la garde qui fait rougir le jour où un motif NEUF sortirait du magasin
  // sans passer par le dictionnaire que `tt(e.message)` interroge.
  // 03.09.2026 (15 h, réparation R18) — SIX MOTIFS NEUFS, ET LEUR DETTE
  // NOMMÉE. La réparation des défauts ① ② ④ fait sortir du magasin six
  // phrases visibles : les quatre motifs de `entfallen`, le refus du dépôt
  // croisé, et le refus du second clic sur une demande tombée. Leur
  // traduction vit dans `src/i18n.auto.js` — HORS de la propriété de cet
  // agent (interdit d'écriture, comme au matin pour les onze
  // premières). Les six × cinq traductions sont rendues à la session
  // (i18n_manquant) ; la liste ci-dessous est le plafond, et elle ne peut que
  // rétrécir : une phrase de PLUS fait rougir le banc sur-le-champ.
  // 03.09 (17 h 15) : les six ont été posées par la session dans les cinq
  // langues — la dette est VIDE, et la liste reste comme garde.
  //
  // 04.09.2026 (ronde 6, constructeur kraftstoff+antraege) — CINQ MOTIFS
  // NEUFS, ET LEUR DETTE NOMMÉE, selon le mécanisme que ce banc a lui-même
  // établi le 03.09 : les portes de RETOUR demandées par Wilfrid
  // (`genehmigungZuruecknehmen`, `abzugStornieren` — audit ENTSCHEIDUNGEN-
  // OHNE-RUECKWEG § 2, verdicts « IRRÉVERSIBLE » et « argent, montant non
  // corrigeable après écriture ») lèvent cinq refus VISIBLES par le
  // Mitarbeiter et par la Lohnbuchhaltung. Leur traduction vit dans
  // `src/i18n.auto.js`, HORS de la propriété de cet agent (interdit
  // d'écriture) : les cinq × cinq traductions sont rendues à la session
  // (i18n_manquant). Le plafond passe donc de 0 à 5 — et il ne peut que
  // rétrécir : une phrase de PLUS fait rougir le banc sur-le-champ, et
  // chacune de ces cinq DOIT sortir de la liste le jour où elle est payée
  // (c'est la clause `ohne.sort()` ci-dessous qui l'exige).
  // 04.09.2026 (04 h 25) : la dette est PAYEE — les cinq motifs (Rücknahme, genehmigte Entscheidung,
  // Lohn abgezogen, Lohnbuchhaltung storniert, Abzug existiert nicht) ont leurs cinq langues. La liste
  // reste, vide : tout motif NEUF sans traduction rougit ici.
  // 04.09.2026 (ronde 7) — LA DETTE EST DE NOUVEAU NOMMÉE, ET SEULEMENT
  // ELLE. Les deux portes de retour de cette ronde (la CORBEILLE à la place
  // du `filter` sec — audit rang 4 ; la RÉPONSE DU COLLÈGUE reprise —
  // audit §2 « RÉVISABLE SANS ÉCRAN ») lèvent six refus VISIBLES par le
  // Mitarbeiter et par l'Einsatzleitung. Leur traduction vit dans
  // `src/i18n.auto.js`, HORS de la propriété du constructeur : les six × cinq
  // traductions sont rendues à la session (i18n_manquant). Même régime que la
  // dette du 04.09 à 04 h 25, payée depuis : la liste ne peut que rétrécir,
  // et un motif NEUF non déclaré fait rougir ce banc sur-le-champ.
  // 04.09.2026 (05 h 55) : la dette de la ronde 7 (six motifs de la corbeille et du Tausch) est PAYEE elle aussi —
  // la liste reste, vide : tout motif NEUF sans traduction rougit ici.
  // 04.09.2026 (ronde ABC, liste B — DIGNITÉ) — QUATRE MOTIFS NEUFS, ET LEUR
  // DETTE NOMMÉE, par le mécanisme que ce banc a lui-même établi le 03.09.
  // `checkinKorrigieren` est la porte que le pointage n'avait pas : l'heure
  // du clic n'est pas toujours l'heure d'arrivée, et son écart descendait
  // dans la NOTE du Mitarbeiter sans aucun chemin de retour. Elle applique la
  // règle posée par Wilfrid le 04.09 — rôle habilité, MOTIF obligatoire,
  // verrou du mois clos, Verlauf avant/après, cloche — et chacune de ces
  // quatre serrures parle : ses refus sont VISIBLES par l'Einsatzleitung.
  // Leur traduction vit dans `src/i18n.auto.js`, HORS de la propriété du
  // constructeur : les quatre × cinq traductions sont rendues à la session
  // (i18n_manquant). Même régime que les dettes du 04.09, toutes payées
  // depuis : la liste ne peut que RÉTRÉCIR, et un motif NEUF non déclaré
  // fait rougir ce banc sur-le-champ.
  // 04.09.2026 (12 h 55) : la dette de la ronde ABC (quatre motifs du check-in corrige) est PAYEE — la liste reste, vide.
  // 05.09.2026 (scénario terrain S30) — UN MOTIF NEUF, ET SA DETTE NOMMÉE,
  // par le mécanisme que ce banc a lui-même établi le 03.09. S30 exige de la
  // porte d'ALLER (`vorschussAbziehen`) ce que la porte de RETOUR
  // (`abzugStornieren`) tenait déjà seule : « seuls chefin/master — et lohn
  // pour l'Abzug — décident ; tentative sous `einsatzleiter` : refus écran ET
  // RÉSEAU ». Le refus est VISIBLE par la Lohnbuchhaltung (l'écran fait
  // `toast(e.message)`), il entre donc dans le champ de ce garde. Sa
  // traduction vit dans `src/i18n.auto.js`, HORS de la propriété du
  // correcteur (interdit d'écriture) : les cinq traductions sont rendues à la
  // session (i18n_manquant). Même régime que les dettes précédentes, toutes
  // payées depuis : la liste ne peut que RÉTRÉCIR, et cette phrase-ci DOIT en
  // sortir le jour où elle est payée.
  // 05.09.2026 (scénario terrain S19) : LA DETTE DE S30 SORT DE LA LISTE —
  // non pas parce qu'on l'a traduite, mais parce que la phrase N'EXISTE PLUS.
  // S19 (« Das entzogene Recht mitten in der Lohnwoche ») a montré que cette
  // porte jugeait le mauvais domaine (`abschluss` au lieu de `lohn_abzuege`)
  // et que son refus était GÉNÉRIQUE — la signature d'échec du scénario, « un
  // message qui ne nomme pas le droit ». Le refus vient désormais de
  // `rechtEntzogenText` (`modules/lohn/rechte.js`), assemblé de morceaux qui
  // passent chacun par `tt()` : il n'y a plus de littéral allemand à traduire
  // dans ce dépôt-ci. La liste reste, vide — tout motif NEUF sans traduction
  // rougit ici sur-le-champ.
  // 05.09.2026 (décision 9, sa portée réelle) — UN MOTIF NEUF, ET SA DETTE
  // NOMMÉE, par le mécanisme que ce banc a lui-même établi le 03.09. Le bilan
  // des 100 a mesuré que « un Vorschuss par jour » ne jugeait que les
  // appelants sans `id` — donc personne, l'écran du Mitarbeiter en portant un
  // (§ 5, point 6). La garde vit désormais à la porte `antragStellen`, par
  // homme et par jour civil de Berlin, et son refus est VISIBLE par le
  // Mitarbeiter (`toast(tt(e.message))`) : il entre donc dans le champ de ce
  // garde. Sa traduction vit dans `src/i18n.auto.js`, HORS de la propriété du
  // correcteur (interdit d'écriture) : les cinq traductions sont rendues à la
  // session (i18n_manquant). Même régime que toutes les dettes précédentes,
  // payées depuis : la liste ne peut que RÉTRÉCIR, et cette phrase-ci DOIT en
  // sortir le jour où elle est payée.
  //
  // 05.09.2026, PHASE 6 — DETTE PAYÉE, PLACE FERMÉE. Les cinq traductions du
  // refus de la décision 9 sont posées dans `src/i18n.auto.js` (fr, en, tr,
  // pl, ro). La phrase QUITTE donc la liste le jour même, comme le régime
  // ci-dessus l'exige : une dette qui reste inscrite après paiement n'est plus
  // une dette, c'est un droit de tirage — une place libre où un motif neuf
  // pourrait se ranger demain sans faire rougir personne. La liste redevient
  // VIDE : tout motif du magasin sans ses cinq traductions rougit ici
  // sur-le-champ, celui-ci compris s'il perdait les siennes.
  //
  // Ce qui NOMME le premier Vorschuss (« (300,00 € um 19:40 Uhr) ») n'est pas
  // une phrase mais un gabarit : il se colle en parenthèse, et `tt()` traduit
  // le titre en la gardant telle quelle (i18n.js : « TITEL (3) »).
  // 06.09.2026 (décision 37) — SIX MOTIFS, ET LEUR DETTE NOMMÉE, par le
  // mécanisme que ce banc a lui-même établi le 03.09. La passe neuve ci-dessus
  // (`if (…) return "…";`) fait entrer dans le champ du garde les phrases que
  // la mise en page lui cachait : la phrase de la décision 37 elle-même
  // (« Le dépôt exige Grund ET Schicht »), et cinq motifs plus anciens du même
  // style — deux de `uebergangFehler`, trois des gardes du Vorschuss. Ces
  // six-là sont VISIBLES par le Mitarbeiter (`{tt(fehler)}` sous le bouton,
  // `tt(e.message)` au toast). Leur traduction vit dans `src/i18n.auto.js`,
  // HORS de la propriété du correcteur : les six × cinq traductions sont
  // rendues à la session (i18n_manquant). Même régime que toutes les dettes
  // ci-dessus : la liste ne peut que rétrécir, et chacune DOIT en sortir le
  // jour où elle est payée — c'est la clause `ohne.sort()` qui l'exige.
  //
  // 06.09.2026 (nuit du Vert) — UNE DETTE PAYÉE, SA PLACE FERMÉE. La phrase de
  // la décision 37 elle-même (« Grund und Schicht angeben », `logic.js`
  // l. 339) a reçu ses cinq traductions dans `src/i18n.auto.js` (fr « Indiquer
  // un motif et un service », en, tr, pl, ro). Elle QUITTE donc la liste le
  // jour même, comme le régime ci-dessus l'exige : une dette qui reste
  // inscrite après paiement n'est plus une dette, c'est une place libre où un
  // motif neuf se rangerait demain sans faire rougir personne. Les cinq
  // dernières dettes de `timeline.js` sont maintenant traduites elles aussi.
  // 16.10.2026 · BUGS-947 / L12 (JOSAN-V2-R20) — TROIS DETTES NEES LE MATIN,
  // PAYEES LE MEME JOUR, ET LEURS TROIS PLACES FERMEES AVEC ELLES.
  //
  // R20 a mesure que `tauschKollegeAntwortZuruecknehmen` ne gardait QUE le cas
  // `genehmigt` : une reponse de collegue se reprenait sur un Antrag ENTFALLEN
  // (la Schicht n'existe plus), sur un Antrag a la CORBEILLE, et apres un REFUS
  // de l'Einsatzleitung — trois reprises qui reecrivaient `kollegeAntwort` sur
  // une piece que plus personne n'attendait. Les trois refus sont VISIBLES par
  // le collegue (`toast(tt(e.message))`), ils entraient donc dans le champ de
  // ce garde, et L12 les a declares ici le matin du 16.10 par le mecanisme que
  // ce banc a lui-meme etabli le 03.09 :
  //
  //   « Der Antrag ist entfallen — die Antwort lasst sich nicht mehr zurucknehmen »
  //   « Der Antrag ist geloscht — die Antwort lasst sich nicht mehr zurucknehmen »
  //   « Die Einsatzleitung hat schon entschieden — zuerst die Entscheidung zurucknehmen »
  //
  // LEURS CINQ TRADUCTIONS SONT POSEES dans `src/i18n.auto.js` (hors du
  // perimetre de L12 : rendues a la coordination avec les six clefs du lot,
  // posees le 16.10 avec les douze de L02). Les trois QUITTENT donc la liste
  // LE JOUR MEME, exactement comme la dette de la decision 37 l'a fait le
  // 06.09 ci-dessus : « une dette qui reste inscrite apres paiement n'est plus
  // une dette, c'est une place libre ou un motif neuf se rangerait demain sans
  // faire rougir personne. »
  //
  // ET LA LISTE TOMBE A ZERO, CE QUI REND CE GARDE MAXIMAL. Ce n'est pas une
  // mise a vide qui desarme : c'est l'inverse. Il n'existe plus AUCUNE place
  // exemptee, donc la clause du dessous exige desormais que les
  // CINQUANTE-CINQ motifs du magasin soient traduits dans les cinq langues,
  // et `ohne.sort()` doit rendre la liste VIDE. Un motif neuf non declare
  // — ou une traduction effacee par une pose concurrente — fait rougir ce
  // banc sur-le-champ, sans nulle part ou se cacher.
  //
  // Le quatrieme refus de la meme campagne (S091-7, la coupe heritee qui se
  // defait) n'y a jamais figure : il emploie « kein Vorschuss », le mot que
  // `vorschussAbzugFehler` porte deja, deja traduit. Une dette qu'on peut ne
  // pas contracter ne se declare pas.
  const OHNE_UEBERSETZUNG = [];

  it("LA LOI DU REFUS EN SIX LANGUES : tous les motifs du magasin sont traduits", () => {
    const meldungen = deutscheMeldungen();
    expect(meldungen.length, "le banc doit avoir trouvé de quoi mesurer")
      .toBeGreaterThan(8);
    const ohne = meldungen.filter((m) => LANGUES.some((l) => !(auto[l] && auto[l][m])));
    const mit = meldungen.filter((m) => LANGUES.every((l) => auto[l] && auto[l][m]));
    // Ce qui EST tenu : les deux phrases du refus motivé (n°214/n°221)…
    expect(mit).toEqual(expect.arrayContaining([
      "Eine Ablehnung braucht einen Grund — bitte die Notiz ausfüllen",
      "Eine Rückfrage braucht eine Frage — bitte die Notiz ausfüllen"]));
    // …et désormais TOUS les autres : le compte, en toutes lettres.
    expect(mit).toHaveLength(meldungen.length - OHNE_UEBERSETZUNG.length);
    // Aucun motif ne doit sortir du magasin sans passer par le dictionnaire
    // que `tt(e.message)` interroge.
    expect(ohne.sort()).toEqual([...OHNE_UEBERSETZUNG].sort());
    // Une entrée n'est pas une traduction : du texte, et un texte AUTRE que
    // l'allemand — sinon le Mitarbeiter lit toujours l'allemand.
    for (const m of mit)
      for (const l of LANGUES) {
        expect(String(auto[l][m]).trim(), `« ${m} » / ${l} : entrée vide`).not.toBe("");
        expect(auto[l][m], `« ${m} » / ${l} : l'allemand recopié`).not.toBe(m);
      }
  });

  it("LES MOTIFS SONT RÉELLEMENT LEVÉS — la liste n'est pas une liste morte", async () => {
    // On JOUE quatre des motifs mesurés ci-dessus, pour prouver qu'ils sortent
    // bien du magasin et arrivent au `tt()` de l'écran.
    const gesehen = [];
    const fange = async (fn) => { try { await fn(); } catch (e) { gesehen.push(e.message); } };
    await fange(() => repo.antragStellen({ typ: "krank" }));
    await fange(() => repo.antragStellen({ mitarbeiterId: ANNA, typ: "vorschuss", betrag: 0 }));
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "x", schichtRef: REF_A8 });
    await fange(() => repo.antragBearbeiten({ id: a.id, status: "abgelehnt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true }));
    await fange(() => repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "nein" }));
    expect(gesehen).toHaveLength(4);
    // Celui du refus motivé arrive traduit…
    expect(auto.fr["Eine Ablehnung braucht einen Grund — bitte die Notiz ausfüllen"]).toBeTruthy();
    // …et celui de l'Absage du collègue AUSSI, depuis le 03.09 (15 h 30) : il
    // était la pièce à conviction de la dette, il est la preuve qu'elle est
    // payée. Il a donc quitté la liste des manquants.
    const ABSAGE = "Eine Absage braucht einen Grund — sonst weiss niemand, was zu suchen ist";
    expect(gesehen).toContain(ABSAGE);
    expect(OHNE_UEBERSETZUNG).not.toContain(ABSAGE);
    for (const l of LANGUES) {
      expect(auto[l][ABSAGE], `${l} — le refus du collègue doit parler sa langue`).toBeTruthy();
      expect(auto[l][ABSAGE], `${l} — l'allemand recopié n'est pas une traduction`).not.toBe(ABSAGE);
    }
    // Et les QUATRE motifs joués à l'instant sont traduits, un par un.
    for (const m of gesehen)
      for (const l of LANGUES)
        expect(auto[l][m], `« ${m} » / ${l}`).toBeTruthy();
  });
});

// ------------------------------------------------------------
//  A15 — SES CLAUSES DU WORTLAUT, UNE PAR UNE, JOUÉES
// ------------------------------------------------------------
describe("R18 · A15 — les clauses du Wortlaut que le geste traverse", () => {
  it("CLAUSE ① — TEST 40, verbatim : « le cycle complet — déposée, en cours, acceptée, refusée avec motif, stornée · la notification dans les deux sens · le passage par le bon rôle · l'absage à un collègue avec son libellé propre »", async () => {
    // — déposée
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Arzttermin", schichtRef: REF_A8 });
    expect(a.status).toBe("kollege");
    // — l'absage à un collègue AVEC SON LIBELLÉ PROPRE (et non « abgelehnt » nu)
    await expect(repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "nein" }))
      .rejects.toThrow(/Eine Absage braucht einen Grund/);
    const n = await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO,
      antwort: "nein", grund: "bin selbst weg" });
    expect(n.kollegeGrund).toBe("bin selbst weg");
    const anMa = GESENDET.find((x) => x.id === "tausch-kollege:" + a.id);
    expect(anMa.titel, "son libellé propre").toBe("Dein Kollege sagt ab");
    // — la notification DANS LES DEUX SENS : le dépôt monte, la réponse redescend.
    expect(GESENDET.find((x) => x.an === "dispo:verwaltung" && x.id === "antrag:" + a.id)).toBeTruthy();
    expect(anMa.an).toBe("ma:" + ANNA);
    // — en cours / acceptée / refusée AVEC MOTIF, et le passage par le bon rôle
    const b = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 100, grund: "privat" });
    await repo.antragBearbeiten({ id: b.id, status: "pruefung", bearbeitetVon: "Vera Klein" });
    await expect(repo.antragBearbeiten({ id: b.id, status: "abgelehnt",
      bearbeitetVon: "Praktikant Ben", darfEntscheiden: false }), "le bon rôle, sinon rien")
      .rejects.toThrow(/nur die zuständige Stelle/);
    await expect(repo.antragBearbeiten({ id: b.id, status: "abgelehnt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true }), "refusée AVEC MOTIF")
      .rejects.toThrow(/Ablehnung braucht einen Grund/);
    const ab = await repo.antragBearbeiten({ id: b.id, status: "abgelehnt",
      notiz: "Kasse leer", bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    expect(ab.bearbeitungNotiz).toBe("Kasse leer");
    // — stornée : la ligne se retire, et son retrait est tracé et notifié (A3/A10).
    await repo.antragLoeschen(b.id, "Antrag hat sich erledigt");
    expect((await repo.uebersicht()).antraege.map((x) => x.id)).not.toContain(b.id);
  });

  it("CLAUSE ② — 06.08.2026, verbatim : « cest la geschafuhrerin ou le teamleiter qui tranche ou decide pour les urlaub ou vorschuss » « mais tt doit etre visible par ces abteilung (verwaltung einsatzplannung , lohn) »", () => {
    // TRANCHE : la GF ou le TL, personne d'autre.
    expect(zustaendigFuer("vorschuss")).toEqual(["chefin", "teamleiter"]);
    expect(kannBearbeiten("chefin", "vorschuss")).toBe(true);
    expect(kannBearbeiten("teamleiter", "vorschuss")).toBe(true);
    expect(kannBearbeiten("verwaltung", "vorschuss"), "la Verwaltung VOIT, elle ne tranche pas").toBe(false);
    expect(kannBearbeiten("lohn", "vorschuss")).toBe(false);
    expect(kannBearbeiten("einsatzleiter", "vorschuss")).toBe(false);
    // VISIBLE PAR CES ABTEILUNGEN : les trois nommées, sans exception.
    for (const d of ["verwaltung", "einsatzleiter", "lohn"])
      expect(sichtbarTyp(d, "vorschuss"), d).toBe(true);
  });

  it("CLAUSE ③ — 06.08.2026, verbatim : « il faudrais que les demande du vorschuss retombe egalement au niveau des lohn..le lohn manager a il egalement un übersicht des vorschuss et abzüge qu il doit considerer? »", async () => {
    const v = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 250, grund: "privat" });
    // (a) DÉPOSÉ : il sonne AUSSI chez le Lohn.
    expect(GESENDET.find((x) => x.an === "dispo:lohn" && x.id === "antrag:" + v.id + ":lohn"))
      .toBeTruthy();
    // (b) GENEHMIGT : il re-sonne chez le Lohn, « vom Lohn abziehen ».
    await repo.antragBearbeiten({ id: v.id, status: "genehmigt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    const b = GESENDET.find((x) => x.an === "dispo:lohn" && x.id === "antrag-lohn:" + v.id);
    expect(b.titel).toBe("Vorschuss genehmigt — vom Lohn abziehen");
    expect(b.ziel, "et la cloche ouvre SON écran, pas une liste générale")
      .toMatchObject({ view: "lohnauto" });
    // Un Tausch, lui, ne dérange PAS le Lohn : la clause vise le Vorschuss.
    const t = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "x", schichtRef: REF_A8 });
    expect(GESENDET.filter((x) => x.an === "dispo:lohn" && String(x.id).includes(t.id)))
      .toHaveLength(0);
  });

  it("CLAUSE ④ — 06.08.2026, verbatim : « le vorschuss accorder doit etre coupé au payement du salaire le 15 du moi »", async () => {
    vi.setSystemTime(new Date("2026-03-09T09:00:00.000Z"));
    const v = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 200, grund: "privat" });
    const g = await repo.antragBearbeiten({ id: v.id, status: "genehmigt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    // « le 15 du moi » : accordé jusqu'au 15 inclus → le 15 de CE mois.
    expect(g.abzugFaellig).toBe("2026-03-15");
    expect(abzugFaelligkeit("2026-03-16T09:00:00.000Z"), "après le 15 → le mois suivant")
      .toBe("2026-04-15");
    // Et la coupe est ADOSSÉE à cette date — elle ne peut pas la précéder.
    await expect(repo.vorschussAbziehen({ id: v.id, abgezogenVon: "Lohn", monat: "2026-02" }))
      .rejects.toThrow(/fällig erst im Lohn 2026-03/);
    const ab = await repo.vorschussAbziehen({ id: v.id, abgezogenVon: "Lohn", monat: "2026-03" });
    expect(ab.status).toBe("abgezogen");
    expect(ab.abzugMonat).toBe("2026-03");
    // Le Mitarbeiter voit le mot exact du geste : « mit dem Gehalt am 15. ».
    const info = GESENDET.find((x) => x.id === "vorschuss-abzug:" + v.id);
    expect(info.text).toMatch(/am 15\./);
    vi.useRealTimers();
  });

  it("CLAUSE ⑤ — 06.08.2026, verbatim : « lorsque un schicht est storniert ou manuellement gelöscht..tout ce qui concerne le schicht doit etre storniert ou geloscht dans toute l application..MEME CHEZ LES MITARBEITER »", () => {
    // « toute l'application » ne s'arrête pas à la couche qui dessine : le
    // magasin pose la question aux TROIS gestes du lieu qui nomment une
    // Schicht — le dépôt, le pointage, et (depuis le 03.09) l'écriture au plan.
    const R = QUELLEN["repository.js"];
    const bloc = (von, bis) => R.slice(R.indexOf(von), R.indexOf(bis));
    expect(bloc("async antragStellen", "async tauschKollegeAntwort")).toMatch(/schichtTorFehler/);
    expect(bloc("async tauschUmsetzen", "async vorschussAbziehen")).toMatch(/schichtTorFehler/);
    expect(bloc("async checkinBuchen", "const _sonstigeAntraegeRepositoryRoh")).toMatch(/schichtTorFehler/);
    // (le refus lui-même est JOUÉ dans les bancs A2/A5/A10 — ici on prouve
    // que les trois portes existent, ce qu'un test de comportement seul ne
    // peut pas dire quand un geste est refusé plus tôt.)
  });

  it("CLAUSE ⑥ — la doctrine du 09.08, verbatim : « un refus exige son motif, PARTOUT » — les trois portes du lieu", async () => {
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "x", schichtRef: REF_A8 });
    // ① la décision qui refuse
    await expect(repo.antragBearbeiten({ id: a.id, status: "abgelehnt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true }))
      .rejects.toThrow(/Eine Ablehnung braucht einen Grund/);
    // ② l'Absage du collègue
    await expect(repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "nein" }))
      .rejects.toThrow(/Eine Absage braucht einen Grund/);
    // ③ la Rückfrage (une attente sans objet est un refus déguisé)
    await repo.antragBearbeiten({ id: a.id, status: "pruefung", bearbeitetVon: "Vera Klein" });
    await expect(repo.antragBearbeiten({ id: a.id, status: "rueckfrage",
      bearbeitetVon: "Vera Klein" }))
      .rejects.toThrow(/Eine Rückfrage braucht eine Frage/);
  });

  it("CLAUSE ⑦ — le Verlauf (Wortlaut l.12) : « on doit avoir un verlauf dans l application pour savoir qui a fait quoi »", async () => {
    // Doctrine n°158 : tous les gestes d'écriture du magasin tracent. On le
    // vérifie sur la SOURCE, geste par geste — sept gestes, sept `spure`.
    const R = QUELLEN["repository.js"];
    const bloc = (von, bis) => R.slice(R.indexOf(von), R.indexOf(bis));
    const gesten = [
      ["async antragStellen", "async tauschKollegeAntwort"],
      ["async tauschKollegeAntwort", "async antragBearbeiten"],
      ["async antragBearbeiten", "async tauschUmsetzen"],
      ["async tauschUmsetzen", "  /** n°115"],
      ["async vorschussAbziehen", "async antragLoeschen"],
      ["async antragLoeschen", "// ---------- Check-ins"],
      ["async checkinBuchen", "const _sonstigeAntraegeRepositoryRoh"],
    ];
    for (const [von, bis] of gesten)
      expect(bloc(von, bis), von).toMatch(/await spure\(/);
  });
});
