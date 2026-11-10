// ============================================================
//  REV-COMPONENTS 4 (11.11.2026) — ÉCHAP FERMAIT DEUX FENÊTRES D'UN COUP.
//
//  Une question (`frage` → Bestaetigen) posée par-dessus l'aperçu d'un
//  fichier, la loupe ou le lecteur de document : chacune écoutait `keydown`
//  sur `window`. Échap répondait « Abbrechen » à la question ET fermait la
//  fenêtre d'en dessous — la personne perdait l'aperçu qu'elle regardait.
//  Devant un SECRET (mot de passe à noter), Échap ne fermait pas la question
//  mais fermait l'écran d'en dessous.
//
//  Banc de COMPORTEMENT : un petit `window` qui distribue comme un
//  navigateur (capture d'abord, puis bulle) ; l'aperçu monté d'abord, la
//  question ensuite ; une touche Échap.
// ============================================================
import { it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useEffect: (f) => { f(); }, useRef: (v) => ({ current: v }), useState: (v) => [typeof v === "function" ? v() : v, () => {}], useMemo: (f) => f() };
});

let hoerer;
beforeEach(() => {
  hoerer = [];
  vi.stubGlobal("window", {
    addEventListener: (t, f, cap) => hoerer.push({ t, f, cap: cap === true || !!(cap && cap.capture) }),
    removeEventListener: () => {},
  });
});
afterEach(() => vi.unstubAllGlobals());

const escape = () => {
  const e = { key: "Escape", defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
  for (const h of hoerer.filter((x) => x.t === "keydown" && x.cap)) h.f(e);
  for (const h of hoerer.filter((x) => x.t === "keydown" && !x.cap)) h.f(e);
};

const aufbau = async ({ frage = true, geheimnis = null } = {}) => {
  const { default: DateiVorschau } = await import("../../components/DateiVorschau.jsx");
  const { default: Bestaetigen } = await import("../../components/Bestaetigen.jsx");
  const onClose = vi.fn(), onAbbrechen = vi.fn();
  DateiVorschau({ file: { data: "data:image/png;base64,AAAA", type: "image/png", name: "foto.png" }, onClose });
  if (frage) Bestaetigen({ titel: "Wirklich?", onOk: () => {}, onAbbrechen, geheimnis });
  escape();
  return { onClose: onClose.mock.calls.length, onAbbrechen: onAbbrechen.mock.calls.length };
};

it("Échap répond à la question, et la laisse SEULE : l'aperçu d'en dessous reste ouvert", async () => {
  expect(await aufbau()).toEqual({ onClose: 0, onAbbrechen: 1 });
});
it("devant un secret, Échap ne ferme ni la question ni l'écran d'en dessous", async () => {
  expect(await aufbau({ geheimnis: { wert: "Xy-123", label: "Passwort" } })).toEqual({ onClose: 0, onAbbrechen: 0 });
});
it("sans question, Échap ferme l'aperçu comme avant", async () => {
  expect(await aufbau({ frage: false })).toEqual({ onClose: 1, onAbbrechen: 0 });
});
