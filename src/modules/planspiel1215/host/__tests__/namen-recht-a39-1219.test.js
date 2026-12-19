// QUELLEN · 19.12.2026 — banc A39 (fix:planspiel_namen_recht_1219) : le droit aux noms du Planspiel vient de role_permissions
// (hatRecht « ansicht.plan »), plus de la liste écrite à la main. Les 15 profils du bureau voient les noms, le Mitarbeiter
// non (« Du » chez les lecteurs), un 16e rôle fictif SANS droit ne voit aucun nom ; AUS = l'expression d'avant. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { namenNachRecht, NAMEN_RECHT, NAMEN_RECHT_SCHALTER } from "../namenRecht.js";
import { innenLesen } from "../innen.js";
import { PLANSPIEL_PROFILE } from "../schalter.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../../../lib/rechteSpeicher.js";
import { BUERO } from "../../../signale1216/signalPlan.js";

const FIKTIV = "rolle16_fiktiv";
const ALLE = [...BUERO, "mitarbeiter", FIKTIV];
const anAus = (k) => k !== NAMEN_RECHT_SCHALTER;   // tout AN sauf la clé A39
const anAn = () => true;
afterEach(() => { setRechteZeilen([]); });

/** opt.namen tel que innenLesen le passe au lecteur (un lecteur de banc qui le renvoie). */
async function namenVia(profil, an) {
  const module = { kraftstoff: async () => ({ ANSICHTEN: ["fuel"], lesenInnenKraftstoff: (q, opt) => ({ stand: {}, namenOpt: opt.namen }) }) };
  const r = await innenLesen({ domaene: "kraftstoff" }, { profil, an, module, quellen: {} });
  return r && r.modell ? r.modell.namenOpt : undefined;
}

describe("A39 · fix:planspiel_namen_recht_1219", () => {
  it("① AUS : null → l'expression d'avant, pour les 15 + MA + rôle fictif", async () => {
    for (const p of ALLE) {
      expect(namenNachRecht(p, { an: anAus })).toBeNull();
      expect(await namenVia(p, anAus)).toBe(PLANSPIEL_PROFILE.includes(p));
    }
  });

  it("② AN, droits standard du code : les 15 du bureau oui, Mitarbeiter non, rôle fictif non", async () => {
    expect(BUERO).toHaveLength(15);
    for (const p of BUERO) expect(await namenVia(p, anAn), p).toBe(true);
    expect(await namenVia("mitarbeiter", anAn)).toBe(false);
    expect(await namenVia(FIKTIV, anAn)).toBe(false);
    expect(await namenVia("", anAn)).toBe(false);
  });

  it("③ AN, table role_permissions vivante : c'est la table qui décide (droit retiré → plus de noms ; rôle fictif jamais)", async () => {
    const zeilen = (ohne = []) => BUERO.filter((p) => !ohne.includes(p)).map((p) => ({ rolle: DROLE_ZU_ROLLE[p], permission: NAMEN_RECHT }))
      .concat([{ rolle: FIKTIV, permission: "ansicht.konto" }]);
    setRechteZeilen(zeilen());
    for (const p of BUERO) expect(await namenVia(p, anAn), p).toBe(true);
    expect(await namenVia("mitarbeiter", anAn)).toBe(false);
    expect(await namenVia(FIKTIV, anAn)).toBe(false);
    setRechteZeilen(zeilen(["statistiker"]));
    expect(await namenVia("statistiker", anAn)).toBe(false);
    expect(await namenVia("chefin", anAn)).toBe(true);
  });

  it("④ résultat inchangé quand la table suit le standard : AN = AUS pour les 15 + MA", async () => {
    for (const p of [...BUERO, "mitarbeiter"]) expect(await namenVia(p, anAn), p).toBe(await namenVia(p, anAus));
  });
});
