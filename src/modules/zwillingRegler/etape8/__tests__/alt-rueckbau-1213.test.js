// ============================================================
//  Z1 · ÉTAPE 8 — BANC « RETRAIT DE L'ANCIEN » (clé zwilling:alt_rueckbau_1213).
//   ① AUS : la file de chacun des 15 profils = celle de l'étape 1 (catalogue en plus), et sans catalogue = celle d'hier.
//   ② AN sans catalogue lu : la file d'hier (rien n'est retiré à l'aveugle).
//   ③ AN : une règle que le catalogue décrit va SEULEMENT aux profils qu'il nomme (et à la Vertretung du jour).
//   ④ AN : paie et absence (ZWILLING_GESCHUETZT) restent sur le chemin d'hier, jamais retirées, jamais élargies.
//   ⑤ AN : une règle sans ligne de catalogue lue garde le chemin d'hier.
//  Monde inventé, aucune personne réelle.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const KARTE = { an: new Set() };
vi.mock("../../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
}); import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js"; schalterLeserSetzen(() => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])));   // DOSSIER (19.12, A61) : zwillingRegler lit le lecteur pur — la même carte que le mock

import { entscheidungenFuer, ZWILLING_GESCHUETZT } from "../../../../lib/entscheidungen.js";
import { verteilungStandSetzen, VERTEILUNG_SCHALTER, BUERO_PROFILE } from "../../stand.js";
import { REGEL_ANKER } from "../../anker.js";
import { RUECKBAU_SCHALTER } from "../schalter.js";

const SCHICHT = { sid: "s1-erfunden", baustelle: "Erfunden", titel: "X1", tag: "2026-12-14", beginn: "2026-12-14T06:00:00.000Z",
  autor: "Dispo (erfunden)", zeit: "2026-12-12T17:30:00.000Z", person: "Person (erfunden)" };
const WELT = {
  jetzt: "2026-12-13T08:00:00.000Z",
  problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 3, belegeFehlen: 2, maNichtPlanbar: 1, todosUeberfaellig: 4,
  einweisungFehlt: [SCHICHT], kontrolleOffen: [], abwesenheitOffen: [{ id: "a1", person: "Person (erfunden)", von: "2026-12-14", bis: "2026-12-15" }],
  materialNichtBereit: [], unterkunftFehlt: [], fahrtNachPlanaenderung: [], lohnIstAbweichung: [{ id: "x", person: "Person (erfunden)", monat: "2026-11" }],
};
const regeln = (p) => entscheidungenFuer(p, WELT).map((e) => e.regel).sort();
const datei = (p) => Object.fromEntries(BUERO_PROFILE.map((q) => [q, p(q)]));
/** Toutes les règles rattachées → une seule ligne : `nur` (ou « mitarbeiter », aucun bureau). */
function stand(nur = {}, vertreten = []) {
  const ids = new Set(Object.values(REGEL_ANKER).map((a) => a.id));
  const proId = {}; for (const [r, a] of Object.entries(REGEL_ANKER)) if (nur[r]) proId[a.id] = nur[r];
  return { zeilen: [...ids].map((id) => ({ id, v: proId[id] || ["mitarbeiter"] })), vertreten, gelesenAm: "t" };
}

beforeEach(() => { KARTE.an = new Set(); verteilungStandSetzen(null); });

describe("① ② AUS et sans catalogue", () => {
  it("AUS : la file de l'étape 1, pour les 15 profils", () => {
    KARTE.an.add(VERTEILUNG_SCHALTER);
    verteilungStandSetzen(stand({ kraftstoff_offen: ["qm"] }));
    const etappe1 = datei(regeln);
    KARTE.an.add(RUECKBAU_SCHALTER); KARTE.an.delete(RUECKBAU_SCHALTER);
    expect(datei(regeln)).toEqual(etappe1);
  });
  it("AN sans la clé du catalogue, ou catalogue non lu : la file d'hier", () => {
    const hier = datei(regeln);
    KARTE.an.add(RUECKBAU_SCHALTER);
    expect(datei(regeln)).toEqual(hier);
    KARTE.an.add(VERTEILUNG_SCHALTER);
    expect(datei(regeln)).toEqual(hier);
  });
});

describe("③ ④ ⑤ AN : le catalogue seul décide", () => {
  it("une règle décrite va seulement aux profils nommés", () => {
    const hierAvec = BUERO_PROFILE.filter((p) => regeln(p).includes("kraftstoff_offen"));
    expect(hierAvec.length).toBeGreaterThan(1);
    KARTE.an.add(VERTEILUNG_SCHALTER); KARTE.an.add(RUECKBAU_SCHALTER);
    verteilungStandSetzen(stand({ kraftstoff_offen: ["qm"] }));
    expect(BUERO_PROFILE.filter((p) => regeln(p).includes("kraftstoff_offen"))).toEqual(["qm"]);
  });
  it("la Vertretung du jour reçoit ce que reçoit le profil couvert", () => {
    KARTE.an.add(VERTEILUNG_SCHALTER); KARTE.an.add(RUECKBAU_SCHALTER);
    verteilungStandSetzen(stand({ kraftstoff_offen: ["kraftstoff"] }, [{ profil: "kraftstoff", durch: "lnb" }]));
    expect(regeln("lnb")).toContain("kraftstoff_offen");
    expect(regeln("qm")).not.toContain("kraftstoff_offen");
  });
  it("paie et absence : le chemin d'hier, ni retiré ni élargi", () => {
    const hier = datei((p) => regeln(p).filter((r) => ZWILLING_GESCHUETZT.includes(r)));
    expect(Object.values(hier).flat().length).toBeGreaterThan(0);
    KARTE.an.add(VERTEILUNG_SCHALTER); KARTE.an.add(RUECKBAU_SCHALTER);
    verteilungStandSetzen(stand(Object.fromEntries(ZWILLING_GESCHUETZT.map((r) => [r, ["cockpit"]]))));
    expect(datei((p) => regeln(p).filter((r) => ZWILLING_GESCHUETZT.includes(r)))).toEqual(hier);
  });
  it("une règle sans ligne lue garde le chemin d'hier", () => {
    const hier = BUERO_PROFILE.filter((p) => regeln(p).includes("einweisung_fehlt"));
    expect(hier.length).toBeGreaterThan(0);
    KARTE.an.add(VERTEILUNG_SCHALTER); KARTE.an.add(RUECKBAU_SCHALTER);
    const st = stand();
    st.zeilen = st.zeilen.filter((z) => z.id !== REGEL_ANKER.einweisung_fehlt.id);
    verteilungStandSetzen(st);
    expect(BUERO_PROFILE.filter((p) => regeln(p).includes("einweisung_fehlt"))).toEqual(hier);
  });
});
