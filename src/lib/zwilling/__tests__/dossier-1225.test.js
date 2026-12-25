// LE DOSSIER (ordre du Chef, 25.12.2026) : le contrat et la mémoire partagée. Tout est INVENTÉ.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BEWEIS_STAND, DOSSIER_MAX_DINGE, dossierBeweis, dossierGewaehlt, dossierId, dossierLoesen, dossierOeffnen, dossierPruefen, dossierRein, dossierStand, dossierWahl, dossierZurueck } from "../dossier1225.js";
import { DOSSIER_FACH, dossierAbonnieren, dossierDarf, dossierGelistet, dossierLesen, dossierMerken } from "../dossierSpeicher1225.js";
import { dossierPutzen } from "../dossierPutzen1225.js";
import { URSACHEN } from "../loesen/vertrag.js";
import { knoepfeFuer } from "../loesen/register.js";

const A = "schicht:2026-12-21:0-5", B = "schicht:2026-12-21:0-6", P = (x = {}) => ({ art: "person", titel: "2 Posten offen", ort: "Testdorf BÜ", dinge: [{ id: A, name: "Testdorf BÜ", tag: "2026-12-26", von: "08:00", bis: "16:00", funktion: "SAKRA" }, { id: B, tag: "2026-12-27", von: "08:00", bis: "16:00", funktion: "SIPO" }], planFassung: "p7", gelesenAm: "2026-12-25T01:00:00Z", zurueck: { view: "assistent", reiter: "smart", filter: { woche: "2026-12-21", nur: ["offen"] }, scroll: 420.4 }, ...x });
const frieren = (o) => { if (o && typeof o === "object") { Object.freeze(o); Object.values(o).forEach(frieren); } return o; };

describe("der Vertrag", () => {
  it("dieselben Sachen, dasselbe Dossier, gleich in welcher Reihenfolge ; kein Name in der Nummer", () => {
    const d = dossierOeffnen(P()), e = dossierOeffnen(P({ dinge: [...P().dinge].reverse(), titel: "anders" })); expect(d.id).toBe(e.id); expect(d.id).toMatch(/^dossier:person:[0-9a-z]+$/); expect(d.id).not.toBe(dossierOeffnen(P({ dinge: [{ id: A }] })).id);
    expect(dossierId("material", [{ id: "bedarf:Geheimstadt|a1" }])).not.toContain("Geheimstadt"); expect(new Set(Array.from({ length: 5000 }, (_, i) => dossierId("ln", [`ln:${i}`]))).size).toBe(5000);
  });
  it("ein ganzes Dossier : alle Felder da, Unbekanntes fällt weg, ohne Ursache oder ohne Sache keins", () => {
    const d = dossierOeffnen(P({ fremd: "<b>", modus: "zaubern", variante: "Z", schritteAus: ["s1", "s1", ""] }));
    expect(d).toMatchObject({ v: 1, art: "person", ort: "Testdorf BÜ", modus: "jetzt", variante: null, schritteAus: ["s1"], loesungen: [], frist: null, liegtBei: null, beweis: [], planFassung: "p7", zurueck: { view: "assistent", reiter: "smart", scroll: 420, filter: { woche: "2026-12-21", nur: ["offen"] } } }); expect("fremd" in d).toBe(false); expect(d.dinge.map((x) => x.gewaehlt)).toEqual([true, true]);
    expect(dossierRein(JSON.parse(JSON.stringify(d)))).toEqual(d); for (const x of [null, {}, P({ art: "constructor" }), P({ art: "unbekannt" }), P({ dinge: [] }), P({ dinge: [{ name: "ohne Nummer" }] }), P({ v: 2 })]) expect(dossierOeffnen(x)).toBe(null);
    expect(dossierOeffnen(P({ dinge: Array.from({ length: 900 }, (_, i) => `x:${i}`) })).dinge).toHaveLength(DOSSIER_MAX_DINGE);
  });
  it("jede Ursache des Registers kann ein Dossier sein", () => { for (const art of Object.keys(URSACHEN)) expect(dossierOeffnen({ art, dinge: ["x:1"] }).art).toBe(art); });
  it("Lösungen : höchstens eine beste, und sie steht vorn ; Frist und Dienst nur ganz", () => {
    const d = dossierOeffnen(P({ loesungen: [{ id: "b", wirkung: "Zweite" }, { id: "a", wirkung: "Samstag besetzt", beste: true }, { id: "c", beste: true }, { wirkung: "ohne Nummer" }], frist: { am: "2026-12-25T17:00:00Z" }, liegtBei: { dienst: "kraftstoff", seit: "2026-12-25T09:20:00Z" } }));
    expect(d.loesungen.map((l) => [l.id, l.beste])).toEqual([["a", true], ["b", false], ["c", false]]); expect(d.frist).toBe(null); expect(d.liegtBei).toEqual({ dienst: "kraftstoff", seit: "2026-12-25T09:20:00Z" });
    expect(dossierOeffnen(P({ frist: { am: "2026-12-25T17:00:00Z", warum: "danach reicht die Ruhezeit nicht" } })).frist.warum).toContain("Ruhezeit"); expect(dossierOeffnen(P({ frist: { am: "irgendwann", warum: "x" } })).frist).toBe(null);
  });
  it("gelöst und wieder da : ein neues Problem, der alte Beweis ist weg ; nach der Lesung geprüft oder noch unterwegs : er bleibt", () => {
    const b = (ding, stand, am) => ({ ding, stand, am }), alt = dossierBeweis(dossierOeffnen(P()), [b(A, "eingetragen", "2026-12-25T08:00:00Z"), b(A, "geprueft", "2026-12-25T08:05:00Z"), b(B, "geprueft", "2026-12-25T08:05:00Z")]); expect(dossierStand(alt)).toBe("geprueft");
    const auf = (am, v = alt) => dossierOeffnen(P({ gelesenAm: am }), v); expect([dossierStand(auf("2026-12-25T09:00:00Z")), auf("2026-12-25T09:00:00Z").beweis.length]).toEqual(["offen", 0]); expect(dossierStand(auf(""))).toBe("offen"); expect(dossierStand(auf("2026-12-25T07:00:00Z"))).toBe("geprueft");
    const weg = dossierBeweis(dossierOeffnen(P()), [b(A, "gesendet", "2026-12-25T08:00:00Z"), b(B, "geprueft", "2026-12-25T08:05:00Z")]); expect(auf("2026-12-25T09:00:00Z", weg).beweis.map((x) => x.ding)).toEqual([A]); expect(dossierStand(auf("2026-12-25T09:00:00Z", weg))).toBe("unterwegs");
  });
  it("die Wahl geht mit, hin und zurück ; das alte Dossier bleibt unberührt ; Fremdes kommt nicht hinein", () => {
    const d = frieren(dossierOeffnen(P())), w = frieren(dossierWahl(d, { nur: [B], schritt: { fahrt: false }, variante: "B" })); expect(dossierGewaehlt(w).map((x) => x.id)).toEqual([B]); expect(dossierGewaehlt(d)).toHaveLength(2); expect([w.schritteAus, w.variante, w.id]).toEqual([["fahrt"], "B", d.id]);
    expect(dossierZurueck(w)).toEqual({ view: "assistent", reiter: "smart", filter: { woche: "2026-12-21", nur: ["offen"] }, scroll: 420, auswahl: [B], schritteAus: ["fahrt"], variante: "B" }); expect(dossierZurueck(dossierOeffnen(P({ zurueck: null })))).toBe(null);
    const neu = dossierOeffnen(P({ planFassung: "p8", zurueck: null }), w); expect(dossierGewaehlt(neu).map((x) => x.id)).toEqual([B]); expect([neu.schritteAus, neu.variante, neu.planFassung, neu.zurueck.view]).toEqual([["fahrt"], "B", "p8", "assistent"]); expect(dossierGewaehlt(dossierOeffnen(P({ dinge: [{ id: A }] }), w))).toHaveLength(1);
    expect(dossierWahl(w, { ding: { [A]: true, "schicht:2026-12-21:9-9": true }, schritt: { fahrt: true }, variante: null })).toMatchObject({ schritteAus: [], variante: null }); expect(dossierGewaehlt(dossierWahl(w, { ding: { [A]: true, "schicht:2026-12-21:9-9": true } }))).toHaveLength(2); expect(dossierGewaehlt(dossierWahl(w, { alle: true }))).toHaveLength(2);
  });
  it("die Knöpfe : das gemeinsame Register, nur für das Gewählte ; nichts gewählt oder nur eine Probe : keine", () => {
    const d = dossierOeffnen(P()), l = dossierLoesen(dossierWahl(d, { nur: [A] })); expect(l).toEqual({ ursache: "person", dinge: [{ id: A, name: "Testdorf BÜ", tag: "2026-12-26" }] }); expect(knoepfeFuer(l.ursache, l.dinge, { drole: "einsatzleiter" }).knoepfe.length).toBeGreaterThan(0);
    expect(dossierLoesen(dossierWahl(d, { nur: [] }))).toBe(null); for (const modus of ["simulation", "vorschau", "verlauf"]) expect(dossierLoesen(dossierWahl(d, { modus }))).toBe(null);
  });
  it("prüfen : gleich, geändert, weg ; nicht gelesen ist nie « gleich »", () => {
    const d = dossierOeffnen(P()), offen = P().dinge; for (const x of [null, undefined, {}, { planFassung: "" }]) expect(dossierPruefen(d, x)).toBe(null);
    expect([dossierPruefen(d, { planFassung: "p7" }), dossierPruefen(d, { planFassung: "p8" }), dossierPruefen(d, { planFassung: "p7", dinge: offen }), dossierPruefen(d, { planFassung: "p8", dinge: offen })]).toEqual(["gleich", "geaendert", "gleich", "geaendert"]);
    expect(dossierPruefen(d, { dinge: [offen[0]] })).toBe("geaendert"); expect(dossierPruefen(d, { dinge: [offen[0], { ...offen[1], bis: "18:00" }] })).toBe("geaendert"); expect(dossierPruefen(d, { dinge: [] })).toBe("weg"); expect(dossierPruefen(dossierWahl(d, { nur: [A] }), { dinge: [offen[1]] })).toBe("weg"); expect(dossierPruefen(dossierWahl(d, { nur: [A] }), { dinge: [offen[0]] })).toBe("gleich");
  });
  it("der Beweis : erst wenn ALLES nachgelesen ist, heißt es geprüft ; eine misslungene Lesung ist kein Erfolg ; ein Problem, das zurückkommt, öffnet wieder", () => {
    const b = (ding, stand, am = "2026-12-25T13:05:00Z") => ({ ding, stand, am, quelle: "Wochenplan" }), d = dossierOeffnen(P()); expect(dossierStand(d)).toBe("offen"); const e = dossierBeweis(d, [b(A, "eingetragen"), b(B, "gesendet")]); expect(dossierStand(e)).toBe("unterwegs"); expect(dossierStand(dossierBeweis(e, [b(A, "geprueft")]))).toBe("unterwegs");
    const g = dossierBeweis(e, [b(A, "geprueft"), b(B, "geprueft")]); expect(dossierStand(g)).toBe("geprueft"); expect(dossierStand(dossierBeweis(g, [b(B, "nicht_gelesen")]))).toBe("unbekannt"); expect(dossierBeweis(d, [b(A, "erledigt"), b("", "geprueft"), { ding: A, stand: "geprueft" }]).beweis).toEqual([]); expect(BEWEIS_STAND).not.toContain("erledigt"); expect(dossierStand(null)).toBe("offen");
  });
});

describe("das Dossier in der Hand", () => {
  const EL = { drole: "einsatzleiter", id: "k1" }, FACH = new Map(); let voll = false;
  beforeEach(() => { FACH.clear(); voll = false; vi.stubGlobal("sessionStorage", { getItem: (k) => FACH.get(k) ?? null, setItem: (k, v) => { if (voll) throw new Error("QuotaExceededError"); FACH.set(k, v); }, removeItem: (k) => FACH.delete(k) }); dossierMerken(null, EL); });
  it("gemerkt, gelesen, vergessen ; der Name des Fachs sagt nichts ; wer zuhört, erfährt es", () => {
    let n = 0; const aus = dossierAbonnieren(() => { n += 1; }), d = dossierMerken(P(), EL); expect(dossierLesen(EL)).toEqual(d); expect([...FACH.keys()]).toEqual([DOSSIER_FACH]); expect(n).toBe(1); dossierMerken(null, EL); expect(dossierLesen(EL)).toBe(null); expect(FACH.size).toBe(0); expect(n).toBe(2); aus(); dossierMerken(P(), EL); expect(n).toBe(2);
  });
  it("die Stadt hat gewählt (dieselbe Ablage) : die App liest ihre Wahl", () => { dossierMerken(P(), EL); const s = JSON.parse(FACH.get(DOSSIER_FACH)); s.d = dossierWahl(s.d, { nur: [B] }); FACH.set(DOSSIER_FACH, JSON.stringify(s)); expect(dossierGewaehlt(dossierLesen(EL)).map((x) => x.id)).toEqual([B]); });
  it("anderes Profil (auch mit dem Recht : seine Knöpfe sind andere), andere Person, abgemeldet, kaputt : nichts", () => {
    const lohn = { art: "lohn", dinge: ["lohnperson:m1"] }; expect(dossierMerken(lohn, { drole: "lohn", id: "k2" })).not.toBe(null); expect(dossierLesen({ drole: "fuhrpark", id: "k2" })).toBe(null); expect(FACH.size).toBe(0); expect(dossierMerken(lohn, EL)).toBe(null); expect(FACH.size).toBe(0);
    dossierMerken(P(), EL); expect(dossierLesen({ drole: "chefin", id: "k1" })).toBe(null); expect(FACH.size).toBe(0); dossierMerken(P(), EL); expect(dossierLesen(EL)).not.toBe(null); expect(dossierLesen(null)).toBe(null); expect(dossierLesen({ drole: "einsatzleiter", id: "k9" })).toBe(null); expect(FACH.size).toBe(0); FACH.set(DOSSIER_FACH, "{kaputt"); expect(dossierLesen(EL)).toBe(null);
    for (const [d, w] of [["lohn", "einsatzleiter"], ["lohn", "teamleiter"], ["defizit", "fuhrpark"], ["nachweis", "material"]]) expect([d, w, dossierDarf(dossierOeffnen({ art: d, dinge: ["x:1"] }), { drole: w })]).toEqual([d, w, false]);
  });
  it("was in ihrer eigenen Liste steht, geht auch auf (eine Aufgabe, ein Schritt im Ablauf) ; auch neu geladen ; nur ihr, nur diese Sache", () => {
    const T = { art: "todo", titel: "Ersatz stellen", dinge: [{ id: "aufgabe:t1", name: "Ersatz stellen" }] }, M = { drole: "material", id: "k7" }; expect(dossierMerken(T, M)).toBe(null);
    dossierGelistet("todo", T.dinge, M); expect(dossierDarf(T, M)).toBe(true); expect(dossierDarf({ ...T, dinge: ["aufgabe:t2"] }, M)).toBe(false); expect(dossierDarf(T, { drole: "kraftstoff", id: "k7" })).toBe(false); expect(dossierDarf(T, { ...M, id: "k8" })).toBe(false);
    dossierMerken(T, M); const fach = FACH.get(DOSSIER_FACH); dossierGelistet("todo", ["aufgabe:x"], { drole: "qm", id: "k9" }); expect(dossierDarf(T, M)).toBe(false); expect(dossierLesen(M).titel).toBe("Ersatz stellen");   // die Liste ist noch nicht wieder da : das Fach genügt
    expect(dossierLesen({ drole: "kraftstoff", id: "k7" })).toBe(null); expect(FACH.size).toBe(0); FACH.set(DOSSIER_FACH, fach); expect(dossierLesen({ ...M, id: "k8" })).toBe(null);
  });
  it("Lohn und Abwesenheiten : nie über die Liste, nur mit ihrer Ansicht", () => {
    const M = { drole: "material", id: "k7" }; for (const [art, id] of [["lohn", "lohnperson:m1"], ["stunden", "x:1"], ["abwesend", "abwesenheit:a1"]]) { dossierGelistet(art, [id], M); expect([art, dossierDarf({ art, dinge: [id] }, M)]).toEqual([art, false]); }
  });
  it("Ablage voll : diese Seite behält es, und die Stadt liest kein altes", () => { dossierMerken(P(), EL); voll = true; const d = dossierMerken(P({ titel: "neu" }), EL); expect(dossierLesen(EL)).toEqual(d); expect(FACH.size).toBe(0); });
});

describe("ein anderes Profil, eine andere Person am selben Gerät", () => {
  const fach = new Map(); beforeEach(() => { fach.clear(); vi.stubGlobal("sessionStorage", { getItem: (k) => fach.get(k) ?? null, setItem: (k, v) => fach.set(k, String(v)), removeItem: (k) => fach.delete(k) }); });
  it("beim Anmelden geputzt, ohne dass jemand Smart öffnet : ohne Recht oder eine andere Person ist es weg ; dieselbe mit Recht behält es ; die Adresse steht nie darin", async () => {
    const A1 = { drole: "chefin", email: "a@example.org" }, legen = () => dossierMerken(P(), A1); legen(); expect(fach.has(DOSSIER_FACH)).toBe(true); expect(fach.get(DOSSIER_FACH)).not.toContain("example");
    expect(await dossierPutzen({ drole: "chefin", email: "A@example.org " })).toBe(false); expect(fach.has(DOSSIER_FACH)).toBe(true); expect(await dossierPutzen(null)).toBe(false); expect(fach.has(DOSSIER_FACH)).toBe(true);
    expect(await dossierPutzen({ drole: "kraftstoff", email: "a@example.org" })).toBe(true); expect(fach.size).toBe(0); legen(); expect(await dossierPutzen({ drole: "chefin", email: "b@example.org" })).toBe(true); expect(fach.size).toBe(0); expect(await dossierPutzen(A1)).toBe(false);
  });
});
