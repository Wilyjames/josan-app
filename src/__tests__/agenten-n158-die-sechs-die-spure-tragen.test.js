// ============================================================
//  03.09.2026 — LES SIX QUE L'ON DISAIT « FAUX POSITIFS ».
//
//  CE QUI L'A FAIT NAITRE. le propriétaire, 03.09 : « revois les faux positifs : tout
//  ce qui a ete mis en faux positif doit etre REJOUE et RE-EVALUE ». La liste
//  BEKANNT du banc n°158 (src/__tests__/n158-kein-akt-ohne-spur.test.js,
//  clause ⑦) porte six noms declares faux positifs du detecteur, avec pour
//  seule preuve un commentaire — « tracee(s) via le helper spure ou a la porte
//  du depot, verifie par l'agent du module ». Un verdict rendu en LISANT le
//  code n'est pas un verdict : il dit ce que la source a l'air de faire, pas
//  ce que l'application fait.
//
//    antraege.tauschUmsetzen · fuhrpark.panneStatusSetzen
//    koordination.berichtLoeschen · ln.entfernen
//    lohn.konfigSetzen · notation.stellungnahmeLoeschen
//
//  CE QUE CE BANC FAIT. Il n'ouvre AUCUN fichier source. Pour chacune des six
//  methodes il monte l'etat par les PORTES REELLES de l'app (les facades
//  exportees des repositories, sur le magasin en memoire — le meme code qu'en
//  production, cf. l'en-tete de modules/ln/repository.js : « le banc de
//  recette exerce EXACTEMENT le code de prod »), appelle la methode, puis
//  relit le journal universel par son LECTEUR (`verlaufListe`, celui de
//  l'ecran Verlauf) et cherche la ligne : domaine, action, reference.
//
//  Deux issues, jamais une troisieme :
//   · la ligne est la  → la methode est bien tracee, le mot « faux positif »
//     etait juste, et ce banc reste comme GARDE-FOU : elle ne peut plus
//     redevenir muette sans qu'un test rougisse ;
//   · la ligne manque → c'est un DEFAUT, il se repare dans le meme tick.
//
//  RESULTAT DU REJEU (03.09.2026, 14 lignes vertes). Les SIX portent bien leur
//  trace, relue par le lecteur d'ecran : antraege.tausch_umgesetzt ·
//  fuhrpark.panne_status_gesetzt (avec le MONTANT, Q7) ·
//  koordination.bericht_geloescht · ln.ln_entfernt (avec son fichier, n°129) ·
//  lohn.lohn_konfig_geaendert · notation.stellungnahme_geloescht. Le mot
//  « faux positif » tient donc pour les six — mais il tient DESORMAIS parce
//  qu'on a EXECUTE, plus parce qu'on a lu. Et ce banc devient leur garde-fou :
//  aucune des six ne peut redevenir muette sans le faire rougir.
//  UNE mesure de plus, hors du verdict et non tranchee ici : par la porte de
//  l'ecran, lohn.konfigSetzen signe du nom du SERVICE (« Lohnbüro ») et non de
//  la personne de la session — voir ⑤b, la question part en `offen`.
//
//  POURQUOI LE DETECTEUR SE TROMPE VRAIMENT. Il lit le corps textuel d'une
//  methode `async nom(` du backend `kv` et cherche `logEreignis`. Trois formes
//  legitimes lui echappent, et les six s'y rangent :
//   (a) le helper `spure(...)` du module, qui appelle `logEreignis` a sa place
//       (antraege, fuhrpark, koordination, ln, notation) ;
//   (b) la trace posee A LA PORTE, dans la facade, pas dans le `kv`
//       (lohn.konfigSetzen : le `kv` ecrit, la facade journalise) ;
//   (c) la derniere methode d'un fichier, dont le corps avale la queue du
//       fichier (le detecteur de ⑦ reste volontairement large — il n'INTERDIT
//       que d'ajouter).
//  Aucune de ces trois n'est une excuse acceptee sur parole ici : c'est
//  l'EXECUTION qui tranche, ligne par ligne.
//
//  Aucun reseau : magasin en memoire (MEM/DEMO de lib/storage.js).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
// Les VRAIS voisins, non mockes : le journal universel et son lecteur d'ecran.
import { setVerlaufAkteur, verlaufListe, EVENTLOG_KEY } from "../lib/verlauf.js";
// Les PORTES REELLES — les facades exportees, celles que les ecrans appellent.
import { sonstigeAntraegeRepository } from "../modules/antraege/repository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { koordinationRepository } from "../modules/koordination/repository.js";
import { lnRepository } from "../modules/ln/repository.js";
// Le CONTROLE du Nachweis vit dans le depot du LN-Management : c'est lui qui
// pose l'etat « geprueft » que `entfernen` doit refuser de retirer.
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { lohnRepository } from "../modules/lohn/repository.js";
import { notationRepository } from "../modules/notation/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);                       // KV en memoire — I/O seulement
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

/** La forme canonique du cahier §1, appliquee a une ligne relue par l'ECRAN.
 *  `refPasst` recoit le `ref` tel qu'il est ecrit — chaine ou objet (le module
 *  antraege ancre par `{antragId, typ, name}` ; `bezugText` de VerlaufView sait
 *  lire les deux). */
function ligneGeprueft(alle, { domaene, aktion, refPasst }) {
  const kandidaten = alle.filter((e) => e.domaene === domaene && e.aktion === aktion);
  const e = kandidaten.find((x) => refPasst(x.ref));
  expect(e, `AUCUNE ligne « ${domaene} · ${aktion} » avec la bonne reference —`
    + ` le journal ne porte que : ${JSON.stringify(kandidaten.map((k) => k.aktion))}`).toBeTruthy();
  expect(e.ts, "sans horodatage").toMatch(/^\d{4}-\d{2}-\d{2}T/);
  expect(e.akteur, "sans auteur (n°159 : une personne, jamais un role)").toBeTruthy();
  expect(e.ref, "sans reference d'objet").toBeTruthy();
  return e;
}

/** Le journal est bien la cle unique que l'ecran lit — pas un tiroir a part. */
function journalUniversell() {
  expect(MEM[EVENTLOG_KEY], "le journal universel n'a pas ete touche").toBeTruthy();
}

describe("n°158 · REJEU — les six « faux positifs » passes par la porte reelle", () => {
  // ------------------------------------------------------------
  //  1) antraege.tauschUmsetzen — l'echange ecrit dans le plan.
  //     Portes essayees : antragStellen → tauschKollegeAntwort →
  //     antragBearbeiten(genehmigt) → tauschUmsetzen. C'est le SEUL chemin :
  //     `tauschUmsetzbarFehler` (timeline.js) refuse tout autre etat.
  // ------------------------------------------------------------
  it("① antraege.tauschUmsetzen laisse « tausch_umgesetzt » dans le Verlauf", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      typ: "tausch", name: "Sakra Eins", mitarbeiterId: "ma-1",
      zielMitarbeiterId: "ma-2", grund: "Arzttermin",
      schichtRef: { weekTag: "2026-W36", block: 0, tag: 1, label: "Dienstag · BAU-REJEU" },
    });
    expect(a.status, "le Tausch nomme un collegue : il commence chez LUI").toBe("kollege");
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: a.id, mitarbeiterId: "ma-2", antwort: "ja" });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "Dispo Anna" });

    const neu = await sonstigeAntraegeRepository.tauschUmsetzen({
      id: a.id, umgesetztVon: "Dispo Anna" });
    expect(neu.status, "l'etat metier n'a pas bouge — le rejeu ne prouverait rien").toBe("umgesetzt");

    const e = ligneGeprueft(await verlaufListe("antraege"), {
      domaene: "antraege", aktion: "tausch_umgesetzt",
      refPasst: (r) => r && r.antragId === a.id,
    });
    // Le pas est nomme des DEUX cotes : genehmigt → umgesetzt (cahier §1,
    // « ancien et nouveau statut »).
    expect(e.vorher).toBe("genehmigt");
    expect(e.nachher).toBe("umgesetzt");
    expect(e.ref.typ).toBe("tausch");
    journalUniversell();
  });

  it("①b la porte de l'ECRAN passe un ROLE (drole) — le journal nomme quand meme une PERSONNE", async () => {
    // SonstigeAntraegeBereich.jsx l.44 : `sa.tauschUmsetzen({ id, umgesetztVon:
    // drole, ... })`. Ce que l'app envoie n'est donc pas un nom mais la CLE du
    // profil. Sans la garde du n°159, le journal ecrirait « einsatzleiter »
    // dans la colonne « qui » — le defaut que le n°159 a mesure 100 fois.
    // 06.09.2026 · decision 37 (S29) — le depot exige Grund ET Schicht : la
    // case nommee etait la, le motif manquait. Le temoin le nomme, comme ①.
    const a = await sonstigeAntraegeRepository.antragStellen({
      typ: "tausch", name: "Sakra Vier", mitarbeiterId: "ma-5", grund: "Arzttermin",
      zielMitarbeiterId: "ma-6", schichtRef: { weekTag: "2026-W38", block: 0, tag: 3 } });
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: a.id, mitarbeiterId: "ma-6", antwort: "ja" });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "einsatzleiter" });
    await sonstigeAntraegeRepository.tauschUmsetzen({ id: a.id, umgesetztVon: "einsatzleiter" });

    const e = ligneGeprueft(await verlaufListe("antraege"), {
      domaene: "antraege", aktion: "tausch_umgesetzt",
      refPasst: (r) => r && r.antragId === a.id,
    });
    expect(e.akteur, "un role a repris la place de quelqu'un").toBe("le propriétaire");
    expect(e.rolle).toBe("Administrator");
  });

  it("①c tauschUmsetzen dont l'ECRITURE AU PLAN echoue n'ecrit AUCUNE ligne", async () => {
    // « Si le plan refuse, l'Antrag reste genehmigt et le travail reste a
    // faire » (SonstigeAntraegeBereich.jsx l.37). Le miroir de la doctrine
    // n°158 : un journal qui annonce un echange non fait est PIRE que le
    // silence — il envoie chercher un travail deja fait qui ne l'est pas.
    // 06.09.2026 · decision 37 (S29) — le depot exige Grund ET Schicht : la
    // case nommee etait la, le motif manquait. Le temoin le nomme, comme ①.
    const a = await sonstigeAntraegeRepository.antragStellen({
      typ: "tausch", name: "Sakra Fuenf", mitarbeiterId: "ma-7", grund: "Arzttermin",
      zielMitarbeiterId: "ma-8", schichtRef: { weekTag: "2026-W39", block: 0, tag: 4 } });
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: a.id, mitarbeiterId: "ma-8", antwort: "ja" });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "einsatzleiter" });
    const vorher = (await verlaufListe()).length;

    await expect(sonstigeAntraegeRepository.tauschUmsetzen({
      id: a.id, umgesetztVon: "einsatzleiter",
      anwenden: async () => { throw new Error("Plan verweigert"); },
    })).rejects.toThrow("Plan verweigert");

    expect((await verlaufListe()).length,
      "le journal annonce un echange que le plan a refuse").toBe(vorher);
    const U = await sonstigeAntraegeRepository.uebersicht();
    expect(U.antraege.find((x) => x.id === a.id).status,
      "l'Antrag est marque fait alors qu'il ne l'est pas").toBe("genehmigt");
  });

  // ------------------------------------------------------------
  //  2) fuhrpark.panneStatusSetzen — DEUX decisions d'argent (Q7) : le
  //     chiffrage, puis la remontee a la direction. Portes essayees :
  //     ereignisSpeichern (typ panne) → panneStatusSetzen.
  // ------------------------------------------------------------
  it("② fuhrpark.panneStatusSetzen trace « panne_status_gesetzt » AVEC le montant", async () => {
    const ev = await fuhrparkRepository.ereignisSpeichern({
      fahrzeugId: "fz-rejeu", typ: "panne", datum: "2026-09-01",
      beschreibung: "Kupplung defekt", kosten: "" });

    // Etape 1 — le chiffrage. Le garde-fou du n°34 exige un vrai nombre : on
    // le donne, sinon la porte se ferme et rien ne se jouerait.
    await fuhrparkRepository.panneStatusSetzen(ev.id, { panneStatus: "geschaetzt", kosten: 1200 });
    const e1 = ligneGeprueft(await verlaufListe("fuhrpark"), {
      domaene: "fuhrpark", aktion: "panne_status_gesetzt",
      refPasst: (r) => r === ev.id,
    });
    // Q7 : une decision d'argent se trace AVEC son montant, des deux cotes.
    // Le millier n'est PAS separe : `euro()` (lib/format.js l.123) est un
    // formateur a la main — `toFixed(2).replace(".", ",")`. On mesure ce que
    // l'app ecrit vraiment, pas ce qu'on aimerait qu'elle ecrive (l'ecart avec
    // le « 3.828,70 € » cite au n°90 est nomme dans le rapport, hors propriete).
    expect(e1.nachher, "le chiffre que la direction lira n'est pas dans la trace")
      .toMatch(/1\.?200,00\s?€/);
    expect(e1.details.statusNachher).toBe("geschaetzt");

    // Etape 2 — la remontee a la Leitung : l'etape d'ou l'on vient est nommee.
    await fuhrparkRepository.panneStatusSetzen(ev.id, { panneStatus: "an_leitung" });
    const lignes = (await verlaufListe("fuhrpark"))
      .filter((x) => x.aktion === "panne_status_gesetzt" && x.ref === ev.id);
    expect(lignes.length, "deux decisions, une seule ligne").toBe(2);
    expect(lignes[0].details.statusVorher).toBe("geschaetzt");
    expect(lignes[0].details.statusNachher).toBe("an_leitung");
    expect(lignes[0].vorher, "l'ancien chiffre ne survit pas au passage").toMatch(/1\.?200,00\s?€/);
    journalUniversell();
  });

  // ------------------------------------------------------------
  //  3) koordination.berichtLoeschen — un rapport de semaine emporte ses
  //     Kennzahlen ; sans trace la serie statistique a un trou.
  // ------------------------------------------------------------
  it("③ koordination.berichtLoeschen laisse « bericht_geloescht » et nomme le rapport", async () => {
    const b = await koordinationRepository.berichtSpeichern({
      abteilung: "statistiker", titel: "KW36 · Rejeu", periode: "woche",
      datum: "2026-09-01", autor: "Statistiker Paul",
      kennzahlen: { stunden: 412, kosten: 18400 } });

    await koordinationRepository.berichtLoeschen(b.id, "Bericht doppelt abgelegt");
    expect((await koordinationRepository.uebersicht()).berichte.find((x) => x.id === b.id),
      "le rapport est encore la — le rejeu ne prouverait rien").toBeFalsy();

    const e = ligneGeprueft(await verlaufListe("koordination"), {
      domaene: "koordination", aktion: "bericht_geloescht",
      refPasst: (r) => r === b.id,
    });
    expect(e.vorher, "le titre disparu n'est nomme nulle part").toBe("KW36 · Rejeu");
    expect(e.nachher).toBe(null);
    expect(e.details.periode).toBe("woche");
    journalUniversell();
  });

  it("③b la porte de l'ECRAN ne pose PAS d'autor — la personne vient de la session", async () => {
    // TodoEcke.jsx l.52 : `ko.berichtSpeichern({ abteilung: drole, titel, text,
    // periode })` — aucun `autor`. `berichtLoeschen` trace `akteur: b.autor ||
    // null` : si le repli etait un service, la colonne « qui » serait perdue
    // pour TOUS les rapports deposes par l'ecran, c'est-a-dire tous.
    const b = await koordinationRepository.berichtSpeichern({
      abteilung: "einsatzleiter", titel: "KW38 · sans autor", periode: "woche" });
    expect(b.autor, "l'ecran ne nomme aucun auteur — le rejeu doit partir de la").toBe(null);
    await koordinationRepository.berichtLoeschen(b.id, "Bericht doppelt abgelegt");
    const e = ligneGeprueft(await verlaufListe("koordination"), {
      domaene: "koordination", aktion: "bericht_geloescht",
      refPasst: (r) => r === b.id,
    });
    expect(e.akteur).toBe("le propriétaire");
    expect(e.rolle).toBe("Administrator");
  });

  it("③c berichtLoeschen sur un id INCONNU se tait sur l'objet, mais pas sur le geste", async () => {
    // Le geste a bien eu lieu (l'ecran a clique) et il n'a rien trouve. Le
    // journal doit le dire — `{ unbekannt: true } ` — sinon un clic sur un
    // rapport deja parti ne laisse rien du tout et l'on cherche un coupable.
    await koordinationRepository.berichtLoeschen("bericht-fantome", "Bericht doppelt abgelegt");
    const e = ligneGeprueft(await verlaufListe("koordination"), {
      domaene: "koordination", aktion: "bericht_geloescht",
      refPasst: (r) => r === "bericht-fantome",
    });
    expect(e.details).toEqual({ unbekannt: true });
  });

  // ------------------------------------------------------------
  //  4) ln.entfernen — retirer un Leistungsnachweis, c'est retirer la preuve
  //     d'une journee de travail. Portes essayees : einreichen → entfernen.
  //     Le refus (`verweigert`) est aussi rejoue : un geste REFUSE ne doit pas
  //     ecrire de ligne, sinon le journal ment dans l'autre sens.
  // ------------------------------------------------------------
  it("④ ln.entfernen laisse « ln_entfernt » avec sa cle, son etat d'avant et son fichier", async () => {
    const key = "2026-W36|0|1";
    await lnRepository.einreichen({ key, fileId: "datei-rejeu", fname: "ln-rejeu.pdf",
      wer: "Sakra Eins", quelle: "sakra" });

    const res = await lnRepository.entfernen({ key, grund: "Falsche Datei hochgeladen" });
    expect(res.verweigert, "le retrait a ete refuse — le rejeu ne prouverait rien").toBeFalsy();
    expect(key in res.ln, "le Nachweis est encore la").toBe(false);

    const e = ligneGeprueft(await verlaufListe("ln"), {
      domaene: "ln", aktion: "ln_entfernt",
      refPasst: (r) => r === key,
    });
    expect(e.vorher, "l'etat d'ou il venait n'est pas nomme").toBe("hochgeladen");
    expect(e.dateien, "n°129 : le fichier joint se relit avec l'acte").toEqual(["datei-rejeu"]);
    expect(e.details.key).toBe(key);
    journalUniversell();
  });

  it("④b ln.entfernen REFUSE (Nachweis deja geprueft) n'ecrit AUCUNE ligne", async () => {
    const key = "2026-W36|0|2";
    const dep = await lnRepository.einreichen({ key, fileId: "datei-geprueft", wer: "Sakra Zwei" });
    // On amene l'etat par la porte du module — pas en bricolant MEM a la main.
    await lnManagementRepository.akzeptieren({
      key, rec: dep.rec, akteur: "Eva Pruef", baustelle: "BAU-REJEU", wer: "Sakra Zwei" });
    const vorher = (await verlaufListe()).length;

    const res = await lnRepository.entfernen({ key, grund: "Falsche Datei hochgeladen" });
    expect(res.verweigert, "un Nachweis controle doit resister au retrait").toBe(true);
    expect((await verlaufListe()).length,
      "un geste REFUSE a laisse une ligne — le journal raconte un retrait qui n'a pas eu lieu")
      .toBe(vorher);
  });

  // ------------------------------------------------------------
  //  5) lohn.konfigSetzen — la trace est posee A LA PORTE (la facade), pas
  //     dans le backend kv : le detecteur de ⑦ ne lit que le kv, il ne peut
  //     pas la voir. Seule l'execution le dit.
  // ------------------------------------------------------------
  it("⑤ lohn.konfigSetzen laisse « lohn_konfig_geaendert » et nomme la regle changee", async () => {
    const neu = await lohnRepository.konfigSetzen(
      { ausfallBezahltZuschlaege: true, rundung: "euro" }, "Lohnbuero Eva");
    expect(neu.ausfallBezahltZuschlaege).toBe(true);
    expect(neu.rundung).toBe("euro");

    const e = ligneGeprueft(await verlaufListe("lohn"), {
      domaene: "lohn", aktion: "lohn_konfig_geaendert",
      refPasst: (r) => r === "state:lohnkonfig",
    });
    expect(e.akteur).toBe("Lohnbuero Eva");
    expect(e.details.regeln).toEqual(["ausfallBezahltZuschlaege", "rundung"]);
    // n°226 : la regle de paie AVANT et APRES — sans quoi une paie recalculee
    // ne se justifie plus.
    expect(JSON.parse(e.vorher)).toEqual({ ausfallBezahltZuschlaege: false, rundung: "none" });
    expect(JSON.parse(e.nachher)).toEqual({ ausfallBezahltZuschlaege: true, rundung: "euro" });
    journalUniversell();
  });

  it("⑤b la porte de l'ECRAN (sans akteur) trace quand meme — et c'est le SERVICE qui signe", async () => {
    // C'est la porte que l'app emprunte vraiment : LohnBereich.jsx l.983
    // `kf.konfigSetzen(patch)` → hooks.js l.27 `lohnRepository.konfigSetzen
    // (patch)`, UN seul argument. Si la trace dependait du second, tout
    // l'ecran des Konditionen serait muet et la preuve ⑤ ne vaudrait rien.
    await lohnRepository.konfigSetzen({ nurBestaetigt: false });
    const e = ligneGeprueft(await verlaufListe("lohn"), {
      domaene: "lohn", aktion: "lohn_konfig_geaendert",
      refPasst: (r) => r === "state:lohnkonfig",
    });
    expect(e.details.regeln).toEqual(["nurBestaetigt"]);
    // ------------------------------------------------------------
    //  CE QUE LE REJEU A TROUVE — et que la lecture du code avait manque.
    //  La ligne EXISTE (⑤ le prouve) : la methode est bien tracee, le mot
    //  « faux positif » etait juste — c'est le verdict de ce banc-ci et il
    //  tient. Mais l'EXECUTION dit AUTRE CHOSE que la source sur un second
    //  point, que personne n'avait mesure : par CETTE porte-ci — celle de
    //  l'ecran, sans `akteur` (LohnBereich.jsx l.983 → hooks.js l.27, UN seul
    //  argument) — le repli vaut le SERVICE, « Lohnbüro », et il s'inscrit
    //  dans la colonne « qui », session ouverte au nom de le propriétaire. A l'ecran :
    //  « 👤 Lohnbüro · Administrator ». C'est la forme du n°159 (« un role
    //  n'est jamais un auteur »), et la garde `akteurPerson` (lib/verlauf.js)
    //  ne l'attrape pas : sa liste ROLLEN_WORTE est batie sur DROLE_LABEL, qui
    //  ecrit « Lohnbuchhaltung » (roles.js) — jamais ce synonyme-la.
    //
    //  POURQUOI CE BANC NE LE REPARE PAS. Ce n'est pas le defaut qu'il juge :
    //  sa question est « la methode laisse-t-elle une trace », et la reponse
    //  est OUI. Le repli d'auteur est une DECISION, et elle est deja prise en
    //  sens inverse, en toutes lettres, par trois bancs verts de la maison —
    //  modules/lohn/__tests__/agenten-nachspiel-lohn-konfig-spur.test.js l.78
    //  (« MESURE 03.09.2026 : c'est la porte qui signe, pas l'homme ») et
    //  l.91, agenten-lohnkern-konfig-spur.test.js l.60 — et par le commentaire
    //  pose le meme jour dans modules/lohn/repository.js (l.98-107), qui laisse
    //  le repli INTACT et renvoie la question a le propriétaire. Trancher ici, depuis
    //  un banc n158, choisirait a sa place et ferait rougir trois bancs.
    //
    //  Alors ce banc MESURE au lieu de decider : il epingle ce que l'app fait
    //  vraiment, pour que le jour ou le propriétaire tranche, le changement se voie
    //  ici aussi. La question part en `offen`.
    // ------------------------------------------------------------
    // 03.09.2026, 14 h — TRANCHE dans la meme vague (n°159, « un role n'est
    // jamais un auteur ») : par la porte de l'ecran, sans `akteur`, c'est
    // l'HOMME de la session qui signe, jamais le service. Le repli
    // « Lohnbüro » de modules/lohn/repository.js est parti ; ce banc mesure
    // la regle d'aujourd'hui.
    expect(e.akteur,
      "MESURE 03.09.2026 (apres n°159) — par la porte de l'ecran, c'est l'homme"
      + " de la session qui signe, pas le service").toBe("le propriétaire");
    // Le ROLE, lui, vient bien de la session : la ligne n'est pas apatride.
    expect(e.rolle).toBe("Administrator");
  });

  it("⑤c lohn.konfigSetzen qui ne change RIEN n'invente pas de ligne", async () => {
    await lohnRepository.konfigSetzen({ rundung: "euro" }, "Lohnbuero Eva");
    const vorher = (await verlaufListe("lohn")).length;
    await lohnRepository.konfigSetzen({ rundung: "euro" }, "Lohnbuero Eva");
    expect((await verlaufListe("lohn")).length,
      "un reglage re-pose a l'identique a ecrit une seconde ligne").toBe(vorher);
  });

  // ------------------------------------------------------------
  //  6) notation.stellungnahmeLoeschen — l'acte qu'on relit le plus tard :
  //     il efface une AFFAIRE et le malus qu'elle portait.
  // ------------------------------------------------------------
  it("⑥ notation.stellungnahmeLoeschen laisse « stellungnahme_geloescht » et compte le malus tombe", async () => {
    const s = await notationRepository.stellungnahmeSpeichern({
      baustelle: "BAU-REJEU", betreff: "Vorfall am Dienstag",
      text: "Rejeu du 03.09", verursacher: ["ma-1", "ma-2"],
      erstelltVon: "Chefin Maria" });
    // Le malus n'existe que si quelqu'un a tranche la faute : on passe par la
    // porte prevue, sinon `malusEntfernt` vaudrait 0 pour une autre raison.
    await notationRepository.schuldEntscheiden({
      id: s.id, mitarbeiterId: "ma-1", entscheidung: "verschuldet",
      begruendung: "Werkzeug ohne Ruecksprache mitgenommen", entschiedenVon: "Chefin Maria" });

    await notationRepository.stellungnahmeLoeschen(s.id, "Vorfall ist geklaert");
    const U = await notationRepository.uebersicht();
    expect(U.stellungnahmen.find((x) => x.id === s.id),
      "l'affaire est encore la — le rejeu ne prouverait rien").toBeFalsy();

    const e = ligneGeprueft(await verlaufListe("notation"), {
      domaene: "notation", aktion: "stellungnahme_geloescht",
      refPasst: (r) => r === s.id,
    });
    expect(e.vorher, "l'etat d'ou l'affaire venait n'est pas nomme").toBe("offen");
    expect(e.nachher).toBe(null);
    expect(e.details.verursacher).toEqual(["ma-1", "ma-2"]);
    expect(e.details.malusEntfernt,
      "deux notes bougent d'un coup et le journal n'en compte aucune")
      .toBeGreaterThanOrEqual(1);
    journalUniversell();
  });

  // ------------------------------------------------------------
  //  LA GARDE. Les six, DANS UNE SEULE SESSION, comme une journee reelle :
  //  six actes → six lignes de plus au journal universel. C'est la mesure du
  //  n°158 lui-meme (« 303 → 308 : cinq actes s'etaient evapores »), refaite
  //  sur les six noms que la dette declarait faux positifs.
  // ------------------------------------------------------------
  it("⑦ six actes dans la meme session = six lignes de plus (la mesure du n°158, refaite)", async () => {
    const avant = (await verlaufListe()).length;

    const a = await sonstigeAntraegeRepository.antragStellen({
      typ: "tausch", name: "Sakra Drei", mitarbeiterId: "ma-3",
      zielMitarbeiterId: "ma-4", grund: "Umzug",
      schichtRef: { weekTag: "2026-W37", block: 1, tag: 2 } });
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: a.id, mitarbeiterId: "ma-4", antwort: "ja" });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "Dispo Anna" });
    const ev = await fuhrparkRepository.ereignisSpeichern({
      fahrzeugId: "fz-garde", typ: "panne", datum: "2026-09-02",
      beschreibung: "Bremse", kosten: 300 });
    const b = await koordinationRepository.berichtSpeichern({
      abteilung: "lohn", titel: "KW37 · Garde" });
    const key = "2026-W37|1|2";
    await lnRepository.einreichen({ key, fileId: "datei-garde", wer: "Sakra Drei" });
    const s = await notationRepository.stellungnahmeSpeichern({
      baustelle: "BAU-GARDE", betreff: "Garde", verursacher: ["ma-3"] });

    // Le compte de reference est pris APRES tout le montage : seuls les six
    // gestes juges comptent ici.
    const basis = (await verlaufListe()).length;
    expect(basis, "le montage lui-meme n'a rien ecrit — le banc mesurerait du vide")
      .toBeGreaterThan(avant);

    await sonstigeAntraegeRepository.tauschUmsetzen({ id: a.id, umgesetztVon: "Dispo Anna" });
    await fuhrparkRepository.panneStatusSetzen(ev.id, { panneStatus: "geschaetzt", kosten: 480 });
    await koordinationRepository.berichtLoeschen(b.id, "Bericht doppelt abgelegt");
    await lnRepository.entfernen({ key, grund: "Falsche Datei hochgeladen" });
    await lohnRepository.konfigSetzen({ zielStundenWoche: 38 }, "Lohnbuero Eva");
    await notationRepository.stellungnahmeLoeschen(s.id, "Vorfall ist geklaert");

    const nachher = await verlaufListe();
    expect(nachher.length - basis,
      `six actes, ${nachher.length - basis} lignes — les manquants sont muets`).toBe(6);
    // Et les six sont bien SIX domaines/actions distincts, pas six fois la meme.
    const sechs = nachher.slice(0, 6).map((e) => `${e.domaene}.${e.aktion}`).sort();
    expect(sechs).toEqual([
      "antraege.tausch_umgesetzt", "fuhrpark.panne_status_gesetzt",
      "koordination.bericht_geloescht", "ln.ln_entfernt",
      "lohn.lohn_konfig_geaendert", "notation.stellungnahme_geloescht",
    ]);
  });
});
