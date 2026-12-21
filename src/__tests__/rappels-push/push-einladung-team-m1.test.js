// ============================================================
//  LAUF 4 · rappels-push · Relecture P2 M1 (06.11.2026) — L'UNION AU TRAIN :
//  la fenêtre Team (ruheTage > 0, sa clé à elle) ne note JAMAIS le jour de
//  l'accueil (josan.push.einladung.spaeter) : sinon, ouvrir Team ferait taire
//  l'invite de la Lage et compterait un pas de son rythme.
//  Sans DOM de banc : les hooks de React sont rejoués à la main (effets
//  immédiats ; le statut « inaktiv » et la réponse du serveur sont donnés).
//  ROUGE sur rappels-p2 seul (pas de props Team : l'instance Team écrit la clé
//  de l'accueil) ; VERT sur l'union (RAPPELS-PUSH/PushEinladung.union.jsx.txt).
//
//  07.11.2026 · train 24 (décision de A, bus 20261107T005313Z-A_t24-B-rieo, point 4 ;
//  attribution B 20261107T005403Z-B-A_t24-muc1) : Proprietaire a retiré PushEinladung
//  (et PushAufsHandy) de la Lage Dispo (hotfix-accueil 230b15964), et l'union à 3
//  n'est PAS prise. Il n'y a donc plus de « fenêtre Team » qui monte l'invite.
//  Le 1er cas SUIT ce retrait. Le risque M1 (un écran Dispo qui écrit la clé de
//  l'accueil) ne peut revenir que si un écran Dispo remonte l'invite : le cas
//  garde exactement cela, et il redevient ROUGE le jour où cela arrive.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, relative } from "node:path";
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

beforeEach(() => speicher.clear());

describe("M1 : la fenêtre Team affichée ne touche pas la clé de l'accueil", () => {
  it("retrait Proprietaire : aucun écran Dispo ne monte l'invite, donc rien ne touche la clé de l'accueil hors de l'accueil MA", () => {
    const SRC = join(process.cwd(), "src");
    const dateien = [];
    const gehen = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); const st = statSync(p);
      if (st.isDirectory()) { if (n !== "__tests__" && n !== "node_modules") gehen(p); }
      else if (/\.(jsx?|tsx?)$/.test(n) && !/\.test\./.test(n)) dateien.push(p); } };
    gehen(SRC);
    const montiert = dateien.filter((p) => /<PushEinladung\b/.test(readFileSync(p, "utf8")))
      .map((p) => relative(SRC, p).split("\\").join("/")).sort();
    //  Le seul endroit qui monte l'invite est l'accueil du Mitarbeiter (« Heute »).
    expect(montiert, "un écran monte de nouveau PushEinladung : la question M1 (clé de l'accueil) se rouvre").toEqual(["modules/smart/components/LageMitarbeiter.jsx"]);
    const lage = readFileSync(join(SRC, "modules/smart/components/Lage.jsx"), "utf8");
    expect(/<PushEinladung\b/.test(lage), "la Lage Dispo ne monte plus l'invite (hotfix Proprietaire)").toBe(false);
    expect(/<PushAufsHandy\b/.test(lage), "la Lage Dispo ne monte plus la carte QR (hotfix Proprietaire)").toBe(false);
    for (const p of dateien.filter((x) => x.includes(join("modules", "dispoteam")))) {
      expect(/PushEinladung/.test(readFileSync(p, "utf8")), relative(SRC, p) + " (fenêtre Team) ne monte pas l'invite").toBe(false);
    }
    //  Sans écran Team, le rendu de l'accueil reste le seul à noter le jour, sous « einladung ».
    expect(speicher.size).toBe(0);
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
