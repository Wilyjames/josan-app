// MA-3 · F2 (24.12.2026) — le Bautagebuch d'une Schicht écrit sur deux appareils : rien de perdu, rien en double, et c'est dit.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { eintragVereinen, gleicherEintrag } from "../zusammen1224.js";

const LEER = { wetter: null, temperatur: null, leistung: "", behinderungen: [], maengel: [], fotos: [], personal: [{ name: "Anna Arndt", funktion: "SAKRA" }] };
const E = (p) => ({ ...LEER, ...p });
const foto = (n) => ({ id: "f" + n, datei: "bautagebuch-x-f" + n, name: "Foto " + n });

describe("zusammen1224 · la règle", () => {
  it("deux textes, deux photos : les deux restent, et rejouer ne double rien", () => {
    const a = E({ leistung: "Gleis 4 gestopft", fotos: [foto(1)] }), b = E({ leistung: "Schwellen getauscht", fotos: [foto(2)] });
    const v = eintragVereinen(LEER, a, b);
    expect(v.zusammen).toBe(true);
    expect(v.eintrag.leistung).toBe("Schwellen getauscht\nGleis 4 gestopft");
    expect(v.eintrag.fotos.map((f) => f.id)).toEqual(["f2", "f1"]);
    expect(v.eintrag.personal).toHaveLength(1);
    expect(eintragVereinen(LEER, a, v.eintrag).eintrag).toEqual(v.eintrag);
  });
  it("rien au serveur, ou rien changé là-bas : ma feuille part telle quelle, sans phrase", () => {
    const a = E({ leistung: "Gleis 4", wetter: "Regen", temperatur: 7.5 });
    expect(eintragVereinen(LEER, a, null)).toEqual({ eintrag: a, zusammen: false, verworfen: [] });
    const basis = E({ leistung: "alt", maengel: [{ id: "m1", text: "x" }] });
    const v = eintragVereinen(basis, E({ leistung: "" }), { ...basis, id: "u" });
    expect(v).toMatchObject({ zusammen: false, eintrag: { leistung: "", maengel: [] } });
    // vider le Wetter que personne d'autre n'a touché reste possible
    expect(eintragVereinen(E({ wetter: "Regen" }), E({}), E({ wetter: "Regen" })).eintrag.wetter).toBe(null);
  });
  it("Wetter et Temperatur : la plus récente reste, l'autre est nommée", () => {
    const a = E({ wetter: "Regen", temperatur: 5 }), b = E({ wetter: "sonnig", temperatur: "5.0" });
    expect(eintragVereinen(LEER, a, b, { meinsNeuer: false })).toMatchObject({ eintrag: { wetter: "sonnig" }, verworfen: [{ feld: "wetter", gilt: "sonnig", nicht: "Regen" }] });
    expect(eintragVereinen(LEER, a, b, { meinsNeuer: true }).eintrag.wetter).toBe("Regen");
    expect(eintragVereinen(LEER, E({}), b).eintrag.wetter).toBe("sonnig");
  });
  it("un même Mangel changé des deux côtés : les deux restent, une seule fois ; un retrait ne revient pas", () => {
    const m = (text) => [{ id: "m1", text }];
    const v = eintragVereinen(E({ maengel: m("alt") }), E({ maengel: m("hier") }), E({ maengel: m("dort") }));
    expect(v.eintrag.maengel).toEqual([{ id: "m1", text: "dort" }, { id: "m1-g2", text: "hier" }]);
    expect(eintragVereinen(E({ maengel: m("alt") }), E({ maengel: m("hier") }), v.eintrag).eintrag.maengel).toEqual(v.eintrag.maengel);
    expect(eintragVereinen(E({ maengel: m("alt") }), E({ maengel: m("alt") }), E({})).eintrag.maengel).toEqual([]);
    expect(eintragVereinen(E({ maengel: m("alt") }), E({}), E({ maengel: m("dort") })).eintrag.maengel).toEqual(m("dort"));
  });
  it("une personne à deux Funktionen : les deux Funktionen, une seule ligne", () => {
    const p = (funktion) => E({ personal: [{ name: "Ben Bauer", funktion }] });
    expect(eintragVereinen(LEER, p("BUE"), p("SIPO")).eintrag.personal).toEqual([{ name: "Ben Bauer", funktion: "SIPO / BUE" }]);
    expect(eintragVereinen(LEER, p("BUE"), p("SIPO / BUE")).eintrag.personal).toEqual([{ name: "Ben Bauer", funktion: "SIPO / BUE" }]);
  });
  it("gleicherEintrag : les champs, pas les colonnes du serveur", () => {
    expect(gleicherEintrag(E({ temperatur: 5 }), { ...E({ temperatur: "5.0" }), id: "u", wetter: "" })).toBe(true);
    expect(gleicherEintrag(E({}), E({ leistung: "x" }))).toBe(false);
    expect(gleicherEintrag(E({}), null)).toBe(false);
  });
});

describe("bautagebuchRepository · la clé, la file et le serveur", () => {
  const ORT = { weekTag: "KW46-T48", block: 0, tag: 2 }, K = "KW46-T48|0|2";
  let R, an, dort, netz, stumm, rufe;
  beforeEach(async () => {
    const m = new Map();
    vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) });
    vi.resetModules(); an = true; dort = null; netz = true; stumm = false; rufe = [];
    vi.doMock("../../../lib/zweiGeraete1224.js", () => ({ ZWEI_GERAETE_SCHALTER: "ma:zwei_geraete_1224", zweiGeraeteAn: () => an }));
    R = await import("../repository.js");
    R._bancClientSetzen({ rpc: async (name, args) => {
      rufe.push(name);
      if (!netz) throw new TypeError("Failed to fetch");
      if (name === "bautagebuch_schicht_lesen") return { data: dort, error: null };
      dort = { id: (dort && dort.id) || args.p_id, geaendert_am: new Date().toISOString(), ...args.p_eintrag };
      if (stumm) throw new TypeError("Failed to fetch");
      return { data: { ...dort, neue_behinderungen: [] }, error: null };
    } });
  });
  afterEach(() => { vi.doUnmock("../../../lib/zweiGeraete1224.js"); vi.unstubAllGlobals(); vi.resetModules(); });
  const speichern = (eintrag, basis = LEER) => R.bautagebuchRepository.speichern({ id: "00000000-0000-4000-8000-000000000001", ...ORT, eintrag, basis });

  it("coupure ici, écrit là-bas, retour du réseau : les deux sont au serveur, et la feuille le dit", async () => {
    netz = false;
    expect(await speichern(E({ leistung: "Gerät eins", fotos: [foto(1)] }))).toEqual({ gespeichert: false, wartet: true });
    dort = { id: "u", geaendert_am: "2999-01-01T00:00:00Z", ...E({ leistung: "Gerät zwei", fotos: [foto(2)] }) };
    netz = true;
    expect(await R.bautagebuchRepository.ausstehendeSenden()).toMatchObject({ gesendet: 1, offen: 0 });
    expect(dort.leistung).toBe("Gerät zwei\nGerät eins");
    expect(dort.fotos).toHaveLength(2);
    expect(R.vereintHinweis(K)).toEqual({ verworfen: [] });
  });
  it("arrivé mais réponse perdue, puis corrigé ici : la correction remplace, l'ancien texte ne reste pas en double", async () => {
    stumm = true; await speichern(E({ leistung: "Gleis 4 gestopt" }));
    stumm = false; await speichern(E({ leistung: "Gleis 4 gestopft" }));
    expect(dort.leistung).toBe("Gleis 4 gestopft");
    expect(R.vereintHinweis(K)).toBe(null);
    expect(R.ausstehend()).toEqual([]);
  });
  it("clé éteinte : comme hier, un seul appel, champ par champ", async () => {
    an = false; dort = { id: "u", ...E({ leistung: "Gerät zwei" }) };
    await speichern(E({ leistung: "Gerät eins" }));
    expect(rufe).toEqual(["bautagebuch_schreiben"]);
    expect(dort.leistung).toBe("Gerät eins");
  });
});
