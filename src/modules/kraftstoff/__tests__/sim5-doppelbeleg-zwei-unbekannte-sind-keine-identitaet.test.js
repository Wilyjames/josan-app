// ============================================================
//  SIM5 · KRAFTSTOFF, 4e REGLE — RECONNAITRE UN DOPPELBELEG.
//
//  Wilfrid, 22.10 a 23 h 50 : « l application doit avoir un systeme pour
//  reconnaitre les doppelbeleg.. si un tankbeleg est doppel ca doit
//  signaler ».
//
//  LE CRITERE EST SORTI DE CE QU'UN BELEG PORTE, PAS DE MON IMAGINATION.
//  Un ticket OCR porte { betrag, datum, station, kraftstoff, menge, ticketNr,
//  fahrzeug, waehrung } ET `unsicher[]` — la liste de ce que l'OCR n'a PAS pu
//  lire (logic.js, ocrFelderAusText).
//
//  `unsicher` COMMANDE TOUT : DEUX INCONNUES NE FONT PAS UNE IDENTITE. Un
//  critere qui comparerait `ticketNr === ticketNr` sans verifier qu'ils sont
//  LUS declarerait doublons tous les Belege au numero illisible — la famille
//  meme des clauses qui passent a vide, payee trois fois dans cette campagne.
//
//  TROIS RANGS DE CERTITUDE, UN DE RESSEMBLANCE :
//    ① un fichier commun            -> doublon certain (identite du document)
//    ② meme ticketNr + station      -> doublon certain (identite du ticket)
//    ③ meme datum+station+betrag+menge -> doublon certain (identite de l'achat)
//    ④ meme maId + datum + betrag   -> « a verifier » SEULEMENT
//
//  POURQUOI `menge` AU RANG ③. Wilfrid propose « meme MA + vehicule + date +
//  montant ». Deux pleins du meme montant le meme jour ARRIVENT (un aller, un
//  retour, deux vehicules). Les memes LITRES a la meme station le meme jour,
//  non : le prix au litre ferait diverger l'un des deux. Le montant seul
//  AVERTIT, il ne conclut pas — « ca doit signaler », pas refuser.
//
//  ET `maId` N'EST PAS ECRIT SUR UN BELEG (mesure : repository.js:713-755 ne
//  l'ecrit pas, il ne sert qu'a la ligne de `bewegungen`). Le rang ④ ne
//  s'evalue donc QUE si l'appelant le fournit — sinon il ne s'evalue pas, au
//  lieu de s'apparier sur `undefined`. C'est la meme regle que `unsicher`.
// ============================================================
import { describe, it, expect } from "vitest";
import { doppelBefund, doppelBelege, doppelSignal, DOPPEL_RANG, DOPPEL_SICHER }
  from "../doppelbeleg.js";
import { ttFor } from "../../../i18n.js";

// Un Beleg tel que la maison l'ecrit, avec son ticket OCR.
const beleg = (p = {}) => {
  const { ticket, ...rest } = p;
  return {
    id: "b1", transaktionId: "t1", dateien: ["bon-1.jpg"],
    belegBetrag: 62.4, createdAt: "2026-11-06T09:12:00.000Z",  // le DEPOT, deux jours apres l achat
    tankstelle: "ARAL", kmStand: 142300, baustellen: ["Speyer Bf"],
    ocrTickets: [{ datei: "bon-1.jpg", betrag: 62.4, datum: "2026-11-04",
      station: "ARAL", kraftstoff: "DIESEL", menge: 38.2, ticketNr: "004711",
      fahrzeug: "SP-JR 120", waehrung: "EUR", unsicher: [], ...(ticket || {}) }],
    ...rest };
};
// Le meme achat, depose sous une AUTRE transaction : le vrai Doppelbeleg.
const zwilling = (p = {}) => beleg({ id: "b2", transaktionId: "t2", ...p });

describe("Doppelbeleg ① — les trois rangs de certitude", () => {
  it("① un fichier commun est un doublon certain : c'est le MEME document", () => {
    const b = doppelBefund(beleg(), zwilling({ ticket: { ticketNr: null, unsicher: ["ticketNr"] } }));
    expect(b).not.toBe(null);
    expect(b.rang).toBe("datei");
    expect(b.sicher).toBe(true);
  });

  it("② meme numero de ticket et meme station : doublon certain", () => {
    const b = doppelBefund(beleg(), zwilling({ dateien: ["bon-2.jpg"] }));
    expect(b.rang).toBe("ticket");
    expect(b.sicher).toBe(true);
    expect(b.felder).toEqual(expect.arrayContaining(["ticketNr", "station"]));
  });

  it("③ meme date, station, montant ET LITRES : doublon certain", () => {
    const b = doppelBefund(
      beleg({ ticket: { ticketNr: null, unsicher: ["ticketNr"] } }),
      zwilling({ dateien: ["bon-2.jpg"], ticket: { ticketNr: null, unsicher: ["ticketNr"] } }));
    expect(b.rang).toBe("einkauf");
    expect(b.sicher).toBe(true);
    expect(b.felder).toEqual(expect.arrayContaining(["datum", "station", "betrag", "menge"]));
  });

  it("④ les trois rangs surs sont nommes, et « aehnlich » n'en est pas", () => {
    expect(DOPPEL_SICHER).toEqual(["datei", "ticket", "einkauf"]);
    expect(DOPPEL_RANG[DOPPEL_RANG.length - 1]).toBe("aehnlich");
    expect(DOPPEL_SICHER).not.toContain("aehnlich");
  });
});

describe("Doppelbeleg ② — DEUX INCONNUES NE FONT PAS UNE IDENTITE", () => {
  it("⑤ deux numeros ILLISIBLES ne sont pas « le meme numero »", () => {
    const nul = { ticketNr: null, unsicher: ["ticketNr"] };
    const b = doppelBefund(
      beleg({ dateien: ["a.jpg"], ticket: { ...nul, menge: null, unsicher: ["ticketNr", "menge"] } }),
      zwilling({ dateien: ["b.jpg"], ticket: { ...nul, menge: null, unsicher: ["ticketNr", "menge"] } }));
    // la date, la station et le montant concordent encore — mais sans les
    // litres, ce n'est PAS le rang ③ : au mieux une ressemblance, et seulement
    // si l'appelant donne le maId.
    expect(b === null || b.rang === "aehnlich").toBe(true);
    if (b) expect(b.sicher).toBe(false);
  });

  it("⑥ un numero present mais DECLARE incertain ne compte pas", () => {
    // Le piege exact : la valeur EST la, mais l'OCR dit qu'il n'en repond pas.
    const b = doppelBefund(
      beleg({ dateien: ["a.jpg"], ticket: { menge: null, unsicher: ["ticketNr", "menge"] } }),
      zwilling({ dateien: ["b.jpg"], ticket: { menge: null, unsicher: ["ticketNr", "menge"] } }));
    expect(b === null || b.rang !== "ticket").toBe(true);
  });

  it("⑦ meme numero mais STATION illisible : pas le rang du ticket", () => {
    const b = doppelBefund(
      beleg({ dateien: ["a.jpg"], ticket: { station: null, unsicher: ["station"] } }),
      zwilling({ dateien: ["b.jpg"], ticket: { station: null, unsicher: ["station"] } }));
    expect(b === null || b.rang !== "ticket").toBe(true);
  });

  it("⑧ et un Beleg sans aucun ticket lu ne double personne", () => {
    const vide = { ocrTickets: [], dateien: ["x.jpg"] };
    expect(doppelBefund(beleg(vide), zwilling({ ...vide, dateien: ["y.jpg"] }))).toBe(null);
  });
});

describe("Doppelbeleg ③ — la ressemblance avertit, elle ne conclut pas", () => {
  it("⑨ meme salarie, meme date, meme montant : « a verifier », jamais certain", () => {
    const t = { ticketNr: null, station: null, menge: null,
      unsicher: ["ticketNr", "station", "menge"] };
    const b = doppelBefund(
      beleg({ maId: "milan-alder", dateien: ["a.jpg"], ticket: t }),
      zwilling({ maId: "milan-alder", dateien: ["b.jpg"], ticket: t }));
    expect(b.rang).toBe("aehnlich");
    expect(b.sicher).toBe(false);
  });

  it("⑩ sans AUCUN identifiant — ni salarie ni vehicule lu — le rang NE S'EVALUE PAS", () => {
    // 23.10 — CETTE CLAUSE DISAIT « sans maId », ET C'ETAIT JUSTE TANT QUE LE
    // SALARIE ETAIT LE SEUL IDENTIFIANT. Depuis que le cas de Wilfrid est tenu
    // (clause ⑫ ter), le VEHICULE identifie aussi le plein. L'intention, elle,
    // n'a pas bouge d'un pouce et c'est elle que je remesure : ON NE S'APPARIE
    // JAMAIS SUR UN INCONNU. Sans salarie joint ET sans plaque lue, deux Belege
    // du meme jour au meme montant ne se declarent rien — sinon tous les pleins
    // d'une meme journee a 60 € seraient doublons entre eux.
    const t = { ticketNr: null, station: null, menge: null, fahrzeug: null,
      unsicher: ["ticketNr", "station", "menge", "fahrzeug"] };
    expect(doppelBefund(beleg({ dateien: ["a.jpg"], ticket: t }),
      zwilling({ dateien: ["b.jpg"], ticket: t }))).toBe(null);
    // Et une plaque PRESENTE mais declaree incertaine ne compte pas davantage.
    const u = { ticketNr: null, station: null, menge: null,
      unsicher: ["ticketNr", "station", "menge", "fahrzeug"] };
    expect(doppelBefund(beleg({ dateien: ["a.jpg"], ticket: u }),
      zwilling({ dateien: ["b.jpg"], ticket: u }))).toBe(null);
  });

  it("⑪ la PLAQUE seule ne fonde aucun verdict", () => {
    const t = { ticketNr: null, station: null, menge: null, datum: null, betrag: null,
      unsicher: ["ticketNr", "station", "menge", "datum", "betrag"] };
    expect(doppelBefund(beleg({ maId: "m", dateien: ["a.jpg"], ticket: t }),
      zwilling({ maId: "m", dateien: ["b.jpg"], ticket: t }))).toBe(null);
  });
});

describe("Doppelbeleg ③ bis — LE CAS EXACT QUE WILFRID A NOMME", () => {
  // Wilfrid, 22.10 a 23 h 50, en proposant le critere : « meme Mitarbeiter +
  // meme vehicule + meme date + meme montant ». Mon raffinement (les LITRES
  // pour la certitude, `unsicher` qui n'identifie jamais) ne doit JAMAIS
  // pouvoir TAIRE son cas : il vaut au moins un « a verifier ». Cette clause
  // est la pour que personne, moi compris, ne puisse l'affaiblir sans la voir
  // rougir — c'est la condition que le coordinateur a posee, et elle est juste.
  const sonCas = (p = {}) => ({
    datum: "2026-11-04", betrag: 62.4, fahrzeug: "SP-JR 120",
    ticketNr: null, station: null, menge: null,
    unsicher: ["ticketNr", "station", "menge"], ...p });

  it("⑫ bis AVEC le salarie : son cas donne « a verifier »", () => {
    const b = doppelBefund(
      beleg({ maId: "milan-alder", dateien: ["a.jpg"], ticket: sonCas() }),
      zwilling({ maId: "milan-alder", dateien: ["b.jpg"], ticket: sonCas() }));
    expect(b, "le cas de Wilfrid ne doit JAMAIS se taire").not.toBe(null);
    expect(b.rang).toBe("aehnlich");
    expect(b.sicher).toBe(false);
  });

  it("⑫ ter SANS le salarie mais avec LE MEME VEHICULE : son cas donne encore « a verifier »", () => {
    // `maId` n'est pas ecrit sur un Beleg (repository.js:713-755) : un appelant
    // qui ne le joint pas rendrait son cas MUET. Or le vehicule, lui, EST sur
    // le ticket (KENNZEICHEN_RE) — et Wilfrid le nomme. Il identifie donc le
    // plein a defaut du salarie, SANS jamais fonder une certitude : une plaque
    // lue sur un justificatif de carte carburant n'est pas celle du vehicule
    // conduit, et cela reste vrai.
    const b = doppelBefund(
      beleg({ dateien: ["a.jpg"], ticket: sonCas() }),
      zwilling({ dateien: ["b.jpg"], ticket: sonCas() }));
    expect(b, "son cas ne doit pas dependre d'un champ que le magasin ne porte pas").not.toBe(null);
    expect(b.rang).toBe("aehnlich");
    expect(b.sicher).toBe(false);
    expect(b.felder).toEqual(expect.arrayContaining(["fahrzeug"]));
  });

  it("⑫ quater et le vehicule SEUL ne suffit pas : il faut la date ET le montant", () => {
    const b = doppelBefund(
      beleg({ dateien: ["a.jpg"], ticket: sonCas({ datum: null, betrag: null,
        unsicher: ["ticketNr", "station", "menge", "datum", "betrag"] }) }),
      zwilling({ dateien: ["b.jpg"], ticket: sonCas({ datum: null, betrag: null,
        unsicher: ["ticketNr", "station", "menge", "datum", "betrag"] }) }));
    expect(b).toBe(null);
  });
});

describe("Doppelbeleg ④ — ce que le signal dit, et ce qu'il ne fait pas", () => {
  it("⑫ il NOMME l'autre Beleg par son instant et son montant", () => {
    const b = doppelBefund(beleg(), zwilling({ dateien: ["bon-2.jpg"] }));
    const s = doppelSignal(b);
    // LE DEPOT EST LE 06.11, L ACHAT LE 04.11 : la clause ne vaut que parce que
    // les deux dates DIFFERENT. Avec la meme date des deux cotes, elle ne
    // mesurait rien — un faux vert que j ai attrape en sondant.
    expect(s.text).toContain("04.11");        // la date DU TICKET
    expect(s.text).not.toContain("06.11");    // et PAS celle du depot
    expect(s.text).toContain("62,40");
    expect(s.titel).toContain("Doppel");
  });

  it("⑬ il AVERTIT et MARQUE — il ne supprime pas et ne bloque pas", () => {
    const s = doppelSignal(doppelBefund(beleg(), zwilling({ dateien: ["b.jpg"] })));
    expect(s.prioritaet).toBeTruthy();
    expect(s.grund).toBeTruthy();            // le motif, pour qu'un faux doublon se garde
    expect(s.blockiert).toBe(false);         // regle 15 de la maison : alerte, jamais blocage
  });

  it("⑭ une ressemblance se dit AUTREMENT qu'une certitude", () => {
    const t = { ticketNr: null, station: null, menge: null,
      unsicher: ["ticketNr", "station", "menge"] };
    const s = doppelSignal(doppelBefund(
      beleg({ maId: "m", dateien: ["a.jpg"], ticket: t }),
      zwilling({ maId: "m", dateien: ["b.jpg"], ticket: t })));
    expect(s.prioritaet).not.toBe("warnung");
    expect(s.titel).not.toBe(doppelSignal(doppelBefund(beleg(), zwilling({ dateien: ["b.jpg"] }))).titel);
  });
});

describe("Doppelbeleg ⑤ — dans une liste, et sur lui-meme", () => {
  it("⑮ un Beleg ne se double JAMAIS lui-meme", () => {
    const b = beleg();
    expect(doppelBefund(b, b)).toBe(null);
    expect(doppelBelege(b, [b])).toEqual([]);
  });

  it("⑯ deux achats VRAIMENT differents ne sonnent pas", () => {
    const autre = zwilling({ dateien: ["c.jpg"], belegBetrag: 41.1,
      ticket: { datei: "c.jpg", betrag: 41.1, datum: "2026-11-06",
        station: "SHELL", menge: 25.4, ticketNr: "009988" } });
    expect(doppelBefund(beleg(), autre)).toBe(null);
  });

  it("⑰ la liste rend les constats les PLUS SURS d'abord", () => {
    const sur = zwilling({ id: "sur", dateien: ["bon-1.jpg"] });          // fichier commun
    const faible = zwilling({ id: "faible", maId: "m", dateien: ["z.jpg"],
      ticket: { ticketNr: null, station: null, menge: null,
        unsicher: ["ticketNr", "station", "menge"] } });
    const r = doppelBelege(beleg({ maId: "m" }), [faible, sur]);
    expect(r.length).toBe(2);
    expect(r[0].rang).toBe("datei");
    expect(r[0].sicher).toBe(true);
    expect(r[r.length - 1].sicher).toBe(false);
  });
});

describe("Doppelbeleg ⑥ — cinq langues", () => {
  it("⑱ les deux libelles sont traduits partout, l'allemand reste la source", () => {
    for (const m of ["Doppelter Tankbeleg", "Möglicher Doppelbeleg"]) {
      expect(ttFor("de", m)).toBe(m);
      for (const lg of ["fr", "en", "tr", "pl", "ro"]) {
        const t = ttFor(lg, m);
        expect(typeof t, `${lg} · ${m}`).toBe("string");
        expect(t, `${lg} · ${m} — non traduit`).not.toBe(m);
      }
    }
  });
});
