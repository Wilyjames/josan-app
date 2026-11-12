// ------------------------------------------------------------
//  R04 · L'ÉCRAN DES ABSENCES (Wortlaut 103) ET LA RELANCE D'AU (n°213).
//
//  CE QUI A FAIT NAÎTRE CE BANC : le dossier R04 pose sous A11 une règle que
//  toute la maison partage — « un jour porte UNE catégorie », et le barème du
//  Nachweis (`KATEGORIE_VORRANG`) met KRANK AVANT URLAUB. Le n°235 l'a payée
//  côté compteur (« Krank STATT Urlaub »), le n°111 côté paie. On est venu
//  demander la même chose au BANDEAU de l'écran des absences — celui qui dit
//  au bureau qui manque aujourd'hui.
//
//  CE QUI A ÉTÉ MESURÉ LE 02.09.2026, jamais supposé — et ce qu'il en reste :
//   ① `heuteAbwesend` construisait sa liste `[...urlaub, ...krank,
//     ...nichtVerfuegbar]` puis gardait la PREMIÈRE entrée par nom : l'ordre du
//     spread faisait la loi. Un homme en congé qui tombait malade était annoncé
//     « Urlaub » au bandeau pendant que le Nachweis du même jour écrivait
//     « Krank statt Urlaub ». Deux barèmes pour une même question.
//     → RÉPARÉ (logic.js `artRang`) : le bandeau tranche avec le SEUL barème
//       de la maison, `KATEGORIE_VORRANG`, importé du Nachweis — pas un second
//       écrit sur place.
//   ② `krankOhneAU` ne regardait ni la fin de l'arrêt ni la clôture : une
//     Krankmeldung terminée depuis sept mois réclamait encore « bitte umgehend
//     nachreichen » au même étage « kritisch ». Le n°213 avait donné la PORTE
//     pour vider la liste ; il manquait la FIN. C'était la liste que personne
//     ne peut vider.
//     → RÉPARÉ (Q12, règle tranchée par le propriétaire) : `AU_ABSCHLUSS_TAGE = 30`
//       jours après la FIN de l'arrêt, la ligne porte `abgeschlossen` et le mot
//       `AU_ABSCHLUSS_GRUND` = « AU nie erhalten ». Elle RESTE visible (n°112 :
//       un Vorgang ohne Beleg ne disparaît pas), elle cesse d'être relancée
//       (`AbwesenheitWaechter` la saute, `raeumeAuf` retire ses avis).
//   ③ `mitAuNachgereicht` ne relisait PAS la porte `auNachreichenFehler` :
//     appelée deux fois — double clic, F5 en plein dépôt — elle écrasait la
//     première AU et son horodatage, alors que le commentaire au-dessus
//     promettait « on ne remplace jamais une AU existante ».
//     → RÉPARÉ : la fonction relit SA porte sur la liste qu'elle reçoit ; ce
//       qu'elle refuse, elle le rend INTACT (même objet, non recopié).
//
//  03.09.2026 — les trois `it.fails` sont RETOURNÉS en `it` : ils rougiraient
//  aujourd'hui si l'un des trois correctifs repartait. Les assertions ont été
//  resserrées le même jour : ② se contentait de `toHaveProperty("abgeschlossen")`,
//  qui passait encore si la clôture ne s'allumait jamais — elle mesure
//  maintenant la valeur, le mot, la borne des 30 jours et le cas NON clos.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import {
  abwesenheitsListe, heuteAbwesend, krankOhneAU, auNachreichenFehler,
  mitAuNachgereicht, periodenStatus, AU_ABSCHLUSS_TAGE, AU_ABSCHLUSS_GRUND,
} from "../logic.js";
import { KATEGORIE_VORRANG } from "../../lohn/nachweis.js";

const HEUTE = "2026-06-03";   // un mercredi
const JETZT = new Date("2026-06-03T09:00:00");

// ============================================================
//  ① LE BANDEAU CONTRE LE BARÈME DE LA MAISON
// ============================================================
describe("R04 · A11 — un jour porte UNE catégorie, et c'est Krank qui gagne", () => {
  const antraege = [
    { id: "u1", name: "P-R04 Mann", typ: "urlaub", status: "genehmigt", von: "2026-06-01", bis: "2026-06-05" },
    { id: "k1", name: "P-R04 Mann", typ: "krank", status: "genehmigt", von: "2026-06-02", bis: "2026-06-04" },
  ];

  it("mesure de contrôle : les deux périodes sont bien vues, et actives aujourd'hui", () => {
    const l = abwesenheitsListe({ antraege, heute: HEUTE });
    expect(l.urlaub).toHaveLength(1);
    expect(l.krank).toHaveLength(1);
    expect(l.urlaub[0].status).toBe("aktiv");
    expect(l.krank[0].status).toBe("aktiv");
  });

  it("mesure de contrôle : le bandeau ne montre l'homme QU'UNE fois — le dédoublonnage est bon", () => {
    const b = heuteAbwesend(abwesenheitsListe({ antraege, heute: HEUTE }));
    expect(b).toHaveLength(1);
    expect(b[0].name).toBe("P-R04 Mann");
  });

  it("RÉPARÉ — le bandeau annonce « Krank » pour l'homme que la paie compte KRANK ce jour-là", () => {
    // Scénario mesuré le 02.09 : Urlaub 01–05.06 approuvé, puis Krankmeldung
    // 02–04.06 approuvée par-dessus (le cas exact du n°235 / n°111). Le 03.06,
    // le Nachweis écrit « Krank statt Urlaub » et ne paie pas de congé ; le
    // bandeau, lui, disait « Urlaub » — l'Einsatzleitung qui cherchait un
    // remplaçant lisait la mauvaise raison, et ne réclamait pas l'AU qui va
    // avec. `artRang` tranche désormais avec `KATEGORIE_VORRANG`.
    const b = heuteAbwesend(abwesenheitsListe({ antraege, heute: HEUTE }));
    expect(b[0].art, "Krank passe AVANT Urlaub partout ailleurs dans la maison").toBe("Krank");
  });

  it("RÉPARÉ — et ce n'est plus l'ORDRE du tableau qui décide : Krank d'abord, même verdict", () => {
    // Le défaut n'était pas « Urlaub gagne » mais « le premier arrivé gagne ».
    // La preuve du correctif est donc l'INDIFFÉRENCE à l'ordre d'entrée.
    const umgekehrt = [antraege[1], antraege[0]];
    expect(heuteAbwesend(abwesenheitsListe({ antraege: umgekehrt, heute: HEUTE }))[0].art).toBe("Krank");
  });

  it("RÉPARÉ — un seul barème dans la maison : celui du Nachweis, importé, pas recopié", () => {
    // SINGLE_SOURCE : si quelqu'un réécrivait un second ordre dans le module
    // des absences, ce test resterait vert par accident. Il vérifie donc le
    // barème LUI-MÊME, à sa source, celui que `heuteAbwesend` importe.
    expect(KATEGORIE_VORRANG.indexOf("Krank")).toBeLessThan(KATEGORIE_VORRANG.indexOf("Urlaub"));
  });

  it("RÉPARÉ — « Nicht verfügbar », absent du barème, passe DERNIER et n'évince pas un Urlaub", () => {
    // Le rang 99 des catégories hors barème est la seconde moitié de la règle :
    // une croix « kann nicht » ne doit pas masquer un congé accordé.
    const liste = abwesenheitsListe({
      antraege: [antraege[0]],
      verf: { m1: { "2026-06-03": "nein" } },
      mitarbeiter: [{ id: "m1", name: "P-R04 Mann" }],
      heute: HEUTE,
    });
    expect(liste.nichtVerfuegbar).toHaveLength(1);
    const b = heuteAbwesend(liste);
    expect(b).toHaveLength(1);
    expect(b[0].art).toBe("Urlaub");
  });

  it("mesure de contrôle : seul Krank, le bandeau dit bien Krank", () => {
    const nurKrank = antraege.filter((a) => a.typ === "krank");
    expect(heuteAbwesend(abwesenheitsListe({ antraege: nurKrank, heute: HEUTE }))[0].art).toBe("Krank");
  });
});

// ============================================================
//  ② LA RELANCE QUI NE SAVAIT PAS S'ARRÊTER
// ============================================================
describe("R04 · A3/A4 — le cycle de vie d'une Krankmeldung sans AU", () => {
  const alt = [{ id: "k9", name: "P-R04 Alt", typ: "krank", status: "genehmigt", von: "2025-11-03", bis: "2025-11-07" }];

  it("mesure de contrôle : les trois étages existent et le plus haut l'emporte", () => {
    const l = krankOhneAU(alt, JETZT);
    expect(l).toHaveLength(1);
    expect(l[0].stufe.prioritaet).toBe("kritisch");
    expect(l[0].tage).toBeGreaterThan(200);
  });

  it("mesure de contrôle : une Krankmeldung AVEC fichier sort de la liste, et un refus aussi", () => {
    expect(krankOhneAU([{ ...alt[0], fileId: "f1" }], JETZT)).toHaveLength(0);
    expect(krankOhneAU([{ ...alt[0], status: "abgelehnt" }], JETZT)).toHaveLength(0);
  });

  it("RÉPARÉ — sept mois après la fin de l'arrêt, le dossier est CLOS et porte son mot", () => {
    // Scénario mesuré le 02.09 : arrêt du 03 au 07.11.2025, jamais justifié. Le
    // 03.06.2026 — deux exercices de paie plus loin, le Steuerberater a bouclé
    // — la ligne repartait « kritisch » avec « bitte umgehend nachreichen ».
    // Q12, règle tranchée par le propriétaire : passé AU_ABSCHLUSS_TAGE jours après la
    // FIN de l'arrêt, on cesse de réclamer et le dossier est nommé perdu.
    const [f] = krankOhneAU(alt, JETZT);
    expect(f.abgeschlossen, "un dossier de sept mois est ARCHIVÉ, pas relancé à l'identique").toBe(true);
    expect(f.grund).toBe(AU_ABSCHLUSS_GRUND);
    expect(f.grund).toBe("AU nie erhalten");
    expect(f.tageNachEnde, "208 jours après le 07.11.2025").toBe(208);
  });

  it("RÉPARÉ — clos ne veut pas dire effacé : la ligne reste, avec l'étage qu'elle avait atteint", () => {
    // n°112, mot pour mot : « ein Vorgang ohne Beleg verschwindet nicht, weil
    // das Datum vorbei ist ». La clôture arrête la RELANCE, pas la mémoire.
    const [f] = krankOhneAU(alt, JETZT);
    expect(f.stufe.prioritaet).toBe("kritisch");
    expect(f.bis).toBe("2025-11-07");
  });

  it("RÉPARÉ — un arrêt récent au MÊME étage « kritisch » n'est PAS clos : c'est la fin qui compte, pas l'âge", () => {
    // La borne se prend sur `bis`, jamais sur `von` — sinon un arrêt long en
    // cours serait clos avant d'être fini. Ici 14 jours depuis le début (étage
    // kritisch atteint) mais 9 jours seulement depuis la fin.
    const frisch = [{ ...alt[0], von: "2026-05-20", bis: "2026-05-25" }];
    const [f] = krankOhneAU(frisch, JETZT);
    expect(f.stufe.prioritaet, "même étage que le dossier de sept mois").toBe("kritisch");
    expect(f.tageNachEnde).toBe(9);
    expect(f.abgeschlossen).toBe(false);
    expect(f.grund).toBeNull();
  });

  it("RÉPARÉ — la borne est celle de le propriétaire, aux deux côtés : 30 jours ouverts, 31 clos", () => {
    expect(AU_ABSCHLUSS_TAGE).toBe(30);
    const bis = (b) => krankOhneAU([{ ...alt[0], von: "2026-05-01", bis: b }], JETZT)[0];
    const auDerGrenze = bis("2026-05-04");   // 30 jours après la fin
    expect(auDerGrenze.tageNachEnde).toBe(AU_ABSCHLUSS_TAGE);
    expect(auDerGrenze.abgeschlossen, "le trentième jour, on réclame encore").toBe(false);
    const darueber = bis("2026-05-03");      // 31 jours après la fin
    expect(darueber.tageNachEnde).toBe(AU_ABSCHLUSS_TAGE + 1);
    expect(darueber.abgeschlossen).toBe(true);
  });

  it("RÉPARÉ — un arrêt qui COURT encore n'est jamais clos, même très long", () => {
    const laufend = [{ ...alt[0], von: "2026-01-05", bis: "2026-06-30" }];
    const [f] = krankOhneAU(laufend, JETZT);
    expect(f.tage, "cinq mois d'ancienneté").toBeGreaterThan(140);
    expect(f.tageNachEnde).toBeLessThan(0);
    expect(f.abgeschlossen).toBe(false);
  });

  it("mesure de contrôle : la fin de période est bien connue de la ligne — l'information existe", () => {
    expect(krankOhneAU(alt, JETZT)[0].bis).toBe("2025-11-07");
    expect(periodenStatus("2025-11-03", "2025-11-07", "2026-06-03")).toBe("vorbei");
  });
});

// ============================================================
//  ③ LE DOUBLE DÉPÔT D'UNE AU
// ============================================================
describe("R04 · A6 — la répétition sur le dépôt d'une AU", () => {
  const antrag = { id: "k5", name: "P-R04 Krank", typ: "krank", status: "genehmigt", von: "2026-06-01", bis: "2026-06-03" };

  it("mesure de contrôle : la porte s'ouvre une fois, et se referme quand l'AU est là", () => {
    expect(auNachreichenFehler(antrag, { fileId: "f-1" })).toBeNull();
    expect(auNachreichenFehler({ ...antrag, fileId: "f-1" }, { fileId: "f-2" }))
      .toBe("Für diese Krankmeldung liegt bereits eine AU vor");
    expect(auNachreichenFehler(antrag, { fileId: "  " })).toBe("Ohne Datei kann nichts nachgereicht werden");
    expect(auNachreichenFehler(null, { fileId: "f-1" })).toBe("Krankmeldung nicht gefunden");
  });

  it("RÉPARÉ — deux dépôts sur la MÊME liste : la première AU et son horodatage tiennent", () => {
    // Scénario mesuré le 02.09 : le bureau clique « nachreichen », rien ne
    // bouge à l'écran (upload lent), il reclique. Les deux gestes partent de la
    // MÊME liste `antraege` — celle capturée au rendu, où `fileId` est encore
    // vide — donc la porte d'en haut laissait passer les deux, et le
    // justificatif effectivement contrôlé n'était plus celui qui restait
    // attaché. `mitAuNachgereicht` relit désormais SA porte sur la liste
    // qu'elle reçoit.
    const eins = mitAuNachgereicht([antrag], "k5",
      { fileId: "AU-ECHTE", fname: "AU.pdf", akteur: "Büro", jetzt: "2026-06-05T08:00:00.000Z" });
    const zwei = mitAuNachgereicht(eins, "k5",
      { fileId: "AU-DOPPEL", fname: "AU-2.pdf", akteur: "Andere", jetzt: "2026-06-05T08:00:09.000Z" });
    expect(zwei[0].fileId, "le justificatif déjà déposé est un fait acquis, pas un brouillon").toBe("AU-ECHTE");
    expect(zwei[0].fname).toBe("AU.pdf");
    expect(zwei[0].auNachgereicht, "l'horodatage et le porteur du geste survivent aussi")
      .toEqual({ am: "2026-06-05T08:00:00.000Z", von: "Büro" });
  });

  it("RÉPARÉ — ce que la fonction refuse, elle le rend INTACT : le même objet, non recopié", () => {
    const eins = mitAuNachgereicht([antrag], "k5",
      { fileId: "AU-ECHTE", fname: "AU.pdf", akteur: "Büro", jetzt: "2026-06-05T08:00:00.000Z" });
    const zwei = mitAuNachgereicht(eins, "k5",
      { fileId: "AU-DOPPEL", akteur: "Büro", jetzt: "2026-06-05T08:00:09.000Z" });
    expect(zwei[0]).toBe(eins[0]);
  });

  it("RÉPARÉ — un dépôt SANS fichier ne vide pas une AU déjà là", () => {
    const eins = mitAuNachgereicht([antrag], "k5",
      { fileId: "AU-ECHTE", fname: "AU.pdf", akteur: "Büro", jetzt: "2026-06-05T08:00:00.000Z" });
    expect(mitAuNachgereicht(eins, "k5", { fileId: "   ", akteur: "Büro" })[0].fileId).toBe("AU-ECHTE");
    expect(mitAuNachgereicht([antrag], "k5", { fileId: "", akteur: "Büro" })[0].fileId, "ni n'en invente une")
      .toBeUndefined();
  });

  it("mesure de contrôle : un id inconnu ne touche à rien — la liste revient intacte", () => {
    const l = mitAuNachgereicht([antrag], "k-inconnu", { fileId: "f", akteur: "Büro", jetzt: "2026-06-05T08:00:00.000Z" });
    expect(l[0]).toEqual(antrag);
  });
});
