// QUELLEN · fix:null_statt_0_1218 — audit NULL-STATT-0-JUMEAU : « nicht gelesen » au lieu de 0 sur la fiche Zwilling d'un
// Mitarbeiter (vue bureau) et dans le Regler (Fristen). Clé AUS = octet. La clé est écrite en clair : le banc tourne aussi
// sur la base sans le correctif (il y est rouge).
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { ketteBauen } from "../../modules/zwillingMa/kette.js";
import { ZwillingMaDarstellung } from "../../modules/zwillingMa/ZwillingMaAnsicht.jsx";
import FristenPremium from "../../modules/zwillingRegler/reglerPremium/FristenPremium.jsx";

const K = "fix:null_statt_0_1218";
afterEach(() => schalterLeserSetzen(null));
const HEUTE = "2026-12-14";
const ok = (daten) => ({ ok: true, daten });
// tout ce qu'un bureau lit, lu ; Glocken / Dokumente d'un autre compte : jamais lisibles (ne comptent pas)
const LU = { schichten: ok({ faellige: [], bestaetigt: 2 }), zeiten: ok({}), ln: ok({}), antraege: ok([]), kraftstoff: ok({ anfragen: [] }), fuhrpark: ok({ pannen: [] }),
  material: ok({}), unterkunft: ok({}), netz: ok({}), glocken: { ok: false, grund: "Benachrichtigungen eines anderen Kontos sind nicht lesbar" }, dokumente: { ok: false, grund: "Die Dokumente eines Mitarbeiters liest nur seine App" } };
const fiche = (quellen) => r(h(ZwillingMaDarstellung, { kette: ketteBauen({ quellen, heute: HEUTE, sicht: "buero", ma: { id: "ma-1" } }), sicht: "buero", titel: "T" }));
const FRISTEN = (daten) => r(h(FristenPremium, { daten, P: {}, melden: () => {}, neu: async () => {} }));

describe("① fiche Zwilling (vue bureau)", () => {
  it("AN, rien lu : « nicht gelesen », jamais « 0 beim … » ni « 0 Kettenbrüche »", () => {
    schalterLeserSetzen(() => ({ [K]: "an" }));
    const html = fiche({});
    expect(html).toContain("beim Mitarbeiter: nicht gelesen");
    expect(html).toContain("beim Büro: nicht gelesen");
    expect(html).toContain("Kettenbrüche: nicht gelesen");
    expect(html).not.toMatch(/>0 (beim Mitarbeiter|beim Büro|Kettenbrüche)/);
    expect(html).toMatch(/class="zwma-zahl">nicht gelesen</);
  });
  it("AN, tout ce que le bureau lit est lu : les vrais nombres (0 compris) reviennent", () => {
    schalterLeserSetzen(() => ({ [K]: "an" }));
    const html = fiche(LU);
    expect(html).not.toContain("nicht gelesen</li>");
    expect(html).toMatch(/>0 beim Mitarbeiter</);
  });
  it("AUS : à l'octet (même rendu que sans la clé)", () => {
    schalterLeserSetzen(() => ({}));
    const aus = fiche({});
    schalterLeserSetzen(() => ({ [K]: "aus" }));
    expect(fiche({})).toBe(aus);
    expect(aus).toMatch(/>0 beim Mitarbeiter</);
  });
});

describe("② Regler · Fristen", () => {
  it("AN, Fristen non lues : « nicht gelesen », jamais « Alle Fristen folgen dem Standard. »", () => {
    schalterLeserSetzen(() => ({ [K]: "an" }));
    const html = FRISTEN({ fristen: null });
    expect(html).not.toContain("Alle Fristen folgen dem Standard.");
    expect(html).toContain("Fristen nicht gelesen");
  });
  it("AN, Fristen lues et vides : le texte d'aujourd'hui (un vrai « tout au standard »)", () => {
    schalterLeserSetzen(() => ({ [K]: "an" }));
    expect(FRISTEN({ fristen: [] })).toContain("Alle Fristen folgen dem Standard.");
  });
  it("AUS : à l'octet", () => {
    schalterLeserSetzen(() => ({}));
    const aus = FRISTEN({ fristen: null });
    schalterLeserSetzen(() => ({ [K]: "AN" }));
    expect(FRISTEN({ fristen: null })).toBe(aus);
  });
});

describe("③ Leitstand / Zeitregler : aucun hôte réel ne les rend sans date", () => {
  it("chaque <Leitstand> de l'app reçoit heute={… berlinTag(…)} ; Zeitregler n'est rendu que par LeitstandPremium avec heute={heute}", () => {
    const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
    const hoehen = ["src/modules/smart/components/Lage.jsx", "src/modules/zwillingRegler/verhalten/GfKette.jsx"];
    for (const p of hoehen) {
      const aufrufe = [...lies(p).matchAll(/<Leitstand\s[^>]*>/g)].map((m) => m[0]);
      expect(aufrufe.length, p).toBeGreaterThan(0);
      for (const a of aufrufe) expect(a, p).toMatch(/heute=\{[^}]*berlinTag\(/);
    }
    const zr = lies("src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx");
    expect(zr).toMatch(/<Zeitregler [^>]*heute=\{heute\}/);
  });
});

describe("fiche, garde", () => {
  it("fiche avec Profil (allemand) et Rückweg ; pas de <select> ni px ; aucune paie", () => {
    const f = fs.readFileSync(path.resolve(process.cwd(), "docs/schalter/fix-null-statt-0-1218.md"), "utf8");
    expect(f).toMatch(/^\*\*Profil\*\* :/m);
    expect(f).toMatch(/Rückweg/);
    const s = fs.readFileSync(path.resolve(process.cwd(), "src/lib/fixNullStatt01218.js"), "utf8");
    expect(s).not.toMatch(/<select|\d+px|from ".*lohn/i);
  });
});
