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
import { fgVorschlagRepository, fahrgemeinschaftenRepository, FG_VORSCHLAG_EMPFAENGER, _fgGlockenRuhe } from "../../modules/fahrgemeinschaft/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const TAG = "2026-12-10", BS = "BS-Nord";
const VORSCHLAG = () => ({ datum: TAG, baustelle: BS, fahrzeugId: "privat", kmErsparnis: 40,
  fahrer: { maId: "F1", name: "P-Bank-Fahrer", start: "x", startQuelle: "wohnort" },
  mitfahrer: [{ maId: "M1", name: "P-Bank-Mit", umweg: 2 }] });
const moeglich = async (drole) => (await notificationsRepository.list({ art: "dispo", drole })).filter((n) => n.typ === "fahrgemeinschaft_vorschlag");

beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });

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
