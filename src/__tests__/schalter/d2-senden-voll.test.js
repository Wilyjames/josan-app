// Bank K3-SCHALTER-D2 · PRÜFER-20 ROT 1 (#36 6501764298) : sous tables, LnwTab
// tient des TÊTES ; l'envoi compose son gabarit sur le CONTENU (tabellen
// `blatt*`, felder.qm_freigabe). Il doit prendre la fiche complète
// (listenLeser.js#vollesDokument → dokument_lesen), jamais la tête.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { gabaritFuerDokument } from "../../lib/dokument/gabarite.js";
import { dokumentKopf } from "../../lib/dokument/koepfe.js";
import { normDokument } from "../../lib/dokument/objekt.js";
import { KONTROLLE_VORLAGE_ID } from "../../lib/kontrolle.js";
import { vollesDokument } from "../../lib/dokument/listenLeser.js";

const lnw = normDokument({
  id: "lnw-1", wurzel: "lnw-1", version: 1, vorlage: "LNW-FWD", zustand: "entwurf", baustelle: "40|0",
  zeitraum: { von: "2026-09-28", bis: "2026-10-04" },
  felder: { anr: { wert: "A-1" } },
  tabellen: { blatt1: [{ name: "Zora Musterfall", von: "07:00", bis: "15:00" }], material_bestellt: [] },
});
const kontrolle = normDokument({
  id: "kb-1", wurzel: "kb-1", version: 1, vorlage: KONTROLLE_VORLAGE_ID, zustand: "entwurf", baustelle: "40|0",
  felder: { anr: { wert: "A-1" }, qm_freigabe: { wert: "Version 2.0 · 30.09.2026 · QM Muster" } },
  tabellen: { punkte: [{ ok: true }] },
});
const katalog = [lnw, kontrolle];
const koepfe = katalog.map((d) => normDokument(dokumentKopf(d)));
const lesen = async (id) => { const d = katalog.find((x) => x.id === id); return { da: !!d, dokument: d || null }; };
const plain = (v) => JSON.parse(JSON.stringify(v));

describe("D2 · Senden unter tables : der Gabarit der vollen Fiche", () => {
  it("le défaut : sur la tête, le LNW n'a plus de gabarit et le Kontrollbogen perd sa QM-Freigabe", () => {
    expect(gabaritFuerDokument(lnw)).not.toBeNull();
    expect(gabaritFuerDokument(koepfe[0])).toBeNull();
    expect(plain(gabaritFuerDokument(koepfe[1]))).not.toEqual(plain(gabaritFuerDokument(kontrolle)));
  });
  it("tables : vollesDokument lit par dokument_lesen — gabarit ≠ null, QM-Freigabe juste", async () => {
    const l = await vollesDokument("lnw-1", koepfe, { modus: "tables", lesen });
    expect(gabaritFuerDokument(l)).not.toBeNull();
    expect(plain(gabaritFuerDokument(l))).toEqual(plain(gabaritFuerDokument(lnw)));
    const k = await vollesDokument("kb-1", koepfe, { modus: "tables", lesen });
    expect(plain(gabaritFuerDokument(k))).toEqual(plain(gabaritFuerDokument(kontrolle)));
    expect(await vollesDokument("gibts-nicht", koepfe, { modus: "tables", lesen })).toBeNull();
  });
  it("kv / dual : la fiche de la liste, aucun appel serveur", async () => {
    const nie = async () => { throw new Error("pas d'appel sous kv"); };
    expect(await vollesDokument("lnw-1", katalog, { modus: "kv", lesen: nie })).toBe(lnw);
    expect(await vollesDokument("kb-1", katalog, { modus: "dual", lesen: nie })).toBe(kontrolle);
  });
  it("LnwTab : sendenGeste prend vollesDokument, plus la liste de la vue", () => {
    const src = fs.readFileSync("src/modules/ln/components/LnwTab.jsx", "utf8");
    const geste = src.slice(src.indexOf("const sendenGeste"), src.indexOf("const sendenGeste") + 400);
    expect(geste).toMatch(/await vollesDokument\(id, dokQ\.data\)/);
    expect(geste).not.toMatch(/dokQ\.data \|\| \[\]\)\.find/);
  });
});
