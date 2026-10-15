// ============================================================
//  LAUF 4 · LOT D3 · LA FAMILLE « D-PORTE-CASSE-A-VIDE » — LES QUATRE
//  GESTES SONT COMPLETS, C'EST LEUR FORME D'APPEL QUI EST FAUSSE.
//
//  D'OÙ ELLE VIENT. `BEFUNDE-M4-PART-D-APP.jsonl` : quatre lignes au nom de
//  D3, 14 gestes, toutes du même motif — la porte LÈVE une TypeError au lieu
//  de refuser (`FAIL-BANC-K12-POUR-M4.json`) :
//    · `verwaltungRepository.urlaubSpeichern`       « Cannot read properties
//      of undefined (reading 'jahr') »                              4 gestes
//    · `unterkunftRepository.belegen`               « Cannot destructure
//      property 'maId' of 'undefined' »                             4 gestes
//    · `verwaltungRepository.dokumentAblaufMelden`  « (mitarbeiter || []).map
//      is not a function »                                          3 gestes
//    · `unterkunftRepository.zahlungErfassen`       « Cannot destructure
//      property 'monat' of 'undefined' »                            3 gestes
//
//  M4 a joint son propre avertissement, et il tient : **NON prouvé en
//  production, l'écran passe toujours un objet.** Les deux questions de la
//  coordinatrice le confirment, et en nomment la cause exacte.
//
//  ① QUI, DANS L'APP RÉELLE, APPELLE LA PORTE DE CETTE FAÇON ? Personne —
//     relu à chaque site d'appel, et chacun est gardé :
//       · `belegen` : `befehle.metier.js:171` REFUSE « Mitarbeiter fehlt »
//         avant d'écrire, et `SaatPanel.jsx:157` passe le retour d'une
//         fabrique ;
//       · `zahlungErfassen` : `UnterkunftHaeuser.jsx:336`, un littéral ;
//       · `urlaubSpeichern` : `VerwaltungBereich.jsx:1733`, un littéral ;
//       · `dokumentAblaufMelden` : `App.jsx:3737` passe
//         `(stammdaten && stammdaten.mitarbeiter) || []`, et
//         `VerwaltungBereich.jsx:2852` passe le `ma` de la l.2819, c'est-à-dire
//         `mitarbeiter || []` — un tableau dans les deux cas.
//
//  ② CE QUI PASSE EST-IL AUTORISÉ À PASSER ? **RIEN NE PASSE.** Les quatre
//     portes REFUSENT, dans les deux mondes : aucune écriture, aucun avis.
//     Elles refusent seulement avec des mots que personne ne peut lire — une
//     TypeError du moteur au lieu du motif de la maison. « ça passe » n'est
//     pas le sujet ici : c'est « ça refuse mal ».
//
//  LA CAUSE MESURÉE, ET ELLE EST DANS L'INSTRUMENT. Les gestes de
//  `kontrollen.mjs` sont COMPLETS — ce banc le lit dans la table `FAKTEN` :
//    · `belegen` nomme son objet sous la clef `belegung`, `zahlungErfassen`
//      sous `zahlung` ; la porte les veut en DEUXIÈME argument positionnel.
//      Le joueur générique passait l'enveloppe entière comme objet unique.
//      **Le train 81 a posé les deux adaptateurs** (`banc/aufrufer.mjs:1245`
//      et `:1248`, la fabrique `hausTor` avec `huelle`), au même diagnostic.
//    · `urlaubSpeichern` prend `(maId, konto, akteur)` — trois arguments
//      POSITIONNELS. Le geste les nomme tous les trois, et le joueur
//      générique passait l'enveloppe en premier : `maId` recevait l'objet,
//      `konto` restait `undefined`. **Aucun adaptateur posé à ce jour.**
//    · `dokumentAblaufMelden` reçoit un `mitarbeiter` qui est une PHRASE —
//      « {les quinze Mitarbeiter des Stammdaten, m01 à m15} » — un
//      marqueur de rédaction que rien n'a résolu en liste. Une chaîne n'a pas
//      de `.map`. **Aucun adaptateur posé à ce jour.**
//  `scripts/v10/lauf4/banc/aufrufer.mjs` est le fichier du lot K2 : ce banc
//  mesure et nomme, il n'y écrit pas.
//
//  CE QUE CE BANC CORRIGE QUAND MÊME, et pourquoi ce n'est pas un correctif
//  fabriqué pour vider une file : M4 appelle cela « un trou de robustesse
//  d'une ligne », et c'est exactement cela. Chaque porte reçoit le mot de la
//  maison à la place de la TypeError du moteur. Rien de ce qui passait ne
//  passe, rien de ce qui refusait ne cesse de refuser — seuls les MOTS
//  changent, et une clause par porte le tient dans les deux sens.
//  Pour `dokumentAblaufMelden`, qui rend un COMPTE (`{ geprueft, gesendet }`),
//  le mot est un REFUS et non un repli à zéro : la règle que la coordinatrice
//  a tirée de la « famille du faux vert » — une porte qui rend un compte ne
//  rend jamais 0 en silence sur une entrée qu'elle n'a pas su lire.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const NOTIF = await import("../../modules/notifications/repository.js");
const { unterkunftRepository } = await import("../../modules/unterkunft/repository.js");
const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
const { FAKTEN } = await import("../../../scripts/v10/lauf4/kontrollen.mjs");
const { readFileSync } = await import("node:fs");
const auf = readFileSync(new URL("../../../scripts/v10/lauf4/banc/aufrufer.mjs", import.meta.url), "utf8");

const glocken = () => NOTIF.notificationsRepository.meldungenVomTyp([]);
const haus = () => unterkunftRepository.anlegen({
  name: "D3 Haus Ost", adresse: "Ahornweg 3", plaetze: 2, kostenMonat: 700,
  betten: ["B1", "B2"] }, "Wilfrid");

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  const alle = await glocken();
  await NOTIF.notificationsRepository.zurueckziehenAlle(alle.map((n) => n.id));
  setVerlaufAkteur({ name: "Rita Falk", rolle: "unterkunft" });
});

// ------------------------------------------------------------
//  ① LES GESTES SONT COMPLETS — la cause est la forme d'appel
// ------------------------------------------------------------
describe("① les quatre gestes de l'instrument ne manquent de rien", () => {
  it("`belegen` et `zahlungErfassen` nomment leur objet sous une clef, pas en nu", () => {
    expect(FAKTEN["unterkunftRepository.belegen"].eingabe.belegung)
      .toMatchObject({ maId: "m05", von: "2026-11-30" });
    expect(FAKTEN["unterkunftRepository.zahlungErfassen"].eingabe.zahlung)
      .toMatchObject({ monat: "2026-11", betrag: 350 });
    // Et le train 81 a posé l'adaptateur qui déballe ces deux clefs.
    expect(auf).toContain('"unterkunftRepository.belegen": hausTor({');
    expect(auf).toContain('huelle: "belegung"');
    expect(auf).toContain('"unterkunftRepository.zahlungErfassen": hausTor({');
    expect(auf).toContain('huelle: "zahlung"');
  });

  it("`urlaubSpeichern` nomme ses TROIS arguments positionnels — et attend son adaptateur", () => {
    const e = FAKTEN["verwaltungRepository.urlaubSpeichern"].eingabe;
    expect(e.maId).toBe("m15");
    expect(e.konto).toMatchObject({ anspruch: 30, genommen: 6, jahr: 2026 });
    expect(e.akteur).toBe("Petra Sommer");
    expect(auf).not.toContain('"verwaltungRepository.urlaubSpeichern"');
  });

  it("`dokumentAblaufMelden` reçoit une PHRASE là où la porte veut une liste", () => {
    const e = FAKTEN["verwaltungRepository.dokumentAblaufMelden"].eingabe;
    expect(typeof e.mitarbeiter).toBe("string");
    expect(e.mitarbeiter).toContain("les quinze Mitarbeiter");
    // Un marqueur de rédaction que rien n'a résolu : c'est lui, et lui seul,
    // qui produit « (mitarbeiter || []).map is not a function ».
    expect(Array.isArray(e.mitarbeiter)).toBe(false);
    // 15.10.2026 · RÉ-MESURÉ SUR L'ARBRE FUSIONNÉ (socle `8a7c0a57e`, train 98).
    //  Cette clause disait : « rien ne résout ce marqueur — c'est lui, et lui
    //  seul, qui produit la TypeError », et elle le prouvait par l'ABSENCE
    //  d'adaptateur. K2 en a posé un depuis (aufrufer.mjs:2583), donc la phrase
    //  était vraie quand je l'ai écrite et elle est fausse aujourd'hui : le
    //  délai d'un correctif est une propriété de l'ARBRE où il tombe. Ce qui
    //  reste vrai, et que la clause tient désormais : le marqueur est TOUJOURS
    //  dans la fiche (l.117-122 ci-dessus), et l'instrument ne le passe PLUS —
    //  il remplace un `mitarbeiter` qui n'est pas une liste par l'effectif du
    //  monde. Le refus nommé que j'ai posé côté app reste la garde de tout
    //  appelant qui passerait la phrase ; il n'est simplement plus le seul.
    const bloc = auf.slice(auf.indexOf('"verwaltungRepository.dokumentAblaufMelden"'));
    expect(bloc.slice(0, 1400)).toContain("Array.isArray(eingabe.mitarbeiter)");
    expect(bloc.slice(0, 1400)).toContain("stammdatenLesen()");
  });
});

// ------------------------------------------------------------
//  ② CHAQUE PORTE DIT DÉSORMAIS LE MOT DE LA MAISON
// ------------------------------------------------------------
describe("② appelée à vide, chaque porte nomme son refus", () => {
  it("`belegen` : « Beginn (von) ist Pflicht. »", async () => {
    const u = await haus();
    await expect(unterkunftRepository.belegen(u.id, undefined, "Rita Falk"))
      .rejects.toThrow("Beginn (von) ist Pflicht.");
  });

  it("`zahlungErfassen` : « Monat ist Pflicht. »", async () => {
    const u = await haus();
    await expect(unterkunftRepository.zahlungErfassen(u.id, undefined, "Rita Falk"))
      .rejects.toThrow("Monat ist Pflicht.");
  });

  it("`urlaubSpeichern` : le compte manquant se nomme, il ne casse plus", async () => {
    await expect(verwaltungRepository.urlaubSpeichern("m15", undefined, "Petra Sommer"))
      .rejects.toThrow("Urlaubskonto fehlt");
    // Le refus de l'argument qui manquait DÉJÀ reste premier.
    await expect(verwaltungRepository.urlaubSpeichern("", { anspruch: 30 }, "Petra Sommer"))
      .rejects.toThrow("Mitarbeiter wählen");
  });

  it("`dokumentAblaufMelden` REFUSE une liste qui n'en est pas une — elle rend un COMPTE", async () => {
    await expect(verwaltungRepository.dokumentAblaufMelden({
      mitarbeiter: "{les quinze Mitarbeiter des Stammdaten, m01 à m15}",
      now: new Date("2026-11-26T08:00:00+01:00"),
    })).rejects.toThrow("Mitarbeiterliste fehlt");
  });
});

// ------------------------------------------------------------
//  ③ RIEN DE CE QUI MARCHAIT NE CHANGE — les témoins contraires
// ------------------------------------------------------------
describe("③ les témoins contraires : le chemin normal est intact", () => {
  it("`belegen` écrit toujours le séjour que l'écran lui donne", async () => {
    const u = await haus();
    const b = await unterkunftRepository.belegen(u.id,
      { maId: "m05", name: "Lukas Brandt", von: "2026-11-30", bis: "2026-12-04", bett: "B1" },
      "Rita Falk");
    expect(b.von).toBe("2026-11-30");
    expect(b.maId).toBe("m05");
  });

  it("`zahlungErfassen` encaisse toujours le loyer que l'écran lui donne", async () => {
    const u = await haus();
    const z = await unterkunftRepository.zahlungErfassen(u.id,
      { monat: "2026-11", betrag: 350, bezahltAm: "2026-11-28", notiz: "Anzahlung November" },
      "Rita Falk");
    expect(z.monat).toBe("2026-11");
    expect(z.betrag).toBe(350);
  });

  it("`dokumentAblaufMelden` sans argument du tout rend toujours son compte", async () => {
    const r = await verwaltungRepository.dokumentAblaufMelden();
    expect(r).toMatchObject({ geprueft: expect.any(Number), gesendet: expect.any(Number) });
  });

  it("`dokumentAblaufMelden` avec une VRAIE liste (même vide) rend son compte", async () => {
    const r = await verwaltungRepository.dokumentAblaufMelden({
      mitarbeiter: [], now: new Date("2026-11-26T08:00:00+01:00") });
    expect(r.geprueft).toBe(0);
  });

  it("`urlaubSpeichern` écrit toujours le compte que l'écran lui donne", async () => {
    const r = await verwaltungRepository.urlaubSpeichern("m15",
      { anspruch: 30, genommen: 6, uebertrag: 1, jahr: 2026 }, "Petra Sommer");
    expect(r).toBeTruthy();
  });

  it("AUCUNE des quatre n'a écrit quand elle a refusé : ni magasin, ni trace, ni cloche", async () => {
    const u = await haus();
    const avant = ((await verlaufListe()) || []).length;
    for (const appel of [
      () => unterkunftRepository.belegen(u.id, undefined, "Rita Falk"),
      () => unterkunftRepository.zahlungErfassen(u.id, undefined, "Rita Falk"),
      () => verwaltungRepository.urlaubSpeichern("m15", undefined, "Petra Sommer"),
      () => verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: "une phrase" }),
    ]) await expect(appel()).rejects.toThrow();
    const frisch = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(frisch.belegungen || []).toEqual([]);
    expect(frisch.zahlungen || []).toEqual([]);
    expect((await verlaufListe()) || []).toHaveLength(avant);
    expect(await glocken()).toHaveLength(0);
  });
});
