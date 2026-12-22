// EINSTELLEN EINFACH 1222 — le vrai catalogue sous l'écran : lire à la demande, écrire, revenir, ne rien inventer. DONNÉES INVENTÉES.
import { readFileSync, readdirSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { portenBauen } from "../anschluss.js";
import { lageBauen, wertText, niemand } from "../lage.js";
import { ortWahl } from "../auswahl.js";
import { probeWelt } from "../_welt.js";
import { probeStand } from "../../../plan1222/stunde/_probe.js";

async function bauen({ offen = true } = {}) {
  const w = probeWelt(), app = { _q: structuredClone(w.stadt()), _profil: "chefin", _heute: "2026-12-22", stunde: probeStand() }, geladen = [];
  let n = 0; const porten = portenBauen(app, w.R, { neuLaden: async (q) => { geladen.push(q); app._q = q; }, geaendert: () => { n += 1; }, jetzt: () => 1000 });
  if (offen) await porten.oeffnen();
  return { w, app, porten, lage: lageBauen(porten), geladen, gemalt: () => n };
}
describe("Einstellen einfach · le catalogue réel", () => {
  it("rien n'est lu de plus avant l'ouverture ; ensuite une seule fois", async () => {
    const { w, porten, gemalt } = await bauen({ offen: false });
    porten.katalog(); expect(w.lesungen).toEqual([]);
    await Promise.all([porten.oeffnen(), porten.oeffnen()]); await porten.oeffnen();
    expect([...w.lesungen].sort()).toEqual(["dossier", "profilziel", "pult", "stufe5", "traeger"]); expect(gemalt()).toBe(1);
  });
  it("une Frist et une Vertretung : deux écritures, la ville suit, Rückgängig remet tout", async () => {
    const { w, app, lage, geladen } = await bauen();
    const f = lage.nach("frist.objektiv.ln_3t"), v = lage.nach("vertretung.lnb");
    expect(niemand(v.heute.wert)).toBe(true);
    lage.waehlen(f, 3); lage.waehlen(v, v.empfohlen.wert); expect(w.rufe).toEqual([]);
    const r = await lage.uebernehmen(); expect(r.fehler).toEqual({});
    expect(w.rufe.map((x) => x[0])).toEqual(["frist", "vertretung"]);
    expect(lage.nach(f.id).heute.wert).toBe(3); expect(geladen).toHaveLength(1);
    expect(app._q.regler.fristen.find((x) => x.element === "ln_3t" && x.portee === "firma").wert).toBe(3);
    expect("traeger" in app._q).toBe(false);
expect(lage.porten.verlauf().slice(0, 2).map((x) => [x.name, x.nachherText, !!x.beleg])).toEqual(expect.arrayContaining([[f.name, "3 Werktage", true], [v.name, v.empfohlen.text, true]]));
    expect(await lage.zurueck(lage.stand().letzte)).toBe(true);
    expect(lage.nach(f.id).heute.wert).toBe(5); expect(niemand(lage.nach(v.id).heute.wert)).toBe(true);
    const l = lage.porten.verlauf(); expect(l).toHaveLength(4); expect(l.slice(2).every((x) => !x.beleg && x.zurueckWarum)).toBe(true);
  });
  it("journal pas lu : la lacune est dite, le geste de cette visite reste visible", async () => {
    const { w, porten, lage } = await bauen({ offen: false }); w.q.dossier = null; await porten.oeffnen();
    const f = lage.nach("frist.objektiv.ln_3t"); lage.waehlen(f, 3); await lage.uebernehmen();
    expect(porten.verlauf().map((x) => x.name)).toEqual([f.name]); expect(porten.verlaufLuecke()).toMatch(/nicht gelesen/);
  });
  it("d'un but aux réglages : les heures viennent du catalogue ; ce qui ne se calcule pas n'a aucun chiffre", async () => {
    const { w, porten } = await bauen();
    const z = porten.ziele(); expect(z.length).toBeGreaterThan(5); expect(z.some((x) => x.ort === "g6")).toBe(false);
    const g = await porten.wege("ziel.g5"); expect(g.beste.stunden).toBeGreaterThan(0); expect(w.rufe).toEqual([]);
    for (const x of g.wege) { expect(x.regler.fest).toBeUndefined(); if (x.wirkung && !x.wirkung.berechenbar) { expect(x.stunden).toBe(null); expect(x.wirkung.stunden).toBe(null); } }
  });
  it("chaque valeur du catalogue se dit en mots, jamais une clé ni « nicht gelesen » à tort", async () => {
    const { porten } = await bauen();
    for (const r of porten.katalog().regler) {
      if (r.empfohlen) expect(wertText({ ...r, empfohlen: null, heute: null }, r.empfohlen.wert), r.id).not.toMatch(/nicht gelesen|undefined|_/);
      for (const o of r.grenzen.optionen || []) expect(wertText(r, o.wert), r.id).not.toBe("nicht gelesen");
    }
    expect(wertText({ grenzen: { einheitText: "Tage" } }, { min: 20, max: 40 })).toBe("von 20 bis 40 Tage");
  });
  it("chaque lieu de la carte : trois au plus, le Lohn visible mais fermé", async () => {
    const { porten } = await bauen();
    for (const o of ["g2", "g3", "g5", "prof.lnb", "bed.person_regel", "abl.ersatz", "kat.z1", "proj.Baustelle B"]) { const x = ortWahl(porten, o); expect(x.zuerst.length, o).toBeGreaterThan(0); expect(x.zuerst.length).toBeLessThanOrEqual(3); }
    for (const r of ortWahl(porten, "prof.lohn").zuerst) expect(r.darf.ja).toBe(false);
  });
  it("la même Frist pour un client : une ligne par Baustelle, un seul « Übernehmen », tout revient ; le Betrieb ne bouge pas", async () => {
    const { w, app, porten, lage } = await bauen();
    const tag = (baustelle, kunde) => ({ titles: [baustelle], days: [{ baustelle, kunde, uhrzeit: "06:00-14:30" }], pers: [{ perDay: [{ gemeldet: "Probe" }] }] });
    app._q = { ...app._q, leitstand: { ...app._q.leitstand, weeks: [{ tag: "KW51", monday: "2026-12-14", blocks: [tag("Baustelle A", "Kunde X"), tag("Baustelle B", "Kunde X"), tag("Baustelle C", "Kunde Y")] }] } };
    const f = lage.nach("frist.objektiv.ln_3t"), kunden = porten.kunden(); expect(kunden.length).toBeGreaterThan(0);
    const g = porten.fuerKunde(f, kunden[0].kunde); expect(g.regler.length).toBe(kunden[0].baustellen.length); expect(porten.baustellen()).toEqual(expect.arrayContaining(kunden[0].baustellen));
    for (const r of g.regler) lage.waehlen(r, 4); expect(w.rufe).toEqual([]);
    const x = await lage.uebernehmen(); expect(x.fehler).toEqual({}); expect(x.getan).toHaveLength(g.regler.length); expect(w.rufe.every(([n, o]) => n === "frist" && o.portee === "projekt")).toBe(true);
    expect(lage.nach(f.id).heute.wert).toBe(5); expect(lage.nach(g.regler[0].id).heute.wert).toBe(4);
    expect(await lage.zurueck(lage.stand().letzte)).toBe(true); expect(lage.nach(g.regler[0].id).heute.wert).toBe(5);
    expect(porten.nurFuer(f, { profil: "lnb" }).id).toBe("frist.objektiv.ln_3t@profil:lnb");
  });
  it("nos attributs portent notre préfixe : la ville écoute data-zurueck, data-auf… sur tout son tiroir", () => {
    const dir = new URL("../", import.meta.url);
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".jsx"))) for (const a of readFileSync(new URL(f, dir), "utf8").match(/\bdata-[a-z0-9-]+/g) || []) expect(a, f).toMatch(/^data-e22-/);
  });
});
