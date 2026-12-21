// ============================================================
//  HF 20.11 · ③ LA FREIGABE DURABLE (clé planung:vertrag_kontingent_durchgehend_1120 AN).
//   · « Für diese Woche freigeben » (écran, pastille) : enregistrée au serveur (semaine, maId,
//     qui, quand, istMin, sollMin), posée dans la page ;
//   · RECHARGEMENT (la page oublie tout) : relue au chargement des semaines, la porte
//     d'écriture laisse passer ; relue aussi par la porte elle-même si la page ne l'a pas ;
//   · la question de setP (19.11) part aussi au serveur (hörer) ; refus serveur → elle vaut pour
//     la session et la trace part du client ;
//   · « Freigabe zurücknehmen » : retirée au serveur et dans la page ; après rechargement, absente,
//     la porte bloque de nouveau.
//  Rouge sans le correctif : rien n'était enregistré ni relu.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { kontingentFreigabe, kontingentFreigabeVormerken, _kontingentFreigabenLeeren, _kontingentRegelungLokalLeeren } from "../../lib/planung/vertragsKontingent.js";
import { kontingentFreigabeGeben, kontingentFreigabeZuruecknehmen, kontingentFreigabenLaden, kontingentSchreibTor,
  kontingentDurchgehendMerken, _durchgehendFuerBank, _durchgehendLetzteSpeicherung } from "../../lib/planung/kontingentDurchgehend.js";
import { NAME, TAG, woche, mitMittwoch, SD, karte, freigabeServer } from "./_welt.js";

let k = {}, srv, spur;
const P20 = "07:00-11:00";   // 12 h = +20 %
const tor = () => kontingentSchreibTor({ alt: woche(P20), neu: mitMittwoch(woche(P20)), sd: SD() });
const neuLaden = () => { _kontingentFreigabenLeeren(); _durchgehendFuerBank({ ...srv, protokoll: (e) => spur.push(e), sd: SD() }); };
beforeEach(() => { k = karte(); schalterLeserSetzen(() => k); srv = freigabeServer(); spur = []; _kontingentRegelungLokalLeeren(); neuLaden(); });
afterEach(() => { schalterLeserSetzen(null); _kontingentFreigabenLeeren(); _durchgehendFuerBank({}); });

describe("③ Freigabe durable", () => {
  it("sans Freigabe : la porte refuse", async () => {
    expect(await tor()).toMatch(/über dem Toleranzbereich 15 %/);
  });
  it("posée à l'écran → au serveur (semaine, maId, qui, istMin, sollMin) ; gardée après rechargement", async () => {
    await kontingentFreigabeGeben({ maRef: "ma-v-1", woche: TAG, name: NAME, von: "EL Muster", urteil: { istMin: 720, sollMin: 600 } });
    expect(srv.zeilen).toHaveLength(1);
    expect(srv.zeilen[0]).toMatchObject({ woche: TAG, ma_ref: "ma-v-1", name: NAME, von_name: "EL Muster", ist_min: 720, soll_min: 600 });
    expect(kontingentFreigabe("ma-v-1", TAG)).toMatchObject({ von: "EL Muster", dauerhaft: true });
    expect(await tor()).toBe(null);
    neuLaden();                                                     // rechargement : la page a tout oublié
    expect(kontingentFreigabe("ma-v-1", TAG)).toBe(null);
    await kontingentDurchgehendMerken({ sd: SD(), weeks: [woche(P20)] });   // App.jsx : chargement des semaines
    const f = kontingentFreigabe("ma-v-1", TAG);
    expect(f).toMatchObject({ maRef: "ma-v-1", woche: TAG, von: "EL Muster", dauerhaft: true });
    expect(Date.parse(f.am)).not.toBeNaN();
    expect(await tor()).toBe(null);
  });
  it("après rechargement, la porte relit elle-même la semaine si la page ne l'a pas", async () => {
    await kontingentFreigabeGeben({ maRef: "ma-v-1", woche: TAG, name: NAME, von: "GF Muster" });
    neuLaden();
    expect(await tor()).toBe(null);
    expect(kontingentFreigabe("ma-v-1", TAG)).toMatchObject({ von: "GF Muster" });
  });
  it("retrait : serveur et page ; après rechargement absente, la porte bloque de nouveau", async () => {
    await kontingentFreigabeGeben({ maRef: "ma-v-1", woche: TAG, name: NAME, von: "EL Muster" });
    expect(await kontingentFreigabeZuruecknehmen({ maRef: "ma-v-1", woche: TAG, von: "GF Muster" })).toBe(true);
    expect(kontingentFreigabe("ma-v-1", TAG)).toBe(null);
    expect(srv.zeilen[0].zurueckgenommen_am).toBeTruthy();          // rien n'est supprimé
    neuLaden();
    await kontingentFreigabenLaden([TAG]);
    expect(kontingentFreigabe("ma-v-1", TAG)).toBe(null);
    expect(await tor()).toMatch(/Einplanung gesperrt/);
    expect(await kontingentFreigabeZuruecknehmen({ maRef: "ma-v-1", woche: TAG })).toBe(false);
  });
  it("un retrait fait ailleurs disparaît à la relecture ; une Freigabe de cette seule session reste", async () => {
    await kontingentFreigabeGeben({ maRef: "ma-v-1", woche: TAG, name: NAME, von: "EL" });
    srv.zeilen[0].zurueckgenommen_am = new Date().toISOString();    // un autre poste l'a retirée
    await kontingentFreigabenLaden([TAG]);
    expect(kontingentFreigabe("ma-v-1", TAG)).toBe(null);
  });
  it("la question de setP (19.11) part au serveur ; refus → vaut pour la session, trace du client", async () => {
    kontingentFreigabeVormerken({ maRef: "ma-v-1", woche: TAG, name: NAME, von: "EL", urteil: { istMin: 720, sollMin: 600 } });
    expect(await _durchgehendLetzteSpeicherung()).toBe(true);
    expect(srv.zeilen[0]).toMatchObject({ ma_ref: "ma-v-1", ist_min: 720, soll_min: 600 });
    expect(spur).toEqual([]);                                        // le serveur trace
    _durchgehendFuerBank({ ...srv, setzen: async () => { throw new Error("42501"); }, protokoll: (e) => spur.push(e), sd: SD() });
    _kontingentFreigabenLeeren();
    kontingentFreigabeVormerken({ maRef: "ma-v-1", woche: "andere", name: NAME, von: "EL" });
    expect(await _durchgehendLetzteSpeicherung()).toBe(false);
    expect(kontingentFreigabe("ma-v-1", "andere")).toBeTruthy();
    expect(spur).toHaveLength(1);
    expect(spur[0]).toMatchObject({ domaene: "plan", aktion: "vertrag_kontingent_freigabe", ref: "andere" });
  });
  it("refus du serveur à l'écran : rien n'est posé, l'erreur remonte", async () => {
    _durchgehendFuerBank({ ...srv, setzen: async () => { throw new Error("Freigabe: dazu fehlt das Recht"); }, sd: SD() });
    await expect(kontingentFreigabeGeben({ maRef: "ma-v-1", woche: TAG, name: NAME })).rejects.toThrow(/fehlt das Recht/);
    expect(kontingentFreigabe("ma-v-1", TAG)).toBe(null);
  });
});
