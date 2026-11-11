// ============================================================
//  MOD-LN 1111 · 3 — « AN DEN SAKRA SENDEN » DISAIT « VERSENDET » SANS RIEN
//  ENVOYER.
//
//  `LnwTab` ne donne `onSenden` à l'écran que si le profil tient le droit
//  « dokument-senden » (Wortlaut 251 : l'envoi a SON droit, distinct de celui
//  d'écrire). Le bouton, lui, ne regarde que le droit d'écrire. Un profil qui
//  écrit sans pouvoir envoyer pressait donc le bouton, confirmait la boîte, et
//  lisait « ✓ Zora Musterfall · Vorbereitung versendet » : `onSenden && await …`
//  valait `undefined`, que `melde` prenait pour un succès. Personne n'avait
//  rien reçu. De même pour une porte qui rend `null`.
//
//  Hooks remplacés par des doublures, l'écran appelé comme une fonction, le
//  geste conduit directement. Mise en scène reprise du banc Wortlaut 514.
//  DONNÉES INVENTÉES : « Musterstrecke 1111 », personnes « Muster ».
// ============================================================
import { describe, it, expect, vi } from "vitest";

vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useMemo: (f) => f(), useState: (v) => [typeof v === "function" ? v() : v, () => {}] };
});
const gefragt = [];
vi.mock("../../lib/frage.js", () => ({ frage: async (o) => { gefragt.push(o); return true; } }));

const { default: LnwVorbereitung } = await import("../../modules/ln/components/LnwVorbereitung.jsx");

const einsatz = (name, funktion, tag) => ({
  id: "E1111-" + tag, name, funktion, zweitfunktion: "", status: "", weekTag: "05.10-11.10.26", block: 0, tag, sid: "s1111-" + tag,
  datum: "2026-10-0" + (5 + tag), von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00",
  baustelle: "Musterstrecke 1111", kunde: "InfraGO", anr: "A-MUSTER-1111",
});
const EINSAETZE = [einsatz("Zora Musterfall", "150 SA", 0), einsatz("Milo Musterfall", "150 SA", 1)];
const SD = { mitarbeiter: [{ id: "ma-1", name: "Zora Musterfall", tel: "" }, { id: "ma-2", name: "Milo Musterfall", tel: "" }], kundenStammdaten: [{ name: "InfraGO", lnwMitIstzeiten: true }] };
const DOK = { id: "dok-1111", vorlage: "LNW-INFRAGO", version: 1, zustand: "Entwurf", erstelltAm: "2026-10-06T10:00:00.000Z", erstelltVon: "LN Muster",
  zeitraum: { von: "2026-10-05", bis: "2026-10-06" }, felder: {}, tabellen: { blatt1: [] } };
const STAND = EINSAETZE.map((e) => ({ sid: e.sid, datum: e.datum, stand: { am: "2026-10-06T09:00:00.000Z", von: "Planer Muster" }, inhalt: true }));

const finde = (el, pruefe) => {
  if (Array.isArray(el)) { for (const c of el) { const r = finde(c, pruefe); if (r) return r; } return null; }
  if (!el || typeof el !== "object") return null;
  if (pruefe(el)) return el;
  return el.props ? finde(el.props.children, pruefe) : null;
};
const sendeKnopf = (extra, toast) => finde(LnwVorbereitung({
  stammdaten: SD, kundeName: "InfraGO", ist: null, kopf: { baustelle: "Musterstrecke 1111" }, einsaetze: EINSAETZE,
  dokumente: [DOK], planStaende: STAND, darfSchreiben: true, sakra: "Zora Musterfall", akteur: "LN Muster",
  onEntwurfAnlegen: () => null, toast, ...extra,
}), (x) => x.type === "button" && x.props["data-testid"] === "lnwv-senden-2026-10-05");

describe("« An den Sakra senden » ne dit « versendet » que quand la porte a envoyé", () => {
  it("sans porte d'envoi (profil sans « dokument-senden ») : un refus dit, jamais « versendet »", async () => {
    const toast = vi.fn();
    const knopf = sendeKnopf({ onSenden: undefined }, toast);
    expect(knopf, "le bouton est bien à l'écran").toBeTruthy();
    await knopf.props.onClick();
    const texte = toast.mock.calls.map((c) => String(c[0]));
    expect(texte.some((t) => t.includes("Vorbereitung versendet")), texte.join(" | ")).toBe(false);
    expect(toast.mock.calls).toEqual([["Diese Rolle darf hier nichts senden", "err"]]);
  });

  it("une porte qui ne rend rien (null) n'est pas un succès non plus", async () => {
    const toast = vi.fn();
    await sendeKnopf({ onSenden: async () => null }, toast).props.onClick();
    expect(toast.mock.calls.map((c) => String(c[0])).some((t) => t.includes("Vorbereitung versendet"))).toBe(false);
    expect(toast.mock.calls.length).toBe(1);
    expect(toast.mock.calls[0][1]).toBe("err");
  });

  it("témoin : la porte a envoyé → « versendet », aux destinataires nommés ; son refus se dit tel quel", async () => {
    const gesendet = [];
    const ok = vi.fn();
    await sendeKnopf({ onSenden: async (id, o) => { gesendet.push([id, o.ziele]); return { gesendet: 1 }; } }, ok).props.onClick();
    expect(gesendet).toEqual([["dok-1111", ["Zora Musterfall"]]]);
    expect(ok.mock.calls).toEqual([["✓ Zora Musterfall · Vorbereitung versendet"]]);
    const nein = vi.fn();
    await sendeKnopf({ onSenden: async () => ({ refus: { text: "Dieses Dokument gibt es nicht" } }) }, nein).props.onClick();
    expect(nein.mock.calls).toEqual([["Dieses Dokument gibt es nicht", "err"]]);
    expect(gefragt.length).toBeGreaterThanOrEqual(4);
  });
});
