// ============================================================
//  LAUF 4 · banc · l'onglet Anträge lit aussi le Kraftstoff (05.11.2026).
//  Le 06.12, nr31 (anfrage-ablehnen) relisait « beantragt » sur
//  « ma-tab:antr › Kraftstoff » : LESER.antr ne lisait que l'Abwesenheit et
//  les sonstigeAntraege, alors que l'onglet du Mitarbeiter ouvre « ⛽
//  Kraftstoff » (legacy/App.jsx, `ma-antrag-kraftstoff`) sur MeineAnfragen.jsx,
//  qui montre les demandes de `kraftstoffRepository.uebersicht(me.id)` avec
//  le statut de `statusInfo`. Le lecteur lit désormais ce registre-là, par la
//  même porte, et la sous-vue « › Kraftstoff » ne montre QUE lui.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { leserVon } from "../../../scripts/v10/lauf4/banc/leser.mjs";
import { sSet, setGlobalDemo } from "../../lib/storage.js";
import { sonstigeAntraegeRepository } from "../../modules/antraege/repository.js";
import { FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";

const MA = "mKf";
const ctx = { akteur: { maId: MA }, geste: { eingabe: { maId: MA } }, tag: "2026-12-06" };

describe("banc · LESER.antr · le registre Kraftstoff", () => {
  beforeAll(async () => {
    setGlobalDemo(false);
    // Une demande « sonstige » encore beantragt : c'est elle que le lecteur
    // rendait à la place de la demande Kraftstoff refusée.
    await sonstigeAntraegeRepository.antragStellen({
      typ: "vorschuss", name: "Témoin Kraftstoff", mitarbeiterId: MA, betrag: 120, grund: "témoin",
    });
    await sSet(FUELREQ_KEY, {
      anfragen: [
        { id: "kf-31", maId: MA, maName: "Témoin Kraftstoff", status: "abgelehnt", nr: 31,
          ablehnungsgrund: "offline sans km → refus", kmBerechnet: null, betragVorschlag: null,
          schichtInfo: { baustelle: "VT2609-B01 Frankfurt", datum: "06.12.26" }, createdAt: "2026-12-06T06:00:00Z" },
        { id: "kf-12", maId: MA, maName: "Témoin Kraftstoff", status: "angenommen", nr: 12,
          kmBerechnet: 120, betragVorschlag: 480, betragFreigegeben: 500,
          schichtInfo: { baustelle: "VT2609-B02 Mainz", datum: "06.12.26" }, createdAt: "2026-12-06T05:00:00Z" },
        { id: "kf-autre", maId: "mAutre", status: "abgelehnt", createdAt: "2026-12-06T04:00:00Z" },
      ],
    });
  });

  it("« ma-tab:antr › Kraftstoff » relit la demande refusée", async () => {
    const leser = leserVon("ma-tab:antr › Kraftstoff");
    const r = await leser({ profil: "mitarbeiter", schirm: "ma-tab:antr › Kraftstoff", zustand: "abgelehnt" }, ctx);
    expect(r.gefunden, r.motif || "").toBe(true);
    expect(r.felder).toMatchObject({ registre: "kraftstoff", typ: "Kraftstoff", status: "abgelehnt",
      ablehnungsgrund: "offline sans km → refus", maId: MA });
    // La carte offline dit ce que l'écran écrit à la place du kilométrage.
    expect(r.felder.km).toBe("Berechnung folgt (offline eingereicht)");
    const k12 = await leser({ profil: "mitarbeiter", schirm: "ma-tab:antr › Kraftstoff", zustand: "angenommen" }, ctx);
    expect(k12.felder.km).toBe("120 km");   // un kilométrage n'est pas un montant
  });

  it("le montant libéré se relit au centime, comme l'écran l'écrit", async () => {
    const leser = leserVon("ma-tab:antr › Kraftstoff");
    const r = await leser({ profil: "mitarbeiter", schirm: "ma-tab:antr › Kraftstoff", wert: "500,00 €" }, ctx);
    expect(r.gefunden, r.motif || "").toBe(true);
    expect(r.zustand).toEqual({ code: "angenommen", label: "angenommen" });
  });

  it("la sous-vue Kraftstoff ne montre pas les autres registres", async () => {
    const leser = leserVon("ma-tab:antr › Kraftstoff");
    const r = await leser({ profil: "mitarbeiter", schirm: "ma-tab:antr › Kraftstoff", zustand: "beantragt" }, ctx);
    expect(r.gefunden).toBe(false);
    expect(r.motif).toMatch(/2 ligne\(s\)/);
  });

  it("l'onglet nu ne montre pas le Kraftstoff (seulement la sous-vue), et pas les demandes d'un autre", async () => {
    const leser = leserVon("ma-tab:antr");
    const kf = await leser({ profil: "mitarbeiter", schirm: "ma-tab:antr", zustand: "abgelehnt" }, ctx);
    expect(kf.gefunden).toBe(false);
    const son = await leser({ profil: "mitarbeiter", schirm: "ma-tab:antr", zustand: "beantragt" }, ctx);
    expect(son.gefunden, son.motif || "").toBe(true);
    expect(son.felder.registre).toBe("antraege");
  });
});
