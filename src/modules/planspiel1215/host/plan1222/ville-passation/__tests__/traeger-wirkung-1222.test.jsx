// AU-10.C11 (un seul changement de porteur), AU-5.16 (urgence → direction), AU-8.5 / AU-8.7 (reste, sept états). Monde inventé.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup as html } from "react-dom/server";
import { berlinTagPlus } from "../../../../../../lib/dates.js";
import { passationenBauen } from "../modell.js";
import { eilAktion, eilige, fensterVerbinden, traegerVon } from "../traeger.js";
import { fallVon } from "../fall.js";
import { faelleAus, restVon } from "../wirkung.js";
import Traeger, { Eilt } from "../Traeger.jsx";
import Wirkung from "../Wirkung.jsx";

const name = (p) => ({ fuhrpark: "Fuhrpark", material: "Materialwirtschaft" }[p] || p);
const kette = (id, aufgabe) => ({ kette: { id, kontext: { folge: { modell: { id, name: "Schaden" }, schritte: [{ nr: 1, titel: "Melden", profil: "fuhrpark" }] } } }, lage: [{ nr: 1, titel: "Melden", stand: aufgabe.erledigtAm ? "erledigt" : "offen", aufgabe: { id: `t-${id}`, besitzerRolle: "fuhrpark", ...aufgabe } }] });
const welt = (heute, ketten, fenster) => passationenBauen({ heute, profil: "chefin", konten: [{ id: "k-f", drole: "fuhrpark" }, { id: "k-m", drole: "material" }], regler: { matrix: [{ profil: "fuhrpark", vertretung: "material" }] },
  uebergabe: { eigene: [], fuer_mich: [], leitung: [] }, quittungen: { leitung: [] }, entscheidungen: [], ketten, plan: { fenster: fenster || [{ id: "w1", profil_id: "k-f", von: "2026-12-21", bis: "2026-12-24" }] } }).passationen;

describe("C11 : le titulaire part, le relais agit, le titulaire revient", () => {
  const wege = (fertigAm, fenster) => {   // jour par jour : qui porte le dossier
    const je = [];
    for (let t = "2026-12-19"; t <= "2026-12-30"; t = berlinTagPlus(t, 1)) {
      const fertig = fertigAm && t >= fertigAm, ps = welt(t, [kette("a", fertig ? { status: "erledigt", erledigtAm: `${fertigAm}T09:00:00Z` } : { status: "in_arbeit" })], fenster).filter((x) => x.von === "fuhrpark");
      expect(ps.length).toBeLessThanOrEqual(1);
      const p = ps[0]; je.push(!p ? "fuhrpark" : fertig ? p.traeger.fertigBei : p.traeger.wer);
    }
    return je.filter((x, i) => i === 0 || x !== je[i - 1]);
  };
  it("ouvert : à l'aller une seule fois, puis retour au titulaire", () => { expect(wege(null)).toEqual(["fuhrpark", "material", "fuhrpark"]); });
  it("terminé par le relais : une seule remise, et le retour ne la reprend pas", () => { expect(wege("2026-12-22")).toEqual(["fuhrpark", "material"]); });
  it("deux absences qui se touchent : toujours UNE remise", () => {
    const f = [{ id: "w1", profil_id: "k-f", von: "2026-12-21", bis: "2026-12-22" }, { id: "w2", profil_id: "k-f", von: "2026-12-23", bis: "2026-12-24" }];
    expect(wege(null, f)).toEqual(["fuhrpark", "material", "fuhrpark"]);
    expect(welt("2026-12-22", [], f)).toHaveLength(1); expect(welt("2026-12-22", [], f)[0].ende).toBe("2026-12-24");
    expect(fensterVerbinden([{ profil: "a", durch: "b", von: "2026-12-21", bis: "2026-12-21", fensterId: "1" }, { profil: "a", durch: "b", von: "2026-12-23", bis: null, fensterId: "2" }])).toHaveLength(2);
  });
  it("le retour distingue terminé et ouvert, sur un seul bureau chacun", () => {
    const p = welt("2026-12-26", [kette("a", { status: "erledigt", erledigtAm: "2026-12-22T09:00:00Z" }), kette("b", { status: "in_arbeit" })])[0], h = html(<Traeger p={p} name={name} />);
    expect(p).toMatchObject({ phase: "zurueck", offen: 1, traeger: { wer: "fuhrpark", seit: "2026-12-25", fertigBei: "material", wechsel: 1 } }); expect(p.erledigt).toHaveLength(1);
    expect(h).toContain("Offenes trägt wieder Fuhrpark seit 25.12.2026. Was fertig ist, bleibt bei Materialwirtschaft eingetragen.");
  });
  it("personne pour reprendre, ou relais pas lu : dit, jamais inventé", () => {
    expect(traegerVon({ phase: "laeuft", von: "a", an: null, beginn: "2026-12-21" })).toMatchObject({ wer: "a", wechsel: 0, liegt: true });
    expect(traegerVon({ phase: "laeuft", von: "a", an: undefined })).toMatchObject({ wer: null, wechsel: null });
    expect(html(<Traeger p={{ von: "a", an: undefined, phase: "laeuft", traeger: traegerVon({ phase: "laeuft", von: "a" }) }} name={name} />)).toContain("nicht gelesen");
  });
});
describe("AU-5.16 : l'urgence critique va droit à la direction", () => {
  it("seulement « kritisch », ouverte, du titulaire absent ; jamais la paie", () => {
    const k = [kette("a", { status: "offen", prioritaet: "kritisch" }), kette("b", { status: "offen", prioritaet: "wichtig" }), kette("c", { status: "erledigt", prioritaet: "kritisch" })];
    expect(eilige(k, "fuhrpark").map((x) => x.id)).toEqual(["a#1"]); expect(eilige(k, "lohn")).toEqual([]); expect(eilige(null, "fuhrpark")).toBe(null);
    const p = welt("2026-12-22", k)[0]; expect(html(<Eilt p={p} heute="2026-12-22" hand springen={() => {}} />)).toContain("direkt zur Geschäftsführung");
    expect(html(<Eilt p={{ ...p, phase: "zurueck" }} heute="2026-12-22" hand springen={() => {}} />)).toBe("");
    expect(eilAktion(p.eilig[0], "2026-12-22").werte).toMatchObject({ besitzerRolle: "chefin", prioritaet: "kritisch", deadline: "2026-12-22", titel: "Eilt: Schaden, Melden" });
  });
});
describe("AU-8.7 : sept états, chacun par sa source ; AU-8.5 : le reste seulement", () => {
  const F = "21.12-27.12.26_0_1_2", s = (o = {}) => ({ id: F, datum: "2026-12-22", baustelle: "Probeheim", stunden: 7.5, zeit: { von: "07:00", bis: "15:00" }, besetzt: true, stufen: { 1: "ja", 2: "ja", 3: "offen", 4: null, 5: null }, bedingungen: { fahrzeug: "frei" }, ...o });
  const e = (schritte, o = {}) => ({ id: "v1", ref: "p1", aktion: "szenario_uebernommen", ts: "2026-12-22T06:00:00Z", nachher: "ganz", details: { erwartetStunden: 7.5, schritte }, ...o });
  const st = (r) => r.faelle[0].raeume.map((x) => x.stand);
  it("le repère d'une Schicht : sans nom, null sans case entière", () => {
    expect(fallVon({ werte: { weekTag: "21.12-27.12.26", block: 0, tag: 1, pi: 2, name: "X" } })).toBe(F); expect(fallVon({ werte: { weekTag: "w", block: 0 } })).toBe(null); expect(fallVon({ werte: { weekTag: "w" } })).toBe("w"); expect(fallVon(null)).toBe(null);
  });
  it("une action réussie ne valide que son étape", () => { expect(st(faelleAus([e([{ art: "plan.besetzen", stand: "erledigt", fall: F }])], { schichten: [s()], heute: "2026-12-22" }))).toEqual(["fertig", "fertig", "hier", "fertig", "ungelesen", "ungelesen", "ungelesen"]); });
  it("le cas entier jusqu'à la preuve ; l'euro reste « pas calculé »", () => {
    const r = faelleAus([e([{ art: "plan.besetzen", stand: "erledigt", fall: F }])], { schichten: [s({ stufen: { 3: "ja", 4: "ja", 5: "ja" } })], heute: "2026-12-23" });
    expect(st(r)).toEqual([...Array(6).fill("fertig"), "ungelesen"]); expect(r.faelle[0].raeume[6].text).toMatch(/^Nicht berechnet/);
  });
  it("condition bloquée, Schicht à venir, semaine pas ouverte, sans probe", () => {
    const g = [{ art: "plan.besetzen", stand: "erledigt", fall: F }], r = (x, h, o) => faelleAus([e(g, o)], { schichten: x, heute: h }).faelle[0].raeume;
    expect(r([s({ bedingungen: { fahrzeug: "blockiert" } })], "2026-12-22")[3]).toMatchObject({ stand: "fehlt", text: expect.stringContaining("Fahrzeug und Fahrer") });
    expect(r([s()], "2026-12-21")[4]).toMatchObject({ stand: "offen", text: expect.stringContaining("22.12.2026") });
    expect(r(null, "2026-12-22").slice(2).every((x) => x.stand === "ungelesen")).toBe(true);
    expect(r([s()], "2026-12-22", { details: { schritte: g } })[0].stand).toBe("offen");
  });
  it("même Schicht décidée deux fois : UN cas ; une décision reprise ne compte plus", () => {
    const g = [{ art: "plan.besetzen", stand: "erledigt", fall: F }], alt = e(g, { id: "v0", ref: "p0", ts: "2026-12-21T06:00:00Z" });
    const r = faelleAus([alt, e(g)], { schichten: [s()], heute: "2026-12-22" }); expect(r.faelle).toHaveLength(1); expect(r.faelle[0]).toMatchObject({ mal: 2, ts: "2026-12-22T06:00:00Z" });
    expect(faelleAus([e(g), { aktion: "szenario_zurueckgenommen", ref: "p1", nachher: "zurueck", ts: "2026-12-22T07:00:00Z" }], {}).faelle).toHaveLength(0); expect(faelleAus(null)).toBe(null);
  });
  it("étape 2 en échec : fait, fautif, suspendu ; tout fait : rien à reprendre", () => {
    const l = [{ art: "plan.besetzen", stand: "erledigt", fall: F }, { art: "schicht.bestaetigen", stand: "fehler", fall: F }, { art: "plan.senden", stand: "ausgelassen" }];
    expect(restVon(l)).toEqual({ fertig: ["Person einplanen"], fehler: ["Schicht bestätigen"], still: ["Plan senden"] }); expect(restVon([l[0]])).toBe(null);
    const h = html(<Wirkung start={[e(l, { nachher: "teilweise" })]} schichten={() => [s()]} heute="2026-12-22" />); expect(h).toContain("Hier hielt es an:"); expect(h).toContain("Steht still:"); expect(h).not.toMatch(/<select/);
  });
  it("annulée, vide, ou semaine pas ouverte : trois phrases, jamais confondues", () => {
    const l = [e([{ art: "plan.besetzen", stand: "fehler", fall: F }])], r = (schichten, zelle) => faelleAus(l, { schichten, heute: "2026-12-22", zelleIn: () => zelle }).faelle[0], leer = { person: "", datum: "2026-12-22", baustelle: "Probeheim" };
    const storno = r([s({ besetzt: false })], { ...leer, person: "Übung" }), frei = r([], leer), zu = r([], null);
    expect(storno.raeume[3].text).toContain("storniert"); expect(storno.objekt).toMatchObject({ weekTag: "21.12-27.12.26", block: 0, tag: 1, pi: 2, person: "Übung" });
    expect(frei.raeume[3].text).toContain("steht niemand"); expect(frei.titel).toBe("Probeheim, 22.12.2026"); expect(frei.objekt.person).toBe(undefined);
    expect(zu.raeume[3].stand).toBe("ungelesen"); expect(zu.objekt).toBe(null);
  });
  it("l'histoire reste : un nouvel essai raté n'efface ni la prévision ni le fait ; réussi, seul ce qui reste est encore ouvert ; puis plus rien", () => {
    const W = "21.12-27.12.26", d1 = e([{ art: "aufgabe.zuweisen", stand: "erledigt" }, { art: "plan.besetzen", stand: "fehler", fall: F }, { art: "plan.senden", stand: "ausgelassen", fall: W }], { ref: "a" });
    const g = (ts, x) => ({ id: ts, ref: ts, ts: `2026-12-22T${ts}:00Z`, aktion: "planspiel_geste", nachher: "x", details: { schritte: [x] } }), r = (l) => faelleAus(l, { schichten: [s()], heute: "2026-12-22" }).faelle;
    const a = r([d1, g("07:00", { art: "plan.besetzen", stand: "fehler", fall: F })])[0]; expect(a.raeume[0].text).toContain("7,5 Std."); expect(a.rest).toEqual({ fertig: ["Aufgabe zuweisen"], fehler: ["Person einplanen"], still: ["Plan senden"] }); expect(a.mal).toBe(2);
    const b = r([d1, g("08:00", { art: "plan.ersatz", stand: "erledigt", fall: F })])[0]; expect(b.raeume[1].stand).toBe("fertig"); expect(b.rest).toEqual({ fertig: ["Aufgabe zuweisen", "Ersatz einsetzen"], fehler: [], still: ["Plan senden"] });
    expect(r([d1, g("08:00", { art: "plan.ersatz", stand: "erledigt", fall: F }), g("09:00", { art: "plan.senden", stand: "erledigt", fall: "andere" })])[0].rest).not.toBe(null);
    const alle = r([d1, g("08:00", { art: "plan.ersatz", stand: "erledigt", fall: F }), g("09:00", { art: "plan.senden", stand: "erledigt", fall: W })]); expect(alle).toHaveLength(1); expect(alle[0].rest).toBe(null);
  });
  it("journal pas lu : dit, jamais « keine »", () => { expect(html(<Wirkung start={null} heute="2026-12-22" />)).toContain("nicht gelesen"); });
});
