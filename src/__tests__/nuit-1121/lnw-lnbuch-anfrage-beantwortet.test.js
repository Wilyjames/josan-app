// ============================================================
//  NUIT 1121 · M8.lnw — LE LN-BUCH NE DIT PLUS « ANFORDERUNG OHNE ANTWORT »
//  D'UNE DEMANDE À LAQUELLE LE MITARBEITER A RÉPONDU.
//
//  Même défaut que `lnw-anfrage-schliesst-am-ma-upload` : le dépôt du
//  Mitarbeiter ne referme pas la réclamation dans `state:lnanfragen`. Le livre
//  de la Dokumentation lisait le statut seul : « Anforderungen offen » comptait
//  la demande servie, et « Offene Posten » la nommait « Anforderung ohne
//  Antwort » — alors que le Nachweis est là, déposé après elle.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { lnbuch } from "../../modules/dokumentation/buecher/ln.js";
import { periodeSpanne } from "../../modules/dokumentation/logic.js";
import { KW37, kz } from "../mod-dokumentation-1111/_welt.js";

const TAG = periodeSpanne({ art: "tag", datum: "2026-09-11" });
const JETZT = new Date(2026, 8, 25, 12);
const BOX = "07.09-13.09.26|0";
const welt = (lnState) => ({
  weeks: [KW37([{ titel: "Alpha Hbf", schichten: [{ d: 4, name: "Mia Muster" }] }])],
  lnState, rechnungZuordnung: {}, verlauf: [], klaerung: [],
  anfragen: [{ id: "q1", key: BOX, titel: "Alpha Hbf", status: "offen", createdAt: "2026-09-11T10:00:00.000Z", mahnungen: 0 }],
});
const statusSpalte = (buch) => JSON.stringify(buch.objekte);

const SCHALTER = "ln:anfrage_ma_erfuellt_1121";
beforeEach(() => _readFromFuerBank({ [SCHALTER]: "an" }));
afterEach(() => _readFromFuerBank(null));

describe("TÉMOIN — clé AUS (défaut) : le livre d'aujourd'hui", () => {
  it("la demande servie reste comptée ouverte et « ohne Antwort », son statut reste « offen »", () => {
    _readFromFuerBank({});
    const ln = { [`${BOX}|4`]: { st: "hochgeladen", fileId: "f1", fname: "LN.pdf", wer: "Mia Muster", ts: "2026-09-11T16:00:00.000Z" } };
    const { buch } = lnbuch(welt(ln), { spanne: TAG, jetzt: JETZT });
    expect(kz(buch)["Anforderungen offen"]).toBe(1);
    expect(buch.offen.filter((o) => o.was === "Anforderung ohne Antwort")).toHaveLength(1);
    expect(statusSpalte(buch)).not.toContain("eingereicht");
  });
});

describe("LN-Buch — une demande servie n'est plus « ohne Antwort »", () => {
  it("sans dépôt : la demande est ouverte (comme avant)", () => {
    const { buch } = lnbuch(welt({}), { spanne: TAG, jetzt: JETZT });
    expect(kz(buch)["Anforderungen offen"]).toBe(1);
    expect(buch.offen.filter((o) => o.was === "Anforderung ohne Antwort")).toHaveLength(1);
  });

  it("le Mitarbeiter a déposé APRÈS la demande : ni comptée ouverte, ni « ohne Antwort »", () => {
    const ln = { [`${BOX}|4`]: { st: "hochgeladen", fileId: "f1", fname: "LN.pdf", wer: "Mia Muster", ts: "2026-09-11T16:00:00.000Z" } };
    const { buch } = lnbuch(welt(ln), { spanne: TAG, jetzt: JETZT });
    expect(kz(buch)["Anforderungen offen"]).toBe(0);
    expect(buch.offen.filter((o) => o.was === "Anforderung ohne Antwort")).toHaveLength(0);
    // la ligne de la demande reste au livre, et dit ce qui est arrivé
    expect(statusSpalte(buch)).toContain("eingereicht");
  });

  it("le dépôt refusé rouvre la demande", () => {
    const ln = { [`${BOX}|4`]: { st: "abgelehnt", fileId: "f1", fname: "LN.pdf", wer: "Mia Muster", ts: "2026-09-11T16:00:00.000Z" } };
    const { buch } = lnbuch(welt(ln), { spanne: TAG, jetzt: JETZT });
    expect(kz(buch)["Anforderungen offen"]).toBe(1);
    expect(buch.offen.filter((o) => o.was === "Anforderung ohne Antwort")).toHaveLength(1);
  });
});
