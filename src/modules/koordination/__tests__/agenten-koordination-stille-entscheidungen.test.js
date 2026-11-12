// ============================================================
//  KOORDINATION · LES DEUX DECISIONS QUI CHANGEAIENT UN STATUT EN SILENCE.
//
//  CE QUI L'A FAIT NAITRE. Le banc SPUR (src/__tests__/agenten-spur-stille-
//  schreibungen.test.js, A13) a compte DIX-HUIT decisions muettes le 02.09 ;
//  deux etaient ici : `todoStatus` et `zielStatus`. Toutes deux ecrivent
//  (`sSet`) et aucune n'appelait le journal universel (`logEreignis`), la
//  seule histoire que l'ecran Verlauf sache lire — dont le titre annonce
//  pourtant « Jede Entscheidung der App steht hier ».
//
//    todoStatus  tenait un historique PRIVE, riche (`statusVerlauf` :
//                { von, nach, wer, ts }) — mais dans l'enregistrement de la
//                tache, invisible a l'ecran Verlauf. Meme tort qu'abschluss.
//    zielStatus  ne tenait RIEN : « offen -> erreicht » s'ecrivait sans qui,
//                sans quand, sans avant. Or c'est la ligne que la GF relit au
//                bilan pour juger une Abteilung.
//
//  03.09.2026 — LE PROPRIÉTAIRE TRANCHE : « toutes les corrections ». Les deux
//  portes ecrivent desormais au journal universel, ancien -> nouveau, en
//  gardant leur histoire locale : les deux coexistent, la locale sert le
//  module, l'universelle est celle que la maison relit.
//
//  Ce banc ne lit PAS le texte des sources : il joue le repository sur le
//  backend kv en memoire, puis relit par `verlaufListe`, le lecteur REEL de
//  l'ecran Verlauf.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { koordinationRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

const aufgabe = () => koordinationRepository.todoSpeichern({
  besitzerRolle: "fuhrpark", titel: "Sprinter aus der Werkstatt zurueckholen",
  quelle: "zugewiesen", zugewiesenVon: "teamleiter", deadline: "2026-09-18",
});

const ziel = () => koordinationRepository.zielSpeichern({
  periode: "woche", datum: "2026-09-01", rolle: "fuhrpark",
  titel: "TUEV-Quote 100 % in dieser Woche",
});

describe("KOORDINATION · A13 — la decision de statut d'une Aufgabe", () => {
  it("todoStatus inscrit ancien -> nouveau au Verlauf UNIVERSEL, et garde son historique local", async () => {
    const t = await aufgabe();
    await koordinationRepository.todoStatus({ id: t.id, status: "in_arbeit", wer: "Anna" });

    const log = await verlaufListe("koordination");
    const e = log.find((x) => x.aktion === "aufgabe_status_geaendert" && x.ref === t.id);
    expect(e, "le changement de statut d'une Aufgabe n'atteint pas le Verlauf").toBeTruthy();
    // Cahier §1 : QUAND, QUI, ancien -> nouveau.
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(e.akteur, "la personne qui a decide n'est pas nommee").toBe("Anna");
    expect(e.vorher).toBe("offen");
    expect(e.nachher).toBe("in_arbeit");
    expect(e.details.titel).toBe("Sprinter aus der Werkstatt zurueckholen");
    expect(e.details.zugewiesenVon).toBe("teamleiter");

    // L'histoire LOCALE n'est pas sacrifiee a l'universelle.
    const nach = (await koordinationRepository.uebersicht()).todos.find((x) => x.id === t.id);
    expect(nach.statusVerlauf.at(-1)).toMatchObject({ von: "offen", nach: "in_arbeit", wer: "Anna" });
  });

  it("la VALIDATION FINALE (« geprueft ») nomme son prueferx au Verlauf", async () => {
    const t = await aufgabe();
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt", wer: "Anna" });
    await koordinationRepository.todoStatus({ id: t.id, status: "geprueft", wer: "le propriétaire" });

    const log = await verlaufListe("koordination");
    const gepr = log.filter((x) => x.aktion === "aufgabe_status_geaendert" && x.ref === t.id)
      .find((x) => x.nachher === "geprueft");
    expect(gepr, "la validation finale reste muette").toBeTruthy();
    expect(gepr.vorher, "l'etat d'avant la validation manque").toBe("erledigt");
    expect(gepr.details.geprueftVon).toBe("le propriétaire");
  });

  it("un statut REFUSE n'ecrit rien — ni au magasin, ni au Verlauf", async () => {
    const t = await aufgabe();
    await expect(koordinationRepository.todoStatus({ id: t.id, status: "bananen" }))
      .rejects.toThrow(/Unbekannter Status/);
    const log = await verlaufListe("koordination");
    expect(log.filter((x) => x.aktion === "aufgabe_status_geaendert").length,
      "un statut refuse a quand meme laisse une trace").toBe(0);
  });
});

describe("KOORDINATION · A13 — la decision de statut d'un Ziel", () => {
  it("zielStatus inscrit ancien -> nouveau au Verlauf, avec la periode visee", async () => {
    const z = await ziel();
    await koordinationRepository.zielStatus({ id: z.id, status: "erreicht", wer: "le propriétaire" });

    const log = await verlaufListe("koordination");
    const e = log.find((x) => x.aktion === "ziel_status_geaendert" && x.ref === z.id);
    expect(e, "un objectif declare atteint sans une ligne au Verlauf").toBeTruthy();
    expect(e.akteur).toBe("le propriétaire");
    expect(e.vorher).toBe("offen");
    expect(e.nachher).toBe("erreicht");
    expect(e.details).toMatchObject({ titel: "TUEV-Quote 100 % in dieser Woche",
      rolle: "fuhrpark", periode: "woche", datum: "2026-09-01" });
  });

  it("`wer` reste FACULTATIF : sans lui, l'acteur de session repond de la decision", async () => {
    // 03.09.2026 — lecture prudente : `wer` est ACCEPTE, jamais exige.
    // ADAPTE le meme jour (Q7 bis) : la phrase disait « aucun ecran ne passe
    // encore `wer` (TeamleiterBereich.jsx l.500) ». C'est faux depuis que
    // l'ecran des Ziele passe `verlaufAkteur().name`. Ce que la clause
    // protege reste entier : les AUTRES appelants (hooks, scenarios, reprise
    // d'un lot) ne se nomment toujours pas, et pour eux on n'invente pas
    // d'auteur — on reprend celui que le login a declare (n°159), jamais un
    // role deguise en quelqu'un.
    const z = await ziel();
    await koordinationRepository.zielStatus({ id: z.id, status: "verfehlt" });
    const e = (await verlaufListe("koordination"))
      .find((x) => x.aktion === "ziel_status_geaendert" && x.ref === z.id);
    expect(e.akteur).toBe("le propriétaire");
    expect(e.rolle, "le role du Ziel ne remplace pas celui de la session").toBe("Administrator");
    expect(e.nachher).toBe("verfehlt");
  });

  it("la SUPPRESSION d'un Ziel nomme les champs qu'il porte vraiment", async () => {
    // 03.09.2026 : la trace citait `abteilung` et `frist`, deux noms que
    // `zielSpeichern` n'ecrit nulle part — deux « null » constants a l'ecran,
    // et la periode visee tue. Une trace qui nomme un champ inexistant ment
    // aussi surement qu'une trace absente.
    const z = await ziel();
    await koordinationRepository.zielLoeschen(z.id, "Ziel ist hinfaellig");
    const e = (await verlaufListe("koordination"))
      .find((x) => x.aktion === "ziel_geloescht" && x.ref === z.id);
    expect(e, "la suppression d'un Ziel est muette").toBeTruthy();
    expect(e.details).toMatchObject({ titel: "TUEV-Quote 100 % in dieser Woche",
      rolle: "fuhrpark", periode: "woche", datum: "2026-09-01" });
    expect(Object.keys(e.details), "la trace nomme encore des champs inexistants")
      .not.toContain("abteilung");
    expect(e.nachher, "une suppression laisse un « apres » vide").toBeNull();
  });
});
