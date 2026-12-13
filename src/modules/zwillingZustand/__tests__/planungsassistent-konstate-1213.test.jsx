// ============================================================
//  Z1 · LIGNE 8 (13.12.2026) — le Planungsassistent publie ses constats (clé zwilling:alle_sinne_1213 + ein_zustand).
//  Monde INVENTÉ : aucun nom réel, des chantiers fictifs.
//   ① AUS (l'une des deux clés) : le constructeur ne tourne pas, le panneau à l'octet
//   ② seuls les MANQUES partent (fonction ouverte, Sakra absent) ; ni nom, ni heure inventée ; titulaire = Einsatzleiter
//   ③ un groupe par jour × Kasten : publier lundi ne ferme pas mardi ; un lecteur seul, « Kein Stil » : rien ne part
//   ④ AN : le panneau remet au pont ce qu'il reçoit déjà, et son rendu ne change pas
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
});
const SPION = vi.hoisted(() => ({ bauen: null }));
vi.mock("../assistenten.js", async (orig) => {
  const echt = await orig();
  SPION.bauen = vi.fn(echt.planungKonstate);
  return { ...echt, planungKonstate: SPION.bauen };
});
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ZUSTAND_SCHALTER } from "../zustand.js";
import { SINNE_SCHALTER, planungKonstate, planungHerkunft, planungIso, assistentAbgleichen, _bruckeZuruecksetzen, sinneAn } from "../assistenten.js";
import { VORSCHLAG_ART } from "../../../lib/planungsVorschlaege.js";
import AssistentPanel from "../../einsatzsteuerung/components/AssistentPanel.jsx";

schalterLeserSetzen(() => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])));
const BEIDE = () => { KARTE.an.add(ZUSTAND_SCHALTER); KARTE.an.add(SINNE_SCHALTER); };
beforeEach(() => { KARTE.an.clear(); _bruckeZuruecksetzen(); SPION.bauen.mockClear(); });

const v = (art, titelSchluessel, daten = {}) => ({ art, titelSchluessel, weekTag: "KW51", bi: 0, d: 0, daten: { baustelle: "Strecke 4711", kunde: "Bahn Nord", ...daten } });
const VORSCHLAEGE = [
  v(VORSCHLAG_ART.LUECKE, "Offene Funktion wie sonst besetzen", { namen: ["Erika Erfunden"], funktion: "120 SIPO", funktionKurz: "SIPO" }),
  v(VORSCHLAG_ART.WARNUNG, "Funktion ohne Namen", { namen: [], funktion: "120 SIPO", funktionKurz: "SIPO" }),
  v(VORSCHLAG_ART.SAKRA, "Sakra wie sonst", { namen: ["Max Erfunden"], funktion: "150 SA" }),
  v(VORSCHLAG_ART.STAMMTEAM, "Stammteam", { namen: ["Erika Erfunden"] }),
  v(VORSCHLAG_ART.PERSON, "Übliche Person", { namen: ["Max Erfunden"] }),
];
const MONTAG = new Date(2026, 11, 14, 0, 0, 0);
const DIENSTAG = new Date(2026, 11, 15, 0, 0, 0);
const Q = (extra = {}) => ({ vorschlaege: VORSCHLAEGE, datum: MONTAG, baustelle: "Strecke 4711", kunde: "Bahn Nord", ...extra });
const panel = (extra = {}) => h(AssistentPanel, { tag: 0, baustelle: "Strecke 4711", kunde: "Bahn Nord", datumLabel: "Mo 14.12.",
  vorschlaege: VORSCHLAEGE, kandidaten: [], erklaerungOpt: { datum: MONTAG, tag: 0 }, ...extra });

describe("① AUS", () => {
  it("l'une des deux clés éteinte : le constructeur ne tourne pas, le panneau à l'octet", () => {
    const aus = r(panel());
    expect(SPION.bauen).not.toHaveBeenCalled();
    for (const karte of [[ZUSTAND_SCHALTER], [SINNE_SCHALTER]]) {
      KARTE.an.clear(); karte.forEach((k) => KARTE.an.add(k));
      expect(sinneAn()).toBe(false);
      expect(r(panel())).toBe(aus);
      expect(SPION.bauen).not.toHaveBeenCalled();
    }
  });
});

describe("② les manques, rien d'autre", () => {
  it("fonction ouverte (×2) et Sakra absent ; ni Stammteam ni personne habituelle", () => {
    const k = planungKonstate(Q());
    expect(k.map((x) => x.regel)).toEqual(["planung_funktion_offen", "planung_funktion_offen", "planung_sakra_fehlt"]);
    expect(k.map((x) => x.schwere)).toEqual(["orange", "orange", "rot"]);
    for (const x of k) {
      expect(x.inhaber).toEqual(["einsatzleiter"]);
      expect(x.frist).toBe("2026-12-14");
      expect(x.objekt_art).toBe("schicht");
      expect(x.objekt_ref).toMatch(/^[0-9a-f]{16}$/);
      expect(x.katalog_id).toBe("b26e24a5c3");
      expect(x.daten.stunden).toBeUndefined();   // le panneau ne lit pas l'heure : aucune heure inventée
    }
    expect(new Set(k.map((x) => x.id)).size).toBe(3);
    expect(k[0].titel).toBe("Offene Funktion SIPO · Strecke 4711");
    expect(k[2].titel).toBe("Kein Sakra im Team · Strecke 4711");
  });
  it("aucun nom ne part, ni le client", () => {
    const s = JSON.stringify(planungKonstate(Q()));
    expect(s).not.toMatch(/Erfunden|Bahn Nord|namen/);
  });
  it("« Kein Sakra im Team » (warnung) donne le même constat que la proposition Sakra, une seule fois", () => {
    const k = planungKonstate(Q({ vorschlaege: [v(VORSCHLAG_ART.WARNUNG, "Kein Sakra im Team"), v(VORSCHLAG_ART.SAKRA, "Sakra wie sonst")] }));
    expect(k).toHaveLength(1);
    expect(k[0].id).toBe(planungKonstate(Q({ vorschlaege: [v(VORSCHLAG_ART.SAKRA, "Sakra wie sonst")] }))[0].id);
  });
  it("aucun manque : une liste vide (le passage ferme les constats de CE groupe)", () => {
    expect(planungKonstate(Q({ vorschlaege: [VORSCHLAEGE[3]] }))).toEqual([]);
  });
});

describe("③ le groupe, le lecteur, l'absence de mesure", () => {
  it("un groupe par jour × Kasten, haché ; deux jours = deux groupes", () => {
    const a = planungHerkunft(Q()); const b = planungHerkunft(Q({ datum: DIENSTAG }));
    expect(a).toMatch(/^planung_[0-9a-f]{16}$/);
    expect(b).not.toBe(a);
    expect(planungHerkunft(Q({ baustelle: "Strecke 12" }))).not.toBe(a);
    expect(planungHerkunft(Q({ datum: null }))).toBeNull();
    expect(planungIso("2026-12-15T00:00:00Z")).toBe("2026-12-15");
  });
  it("le serveur reçoit le groupe du jour seul : publier lundi ne nomme pas mardi", async () => {
    BEIDE();
    const rpc = vi.fn(async () => ({ neu: 1 }));
    await assistentAbgleichen(planungHerkunft(Q()), planungKonstate(Q()), { rpc, an: sinneAn });
    await assistentAbgleichen(planungHerkunft(Q({ datum: DIENSTAG })), [], { rpc, an: sinneAn });
    const [n1, a1] = rpc.mock.calls[0]; const [, a2] = rpc.mock.calls[1];
    expect(n1).toBe("zwilling_fakten_melden");
    expect(a1.p_quelle).toBe("assistent");
    expect(a1.p_herkunft).toEqual([planungHerkunft(Q())]);
    expect(a1.p_fakten.every((f) => f.herkunft === planungHerkunft(Q()))).toBe(true);
    expect(a2.p_herkunft).toEqual([planungHerkunft(Q({ datum: DIENSTAG }))]);
    expect(a2.p_herkunft).not.toContain(planungHerkunft(Q()));
  });
  it("un lecteur seul, « Kein Stil erkennbar », sans jour : rien n'est bâti (null)", () => {
    expect(planungKonstate(Q({ nurLesen: true }))).toBeNull();
    expect(planungKonstate(Q({ vorschlaege: [v(VORSCHLAG_ART.WARNUNG, "Kein Stil erkennbar")] }))).toBeNull();
    expect(planungKonstate(Q({ datum: "" }))).toBeNull();
    expect(planungKonstate(null)).toBeNull();
  });
});

describe("④ AN : le panneau remet ce qu'il a déjà", () => {
  it("le constructeur reçoit les propositions, le jour, le Kasten ; le rendu ne change pas", () => {
    const aus = r(panel());
    BEIDE();
    const an = r(panel());
    expect(an).toBe(aus);
    expect(SPION.bauen).toHaveBeenCalled();
    const q = SPION.bauen.mock.calls[0][0];
    expect(q.vorschlaege).toBe(VORSCHLAEGE);
    expect(q.datum).toBe(MONTAG);
    expect(q).toMatchObject({ baustelle: "Strecke 4711", kunde: "Bahn Nord", nurLesen: false });
  });
  it("lecture seule : bâti mais vide de constat (null), rien ne part", () => {
    BEIDE();
    r(panel({ nurLesen: true }));
    expect(SPION.bauen.mock.results.at(-1).value).toBeNull();
  });
});
