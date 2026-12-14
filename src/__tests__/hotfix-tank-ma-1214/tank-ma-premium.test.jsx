// ============================================================
//  HOTFIX 14.12 · hotfix:tank_ma_premium_1214 — l'écran Tank du Mitarbeiter, « premium » au téléphone. DONNÉES INVENTÉES.
//   ① AUS (clé absente, « ein », « aus ») : aucun attribut, aucune classe tkp-, l'ordre d'hier (Woche, Archiv, Anfragen,
//      Konto), l'aide d'hier, « Verlauf ansehen (0) » cliquable — le balisage d'hier (comparé à l'octet au jeu AUS-FIX)
//   ② AN : l'attribut racine ; Konto puis Anfragen avant Woche/Archiv ; la carte vide repliée en UNE ligne, même texte
//      (rien caché) ; l'aide sur une ligne ; le compteur en badge ; Verlauf vide = état neutre, pas un bouton ;
//      une Woche avec Fahrten reste une carte entière
//   ③ les quatre cas (vide, abgelehnt, offen, solde > 0) : montants et statuts identiques AUS/AN (affichage seul)
//   ④ habit : pas de px sauf 1px, pas de #000, échelle --mx-fs-*, pas de select ni date/heure natives ; App.jsx et
//      AssistentFrage.jsx intouchés ; aucune lecture de paie
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

let KF = { laedt: false, anfragen: [], saldo: 0, bewegungen: [] };
let MW = { weeksQ: { isLoading: false, isError: false, data: { tag: "x" } }, wochen: null, laedt: false, fehler: false, w: { weekTag: "14.12-20.12.26" }, z: null };
let KARTE = {};
vi.mock("../../modules/kraftstoff/hooks.js", () => ({ useKraftstoff: () => KF, useFahrzeuge: () => ({ fahrzeuge: [], gelesen: true }) }));
vi.mock("../../modules/maB3/useKaNummern.js", async (orig) => ({ ...(await orig()), default: (a) => a }));
vi.mock("../../modules/kraftstoff/components/VerbrauchMeineWoche.jsx", () => ({ useMeineWoche: () => MW }));
vi.mock("../../modules/kraftstoff/components/KraftstoffDossier.jsx", async (orig) => {
  const o = await orig();
  // l'archive (useQuery) : vide et lue — le même rendu que MeineInnen, sans QueryClient
  return { ...o, MeineKraftstoffWochen: ({ karte, leerZeile = false }) => (!karte ? null : leerZeile
    ? <p className="tkp-zeile" data-anker="kraftstoff.meine-wochen"><b>Meine Wochen · Kraftstoff (Archiv)</b><span>Noch keine archivierte Woche.</span></p>
    : <section className="mx-card" data-anker="kraftstoff.meine-wochen"><div className="mx-sec-h"><h3>Meine Wochen · Kraftstoff (Archiv)</h3></div><p className="mx-lead">Noch keine archivierte Woche.</p></section>) };
});
vi.mock("../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), readFromKarte: () => KARTE }));

import TankMa from "../../modules/maB3/TankMa.jsx";
import TankBlattKonto from "../../modules/maB3/TankBlattKonto.jsx";
import { tankPremiumAn, tankPremiumAttr, TANK_PREMIUM_SCHALTER, TANK_GUTHABEN_SATZ } from "../../modules/maB3/tankPremium1214.jsx";

const MA = "ma-99";
const A = (extra) => ({ id: "ka-1", nummer: "KA-201", maId: MA, name: "Testperson", hinRueck: true, besonderheit: false, createdAt: "2026-10-17T16:00:00Z", schichtInfo: { baustelle: "Baustelle Nord", datum: "17.10.2026", uhrzeit: "18:00-06:00" }, kmBerechnet: 25.8, ...extra });
const FAELLE = {
  leer: { anfragen: [], saldo: 0, bewegungen: [] },
  abgelehnt: { anfragen: [A({ status: "abgelehnt", betragVorschlag: 4.13, ablehnungsgrund: "Test" })], saldo: 0, bewegungen: [] },
  offen: { anfragen: [A({ status: "eingereicht", betragVorschlag: 7.35 })], saldo: 0, bewegungen: [] },
  saldo: { anfragen: [A({ status: "abgeschlossen", betragVorschlag: 10.7, betragFreigegeben: 10.7 })], saldo: 12.4, bewegungen: [{ id: "bw", maId: MA, betrag: 12.4 }] },
};
const html = (fall, karte) => { KARTE = { "kraftstoff:ma_nachtraeglich": "ein", "kraftstoff:wochen_archiv": "an", ...karte }; KF = { laedt: false, ...FAELLE[fall] }; return renderToStaticMarkup(<TankMa me={{ id: MA, name: "Testperson" }} name="Testperson" mitKopf />); };
const AN = { [TANK_PREMIUM_SCHALTER]: "an" };
const pos = (h, t) => { const i = h.indexOf(t); expect(i, t).toBeGreaterThanOrEqual(0); return i; };
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

beforeEach(() => { MW = { weeksQ: { isLoading: false, isError: false, data: { tag: "x" } }, wochen: null, laedt: false, fehler: false, w: { weekTag: "14.12-20.12.26" }, z: null }; });

describe("hotfix:tank_ma_premium_1214", () => {
  it("① AUS : l'écran d'hier — aucune marque, l'ordre, l'aide et le Verlauf d'hier", () => {
    for (const k of [{}, { [TANK_PREMIUM_SCHALTER]: "ein" }, { [TANK_PREMIUM_SCHALTER]: "aus" }]) {
      KARTE = k; expect(tankPremiumAn(), JSON.stringify(k)).toBe(false);
      for (const fall of Object.keys(FAELLE)) {
        const h = html(fall, k);
        expect(h, fall).not.toMatch(/tkp-|data-tank-premium/);
        expect(pos(h, "Meine Woche · Kraftstoff")).toBeLessThan(pos(h, "Meine Anfragen"));
        expect(pos(h, "Meine Anfragen")).toBeLessThan(pos(h, "Mein Kraftstoff-Konto"));
        expect(h).toContain("Solange eine Anfrage nicht bearbeitet ist, kannst du sie korrigieren oder zurückziehen.");
        expect(h).toContain('style="padding-bottom:12px"');
        expect(h).toMatch(/<button class="mx-tkv" data-a="tkKonto">Verlauf ansehen \(\d\)<\/button>/);
      }
    }
    expect(tankPremiumAttr(false)).toEqual({});
  });

  it("② AN : Konto et Anfragen d'abord, carte vide = une ligne (même texte), aide sur une ligne, badge, Verlauf neutre", () => {
    KARTE = AN; expect(tankPremiumAn()).toBe(true);
    const h = html("abgelehnt", AN);
    expect(h).toContain('<header class="mx-top" data-tank-premium="1214">');
    expect(h).toContain('<div class="mx-page" data-tank-premium="1214">');
    expect(h, "la racine reste celle de kf-design-1211").toMatch(/^<div><header/);
    expect(pos(h, "Mein Kraftstoff-Konto")).toBeLessThan(pos(h, "Meine Anfragen"));
    expect(pos(h, "Meine Anfragen")).toBeLessThan(pos(h, "Meine Woche · Kraftstoff"));
    expect(pos(h, "Meine Woche · Kraftstoff")).toBeLessThan(pos(h, "Meine Wochen · Kraftstoff (Archiv)"));
    expect(h).toMatch(/<p class="tkp-zeile"><b>Meine Woche · Kraftstoff<\/b><small>KW 51<\/small><span>Diese Woche keine Fahrt mit Auto im Plan\.<\/span><\/p>/);
    expect(h).toMatch(/<p class="tkp-zeile" data-anker="kraftstoff.meine-wochen"><b>Meine Wochen · Kraftstoff \(Archiv\)<\/b><span>Noch keine archivierte Woche\.<\/span><\/p>/);
    expect(text(h)).toContain("Neueste zuerst · Fragen im Chat Kraftstoff");
    expect(h).not.toContain("in Team.");
    expect(h).toMatch(/<small class="tkp-badge">1<\/small>/);
    expect(h).toContain('<span class="mx-tkv tkp-still" aria-disabled="true">Verlauf: noch keine Buchung</span>');
    expect(h).not.toMatch(/<button class="mx-tkv"/);
    // un Verlauf qui existe reste un lien
    expect(html("saldo", AN)).toMatch(/<button class="mx-tkv" data-a="tkKonto">Verlauf ansehen \(1\)<\/button>/);
    // une Woche avec Fahrten : la carte entière, comme hier
    MW = { ...MW, z: { tage: [] } };
    const v = html("leer", AN);
    expect(v).not.toMatch(/<p class="tkp-zeile"><b>Meine Woche/);
    expect(v).toMatch(/<section class="mx-card"><div class="mx-sec-h"><h3>Meine Woche · Kraftstoff<\/h3>/);
  });

  it("⑤ solde > 0 (H2) : AN une phrase juste ; < 0 et 0 : les phrases d'hier ; AUS : la phrase d'hier même > 0", () => {
    const satz = (h) => /<button class="mx-tkk" data-a="tkKonto"><b[^>]*>[^<]*<\/b><span>([^<]*)<\/span>/.exec(h)[1];
    expect(satz(html("saldo", AN))).toBe("Guthaben zu deinen Gunsten. Fragen dazu im Chat Kraftstoff.");
    expect(satz(html("saldo", {})), "AUS : hier").toBe("Kein offener Betrag.");
    expect(satz(html("leer", AN)), "0 : hier").toBe("Kein offener Betrag.");
    FAELLE.minus = { anfragen: [], saldo: -3.2, bewegungen: [{ id: "bw", maId: MA, betrag: -3.2 }] };
    try {
      for (const k of [AN, {}]) expect(satz(html("minus", k))).toBe("Offene Differenz — wird mit der nächsten Freigabe verrechnet, sobald freigeschaltet.");
      expect(html("minus", AN)).toContain("\u22123,20");
    } finally { delete FAELLE.minus; }
    expect(html("saldo", AN)).toContain("12,40");
  });

  it("⑥ la feuille « Mein Konto » (H3) : AUS/AN × solde < 0, 0, > 0 — la phrase vient du parent, sinon celle d'hier", () => {
    const satz = (saldo, an) => {
      const prop = an && saldo > 0 ? TANK_GUTHABEN_SATZ : null;   // l'expression que TankMa passe (vérifiée dans sa source ci-dessous)
      const h = renderToStaticMarkup(<TankBlattKonto saldo={saldo} bewegungen={[]} lohnabzuege={[]} {...(an ? { saldoSatz: prop } : {})} />);
      return /<div class="mx-tkk big"><b[^>]*>[^<]*<\/b><span>([^<]*)<\/span>/.exec(h)[1];
    };
    const ALT_MINUS = "Offene Differenz — wird mit der nächsten Freigabe verrechnet, sobald freigeschaltet.";
    expect(satz(-3.2, false)).toBe(ALT_MINUS);
    expect(satz(0, false)).toBe("Kein offener Betrag.");
    expect(satz(12.4, false), "AUS : la phrase d'hier même > 0").toBe("Kein offener Betrag.");
    expect(satz(-3.2, true)).toBe(ALT_MINUS);
    expect(satz(0, true)).toBe("Kein offener Betrag.");
    expect(satz(12.4, true)).toBe(TANK_GUTHABEN_SATZ);
    // AUS à l'octet : sans prop, le même balisage qu'avec saldoSatz absent d'hier
    expect(renderToStaticMarkup(<TankBlattKonto saldo={12.4} bewegungen={[]} lohnabzuege={[]} />))
      .toBe(renderToStaticMarkup(<TankBlattKonto saldo={12.4} bewegungen={[]} lohnabzuege={[]} saldoSatz={null} />));
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/maB3/TankMa.jsx"), "utf8");
    expect(src).toContain("saldoSatz={P && u.saldo > 0 ? TANK_GUTHABEN_SATZ : null}");
    const k = fs.readFileSync(path.join(process.cwd(), "src/modules/maB3/TankBlattKonto.jsx"), "utf8");
    expect(k.split("\n").length - 1, "aucune ligne ajoutée").toBe(96);
    expect(k.split("\n")[2]).toContain("converti à la main depuis c009632a0d ; ne pas régénérer");
  });

  it("③ les quatre cas : montants, statuts et motifs identiques AUS / AN (affichage seul)", () => {
    const zahlen = (h) => (text(h).match(/[−-]?\d+,\d{2} €|abgelehnt|eingereicht|abgeschlossen|Ablehnungsgrund: Test|≈ [\d,]+ km/g) || []).sort();
    for (const fall of Object.keys(FAELLE)) expect(zahlen(html(fall, AN)), fall).toEqual(zahlen(html(fall, {})));
  });

  it("④ habit et bornes", () => {
    const css = fs.readFileSync(path.join(process.cwd(), "src/modules/maB3/tank-premium-1214.css"), "utf8");
    expect(css.match(/\b(?!1px)\d+(\.\d+)?px\b/g)).toBeNull();
    expect(css).not.toMatch(/#000\b|#000000/i);
    expect(css).toMatch(/var\(--mx-fs-/);
    for (const r of css.replace(/\/\*[\s\S]*?\*\//g, "").match(/[^{}]+\{/g).map((x) => x.trim()).filter((x) => !x.startsWith("@media")))
      expect(r, r).toContain('[data-tank-premium="1214"]');
    for (const f of ["src/modules/maB3/TankMa.jsx", "src/modules/maB3/tankPremium1214.jsx"]) {
      const s = fs.readFileSync(path.join(process.cwd(), f), "utf8");
      expect(s, f).not.toMatch(/<select|type="date"|type="time"|datetime-local/);
      expect(s, f).not.toMatch(/\blohn\w*\.js|lohnsaetze/i);
    }
    expect(fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8")).not.toMatch(/tank_ma_premium|tankPremium/);
    expect(fs.readFileSync(path.join(process.cwd(), "src/modules/maB3/TankMa.jsx"), "utf8").split("\n").length - 1).toBe(387);
  });
});
