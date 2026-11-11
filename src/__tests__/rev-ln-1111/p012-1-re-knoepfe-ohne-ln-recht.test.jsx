// REV-LN 1111 (repris du parcours 012, vert) — était rouge : le Teamleiter voit sous « Abrechnung & Belege » sept gestes d'écriture (Bestätigen & RE setzen,
// Andere Rechnung wählen, Vorschlag ablehnen, Rechnung dieser Baustelle zuordnen, RE setzen, aufheben…) que la
// porte `ln` lui refuse (« Keine Berechtigung: Rolle „Teamleiter“ darf im Bereich „Leistungsnachweise“ nicht
// schreiben ») — à verdir par la correction dans src/modules/ln/components/RechnungAbgleich.jsx (prop
// `darfSchreiben`, passée par LnManagementView.jsx:1383 = `darfLnSchreiben` déjà calculé l.210).
//
// PARCOURS 012 (Teamleiter · Leistungsnachweise) — 11.11.2026. Mesuré au navigateur, monde de banc local :
// Leistungsnachweise › Abrechnung & Belege › « ✓ Bestätigen & RE setzen » → toast rouge de refus, rien n'est écrit.
// Doctrine de la maison (roles.js, `ln_anforderung`, banc be-2409) : « l'écran ne promet plus ce que la porte refuse ».
// LnManagementView garde déjà « RE setzen ✓ » de la liste (l.674, `darfLnSchreiben`) ; RechnungAbgleich ne reçoit
// aucun droit et offre tout.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RechnungAbgleich from "../../modules/ln/components/RechnungAbgleich.jsx";
import { darfSchreiben } from "../../lib/roles.js";

const vorschlag = { key: "t|1", bi: 1, title: "BÜ Wiesloch", anrs: ["A-2280"], kunden: ["Fwd"], tage: [4, 5], rechnr: "", reGesetzt: false,
  klasse: "vorschlag", betrag: 0, imRegister: false, kandidaten: [],
  vorschlag: { nr: "26005", betrag: 0, kunde: "Fwd", status: "offen", konfidenz: "hoch" } };
const zugeordnet = { key: "t|0", bi: 0, title: "Karlsruhe Gbf", anrs: ["A-2270"], kunden: ["InfraGo"], tage: [0, 1], rechnr: "26001",
  reGesetzt: false, klasse: "zugeordnet", betrag: 100, reg: { nr: "26001", eingNetto: 100, offen: 0, netto: 100 }, imRegister: true, kandidaten: [] };

const html = (props) => renderToStaticMarkup(<RechnungAbgleich
  mgmt={{ rechnung: { eintraege: [vorschlag, zugeordnet], bilanz: { vorschlag: 1, zugeordnet: 1 } }, rechnungFremdeWochen: [] }}
  rechnreg={{ stand: "x", rows: [{ nr: "26005", eingNetto: 0, offen: 0, anr: "A-2280" }, { nr: "26001", eingNetto: 100, offen: 0, anr: "A-2270" }] }}
  week={{ tag: "09.11-15.11.26", blocks: [] }} toast={() => {}} {...props} />);

const GESTEN = [/Bestätigen &amp; RE setzen/, /Andere Rechnung wählen/, /Vorschlag ablehnen/, /Rechnung dieser Baustelle zuordnen/, />✓ RE setzen</, /✕ aufheben/];

describe("parcours 012 · ① Abrechnung & Belege : pas de geste d'écriture LN pour qui la porte `ln` refuse", () => {
  it("la porte refuse bien le Teamleiter (sinon ce banc n'a plus d'objet)", () => {
    expect(darfSchreiben("ln", "teamleiter", null)).toBe(false);
    expect(darfSchreiben("ln", "lnb", null)).toBe(true);
  });
  it("LN-Management (droit `ln`) : les gestes restent offerts", () => {
    const h = html({ darfSchreiben: true });
    expect(h).toMatch(GESTEN[0]);
  });
  it("Teamleiter (sans droit `ln`) : aucun des gestes refusés n'est offert, la lecture reste", () => {
    const h = html({ darfSchreiben: darfSchreiben("ln", "teamleiter", null) });
    expect(h).toMatch(/BÜ Wiesloch/);            // il voit toujours l'état
    for (const g of GESTEN) expect(h).not.toMatch(g);
  });
});
