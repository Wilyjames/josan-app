// ============================================================
//  23.10.2026 · SIM5 lot A — LES QUATRE SUITES DE LA RELECTURE DU LOT C.
//
//  Le lot C a relu ma Schulung (sim5/korrektur-checkliste-a14, 62de2be1a) :
//  le 1:1 est strict et mes cinq critères tiennent à la porte. Quatre
//  décisions déléguées en sont sorties, et ③ (les 25 lignes d'i18n) a été
//  ACCEPTÉE telle quelle — il n'y a donc rien à éprouver pour elle ici.
//
//   ① L'écran lit le sort de l'avis aux TROIS portes, pas seulement à
//      l'enregistrement : l'annulation (l.1553), le retour du Papierkorb
//      (l.1721) et « Als bezahlt markieren » (l.1683).
//   ② Le texte PLAT de l'annulation et du retour porte le lieu, comme
//      l'annonce le fait déjà. Le plat sert au push et aux exports ; les
//      `textTeile` servent à la cloche. Les deux doivent dire le lieu.
//   ④ La liste montre le lieu.
//   ⑤ LA DATE N'EST EXIGÉE QUE D'UNE SCHULUNG NEUVE, ou quand `von`, `bis`
//      ou `datum` sont modifiés. MON EXIGENCE ÉTAIT TROP STRICTE : un
//      « Als bezahlt markieren » sur un enregistrement ANCIEN sans date
//      renvoie `{ ...s }` à la porte, et ma garde le refusait. Le lot C a
//      raison, et ce banc garde la correction dans les deux sens — le refus
//      sur du neuf reste, le passage sur de l'ancien arrive.
//
//  Le comportement est joué sur le magasin en mémoire ; le TEXTE n'est lu
//  que pour le CÂBLAGE de l'écran (cas ⑦), VerwaltungBereich.jsx n'étant
//  monté nulle part dans la suite. Le cas ⑦ le dit lui-même.
//
//  DONNÉES INVENTÉES : « ma-c-1 », thèmes « Muster », lieu « Mainz ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { schulungFehler } from "../logic.js";
import { AVIS_WEG_TEXT } from "../schulungAvis.js";

const MA = "ma-c-1";
const WHO_MA = { art: "ma", id: MA };
const ORT = "Mainz, Raum 2";

const lies = (p) => { try { return readFileSync(new URL(p, import.meta.url), "utf8"); } catch { return ""; } };
const avisVomTyp = async (typ) => (await notificationsRepository.list(WHO_MA)).filter((n) => n && n.typ === typ);

const neueSchulung = (over = {}) => verwaltungRepository.schulungSpeichern({
  mitarbeiterId: MA, thema: "Muster-Unterweisung",
  von: "2026-11-03", bis: "2026-11-03", ort: ORT, kosten: 120, ...over,
});

// UN ENREGISTREMENT ANCIEN, SANS DATE : il ne peut plus naître par la porte
// (c'est le trou ⑤ que j'ai bouché), donc on le SÈME — comme la vie l'a semé
// avant que la garde existe. C'est le seul moyen honnête de jouer le cas du
// lot C sans affaiblir la garde qui le refuse à la naissance.
const altenOhneDatumSaeen = (over = {}) => {
  MEM[VERWALTUNG_KEY] = { ...(MEM[VERWALTUNG_KEY] || {}), schulungen: [{
    id: "alt-1", mitarbeiterId: MA, thema: "Alte Unterweisung",
    von: null, bis: null, datum: null, kosten: 90, bezahlt: "offen", ort: null, ...over,
  }] };
  return MEM[VERWALTUNG_KEY].schulungen[0];
};

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();   // le backend démo des cloches vit hors de MEM (l.71 de son repository)
});

describe("SIM5 · Schulung ② — le texte PLAT porte le lieu, aux trois avis", () => {
  it("① l'annonce le portait déjà — l'acquis ne bouge pas", async () => {
    await neueSchulung();
    const [a] = await avisVomTyp("schulung_angekuendigt");
    expect(a, "l'annonce part").toBeTruthy();
    expect(a.text, "le plat de l'annonce porte le lieu").toContain(ORT);
  });

  it("② l'ANNULATION porte le lieu dans son texte plat ET dans ses morceaux", async () => {
    const s = await neueSchulung();
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "Raum weg", akteur: "Julia" });
    const [a] = await avisVomTyp("schulung_abgesagt");
    expect(a, "l'avis d'annulation part").toBeTruthy();
    expect(a.text, "LE PLAT (push, exports) porte le lieu").toContain(ORT);
    expect(JSON.stringify(a.textTeile), "et les morceaux aussi, en jeton traduisible").toContain(ORT);
  });

  it("③ le RETOUR du Papierkorb porte le lieu, lui aussi", async () => {
    const s = await neueSchulung();
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "Raum weg", akteur: "Julia" });
    await verwaltungRepository.schulungWiederherstellen({ id: s.id, grund: "Raum wieder da", akteur: "Julia", drole: "verwaltung" }); // `drole` : `rueckwegRolleWache` (repository.js:282) le garde, et l'ecran le passe bien (l.1721). Mon instrument l'oubliait.
    const [a] = await avisVomTyp("schulung_wieder_angesetzt");
    expect(a, "l'avis de retour part").toBeTruthy();
    expect(a.text, "LE PLAT porte le lieu").toContain(ORT);
  });

  // ⚠ CE CAS EST VERT A VIDE AVANT LE CORRECTIF, et je le dis plutot que de
  // compter un vert qui ne mesure rien : tant que le plat ne porte PAS le lieu,
  // il ne peut pas porter de separateur orphelin. Il ne devient informatif
  // qu'APRES, comme garde du cas facultatif. Meme piege que le constat ⑤ de ma
  // relecture Kraftstoff, et je l'ecris sur moi aussi.
  it("④ un lieu ABSENT ne pose rien dans le plat non plus — facultatif reste facultatif", async () => {
    const s = await neueSchulung({ ort: "" });
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "x", akteur: "Julia" });
    const [a] = await avisVomTyp("schulung_abgesagt");
    expect(a.text, "aucun séparateur orphelin").not.toMatch(/·\s*$|—\s*$|··/);
    expect(a.text, "et pas de « null » ni d'« undefined »").not.toMatch(/null|undefined/);
  });
});

describe("SIM5 · Schulung ⑤ — la date n'est exigée que du NEUF, ou d'un changement de date", () => {
  it("⑤ une Schulung NEUVE sans date reste REFUSÉE — l'acquis de mon lot ne bouge pas", async () => {
    await expect(verwaltungRepository.schulungSpeichern({ mitarbeiterId: MA, thema: "Ohne Datum" }))
      .rejects.toThrow(/Datum ist Pflicht/);
  });

  it("⑥ « Als bezahlt markieren » sur un ANCIEN sans date PASSE — c'était mon trop-plein", async () => {
    const alt = altenOhneDatumSaeen();
    const r = await verwaltungRepository.schulungSpeichern({ ...alt, bezahlt: "bezahlt" });
    expect(r, "la porte rend l'enregistrement").toBeTruthy();
    expect(MEM[VERWALTUNG_KEY].schulungen[0].bezahlt, "et le magasin le garde payé").toBe("bezahlt");
  });

  // ⚠ ET CELUI-CI AUSSI : avant le correctif il passe parce que la date est
  // exigee INCONDITIONNELLEMENT — pas parce que la regle visee existe. Seule
  // LA PAIRE ⑥+⑦ epingle la regle : ⑥ exige le saut pour un ancien intact, ⑦
  // exige l'exception quand la date bouge. Un seul des deux se satisferait
  // d'une regle fausse.
  it("⑦ mais TOUCHER à la date d'un ancien la rend obligatoire — on ne l'efface pas en silence", async () => {
    const alt = altenOhneDatumSaeen({ von: "2026-11-03", bis: "2026-11-03" });
    // effacer la date EST une modification des champs de date : refus.
    await expect(verwaltungRepository.schulungSpeichern({ ...alt, von: "", bis: "", datum: "" }))
      .rejects.toThrow(/Datum ist Pflicht/);
  });

  it("⑧ la fonction pure dit la même chose, avec et sans son second argument", () => {
    const sansDate = { thema: "X" };
    expect(schulungFehler(sansDate), "sans `alt` : c'est du neuf").toMatch(/Datum ist Pflicht/);
    expect(schulungFehler(sansDate, { id: "a", thema: "X" }), "avec un `alt` sans date non plus : rien n'a changé").toBe(null);
    expect(schulungFehler({ thema: "X", von: "" }, { id: "a", thema: "X", von: "2026-11-03" }),
      "mais effacer la date d'un `alt` qui en avait une, si").toMatch(/Datum ist Pflicht/);
    expect(schulungFehler({ thema: "X", von: "2026-11-04" }, { id: "a", thema: "X", von: "2026-11-03" }),
      "et la déplacer passe, puisqu'elle reste une date").toBe(null);
  });
});

describe("SIM5 · Schulung ① et ④ — l'écran", () => {
  it("⑨ les TROIS portes rendent leur sort d'avis à l'appelant", async () => {
    const s = await neueSchulung();
    const w = await verwaltungRepository.schulungSpeichern({ ...s, kosten: 130 });
    expect(w.avis && w.avis.ok, "l'enregistrement").toBe(true);
    const l = await verwaltungRepository.schulungLoeschen(s.id, { grund: "g", akteur: "J" });
    expect(l.avis && l.avis.ok, "l'annulation").toBe(true);
    const z = await verwaltungRepository.schulungWiederherstellen({ id: s.id, grund: "g", akteur: "J", drole: "verwaltung" });
    expect(z.avis && z.avis.ok, "le retour").toBe(true);
  });

  it("⑩ L'ÉCRAN LE LIT AUX TROIS, et montre le lieu dans la liste", () => {
    // Lu dans le TEXTE, et dit : VerwaltungBereich.jsx n'est monté nulle part
    // dans la suite, donc ce cas prouve le CÂBLAGE, pas le pixel.
    const E = lies("../components/VerwaltungBereich.jsx");
    expect(E, "un seul mot pour le sort d'un avis, pas trois copies").toContain("avisWeg");
    // J'avais ecrit cette assertion contre une FORME (`const r = await ...`)
    // que mon propre correctif a ensuite amelioree : le retour passe
    // directement dans `avisWeg(...)`. L'INTENTION ne change pas — le retour
    // n'est plus jete — et cette version rougit toujours s'il l'etait.
    expect(E, "① l'annulation capture son retour").toMatch(/avisWeg\(await\s+vw\.schulungLoeschen\(/);
    expect(E, "① « Als bezahlt » capture son retour").toMatch(/const\s+\w+\s*=\s*await\s+vw\.schulungSpeichern\(\{\s*\.\.\.s,\s*bezahlt/);
    expect(E, "① le retour du Papierkorb capture le sien").toMatch(/await\s+vw\.schulungWiederherstellen\(/);
    expect((E.match(/AVIS_WEG_TEXT/g) || []).length, "le libellé vient du module, aux trois endroits + l'enregistrement").toBeGreaterThanOrEqual(4);
    expect(E, "④ la liste montre le lieu").toMatch(/s\.ort/);
  });

  it("⑪ LE 1:1 — les fichiers cités par ligne ne bougent toujours pas d'une ligne", () => {
    const n = (p) => lies(p).split("\n").length;
    expect(n("../repository.js"), "verwaltung/repository.js (2605 citations)").toBe(3901);
    expect(n("../logic.js"), "verwaltung/logic.js (85)").toBe(1473);
    expect(n("../components/VerwaltungBereich.jsx"), "VerwaltungBereich.jsx (6291)").toBe(3114);
    expect(n("../components/RueckwegKnopf.jsx"), "RueckwegKnopf.jsx (18) — PAS TOUCHÉ").toBe(77);
    expect(n("../../notifications/ereignisse.js"), "notifications/ereignisse.js (67) — PAS TOUCHÉ").toBe(2082);
  });
});

describe("SIM5 · Schulung — les trois trouvailles de la relecture du lot C (26e8f5669)", () => {
  it("⑫ (1) AVIS_WEG_TEXT a ses CINQ langues, et la clause suit la CONSTANTE — pas une copie", () => {
    // LE DEFAUT EST DE MOI, et il est subtil : en remplacant le litteral par
    // la constante j'ai supprime quatre copies d'une meme phrase — ET je l'ai
    // rendue INVISIBLE au moissonneur d'i18n, qui lit des litteraux et voit
    // desormais un `Identifier`. Le gain et le cout etaient dans le MEME
    // geste. Cette clause est le remede : elle lit la constante ELLE-MEME,
    // donc renommer la phrase allemande sans traduire la nouvelle rougit ici.
    const I18N = readFileSync(new URL("../../../i18n.auto.js", import.meta.url), "utf8");
    const n = (I18N.match(new RegExp('"' + AVIS_WEG_TEXT.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '":', "g")) || []).length;
    expect(n, "les cinq langues de AVIS_WEG_TEXT (lu depuis le module, pas recopie)").toBe(5);
    const ECRAN = lies("../components/VerwaltungBereich.jsx");
    expect((ECRAN.match(/AVIS_WEG_TEXT/g) || []).length, "et l'ecran s'en sert aux quatre endroits").toBeGreaterThanOrEqual(4);
  });

  it("⑬ (2) « bezahlt » SEUL passe sur un ancien sans date ; tout autre changement exige la date", async () => {
    // Le lot C a raffine ma regle : la date est due des que QUOI QUE CE SOIT
    // d'autre que `bezahlt` change. Les deux sens sont ici.
    const alt = altenOhneDatumSaeen();
    const r = await verwaltungRepository.schulungSpeichern({ ...alt, bezahlt: "bezahlt" });
    expect(r, "`bezahlt` seul : passe").toBeTruthy();
    for (const [champ, valeur] of [["thema", "Anderes Thema"], ["ort", "Mainz"], ["kosten", 300], ["notiz", "x"], ["baustelle", "B04"]]) {
      const frais = altenOhneDatumSaeen();
      await expect(verwaltungRepository.schulungSpeichern({ ...frais, [champ]: valeur }),
        `changer \`${champ}\` sur un ancien sans date exige la date`).rejects.toThrow(/Datum ist Pflicht/);
    }
  });

  it("⑭ (2 bis) la fonction pure dit la meme chose, et l'autorite est l'ENREGISTREMENT, pas une liste", () => {
    const alt = { id: "a", thema: "X", von: null, bis: null, datum: null, kosten: 90, bezahlt: "offen", ort: null };
    expect(schulungFehler({ ...alt, bezahlt: "bezahlt" }, alt), "`bezahlt` seul").toBe(null);
    expect(schulungFehler({ ...alt, thema: "Y" }, alt), "le theme change").toMatch(/Datum ist Pflicht/);
    expect(schulungFehler({ ...alt, kosten: 120 }, alt), "le cout change").toMatch(/Datum ist Pflicht/);
    expect(schulungFehler({ ...alt, ort: "Mainz" }, alt), "le lieu change").toMatch(/Datum ist Pflicht/);
    expect(schulungFehler({ ...alt }, alt), "rien ne change : rien a exiger").toBe(null);
    // 23.10, CE COMMENTAIRE ETAIT PERIME ET C'EST DE MOI : il disait « aucune
    // seconde liste de champs n'a ete ecrite ». Une liste A ete ecrite depuis
    // (`nichtInhalt`), parce que parcourir les clefs d'`alt` SEUL laissait
    // passer un champ AJOUTE par l'edition — exactement le cas vivant d'une
    // ancienne Schulung qui ne porte pas `ort`. La comparaison parcourt donc
    // l'UNION des clefs des deux cotes, et `nichtInhalt` ecarte ce qui n'est
    // pas du contenu. Le cas ⑮ bis, juste dessous, BRANCHE cette liste sur son
    // autorite reelle — c'est le prix a payer pour avoir une seconde liste.
    const L = lies("../logic.js");
    expect(L, "l'autorite est l'enregistrement stocke, pas une liste recopiee").toMatch(/Object\.keys\(\s*alt\s*\|\|\s*\{\}\s*\)/);
  });

  it("⑮ (3) l'avertissement du Papierkorb vient APRES le mot de succes, comme pour l'annulation", () => {
    const K = lies("../components/RueckwegKnopf.jsx");
    expect(K, "le composant retient ce que l'appelant lui rend").toMatch(/=\s*await\s+onGrund\(/);
    const iErfolg = K.indexOf("tt(erfolg)");
    const iWarn = K.search(/"warn"/);
    expect(iErfolg, "le mot de succes est la").toBeGreaterThan(0);
    expect(iWarn, "l'avertissement est la").toBeGreaterThan(0);
    expect(iWarn, "et il vient APRES le mot de succes").toBeGreaterThan(iErfolg);
    const E = lies("../components/VerwaltungBereich.jsx");
    expect(E, "l'appelant REND le libelle au lieu de le crier lui-meme").toMatch(/schulungWiederherstellen\([^)]*\)[^;]*\?\s*AVIS_WEG_TEXT/);
  });

  it("⑰ (3) le contrat de `RueckwegKnopf` est ETROIT — un libelle, ou rien (defaut de moi)", async () => {
    // CE QUE J'AVAIS CASSE. En faisant retenir a `RueckwegKnopf` ce que
    // `onGrund` rend, j'avais ecrit `if (nachher)`. Or ce bouton sert DIX
    // autres appels dans le meme ecran, et les portes derriere eux rendent
    // toutes un OBJET truthy. Chacun des dix se mettait donc a crier
    // « ⚠ [object Object] » apres un retour reussi. Mon banc ne pouvait pas
    // le voir : il n'eprouve que l'appel de la Schulung.
    //
    // LA MESURE, puisqu'elle est a portee : la porte de la Schulung rend bien
    // un objet truthy. C'est le FAIT qui rendait `if (nachher)` dangereux.
    const s = await neueSchulung();
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "x", akteur: WHO_MA });
    const brut = await verwaltungRepository.schulungWiederherstellen({ id: s.id, grund: "y", akteur: WHO_MA, drole: "verwaltung" });
    expect(typeof brut, "le RETOUR BRUT d'une porte est un objet — pas un libelle").toBe("object");
    expect(!!brut, "et il est truthy : `if (nachher)` seul l'aurait pris pour un avertissement").toBe(true);

    // LA GARDE. Le composant n'accepte qu'une CHAINE. Je dis la limite de
    // cette clause : la maison n'a ni jsdom ni testing-library, le clic n'est
    // donc pas jouable ici et c'est le TEXTE du composant qui est relu — comme
    // le font deja ⑦ et ⑮. Une clause de rendu ne pourrait pas cliquer non
    // plus (`renderToStaticMarkup`, banc `agenten-bau7`).
    const K = lies("../components/RueckwegKnopf.jsx");
    expect(K, "le contrat exige une CHAINE, pas n'importe quel truthy").toMatch(/typeof\s+nachher\s*===\s*"string"\s*&&\s*nachher/);
    // ANCREE SUR L'ACTE, pas sur la prose : le commentaire de la ligne NOMME
    // `if (nachher)` pour dire que c'etait un defaut. Une regex nue le prenait
    // pour le code — ma propre phrase faisait rougir ma propre clause. C'est
    // donc le `if` SUIVI DE L'APPEL qui est interdit.
    expect(K, "et le `if (nachher)` nu, suivi du toast, n'est plus la").not.toMatch(/if\s*\(\s*nachher\s*\)\s*toast/);

    // ET L'APPELANT DE LA SCHULUNG, LUI, REND BIEN UNE CHAINE — sinon la
    // garde ci-dessus rendrait l'avertissement muet, et le trou reviendrait
    // par l'autre bout.
    const E = lies("../components/VerwaltungBereich.jsx");
    expect(E, "l'appelant rend AVIS_WEG_TEXT (une chaine) ou la chaine vide").toMatch(/\?\s*AVIS_WEG_TEXT\s*:\s*""/);
    expect(typeof AVIS_WEG_TEXT, "et ce libelle EST une chaine").toBe("string");
  });

  it("⑮ bis — `nichtInhalt` suit son AUTORITE : les clefs de l'enrichissement d'ecran", () => {
    // Un champ ignore par la garde de date doit avoir une RAISON nommable.
    // Les quatre clefs d'ecran en ont une : `schulungenAngereichert` les pose.
    // Si quelqu'un en ajoute une cinquieme sans l'ignorer, un « bezahlt seul »
    // depuis la liste enrichie se mettrait a exiger une date. Cette clause
    // rougit alors, au lieu de laisser l'ecran se tromper en silence.
    const L = lies("../logic.js");
    const m = /export function schulungenAngereichert[\s\S]*?\n}/.exec(L);
    expect(m, "l'autorite existe").toBeTruthy();
    const posees = [...m[0].matchAll(/^\s{6}([a-zA-Z]+):/gm)].map((x) => x[1]).sort();
    expect(posees, "les clefs que l'enrichissement AJOUTE").toEqual(["maFehlt", "maName", "status", "tage"]);
    for (const k of posees) expect(L, `\`${k}\` est ignore par la garde de date`).toMatch(new RegExp('nichtInhalt[^;]*"' + k + '"'));
  });

  it("⑯ LE 1:1 tient encore, RueckwegKnopf comprise", () => {
    const n = (p) => lies(p).split("\n").length;
    expect(n("../repository.js"), "verwaltung/repository.js").toBe(3901);
    expect(n("../logic.js"), "verwaltung/logic.js").toBe(1473);
    expect(n("../components/VerwaltungBereich.jsx"), "VerwaltungBereich.jsx").toBe(3114);
    expect(n("../components/RueckwegKnopf.jsx"), "RueckwegKnopf.jsx — TOUCHEE, mais a nombre de lignes EGAL").toBe(77);
    expect(n("../../notifications/ereignisse.js"), "notifications/ereignisse.js — PAS TOUCHE").toBe(2082);
  });
});
