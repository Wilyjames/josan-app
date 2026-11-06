// ============================================================
//  LAUF 4 · rappels-push · Relecture P2 M1 (06.11.2026) — L'UNION AU TRAIN :
//  la fenêtre Team (ruheTage > 0, sa clé à elle) ne note JAMAIS le jour de
//  l'accueil (josan.push.einladung.spaeter) : sinon, ouvrir Team ferait taire
//  l'invite de la Lage et compterait un pas de son rythme.
//  Sans DOM de banc : les hooks de React sont rejoués à la main (effets
//  immédiats ; le statut « inaktiv » et la réponse du serveur sont donnés).
//  ROUGE sur rappels-p2 seul (pas de props Team : l'instance Team écrit la clé
//  de l'accueil) ; VERT sur l'union (RAPPELS-PUSH/PushEinladung.union.jsx.txt).
// ============================================================
import process from "node:process";
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("react", async (orig) => ({
  ...(await orig()),
  //  status (null) → « inaktiv » ; abdeckung (undefined) → null (le serveur a répondu sans chiffres) ; le reste : valeur initiale.
  useState: (init) => [init === null ? "inaktiv" : init === undefined ? null : typeof init === "function" ? init() : init, () => {}],
  useEffect: (fn) => { fn(); },
}));
vi.mock("../../modules/notifications/push.js", () => ({ getPushStatus: async () => "inaktiv", subscribeToPush: async () => ({ ok: true }) }));
vi.mock("../../modules/notifications/pushAbdeckung.js", () => ({ istMobil: () => true, pushAbdeckungLesen: async () => null }));
const speicher = new Map();
globalThis.window = globalThis.window || {};
window.localStorage = { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) };
const { default: PushEinladung, EINLADUNG_RUHE_KEY } = await import("../../modules/notifications/components/PushEinladung.jsx");
const R = await import("../../modules/notifications/einladungRhythmus.js");
const TEAM = "josan.push.dispoteam.spaeter";

beforeEach(() => speicher.clear());

describe("M1 : la fenêtre Team affichée ne touche pas la clé de l'accueil", () => {
  it("Team s'affiche : ni horodatage ni pas sur la clé de l'accueil ; elle prend le jour sous « team »", () => {
    const el = PushEinladung({ ruheKey: TEAM, ruheTage: 7, anker: "dispoteam.push" });
    expect(el, "l'invite Team s'affiche bien").not.toBeNull();
    expect(speicher.has(EINLADUNG_RUHE_KEY)).toBe(false);
    expect(speicher.has(R.SPAETER_N_KEY)).toBe(false);
    expect(String(speicher.get(R.TAG_KEY))).toMatch(/\|team$/);
    expect(R.einladungRuht()).toBe(false);
  });
  it("l'accueil s'affiche : D5 note le jour (un pas) et prend le jour sous « einladung »", () => {
    const el = PushEinladung({});
    expect(el).not.toBeNull();
    expect(speicher.has(EINLADUNG_RUHE_KEY)).toBe(true);
    expect(speicher.get(R.SPAETER_N_KEY)).toBe("1");
    expect(String(speicher.get(R.TAG_KEY))).toMatch(/\|einladung$/);
  });
});
