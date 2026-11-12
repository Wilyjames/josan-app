// ============================================================
//  S1 · LE MODELE DOCUMENTAIRE DE LA SCHICHT — PREMIER ETAGE (la regle).
//
//  29.09.2026, clause 231 du Wortlaut. La specification n'est pas une idee :
//  ce sont les trois manuels Cockpit (clause 230),
//  docs/handbuch/leistungsnachweis/lnw-fwd-cockpit.html, lnw-fsg-cockpit.html
//  et lnw-infrago-cockpit.html. Chaque cas de ce banc cite la regle du manuel
//  qu'il mesure, et les chiffres sont CEUX des manuels, jamais des chiffres
//  ronds choisis pour faire joli.
//
//  DEUXIEME ETAGE : `s1.nachweis-schirm.test.js`, qui rend l'ecran.
//
//  CE QUE CE BANC NE PEUT PAS PROUVER. Il ne rend aucun pixel et il n'imprime
//  aucun PDF : il mesure la REGLE et l'ALLER-RETOUR. Que le formulaire
//  imprime soit juste reste du a la mission L1, qui relira ses PDF par
//  pdfjs-dist. Un banc n'est pas un navigateur, et il n'est pas une
//  imprimante non plus.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import * as XLSX from "xlsx";

// ------------------------------------------------------------
//  POURQUOI CE MOCK, ET POURQUOI IL EST SI ETROIT.
//
//  `exportWorkbook` se termine par `XLSX.writeFile(...)` : c'est un
//  TELECHARGEMENT de navigateur, et dans un banc il n'y a ni dossier de
//  telechargement ni `fs` cable dans le build ESM de xlsx. On remplace donc la
//  SEULE fonction qui touche le monde, et on garde tout le reste de la
//  bibliotheque — `write`, `read`, `utils` — intact.
//
//  L OBJET DE L ESSAI RESTE LE VRAI (n°15, « un PASS qui commente le
//  desastre ») : le classeur mesure est celui que `exportWorkbook` a
//  REELLEMENT construit, cellule par cellule, puis serialise et relu par les
//  fonctions de la bibliotheque. Rien du chemin d'export n'est simule.
// ------------------------------------------------------------
vi.mock("xlsx", async (echt) => {
  const m = await echt();
  return { ...m, writeFile: (wb) => { globalThis.__s1_wb = wb; } };
});
import {
  VORLAGE, MATERIAL_MODUS, MATERIAL_STATUS, AUFTRAGNEHMER, ARTIKEL_KATALOG,
  nachweisNormalisieren, nachweisLeer, lnwTagNormalisieren, lnwTagLeer,
  materialZeileNormalisieren, kopfNormalisieren, buchstabeVon, buchstabeFuer,
  zahlVon, tagVon, vorlageVon, modusVon, artikelVon, spaltenVorlage,
  vorlageSetzen, kopfSetzen, buendelSetzen, materialSetzen, materialEntfernen,
  sakraSetzen, gemeldetSetzen, bemerkungLnwSetzen, lnwBuchstabeSetzen,
  sakraVorschlag, zahlSchreiben,
  vorschauStatusAmTag, vorschauMengeAmTag, vorschauPosten, vorschauBemerkung,
  vorschauSpalten, vorschauPause, vorschauSakraZeile, feldErklaerung, vorlageHatPersonalnummer,
  KOPF_FELDER,
} from "../lib/nachweis.js";
import { packWeek, unpackWeek, emptyBlock, zusatzNormalisieren } from "../lib/woche.js";
import { zusatzNormalisieren as zusatzNormalisierenModul, istLeererZusatz } from "../modules/einsatzsteuerung/zusatz.js";
import { exportWorkbook, parseWorkbook } from "../lib/excel.js";
import { weekToRows, rowsToWeek } from "../data/repositories/planung.js";

// Le cas des manuels, mot pour mot : Hanau, A746331, materiel commande du 15
// au 20.06.2026. Les fixtures sont INVENTEES et ne portent aucune donnee
// personnelle — « Beispiel, Chris » est le nom que les manuels eux-memes
// impriment dans leur exemple.
const VON = "2026-06-15", BIS = "2026-06-20";
const bestellung = (over = {}) => ({
  artikel: "sh2", menge: 2, einheit: "st", von: VON, bis: BIS,
  modus: MATERIAL_MODUS.AUFENTHALT, ...over,
});

describe("① la forme : rien ne s'invente, et une valeur hors catalogue s'efface", () => {
  it("un Nachweis vide vaut null, et il ne gonfle pas la semaine", () => {
    // La porte de la clef `n` : tant qu'elle rend null, le bloc compact ne
    // gagne pas une clef et une semaine ancienne se relit sans changer d'octet.
    expect(nachweisNormalisieren(null)).toBeNull();
    expect(nachweisNormalisieren({})).toBeNull();
    expect(nachweisNormalisieren({ kunde: "   ", vorlage: "", material: [] })).toBeNull();
    expect(nachweisLeer({ kopf: { anr: "" } })).toBe(true);
  });

  it("une Vorlage hors des trois s'efface, elle ne retombe pas sur un défaut", () => {
    // n°450, « un inconnu montré comme un fait » : rabattre sur InfraGO
    // affirmerait un gabarit que personne n'a choisi.
    expect(vorlageVon("InfraGO")).toBe(VORLAGE.INFRAGO);
    expect(vorlageVon("FSG")).toBe(VORLAGE.FSG);
    expect(vorlageVon("infrago")).toBe("");
    expect(vorlageVon("DB Netz")).toBe("");
    expect(nachweisNormalisieren({ vorlage: "DB Netz" })).toBeNull();
  });

  it("un mode hors des deux s'efface : une commande ne sait alors pas si le matériel reste", () => {
    expect(modusVon("aufenthalt")).toBe(MATERIAL_MODUS.AUFENTHALT);
    expect(modusVon("TAEGLICH")).toBe(MATERIAL_MODUS.TAEGLICH);
    // Le jeton stocké s'écrit SANS tréma (`taeglich`), et « täglich » n'est
    // donc pas une valeur du catalogue : c'est le LIBELLÉ que l'écran affiche,
    // et l'écran pose le jeton, jamais son libellé. Le rabattre ici ouvrirait
    // la porte à une troisième orthographe le jour d'une sixième langue.
    expect(modusVon("täglich")).toBe("");
    expect(modusVon("manchmal")).toBe("");
  });

  it("zéro n'est jamais un défaut : une quantité inconnue reste null", () => {
    // Interdit n°9 de DESIGN-PREMIUM : « ni un zéro à la place d'un inconnu ».
    expect(zahlVon("")).toBeNull();
    expect(zahlVon(null)).toBeNull();
    expect(zahlVon("beaucoup")).toBeNull();
    expect(zahlVon(-3)).toBeNull();
    expect(zahlVon(true)).toBeNull();
    // Mais zéro TAPÉ est une décision, et il se garde.
    expect(zahlVon(0)).toBe(0);
    expect(zahlVon("0")).toBe(0);
    // La virgule allemande est ce qu'on tape sur ce clavier.
    expect(zahlVon("8,5")).toBe(8.5);
  });

  it("une date illisible disparaît, elle ne devient pas aujourd'hui", () => {
    expect(tagVon("2026-06-15")).toBe("2026-06-15");
    expect(tagVon("15.06.2026")).toBe("");
    expect(tagVon("")).toBe("");
    expect(tagVon(new Date(2026, 5, 15))).toBe("2026-06-15");
  });

  it("une lettre de gabarit est UNE majuscule, sinon rien", () => {
    // Les deux légendes n'emploient qu'une lettre. Une saisie à deux
    // caractères serait une faute qu'on imprimerait sur un document facturé.
    expect(buchstabeVon("c")).toBe("C");
    expect(buchstabeVon("C")).toBe("C");
    expect(buchstabeVon("CA")).toBe("");
    expect(buchstabeVon("3")).toBe("");
    expect(buchstabeVon("")).toBe("");
  });

  it("une ligne de commande survit sans sa période, et l'aperçu dit ce qui manque", () => {
    // Elle disparaît seulement quand il ne reste NI article NI quantité :
    // jeter en silence ce que quelqu'un vient de taper serait pire que la garder.
    const z = materialZeileNormalisieren({ artikel: "sh2", menge: 2 });
    expect(z).toMatchObject({ artikel: "sh2", menge: 2, einheit: "st" });
    expect(z.von).toBeUndefined();
    expect(materialZeileNormalisieren({ artikel: "", menge: "" })).toBeNull();
  });

  it("une période à l'envers se remet dans l'ordre, elle ne se refuse pas", () => {
    const z = materialZeileNormalisieren(bestellung({ von: BIS, bis: VON }));
    expect(z.von).toBe(VON);
    expect(z.bis).toBe(BIS);
  });

  it("un article hors catalogue garde son texte : il partira dans la remarque", () => {
    const z = materialZeileNormalisieren({ artikel: "Signalbrücke XY", menge: 1 });
    expect(z.artikel).toBe("Signalbrücke XY");
    expect(artikelVon("Signalbrücke XY")).toBeNull();
  });

  it("le Kopf garde l'ordre de saisie des Bündelnummern et perd ses doublons", () => {
    const k = kopfNormalisieren({ anr: "A746331", buendel: ["251208", "", "76252295", "251208"] });
    expect(k.buendel).toEqual(["251208", "76252295"]);
    expect(kopfNormalisieren({ anr: "  " })).toBeNull();
  });

  it("la liste des Bündelnummern se pose et se vide par son propre geste", () => {
    // L'écran la saisit en textarea, une par ligne : les lignes vides du
    // milieu ne comptent pas, et tout vider retire le champ.
    const n1 = buendelSetzen(null, ["251208", "", "76252295"]);
    expect(n1.kopf.buendel).toEqual(["251208", "76252295"]);
    const n2 = buendelSetzen(n1, []);
    expect(n2).toBeNull();
    // Elle n'efface pas ce qui l'entoure.
    const n3 = buendelSetzen(kopfSetzen(null, "anr", "A746331"), ["251208"]);
    expect(n3.kopf).toEqual({ anr: "A746331", buendel: ["251208"] });
  });
});

describe("② les trois manuels : la Vorlage, l'Auftragnehmer, les colonnes", () => {
  it("FSG est le formulaire FWD avec « FSG GmbH » comme Auftragnehmer", () => {
    // Manuel FSG, « Zuordnung der Felder » : « Bei FSG steht als Auftragnehmer
    // FSG GmbH statt Josan GmbH. Die Vorlage wird nie verändert. »
    expect(AUFTRAGNEHMER[VORLAGE.FWD]).toBe("Josan GmbH");
    expect(AUFTRAGNEHMER[VORLAGE.FSG]).toBe("FSG GmbH");
    expect(AUFTRAGNEHMER[VORLAGE.INFRAGO]).toBe("Josan GmbH");
    expect(spaltenVorlage(VORLAGE.FSG)).toEqual(spaltenVorlage(VORLAGE.FWD));
  });

  it("les six colonnes du FWD et les TROIS de l'InfraGO, dans l'ordre du formulaire", () => {
    expect(spaltenVorlage(VORLAGE.FWD).map((s) => s.id))
      .toEqual(["mfw", "einschaltstellen", "handeinschalter", "baustellenlaenge", "sh2", "warngeber"]);
    // CLAUSES 233 ET 238 (29.09) : « GS/SR » n'existe pas, la colonne est
    // GSM-R ; les colonnes WGH et EB sont retirées, « le reste tu garde ».
    expect(spaltenVorlage(VORLAGE.INFRAGO).map((s) => s.id))
      .toEqual(["gsmr", "eg", "sh2"]);
    // Un gabarit inconnu n'a AUCUNE colonne, et pas une colonne inventée.
    expect(spaltenVorlage("")).toEqual([]);
  });

  it("sur le FWD, EG et WGH n'ont PAS de colonne — c'est le Wortlaut, pas le formulaire", () => {
    // Le formulaire FWD porte pourtant une colonne « Warngeber ». Le manuel
    // FWD, repère 8 : « Material, für das diese Vorlage keine Spalte hat
    // (Erdungsgarnitur, Warnsignalgeber), steht nur hier. » Warngeber et
    // Warnsignalgeber sont deux choses, et le Wortlaut tranche.
    expect(artikelVon("eg").spalte[VORLAGE.FWD]).toBeNull();
    expect(artikelVon("wgh").spalte[VORLAGE.FWD]).toBeNull();
    expect(artikelVon("warngeber").spalte[VORLAGE.FWD]).toBe("warngeber");
    // Sur l'InfraGO, EG garde sa colonne et FA n'en a pas. Clause 238 ③ : WGH
    // et EB ont perdu la leur des DEUX côtés — l'article reste, le matériel
    // existe et se commande, mais il part désormais en remarque seule.
    expect(artikelVon("eg").spalte[VORLAGE.INFRAGO]).toBe("eg");
    expect(artikelVon("wgh").spalte[VORLAGE.INFRAGO]).toBeNull();
    expect(artikelVon("eb").spalte[VORLAGE.INFRAGO]).toBeNull();
    expect(artikelVon("fa").spalte[VORLAGE.INFRAGO]).toBeNull();
    expect(artikelVon("fa").spalte[VORLAGE.FWD]).toBe("baustellenlaenge");
  });

  it("« GS/SR » n'existe plus : la colonne est GSM-R, et sa question est close", () => {
    // Clause 233, le propriétaire : « GS/SR -> c est GSMR..c est une erreur que tu as
    // fait corrige ( LN Infrago) ». L'article `gsr` et sa question ouverte
    // disparaissent ; `gsmr` prend sa place, en pièces, sans aucun « offen ».
    expect(artikelVon("gsr")).toBeNull();
    const gsmr = artikelVon("gsmr");
    expect(gsmr.spalte[VORLAGE.INFRAGO]).toBe("gsmr");
    expect(gsmr.kuerzel).toBe("GSM-R");
    expect(gsmr.offen).toBeUndefined();
    // Aucun AUTRE article du catalogue ne vise cette colonne.
    const visent = ARTIKEL_KATALOG.filter((a) => a.spalte[VORLAGE.INFRAGO] === "gsmr");
    expect(visent.map((a) => a.id)).toEqual(["gsmr"]);
  });

  it("GSM-R ne quitte JAMAIS sa colonne — pas même quand il est seul ce jour-là", () => {
    // Clause 238 ④ : « le gsmr ne doit pas etre ecrit dans la ligne du
    // bemerkung ». Il ne s'y écrit pas, et il n'y laisse pas non plus un
    // statut orphelin : « Vorhaltung » sans rien devant se lirait comme une
    // valeur dont on a perdu le sujet.
    const mat = [bestellung({ artikel: "gsmr", menge: 1 })];
    expect(vorschauBemerkung({ vorlage: VORLAGE.INFRAGO, material: mat, tag: "2026-06-17" })).toBe("");
    const { spalten } = vorschauSpalten({ vorlage: VORLAGE.INFRAGO, material: mat, tag: "2026-06-17" });
    expect(Object.fromEntries(spalten.map((s) => [s.id, s.wert])).gsmr).toBe(1);
    // …et avec du matériel à côté, la remarque nomme l'autre et tait le GSM-R.
    const mit = [...mat, bestellung({ artikel: "sh2", menge: 2 })];
    expect(vorschauBemerkung({ vorlage: VORLAGE.INFRAGO, material: mit, tag: "2026-06-17" }))
      .toBe("2 x Sh2, Vorhaltung");
  });

  it("Wortlaut 250 (3) — l'interne Nr. n'attend plus personne : texte libre, saisi pendant la planification", () => {
    // « 3 texte libre..on va l ecrire pendant la planification » (le propriétaire,
    // 29.09 au soir). La question était ouverte et l'explication de l'écran le
    // disait ; elle est tranchée, et l'écran doit dire la RÉPONSE : ce que le
    // champ est (un texte libre) et OÙ il se saisit (le Schicht-Detail).
    const wozu = String(feldErklaerung("interneNr").wozu);
    expect(wozu, "l'écran ne renvoie plus à une décision à prendre").not.toMatch(/le propriétaire/);
    expect(wozu, "…ni à une forme encore à clarifier").not.toMatch(/zu klären|noch zu/i);
    expect(wozu, "c'est un texte libre, et le champ le dit").toMatch(/freier Text/);
    expect(wozu, "et il dit où il se saisit").toMatch(/Schicht-Detail/);
    // Le champ existe toujours et il n'invente rien : il reste dans les sept
    // champs du Kopf, à remplir à la main.
    expect(KOPF_FELDER).toContain("interneNr");
    // Un champ sans explication n'en reçoit pas une générique.
    expect(feldErklaerung("gibtsnicht")).toBeNull();
  });

  // 01.10.2026 · Wortlaut 313 — « Comment se fait il que tu sais que c est un
  // kunde infrago mais u parle de vorlage Fsg/Fwd? » : l explication suit la
  // Vorlage, et une colonne que le gabarit n a pas ne reçoit aucune phrase.
  it("Wortlaut 313 : l explication parle de LA Vorlage, et se tait sur une colonne que le gabarit n a pas", () => {
    expect(feldErklaerung("personalnummer", "InfraGO")).toBeNull();
    expect(feldErklaerung("personalnummer", "FWD").landet).toBe("LNW · Personalnummer");
    expect(feldErklaerung("personalnummer", "FSG").landet).toBe("LNW · Personalnummer");
    expect(feldErklaerung("personalnummer", "FWD").landet).not.toMatch(/FSG|InfraGO/);
    expect(feldErklaerung("lnwBuchstabe", "InfraGO").landet).toBe("LNW · Tätigkeit");
    expect(feldErklaerung("lnwBuchstabe", "FWD").landet).toBe("LNW · beschäftigt als");
    // sans Vorlage : la phrase générale, et jamais null pour un champ connu
    expect(feldErklaerung("personalnummer").landet).toContain("Personalnummer");
    expect(feldErklaerung("personalnummer", "Unbekannt").landet).toContain("Personalnummer");
    expect(vorlageHatPersonalnummer("InfraGO")).toBe(false);
    expect(vorlageHatPersonalnummer("FWD")).toBe(true);
    expect(vorlageHatPersonalnummer("FSG")).toBe(true);
    expect(vorlageHatPersonalnummer("")).toBeNull();
    expect(vorlageHatPersonalnummer("Unbekannt")).toBeNull();
  });
});

describe("③ la recette des manuels : le statut du matériel jour par jour", () => {
  it("séjour du 15 au 20 : Aufbau le 15, Vorhaltung du 16 au 19, Abbau le 20", () => {
    // Manuels, regle 1, « Beispiel, 1. Fall ».
    const b = bestellung();
    expect(vorschauStatusAmTag(b, "2026-06-15")).toBe(MATERIAL_STATUS.AUFBAU);
    for (const t of ["2026-06-16", "2026-06-17", "2026-06-18", "2026-06-19"]) {
      expect(vorschauStatusAmTag(b, t)).toBe(MATERIAL_STATUS.VORHALTUNG);
    }
    expect(vorschauStatusAmTag(b, "2026-06-20")).toBe(MATERIAL_STATUS.ABBAU);
  });

  it("le même en mode quotidien : « Aufbau und Abbau » chaque jour", () => {
    // Manuels, regle 1, « Beispiel, 2. Fall » : « Jeder Arbeitstag ist ein
    // eigener Auf- und Abbau. »
    const b = bestellung({ modus: MATERIAL_MODUS.TAEGLICH });
    for (const t of ["2026-06-15", "2026-06-17", "2026-06-20"]) {
      expect(vorschauStatusAmTag(b, t)).toBe(MATERIAL_STATUS.AUFBAU_UND_ABBAU);
    }
  });

  it("hors période, rien : le matériel n'est pas là ce jour-là", () => {
    const b = bestellung();
    expect(vorschauStatusAmTag(b, "2026-06-14")).toBeNull();
    expect(vorschauStatusAmTag(b, "2026-06-21")).toBeNull();
  });

  it("sans période ou sans mode, le statut est null — jamais « Vorhaltung » supposé", () => {
    expect(vorschauStatusAmTag(bestellung({ modus: "" }), "2026-06-17")).toBeNull();
    expect(vorschauStatusAmTag(bestellung({ von: "", bis: "" }), "2026-06-17")).toBeNull();
    expect(vorschauStatusAmTag(bestellung(), "")).toBeNull();
  });

  it("un jour unique en séjour est « Aufbau und Abbau », pas l'un des deux", () => {
    // « Material wird am gleichen Tag montiert und demontiert » est mot pour
    // mot ce qui se passe quand von vaut bis. Ni « Aufbau » ni « Abbau » seul
    // ne serait vrai.
    const b = bestellung({ von: "2026-06-15", bis: "2026-06-15" });
    expect(vorschauStatusAmTag(b, "2026-06-15")).toBe(MATERIAL_STATUS.AUFBAU_UND_ABBAU);
  });
});

describe("④ la recette des manuels : la quantité déclarée par la Sakra", () => {
  it("6 commandés, 8 déclarés : 8, et la différence est NOMMÉE", () => {
    // Manuels, regle 3 : « 8 x Sh2-Scheiben (6 bestellt, 2 zusätzlich) ».
    const m = vorschauMengeAmTag(6, 8);
    expect(m).toEqual({ menge: 8, bestellt: 6, gemeldet: 8, zusatz: 2 });
    expect(vorschauPosten(bestellung({ menge: 6 }), 8))
      .toBe("8 x Sh2 (6 bestellt, 2 zusätzlich)");
  });

  it("4 commandés, 3 utilisés : la commandée reste, et rien ne s'explique", () => {
    const m = vorschauMengeAmTag(4, 3);
    expect(m).toEqual({ menge: 4, bestellt: 4, gemeldet: 3, zusatz: 0 });
    expect(vorschauPosten(bestellung({ menge: 4 }), 3)).toBe("4 x Sh2");
  });

  it("aucune des deux valeurs : null — « keine Menge wird gerundet oder ergänzt »", () => {
    expect(vorschauMengeAmTag(null, null)).toBeNull();
    expect(vorschauMengeAmTag("", "")).toBeNull();
  });

  it("déclarée sans commandée : la déclarée vaut, et elle n'invente pas de commande", () => {
    expect(vorschauMengeAmTag(null, 3)).toEqual({ menge: 3, bestellt: null, gemeldet: 3, zusatz: 0 });
  });

  it("l'unité décide du séparateur : « 350 m FA » et « 2 x Sh2 »", () => {
    expect(vorschauPosten(bestellung({ artikel: "fa", menge: 350, einheit: "m" }), null)).toBe("350 m FA");
    expect(vorschauPosten(bestellung({ artikel: "mfw", menge: 8, einheit: "h" }), null)).toBe("8 h MFW");
    expect(zahlSchreiben(8.5)).toBe("8,5");
    expect(zahlSchreiben(350)).toBe("350");
    expect(zahlSchreiben(null)).toBe("");
  });
});

describe("⑤ la remarque de la ligne de la Sakra, telle que le manuel l'écrit", () => {
  const MATERIAL_INFRAGO = [
    bestellung({ artikel: "sh2", menge: 2 }),
    bestellung({ artikel: "eg", menge: 2 }),
    bestellung({ artikel: "fa", menge: 350, einheit: "m" }),
  ];

  it("« 2 x Sh2, 2 x EG, 350 m FA, Vorhaltung » le 17", () => {
    expect(vorschauBemerkung({ material: MATERIAL_INFRAGO, tag: "2026-06-17" }))
      .toBe("2 x Sh2, 2 x EG, 350 m FA, Vorhaltung");
  });

  it("le statut vient EN DERNIER, et le texte libre juste avant lui", () => {
    expect(vorschauBemerkung({ material: MATERIAL_INFRAGO, tag: "2026-06-15", freitext: "Zugang über Tor 3" }))
      .toBe("2 x Sh2, 2 x EG, 350 m FA, Zugang über Tor 3, Aufbau");
  });

  it("une quantité déclarée plus grande s'explique DANS la remarque", () => {
    const gemeldet = [{ artikel: "sh2", menge: 8 }];
    const mat = [bestellung({ artikel: "sh2", menge: 6 })];
    expect(vorschauBemerkung({ material: mat, tag: "2026-06-17", gemeldet }))
      .toBe("8 x Sh2 (6 bestellt, 2 zusätzlich), Vorhaltung");
  });

  it("aucun matériel ce jour-là : remarque VIDE, pas le mot « Vorhaltung » tout seul", () => {
    expect(vorschauBemerkung({ material: MATERIAL_INFRAGO, tag: "2026-06-25" })).toBe("");
    expect(vorschauBemerkung({ material: [], tag: "2026-06-17" })).toBe("");
  });

  it("une commande sans période ne se glisse pas dans le document « au cas où »", () => {
    const mat = [bestellung({ artikel: "sh2", menge: 2 }), { artikel: "eb", menge: 1 }];
    expect(vorschauBemerkung({ material: mat, tag: "2026-06-17" })).toBe("2 x Sh2, Vorhaltung");
  });
});

describe("⑥ les colonnes remplies : ce qui a une colonne, et ce qui part en remarque", () => {
  const MATERIAL = [
    bestellung({ artikel: "sh2", menge: 2 }),
    bestellung({ artikel: "eg", menge: 2 }),
    bestellung({ artikel: "fa", menge: 350, einheit: "m" }),
  ];

  it("InfraGO : Sh2 et EG en colonne, FA seulement en remarque", () => {
    const { spalten, nurBemerkung } = vorschauSpalten({ vorlage: VORLAGE.INFRAGO, material: MATERIAL, tag: "2026-06-17" });
    const par = Object.fromEntries(spalten.map((s) => [s.id, s.wert]));
    expect(par.sh2).toBe(2);
    expect(par.eg).toBe(2);
    // Une colonne vide vaut null, JAMAIS zéro : au donneur d'ordre, les deux
    // ne disent pas la même chose.
    expect(par.gsmr).toBeNull();
    // Clause 238 ③ : il n'y a plus de colonne WGH sur ce formulaire.
    expect(par.wgh).toBeUndefined();
    expect(nurBemerkung.map((x) => x.artikel)).toEqual(["fa"]);
    // …et chaque repli porte son MOTIF nommé : « ce gabarit n'a pas de colonne
    // pour cet article », et non un silence.
    expect(nurBemerkung.map((x) => x.grund)).toEqual(["ohne_spalte"]);
  });

  it("FWD : FA prend la Baustellenlänge, EG part en remarque", () => {
    const { spalten, nurBemerkung } = vorschauSpalten({ vorlage: VORLAGE.FWD, material: MATERIAL, tag: "2026-06-17" });
    const par = Object.fromEntries(spalten.map((s) => [s.id, s.wert]));
    expect(par.baustellenlaenge).toBe(350);
    expect(par.sh2).toBe(2);
    expect(nurBemerkung.map((x) => x.artikel)).toEqual(["eg"]);
  });

  it("un article hors catalogue ne reçoit jamais de colonne", () => {
    const mat = [bestellung({ artikel: "Signalbrücke XY", menge: 1 })];
    const { spalten, nurBemerkung } = vorschauSpalten({ vorlage: VORLAGE.INFRAGO, material: mat, tag: "2026-06-17" });
    expect(spalten.every((s) => s.wert === null)).toBe(true);
    expect(nurBemerkung).toHaveLength(1);
  });

  it("sans gabarit, aucune colonne — et donc tout part en remarque", () => {
    const { spalten, nurBemerkung } = vorschauSpalten({ vorlage: "", material: MATERIAL, tag: "2026-06-17" });
    expect(spalten).toEqual([]);
    expect(nurBemerkung).toHaveLength(3);
  });
});

describe("⑦ la pause du formulaire : 30 jusqu'à 10 h, 60 au-delà", () => {
  it("22:00 → 06:30 fait 8 h 30 : 30 minutes", () => {
    // La nuit est le cas COURANT du métier, pas une exception.
    expect(vorschauPause("22:00", "06:30")).toBe(30);
  });
  it("21:00 → 09:45 fait 12 h 45 : 60 minutes", () => {
    expect(vorschauPause("21:00", "09:45")).toBe(60);
  });
  it("exactement 10 h reste à 30 minutes ; une minute de plus passe à 60", () => {
    expect(vorschauPause("06:00", "16:00")).toBe(30);
    expect(vorschauPause("06:00", "16:01")).toBe(60);
  });
  it("sans heure, null — une pause supposée serait une heure de travail supposée", () => {
    expect(vorschauPause("", "06:30")).toBeNull();
    expect(vorschauPause("22h", "06:30")).toBeNull();
    expect(vorschauPause("25:00", "06:30")).toBeNull();
  });
});

describe("⑧ la lettre du gabarit : la surcharge d'abord, la table du Kunde ensuite", () => {
  it("la surcharge de la cellule prime", () => {
    expect(buchstabeFuer({ ueberschrieben: "K", vomKunden: "C" }))
      .toMatchObject({ buchstabe: "K", quelle: "schicht" });
  });
  it("sans surcharge, la table du Kunde", () => {
    expect(buchstabeFuer({ vomKunden: "C" })).toMatchObject({ buchstabe: "C", quelle: "kunde" });
  });
  it("sans ni l'une ni l'autre : AUCUNE lettre, et le motif est nommé", () => {
    const r = buchstabeFuer({ grund: "„O“ heißt auf dem FWD „Schaltantragsteller“" });
    expect(r.buchstabe).toBe("");
    expect(r.grund).toMatch(/Schaltantragsteller/);
    // Sans motif fourni, il y en a quand même un : un refus dit toujours pourquoi.
    expect(buchstabeFuer({}).grund).toBeTruthy();
  });
});

describe("⑨ la Sakra du jour : une PROPOSITION, jamais une écriture", () => {
  const equipe = [
    { id: "p1", name: "Beispiel, Ahmed", funktion: "100 SI" },
    { id: "p2", name: "Beispiel, Chris", funktion: "150 SA" },
    { id: "p3", name: "Demo, Yusuf", funktion: "300 SAS" },
  ];
  it("la première fonction 150 (Sakra) est proposée avant une 300 (SAS)", () => {
    expect(sakraVorschlag(equipe).id).toBe("p2");
  });
  it("sans Sakra, la SAS est proposée", () => {
    expect(sakraVorschlag([equipe[0], equipe[2]]).id).toBe("p3");
  });
  it("personne à proposer : null, et l'écran le dit au lieu de désigner le premier venu", () => {
    expect(sakraVorschlag([equipe[0]])).toBeNull();
    expect(sakraVorschlag([])).toBeNull();
    expect(sakraVorschlag(null)).toBeNull();
  });
  it("une proposition n'écrit RIEN : tant que personne n'a posé, lnw.sakra est absent", () => {
    expect(lnwTagNormalisieren({})).toBeNull();
    expect(lnwTagLeer(null)).toBe(true);
  });
});

describe("⑩ les gestes : purs, et ils effacent quand on vide", () => {
  it("vider un champ l'EFFACE : c'est un geste, pas une absence", () => {
    const n1 = vorlageSetzen(null, { kunde: "DB InfraGO AG", vorlage: VORLAGE.INFRAGO });
    expect(n1).toMatchObject({ kunde: "DB InfraGO AG", vorlage: VORLAGE.INFRAGO });
    const n2 = vorlageSetzen(n1, { vorlage: "" });
    expect(n2.vorlage).toBeUndefined();
    expect(n2.kunde).toBe("DB InfraGO AG");
    // Tout vider ramène à null : le Kasten ne garde pas une coquille.
    expect(vorlageSetzen(n2, { kunde: "" })).toBeNull();
  });

  it("un champ de Kopf inconnu est REFUSÉ, et son motif reste traduisible", () => {
    // Le nom du champ voyage SUR l'erreur, pas dans sa phrase : concaténé, il
    // aurait fabriqué une phrase différente à chaque appel, et `tt()` n'aurait
    // jamais trouvé de clef — de l'allemand pour un lecteur turc.
    expect(() => kopfSetzen(null, "bahnhofsname", "Hanau")).toThrow("Dieses Feld gehört nicht zum Kopf des Nachweises");
    try { kopfSetzen(null, "bahnhofsname", "Hanau"); } catch (e) { expect(e.feld).toBe("bahnhofsname"); }
  });

  it("l'entrée n'est jamais touchée : les gestes rendent du neuf", () => {
    const n = nachweisNormalisieren({ kunde: "DB InfraGO AG", material: [bestellung()] });
    const avant = JSON.stringify(n);
    materialSetzen(n, 0, bestellung({ menge: 9 }));
    materialEntfernen(n, 0);
    kopfSetzen(n, "anr", "A746331");
    expect(JSON.stringify(n)).toBe(avant);
  });

  it("vider une ligne de matériel la retire ; un index hors liste AJOUTE", () => {
    const n1 = materialSetzen(null, -1, bestellung());
    expect(n1.material).toHaveLength(1);
    const n2 = materialSetzen(n1, 99, bestellung({ artikel: "eg", menge: 2 }));
    expect(n2.material.map((m) => m.artikel)).toEqual(["sh2", "eg"]);
    const n3 = materialSetzen(n2, 0, { artikel: "", menge: "" });
    expect(n3.material.map((m) => m.artikel)).toEqual(["eg"]);
    expect(() => materialEntfernen(n3, 7)).toThrow(/Materialzeile/);
  });

  it("une quantité vidée RETIRE la déclaration : « rien déclaré » n'est pas « déclaré zéro »", () => {
    const z1 = gemeldetSetzen(null, "sh2", 8);
    expect(z1.lnw.gemeldet).toEqual([{ artikel: "sh2", menge: 8 }]);
    const z2 = gemeldetSetzen(z1, "sh2", 0);
    expect(z2.lnw.gemeldet).toEqual([{ artikel: "sh2", menge: 0 }]);
    const z3 = gemeldetSetzen(z2, "sh2", "");
    expect(z3).toBeNull();
    expect(() => gemeldetSetzen(null, "", 3)).toThrow(/Artikel/);
  });

  it("un lnw vidé quitte le z, et un z vidé vaut null", () => {
    const z1 = sakraSetzen({ sipla: "SiPla 2026-06" }, "p2");
    expect(z1).toMatchObject({ sipla: "SiPla 2026-06", lnw: { sakra: "p2" } });
    const z2 = sakraSetzen(z1, "");
    expect(z2.lnw).toBeUndefined();
    expect(z2.sipla).toBe("SiPla 2026-06");
    expect(bemerkungLnwSetzen(null, "")).toBeNull();
  });

  it("une lettre vide efface la surcharge : la personne retombe sur le Kunde", () => {
    const c1 = lnwBuchstabeSetzen({ funktion: "150 SA" }, "c");
    expect(c1.lnwBuchstabe).toBe("C");
    expect(lnwBuchstabeSetzen(c1, "").lnwBuchstabe).toBeUndefined();
    expect(lnwBuchstabeSetzen(c1, "CA").lnwBuchstabe).toBeUndefined();
  });
});

describe("⑪ l'aller-retour pack/unpack : les trois niveaux traversent sans perte", () => {
  const welt = () => {
    const b = emptyBlock();
    b.titles = ["Hanau", "Hanau", "Hanau", "", "", "", ""];
    b.nachweis = nachweisNormalisieren({
      kunde: "DB InfraGO AG", vorlage: VORLAGE.INFRAGO,
      kopf: { anr: "A746331", ort: "Hanau", sapIh: "520126092267", buendel: ["251208", "76252295"] },
      material: [bestellung(), bestellung({ artikel: "eg", menge: 2 })],
    });
    b.days[0].uhrzeit = "22:00-06:30";
    b.days[0].z = { lnw: { sakra: "p2", gemeldet: [{ artikel: "sh2", menge: 8 }], bemerkung: "Zugang über Tor 3" } };
    b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (
      d === 0 ? { funktion: "150 SA", gemeldet: "Beispiel, Chris", abgerechnet: "", auto: "", lnwBuchstabe: "C" }
        : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    return { tag: "15.06-21.06.26", monday: "2026-06-15T00:00:00.000Z", blocks: [b] };
  };

  it("le Kasten : le Nachweis revient entier", () => {
    const w = unpackWeek(packWeek(welt()));
    const n = w.blocks[0].nachweis;
    expect(n.kunde).toBe("DB InfraGO AG");
    expect(n.vorlage).toBe(VORLAGE.INFRAGO);
    expect(n.kopf.buendel).toEqual(["251208", "76252295"]);
    expect(n.material).toHaveLength(2);
    expect(n.material[0]).toMatchObject({ artikel: "sh2", menge: 2, von: VON, bis: BIS, modus: "aufenthalt" });
  });

  it("le jour : lnw revient entier, DANS z", () => {
    const w = unpackWeek(packWeek(welt()));
    const l = w.blocks[0].days[0].z.lnw;
    expect(l.sakra).toBe("p2");
    expect(l.gemeldet).toEqual([{ artikel: "sh2", menge: 8 }]);
    expect(l.bemerkung).toBe("Zugang über Tor 3");
  });

  it("la personne : lnwBuchstabe revient, et les index 4 à 6 ont été complétés", () => {
    const paquet = packWeek(welt());
    // Le contrat de la position : la lettre est à l'index 7, les index 4 à 6
    // ont été comblés à vide — la doctrine de zweitfunktion, qui comble 4-5.
    expect(paquet.blocks[0].p[0][0]).toHaveLength(8);
    expect(paquet.blocks[0].p[0][0][7]).toBe("C");
    const w = unpackWeek(paquet);
    expect(w.blocks[0].pers[0].perDay[0].lnwBuchstabe).toBe("C");
    // Les jours sans rien ne gagnent AUCUNE case.
    expect(paquet.blocks[0].p[0][1]).toHaveLength(4);
    expect(w.blocks[0].pers[0].perDay[1].lnwBuchstabe).toBeUndefined();
  });

  it("deux allers-retours donnent exactement la même chose", () => {
    const un = unpackWeek(packWeek(welt()));
    const deux = unpackWeek(packWeek(un));
    expect(JSON.stringify(deux)).toBe(JSON.stringify(un));
  });

  it("une semaine SANS Nachweis ne gagne pas un octet", () => {
    // L'invariant qui protège toutes les semaines déjà stockées : la clef `n`
    // n'apparaît pas, et la case 14 non plus.
    const b = emptyBlock();
    const paquet = packWeek({ tag: "15.06-21.06.26", monday: null, blocks: [b] });
    expect(Object.prototype.hasOwnProperty.call(paquet.blocks[0], "n")).toBe(false);
    // Treize champs, plus le `sid` que `leererTag` pose depuis F1 : quatorze.
    // La case 14 (le Zusatz) n'apparaît PAS, et c'est elle qu'on surveille.
    expect(paquet.blocks[0].d[0]).toHaveLength(14);
    const w = unpackWeek(paquet);
    expect(w.blocks[0].nachweis).toBeUndefined();
    expect(w.blocks[0].days[0].z).toBeUndefined();
  });

  it("un lnw seul suffit à garder la cellule : les deux normalisations s'accordent", () => {
    // LE DÉFAUT QUE CE CAS EMPÊCHE. Les deux normalisations du Zusatz jettent
    // ce qu'elles ne connaissent pas. Un lnw posé d'un seul côté serait parti
    // au premier enregistrement, SANS une erreur. Les deux citent désormais la
    // même règle, et ce cas mesure les deux.
    const z = { lnw: { sakra: "p2" } };
    expect(istLeererZusatz(z)).toBe(false);
    expect(zusatzNormalisieren(z)).toMatchObject({ lnw: { sakra: "p2" } });
    expect(zusatzNormalisierenModul(z)).toMatchObject({ lnw: { sakra: "p2" } });
    const b = emptyBlock();
    b.days[3].z = z;
    const paquet = packWeek({ tag: "15.06-21.06.26", monday: null, blocks: [b] });
    // La case 13 (sid) est COMPLÉTÉE avant que z ne soit poussé en 14 : sans
    // cela, z atterrirait en 13 et se relirait comme un sid.
    expect(paquet.blocks[0].d[3]).toHaveLength(15);
    expect(unpackWeek(paquet).blocks[0].days[3].z.lnw.sakra).toBe("p2");
  });

  it("un Nachweis illisible en entrée ne devient pas un Nachweis vide", () => {
    const b = emptyBlock();
    const paquet = packWeek({ tag: "15.06-21.06.26", monday: null, blocks: [b] });
    paquet.blocks[0].n = { vorlage: "Fantasie", kunde: "  " };
    expect(unpackWeek(paquet).blocks[0].nachweis).toBeUndefined();
  });
});

describe("⑫ l'aller-retour Excel : le classeur porte les trois niveaux", () => {
  const WOCHE = "15.06-21.06.26";
  const daten = () => {
    const b = emptyBlock();
    b.titles = Array(7).fill("Hanau");
    b.nachweis = nachweisNormalisieren({
      kunde: "DB InfraGO AG", vorlage: VORLAGE.INFRAGO,
      // Deux espaces dans le Kopf : la ligne `N` se lit par cellV et non par
      // vv, exactement pour cette raison. `vv` appelle clean, qui réduit les
      // espaces À L'INTÉRIEUR des chaînes du JSON.
      kopf: { anr: "A746331", ort: "Hanau  Hbf" },
      material: [bestellung()],
    });
    b.days[0].uhrzeit = "22:00-06:30";
    b.days[0].z = { lnw: { sakra: "p2", gemeldet: [{ artikel: "sh2", menge: 8 }] } };
    b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (
      d === 0 ? { funktion: "150 SA", gemeldet: "Beispiel, Chris", abgerechnet: "", auto: "", lnwBuchstabe: "C" }
        : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    return {
      weeks: [{ tag: WOCHE, monday: "2026-06-15T00:00:00.000Z", blocks: [b] }],
      stammdaten: { mitarbeiter: [], verbrauch: 0, preis: 0 },
    };
  };

  /** Le classeur que `exportWorkbook` a construit, capture au moment ou il
   *  partait au telechargement. */
  const gebaut = (d) => { globalThis.__s1_wb = null; exportWorkbook(d); return globalThis.__s1_wb; };
  const hinUndZurueck = (d = daten()) => {
    const buf = XLSX.write(gebaut(d), { type: "array", bookType: "xlsx" });
    return parseWorkbook(XLSX.read(buf, { type: "array", cellDates: true }));
  };

  it("le Nachweis du Kasten survit, ses deux espaces compris", () => {
    const { weeks } = hinUndZurueck();
    const n = weeks[0].blocks[0].nachweis;
    expect(n.kunde).toBe("DB InfraGO AG");
    expect(n.vorlage).toBe(VORLAGE.INFRAGO);
    expect(n.kopf.ort).toBe("Hanau  Hbf");
    expect(n.material[0]).toMatchObject({ artikel: "sh2", menge: 2, von: VON, bis: BIS });
  });

  it("le lnw du jour et la lettre de la personne survivent aussi", () => {
    const { weeks } = hinUndZurueck();
    expect(weeks[0].blocks[0].days[0].z.lnw).toMatchObject({
      sakra: "p2", gemeldet: [{ artikel: "sh2", menge: 8 }],
    });
    expect(weeks[0].blocks[0].pers[0].perDay[0].lnwBuchstabe).toBe("C");
  });

  it("un Kasten SANS Nachweis produit la même feuille qu'avant, ligne pour ligne", () => {
    // La garde de tous les classeurs déjà échangés : rien ne s'ajoute pour un
    // Kasten qui n'a rien à dire.
    const d = daten();
    delete d.weeks[0].blocks[0].nachweis;
    delete d.weeks[0].blocks[0].days[0].z;
    d.weeks[0].blocks[0].pers[0].perDay[0] = { funktion: "150 SA", gemeldet: "Beispiel, Chris", abgerechnet: "", auto: "" };
    const ws = gebaut(d).Sheets[WOCHE];
    const marken = [];
    for (let r = 1; r <= 80; r++) { const v = ws["A" + r]; if (v) marken.push(String(v.v)); }
    expect(marken).not.toContain("N");
    expect(marken).not.toContain("Z");
    const { weeks } = hinUndZurueck(d);
    expect(weeks[0].blocks[0].nachweis).toBeUndefined();
    expect(weeks[0].blocks[0].pers[0].perDay[0].lnwBuchstabe).toBeUndefined();
  });
});

describe("⑬ l'aller-retour par les TABLES P1 : le second chemin ne perd rien", () => {
  // LE CHEMIN QUE PERSONNE NE REGARDE. `packWeek` n'est pas le seul
  // enregistrement de la semaine : les tables P1 ont leur PROPRE sidecar
  // (`weekToRows` / `rowsToWeek`), et il recopie champ par champ. Un champ
  // neuf ajouté au seul `packWeek` serait donc parti en silence dès qu'une
  // semaine passe par le backend — le motif exact de la note « U0.1 » de ce
  // fichier, qui raconte le même défaut sur `maId`.
  const WOCHE = "15.06-21.06.26";
  const welt = () => {
    const b = emptyBlock();
    b.titles = Array(7).fill("Hanau");
    b.nachweis = nachweisNormalisieren({
      kunde: "DB InfraGO AG", vorlage: VORLAGE.INFRAGO,
      kopf: { anr: "A746331" }, material: [bestellung()],
    });
    b.days[0].uhrzeit = "22:00-06:30";
    b.days[0].z = { lnw: { sakra: "p2", gemeldet: [{ artikel: "sh2", menge: 8 }] } };
    b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (
      d === 0 ? { funktion: "150 SA", gemeldet: "Beispiel, Chris", abgerechnet: "", auto: "", lnwBuchstabe: "C" }
        : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    return { tag: WOCHE, monday: "2026-06-15T00:00:00.000Z", blocks: [b] };
  };

  it("le Nachweis du Kasten, le lnw du jour et la lettre traversent les tables", () => {
    const { schichten } = weekToRows(welt());
    const w = rowsToWeek(WOCHE, schichten);
    expect(w.blocks[0].nachweis).toMatchObject({
      kunde: "DB InfraGO AG", vorlage: VORLAGE.INFRAGO,
    });
    expect(w.blocks[0].nachweis.material[0]).toMatchObject({ artikel: "sh2", menge: 2, von: VON });
    expect(w.blocks[0].days[0].z.lnw).toMatchObject({ sakra: "p2", gemeldet: [{ artikel: "sh2", menge: 8 }] });
    expect(w.blocks[0].pers[0].perDay[0].lnwBuchstabe).toBe("C");
  });

  it("une semaine SANS rien de tout cela écrit la même colonne `notiz` qu'avant", () => {
    const d = welt();
    delete d.blocks[0].nachweis;
    delete d.blocks[0].days[0].z;
    d.blocks[0].pers[0].perDay[0] = { funktion: "150 SA", gemeldet: "Beispiel, Chris", abgerechnet: "", auto: "" };
    const { schichten } = weekToRows(d);
    const sidecar = JSON.parse(schichten[0].notiz).v2kv;
    expect(Object.prototype.hasOwnProperty.call(sidecar, "nw")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(sidecar, "z")).toBe(false);
    expect(sidecar.p[0]).toHaveLength(4);
    const w = rowsToWeek(WOCHE, schichten);
    expect(w.blocks[0].nachweis).toBeUndefined();
    expect(w.blocks[0].pers[0].perDay[0].lnwBuchstabe).toBeUndefined();
  });

  it("une lettre hors catalogue est EFFACÉE par les tables, pas rabattue", () => {
    const { schichten } = weekToRows(welt());
    const sidecar = JSON.parse(schichten[0].notiz).v2kv;
    sidecar.p[0][7] = "CA";
    schichten[0].notiz = JSON.stringify({ v2kv: sidecar });
    const w = rowsToWeek(WOCHE, schichten);
    expect(w.blocks[0].pers[0].perDay[0].lnwBuchstabe).toBeUndefined();
  });
});

describe("⑭ l'aperçu de la ligne de la Sakra, et ce qu'il refuse de taire", () => {
  const n = nachweisNormalisieren({
    kunde: "DB InfraGO AG", vorlage: VORLAGE.INFRAGO,
    kopf: { anr: "A746331", ort: "Hanau" },
    material: [bestellung(), bestellung({ artikel: "eg", menge: 2 }), bestellung({ artikel: "fa", menge: 350, einheit: "m" })],
  });

  it("la ligne complète, telle que le manuel l'imprime", () => {
    const z = vorschauSakraZeile({
      nachweis: n, lnwTag: { sakra: "p2" }, tag: "2026-06-17", wochentag: "MI",
      sakraName: "Beispiel, Chris", buchstabe: "C", von: "22:00", bis: "06:30",
    });
    expect(z.auftraggeber).toBe("DB Infrago AG");
    expect(z.auftragnehmer).toBe("Josan GmbH");
    // Le formulaire ne porte que le QUANTIÈME : mois et année sont au Kopf.
    expect(z.datum).toBe("17");
    expect(z.tag).toBe("MI");
    expect(z.pause).toBe(30);
    expect(z.bemerkung).toBe("2 x Sh2, 2 x EG, 350 m FA, Vorhaltung");
    expect(z.offen).toEqual([]);
  });

  it("FSG imprime « FSG GmbH », et garde le Kunde comme Auftraggeber", () => {
    const fsg = vorlageSetzen(n, { vorlage: VORLAGE.FSG, kunde: "FSG GmbH Süd" });
    const z = vorschauSakraZeile({ nachweis: fsg, tag: "2026-06-17", sakraName: "X" });
    expect(z.auftragnehmer).toBe("FSG GmbH");
    expect(z.auftraggeber).toBe("FSG GmbH Süd");
  });

  it("ce qui manque est NOMMÉ, jamais commenté par une belle ligne vide", () => {
    // Un aperçu qui montrerait une ligne sans dire qu'il n'a ni gabarit ni
    // période serait un faux vert de plus (n°15, « un PASS qui commente le
    // désastre »).
    const sans = nachweisNormalisieren({ material: [{ artikel: "sh2", menge: 2 }] });
    const z = vorschauSakraZeile({ nachweis: sans, tag: "", sakraName: "" });
    const felder = z.offen.map((o) => o.feld);
    expect(felder).toContain("vorlage");
    expect(felder).toContain("kunde");
    expect(felder).toContain("sakra");
    expect(felder).toContain("tag");
    expect(felder).toContain("material.zeitraum");
    // Chaque manque porte SON motif : un refus dit toujours pourquoi.
    expect(z.offen.every((o) => String(o.grund).trim().length > 0)).toBe(true);
    // Et la pause n'annonce pas zéro : elle n'a pas pu être mesurée.
    expect(z.pause).toBeNull();
  });

  it("un Kasten entièrement vide ne fabrique aucune ligne, et le dit", () => {
    const z = vorschauSakraZeile({});
    expect(z.bemerkung).toBe("");
    expect(z.spalten).toEqual([]);
    expect(z.offen.length).toBeGreaterThan(0);
  });
});
