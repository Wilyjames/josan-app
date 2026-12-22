import { describe, it, expect } from "vitest";
import { handPlan, handAusfuehren } from "../../hand/index.js";
import { falscheWelt, AKTIONEN as A, ZELLE } from "../../hand/__tests__/_falsch.js";
import { aenderungenVon, accordVon, haengtAb, wasGeht, accordSatz } from "../accord.js";
import { tagIso } from "../../hand/form.js";
import { alternativen } from "../alternative.js";
import { todoFehler } from "../../../../../koordination/logic.js";

const plan = (w, l, mehr = {}) => handPlan(l, { porten: w.p, accord: true, ...mehr });
const ja = (w, p, mehr = {}) => handAusfuehren(p, { ja: true, porten: w.p, accord: true, ...mehr });
const mitZeit = (w, u, ort = "Halle") => { w.fenster.week.blocks = [{ titles: { 1: ort }, days: { 1: { uhrzeit: u } } }]; };

describe("ville-fristen · relecture juste avant et nouvel accord (14.3, 16.8, G.15)", () => {
  it("un pas a changé : rien ne part ; il montre vorher → jetzt et demande un nouveau Ja ; l'autre garde le sien", async () => {
    const w = falscheWelt(), p = await plan(w, [A.fahrzeug, A.ausziehen]);
    w.welt.fz[0].mitarbeiterId = "m3"; w.welt.fzWer.f1 = "Carl Probe";
    const e = await ja(w, p), n = e.neuerPlan; expect(e.stand).toBe("nichts"); expect(w.namen()).toEqual([]);
    expect(n.schritte[0]).toMatchObject({ stand: "bereit", accord: "neu", aenderungen: [{ name: "Fahrzeug ist bei", alt: "Anton Beispiel", neu: "Carl Probe", zeile: "bestand" }] }); expect(n.schritte[1]).toMatchObject({ accord: "gilt", aenderungen: [] });
    expect(accordSatz(n.schritte)).toBe("Ein Schritt hat sich seit deiner Prüfung geändert. Er braucht ein neues Ja. Ein Schritt gilt weiter.");
    const nur = await ja(w, n); expect(w.namen()).toEqual(["ausziehen"]); expect(nur.schritte[0]).toMatchObject({ stand: "ausgelassen", grund: "Ohne dein neues Ja nicht gemacht." });
  });
  it("avec le nouveau Ja, le pas part ; s'il change encore, on redemande", async () => {
    const w = falscheWelt(); let p = await plan(w, [A.fahrzeug]); w.welt.fz[0].mitarbeiterId = ""; p = (await ja(w, p)).neuerPlan;
    w.welt.fz[0].mitarbeiterId = "m3"; const zwei = await ja(w, p, { zugestimmt: ["a1"] }); expect(zwei.neuerPlan.runde).toBe(2); expect(w.namen()).toEqual([]);
    expect((await ja(w, zwei.neuerPlan, { zugestimmt: ["a1"] })).stand).toBe("ganz"); expect(w.namen()).toEqual(["zuordnen"]);
  });
  it("la personne conduit déjà un autre véhicule : dit avant le Ja, avec la phrase du Fuhrpark ; un motif le permet ; AUS : comme avant", async () => {
    const w = falscheWelt(), m = A.fahrzeug.werte.mitarbeiterId; w.welt.fz.push({ id: "f9", kennzeichen: "B-XX 9", mitarbeiterId: m });
    const s = (await plan(w, [A.fahrzeug])).schritte[0]; expect(s.stand).toBe("gesperrt"); expect(s.grund).toContain("fährt bereits B-XX 9");
    expect((await plan(w, [{ ...A.fahrzeug, werte: { ...A.fahrzeug.werte, grund: "Werkstatt" } }])).schritte[0].stand).toBe("bereit");
    expect((await handPlan([A.fahrzeug], { porten: w.p })).schritte[0].stand).toBe("bereit");
  });
  it("simple libellé : l'accord tient et tout part, avec le nouveau nom", async () => {
    const w = falscheWelt(), p = await plan(w, [A.fahrzeug]); w.welt.fz[0].kennzeichen = "B-YY 9";
    const e = await ja(w, p); expect(e.stand).toBe("ganz"); expect(e.schritte[0]).toMatchObject({ accord: "gilt", satz: expect.stringContaining("B-YY 9") });
  });
  it("l'horaire de la Schicht change : nouvel accord ; le nom de la Baustelle seul : non", async () => {
    const w = falscheWelt(); mitZeit(w, "08:00-16:00"); const p = await plan(w, [A.ersatz]);
    mitZeit(w, "06:00-14:00"); expect((await ja(w, p)).neuerPlan.schritte[0].aenderungen).toEqual([{ feld: "uhrzeit", name: "Uhrzeit", alt: "08:00-16:00", neu: "06:00-14:00", zeile: "zeit_quali" }]);
    const p2 = await plan(w, [A.ersatz]); mitZeit(w, "06:00-14:00", "Halle Nord"); expect((await ja(w, p2)).stand).toBe("ganz");
  });
  it("droit retiré entre-temps : le geste ne part pas", async () => { const w = falscheWelt(), p = await plan(w, [A.fahrzeug]); w.welt.rechte = false; const e = await ja(w, p); expect(e.neuerPlan.schritte[0].stand).toBe("ohne_recht"); expect(e.neuerPlan.schritte[0].aenderungen).toEqual([{ feld: "recht", name: "Dein Recht", alt: "erlaubt", neu: "nicht mehr erlaubt", zeile: "recht" }]); expect(w.namen()).toEqual([]); });
  it("la probe portait une base plus vieille : l'écart est montré, pas une page blanche", async () => {
    const p = await plan(falscheWelt(), [{ ...A.fahrzeug, basis: { maId: "m9", person: "Alter Name" } }, A.ausziehen], { simuliertAm: "2026-12-22T07:00:00Z" });
    expect(p.veraltet).toBe(0); expect(p.schritte[0]).toMatchObject({ stand: "bereit", accord: "neu" }); expect(wasGeht(p.schritte).ids).toEqual(new Set(["a2"]));
  });
  it("un pas qui s'appuie sur un pas non accordé attend avec lui", () => {
    const er = { id: "a", titel: "Ersatz einsetzen", stand: "bereit", accord: "neu", art: "plan.ersatz", aktion: A.ersatz }, se = { id: "b", stand: "bereit", art: "plan.senden", aktion: A.senden }, fr = { id: "c", stand: "bereit", art: "aufgabe.zuweisen", aktion: A.aufgabe };
    expect(haengtAb(er, se)).toBe(true); expect(haengtAb(er, { ...se, aktion: { werte: { weekTag: "KW53" } } })).toBe(false); expect(haengtAb(er, { art: "fahrt.mitfahren", aktion: A.mitfahren })).toBe(true); expect(haengtAb(er, fr)).toBe(false);
    const g = wasGeht([er, se, fr]); expect([...g.ids]).toEqual(["c"]); expect(g.wartet.get("b")).toBe("Ersatz einsetzen"); expect(wasGeht([er, se, fr], { zugestimmt: ["a"] }).ids.size).toBe(3);
  });
  it("aucun identifiant à l'écran ; objet disparu = nouvel accord", () => {
    expect(aenderungenVon("plan.ersatz", { sid: "s1" }, { sid: "s2" })).toEqual([{ feld: "sid", name: "Schicht", alt: "", neu: "eine andere als vorher", zeile: "zeit_quali" }]);
    expect(accordVon(aenderungenVon("fahrzeug.zuordnen", { fahrzeug: "B-XX 1" }, { fahrzeug: "" }))).toBe("neu"); expect(accordVon([])).toBe("gilt");
    expect(aenderungenVon("schicht.bestaetigen", { status: "offen", datum: "2026-12-22" }, { status: "abgelehnt", datum: "2026-12-23" }).map((x) => `${x.alt}→${x.neu}`)).toEqual(["offen→abgelehnt", "22.12.2026→23.12.2026"]);
  });
  it("conflit : d'autres solutions lues à l'instant, rien n'est réservé", async () => {
    const w = falscheWelt(); w.welt.fz.push({ id: "f2", kennzeichen: "B-XX 2", mitarbeiterId: "" }); w.welt.haeuser.push({ id: "u2", name: "Haus Süd", plaetze: 1, belegungen: [] }, { id: "u3", name: "Haus Voll", plaetze: 1, belegungen: [{ id: "z", von: "2026-12-01", bis: "" }] });
    const f = async (a) => (await alternativen({ art: a.art, aktion: a, lage: {} }, w.p)).map((x) => [x.name, x.werte.fahrzeugId || x.werte.unterkunftId || x.werte.ersatz]);
    expect(await f(A.fahrzeug)).toEqual([["B-XX 2", "f2"]]); expect(await f(A.belegen)).toEqual([["Haus Süd", "u2"]]);
    expect(await f({ art: "plan.ersatz", werte: { ...ZELLE, abwesender: "Anton Beispiel", ersatz: "Carl Probe", ersatzMaId: "m3" } })).toEqual([["Berta Muster", "Berta Muster"]]); expect(w.namen()).toEqual([]);
  });
  it("sans Führerschein ou TÜV abgelaufen : dit avant le Ja, avec la phrase du Fuhrpark", async () => {
    const mit = async (schein, tuevBis) => { const w = falscheWelt(), r = await w.p.fuhrpark(), alt = r.uebersicht; w.p.fuhrpark = async () => ({ ...r, uebersicht: async () => { const s = await alt(); return { ...s, fahrzeuge: s.fahrzeuge.map((f) => ({ ...f, tuevBis })), fuehrerscheine: schein }; } }); return (await plan(w, [A.fahrzeug])).schritte[0]; };
    const m = A.fahrzeug.werte.mitarbeiterId, gut = { [m]: { nummer: "X1", klasse: "B", gueltigBis: "2030-01-01" } };
    expect(await mit({}, "2027-06-01")).toMatchObject({ stand: "gesperrt", grund: expect.stringContaining("Kein Führerschein erfasst") });
    expect(await mit(gut, "2027-06-01")).toMatchObject({ stand: "bereit" }); expect(await mit(gut, "2026-01-01")).toMatchObject({ stand: "gesperrt", grund: expect.stringContaining("TÜV") });
  });
  it("les droits sont relus au serveur juste avant ; sans réponse, ceux de l'app restent ; AUS : jamais appelé", async () => {
    const w = falscheWelt(); let n = 0; w.p.rechteNeu = async () => { n += 1; w.welt.rechte = false; }; const e = await ja(w, await plan(w, [A.fahrzeug])); expect(n).toBe(1); expect(e.neuerPlan.schritte[0].stand).toBe("ohne_recht"); expect(w.namen()).toEqual([]);
    const x = falscheWelt(); x.p.rechteNeu = async () => { throw new Error("weg"); }; expect((await ja(x, await plan(x, [A.fahrzeug]))).stand).toBe("ganz");
    const y = falscheWelt(); y.p.rechteNeu = async () => { n += 1; }; await handAusfuehren(await handPlan([A.fahrzeug], { porten: y.p }), { ja: true, porten: y.p }); expect(n).toBe(1);
  });
  it("« Aufgabe zuweisen » envoie une priorité que la règle de l'app accepte (avant : « normal », refusée)", async () => {
    const w = falscheWelt(), rufe = [], k = await w.p.koordination(); w.p.koordination = async () => ({ ...k, todoSpeichern: async (t) => { rufe.push(t); return k.todoSpeichern(t); } });
    expect((await ja(w, await plan(w, [A.aufgabe]))).stand).toBe("ganz"); expect(rufe).toHaveLength(1);
    expect(todoFehler(rufe[0])).toBeFalsy(); expect(todoFehler({ ...rufe[0], prioritaet: "normal" })).toBeTruthy();
  });
  it("le jour du geste est celui de Berlin, été comme hiver, quelle que soit l'écriture du lundi", () => { expect(["2026-12-20T23:00:00.000Z", "2026-12-21", "21.12.2026"].map((m) => tagIso(m, 2))).toEqual(["2026-12-23", "2026-12-23", "2026-12-23"]); expect(tagIso("2026-07-05T22:00:00.000Z", 0)).toBe("2026-07-06"); });
  it("AUS : le résultat d'avant, sans nouveau plan", async () => { const w = falscheWelt(), p = await handPlan([A.fahrzeug], { porten: w.p }); w.welt.fz[0].mitarbeiterId = "m3"; const e = await handAusfuehren(p, { ja: true, porten: w.p }); expect(e.neuerPlan).toBeUndefined(); expect(e.schritte[0].stand).toBe("veraltet"); });
});
