// zwilling:dossier_1225 (ZWILLING-SMART-4, 25.12) — « Was passiert nach dem Ja? » : cinq lignes avant, les mêmes après ; le Team l'apprend dans le même appui ; un seul retour.
// DONNÉES INVENTÉES. Dépôt, envoi et personnes : des faux en mémoire, aucune base, aucun réseau, aucun message.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { welt4Wochen } from "../../v2/ziel/__tests__/_welt4wochen.js";
import { wocheEntpacken } from "../../v2/ziel/lesen/wocheEntpacken.js";
import { dreiPlaene } from "../dreiPlaene.js";
import { auftragAus, ZP_TUER } from "../uebernehmen.js";
import { zielPlanTueren } from "../uebernehmenTuer.js";
import { DOSSIER_SCHALTER, leuteAus, mitSenden, offenDazu, schritteNach, schritteVor, teamSenden } from "../nachJa.js";

const W = welt4Wochen({ wochen: 2 }), STAND = { weeks: W.wochen, sd: W.stammdaten, verf: null }, kopie = (x) => JSON.parse(JSON.stringify(x));
const R = dreiPlaene(STAND, { heute: W.von, ziel: { baustelle: "Baustelle X", anzahl: 3, montag: "2026-11-30" }, rolle: "chefin" }), AUFTRAG = () => auftragAus(R.plaene[1], R, STAND);
beforeEach(() => schalterLeserSetzen(() => ({ [DOSSIER_SCHALTER]: "an" }))); afterEach(() => schalterLeserSetzen(null));
/** Un envoi faux : `ohne` n'ont pas de compte, `warten` attendent encore après. */
function versand({ ohne = [], warten = [], refus = null, blind = false } = {}) {
  const v = { gerufen: [], dran: false }; v.haus = async () => ({
    lage: async (tag, nur) => { if (blind) return null; const alle = nur.viele.map((p) => p.name), mitFiche = alle.filter((n) => !ohne.includes(n)); return { lage: { alle, mitFiche, zuSenden: v.dran ? warten : mitFiche }, abwesend: [], stempel: "s1" }; },
    senden: async (a) => { v.gerufen.push(a); if (refus) return { ok: false, refus: { text: refus } }; v.dran = true; return { ok: true }; } }); return v;
}
function haus(v, mehr = {}) {
  const lager = { woche: kopie(wocheEntpacken(STAND.weeks[1])), n: 0, gesagt: [] };
  const repo = async () => ({ readWeek: async () => kopie(lager.woche), writeWeekZusammengefuehrt: async (t, _, { ausServer }) => { const x = ausServer(kopie(lager.woche)); if (!x) return { gespeichert: false }; lager.woche = x; lager.n += 1; return { gespeichert: true, woche: kopie(x) }; } });
  return { lager, t: zielPlanTueren({ repo, verlauf: async () => {}, monatZu: async () => null, nachlesen: () => {}, sendenHaus: v.haus, personenHaus: async () => ({ zugesagt: async () => () => false, sagen: async (z) => { lager.gesagt.push(...z); } }), ...mehr }) };
}
const mitAllem = (a) => mitSenden({ ...a, nachJa: { ...a.nachJa, unterkunft: { stand: "macht", text: "Haus Eins (2 Personen)" }, fahrten: { stand: "macht", text: "5 Vorschläge, noch nicht bestätigt" } } }, STAND);

describe("avant le oui", () => {
  it("le matériel d'une semaine pas chargée (dernier plan pris) entre dans le même « Ja » ; une semaine d'après le but : non", () => {
    const mit = (montag) => auftragAus(R.plaene[1], { ...R, ziel: { ...R.ziel, material: { montag, kw: 45, artikel: [{ artikelId: "", name: "Leitbake", einheit: "Stk", menge: "10" }] } } }, STAND), a = mit("2026-11-02");
    expect(a.args.material).toHaveLength(1); expect(a.nachJa.material).toMatchObject({ stand: "macht", text: expect.stringMatching(/^10 Stk Leitbake je Tag/) }); expect(mit("2026-12-07").args.material).toBeUndefined();
  });
  it("cinq lignes, dans l'ordre de l'ordre du Chef ; « Plan senden » ne se demande plus", () => {
    const a = mitAllem(AUFTRAG()), s = schritteVor(a), n = leuteAus(a.args.zeilen).length; expect(s.map((x) => x.name)).toEqual(["Wochenplan", "Material", "Unterkunft", "Fahrten", "Team informieren"]);
    expect(s[0]).toMatchObject({ stand: "macht", text: "neuer Eintrag" }); expect(s[1]).toMatchObject({ stand: "offen", text: "In den gelesenen Wochen steht für diese Baustelle kein Material" }); expect(s[4].text).toBe(`${n} Personen bekommen den Wochenplan als Mitteilung in der App`);
    expect(a.args.senden).toEqual({ wi: 1 }); expect(a.offen.join(" ")).not.toContain("Plan senden"); expect(offenDazu(a).join(" ")).not.toMatch(/trägst du danach ein/);
  });
  it("pas lu : dit tel quel, jamais « nichts zu tun »", () => { const s = schritteVor(mitSenden(AUFTRAG(), STAND)); expect(s[2]).toMatchObject({ stand: "offen", text: "nicht gelesen" }); expect(s[3].stand).toBe("offen"); });
  it("clé éteinte : l'ordre et la carte d'hier, rien n'est envoyé", async () => {
    schalterLeserSetzen(() => ({})); const a = AUFTRAG(), b = mitSenden(a, STAND); expect(b).toBe(a); expect(schritteVor(b)).toBeNull(); expect(b.offen.at(-1)).toMatch(/Plan senden/);
    const v = versand(), r = await haus(v).t[ZP_TUER.NEHMEN](b.args); expect(r.ok).toBe(true); expect(r.team).toBeUndefined(); expect(v.gerufen).toEqual([]);
  });
});
describe("un appui, un retour", () => {
  it("le plan s'écrit puis le Team l'apprend, seulement ses personnes ; « Rückgängig » reprend et prévient chacune", async () => {
    const v = versand(), h = haus(v), a = mitAllem(AUFTRAG()), leute = leuteAus(a.args.zeilen), vorher = JSON.stringify(h.lager.woche), r = await h.t[ZP_TUER.NEHMEN]({ ...a.args, von: "Testleitung" });
    expect(v.gerufen).toHaveLength(1); expect(v.gerufen[0].nur.viele).toEqual(leute); expect(r.team).toMatchObject({ ohne: [], grund: "" }); expect(r.team.an).toHaveLength(leute.length); expect(r.hinweis).toBeNull();
    const s = schritteNach(schritteVor(a), { ...r, betten: [{}], fahrten: {} }); expect(s.map((x) => x.stand)).toEqual(["fertig", "offen", "fertig", "fertig", "fertig"]); expect(s[4].text).toBe(`Gesendet an ${leute.length} Personen`);
    const z = await h.t[ZP_TUER.ZURUECK]({ weekTag: a.args.weekTag, baustelle: "Baustelle X", ergebnis: r }); expect(z.ok).toBe(true); expect(JSON.stringify(h.lager.woche)).toBe(vorher);
    expect(new Set(h.lager.gesagt.filter((x) => x.zugesagt).map((x) => x.maId)).size).toBe(leute.length); expect(z.hinweis).toContain(`${leute.length} Personen haben die Nachricht bekommen, dass der Einsatz entfällt.`);
  });
  it("l'envoi échoue : le plan reste, la ligne dit pourquoi et quoi faire", async () => {
    for (const [o, grund] of [[{ refus: "Der Plan hat sich seit der Karte geändert." }, "Der Plan hat sich seit der Karte geändert."], [{ blind: true }, "Der Plan ist gerade nicht ganz gelesen."]]) {
      const h = haus(versand(o)), a = mitAllem(AUFTRAG()), r = await h.t[ZP_TUER.NEHMEN](a.args); expect(r).toMatchObject({ ok: true, team: { an: [], grund } }); expect(r.hinweis).toContain("Team informieren:"); expect(h.lager.n).toBe(1);
      expect(schritteNach(schritteVor(a), r)[4]).toMatchObject({ stand: "offen", text: `Noch nicht gesendet: ${grund} Du kannst es im Wochenplan mit „Plan senden“ nachholen.` });
    }
    const wirft = haus({ haus: async () => { throw new Error("weg"); } }), r = await wirft.t[ZP_TUER.NEHMEN](mitAllem(AUFTRAG()).args); expect(r).toMatchObject({ ok: true, team: { grund: "weg" } });
  });
  it("sans compte, ou encore en attente après l'envoi : nommé, jamais compté comme informé", async () => {
    const a = mitAllem(AUFTRAG()), l = leuteAus(a.args.zeilen), v = versand({ ohne: [l[0].name], warten: [l[1].name] }), r = await haus(v).t[ZP_TUER.NEHMEN](a.args);
    expect(r.team.an.map((p) => p.name)).toEqual(l.slice(2).map((p) => p.name)); expect(schritteNach(schritteVor(a), r)[4]).toMatchObject({ stand: "teil", text: `Gesendet an ${l.length - 2} Personen. Nicht erreicht: ${l[0].name}, ${l[1].name}` });
    const alle = await teamSenden({ weekTag: "x", wi: 0, leute: l }, await versand({ ohne: l.map((p) => p.name) }).haus()); expect(alle).toMatchObject({ an: [], grund: "Niemand davon ist in der App erreichbar." });
  });
  it("lit refusé : rien n'est envoyé, tout est repris", async () => {
    const v = versand(), h = haus(v, { bettHaus: async () => ({ tueren: { unterkunftReservieren: async () => ({ ok: false, refus: { text: "voll" } }) }, sehen: async () => null }) }), vorher = JSON.stringify(h.lager.woche), a = mitAllem(AUFTRAG());
    const r = await h.t[ZP_TUER.NEHMEN]({ ...a.args, betten: [{ unterkunftId: "u1", leute: [], zeit: {}, bild: null }] }); expect(r.ok).toBe(false); expect(v.gerufen).toEqual([]); expect(JSON.stringify(h.lager.woche)).toBe(vorher);
  });
});
