// ZWILLING-SMART-4 · 25.12 — « Drei Pläne » ne double plus une Schicht : les places ouvertes du chantier d'abord, un Kasten seulement pour le reste.
// DONNÉES INVENTÉES (welt4Wochen). Le dépôt du plan est un faux en mémoire : aucune base, aucun réseau.
import { describe, it, expect } from "vitest";
import { welt4Wochen } from "../../v2/ziel/__tests__/_welt4wochen.js";
import { wocheEntpacken } from "../../v2/ziel/lesen/wocheEntpacken.js";
import { normFunktion } from "../../../lib/funktionen.js";
import { offenePosten } from "../../../lib/planung/wochenVorschlag.js";
import { dreiPlaene } from "../dreiPlaene.js";
import { auftragAus, ZP_TUER } from "../uebernehmen.js";
import { kastenAus, zielPlanTueren } from "../uebernehmenTuer.js";
import { nochGesucht, platzVerteilen } from "../platz.js";
import { planIstAus } from "../planIst.js";

const W = welt4Wochen({ wochen: 2 }), MONTAG = "2026-11-30", X = "Baustelle X", T5 = [0, 1, 2, 3, 4], kopie = (x) => JSON.parse(JSON.stringify(x));
/** Une semaine où le chantier X a déjà un Kasten : `posten` lignes { funktion, wer?: nom pour tous les jours }, aux heures `uhr`. */
function mit(posten, { uhr = "06:00-14:00", tage = T5, titel = X, status = null, soll = null } = {}) {
  const weeks = W.wochen.map((w) => kopie(wocheEntpacken(w))), w = weeks[1];
  const b = kastenAus({ baustelle: titel, uhrzeit: uhr, tage, zeilen: posten.map((p) => ({ funktion: p.funktion, perDay: Object.fromEntries(tage.map((d) => [d, { name: p.wer || "", maId: p.wer ? "ma-999" : "" }])) })) });
  if (status) for (const d of tage) b.days[d].status = status; if (soll) b.soll = soll; w.blocks.push(b);
  return { stand: { weeks, sd: W.stammdaten, verf: null }, woche: w, block: w.blocks.length - 1 };
}
const rechne = (stand, anzahl = 3, mehr = {}) => dreiPlaene(stand, { heute: W.von, ziel: { baustelle: X, anzahl, montag: MONTAG, von: "06:00", bis: "14:00", ...mehr }, rolle: "chefin" });
function haus(woche) {
  const lager = { woche: kopie(woche), n: 0, verlauf: [], monate: null };
  const repo = async () => ({ readWeek: async () => kopie(lager.woche), writeWeekZusammengefuehrt: async (t, _, { ausServer }) => { const x = ausServer(kopie(lager.woche)); if (!x) return { gespeichert: false }; lager.woche = x; lager.n += 1; return { gespeichert: true, woche: kopie(x) }; } });
  return { lager, t: zielPlanTueren({ repo, verlauf: async (e) => { lager.verlauf.push(e); }, monatZu: async () => lager.monate, nachlesen: () => {} }) };
}
const nimm = async (h, a) => h.t[ZP_TUER.NEHMEN]({ ...a.args, von: "Testleitung" }), zurueck = async (h, a, r) => h.t[ZP_TUER.ZURUECK]({ weekTag: a.args.weekTag, baustelle: X, ergebnis: r, von: "Testleitung" });
const zeile = (a, n) => (a.zeilen.find((z) => z[0] === n) || [])[1], DREI = [{ funktion: "100 SI" }, { funktion: "150 SA" }, { funktion: "300 SAS" }];

describe("les places ouvertes d'abord", () => {
  it("tout le plan entre dans le Kasten déjà là : aucun Kasten de plus, la carte le dit ; le retour rend la semaine à l'octet", async () => {
    const m = mit(DREI), R = rechne(m.stand), a = auftragAus(R.plaene[0], R, m.stand), h = haus(m.woche), vorher = JSON.stringify(h.lager.woche), n = m.woche.blocks.length;
    expect(zeile(a, "Im Plan")).toBe(`füllt 15 offene Posten in ${X} (Mo, Di, Mi, Do, Fr)`);
    const r = await nimm(h, a); expect(r).toMatchObject({ ok: true, neu: null, offen: 0 }); expect(h.lager.n).toBe(1); expect(h.lager.woche.blocks).toHaveLength(n);
    const b = h.lager.woche.blocks[m.block]; expect(b.pers).toHaveLength(3); for (const z of a.args.zeilen) for (const d of T5) expect(b.pers.map((p) => p.perDay[d].maId)).toContain(z.perDay[d].maId);
    expect(offenePosten({ ...h.lager.woche }).filter((p) => p.bi === m.block)).toHaveLength(0); expect(h.lager.verlauf[0]).toMatchObject({ aktion: "posten_besetzt", details: { gefuellt: 15, neu: [], block: m.block } });
    expect(await zurueck(h, a, r)).toEqual({ ok: true }); expect(JSON.stringify(h.lager.woche)).toBe(vorher); expect(h.lager.verlauf[1].aktion).toBe("posten_wieder_frei");
  });
  it("deux appuis en même temps : une seule inscription", async () => {
    const m = mit(DREI), R = rechne(m.stand), a = auftragAus(R.plaene[0], R, m.stand), h = haus(m.woche), l = await Promise.all([nimm(h, a), nimm(h, a)]);
    expect(l.filter((x) => x.ok)).toHaveLength(1); expect(l.find((x) => !x.ok).refus.code).toBe("geaendert"); expect(h.lager.n).toBe(1); expect(h.lager.woche.blocks).toHaveLength(m.woche.blocks.length);
  });
  it("une place manque : elle seule fait un nouveau Kasten ; un « Rückgängig » reprend les deux par une écriture", async () => {
    const m = mit([{ funktion: "100 SI" }, { funktion: "150 SA" }, { funktion: "300 SAS", wer: "Testperson 999" }]), R = rechne(m.stand, 3, { zusaetzlich: true }), a = auftragAus(R.plaene[0], R, m.stand), h = haus(m.woche), vorher = JSON.stringify(h.lager.woche);
    expect(zeile(a, "Im Plan")).toBe(`füllt 10 offene Posten in ${X} (Mo, Di, Mi, Do, Fr); neuer Eintrag für 5 weitere Posten (Mo, Di, Mi, Do, Fr)`); expect(a.offen.join(" ")).toContain("ist dort schon 1 Person eingeteilt");
    const r = await nimm(h, a); expect(r.neu).toBe(m.block + 1); expect(h.lager.woche.blocks[r.neu].pers).toHaveLength(1); expect(h.lager.woche.blocks[m.block].pers[2].perDay[0].gemeldet).toBe("Testperson 999");
    expect(await zurueck(h, a, r)).toEqual({ ok: true }); expect(h.lager.n).toBe(2); expect(JSON.stringify(h.lager.woche)).toBe(vorher);
  });
  it("ouvert seulement certains jours : les autres jours naissent, sans ligne ouverte en trop", async () => {
    const m = mit(DREI, { tage: [0, 1] }), R = rechne(m.stand), a = auftragAus(R.plaene[0], R, m.stand), h = haus(m.woche), r = await nimm(h, a);
    expect(h.lager.woche.blocks[r.neu].titles).toEqual(["", "", X, X, X, "", ""]); expect(h.lager.woche.blocks[r.neu].pers.every((p) => !p.perDay[0].funktion && !p.perDay[1].funktion)).toBe(true);
    expect(offenePosten(h.lager.woche).filter((p) => p.baustelle === X)).toHaveLength(0);
  });
  it("écriture de l'heure et du nom : « 6:00 – 14:00 », « baustelle  x » : la même Schicht", () => {
    for (const o of [{ uhr: "6:00 – 14:00" }, { titel: "baustelle  x" }]) { const m = mit(DREI, o), R = rechne(m.stand); expect(platzVerteilen(m.woche, auftragAus(R.plaene[0], R, m.stand).args).fuellen).toHaveLength(15); }
  });
  it("autre heure, Schicht annulée, autre Funktion, deux Funktionen : un nouveau Kasten, comme avant", () => {
    for (const m of [mit(DREI, { uhr: "22:00-06:00" }), mit(DREI, { status: "Storniert" }), mit([{ funktion: "999 XY" }])]) { const R = rechne(m.stand), a = auftragAus(R.plaene[0], R, m.stand); expect(zeile(a, "Im Plan")).toBe("neuer Eintrag"); }
    const m = mit(DREI); for (const p of m.woche.blocks[m.block].pers) for (const d of T5) p.perDay[d].zweitfunktion = "210 BB"; const R = rechne(m.stand); expect(platzVerteilen(m.woche, auftragAus(R.plaene[0], R, m.stand).args).fuellen).toHaveLength(0);
  });
  it("la Sollbesetzung demande des places sans ligne : une ligne s'ajoute dans le Kasten, et repart avec le retour", async () => {
    const m = mit([], { soll: [{ funktion: "100", anzahl: 1 }, { funktion: "150", anzahl: 1 }, { funktion: "300", anzahl: 1 }] }); expect(offenePosten(m.woche).filter((p) => p.bi === m.block)).toHaveLength(15);
    const R = rechne(m.stand), a = auftragAus(R.plaene[0], R, m.stand), h = haus(m.woche), vorher = JSON.stringify(h.lager.woche), r = await nimm(h, a);
    expect(r.neu).toBeNull(); expect(h.lager.woche.blocks[m.block].pers).toHaveLength(3); expect(offenePosten(h.lager.woche).filter((p) => p.bi === m.block)).toHaveLength(0); expect(await zurueck(h, a, r)).toEqual({ ok: true }); expect(JSON.stringify(h.lager.woche)).toBe(vorher);
  });
  it("un poste sans personne du plan laisse la place ouverte telle quelle, sans en ajouter une", () => {
    const m = mit(DREI), a = { baustelle: X, uhrzeit: "06:00-14:00", tage: [0], zeilen: [{ funktion: "100 SI", perDay: { 0: { name: "", maId: "" } } }, { funktion: "150 SA", perDay: { 0: { name: "Testperson 001", maId: "ma-001" } } }] };
    expect(platzVerteilen(m.woche, a)).toMatchObject({ offenBleibt: 1, rest: { tage: [], zeilen: [] } }); expect(platzVerteilen(m.woche, a).fuellen).toHaveLength(1);
  });
});
describe("qui est déjà là compte (COORD, 25.12)", () => {
  const voll = (n, tage = T5) => mit(["100 SI", "150 SA", "300 SAS"].slice(0, n).map((funktion, i) => ({ funktion, wer: `Schon ${i}` })), { tage });
  const eigen = (m) => { m.woche.blocks[m.block].pers.forEach((p, i) => p.perDay.forEach((z) => { if (z.maId) z.maId = `ma-schon-${i}`; })); return m; };
  it("« 3 Leute », 2 sont là : 1 est cherchée ; la phrase le dit ; « zusätzliche » en cherche 3", () => {
    const m = eigen(voll(2)), R = rechne(m.stand); expect(R.ziel.schonDa).toEqual({ satz: "2 sind schon da, 1 wird gesucht.", zusaetzlich: false }); expect(R.ziel.personenJeSchicht).toBe(3);
    for (const p of R.plaene) for (const t of p.tage) expect(t.personen).toHaveLength(1); const a = auftragAus(R.plaene[0], R, m.stand); expect(a.args.zeilen).toHaveLength(1);
    const Z = rechne(m.stand, 3, { zusaetzlich: true }); expect(Z.ziel.schonDa).toEqual({ satz: "2 sind schon da. Das neue Team kommt dazu.", zusaetzlich: true }); expect(Z.plaene[0].tage[0].personen).toHaveLength(3);
  });
  it("tout le monde est là : aucun plan, et c'est dit ; un jour manque : ce jour seulement", async () => {
    expect(rechne(eigen(voll(3)).stand)).toMatchObject({ plaene: [], satz: "Hier fehlt niemand: an allen gewählten Tagen sind schon genug Personen eingeteilt." });
    const m = eigen(voll(3, [0, 1, 2, 3])), R = rechne(m.stand); expect(R.plaene[0].tage.map((t) => t.name)).toEqual(["Freitag"]); expect(R.ziel.schonDa.satz).toBe("Schon da: Mo 3, Di 3, Mi 3, Do 3, Fr 0. Noch gesucht: Mo 0, Di 0, Mi 0, Do 0, Fr 3.");
    const h = haus(m.woche), r = await nimm(h, auftragAus(R.plaene[0], R, m.stand)); expect(r).toMatchObject({ ok: true, offen: 0 }); expect(h.lager.woche.blocks[r.neu].titles).toEqual(["", "", "", "", X, "", ""]);
  });
  it("autre heure ou Schicht annulée : ces personnes ne comptent pas ; un nombre dit ne se dépasse jamais", () => {
    for (const o of [{ uhr: "22:00-06:00" }, { status: "Storniert" }]) expect(rechne(mit([{ funktion: "100 SI", wer: "Schon 1" }], o).stand).ziel.schonDa).toBeUndefined();
    const team = [{ funktion: "100", anzahl: 1 }, { funktion: "150", anzahl: 1 }, { funktion: "300", anzahl: 1 }], da = { personen: 2, je: new Map([[normFunktion("100") || "100", 2]]) }; expect(nochGesucht(team, da, 3).reduce((s, p) => s + p.anzahl, 0)).toBe(1); expect(nochGesucht(team, da).reduce((s, p) => s + p.anzahl, 0)).toBe(2); expect(nochGesucht(team, { personen: 9, je: new Map() }, 3)).toEqual([]);
  });
});
describe("ce qui a changé entre-temps", () => {
  it("une place prise avant le oui : rien ne s'écrit ; une place touchée après : rien n'est repris", async () => {
    const m = mit(DREI), R = rechne(m.stand), a = auftragAus(R.plaene[0], R, m.stand), h = haus(m.woche); h.lager.woche.blocks[m.block].pers[0].perDay[0].gemeldet = "Testperson 777"; expect((await nimm(h, a)).refus.code).toBe("geaendert"); expect(h.lager.n).toBe(0);
    const g = haus(m.woche), r = await nimm(g, a), jetzt = g.lager.n; g.lager.woche.blocks[m.block].pers[1].perDay[2].gemeldet = "Testperson 777"; expect((await zurueck(g, a, r)).refus.text).toContain("schon etwas geändert"); expect(g.lager.n).toBe(jetzt);
    const z = haus(m.woche), r3 = await nimm(z, a); z.lager.monate = "November 2026: Monat abgeschlossen, keine Änderung mehr möglich."; expect((await zurueck(z, a, r3)).refus.code).toBe("monat_geschlossen");
  });
  it("prévu et réel : un plan réparti sur deux Kästen se relit en entier", async () => {
    const m = mit([{ funktion: "100 SI" }, { funktion: "150 SA" }, { funktion: "300 SAS", wer: "Testperson 999" }]), R = rechne(m.stand, 3, { zusaetzlich: true }), a = auftragAus(R.plaene[0], R, m.stand), h = haus(m.woche); await nimm(h, a);
    const l = planIstAus([{ id: "v1", ts: "2026-11-28T08:00:00Z", ...h.lager.verlauf[0] }], new Map([[a.args.weekTag, h.lager.woche]]), { heute: "2026-12-10" }); expect(l[0].beleg).toContain("15 von 15 geplanten Einsätzen blieben wie geplant");
  });
});
