// ============================================================
//  22.11.2026 · M3.w12c (SÉCURITÉ, bilan CTRL) — abwesenheit:zurueckziehen_maid_1122.
//  `abwesenheitTor.zurueckziehen` : la garde « fremd » (on ne retire que SON Antrag) compare par NOM. Deux homonymes
//  (fiches H1, H2) : H1 pouvait retirer l'Antrag de H2. Sous AN : un Antrag avec maId ne se retire que par la
//  session de CETTE fiche (`maId`, ou la seule fiche du nom) ; sans maId, refus si le nom est porté par plusieurs
//  fiches. AUS : la porte d'aujourd'hui, octet pour octet. DONNÉES INVENTÉES (noms « Erfunden … »).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createHash } from "node:crypto";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));

import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../../modules/abwesenheit/repository.js";

const KEY = "abwesenheit:zurueckziehen_maid_1122";
const NAME = "Erfunden Gleichname", SOLO = "Erfunden Solo";
const SD = { mitarbeiter: [{ id: "h1", name: NAME }, { id: "h2", name: NAME }, { id: "s1", name: SOLO }] };
const antrag = (id, name, maId) => ({ id, typ: "urlaub", name, ...(maId ? { maId } : {}), status: "eingereicht", von: "2027-01-11", bis: "2027-01-12", erstellt: "2026-11-22T08:00:00.000Z" });
const schreibe = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
const zurueck = (id, wer, maId) => abwesenheitTor.zurueckziehen({ id, wer, grund: "erledigt", jetzt: "2026-11-22T21:00:00.000Z", schreibe, schalter: true, ...(maId !== undefined ? { maId } : {}) });
const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");
const an = (on) => { schalter.an = on ? { [KEY]: true } : {}; };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); an(false);
  await sSet("app:stammdaten", SD);
  await sSet(ABWESENHEIT_KEY, [antrag("a-h2", NAME, "h2"), antrag("a-ohne", NAME), antrag("a-solo", SOLO, "s1"), antrag("a-solo2", SOLO)]);
});

describe("AN — deux homonymes", () => {
  it("la session de H1 ne retire pas l'Antrag de H2 (maId h2)", async () => {
    an(true);
    const r = await zurueck("a-h2", NAME, "h1");
    expect(r.ok).toBe(false); expect(r.fremd).toBe(true);   // ROUGE sur 8f8b6fd7d6 : retiré
    expect((await sGet(ABWESENHEIT_KEY, [])).find((x) => x.id === "a-h2").status).toBe("eingereicht");
  });
  it("sans maId de session, nom partagé : refus (on ne devine pas qui retire)", async () => {
    an(true);
    expect((await zurueck("a-h2", NAME)).fremd).toBe(true);   // ROUGE sur la base
  });
  it("l'Antrag sans maId au nom partagé : refus, même pour une session identifiée", async () => {
    an(true);
    expect((await zurueck("a-ohne", NAME, "h1")).fremd).toBe(true);   // ROUGE sur la base
  });
  it("la session de H2 retire SON Antrag", async () => {
    an(true);
    const r = await zurueck("a-h2", NAME, "h2");
    expect(r.ok).toBe(true);
    expect((await sGet(ABWESENHEIT_KEY, [])).find((x) => x.id === "a-h2").status).toBe("storniert");
  });
});

describe("AN — nom d'une seule fiche : comme aujourd'hui", () => {
  it("Antrag avec maId de la fiche, ou sans maId : retiré sans maId de session", async () => {
    an(true);
    expect((await zurueck("a-solo", SOLO)).ok).toBe(true);
    expect((await zurueck("a-solo2", SOLO)).ok).toBe(true);
  });
  it("une session d'une autre fiche (maId s1 ≠) ne retire pas", async () => {
    an(true);
    expect((await zurueck("a-solo", SOLO, "h1")).fremd).toBe(true);
  });
});

describe("AUS — la porte d'aujourd'hui", () => {
  it("par nom : H1 retire l'Antrag de H2 (le défaut, inchangé hors clé) ; md5 de la base", async () => {
    const r = await zurueck("a-h2", NAME, "h1");
    expect(r.ok).toBe(true);
    expect(md5(r)).toBe(BASE_MD5_AUS);
  });
});

// relevé sur la base 8f8b6fd7d6 (AUS : retiré par nom)
const BASE_MD5_AUS = "1eacfd46043ff4470e2c7ed8b5a731a4";
