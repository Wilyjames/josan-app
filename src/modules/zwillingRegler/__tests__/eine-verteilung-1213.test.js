// ============================================================
//  Z1 · HF4 (13.12.2026) — clé zwilling:eine_verteilung_1213, côté navigateur (src/modules/zwillingRegler/stand.js).
//  Contre-audit Mission Z1, lignes 181-182 : la file (Kompass, bande) LIT la règle de distribution du serveur
//  (zwilling_verteil_profile, livrée par zwilling_katalog_stand sous `meine`) au lieu de la refaire.
//   ① clé AUS : `meine` n'est ni lu ni gardé ; empfangsProfile / katalogGibt rendent exactement ce qu'ils rendaient
//   ② clé AN : un profil qui est l'un de MES profils de distribution reçoit au nom de tous ceux-là (+ leurs Vertretungen) ;
//      un autre profil (aperçu) : la ligne d'hier
//   ③ le chemin réel (verteilungLesen) porte `meine` jusqu'à l'état ; clé AUS : l'état d'hier
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
});

import { verteilungStandSetzen, verteilungStand, VERTEILUNG_SCHALTER, EINE_VERTEILUNG_SCHALTER, empfangsProfile, katalogGibt } from "../stand.js";
import { REGEL_ANKER } from "../anker.js"; import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { verteilungLesen } from "../laden.js";

// une règle rattachée au catalogue, dont la ligne nomme SEULEMENT le Fuhrpark
const REGEL = Object.keys(REGEL_ANKER)[0];
const ZEILE = REGEL_ANKER[REGEL].id;
const STAND = (extra = {}) => ({ zeilen: [{ id: ZEILE, v: ["fuhrpark"] }], vertreten: [], gelesenAm: "2026-12-13T10:00:00Z", ...extra });
const setzen = (extra) => { verteilungStandSetzen(STAND(extra)); return verteilungStand(); };

beforeEach(() => { KARTE.an = new Set([VERTEILUNG_SCHALTER]); verteilungStandSetzen(null); schalterLeserSetzen(() => Object.fromEntries([...KARTE.an].map((k) => [k, "an"]))); });   // DOSSIER (19.12, A61) : stand.js lit le lecteur pur — la même carte que le mock

describe("zwilling:eine_verteilung_1213 · stand.js", () => {
  it("① clé AUS : `meine` ignoré — la règle d'hier, à l'identique", () => {
    const st = setzen({ meine: ["verwaltung", "fuhrpark"] });
    expect(st.meine).toBeUndefined();
    expect(empfangsProfile("verwaltung", st)).toEqual(["verwaltung"]);
    expect(katalogGibt("verwaltung", REGEL, st)).toBe(false);
    expect(katalogGibt("fuhrpark", REGEL, st)).toBe(true);
    const mitV = setzen({ vertreten: [{ profil: "kraftstoff", durch: "fuhrpark" }], meine: ["fuhrpark"] });
    expect(empfangsProfile("fuhrpark", mitV)).toEqual(["fuhrpark", "kraftstoff"]);
  });

  it("② clé AN : MON profil reçoit au nom de mes profils de distribution (serveur) et de ceux qu'ils couvrent", () => {
    KARTE.an.add(EINE_VERTEILUNG_SCHALTER);
    const st = setzen({ meine: ["verwaltung", "fuhrpark", "inconnu"], vertreten: [{ profil: "kraftstoff", durch: "fuhrpark" }] });
    expect(st.meine).toEqual(["fuhrpark", "verwaltung"]);   // filtré aux profils du bureau, dans l'ordre de roles.js
    expect(empfangsProfile("verwaltung", st)).toEqual(["verwaltung", "fuhrpark", "kraftstoff"]);
    expect(katalogGibt("verwaltung", REGEL, st)).toBe(true);
    // un profil qui n'est pas à moi (aperçu d'un autre profil) : la ligne d'hier
    expect(empfangsProfile("lohn", st)).toEqual(["lohn"]);
    expect(katalogGibt("lohn", REGEL, st)).toBe(false);
  });

  it("② clé AN sans `meine` (serveur d'avant la migration) : la ligne d'hier", () => {
    KARTE.an.add(EINE_VERTEILUNG_SCHALTER);
    const st = setzen();
    expect(st.meine).toBeUndefined();
    expect(empfangsProfile("verwaltung", st)).toEqual(["verwaltung"]);
    expect(katalogGibt("verwaltung", REGEL, st)).toBe(false);
  });
  it("③ verteilungLesen : `meine` du serveur arrive dans l'état (AN), ignoré (AUS)", async () => {
    const rpc = async () => ({ zeilen: [{ id: ZEILE, v: ["fuhrpark"] }], vertreten: [], gelesen_am: "2026-12-13T10:00:00Z", meine: ["verwaltung", "fuhrpark"] });
    await verteilungLesen({ rpc, an: () => true });
    expect(verteilungStand().meine).toBeUndefined();
    KARTE.an.add(EINE_VERTEILUNG_SCHALTER);
    await verteilungLesen({ rpc, an: () => true });
    expect([...verteilungStand().meine].sort()).toEqual(["fuhrpark", "verwaltung"]);
    expect(empfangsProfile("fuhrpark")).toContain("verwaltung");
  });
});
