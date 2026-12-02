// ============================================================
//  N°1021 (22.11.2026) — la confirmation du serveur, pièce par pièce, et
//  ce que la carte de l'ordre montre. Clé josan:plan_bestaetigt_1122.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { rueckgaengigPlan, SCHRITT_STAND } from "../../../lib/assistent/auftragLauf.js";
import AuftragKarte from "../components/AuftragKarte.jsx";
import {
  PLAN_BESTAETIGT_SCHALTER, PLAN_BESTAETIGT_REFUS, planBestaetigtAn, planSchreibGemeldet,
  planBestaetigungTuer, planBestaetigungFuer, serverRefusText, istBewiesenerRefus,
} from "../planBestaetigt.js";

const TAG = "2026-11-23";
const SERVER_SATZ = "Mitarbeiter nicht planbar (Plansperre: Nachweis fehlt oder abgelaufen) — eine gesperrte Person kann nicht eingeplant werden. Die Woche wurde nicht übernommen, nichts wurde gespeichert.";
beforeEach(() => { _readFromFuerBank({}); });

describe("n°1021 · la clé", () => {
  it("éteinte par défaut ; « an » seul l'allume ; éteinte, la porte n'a pas d'adaptateur", () => {
    expect(PLAN_BESTAETIGT_SCHALTER).toBe("josan:plan_bestaetigt_1122");
    const h = { bestaetigung: planBestaetigungTuer({ fertig: async () => true }) };
    expect(planBestaetigtAn()).toBe(false);
    expect(planBestaetigungFuer(h)).toBeNull();
    for (const v of ["ein", "AN", true, 1, "aus"]) { _readFromFuerBank({ [PLAN_BESTAETIGT_SCHALTER]: v }); expect(planBestaetigtAn(), String(v)).toBe(false); }
    _readFromFuerBank({ [PLAN_BESTAETIGT_SCHALTER]: "an" });
    expect(planBestaetigtAn()).toBe(true);
    expect(planBestaetigungFuer(h)).toBe(h.bestaetigung);
    expect(planBestaetigungFuer({}), "hôte sans confirmation : comme avant").toBeNull();
  });
});

describe("n°1021 · ce que la file a rendu", () => {
  const tuer = (o = {}) => planBestaetigungTuer({ fertig: async () => true, ...o });
  it("écrit, ou déjà identique en base → confirmé", async () => {
    const t = tuer(); let seit = t.marke();
    planSchreibGemeldet(TAG, null, { gespeichert: true });
    expect(await t.warten(TAG, seit)).toEqual({ ok: true });
    seit = t.marke(); planSchreibGemeldet(TAG, null, { gespeichert: false, unveraendert: true });
    expect(await t.warten(TAG, seit)).toEqual({ ok: true });
  });
  it("refus du serveur → sa phrase, « nichts wurde gespeichert », et `hart`", async () => {
    const t = tuer(); const seit = t.marke();
    planSchreibGemeldet(TAG, Object.assign(new Error(SERVER_SATZ), { code: "nicht_planbar" }), null);
    const r = await t.warten(TAG, seit);
    expect(r).toMatchObject({ ok: false, hart: true, refus: { code: "nicht_planbar", text: SERVER_SATZ } });
  });
  it("R1 · délai (frist/408) ou erreur réseau : « nicht bestätigt », PAS `hart`, pas de « nichts wurde gespeichert »", async () => {
    const weich = [
      Object.assign(new Error("Schreiben hat nicht geantwortet: plan:week:" + TAG), { status: 408, frist: true }),
      new TypeError("Failed to fetch"),
      new Error("NetworkError when attempting to fetch resource."),
      Object.assign(new Error("plan_woche_schreiben: unbekannt"), { code: "unbekannt", kaesten: [] }),
      Object.assign(new Error("bank"), { status: 503 }),
      Object.assign(new Error("x"), { status: 408, code: "nicht_planbar", frist: true }),
    ];
    for (const e of weich) {
      expect(istBewiesenerRefus(e), e.message).toBe(false);
      const t = tuer(); const seit = t.marke();
      planSchreibGemeldet(TAG, e, null);
      const r = await t.warten(TAG, seit);
      expect(r, e.message).toEqual({ ok: false, hart: false, refus: PLAN_BESTAETIGT_REFUS.nicht_bestaetigt });
      expect(r.refus.text).not.toMatch(/nichts wurde gespeichert/);
    }
  });
  it("R1 · refus PROUVÉS : Plansperre, refus dans le corps, 409, 42501/403 → `hart`", () => {
    for (const e of [
      Object.assign(new Error(SERVER_SATZ), { code: "nicht_planbar" }),
      Object.assign(new Error("x: nicht_planbar: y"), { code: "42501", hint: "plan.sperre_serveur" }),
      Object.assign(new Error("Kasten geändert"), { code: "kasten_geaendert", kaesten: [1] }),
      Object.assign(new Error("Monat abgeschlossen"), { code: "monat_geschlossen", kaesten: [] }),
      Object.assign(new Error("conflict"), { status: 409 }),
      Object.assign(new Error("permission denied"), { code: "42501" }),
      Object.assign(new Error("forbidden"), { status: 403 }),
    ]) expect(istBewiesenerRefus(e), e.message).toBe(true);
    for (const x of [null, undefined, "x", 0]) expect(istBewiesenerRefus(x)).toBe(false);
  });
  it("409 / 42501 / toute erreur : la phrase finit toujours par « nichts wurde gespeichert »", () => {
    expect(serverRefusText(Object.assign(new Error("Die Woche wurde inzwischen geändert."), { code: "409" }))).toBe("Die Woche wurde inzwischen geändert — nichts wurde gespeichert.");
    expect(serverRefusText(Object.assign(new Error("x"), { code: "42501" }), () => "Keine Berechtigung für diese Änderung")).toBe("Keine Berechtigung für diese Änderung — nichts wurde gespeichert.");
    expect(serverRefusText(null)).toMatch(/nichts wurde gespeichert/);
    expect(serverRefusText(new Error(SERVER_SATZ))).toBe(SERVER_SATZ);
    expect(serverRefusText(new Error("roh"), () => { throw new Error("kaputt"); })).toBe("roh — nichts wurde gespeichert.");
  });
  it("une annonce plus VIEILLE que le geste ne confirme rien ; une autre semaine non plus", async () => {
    const t = tuer();
    planSchreibGemeldet(TAG, null, { gespeichert: true });
    const seit = t.marke();
    expect((await t.warten(TAG, seit)).refus).toBe(PLAN_BESTAETIGT_REFUS.nicht_bestaetigt);
    planSchreibGemeldet("2026-11-30", null, { gespeichert: true });
    expect((await t.warten(TAG, seit)).ok).toBe(false);
  });
  it("file muette, file qui lève, `abgelehnt`, résultat vide → jamais confirmé", async () => {
    let seit = tuer().marke(); planSchreibGemeldet(TAG, null, { gespeichert: true });
    expect((await planBestaetigungTuer({}).warten(TAG, seit)).ok).toBe(false);
    expect((await tuer({ fertig: async () => false }).warten(TAG, seit)).ok).toBe(false);
    expect((await tuer({ fertig: async () => { throw new Error("x"); } }).warten(TAG, seit)).ok).toBe(false);
    seit = tuer().marke(); planSchreibGemeldet(TAG, null, { gespeichert: false, abgelehnt: true });
    expect(await tuer().warten(TAG, seit)).toMatchObject({ ok: false, hart: true });
    seit = tuer().marke(); planSchreibGemeldet(TAG, null, null);
    expect(await tuer().warten(TAG, seit)).toMatchObject({ ok: false, hart: false, refus: PLAN_BESTAETIGT_REFUS.nicht_bestaetigt });
  });
  it("hors-ligne : la semaine attend dans la file de l'appareil → « wartet », l'écran n'est pas remis", async () => {
    const t = tuer({ ausstehend: () => [{ key: "plan:week:" + TAG }] }); const seit = t.marke();
    planSchreibGemeldet(TAG, null, { gespeichert: true });
    expect(await t.warten(TAG, seit)).toMatchObject({ ok: false, hart: false, refus: PLAN_BESTAETIGT_REFUS.wartet });
  });
  it("l'annonce ne lève jamais", () => { expect(() => planSchreibGemeldet(undefined, undefined, undefined)).not.toThrow(); });
});

describe("n°1021 · la carte de l'ordre", () => {
  const befehl = { titel: "Plane Berta Muster", auftrag: { id: "a1", vorschau: ["Berta Muster in den Plan schreiben"] } };
  it("refus : « Nicht vollständig ausgeführt », la phrase du serveur, AUCUN « rückgängig »", () => {
    const lauf = { ok: false, refus: null, spur: true, rueckgaengig: [],
      bericht: [{ porte: "planSchreiben", text: "Die Person in den Plan schreiben", stand: SCHRITT_STAND.GESCHEITERT, refus: { code: "tuer_verweigert", text: SERVER_SATZ } }] };
    expect(rueckgaengigPlan(lauf)).toEqual([]);
    const html = renderToStaticMarkup(createElement(AuftragKarte, { befehl, lauf, stand: "lauf", onZurueck: () => {} }));
    expect(html).toContain("Nicht vollständig ausgeführt");
    expect(html).toContain("nicht durchgeführt");
    expect(html).toContain("nichts wurde gespeichert");
    expect(html).not.toContain(">Ausgeführt.");
    expect(html).not.toContain("assistent.befehl.zurueck");
  });
  it("confirmé : « Ausgeführt », « durchgeführt », et le retour est offert", () => {
    const schritt = { porte: "planSchreiben", text: "Die Person in den Plan schreiben", args: {}, ergebnis: { ok: true } };
    const lauf = { ok: true, refus: null, spur: true, rueckgaengig: [schritt], bericht: [{ ...schritt, stand: SCHRITT_STAND.DURCH }] };
    const html = renderToStaticMarkup(createElement(AuftragKarte, { befehl, lauf, stand: "lauf", onZurueck: () => {} }));
    expect(html).toContain("Ausgeführt. Was geschehen ist:");
    expect(html).toContain('data-anker="assistent.befehl.zurueck"');
  });
});

describe("n°1021 · la forme", () => {
  it("App.jsx, styles.js, roles.js gardent leurs bornes ; l'hôte annonce et prête la confirmation aux deux fils", () => {
    const zeilen = (p) => readFileSync(p, "utf8").split("\n").length - 1;
    expect(zeilen("src/legacy/App.jsx")).toBe(22520);
    expect(zeilen("src/styles.js")).toBe(21441);   // rouges-1202 : 21 440 + l'import de MOBIL-A (30.11, f0c191eabd) ; styles.js non touché
    expect(zeilen("src/lib/roles.js")).toBe(1901);
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    expect(app.split("planSchreibGemeldet(").length - 1).toBe(2);
    expect(app.split("bestaetigung:planBestaetigungTuer(").length - 1).toBe(4);
  });
});
