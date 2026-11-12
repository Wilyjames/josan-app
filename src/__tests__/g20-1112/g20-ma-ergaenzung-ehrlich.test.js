// ROUGE VOULU : la seconde Meldung du Mitarbeiter non écrite par le serveur s'affiche « ergänzt » — à verdir par la FAUTE src/lib (kvEigen.js:169, audit/nichtkonformitaeten.js:97 et :573), envoyée à A.chef-lib
// ============================================================
//  G20 · 12.11.2026 (M1.ba-15, OUI M2 …hdqk) — « L'APP MENT », les deux portes de src/lib.
//   ① eigenSchreiben (src/lib/kvEigen.js:169) : pour le Mitarbeiter, src/supabase.js:355 passe
//     `streng: !eigenVorabAn()` = false, et la règle P044-1 ne jouait pas. Sur state:nichtkonformitaeten,
//     « unveraendert » alors que l'envoi N'EST PAS la part lue = rien n'est écrit → `nichtUebernommen`.
//     ROUGE avant le correctif, VERT après.
//   ② PARITÉ : les AUTRES clés du Mitarbeiter ne bougent pas (streng false, « unveraendert » = le
//     succès d'aujourd'hui) — vert avant ET après : le correctif ne touche que la clé NK.
//   ③ erfassen (src/lib/audit/nichtkonformitaeten.js:573) : la seconde Meldung que le magasin dit
//     « nicht übernommen » devient le refus nommé `ergaenzung_nicht_gespeichert` (texte allemand clair,
//     sans nom), sans trace « ergänzt » ni notification. ROUGE avant, VERT après.
//   Le cas où le serveur PREND l'écriture (Dispo) reste « ergänzt » : ④, vert avant et après.
//  MONDE INVENTÉ : « Musterstadt Hbf », « Theo Muster », « Gerda Muster ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { eigenSchreiben, eigenGedaechtnis } from "../../lib/kvEigen.js";
import { eigenVorabAn } from "../../lib/eigenVorab.js";
import { _eigenZeileVergessen } from "../../lib/kvEigenZeile.js";
import { _eigenEintragVergessen } from "../../lib/kvEigenEintrag.js";

const NK = "state:nichtkonformitaeten";
const KONTO = "konto-ma";
const ORT = "Musterstadt Hbf";
const ZWILLING = { id: "NK-20261001-0001", titel: "Kabel liegt offen", erfasstVon: "Gerda Muster", erfasstRolle: "mitarbeiter", erfasstAm: "2026-10-01T07:00:00.000Z",
  herkunft: { art: "meldung", ref: null }, ziel: { art: "baustelle", id: ORT, bezeichnung: ORT }, beschreibung: "Kabel am Tor",
  bewertung: null, sofortmassnahme: null, ursache: null, abschluss: null, massnahmen: [], ergaenzungen: [] };
const GELESEN = JSON.stringify([ZWILLING]);
const NEU = JSON.stringify([{ ...ZWILLING, ergaenzungen: [{ von: "Theo Muster", rolle: "mitarbeiter", am: "2026-10-01T09:00:00.000Z", beschreibung: "Absperrung fehlt", ref: null }] }]);
const nichtsGeschrieben = () => { const rufe = []; return { rufe, rpc: async (fn) => { rufe.push(fn); return { data: { version: 2, unveraendert: true }, error: null, status: 200 }; } }; };
const merk = (key, text) => { const m = eigenGedaechtnis(); m.merken(KONTO, key, { value: text, version: 1 }); return m; };
const MA = { konto: KONTO, streng: !eigenVorabAn("mitarbeiter") };   // exactement ce que src/supabase.js:355 passe pour le MA

beforeEach(() => { _eigenZeileVergessen(); _eigenEintragVergessen(); });

describe("G20 · ① eigenSchreiben — la seconde Meldung du MA neutralisée n'est jamais « gespeichert »", () => {
  it("le MA écrit bien en streng = false (la raison pour laquelle P044-1 ne jouait pas)", () => {
    expect(MA.streng).toBe(false);
  });
  it("state:nichtkonformitaeten, « unveraendert » sur une valeur qui N'EST PAS la part lue → nichtUebernommen", async () => {
    const c = nichtsGeschrieben();
    const r = await eigenSchreiben(c, NK, NEU, { da: true, v: 1 }, { ...MA, merk: merk(NK, GELESEN) }).then((x) => ({ ok: x }), (e) => ({ fehler: e }));
    expect(c.rufe).toContain("app_state_eigen_schreiben");
    expect(r.fehler, `rendu aujourd'hui : ${JSON.stringify(r.ok)}`).toBeTruthy();
    expect(r.fehler.nichtUebernommen).toBe(true);
  });
  it("témoin : « unveraendert » sur la part LUE elle-même reste un succès (rien à écrire, rien de perdu)", async () => {
    await expect(eigenSchreiben(nichtsGeschrieben(), NK, GELESEN, { da: true, v: 1 }, { ...MA, merk: merk(NK, GELESEN) })).resolves.toEqual({ version: 2 });
  });
});

describe("G20 · ② PARITÉ — les autres clés du Mitarbeiter, à l'identique", () => {
  for (const key of ["state:ist", "state:verwaltung", "state:dokumente"]) {
    it(`${key} : « unveraendert » en streng = false reste le succès d'aujourd'hui`, async () => {
      const lu = JSON.stringify([{ id: "a" }]), envoi = JSON.stringify([{ id: "a" }, { id: "b" }]);
      await expect(eigenSchreiben(nichtsGeschrieben(), key, envoi, { da: true, v: 1 }, { ...MA, merk: merk(key, lu) })).resolves.toEqual({ version: 2 });
    });
  }
});

// ③ et ④ : la porte erfassen, avec un magasin qui dit ce que dit la porte du MA
const MAGASIN = { [NK]: [ZWILLING] }; let schreibFehler = null;
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    sGet: async (k, fb) => (k === NK ? structuredClone(MAGASIN[NK]) : echt.sGet(k, fb)),
    sSet: async (k, v, t) => { if (k !== NK) return echt.sSet(k, v, t); if (schreibFehler) throw schreibFehler; MAGASIN[NK] = v; } };
});
const { nichtkonformitaetenRepository: REGISTER } = await import("../../lib/audit/nichtkonformitaeten.js");
const { setDemo, MEM } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const meldung = () => REGISTER.erfassen({ herkunft: "meldung", ziel: { art: "baustelle", id: ORT, bezeichnung: ORT }, titel: "Kabel liegt offen",
  beschreibung: "Absperrung fehlt", von: "Theo Muster", drole: "mitarbeiter", jetzt: "2026-10-01T09:00:00.000Z" });

describe("G20 · ③ erfassen — « nicht übernommen » devient un refus nommé, en allemand, sans nom", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; MAGASIN[NK] = [ZWILLING]; setVerlaufAkteur({ name: "Theo Muster", drole: "mitarbeiter" }); });
  afterEach(() => { schreibFehler = null; setDemo(false); });
  it("le magasin lève nichtUebernommen → { refus: ergaenzung_nicht_gespeichert }, le registre ne bouge pas", async () => {
    schreibFehler = Object.assign(new Error("Nicht gespeichert: " + NK), { nichtUebernommen: true });
    const r = await meldung().then((x) => ({ ok: x }), (e) => ({ fehler: String(e && e.message) }));
    expect(r.ok, `rendu aujourd'hui : ${JSON.stringify(r)}`).toBeTruthy();
    expect(r.ok.art).toBeUndefined();
    expect(r.ok.refus).toMatchObject({ code: "ergaenzung_nicht_gespeichert", id: ZWILLING.id });
    expect(r.ok.refus.text).toMatch(/^Diese Abweichung ist schon gemeldet\. Deine Ergänzung konnte nicht gespeichert werden/);
    expect(r.ok.refus.text, "aucun nom de personne dans le message").not.toMatch(/Muster/);
    expect(MAGASIN[NK]).toEqual([ZWILLING]);
  });
  it("④ témoin : quand l'écriture passe, « ergänzt » comme avant", async () => {
    const r = await meldung();
    expect(r.art).toBe("ergaenzt");
    expect(MAGASIN[NK][0].ergaenzungen.map((e) => e.von)).toEqual(["Theo Muster"]);
  });
  it("une AUTRE erreur du magasin remonte telle quelle (pas de faux refus)", async () => {
    schreibFehler = new Error("Failed to fetch");
    await expect(meldung()).rejects.toThrow("Failed to fetch");
  });
});
