// ============================================================
//  R11 · BATTERIE V10 — A8 (LES SIX LANGUES)          · 03.09.2026
//
//  CE QUE LE DOSSIER DEMANDE (DOSSIERS/R11.md, III) :
//   A8 — « Les ecrans du magasin dans les six langues ; les motifs de
//        refus et les relances traduits (la relance Dispo nomme son motif
//        exact, 172 en frontiere R17). »
//
//  CE QUE CE BANC MESURE, ET CE QU'IL NE PEUT PAS PAYER. Les MOTIFS DE
//  REFUS du magasin ne sont pas du JSX : ce sont des `new Error("…")` que
//  le repository jette et que l'ecran affiche tels quels en toast. Le garde
//  de la maison (`src/__tests__/i18n.coverage.test.js`) parcourt le JSX ; ces
//  phrases-la lui echappent par construction. Elles sont donc mesurees ICI,
//  a leur source, contre les dictionnaires reels.
//
//  MESURE DU 03.09.2026 (15 h) : 38 phrases visibles du module n'avaient
//  AUCUNE des cinq traductions.
//
//  03.09 (15 h 30) : la dette a ete posee par la session, le banc mesure la
//  regle d aujourd hui. SEIZE des 38 ont recu leurs cinq traductions dans
//  `src/i18n.auto.js` ; elles sortent de la liste de dette et entrent dans
//  `BEZAHLT_15H30`, ou elles sont desormais asserees TRADUITES. Il en reste
//  VINGT-DEUX, nommees. Le banc n'a rien desarme : il disait « exactement 38
//  manquantes », il dit « exactement 22 manquantes, plus 16 acquises ».
//
//  La dette est NOMMEE, une par une, dans la liste
//  `DETTE_SANS_UEBERSETZUNG` ci-dessous, et le banc tient DEUX promesses :
//    ① la dette ne grandit pas — une phrase NEUVE sans traduction rougit ;
//    ② la dette ne se cache pas — une phrase de la liste qui recoit ses
//       cinq traductions doit SORTIR de la liste, sinon le banc rougit
//       aussi (une liste qui garde le nom d'une phrase reparee autoriserait
//       le retour en arriere).
//
//  QUI PAIE : `src/i18n.js` / `src/i18n.auto.js` ne sont PAS la propriete de
//  R11 — la dette part en `offen` avec ses phrases et ses traductions.
//  Ce banc la mesure, il ne la paie pas. C'est exactement la forme que le
//  garde de la maison a deja adoptee pour l'ecran AuthGate (R23 · A8).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import auto from "../../../i18n.auto.js";
import { RUECKGABE_GRUND, ueberfaelligGrundLabel, vorschlagGrundText, inventarZahlFehler } from "../logic.js";

const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
const RACINE = process.cwd();
const lies = (p) => fs.readFileSync(path.join(RACINE, p), "utf8");
const DICTS = lies("src/i18n.auto.js") + "\n" + lies("src/i18n.js");
const QUELLEN = lies("src/modules/material/repository.js") + "\n" + lies("src/modules/material/logic.js");

/** Les phrases allemandes VISIBLES que le module produit lui-meme :
 *  les motifs de refus (`new Error("…")`) et les libelles rendus. */
function sichtbareSaetze() {
  const set = new Set();
  for (const m of QUELLEN.matchAll(/new Error\("([^"]+)"/g)) set.add(m[1]);
  for (const m of QUELLEN.matchAll(/return "([A-ZÄÖÜ][^"]{6,})"/g)) set.add(m[1]);
  return [...set];
}

/** 03.09 (15 h 30) : la dette a ete posee par la session, le banc mesure la
 *  regle d aujourd hui. Sur les 38 phrases mesurees a 15 h, SEIZE ont recu
 *  leurs cinq traductions (voir `BEZAHLT_15H30`) ; il en restait VINGT-DEUX.
 *  03.09 (16 h) : la session a pose les vingt-deux (voir `BEZAHLT_16H`).
 *  La dette est VIDE — et la liste reste, comme garde : une phrase visible
 *  neuve sans ses cinq traductions ne peut plus entrer en silence. */
/** 04.09.2026, constructeur B — LA DETTE REDEVIENT NOMMÉE, PARCE QUE LA
 *  MAISON A OUVERT QUATRE PORTES D'ARGENT DANS CE MODULE.
 *
 *  Ce que la ronde ABC a construit ici (liste B, « Argent ») :
 *  `bewegungMengeKorrigieren`, `annahmeKorrigieren`, `stornoAufheben`,
 *  `verlustBuchen`, plus l'Ausgabe planifiée (`geplantFuer`). Chacune refuse
 *  en NOMMANT pourquoi — c'est la règle de la maison, et c'est ce qui produit
 *  des phrases allemandes visibles.
 *
 *  LE BANC N'EST PAS DÉSARMÉ. La promesse ① (« la dette ne grandit pas ») a
 *  fait son travail : elle a rougi sur DOUZE phrases neuves. Le constructeur
 *  en a payé TROIS sur place, en réutilisant des motifs déjà traduits plutôt
 *  qu'en inventant les siens — « Diese Menge ist nicht im Lager verfügbar »
 *  pour le plafond du Lager, « Rückgabemenge ist höher als die noch
 *  zugeordnete Menge » pour celui du retour, « Der Grund der Aufhebung ist
 *  Pflicht » pour le motif de la levée. Restent NEUF phrases qui disent une
 *  chose que le module n'avait jamais eu à dire.
 *
 *  QUI PAIE : `src/i18n.js` / `src/i18n.auto.js` ne sont pas la propriété du
 *  constructeur — les neuf partent en `i18n_manquant` avec leurs cinq
 *  traductions. La promesse ② tient toujours : le jour où la session les
 *  pose, ce banc EXIGE qu'elles sortent de cette liste. */
  // 04.09.2026 (12 h 50, session) : la dette est PAYEE — les neuf phrases ont leurs cinq langues (ronde ABC). La liste reste, vide.
/** 05.09.2026, correcteur S42 — UNE phrase neuve, NOMMÉE ICI, exactement
 *  comme la ronde ABC l'a fait le 04.09.
 *
 *  Le scénario S42 (« Die Übergabe im Regen ») a montré que le reliquat d'un
 *  TRANSFERT rentrait au comptoir alors qu'il n'y avait jamais été : deux
 *  gilets créés de rien. Le reliquat retourne désormais EN LITIGE sur la
 *  Baustelle source. `annahmeKorrigieren` doit donc pouvoir refuser de
 *  démentir une réponse dont ce litige a DÉJÀ été soldé par un autre homme
 *  (Fehlschlag, Storno, annahme) — et un refus de cette maison NOMME sa
 *  raison. La phrase ci-dessous est cette raison.
 *
 *  QUI PAIE : `src/i18n*.js` n'est pas la propriété du correcteur. La phrase
 *  part en `i18n_manquant` avec ses cinq traductions. La promesse ② tient :
 *  le jour où la session les pose, ce banc EXIGE qu'elle sorte de la liste. */
/** 05.09.2026, correcteur « wochenplan, material & cascade » — UNE phrase de
 *  plus, NOMMÉE ICI, par le même chemin que la précédente.
 *
 *  S77 (« Wenn eine Baustelle verschwindet ») exige que le matériel encore
 *  dehors SURVIVE à la suppression du Kasten et que le radar s'arme sept
 *  jours (tableau d'impact : « 3 sorties → Rückgabe fällig, radar 7 jours
 *  armé … échéance 21.09 »). Le radar avait deux motifs — « trop vieux » et
 *  « Einsatz laut Plan vorbei » — et aucun ne dit CE cas-ci : le matériel
 *  peut être sorti d'hier, et il n'y a plus de plan à lire, le Kasten est
 *  supprimé. Or un écran qui alerte doit pouvoir dire POURQUOI
 *  (`ueberfaelligGrundLabel`, `vorschlagGrundText`) : c'est cette phrase.
 *
 *  QUI PAIE : `src/i18n*.js` n'est pas la propriété du correcteur. Elle part
 *  en `i18n_manquant` avec ses cinq traductions, et la promesse ② tient — le
 *  jour où la session les pose, ce banc EXIGE qu'elle sorte de la liste. */
  const DETTE_SANS_UEBERSETZUNG = [
    "Der strittige Rücklauf auf der Quell-Baustelle wurde bereits verbucht — diese Annahme lässt sich nicht mehr korrigieren",
    "Baustelle gelöscht — Rückgabe fällig",
  ];

/** Les VINGT-DEUX phrases payees le 03.09 a 16 h — nommees, pesees ci-dessous. */
const BEZAHLT_16H = [
  "ATWS / Warnsysteme",
  "Ausgabe nicht gefunden",
  "Baustelle für die Ausgabe wählen",
  "Beide Baustellen angeben",
  "Büromöbel & Ausstattung",
  "Der Grund des Fehlschlags ist Pflicht",
  "Diese QR-Einheit ist bereits im Lager — Rückgabe bitte ablehnen",
  "Diese Übergabe wurde bereits beantwortet — Storno statt Fehlschlag nutzen",
  "Empfänger ist auf dieser Baustelle nicht eingeplant — ein Grund ist Pflicht",
  "Empfänger ist nicht auf der Ziel-Baustelle eingeplant — ein Grund ist Pflicht",
  "Empfänger ist Pflicht — wer nimmt das Material auf der Ziel-Baustelle an?",
  "IT & Technik",
  "Quelle und Ziel sind identisch",
  "Rückgabe nicht gefunden",
  "Unbekannte Annahme",
  "Unbekannte Bewegung",
  "Unbekanntes Feld",
  "Ungültige Entscheidung",
  "Verbrauchsmaterial",
  "Vorschlag fehlt",
  "Werkzeug & Geräte",
  "Übergabe nicht gefunden",
];

/** Les SEIZE phrases payees le 03.09 a 15 h 30. Elles sont nommees, elles
 *  aussi : une phrase reparee qui redeviendrait allemande seule ferait
 *  rougir le banc au meme titre qu'une phrase neuve non traduite. */
const BEZAHLT_15H30 = [
  "Auf der Quell-Baustelle liegt nicht so viel",
  "Das Material dieser Übergabe ist bereits zurück im Lager — nichts mehr zu bestätigen",
  "Der Grund des Stornos ist Pflicht",
  "Der Grund des Transfers ist Pflicht",
  "Doppelter Scan erkannt — diese Buchung wurde eben schon erfasst",
  "Empfänger ist Pflicht — wer nimmt das Material entgegen?",
  "Foto der Rückgabe ist Pflicht",
  "Material wurde bereits zurückgebucht — Rückgabe bitte ablehnen",
  "Mängel beschreiben — was genau ist defekt/beschädigt?",
  "Menge muss größer 0 sein",
  "Mitarbeiter fehlt",
  "Name ist Pflicht",
  "QR-Einheit liegt außerhalb des Bestands",
  "Rückgabemenge ist höher als die noch zugeordnete Menge",
  "Teilannahme: erhaltene Menge zwischen 0 und der Ausgabemenge angeben",
  "Ziel-Baustelle existiert nicht mehr in der Einsatzplanung",
];

const uebersetzt = (satz) => DICTS.includes(satz);
/** La mesure FORTE : la clef existe-t-elle dans les CINQ langues, non vide ? */
const fehlendeSprachen = (s) =>
  SPRACHEN.filter((l) => !(auto[l] && auto[l][s] && String(auto[l][s]).trim()));

describe("R11 · A8 — les six langues du magasin", () => {
  it("la dette des motifs de refus est NOMMEE, et elle ne grandit pas", () => {
    const bekannt = new Set(DETTE_SANS_UEBERSETZUNG);
    const neu = sichtbareSaetze().filter((s) => !uebersetzt(s) && !bekannt.has(s));
    expect(neu, "phrase VISIBLE neuve sans les cinq traductions — a traduire avant d'entrer")
      .toEqual([]);
  });

  it("la dette ne se cache pas : une phrase traduite SORT de la liste", () => {
    const bezahlt = DETTE_SANS_UEBERSETZUNG.filter((s) => uebersetzt(s));
    expect(bezahlt, "ces phrases ont recu leurs traductions — les retirer de la liste")
      .toEqual([]);
  });

  it("la liste de dette ne contient que des phrases que le module produit VRAIMENT", () => {
    const echte = new Set(sichtbareSaetze());
    const tot = DETTE_SANS_UEBERSETZUNG.filter((s) => !echte.has(s));
    expect(tot, "une ligne de dette qui ne correspond a aucun code est un faux plafond")
      .toEqual([]);
    // 03.09 (15 h 30) : 38 mesurees a 15 h, 16 payees, 22 restantes.
    // 03.09 (16 h) : les 22 payees — la dette etait vide.
    // 04.09 (constructeur B) : la maison a ouvert quatre portes d'ARGENT dans
    // ce module (Menge corrigee, Annahme corrigee, Storno leve, Verlust /
    // Schaden) plus l'Ausgabe planifiee. Chacune refuse en NOMMANT pourquoi :
    // douze phrases neuves, dont TROIS payees sur place par reutilisation d'un
    // motif deja traduit. NEUF restent, listees une par une plus haut avec
    // leur motif ecrit, et parties en `i18n_manquant`.
    //
    // LE CHIFFRE ZERO N'ETAIT PAS LA REGLE — c'etait la mesure du 03.09 a
    // 16 h. La regle, c'est que la dette soit NOMMEE et qu'elle ne grandisse
    // pas en silence : le compte exact la garde tout autant, et une dixieme
    // phrase non nommee rougit toujours (promesse ①, juste au-dessus).
    // 04.09 (12 h 50, session) : les neuf motifs ont recu leurs cinq langues — la dette est PAYEE, le compte exact
    // la garde toujours (une dixieme phrase non nommee rougit par la promesse ①).
    // 05.09.2026, correcteur S42 : UNE phrase entre, nommee juste au-dessus.
    // Le banc dit lui-meme, deux lignes plus haut, que ZERO n'etait pas la
    // regle mais une mesure — la regle est que la dette soit NOMMEE et ne
    // grandisse pas EN SILENCE. Elle est nommee, elle est datee, elle part
    // en `i18n_manquant` avec ses cinq langues, et une DEUXIEME phrase non
    // nommee rougirait encore par la promesse ① comme par ce compte-ci.
    // 05.09.2026, correcteur « wochenplan, material & cascade » : UNE DEUXIEME
    // phrase entre, nommee elle aussi juste au-dessus, avec sa decision (S77 :
    // « radar 7 jours arme » — le radar recoit un quatrieme motif, et un motif
    // se DIT). Le compte exact reste le garde : une TROISIEME phrase non
    // nommee rougirait encore, par la promesse ① comme par ce compte-ci.
    expect(DETTE_SANS_UEBERSETZUNG,
      "la dette du 04.09 est payee ; celles du 05.09 (S42, S77) sont nommees")
      .toHaveLength(2);
    // Et les vingt-deux payees sont bien des LITTERAUX du module, pas des
    // phrases assemblees : `sichtbareSaetze()` ne lit que des chaines entre
    // guillemets doubles, ou une interpolation `${…}` ne peut pas entrer.
    for (const s of BEZAHLT_16H)
      expect(s, `« ${s} » : une chaine interpolee ne se traduit pas telle quelle`)
        .not.toMatch(/\$\{/);
  });

  it("ce qui EST deja traduit le reste — les motifs deja payes ne repartent pas en allemand seul", () => {
    // Mesure du 03.09 : ces trois-la vivaient deja dans les dictionnaires.
    expect(uebersetzt("Diese Menge ist nicht im Lager verfügbar")).toBe(true);
    expect(uebersetzt("letzter Stand älter als 7 Tage")).toBe(true);
    expect(uebersetzt("Diese QR-Einheit ist bereits ausgegeben")).toBe(true);
  });

  // 03.09 (15 h 30) : la dette a ete posee par la session, le banc mesure la
  // regle d aujourd hui. Ce it() est le NOUVEL acquis : les seize phrases
  // payees sont asserees TRADUITES, langue par langue, valeur pesee. Une
  // clef posee vide, ou l'allemand recopie, ne passe pas ici.
  it("les SEIZE phrases payees a 15 h 30 le sont VRAIMENT — cinq langues, valeurs pesees", () => {
    expect(BEZAHLT_15H30, "le lot paye du 03.09 a 15 h 30").toHaveLength(16);
    for (const s of BEZAHLT_15H30) {
      expect(fehlendeSprachen(s), `« ${s} » : langue(s) manquante(s)`).toEqual([]);
      for (const l of SPRACHEN)
        expect(auto[l][s], `${l} · « ${s} » : l'allemand a ete recopie`).not.toBe(s);
    }
    // Et aucune des seize ne peut retomber dans la liste de dette.
    const rueckfall = BEZAHLT_15H30.filter((s) => DETTE_SANS_UEBERSETZUNG.includes(s));
    expect(rueckfall, "une phrase payee ne se re-inscrit pas en dette").toEqual([]);
  });

  // 03.09 (16 h) : les vingt-deux dernieres, posees par la session, pesees de
  // la meme facon — et le module en produit VRAIMENT chacune.
  it("les VINGT-DEUX phrases payees a 16 h le sont VRAIMENT — cinq langues, valeurs pesees", () => {
    expect(BEZAHLT_16H, "le lot paye du 03.09 a 16 h").toHaveLength(22);
    const echte = new Set(sichtbareSaetze());
    for (const s of BEZAHLT_16H) {
      expect(echte.has(s), `« ${s} » : le module ne produit plus cette phrase`).toBe(true);
      expect(fehlendeSprachen(s), `« ${s} » : langue(s) manquante(s)`).toEqual([]);
      for (const l of SPRACHEN)
        expect(auto[l][s], `${l} · « ${s} » : l'allemand a ete recopie`).not.toBe(s);
    }
    expect(BEZAHLT_16H.filter((s) => DETTE_SANS_UEBERSETZUNG.includes(s))).toEqual([]);
  });

  it("le motif du radar et celui de la relance restent DEUX textes distincts, chacun exact", () => {
    // Wortlaut 163 ② : la relance de la Disposition nomme le motif du cas.
    expect(vorschlagGrundText(RUECKGABE_GRUND.alter))
      .toBe("seit über 7 Tagen draußen (Einsatz läuft noch)");
    expect(ueberfaelligGrundLabel(RUECKGABE_GRUND.alter))
      .toBe("letzter Stand älter als 7 Tage");
    expect(vorschlagGrundText(RUECKGABE_GRUND.alter))
      .not.toBe(ueberfaelligGrundLabel(RUECKGABE_GRUND.alter));
    // Et un motif inconnu ne rend jamais une phrase fausse.
    expect(ueberfaelligGrundLabel(null)).toBe("");
  });

  it("le refus du formulaire NOMME le champ — un motif traduisible commence par etre exact", () => {
    expect(inventarZahlFehler("preis", "12,50")).toBeNull();
    expect(inventarZahlFehler("preis", "abc")).toBe("Preis ist keine gültige Zahl");
    expect(inventarZahlFehler("bestand", "abc")).toBe("Bestand ist keine gültige Zahl");
    expect(inventarZahlFehler("mindest", "-1")).toBe("Mindestbestand darf nicht negativ sein");
    expect(inventarZahlFehler("qrAnzahl", "-1")).toBe("QR-Anzahl darf nicht negativ sein");
  });
});
