// ============================================================
//  23.10.2026 · SIM5 lot A — LES CINQ TROUS DE LA SCHULUNG, BOUCHÉS.
//
//  Ordre de Wilfrid §0 bis (780b40e76) : « quand un schulung est pris pour un
//  mitarbeiter il doit etre benacherichtigt.. et le jour du schulung il ne doit
//  paspouvoir etre planifier ». Décision déléguée après ma mesure en lecture
//  seule (e8e323d2d), qui avait trouvé cinq trous :
//
//   ① `schulungLoeschen` ne prévenait PERSONNE — alors que l'ordre nomme
//      explicitement l'annulation.
//   ② `schulungWiederherstellen` prévenait `dispo:verwaltung` et pas l'homme,
//      alors que son propre commentaire écrit qu'« il redevient in Schulung
//      sur la période ».
//   ③ ni LIEU ni heure dans le modèle, alors que l'avis doit porter « la date,
//      le lieu et l'intitulé ».
//   ④ l'émetteur ne voyait JAMAIS si l'avis était parti : `melde` avalait
//      l'erreur dans un `console.warn` et ne rendait rien.
//   ⑤ une Schulung SANS DATE s'enregistrait : aucun verrou, aucun avis, aucun
//      push — mais elle s'affichait et elle coûtait.
//
//  CE QUI N'ÉTAIT PAS UN TROU, et ne bouge donc pas : l'avis d'annonce
//  existait déjà pour la création ET la modification, le push existait
//  (`pushSpiegeln`), et la Gruppenschulung « * » était déjà couverte dans
//  quatre lecteurs. Les cas ⑧ et ⑨ gardent ces acquis.
//
//  Rien n'est lu dans le TEXTE des sources pour le comportement : on joue les
//  portes sur le magasin en mémoire (MEM/DEMO), puis on demande au magasin et
//  à la file des cloches ce qu'ils portent. Le texte n'est lu que pour les
//  invariants de forme (cas ⑩, ⑪).
//
//  DONNÉES INVENTÉES : « ma-schul-1 », thèmes « Muster ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const MA = "ma-schul-1";
const WHO_MA = { art: "ma", id: MA };
const WHO_BUERO = { art: "dispo", drole: "verwaltung" };

const avisDe = async (who) => notificationsRepository.list(who);
const avisVomTyp = async (who, typ) => (await avisDe(who)).filter((n) => n && n.typ === typ);

const neueSchulung = (over = {}) => verwaltungRepository.schulungSpeichern({
  mitarbeiterId: MA, thema: "Muster-Unterweisung",
  von: "2026-11-03", bis: "2026-11-03", kosten: 120, ...over,
});

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  // 23.10 : vider MEM NE SUFFIT PAS — `notifications/repository.js` garde son
  // backend démo dans un `let demoStore` de module (l.71), hors de MEM. Sans
  // ce reset, les avis d'un cas comptaient dans le suivant (mon cas ③ voyait
  // 3 annulations, dont deux nées en ① et ②). Erreur de mon instrument, pas
  // de la maison : elle exporte `_resetDemo()` pour exactement cela.
  _resetDemo();
});

describe("SIM5 · Schulung — l'annulation et le retour préviennent l'homme", () => {
  it("① une Schulung ANNULÉE prévient le Mitarbeiter, avec son thème, sa date et le motif", async () => {
    const s = await neueSchulung();
    const avant = (await avisVomTyp(WHO_MA, "schulung_abgesagt")).length;
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "Kurs vom Anbieter abgesagt", akteur: "Julia Muster" });
    const apres = await avisVomTyp(WHO_MA, "schulung_abgesagt");
    expect(apres.length, "l'homme est prévenu de l'annulation").toBe(avant + 1);
    const n = apres[apres.length - 1];
    expect(n.an, "et il l'est NOMMÉMENT").toBe("ma:" + MA);
    expect(JSON.stringify(n), "le thème est dans l'avis").toContain("Muster-Unterweisung");
    expect(JSON.stringify(n), "la date aussi, à l'allemande").toContain("03.11.2026");
    expect(JSON.stringify(n), "et le motif, parce que la porte l'exige déjà").toContain("Kurs vom Anbieter abgesagt");
  });

  it("② une Schulung REMISE prévient l'homme — ET le bureau garde son avis", async () => {
    const s = await neueSchulung();
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "Versehen", akteur: "Julia Muster" });
    await verwaltungRepository.schulungWiederherstellen({
      id: s.id, grund: "Doch wieder angesetzt", akteur: "Julia Muster", drole: "master",
    });
    const homme = await avisVomTyp(WHO_MA, "schulung_wieder_angesetzt");
    expect(homme.length, "l'homme est prévenu du retour").toBe(1);
    expect(homme[0].an).toBe("ma:" + MA);
    expect(JSON.stringify(homme[0]), "avec le thème").toContain("Muster-Unterweisung");
    // L'ACQUIS NE BOUGE PAS : la cloche du bureau existait, elle reste.
    const bureau = await avisVomTyp(WHO_BUERO, "schulung_wiederhergestellt");
    expect(bureau.length, "le bureau garde la sienne").toBe(1);
  });

  it("③ une Gruppenschulung annulée prévient TOUT LE MONDE — `ma:*`, comme l'annonce", async () => {
    const s = await neueSchulung({ mitarbeiterId: null, thema: "Muster-Gruppenschulung" });
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "Raum nicht frei", akteur: "Julia Muster" });
    const tous = await avisVomTyp(WHO_MA, "schulung_abgesagt");
    expect(tous.length, "la Gruppenschulung annulée atteint chacun").toBe(1);
    expect(tous[0].an, "par l'adresse collective, comme le n°425 le veut").toBe("ma:*");
  });
});

describe("SIM5 · Schulung — le LIEU, facultatif, et porté dans l'avis", () => {
  it("④ un lieu saisi est écrit par la porte et voyage jusqu'à l'avis", async () => {
    const s = await neueSchulung({ ort: "Schulungszentrum Mainz" });
    expect(s.ort, "la porte l'écrit").toBe("Schulungszentrum Mainz");
    expect(MEM[VERWALTUNG_KEY].schulungen[0].ort, "et le magasin le garde").toBe("Schulungszentrum Mainz");
    const avis = await avisVomTyp(WHO_MA, "schulung_angekuendigt");
    expect(avis.length).toBe(1);
    expect(JSON.stringify(avis[0]), "et l'avis le porte").toContain("Schulungszentrum Mainz");
    // Le mot « Ort » voyage comme JETON traduisible, jamais comme texte figé :
    // `textAusTeilen` passe `{t:…}` à `tt()`, et la clé existe dans les cinq blocs.
    expect(avis[0].textTeile.some((p) => p && p.t === "Ort"), "le mot est un jeton, pas du texte").toBe(true);
  });

  it("⑤ un lieu ABSENT ne pose rien du tout — facultatif veut dire facultatif", async () => {
    const s = await neueSchulung();
    expect(s.ort, "pas de lieu inventé").toBe(null);
    const avis = await avisVomTyp(WHO_MA, "schulung_angekuendigt");
    expect(avis[0].textTeile.some((p) => p && p.t === "Ort"), "et aucun jeton vide").toBe(false);
    // Un lieu fait de blancs est un lieu absent, comme partout dans la maison.
    const s2 = await verwaltungRepository.schulungSpeichern({
      mitarbeiterId: MA, thema: "Muster-Zweite", von: "2026-11-05", ort: "   ",
    });
    expect(s2.ort).toBe(null);
  });
});

describe("SIM5 · Schulung — l'émetteur voit si l'avis est parti", () => {
  it("⑥ au succès, la porte rend `avis.ok === true`", async () => {
    const s = await neueSchulung();
    expect(s.avis, "la porte rend le sort de l'avis").toBeTruthy();
    expect(s.avis.ok).toBe(true);
    expect(s.avis.grund, "rien à expliquer quand il est parti").toBe(null);
  });

  it("⑦ à l'échec, elle rend `ok: false` AVEC le motif — et l'écriture tient quand même", async () => {
    const vrai = notificationsRepository.sende;
    notificationsRepository.sende = async () => { throw new Error("Push-Kette nicht bereit"); };
    try {
      const s = await neueSchulung({ thema: "Muster-Ohne-Glocke" });
      expect(s.avis.ok, "l'avis n'est pas parti").toBe(false);
      expect(s.avis.grund, "et la porte dit POURQUOI").toContain("Push-Kette nicht bereit");
      // ET LA SCHULUNG EXISTE : un avis muet ne doit jamais faire échouer
      // l'inscription. C'est l'inverse du défaut — la garde était juste, c'est
      // le RETOUR qui manquait.
      expect(MEM[VERWALTUNG_KEY].schulungen.some((x) => x.thema === "Muster-Ohne-Glocke"),
        "l'inscription tient").toBe(true);
    } finally { notificationsRepository.sende = vrai; }
  });

  it("⑧ l'annulation et le retour rendent leur sort d'avis aussi", async () => {
    const s = await neueSchulung();
    const w = await verwaltungRepository.schulungLoeschen(s.id, { grund: "x", akteur: "Julia Muster" });
    expect(w.avis && w.avis.ok, "l'annulation aussi").toBe(true);
    const r = await verwaltungRepository.schulungWiederherstellen({
      id: s.id, grund: "y", akteur: "Julia Muster", drole: "master" });
    expect(r.avis && r.avis.ok, "le retour aussi").toBe(true);
  });
});

describe("SIM5 · Schulung — la porte refuse une Schulung sans date, avec un motif", () => {
  it("⑨ sans date : REFUS, et le motif dit la conséquence", async () => {
    await expect(verwaltungRepository.schulungSpeichern({ mitarbeiterId: MA, thema: "Muster-Ohne-Datum" }))
      .rejects.toThrow(/Datum/);
    // Le motif ne dit pas seulement « il manque un champ » : il dit ce que
    // l'absence COÛTE, parce que c'est ce que ma mesure avait trouvé.
    let message = "";
    try { await verwaltungRepository.schulungSpeichern({ mitarbeiterId: MA, thema: "Muster-Ohne-Datum" }); }
    catch (e) { message = e.message; }
    expect(message, "la conséquence est nommée").toMatch(/sperrt|benachrichtigt/i);
    expect(MEM[VERWALTUNG_KEY] && (MEM[VERWALTUNG_KEY].schulungen || []).length,
      "et rien n'est écrit").toBeFalsy();
  });

  it("⑩ l'ancienne graphie `datum` suffit encore — on exige une date, pas un champ", async () => {
    const s = await verwaltungRepository.schulungSpeichern({
      mitarbeiterId: MA, thema: "Muster-Alte-Schrift", datum: "2026-11-09" });
    expect(s.von, "`datum` seul reste une date valide").toBe("2026-11-09");
  });
});

describe("SIM5 · Schulung — les acquis de ma mesure ne bougent pas", () => {
  it("⑪ l'annonce part toujours sur une MODIFICATION, et la Gruppenschulung reste `ma:*`", async () => {
    const s = await neueSchulung();
    await verwaltungRepository.schulungSpeichern({ ...s, von: "2026-11-10", bis: "2026-11-10" });
    const avis = await avisVomTyp(WHO_MA, "schulung_angekuendigt");
    expect(avis.length, "une période déplacée prévient à nouveau").toBeGreaterThanOrEqual(1);
    expect(JSON.stringify(avis), "avec la NOUVELLE date").toContain("10.11.2026");
    const g = await neueSchulung({ mitarbeiterId: null, thema: "Muster-Gruppe-2", von: "2026-11-12", bis: "2026-11-12" });
    expect(g.mitarbeiterId).toBe(null);
    const tous = (await avisVomTyp(WHO_MA, "schulung_angekuendigt")).filter((n) => n.an === "ma:*");
    expect(tous.length, "l'adresse collective tient").toBeGreaterThanOrEqual(1);
  });

  it("⑫ LE 1:1 — les quatre fichiers cités par ligne ne bougent pas d'une ligne", () => {
    // Mesuré sur `docs/` : repository.js 2605 citations, VerwaltungBereich.jsx
    // 6291, logic.js 85, ereignisse.js 67. Tout ce qui est neuf vit dans des
    // fichiers NEUFS ; ici, seules des lignes existantes s'allongent.
    const n = (p) => readFileSync(new URL(p, import.meta.url), "utf8").split("\n").length;
    // T11 (24.10.2026) : +26 lignes, toutes au meme endroit — la neuvieme
    // branche de l'Austritt (les cloches du partant) et son pourquoi. — GS-0 · D3 (25.10.2026, ef7948fa1, posé au train 19) : +19 lignes, toutes au même endroit (l.2076, `zielErreicht` de urlaubSpeichern) — la garde du double clic qui ne fermait jamais, et son pourquoi.
    expect(n("../repository.js"), "verwaltung/repository.js").toBe(3947);
    expect(n("../logic.js"), "verwaltung/logic.js").toBe(1473);
    expect(n("../components/VerwaltungBereich.jsx"), "VerwaltungBereich.jsx").toBe(3114);
    expect(n("../../notifications/ereignisse.js"), "notifications/ereignisse.js — PAS TOUCHÉ").toBe(2082);
  });

  it("⑬ les libellés neufs sont dans les CINQ langues, le jour même", () => {
    const I18N = readFileSync(new URL("../../../i18n.auto.js", import.meta.url), "utf8");
    const compte = (c) => (I18N.match(new RegExp('"' + c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '":', "g")) || []).length;
    // « Ort » existait déjà (5/5) : le jeton de l'avis n'a rien coûté.
    expect(compte("Ort"), "le jeton du lieu, déjà traduit").toBe(5);
    for (const c of [
      "Schulung abgesagt",
      "Schulung wieder angesetzt",
      "Datum ist Pflicht — ohne Datum sperrt die Schulung keinen Tag und niemand wird benachrichtigt",
      "Ort (optional)",
      "Hinweis an den Mitarbeiter ist nicht rausgegangen",
    ]) expect(compte(c), "cinq blocs pour : " + c).toBe(5);
  });
  it("⑧⑧ le champ LIEU et le toast de l'avis sont BRANCHES sur l'ecran", () => {
    // Lu dans le TEXTE, et dit : un banc de rendu n'existe pas pour ce bloc
    // (VerwaltungBereich.jsx n'est monte nulle part dans la suite), donc ce
    // cas prouve le CABLAGE, pas le pixel. Il tombera si quelqu'un deplace le
    // champ ou reduit le toast a un ✓ muet.
    const ECRAN = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
    expect(ECRAN, "le champ importe").toContain('import SchulungOrtFeld from "./SchulungOrtFeld.jsx";');
    expect(ECRAN, "le champ pose dans le formulaire").toContain("<SchulungOrtFeld form={form} setForm={setForm} />");
    expect(ECRAN, "la porte rend un avis : il est retenu").toContain("const gespeichert = await vw.schulungSpeichern(");
    // 23.10 : le libelle ne vit plus EN CLAIR dans l'ecran — il vient de
    // `AVIS_WEG_TEXT` (schulungAvis.js), parce que l'ecran le dit maintenant a
    // QUATRE endroits et qu'une phrase recopiee quatre fois divergerait. Ce que
    // ce cas garde est inchange : un avis tombe EST DIT, et le mot est celui du
    // module, pas une copie. Il rougirait encore si l'ecran se taisait.
    expect(ECRAN, "un avis tombe est DIT").toMatch(/tt\(AVIS_WEG_TEXT\)/);
    expect(ECRAN, "et le mot vient du module, pas d'une copie en clair").not.toContain('tt("Hinweis an den Mitarbeiter');
    // Meme realignement : `avisWeg` est devenu le nom de l'AIDE importee, et la
    // variable locale s'appelle `weg`. L'intention tient par son ACTE et non par
    // un nom — un avis tombe se dit en `warn`, JAMAIS en `err`, parce que la
    // Schulung EST ecrite. Ce que ce cas interdit vraiment est la seconde ligne.
    expect(ECRAN, "ecrit mais pas previenu = `warn`").toMatch(/\?\s*"warn"\s*:\s*""/);
    expect(ECRAN, "et JAMAIS `err` pour un avis tombe").not.toMatch(/tt\(AVIS_WEG_TEXT\)[^)]*\)\s*,\s*"err"/);
    const CHAMP = readFileSync(new URL("../components/SchulungOrtFeld.jsx", import.meta.url), "utf8");
    expect(CHAMP, "un ancre pour que l'ecran soit citable").toContain('data-anker="verwaltung.schulung-ort"');
    expect(CHAMP, "facultatif : jamais de valeur inventee").toContain("form.ort || \"\"");
  });
});
