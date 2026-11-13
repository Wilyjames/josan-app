// u-app3 · P010-3, part App.jsx : le chemin hérité onBlur du Notfall-Telefon effaçait le numéro quand on
// tapait « abc » (normTel("abc") === "" → écrit ""). Le champ Telefon voisin est corrigé au lot C (A.u-app1).
// Le banc lit le gestionnaire du Notfall-Telefon tel qu'App.jsx le porte et le joue.
// Rouge sur la prod c15b37dde7 (« abc » écrit notfallTel:""), vert avec le correctif.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { normTel, formatTel } from "../../lib/format.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const KOPF = "defaultValue={me.notfallTel||\"\"} {...nurLesenFeld} onBlur={e=>{if(nurLesen)return;const v=normTel(e.target.value);";

/** Les gestionnaires onBlur du profil hérité qui normalisent un téléphone. */
function handler() {
  const out = [];
  let i = APP.indexOf(KOPF);
  while (i >= 0) {
    const a = APP.indexOf("onBlur={", i) + "onBlur={".length;
    let tiefe = 0, j = a;
    for (; j < APP.length; j++) { const c = APP[j]; if (c === "{") tiefe++; else if (c === "}") { if (tiefe === 0) break; tiefe--; } }
    out.push(APP.slice(a, j));
    i = APP.indexOf(KOPF, j);
  }
  return out;
}

function spielen(code, wert, me) {
  const updMe = vi.fn((x) => x), toast = vi.fn();
  const rueckmeldung = vi.fn(async () => ({ ok: true }));
  const f = new Function("nurLesen", "normTel", "formatTel", "me", "rueckmeldung", "updMe", "toast", "tt", "WARTET_TEXT", `return (${code});`)(
    false, normTel, formatTel, me, rueckmeldung, updMe, toast, (s) => s, "wartet");
  const target = { value: wert };
  f({ target });
  return { updMe, toast, target };
}

const ME = { tel: "491701234567", notfallTel: "491609876543" };

describe("P010-3 · App.jsx : « abc » n'efface pas le Notfall-Telefon", () => {
  const hs = handler();
  it("le champ Notfall-Telefon est trouvé", () => { expect(hs.length).toBe(1); });
  it("« abc » : rien n'est écrit, un avertissement est donné, le champ reprend l'ancien numéro", () => {
    for (const h of hs) {
      const r = spielen(h, "abc", ME);
      expect(r.updMe).not.toHaveBeenCalled();
      expect(r.toast.mock.calls.some(([, art]) => art === "warn")).toBe(true);
      expect(r.target.value).not.toBe("abc");
    }
  });
  it("témoin : un vrai numéro s'écrit ; vider reste possible", () => {
    for (const h of hs) {
      expect(spielen(h, "0171 7654321", ME).updMe).toHaveBeenCalledTimes(1);
      expect(spielen(h, "", ME).updMe).toHaveBeenCalledTimes(1);
    }
  });
});
