// ============================================================
//  REPRISE 15.12.2026 — hotfix:chiffres_regler_1215, clé AN : chaque chiffre de la zone « Regler » a sa base et ses
//  additions tiennent. Monde INVENTÉ (welt.js) qui reproduit les cas relevés en prod le 15.12 ; valeurs en or calculées à
//  la main (commentaire à côté de chaque attente). Rouge sur cea39e9d30 (la prod), vert après.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as SK from "../../lib/schalterKarte.js";
import { KEY, SELBST, HEUTE, AUTONOMIE, AUTONOMIE_GEMESSEN, STUFE5, MATRIX, AUTOPILOT } from "./welt.js";

const S5 = { wert: null };
vi.mock("../../modules/zwillingRegler/stufe5/useStufe5.js", async (orig) => ({ ...(await orig()), useStufe5: () => S5.wert }));

const { default: AutopilotKarte } = await import("../../modules/tagesbericht/components/AutopilotKarte.jsx");
const { cockpitSicht } = await import("../../modules/tagesbericht/netzCockpit.js");
const { default: SelbstWahl } = await import("../../modules/zwillingRegler/selbst/SelbstWahl.jsx");
const { vorschauSatz } = await import("../../modules/zwillingRegler/selbst/selbst.js");
const { default: AutonomiePremium } = await import("../../modules/zwillingRegler/reglerPremium/AutonomiePremium.jsx");
const { UebersichtPremium } = await import("../../modules/zwillingRegler/reglerPremium/UebersichtVerlaufPremium.jsx");
const { default: RegelkreisPremium } = await import("../../modules/zwillingRegler/premium/RegelkreisPremium.jsx");

const PROD = JSON.parse(readFileSync(new URL("./fixtures/carte-prod-1215.json", import.meta.url), "utf8"));
const karte = (k) => { _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); };
const R = (C, p) => renderToStaticMarkup(createElement(C, p));
const text = (html) => html.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");
const s5 = () => ({ P5: null, holen: async () => {}, je: Object.fromEntries(STUFE5.zeilen.map((z) => [z.id, z])), darfSetzen: true, darfZurueck: true });
const id = (i) => `0000000${i}-0000-4000-8000-00000000000${i}`;
const welt = () => ({
  laufend: [], heute: "2026-12-15", leitung: { offen: [], entschieden: [], testmodus: false }, echt: { echt: true, alles: true, automatisch: true }, versionen: null,
  vorschlaege: [1, 2, 3, 4].map((i) => ({ id: id(i), nr: 1, tun: "melden", stufe: 1, anlass: "Tankbeleg fehlt (erfunden)", quelle: null, draht_id: null, ablauf_id: "tankbeleg", erstellt_am: "2026-12-15T08:00:00Z" })),
  automatik: { ...HEUTE(13), einspruch: 2, menschlich: [], mensch: [{ id: id(1), grund: "einspruch" }, { id: id(2), grund: "einspruch" }, { id: id(3), grund: "einspruch" }, { id: id(4), grund: "lohn" }] },
});

beforeEach(() => { karte({ ...PROD, [KEY]: "an" }); S5.wert = null; });

describe("Autopilot (Cockpit « Abläufe · Netz »)", () => {
  it("cockpitSicht porte le nombre de cartes en Einspruch de « Wartet auf dich »", () => {
    const s = cockpitSicht(welt());
    expect(s.autopilot.warten).toBe(4);                // 3 Einspruch + 1 Lohn
    expect(s.autopilot.warten_einspruch).toBe(3);      // or : les 3 cartes « einspruch »
    expect(s.zahlen.erledigt).toBe(13);                // la valeur du serveur corrigé (4 gestes + 9 Vorschläge)
  });
  it("la carte : 65 = 12 + 53 ; « Einspruch läuft » = 53 de la liste + 27 du Netz = 80 ; le clic montre les 53", () => {
    const h = text(R(AutopilotKarte, { autopilot: { ...AUTOPILOT, warten_einspruch: 53 } }));
    expect(h).toContain("|13|Heute automatisch ausgeführt (laut Protokoll)|");
    expect(h).toContain("|Wartet wirklich auf dich|65|12 entscheidest du · 53 mit laufendem Einspruch|");   // 65 − 53 = 12
    expect(h).toContain("|Einspruch läuft|80|53 in „Wartet auf dich“ · 27 Schritte des Netzes (nicht in der Liste) · Ohne Nein macht das Netz es nach 24 Std. selbst.|");   // 53 + 27 = 80
    expect(R(AutopilotKarte, { autopilot: { ...AUTOPILOT, warten_einspruch: 53 } })).toContain('title="Zeigt 53 die Schritte mit laufendem Einspruch"');   // le libellé de cockpitZiel (kachelKnopf1214), avec le nombre de la liste
    expect(h).not.toContain("Stunden selbst");
  });
  it("aucun Einspruch dans la liste, 27 du Netz : rien à ouvrir, la tuile le dit", () => {
    const html = R(AutopilotKarte, { autopilot: { ...AUTOPILOT, warten: 12, warten_einspruch: 0 } });
    expect(text(html)).toContain("|Einspruch läuft|27|27 Schritte des Netzes (nicht in der Liste) · Ohne Nein macht das Netz es nach 24 Std. selbst.|");
    expect(html).toContain('title="Nichts zu öffnen — die Schritte des Netzes stehen nicht in der Liste"');
  });
});

describe("Selbstständigkeit", () => {
  it("Stufe 3 : 0 + 661 + 104 = 765 (plus 661 comptés deux fois)", () => {
    const v3 = SELBST.vorschau[2];
    expect(vorschauSatz(v3)).toBe("0 Aktionen dürfen von allein laufen (eingestellt) · 661 nach deinem Ja · 104 bleiben bei dir: Projekte, deine Zeilen, Lohn");   // 765 − 661 = 104
    expect(vorschauSatz(SELBST.vorschau[3])).toBe("661 Aktionen dürfen von allein laufen (eingestellt) · 104 bleiben bei dir: Projekte, deine Zeilen, Lohn");
    expect(vorschauSatz(SELBST.vorschau[0])).toBe("0 Aktionen dürfen von allein laufen (eingestellt) · 765 bleiben bei dir: deine Stufe, Projekte, deine Zeilen, Lohn");
  });
  it("« 765 Aktionen im Katalog », le compteur dit qu'il ne couvre que le Netz des Abläufe ; jamais un faux 0", () => {
    const v4 = SELBST.vorschau[3];
    expect(vorschauSatz(v4, HEUTE(13))).toBe("661 Aktionen dürfen von allein laufen (eingestellt) · 104 bleiben bei dir: Projekte, deine Zeilen, Lohn · 765 Aktionen im Katalog, heute 13 durch das Netz der Abläufe ausgeführt (laut Protokoll)");
    expect(vorschauSatz(v4, { fehler: "x" })).toContain("765 Aktionen im Katalog, heute: nicht gelesen");
    const h = text(R(SelbstWahl, { start: SELBST, heuteStart: HEUTE(13) }));
    expect(h).toContain("|765 Aktionen im Katalog, heute 13 durch das Netz der Abläufe ausgeführt (laut Protokoll)|");
    expect(h).not.toContain("Katalogeinträge");
    expect(text(R(SelbstWahl, { start: SELBST, heuteStart: null }))).toContain("|765 Aktionen im Katalog, heute: nicht gelesen|");
  });
});

describe("Autonomie premium", () => {
  it("rien de mesuré : « nicht gemessen », jamais « 0 ausgeführt » ni « 0 bereit »", () => {
    const h = text(R(AutonomiePremium, { P: {}, melden: () => {}, start: AUTONOMIE }));
    expect(h).toContain("|nicht gemessen|Zeilen mit Verlauf bereit für Stufe 3 oder 4|10 Zeilen im Katalog · 3 jederzeit auf Stufe 2 · noch kein Lauf gemessen|");   // 3 lignes Stufe 1 sous une Obergrenze ≥ 2
    expect(h).toContain("|Verlauf 4 Wochen: nicht gemessen|");
    expect(h).not.toContain("0 ausgeführt");
    expect(h).not.toContain("bereit für mehr|");
  });
  it("une ligne mesurée : les vrais nombres reviennent, 0 bereit est un vrai 0", () => {
    const h = text(R(AutonomiePremium, { P: {}, melden: () => {}, start: AUTONOMIE_GEMESSEN }));
    expect(h).toContain("|0|Zeilen mit Verlauf bereit für Stufe 3 oder 4|10 Zeilen im Katalog · 3 jederzeit auf Stufe 2|");
    expect(h).toContain("|Verlauf 4 Wochen: 12 ausgeführt · 1 korrigiert · 0 Fehler|");
  });
  it("Stufe 5 : 3 lignes à seuil, 0 libérable, 0 sur Stufe 5", () => {
    S5.wert = s5();
    const h = text(R(AutonomiePremium, { P: {}, melden: () => {}, start: AUTONOMIE }));
    expect(h).toContain("passt eigene Schwellen an (3 Zeilen mit eigener Schwelle, 0 davon jetzt freigebbar, 0 auf Stufe 5)");
    expect(h).not.toContain("Zeilen möglich");
  });
});

describe("Übersicht premium", () => {
  it("8 = attributions ligne × profil, dit comme tel", () => {
    const h = text(R(UebersichtPremium, { daten: { matrix: MATRIX } }));
    expect(h).toContain("|Zeilen je Profil (zusammen)|8|eine Zeile zählt in jedem ihrer Profile|");   // 3 + 3 + 2
    expect(h).not.toContain("|Katalogzeilen|");
  });
});

describe("Mein Regelkreis premium (RegelkreisPremium) — l'unité est « Std. », jamais « h »", () => {
  const rk = (x) => ({ rolle: "Rolle (erfunden)", gelesen: true, faelle: 0, stunden: null, geschaetzt: false, ziele: [], glieder: [], aktionen: [], alleWahr: true, ...x });
  const geh = () => undefined;
  it("0 Std. (nichts blockiert) et ≈ 12,5 Std. (geschätzt) ; AN = AUS à l'octet (einheitText rendait déjà « Std. »)", () => {
    for (const r of [rk({}), rk({ faelle: 3, stunden: 12.5, geschaetzt: true, alleWahr: false })]) {
      const an = R(RegelkreisPremium, { r, drole: "disposition", geh });
      expect(text(an)).toMatch(r.faelle ? /\|≈ 12,5 Std\.\|blockiert an deinem Glied · geschätzt\|/ : /\|0 Std\.\|nichts blockiert\|/);
      expect(text(an)).not.toMatch(/\d h\b/);
      karte({ ...PROD, [KEY]: "aus" });
      expect(R(RegelkreisPremium, { r, drole: "disposition", geh })).toBe(an);
      karte({ ...PROD, [KEY]: "an" });
    }
  });
});
