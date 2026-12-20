// ============================================================
//  Z1 · Q3 (13.12.2026) — le reste du concept, ch. 7 et 8, sous zwilling:q3_konzept_1213.  DONNÉES INVENTÉES.
//   ① AUS (absente / « aus » / « AN ») : les écrans d'hier, au caractère près ;
//   ② l'onglet actif du Planungs-Assistent lisible en sombre (constat Q3 : 1,03:1 → 12,6:1, mesuré dans la scène) ;
//   ③ G5 : le plan envoyé tire les modules ensemble ;
//   ④ A1 : le Planungsassistent reçoit le Soll de couverture de la boucle ;
//   ⑤ R3 : Unterkunft et Fahrgemeinschaft connaissent le plan proposé avant qu'il soit écrit ;
//   ⑥ A8 : les propositions suivent le plan (l'envoi fait relire les modules qui en dépendent) ;
//   ⑦ O2 : le Vorausblick donne la Machbarkeit et la Wochenprognose Kraftstoff des semaines à venir ;
//   ⑩ 147/169 : le plan envoyé fait relire le Fuhrpark (véhicules affectés aux besoins « Auto »), sinon « nicht gemessen ».
//   ⑪ 167 : une Schicht relie personne, chantier, position du LV, LN et heures (drill-down de la Kette).
//   ⑫ 138 / O6 : la Bilanz « Gerettete Stunden » mesure les heures sur les Schichten du plan, plus seulement les cas.
//   ⑬ 135 / O3 : Personal, Material et Fahrgemeinschaft dans UNE liste rangée par heures en jeu (Planungsassistent).
// ============================================================
import "../../../__tests__/_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { itMitPaie, describeMitPaie } from "../../../__tests__/_kasten-ohne-paie/kasten.js";
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const Q3 = "zwilling:q3_konzept_1213";
const WURZEL = path.resolve(__dirname, "../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const PANEL = { kandidaten: ["Testperson A"], ctx: { sd: { mitarbeiter: [] } }, baustelle: "Baustelle Nord", sektionStart: "kandidaten", onEinplanen: () => {} };
const panel = async (karte) => {
  await lade(karte);
  const { default: AssistentPanel } = await import("../../einsatzsteuerung/components/AssistentPanel.jsx");
  return r(h(AssistentPanel, PANEL));
};

describe("① AUS = hier", () => {
  it("la clé est éteinte par défaut et ne s'allume que sur « an »", async () => {
    for (const karte of [{}, { [Q3]: "aus" }, { [Q3]: "AN" }, { [Q3]: "1" }]) {
      await lade(karte);
      const { q3An } = await import("../q3/schalter.js");
      expect(q3An(), JSON.stringify(karte)).toBe(false);
    }
    await lade({ [Q3]: "an" });
    expect((await import("../q3/schalter.js")).q3An()).toBe(true);
  });
  it("Planungs-Assistent : AUS rend le même texte que sans clé, sans feuille ajoutée", async () => {
    const ohne = await panel({});
    for (const karte of [{ [Q3]: "aus" }, { [Q3]: "AN" }]) expect(await panel(karte)).toBe(ohne);
    expect(ohne).not.toContain("q3-tab-stil");
  });
});

describe("② l'onglet actif lisible en sombre", () => {
  it("AN : la feuille du panneau rend le texte de l'onglet actif blanc, dans ce panneau seulement", async () => {
    const html = await panel({ [Q3]: "an" });
    expect(html).toContain('data-anker="q3-tab-stil"');
    const { Q3_TAB_CSS } = await import("../q3/stil.js");
    expect(Q3_TAB_CSS).toBe('[data-theme="dark"] .w4a-seg.seg button.chip-pick.on{color:#fff}');
    // l'ajout tient sur une ligne existante de l'hôte
    expect(lies("src/modules/einsatzsteuerung/components/AssistentPanel.jsx"))
      .toContain('{q3An() ? <style data-anker="q3-tab-stil">{Q3_TAB_CSS}</style> : null}<div className="w4a-seg seg" data-anker="w4-assistent-sektionen" role="tablist">');
  });
  it("le contraste : blanc sur le point le plus clair du bleu nuit (#233350) ≥ 4,5:1", () => {
    const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
    const k = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
    expect(k("#FFFFFF", "#233350")).toBeGreaterThan(4.5);
    expect(k("#1A1206", "#233350")).toBeLessThan(1.5);   // l'état d'avant : illisible
  });
});

describe("③ G5 — le plan envoyé tire Unterkunft, Material, Fahrgemeinschaft, Fuhrpark et Projekte ensemble", () => {
  const WELT = {
    unterkunftFehlt: [{ baustelle: "Baustelle Nord", sid: "s1" }, { baustelle: "Baustelle Süd", sid: "s2" }],
    fahrtNachPlanaenderung: [],
    lvAlarm: [{ id: "p1", name: "Baustelle Nord Los 2" }],
    // materialNichtBereit absente : la source n'a pas répondu
  };
  const EINS = [{ name: "Testperson A", baustelle: "Baustelle Nord" }, { name: "Testperson B", baustelle: "baustelle nord" }, { name: "Testperson C", baustelle: "Baustelle Ost" }];
  it("pur : chaque module dit offen / frei / nicht gemessen, jamais un zéro inventé", async () => {
    await lade({});
    const { mitziehen, baustellenDerSendung, MITZIEHEN } = await import("../q3/mitziehen.js");
    expect(MITZIEHEN.map((m) => m.modul)).toEqual(["unterkunft", "material", "fahrgemeinschaft", "fuhrpark", "projekte"]);
    const orte = baustellenDerSendung(EINS);
    expect(orte).toEqual(["Baustelle Nord", "Baustelle Ost"]);
    const z = Object.fromEntries(mitziehen(WELT, orte).map((x) => [x.modul, x]));
    expect(z.unterkunft).toMatchObject({ stand: "offen", zahl: 1 });            // Nord oui, Ost non ; Süd n'est pas dans l'envoi
    expect(z.fahrgemeinschaft).toMatchObject({ stand: "frei", zahl: 0 });
    expect(z.material).toMatchObject({ stand: "ungemessen", zahl: null });
    expect(z.fuhrpark).toMatchObject({ stand: "ungemessen", zahl: null });
    expect(z.fuhrpark.text).toContain("nicht gemessen");
    expect(z.projekte.stand).toBe("offen");                                     // Nord Los 2 ; Ost : Los non rattachable → le tout « offen », reste dit
    expect(mitziehen(null, orte).every((x) => x.stand === "ungemessen" && x.zahl === null)).toBe(true);
    expect(mitziehen(WELT, []).every((x) => x.stand === "ungemessen")).toBe(true);
  });
  it("AUS : rien n'est déposé à l'envoi, la carte ne rend rien", async () => {
    await lade({});
    const { sendungMelden, sendungJetzt } = await import("../q3/mitgezogenStand.js");
    expect(sendungMelden({ tag: "KW51" }, EINS)).toBe(false);
    expect(sendungJetzt()).toBeNull();
    const { default: Mitgezogen } = await import("../q3/Mitgezogen.jsx");
    expect(r(h(Mitgezogen, { weekTag: "KW51" }))).toBe("");
  });
  it("AN : après l'envoi de la semaine, la carte la dit — pas pour une autre semaine, aucun nom de personne", async () => {
    await lade({ [Q3]: "an" });
    const { zwillingMelden } = await import("../etape5/zwillingStand.js");
    zwillingMelden({ profil: "einsatzleiter", view: "plan", welt: WELT, band: null });
    const { sendungMelden } = await import("../q3/mitgezogenStand.js");
    const { default: Mitgezogen } = await import("../q3/Mitgezogen.jsx");
    expect(r(h(Mitgezogen, { weekTag: "KW51" }))).toBe("");                     // rien envoyé encore
    expect(sendungMelden({ tag: "KW51" }, EINS, new Date("2026-12-13T08:00:00Z"))).toBe(true);
    const html = r(h(Mitgezogen, { weekTag: "KW51" }));
    expect(html).toContain('data-anker="zwilling.q3.mitgezogen"');
    expect(html).toContain("Mit dem Plan mitgezogen");
    expect(html).toContain("Gesendet für: Baustelle Nord, Baustelle Ost");
    expect(html).toMatch(/data-modul="unterkunft" data-stand="offen"/);
    expect(html).toMatch(/data-modul="fuhrpark" data-stand="ungemessen"/);
    expect(html).not.toContain("Testperson");
    expect(html).not.toMatch(/<select|type="date"/);
    expect(r(h(Mitgezogen, { weekTag: "KW52" }))).toBe("");
  });
  it("l'hôte : deux lignes existantes de « Plan senden », l'envoi réussi seulement", () => {
    const k = lies("src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx");
    expect(k).toContain(".then((ok) => { if (ok === true) sendungMelden(week, lage.einsaetze); return ok; }).then((ok) => { if (ok === true) planGesendetMelden(week, lage.zuSenden); return ok; }).catch(");
    expect(k).toContain('{n > 0 && <ImpaktVorschau geste="plan_senden" lage={lage} />}<Mitgezogen weekTag={week.tag} />');
  });
});

describe("④ A1 — le Planungsassistent reçoit le Soll de couverture de la boucle (maillon 2 « Geplant »)", () => {
  // Lundi 06–14 : deux personnes et un poste ouvert ; mardi 06–14 : un poste ouvert. Le brouillon pourvoit le lundi.
  const woche = () => {
    const tage = Array.from({ length: 7 }, () => ({}));
    tage[0].uhrzeit = "06:00-14:00"; tage[1].uhrzeit = "06:00-14:00";
    const pers = [{ perDay: { 0: { gemeldet: "Testperson A", funktion: "150" } } }, { perDay: { 0: { gemeldet: "Testperson B", funktion: "150" } } }, { perDay: { 0: { funktion: "150" }, 1: { funktion: "150" } } }];
    return { tag: "KW51-erfunden", monday: "2026-12-14", blocks: [{ titles: ["Baustelle Nord", "Baustelle Nord", "", "", "", "", ""], days: tage, pers }] };
  };
  const zeilenVon = async (week) => {
    const { offenePosten } = await import("../../../lib/planung/wochenVorschlag.js");
    return offenePosten(week).map((p, i) => ({ ...p, vorschlag: i === 0 ? "Testperson C" : null }));
  };
  it("le Soll : Leitung (glied:2, anteil) d'abord, sinon le Startwert ; l'origine et une lecture tombée sont dites", async () => {
    await lade({});
    const { abdeckungsSoll } = await import("../q3/abdeckung.js");
    expect(abdeckungsSoll({ soll: [{ ziel: "glied:2", wert: 0.7, einheit: "anteil", art: "bestaetigt", stand: "2026-12-12T08:00:00Z" }] })).toMatchObject({ wert: 0.7, quelle: "leitung", bestaetigt: true, gelesen: true });
    expect(abdeckungsSoll({ soll: [{ ziel: "glied:3", wert: 0.5, einheit: "anteil" }, { ziel: "glied:2", wert: 8, einheit: "stunden" }] })).toMatchObject({ wert: 1, quelle: "start", gelesen: true });
    expect(abdeckungsSoll({ fehler: true, code: "55000" })).toMatchObject({ wert: 1, quelle: "start", gelesen: false, code: "55000" });
  });
  itMitPaie("pur : Schichten + postes ouverts de la semaine contre « Geplant » avec le brouillon ; heure inconnue = nicht gemessen", async () => {
    await lade({});
    const { abdeckungsSoll, abdeckungsLage, abdeckungsText } = await import("../q3/abdeckung.js");
    const week = woche(); const zeilen = await zeilenVon(week);
    const start = abdeckungsLage(abdeckungsSoll({ soll: [] }), { week, zeilen });
    expect(start).toMatchObject({ basisStunden: 32, geplantStunden: 24, vorgeschlagenStunden: 8, anteil: 0.75, fehlenStunden: 8, stand: "darunter" });
    const n = (x) => x.replace(/\u00a0/g, " ");   // les unités tiennent au nombre par une espace insécable
    const t = abdeckungsText(start);
    expect(t.satz).toContain("24\u00a0Std.");
    expect(n(t.satz)).toBe("Mit dem Vorschlag 24 Std. von 32 Std. geplant (75 %) — für das Soll von 100 % fehlen 8 Std.");
    expect(t.herkunft).toContain("Startwert des Konzepts");
    const neunzig = abdeckungsLage(abdeckungsSoll({ soll: [{ ziel: "glied:2", wert: 0.9, einheit: "anteil", art: "bestaetigt" }] }), { week, zeilen });
    expect(n(abdeckungsText(neunzig).satz)).toContain("für das Soll von 90 % fehlen 4,8 Std.");
    expect(abdeckungsText(neunzig).herkunft).toBe("Von der Leitung festgelegt (bestätigt)");
    const leitung = abdeckungsLage(abdeckungsSoll({ soll: [{ ziel: "glied:2", wert: 0.7, einheit: "anteil", art: "ersetzt" }] }), { week, zeilen });
    expect(leitung).toMatchObject({ stand: "erreicht", fehlenStunden: 0 });
    expect(abdeckungsText(leitung).herkunft).toBe("Von der Leitung festgelegt");
    const ohneZeit = woche(); ohneZeit.blocks[0].days[1].uhrzeit = ""; ohneZeit.blocks[0].days[1].kunde = "Kunde X";
    const u = abdeckungsLage(abdeckungsSoll({ soll: [] }), { week: ohneZeit, zeilen: await zeilenVon(ohneZeit) });
    expect(u).toMatchObject({ stand: "ungemessen", anteil: null, fehlenStunden: null });
    expect(abdeckungsText(abdeckungsLage(abdeckungsSoll({ fehler: true }), { week, zeilen })).herkunft).toContain("gerade nicht lesbar");
    expect(abdeckungsLage(abdeckungsSoll({ soll: [] }), { week: null, zeilen: [] }).stand).toBe("leer");
  });
  itMitPaie("AUS : aucun nœud, aucune lecture du Soll ; AN : la carte, sans nom de personne ; le Soll lu une fois par séance", async () => {
    await lade({});
    let gelesen = 0;
    const A = await import("../q3/AbdeckungSoll.jsx");
    A.abdeckungLeserSetzen(async () => { gelesen += 1; return { soll: [] }; });
    const week = woche(); const zeilen = await zeilenVon(week);
    expect(r(h(A.default, { week, zeilen }))).toBe("");
    expect(gelesen).toBe(0);
    await lade({ [Q3]: "an" });
    const B = await import("../q3/AbdeckungSoll.jsx");
    const { abdeckungsSoll, abdeckungsLage } = await import("../q3/abdeckung.js");
    const html = r(h(B.AbdeckungKarte, { lage: abdeckungsLage(abdeckungsSoll({ soll: [] }), { week, zeilen }) }));
    expect(html).toContain('data-anker="zwilling.q3.abdeckung"');
    expect(html).toContain('data-stand="darunter"');
    expect(html).toContain("Abdeckung gegen das Soll");
    expect(html).toContain("8\u00a0Std. unter Soll");
    expect(html).not.toContain("Testperson");
    expect(html).not.toMatch(/<select|type="date"/);
    let n = 0;
    B.abdeckungLeserSetzen(async () => { n += 1; return { soll: [] }; });
    await Promise.all([B.abdeckungLesen(), B.abdeckungLesen()]); await B.abdeckungLesen();
    expect(n).toBe(1);
    B.abdeckungLeserSetzen(async () => { throw Object.assign(new Error("x"), { code: "55000" }); });
    expect(await B.abdeckungLesen()).toEqual({ fehler: true, code: "55000" });
  });
  it("l'hôte : une ligne existante de l'onglet « Vorschlag », l'import sur une ligne existante", () => {
    const p = lies("src/modules/einsatzsteuerung/components/PlanungsPanel.jsx");
    expect(p).toContain("{r36W ? <LueckeStunden luecke={lueckeInStunden(r.zeilen.filter((z) => !z.vorschlag))} /> : null}<AbdeckungSoll week={week} zeilen={r.zeilen} />");
    expect(p).toMatch(/import AbdeckungSoll from "\.\.\/\.\.\/zwillingRegler\/q3\/AbdeckungSoll\.jsx";[^\n]*\/\/ Z1 raccordement 3/);
  });
});

describe("⑤ R3 — Unterkunft et Fahrgemeinschaft connaissent le plan proposé avant qu'il soit écrit", () => {
  // Trois propositions du brouillon (les axes tels que kandidatAchsen les pose) et un poste vide.
  const W = [
    { zeile: { baustelle: "Baustelle Nord", vorschlag: "Testperson A" }, achsen: [{ key: "weg", stand: "minus" }, { key: "fahrt", stand: "neutral" }, { key: "unterkunft", stand: "minus" }] },
    { zeile: { baustelle: "Baustelle Nord", vorschlag: "Testperson B" }, achsen: [{ key: "weg", stand: "plus" }, { key: "fahrt", stand: "neutral" }, { key: "unterkunft", stand: "plus" }] },
    { zeile: { baustelle: "Baustelle Ost", vorschlag: "Testperson C" }, achsen: [{ key: "weg", stand: "ungemessen" }, { key: "unterkunft", stand: "ungemessen" }] },
    { zeile: { baustelle: "Baustelle Ost", vorschlag: null }, achsen: [], leer: true },
  ];
  it("pur : par chantier, personnes, lits et Fahrgemeinschaft du lieu — sans nom, jamais un zéro inventé", async () => {
    await lade({});
    const { entwurfJeOrt, entwurfZeile } = await import("../q3/entwurf.js");
    const o = entwurfJeOrt(W);
    expect(o).toEqual([
      { baustelle: "Baustelle Nord", personen: 2, bett: 1, keinBett: 1, bettUngemessen: 0, bettOrtOffen: true, fahrt: "offen" },
      { baustelle: "Baustelle Ost", personen: 1, bett: 0, keinBett: 0, bettUngemessen: 1, bettOrtOffen: false, fahrt: "frei" },
    ]);
    expect(JSON.stringify(o)).not.toContain("Testperson");
    expect(entwurfZeile(o[0], "unterkunft")).toEqual({ ton: "warn", text: "2 Personen im Vorschlag: 1 braucht ein Bett — am Ort fehlt schon eine Unterkunft · 1 ohne Bettbedarf" });
    expect(entwurfZeile(o[1], "unterkunft")).toEqual({ ton: "grau", text: "1 Person im Vorschlag: 1 nicht gemessen (Adresse oder Entfernung fehlt)" });
    expect(entwurfZeile(o[0], "fahrgemeinschaft").ton).toBe("warn");
    expect(entwurfZeile(o[1], "fahrgemeinschaft").text).toContain("keine offene Neuordnung");
    expect(entwurfJeOrt(null)).toEqual([]);
  });
  it("AUS : rien n'est déposé, les cartes ne rendent rien", async () => {
    await lade({});
    const { entwurfMelden, entwurfJetzt } = await import("../q3/entwurfStand.js");
    expect(entwurfMelden("14.12-20.12.26", W)).toBe(false);
    expect(entwurfJetzt()).toBeNull();
    const { default: ImVorschlag } = await import("../q3/ImVorschlag.jsx");
    expect(r(h(ImVorschlag, { modul: "unterkunft" }))).toBe("");
  });
  it("AN : le brouillon déposé paraît dans Unterkunft et Fahrgemeinschaft ; même brouillon = pas de redépôt", async () => {
    await lade({ [Q3]: "an" });
    const S = await import("../q3/entwurfStand.js");
    const { default: ImVorschlag } = await import("../q3/ImVorschlag.jsx");
    expect(r(h(ImVorschlag, { modul: "unterkunft" }))).toBe("");
    expect(S.entwurfMelden("14.12-20.12.26", W, new Date("2026-12-13T08:00:00Z"))).toBe(true);
    const erst = S.entwurfJetzt();
    expect(S.entwurfMelden("14.12-20.12.26", W.map((w) => ({ ...w })))).toBe(true);
    expect(S.entwurfJetzt()).toBe(erst);
    const uk = r(h(ImVorschlag, { modul: "unterkunft" }));
    expect(uk).toContain('data-anker="zwilling.q3.im-vorschlag"');
    expect(uk).toContain("Im Vorschlag des Planungsassistenten");
    expect(uk).toContain("Woche 14.12-20.12.26");
    expect(uk).toContain("braucht ein Bett");
    expect(uk).toContain("1 Baustelle prüfen");
    const fg = r(h(ImVorschlag, { modul: "fahrgemeinschaft" }));
    expect(fg).toContain("wird schon neu geordnet");
    for (const x of [uk, fg]) { expect(x).not.toContain("Testperson"); expect(x).not.toMatch(/<select|type="date"/); }
  });
  it("les hôtes : une ligne existante chacun (Planungsassistent dépose ; Unterkunft et Fahrgemeinschaft lisent)", () => {
    const p = lies("src/modules/einsatzsteuerung/components/PlanungsPanel.jsx");
    expect(p).toContain("useEntwurfMelden({ week, r, ctxFuer, welt: (zStand && zStand.welt) || null, r36W });");
    const u = lies("src/modules/unterkunft/components/UnterkunftBereich.jsx");
    expect(u).toContain('<ImVorschlag modul="unterkunft" />');
    const f = lies("src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx");
    expect(f).toContain('<ImVorschlag modul="fahrgemeinschaft" />');
  });
});

describe("⑥ A8 — les propositions suivent le plan : l'envoi fait relire les modules qui en dépendent", () => {
  const client = () => { const l = []; return { l, invalidateQueries: (x) => { l.push(x.queryKey); } }; };
  it("AUS : rien n'est invalidé", async () => {
    await lade({});
    const { vorschlaegeNachziehen } = await import("../q3/nachziehen.js");
    const c = client();
    expect(vorschlaegeNachziehen(c)).toEqual([]);
    expect(c.l).toEqual([]);
  });
  it("AN : chaque module par sa racine ciblée ; un module qui refuse ne bloque pas les autres", async () => {
    await lade({ [Q3]: "an" });
    const { vorschlaegeNachziehen } = await import("../q3/nachziehen.js");
    const c = client();
    expect(vorschlaegeNachziehen(c)).toEqual(["fahrgemeinschaft", "unterkunft", "material", "kraftstoff", "fuhrpark"]);
    expect(c.l).toEqual([["fahrgemeinschaft", "vorschlaege"], ["unterkunft", "entscheidung-roh"], ["material"], ["kraftstoff", "leitstand"], ["fuhrpark", "uebersicht"]]);
    let n = 0;
    const halb = { invalidateQueries: () => { n += 1; if (n === 2) throw new Error("x"); } };
    expect(vorschlaegeNachziehen(halb)).toEqual(["fahrgemeinschaft", "material", "kraftstoff", "fuhrpark"]);
    expect(vorschlaegeNachziehen(null)).toEqual([]);
  });
  it("AN : l'envoi réussi fait relire, et la carte « Mitgezogen » le dit", async () => {
    await lade({ [Q3]: "an" });
    const { sendungMelden, sendungJetzt } = await import("../q3/mitgezogenStand.js");
    const c = client();
    expect(sendungMelden({ tag: "KW51" }, [{ name: "Testperson A", baustelle: "Baustelle Nord" }], new Date("2026-12-13T08:00:00Z"), c)).toBe(true);
    expect(c.l).toHaveLength(5);
    expect(sendungJetzt().nachgezogen).toEqual(["fahrgemeinschaft", "unterkunft", "material", "kraftstoff", "fuhrpark"]);
    const { default: Mitgezogen } = await import("../q3/Mitgezogen.jsx");
    const html = r(h(Mitgezogen, { weekTag: "KW51" }));
    expect(html).toContain("Vorschläge neu gelesen: Fahrgemeinschaft, Unterkunft, Material, Kraftstoff, Fuhrpark");
  });
});

describe("⑦ O2 — le Vorausblick donne la Machbarkeit et la Wochenprognose Kraftstoff des semaines à venir", () => {
  // Trois semaines du plan : une passée (ignorée), deux à venir ; heute = jeudi 17.12.2026.
  const W = (tag, monday) => ({ tag, monday, blocks: [] });
  const WEEKS = [W("alt", "2026-12-07"), W("kw52", "2026-12-21"), W("kw51", "2026-12-14")];
  it("pur : les semaines à venir (lundi de la semaine en cours compris), triées, au plus 4", async () => {
    await lade({});
    const { kommendeWochen } = await import("../q3/vorausO2.js");
    expect(kommendeWochen(WEEKS, "2026-12-17").map((w) => w.tag)).toEqual(["kw51", "kw52"]);
    expect(kommendeWochen(null, "2026-12-17")).toBeNull();
  });
  it("pur : Machbarkeit et Kraftstoff par KW — le juge de l'app appelé, une source muette = nicht gemessen", async () => {
    await lade({});
    const O = await import("../q3/vorausO2.js");
    const wochen = O.kommendeWochen(WEEKS, "2026-12-17");
    const pruefen = ({ week }) => (week.tag === "kw51" ? { gelesen: true, posten: 3, luecken: 1 } : { gelesen: true, posten: 0, luecken: 0 });
    const m = O.machbarkeitJeKw({ wochen, q: { weeks: WEEKS, sd: { mitarbeiter: [] } }, pruefen });
    expect(m.stand).toBe("gemessen");
    expect(m.wochen.map((w) => [w.kw, w.ton])).toEqual([[51, "gefahr"], [52, "ok"]]);
    expect(O.machbarkeitKachel(m.wochen[0])).toEqual({ wert: "1", fuss: "Lücke · 3 offen", ton: "gefahr" });
    expect(O.machbarkeitJeKw({ wochen, pruefen: null }).stand).toBe(O.NICHT_GEMESSEN);
    expect(O.machbarkeitJeKw({ wochen, pruefen: () => ({ gelesen: false }) }).wochen[0]).toMatchObject({ gelesen: false, posten: null, ton: "grau" });
    const prognose = ({ week, preisEurL }) => ({ summe: week.tag === "kw51" ? { anzahl: 4, offen: 0, geschaetzt: 1, km: 320.4, liter: 24.6, eur: preisEurL ? 41.2 : null } : { anzahl: 0, offen: 0, geschaetzt: 0, km: 0, liter: 0, eur: 0 } });
    const sd = { mitarbeiter: [], preis: "1.68" };
    const k = O.kraftstoffJeKw({ wochen, sd, basis: { matrix: {}, fahrzeuge: [] }, prognose });
    expect(k.wochen[0]).toMatchObject({ kw: 51, fahrten: 4, km: 320.4, eur: 41.2, preisFehlt: false });
    const n = (x) => x.replace(/ /g, " ");
    const t = O.kraftstoffKachel(k.wochen[0]);
    expect([n(t.wert), n(t.fuss), t.ton]).toEqual(["41,20 €", "320 km · 25 l · 1 geschätzt", "ok"]);
    expect(O.kraftstoffKachel(k.wochen[1])).toMatchObject({ wert: "0 km", fuss: "keine Fahrt im Plan" });
    const ohnePreis = O.kraftstoffJeKw({ wochen, sd: { mitarbeiter: [] }, basis: { matrix: {} }, prognose });
    expect(O.kraftstoffKachel(ohnePreis.wochen[0]).fuss).toContain("Preis fehlt");
    expect(O.kraftstoffJeKw({ wochen, sd, basis: null, prognose }).stand).toBe(O.NICHT_GEMESSEN);
  });
  itMitPaie("AUS : le Vorausblick ne charge et ne calcule rien de plus ; AN : d.o2 avec les vrais juges de l'app", async () => {
    const fab = { prognose: () => null, vorschau: () => null, jetzt: new Date("2026-12-17T08:00:00Z") };
    const { wochePruefen } = await import("../../einsatzsteuerung/wochePruefen.js");
    const { wochenPrognose } = await import("../../kraftstoff/wochenPrognose.js");
    const q = { weeks: WEEKS, sd: { mitarbeiter: [], preis: 1.7 }, vw: {} };
    await lade({});
    let V = await import("../etape6/components/Vorausblick.jsx");
    expect(V.vorausblickRechnen(q, { ...fab, o2: { pruefen: wochePruefen, prognose: wochenPrognose, basis: { matrix: {}, fahrzeuge: [] } } }).o2).toBeUndefined();
    let geladen = 0;
    const { mitO2 } = await import("../q3/vorausO2Laden.js");
    const basisFab = async () => ({ ...fab });
    expect((await mitO2(basisFab)()).o2).toBeUndefined();
    await lade({ [Q3]: "an" });
    V = await import("../etape6/components/Vorausblick.jsx");
    const d = V.vorausblickRechnen(q, { ...fab, o2: { pruefen: (x) => { geladen += 1; return wochePruefen(x); }, prognose: wochenPrognose, basis: { matrix: {}, fahrzeuge: [] } } });
    expect(geladen).toBe(2);
    expect(d.o2.machbarkeit.wochen.map((w) => [w.weekTag, w.gelesen, w.posten])).toEqual([["kw51", true, 0], ["kw52", true, 0]]);
    expect(d.o2.kraftstoff.wochen.map((w) => [w.kw, w.fahrten, w.km])).toEqual([[51, 0, 0], [52, 0, 0]]);
    const { default: VorausO2 } = await import("../q3/VorausO2.jsx");
    const html = r(h(VorausO2, { o2: d.o2 }));
    expect(html).toContain('data-anker="zwilling.q3.voraus-o2"');
    expect(html).toContain("Machbarkeit je KW");
    expect(html).toContain("Kraftstoff-Prognose je KW");
    expect(html).not.toMatch(/<select|type="date"/);
    expect(r(h(VorausO2, { o2: null }))).toBe("");
  });
});

describe("⑩ 147/169 — le plan changé fait relire le Fuhrpark : véhicules affectés aux besoins « Auto » de la semaine envoyée", () => {
  // KW51 : lundi 14.12, Baustelle Nord, deux personnes avec « Auto » (m1, m2) ; Baustelle Süd, une personne avec « Auto » (m3).
  const WOCHE = () => {
    const days = Array.from({ length: 7 }, () => ({}));
    days[0].uhrzeit = "06:00-14:00";
    const pd = (n, id) => ({ perDay: { 0: { gemeldet: n, maId: id, funktion: "150", auto: "X" } } });
    return { tag: "KW51-erfunden", monday: "2026-12-14", blocks: [
      { titles: Array(7).fill("Baustelle Nord"), days, pers: [pd("Testperson A", "m1"), pd("Testperson B", "m2")] },
      { titles: Array(7).fill("Baustelle Süd"), days, pers: [pd("Testperson C", "m3")] }] };
  };
  const FZ = { fahrzeuge: [{ id: "f1", kennzeichen: "X-1", status: "aktiv", mitarbeiterId: "m1", sitzplaetze: 5, tuevBis: "2027-06-30" }], zuordnungen: [] };
  itMitPaie("pur : les besoins « Auto » sans nom, couverts selon la règle de planBedarf ; Fuhrpark non lu = nicht gemessen", async () => {
    await lade({});
    const F = await import("../q3/fuhrparkMit.js");
    const b = F.autoBedarfDerWoche(WOCHE());
    expect(b.map((x) => [x.maId, x.datum, x.baustelle])).toEqual([["m1", "2026-12-14", "Baustelle Nord"], ["m2", "2026-12-14", "Baustelle Nord"], ["m3", "2026-12-14", "Baustelle Süd"]]);
    expect(JSON.stringify(b)).not.toContain("Testperson");
    expect(F.fuhrparkZeile(b, ["Baustelle Nord"], FZ)).toEqual({ stand: "offen", zahl: 1, text: "1 von 2 Auto-Tagen ohne fahrbereites Fahrzeug" });
    expect(F.fuhrparkZeile(b, ["Baustelle Nord"], null)).toMatchObject({ stand: "ungemessen", zahl: null });
    expect(F.fuhrparkZeile(b, ["Baustelle Ost"], FZ)).toMatchObject({ stand: "frei", zahl: 0, text: "Kein Auto im gesendeten Plan" });
    const werkstatt = { ...FZ, fahrzeuge: [{ ...FZ.fahrzeuge[0], status: "werkstatt" }] };
    expect(F.fuhrparkZeile(b.slice(0, 1), ["Baustelle Nord"], werkstatt).stand).toBe("offen");
    expect(F.fuhrparkZeile(b.slice(0, 1), ["Baustelle Nord"], FZ)).toMatchObject({ stand: "frei", zahl: 0 });
  });
  itMitPaie("AN : l'envoi garde les besoins, la carte relit le Fuhrpark et le dit ; illisible = nicht gemessen", async () => {
    await lade({ [Q3]: "an" });
    const F = await import("../q3/fuhrparkMit.js");
    const S = await import("../q3/mitgezogenStand.js");
    const c = { invalidateQueries: () => {} };
    S.sendungMelden(WOCHE(), [{ name: "Testperson A", baustelle: "Baustelle Nord" }, { name: "Testperson C", baustelle: "Baustelle Süd" }], new Date("2026-12-13T08:00:00Z"), c);
    expect(S.sendungJetzt().autoBedarf).toHaveLength(3);
    const { default: Mitgezogen } = await import("../q3/Mitgezogen.jsx");
    expect(r(h(Mitgezogen, { weekTag: "KW51-erfunden" }))).toMatch(/data-modul="fuhrpark" data-stand="ungemessen"/);   // pendant la lecture
    F.fuhrparkLeserSetzen(async () => FZ);
    expect(await F.fuhrparkLesen()).toEqual(FZ);
    F.fuhrparkLeserSetzen(async () => { throw new Error("42501"); });
    expect(await F.fuhrparkLesen()).toBeNull();
  });
  it("les hôtes : rien de plus que G5 et A8 (l'envoi et la carte d'hier) ; la lecture partage la clé du module", async () => {
    await lade({});
    const F = await import("../q3/fuhrparkMit.js");
    expect(F.FUHRPARK_QK).toEqual(["fuhrpark", "uebersicht"]);
    expect(lies("src/modules/fuhrpark/hooks.js")).toContain('queryKey: ["fuhrpark", "uebersicht"]');
  });
});

describe("⑪ 167 — une Schicht relie personne, chantier, position du LV, LN et heures (drill-down de la Kette)", () => {
  // KW51 : lundi 14.12, Baustelle Nord (Projekt-Nr P-1, Kunde « InfraGO Test » : gabarit déduit du nom), quatre personnes le lundi.
  const WOCHE = (kunde = "InfraGO Test") => {
    const days = Array.from({ length: 7 }, () => ({}));
    days[0] = { uhrzeit: "06:00-14:00", kunde, pnr: "P-1" };
    const pd = (n, funktion, extra = {}) => ({ perDay: { 0: { gemeldet: n, funktion, ...extra } } });
    return { tag: "KW51-erfunden", monday: "2026-12-14", blocks: [{ titles: Array(7).fill("Baustelle Nord"), days,
      pers: [pd("Testperson A", "100"), pd("Testperson B", "150"), pd("Testperson C", "200"), pd("Testperson D", "150", { lnwBuchstabe: "A" })] }] };
  };
  const PROJ = [{ id: "p1", titel: "Projekt Nord", pnr: "P-1", lose: [{ id: "l1", projektNr: "L-1", positionen: [{ nr: "01.02.0010." }] }] }];
  const nach = (st) => Object.fromEntries(st.zeilen.map((z) => [z.name, z.lv]));

  itMitPaie("pur : projet, Los, lettre (surcharge, sinon la table du Kunde) et position présente dans le LV — sinon le motif", async () => {
    await lade({ [Q3]: "an" });
    const L = await import("../q3/schichtLv.js");
    const st = L.schichtenMitLv({ weeks: [WOCHE()], baustelle: "Baustelle Nord", heute: "2026-12-15", projekte: PROJ, sd: {}, lnState: {} });
    const m = nach(st);
    expect(m["Testperson A"]).toMatchObject({ gemessen: true, projekt: "Projekt Nord", los: "L-1", buchstabe: "A", position: "01.02.0010", grund: null });
    expect(m["Testperson B"]).toMatchObject({ buchstabe: "C", position: "01.01.0010", grund: "nicht_im_lv" });
    expect(m["Testperson C"]).toMatchObject({ buchstabe: "H", position: null, grund: "ohne_position" });
    expect(m["Testperson D"]).toMatchObject({ buchstabe: "A", position: "01.02.0010", grund: null });
    expect([st.zeilen.length, st.zugeordnet, st.stundenGesamt, st.zeilen[0].ln]).toEqual([4, 2, 30, "kein LN"]);
    expect(st.stundenZugeordnet).toBe(15);   // 7,5 h je Schicht (Pause des Plans)
    // après « heute » : rien ; autre Baustelle : rien
    expect(L.schichtenMitLv({ weeks: [WOCHE()], baustelle: "Baustelle Nord", heute: "2026-12-13", projekte: PROJ, sd: {} }).zeilen).toEqual([]);
    expect(L.schichtenMitLv({ weeks: [WOCHE()], baustelle: "Baustelle Süd", heute: "2026-12-15", projekte: PROJ, sd: {} }).zeilen).toEqual([]);
  });

  itMitPaie("pur : jamais deviné — projets non lus = nicht gemessen ; Kunde sans gabarit, deux projets, Los ambigu = le motif", async () => {
    await lade({ [Q3]: "an" });
    const L = await import("../q3/schichtLv.js");
    const blind = L.schichtenMitLv({ weeks: [WOCHE()], baustelle: "Baustelle Nord", heute: "2026-12-15", projekte: null, sd: {} });
    expect([blind.gemessen, blind.zugeordnet, blind.zeilen.every((z) => z.lv.gemessen === false), blind.zeilen[0].ln]).toEqual([false, 0, true, "LN nicht gelesen"]);
    const ohneSd = nach(L.schichtenMitLv({ weeks: [WOCHE()], baustelle: "Baustelle Nord", heute: "2026-12-15", projekte: PROJ, sd: null }));
    expect([ohneSd["Testperson A"].gemessen, ohneSd["Testperson D"].grund]).toEqual([false, null]);   // la surcharge se lit sans Stammdaten
    expect(nach(L.schichtenMitLv({ weeks: [WOCHE("Kunde ohne Vorlage")], baustelle: "Baustelle Nord", heute: "2026-12-15", projekte: PROJ, sd: {} }))["Testperson A"].grund).toBe("kunde_offen");
    expect(nach(L.schichtenMitLv({ weeks: [WOCHE()], baustelle: "Baustelle Nord", heute: "2026-12-15", projekte: [...PROJ, { ...PROJ[0], id: "p2" }], sd: {} }))["Testperson A"].grund).toBe("mehrere_projekte");
    const zweiLose = [{ ...PROJ[0], lose: [{ id: "l1", positionen: [] }, { id: "l2", positionen: [] }] }];
    expect(nach(L.schichtenMitLv({ weeks: [WOCHE()], baustelle: "Baustelle Nord", heute: "2026-12-15", projekte: zweiLose, sd: {} }))["Testperson A"].grund).toBe("kein_los");
    expect(nach(L.schichtenMitLv({ weeks: [WOCHE()], baustelle: "Baustelle Nord", heute: "2026-12-15", projekte: [], sd: {} }))["Testperson A"].grund).toBe("kein_projekt");
    expect(L.lnText({ st: "geprueft" }, true)).toBe("LN geprüft");
    expect(L.lnText({ st: "irgendwas" }, true)).toBe("LN in Arbeit");
  });

  itMitPaie("AUS : aucun nœud, aucune lecture ; AN : la carte dit les positions et les motifs en allemand", async () => {
    await lade({});
    let gelesen = 0;
    const A = await import("../q3/SchichtLv.jsx");
    A.schichtLvLeserSetzen(() => { gelesen += 1; return { projekte: PROJ, sd: {} }; });
    expect(r(h(A.default, { weeks: [WOCHE()], baustelle: "Baustelle Nord", heute: "2026-12-15" }))).toBe("");
    expect(gelesen).toBe(0);
    await lade({ [Q3]: "an" });
    const B = await import("../q3/SchichtLv.jsx");
    const L = await import("../q3/schichtLv.js");
    const st = L.schichtenMitLv({ weeks: [WOCHE()], baustelle: "Baustelle Nord", heute: "2026-12-15", projekte: PROJ, sd: {}, lnState: {} });
    const html = r(h(B.SchichtLvKarte, { stand: st })).replace(/ /g, " ");
    for (const t of ["Schichten und LV-Position", "2 von 4 zugeordnet · 15 Std. von 30 Std.", "LV 01.02.0010", "Position nicht im LV des Loses · 01.01.0010",
      "Buchstabe ohne LV-Position", "Projekt Nord · Los L-1", "LN-Buchstabe A", "kein LN", "Mo 14.12."]) expect(html).toContain(t);
    expect(html.replace(/<style>[^<]*<\/style>/, "").replace(/<[^>]+>/g, " ")).not.toMatch(/nicht_im_lv|ohne_position|undefined|null/);   // le texte lu, sans les attributs
    const blind = r(h(B.SchichtLvKarte, { stand: L.schichtenMitLv({ weeks: [WOCHE()], baustelle: "Baustelle Nord", heute: "2026-12-15", projekte: null, sd: null }) }));
    expect(blind).toContain("Projekte nicht gelesen — nicht gemessen");
    expect(blind).toContain("LV-Position nicht gemessen");
  });

  it("l'hôte : deux lignes dans KetteReste (l'import et la carte sous les profils) ; pas de lecture hors projets et fiche Kunden", () => {
    const k = lies("src/modules/zwillingRegler/conceptReste/KetteReste.jsx");
    expect(k).toMatch(/import SchichtLv from "\.\.\/q3\/SchichtLv\.jsx";/);
    expect(k).toMatch(/<SchichtLv weeks=\{daten\.weeks\} baustelle=\{projekt\} heute=\{heute\} lnState=\{daten\.lnState\} \/>/);
    const c = lies("src/modules/zwillingRegler/q3/SchichtLv.jsx");
    expect(c).toMatch(/\{ kundenStammdaten: sd\.kundenStammdaten \}/);
    expect(c).not.toMatch(/lohn/i);
    expect(lies("src/modules/zwillingRegler/q3/schichtLv.js")).not.toMatch(/from "[^"]*lohn/i);
  });
});

describe("⑫ 138 / O6 — la Bilanz « Gerettete Stunden » mesure les heures sur les Schichten du plan", () => {
  const S = (id, sid, iso, stunden, name, baustelle = "Baustelle Nord") => ({ id, sid, iso, stunden, name, baustelle, geplant: true });
  const PLAN = [S("e1", "s-1", "2026-12-08", 7.5, "Testperson A"), S("e2", "s-2", "2026-12-08", 7.5, "Testperson B"),
    S("e3", "s-3", "2026-12-09", 8, "Testperson A", "Baustelle Süd")];
  // quatre cas « angenommen und erledigt » : l'un porte ses heures, l'un nomme sa Schicht (sid, dans la photo), l'un nomme
  // chantier + jour (deux Schichten), l'un ne nomme rien de mesurable.
  const BILANZ = { angenommen: { gelesen: true, liste: [{ id: "f1", stunden: 3 }, { id: "f2" }, { id: "f3", baustelle: "Baustelle Nord", tag: "2026-12-08" }, { id: "f4" }] } };
  const VORHER = [{ id: "f2", sid: "s-3", person: "Testperson A" }, { id: "f4", text: "ohne Bezug" }];

  it("pur : la règle unique du jumeau (stundenFuerFakt) — fait, puis Schichten du plan ; sinon « nicht messbar », jamais un zéro", async () => {
    await lade({ [Q3]: "an" });
    const B = await import("../q3/bilanzPlan.js");
    const g = B.gerettetMitPlan(BILANZ, VORHER, PLAN);
    expect(g).toMatchObject({ gemessen: true, faelle: 4, mitStunden: 3, stunden: 26, ausFakt: { n: 1, h: 3 }, ausPlan: { n: 2, h: 23 }, ohne: 1, planGelesen: true });
    expect(B.planHerkunftText(g).replace(/ /g, " ")).toBe("Gemessen: 3 Std. aus 1 Fall selbst · 23 Std. aus den Schichten des Plans (2 Fälle) · 1 Fall ohne Schicht im Plan — nicht messbar");
    // plan non lu : la Bilanz d'hier (heures des faits seulement), dit
    const blind = B.gerettetMitPlan(BILANZ, VORHER, null);
    expect([blind.stunden, blind.mitStunden, blind.ohne]).toEqual([3, 1, 3]);
    expect(B.planHerkunftText(blind)).toBe("Wochenplan nicht gelesen — nur Stunden, die die Fälle selbst tragen");
    // la Bilanz non lue reste non mesurée ; mêmes champs que gerettet d'hier
    const { gerettet } = await import("../r36/gedaechtnis.js");
    expect(B.gerettetMitPlan(null, null, PLAN)).toMatchObject({ gemessen: false, faelle: null, stunden: null });
    expect(Object.keys(gerettet(BILANZ, VORHER)).every((k) => k in g)).toBe(true);
    expect(gerettet(BILANZ, VORHER).stunden).toBe(3);   // hier : un seul cas portait ses heures
  });

  it("AUS : la carte d'hier au caractère près, aucune lecture ; AN : les heures du plan et leur origine", async () => {
    await lade({ "zwilling:raccord_36_1213": "an" });
    let gelesen = 0;
    const P0 = await import("../q3/BilanzPlan.jsx");
    P0.bilanzPlanLeserSetzen(() => { gelesen += 1; return PLAN; });
    const { default: K0 } = await import("../r36/BilanzStunden.jsx");
    const aus = r(h(K0, { bilanz: BILANZ, vorher: VORHER }));
    expect(aus).toContain("3 Std. gerettet (aus 1 von 4 Fällen; die übrigen ohne Stunden)");
    expect(aus).not.toContain("zwilling.q3");
    expect(gelesen).toBe(0);
    await lade({ "zwilling:raccord_36_1213": "an", [Q3]: "an" });
    const { BilanzPlanZeile } = await import("../q3/BilanzPlan.jsx");
    const { gerettetMitPlan } = await import("../q3/bilanzPlan.js");
    const html = r(h(BilanzPlanZeile, { g: gerettetMitPlan(BILANZ, VORHER, PLAN) })).replace(/ /g, " ");
    expect(html).toContain("23 Std. aus den Schichten des Plans (2 Fälle)");
    expect(r(h(BilanzPlanZeile, { g: gerettetMitPlan({ angenommen: { gelesen: true, liste: [] } }, null, PLAN) }))).toBe("");
  });

  it("l'hôte : BilanzStunden (l'import, le crochet, le calcul, la ligne) et GerettetPremium (`zusatz`, absent = hier) ; BilanzWoche intouché", () => {
    const k = lies("src/modules/zwillingRegler/r36/BilanzStunden.jsx");
    expect(k).toMatch(/const g = q3 && plan !== undefined \? gerettetMitPlan\(bilanz, vorher, plan\) : gerettet\(bilanz, vorher\);/);
    expect(k).toMatch(/\{q3 \? <BilanzPlanZeile g=\{g\} \/> : null\}/);
    expect(k).toMatch(/<GerettetPremium g=\{g\} zusatz=\{<BilanzPlanZeile g=\{g\} \/>\} \/> : <GerettetPremium g=\{g\} \/>/);   // premium : la ligne dans la carte
    expect(lies("src/modules/zwillingRegler/premium/R36Premium.jsx")).toMatch(/export function GerettetPremium\(\{ g, zusatz = null \}\)/);
    expect(lies("src/modules/zwillingRegler/q3/bilanzPlan.js")).toMatch(/import \{ stundenFuerFakt \} from "\.\.\/conceptReste\/effekt\.js";/);
  });
});

describe("⑬ 135 / O3 — Personal, Material et Fahrgemeinschaft dans une seule liste rangée par effet", () => {
  // KW51 : lundi 14.12, Baustelle Nord du lundi au vendredi, deux personnes, 06:00–14:00 (7,5 h nettes) : 10 Schichten, 75 h.
  const WOCHE = () => {
    const days = Array.from({ length: 7 }, (_, d) => (d < 5 ? { uhrzeit: "06:00-14:00" } : {}));
    const pd = (n) => ({ perDay: Object.fromEntries([0, 1, 2, 3, 4].map((d) => [d, { gemeldet: n, funktion: "100" }])) });
    return { tag: "KW51-erfunden", monday: "2026-12-14", blocks: [{ titles: Array(7).fill("Baustelle Nord"), days, pers: [pd("Testperson A"), pd("Testperson B")] }] };
  };
  const ZEILEN = [{ datum: "2026-12-15", baustelle: "Baustelle Nord", funktion: "Sipo", vorschlag: "Testperson C", uhrzeit: "06:00-14:00" },
    { datum: "2026-12-16", baustelle: "Baustelle Süd", funktion: "Sipo", uhrzeit: "06:00-18:00" }];
  const MAT = [{ key: "rueckgabe|w1", typ: "rueckgabe_faellig", titel: "Warnleuchte von „Baustelle Nord“ zurückholen", baustelle: "Baustelle Nord" },
    { key: "rueckgabe|w2", typ: "rueckgabe_faellig", titel: "Absperrgitter von „Baustelle West“ zurückholen", baustelle: "Baustelle West" }];
  const FG = [{ id: "fgv-1", datum: "2026-12-14", baustelle: "Baustelle Nord", status: "Vorschlag", fahrer: { name: "Testperson B" } },
    { id: "fgv-2", datum: "2026-12-15", baustelle: "Baustelle Nord", status: "Bestätigt" }, { id: "fgv-3", datum: "2027-02-01", baustelle: "Baustelle Nord", status: "Vorschlag" }];
  const D = { heute: "2026-12-14", weeks: [WOCHE()], material: { vorschlaege: MAT, inventar: [], bewegungen: [] }, fahrgemeinschaft: FG };

  itMitPaie("pur : une liste, la même mesure (heures des Schichten planifiées), le tri du jumeau ; ouvert seulement, dans les 14 jours", async () => {
    await lade({ [Q3]: "an" });
    const A = await import("../q3/AlleVorschlaege.jsx");
    const st = A.alleRechnen(D, ZEILEN);
    expect(st.eintraege.map((e) => [e.modul, e.stunden])).toEqual([["material", 75], ["fahrgemeinschaft", 15], ["personal", 12], ["personal", 8], ["material", 0]]);
    expect(st.quellen).toEqual({ personal: { gelesen: true, anzahl: 2, stunden: 20 }, material: { gelesen: true, anzahl: 2, stunden: 75 }, fahrgemeinschaft: { gelesen: true, anzahl: 1, stunden: 15 },
      netz: { gelesen: false, anzahl: 0, stunden: null } });
    const L = await import("../q3/alleVorschlaege.js");
    expect(st.eintraege.map((e) => L.eintragWirkung(e).replace(/ /g, " "))).toEqual(["Betrifft 10 Schichten · 75 Std.", "Betrifft 2 Schichten · 15 Std.", "12 Std. offen", "8 Std. gedeckt", "Keine geplante Schicht in den nächsten 14 Tagen"]);
    expect(st.eintraege.map((e) => e.titel)).toEqual(["Warnleuchte von „Baustelle Nord“ zurückholen", "Fahrgemeinschaft nach Baustelle Nord · Fahrer Testperson B", "Posten offen: Baustelle Süd", "Testperson C → Baustelle Nord", "Absperrgitter von „Baustelle West“ zurückholen"]);
  });

  it("pur : jamais un zéro inventé — plan non lu = heures inconnues (rangées après) ; module non lu = « nicht gelesen »", async () => {
    await lade({ [Q3]: "an" });
    const A = await import("../q3/AlleVorschlaege.jsx");
    const L = await import("../q3/alleVorschlaege.js");
    const ohnePlan = A.alleRechnen({ ...D, weeks: null }, ZEILEN);
    expect(ohnePlan.eintraege.slice(0, 2).map((e) => e.modul)).toEqual(["personal", "personal"]);   // le brouillon porte ses heures
    expect(ohnePlan.eintraege.filter((e) => e.modul !== "personal").every((e) => e.stunden == null)).toBe(true);
    expect(L.eintragWirkung(ohnePlan.eintraege[2])).toBe("Wirkung nicht gemessen");
    const blind = A.alleRechnen({ heute: "2026-12-14", weeks: null, material: null, fahrgemeinschaft: null }, null);
    expect(blind.quellen).toEqual({ personal: { gelesen: false, anzahl: 0, stunden: null }, material: { gelesen: false, anzahl: 0, stunden: null }, fahrgemeinschaft: { gelesen: false, anzahl: 0, stunden: null },
      netz: { gelesen: false, anzahl: 0, stunden: null } });
    expect(blind.eintraege).toEqual([]);
  });

  itMitPaie("Netz (20261213730600) : la mesure du serveur telle quelle, son motif en allemand, rangée avec le reste", async () => {
    await lade({ [Q3]: "an" });
    const A = await import("../q3/AlleVorschlaege.jsx");
    const L = await import("../q3/alleVorschlaege.js");
    const NETZ = [{ id: "n1", tun: "starten", ablauf_name: "Ersatz stellen", gemessen: true, grund: null, schichten: 1, stunden: 8, baustelle: "Baustelle Nord", ab: "2026-12-16" },
      { id: "n2", tun: "melden", ablauf_name: "Arbeitsunfall", gemessen: false, grund: "ohne_schicht", schichten: 0, stunden: null, baustelle: null, ab: null },
      { id: "n3", tun: "beenden", ablauf_name: null, gemessen: true, grund: "ohne_uhrzeit", schichten: 1, stunden: null, baustelle: "Baustelle Süd", ab: "2026-12-17" }];
    const st = A.alleRechnen({ ...D, netz: NETZ }, ZEILEN);
    expect(st.quellen.netz).toEqual({ gelesen: true, anzahl: 3, stunden: 8 });
    const n = st.eintraege.filter((e) => e.modul === "netz");
    expect(n.map((e) => [e.titel, e.detail, e.stunden])).toEqual([["Ablauf starten: Ersatz stellen", "Baustelle Nord · 16.12.", 8],
      ["Schritt melden: Arbeitsunfall", "", null], ["Ablauf beenden: Ablauf", "Baustelle Süd · 17.12.", null]]);
    expect(n.map((e) => L.eintragWirkung(e).replace(/\u00a0/g, " "))).toEqual(["Betrifft 1 Schicht · 8 Std.", "Anlass ohne Schicht — nicht messbar", "Uhrzeit der Schicht fehlt — Stunden unbekannt"]);
    // 8 h à égalité avec la ligne du brouillon : l'ordre d'origine (Personal avant Netz) ; les heures inconnues ferment la liste
    expect(st.eintraege.map((e) => [e.modul, e.stunden])).toEqual([["material", 75], ["fahrgemeinschaft", 15], ["personal", 12], ["personal", 8], ["netz", 8],
      ["material", 0], ["netz", null], ["netz", null]]);
    expect(L.netzEintraege(null)).toBe(null);
  });

  itMitPaie("AUS : aucun nœud, aucune lecture ; AN : la carte en allemand, sources dites", async () => {
    await lade({});
    let gelesen = 0;
    const A0 = await import("../q3/AlleVorschlaege.jsx");
    A0.alleVorschlaegeLeserSetzen(() => { gelesen += 1; return D; });
    expect(r(h(A0.default, { zeilen: ZEILEN }))).toBe("");
    expect(gelesen).toBe(0);
    await lade({ [Q3]: "an" });
    const A = await import("../q3/AlleVorschlaege.jsx");
    const html = r(h(A.AlleVorschlaegeKarte, { stand: A.alleRechnen(D, ZEILEN) })).replace(/ /g, " ");
    for (const t of ["Alle Vorschläge nach Wirkung", "5 Vorschläge", "Personal <b>2 · 20 Std.</b>", "Material <b>2 · 75 Std.</b>", "Fahrgemeinschaft <b>1 · 15 Std.</b>",
      "Betrifft 10 Schichten · 75 Std.", "Posten offen: Baustelle Süd", "16.12. · Sipo"]) expect(html).toContain(t);
    const blind = r(h(A.AlleVorschlaegeKarte, { stand: A.alleRechnen({ heute: "2026-12-14", weeks: [WOCHE()], material: null, fahrgemeinschaft: null }, ZEILEN) }));
    expect(blind).toContain("nicht gelesen");
  });

  it("l'hôte : une ligne dans PlanungsPanel (l'import accolé, la carte après A1) ; les lectures partagent les clés des modules", () => {
    const p = lies("src/modules/einsatzsteuerung/components/PlanungsPanel.jsx");
    expect(p).toMatch(/<AbdeckungSoll week=\{week\} zeilen=\{r\.zeilen\} \/><AlleVorschlaege zeilen=\{r\.zeilen\.filter\(\(z\) => !z\.vorschlag \|\| !stand\[schluessel\(z\)\]\)\} \/>/);
    expect(p).toMatch(/import AbdeckungSoll from "\.\.\/\.\.\/zwillingRegler\/q3\/AbdeckungSoll\.jsx"; import AlleVorschlaege from "\.\.\/\.\.\/zwillingRegler\/q3\/AlleVorschlaege\.jsx";/);
    const c = lies("src/modules/zwillingRegler/q3/AlleVorschlaege.jsx");
    expect(c).toContain('queryKey: ["material", "inventar"]');
    expect(c).toContain('queryKey: ["fahrgemeinschaft", "vorschlaege"]');
    expect(c).toContain('supabase.rpc("zwilling_q3_netz_wirkung", {})');
    expect(lies("src/modules/zwillingRegler/q3/alleVorschlaege.js")).toMatch(/import \{ materialVorschlaegeNachWirkung, EFFEKT_TAGE \} from "\.\.\/\.\.\/material\/vorschlagEffekt\.js";/);
  });
});

describeMitPaie("⑭ 135 — une seule clé : le tri par effet du module Material suit zwilling:q3_konzept_1213", () => {
  const LISTE = [{ key: "1", typ: "rueckgabe_faellig", baustelle: "Baustelle West" }, { key: "2", typ: "rueckgabe_faellig", baustelle: "Baustelle Nord" }];
  const WOCHE = { tag: "KW51-erfunden", monday: "2026-12-14", blocks: [{ titles: Array(7).fill("Baustelle Nord"),
    days: Array.from({ length: 7 }, (_, d) => (d === 0 ? { uhrzeit: "06:00-14:00" } : {})), pers: [{ perDay: { 0: { gemeldet: "Testperson A", funktion: "100" } } }] }] };
  itMitPaie("l'ancienne clé seule n'allume rien ; la clé Q3 trie ; AUS : la liste du radar telle quelle", async () => {
    await lade({ "zwilling:material_klassement_1213": "an" });
    let M = await import("../../material/vorschlagEffekt.js");
    expect(M.MATERIAL_KLASSEMENT_SCHALTER).toBe(Q3);
    expect(M.mitWirkung(LISTE, { weeks: [WOCHE], heute: "2026-12-14" })).toBe(LISTE);
    await lade({ [Q3]: "an" });
    M = await import("../../material/vorschlagEffekt.js");
    expect(M.mitWirkung(LISTE, { weeks: [WOCHE], heute: "2026-12-14" }).map((v) => v.key)).toEqual(["2", "1"]);
  });
});
