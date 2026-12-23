// C2-EINSTELLEN (23.12.2026) — le Soll d'un objectif de profil agit : valeur changée → « erreicht » change ; valeur remise → comme avant.
import { describe, it, expect, afterEach, vi } from "vitest";
const S = vi.hoisted(() => ({ an: new Set() }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => S.an.has(k) }));
import { profilZieleVoll, zieleDefinition } from "../../modules/zwillingRegler/leitstand/ziele.js";
import { reglerZielZeile } from "../../modules/zwillingRegler/conceptReste/reglerZiele.js";
import { PROFILZIEL_WIRKT, profilSollKarte } from "../../modules/zwillingRegler/eineSeite/sollZieleRein.js";
import { PROFIL_REGELKREISE } from "../../modules/zwillingRegler/etape4/profilRegelkreis.js";

const karte = (profil, ziel, wert) => profilSollKarte({ soll: [{ profil, ziel, wert }] });
const HEUTE = "2026-12-23";
/** Trois cas très en retard pour chaque règle du profil. */
const kompass = (profil) => ({ gelesen: true, stumm: [], aufgaben: zieleDefinition(profil).ziele.flatMap((z) => z.regeln.flatMap((regel) => [1, 2, 3].map((i) => ({ id: `${regel}:${i}`, regel, text: "Fall", seit: "2026-10-01", tag: "2026-10-01" })))) });
const stand = (profil, ziel, soll) => { const z = profilZieleVoll(profil, kompass(profil), { heute: HEUTE, profilSoll: soll }).ziele.find((x) => x.id === ziel); return { stand: z.stand, spaet: z.spaet, erlaubt: z.erlaubt }; };

afterEach(() => S.an.clear());
describe("Ziel eines Profils", () => {
  it("jedes messbare Ziel: Wert ändern, Wirkung, zurück", () => {
    S.an.add(PROFILZIEL_WIRKT);
    let n = 0;
    for (const p of Object.keys(PROFIL_REGELKREISE)) for (const z of zieleDefinition(p).ziele) {
      const vor = stand(p, z.id, karte(p, z.id, 0));
      if (vor.stand !== "abweichung") continue;
      n += 1;
      expect(stand(p, z.id, karte(p, z.id, vor.spaet)).stand, `${p}:${z.id}`).toBe("erreicht");
      expect(stand(p, z.id, karte(p, z.id, vor.spaet - 1)).stand, `${p}:${z.id}`).toBe("abweichung");
      expect(stand(p, z.id, karte(p, z.id, 0))).toEqual(vor);
    }
    expect(n).toBeGreaterThanOrEqual(25);
  });
  it("Schalter aus, oder nichts eingestellt: wie bisher", () => {
    expect(stand("qm", "nk_5t", karte("qm", "nk_5t", 99)).stand).toBe("abweichung");
    S.an.add(PROFILZIEL_WIRKT);
    expect(stand("qm", "nk_5t", null).stand).toBe("abweichung");
    expect(stand("qm", "nk_5t", new Map())).toEqual({ stand: "abweichung", spaet: 3, erlaubt: undefined });
  });
  it("getrennte Ziele finden ihren Wert", () => {
    const soll = (an) => { S.an.clear(); if (an) S.an.add(PROFILZIEL_WIRKT); return reglerZielZeile("material", { soll: karte("material", "rueckgabe_ende", 4) }).ziele.map((z) => [z.id, z.soll]); };
    expect(soll(false)).toContainEqual(["rueckgabe", 0]);
    expect(soll(true)).toContainEqual(["rueckgabe_ende", 4]);
  });
});
