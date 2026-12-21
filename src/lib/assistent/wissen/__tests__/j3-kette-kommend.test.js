// J3 (Z1, 13.12.2026) — reste de fix1 : sous josan:wissen_kette_1213, les conditions de la Kette se mesurent sur les
// Schichten des 4 SEMAINES À VENIR (stundenKette.bedingungsEinsaetze, la même mesure que l'écran de la chaîne), plus sur
// les deux semaines passées. Clé éteinte : la mesure d'hier (les deux semaines passées), au caractère près.
// Monde inventé (j2-welten.js), jeudi 10.12.2026.
import { describe, it, expect, vi, beforeEach } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import { zwillingWelt } from "./j2-welten.js";

let karte = {};
vi.mock("../../../schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));
vi.mock("../../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));
const { wissenStellen } = await import("../stellen.js");
const { leseStundenkette } = await import("../gruppe-zwilling.js");
const { KETTE_SCHALTER } = await import("../gruppe-zwilling-kette.js");

const BASIS = ["josan:wissen_voll_1213", "zwilling:stundenkette_1213", "zwilling:regler_1213", "zwilling:profil_regelkreis_1213"];
const an = (...k) => { karte = Object.fromEntries([...BASIS, ...k].map((x) => [x, "an"])); };
const CHEFIN = { drole: "chefin" };

/** Le monde J2, plus la semaine du 21.12 (dans les 4 semaines) et celle du 18.01 (au-delà) ; la Fahrt-Bedingung tombe
 *  sur le jour donné : PASSÉ (08.12), À VENIR (22.12) ou au-delà de la fenêtre (19.01). */
function welt(tag) {
  const tage = [tag];
  const w = zwillingWelt();
  const kw50 = w.data.weeks[1];
  const kopie = (tag, monday) => ({ ...JSON.parse(JSON.stringify(kw50)), tag, monday });
  w.data.weeks.push(kopie("KW52-erfunden", "2026-12-21"), kopie("KW04-erfunden", "2027-01-18"));
  w.file.fahrtNachPlanaenderung = tage.map((tag) => ({ baustelle: "Baustelle Muster", tag, grund: "Gruppe ohne Fahrer" }));
  return w;
}
const fahrt = (a) => (a.zeilen || []).map((z) => z.text).find((t) => /Fahrt/.test(t));

describe("les conditions bloquent des heures À VENIR", () => {
  beforeEach(() => an(KETTE_SCHALTER));
  it("une Schicht des 4 semaines à venir compte en heures ; le passé et l'au-delà restent un Fall", () => {
    const frag = (tag) => wissenStellen("Welche Bedingungen blockieren Stunden?", CHEFIN, welt(tag)).antwort;
    expect(fahrt(frag("2026-12-22"))).toBe("Rot · Fahrt: 15 Std. blockiert (1 Fall) · zuständig: Fahrgemeinschaft");   // 2 personnes, une Schicht
    expect(frag("2026-12-22").grenze).toMatch(/geplanten Schicht von heute bis in vier Wochen/);
    expect(fahrt(frag("2026-12-08"))).toBe("Rot · Fahrt: 1 Fall · zuständig: Fahrgemeinschaft");   // passé : plus d'heures
    expect(fahrt(frag("2027-01-19"))).toBe("Rot · Fahrt: 1 Fall · zuständig: Fahrgemeinschaft");   // au-delà des 4 semaines
  });
  it("la même mesure dans la réponse « Kette der Stunde » du groupe zwilling (gruppe-zwilling.js)", () => {
    const a = leseStundenkette({ drole: "chefin" }, welt("2026-12-22"));
    expect(fahrt(a)).toBe("Bedingung Fahrt: 15 Std. blockiert (1 Fall, nächste 4 Wochen) · zuständig: Fahrgemeinschaft");
    expect(fahrt(leseStundenkette({ drole: "chefin" }, welt("2026-12-08")))).toBe("Bedingung Fahrt: 1 Fall · zuständig: Fahrgemeinschaft");
    // la chaîne elle-même ne change pas : elle compte toujours le passé (cette semaine et la précédente)
    expect(a.kopf).toMatch(/^Kette der Stunde \(diese und letzte Woche\): 135 Std\. beauftragt/);
  });
});

describe("clé éteinte : la mesure d'hier", () => {
  it("gruppe-zwilling.js mesure les conditions sur les deux semaines passées (08.12 compte, 22.12 non)", () => {
    an();
    expect(fahrt(leseStundenkette({ drole: "chefin" }, welt("2026-12-08")))).toBe("Bedingung Fahrt: 15 Std. blockiert (1 Fall) · zuständig: Fahrgemeinschaft");
    expect(fahrt(leseStundenkette({ drole: "chefin" }, welt("2026-12-22")))).toBe("Bedingung Fahrt: 1 Fall · zuständig: Fahrgemeinschaft");
  });
});
