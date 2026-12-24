// Lot congés (M2 …3mgg, train 34) — DÉCISION DU PROPRIÉTAIRE (relayée par A.chef-uniques, 12.11 06:32Z) :
// sous verwaltung:urlaub_saisie_fest EIN, un droit non saisi n'est plus tiré du contrat (24/12) : la fiche MA dit
// « nicht erfasst » pour le droit, « — » pour le reste, et rien n'est compté. Sous AUS : la prod, inchangée.
// Ce banc EXÉCUTE les vraies lignes d'App.jsx (trouvées par leur contenu) avec la vraie logique Verwaltung. Monde inventé.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { zeile, ausfuehren } from "../u-app1-1111/_app.js";

const karte = { wert: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), readFromKarte: () => karte.wert }));
const { urlaubSaisieFestAn, urlaubAnspruchStandardFest, URLAUB_NICHT_ERFASST } = await import("../../modules/verwaltung/urlaubSaisieFest.js");
const { urlaubsAnspruchStandard } = await import("../../lib/vertrag.js");
const { urlaubAnspruchAnzeige, urlaubRestAnzeige } = await import("../../modules/verwaltung/logic.js");

const tt = (s) => s;
const vollzeit = { id: "m9", vertrag: "vollzeit_168" };
const jsx = (z, von, bis) => z.slice(z.indexOf(von) + von.length, z.lastIndexOf(bis));

// la ligne du bloc Urlaub de la fiche MA (std), puis l'affichage du droit
const stdZeile = zeile("urlaubsAnspruchStandard(ma||{},kontoRoh.jahr);").trim();   // P1 P54 (d1), delta M5 (2xnd · 1) : la garde est la MÊME — l'écran passe toujours par `…Fest` — ; seule l'écriture a gagné l'ANNÉE DU COMPTE
const stdCode = stdZeile.slice(0, stdZeile.indexOf(";") + 1);
const anspruchZ = zeile('<span className="grow b">{tt("Urlaubsanspruch")} {yr}</span>');
const anspruchCode = jsx(anspruchZ, '<span className="mono">{', '}</span></div>');
// la saisie « Urlaub/J. » de la fiche Verwaltung (placeholder)
const feldZ = zeile("vertragsAnspruch(m)==null");
const restZ = zeile("restA.unbekannt");
const restCode = restZ.slice(restZ.indexOf(">{restA.unbekannt?") + 2, restZ.indexOf("}</span></div>", restZ.indexOf(">{restA.unbekannt?")));
const platzCode = feldZ.slice(feldZ.indexOf("placeholder={") + 13, feldZ.indexOf("} title={"));

function block(ma = vollzeit) {
  //  P1 P54 (d1), delta M5 : la ligne lit un nom de plus, `kontoRoh`. Le harnais
  //  est COMPLÉTÉ, pas allégé — aucune assertion n'est touchée, et le compte
  //  injecté est celui de l'année en cours, donc le droit lu est le même qu'avant.
  const std = ausfuehren(`${stdCode} return stdKonto;`,   // A6 24.12 : le droit de l'année du compte s'appelle stdKonto ; `std` est celui de l'année montrée (urlaubMaKonto)
    { urlaubSaisieFestAn, urlaubAnspruchStandardFest, urlaubsAnspruchStandard, ma, kontoRoh: { jahr: 2026 } });
  const konto = {}; const now = new Date(2026, 10, 12);
  const anz = urlaubAnspruchAnzeige(konto, std);
  const total = anz.wert == null ? 0 : anz.wert;
  const anzeige = ausfuehren(`return (${anspruchCode});`, { anz, total, tt, urlaubSaisieFestAn, URLAUB_NICHT_ERFASST });
  const restA = urlaubRestAnzeige(konto, now, std, []);
  const restText = ausfuehren(`return (${restCode});`, { restA, rest: restA.wert, tt });
  return { std, anzeige, rest: restA, restText };
}

beforeEach(() => { karte.wert = {}; });

describe("congés — droit non saisi : « nicht erfasst » sous EIN, la prod sous AUS", () => {
  it("AUS : le droit vient du contrat (24 Tage), comme en prod", () => {
    const b = block();
    expect(b.std).toBe(24);
    expect(b.anzeige).toBe("24 Tage");
    expect(b.rest.unbekannt).toBeFalsy();
  });
  it("EIN : rien de saisi → droit « nicht erfasst », reste inconnu (« — »), rien n'est compté", () => {
    karte.wert = { "verwaltung:urlaub_saisie_fest": "ein" };
    const b = block();
    expect(b.std).toBeNull();
    expect(b.anzeige).toBe("nicht erfasst");
    expect(b.rest.unbekannt).toBe(true);
    expect(b.restText).toBe("—");
  });
  it("AUS : le reste affiché est un nombre de jours (prod inchangée)", () => {
    expect(block().restText).toMatch(/^-?\d+(\.\d+)? Tage$/);
  });
  it("saisie « Urlaub/J. » : AUS = défaut du contrat en placeholder ; EIN = « nicht erfasst »", () => {
    const platz = () => ausfuehren(`return (${platzCode});`, { urlaubSaisieFestAn, tt, URLAUB_NICHT_ERFASST, vertragsAnspruch: () => 24, m: vollzeit });
    expect(platz()).toBe("24");
    karte.wert = { "verwaltung:urlaub_saisie_fest": "ein" };
    expect(platz()).toBe("nicht erfasst");
  });
  it("EIN : « Urlaub/J. » 30 saisi sur la fiche, compte vide → 30 Tage (comme la Verwaltung, M2 …gxuo)", () => {
    karte.wert = { "verwaltung:urlaub_saisie_fest": "ein" };
    const b = block({ ...vollzeit, urlaubTage: 30 });
    expect(b.std).toBe(30);
    expect(b.anzeige).toBe("30 Tage");
  });
});
