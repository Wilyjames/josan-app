// ============================================================
//  Z1 · corrections après l'audit (13.12.2026) — les calculs purs de zwilling:leitstand_voll_1213.
//   ① chaîne complète : maillon 1 depuis l'enveloppe LV (sinon Soll par fonction, sinon le plan), maillon 6 depuis le
//      statut de Freigabe, maillon 7 depuis les Abrufe ; preuve sans double compte ; pertes par profil et par règle
//   ② Soll : historique → Historie, atteignable, resserrer un Soll tenu, « nie erreicht » ; Soll des profils descendu
//   ③ objectifs du ch. 11 : seuils (2 jours ouvrés, 48 h, avant la semaine, fin de semaine), Frist réglée prioritaire,
//      sources hors file, paires séparées, leviers par katalog_id, heures depuis le plan, « Alles erledigt » vrai seulement
//   ④ Leitstand : exceptions par HEURES, options, profils, tuiles, curseur de temps
//  DONNÉES INVENTÉES. Aucune donnée de paie (le statut de Freigabe seul), aucune donnée de santé.
// ============================================================
import { describe, it, expect, vi } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import fs from "node:fs";
import { leererTag, setDurchfuehrung } from "../../../../lib/woche.js";
import { namensSchluessel } from "../../../../lib/format.js";
import { ketteRechnen, GLIEDER } from "../../stundenKette.js";
import { projektSoll, wochenAnteil, bilanzStunden, wocheMessenVoll, ketteVoll, verlusteJeGlied, anteileAusHistorie, sollJeGliederVoll, sollBewertung, profilSollAusGesamt, wochenZeile } from "../kette.js";
import { profilZieleVoll, istSpaet, schwelleFuer, werktageZwischen, stundenVoll, HEBEL, GETRENNT, OHNE_QUELLE } from "../ziele.js";
import { ausnahmen, zustandKacheln, zeitraumFenster } from "../ausnahmen.js";
import { PROFIL_REGELKREISE } from "../../etape4/profilRegelkreis.js";

function woche() {
  const tage = Array.from({ length: 7 }, (_, i) => ({ ...leererTag(`sid-${i}`) }));
  tage[0].uhrzeit = "06:00-14:00"; tage[1].uhrzeit = "06:00-14:00";
  const pers = ["Person A (erfunden)", "Person B (erfunden)"].map((n) => ({ perDay: { 0: { gemeldet: n, funktion: "150" }, 1: { gemeldet: n, funktion: "150" } } }));
  return { tag: "KW50-erfunden", monday: "2026-12-07", blocks: [{ titles: ["Baustelle A", "Baustelle A", "", "", "", "", ""], days: tage, pers }] };
}
const PROJEKT = {
  id: "p1", titel: "Projekt Erfunden", baustellen: ["Baustelle A"], nachtragModell: true,
  zeitraum: { von: "2026-12-07", bis: "2026-12-18" },   // 10 jours ouvrés
  lose: [{ id: "l1", positionen: [{ nr: "01.01.0010", einheit: "h", kurztext: "[h] Einsatz Sicherungsaufsicht", mengeLV: 100 }],
    abrufe: [{ datum: "2026-12-08", mengen: { "01.01.0010": 6 } }, { datum: "2026-12-20", mengen: { "01.01.0010": 50 } }] }],
};

describe("① la chaîne complète", () => {
  it("Soll du projet : l'enveloppe LV, sinon le Soll par fonction, sinon rien", () => {
    expect(projektSoll(PROJEKT)).toEqual({ stunden: 100, quelle: "lv" });
    expect(projektSoll({ sollStunden: { 150: "40", 100: 20 } })).toEqual({ stunden: 60, quelle: "projekt" });
    expect(projektSoll({ titel: "x" })).toBeNull();
    expect(wochenAnteil(PROJEKT, "2026-12-07")).toBeCloseTo(0.5, 5);
    expect(wochenAnteil({ titel: "ohne Zeitraum" }, "2026-12-07")).toBeNull();
    expect(bilanzStunden(PROJEKT, "2026-12-07", "2026-12-13")).toBe(6);
  });
  it("maillon 1 = LV anteilig (geschätzt), 6 = statut de Freigabe, 7 = Abrufe ; sans double compte", () => {
    setDurchfuehrung({ [`KW50-erfunden_${namensSchluessel("Person A (erfunden)")}`]: { schichten: { "b0:t0:p0": { st: "durchgefuehrt" }, "b0:t1:p0": { st: "durchgefuehrt" } } } });
    try {
      const w = woche();
      const ist = { "KW50-erfunden_0_0_0": { st: "ok", von: "06:00", bis: "14:00" }, "KW50-erfunden_0_1_0": { st: "offen" } };
      const r = wocheMessenVoll(w, { bis: "2026-12-13", projekte: [PROJEKT], istState: ist, lnState: { "KW50-erfunden|0|0": { st: "akzeptiert" }, "KW50-erfunden|0|1": { st: "akzeptiert" } } });
      const p = r.jeProjekt["Projekt Erfunden"];
      expect(p).toBeTruthy();
      expect(p.glieder[1]).toMatchObject({ stunden: 50, geschaetzt: true });
      expect(p.glieder[7].stunden).toBe(6);
      const k = ketteRechnen(p);
      expect(k.glieder[5].gemessen).toBe(true);   // Freigegeben
      expect(k.glieder[6].gemessen).toBe(true);   // Bilanz
      expect(k.glieder[5].wirksam).toBeLessThanOrEqual(k.glieder[4].wirksam);
      expect(Math.abs(k.luecke - (k.basis - k.ende))).toBeLessThan(0.11);
      // aucune heure de l'Ist n'est lue : la Freigabe compte les heures du PLAN
      const eine = r.einsaetze[0].stunden;
      expect(k.glieder[5].stunden).toBeCloseTo(eine, 1);
    } finally { setDurchfuehrung({}); }
  });
  it("sans projet : le plan, comme hier ; magasins non lus ⇒ 5, 6, 7 « nicht gemessen »", () => {
    const r = wocheMessenVoll(woche(), { bis: "2026-12-13" });
    const k = ketteRechnen(r.jeProjekt["Baustelle A"]);
    expect(k.glieder[0].quelle).toMatch(/Wochenplan/);
    expect([4, 5, 6].map((i) => k.glieder[i].gemessen)).toEqual([false, false, false]);
  });
  it("prévision (semaine à venir) : seuls 1 à 3", () => {
    const r = wocheMessenVoll(woche(), { vorschau: true, istState: {}, lnState: {} });
    expect(Object.keys(r.jeProjekt["Baustelle A"].glieder).sort()).toEqual(["1", "2", "3"]);
  });
  it("le clic d'un maillon : pertes par profil et par règle, une heure partagée jamais comptée deux fois", () => {
    const e = (id, sid, st) => ({ e: { id, name: id }, sid, iso: "2026-12-07", stunden: 8, baustelle: "A", geplant: true, stufen: st });
    const einsaetze = [e("a", "s1", { 2: true, 3: false }), e("b", "s2", { 2: true, 3: false }), e("c", "s3", { 2: true, 3: true })];
    const v = verlusteJeGlied(3, einsaetze, [{ regel: "schicht_unbestaetigt", sid: "s1", verantwortlich: "einsatzleiter", text: "Schicht nicht bestätigt" },
      { regel: "einweisung_fehlt", sid: "s1" }], new Set([1, 2, 3]));
    expect(v.stunden).toBe(16);
    expect(v.jeRegel.reduce((s, x) => s + x.stunden, 0)).toBeCloseTo(16, 1);
    expect(v.jeRegel.find((x) => x.regel === "ohne_fall").stunden).toBe(8);
    expect(v.jeProfil.find((x) => x.profil === "qm").stunden).toBe(4);
    expect(verlusteJeGlied(6, einsaetze, [], new Set([1, 2, 3]))).toBeNull();   // non mesuré
  });
  it("ketteVoll : maillons mesurés et ligne d'historique", () => {
    const v = ketteVoll([woche()], { bis: "2026-12-13" });
    expect(v.gemessen.has(1)).toBe(true);
    expect(wochenZeile("2026-12-07", v.kette).glieder[6]).toBeNull();
  });
});

describe("② le Soll déduit", () => {
  it("historique → parts, Historie, atteignable, resserrer, nie erreicht", () => {
    const zeilen = [];
    for (let w = 0; w < 8; w++) { const d = new Date(Date.UTC(2026, 9, 5 + w * 7)); const mo = d.toISOString().slice(0, 10); zeilen.push({ montag: mo, glied: 1, stunden: 100 }, { montag: mo, glied: 3, stunden: 98 }, { montag: mo, glied: 5, stunden: 80 }); }
    const a = anteileAusHistorie(zeilen);
    expect(a[3].length).toBeGreaterThanOrEqual(4);
    const s = sollJeGliederVoll([], a, { gemessen: new Set([1, 2, 3, 5]) });
    expect(s[3].quelle).toBe("historie");
    expect(s[3].wert).toBeCloseTo(0.98, 3);
    expect(s[6].quelle).toBe("start");
    expect(s[6].messbar).toBe(false);
    const leit = sollJeGliederVoll([{ ziel: "glied:5", wert: 0.95, einheit: "anteil", art: "ersetzt" }], a);
    expect(leit[5].quelle).toBe("leitung");
    expect(leit[5].nieErreicht).toBe(true);   // 8 semaines à 0,80 < 0,95
    const b = sollBewertung([0.97, 0.98, 0.99, 0.99, 0.99, 0.99], 0.96);
    expect(b.gehalten).toBe(true);
    expect(b.vorschlag).toBeGreaterThan(0.96);
    expect(b.vorschlag).toBeLessThanOrEqual(0.98);
    expect(sollBewertung([0.9, 0.92], 0.95)).toMatchObject({ erreichbar: 0.91, wochen: 2, gehalten: false, nieErreicht: false });   // 24.12.2026 (ordre du Chef, COORD 17:38) : la règle parle dès deux semaines
    expect(sollBewertung([0.9], 0.95)).toMatchObject({ erreichbar: null, wochen: 1, gehalten: false, nieErreicht: false });
  });
  it("le Soll des profils descend du Soll général ; les poids font 1", () => {
    const kette = { luecke: 30, glieder: GLIEDER.map((g, i) => ({ ...g, gemessen: i < 5, wirksam: [100, 90, 80, 80, 70][i] ?? null, verlust: [0, 10, 10, 0, 10][i] ?? 0 })) };
    const soll = { 2: { wert: 1 }, 3: { wert: 0.97 }, 4: { wert: 0.97 }, 5: { wert: 0.95 } };
    const p = profilSollAusGesamt(kette, soll, [{ profil: "qm", stunden: 10 }]);
    expect(p.einsatzleiter.soll_h).toBeCloseTo(97, 1);   // son dernier maillon (4), jamais une somme
    expect(p.einsatzleiter.verlust_h).toBe(20);
    expect(p.lnb.soll_h).toBe(95);
    const summe = Object.values(p).reduce((s, x) => s + x.gewicht, 0);
    expect(summe).toBeCloseTo(1, 2);
    expect(p.einsatzleiter.gewicht).toBeCloseTo(0.5, 2);
  });
});

describe("③ les objectifs du ch. 11", () => {
  const K = (aufgaben, stumm = []) => ({ gelesen: true, aufgaben, stumm });
  it("jours ouvrés et seuils", () => {
    expect(werktageZwischen("2026-12-11", "2026-12-14")).toBe(1);   // vendredi → lundi
    const s = schwelleFuer("chefin", "entscheidung_2t", []);
    expect(s).toMatchObject({ wert: 2, einheit: "werktage", quelle: "konzept" });
    expect(istSpaet({ stand: "2026-12-11" }, s, { heute: "2026-12-14" }).spaet).toBe(false);
    expect(istSpaet({ stand: "2026-12-10" }, s, { heute: "2026-12-14" }).spaet).toBe(true);
    expect(istSpaet({}, s, { heute: "2026-12-14" })).toEqual({ spaet: true, unbekannt: true });
    const f = schwelleFuer("chefin", "entscheidung_2t", [{ art: "objektiv", element: "entscheidung_2t", portee: "firma", portee_ref: "", wert: 5, einheit: "werktage" }]);
    expect(f).toMatchObject({ wert: 5, quelle: "leitung" });
    const p = schwelleFuer("chefin", "entscheidung_2t", [{ art: "objektiv", element: "entscheidung_2t", portee: "firma", wert: 5, einheit: "werktage" },
      { art: "objektiv", element: "entscheidung_2t", portee: "profil", portee_ref: "chefin", wert: 1, einheit: "werktage" }]);
    expect(p.wert).toBe(1);   // la portée la plus précise l'emporte
    const k = schwelleFuer("kraftstoff", "beleg_48h", []);
    expect(istSpaet({ stand: "2026-12-12T08:00:00Z" }, k, { heute: "2026-12-13", jetzt: "2026-12-13T20:00:00Z" }).spaet).toBe(false);
    expect(istSpaet({ stand: "2026-12-11T08:00:00Z" }, k, { heute: "2026-12-13", jetzt: "2026-12-13T20:00:00Z" }).spaet).toBe(true);
    const v = schwelleFuer("einsatzleiter", "plan_bestaetigt", []);
    expect(istSpaet({ tag: "2026-12-16" }, v, { heute: "2026-12-04" }).spaet).toBe(false);   // lundi 14 − 2 = samedi 12
    expect(istSpaet({ tag: "2026-12-16" }, v, { heute: "2026-12-12" }).spaet).toBe(true);
    const we = schwelleFuer("lohn", "ist_freigabe", []);
    expect(istSpaet({ tag: "2026-12-09" }, we, { heute: "2026-12-13" }).spaet).toBe(false);
    expect(istSpaet({ tag: "2026-12-09" }, we, { heute: "2026-12-14" }).spaet).toBe(true);
  });
  it("un cas jeune est « im Takt », pas un écart ; un vieux l'est", () => {
    const r = profilZieleVoll("chefin", K([{ id: "1", regel: "abwesenheit_offen", stand: "2026-12-11", aktion: { view: "abwesenheiten" } }]), { heute: "2026-12-14" });
    const z = r.ziele.find((x) => x.id === "entscheidung_2t");
    expect(z).toMatchObject({ stand: "erreicht", imTakt: 1, spaet: 0 });
    const r2 = profilZieleVoll("chefin", K([{ id: "1", regel: "abwesenheit_offen", stand: "2026-12-01" }]), { heute: "2026-12-14" });
    expect(r2.ziele.find((x) => x.id === "entscheidung_2t")).toMatchObject({ stand: "abweichung", spaet: 1 });
  });
  it("une règle que le catalogue ne donne plus : « nicht gemessen », jamais « erreicht » ; Alles erledigt jamais à tort", () => {
    const r = profilZieleVoll("chefin", K([]), { heute: "2026-12-14", katalogGibt: (regel) => regel !== "lv_alarm", quellen: { vorschuss: [] } });
    expect(r.ziele.find((x) => x.id === "lv_takt").stand).toBe("nicht_gemessen");
    expect(r.alleWahr).toBe(false);
    const ok = profilZieleVoll("qm", K([]), { heute: "2026-12-14" });
    expect(ok.alleWahr).toBe(true);
  });
  it("sources hors file : Ziele, Befunde, Vorschuss (sans montant), LV épuisée", () => {
    const tl = profilZieleVoll("teamleiter", K([]), { heute: "2026-12-14", quellen: { ziele: [
      { id: "z1", periode: "tag", datum: "2026-12-12", status: "offen", titel: "Erfunden" },
      { id: "z2", periode: "tag", datum: "2026-12-12", status: "erreicht" },
      { id: "z3", periode: "woche", datum: "2026-12-14", status: "offen" }] } });
    expect(tl.ziele.find((x) => x.id === "ziele_zu")).toMatchObject({ stand: "abweichung", spaet: 1 });
    const st = profilZieleVoll("statistiker", K([]), { heute: "2026-12-14", quellen: { befunde: [{ id: "b", status: "abgeschlossen", wirkung: { satz: "x" } }] } });
    expect(st.ziele.find((x) => x.id === "befund").stand).toBe("erreicht");
    // lot F2B : la Wirtschaftlichkeit a une source (Baustellen actives sans projet) — non lue ici : « nicht gemessen », jamais « erreicht »
    expect(st.ziele.find((x) => x.id === "wirtschaft")).toMatchObject({ stand: "nicht_gemessen" });
    expect(OHNE_QUELLE["statistiker:wirtschaft"]).toBeUndefined();
    const lo = profilZieleVoll("lohn", K([]), { heute: "2026-12-14", quellen: { vorschuss: [{ id: "v", typ: "vorschuss", status: "offen", createdAt: "2026-12-01T09:00:00Z", betrag: 999 }] } });
    expect(lo.ziele.find((x) => x.id === "vorschuss_2t")).toMatchObject({ stand: "abweichung", spaet: 1 });
    expect(JSON.stringify(lo)).not.toContain("999");
    expect(lo.ziele.find((x) => x.id === "au_3t")).toMatchObject({ stand: "nicht_messbar", grund: expect.stringMatching(/Gesundheitsdaten/) });
    const pm = profilZieleVoll("projektmanager", K([]), { heute: "2026-12-14", quellen: { lv_erschoepft: [{ id: "lv:p1:l1:jetzt-erschoepft:projektmanager" }, { id: "lv:p1:l1:jetzt-erschoepft:chefin" }] } });
    expect(pm.ziele.find((x) => x.id === "nachtrag_frueh")).toMatchObject({ stand: "abweichung", spaet: 1 });
    expect(profilZieleVoll("teamleiter", K([]), { heute: "2026-12-14" }).ziele.find((x) => x.id === "ziele_zu").stand).toBe("nicht_gemessen");
  });
  it("paires séparées, leviers par katalog_id existants, 15 profils", () => {
    const m = profilZieleVoll("material", K([]), { heute: "2026-12-14" });
    expect(m.ziele.map((x) => x.id)).toEqual(["bereit", "rueckgabe_ende", "miete"]);
    expect(profilZieleVoll("fahrgemeinschaft", K([]), { heute: "2026-12-14" }).ziele.map((x) => x.id)).toEqual(["fahrt_person", "gruppe_fahrer"]);
    expect(Object.keys(GETRENNT)).toHaveLength(2);
    const katalog = new Set(JSON.parse(fs.readFileSync("docs/ZWILLING-1213/KATALOG-1213.json", "utf8")).map((z) => z.id));
    expect(Object.keys(HEBEL).sort()).toEqual(Object.keys(PROFIL_REGELKREISE).sort());
    for (const l of Object.values(HEBEL)) for (const h of l) if (h.katalog) expect(katalog.has(h.katalog), h.text).toBe(true);
  });
  it("heures depuis le plan, sinon le forfait marqué", () => {
    const ein = [{ e: { name: "P" }, sid: "s1", iso: "2026-12-14", stunden: 9.5, baustelle: "B", geplant: true }];
    expect(stundenVoll({ regel: "schicht_problem", sid: "s1" }, ein)).toEqual({ h: 9.5, art: "plan" });
    expect(stundenVoll({ regel: "schicht_problem" }, ein)).toEqual({ h: 8, art: "geschaetzt" });
    expect(stundenVoll({ regel: "lv_alarm" }, ein)).toBeNull();
  });
});

describe("④ le Leitstand", () => {
  it("exceptions triées par heures, avec options et profils ; sans action : écartée", () => {
    const ein = [{ e: { name: "P" }, sid: "s1", iso: "2026-12-14", stunden: 20, baustelle: "B", geplant: true }];
    const a = ausnahmen([
      { id: "1", regel: "kraftstoff_offen", text: "Kraftstoff", aktion: { view: "fuel" }, anzahl: 5 },
      { id: "2", regel: "einweisung_fehlt", text: "Einweisung", sid: "s1", aktion: { view: "durchfuehrung" } },
      { id: "3", regel: "schicht_problem", text: "Schicht", aktion: { view: "plan" } },
      { id: "4", regel: "lose", text: "ohne Tür" },
    ], { einsaetze: ein, katalogProfile: (r) => (r === "einweisung_fehlt" ? ["qm", "einsatzleiter"] : null) });
    expect(a.map((x) => x.regel)).toEqual(["einweisung_fehlt", "schicht_problem", "kraftstoff_offen"]);
    expect(a[0]).toMatchObject({ stunden: 20, stundenArt: "plan", profile: ["qm", "einsatzleiter"] });
    expect(a[1]).toMatchObject({ stunden: 8, stundenArt: "geschaetzt" });
    for (const x of a) { expect(x.optionen.length).toBeGreaterThanOrEqual(2); expect(x.optionen.length).toBeLessThanOrEqual(3); expect(x.optionen.every((o) => o.view)).toBe(true); }
    expect(a[2].profile).toContain("kraftstoff");
  });
  it("quatre tuiles ; curseur de temps", () => {
    const t = zustandKacheln({ kette: { luecke: 12, engpass: 3, glieder: GLIEDER.map((g) => ({ ...g, verlust: g.nr === 3 ? 12 : 0 })) }, bed: [{ faelle: 1, stunden: 8 }], aus: [{ stunden: 20 }] });
    expect(t.map((x) => x.key)).toEqual(["luecke", "engpass", "bedingungen", "ausnahmen"]);
    expect(t[1].wert).toBe("Bestätigt");
    expect(zeitraumFenster("vorwoche", "2026-12-13")).toEqual({ montag: "2026-11-30", bis: "2026-12-06", vorschau: false });
    expect(zeitraumFenster("woche", "2026-12-13")).toEqual({ montag: "2026-12-07", bis: "2026-12-13", vorschau: false });
    expect(zeitraumFenster("naechste", "2026-12-13")).toEqual({ montag: "2026-12-14", bis: null, vorschau: true });
  });
});
