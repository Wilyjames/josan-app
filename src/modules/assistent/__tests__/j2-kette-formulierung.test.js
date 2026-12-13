// J2 (Z1, 13.12.2026) — côté module : la réponse de la chaîne passe par la même mise en page que les autres domaines
// (formulierung, art « wissen ») ; aucune source neuve n'est lue (useWissenQuellen inchangé) ; AssistentFrage.jsx
// n'a reçu aucune ligne ; la scène josan-voll allume la clé seulement avec ?kette=1.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { zwillingWelt } from "../../../lib/assistent/wissen/__tests__/j2-welten.js";

const karte = { "josan:wissen_voll_1213": "an", "josan:wissen_kette_1213": "an", "zwilling:stundenkette_1213": "an", "zwilling:profil_regelkreis_1213": "an", "zwilling:regler_1213": "an" };
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));

const { frageStellen } = await import("../../../lib/assistent/faktenraum.js");
const { formulieren } = await import("../../../lib/assistent/formulierung.js");
const { ALLE_QUELLEN } = await import("../wissen/useWissenQuellen.js");

describe("J2 — la chaîne dans l'écran de Josan", () => {
  it("« Was ist der Engpass? » : tête, faits, limite, et le bouton qui ouvre la Kette", () => {
    const e = frageStellen("Was ist der Engpass?", { drole: "chefin" }, zwillingWelt());
    const f = formulieren(e, "de");
    expect(f.art).toBe("antwort");
    expect(f.saetze[0].text).toMatch(/^Engpass: 5\. Nachgewiesen — 30 Std\./);
    expect(f.saetze.some((s) => /Baustelle Muster: 30 Std\. verloren an Nachgewiesen/.test(s.text))).toBe(true);
    expect(f.gesten[0]).toMatchObject({ art: "navigation", ziel: { view: "lage", anker: "zwilling.stundenkette" } });
  });
  it("aucune source neuve : Josan lit ce que l'hôte et quellen-zwilling ont déjà chargé", () => {
    expect(Object.keys(ALLE_QUELLEN)).toContain("zwillingSoll");
    expect(Object.keys(ALLE_QUELLEN).some((k) => /regelkreis|engpass|glieder|bedingung/i.test(k))).toBe(false);
  });
  it("AssistentFrage.jsx : aucune ligne ajoutée par J2", () => {
    // La chaîne passe par wissenStellen (faktenraum) : l'écran n'a rien à savoir d'elle.
    const jetzt = readFileSync("src/modules/assistent/components/AssistentFrage.jsx", "utf8");
    expect(jetzt).not.toMatch(/wissen_kette|zwilling-kette|KETTE_DOMAENEN/);
  });
  it("la scène : la clé de la chaîne seulement avec ?kette=1", () => {
    const s = readFileSync("src/modules/assistent/__tests__/browser/josan-voll.jsx", "utf8");
    expect(s).toMatch(/AN && q\.get\("kette"\) === "1" \? \{ "josan:wissen_kette_1213": "an"/);
  });
});
