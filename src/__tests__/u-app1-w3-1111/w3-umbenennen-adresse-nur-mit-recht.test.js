// W3 (train 33, rapport M2.chef-serveur-2 …qcf2 ; banc profils-adresse-ohne-recht-pglite @b61a758fd9, écrivain W3) —
// renommer un Kasten (PlanEdit.titelSitzt) emporte l'adresse de la Baustelle vers le nouveau nom (adresseNachUmbenennen →
// setStammdaten baustellenAdr). Sans « baustellen.adresse_bearbeiten », le serveur refuse cette écriture (42501). Attendu :
// le renommage passe (sa trace aussi), l'écriture d'adresse est SAUTÉE. Ce banc EXÉCUTE la vraie fonction titelSitzt.
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "../lot-c-app-1111/_app.js";
import { darfBaustellenAdresseBearbeiten } from "../../modules/stammdaten/baustellenAdressen.js";
// 15.11.2026 (gel 41, M4 18lt, au 42) : d9c0e7cda9 fait appeler adressSchluessel (App.jsx:34, lib/baustellen-adresse.js)
// dans titelSitzt ; le scope de `ausfuehren` doit la fournir, comme le module de l app.
import { adressSchluessel } from "../../lib/baustellen-adresse.js";

const CODE = block("const titelSitzt=(bi,e)=>{", "const setAddr=(bi,v)=>{").replace(/\n\s*const setAddr=\(bi,v\)=>\{[\s\S]*$/, "");
// rot-g 10.12 (PIN) : AUDIT PLANUNG 08.12 (#12, clé planung:audit_fix_1208) — sous la clé AN, titelSitzt écrit l'adresse par
// mutiereStammdaten (lecture fraîche) au lieu de setStammdaten. Le harnais fournit auditFix1208An et mutiereStammdaten ;
// les deux chemins sont joués (AUS = le geste d'avant), la garde du droit doit tenir sur chacun.
function umbenennen(drole, an = false) {
  const stamm = [], logs = [];
  const data = { stammdaten: { baustellenAdr: { "Alt-Stelle": "Teststr. 1, 12345 Ort" } }, weeks: [] };
  const f = ausfuehren(`${CODE}\nreturn titelSitzt;`, {
    auditFix1208An: () => an, mutiereStammdaten: (fn) => { stamm.push(fn(data.stammdaten)); return Promise.resolve(); },
    namensWache: { current: { blur: (bi, v) => ({ vorher: "Alt-Stelle", nachher: v, domaene: "plan", aktion: "kasten_umbenannt" }) } },
    nurLesen: false, week: { tag: "2026-11-09" }, data,
    setStammdaten: (v) => stamm.push(v), logEreignis: async (e) => { logs.push(e.aktion); },
    adresseNachUmbenennen: ({ adrBuch, neu }) => ({ adrBuch: { ...adrBuch, [neu]: adrBuch["Alt-Stelle"] }, kopiert: true }),
    darfBaustellenAdresseBearbeiten, adressSchluessel, drole, akteurPerson: () => "", verlaufAkteur: () => null, tt: (x) => x, toast: () => {},
  });
  f(0, { target: { value: "Neu-Stelle" } });
  return { stamm, logs };
}

describe("W3 — renommer un Kasten : l'adresse ne suit que pour qui peut l'écrire", () => {
  it.each([false, true])("sans le droit (kraftstoff, lohn, qm) : renommage tracé, AUCUNE écriture d'adresse (planung:audit_fix_1208 AN=%s)", (an) => {
    for (const d of ["kraftstoff", "lohn", "qm"]) {
      expect(darfBaustellenAdresseBearbeiten(d)).toBe(false);
      const r = umbenennen(d, an);
      expect(r.logs).toContain("kasten_umbenannt");
      expect(r.stamm).toEqual([]);
    }
  });
  it.each([false, true])("avec le droit (master) : l'adresse suit le nouveau nom, comme avant (planung:audit_fix_1208 AN=%s)", (an) => {
    const r = umbenennen("master", an);
    expect(r.stamm).toHaveLength(1);
    expect(r.stamm[0].baustellenAdr["Neu-Stelle"]).toBe("Teststr. 1, 12345 Ort");
  });
});
