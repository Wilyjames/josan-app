// ============================================================
//  LAUF 4 · LOT M6 — LES ROUGES DE LA SEITENABDECKUNG, INSTRUITS.
//
//  Le registre `src/diagnose/seiten-abdeckung.json` porte quinze fonctions
//  FAIL. Aucune n'avait jamais été TRIÉE : on ne savait pas lesquelles
//  accusent l'app et lesquelles accusent la recette qui les mesure. Ce banc
//  appelle les PORTES PURES que ces fonctions annoncent, sur le code
//  d'aujourd'hui (clause 546 : « le code d'aujourd'hui fait foi, les mesures
//  passées sont des pistes »).
//
//  CE QU'IL NE FAIT PAS : il ne rend aucun écran. Une porte qui tient ne
//  prouve pas qu'un écran la montre ([[banc-nest-pas-navigateur]]) ; elle
//  prouve que l'app PORTE la règle, et c'est ce qui sépare un défaut d'app
//  d'un défaut d'instrument. Les volets de source (U-ZE-02, U-ZE-10, bl-r2,
//  bl-r3) le disent en toutes lettres : ils lisent le fichier, pas le pixel.
//
//  REPRIS PAR K11 (13.10, lot M6 clos, note de passation :
//  RAPPORTS/M6-DECKUNG-ROT.md) : un seul changement, « CHACUN des cinq
//  montages la passe » (U-ZE-10) — voir son commentaire local pour
//  l'intention gardée et pourquoi un littéral figé la trahissait.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisElementende } from "../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  kastenAnwesendAuftrag, SPRUNG_SCHON_QUALIFIZIERT,
  sichtHindernis, SAKRA_OHNE_TEAM,
  zeilenAus, filtern,
} from "../../modules/zeitbefund/zeiterfassung.js";
import { istEingefroren, EINGEFRORENE_ZUSTAENDE } from "../../lib/dokument/objekt.js";
import {
  attentenAusPlan, postfachLesen, postfachQuellen, ERWARTUNG_STAND,
} from "../../modules/ln/postfach.js";
import { vorschlaegeFuer, INDIZ } from "../../lib/dokument/vorschlaege.js";
import { personenMitCodes, darfZoneUnterschreiben, RECHT_ART } from "../../lib/dokument/unterschrift.js";
import { korrekturPruefen } from "../../lib/dokument/korrektur.js";
import {
  anlageEntfernenRefus, darfAnlageEntfernen, ANLAGE_ENTFERNEN_REFUS,
} from "../../modules/koordination/logic.js";
import auto from "../../i18n.auto.js";

// La racine se tire du FICHIER, jamais du dossier courant : un banc lancé
// depuis ailleurs lirait alors un autre arbre ([[apercu-depuis-un-arbre-perime]]).
const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const quelle = (p) => readFileSync(join(RACINE, p), "utf8");

// ------------------------------------------------------------
//  U-ZE-03 — « Tous présents : ce qui est sauté est nommé ».
//  Le registre la dit FAIL ; la preuve du 08.10 la dit BLOCKED pour absence
//  de Kasten portant les trois états. La règle, elle, est dans la porte.
// ------------------------------------------------------------
describe("U-ZE-03 · le clic de masse ne retourne pas une absence qualifiée", () => {
  const ligne = (nom, status, grund = "") => ({
    sid: `s-${nom}`, tag: "2026-12-02", person: { name: nom },
    ort: { weekTag: "2026-12-02", bi: 1 },
    praesenz: { status, grund },
  });

  it("ne pose l'ordre que sur la ligne muette, et NOMME les deux autres", () => {
    const k = { id: "k1", kasten: true, tag: "2026-12-02",
      zeilen: [ligne("Muet", "offen"), ligne("Present", "anwesend"),
        ligne("Absent", "abwesend", "Arzttermin")] };
    const { auftraege, uebersprungen } = kastenAnwesendAuftrag(k,
      { akteur: "M6", rolle: "einsatzleiter" });
    expect(auftraege.map((a) => a.person.name)).toEqual(["Muet"]);
    expect(auftraege[0].status).toBe("anwesend");
    expect(uebersprungen.map((u) => u.name).sort()).toEqual(["Absent", "Present"]);
    for (const u of uebersprungen) expect(u.grund).toBe(SPRUNG_SCHON_QUALIFIZIERT);
  });

  it("une ligne sans Schicht est sautée elle aussi, avec son propre motif", () => {
    const z = ligne("SansSchicht", "offen"); z.ort = null;
    const { auftraege, uebersprungen } = kastenAnwesendAuftrag({ zeilen: [z] });
    expect(auftraege).toEqual([]);
    expect(uebersprungen).toHaveLength(1);
    expect(uebersprungen[0].grund).not.toBe(SPRUNG_SCHON_QUALIFIZIERT);
  });
});

// ------------------------------------------------------------
//  U-ZE-08 et U-ZE-09 — les trois vides, et le vide de la vue Sakra.
// ------------------------------------------------------------
describe("U-ZE-08 / U-ZE-09 · les trois vides ne se confondent pas", () => {
  it("la vue Sakra sans équipe nomme SON empêchement (ze-leer-sicht)", () => {
    expect(sichtHindernis({ sicht: "sakra", heute: "2026-12-02", eigenesTeam: "" }))
      .toBe(SAKRA_OHNE_TEAM);
    expect(sichtHindernis({ sicht: "sakra", heute: "2026-12-02", eigenesTeam: "BÜ Wiesloch" }))
      .toBe("");
  });

  it("sans semaine lue, les lignes sont `null` — « pas mesuré », jamais zéro", () => {
    expect(zeilenAus({ zeitbefunde: null })).toBe(null);
    expect(filtern(null, { marken: [] })).toBe(null);
    expect(zeilenAus({ zeitbefunde: [] })).toEqual([]);
  });

  it("les marques du filtre se cumulent en ET : la recette POUVAIT les vider", () => {
    // La forme du cumul, lue à la source : une marque qui refuse arrête la
    // ligne. Quatre marques actives peuvent donc rendre la liste vide — ce
    // que la recette n'a pas obtenu parce qu'elle n'a cliqué aucun filtre.
    const src = quelle("src/modules/zeitbefund/zeiterfassung.js");
    expect(src).toContain("for (const x of m) if (!MARKE_PRUEFUNG[x](z)) return false;");
  });
});

// ------------------------------------------------------------
//  U-ZE-02 — « La pastille, jamais le bouton ».
//  La recette attend qu'« abwesend » sans motif peigne la pastille en rouge.
//  La porte d'aujourd'hui REFUSE d'écrire sans motif : elle ouvre le champ.
// ------------------------------------------------------------
describe("U-ZE-02 · « abwesend » sans motif n'écrit rien, il ouvre le champ", () => {
  const src = quelle("src/modules/zeitbefund/components/Zeiterfassung.jsx");

  it("le choix sans motif sort AVANT d'appeler onPraesenz", () => {
    expect(src).toContain('if (wert === "abwesend" && !clean(grund) && sicht !== "sakra") { setAbwesendOffen(true); return; }');
  });

  it("ze-ohne-befund ne paraît que sur un état DÉJÀ écrit sans motif", () => {
    expect(src).toContain('{z.praesenz.status === "abwesend" && !clean(z.praesenz.grund) ? (');
    expect(src).toContain('data-anker="ze-ohne-befund"');
  });

  it("l'ancre que ce geste-là allume existe, et c'est l'invite au motif", () => {
    expect(src).toContain('data-anker="ze-praesenz-grund-hinweis"');
    expect(src).toContain("{abwesendOffen && !clean(grund) ? (");
  });
});

// ------------------------------------------------------------
//  U-ZE-10 — « La case et son passé », section Klärung.
//
//  DÉFAUT D'APP TROUVÉ LE 12.10 ET RÉPARÉ LE MÊME JOUR : la prop `klaerungen`
//  était déclarée depuis le rapport Z2 et AUCUN des cinq hôtes ne la passait.
//  Le compteur ze-klaerung-n ne pouvait jamais paraître, et l'historique
//  disait partout « nicht gelesen » ([[ecran-livre-sans-hote]]).
//
//  CE BANC GARDE LA RÉPARATION, il ne raconte plus le défaut : si un montage
//  neuf de la Zeiterfassung oublie la prop, ou si quelqu'un aplatit la lecture
//  non faite en `[]`, il rougit. C'est la seule façon qu'un écran ne reperde
//  pas sa donnée en silence.
// ------------------------------------------------------------
describe("U-ZE-10 · les cinq hôtes passent leurs Klärungen à la Zeiterfassung", () => {
  it("le composant attend la prop, avec `null` pour défaut", () => {
    const src = quelle("src/modules/zeitbefund/components/Zeiterfassung.jsx");
    expect(src).toContain("klaerungen = null,");
    expect(src).toContain('data-anker="ze-klaerung-n"');
    expect(src).toContain('data-anker="ze-klaerung-ungemessen"');
  });

  it("CHACUN des montages la passe (cinq le 12.10, pas moins)", () => {
    // L'intention gardée par M6 (note de passation, RAPPORTS/M6-DECKUNG-ROT.md §⓵) : qu'un
    // montage NEUF qui oublierait la prop fasse rougir ce banc — pas que leur nombre reste
    // figé à cinq pour toujours. `toBe(5)` aurait fait rougir un SIXIÈME montage CORRECT (qui
    // passe bien klaerungen=) autant qu'un oubli, pour la mauvaise raison. Ni ensemble ni
    // fichier de mesure séparé n'existent pour ce compte (c'est une analyse statique directe
    // du code, pas un registre posé ailleurs) : un plancher, jamais une égalité (règle de la
    // coordination, 13.10) — chaque montage trouvé reste vérifié un par un, ci-dessous.
    const hotes = ["src/legacy/App.jsx", "src/modules/ln/components/LnManagementView.jsx"];
    let montages = 0;
    for (const h of hotes) {
      const src = quelle(h);
      for (const m of src.matchAll(/<Zeiterfassung\b[\s\S]{0,2000}?\/>/g)) {
        montages += 1;
        expect(m[0], `un montage de la Zeiterfassung sans ses Klärungen dans ${h}`)
          .toMatch(/\bklaerungen=/);
      }
    }
    expect(montages).toBeGreaterThanOrEqual(5);
  });

  it("tous lisent la MÊME file, et une lecture non faite descend en `null`", () => {
    for (const h of ["src/legacy/App.jsx", "src/modules/ln/components/LnManagementView.jsx"]) {
      const src = quelle(h);
      expect(src).toContain("KLAERUNG_QK");
      // Jamais `|| []` sur le chemin de cette prop : une liste vide dirait
      // « on a regardé, il n'y a aucune Klärung » sur une lecture refusée.
      expect(src).toMatch(/data === undefined \? null|data===undefined\?null/);
    }
    // Trois lecteurs portaient déjà cette file : la Zeiterfassung n'en ouvre
    // pas une quatrième copie.
    expect(quelle("src/modules/ln/klaerung.js")).toContain('export const KLAERUNG_QK = ["ln", "klaerung"];');
  });
});

// ------------------------------------------------------------
//  dokument-ansicht-r15 — sur un document figé, l'envoi n'est pas grisé :
//  il n'est PAS LÀ, et la version neuve prend sa place.
// ------------------------------------------------------------
describe("dokument-ansicht-r15 · le document figé n'a pas de bouton d'envoi", () => {
  it("un document signé ou archivé est figé", () => {
    expect(EINGEFRORENE_ZUSTAENDE.length).toBeGreaterThan(0);
    for (const z of EINGEFRORENE_ZUSTAENDE) expect(istEingefroren({ zustand: z })).toBe(true);
    expect(istEingefroren({ zustand: "entwurf" })).toBe(false);
  });

  it("les deux boutons s'excluent sur `eingefroren`", () => {
    const src = quelle("src/modules/dateien/components/DokumentAnsicht.jsx");
    expect(src).toContain("{darfSchreiben && !eingefroren && d.zustand !== Z_GESENDET &&");
    expect(src).toContain("{darfSchreiben && eingefroren &&");
    expect(src).toContain('data-anker="dokument.versenden"');
    expect(src).toContain('data-anker="dokument.neue-version"');
  });
});

// ------------------------------------------------------------
//  dokument-ansicht-r19 / r20 — la zone SAKRA ne s'ouvre qu'à la personne
//  qu'elle concerne. La recette a joué sous un AUTRE nom : son « aucune zone
//  ouvrable » est le refus de la garde, nommé, avec la liste de qui peut.
// ------------------------------------------------------------
describe("dokument-ansicht-r19 · la zone SAKRA nomme qui peut la signer", () => {
  const einsaetze = [
    { name: "Dorian Hellmann", funktion: "150 SAKRA", status: "" },
    { name: "Fabian Nack", funktion: "175 SAKRA", status: "" },
    { name: "Timon Neuber", funktion: "100 SI", status: "" },
  ];

  it("les habilités se tirent des Schichten du document, par leur code", () => {
    expect(personenMitCodes(einsaetze, ["150", "175"]))
      .toEqual(["Dorian Hellmann", "Fabian Nack"]);
    expect(personenMitCodes(einsaetze, ["999"])).toEqual([]);
  });

  it("un autre nom reçoit « nicht_zustaendig », AVEC la liste de qui peut", () => {
    const zone = { id: "sakra", recht: { art: RECHT_ART.FUNKTION, codes: ["150", "175"] } };
    const dok = { id: "d1", zustand: "zu_ergaenzen", version: 1, unterschriften: [] };
    const nein = darfZoneUnterschreiben(zone, { name: "Wilfrid" }, dok, einsaetze);
    expect(nein).toBeTruthy();
    expect(nein.code).toBe("nicht_zustaendig");
    expect(nein.personen).toEqual(["Dorian Hellmann", "Fabian Nack"]);
    // Et la personne concernée, elle, passe : la zone EST ouvrable.
    expect(darfZoneUnterschreiben(zone, { name: "Dorian Hellmann" }, dok, einsaetze)).toBe(null);
  });
});

// ------------------------------------------------------------
//  lnwb-r3 — « une signature gèle le contenu ». L'app le tient, mais par le
//  title de `dokument.bearbeiten` : l'ancre `lnw-bearbeiten.gesperrt` que la
//  recette vise ne peut PAS paraître pour cette cause, puisque le panneau
//  n'est pas monté quand la correction est refusée.
// ------------------------------------------------------------
describe("lnwb-r3 · la signature gèle le contenu, et c'est le bouton qui le dit", () => {
  it("une zone signée refuse la correction, par son nom", () => {
    // Une signature n'est une signature QUE si elle porte son trait : sans
    // `bild`, `unterschriftEintrag` l'écarte (objekt.js).
    const signe = { id: "d2", vorlage: "LNW-INFRAGO", zustand: "zu ergänzen",
      unterschriften: [{ zone: "sakra", name: "Dorian Hellmann",
        zeit: "2026-12-08T09:00:00.000Z", bild: "data:image/png;base64,iVBORw0KGgo=" }] };
    const nein = korrekturPruefen({ id: "LNW-INFRAGO" }, signe);
    expect(nein).toBeTruthy();
    expect(nein.code).toBe("inhalt_unterschrieben");
  });

  it("le panneau n'est monté QUE si la correction est permise", () => {
    const src = quelle("src/modules/dateien/components/DokumentAnsicht.jsx");
    expect(src).toContain("const kannKorrigieren = korrekturOffen && !korrekturNein;");
    expect(src).toContain("{bearbeiten && kannKorrigieren &&");
    // Donc l'ancre du panneau fermé ne peut pas porter CE refus-là.
    const lnwb = quelle("src/modules/ln/components/LnwBearbeiten.jsx");
    expect(lnwb).toContain('data-anker="lnw-bearbeiten.gesperrt"');
    expect(lnwb).toContain("if (plan.refus) {");
  });
});

// ------------------------------------------------------------
//  lnp-r7 — le radar. La recette a confirmé une attente DÉJÀ COUVERTE :
//  les trois écarts qu'elle rapporte sortent tous de ce choix-là.
// ------------------------------------------------------------
describe("lnp-r7 · le stand d'une attente, et la tâche qui en naît", () => {
  const schicht = (bestaetigt) => ([{ sid: "S1", datum: "2026-12-07",
    baustelle: "Kaiserslautern Hbf", baustelleKey: "2026-12-07|1",
    kunde: "InfraGO", anr: "A-1", bestaetigt }]);

  it("confirmée sans dossier : « Leistungsnachweis fehlt » ; non confirmée : « Zu bestätigen »", () => {
    expect(attentenAusPlan(schicht(true))[0].stand).toBe(ERWARTUNG_STAND.LN_FEHLT);
    expect(attentenAusPlan(schicht(false))[0].stand).toBe(ERWARTUNG_STAND.ZU_BESTAETIGEN);
  });

  it("la tâche de la file ne naît QUE d'un stand « LN fehlt »", () => {
    const lesung = postfachLesen({ dokumente: [], klassisch: [], kaesten: [] });
    const stand = (s) => ({ gemessen: true, erwartungen: [{ sid: "S1", datum: "2026-12-07",
      baustelle: "Kaiserslautern Hbf", baustelleKey: "2026-12-07|1", bestaetigt: true,
      stand: s, deckende: s === ERWARTUNG_STAND.LN_FEHLT ? [] : ["d1"] }] });
    const fehlt = postfachQuellen(lesung, stand(ERWARTUNG_STAND.LN_FEHLT));
    expect(fehlt.lnLeistungOhneNachweis).toHaveLength(1);
    expect(fehlt.lnLeistungOhneNachweis[0].sid).toBe("S1");
    // Couverte et en cours de contrôle : aucune tâche — et ce n'est pas un
    // zéro inventé, c'est le fait que le LN n'est pas « manquant ».
    const gedeckt = postfachQuellen(lesung, stand(ERWARTUNG_STAND.PRUEFUNG_ERWARTET));
    expect(gedeckt.lnLeistungOhneNachweis).toEqual([]);
  });

  it("sans radar lu, la source est `null` — « pas mesuré », pas « aucune »", () => {
    const lesung = postfachLesen({ dokumente: [], klassisch: [], kaesten: [] });
    expect(postfachQuellen(lesung, null).lnLeistungOhneNachweis).toBe(null);
  });
});

// ------------------------------------------------------------
//  dcz-r1 / dcz-r2 — la file des propositions. Le moteur MARCHE : il est
//  allumé et il rend une proposition avec son indice. La file vide du
//  08.10 vient du monde joué, pas de la machine.
// ------------------------------------------------------------
describe("dcz-r1 · le moteur des propositions rend bien une proposition", () => {
  const piece = (o) => ({ wurzel: o.wurzel, name: o.name, wurzelArt: "persistent",
    geloescht: false, zeiger: [],
    anzeige: { wer: o.wer || null, datum: o.datum || null, lieferant: null, betragCt: 0 },
    // Les jours de la pièce se lisent dans sa prestation (`tageDerPiece`).
    leistung: { tage: o.tage || [] } });

  it("l'A-Nummer du Kasten lue sur la pièce, dans ses jours, fait un indice", () => {
    const e = piece({ wurzel: "w1", name: "LN A-1 07.12.2026.pdf", tage: ["2026-12-07"] });
    const out = vorschlaegeFuer([e], {
      kaesten: [{ key: "2026-12-07|1", anr: "A-1", tage: { 1: "2026-12-07" } }],
      einsaetze: [], personen: [], zeiger: [],
    });
    const v = out.find((x) => x.ziel.art === "kasten");
    expect(v).toBeTruthy();
    expect(v.indizien.map((i) => i.art)).toContain(INDIZ.KLAUSEL19);
  });

  it("la personne qui a déposé, seule sur un Kasten ce jour-là, en fait un autre", () => {
    const e = piece({ wurzel: "w2", name: "Beleg.pdf", wer: "Dorian Hellmann",
      tage: ["2026-12-07"] });
    const out = vorschlaegeFuer([e], { kaesten: [],
      einsaetze: [{ name: "Dorian Hellmann", maId: "ma1", tag: "2026-12-07",
        baustelleKey: "2026-12-07|2" }],
      personen: [], zeiger: [] });
    const v = out.find((x) => x.ziel.id === "2026-12-07|2");
    expect(v).toBeTruthy();
    expect(v.indizien.map((i) => i.art)).toContain(INDIZ.SCHICHT_DES_TAGES);
  });

  it("une proposition déjà écartée ne revient pas (dcz-r2 ne se rejoue pas)", () => {
    const e = piece({ wurzel: "w1", name: "LN A-1 07.12.2026.pdf", tage: ["2026-12-07"] });
    const out = vorschlaegeFuer([e], {
      kaesten: [{ key: "2026-12-07|1", anr: "A-1", tage: { 1: "2026-12-07" } }],
      einsaetze: [], personen: [],
      // Un Zeiger CLOS dont l'origine est « vorschlag » : c'est la mémoire
      // du refus, et c'est elle qui empêche la proposition de revenir.
      zeiger: [{ wurzel: "w1", ziel: { art: "kasten", id: "2026-12-07|1" },
        rolle: "decktSchichten", herkunft: "vorschlag",
        geschlossenAm: "2026-12-08T10:00:00.000Z",
        grund: "nicht dieser Kasten" }],
    });
    expect(out.find((x) => x.ziel.id === "2026-12-07|1")).toBeFalsy();
  });
});

// ------------------------------------------------------------
//  bl-r2 — « Une pièce se joint, se relit et se retire — et l'état le DIT ».
//
//  DÉFAUT D'APP TROUVÉ LE 12.10 ET RÉPARÉ LE MÊME JOUR : le retrait refusé
//  faisait DISPARAÎTRE le bouton, sans un mot, dans un écran où ses deux
//  voisins immédiats sont grisés AVEC leur title. La règle était juste, sa
//  restitution ne l'était pas ([[refus-motif-obligatoire]],
//  [[garde-fou-cache-manque]]).
//
//  CE BANC GARDE LA RÉPARATION sur ses deux faces : le motif NOMMÉ côté règle
//  pure, et les deux écrans qui le montrent au lieu d'escamoter le geste.
// ------------------------------------------------------------
describe("bl-r2 · le retrait refusé reste, et il dit pourquoi", () => {
  const b = (o) => ({ status: "neu", autor: "Timon Neuber", abteilung: "bau", ...o });

  it("la règle nomme chacune de ses quatre causes", () => {
    expect(anlageEntfernenRefus(b({}), "Timon Neuber")).toBe(null);
    expect(anlageEntfernenRefus(b({ autor: "" }), "", "bau")).toBe(null);
    expect(anlageEntfernenRefus(b({}), "Wilfrid"))
      .toBe(ANLAGE_ENTFERNEN_REFUS.NICHT_VERFASSER);
    expect(anlageEntfernenRefus(b({ gelesenAm: "2026-12-08T09:00:00.000Z" }), "Timon Neuber"))
      .toBe(ANLAGE_ENTFERNEN_REFUS.GELESEN);
    expect(anlageEntfernenRefus(b({ status: "in_bearbeitung" }), "Timon Neuber"))
      .toBe(ANLAGE_ENTFERNEN_REFUS.NICHT_MEHR_NEU);
    expect(anlageEntfernenRefus(b({ archiviert: true }), "Timon Neuber"))
      .toBe(ANLAGE_ENTFERNEN_REFUS.ARCHIVIERT);
    // Chaque motif est une PHRASE, pas un code : c'est un title d'écran.
    for (const t of Object.values(ANLAGE_ENTFERNEN_REFUS)) {
      expect(t.length).toBeGreaterThan(20);
      expect(t.endsWith(".")).toBe(true);
    }
  });

  it("le droit n'est plus qu'une lecture du refus : une seule règle", () => {
    expect(darfAnlageEntfernen(b({}), "Timon Neuber")).toBe(true);
    expect(darfAnlageEntfernen(b({}), "Wilfrid")).toBe(false);
    expect(quelle("src/modules/koordination/logic.js"))
      .toContain("return anlageEntfernenRefus(b, akteur, drole) === null;");
  });

  it("le lecteur montre le bouton grisé avec son motif", () => {
    const src = quelle("src/modules/koordination/components/BerichtLeser.jsx");
    const i = src.indexOf('data-anker="bericht-leser-anlage-entfernen"');
    expect(i).toBeGreaterThan(0);
    const bloc = bisElementende(src, i);
    expect(bloc).toContain("disabled={!darfEntfernen}");
    expect(bloc).toContain("title={entfernenRefus ? tt(entfernenRefus)");
    // Et le geste ne dépend plus du droit pour EXISTER.
    expect(src).not.toContain("{onAnlageEntfernen && darfEntfernen && (");
  });

  it("l'écran d'entrée applique la même doctrine, pas une seconde", () => {
    const src = quelle("src/modules/koordination/components/BerichtEingang.jsx");
    expect(src).toContain("anlageEntfernenRefus(b, akteur, drole)");
    expect(src).toContain("disabled={!!entfernenRefus}");
    expect(src).toContain("title={entfernenRefus ? tt(entfernenRefus)");
  });

  it("les deux voisins du lecteur portaient déjà le refus et son motif", () => {
    const src = quelle("src/modules/koordination/components/BerichtLeser.jsx");
    for (const anker of ["bericht-leser-aufgabe-neu", "bericht-leser-aufgabe-verweis"]) {
      const i = src.indexOf(`data-anker="${anker}"`);
      expect(i).toBeGreaterThan(0);
      const bloc = bisElementende(src, i);
      expect(/disabled=/.test(bloc)).toBe(true);
      expect(/title=/.test(bloc)).toBe(true);
    }
  });

  it("les trois phrases neuves se disent dans les cinq langues", () => {
    const neuves = [ANLAGE_ENTFERNEN_REFUS.GELESEN, ANLAGE_ENTFERNEN_REFUS.NICHT_MEHR_NEU,
      ANLAGE_ENTFERNEN_REFUS.NICHT_VERFASSER];
    for (const l of ["fr", "en", "tr", "pl", "ro"]) {
      for (const t of neuves) {
        expect(auto[l][t], `${t} manque en ${l}`).toBeTruthy();
        expect(auto[l][t]).not.toBe(t);
      }
      // Et le quatrième motif REPREND une phrase que la maison disait déjà.
      expect(auto[l][ANLAGE_ENTFERNEN_REFUS.ARCHIVIERT]).toBeTruthy();
    }
  });
});

// ------------------------------------------------------------
//  bl-r3 — la seconde moitié de la recette n'a pas d'objet : l'écran
//  n'ouvre pas un lien, il en ACCROCHE un ; et il n'a pas de notion de
//  « référence morte ».
// ------------------------------------------------------------
describe("bl-r3 · l'écran accroche une tâche, il n'ouvre pas un lien mort", () => {
  const src = quelle("src/modules/koordination/components/BerichtLeser.jsx");

  it("bericht-leser-aufgabe-verweis est « Verknüpfen »", () => {
    const i = src.indexOf('data-anker="bericht-leser-aufgabe-verweis"');
    expect(bisElementende(src, i)).toContain('tt("Verknüpfen")');
  });

  it("l'écran ne connaît que « pas lues » — aucune notion de référence morte", () => {
    expect(src).toContain('data-anker="bericht-leser-aufgabe-unbekannt"');
    expect(src).toContain('tt("Die Aufgaben konnten nicht gelesen werden.")');
    expect(/verweisTot|refTot|verwaist/i.test(src)).toBe(false);
  });
});
