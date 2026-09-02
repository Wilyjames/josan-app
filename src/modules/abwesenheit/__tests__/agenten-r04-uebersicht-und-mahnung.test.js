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
//  CE QUI EST MESURÉ ICI, jamais supposé :
//   ① `heuteAbwesend` (logic.js l.73-80) construit sa liste
//     `[...urlaub, ...krank, ...nichtVerfuegbar]` puis garde la PREMIÈRE
//     entrée par nom. Un homme en congé qui tombe malade est donc annoncé
//     « Urlaub » au bandeau, pendant que le Nachweis du même jour écrit
//     « Krank statt Urlaub ». Deux barèmes pour une même question.
//   ② `krankOhneAU` (logic.js l.208-219) ne regarde ni le CONTRAT ni la fin
//     de l'arrêt : une Krankmeldung dont la période est terminée depuis des
//     mois continue de réclamer une AU au même étage « kritisch », sans
//     jamais dire que le dossier est clos. C'est le n°213 vu de l'autre
//     côté : la liste que personne ne peut vider.
//   ③ `mitAuNachgereicht` (logic.js l.255-260) ne relit PAS la porte
//     `auNachreichenFehler` : appelé deux fois — double clic, F5 en plein
//     dépôt — il écrase la première AU et son horodatage, alors que le
//     commentaire au-dessus promet « on ne remplace jamais une AU existante ».
//
//  Les `it.fails` PASSENT tant que le défaut vit ; ils rougiront le jour de la
//  réparation, et ce jour-là on les retourne en `it`.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { abwesenheitsListe, heuteAbwesend, krankOhneAU, auNachreichenFehler, mitAuNachgereicht, periodenStatus } from "../logic.js";

const HEUTE = "2026-06-03";   // un mercredi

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

  it.fails("le bandeau annonce « Urlaub » pour un homme que la paie compte KRANK ce jour-là", () => {
    // Scénario : Urlaub 01–05.06 approuvé, puis Krankmeldung 02–04.06
    // approuvée par-dessus (le cas exact du n°235 / n°111). Le 03.06, le
    // Nachweis écrit « Krank statt Urlaub » et ne paie pas de congé ; le
    // bandeau de l'écran des absences, lui, dit « Urlaub ». L'Einsatzleitung
    // qui cherche un remplaçant lit la mauvaise raison — et ne réclame pas
    // l'AU qui va avec.
    const b = heuteAbwesend(abwesenheitsListe({ antraege, heute: HEUTE }));
    expect(b[0].art, "Krank passe AVANT Urlaub partout ailleurs dans la maison").toBe("Krank");
  });

  it("mesure de contrôle : seul Krank, le bandeau dit bien Krank — l'ordre est le seul coupable", () => {
    const nurKrank = antraege.filter((a) => a.typ === "krank");
    expect(heuteAbwesend(abwesenheitsListe({ antraege: nurKrank, heute: HEUTE }))[0].art).toBe("Krank");
  });
});

// ============================================================
//  ② LA RELANCE QUI NE SAIT PAS S'ARRÊTER
// ============================================================
describe("R04 · A3/A4 — le cycle de vie d'une Krankmeldung sans AU", () => {
  const alt = [{ id: "k9", name: "P-R04 Alt", typ: "krank", status: "genehmigt", von: "2025-11-03", bis: "2025-11-07" }];

  it("mesure de contrôle : les trois étages existent et le plus haut l'emporte", () => {
    const l = krankOhneAU(alt, new Date("2026-06-03T09:00:00"));
    expect(l).toHaveLength(1);
    expect(l[0].stufe.prioritaet).toBe("kritisch");
    expect(l[0].tage).toBeGreaterThan(200);
  });

  it("mesure de contrôle : une Krankmeldung AVEC fichier sort de la liste, et un refus aussi", () => {
    expect(krankOhneAU([{ ...alt[0], fileId: "f1" }], new Date("2026-06-03T09:00:00"))).toHaveLength(0);
    expect(krankOhneAU([{ ...alt[0], status: "abgelehnt" }], new Date("2026-06-03T09:00:00"))).toHaveLength(0);
  });

  it.fails("sept mois après la fin de l'arrêt, la relance repart au même étage : rien ne clôt jamais un dossier", () => {
    // Scénario : arrêt du 03 au 07.11.2025, jamais justifié. Le 03.06.2026 —
    // deux exercices de paie plus loin, le Steuerberater a bouclé — la ligne
    // est toujours « kritisch », et son texte dit encore « bitte umgehend
    // nachreichen ». n°213 promettait une porte pour vider la liste ; rien ne
    // dit que ce dossier-ci n'est plus rattrapable, ni ne le range.
    const l = krankOhneAU(alt, new Date("2026-06-03T09:00:00"));
    expect(l[0], "un dossier de sept mois doit être ARCHIVÉ ou nommé comme perdu, pas relancé à l'identique")
      .toHaveProperty("abgeschlossen");
  });

  it("mesure de contrôle : la fin de période est bien connue de la ligne — l'information existe", () => {
    expect(krankOhneAU(alt, new Date("2026-06-03T09:00:00"))[0].bis).toBe("2025-11-07");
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

  it.fails("deux dépôts sur la MÊME liste écrasent la première AU et son horodatage", () => {
    // Scénario : le bureau clique « nachreichen », rien ne bouge à l'écran
    // (upload lent), il reclique. Les deux gestes partent de la MÊME liste
    // `antraege` — celle capturée au rendu, où `fileId` est encore vide — donc
    // `auNachreichenFehler` laisse passer les deux. Le commentaire de
    // `mitAuNachgereicht` promet pourtant : « On ne remplace JAMAIS une AU
    // existante ». La fonction, elle, ne vérifie rien.
    const eins = mitAuNachgereicht([antrag], "k5",
      { fileId: "AU-ECHTE", fname: "AU.pdf", akteur: "Büro", jetzt: "2026-06-05T08:00:00.000Z" });
    const zwei = mitAuNachgereicht(eins, "k5",
      { fileId: "AU-DOPPEL", fname: "AU.pdf", akteur: "Büro", jetzt: "2026-06-05T08:00:09.000Z" });
    expect(zwei[0].fileId, "le justificatif déjà déposé est un fait acquis, pas un brouillon").toBe("AU-ECHTE");
  });

  it("mesure de contrôle : un id inconnu ne touche à rien — la liste revient intacte", () => {
    const l = mitAuNachgereicht([antrag], "k-inconnu", { fileId: "f", akteur: "Büro", jetzt: "2026-06-05T08:00:00.000Z" });
    expect(l[0]).toEqual(antrag);
  });
});
