// HOTFIX 11.11 (FAUTE M2.chef-serveur-2, A.u-app1) — Kraftstoff › Adressen (App.jsx, KraftstoffView, seg « adressen ») :
// le champ d'adresse d'une Baustelle était offert sans « baustellen.adresse_bearbeiten » et le serveur répondait 42501
// (kraftstoff, lohn, qm). Attendu, comme le verrou W1 (modules/stammdaten/BaustellenAdressenPanel.jsx) : champ verrouillé
// (readOnly + disabled) avec son motif « 🔒 Nur lesen — … », et le blur n'appelle JAMAIS setAdr. Le serveur refusait
// déjà : pas d'interrupteur. Ce banc rend la VRAIE balise <input> d'App.jsx et joue son onBlur.
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren, zeile } from "../lot-c-app-1111/_app.js";
import { darfBaustellenAdresseBearbeiten } from "../../modules/stammdaten/baustellenAdressen.js";

const FELD = jsxElement("input", "defaultValue={(sd.baustellenAdr||{})[b.name]||\"\"}");
async function feld(drole) {
  const geschrieben = [];
  const el = await jsxAusfuehren(FELD, { darfBaustellenAdresseBearbeiten, drole, tt: (x) => x, clean: (v) => String(v || "").trim(),
    sd: { baustellenAdr: { T: "Teststr. 1" } }, b: { name: "T" }, setAdr: (n, v) => geschrieben.push([n, v]) });
  if (typeof el.props.onBlur === "function") el.props.onBlur({ target: { value: "Neue Str. 9, 12345 Ort" } });
  return { el, geschrieben };
}

describe("HOTFIX Kraftstoff › Adressen — le champ suit baustellen.adresse_bearbeiten", () => {
  for (const drole of ["kraftstoff", "lohn", "qm"]) it(`${drole} sans le droit : verrouillé, motif dit, rien n'est écrit`, async () => {
    expect(darfBaustellenAdresseBearbeiten(drole)).toBe(false);
    const { el, geschrieben } = await feld(drole);
    expect(el.props.readOnly).toBe(true);
    expect(el.props.disabled).toBe(true);
    expect(el.props.title).toContain("🔒 Nur lesen");
    expect(el.props.onBlur).toBeUndefined();
    expect(geschrieben).toEqual([]);
  });
  it("master (le droit) : le champ reste ouvert et écrit comme avant", async () => {
    expect(darfBaustellenAdresseBearbeiten("master")).toBe(true);
    const { el, geschrieben } = await feld("master");
    expect(el.props.disabled).toBeFalsy();
    expect(el.props.readOnly).toBeFalsy();
    expect(geschrieben).toEqual([["T", "Neue Str. 9, 12345 Ort"]]);
  });
  it("la section dit le verrou à qui n'a pas le droit", () => {
    // RÉÉCRIT ET DÉCLARÉ (Q6, 12.11, A.chef-uniques) : « && » devient « ? … : » — la branche « sinon » porte « Freigegeben für dich » ; le motif reste le même, pour la même condition.
    expect(zeile('data-anker="kraftstoff-adressen.nur-lesen"')).toContain("!darfBaustellenAdresseBearbeiten(drole)?");
  });
});
