// ============================================================
//  LAUF 4 · rappels-push · P2 et RELANCE DE L'INVITE (06.11.2026, coordinateur :
//  « P2, P3, P4 + relance de l'invite APPROUVÉS » ; PLAN §4 quater).
//   ① rythme dégressif selon les « Später » d'affilée : 1 et 2 → le lendemain
//      (jour de Berlin) ; 3 à 5 → 7 jours ; 6 et plus → 30 jours ; au plus
//      7 invites sur les 30 premiers jours ;
//   ② une ancienne marque (un horodatage seul, règle du 03.11) vaut UN
//      « Später » : elle ne tait plus 14 jours ;
//   ③ remise à zéro quand l'appareil est abonné (une perte d'abonnement
//      repart du lendemain) ;
//   ④ PLAFOND : une invite par jour, tous endroits confondus (invite, ligne
//      « blockiert », carte QR) ; le même endroit peut se remontrer le jour même ;
//   ⑤ P2 : navigateur bloqué → une ligne qui explique, une fois tous les 14 jours ;
//   ⑥ sur PC sans téléphone, la carte QR a la priorité : l'invite se retire ;
//   ⑦ branchements dans PushEinladung et PushAufsHandy.
//  ROUGE avant einladungRhythmus.js.
// ============================================================
import process from "node:process";
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../modules/notifications/push.js", () => ({ getPushStatus: async () => "inaktiv", subscribeToPush: async () => ({ ok: true }) }));
const speicher = new Map();
globalThis.window = globalThis.window || {};
window.localStorage = { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) };
const R = await import("../../modules/notifications/einladungRhythmus.js");
const E = await import("../../modules/notifications/components/PushEinladung.jsx");
const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const T = (iso) => Date.parse(iso);
const TAG = 864e5;

beforeEach(() => speicher.clear());

describe("① rythme dégressif", () => {
  it("pauseNach : 1-2 → lendemain, 3-5 → 7 j, 6+ → 30 j", () => {
    expect([1, 2, 3, 4, 5, 6, 9].map(R.pauseNach)).toEqual([1, 1, 7, 7, 7, 30, 30]);
  });
  it("1er « Später » : se tait jusqu'à minuit (Berlin), revient le lendemain", () => {
    R.spaeterMerken(T("2026-11-09T08:00:00Z"));
    expect(R.einladungRuht(T("2026-11-09T22:30:00Z"))).toBe(true);    // 23:30 Berlin
    expect(R.einladungRuht(T("2026-11-09T23:30:00Z"))).toBe(false);   // 00:30 Berlin le 10
  });
  it("3e « Später » : 7 jours ; 6e : 30 jours", () => {
    const t0 = T("2026-11-09T08:00:00Z");
    for (let i = 0; i < 3; i++) R.spaeterMerken(t0);
    expect(R.einladungRuht(t0 + 6 * TAG)).toBe(true);
    expect(R.einladungRuht(t0 + 7 * TAG + 1)).toBe(false);
    for (let i = 0; i < 3; i++) R.spaeterMerken(t0);
    expect(R.einladungRuht(t0 + 29 * TAG)).toBe(true);
    expect(R.einladungRuht(t0 + 30 * TAG + 1)).toBe(false);
  });
  it("quelqu'un qui dit toujours « Später » : au plus 7 invites sur 30 jours", () => {
    let t = T("2026-11-09T08:00:00Z"); const fin = t + 30 * TAG; let n = 0;
    while (t < fin) { if (!R.einladungRuht(t)) { n++; R.spaeterMerken(t); } t += 3600e3; }
    expect(n).toBeLessThanOrEqual(7);
    expect(n).toBeGreaterThanOrEqual(5);
  });
});

describe("② ancienne marque", () => {
  it("un horodatage seul (règle du 03.11) vaut un « Später » : lendemain, pas 14 jours", () => {
    window.localStorage.setItem(R.SPAETER_KEY, String(T("2026-11-04T10:00:00Z")));
    expect(R.einladungRuht(T("2026-11-04T20:00:00Z"))).toBe(true);
    expect(R.einladungRuht(T("2026-11-06T07:00:00Z"))).toBe(false);
  });
  it("la clé reste celle du 03.11 (PushEinladung l'exporte encore)", () => {
    expect(R.SPAETER_KEY).toBe("josan.push.einladung.spaeter");
    expect(E.EINLADUNG_RUHE_KEY).toBe(R.SPAETER_KEY);
  });
});

describe("①bis D5 : montrée = se tait le reste du jour, sans compter comme « Später »", () => {
  it("montrée à 08:00 → tue jusqu'à minuit (Berlin), revient le lendemain", () => {
    R.einladungMerken(T("2026-11-09T07:00:00Z"));
    expect(R.einladungRuht(T("2026-11-09T21:00:00Z"))).toBe(true);
    expect(R.einladungRuht(T("2026-11-09T23:30:00Z"))).toBe(false);
  });
  it("montrée puis « Später » = UN « Später » (pas deux)", () => {
    const t0 = T("2026-11-09T07:00:00Z");
    R.einladungMerken(t0); R.spaeterMerken(t0);
    expect(window.localStorage.getItem(R.SPAETER_N_KEY)).toBe("1");
  });
  it("montrée après 3 « Später » : le lendemain elle revient (l'affichage ne rallonge pas la pause)", () => {
    const t0 = T("2026-11-09T07:00:00Z");
    for (let i = 0; i < 3; i++) R.spaeterMerken(t0);
    R.einladungMerken(t0 + 8 * TAG);
    expect(R.einladungRuht(t0 + 9 * TAG)).toBe(false);
  });
  it("PushEinladung note le jour à l'affichage (épingle D5 de ma-erreichbarkeit, mot pour mot)", () => {
    expect(lies("src/modules/notifications/components/PushEinladung.jsx")).toMatch(/useEffect\(\(\) => \{ if \(sichtbar\) einladungMerken\(\); \}, \[sichtbar\]\);/);
  });
});

describe("③ remise à zéro", () => {
  it("abonné → le compteur repart : une perte d'abonnement ramène le rythme du lendemain", () => {
    const t0 = T("2026-11-09T08:00:00Z");
    for (let i = 0; i < 6; i++) R.spaeterMerken(t0);
    R.zuruecksetzen();
    expect(R.einladungRuht(t0 + TAG)).toBe(false);
    R.spaeterMerken(t0 + TAG);
    expect(R.einladungRuht(t0 + 2 * TAG + 3600e3)).toBe(false);
  });
});

describe("④ plafond : une invite par jour, tous endroits confondus", () => {
  it("le premier endroit prend le jour ; un autre attend le lendemain ; le même peut se remontrer", () => {
    const t = T("2026-11-09T08:00:00Z");
    expect(R.tagFrei("einladung", t)).toBe(true);
    R.tagBelegen("einladung", t);
    expect(R.tagFrei("einladung", t + 3600e3)).toBe(true);
    expect(R.tagFrei("qr", t + 3600e3)).toBe(false);
    expect(R.tagFrei("qr", T("2026-11-09T23:30:00Z"))).toBe(true);   // lendemain à Berlin
  });
  it("sans stockage : jamais d'erreur, l'endroit est libre", () => {
    const vorher = window.localStorage;
    window.localStorage = { getItem: () => { throw new Error("privé"); }, setItem: () => { throw new Error("privé"); } };
    expect(R.tagFrei("qr")).toBe(true);
    expect(() => R.tagBelegen("qr")).not.toThrow();
    expect(R.einladungRuht()).toBe(false);
    window.localStorage = vorher;
  });
});

describe("⑤ P2 : navigateur bloqué", () => {
  it("une fois tous les 14 jours", () => {
    const t = T("2026-11-09T08:00:00Z");
    expect(R.verweigertRuht(t)).toBe(false);
    R.verweigertMerken(t);
    expect(R.verweigertRuht(t + 13 * TAG)).toBe(true);
    expect(R.verweigertRuht(t + 14 * TAG + 1)).toBe(false);
  });
  it("la ligne explique et ne pousse pas : lien « So erlaubst du sie », « Ok », pas de bouton d'activation", () => {
    const html = renderToStaticMarkup(createElement(E.VerweigertZeile, { onOk: () => {} }));
    expect(html).toContain('data-anker="start.push-blockiert"');
    expect(html).toContain("im Browser blockiert");
    expect(html).toContain("So erlaubst du sie");
    expect(html).not.toContain("aktivieren");
  });
  it("décision : bloqué + pas tue + jour libre → la ligne ; sinon rien", () => {
    expect(E.einladungArt({ status: "verweigert", ruht: false, verweigertRuht: false, frei: true, qrHatVorrang: false })).toBe("verweigert");
    expect(E.einladungArt({ status: "verweigert", ruht: false, verweigertRuht: true, frei: true, qrHatVorrang: false })).toBe(null);
    expect(E.einladungArt({ status: "verweigert", ruht: false, verweigertRuht: false, frei: false, qrHatVorrang: false })).toBe(null);
  });
});

describe("⑤bis le lien de l'invite a la forme d'un bouton (« So erlaubst du sie », « So geht’s »)", () => {
  it("la feuille donne aux liens de .push-einladung-knoepfe la même forme qu'aux boutons, sans soulignement", async () => {
    const { STARTSEITE_FEIN_CSS } = await import("../../styles/startseiteFein.js");
    expect(STARTSEITE_FEIN_CSS).toMatch(/\.push-einladung-knoepfe button,\.push-einladung-knoepfe a\{[^}]*min-height:var\(--tap\)[^}]*display:inline-flex[^}]*text-decoration:none/);
    expect(STARTSEITE_FEIN_CSS).toMatch(/\.push-einladung-knoepfe a:focus-visible/);
  });
});

describe("⑥ PC sans téléphone : la carte QR a la priorité", () => {
  it("einladungArt : l'invite se retire quand la carte QR est due, la ligne « bloqué » aussi", () => {
    expect(E.einladungArt({ status: "inaktiv", ruht: false, verweigertRuht: false, frei: true, qrHatVorrang: false })).toBe("einladung");
    expect(E.einladungArt({ status: "inaktiv", ruht: false, verweigertRuht: false, frei: true, qrHatVorrang: true })).toBe(null);
    expect(E.einladungArt({ status: "verweigert", ruht: false, verweigertRuht: false, frei: true, qrHatVorrang: true })).toBe(null);
    expect(E.einladungArt({ status: "inaktiv", ruht: true, verweigertRuht: false, frei: true, qrHatVorrang: false })).toBe(null);
    expect(E.einladungArt({ status: "inaktiv", ruht: false, verweigertRuht: false, frei: false, qrHatVorrang: false })).toBe(null);
    expect(E.einladungArt({ status: "aktiv", ruht: false, verweigertRuht: false, frei: true, qrHatVorrang: false })).toBe(null);
  });
  it("qrHatVorrang : PC + serveur « pas de téléphone » seulement", () => {
    expect(E.qrHatVorrang(false, { eigen: { geraete: 0, handy: false } })).toBe(true);
    expect(E.qrHatVorrang(true, { eigen: { geraete: 0, handy: false } })).toBe(false);
    expect(E.qrHatVorrang(false, { eigen: { geraete: 1, handy: true } })).toBe(false);
    expect(E.qrHatVorrang(false, null)).toBe(false);
  });
});

describe("⑦ branchements", () => {
  const PE = lies("src/modules/notifications/components/PushEinladung.jsx");
  const QR = lies("src/modules/notifications/components/PushAufsHandy.jsx");
  it("PushEinladung : rythme, plafond (« einladung »), remise à zéro si abonné, « Später » compté", () => {
    expect(PE).toMatch(/from "\.\.\/einladungRhythmus\.js"/);
    expect(PE).toMatch(/const wer = (ruheTage > 0 \? "team" : )?"einladung";/);
    expect(PE).toMatch(/tagBelegen\(wer\)/);
    expect(PE).toMatch(/const frei = tagFrei\(wer\);/);
    expect(PE).toMatch(/if \(status === "aktiv"\) zuruecksetzen\(\);/);
    expect(PE).toMatch(/const spaeterGeste = \(\) => \{[\s\S]{0,200}?spaeterMerken\(\);[\s\S]{0,40}?setWeg\(true\);/);
    expect(PE.match(/onClick=\{spaeterGeste\}/g)).toHaveLength(2);
    expect(PE).not.toMatch(/EINLADUNG_RUHE_TAGE \* 864e5/);
  });
  it("PushAufsHandy : prend le jour (« qr ») et le respecte", () => {
    expect(QR).toMatch(/tagFrei\("qr"\)/);
    expect(QR).toMatch(/tagBelegen\("qr"\)/);
  });
});
