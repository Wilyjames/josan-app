// Wagon c · L28 (M2.chef-serveur-2 …u8n6, serveur m2/zero-l28-lohn-ma-uuid-1111 @2c91bf52c7) — toggleAb écrivait
// `maByName(sd,name)?.id||name` dans state:lohnabschluss : une clé NOM, et entre deux homonymes la première fiche.
// Derrière LE MÊME interrupteur que le serveur, read_from["lohn.ma_uuid_eindeutig"]="ein" (AUS = comme avant) :
// la fiche se cherche par étages (actifs, puis inactifs, puis supprimés) ; une seule → son id ; aucune ou plusieurs
// → refus, sans écrire. Reprise 19.11 (audit M6) : en prod lohn.ma_uuid_eindeutig vaut déjà "ein" ; le client
// suit donc AUSSI la clé neuve lohn:toggleab_garde_1119 (AUS = comme avant, même si le serveur est allumé). Fiche : docs/schalter/lohn-ma-uuid-eindeutig.md (serveur), renvoi client dans ce banc.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { gleicherName } from "../../lib/format.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const zeile = APP.split("\n").find((z) => z.startsWith("  const toggleAb=async(name)=>{"));

function idVon({ schalter, mitarbeiter, name, garde = true }) {
  expect(zeile, "toggleAb").toBeTruthy();
  const i = zeile.indexOf("const lohnUuid=");
  expect(i, "la lecture de l'interrupteur dans toggleAb").toBeGreaterThan(0);
  const j = zeile.indexOf("const id=", i);
  const k = zeile.indexOf(";", zeile.indexOf("const id=", i) + 9) + 1;
  const stmt = zeile.slice(i, k);
  const toasts = [];
  const r = new Function("kastenKarte", "sd", "name", "toast", "tt", "maByName", "gleicherName",
    `${stmt} return {id};`)(
    () => (schalter ? { "lohn.ma_uuid_eindeutig": "ein", ...(garde === false ? {} : { "lohn:toggleab_garde_1119": "an" }) } : {}), { mitarbeiter }, name,
    (t, k2) => { toasts.push([t, k2]); return "toast"; }, (s) => s,
    (sd, n) => (sd.mitarbeiter || []).find((m) => m && gleicherName(m.name, n)), gleicherName);
  expect(j).toBeGreaterThan(i);
  return { r, toasts };
}
const ZWEI = [{ id: "a", name: "Testa Muster" }, { id: "b", name: "Testa Muster" }];

describe("L28 · toggleAb écrit l'id de LA fiche, jamais un nom ni un homonyme au hasard", () => {
  it("AUS : comme avant (premier homonyme ; nom si aucune fiche)", () => {
    expect(idVon({ schalter: false, mitarbeiter: ZWEI, name: "Testa Muster" }).r.id).toBe("a");
    expect(idVon({ schalter: false, mitarbeiter: [], name: "P-Unbekannt" }).r.id).toBe("P-Unbekannt");
  });
  it("EIN : deux actifs homonymes → refus, rien d'écrit", () => {
    const { r, toasts } = idVon({ schalter: true, mitarbeiter: ZWEI, name: "Testa Muster" });
    expect(r).toBe("toast");
    expect(toasts[0][1]).toBe("err");
  });
  it("EIN : aucune fiche → refus (comme l.16461), pas de clé nom", () => {
    const { r } = idVon({ schalter: true, mitarbeiter: [], name: "P-Unbekannt" });
    expect(r).toBe("toast");
  });
  it("EIN : un actif et un parti du même nom → l'actif", () => {
    const { r } = idVon({ schalter: true, mitarbeiter: [{ id: "alt", name: "Testa Muster", aktiv: false }, { id: "neu", name: "Testa Muster" }], name: "Testa Muster" });
    expect(r.id).toBe("neu");
  });
  it("EIN : seulement un parti → lui (la paie d'un parti se ferme encore)", () => {
    const { r } = idVon({ schalter: true, mitarbeiter: [{ id: "alt", name: "Testa Muster", aktiv: false }], name: "Testa Muster" });
    expect(r.id).toBe("alt");
  });
  it("reprise 19.11 : serveur « ein » mais lohn:toggleab_garde_1119 absente → comme avant (premier homonyme)", () => {
    expect(idVon({ schalter: true, garde: false, mitarbeiter: ZWEI, name: "Testa Muster" }).r.id).toBe("a");
  });
});
