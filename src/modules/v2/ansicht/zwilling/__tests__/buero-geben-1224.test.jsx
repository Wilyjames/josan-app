// JUMEAU-3 (24.12.2026) · « Wer fehlt im Büro? » : jeder Punkt ohne Empfänger hat seinen Knopf (zwilling:loest_alles_1224). Erfundene Konten.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server"; import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { werDa, dingVon, bildMitGegeben, BueroGeben1224, BueroPunktKnopf } from "../bueroGeben1224.jsx"; import { buendeln } from "../bueroBuendel1224.js"; import { BueroEcht } from "../BueroEcht.jsx";
const P = (profil, ...ids) => ({ profil, konten: ids.map((id) => ({ id, name: id })) }), N = (p) => ({ projektmanager: "Projektmanager", teamleiter: "Teamleiter", chefin: "Geschäftsführung", qm: "QM" })[p] || p;
const A = { profile: [P("lnb", "l1"), P("projektmanager", "p1"), P("teamleiter", "t1"), P("chefin", "c1"), P("qm", "q1"), P("lohn", "x1"), P("master", "m1")] }, Z = [{ id: "kompass:ln_fehlt:1", titel: "LN fehlt (ln_fehlt)", profile: ["lnb"] }, { id: "kompass:ln_fehlt:2", titel: "LN fehlt (ln_fehlt)", profile: ["lnb"] }];
const g = (extra) => ({ offen: Z, getan: [], laeuft: null, nein: null, wahl: werDa(A, { weg: ["l1"], ohneEmpfaenger: Z }), tun: () => {}, zurueck: () => {}, ...extra });
beforeEach(() => schalterLeserSetzen(() => ({ "zwilling:loest_alles_1224": "an", "zwilling:buero_vertretung_ja_1224": "an" }))); afterEach(() => schalterLeserSetzen(null));
describe("Büro · Punkte ohne Empfänger geben", () => {
  it("nur wer da ist, der Nachbar zuerst ; nie das fehlende Profil, nie der Lohn", () => { expect(werDa(A, { weg: ["l1"], ohneEmpfaenger: Z })).toEqual(["projektmanager", "teamleiter", "chefin", "qm"]); expect(werDa(A, { weg: ["l1", "p1"], ohneEmpfaenger: Z })[0]).toBe("teamleiter"); expect(dingVon(Z[0])).toEqual({ id: "kompass:ln_fehlt:1", name: "LN fehlt" }); });
  it("ein Knopf für alle, ein anderer Weg, eine Wahl ; ohne Vorschlag oben ist der erste der volle", () => {
    const h = renderToStaticMarkup(<BueroGeben1224 g={g()} profilName={N} haupt />); expect(h).toContain("Alle 2 an Projektmanager geben"); expect(h).toContain("Alle 2 an Teamleiter geben"); expect((h.match(/data-haupt/g) || []).length).toBe(1); expect(renderToStaticMarkup(<BueroGeben1224 g={g()} profilName={N} />)).not.toContain("data-haupt");
  });
  it("die Zeile eines Bündels meint alle seine Punkte ; Gegebenes steht unter « Übernommen », die Zahlen stimmen, und es gibt den Weg zurück", () => {
    const [b] = buendeln(Z); expect(b.dinge).toHaveLength(2); expect(renderToStaticMarkup(<BueroPunktKnopf g={g()} zeilen={b.dinge} profilName={N} />)).toContain("An Projektmanager geben");
    const getan = [{ nr: "1", an: "projektmanager", getan: [Z[0].id], text: "Projektmanager ist zuständig, 00:10", namen: ["Kim Probe"], zurueck: { porte: "x" } }], voll = { faellig: Z, uebernommen: [], kapazitaet: [], ohneEmpfaenger: Z.map((z) => ({ ...z, grund: "keine Vertretung eingestellt" })), text: "" }, n = bildMitGegeben(voll, getan);
    expect([n.uebernommen.length, n.ohneEmpfaenger.length, n.text]).toEqual([1, 1, "2 fällig · 1 übernommen · 0 Kapazität offen · 1 ohne Empfänger."]); expect(n.uebernommen[0]).toMatchObject({ anProfil: "projektmanager", durch: ["Kim Probe"] }); expect(n.uebernommen[0].grund).toBeUndefined(); expect(bildMitGegeben(voll, [])).toBe(voll);
    const h = renderToStaticMarkup(<BueroGeben1224 g={g({ offen: [Z[1]], getan })} profilName={N} />); expect(h).toContain("Rückgängig"); expect(h).toContain("Kim Probe");
  });
  it("Schlüssel aus: die Ansicht bekommt nichts", () => { schalterLeserSetzen(() => ({})); let p = "?"; renderToStaticMarkup(<BueroEcht porten={{ lesen: async () => A }} Ansicht={(x) => { p = x.geben; return null; }} />); expect(["?", null]).toContain(p); expect(renderToStaticMarkup(<BueroGeben1224 g={null} profilName={N} />)).toBe(""); });
});
