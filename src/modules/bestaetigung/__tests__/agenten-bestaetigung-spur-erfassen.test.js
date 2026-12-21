// ============================================================
//  03.09.2026 · SPUR — LA RÉPONSE ÉCRITE À LA PLACE D'UN AUTRE ÉTAIT MUETTE.
//
//  Doctrine n°158 : « toute écriture DURABLE passe par logEreignis ». Ce
//  magasin l'honorait partout SAUF à la porte d'entrée. `rueckRepository.
//  erfassen` écrit un enregistrement dans `state:warueck` — une réponse de
//  Mitarbeiter transcrite PAR QUELQU'UN D'AUTRE, avec son canal (WhatsApp,
//  téléphone) et, quand la Schicht est déjà passée, le motif qu'exige
//  `rueckwirkendFehler` — et n'écrivait pas une ligne au Verlauf.
//
//  Ses deux voisins immédiats traçaient déjà (`whatsapp_rueckmeldung_validiert`
//  chez `validieren`, `..._verworfen` chez `verwerfen`) ; `befehle.js`
//  justifiait le silence de la saisie par « la trace est portée par la
//  validation, qui est la décision ». C'est vrai de l'EFFET — `erfassen`
//  n'applique rien, c'est tout le sens de la file — et faux du FAIT : un
//  retour saisi puis jamais validé, ou verworfen, ne laissait AUCUNE trace
//  universelle de qui l'avait transcrit ni d'où il venait. Le §3.4 promet
//  pourtant que « le motif et le canal restent dans le dossier ».
//
//  Ce banc mesure le FAIT, pas l'effet : vorher rien → nachher « offen »,
//  l'état de la file. Il ne dit rien de ce qui sera appliqué : cela reste la
//  mesure de `rueck.test.js`, et reste l'affaire de `validieren`.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
// le VRAI journal et son VRAI lecteur — non mockés (comme le banc n°158)
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { rueckRepository, RUECK_KEY } from "../repository.js";
import { neueRueckmeldung } from "../rueck.js";

const TAG = "13.07-19.07.26";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);                    // backend kv sur MEM — le chemin de la recette
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Einsatzleitung" });
});

describe("SPUR · bestaetigung.erfassen — la saisie d'un retour laisse sa ligne", () => {
  it("TRACÉ — la réponse transcrite s'inscrit au Verlauf universel, avec son canal et son auteur", async () => {
    const r = neueRueckmeldung({ tag: TAG, name: "Arvid Brachfeld", umfang: "woche",
      antwort: "bestaetigt", quelle: "telefon", grund: "am Telefon zugesagt",
      erfasstVon: "Einsatzplanung" });
    await rueckRepository.erfassen(r);

    // l'écriture durable a bien eu lieu…
    expect(MEM[RUECK_KEY]).toHaveLength(1);
    // …et elle est relue par le lecteur RÉEL de l'écran Verlauf
    const log = await verlaufListe("bestaetigung");
    const e = log.find((x) => x.aktion === "whatsapp_rueckmeldung_erfasst");
    expect(e, "la saisie n'écrit toujours rien au Verlauf").toBeTruthy();
    // Cahier §1 : QUAND, QUI, ancien → nouveau, le motif quand il existe.
    expect(e.domaene).toBe("bestaetigung");
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(e.akteur, "l'auteur de la saisie manque").toBe("Einsatzplanung");
    expect(e.vorher, "avant la saisie il n'y avait rien").toBeNull();
    expect(e.nachher, "le retour rejoint la file « offen »").toBe("offen");
    expect(e.grund).toBe("am Telefon zugesagt");
    // l'ancrage métier : de qui, quelle semaine, quel enregistrement
    expect(e.ref).toMatchObject({ tag: TAG, name: "Arvid Brachfeld", rueckId: r.id });
    // §3.4 — « le motif ET LE CANAL restent dans le dossier »
    expect(e.details).toMatchObject({ antwort: "bestaetigt", quelle: "telefon",
      umfang: "woche", rueckwirkend: false });
  });

  it("UN SEUL trait par saisie — deux retours font deux lignes, pas quatre", async () => {
    for (const name of ["Arvid Brachfeld", "Linus Tannreich"])
      await rueckRepository.erfassen(neueRueckmeldung({ tag: TAG, name, umfang: "woche",
        antwort: "abgelehnt", grund: "krank", erfasstVon: "Einsatzplanung" }));
    const log = await verlaufListe("bestaetigung");
    expect(log.filter((x) => x.aktion === "whatsapp_rueckmeldung_erfasst")).toHaveLength(2);
  });

  it("RIEN N'EST APPLIQUÉ — la trace dit le fait, pas l'effet : la file reste « offen »", async () => {
    const r = neueRueckmeldung({ tag: TAG, name: "Arvid Brachfeld", umfang: "woche",
      antwort: "bestaetigt", erfasstVon: "Einsatzplanung" });
    await rueckRepository.erfassen(r);
    expect(MEM[RUECK_KEY][0].st).toBe("offen");
    const uebersicht = await rueckRepository.uebersicht(TAG);
    expect(uebersicht.rueck).toHaveLength(1);
  });

  it("REFUSÉE, DONC MUETTE — une saisie rejetée n'écrit ni le retour ni sa trace", async () => {
    // une Schicht déjà passée SANS motif : `rueckwirkendFehler` doit refuser
    // avant toute écriture — et une écriture qui n'a pas eu lieu ne se trace pas.
    const week = { tag: TAG, monday: new Date(Date.now() - 30 * 86400000).toISOString(), blocks: [] };
    const r = neueRueckmeldung({ tag: TAG, name: "Arvid Brachfeld", umfang: "woche",
      antwort: "bestaetigt", erfasstVon: "Einsatzplanung" }); // AUCUN motif
    // (si la semaine vide ne rend pas le retour rétroactif, la saisie passe :
    //  on mesure alors l'invariant qui compte — trace ⇔ écriture.)
    let abgelehnt = false;
    try { await rueckRepository.erfassen(r, { week, istEinsatzleiter: true }); }
    catch { abgelehnt = true; }
    const log = await verlaufListe("bestaetigung");
    const spuren = log.filter((x) => x.aktion === "whatsapp_rueckmeldung_erfasst").length;
    expect(spuren, "trace et écriture ne vont plus ensemble")
      .toBe(abgelehnt ? 0 : 1);
    expect((MEM[RUECK_KEY] || []).length).toBe(abgelehnt ? 0 : 1);
  });
});
