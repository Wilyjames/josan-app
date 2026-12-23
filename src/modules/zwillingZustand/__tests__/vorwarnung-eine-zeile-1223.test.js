// ============================================================
//  Z5 · 23.12.2026 — fix:vorwarnung_eine_zeile_1223 (défaut trouvé par Z4).
//   ① L'ORDRE D'HIER, enregistré : à l'ouverture, les préavis partent avant la publication des cas (AUS, inchangé) ;
//   ② AN : les préavis attendent la première publication RÉUSSIE, une fois, et la lecture du Leitstand ne les attend pas ;
//   ③ AN : une publication qui échoue est refaite, et les préavis suivent la réussie ; rien à publier : ils partent quand même ;
//   ④ un cas et son préavis = une ligne avec sa Frist ; le compte est le même que le préavis soit déjà lu ou non ;
//   ⑤ un préavis dont le cas n'est pas dans la file garde sa ligne ; ⑥ AUS (absente, « aus », « AN ») : le même objet qu'hier.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) }));
vi.mock("../../../lib/storage.js", async (o) => ({ ...(await o()), sGet: async () => null }));
import { zustandBeobachten, zustandTorSetzen, zustandMischen, zustandNurServer, ZUSTAND_SCHALTER, MELDEN_MS, VORWARNUNG_WARTE_MS, vorwarnungNachMeldung, _zustandZuruecksetzen } from "../zustand.js";
import { VORWARNUNG_SCHALTER, einzeilig } from "../vorwarnung1223.js";
import { leitstandLesen } from "../../zwillingRegler/leitstand/laden.js";
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";

const Q6 = "zwilling:q6_konzept_1213", HEUTE = berlinTag(new Date()), MORGEN = berlinTagPlus(HEUTE, 1);
const an = (...k) => { KARTE.an = new Set(k); };
const messung = (n = 1) => ({ gemessen: ["rechnung_fehlt"], fakten: [{ id: "rechnung_fehlt:kw51", titel: `Rechnung fehlt ${n}`, frist: HEUTE, schwere: "orange", daten: {} }] });
let l;
const oeffnen = ({ faellt = 0 } = {}) => {
  let n = 0; zustandTorSetzen(async () => { n++; await new Promise((r) => setTimeout(r, 50)); if (n <= faellt) { l.push("Fälle: gescheitert"); throw new Error("Netz"); } l.push("Fälle"); return {}; });
  const nichts = async () => ({ fehler: true, code: "" }), porten = { historieLesen: nichts, historieSpanne: nichts, fristenWirksam: nichts, vorwarnungMelden: async () => { l.push("Vorwarnung"); return {}; } };
  const p = leitstandLesen(HEUTE, { porten, profil: "einsatzleiter" }).then((d) => { l.push("Leitstand da"); return d; });
  zustandBeobachten(messung()); return p;
};
beforeEach(() => { l = []; _zustandZuruecksetzen(); vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] }); });
afterEach(() => { vi.useRealTimers(); KARTE.an = new Set(); _zustandZuruecksetzen(); });
const weiter = (ms) => vi.advanceTimersByTimeAsync(ms);
const ohneLeitstand = () => l.filter((x) => x !== "Leitstand da");

describe("l'ordre des deux demandes", () => {
  it("① AUS, enregistré : les préavis partent AVANT les cas ; le serveur n'en crée alors aucun", async () => {
    an(ZUSTAND_SCHALTER, Q6); oeffnen(); await weiter(1000); expect(ohneLeitstand()).toEqual(["Vorwarnung", "Fälle"]);
  });
  it("② AN : les cas, puis les préavis, une fois ; un deuxième écran n'en ajoute pas, la lecture ne les attend pas", async () => {
    an(ZUSTAND_SCHALTER, Q6, VORWARNUNG_SCHALTER); zustandTorSetzen(null);
    const p = oeffnen(); let fertig = false; p.then(() => { fertig = true; }); await vi.waitFor(() => expect(fertig).toBe(true), 15000);   // 15 s : machine chargée, le premier import tarde ; l ordre exigé ne change pas
   
    await weiter(1000); expect(ohneLeitstand()).toEqual(["Fälle", "Vorwarnung"]); await weiter(5 * VORWARNUNG_WARTE_MS); expect(ohneLeitstand()).toEqual(["Fälle", "Vorwarnung"]);
    oeffnen(); await weiter(10); await vi.waitFor(() => expect(ohneLeitstand()).toEqual(["Fälle", "Vorwarnung", "Vorwarnung"]));   // cas déjà publiés : tout de suite, comme hier
    _zustandZuruecksetzen(); const f = vi.fn(), g = vi.fn(); vorwarnungNachMeldung(f); vorwarnungNachMeldung(g); zustandTorSetzen(async () => ({})); zustandBeobachten(messung()); expect(g).not.toHaveBeenCalled(); await weiter(100); expect([f.mock.calls.length, g.mock.calls.length]).toEqual([0, 1]);   // deux écrans qui attendent : une seule demande
  });
  it("③ AN : la publication échoue, elle est refaite sans nouveau calcul, les préavis suivent la réussie", async () => {
    an(ZUSTAND_SCHALTER, Q6, VORWARNUNG_SCHALTER); oeffnen({ faellt: 1 }); await weiter(1000); expect(ohneLeitstand()).toEqual(["Fälle: gescheitert"]);
    await weiter(MELDEN_MS + 1000); expect(ohneLeitstand().filter((x) => x !== "Vorwarnung")).toEqual(["Fälle: gescheitert", "Fälle"]); expect(ohneLeitstand().at(-1)).toBe("Vorwarnung");
  });
  it("③ AN : rien à publier (pas de mesure, ou état commun éteint) : les préavis partent quand même", async () => {
    an(ZUSTAND_SCHALTER, VORWARNUNG_SCHALTER); const f = vi.fn(); vorwarnungNachMeldung(f); await weiter(VORWARNUNG_WARTE_MS - 10); expect(f).not.toHaveBeenCalled(); await weiter(20); expect(f).toHaveBeenCalledTimes(1);
    an(VORWARNUNG_SCHALTER); const g = vi.fn(); vorwarnungNachMeldung(g); expect(g).toHaveBeenCalledTimes(1);
  });
});

const fall = (id, x = {}) => ({ id: `kompass:${id}`, quelle: "kompass", herkunft: "rechnung_fehlt", regel: "rechnung_fehlt", titel: "Rechnung fehlt", daten: { ziel: "lage" }, frist: HEUTE, schwere: "info", ...x });
const vorw = (quelle, x = {}) => ({ id: `vorwarnung:${quelle.length}x`, quelle: "ereignis", herkunft: "vorausblick", regel: "frist_droht", titel: "Frist heute: Rechnung fehlt", daten: { quelle_fakt: quelle, quelle_regel: "rechnung_fehlt", vor_der_abweichung: true }, frist: HEUTE, schwere: "orange", ...x });
const stand = (...fakten) => ({ ich: ["einsatzleiter"], gelesenAm: "t", fakten }), ORT = new Set(["lage"]);
describe("une seule ligne", () => {
  it("④ cas + préavis : une ligne, avec le mot et la date ; même compte, préavis déjà lu ou pas", () => {
    an(VORWARNUNG_SCHALTER);
    const mit = zustandNurServer("einsatzleiter", ORT, stand(fall("Rechnung_Fehlt:KW51"), vorw("kompass:rechnung_fehlt:kw51"), fall("spaet", { frist: "2099-01-01" }))), ohne = zustandNurServer("einsatzleiter", ORT, stand(fall("Rechnung_Fehlt:KW51"), fall("spaet", { frist: "2099-01-01" })));
    expect(mit).toEqual(ohne); expect(mit.map((e) => [e.id, e.text, e.frist, e.schwere])).toEqual([["Rechnung_Fehlt:KW51", "Frist heute: Rechnung fehlt", HEUTE, "orange"], ["spaet", "Rechnung fehlt", "2099-01-01", "info"]]);
    const lokal = [{ id: "rechnung_fehlt:kw51", regel: "rechnung_fehlt", text: "Rechnung fehlt", schwere: "rot", frist: null }], m = zustandMischen("einsatzleiter", lokal, ORT, stand(fall("rechnung_fehlt:kw51", { frist: MORGEN }), vorw("kompass:rechnung_fehlt:kw51", { frist: MORGEN })));
    expect(m).toEqual([{ ...lokal[0], text: "Frist morgen: Rechnung fehlt", frist: MORGEN, vorgewarnt: true }]);
  });
  it("⑤ le cas n'est pas dans la file de ce profil : le préavis reste", () => {
    an(VORWARNUNG_SCHALTER); const f = zustandNurServer("einsatzleiter", new Set(), stand(fall("a"), vorw("kompass:a"))); expect(f.map((e) => e.text)).toEqual(["Frist heute: Rechnung fehlt"]); expect(f[0].regel).toBe("frist_droht");
  });
  it("⑥ AUS : la pré-alerte s'efface devant son fait (A1, 7453f0c98fa, sans clé : une cause, une ligne), et einzeilig rend la liste telle quelle", () => {
    const s = stand(fall("a"), vorw("kompass:a")); for (const k of [[], ["fix:vorwarnung_eine_zeile_1223 "]]) { an(...k); expect(zustandNurServer("einsatzleiter", ORT, s)).toHaveLength(1); }
    const x = [{ id: "a" }]; expect(einzeilig(x, s.fakten)).toBe(x);
  });
});
