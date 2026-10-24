// ============================================================
//  R21 · DATEIEN ET POSTFACH — BATTERIE V10 JOUEE EN MACHINE (03.09.2026)
//  A1 (les droits du lieu) · A8 (les six langues) · A10 (orphelins et
//  cascades) + TRANSVERSAL : concurrence, frontieres nommees.
//
//  CE QUE LA BATTERIE DEMANDE, mot pour mot (DOSSIERS/R21.md §III/§IV) :
//   A1 — « Qui depose, qui classe, qui supprime, qui visionne ; le
//        Mitarbeiter et ses propres depots ; ecran ET reseau. »
//   A8 — « Les ecrans du Postfach dans les six langues ; les noms de
//        dossiers traduits ou assumes allemands (la regle dite). »
//   A10 — « La Baustelle supprimee et son Postfach entier (la cascade
//        nommee) ; le fichier dont le module lecteur a disparu. »
//   §IV — « Concurrence : deux depots simultanes dans le meme dossier ; un
//        classement pendant une suppression. »
//   §IV — « FRONTIERES NOMMEES : R2 (les LN de la box), R3 et R19 (les
//        justificatifs d'argent), R11 (les photos de materiel), R12 (les
//        protocoles), R5 (le mois clos), R24 (la camera). Une frontiere se
//        prouve des deux cotes. »
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";
import { saveFile } from "../../../lib/files.js";
import { fileindexAbgleich, verwaisteDateien, FILEINDEX_KEY } from "../../../lib/fileindex.js";
import { SCHREIB_BEREICHE, darfSchreiben, istProfil, unentziehbar, schreibRechteFehler } from "../../../lib/roles.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../../../lib/baustelleCascade.js";
import { emptyBlock } from "../../../lib/woche.js";
import { baustelleAusKey, postfachBaustellen, DATEI_STATUS_META } from "../logic.js";
import { MANGEL_WORT, ZUSTAND_WORT, qualitaet } from "../qualitaet.js";
import { dateienRepository, BAUSTELLENFOTOS_KEY, DATEIEN_STATUS_KEY } from "../repository.js";
import I18N from "../../../i18n.auto.js";

const TAG = "15.02-21.02.27";
const MONDAY = new Date(2027, 1, 15).toISOString();
const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
const POSTFACH_SRC = readFileSync(new URL("../components/BaustellenPostfach.jsx", import.meta.url), "utf8");

function mkWeek3() {
  const mk = (titel) => {
    const b = emptyBlock();
    b.titles[0] = titel;
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-1", status: "Erfolgreich" };
    return b;
  };
  return { tag: TAG, monday: MONDAY, blocks: [mk("Kaiserslautern Hbf"), mk("Mannheim Rbf"), mk("Berlin Ost")] };
}

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

// ------------------------------------------------------------
describe("A1 · les droits du lieu", () => {
  it("REPARE · le domaine `dateien` est entre dans la matrice, et il se regle", () => {
    // 03.09.2026, R21 A1 (defaut ④) — REPARE. `lib/roles.js` portait QUATORZE
    // domaines, aucun pour les fichiers ni le Baustellen-Postfach — alors que
    // c'est la porte par laquelle une photo de chantier SE SUPPRIME. La
    // matrice ne pouvait meme pas EXPRIMER le droit : `darfSchreiben` d'un
    // domaine inconnu rend `false` pour tout le monde, master compris.
    // LA DECISION, la plus etroite possible (meme forme que Q25 pour
    // `buero`) : le domaine existe avec EXACTEMENT les profils qui ecrivaient
    // deja de fait — les quatre listes de BaustellenPostfach.jsx (DARF_LN,
    // DARF_RECH, DARF_TANK, DARF_FOTO) et les categories du Datencenter qui
    // posent un statut par `dateienRepository.statusSetzen`. Personne ne gagne
    // ni ne perd un droit ; le droit devient LISIBLE et REGLABLE.
    expect(Object.keys(SCHREIB_BEREICHE)).toContain("dateien");
    expect(SCHREIB_BEREICHE.dateien.label).toBe("Dateien & Postfach");
    expect(SCHREIB_BEREICHE.dateien.standard).toEqual(
      ["master", "chefin", "teamleiter", "einsatzleiter", "lnb", "kraftstoff", "fuhrpark", "verwaltung", "lohn"]);
    for (const rolle of ["master", "chefin", "teamleiter", "einsatzleiter", "lnb", "kraftstoff", "fuhrpark", "verwaltung", "lohn"]) {
      expect(darfSchreiben("dateien", rolle), `${rolle} ecrivait deja de fait`).toBe(true);
    }
    // Ceux qui VOIENT le dossier sans y ecrire aujourd'hui n'y entrent pas —
    // la Geschaeftsfuehrung peut les ajouter d'un clic, ce qui est le but.
    for (const rolle of ["statistiker", "material", "projektmanager", "unterkunft", "fahrgemeinschaft", "mitarbeiter", null]) {
      expect(darfSchreiben("dateien", rolle), `${String(rolle)} : pas de droit invente`).toBe(false);
    }
    // Reglable comme les quatorze autres, et Q9 protege les trois qui reglent.
    expect(darfSchreiben("dateien", "material", { dateien: ["material"] })).toBe(true);
    // 24.10.2026, ORDRE DE WILFRID (hotfix) : le Teamleiter sort du grise-standard (« rends ce tableau parametrable pour le teamleiter »). `unentziehbar` ne filtre plus `DARF_RECHTE_AENDERN` mais `SCHREIBRECHT_UNENTZIEHBAR` = master + chefin. Clause remplacee 1:1. Le Teamleiter GARDE son ecriture sur `dateien` (la cloture de sa reclamation LN en depend, roles.js l.1190-1196) — ce n est que sa case qui se decoche.
    expect(unentziehbar("dateien")).toEqual(["master", "chefin"]);
    expect(darfSchreiben("dateien", "teamleiter"), "il ecrit toujours").toBe(true);
    expect(schreibRechteFehler("dateien", ["master", "chefin", "teamleiter", "lnb"])).toBe(null);
  });

  it("REPARE · les portes du magasin REFUSENT un profil sans droit — quand l'appelant dit le sien", async () => {
    // 03.09.2026, R21 A1 (defaut ④) — la matrice sans lecteur ne serait qu'une
    // ligne de tableau. Les trois portes d'ecriture de `dateienRepository`
    // consultent le domaine QUAND l'appelant NOMME son profil. Le refus est
    // silencieux et n'ecrit rien — comme les deux refus voisins (n°250 ⑥).
    const key = `${TAG}|0`;
    await dateienRepository.fotoHinzufuegen(key, { fileId: "f9", name: "Bild", von: "Dorian Hellmann" }, "einsatzleiter");
    expect(((await dateienRepository.fotosList())[key] || []).length, "celui qui a le droit depose").toBe(1);
    await dateienRepository.fotoLoeschen(key, "foto-f9", "Sarah Kim", "statistiker");
    expect(((await dateienRepository.fotosList())[key] || []).length, "celui qui ne l'a pas ne retire rien").toBe(1);
    await dateienRepository.fotoHinzufuegen(key, { fileId: "f10", name: "Bild 2", von: "X" }, "nicht-existierendes-profil");
    expect(((await dateienRepository.fotosList())[key] || []).length, "un profil inconnu n'ecrit pas").toBe(1);
    await dateienRepository.statusSetzen("foto:foto-f9", "bearbeitet", "Julia Frank", "material");
    expect((await dateienRepository.statusList())["foto:foto-f9"], "ni le statut").toBe(undefined);
    // Et celui qui l'a passe, par la meme porte.
    await dateienRepository.fotoLoeschen(key, "foto-f9", "Sarah Kim", "einsatzleiter", "Doppelt hochgeladen");
    expect((await dateienRepository.fotosList())[key]).toEqual([]);
  });

  it("les portes du magasin n'opposent AUCUN refus fonde sur le profil — le controle vit ailleurs", async () => {
    const key = `${TAG}|0`;
    // Un profil qui n'existe meme pas passe : la porte ne regarde pas QUI.
    expect(istProfil("nicht-existierendes-profil")).toBe(false);
    await dateienRepository.fotoHinzufuegen(key, { fileId: "f1", name: "Bild", von: "Dorian Hellmann" });
    await dateienRepository.fotoLoeschen(key, "foto-f1", "nicht-existierendes-profil", "", "Falsches Foto");
    expect((await dateienRepository.fotosList())[key], "la photo d'autrui est partie sans un refus").toEqual([]);
    // CE QUI EXISTE, et qui tient : le retrait est NOMME (A13, n°158).
    const log = await sGet(EVENTLOG_KEY, []);
    expect(log.map((e) => e.aktion)).toContain("foto_geloescht");
  });

  it("REPARE · le garde du retrait a l'ecran est un DROIT, plus « une fonction m'a-t-elle ete passee ? »", () => {
    // 03.09.2026, R21 A1 (defaut ④) — REPARE. A 15 h, les quatre suppressions
    // du panneau (photo, LN, Rechnung, Tankbeleg) etaient gardees par
    // `kannSchreiben`, qui valait `typeof updateWeek === "function"` TOUT
    // SEUL : un test de MODE d'affichage, pas un droit. Le Mitarbeiter qui
    // ouvrait le dossier en mode edition retirait la photo d'un autre.
    // La reparation attendait que la matrice sache EXPRIMER la regle : le
    // domaine `dateien` existe (banc ci-dessus), et le garde le lit. Le mode
    // d'affichage reste — les deux conditions sont vraies ensemble.
    // 22.10.2026 (SIM5, X05) — LA LOI DE CETTE CLAUSE NE BOUGE PAS D'UN MOT :
    // le garde est un DROIT, et le mode d'affichage reste — les deux
    // conditions vraies ENSEMBLE. Ce qui change est le droit QU'ON LIT.
    // `darfSchreiben("dateien", drole)` n'avait pas son troisieme argument :
    // il retombait sur la matrice FIGEE quand la porte lit la surcharge
    // VIVANTE, si bien qu'un droit retire dans les Stammdaten laissait l'ecran
    // offrir le retrait. L'ecran demande desormais LA GARDE que la porte
    // pousse (`useSchreibWache`), qui lit la surcharge elle-meme. La clause
    // cite donc la LOI et non plus un litteral : la conjonction est
    // obligatoire (`&& !…`), et le droit lu doit etre la garde du domaine.
    expect(POSTFACH_SRC, "le mode d'affichage ET un droit, ensemble")
      .toMatch(/const kannSchreiben = typeof updateWeek === "function" && !\w+;/);
    expect(POSTFACH_SRC, "…et le droit lu est la garde du domaine « dateien »")
      .toMatch(/const \w+ = useSchreibWache\("dateien", *"\w+"\)/);
    // ET L'ECRAN DIT SON PROFIL AU MAGASIN : la frontiere ecran/reseau est
    // prouvee des DEUX cotes (le refus du repository a son propre banc).
    expect(POSTFACH_SRC).toContain('}, drole);');
    // 04.09.2026, ronde 7 — la garantie est « l'écran NOMME son profil au
    // magasin », pas « l'appel a exactement quatre arguments ». Le 5ᵉ argument
    // `grund` est arrivé avec la corbeille des photos ; on retire donc la
    // parenthèse fermante du littéral au lieu d'attacher la garde à un détail
    // de signature. Rien n'est désarmé : `akteur, drole` reste exigé.
    expect(POSTFACH_SRC).toContain('fotoLoeschen(kasten.key, f.id, akteur, drole');
    // L'onglet, lui, connait un profil : c'est de la que vient le standard.
    expect(POSTFACH_SRC).toContain('rollen: ["einsatzleiter"]');
  });
});

// ------------------------------------------------------------
describe("A9 · ce que l'ecran tient deja, mesure sur sa source (le reste va a la ronde)", () => {
  it("TEST 88 · « retrait avec confirmation » : les quatre retraits DEMANDENT avant d'agir", () => {
    // Le ledger promet le retrait AVEC CONFIRMATION. Les quatre gestes
    // destructeurs du panneau passent par `frage(...)` — aucun ne s'execute
    // sur un simple clic.
    // 04.09.2026, ronde 7 — DEUX FORMES, LA MÊME GARANTIE. Depuis que le
    // retrait d'une photo exige un MOTIF, sa question s'écrit
    // `const a = await frage({ titel: tt(…)` au lieu de `if (!await frage(…`.
    // La promesse mesurée reste exactement la même — aucun geste destructeur ne
    // part sur un simple clic — donc la garde compte les deux formes plutôt que
    // de s'attacher à l'une d'elles. La question de la photo, elle, est
    // vérifiée nommément juste en dessous.
    //
    // 04.09.2026, RONDE DES AUDITS — TROISIÈME FORME, MÊME GARANTIE, ET ELLE
    // EST PLUS FORTE. Règle de Wilfrid du 04.09 (13 h 30) : « avant un acte
    // irréversible ou très important, la boîte demande "Bist du sicher ?" ET
    // DIT que c'est irréversible ». Les trois retraits qui n'avaient que leur
    // titre (audit A2-11, A2-12, A2-13) ont reçu texte, détail et okLabel — la
    // question ne tient donc plus sur une seule ligne et le comptage par
    // `frage({ titel: tt(` ne la voyait plus. Compter des lignes d'un certain
    // FORMAT n'a jamais été la promesse : la promesse est qu'AUCUN des quatre
    // gestes destructeurs ne part sur un simple clic. On la mesure donc
    // directement, geste par geste, en exigeant que la question précède la
    // porte — ce qu'un comptage de formes ne prouvait même pas.
    const GESTE = [
      ["delFoto", "fotoLoeschen"],
      ["delLn", "dateiLoeschen"],
      ["delRechnung", "rechnungRepository.aufheben"],
      ["delTankbeleg", "tankbelegAufheben"],
    ];
    for (const [fn, porte] of GESTE) {
      const i = POSTFACH_SRC.indexOf(`const ${fn} = async`);
      expect(i, `le geste ${fn} existe toujours`).toBeGreaterThan(0);
      const j = POSTFACH_SRC.indexOf("\n  const ", i + 10);
      const corps = POSTFACH_SRC.slice(i, j > 0 ? j : i + 2600);
      const q = corps.indexOf("await frage({");
      const p = corps.indexOf(porte);
      expect(q, `${fn} agit sans rien demander`).toBeGreaterThan(-1);
      expect(p, `${fn} n'appelle plus sa porte ${porte}`).toBeGreaterThan(-1);
      expect(q, `${fn} : la question doit précéder l'acte`).toBeLessThan(p);
    }
    expect(POSTFACH_SRC).toContain('frage({ titel: tt("Dieses Foto wirklich entfernen?")');
  });

  it("le dossier VIDE a un mot pour chaque volet — jamais un panneau blanc", () => {
    for (const w of ["Keine Baustelle vorhanden.", "Keine Einsatztage.", "Noch keine Rechnung zugeordnet.",
      "Keine Tankbelege diesem Kasten zugeordnet.", "Noch keine Fotos.", "Keine besonderen Ereignisse.",
      "Keine Baustelle im Zeitraum", "Keine Treffer"]) {
      expect(POSTFACH_SRC, `l'etat vide « ${w} » est ecrit`).toContain(`tt("${w}")`);
      for (const l of SPRACHEN) expect(I18N[l][w], `${w} / ${l}`).toBeTruthy();
    }
  });

  it("les mots de l'ecran passent par tt() — et la liste des refus aussi", () => {
    expect((POSTFACH_SRC.match(/tt\(/g) || []).length).toBeGreaterThan(100);
    for (const w of ["Keine Datei", "Foto entfernt", "Löschen fehlgeschlagen"]) {
      expect(POSTFACH_SRC).toContain(`tt("${w}")`);
      for (const l of SPRACHEN) expect(I18N[l][w], `${w} / ${l}`).toBeTruthy();
    }
  });
});

// ------------------------------------------------------------
describe("A8 · les six langues", () => {
  it("les cinq etats du cycle de vie sont traduits dans les cinq langues", () => {
    const worte = Object.values(DATEI_STATUS_META).map((m) => m.label);
    expect(worte).toEqual(["Neu", "In Bearbeitung", "Bearbeitet", "Archiviert", "Gelöscht"]);
    for (const w of worte) for (const l of SPRACHEN) expect(I18N[l][w], `${w} / ${l}`).toBeTruthy();
  });

  it("les CINQ motifs de qualite rendus par tt() vivent maintenant dans les cinq langues", () => {
    // 03.09 (15 h 30) : la dette a ete posee par la session, le banc mesure la
    // regle d'aujourd'hui. `DokumentPruefung.jsx` rend `tt(m.text)` (le motif
    // du defaut) et `tt(g.grund)` (le motif du rapprochement) : ces chaines
    // VIENNENT de qualitaet.js, mon module. Ce banc les mesurait le matin
    // comme absentes des cinq langues ; elles y sont. La liste RESTE, avec la
    // dette a zero : une chaine NEUVE de qualitaet.js sans traduction fera
    // rougir le banc le jour meme.
    const gerendert = [
      "die Datei lässt sich nicht lesen",              // qualitaet.js — unlesbar
      "zu wenige Seiten",                              // qualitaet.js — unvollstaendig
      "auf dem Dokument ist keine Unterschrift zu finden",
      "gleicher Lieferant und gleiche Belegnummer",    // dubletten — niveau ②
      "gleicher Lieferant, gleicher Betrag, gleicher Tag", // dubletten — niveau ③
    ];
    // Elles sont bien PRODUITES par les portes reelles, pas supposees.
    expect(qualitaet({ lesbar: false }).maengel[0].text).toBe(gerendert[0]);
    expect(qualitaet({ lesbar: true, seiten: 0 }).maengel[0].text).toBe(gerendert[1]);
    expect(qualitaet({ unterschriftNoetig: true, unterschriftGefunden: false }).maengel[0].text).toBe(gerendert[2]);
    const fehlend = gerendert.filter((w) => SPRACHEN.some((l) => !I18N[l][w]));
    expect(fehlend, "une chaine de qualitaet.js est retombee en allemand nu").toEqual([]);
    // Et un vrai texte : ni vide, ni l'allemand recopie.
    for (const w of gerendert)
      for (const l of SPRACHEN) {
        expect(String(I18N[l][w]).trim(), `${w} / ${l} : entree vide`).not.toBe("");
        expect(I18N[l][w], `${w} / ${l} : l'allemand recopie`).not.toBe(w);
      }
    // Le voisin l'etait deja : ce n'est pas une regle « on ne traduit pas ».
    for (const l of SPRACHEN) expect(I18N[l]["gleicher Name, gleiche Zuordnung, gleicher Tag"]).toBeTruthy();
  });

  it("DEFAUT · trois motifs de qualite sont TEMPLATES : tt() ne pourra jamais les traduire", () => {
    // DETTE RESTANTE, et elle n'est PAS un oubli de dictionnaire.
    // « 1 von 3 Seiten », « um 90° gedreht », « Texterkennung nur 50 % sicher »
    // sont construites par INTERPOLATION dans qualitaet.js (l.170, l.179,
    // l.181) : la clef change a chaque document, donc aucune entree de
    // i18n.auto.js ne peut y correspondre — c'est pourquoi la session n'a pas
    // pu les poser le 03.09 (15 h 30). Ce n'est pas un oubli de traduction,
    // c'est une FORME qui interdit la traduction. La reparation est une
    // refonte de la sortie (une clef fixe passee a tt() + ses valeurs a part) —
    // elle change le contrat rendu a `DokumentPruefung.jsx` (R22) : posee en
    // « offen », pas faite au passage.
    expect(qualitaet({ lesbar: true, seiten: 1, seitenErwartet: 3 }).maengel[0].text).toBe("1 von 3 Seiten");
    expect(qualitaet({ drehung: 90 }).maengel[0].text).toBe("um 90° gedreht");
    expect(qualitaet({ ocrSicherheit: 0.5 }).maengel[0].text)
      .toBe("Texterkennung nur 50 % sicher — Werte von Hand prüfen");
    // Et la preuve que c'est bien la FORME qui bloque : les trois phrases
    // assemblees n'ont, par construction, aucune entree.
    for (const w of ["1 von 3 Seiten", "um 90° gedreht",
      "Texterkennung nur 50 % sicher — Werte von Hand prüfen"])
      expect(SPRACHEN.filter((l) => I18N[l][w]), `« ${w} » : une clef interpolee`).toEqual([]);

    // LA SECONDE DETTE, LITTERALE CELLE-LA, EST SOLDEE. Les mots COURTS de
    // MANGEL_WORT existent comme litteraux dans qualitaet.js (l.140-142) et
    // sont rendus a l'ecran par `tt(z.wort)` ; quatre d'entre eux (« unlesbar »,
    // « Seite fehlt », « Texterkennung unsicher », « gedreht ») n'avaient recu
    // aucune traduction a 15 h. 03.09 (16 h) : la session les a posees dans les
    // cinq langues ; le banc mesure la regle d'aujourd'hui — les six mots
    // courts sont traduits, la dette est vide et ne peut plus grandir en silence.
    const kurz = Object.values(MANGEL_WORT);
    const ok = kurz.filter((w) => SPRACHEN.every((l) => I18N[l][w]));
    const schuld = kurz.filter((w) => SPRACHEN.some((l) => !I18N[l][w]));
    expect(ok.sort(), "les six mots courts sont traduits").toEqual(kurz.slice().sort());
    expect(schuld, "AUCUN mot court ne reste en dette").toEqual([]);
    for (const w of kurz) for (const l of SPRACHEN) expect(I18N[l][w], `${w} / ${l}`).not.toBe(w);
  });

  it("les noms de DOSSIER ne se traduisent pas — ce sont des noms de chantier (la regle dite)", () => {
    // « Kaiserslautern Hbf », « T12-B » : un nom de chantier est une donnee
    // saisie, pas une chaine d'interface. Le module la rend telle quelle et ne
    // la passe JAMAIS a tt() — un chantier traduit serait un chantier
    // introuvable au telephone.
    const weeks = [mkWeek3()];
    expect(postfachBaustellen(weeks).map((b) => b.title))
      .toEqual(["Berlin Ost", "Kaiserslautern Hbf", "Mannheim Rbf"]);
    // Le REPLI, lui, est une chaine d'interface allemande assumee.
    const b = emptyBlock();
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00" };
    expect(postfachBaustellen([{ tag: TAG, monday: MONDAY, blocks: [b] }])[0].title).toBe("Baustelle 1");
  });

  it("les cinq etats du §12.2 sont traduits dans les cinq langues, « Vorhanden » compris", () => {
    // 03.09 (15 h 30) : quatre traduits, « Vorhanden » (litteral de qualitaet.js
    // l.201, rendu par `tt(z.wort)` dans DokumentPruefung.jsx l.237) restait en
    // dette. 03.09 (16 h) : la session l'a pose dans les cinq langues ; le banc
    // mesure la regle d'aujourd'hui — aucun trou, et il ne peut pas en naitre
    // un sans que ce banc rougisse.
    const fehlend = Object.values(ZUSTAND_WORT).filter((w) => SPRACHEN.some((l) => !I18N[l][w]));
    expect(fehlend, "aucun etat du §12.2 sans traduction").toEqual([]);
    for (const w of Object.values(ZUSTAND_WORT))
      for (const l of SPRACHEN) expect(I18N[l][w], `${w} / ${l}`).toBeTruthy();
  });
});

// ------------------------------------------------------------
describe("A10 · orphelins et cascades", () => {
  it("la Baustelle supprimee emporte SON Postfach, et les voisins gardent le leur", async () => {
    const weeks = [mkWeek3()];
    await sSet(BAUSTELLENFOTOS_KEY, {
      [`${TAG}|0`]: [{ id: "foto-a", fileId: "a", name: "Kaiserslautern" }],
      [`${TAG}|1`]: [{ id: "foto-b", fileId: "b", name: "Mannheim" }],
      [`${TAG}|2`]: [{ id: "foto-c", fileId: "c", name: "Berlin" }],
    });
    const plan = baustellenLoeschplan(weeks, { weekTag: TAG, bi: 0 });
    await baustelleSidecarsLoeschen(plan, { wer: "Sarah Kim", grund: "Baustelle geloescht" });
    const nach = await sGet(BAUSTELLENFOTOS_KEY, {});
    expect(nach[`${TAG}|0`].map((f) => f.name), "les cases suivantes ont GLISSE d'un cran").toEqual(["Mannheim"]);
    expect(nach[`${TAG}|1`].map((f) => f.name)).toEqual(["Berlin"]);
    expect(nach[`${TAG}|2`], "et la derniere case n'existe plus").toBe(undefined);
    // La clef du dossier est une PLACE : sans cette reindexation, les photos de
    // Mannheim s'afficheraient dans le dossier de Berlin.
    const restWeeks = [{ ...weeks[0], blocks: [weeks[0].blocks[1], weeks[0].blocks[2]] }];
    expect(baustelleAusKey(restWeeks, `${TAG}|0`).title).toBe("Mannheim Rbf");
  });

  it("REPARE · la cascade ARCHIVE la piece du chantier supprime, elle ne la detruit plus — et le TRACE", async () => {
    // 03.09.2026, R21 A10 (defaut ③) — REPARE. A 15 h, la cascade mettait
    // bien `file:<id>` a null pour les fichiers du chantier supprime, mais ne
    // touchait JAMAIS `state:fileindex` : les lignes restaient — « ligne sans
    // fichier », l'autre moitie de l'invariant §IV. Elles partaient a chaque
    // Backup et faisaient echouer la restauration, qui ne passe QUE par
    // l'index (lib/backup.js l.189). LA DECISION D'ALORS (recommandation R21,
    // TEST 98) : les lignes partent AVEC leurs binaires, et le nombre retire
    // est trace.
    //
    // 05.09.2026 — CE BANC SE RESSERRE, IL NE SE DESARME PAS. La decision de
    // Wilfrid du 05.09 (16 h) sur S77 (« Wenn eine Baustelle verschwindet »)
    // tranche la question que ce banc-ci ne posait pas : « les pieces d'un
    // chantier supprime passent `archiviert` au Datencenter ». Le tableau
    // d'impact du scenario l'ecrit deux fois — « 8 pieces lisibles, NON
    // DETRUITES » (Postfach) et « 8 entrees, statut `archiviert`, ORIGINAUX
    // INTACTS » (Datencenter) — et range « les pieces classees disparaissent
    // avec le chantier » parmi ses signatures d'echec.
    // Une photo de terrain n'est donc plus un binaire qu'on emporte : c'est
    // une PIECE, et elle est archivee. L'invariant §IV, lui, n'a pas bouge
    // d'un pouce — il est simplement tenu par l'AUTRE cote : la ligne reste
    // parce que le fichier reste, et l'archive est son lecteur.
    // Ce que le banc mesure maintenant, plus etroitement qu'avant : ① rien
    // n'est detruit, ② les compteurs disent ZERO destruction et UNE archive,
    // ③ l'invariant tient dans les deux sens, ④ le voisin ne bouge pas.
    const weeks = [mkWeek3()];
    await saveFile("a", { name: "a.jpg", type: "image/jpeg", data: "data:x,a" });
    await saveFile("b", { name: "b.jpg", type: "image/jpeg", data: "data:x,b" });
    await sSet(BAUSTELLENFOTOS_KEY, {
      [`${TAG}|0`]: [{ id: "foto-a", fileId: "a", name: "Kaiserslautern" }],
      [`${TAG}|1`]: [{ id: "foto-b", fileId: "b", name: "Mannheim" }],
    });
    const plan = baustellenLoeschplan(weeks, { weekTag: TAG, bi: 0 });
    const audit = await baustelleSidecarsLoeschen(plan, { wer: "Sarah Kim" });
    const idx = await sGet(FILEINDEX_KEY, []);
    expect(idx.slice().sort(), "les deux lignes tiennent : rien n'a ete detruit").toEqual(["a", "b"]);
    expect((await sGet("file:a", null)).data, "l'ORIGINAL de la piece archivee est intact").toBeTruthy();
    expect((await sGet("file:b", null)).data, "le voisin ne glisse pas").toBeTruthy();
    // TRACE : l'acte se compte, il ne se devine pas — et il compte
    // desormais les DEUX nombres, ce qui est parti et ce qui est reste.
    expect(audit.dateien, "aucun binaire retire").toBe(0);
    expect(audit.indexzeilen, "aucune ligne d'index retiree").toBe(0);
    expect(audit.archiviert, "une piece archivee").toBe(1);
    const spur = (await sGet(EVENTLOG_KEY, [])).find((e) => e && e.aktion === "baustelle_geloescht");
    expect(spur.details.indexzeilen, "et le Verlauf le dit").toBe(0);
    expect(spur.details.archiviert, "…des deux cotes").toBe(1);
    // ORIGINE LISIBLE : la piece dit de QUEL chantier disparu elle vient, et
    // par quelle porte elle etait entree.
    const archiv = await dateienRepository.archivList();
    expect(archiv["foto:foto-a"].entfalleneBaustelle).toBe("Kaiserslautern Hbf");
    expect(archiv["foto:foto-a"].herkunft).toEqual({ view: "postfach", key: `${TAG}|0` });
    expect(archiv["foto:foto-a"].dokId, "et elle ne prend pas la place d'une piece vivante")
      .toBe("entfallen:foto:foto-a");
    // L'INVARIANT DU LIEU TIENT DES DEUX COTES : plus d'orphelin, plus de
    // ligne sans fichier. L'ARCHIVE EST UN LECTEUR — c'est elle qui reclame
    // le fichier de la piece que le Postfach ne porte plus.
    const nochGelesen = [...Object.values(await sGet(BAUSTELLENFOTOS_KEY, {})).flat().map((f) => f.fileId),
      ...Object.values(archiv).map((x) => x.dateiId)];
    expect(verwaisteDateien(idx, nochGelesen).verwaist, "aucun orphelin derriere la cascade").toEqual([]);
    expect(fileindexAbgleich(idx, ["a", "b"]).stimmt, "l'index et les fichiers reels d'accord").toBe(true);
  });

  // 03.09.2026 (soir, K-1727) — CE TEST DISAIT L'INVERSE, ET IL AVAIT RAISON
  // CE MATIN. Il constatait que l'overlay de suivi SURVIVAIT a la cascade
  // (« la clef de l'overlay est un dateiId, PAS une clef tag|bi »). Le konstat
  // K-1727 a nomme ce fait comme un defaut, et la cascade a ete reparee depuis
  // (lib/baustelleCascade.js : collectRefIds ramasse desormais les
  // IDENTIFIANTS des objets retires, pas seulement leurs binaires). Le
  // constat d'hier est donc devenu faux : on le retourne ici, sur le MEME
  // geste et la MEME porte reelle, plutot que de le laisser figer un defaut
  // repare. Preuve jumelle : messung-k1727-dateien-status-non-cascade.test.js.
  it("le statut de suivi d'un fichier disparu part AVEC lui (l'overlay est cascade — K-1727)", async () => {
    const weeks = [mkWeek3()];
    await sSet(BAUSTELLENFOTOS_KEY, { [`${TAG}|0`]: [{ id: "foto-a", fileId: "a" }] });
    await dateienRepository.statusSetzen("foto:foto-a", "bearbeitet", "Julia Frank");
    const plan = baustellenLoeschplan(weeks, { weekTag: TAG, bi: 0 });
    await baustelleSidecarsLoeschen(plan, { wer: "Sarah Kim" });
    const overlay = await sGet(DATEIEN_STATUS_KEY, {});
    // K-1727 repare : la cascade retire l'overlay par l'ID de la photo, pas
    // par une clef `tag|bi` qu'il n'a jamais portee. Plus de ligne de suivi
    // sans piece — le magasin ne grossit plus sans fin.
    expect(overlay["foto:foto-a"]).toBeUndefined();
  });
});

// ------------------------------------------------------------
describe("TRANSVERSAL · concurrence", () => {
  it("deux depots SIMULTANES dans le meme dossier : les deux survivent", async () => {
    const key = `${TAG}|0`;
    await Promise.all([
      dateienRepository.fotoHinzufuegen(key, { fileId: "p1", name: "Gleis vorher", von: "Dorian Hellmann" }),
      dateienRepository.fotoHinzufuegen(key, { fileId: "p2", name: "Gleis nachher", von: "Timon Neuber" }),
    ]);
    const liste = (await dateienRepository.fotosList())[key];
    expect(liste.map((f) => f.fileId).sort(), "aucun des deux n'ecrase l'autre").toEqual(["p1", "p2"]);
  });

  it("cinq depots lances ensemble : cinq entrees (la file du repository, 25.07)", async () => {
    const key = `${TAG}|0`;
    await Promise.all(Array.from({ length: 5 }, (_, i) =>
      dateienRepository.fotoHinzufuegen(key, { fileId: "q" + i, name: "Bild " + i, von: "A" })));
    expect((await dateienRepository.fotosList())[key]).toHaveLength(5);
  });

  it("un CLASSEMENT pendant une SUPPRESSION : les deux gestes tiennent, et chacun a sa trace", async () => {
    const key = `${TAG}|0`;
    await dateienRepository.fotoHinzufuegen(key, { fileId: "x1", name: "Bild 1", von: "A" });
    await dateienRepository.fotoHinzufuegen(key, { fileId: "x2", name: "Bild 2", von: "A" });
    await Promise.all([
      dateienRepository.fotoLoeschen(key, "foto-x1", "Sarah Kim", "", "Falsch einsortiert"),
      dateienRepository.statusSetzen("foto:foto-x2", "bearbeitet", "Julia Frank"),
    ]);
    expect((await dateienRepository.fotosList())[key].map((f) => f.fileId)).toEqual(["x2"]);
    expect((await dateienRepository.statusList())["foto:foto-x2"].status).toBe("bearbeitet");
    const aktionen = (await sGet(EVENTLOG_KEY, [])).map((e) => e.aktion).sort();
    expect(aktionen).toEqual(["datei_status_bearbeitet", "foto_geloescht", "foto_hinzugefuegt", "foto_hinzugefuegt"]);
  });

  it("deux retraits simultanes de LA MEME photo : un seul retire, le second ne casse rien", async () => {
    const key = `${TAG}|0`;
    await dateienRepository.fotoHinzufuegen(key, { fileId: "y1", name: "Bild", von: "A" });
    await Promise.all([
      dateienRepository.fotoLoeschen(key, "foto-y1", "Sarah Kim", "", "Unscharf"),
      dateienRepository.fotoLoeschen(key, "foto-y1", "Julia Frank", "", "Unscharf"),
    ]);
    expect((await dateienRepository.fotosList())[key]).toEqual([]);
    const weg = (await sGet(EVENTLOG_KEY, [])).filter((e) => e.aktion === "foto_geloescht");
    expect(weg, "une photo retiree une fois se raconte une fois").toHaveLength(1);
    expect(weg[0].akteur).toBe("Sarah Kim");
  });
});

// ------------------------------------------------------------
describe("TRANSVERSAL · les frontieres nommees, prouvees des deux cotes", () => {
  it("R11 (photos de materiel) et R24 (la camera) n'ecrivent PAS dans le magasin du Postfach", async () => {
    // La photo d'une Rueckgabe de materiel vit chez R11 (`state:material`),
    // celle d'un chantier ici. Les deux magasins ne se touchent pas : le
    // Postfach n'a qu'UNE clef, et elle est ecrite en toutes lettres.
    const src = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(src).toContain('export const BAUSTELLENFOTOS_KEY = "state:baustellenfotos"');
    await dateienRepository.fotoHinzufuegen(`${TAG}|0`, { fileId: "f", name: "Bild", von: "A" });
    // 12.10.2026 · n°484 : `state:eventlog_stand` est le total de la fenetre
    // vive, ecrit par `logEreignis` avec la trace et par personne d'autre
    // (lib/verlauf.js). Ce que ce cas garde est la FRONTIERE : hors le
    // journal, ce territoire n'ecrit qu'une seule clef, et c'est elle. On
    // laisse donc la famille du journal dehors en la nommant, plutot que
    // d'allonger la liste a chaque membre qu'elle gagne.
    expect(Object.keys(MEM).filter((k) => k.startsWith("state:"))
      .filter((k) => !k.startsWith("state:eventlog")).sort())
      .toEqual(["state:baustellenfotos"]);
    expect(Object.keys(MEM).filter((k) => k.startsWith("state:eventlog")).sort(),
      "et du journal, la trace et son compteur — rien de plus")
      .toEqual(["state:eventlog", "state:eventlog_stand"]);
  });

  it("R24 (la camera) : le module ne RECLAME jamais une photo — il accueille celle qu'on lui donne", () => {
    // Etalon n°250 : « l'application reclamait une photo qu'aucun ecran ne
    // pouvait donner ». Cote R21, la porte est PASSIVE : sans binaire, elle
    // refuse en silence et n'ecrit rien ; elle n'exige jamais un appareil.
    const src = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(src).toContain("if (!baustelleKey || !foto || !foto.fileId) return;");
    expect(src).not.toMatch(/getUserMedia|capture=/);
  });

  it("R12 (les protocoles) et R2 (les LN de la box) : le dossier les LIT, il ne les ecrit pas", () => {
    const src = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
    expect(src, "le module ne fait que LIRE les sources existantes").toContain("ce module ne fait que LIRE les sources existantes");
    // Aucune ecriture vers les magasins voisins depuis la logique du lieu.
    expect(src).not.toContain("sSet(");
  });
});
