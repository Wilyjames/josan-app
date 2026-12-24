// 24.12.2026 (Chef : « Corrige toutes les erreurs. ») — die Regeln, die die App selbst rechnet : jeder Fehlalarm als Fall, und daneben der echte Fall. ERFUNDEN.
import { describe, it, expect } from "vitest";
import { nkOffeneSchritte, nkStatus } from "../../lib/audit/nichtkonformitaeten.js";
import { veille, AUFFAELLIGKEIT as A } from "../../lib/dokument/veille.js";
import { kettenSchritteWartend, kettenSchritteGewiss, kettenLage } from "../../lib/ketten/ketteKompass.js";
import { mitBedingungen } from "../../lib/ketten/bedingungenLesen1224.js";
import { punkteJeRegel } from "../../modules/koordination/wiederkehrMelden1223.js";
import { eskalationen } from "../../modules/koordination/logic.js";

describe("Kette wartet auf deine Antwort", () => {
  const S = (code, stand = "erledigt") => ({ code, stand, am: "2026-12-20T08:00:00Z", freigabe: { am: "2026-12-20T08:00:00Z" } });
  const kette = { id: "k1", kette: "abwesenheit", eroeffnetRolle: "einsatzleiter", kontext: { baustelle: "Hanau" },
    schritte: [S("plan_ersetzen"), S("bestaetigung_anfordern"), S("informationen"), S("dokumente_pruefen"), S("unterkunft_fahrt"), S("kundeninformation")] };
  const alle = (x) => ({ beobachtet: { bestaetigung_erhalten: true, unterkunft_geprueft: true, kunde_entschieden: true, ...x } });
  it("nicht gelesen ist keine fehlende Antwort : die Datei schweigt (gestern : ein Punkt)", () => {
    expect(kettenSchritteWartend([kette])).toHaveLength(1); expect(kettenSchritteGewiss([kette])).toEqual([]);
    expect(kettenLage("einsatzleiter", [kette]).wartetAufDich).toEqual([]);
    expect(kettenSchritteGewiss(null)).toBe(null); expect(kettenSchritteGewiss(undefined)).toBe(undefined);
  });
  it("gelesen und offen : der Punkt steht, beim richtigen Profil ; gelesen und beantwortet : nichts", async () => {
    const codes = {}; kettenSchritteWartend([kette]);
    const { ABWESENHEIT_KETTE } = await import("../../lib/ketten/abwesenheit.js"); for (const s of ABWESENHEIT_KETTE.schritte) if (s.bedingungCode) codes[s.code] = s.bedingungCode;
    const lies = (o) => mitBedingungen([kette], async () => ({ beobachtet: { [codes.bestaetigung_anfordern]: true, [codes.kundeninformation]: true, [codes.unterkunft_fahrt]: o } }));
    expect(kettenSchritteGewiss(await lies(false))).toMatchObject([{ schritt: "unterkunft_fahrt", fuer: ["unterkunft"], stand: "antwort" }]);
    expect(kettenSchritteGewiss(await lies(true))).toEqual([]); void alle;
  });
  it("eine Lesung, die scheitert, klagt niemanden an ; ein Schritt ohne Ja wartet wie vorher und liest nichts", async () => {
    expect(kettenSchritteGewiss(await mitBedingungen([kette], async () => { throw new Error("weg"); }))).toEqual([]);
    let n = 0; const neu = { ...kette, schritte: [S("plan_ersetzen", "zu_genehmigen")] }, r = await mitBedingungen([neu], async () => { n += 1; return {}; });
    expect(n).toBe(0); expect(kettenSchritteGewiss(r)).toMatchObject([{ schritt: "plan_ersetzen", stand: "freigabe", fuer: ["einsatzleiter"] }]);
  });
});

describe("Abweichungen (QM)", () => {
  it("eine Maßnahme nach der positiven Prüfung : überfällig heißt überfällig (gestern still) ; ohne neue Maßnahme bleibt Ruhe", () => {
    const n = { id: "n1", titel: "Zaun", bewertung: {}, wirksamkeit: { wirksam: true, am: "2026-12-01" }, massnahmen: [{ id: "a", gemeldetAm: "2026-11-30", frist: "2026-11-30" }] };
    expect(nkOffeneSchritte([n], { jetzt: "2026-12-20T09:00:00Z" })).toMatchObject({ wirksamkeitOffen: [], fristUeberschritten: [] });
    const neu = { ...n, massnahmen: [...n.massnahmen, { id: "b", frist: "2026-12-10" }] };
    expect(nkOffeneSchritte([neu], { jetzt: "2026-12-20T09:00:00Z" }).fristUeberschritten).toMatchObject([{ id: "n1", massnahme: "b" }]);
    const fertig = { ...n, massnahmen: [...n.massnahmen, { id: "b", gemeldetAm: "2026-12-12" }] };
    expect(nkStatus(fertig)).toBe("korrektur_gemeldet"); expect(nkOffeneSchritte([fertig], { jetzt: "2026-12-20T09:00:00Z" }).wirksamkeitOffen).toHaveLength(1);
  });
});

describe("Dokumente", () => {
  const e = (wurzel, name, x = {}) => ({ wurzel, name, zeiger: [{ ziel: { art: "x", id: "1" } }], anzeige: { datum: "2026-12-10" }, dateien: [], ...x });
  const arten = (r) => r.anomalien.map((a) => a.art);
  it("zwei Fotos mit dem Namen des Geräts sind kein Doppel ; zwei Belege mit eigenem Namen schon", () => {
    for (const n of ["IMG_0001.jpg", "image.png", "Scan.pdf", "scan (2).pdf", "Foto 3.heic", "20261210_101500.jpg"]) expect(arten(veille([e("a", n), e("b", n)])), n).toEqual([]);
    expect(arten(veille([e("a", "Tankbeleg Hanau.pdf"), e("b", "Tankbeleg Hanau.pdf")]))).toEqual([A.DUBLETTE_WAHRSCHEINLICH]);
  });
  it("drei gleiche Dateien : eine Meldung, nicht zwei", () => {
    const d = [{ hash: "h".repeat(64) }]; expect(arten(veille([e("a", "X.pdf", { dateien: d }), e("b", "X.pdf", { dateien: d }), e("c", "Y.pdf", { dateien: d })]))).toEqual([A.DUBLETTE_EXAKT]);
  });
  it("Rücklauf : heute verschickt ist nicht überfällig ; nach zwei Tagen schon ; die ersetzte Fassung wartet auf nichts mehr", () => {
    const d = (o) => ({ id: "d1", wurzel: "d1", version: 1, zustand: "gesendet", ausgabe: { am: "2026-12-20T07:00:00Z" }, ...o }), v = (l, heute) => arten(veille([], { ausgangsdokumente: l, heute }));
    expect(v([d()], "2026-12-20")).toEqual([]); expect(v([d()], "2026-12-21")).toEqual([]); expect(v([d()], "2026-12-22")).toEqual([A.RUECKGABE_OFFEN]);
    expect(v([d(), d({ id: "d2", version: 2, zustand: "zurück erhalten", rueckgabe: { dateiId: "x", version: 2 } })], "2026-12-24")).toEqual([]);
    expect(v([d()], null)).toEqual([A.RUECKGABE_OFFEN]);
  });
});

describe("Wiederkehr und Radar", () => {
  it("ein Vorwarnen ist keine eigene Art von Problem", () => {
    const f = [{ regel: "frist_droht", text: "Frist heute: Rechnung fehlt · Hanau" }, { regel: "frist_droht", text: "Frist morgen: LN fehlt · Fulda" }, { regel: "aufgabe_ueberfaellig", text: "x" }];
    expect(punkteJeRegel(f).map((x) => x.id)).toEqual(["regel:aufgabe_ueberfaellig"]);
  });
  it("die Zahl und das Wort passen : 1 Aufgabe, 2 Aufgaben", () => {
    const t = (n) => eskalationen({ todosUeberfaellig: n, belegeFehlen: n, bestaetigungOffen: n, kraftstoffOffen: n }).map((x) => x.text).join("|");
    expect(t(1)).toBe("1 Aufgabe überfällig|1 Schicht nicht bestätigt|1 Kraftstoff-Anfrage offen|1 Tankbeleg fehlt"); expect(t(2)).toBe("2 Aufgaben überfällig|2 Schichten nicht bestätigt|2 Kraftstoff-Anfragen offen|2 Tankbelege fehlen");
  });
});
