// PLANSPIEL-2 · 18.12.2026 — banc de l'intérieur Signale / Koordination (lecteur pur, contrat ../_innen.js).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import KATALOG from "../../ablaeufeV2_1216.gen.json";
import { SIGNALE as PLAN } from "../../../../signale1216/signalPlan.js";
import { lesenInnenSignale, INNEN_SCHLUESSEL, PLAN_OHNE_PAIE, istPaie } from "../signale.js";
import { regelLeserTransitiv, regelLeserDirekt, regelPaie } from "../../../__tests__/planspiel-1215-garde/_regeln.js";

const HEUTE = "2026-12-18";
const RECHTE = ["lage", "msgs"];
const karte = { "concept:signale_v2_1216": "an" };
const meldungen = () => [
  { id: "n1", typ: "kraftstoff_anfrage", an: "dispo:kraftstoff", created_at: "2026-12-18T07:00:00Z", titel: "Neue Tankanfrage von Erika Muster", text: "Fahrt nach Kaiserslautern, 24,87 €" },
  { id: "n2", typ: "tankbeleg_mahnung", an: "ma:ma-1", created_at: "2026-12-17T07:00:00Z", gelesen_am: "2026-12-17T08:00:00Z", text: "Erika, Beleg fehlt" },
  { id: "n3", typ: "kraftstoff_freigabe_korrigiert", an: "ma:ma-2", created_at: "2026-12-16T07:00:00Z" },
  { id: "n4", typ: "kraftstoff_anfrage", an: "dispo:kraftstoff", created_at: "2026-12-15T07:00:00Z", bestaetigt_am: "2026-12-15T09:00:00Z" },
  { id: "n5", typ: "abwesenheit_offen", an: "dispo:verwaltung", created_at: "2026-12-18T06:00:00Z", text: "Max Probe krank: Grippe" },
  { id: "n6", typ: "ma_ist_lohn_korrigiert", an: "ma:ma-1", text: "Lohn 1.234,56 €" },
  { id: "n7", typ: "antrag_neu", an: "dispo:lohn", details: { art: "vorschuss", betrag: 500 } },
  { id: "n8", typ: "unbekannt_xyz", an: "dispo:qm" },
];
const voll = (o = {}) => lesenInnenSignale({ karte, meldungen: meldungen(), mitarbeiter: [{ id: "ma-1", name: "Erika Muster" }] }, { profil: "chefin", heute: HEUTE, rechte: RECHTE, ...o });

describe("Intérieur Signale", () => {
  const r = voll();
  const ob = (id) => r.objekte.find((o) => o.id === id);
  it("sans droit : verweigert ; clé AUS", () => {
    expect(lesenInnenSignale({ meldungen: meldungen() }, { profil: "material", heute: HEUTE, rechte: ["material"] })).toEqual({ domaene: "signale", verweigert: true });
    expect(INNEN_SCHLUESSEL).toBe("planspiel:innen_signale_1218");
  });
  it("le catalogue V2 sans la paie : chaque type, son canal, son délai, ses destinataires", () => {
    expect(PLAN_OHNE_PAIE.length).toBe(PLAN.filter((s) => !istPaie(s)).length);
    expect(PLAN_OHNE_PAIE.some((s) => s.typ === "tagesbericht_erinnerung")).toBe(true);
    const t = ob("signaltyp:kraftstoff_anfrage");
    expect(t.zustand).toBe("an");
    expect(t.werte.frist).toBe("4 Std.");
    expect(t.werte.kanal).toBe("sofort (Glocke und Push)");
    expect(t.werte.offen).toBe(1);
    expect(r.links).toContainEqual({ von: "signaltyp:kraftstoff_anfrage", nach: "profil:kraftstoff", art: "geht_an" });
    expect(r.links).toContainEqual({ von: "signaltyp:kraftstoff_anfrage", nach: "ablauf:kraftstoff_ablauf_leitstand_entscheidung", art: "gehoert_zu" });
    expect(r.links.some((l) => l.nach === "profil:lohn")).toBe(false);
  });
  it("les messages en attente : état, destinataire, type ; réglés exclus ; ancienne source reprise", () => {
    expect(ob("meldung:n1").zustand).toBe("offen");
    expect(ob("meldung:n2").zustandText).toBe("gelesen, nicht erledigt");
    expect(ob("meldung:n3").werte.typ).toBe("kraftstoff_entschieden");
    expect(ob("meldung:n4")).toBeUndefined();
    expect(ob("meldung:n8")).toBeUndefined();
    expect(r.links).toContainEqual({ von: "meldung:n1", nach: "profil:kraftstoff", art: "wartet_bei" });
    expect(r.links).toContainEqual({ von: "meldung:n2", nach: "mitarbeiter:ma-1", art: "wartet_bei" });
  });
  it("paie : jamais lue, même comptée ; absence : comptée, jamais reliée ni motivée", () => {
    expect(ob("meldung:n6")).toBeUndefined();
    expect(ob("meldung:n7")).toBeUndefined();
    expect(ob("meldung:n5")).toBeUndefined();
    expect(r.stand.abwesendOffen).toBe(1);
    const s = JSON.stringify(r);
    for (const v of ["1.234,56", "500", "Grippe", "krank:", "Kaiserslautern", "24,87", "Erika, Beleg"]) expect(s).not.toContain(v);
    expect(r.signale.some((x) => /lohn/.test(x.code))).toBe(false);
  });
  it("Abläufe et gestes du catalogue, avec lien profond", () => {
    const ab = (id) => r.ablaeufe.find((a) => a.ablaufId === id);
    expect(ab("kraftstoff_ablauf_leitstand_entscheidung").objekte).toEqual(["meldung:n1"]);
    expect(ab("kraftstoff_ablauf_leitstand_entscheidung").schritte.find((s) => s.nr === 1).offen).toBe(1);
    const ids = new Set(KATALOG.ablaeufe.map((a) => a.id));
    for (const a of r.ablaeufe) expect(ids.has(a.ablaufId)).toBe(true);
    const alle = new Set(KATALOG.ablaeufe.flatMap((a) => a.schritte.map((s) => s.gesteId)));
    for (const g of r.gesten) { expect(alle.has(g.gesteId)).toBe(true); expect(g.gesteId).not.toMatch(/lohn|abzug/i); }
    const g = Object.fromEntries(r.gesten.map((x) => [x.gesteId, x]));
    expect(g["kraftstoff.annehmen"].link).toBe("/?ort=%2Ffuel");
    expect(g["kraftstoff.annehmen"].fuer).toEqual(["meldung:n1"]);
  });
  it("signaux : un par type du catalogue, avec le compte des messages en attente", () => {
    const s = Object.fromEntries(r.signale.map((x) => [x.code, x]));
    expect(s.kraftstoff_anfrage.anzahl).toBe(1);
    expect(s.kraftstoff_entschieden.objekte).toEqual(["meldung:n3"]);
    expect(r.signale.length).toBe(PLAN_OHNE_PAIE.length);
  });
  it("règle des noms : bureau = vrais noms ; Mitarbeiter = « Du » ; noms seulement dans `namen`", () => {
    const { namen, ...rest } = r;
    expect(namen).toEqual({ "mitarbeiter:ma-1": "Erika Muster" });
    expect(JSON.stringify(rest)).not.toContain("Erika");
    expect(voll({ profil: "mitarbeiter", selbst: "ma-1" }).namen).toEqual({ "mitarbeiter:ma-1": "Du" });
    expect(voll({ profil: "gast" }).namen).toBeUndefined();
  });
  it("clé V2 éteinte : types « aus » ; sans source : nicht gelesen, jamais 0", () => {
    const aus = lesenInnenSignale({ karte: {}, meldungen: [] }, { profil: "chefin", heute: HEUTE, rechte: RECHTE });
    expect(aus.stand.signaleV2).toBe("aus");
    expect(aus.objekte.find((o) => o.id === "signaltyp:kraftstoff_anfrage").zustand).toBe("aus");
    const leer = lesenInnenSignale({}, { profil: "chefin", heute: HEUTE, rechte: RECHTE });
    expect(leer.nichtGelesen.map((x) => x.id)).toEqual(["karte", "meldungen", "mitarbeiter"]);
    expect(leer.stand.abwesendOffen).toBe("nicht gelesen");
    for (const s of leer.signale) expect(s.anzahl).toBe("nicht gelesen");
    for (const a of leer.ablaeufe) expect(a.laufend).toBe("nicht gelesen");
    expect(leer.objekte.every((o) => o.art === "signaltyp" && o.zustand === "nicht gelesen")).toBe(true);
    expect(leer.stand.kw).toBe("2026-W51");
    expect(JSON.stringify(voll())).toBe(JSON.stringify(r));
  });
  it("pureté H4", () => {
    const d = "src/modules/planspiel1215/lesen/innen/signale.js", src = fs.readFileSync(d, "utf8");
    expect(regelLeserDirekt(d, src)).toEqual([]);
    expect(regelLeserTransitiv(d)).toEqual([]);
    expect(regelPaie(d, src)).toEqual([]);
  });
});
describe("C2-BLOCKADEN (23.12.2026) : un message lu ne reste pas en attente, sauf kritisch", () => {
  it("la règle de la cloche de l'app, dans la file dérivée aussi", async () => {
    const { signaleAusMeldungen } = await import("../../../host/innenSignale1220.js");
    const m = (id, prioritaet, mehr = {}) => ({ id, typ: "zuweisung_status", prioritaet, created_at: "2026-12-20T08:00:00Z", ...mehr }), gelesen = { gelesen_am: "2026-12-21T08:00:00Z" };
    expect(signaleAusMeldungen([m("neu", "wichtig"), m("gelesen", "wichtig", gelesen), m("krit", "kritisch", gelesen), m("zu", "kritisch", { ...gelesen, bestaetigt_am: "2026-12-21T09:00:00Z" })]).map((x) => x.id)).toEqual(["meldung:krit", "meldung:neu"]);
  });
});
