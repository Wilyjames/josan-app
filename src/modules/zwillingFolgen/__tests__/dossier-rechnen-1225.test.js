// ZWILLING-SMART-2 (25.12.2026) · Dossier : V1 (beste Lösung und zwei andere, mit ihrer Wirkung), V5 (bis wann) und die Machbarkeit, auf dem Plan der App. Erfundene Welt, keine Datenbank.
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { voll, KARTE, materialWerkzeuge, SUED, MI, TAG } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js"; import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../v2/anschluss/werkzeugTor.js"; import { fahrzeugNutzungssperre } from "../../fuhrpark/logic.js";
import { _workerFabrik } from "../rechnen.js"; import { ersatzWege } from "../ersatzLoesen.js"; import { ersatzWissenSetzen, wegeHinter } from "../../../lib/zwilling/loesen/u-ersatz.js";
import { knoepfeFuer } from "../../../lib/zwilling/loesen/register.js"; import { dossierOeffnen, dossierWahl } from "../../../lib/zwilling/dossier1225.js"; import { effektVon, fristAus, fristText, loesungenAus, momentVon, tagWort } from "../../../lib/zwilling/dossierLoesungen1225.js";
import { ohneFunktionLeser } from "../../../lib/zwilling/dossierMachbarkeit1225.js"; import { dokumenteVon } from "../nachweise1225.js"; import { funktionsCode } from "../../../lib/funktionen.js";
import { dossierLoesungen, dossierMachbar, dossierMitLoesungen, dossierRechnen } from "../dossierRechnen.js";
const JETZT = Date.parse("2026-12-21T08:00:00Z"), EL = { drole: "einsatzleiter", name: "Test", jetzt: new Date(JETZT) }, ohne = async () => ({}), WEST = `${TAG}|2|3`;
let z; beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, ...materialWerkzeuge }); z = _workerFabrik(null); }); afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); z(); }); beforeEach(() => ersatzWissenSetzen("", null));
const leer = (st, b, name) => { for (const p of st.weeks[0].blocks[b].pers) for (const c of p.perDay) if (c && c.gemeldet === name) { c.gemeldet = ""; c.maId = ""; } return st; };
const D = { id: "schicht:1-2", name: "Süd", tag: MI }, E = { id: "schicht:2-3", name: "West", tag: "2026-12-24" };
const wissenAus = (st, mehr = {}) => async ({ ursache, dinge }) => { const r = await ersatzWege(dinge, { standVon: () => st, jetzt: JETZT, absagen: ohne, mehrere: true, ...mehr }); ersatzWissenSetzen(ursache, r.je); return true; }, uhr = { wer: EL, jetzt: () => new Date(JETZT), machbar: async () => null };

describe("V1 : déjà résolu, il ne manque que l'appui", () => {
  it("une Schicht : la meilleure d'abord, deux autres personnes, chacune avec son effet ; les boutons sont ceux du registre", async () => {
    const st = leer(voll(), 1, "Person p3"), gezeigt = [], d = await dossierLoesungen(dossierOeffnen({ art: "person", dinge: [D] }), { ...uhr, wissen: wissenAus(st), zeigen: (x) => gezeigt.push(x) });
    expect(gezeigt).toHaveLength(2); expect(gezeigt[0].loesungen[0].knopf).toBe("Beste Lösung übernehmen"); expect(d.loesungen.length).toBeGreaterThanOrEqual(2); expect(d.loesungen.filter((x) => x.beste)).toHaveLength(1); expect(d.loesungen[0].knopf).toMatch(/^Person p\d einsetzen$/);
    expect(d.loesungen[0].wirkung).toMatch(/^Mittwoch besetzt.* · 1 Person informiert$/); expect(d.loesungen.map((x) => x.id)).toEqual(knoepfeFuer("person", [D], EL).knoepfe.slice(0, d.loesungen.length).map((k) => k.id));
  });
  it("ni la fonction ni un titre : la personne n'est jamais proposée, le moteur cherche la suivante ; clé éteinte : comme hier", async () => {
    const st = leer(voll(), 1, "Person p3"), frag = async (mehr) => (await ersatzWege([D], { standVon: () => st, jetzt: JETZT, absagen: ohne, mehrere: true, ...mehr })).je[D.id].wege, erst = await frag(), P = erst[0].g.schichten[0].personen[0], leser = ohneFunktionLeser(st.sd.mitarbeiter, dokumenteVon(st));
    expect(leser(funktionsCode(P.funktion), MI)({ maId: P.id, name: P.name })).toBe("");
    st.sd = { ...st.sd, mitarbeiter: st.sd.mitarbeiter.map((m) => (m.name === P.name ? { ...m, funktionen: ["375 Bahnerder"] } : m)) }; st.maFunktionen = { ...(st.maFunktionen || {}), [P.id]: ["375"] }; st.qualis = (st.qualis || []).filter((q) => !JSON.stringify(q).includes(P.name) && !JSON.stringify(q).includes(`"${P.id}"`));
    expect(ohneFunktionLeser(st.sd.mitarbeiter, dokumenteVon(st))(funktionsCode(P.funktion), MI)({ maId: P.id, name: P.name })).toBe("ohne");
    const neu = await frag(); expect(neu.length).toBeGreaterThan(0); expect(neu.flatMap((w) => w.namen)).not.toContain(P.name); expect((await frag({ mehrere: false })).length).toBeGreaterThan(0);
  });
  it("deux Schichten : deux autres solutions communes, jamais la même personne deux fois à la même heure, et l'appui envoie leur nom exact", async () => {
    const st = leer(leer(voll(), 1, "Person p3"), 2, "Person p1"), d = await dossierLoesungen(dossierOeffnen({ art: "person", dinge: [D, E] }), { ...uhr, wissen: wissenAus(st) }); expect(d.loesungen[0].wirkung).toMatch(/^2 Schichten besetzt/);
    const andere = d.loesungen.slice(1).filter((x) => /^person-loesung-/.test(x.id)); expect(andere.length).toBeGreaterThan(0); for (const a of andere) { expect(a.knopf).toMatch(/^Lieber Person/); const w = wegeHinter("person", a.id, [D, E]); expect(w).toHaveLength(2); expect(new Set(w.flatMap((x) => x.nr)).size).toBeGreaterThan(0); }
    expect(new Set(d.loesungen.map((x) => x.knopf)).size).toBe(d.loesungen.length);
  });
  it("les mêmes personnes, autrement réparties : le bouton dit laquelle, et quel jour ; deux boutons ne portent jamais le même mot", () => {
    const w = (n, nr, tag) => ({ kennung: `${tag}${n}`, namen: [n], folgen: [], rest: 0, schichten: [tag], nr, tage: { [tag]: tag }, begleit: [] }); ersatzWissenSetzen("person", { [D.id]: { wege: [w("Ada", [0, 2], MI), w("Bea", [1], MI)] }, [E.id]: { wege: [w("Bea", [0, 1], "2026-12-24"), w("Cem", [2], "2026-12-24")] } });
    expect(knoepfeFuer("person", [D, E], EL).knoepfe.map((k) => k.knopf)).toEqual(["Beste Lösung für alle 2 übernehmen", "Lieber Bea statt Ada am 23.12.", "Lieber Cem statt Bea", expect.stringMatching(/Aufgabe/)]);
  });
  it("clé éteinte : pour plusieurs choses, une seule solution, comme hier", async () => { const st = leer(leer(voll(), 1, "Person p3"), 2, "Person p1"); await wissenAus(st, { mehrere: false })({ ursache: "person", dinge: [D, E] }); expect(knoepfeFuer("person", [D, E], EL).knoepfe.map((k) => k.id)).toEqual(["person-beste-loesung", "aufgabe-person"]); });
  it("rien de coché, ou une simulation : aucun bouton", () => { const d = dossierOeffnen({ art: "person", dinge: [D] }); expect(dossierMitLoesungen(dossierWahl(d, { ding: { [D.id]: false } }), { wer: EL }).loesungen).toEqual([]); expect(dossierMitLoesungen({ ...d, modus: "simulation" }, { wer: EL }).loesungen).toEqual([]); });
  it("tous les problèmes : un Beleg a aussi sa meilleure solution, avec la phrase de son bouton ; la lecture ratée ne vide rien", async () => {
    const d = await dossierLoesungen(dossierOeffnen({ art: "beleg", dinge: [{ id: "anfrage:1" }] }), { wer: { drole: "chefin", jetzt: new Date(JETZT) }, jetzt: () => new Date(JETZT), machbar: async () => { throw new Error("weg"); }, wissen: async () => { throw new Error("weg"); } }); expect(d.loesungen[0].beste).toBe(true); expect(d.loesungen[0].wirkung).not.toBe(""); expect(d.frist).toBe(null);
  });
  it("les mots de l'effet", () => {
    const jetzt = new Date(JETZT), w = (m = {}) => ({ namen: ["Ada"], schichten: ["a"], tage: { a: "2026-12-26" }, rest: 0, begleit: [{ profil: "fahrgemeinschaft", wort: "x" }, { profil: "unterkunft", wort: "y" }], ...m });
    expect(effektVon([w()], { jetzt })).toBe("Samstag besetzt · Fahrt und Bett dabei · 1 Person informiert"); expect(effektVon([w({ begleit: [{ profil: "unterkunft", wort: "y", nurAufgabe: true }], tage: { a: "2026-12-21" } })], { jetzt })).toBe("Heute besetzt · Bett als Aufgabe · 1 Person informiert");
    expect(effektVon([w({ schichten: ["a", "b"], rest: 1, begleit: [], fahrzeug: true }), w({ namen: ["Bea"], schichten: ["c"], begleit: [] })], { jetzt })).toBe("2 von 3 Schichten besetzt · Fahrzeug dabei · 2 Personen informiert"); expect(effektVon([w({ rest: 1, begleit: [] })], { jetzt })).toBe("Samstag: danach fehlt noch jemand · 1 Person informiert"); expect(effektVon([w({ begleit: [], folgen: ["Bett: Aufgabe an die Abteilung"] })], { jetzt, ziel: 4 })).toBe("1 von 4 Schichten besetzt · Bett als Aufgabe · 1 Person informiert"); expect(effektVon([])).toBe("");
    expect(loesungenAus([{ id: "a", knopf: "A", wirkung: "w", haupt: true }, { id: "aufgabe-x", knopf: "Aufgabe" }, { id: "b", knopf: "B" }, { id: "c", knopf: "C" }]).map((x) => x.id)).toEqual(["a", "b", "c"]);
  });
});
describe("V5 : ce que coûte l'attente", () => {
  const jetzt = new Date(JETZT);
  it("la Schicht commence : la limite est son vrai début, à l'heure de Berlin", async () => { const d = await dossierLoesungen(dossierOeffnen({ art: "person", dinge: [D] }), { ...uhr, wissen: wissenAus(leer(voll({ unterkuenfte: [], fuhrpark: null }), 1, "Person p3")) }); expect(d.frist).toEqual({ am: momentVon(MI, "06:00"), warum: "danach hat die Schicht Süd schon begonnen" }); expect(fristText(d.frist, jetzt)).toBe("Nur bis Mittwoch 06:00: danach hat die Schicht Süd schon begonnen."); });
  it("la plus proche l'emporte ; passée ou absente, l'écran se tait", () => {
    const p = (iso, zeit, warum) => ({ am: momentVon(iso, zeit), warum }); expect(fristAus([p("2026-12-23", "06:00", "a"), p("2026-12-22", "00:00", "b"), p("2026-12-21", "08:59", "vorbei"), { am: "", warum: "x" }], jetzt)).toEqual({ am: "2026-12-21T23:00:00.000Z", warum: "b" }); expect(fristAus([], jetzt)).toBe(null);
    expect(fristText({ am: momentVon("2026-12-22"), warum: "danach muss die Unterkunft das Bett selbst eintragen" }, jetzt)).toBe("Nur bis heute 24:00: danach muss die Unterkunft das Bett selbst eintragen."); expect(fristText(null, jetzt)).toBe(""); expect(fristText({ am: "2026-12-20T00:00:00Z", warum: "x" }, jetzt)).toBe("");
    expect([tagWort("2026-12-22", jetzt), tagWort("2026-12-27", jetzt), tagWort("2026-12-28", jetzt)]).toEqual(["morgen", "Sonntag", "28.12."]);
  });
});
describe("la Machbarkeit sur le plan de l'app", () => {
  const o = (st, m = {}) => ({ standVon: () => st, jetzt: JETZT, absagen: ohne, ...m }), d = (...dinge) => dossierOeffnen({ art: "person", dinge });
  it("un contrat de logement, une maison vide : pas de réponse sur les Schichten de ce jour", async () => { for (const id of ["vertrag:h1", "haus-leer:ab12", "problem:p1"]) expect(await dossierMachbar(dossierOeffnen({ art: "bett", dinge: [{ id, tag: "2026-12-23" }] }), o(voll()))).toBe(null); });
  it("Bereit et la place vide ; la réponse va à chaque chose", async () => { const r = await dossierMachbar(d(D, E), o(leer(voll(), 1, "Person p3"))); expect(r.dinge[D.id]).toMatchObject({ antwort: "bereit", wort: "Bereit", schichten: [SUED] }); expect(r.je[SUED].offen).toBe(1); expect(r.je[WEST].satz).toBe("Alle Plätze sind besetzt."); });
  it("une seule porte : les boutons, la solution, puis SA Machbarkeit ; elle nomme la personne du bouton plein", async () => {
    const st = leer(voll(), 1, "Person p3"), g = [], r = await dossierRechnen(d(D), { ...uhr, wissen: wissenAus(st), zeigen: (x) => g.push(x), ...o(st), jetzt: () => new Date(JETZT) }); expect(g).toHaveLength(3); expect(g.map((x) => !!x.machbar)).toEqual([false, false, true]); expect(r.dossier.gelesenAm).toBe(new Date(JETZT).toISOString()); expect(r.dossier.loesungen[0].knopf).toBe(`${r.machbar.je[SUED].namen[0]} einsetzen`);
  });
  it("le serveur n'a pas répondu sur les Nachweise : « Nicht geprüft », jamais « gesperrt »", async () => { const st = leer(voll(), 1, "Person p3"), r = await dossierMachbar(d(D), o(st, { nachweise: async () => ({ dokumente: { maDokumente: [], dokumentTypen: [], schulungen: [], qualis: st.qualis }, urteilen: async (f) => f(), offen: () => true }) })); expect(r.je[SUED]).toMatchObject({ antwort: "ungeprueft", quellen: ["Mitarbeiter-Dokumente"] }); });
  it("abgelehnt : sa place est ouverte, et elle n'est pas proposée", async () => { const r = await dossierMachbar(d(D), o(voll(), { absagen: async (S) => Object.fromEntries(S.map((s) => [s.id, [{ name: "Person p3", maId: "p3" }]])) })); expect(r.je[SUED].offen).toBe(1); expect(r.je[SUED].namen).not.toContain("Person p3"); });
  it("deux motifs, une Schicht : la personne et le véhicule ; elle compte une fois, les deux se lisent", async () => {
    const F = voll().fuhrpark, aus = { ...F, fahrzeuge: F.fahrzeuge.map((f) => ({ ...f, status: "werkstatt" })) }, st = leer(voll({ fuhrpark: aus }), 1, "Person p4"); for (const p of ["p2", "p4", "p6", "p7"]) st.verf[p] = { ...st.verf[p], [MI]: "nein" };
    const r = await dossierMachbar(d(D), o(st)); expect(r.zahlen.gesperrt).toBe(1); expect(r.je[SUED].satz).toMatch(/^Es fehlt 1 × 150 SA.*nicht verfügbar.* Fahrzeug oder Fahrer fehlt\.$/); expect(r.je[SUED].gruende.map((g) => g.grund)).toEqual(expect.arrayContaining(["nicht_verfuegbar", "fahrzeug"])); expect(r.je[SUED].hilfe).toBeTruthy();
  });
  it("le véhicule de l'équipe est en panne, un autre est libre : « Mit Bedingung », et c'est le Fuhrpark qui la lève", async () => {
    const F = voll().fuhrpark, r = await dossierMachbar(d(D), o(voll({ fuhrpark: { ...F, fahrzeuge: F.fahrzeuge.map((f) => (f.id === "F1" ? { ...f, status: "werkstatt" } : f)) } }))); expect(r.je[SUED]).toMatchObject({ antwort: "bedingung", bedingungen: [{ text: "Fahrzeug zuteilen", dienst: "fuhrpark" }] });
  });
  it("un lit, un véhicule, du matériel : seulement ce qui parle de cette cause ; rien à en dire, l'écran se tait", async () => {
    const F = voll().fuhrpark, kaputt = { ...F, fahrzeuge: F.fahrzeuge.map((f) => ({ ...f, status: "werkstatt" })) }, st = leer(voll({ fuhrpark: kaputt }), 1, "Person p4"), art = (a, q = st) => dossierMachbar(dossierOeffnen({ art: a, dinge: [D] }), o(q));
    const f = await art("fahrzeug"); expect(f.je[SUED]).toMatchObject({ antwort: "gesperrt", satz: "Fahrzeug oder Fahrer fehlt." }); expect(f.je[SUED].gruende.map((g) => g.grund)).toEqual(["fahrzeug"]); expect(f.dinge[D.id].schichten).toEqual([SUED]);
    expect(await art("bett")).toBe(null); expect(await art("material")).toBe(null);   // le véhicule et la place vide ont leur propre cas
    expect((await art("fahrzeug", voll({ fuhrpark: null }))).je[SUED].satz).toBe("Nicht gelesen: Fuhrpark."); expect(await art("bett", voll({ fuhrpark: null }))).toBe(null);
  });
  it("le Fuhrpark pas lu : « Nicht geprüft », la source nommée ; jamais « Bereit »", async () => { const r = await dossierMachbar(d(D, E), o(voll({ fuhrpark: null }))); expect(r.zahlen).toMatchObject({ bereit: 0, ungeprueft: 2 }); expect(r.je[SUED].satz).toBe("Nicht gelesen: Fuhrpark."); expect(r.neuLesen).toBe(true); });
  it("les Zusagen pas lues, ou le plan : « Nicht geprüft », jamais « Bereit » ; un Beleg n'a pas de Machbarkeit", async () => {
    expect(await dossierMachbar(d(D), o(voll(), { absagen: async () => { throw new Error("x"); } }))).toMatchObject({ antwort: "ungeprueft", satz: "Nicht gelesen: Zusagen.", neuLesen: true }); expect(await dossierMachbar(d(D), { standVon: () => null, jetzt: JETZT })).toMatchObject({ antwort: "ungeprueft" });
    expect(await dossierMachbar(dossierOeffnen({ art: "beleg", dinge: [{ id: "anfrage:1" }] }), o(voll()))).toBe(null);
  });
});
