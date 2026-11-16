// ROUGE VOULU (A.u-prep2) jusqu'à la pose de PATCHS-APPJSX/P100-13.md par le porteur d'App.jsx.
// P100-13 — « Passwort ändern » (PasswordModal) ne se fermait pas à Échap et n'était pas un dialogue
// pour un lecteur d'écran. Le banc EXÉCUTE la vraie fonction d'App.jsx (hooks doublés).
import { describe, it, expect } from "vitest";
import { APP, zeileNr, klammerAb, jsxAusfuehren } from "./_app.js";

async function modalBauen(onClose) {
  const a = zeileNr("function PasswordModal(");
  const text = APP.slice(a, a + 60).join("\n");
  const rumpf = klammerAb(text, text.indexOf("{", text.indexOf(")")));   // le corps { … } de la fonction
  const quelle = "(function" + text.slice("function PasswordModal".length, text.indexOf("{", text.indexOf(")"))) + rumpf + ")";
  const effekte = [], lauscher = {};
  const fenster = { addEventListener: (n, f) => { (lauscher[n] = lauscher[n] || []).push(f); }, removeEventListener: (n, f) => { lauscher[n] = (lauscher[n] || []).filter((x) => x !== f); } };
  const fn = await jsxAusfuehren(quelle, {
    tt: (x) => x, useState: (s) => [s, () => {}], useRef: (s) => ({ current: s }), useEffect: (f) => { effekte.push(f); },
    window: fenster, supabase: { auth: { updateUser: async () => ({ error: null }) } },
  });
  const baum = fn({ onClose, toast: () => {}, demo: true });
  const abbau = effekte.map((f) => f());
  return { baum, lauscher, abbau };
}
const finde = (k, p) => { if (!k || typeof k !== "object") return null; if (p(k)) return k; for (const c of [].concat(...(k.kinder || []).map((x) => (Array.isArray(x) ? x : [x])))) { const r = finde(c, p); if (r) return r; } return null; };

describe("u-prep2 · P100-13 — la fenêtre « Passwort ändern » est un dialogue qui se ferme à Échap", () => {
  it("Échap ferme la fenêtre ; une autre touche ne ferme rien ; l'écoute se retire au démontage", async () => {
    let zu = 0;
    const { lauscher, abbau } = await modalBauen(() => { zu++; });
    const taste = (key) => (lauscher.keydown || []).forEach((f) => f({ key }));
    taste("a"); taste("Enter");
    expect(zu).toBe(0);
    taste("Escape");
    expect(zu).toBe(1);
    abbau.forEach((f) => typeof f === "function" && f());
    taste("Escape");
    expect(zu).toBe(1);
  });
  it("la boîte porte role=dialog, aria-modal et son nom", async () => {
    const { baum } = await modalBauen(() => {});
    const box = finde(baum, (k) => k.props && k.props.className === "modal");
    expect(box).toBeTruthy();
    expect(box.props.role).toBe("dialog");
    expect(box.props["aria-modal"]).toBe("true");
    expect(box.props["aria-label"]).toBe("Passwort ändern");
  });
  it("témoin : le fond ferme toujours au clic et × ferme toujours", async () => {
    let zu = 0;
    const { baum } = await modalBauen(() => { zu++; });
    expect(baum.props.className).toBe("modal-bg");
    const ziel = {}; baum.props.onClick({ target: ziel, currentTarget: ziel });
    finde(baum, (k) => k.props && k.props.className === "m-x").props.onClick();
    expect(zu).toBe(2);
  });
});
