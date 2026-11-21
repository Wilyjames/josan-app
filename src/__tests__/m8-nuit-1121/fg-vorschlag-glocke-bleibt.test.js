// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°188) — FAHRGEMEINSCHAFT : LA CLOCHE « Fahrgemeinschaft möglich » NE S'ÉTEINT PAS.
//
//  fgVorschlagRepository.speichern pose `fg-vorschlag:<profil>:<jour>:<baustelle>` chez les deux profils qui
//  confirment (fahrgemeinschaft, einsatzleiter) : « Fahrgemeinschaft möglich: <Baustelle> — 1 Vorschlag/Vorschläge
//  am <jour> ». Quand la Disposition TRAITE la proposition (bestätigen ou ablehnen), le Vorschlag quitte la file
//  (fgVorschlagRepository.entfernen) mais la cloche reste : aucun retrait de cet id dans le module. Le calcul
//  suivant de l'écran (plus rien à proposer, plus rien en file) rend la main avant la cloche : elle reste aussi.
//  Les deux profils gardent donc une cloche « möglich » pour une proposition déjà tranchée.
//  Backend KV réel (mémoire). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { fgVorschlagRepository, fahrgemeinschaftenRepository, FG_VORSCHLAG_EMPFAENGER, _fgGlockenRuhe, FG_VORSCHLAG_GLOCKE_WEG_SCHALTER, FG_GLOCKE_FRIST_MS } from "../../modules/fahrgemeinschaft/repository.js";
import { fgVorschlagGlockenIds, fgVorschlagNochOffen } from "../../modules/fahrgemeinschaft/glocken.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const TAG = "2026-12-10", BS = "BS-Nord";
const VORSCHLAG = () => ({ datum: TAG, baustelle: BS, fahrzeugId: "privat", kmErsparnis: 40,
  fahrer: { maId: "F1", name: "P-Bank-Fahrer", start: "x", startQuelle: "wohnort" },
  mitfahrer: [{ maId: "M1", name: "P-Bank-Mit", umweg: 2 }] });
const moeglich = async (drole) => (await notificationsRepository.list({ art: "dispo", drole })).filter((n) => n.typ === "fahrgemeinschaft_vorschlag");

beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); _readFromFuerBank({ [FG_VORSCHLAG_GLOCKE_WEG_SCHALTER]: "an" }); });   // le correctif vit derrière la clé neuve (AUS par défaut) : ce banc l'ARME

describe("NUIT 21.11 · Fahrgemeinschaft — la cloche « Fahrgemeinschaft möglich » part avec la proposition", () => {
  it("témoin : la proposition calculée sonne chez les deux profils", async () => {
    await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS, vorschlaege: [VORSCHLAG()] }, "EL"); await _fgGlockenRuhe();
    for (const d of FG_VORSCHLAG_EMPFAENGER) { const g = await moeglich(d); expect(g, d).toHaveLength(1); expect(g[0].titel).toBe("Fahrgemeinschaft möglich: " + BS); }
  });
  for (const [name, geste] of [
    ["bestätigt", (v) => fahrgemeinschaftenRepository.bestaetigen(v, "EL")],
    ["abgelehnt", (v) => fahrgemeinschaftenRepository.ablehnen(v, "Fahrer übernimmt Material", "EL")]]) {
    it(`la seule proposition du jour est ${name} : plus de cloche « möglich » chez les deux profils`, async () => {
      const [v] = await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS, vorschlaege: [VORSCHLAG()] }, "EL"); await _fgGlockenRuhe();
      await geste(v); await _fgGlockenRuhe();
      expect(await fgVorschlagRepository.liste(), "la proposition a quitté la file").toEqual([]);
      for (const d of FG_VORSCHLAG_EMPFAENGER) expect(await moeglich(d), d).toEqual([]);
    });
    it(`… et le calcul suivant de l'écran (plus rien à proposer) ne la laisse pas non plus — ${name}`, async () => {
      const [v] = await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS, vorschlaege: [VORSCHLAG()] }, "EL"); await _fgGlockenRuhe();
      await geste(v); await _fgGlockenRuhe();
      await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS, vorschlaege: [] }, "EL"); await _fgGlockenRuhe();
      for (const d of FG_VORSCHLAG_EMPFAENGER) expect((await moeglich(d)).filter((n) => /möglich/.test(n.titel)), d).toEqual([]);
    });
  }
  it("témoin : il reste une AUTRE proposition ouverte ce jour-là sur cette Baustelle → la cloche reste", async () => {
    const zwei = { ...VORSCHLAG(), fahrer: { maId: "F2", name: "P-Bank-Zwei", start: "y", startQuelle: "wohnort" }, mitfahrer: [{ maId: "M2", name: "P-Bank-Vier", umweg: 1 }] };
    const [v] = await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS, vorschlaege: [VORSCHLAG(), zwei] }, "EL"); await _fgGlockenRuhe();
    await fahrgemeinschaftenRepository.bestaetigen(v, "EL"); await _fgGlockenRuhe();
    expect(await fgVorschlagRepository.liste()).toHaveLength(1);
    for (const d of FG_VORSCHLAG_EMPFAENGER) expect(await moeglich(d), d).toHaveLength(1);
  });
});

describe("NUIT 21.11 · Fahrgemeinschaft — la clé du retrait : AUS = l'app d'hier, seule la valeur exacte allume", () => {
  const einmal = async (karte) => {
    _readFromFuerBank(karte);
    const [v] = await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS, vorschlaege: [VORSCHLAG()] }, "EL"); await _fgGlockenRuhe();
    await fahrgemeinschaftenRepository.bestaetigen(v, "EL"); await _fgGlockenRuhe();
    return (await moeglich("fahrgemeinschaft")).length + (await moeglich("einsatzleiter")).length;
  };
  for (const [nom, karte] of [["carte absente", null], ["clé absente", {}], ['""', { [FG_VORSCHLAG_GLOCKE_WEG_SCHALTER]: "" }], ['"aus"', { [FG_VORSCHLAG_GLOCKE_WEG_SCHALTER]: "aus" }],
    ['"ein"', { [FG_VORSCHLAG_GLOCKE_WEG_SCHALTER]: "ein" }], ["true", { [FG_VORSCHLAG_GLOCKE_WEG_SCHALTER]: true }], ['"AN"', { [FG_VORSCHLAG_GLOCKE_WEG_SCHALTER]: "AN" }]])
    it(`témoin des cartes — ${nom} : éteint, les deux cloches restent (comme hier)`, async () => { expect(await einmal(karte)).toBe(2); });
  it('témoin des cartes — "an" seul allume : les deux cloches partent', async () => { expect(await einmal({ [FG_VORSCHLAG_GLOCKE_WEG_SCHALTER]: "an" })).toBe(0); });
  it("l'émetteur et le retrait composent le même id (aide pure)", async () => {
    await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS, vorschlaege: [VORSCHLAG()] }, "EL"); await _fgGlockenRuhe();
    const ids = [...(await moeglich("fahrgemeinschaft")), ...(await moeglich("einsatzleiter"))].map((n) => n.id).sort();
    expect(ids).toEqual(fgVorschlagGlockenIds(TAG, BS, FG_VORSCHLAG_EMPFAENGER).sort());
    expect(fgVorschlagGlockenIds("", BS, FG_VORSCHLAG_EMPFAENGER)).toEqual([]); expect(fgVorschlagGlockenIds(TAG, " ", FG_VORSCHLAG_EMPFAENGER)).toEqual([]); expect(fgVorschlagGlockenIds(TAG, BS), "sans liste de rôles : rien, pas de liste par défaut").toEqual([]);
  });
  it("fgVorschlagNochOffen : seule une AUTRE proposition OUVERTE du même jour × Baustelle retient la cloche", () => {
    const L = [{ id: "a", datum: TAG, baustelle: BS, status: "Vorschlag" }, { id: "b", datum: TAG, baustelle: "bs-nord", status: "Bestätigt" }, { id: "c", datum: "2026-12-11", baustelle: BS, status: "Vorschlag" }, { id: "d", datum: TAG, baustelle: "BS-Süd" }];
    expect(fgVorschlagNochOffen(L, TAG, BS, "a")).toBe(false);
    expect(fgVorschlagNochOffen(L, TAG, BS, "x")).toBe(true);
    expect(fgVorschlagNochOffen([...L, { id: "e", datum: TAG, baustelle: " bs-nord " }], TAG, BS, "a")).toBe(true);
    expect(fgVorschlagNochOffen(null, TAG, BS)).toBe(false);
  });
  it("le geste n'attend pas le retrait : porte muette → bestätigen rend la main ; porte qui lève → le geste réussit", async () => {
    const echt = notificationsRepository.zurueckziehenAlle;
    try {
      let [v] = await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS, vorschlaege: [VORSCHLAG()] }, "EL"); await _fgGlockenRuhe();
      notificationsRepository.zurueckziehenAlle = () => new Promise(() => {});
      const r = await Promise.race([fahrgemeinschaftenRepository.bestaetigen(v, "EL").then(() => "rendu"), new Promise((x) => setTimeout(() => x("figé"), 1500))]);
      expect(r).toBe("rendu");
      notificationsRepository.zurueckziehenAlle = async () => { throw new Error("42501"); };
      [v] = await fgVorschlagRepository.speichern({ datum: "2026-12-12", baustelle: BS, vorschlaege: [{ ...VORSCHLAG(), datum: "2026-12-12" }] }, "EL");
      await expect(fahrgemeinschaftenRepository.ablehnen(v, "Material", "EL")).resolves.toBeTruthy();
    } finally { notificationsRepository.zurueckziehenAlle = echt; }
  }, 20000);
  it("condition CTRL — un ENVOI lent (plus long que la borne de la file) puis le RETRAIT : aucune cloche ne reste", async () => {
    const echt = notificationsRepository.sende.bind(notificationsRepository), roh = notificationsRepository.sende;
    const spaet = [];
    try {
      notificationsRepository.sende = (n) => { if (!String(n.id).startsWith("fg-vorschlag:")) return echt(n); const p = new Promise((r) => setTimeout(r, FG_GLOCKE_FRIST_MS + 500)).then(() => echt(n)); spaet.push(p); return p; };
      const [v] = await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS, vorschlaege: [VORSCHLAG()] }, "EL");
      await fahrgemeinschaftenRepository.bestaetigen(v, "EL"); await _fgGlockenRuhe();
      await Promise.allSettled(spaet); await new Promise((r) => setTimeout(r, 200)); await _fgGlockenRuhe();
      for (const d of FG_VORSCHLAG_EMPFAENGER) expect(await moeglich(d), d).toEqual([]);
    } finally { notificationsRepository.sende = roh; }
  }, 60000);
  it("témoin de la file : l'ordre des AUTRES cloches ne change pas — une cloche lente ne retient la suivante que la borne", async () => {
    const roh = notificationsRepository.sende, echt = roh.bind(notificationsRepository), folge = [];
    try {
      notificationsRepository.sende = (n) => { folge.push(n.id); return n.id.includes(":fahrgemeinschaft:") ? new Promise((r) => setTimeout(r, FG_GLOCKE_FRIST_MS + 500)).then(() => echt(n)) : echt(n); };
      const t0 = Date.now();
      await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS, vorschlaege: [VORSCHLAG()] }, "EL"); await _fgGlockenRuhe();
      expect(folge).toEqual(fgVorschlagGlockenIds(TAG, BS, FG_VORSCHLAG_EMPFAENGER).sort((a, b) => folge.indexOf(a) - folge.indexOf(b)));
      expect(folge).toHaveLength(2);
      expect(Date.now() - t0).toBeLessThan(FG_GLOCKE_FRIST_MS + 400);
    } finally { notificationsRepository.sende = roh; await new Promise((r) => setTimeout(r, 700)); }
  }, 60000);
});
