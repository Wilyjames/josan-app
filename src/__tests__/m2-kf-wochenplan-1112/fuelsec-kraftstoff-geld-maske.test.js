// M2.chef-serveur-2 · 12.11.2026 — P023-D1, part App.jsx « AUTO · KRAFTSTOFF » (FuelSec, Wochenplan / Bilanz 04 /
// KraftstoffView) : les € suivent l'interrupteur `read_from["kraftstoff:geld_einsatzleitung_maske"]` comme la part
// Fuhrpark (src/modules/fuhrpark/kfGeld.js) et la part serveur (20261111422100). AUS = l'écran d'aujourd'hui.
// Sans ce patch, sous AN l'Einsatzleitung reçoit du serveur des Anfragen SANS betragFreigegeben : FuelSec retombe sur
// l'estimation km × l/100 × €/l et l'affiche en clair (et « 0,00 € » aux Besondere Fahrten).
// Les VRAIES lignes d'App.jsx sont exécutées (trouvées par leur contenu) ; UAPP2_APP=<fichier> juge une version corrigée.
import { describe, it, expect, vi, beforeEach } from "vitest";

const schalter = vi.hoisted(() => ({ an: false }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => schalter.an && k === "kraftstoff:geld_einsatzleitung_maske" }));

import { APP, zeileNr, jsxAusfuehren, textVon, klammerAb } from "../u-app2-1111/_app.js";
import { euro } from "../../lib/format.js";
import { betragFormat } from "../../modules/dateien/postfachGeld.js";
import { kfGeldMaske } from "../../modules/fuhrpark/kfGeld.js";

function ausdruck(vor) {   // le contenu de l'accolade `{…}` qui commence par `vor`
  const i = zeileNr(vor);
  const text = APP.slice(i, i + 60).join("\n");
  const s = text.indexOf(vor);
  return klammerAb(text, s).slice(1, -1);
}

async function fuelsec(drole, { ohneBetrag = false } = {}) {
  const von = zeileNr("const effKm=(k)=>{const m=man[k];");
  const bis = zeileNr('const canParam=setStammdaten&&stammGruppeDarf("kraftstoff",drole,null);');
  expect(bis - von).toBeLessThan(15);
  const anweisungen = APP.slice(von, bis + 1).join("\n");
  const tabelle = ausdruck('{zeilen.length?<><div className="table-scroll">');
  const besondereJsx = ausdruck("{besondere.length>0&&(()=>{");
  const baum = await jsxAusfuehren(`(()=>{${anweisungen}\nreturn [${tabelle}, ${besondereJsx}];})()`, {
    zeilen: [{ einsatz: null, anfrage: { id: "a1", name: "Fahrer Eins", kmBerechnet: 100, ...(ohneBetrag ? {} : { betragFreigegeben: 40.5 }), startAdresse: "S", zielAdresse: "Z", schichtId: "s1" } }],
    besondere: [{ id: "b1", name: "Fahrer Zwei", besonderheitGrund: "Messe", startAdresse: "A", zielAdresse: "B", kmBerechnet: 50, ...(ohneBetrag ? {} : { betragFreigegeben: 22.3 }) }],
    sd: { preis: 1.8, verbrauch: 8 }, vbFuer: () => 8, man: {}, akm: {}, manStart: {}, run: false, fail: 0,
    setStammdaten: null, stammGruppeDarf: () => false, schichtTag: () => 1, DAYS_S: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
    zahlAnzeige: (n) => String(n), tt: (x) => x, euro, betragFormat, kfGeldMaske, drole,
  });
  return textVon(baum);
}

beforeEach(() => { schalter.an = false; });

describe("M2 · P023-D1 — FuelSec (AUTO · KRAFTSTOFF) suit le masque Geld Kraftstoff", () => {
  it("① AUS (défaut), Einsatzleitung : l'écran d'aujourd'hui, montants en clair", async () => {
    const t = await fuelsec("einsatzleiter");
    for (const s of ["40,50 €", "22,30 €"]) expect(t).toContain(s);
    expect(t).not.toContain("•••");
  });
  it("② AN, Einsatzleitung : aucun €, « ••• » aux 4 montants (ligne, somme, Besondere, somme Besondere) ; km restent", async () => {
    schalter.an = true;
    const t = await fuelsec("einsatzleiter");
    expect(t).not.toContain("€");
    expect(t.split("•••").length - 1).toBe(4);
    expect(t).toContain("100");
  });
  it("③ AN, profil kraftstoff (vue des montants) : montants lisibles", async () => {
    schalter.an = true;
    const t = await fuelsec("kraftstoff");
    for (const s of ["40,50 €", "22,30 €"]) expect(t).toContain(s);
    expect(t).not.toContain("•••");
  });
  it("⑤ AN, Einsatzleitung, données telles que le serveur les rend (sans betragFreigegeben) : l'estimation ne s'affiche pas", async () => {
    schalter.an = true;
    const t = await fuelsec("einsatzleiter", { ohneBetrag: true });
    expect(t).not.toContain("€");
    expect(t).not.toContain("14,40");   // 100 km × 8 l/100 × 1,80 €/l
  });
  it("④ AN, sans drole (appel de la Bilanz 04, montrée aux seuls profils qui voient les montants) : montants en clair", async () => {
    schalter.an = true;
    expect(APP.some((l) => l.includes('bilanz04OhneBerechtigung(drole)?') && l.includes("<FuelSec week={week} sd={sd} anfragen={anfragen}/>"))).toBe(true);
    const t = await fuelsec(undefined);
    for (const s of ["40,50 €", "22,30 €"]) expect(t).toContain(s);
    expect(t).not.toContain("•••");
  });
});
