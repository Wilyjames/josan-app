// Parcours 079 (QM, Stammdaten) — part App.jsx :
//  P079-01 : « + Mitarbeiter » (bouton du haut) était actif sans le groupe « mitarbeiter » ; le clic refusait ET
//            écrivait au Verlauf « mitarbeiter_angelegt » pour une fiche jamais créée.
//  P079-02 : les zones « PSA & Sicherheit je Funktion » prenaient la frappe sans le droit ; le texte refusé restait.
import { describe, it, expect } from "vitest";
import { zeile, jsxAusfuehren, klammerAb } from "./_app.js";

describe("LOT C · P079-01 — « + Mitarbeiter » sans le droit : ni clic, ni ligne de Verlauf", () => {
  const z = zeile('data-anker="verwaltung-stamm-nouveau-mitarbeiter"');
  const a = z.indexOf('<button type="button" className="btn-addp"');
  const KNOPF = z.slice(a, z.indexOf("</button>", a) + 9);
  it("le bouton du haut est inerte sans maDarf, actif avec", async () => {
    expect((await jsxAusfuehren(KNOPF, { tt: (x) => x, maDarf: false, add: () => {} })).props.disabled).toBe(true);
    expect((await jsxAusfuehren(KNOPF, { tt: (x) => x, maDarf: true, add: () => {} })).props.disabled).toBe(false);
  });
  it("les deux boutons « + Mitarbeiter » sont maintenant gardés : `add` (qui écrit la trace) n'est plus atteignable sans le droit", async () => {
    // registre exact : 164d54c901 (18.12, ladewache ⑦) enveloppe le bouton du bas (sous stammdaten:ma_anlage_1218) ; la garde maDarf est inchangée
    const unten = zeile('{maDarf?(x=>maAnlage?<span style={{display:"contents"}} onClickCapture={maAnlageKlick}>{x}</span>:x)(<button className="btn-addp" style={{marginTop:10}} onClick={add}>');
    expect(unten).toContain('{tt("+ Mitarbeiter")}</button>):null}');
    let rufe = 0;
    const el = await jsxAusfuehren(KNOPF, { tt: (x) => x, maDarf: false, add: () => { rufe++; } });
    if (!el.props.disabled) el.props.onClick();   // un bouton inerte ne reçoit pas de clic
    expect(rufe).toBe(0);
  });
});
describe("LOT C · P079-02 — « PSA & Sicherheit je Funktion » verrouillé sans le droit Stammdaten", () => {
  const kopf = (anker) => { const z = zeile(anker); const a = z.indexOf("<textarea"); return klammerAbKopf(z, a); };
  const klammerAbKopf = (z, a) => { let i = a; for (; i < z.length; i++) { if (z[i] === "{") i += klammerAb(z, i).length - 1; else if (z[i] === ">") break; } return z.slice(a, i) + "/>"; };
  for (const [name, anker] of [["PSA", "placeholder={(PSA[f]||PSA_BASE)"], ["Sicherheit", "placeholder={(SAFE[f]||SAFE_BASE)"]]) {
    it(`${name} : fermé sans stammDarf, ouvert avec`, async () => {
      const el = (stammDarf) => jsxAusfuehren(kopf(anker), { stammDarf, tt: (x) => x, f: "SIPO", PSA: {}, PSA_BASE: ["Helm"], SAFE: {}, SAFE_BASE: ["Regel"] });
      expect((await el(false)).props.disabled).toBe(true);
      expect((await el(true)).props.disabled).toBe(false);
    });
  }
});
