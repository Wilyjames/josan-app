// ============================================================
//  Z1 · ÉTAPE 2 (13.12.2026) — BANC « UN SEUL ÉTAT » côté client (clé zwilling:ein_zustand_1213). Monde inventé.
//   ① AUS = hier, à l'octet : la file des 15 profils est la même, même avec un état serveur posé ; rien n'est publié
//   ② AN : la file du serveur s'ajoute (Netz, événements, assistants, Kompass des autres postes), sans doublon ;
//      seulement pour un profil du compte connecté ; le Kompass et son rendu la portent
//   ③ la mesure publiée : seules les règles dont une source a RÉPONDU ; jamais « nicht gemessen » ; aucun montant ;
//      au plus une fois par minute, seulement quand elle change
//   ④ assistants et événements : AUS → aucun appel ; AN → la forme attendue par le serveur
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
});

import { entscheidungenFuer, entscheidungen, quelleLesen } from "../../../lib/entscheidungen.js";
import { kompassFuerProfil } from "../../../lib/kompass.js";
import Kompass from "../../../components/Kompass.jsx";
import { ZUSTAND_SCHALTER, zustandSetzen, messungAus, zustandBeobachten, zustandJetztMelden, zustandTorSetzen, _zustandZuruecksetzen, MELDEN_MS } from "../zustand.js";
import { assistentMelden, ereignisMelden, zustandLesen } from "../laden.js";

const PROFILE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const WELT = {
  jetzt: "2026-12-13T08:00:00.000Z", problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 3, belegeFehlen: 2, maNichtPlanbar: 1, todosUeberfaellig: 4, einweisungFehlt: [], kontrolleOffen: [],
  abwesenheitOffen: [], materialNichtBereit: [], unterkunftFehlt: [], fahrtNachPlanaenderung: [],
  lohnIstAbweichung: [{ id: "x", person: "Person (erfunden)", monat: "2026-11", betrag: 999 }],
};
const SERVER = {
  ich: ["einsatzleiter"], gelesenAm: "t",
  fakten: [
    { id: "netz:funktion_folge:abwesenheit_ersatz:k9#1", quelle: "netz", herkunft: "abwesenheit_ersatz", regel: "kette_schritt_wartet", titel: "Ersatz suchen", daten: { name: "Abwesenheit · Ersatz", nr: "1", anzahl: 3 }, frist: "2026-12-15", schwere: "info", neu: true },
    { id: "ereignis:krankmeldung:schicht:s-0815", quelle: "ereignis", herkunft: "krankmeldung", regel: "krankmeldung", titel: "Krankmeldung: Schicht Mo neu besetzen", daten: {}, frist: null, schwere: "rot" },
  ],
};
const welt = () => ({ ...WELT });   // un monde neuf à chaque appel (la mesure ne se fait qu'une fois par objet)

beforeEach(() => { KARTE.an = new Set(); _zustandZuruecksetzen(); });

describe("① AUS = hier", () => {
  it("la file des 15 profils est la même ; rien n'est publié", () => {
    const hier = Object.fromEntries(PROFILE.map((p) => [p, entscheidungenFuer(p, WELT)]));
    zustandSetzen(SERVER);
    const tor = vi.fn(async () => ({}));
    zustandTorSetzen(tor);
    for (const p of PROFILE) expect(entscheidungenFuer(p, WELT)).toEqual(hier[p]);
    expect(tor).not.toHaveBeenCalled();
  });
  it("AN sans rien lu : la file d'hier", () => {
    const hier = Object.fromEntries(PROFILE.map((p) => [p, entscheidungenFuer(p, WELT)]));
    KARTE.an.add(ZUSTAND_SCHALTER);
    for (const p of PROFILE) expect(entscheidungenFuer(p, welt())).toEqual(hier[p]);
  });
});

describe("② AN : la même file pour tous les écrans", () => {
  it("les faits du serveur s'ajoutent, une fois, pour le compte connecté seulement", () => {
    const hier = entscheidungenFuer("einsatzleiter", WELT);
    KARTE.an.add(ZUSTAND_SCHALTER);
    zustandSetzen(SERVER);
    const neu = entscheidungenFuer("einsatzleiter", welt());
    expect(neu.slice(0, hier.length)).toEqual(hier);
    const plus = neu.slice(hier.length);
    expect(plus.map((e) => e.id)).toEqual(SERVER.fakten.map((f) => f.id));
    expect(plus[0]).toMatchObject({ zwillingVia: "zustand", zustandQuelle: "netz", ziel: "lage", frist: "2026-12-15", text: "Ersatz suchen", ursache: "Abwesenheit · Ersatz · Schritt 1/3" });
    expect(entscheidungenFuer("lohn", welt())).toEqual(entscheidungenFuer("lohn", WELT));   // pas le compte connecté
  });
  it("un fait du Kompass d'un autre poste déjà calculé ici n'entre pas deux fois", () => {
    KARTE.an.add(ZUSTAND_SCHALTER);
    const lokal = entscheidungenFuer("einsatzleiter", welt());
    const eins = lokal.find((e) => !e.nichtGemessen);
    zustandSetzen({ ich: ["einsatzleiter"], fakten: [{ id: `kompass:${String(eins.id).toLowerCase()}`, quelle: "kompass", herkunft: eins.regel, regel: eins.regel, titel: "x", daten: { ziel: eins.ziel } }] });
    expect(entscheidungenFuer("einsatzleiter", welt()).length).toBe(lokal.length);
  });
  it("le Kompass compte et peint les faits du serveur", () => {
    KARTE.an.add(ZUSTAND_SCHALTER);
    zustandSetzen(SERVER);
    const k = kompassFuerProfil("einsatzleiter", welt(), { jetzt: WELT.jetzt });
    expect(k.aufgaben.some((a) => /Ersatz suchen|Krankmeldung/.test(JSON.stringify(a)))).toBe(true);
    const html = r(h(Kompass, { kompass: k, titel: "Kompass", onGehZu: null }));
    expect(html).toContain("Ersatz suchen");
  });
});

describe("③ la mesure publiée", () => {
  it("seulement les règles mesurées, jamais « nicht gemessen », aucun montant", () => {
    const alle = entscheidungen(WELT);
    const m = messungAus(alle, WELT, [
      { regel: "kraftstoff_offen", quellen: ["kraftstoffOffen"] }, { regel: "ln_fehlt", quellen: ["lnLeistungOhneNachweis", "lnFehlt"] },
      { regel: "nk_wirksamkeit_offen", quellen: ["nkWirksamkeitOffen"] }, { regel: "lohn_ist_abweichung", quellen: ["lohnIstAbweichung"] },
    ], quelleLesen, () => ["lohn"]);
    expect(m.gemessen).toEqual(["kraftstoff_offen", "ln_fehlt", "lohn_ist_abweichung"]);   // nkWirksamkeitOffen n'a pas répondu
    expect(m.fakten.every((f) => m.gemessen.includes(f.herkunft))).toBe(true);
    expect(m.fakten.some((f) => f.regel === "kraftstoff_offen")).toBe(true);
    expect(JSON.stringify(m.fakten)).not.toMatch(/betrag|999|2026-11/);   // ni le montant ni le mois de paie (« lohnmonat » est le nom de l'écran)
    expect(m.fakten.find((f) => f.regel === "kraftstoff_offen").katalog_id).toBe("4a1d1b18d8");
  });
  it("au plus une fois par minute, seulement quand elle change", async () => {
    const tor = vi.fn(async () => ({ neu: 1 }));
    zustandTorSetzen(tor);
    const geplant = [];
    const planen = (f, ms) => geplant.push([f, ms]);
    const m = { gemessen: ["kraftstoff_offen"], fakten: [{ id: "a", titel: "t", frist: null, schwere: "info", daten: { anzahl: 3 } }] };
    expect(zustandBeobachten(m, { planen })).toBe(true);
    expect(zustandBeobachten(m, { planen })).toBe(true);   // déjà planifié : une seule planification
    expect(geplant).toHaveLength(1);
    await geplant[0][0]();
    expect(tor).toHaveBeenCalledTimes(1);
    expect(tor.mock.calls[0][0]).toBe("zwilling_fakten_melden");
    expect(zustandBeobachten(m, { planen })).toBe(false);   // inchangée : rien
    const m2 = { ...m, fakten: [{ ...m.fakten[0], daten: { anzahl: 4 } }] };
    expect(zustandBeobachten(m2, { planen, jetzt: Date.now() })).toBe(true);
    expect(geplant[1][1]).toBeGreaterThan(MELDEN_MS - 2000);   // attend la minute
    await geplant[1][0]();
    expect(tor).toHaveBeenCalledTimes(2);
    expect(await zustandJetztMelden()).toBe(null);   // plus rien en attente
  });
});

describe("④ assistants et événements", () => {
  it("AUS : aucun appel", async () => {
    const rpc = vi.fn();
    expect(await assistentMelden("ln_pruefscore", [{ id: "1", titel: "x" }], { rpc })).toBe(null);
    expect(await ereignisMelden({ art: "krankmeldung", objektArt: "schicht", objektRef: "s1", titel: "x" }, { rpc })).toBe(null);
    expect(await zustandLesen({ rpc })).toBe(null);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("AN : la forme du serveur ; un refus est rendu, jamais levé", async () => {
    const rpc = vi.fn(async () => ({ neu: 1 }));
    await assistentMelden("ln_pruefscore", [{ id: "LN-7", titel: "LN 7: Unterschrift fehlt", objekt_art: "ln", objekt_ref: "ln-7", daten: { betrag: 5 } }], { rpc, an: () => true });
    const [name, args] = rpc.mock.calls[0];
    expect(name).toBe("zwilling_fakten_melden");
    expect(args).toMatchObject({ p_quelle: "assistent", p_herkunft: ["ln_pruefscore"] });
    expect(args.p_fakten[0]).toMatchObject({ id: "ln_pruefscore:ln-7", herkunft: "ln_pruefscore", objekt_art: "ln" });
    const nein = async () => { throw Object.assign(new Error("boom"), { code: "42501" }); };
    expect(await ereignisMelden({ art: "krankmeldung", objektArt: "schicht", objektRef: "s1", titel: "x" }, { rpc: nein, an: () => true })).toEqual({ fehler: true, code: "42501" });
  });
});
