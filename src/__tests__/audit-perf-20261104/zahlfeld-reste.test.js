// ============================================================
//  04.11.2026 · Business-Audit — lot perf-transverse, volet saisie décimale.
//  Rouge sur origin/audit/integration-20261104 (AUD_APPJSX=<copie de la base>).
//   · Verbrauch l/100 km, Verbrauch Bus, Kraftstoffpreis €/l, Szenario-Preis,
//     Pausenregel « ab Std. », €/h et % des Zuschläge : plus de type="number"
//     (« 7,5 » y était lu 75), ZahlFeld avec `punktIstDezimal`
//     (décision coordination : « 1.789 » €/l = 1,789).
//   · restes du lot g3 : champ km (ZahlFeld), AUD-D11-306 (km/Liter à la
//     virgule), AUD-D11-403 (« Baustellenkästen »).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zahlEingabeLesen, zahlAnzeige } from "../../lib/zahlEingabe.js";
import { quelle } from "../_quelle.js"; import { mitN148Delta } from "../_n148-quelle-delta.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = mitN148Delta(quelle());   // alignement n°148 (accord M3 q9r8) : delta NOMMÉ, strict (src/__tests__/_n148-quelle-delta.js)
const zeile = (nadel) => APP.split("\n").find((l) => l.includes(nadel)) || "";

describe("punktIstDezimal — « , » et « . » sont la décimale", () => {
  it("« 1.789 » €/l = 1,789 avec l'option ; sans elle, la règle de la maison (millier) reste", () => {
    expect(zahlEingabeLesen("1.789", { nachkomma: 3, punktIstDezimal: true }).wert).toBe(1.789);
    expect(zahlEingabeLesen("1,789", { nachkomma: 3, punktIstDezimal: true }).wert).toBe(1.789);
    expect(zahlEingabeLesen("7.5", { punktIstDezimal: true }).wert).toBe(7.5);
    expect(zahlEingabeLesen("7,5", { punktIstDezimal: true }).wert).toBe(7.5);
    expect(zahlEingabeLesen("1.2.3", { punktIstDezimal: true }).wert).toBeNull();
    expect(zahlEingabeLesen("1.7899", { nachkomma: 3, punktIstDezimal: true }).wert).toBeNull();
    // comportement par défaut inchangé
    expect(zahlEingabeLesen("1.789", { nachkomma: 3 }).wert).toBe(1789);
    expect(zahlEingabeLesen("1.234,56").wert).toBe(1234.56);
  });
  it("l'affichage sans millier relit la même valeur au focus", () => {
    expect(zahlAnzeige(1234.5, { punktIstDezimal: true })).toBe("1234,5");
    expect(zahlAnzeige(1.789, { nachkomma: 3, punktIstDezimal: true })).toBe("1,789");
    expect(zahlEingabeLesen(zahlAnzeige(1234.5, { punktIstDezimal: true }), { punktIstDezimal: true }).wert).toBe(1234.5);
    expect(zahlAnzeige(1234.5)).toBe("1.234,5");
  });
});

describe("App.jsx — les champs décimaux restants passent par ZahlFeld", () => {
  const faelle = [
    ['tt("Verbrauch l/100 km")', '<ZahlFeld className="inp" punktIstDezimal min="0" value={sd.verbrauch}'],
    ['tt("Verbrauch Bus l/100 km")', '<ZahlFeld className="inp" punktIstDezimal min="0" value={sd.verbrauchBus??12}'],
    ['tt("Kraftstoffpreis €/l")', '<ZahlFeld className="inp" punktIstDezimal nachkomma={3} min="0" value={sd.preis}'],
    ['tt("Szenario Kraftstoffpreis €/l")', '<ZahlFeld className="inp" punktIstDezimal nachkomma={3} min="0" style={{width:120}}'],
    ['feld:"ab Std."', '<ZahlFeld className="inp pause-in" punktIstDezimal min="0" value={r.h}'],
    ['aria-label={tt("€ pro Stunde")}', '<ZahlFeld className="inp cell lohn" punktIstDezimal min="0" aria-label={tt("€ pro Stunde")}'],
    // 08.12.2026 (bd391de374, app:fix_tranche3_1208) : le champ % garde ZahlFeld + punktIstDezimal ; sa valeur
    // passe par une prop étalée (clé AN : defaultValue + key "zp3|…" ; clé AUS : `value:r.proz` comme avant).
    ['key={ft3()?"zp3|"+r.proz', '<ZahlFeld className="inp cell lohn" punktIstDezimal key={ft3()?"zp3|"+r.proz:undefined} {...(ft3()?{defaultValue:r.proz,'],
    ['key={ft3()?"zp3|"+r.proz', ':{value:r.proz,...spur(`zr|${r.id||i}|proz`'],
  ];
  for (const [nadel, soll] of faelle) it(nadel, () => {
    const l = zeile(nadel);
    expect(l).toContain(soll);
  });
  it("plus aucun type=number sur ces champs", () => {
    for (const n of ['value={sd.verbrauch}', 'value={sd.verbrauchBus??12}', 'value={sd.preis}', 'placeholder={String(sd.preis)}', 'feld:"ab Std."', 'value={r.eurProStunde??""}']) {
      expect(zeile(n), n).not.toMatch(/<input[^>]*type="number"[^>]*(value=\{sd\.|value=\{r\.h\}|eurProStunde)/);
    }
  });
});

describe("restes du lot g3 (Kraftstoff-Liste)", () => {
  it("le champ km est un ZahlFeld (une décimale)", () => {
    expect(APP).toContain('<ZahlFeld className="km" nachkomma={1} value={man[k]??');
    expect(APP).not.toContain('<input className="km" type="number"');
  });
  it("AUD-D11-306 : km et Liter à la virgule", () => {
    expect(APP).toContain('{l!=null?zahlAnzeige(l,{nachkomma:1}):"–"}');
    expect(APP).toContain('{tot.km?zahlAnzeige(tot.km,{nachkomma:1}):"–"}');
    expect(APP).toContain('{tot.km?zahlAnzeige(tot.l,{nachkomma:1}):"–"}');
    expect(APP).toContain('import { zahlAnzeige } from "../lib/zahlEingabe.js";');
  });
  it("AUD-D11-403 : la répartition nomme des Baustellenkästen", () => {
    expect(APP).toContain('{tt("Anteil auf")} {pauschal.anzahlBaustellen} {tt("Baustellenkästen")}');
  });
});

describe("AUD-D09-304 · le « ⏳ » d'un nouveau geste retire le message du geste d'avant", () => {
  it("toast : un message « ⏳ » remplace la pile", () => {
    expect(APP).toContain('    if(typeof msg==="string"&&msg.startsWith("⏳"))setToasts([]);setToasts(t=>toastHinzu(t,{id,msg:toastText(msg),type}));');   // M3 10.12 : toastHinzu (ui:toast_ohne_doppel_1210 ; AUS = [...t, neu])
  });
});

describe("AUD-D08-418 · l'App MA passe les Anträge à lnFehltFuerMa", () => {
  it("les deux appels et la carte de la grande alerte reçoivent `antraege`", () => {
    // E5 4b (05.11.2026) : les deux écrans comptent par useMaLnOffen (lnOffenFuerMa), Anträge toujours passés
    expect(APP).toContain("const lnFehlt=useMaLnOffen({data,name,antraege})||[];");
    expect(APP).toContain("const maLnOffen=useMaLnOffen({data,name,antraege});");
    expect(APP).toContain("lnFehlt={maLnOffen}");
    expect(APP).toContain("function MaGrosseWarnung({data,name,me,kompakt=false,onLn=null,onBeleg=null,antraege=null}){");
    expect(APP.split("<MaGrosseWarnung data={data} name={name} me={me} antraege={antraege}").length - 1).toBe(2);
    expect(APP).not.toMatch(/lnFehltFuerMa\(\{weeks:[^}]*name\}\)/);
  });
});
