// ============================================================
//  Z1 · LOT N3 (13.12.2026) — CIRCUIT (d) : Material. Bestand d'un article → Ausgabe à une Baustelle (imLager baisse)
//  → Mindestbestand unterschritten (cloche) → à zéro (kritisch) → Rückgabe (remonte) → Rückgabe defekt (hors
//  disponible) → réparée (defekt_erledigt) → la cloche n'est plus due. Puis le radar des retours (7 jours), la file
//  (règle C2 bestand_niedrig) et le serveur (material_bestand_ticken, PGlite) sur le même circuit.
//  Joué sur la logique de l'app (artikelStand, bestandNiedrigNotifikationen, offeneRueckgaben…). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, beforeAll, afterAll } from "vitest";
import * as F from "../../data/backendFlag.js";
import { artikelStand, offeneRueckgaben, traegerAnteile } from "../../modules/material/logic.js";
import {
  bestandNiedrigNotifikationen, BESTAND_NIEDRIG_PRAEFIX, materialAusgegebenNotif, materialRueckgabePruefungNotif,
  materialRueckgabeEntschiedenNotif, rueckgabeFaelligNotifikationen, uebernommenId,
} from "../../modules/notifications/ereignisse.js";
import { istOffen } from "../../modules/notifications/logic.js";
import { istProfil } from "../../lib/roles.js";
import { entscheidungenFuer, zaehlerFuerMenue, C2_SCHALTER } from "../../lib/entscheidungen.js";
import { bestandNiedrigQuelle } from "../../lib/c2Quellen.js";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

afterEach(() => F._readFromFuerBank({}));

const BS = "Test Baustelle Nord";
const ART = { id: "t-kegel", name: "Test Leitkegel", bestand: 10, mindest: 6 };
const T0 = "2026-12-01T07:00:00.000Z";
const bew = (id, typ, menge, extra = {}) => ({ id, artikelId: ART.id, typ, menge, baustelle: BS, ts: T0, ...extra });
/** Le circuit, mouvement après mouvement (chaque étape = la liste des mouvements jusque-là). */
const SCHRITTE = [
  [],
  [bew("b1", "ausgabe", 5, { empfaenger: "Test Anna", empfaengerId: "t-anna" })],
  [bew("b2", "ausgabe", 5, { empfaenger: "Test Ben", empfaengerId: "t-ben", ts: "2026-12-01T08:00:00.000Z" })],
  [bew("b3", "rueckgabe", 3, { zustand: "ok", ts: "2026-12-02T07:00:00.000Z" })],
  [bew("b4", "rueckgabe", 2, { zustand: "defekt", ts: "2026-12-02T08:00:00.000Z" })],
  [bew("b5", "rueckgabe", 5, { zustand: "ok", ts: "2026-12-03T07:00:00.000Z" })],
  [bew("b6", "defekt_erledigt", 2, { ts: "2026-12-04T07:00:00.000Z" })],
];
const bisSchritt = (i) => SCHRITTE.slice(0, i + 1).flat();
const glocken = (bewegungen, inv = [ART]) => bestandNiedrigNotifikationen(inv, (a) => artikelStand(a, bewegungen).imLager);

describe("(d) ① Stand affiché, étape par étape (imLager, draußen, defekt, je Baustelle)", () => {
  it("Ausgabe → imLager baisse ; Rückgabe → remonte ; defekt hors disponible ; réparé → revient", () => {
    const stand = (i) => { const s = artikelStand(ART, bisSchritt(i)); return [s.bestand, s.draussen, s.defekt, s.imLager, s.jeBaustelle]; };
    expect(stand(0)).toEqual([10, 0, 0, 10, {}]);
    expect(stand(1)).toEqual([10, 5, 0, 5, { [BS]: 5 }]);
    expect(stand(2)).toEqual([10, 10, 0, 0, { [BS]: 10 }]);
    expect(stand(3)).toEqual([10, 7, 0, 3, { [BS]: 7 }]);
    expect(stand(4)).toEqual([10, 5, 2, 3, { [BS]: 5 }]);    // 2 rendus defekt : rentrés, mais pas disponibles
    expect(stand(5)).toEqual([10, 0, 2, 8, {}]);
    expect(stand(6)).toEqual([10, 0, 0, 10, {}]);           // réparés (defekt_erledigt) : disponibles de nouveau
  });
  it("la Baustelle s'écrit à la casse près : une seule Baustelle (normName)", () => {
    const s = artikelStand(ART, [bew("x1", "ausgabe", 4), bew("x2", "rueckgabe", 1, { baustelle: "test baustelle nord" })]);
    expect([s.draussen, s.imLager, s.jeBaustelle]).toEqual([3, 7, { [BS]: 3 }]);
  });
  it("la Schaden déclarée au chantier (zustand defekt) solde le dehors ET entre au defekt", () => {
    const s = artikelStand(ART, [bew("y1", "ausgabe", 4), bew("y2", "schaden", 1, { zustand: "defekt" })]);
    expect([s.draussen, s.defekt, s.imLager]).toEqual([3, 1, 6]);
  });
});

describe("(d) ② la cloche « Mindestbestand » à chaque étape : destinataire, priorité, badge", () => {
  it("10 ≥ 6 : rien ; 5 < 6 : wichtig ; 0 : kritisch ; 3 : wichtig ; 8 et 10 : plus rien", () => {
    const zu = (i) => glocken(bisSchritt(i)).map((n) => [n.id, n.an, n.prioritaet, n.titel, n.text]);
    expect(zu(0)).toEqual([]);
    expect(zu(1)).toEqual([["material-bestand:t-kegel", "dispo:material", "wichtig", "Mindestbestand unterschritten", "Test Leitkegel: Bestand 5, Mindestbestand 6 — bitte nachbestellen."]]);
    expect(zu(2)).toEqual([["material-bestand:t-kegel", "dispo:material", "kritisch", "Material nicht verfügbar", "Test Leitkegel: Bestand 0, Mindestbestand 6 — bitte nachbestellen."]]);
    expect(zu(3)).toEqual([["material-bestand:t-kegel", "dispo:material", "wichtig", "Mindestbestand unterschritten", "Test Leitkegel: Bestand 3, Mindestbestand 6 — bitte nachbestellen."]]);
    expect(zu(4).map((z) => z[4])).toEqual(["Test Leitkegel: Bestand 3, Mindestbestand 6 — bitte nachbestellen."]);   // le defekt ne compte pas comme disponible
    expect(zu(5)).toEqual([]);
    expect(zu(6)).toEqual([]);
    expect(istProfil("material")).toBe(true);
  });
  it("badge : wichtig compte tant qu'elle n'est pas lue ; kritisch tant qu'elle n'est pas confirmée (lue ne suffit pas)", () => {
    const [w] = glocken(bisSchritt(1));
    expect(istOffen(w)).toBe(true);
    expect(istOffen({ ...w, gelesen_am: "2026-12-01T09:00:00Z" })).toBe(false);
    const [k] = glocken(bisSchritt(2));
    expect(istOffen(k)).toBe(true);
    expect(istOffen({ ...k, gelesen_am: "2026-12-01T09:00:00Z" })).toBe(true);
    expect(istOffen({ ...k, gelesen_am: "2026-12-01T09:00:00Z", bestaetigt_am: "2026-12-01T09:05:00Z" })).toBe(false);
  });
  it("un même fait = un même id (sende remplace, pas d'empilement) ; un article sans Mindestbestand ne sonne jamais", () => {
    expect(glocken(bisSchritt(1))[0].id).toBe(glocken(bisSchritt(3))[0].id);
    expect(glocken(bisSchritt(2), [{ ...ART, mindest: undefined }])).toEqual([]);
    expect(glocken(bisSchritt(1), [{ ...ART, mindest: 5 }])).toEqual([]);   // 5 n'est pas < 5
  });
});

describe("(d) ③ les cloches des gestes : Ausgabe au porteur, Rückgabe à prüfen, décision au porteur", () => {
  it("Ausgabe : « Material übernommen » à ma:<id>, wichtig, id stable par (article × Baustelle × personne)", () => {
    const n = materialAusgegebenNotif("t-anna", { artikel: ART.name, artikelId: ART.id, menge: "5 Stk", baustelle: BS });
    expect([n.an, n.prioritaet, n.titel, n.text]).toEqual(["ma:t-anna", "wichtig", "Material übernommen", `Test Leitkegel · 5 Stk · ${BS} — bitte Rückgabe im Blick behalten.`]);
    expect(n.id).toBe(uebernommenId("t-anna", { artikelId: ART.id, baustelle: BS }));
    expect(istOffen(n)).toBe(true);
    expect(materialAusgegebenNotif("t-anna", { artikel: ART.name }).id).toBeUndefined();   // sans artikelId : pas d'id inventé
  });
  it("Rückgabe defekt avec photo : « prüfen » à dispo:material (wichtig) ; décision : akzeptiert = info (ne compte pas), abgelehnt = wichtig", () => {
    const p = materialRueckgabePruefungNotif({ artikel: ART.name, menge: 2, baustelle: BS, maName: "Test Ben" });
    expect([p.an, p.prioritaet, istOffen(p)]).toEqual(["dispo:material", "wichtig", true]);
    const ok = materialRueckgabeEntschiedenNotif("t-ben", { artikel: ART.name, status: "akzeptiert" });
    expect([ok.an, ok.prioritaet, istOffen(ok)]).toEqual(["ma:t-ben", "info", false]);
    const nein = materialRueckgabeEntschiedenNotif("t-ben", { artikel: ART.name, status: "abgelehnt", notiz: "Test Foto unscharf" });
    expect([nein.an, nein.prioritaet, istOffen(nein), nein.titel]).toEqual(["ma:t-ben", "wichtig", true, "Material-Rückgabe nicht akzeptiert"]);
  });
});

describe("(d) ④ le radar des retours : 7 jours dehors → relance à dispo:material", () => {
  it("après l'étape 3 (7 dehors), le 13.12 : position überfällig ; relance dispo (wichtig, compte) ; porteurs nommés", () => {
    const b = bisSchritt(3);
    const jetzt = new Date("2026-12-13T09:00:00.000Z");
    const offen = offeneRueckgaben([ART], b, [], jetzt, []);
    expect(offen.map((o) => [o.artikelId, o.baustelle, o.menge, o.ueberfaellig, o.einsatzVorbei])).toEqual([[ART.id, BS, 7, true, false]]);
    const tr = traegerAnteile(b, { artikelId: ART.id, baustelle: BS, menge: 7 });
    expect(tr.rest).toBe(0);
    expect(tr.anteile.reduce((s, x) => s + x.menge, 0)).toBe(7);
    const glo = rueckgabeFaelligNotifikationen(offen, () => tr.anteile.map((x) => ({ id: x.bewegung.empfaengerId, name: x.name, menge: x.menge })));
    // le chantier n'est pas fini (aucun plan) : seule la Disposition est relancée, pas le porteur
    expect(glo.map((n) => [n.an, n.prioritaet, istOffen(n)])).toEqual([["dispo:material", "wichtig", true]]);
    expect(glo[0].text).toBe(`Test Leitkegel · 7 · ${BS} — seit über 7 Tagen draußen (Einsatz läuft noch). Zurückholen oder Träger anschreiben.`);
  });
  it("le 05.12 (4 jours) : pas encore dû ; tout rentré (étape 5) : plus de position", () => {
    expect(offeneRueckgaben([ART], bisSchritt(3), [], new Date("2026-12-05T09:00:00.000Z"), []).map((o) => o.ueberfaellig)).toEqual([false]);
    expect(offeneRueckgaben([ART], bisSchritt(5), [], new Date("2026-12-13T09:00:00.000Z"), [])).toEqual([]);
  });
});

describe("(d) ⑤ la file (règle C2 bestand_niedrig) : qui la reçoit, compte-t-elle au menu", () => {
  const welt = (i) => ({ jetzt: "2026-12-13T09:00:00.000Z", bestandNiedrig: bestandNiedrigQuelle(glocken(bisSchritt(i)), BESTAND_NIEDRIG_PRAEFIX) });
  const faelle = (p, w) => entscheidungenFuer(p, w).filter((e) => e.regel === "bestand_niedrig");
  it("clé AUS : la règle se tait, même sous pénurie", () => {
    expect(faelle("material", welt(2))).toEqual([]);
  });
  it("clé AN : un fait par article, chez le profil « material » (écran material) ; disparu quand le stock remonte", () => {
    F._readFromFuerBank({ [C2_SCHALTER.bestand_niedrig]: "an" });
    const f = faelle("material", welt(2));
    expect(f.map((e) => [e.ziel, e.besitzer])).toEqual([["material", "material"]]);
    expect(f[0].id).toContain(ART.id);
    expect(faelle("material", welt(5))).toEqual([]);
    expect(faelle("fahrgemeinschaft", welt(2))).toEqual([]);   // pas d'écran material : ne la reçoit pas
    // C2 : règle « pastille: false » — elle ne compte pas au menu (choix de la règle, documenté)
    expect(zaehlerFuerMenue("material", welt(2)).material ?? 0).toBe(0);
  });
});

describe("(d) ⑥ le serveur sur le même circuit (material_bestand_ticken, PGlite)", () => {
  let db;
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const setzen = (v) => q("insert into public.app_state (key, value) values ('state:material', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(v)]);
  const ticken = async () => (await q("select public.material_bestand_ticken($1::timestamptz) r", ["2026-12-13T09:47:00.000Z"]))[0].r;
  const zeilen = () => q("select empfaenger_id, an, quelle_id, prioritaet::text p, text, zurueckgezogen_am from public.notifications where typ = 'material_bestand_niedrig' order by empfaenger_id");
  beforeAll(async () => {
    db = await basisAufbauen();
    await q("update public.waechter_uhr set aktiv = true where id = 1");
    await db.exec(`insert into public.app_config (key, value) values ('read_from', '{"material:bestand_niedrig_server_1204": "an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || '{"material:bestand_niedrig_server_1204": "an"}'::jsonb`);
  }, 600000);
  afterAll(async () => { await db?.close(); });

  it("étape 1 → wichtig ; étape 2 → kritisch EN PLACE ; étape 5 → retirée (jamais effacée) ; mêmes textes que le navigateur", async () => {
    await setzen({ inventar: [ART], bewegungen: bisSchritt(0) });
    const r0 = await ticken();
    expect([r0.lauf, r0.soll, r0.neu, r0.zurueckgezogen]).toEqual(["gelaufen", 0, 0, 0]);   // rien de dû : ni émission ni retrait
    await setzen({ inventar: [ART], bewegungen: bisSchritt(1) });
    const r1 = await ticken();
    expect([r1.lauf, r1.an, r1.neu]).toEqual(["gelaufen", "dispo:material", 1]);
    let z = await zeilen();
    const browser1 = glocken(bisSchritt(1))[0];
    expect([...new Set(z.map((x) => x.an))]).toEqual(["dispo:material"]);
    expect(z.map((x) => [x.quelle_id, x.p, x.text])).toEqual(z.map(() => [browser1.id, browser1.prioritaet, browser1.text]));
    expect(z.map((x) => x.empfaenger_id)).toContain(KONTEN.material.sub);
    const n1 = z.length;
    await setzen({ inventar: [ART], bewegungen: bisSchritt(2) });
    await ticken();
    z = await zeilen();
    expect(z.length).toBe(n1);   // le chiffre suit en place
    expect(z.map((x) => [x.p, x.text])).toEqual(z.map(() => ["kritisch", glocken(bisSchritt(2))[0].text]));
    await setzen({ inventar: [ART], bewegungen: bisSchritt(5) });
    const r5 = await ticken();
    expect(r5.zurueckgezogen).toBe(n1);
    z = await zeilen();
    expect(z.length).toBe(n1);
    expect(z.every((x) => x.zurueckgezogen_am)).toBe(true);
  }, 120000);
});
