// V2-MZ · A53-5 — relevé Chromium (COORD 03:50Z, essai d471bc343b) : un Mitarbeiter voyait « Deine Rolle heute: mitarbeiter »
//  (l'identifiant brut) et « … für mitarbeiter ». Sous fix:v2_a53_rueckweg_1219 : « Du » / « für dich » ; aucun motif
//  d'absence, aucune ville. Clé éteinte : l'identifiant d'hier, à l'octet. Les 15 profils du bureau : leur nom, inchangé.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_A53_SCHALTER } from "../../../a53/schalter.js";
import { V2_ECRAN_MZ } from "../schalter.js";
import { mzModell, kopieVerdikte, KOPIE_JETZT, PROFIL_NAME } from "../modell.js";
import { V2MeinZwilling } from "../V2MeinZwilling.jsx";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const M = (p) => mzModell({ profile: [p], verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT, heute: "2026-12-14", gelesen: true });
const BUERO = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];

describe("A53-5 · le Mitarbeiter n'est jamais un identifiant", () => {
  it("① clé éteinte : l'identifiant d'hier (à l'octet)", () => {
    karte({});
    const m = M("mitarbeiter");
    expect(m.profile).toEqual([{ id: "mitarbeiter", name: "mitarbeiter" }]);
    expect(m.leer.umfang).toMatch(/für mitarbeiter\.$/);
  });
  it("② clé allumée : « Du » et « für dich »", () => {
    karte({ [V2_A53_SCHALTER]: "an" });
    const m = M("mitarbeiter");
    expect(m.profile).toEqual([{ id: "mitarbeiter", name: "Du" }]);
    expect(m.leer.umfang).toMatch(/für dich\.$/);
  });
  it("③ rendu : « Deine Rolle heute: Du », ni identifiant, ni motif d'absence, ni ville, ni « h »", () => {
    karte({ [V2_A53_SCHALTER]: "an", [V2_ECRAN_MZ]: "an" });
    const html = r(h(V2MeinZwilling, { profile: ["mitarbeiter"], daten: { heute: "2026-12-14", vertretung: { ich_vertrete: [], mich_vertreten: [] } } }));
    const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    expect(text).toMatch(/Deine Rolle heute : Du|Deine Rolle heute: Du/);
    expect(text).not.toMatch(/\bmitarbeiter\b/);
    expect(text).not.toMatch(/Krank|Urlaub|Abwesenheitsgrund|krankgemeldet/);
    expect(text).not.toMatch(/\d\s?h\b/);
  });
  it("④ les 15 profils du bureau gardent leur nom (clé allumée ou non)", () => {
    for (const k of [{}, { [V2_A53_SCHALTER]: "an" }]) {
      karte(k);
      for (const p of BUERO) expect(M(p).profile[0].name, p).toBe(PROFIL_NAME[p]);
    }
  });
  it("⑤ « Heute zuerst » : « 1 Punkt in der gemeinsamen Liste » sous la clé (AUS : « 1 Punkte », le texte d'hier)", async () => {
    const { ersterSchirm } = await import("../../../audit104/erster.js");
    karte({});
    expect(ersterSchirm({ mz: M("chefin"), heute: "2026-12-14", gemeinsam: 1 }).listeTxt).toBe("1 Punkte in der gemeinsamen Liste");
    karte({ [V2_A53_SCHALTER]: "an" });
    expect(ersterSchirm({ mz: M("chefin"), heute: "2026-12-14", gemeinsam: 1 }).listeTxt).toBe("1 Punkt in der gemeinsamen Liste");
    expect(ersterSchirm({ mz: M("chefin"), heute: "2026-12-14", gemeinsam: 3 }).listeTxt).toBe("3 Punkte in der gemeinsamen Liste");
    expect(ersterSchirm({ mz: M("chefin"), heute: "2026-12-14", gemeinsam: null }).listeTxt).toBe("gemeinsame Liste nicht gelesen");
  });
});
