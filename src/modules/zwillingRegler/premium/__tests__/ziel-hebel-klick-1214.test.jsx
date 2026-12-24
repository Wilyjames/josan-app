// ============================================================
//  AUTO-LN · 14.12.2026 — clé concept:ziel_hebel_klick_1214 (audit du concept, groupe 4 :
//  #237 #283 #289 #295 #301 #307 #313 #318 #325 #330). Les leviers de « Mein Regelkreis » (premium) étaient des puces
//  muettes : AN, chaque levier est un geste qui ouvre son écran ; AUS, le rendu de la prod 46145857ee à l'octet.
//   ① AUS : les 15 profils rendus comme à 46145857ee (fixture écrite AVANT le changement) ;
//   ② AN : un bouton par levier, data-view = l'écran ; un écran hors du menu du profil reste désactivé avec sa raison ;
//   ③ le geste : onGehZu({ view, anker: null }), sans mesure d'autonomie (ce n'est pas une action du Kompass) ;
//   ④ la table : chaque levier du ch. 11 a son écran, et l'écran est dans le menu du profil (une seule exception écrite) ;
//   ⑤ les fiches : concept:ziel_hebel_klick_1214 et josan:katalog_ziel_1214 ont leur fiche, avec leur retour.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const WURZEL = path.resolve(__dirname, "../../../../..");
// LAGE KLAR 23.12 : dans la capture, le mot de l'état « nicht gemessen » est devenu « noch ohne Zahl » ; rien d'autre
// A1 (24.12.2026) : quatre mots changent partout (« nach 2 Werktagen », « hängen daran ») ; la capture d'hier les reçoit, le reste reste à l'octet.
const neueWorte = (x) => x.replace(/(Frist: nach (?!1 )\d+ (?:Werktage|Tage))(?!n)/g, "$1n").replaceAll("nach freigegebenen Stunden", "nach Stunden, die daran hängen").replaceAll("werden frei", "hängen daran").replaceAll("Std. frei", "Std. hängen daran").replaceAll("Fehler im Diagnose", "Fehler in der Diagnose").replaceAll("Kein Hebel im Katalog — dieses Ziel wird nicht geregelt.", "Dieses Ziel wird nur gemessen, hier gibt es keine Handlung dazu.");
const GOLD = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures/hebel-aus-46145857ee.json"), "utf8"));
const PROFILE = Object.keys(GOLD);
const BASIS = { "zwilling:leitstand_voll_1213": "an", "zwilling:premium_ueberall_1213": "an", "zwilling:q1_konzept_1213": "an" };
const KLICK = { ...BASIS, "concept:ziel_hebel_klick_1214": "an" };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: () => null, get length() { return 0; } });
  (await import("../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const { ProfilZieleVollAnsicht } = await import("../../leitstand/ProfilZieleVoll.jsx");
  const { profilZieleVoll } = await import("../../leitstand/ziele.js");
  const rr = (p) => profilZieleVoll(p, { gelesen: true, aufgaben: [], stumm: [] }, { heute: "2026-12-14", quellen: {} });
  return { rr, html: (p, onGehZu = () => {}) => r(h(ProfilZieleVollAnsicht, { drole: p, r: rr(p), onGehZu })) };
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("concept:ziel_hebel_klick_1214 — les leviers deviennent des gestes", () => {
  it("① AUS : les 15 profils, le rendu de 46145857ee à l'octet", async () => {
    const { html } = await lade(BASIS);
    expect(PROFILE).toHaveLength(15);
    for (const p of PROFILE) expect(html(p)).toBe(neueWorte(GOLD[p]));
  });

  it("② AN : un bouton par levier, son écran nommé ; le reste de la carte inchangé", async () => {
    const { html, rr } = await lade(KLICK);
    for (const p of PROFILE) {
      const an = html(p);
      const knoepfe = an.match(/<button[^>]*data-geste="hebel-oeffnen"[^>]*>/g) || [];
      expect(knoepfe).toHaveLength(rr(p).hebel.length);
      for (const k of knoepfe) expect(k).toMatch(/data-view="[a-z]+"/);
      expect(an).not.toContain('class="zp-chip" data-katalog=');   // plus aucune puce muette
      const vorHebel = (x) => x.slice(0, x.indexOf('data-anker="zwilling.regelkreis.hebel"'));
      expect(vorHebel(an)).toBe(vorHebel(neueWorte(GOLD[p])));                  // tout ce qui précède les leviers : identique
    }
  });

  it("② AN : un écran hors du menu du profil → bouton désactivé, raison en clair", async () => {
    const { html } = await lade(KLICK);
    const an = html("fuhrpark");
    const aus = (an.match(/<button[^>]*data-view="medizinisch"[^>]*>/) || [""])[0];
    expect(aus).toContain('disabled=""');
    expect(aus).toContain('title="Dieses Fenster ist nicht in deinem Menü."');
    const ok = (an.match(/<button[^>]*data-view="fzzuord"[^>]*>/) || [""])[0];
    expect(ok).not.toContain("disabled");
  });

  it("③ le geste ouvre l'écran (view, anker null), sans mesure d'autonomie", async () => {
    await lade(KLICK);
    const { hebelZiel, hebelGeh } = await import("../hebelKlick.js");
    const wege = [];
    const geh = (a, i) => () => wege.push({ view: a.aktion.view, anker: a.aktion.anker, i, regel: a.regel ?? null, id: a.id ?? null });
    expect(hebelZiel("4e1eddfe3c", "lnb")).toEqual({ view: "ln", darf: true });
    hebelGeh({ text: "LN freigeben", katalog: "4e1eddfe3c" }, "lnb", geh)();
    expect(wege).toEqual([{ view: "ln", anker: null, i: 1, regel: null, id: null }]);
    expect(hebelGeh({ text: "x", katalog: "825ae083a4" }, "fuhrpark", geh)).toBeUndefined();
    expect(hebelGeh({ text: "Im Katalog ohne Zeile", katalog: null }, "lnb", geh)).toBeUndefined();
  });

  it("④ la table : chaque levier a son écran, dans le menu du profil (exception écrite : Fuhrpark › Verbandbuch)", async () => {
    await lade(KLICK);
    const { HEBEL } = await import("../../leitstand/ziele.js");
    const { hebelMitGeste } = await import("../../q1Konzept/aktoren.js");
    const { HEBEL_VIEW, hebelZiel } = await import("../hebelKlick.js");
    const ausserhalb = [];
    for (const [p, liste] of Object.entries(HEBEL)) for (const x of hebelMitGeste(liste)) {
      expect(HEBEL_VIEW[x.katalog], `${p} · ${x.text}`).toMatch(/^[a-z]+$/);
      if (!hebelZiel(x.katalog, p).darf) ausserhalb.push(`${p}:${x.katalog}`);
    }
    expect(ausserhalb).toEqual(["fuhrpark:825ae083a4"]);
  });

  it("⑤ les fiches : la clé du lot et josan:katalog_ziel_1214 (#391), chacune avec son retour", () => {
    for (const [datei, key] of [["concept-ziel-hebel-klick-1214.md", "concept:ziel_hebel_klick_1214"], ["josan-katalog-ziel-1214.md", "josan:katalog_ziel_1214"]]) {
      const t = fs.readFileSync(path.join(WURZEL, "docs/schalter", datei), "utf8");
      expect(t.split("\n").slice(0, 8).join("\n")).toContain(`\`${key}\``);
      expect(t).toMatch(/Rückweg|retour/i);
    }
  });
});
