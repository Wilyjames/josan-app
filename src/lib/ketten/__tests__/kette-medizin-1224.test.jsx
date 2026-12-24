// 24.12.2026 (ABNAHME-3) — une chaîne ouverte sur une pièce médicale n'écrit ni le nom, ni l'échéance, ni le type dans state:ketten. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet, sSet } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { kettenRepository as K, KETTEN_KEY, ketteId } from "../repository.js";
import { erneuerungVorschlaege, kontextOhneMedizin, gleichesDossier, PFLICHTNACHWEIS } from "../erneuerung.js";
import { DOKUMENT, medizinFeld } from "../../../modules/zwillingNeu/kern/nachweisName.js";
import ErneuerungVorschlaege from "../../../modules/ketten/components/ErneuerungVorschlaege.jsx";

const JETZT = "2026-11-12T08:00:00.000Z", LECK = /bahnarzt|untersuch|dt-g25|g25|2026-12-02|stufe/i;
const schicht = { sid: "s-1", tag: "2026-11-20", baustelle: "Bank-Baustelle" };
const WELT = { jetzt: JETZT, nachweisLaeuftAb: [
  { id: "dokument:person-p1:dt-g25", title: "Bahnarzt-Untersuchung", medizinisch: true, person: "Bank Person", frist: "2026-12-02", betroffen: [schicht] },
  { id: "dokument:person-p1:dt-x9", title: "Tragetest Stufe 2", medizinisch: true, person: "Bank Person", frist: "2026-12-02", betroffen: [] },
  { id: "dokument:person-p1:dt-sipo", title: "SiPo-Schein", person: "Bank Person", frist: "2026-12-01", betroffen: [] }] };
const vor = () => erneuerungVorschlaege(WELT, { jetzt: JETZT });
const zu = (id) => vor().find((v) => v.id.endsWith(id));
const auf = (k) => K.vorbereiten({ kette: k.kette, kontext: k.kontext, drole: "einsatzleiter" });
const alterKontext = { objektId: "nachweisLaeuftAb:dokument:person-p1:dt-g25", quelle: "nachweisLaeuftAb", name: "Bahnarzt-Untersuchung", person: "Bank Person", baustelle: "", frist: "2026-12-02" };

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); setVerlaufAkteur({ name: "Bank Einsatz", drole: "einsatzleiter" }); });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("Kette d'une pièce médicale", () => {
  it("rien de médical ne s'écrit, nulle part : dossier, tâche, journal, cloches", async () => {
    for (const k of zu("dt-g25").vorschlaege) {
      const r = await auf(k); expect(r.neu).toBe(true);
      await K.freigeben({ ketteId: r.kette.id, schritte: [r.kette.schritte[0].code], drole: "einsatzleiter" });
      const x = await K.schrittAusfuehren({ ketteId: r.kette.id, schritt: r.kette.schritte[0].code, drole: "einsatzleiter" }); expect(x.refus).toBeUndefined();
    }
    const l = await sGet(KETTEN_KEY, null); expect(l.length).toBe(2);
    for (const k of l) { expect(k.kontext).toMatchObject({ name: PFLICHTNACHWEIS, frist: null, person: "Bank Person" }); expect(k.id).toMatch(/:nachweislaeuftab:pflicht-[0-9a-f]{16}$/); }
    expect(JSON.stringify(MEM)).toContain("pflicht-"); expect(JSON.stringify(MEM)).not.toMatch(LECK);
  });
  it("deux pièces de la même personne : deux dossiers ; une pièce ordinaire garde son nom et son id", async () => {
    await auf(zu("dt-g25").vorschlaege[0]); await auf(zu("dt-x9").vorschlaege[0]); const s = await auf(zu("dt-sipo").vorschlaege[0]);
    expect((await K.liste()).length).toBe(3);
    expect(s.kette.kontext.name).toBe("SiPo-Schein"); expect(s.kette.id).toBe("erneuerung_nachweis:nachweislaeuftab:dokument:person-p1:dt-sipo"); expect(s.kette.kontext.frist).toBe("2026-12-01");
  });
  it("qui a le droit retrouve la pièce : la proposition garde le vrai nom, la même empreinte mène au dossier", async () => {
    const v = zu("dt-g25"), r = await auf(v.vorschlaege[0]);
    expect(v.name).toBe("Bahnarzt-Untersuchung"); expect((await K.holen(ketteId(v.vorschlaege[0].kette, v.vorschlaege[0].kontext))).id).toBe(r.kette.id);
    const h = (drole) => renderToStaticMarkup(createElement(ErneuerungVorschlaege, { vorschlaege: vor().map((x) => ({ ...x, vorschlaege: x.vorschlaege.map((k) => ({ ...k, oeffnen: true })) })), drole }));
    expect(h("chefin")).toContain("Bahnarzt-Untersuchung"); expect(h("einsatzleiter")).not.toMatch(/bahnarzt|dt-g25|stufe/i); expect(h("einsatzleiter")).toContain(PFLICHTNACHWEIS);
  });
  it("une chaîne ouverte avant : lue « Pflichtnachweis », retrouvée par le nouvel id, jamais doublée, et ses gestes passent", async () => {
    const alt = await K.vorbereiten({ kette: "erneuerung_nachweis", kontext: alterKontext, drole: "einsatzleiter" });
    expect(alt.kette.id).toContain("dt-g25");
    const k = zu("dt-g25").vorschlaege[0], id = ketteId(k.kette, k.kontext), da = await K.holen(id);
    expect(da.id).toBe(alt.kette.id); expect(da.kontext).toMatchObject({ name: PFLICHTNACHWEIS, frist: null }); expect((await K.liste())[0].kontext.name).toBe(PFLICHTNACHWEIS);
    expect((await K.freigeben({ ketteId: id, schritte: ["nachweis_erneuern"], drole: "einsatzleiter" })).refus).toBeUndefined();
    const r = await auf(k); expect(r.neu).toBe(false); expect((await K.liste()).length).toBe(1);
    expect((await K.schrittAusfuehren({ ketteId: r.kette.id, schritt: "nachweis_erneuern", drole: "einsatzleiter" })).refus).toBeUndefined();
    expect((await K.liste())[0].schritte[0].stand).toBe("erledigt");
  });
  it("la catégorie du type décide, pas le mot : « Blutgruppenkarte » anodine garde son nom, un type médical au nom anodin est caché, un type inconnu s'appelle « Dokument », avec sa date", () => {
    const typen = [{ id: "a", name: "Blutgruppenkarte", kategorie: "sonstiges" }, { id: "b", name: "Nachweis Stufe 2", kategorie: "medizinisch" }, { id: "c", name: "Lichtbild", kategorie: "sonstiges" }];
    const v = erneuerungVorschlaege({ nachweisLaeuftAb: [...typen, { id: "d", name: "Bahnarzt-Untersuchung" }, { id: "e", name: "SiPo-Schein" }].map((t) => ({ id: `dokument:p:${t.id}`, title: t.name, person: "Bank Person", frist: "2026-12-01", ...medizinFeld(typen, t.id, t.name) })) }, { jetzt: JETZT });
    expect(v.map((x) => x.vorschlaege[0].kontext.name)).toEqual(["Blutgruppenkarte", PFLICHTNACHWEIS, "Lichtbild", PFLICHTNACHWEIS, DOKUMENT]);
    expect(v.map((x) => x.vorschlaege[0].kontext.frist)).toEqual(["2026-12-01", null, "2026-12-01", null, "2026-12-01"]); const u = v.at(-1).vorschlaege[0].kontext; expect(JSON.stringify(u)).not.toMatch(/sipo|typUnbekannt|:e"/i); expect(kontextOhneMedizin(u)).toEqual(u);
    const h = renderToStaticMarkup(createElement(ErneuerungVorschlaege, { vorschlaege: v, drole: "einsatzleiter" })); expect(h).toContain("Blutgruppenkarte"); expect(h).not.toMatch(/Stufe 2|Bahnarzt|SiPo/); expect(h).toContain(`>${DOKUMENT}<`);
    expect(renderToStaticMarkup(createElement(ErneuerungVorschlaege, { vorschlaege: v, drole: "chefin" }))).toContain("SiPo-Schein");
  });
  it("le contexte des autres chaînes revient tel quel, et l'égalité des dossiers ne rapproche rien d'autre", () => {
    for (const k of [null, { quelle: "fuehrerscheinLaeuftAb", name: "Bank Person" }, { baustelle: "B" }, { quelle: "nachweisLaeuftAb", name: "SiPo-Schein" }]) expect(kontextOhneMedizin(k)).toBe(k);
    const n = kontextOhneMedizin(alterKontext); expect(kontextOhneMedizin(n, true)).toBe(n);
    const neu = ketteId("erneuerung_nachweis", n);
    expect(gleichesDossier("erneuerung_nachweis:nachweislaeuftab:dokument:person-p1:dt-g25", neu)).toBe(true);
    for (const x of ["erneuerung_nachweis:nachweislaeuftab:dokument:person-p2:dt-g25", "ersatz_schichten:nachweislaeuftab:dokument:person-p1:dt-g25", "", null]) expect(gleichesDossier(x, neu)).toBe(false);
  });
  it("le magasin d'avant n'est pas réécrit par une lecture", async () => { await sSet(KETTEN_KEY, [{ id: "a", kette: "erneuerung_nachweis", kontext: alterKontext, schritte: [] }]); await K.liste(); expect((await sGet(KETTEN_KEY, null))[0].kontext.name).toBe("Bahnarzt-Untersuchung"); });
});
