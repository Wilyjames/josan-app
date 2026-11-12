// ============================================================
//  S46 / KONF2 — DIE TÜR, DIE NICHT ANTWORTET.
//
//  CE QUI L'A FAIT NAÎTRE — la confirmation KONF2 du 05.09.2026, 21 h 08,
//  voie5 (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S46.confirm.json,
//  rapport docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE5.json). Les TROIS premières
//  lignes `repariert[]` de 46.fix.json — la boîte de suppression CHIFFRÉE, la
//  cohérence annonce/cascade, la cible nommée en clair — n'ont pas pu être
//  lues : le sol qu'elles exigent (UN véhicule P-KETTE à moi, à supprimer)
//  n'a jamais pu être posé. Mesures brutes de ce passage :
//
//    s46_champ_kennzeichen_present   : true
//    s46_kennzeichen_relu_avant_save : "P-KETTE-S46-V5rawce"
//    s46_clic_fahrzeug_speichern     : true
//    s46_diag_apres_save             : { formEncoreOuvert: true,
//                                        erreurForm: null, … }
//    console_erreurs                 : 0
//
//  Le formulaire est resté ouvert 8,8 s SANS un mot : ni fermeture, ni motif
//  de refus, ni erreur console. Trois tentatives, trois fois rien à lire.
//
//  ET CE N'EST PAS LA PREMIÈRE. Le même écran a rendu le même silence deux
//  fois le même jour : S73 au matin (« Speichern cliqué — mais le véhicule
//  N'A PAS PERSISTÉ. Le message de refus éventuel n'a pas été capturé : cause
//  exacte non isolée », cité verbatim en tête de
//  agenten-szenario-s73-zwei-knoepfe-ein-wort.test.js) et S44 à 4 h, qui a
//  coûté DEUX sondes de rattrapage écrites pour la seule création d'un
//  véhicule (scripts/v10/schirm/proben/s44-retry-creation-207.schirm.mjs,
//  s44-creation-precise.schirm.mjs).
//
//  CE BANC MESURE DEUX CHOSES, DANS CET ORDRE — la porte d'abord, l'écran
//  ensuite (règle de le propriétaire) :
//
//   ① LA PORTE RÉPOND. La charge EXACTE que le formulaire envoie — y compris
//     l'injection { rolle, schreibRechte } que S45 a posée sur
//     `FuhrparkBereich` le même jour — crée le véhicule, ou le refuse EN SE
//     NOMMANT. Aucune combinaison de cette charge ne rend une promesse muette.
//     Donc le silence mesuré à l'écran ne vient PAS de la porte.
//
//   ② L'ÉCRAN A DÉSORMAIS UNE VOIX POUR L'ATTENTE. C'est ce qui manquait :
//     entre le clic et la réponse, le formulaire n'avait aucun état lisible —
//     `busy` grisait le bouton, rien de plus. Un envoi qui ne revient pas (une
//     écriture réseau n'a pas d'échéance : lib/storage.js#sSet attend
//     `window.storage.set` sans délai) laissait l'homme, et le mesureur,
//     devant un formulaire figé et muet. Il DIT maintenant qu'il envoie, puis
//     il NOMME le silence — sans jamais prétendre savoir que c'est perdu.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";

const ECRAN = readFileSync(
  join(process.cwd(), "src/modules/fuhrpark/components/FuhrparkBereich.jsx"), "utf8");
const iForm = ECRAN.indexOf("function FahrzeugFormular");
const iTab = ECRAN.indexOf("function FahrzeuglisteTab");
const BLOC_FORM = ECRAN.slice(iForm, iTab);

const SONDE = readFileSync(
  join(process.cwd(), "scripts/v10/schirm/proben/s44-45-46-konf2-voie5.schirm.mjs"), "utf8");

/** Le formulaire tel qu'il s'ouvre — LEERES_FORMULAR, mot pour mot. */
const LEERES_FORMULAR = {
  id: null, kennzeichen: "", name: "", typ: "auto",
  verbrauch: "", tuevBis: "", status: "verfuegbar", notiz: "",
  adac: false, adacNummer: "", adacBis: "",
};
const clean = (s) => String(s == null ? "" : s).trim();

/** La charge EXACTE de `FahrzeugFormular#tuSpeichern` : le spread du
 *  formulaire, l'injection de droit de `FuhrparkBereich`, et les cinq champs
 *  recopiés par-dessus. Rien d'inventé — recopié du composant. */
const ladungDesFormulars = (saisie, recht) => {
  const f = { ...LEERES_FORMULAR, ...saisie };
  return {
    ...f, ...recht,
    kennzeichen: clean(f.kennzeichen), name: clean(f.name) || null,
    verbrauch: clean(String(f.verbrauch)) === "" ? null : parseFloat(String(f.verbrauch).replace(",", ".")),
    tuevBis: f.tuevBis || null, notiz: clean(f.notiz) || null,
  };
};

/** Le parc réel du soir, réduit à ce qui compte pour ce banc : des véhicules
 *  `stillgelegt` (ceux que la sonde a lus en QUEUE de liste) et un véhicule
 *  vivant. La plaque du témoin est celle du passage mesuré. */
const PLAQUE = "P-KETTE-S46-V5rawce";
//  Les CINQ plaques stillgelegt sont celles que la sonde a lues en queue de
//  liste au passage mesuré (`dernieresCartesKennzeichen`), verbatim.
const ETAT = {
  fahrzeuge: [
    { id: "FZ-4003", kennzeichen: "DA-AB 4003", typ: "auto", name: "Mercedes-Benz", status: "stillgelegt" },
    { id: "FZ-4300", kennzeichen: "DA-AB 4300", typ: "auto", name: "Ford Mustang", status: "stillgelegt" },
    { id: "FZ-5400", kennzeichen: "DA-AB 5400", typ: "auto", name: "Mercedes-Benz", status: "stillgelegt" },
    { id: "FZ-5550", kennzeichen: "DA-AB 5550", typ: "auto", name: "Citroen", status: "stillgelegt" },
    { id: "FZ-9977", kennzeichen: "DA-AB 9977", typ: "bus", name: "Mercedes-Benz", status: "stillgelegt" },
    { id: "FZ-88", kennzeichen: "P-FZ-HAN-JS-88", typ: "auto", name: "P-Ersatzwagen", status: "verfuegbar" },
    { id: "FZ-207", kennzeichen: "P-FZ-HAN-JS-207", typ: "auto", name: "P-Transporter", status: "verfuegbar" },
  ],
};

describe("S46/KONF2 · ① LA PORTE RÉPOND — le silence ne vient pas d'elle", () => {
  beforeEach(async () => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    await sSet(FUHRPARK_KEY, ETAT);
  });

  it("la charge EXACTE du formulaire crée le véhicule — injection de droit comprise", async () => {
    const neu = await fuhrparkRepository.speichern(
      ladungDesFormulars({ kennzeichen: PLAQUE }, { rolle: "master", schreibRechte: null }));
    expect(neu.kennzeichen, "la porte a normalisé autre chose que ce qu'on lui a donné")
      .toBe(PLAQUE.toUpperCase());
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge.map((x) => x.kennzeichen), "le véhicule n'est pas dans la liste que lit l'écran")
      .toContain(PLAQUE.toUpperCase());
  });

  it("le véhicule frais N'EST JAMAIS dans les cinq dernières cartes — le repère de la sonde était faux", async () => {
    // `fahrzeugeSortiert` renvoie les `stillgelegt` EN DERNIER. Un véhicule
    // neuf naît `verfuegbar` : il ne peut pas apparaître en queue de liste.
    // La sonde lisait `.slice(-5)` et n'y trouvait que des DA-AB stillgelegt —
    // un diagnostic structurellement incapable de montrer la création.
    await fuhrparkRepository.speichern(
      ladungDesFormulars({ kennzeichen: PLAQUE }, { rolle: "master", schreibRechte: null }));
    const u = await fuhrparkRepository.uebersicht();
    const cinqDerniers = u.fahrzeuge.slice(-5).map((x) => x.kennzeichen);
    expect(cinqDerniers, "le repère `.slice(-5)` ne peut pas voir un véhicule neuf")
      .not.toContain(PLAQUE.toUpperCase());
    expect(cinqDerniers, "les stillgelegt tiennent bien la queue de liste").toContain("DA-AB 4003");
  });

  it("les quatre refus se NOMMENT — aucun ne rend une promesse muette", async () => {
    const recht = { rolle: "master", schreibRechte: null };
    await expect(fuhrparkRepository.speichern(ladungDesFormulars({ kennzeichen: "   " }, recht)))
      .rejects.toThrow(/Kennzeichen ist Pflicht/);
    await expect(fuhrparkRepository.speichern(ladungDesFormulars({ kennzeichen: "P-X", typ: "lkw" }, recht)))
      .rejects.toThrow(/Fahrzeugtyp wählen/);
    await expect(fuhrparkRepository.speichern(ladungDesFormulars({ kennzeichen: "P-X", verbrauch: "0" }, recht)))
      .rejects.toThrow(/größer 0/);
    await expect(fuhrparkRepository.speichern(ladungDesFormulars({ kennzeichen: "p-fz-han-js-88" }, recht)))
      .rejects.toThrow(/Kennzeichen bereits vergeben/);
  });

  it("le droit retiré (S45) refuse EN LE DISANT, il ne se tait pas", async () => {
    await expect(fuhrparkRepository.speichern(
      ladungDesFormulars({ kennzeichen: PLAQUE }, { rolle: "lohn", schreibRechte: null })))
      .rejects.toThrow(/Kein Schreibrecht/);
    // … et le DOUTE ne refuse jamais : un appelant sans rôle passe comme avant.
    const neu = await fuhrparkRepository.speichern(
      ladungDesFormulars({ kennzeichen: PLAQUE }, { rolle: "", schreibRechte: null }));
    expect(neu.kennzeichen).toBe(PLAQUE.toUpperCase());
  });

  it("ni `rolle` ni `schreibRechte` n'entrent dans la fiche du véhicule", async () => {
    const neu = await fuhrparkRepository.speichern(
      ladungDesFormulars({ kennzeichen: PLAQUE }, { rolle: "master", schreibRechte: { fuhrpark: ["master"] } }));
    expect(Object.keys(neu), "un droit s'est écrit dans la fiche").not.toContain("rolle");
    expect(Object.keys(neu), "un droit s'est écrit dans la fiche").not.toContain("schreibRechte");
  });
});

describe("S46/KONF2 · ② L'ÉCRAN A UNE VOIX POUR L'ATTENTE, ET UNE FIN AU SILENCE", () => {
  it("un état porte l'attente, et une horloge la déclenche", () => {
    expect(BLOC_FORM, "aucun état ne porte l'attente").toMatch(/const \[wartet, setWartet\] = useState\(false\)/);
    expect(BLOC_FORM, "l'attente ne se déclenche jamais").toMatch(/setTimeout\(\(\) => setWartet\(true\), ANTWORT_FRIST_MS\)/);
    expect(ECRAN, "le délai n'est nommé nulle part").toMatch(/const ANTWORT_FRIST_MS = \d+/);
  });

  it("l'envoi SE DIT pendant qu'il part", () => {
    expect(BLOC_FORM, "le formulaire n'annonce pas son envoi").toMatch(/fp-form-warte/);
    expect(BLOC_FORM).toMatch(/tt\("Wird gespeichert …"\)/);
  });

  it("le silence est NOMMÉ — et il ne ment pas sur l'issue", () => {
    expect(BLOC_FORM, "le silence n'a pas de surface d'écran").toMatch(/fp-form-stumm/);
    const phrase = "Der Speicher hat noch nicht geantwortet. Deine Eingabe bleibt stehen — nichts ist verloren.";
    expect(BLOC_FORM, "la phrase du silence a changé de mot").toContain(phrase);
    // Elle dit « pas encore répondu », jamais « échoué » : à cet instant,
    // l'écran ne SAIT pas si l'écriture est partie. Il ne l'invente pas.
    expect(phrase).not.toMatch(/fehlgeschlagen|nicht gespeichert|verloren gegangen/);
  });

  it("attente et REFUS sont deux nouvelles distinctes — jamais la même ligne", () => {
    expect(BLOC_FORM, "le motif du refus a quitté l'écran (S11)").toMatch(/hint rot fp-form-fehler/);
    expect(BLOC_FORM.indexOf("fp-form-fehler"), "les deux lignes se sont confondues")
      .not.toBe(BLOC_FORM.indexOf("fp-form-warte"));
    // Un refus n'affiche pas l'attente : `wartet` s'éteint avant `busy`.
    expect(BLOC_FORM, "l'attente survivait à la réponse")
      .toMatch(/clearTimeout\(wartUhr\.current\); wartUhr\.current = null; \}\s*\n\s*setWartet\(false\);\s*\n\s*setBusy\(false\);/);
  });

  it("l'horloge meurt avec le formulaire — aucun minuteur ne survit au démontage", () => {
    expect(BLOC_FORM).toMatch(/useEffect\(\(\) => \(\) => \{ if \(wartUhr\.current\) clearTimeout\(wartUhr\.current\); \}, \[\]\)/);
  });

  it("le bouton NE CHANGE PAS de mot (S73, n°145) — les sondes le visent par ce mot-là", () => {
    const n = [...ECRAN.matchAll(/\{tt\("Fahrzeug speichern"\)\}<\/button>/g)].length;
    expect(n, "« Fahrzeug speichern » doit rester unique dans l'écran").toBe(1);
    expect(BLOC_FORM, "la sortie de secours a disparu").toMatch(/tt\("Abbrechen"\)/);
  });
});

// 06.09.2026, reprise du ROUGE de confirmation — LE BLOC SE BORNE À SA
// FRONTIÈRE RÉELLE, PLUS À UN NOMBRE ROND. Les trois clauses ci-dessous
// découpaient `SONDE.slice(i, i + 3200)` : une fenêtre de taille FIXE. Le bloc
// S46 de la sonde vient de grandir (l'intercepteur réseau qui PROVOQUE enfin
// le silence), et `s46_toasts_apres_save` est passé de 1 287 à 2 692 signes du
// repère — 508 d'un rouge qui n'aurait rien dit du vrai. C'est le même piège
// que celui payé le même soir par agenten-szenario-s73-zwei-knoepfe-ein-wort.
// La borne est désormais celle du LANGAGE : `const dialogLire`, la première
// ligne du bloc de SUPPRESSION, qui n'a rien à voir avec la création.
const iClicS46 = SONDE.indexOf("s46_clic_fahrzeug_speichern");
const BLOC_CREATION = SONDE.slice(iClicS46, SONDE.indexOf("const dialogLire", iClicS46));

describe("S46/KONF2 · ③ LA SONDE SAIT DÉSORMAIS NOMMER LA CAUSE", () => {
  it("le découpage du banc est SAIN — le bloc de création s'arrête à celui de la suppression", () => {
    expect(iClicS46, "le bloc S46 de la sonde a disparu").toBeGreaterThan(-1);
    expect(SONDE.indexOf("const dialogLire", iClicS46), "la borne du bloc a disparu de la sonde")
      .toBeGreaterThan(iClicS46);
    // Le repère de tête est la MESURE du clic ; la cause nommée est la
    // dernière ligne du même geste. Si le bloc ne contient plus les deux, le
    // découpage ment et les trois clauses qui suivent ne valent rien.
    expect(BLOC_CREATION, "le bloc découpé ne va même plus jusqu'à la cause qu'il fait nommer")
      .toMatch(/s46_cause_nommee/);
  });

  it("elle lit les toasts après le clic — la voix que S46 n'avait pas écoutée", () => {
    expect(BLOC_CREATION, "la sonde ne lit toujours pas les toasts du geste")
      .toMatch(/s46_toasts_apres_save/);
  });

  it("elle sait dire si le geste est PARTI : le bouton grisé le prouve", () => {
    expect(BLOC_CREATION, "rien ne distingue « le clic n'a pas pris » de « la porte ne répond pas »")
      .toMatch(/speichernKnopfDeaktiviert/);
    expect(BLOC_CREATION, "l'écrit d'attente du formulaire n'est pas relevé").toMatch(/fp-form-warte|fp-form-stumm/);
  });

  it("elle cherche la plaque dans TOUTE la liste, plus dans les cinq dernières cartes", () => {
    expect(BLOC_CREATION, "le repère `.slice(-5)` est resté").not.toMatch(/dernieresCartesKennzeichen/);
    expect(BLOC_CREATION, "la plaque n'est pas cherchée dans toutes les cartes").toMatch(/cartesAvecPlaque|toutesCartes/);
  });
});
