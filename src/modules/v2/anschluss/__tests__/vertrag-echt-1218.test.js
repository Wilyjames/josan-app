// ============================================================
//  V2 · lot G5 de l'AUDIT-16 — les contrats 16.3 sur leurs vrais appelants (clé concept:v2_vertraege_echt_1218, AUS).
//  v2Lage porte `vertrag` (engagements réels de la semaine, sources lues) ; le Vergleich porte `abgleich` par variante
//  (le total des coûts contre ses postes). Jamais un nom, jamais un montant dans ce qui est ajouté.
//  À jouer en UTC ET en Europe/Berlin. Données inventées (_echtWelt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { echtStand, PERSONEN } from "./_echtWelt.js";
import { _laufLeeren, lauf } from "../echt.js";
import { v2Lage } from "../lage.js";
import { lageSicht } from "../sicht.js";
import { alsProfil } from "./_rechte.js";
import { V2_VERTRAEGE_ECHT, vertraegeEchtAn, lageVertrag, kostenAbgleich, engagementAlsVertrag, ABGLEICH_TEXT } from "../vertragEcht.js";
import { varianteRechnen, vergleichRechnen } from "../../ansicht/vergleich.js";
import { summe } from "../../resilienz/kosten.js";

const HEUTE = "2026-12-15";
const AN = { [V2_VERTRAEGE_ECHT]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
alsProfil("chefin");
beforeEach(() => { _laufLeeren(); karte({}); });
afterEach(() => schalterLeserSetzen(null));

const ohne = (o, k) => { const { [k]: _weg, ...rest } = o; return rest; };   // eslint-disable-line no-unused-vars

describe("G5 · clé", () => {
  it("concept:v2_vertraege_echt_1218, AUS par défaut ; fiche présente", () => {
    expect(V2_VERTRAEGE_ECHT).toBe("concept:v2_vertraege_echt_1218");
    expect(vertraegeEchtAn()).toBe(false);
    expect(fs.existsSync(path.resolve(process.cwd(), "docs/schalter/concept-v2-vertraege-echt-1218.md"))).toBe(true);
  });
});

describe("G5 · v2Lage (le calcul commun)", () => {
  it("AUS : pas de champ `vertrag`, et la Lage est celle d'AN moins ce champ (rien d'autre ne change)", () => {
    const s = echtStand();
    const aus = v2Lage(s, { heute: HEUTE });
    expect(aus).not.toHaveProperty("vertrag");
    karte(AN); _laufLeeren();
    const an = v2Lage(s, { heute: HEUTE });
    expect(an).toHaveProperty("vertrag");
    expect(JSON.stringify(ohne(an, "vertrag"))).toBe(JSON.stringify(aus));
  });
  it("AN : chaque engagement de la semaine montrée et chaque source lue passent par leur contrat ; les manques sont comptés", () => {
    karte(AN);
    const s = echtStand();
    const lage = v2Lage(s, { heute: HEUTE });
    const l = lauf(s, { heute: HEUTE });
    const v = lage.vertrag;
    expect(v.engagement.geprueft).toBe(l.woche.size);
    expect(v.engagement.geprueft).toBeGreaterThan(0);
    expect(v.fakt.geprueft).toBe(l.a.stand.filter((q) => q.stand === "gelesen").length);
    // le Wochenplan ne porte ni demande, ni priorité, ni état commercial, ni projet, ni échéance, ni volume : constat, pas invention
    for (const f of ["nachfrage", "prioritaet", "kommerziell", "projekt", "frist", "volumen"]) expect(v.engagement.fehlt[f], f).toBe(v.engagement.geprueft);
    expect(v.engagement.fehlt.baustelle || 0).toBe(0);
    expect(v.engagement.fehlt.posten || 0).toBe(0);
    expect(v.text).toMatch(/^Verträge 16\.3: \d+ von \d+ Einsätzen vollständig · \d+ von \d+ Quellen vollständig$/);
  });
  it("AN : aucun nom ni identifiant de personne, aucun montant dans `vertrag`", () => {
    karte(AN);
    const j = JSON.stringify(v2Lage(echtStand(), { heute: HEUTE }).vertrag);
    for (const [name, id] of PERSONEN) { expect(j).not.toContain(name); expect(j).not.toContain(`"${id}"`); }
    expect(j).not.toMatch(/€|EUR|betrag|kosten/i);
  });
  it("AN : un profil sans droit sur le plan ne reçoit pas `vertrag` (le filtre de droits s'applique)", () => {
    karte(AN);
    const lage = v2Lage(echtStand(), { heute: HEUTE });
    expect(lageSicht(lage, { profil: "x", gelesen: true, darf: { plan: false } })).not.toHaveProperty("vertrag");
  });
  it("seule la semaine montrée compte (J−1 et J+1 sont lus pour le calcul, pas contrôlés ici)", () => {
    const e = (id) => ({ engagementId: id, baustelle: "Nord", segment: { von: 0, bis: 60 }, posten: [{ funktion: "SIPO" }] });
    const l = { a: { welt: { engagements: [e("vorher"), e("w1"), e("w2"), e("nachher")] }, stand: [] }, woche: new Set(["w1", "w2"]) };
    expect(lageVertrag(l).engagement.geprueft).toBe(2);
    expect(lageVertrag({ ...l, woche: null }).engagement.geprueft).toBe(4);   // sans semaine connue : tout ce qui est lu
  });
  it("rien de lu → « nicht gelesen », jamais 0", () => {
    expect(lageVertrag(null)).toEqual({ engagement: null, fakt: null, text: "Verträge 16.3: nicht gelesen" });
  });
  it("un engagement : seuls les champs portés par l'app ; « — » n'est pas une Baustelle", () => {
    expect(engagementAlsVertrag({ engagementId: "x", baustelle: "—", segment: { von: 0, bis: 60 }, posten: [{ funktion: "SIPO" }] }))
      .toEqual({ id: "x", baustelle: null, segment: { von: 0, bis: 60 }, posten: ["SIPO"] });
  });
});

describe("G5 · Résultat : les coûts se réconcilient avec leurs postes (16.3 l. 1236)", () => {
  it("total = postes → stimmt ; total faussé → weicht ; un prix manquant → nicht gemessen", () => {
    const posten = [{ id: "a", betrag: 70, quelle: "Testdaten" }, { id: "b", betrag: 12.5, quelle: "Testdaten" }];
    const s = summe(posten);
    expect(kostenAbgleich(s, posten)).toEqual({ stimmt: true, text: ABGLEICH_TEXT.stimmt });
    expect(kostenAbgleich({ ...s, bekannt: s.bekannt + 1 }, posten)).toEqual({ stimmt: false, text: ABGLEICH_TEXT.weicht });
    const teil = [posten[0], { id: "c", betrag: null }];
    expect(kostenAbgleich(summe(teil), teil)).toEqual({ stimmt: null, text: ABGLEICH_TEXT.offen });
  });
  it("le texte du rapprochement ne contient jamais de montant", () => {
    for (const t of Object.values(ABGLEICH_TEXT)) expect(t).not.toMatch(/\d|€/);
  });
  it("Vergleich AUS : aucune variante ne porte `abgleich` ; AN : chacune le porte, et rien d'autre ne change", () => {
    const aus = vergleichRechnen();
    const ids = aus.varianten.map((v) => v.id);
    for (const v of aus.varianten) expect(v).not.toHaveProperty("abgleich");
    karte(AN);
    const an = vergleichRechnen();
    expect(an.varianten.map((v) => v.id)).toEqual(ids);
    for (const v of an.varianten) {
      expect(v.abgleich.stimmt === null ? v.total.gemessen : v.abgleich.stimmt).not.toBe(v.abgleich.stimmt === null ? true : false);
    }
    expect(JSON.stringify({ ...an, varianten: an.varianten.map((v) => ohne(v, "abgleich")) })).toBe(JSON.stringify(aus));
  });
  it("Vergleich AN : un total mesuré se réconcilie (stimmt) ; un total non mesuré reste « nicht gemessen »", () => {
    karte(AN);
    for (const id of ["P0", "P1", "P2"]) {
      let v; try { v = varianteRechnen(id); } catch { continue; }
      if (v.total.gemessen) expect(v.abgleich, id).toEqual({ stimmt: true, text: ABGLEICH_TEXT.stimmt });
      else expect(v.abgleich, id).toEqual({ stimmt: null, text: ABGLEICH_TEXT.offen });
    }
  });
});
