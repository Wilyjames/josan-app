// ============================================================
//  LAUF 4 · rappels-push · P3 et P4 côté client (06.11.2026, Proprietaire :
//  « ok fait p3 et p4 »).
//   ① « téléphone » : Android, iPhone, iPad (aussi déguisé en Mac tactile),
//      userAgentData.mobile ; un PC Windows ou Mac n'en est pas un ;
//   ② la carte QR : seulement sur PC, sans « Später » (7 jours), quand le
//      serveur dit « pas de téléphone » ; jamais sur un doute (pas de réponse) ;
//   ③ le QR porte l'adresse de l'app, rien d'autre (ni session, ni identifiant) ;
//   ④ rendu : la carte dit quoi faire, porte un QR SVG et un « Später » ;
//   ⑤ la ligne de l'admin : « X von Y Konten mit Push (davon Z aufs Handy) »,
//      rien sans chiffres ;
//   ⑥ branchements : la Lage monte la carte juste après l'invite (l'épingle du
//      03.11 « </header> puis <PushEinladung /> » tient), PushOptIn montre la
//      ligne, et la carte ne lit le serveur que par la RPC push_abdeckung.
//  ROUGE sur 0da52d588 (modules absents).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../modules/notifications/push.js", () => ({ getPushStatus: async () => "inaktiv", subscribeToPush: async () => ({ ok: true }),
  unsubscribeFromPush: async () => ({ ok: true }), pushProbeSenden: async () => ({ ok: true }) }));
const speicher = new Map();
globalThis.window = globalThis.window || {};
window.localStorage = { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) };
const A = await import("../../modules/notifications/pushAbdeckung.js");
const { default: PushAufsHandy } = await import("../../modules/notifications/components/PushAufsHandy.jsx");
const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

beforeEach(() => speicher.clear());

describe("P3 ① qu'est-ce qu'un téléphone", () => {
  it("Android, iPhone, iPad, Mac tactile (iPadOS), userAgentData.mobile → oui ; PC → non", () => {
    expect(A.istMobil({ userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile" })).toBe(true);
    expect(A.istMobil({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)" })).toBe(true);
    expect(A.istMobil({ userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)" })).toBe(true);
    expect(A.istMobil({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", maxTouchPoints: 5 })).toBe(true);
    expect(A.istMobil({ userAgent: "x", userAgentData: { mobile: true } })).toBe(true);
    expect(A.istMobil({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130" })).toBe(false);
    expect(A.istMobil({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", maxTouchPoints: 0 })).toBe(false);
    expect(A.istMobil(null)).toBe(false);
  });
});

describe("P3 ② quand la carte se montre", () => {
  const ohne = { eigen: { geraete: 0, handy: false }, alle: null };
  it("PC + serveur « pas de téléphone » + pas de « Später » → oui", () => {
    expect(A.handyKarteZeigen({ mobil: false, ruht: false, abdeckung: ohne })).toBe(true);
    expect(A.handyKarteZeigen({ mobil: false, ruht: false, abdeckung: { eigen: { geraete: 1, handy: false }, alle: null } })).toBe(true);
  });
  it("sur le téléphone, après « Später », avec un téléphone abonné, ou sans réponse du serveur → non", () => {
    expect(A.handyKarteZeigen({ mobil: true, ruht: false, abdeckung: ohne })).toBe(false);
    expect(A.handyKarteZeigen({ mobil: false, ruht: true, abdeckung: ohne })).toBe(false);
    expect(A.handyKarteZeigen({ mobil: false, ruht: false, abdeckung: { eigen: { geraete: 2, handy: true }, alle: null } })).toBe(false);
    expect(A.handyKarteZeigen({ mobil: false, ruht: false, abdeckung: null })).toBe(false);
    expect(A.handyKarteZeigen({ mobil: false, ruht: false, abdeckung: {} })).toBe(false);
    expect(A.handyKarteZeigen({ mobil: false, ruht: false, abdeckung: { eigen: { geraete: 0 }, alle: null } }), "réponse sans « handy » = doute").toBe(false);
  });
  it("« Später » se tait 7 jours sur cet appareil", () => {
    const t0 = Date.parse("2026-11-06T10:00:00Z");
    expect(A.handyRuht(t0)).toBe(false);
    A.handyRuheMerken(t0);
    expect(A.handyRuht(t0 + 6 * 864e5)).toBe(true);
    expect(A.handyRuht(t0 + 8 * 864e5)).toBe(false);
  });
});

describe("P3 ③ le QR porte l'adresse de l'app, rien d'autre", () => {
  it("l'origine + « / » ; jamais le chemin, la query ni le hash (jeton)", () => {
    expect(A.handyAdresse({ origin: "https://app.example.test", pathname: "/plan/kw46", search: "?notif=1", hash: "#access_token=geheim" }))
      .toBe("https://app.example.test/");
    expect(A.handyAdresse({ origin: "null" })).toBe("");
    expect(A.handyAdresse(null)).toBe("");
  });
});

describe("P3 ④ le rendu", () => {
  it("titre, mode d'emploi (iPhone compris), QR SVG, « Später »", () => {
    const html = renderToStaticMarkup(createElement(PushAufsHandy, { vorab: { eigen: { geraete: 0, handy: false }, alle: null }, adresseVorab: "https://app.example.test/" }));
    expect(html).toContain('data-anker="start.push-handy"');
    expect(html).toContain("Benachrichtigungen aufs Handy holen");
    expect(html).toContain("Zum Home-Bildschirm");
    expect(html).toMatch(/<svg/);
    expect(html).toContain("app.example.test");
    expect(html).toContain('data-anker="start.push-handy.spaeter"');
  });
  it("rien quand le téléphone a déjà le push, ou sans réponse", () => {
    expect(renderToStaticMarkup(createElement(PushAufsHandy, { vorab: { eigen: { geraete: 1, handy: true }, alle: null }, adresseVorab: "https://app.example.test/" }))).toBe("");
    expect(renderToStaticMarkup(createElement(PushAufsHandy, { adresseVorab: "https://app.example.test/" }))).toBe("");
  });
});

describe("24.12.2026 (FONCTIONS-2) — la carte a de nouveau un écran : les réglages, sous PushOptIn", () => {
  const ohne = { eigen: { geraete: 0, handy: false }, alle: null };
  it("`fest` : le QR et le mode d'emploi, sans « Später », sous une autre ancre ; « Später » d'ailleurs ne la fait pas taire", () => {
    A.handyRuheMerken(Date.now());
    const html = renderToStaticMarkup(createElement(PushAufsHandy, { fest: true, vorab: ohne, adresseVorab: "https://app.example.test/" }));
    expect(html).toContain('data-anker="push.aufs-handy"');
    expect(html).toContain("Benachrichtigungen aufs Handy holen");
    expect(html).toMatch(/<svg/);
    expect(html).not.toContain("start.push-handy.spaeter");
    expect(renderToStaticMarkup(createElement(PushAufsHandy, { vorab: ohne, adresseVorab: "https://app.example.test/" })), "sur l'accueil, « Später » tient").toBe("");
  });
  it("`fest` : rien quand un téléphone a déjà le push, ni sans réponse du serveur", () => {
    expect(renderToStaticMarkup(createElement(PushAufsHandy, { fest: true, vorab: { eigen: { geraete: 1, handy: true }, alle: null }, adresseVorab: "https://app.example.test/" }))).toBe("");
    expect(renderToStaticMarkup(createElement(PushAufsHandy, { fest: true, adresseVorab: "https://app.example.test/" }))).toBe("");
  });
  it("PushOptIn la monte avec la réponse qu'il a déjà lue (toujours une seule RPC)", () => {
    const OPT = lies("src/modules/notifications/components/PushOptIn.jsx");
    expect(OPT).toMatch(/<PushAufsHandy fest vorab=\{antwort\} \/>/);
    expect(OPT.match(/pushAbdeckungLesen\(\)/g)).toHaveLength(1);
  });
});

describe("P4 ⑤ la ligne de l'admin", () => {
  it("des chiffres seulement, rien sans chiffres", () => {
    expect(A.abdeckungSatz({ konten: 111, mit_abo: 7, handy: 5 })).toBe("7 von 111 Konten mit Push (davon 5 aufs Handy)");
    expect(A.abdeckungSatz({ konten: 3, mit_abo: 1 })).toBe("1 von 3 Konten mit Push");
    expect(A.abdeckungSatz(null)).toBeNull();
    expect(A.abdeckungSatz({})).toBeNull();
  });
});

describe("⑥ branchements", () => {
  const LAGE = lies("src/modules/smart/components/Lage.jsx");
  const OPT = lies("src/modules/notifications/components/PushOptIn.jsx");
  const MOD = lies("src/modules/notifications/pushAbdeckung.js");
  it("la Lage ne monte plus ni l'invite ni la carte (hotfix Proprietaire 06.11.2026)", () => {
    expect(LAGE).not.toMatch(/<PushEinladung \/>|<PushAufsHandy \/>/);
  });
  it("PushOptIn montre la ligne de l'admin sous la carte, pour tous les états", () => {
    expect(OPT).toMatch(/export default function PushOptIn\(\{ toast \}\) \{\n\s*return \(<><PushOptInKern toast=\{toast\} \/><PushAbdeckungZeile \/><\/>\);/);
    expect(OPT).toMatch(/abdeckungSatz\(a && a\.alle\)/);
    expect(OPT, "Relecture m6 : la ligne passe par tt()").toMatch(/👥 \{tt\(satz\)\}/);
  });
  it("un seul accès serveur : la RPC push_abdeckung", () => {
    expect(MOD.match(/\.rpc\(/g)).toHaveLength(1);
    expect(MOD).toMatch(/supabase\.rpc\("push_abdeckung"\)/);
    expect(MOD).not.toMatch(/\.from\(/);
  });
});
