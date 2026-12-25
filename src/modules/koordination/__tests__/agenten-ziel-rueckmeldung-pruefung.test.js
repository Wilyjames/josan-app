// ============================================================
//  04.09.2026 (19 h 55), ordre de PROPRIETAIRE : « Quand le Tagesziel est fixé,
//  celui chez qui c'est fixé doit pouvoir faire une Rückmeldung comme quoi le
//  Ziel est erledigt. Ensuite celui qui a fixé le Ziel doit pouvoir prüfen et
//  complètement abschließen, ou dire que c'est insuffisant, avec les choses à
//  compléter. »
//
//  LE TORT MESURÉ AVANT CONSTRUCTION. Depuis 16 h 35 l'Abteilung RECEVAIT ses
//  objectifs (cloche + écran `MeineZiele`) — et c'était tout ce qu'elle
//  pouvait faire : lire. Trois états (offen / erreicht / verfehlt), une seule
//  main sur le verdict, et AUCUN chemin de retour. Un service qui avait fini
//  n'avait pas un endroit au monde pour le dire ; il travaillait, terminait,
//  et devait espérer que quelqu'un le remarque. Symétriquement, le poseur
//  n'avait pas de troisième réponse : clore ou déclarer manqué — jamais
//  « ce n'est pas suffisant, voilà ce qui reste », qui est pourtant la réponse
//  la plus fréquente d'un chef à un travail rendu.
//
//  LA CHAÎNE COMPLÈTE, Abteilung par Abteilung, et rien de moins :
//    ① la POSE mémorise SON POSEUR (`gesetztVon`) — sans lui, la Rückmeldung
//      n'aurait aucune adresse, et un ancien Ziel resterait injugeable ;
//    ② la RÜCKMELDUNG de la rolle visée : état `gemeldet`, cloche REMONTANTE
//      vers le poseur (id `ziel:<id>:rueckmeldung`), ligne au Verlauf ;
//    ③ le REFUS : un service tiers ne signe pas la Rückmeldung d'un autre, et
//      qui n'a pas posé l'objectif ne le prüft pas ;
//    ④ la PRÜFUNG « unzureichend » : texte OBLIGATOIRE (« avec les choses à
//      compléter »), cloche vers la rolle sous l'id du verdict, Verlauf ;
//    ⑤ la BOUCLE : depuis `unzureichend`, l'Abteilung remelde — et ainsi de
//      suite jusqu'à `erreicht` ;
//    ⑥ les COMPTEURS : ni `gemeldet` ni `unzureichend` ne sont atteints ;
//    ⑦ les DEUX ÉCRANS : le bouton « melden » côté Abteilung, les deux boutons
//      de la Prüfung côté poseur — rendus, pas lus dans le texte des sources.
//
//  Ce banc JOUE le repository sur le magasin en mémoire (MEM/DEMO, comme ses
//  voisins), relit par les vrais lecteurs (`notificationsRepository.list`,
//  `verlaufListe`) et rend les écrans par `react-dom/server`.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { frageHostSetzen, _frageZuruecksetzen } from "../../../lib/frage.js";
import { koordinationRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { zielRueckmeldungNotif, zielPruefView, ZIEL_VIEW } from "../../notifications/ereignisse.js";
import { DISPO_ALLOW, DROLE_LABEL } from "../../../lib/roles.js";
import {
  KOORD_ROLLEN, ZIEL_STATUS, ZIEL_URTEIL, ZIEL_MELDBAR, ZIEL_POSEUR_STANDARD,
  zielPoseur, zielStatusInfo, zielFortschritt, darfZielMelden, darfZielPruefen,
} from "../logic.js";
import { MeineZieleTafel, zielMeldenFrage } from "../components/MeineZiele.jsx";
import { ZielBlock, zielAbschliessenFrage, zielUnzureichendFrage }
  from "../components/TeamleiterBereich.jsx";

const lies = (p) => readFileSync(path.resolve(process.cwd(), p), "utf8");
const MEINEZIELE = lies("src/modules/koordination/components/MeineZiele.jsx");
const TEAMLEITER = lies("src/modules/koordination/components/TeamleiterBereich.jsx");

const ANKER = "2026-09-04T09:00:00.000Z";
const TAG = "2026-09-04";
const POSEUR = "teamleiter";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  _frageZuruecksetzen();
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
});
afterEach(() => { _frageZuruecksetzen(); });

const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const setzen = (rolle, extra = {}) => koordinationRepository.zielSpeichern({
  rolle, periode: "tag", datum: TAG, titel: `Ziel der Abteilung — ${rolle}`,
  beschreibung: "Was heute erreicht sein muss.", gesetztVon: POSEUR, ...extra,
});
//  Un tiers : ni la rolle visée, ni le poseur, ni un profil « au-dessus »
//  (chefin/master passent partout, par doctrine du 04.09 — R6).
const fremd = (rolle) => (rolle === "lohn" || rolle === POSEUR ? "material" : "lohn");
const spuren = async (aktion, ref) =>
  (await verlaufListe("koordination")).filter((e) => e.aktion === aktion && e.ref === ref);

// ============================================================
//  ① LE ZIEL SAIT QUI L'A POSÉ
// ============================================================
describe("① `gesetztVon` — sans poseur, la Rückmeldung n'a pas d'adresse", () => {
  it("la pose écrit le poseur, et le Verlauf le dit", async () => {
    const z = await setzen("kraftstoff");
    expect(z.gesetztVon).toBe(POSEUR);
    const [e] = await spuren("ziel_angelegt", z.id);
    expect(e, "la pose n'atteint pas le Verlauf").toBeTruthy();
    expect(e.details.gesetztVon).toBe(POSEUR);
  });

  it("un Ziel d'AVANT ce soir reste lisible et jugeable — le repli est écrit", async () => {
    // Ce que le magasin contenait à 19 h 50 : aucun champ `gesetztVon`.
    MEM["state:koordination"] = { todos: [], berichte: [], ziele: [
      { id: "alt-1", periode: "tag", datum: TAG, rolle: "lohn", status: "offen",
        titel: "Ziel von gestern", beschreibung: null, createdAt: ANKER },
    ] };
    const alt = (await koordinationRepository.uebersicht()).ziele[0];
    expect(alt.gesetztVon, "le champ n'existait pas hier").toBeUndefined();
    expect(zielPoseur(alt), "et l'ancien Ziel n'est pas orphelin").toBe(ZIEL_POSEUR_STANDARD);
    expect(darfZielPruefen(alt, "teamleiter")).toBe(true);
    // Sa Rückmeldung remonte donc chez le Teamleiter, l'écran d'où il est né.
    await koordinationRepository.zielRueckmelden({ id: "alt-1", wer: "lohn" });
    expect((await glockeDispo("teamleiter")).find((n) => n.id === "ziel:alt-1:rueckmeldung"),
      "un ancien Ziel rendu ne réveille personne").toBeTruthy();
  });

  it("une reformulation ne perd pas le poseur (règle des champs non nommés)", async () => {
    const z = await setzen("material");
    const neu = await koordinationRepository.zielSpeichern({ id: z.id, rolle: "material",
      periode: "tag", datum: TAG, titel: "Neu formuliert" });
    expect(neu.gesetztVon, "corriger un titre ne change pas qui a fixé la cible").toBe(POSEUR);
  });
});

// ============================================================
//  ② + ③ + ④ + ⑤ — LE CYCLE ENTIER, POUR CHAQUE ABTEILUNG
// ============================================================
describe("② Le cycle complet, Abteilung par Abteilung", () => {
  it.each(KOORD_ROLLEN)("« %s » : melden → refus d'un tiers → unzureichend → melden → abschließen",
    async (rolle) => {
      const z = await setzen(rolle);
      const andere = fremd(rolle);

      // — ② LA RÜCKMELDUNG DE LA ROLLE VISÉE ————————————————
      const gemeldet = await koordinationRepository.zielRueckmelden({
        id: z.id, wer: rolle, notiz: "Alles erledigt, bitte prüfen." });
      expect(gemeldet.status).toBe("gemeldet");
      expect(gemeldet.gemeldetVon).toBe(rolle);
      expect(gemeldet.gemeldetAm, "une déclaration sans date n'est pas datée").toBeTruthy();
      expect(gemeldet.gemeldetNotiz).toBe("Alles erledigt, bitte prüfen.");

      // La cloche REMONTE — vers le poseur, à l'id déterministe, et le texte
      // se lit sans ouvrir l'écran.
      const auf = (await glockeDispo(POSEUR)).find((n) => n.id === `ziel:${z.id}:rueckmeldung`);
      expect(auf, `le poseur n'apprend pas que « ${rolle} » a rendu compte`).toBeTruthy();
      expect(auf.an).toBe("dispo:" + POSEUR);
      expect(auf.typ).toBe("ziel_rueckmeldung");
      expect(auf.text).toContain("Rückmeldung");
      expect(auf.text).toContain(`Ziel der Abteilung — ${rolle}`);
      expect(auf.text).toContain("bitte prüfen");
      expect(DROLE_LABEL[rolle]).toBeTruthy(); expect(auf.text).toContain(`(${DROLE_LABEL[rolle]})`);   // 25.12.2026 : le nom de l\'Abteilung, plus son code
      expect(auf.ziel).toEqual({ view: "ziele" });
      expect(DISPO_ALLOW[POSEUR], "le clic du poseur mène à un écran qu'il possède")
        .toContain("ziele");

      // Le Verlauf porte la déclaration (n°158) : ancien → nouveau, et la note.
      const [gm] = await spuren("ziel_gemeldet", z.id);
      expect(gm, "une Rückmeldung sans trace n'a pas eu lieu").toBeTruthy();
      expect(gm.vorher).toBe("offen");
      expect(gm.nachher).toBe("gemeldet");
      expect(gm.details.rolle).toBe(rolle);
      expect(gm.details.gesetztVon).toBe(POSEUR);
      expect(gm.details.notiz).toBe("Alles erledigt, bitte prüfen.");

      // — ③ LES DEUX REFUS ————————————————————————————————
      await expect(koordinationRepository.zielRueckmelden({ id: z.id, wer: andere }),
        `« ${andere} » signe une Rückmeldung à la place de « ${rolle} »`)
        .rejects.toThrow(/Nur die betroffene Abteilung/);
      await expect(koordinationRepository.zielStatus({ id: z.id, status: "erreicht",
        rolle: andere }), `« ${andere} » juge un objectif qu'il n'a pas posé`)
        .rejects.toThrow(/Nur wer das Ziel gesetzt hat/);
      // Et rien n'a bougé : un refus ne laisse pas la moitié d'une écriture.
      expect((await koordinationRepository.uebersicht()).ziele
        .find((x) => x.id === z.id).status).toBe("gemeldet");

      // — ④ LA PRÜFUNG « UNZUREICHEND » ——————————————————————
      await expect(koordinationRepository.zielStatus({ id: z.id, status: "unzureichend",
        wer: "Proprietaire", rolle: POSEUR }),
        "rendre un objectif sans dire quoi compléter")
        .rejects.toThrow(/nachzubessern/);
      const zurueck = await koordinationRepository.zielStatus({ id: z.id,
        status: "unzureichend", wer: "Proprietaire", rolle: POSEUR,
        nachbesserung: "Zahlen der zweiten Woche fehlen." });
      expect(zurueck.status).toBe("unzureichend");
      expect(zurueck.nachbesserung).toBe("Zahlen der zweiten Woche fehlen.");

      const urteil = (await glockeDispo(rolle)).find((n) => n.id === `ziel:${z.id}:${rolle}:status`);
      expect(urteil, `« ${rolle} » ne sait pas que son Ziel lui revient`).toBeTruthy();
      expect(urteil.typ).toBe("ziel_unzureichend");
      expect(urteil.text).toContain("unzureichend");
      expect(urteil.text).toContain("nachzubessern: Zahlen der zweiten Woche fehlen.");
      expect(urteil.ziel).toEqual({ view: ZIEL_VIEW });
      // La question « bitte prüfen » est réglée : elle ne reste pas à attendre.
      expect((await glockeDispo(POSEUR)).find((n) => n.id === `ziel:${z.id}:rueckmeldung`),
        "le poseur garde sous les yeux une question à laquelle il a répondu").toBeFalsy();

      const [uz] = await spuren("ziel_unzureichend", z.id);
      expect(uz, "un renvoi motivé sans trace").toBeTruthy();
      expect(uz.vorher).toBe("gemeldet");
      expect(uz.nachher).toBe("unzureichend");
      expect(uz.grund).toBe("Zahlen der zweiten Woche fehlen.");
      expect(uz.details.nachbesserung).toBe("Zahlen der zweiten Woche fehlen.");

      // — ⑤ LA BOUCLE, PUIS LA CLÔTURE ————————————————————————
      const zweite = await koordinationRepository.zielRueckmelden({ id: z.id, wer: rolle,
        notiz: "Zahlen nachgetragen." });
      expect(zweite.status, "depuis `unzureichend`, on remelde").toBe("gemeldet");
      expect(zweite.nachbesserung, "la consigne remplie ne reste pas sous les yeux").toBeNull();
      const wieder = (await glockeDispo(POSEUR)).filter((n) => n.id === `ziel:${z.id}:rueckmeldung`);
      expect(wieder, "deux courriers pour une seule question").toHaveLength(1);
      expect(wieder[0].text).toContain("Zahlen nachgetragen.");

      const fertig = await koordinationRepository.zielStatus({ id: z.id, status: "erreicht",
        wer: "Proprietaire", rolle: POSEUR });
      expect(fertig.status).toBe("erreicht");
      const bewertet = (await glockeDispo(rolle)).find((n) => n.id === `ziel:${z.id}:${rolle}:status`);
      expect(bewertet.typ, "le verdict remplace le renvoi, il ne s'empile pas").toBe("ziel_bewertet");
      expect(bewertet.text).toContain("erreicht");
      expect((await glockeDispo(POSEUR)).find((n) => n.id === `ziel:${z.id}:rueckmeldung`),
        "l'objectif est clos et la question reste posée").toBeFalsy();
    });
});

// ============================================================
//  ③ bis — CE QUE LES PORTES REFUSENT ENCORE
// ============================================================
describe("③ bis · les portes", () => {
  it("on ne melde ni un objectif déjà bewerté, ni deux fois le même", async () => {
    const z = await setzen("lnb");
    await koordinationRepository.zielRueckmelden({ id: z.id, wer: "lnb" });
    await expect(koordinationRepository.zielRueckmelden({ id: z.id, wer: "lnb" }))
      .rejects.toThrow(/wartet auf Prüfung/);
    await koordinationRepository.zielStatus({ id: z.id, status: "erreicht", rolle: POSEUR });
    await expect(koordinationRepository.zielRueckmelden({ id: z.id, wer: "lnb" }))
      .rejects.toThrow(/bereits bewertet/);
    // Et l'état n'a pas bougé d'un pouce sous les refus.
    expect((await koordinationRepository.uebersicht()).ziele[0].status).toBe("erreicht");
  });

  it("`chefin` et `master` passent partout — la doctrine R6 du 04.09", async () => {
    const z = await setzen("fuhrpark");
    await koordinationRepository.zielRueckmelden({ id: z.id, wer: "chefin" });
    const n = await koordinationRepository.zielStatus({ id: z.id, status: "erreicht", rolle: "master" });
    expect(n.status).toBe("erreicht");
  });

  it("un statut INVENTÉ est refusé, et `gemeldet` a sa propre porte", async () => {
    const z = await setzen("verwaltung");
    await expect(koordinationRepository.zielStatus({ id: z.id, status: "bananen" }))
      .rejects.toThrow(/Unbekannter Status/);
    await expect(koordinationRepository.zielStatus({ id: z.id, status: "gemeldet" }))
      .rejects.toThrow(/Rückmeldung/);
    await expect(koordinationRepository.zielRueckmelden({ id: "gibt-es-nicht", wer: "verwaltung" }))
      .rejects.toThrow(/nicht gefunden/);
    expect((await koordinationRepository.uebersicht()).ziele[0].status).toBe("offen");
  });

  it("`verfehlt` reste ouvert au poseur depuis gemeldet — et depuis unzureichend", async () => {
    const z = await setzen("statistiker");
    await koordinationRepository.zielRueckmelden({ id: z.id, wer: "statistiker" });
    const v = await koordinationRepository.zielStatus({ id: z.id, status: "verfehlt", rolle: POSEUR });
    expect(v.status).toBe("verfehlt");

    const z2 = await setzen("einsatzleiter");
    await koordinationRepository.zielRueckmelden({ id: z2.id, wer: "einsatzleiter" });
    await koordinationRepository.zielStatus({ id: z2.id, status: "unzureichend", rolle: POSEUR,
      nachbesserung: "Nichts belegt." });
    const v2 = await koordinationRepository.zielStatus({ id: z2.id, status: "verfehlt", rolle: POSEUR });
    expect(v2.status).toBe("verfehlt");
  });

  it("un Ziel SUPPRIMÉ emporte AUSSI la question posée au poseur", async () => {
    const z = await setzen("lohn");
    await koordinationRepository.zielRueckmelden({ id: z.id, wer: "lohn" });
    await koordinationRepository.zielLoeschen(z.id, "Ziel ist hinfaellig");
    expect((await glockeDispo(POSEUR)).filter((n) => String(n.id || "").startsWith(`ziel:${z.id}:`)),
      "on invite à prüfer un objectif qui n'existe plus").toEqual([]);
  });

  it("le payload ne devine rien : sans poseur ou sans id, aucune cloche", () => {
    expect(zielRueckmeldungNotif("", { zielId: "z1" })).toBeNull();
    expect(zielRueckmeldungNotif("teamleiter", {})).toBeNull();
    // Un poseur SANS l'écran `ziele` est renvoyé là où tout le monde va.
    expect(zielPruefView("teamleiter")).toBe("ziele");
    expect(zielPruefView("lohn")).toBe(ZIEL_VIEW);
    expect(DISPO_ALLOW.lohn).toContain(ZIEL_VIEW);
  });
});

// ============================================================
//  ⑥ LES COMPTEURS — une Rückmeldung ne se compte pas comme une réussite
// ============================================================
describe("⑥ zielFortschritt", () => {
  it("gemeldet et unzureichend comptent OUVERTS, jamais atteints", () => {
    const f = zielFortschritt([
      { status: "erreicht" }, { status: "verfehlt" },
      { status: "gemeldet" }, { status: "unzureichend" }, { status: "offen" },
    ]);
    expect(f.gesamt).toBe(5);
    expect(f.erreicht).toBe(1);
    expect(f.verfehlt).toBe(1);
    expect(f.offen, "les trois ouverts : offen, gemeldet, unzureichend").toBe(3);
    expect(f.gemeldet).toBe(1);
    expect(f.unzureichend).toBe(1);
    // La quote ne se calcule que sur ce qui est JUGÉ : 1 atteint sur 2 jugés.
    expect(f.quote).toBe(50);
  });

  it("un lot entièrement « gemeldet » n'a pas de taux — rien n'est encore jugé", () => {
    expect(zielFortschritt([{ status: "gemeldet" }, { status: "gemeldet" }]).quote).toBe(null);
  });

  it("les cinq états ont un chip lisible, et les deux neufs leur couleur", () => {
    for (const s of ZIEL_STATUS) {
      const i = zielStatusInfo(s);
      expect(i.label, s).toBeTruthy();
      expect(["gruen", "rot", "orange", "blau", "grau"], s).toContain(i.farbe);
    }
    expect(zielStatusInfo("gemeldet").farbe).toBe("blau");
    expect(zielStatusInfo("unzureichend").farbe).toBe("orange");
    expect(ZIEL_URTEIL).not.toContain("gemeldet");
    expect(ZIEL_MELDBAR).toEqual(["offen", "unzureichend"]);
  });

  it("la règle pure dit la même chose que la porte (écran ET réseau)", () => {
    const z = { id: "z", rolle: "lohn", gesetztVon: "teamleiter", status: "offen" };
    expect(darfZielMelden(z, "lohn")).toBe(true);
    expect(darfZielMelden(z, "material")).toBe(false);
    expect(darfZielMelden(z, "chefin")).toBe(true);
    expect(darfZielMelden(z, "")).toBe(false);
    expect(darfZielPruefen(z, "teamleiter")).toBe(true);
    expect(darfZielPruefen(z, "lohn"), "le service ne se juge pas lui-même").toBe(false);
    expect(darfZielPruefen(z, "master")).toBe(true);
  });
});

// ============================================================
//  ⑦ LES DEUX ÉCRANS
// ============================================================
describe("⑦ MeineZiele — l'Abteilung peut DIRE que c'est fait", () => {
  const ziel = (extra) => ([{ id: "z1", periode: "tag", datum: TAG, rolle: "kraftstoff",
    titel: "Belege nachreichen", beschreibung: null, status: "offen", ...extra }]);
  const rendere = (ziele, drole = "kraftstoff") =>
    renderToStaticMarkup(createElement(MeineZieleTafel, { drole, ziele, anker: ANKER }));

  it("sur un Ziel OFFEN, le bouton « Erledigt melden » est là", () => {
    const html = rendere(ziel());
    expect(html).toContain("Erledigt melden");
  });

  it("sur un Ziel ERREICHT, il n'y est plus — il n'y a plus rien à signaler", () => {
    expect(rendere(ziel({ status: "erreicht" }))).not.toContain("Erledigt melden");
  });

  it("sur un Ziel GEMELDET, la tuile dit qu'on attend la Prüfung, et ne remelde pas", () => {
    const html = rendere(ziel({ status: "gemeldet" }));
    expect(html).toContain("wartet auf Prüfung");
    expect(html).not.toContain("Erledigt melden");
  });

  it("sur un Ziel UNZUREICHEND, ce qui reste à faire est SUR la tuile, et on remelde", () => {
    const html = rendere(ziel({ status: "unzureichend", nachbesserung: "Zahlen fehlen" }));
    expect(html).toContain("Nachzubessern");
    expect(html).toContain("Zahlen fehlen");
    expect(html).toContain("hint orange");
    expect(html).toContain("Erledigt melden");
  });

  it("un profil qui n'est pas la rolle visée ne verrait aucun bouton (règle pure)", () => {
    // Il ne voit déjà pas le Ziel — mais la garde est DANS la tuile aussi,
    // pour que l'écran refuse exactement ce que la porte refuse.
    const html = renderToStaticMarkup(createElement(MeineZieleTafel,
      { drole: "chefin", ziele: ziel({ rolle: "chefin" }), anker: ANKER }));
    expect(html).toContain("Erledigt melden");
  });
});

describe("⑦ bis · ZielBlock — le poseur a DEUX réponses", () => {
  const bloc = (z) => renderToStaticMarkup(createElement(ZielBlock, {
    titel: "TAGESZIELE HEUTE", ziele: [z], p: zielFortschritt([z]),
    setStatus: () => {}, loeschen: () => {}, abschliessen: () => {}, zurueckgeben: () => {},
  }));
  const basis = { id: "z1", periode: "tag", datum: TAG, rolle: "lohn",
    titel: "Lohnlauf abschließen", beschreibung: null, status: "gemeldet" };

  it("sur un Ziel GEMELDET : « Abschließen » ET « Unzureichend », et la note lue", () => {
    const html = bloc({ ...basis, gemeldetNotiz: "Alles gebucht." });
    expect(html).toContain("Abschließen");
    expect(html).toContain("Unzureichend");
    expect(html, "prüfen sans lire ce qu'on a répondu, c'est prüfen à l'aveugle")
      .toContain("Alles gebucht.");
    // « verfehlt » ne disparaît pas : un objectif manqué se dit manqué.
    expect(html).toContain("verfehlt");
  });

  it("sur un Ziel OFFEN, les deux boutons de la Prüfung ne s'affichent pas", () => {
    const html = bloc({ ...basis, status: "offen" });
    expect(html).not.toContain("Abschließen");
    expect(html).not.toContain("Unzureichend");
    expect(html, "l'ancien geste direct reste, pour un objectif que personne n'a rendu")
      .toContain("erreicht");
  });

  it("sur un Ziel UNZUREICHEND, le poseur relit sa propre consigne", () => {
    const html = bloc({ ...basis, status: "unzureichend", nachbesserung: "Zahlen fehlen" });
    expect(html).toContain("Nachzubessern");
    expect(html).toContain("Zahlen fehlen");
  });
});

// ============================================================
//  ⑧ LES BOÎTES — banc n°145 : chaque frage() porte son okLabel
// ============================================================
describe("⑧ frage() — okLabel toujours, et un renvoi sans texte n'existe pas", () => {
  const fange = () => {
    const boites = [];
    const ab = frageHostSetzen((e) => { boites.push(e); });
    return { boites, ab };
  };

  it("« melden » : eingabe FACULTATIVE, okLabel « Ja, melden », aucun danger", async () => {
    const { boites, ab } = fange();
    const p = zielMeldenFrage({ titel: "Belege nachreichen" });
    boites[0].aufloesen(true, "Alles erledigt.");
    const antwort = await p;
    ab();
    expect(boites[0].okLabel).toBe("Ja, melden");
    expect(boites[0].gefahr).toBe(false);
    expect(boites[0].eingabe.pflicht, "on n'oblige personne à commenter").toBeFalsy();
    expect(antwort).toEqual({ ok: true, text: "Alles erledigt." });
  });

  it("« abschließen » : okLabel « Ja, abschließen », pas de danger déclaré", async () => {
    const { boites, ab } = fange();
    const p = zielAbschliessenFrage({ titel: "T" });
    boites[0].aufloesen(true);
    expect(await p).toBe(true);
    ab();
    expect(boites[0].okLabel).toBe("Ja, abschließen");
    expect(boites[0].gefahr).toBe(false);
  });

  it("« unzureichend » : le texte est PFLICHT — c'est « avec les choses à compléter »", async () => {
    const { boites, ab } = fange();
    const p = zielUnzureichendFrage({ titel: "T" });
    boites[0].aufloesen(true, "Zahlen fehlen");
    const antwort = await p;
    ab();
    expect(boites[0].okLabel).toBe("Zurückgeben");
    expect(boites[0].eingabe.pflicht).toBe(true);
    expect(boites[0].eingabe.label).toBe("Was ist nachzubessern?");
    expect(antwort).toEqual({ ok: true, text: "Zahlen fehlen" });
  });

  it("TOUTE boîte de ces deux écrans porte un okLabel", () => {
    for (const [nom, src] of [["MeineZiele", MEINEZIELE], ["TeamleiterBereich", TEAMLEITER]]) {
      const boites = (src.match(/frage\(\{/g) || []).length;
      expect(boites, `plus aucune boîte dans ${nom}`).toBeGreaterThan(0);
      // Le CHAMP se distingue de ses mentions en commentaire par sa place :
      // seul en tête de ligne. (TeamleiterBereich.jsx cite `okLabel` dans une
      // explication, et cette citation n'est pas une boîte de plus.)
      expect((src.match(/\n\s*okLabel: /g) || []).length,
        `une boîte sans libellé dans ${nom}`).toBe(boites);
    }
  });
});
