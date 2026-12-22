// C2-PS-INNEN-W1 — « contenus d'avant : N, retrouvés : N » : chaque objet, Ablauf, signal et geste de l'intérieur d'aujourd'hui est dans une
// pièce du nouveau. Les deux lecteurs lisent le MÊME monde inventé.
import { describe, it, expect } from "vitest";
import { opt, vertragPruefen, GELESEN, MO, ohne } from "./_welt.js";
import { modell as baustelle } from "../baustelle.js";
import { modell as baustellen } from "../baustellen.js";
import { modell as berichte } from "../berichte.js";
import { modell as mitarbeiter } from "../mitarbeiter.js";
import { modell as projekte } from "../projekte.js";
import { modell as sakra } from "../sakra.js";
import { modell as wochenplan } from "../wochenplan.js";
import { schichtenAusWeeks } from "../../../_schichten.js";
import { lesenInnenBaustelle } from "../../../baustelle.js";
import { lesenInnenBerichte } from "../../../berichte.js";
import { lesenInnenMitarbeiter } from "../../../mitarbeiter.js";
import { lesenInnenProjekte } from "../../../projekte.js";
import { lesenInnenWochenplan } from "../../../wochenplan.js";

const kette = (id, kontext, name, schritt) => ({ kette: { id, kontext: { ...kontext, folge: { modell: { id: "d1_app_material_planen", name } } } }, lage: [{ stand: "erledigt" }, { stand: "offen", titel: schritt, aufgabe: { deadline: "2026-12-17" } }] });
const Q = { ...GELESEN, baustellen: GELESEN.baustellen.map((b) => (b.id === "nord" ? { ...b, adresse: "Musterweg 1" } : b)),
  schichten: schichtenAusWeeks(GELESEN.weeks, { sperren: GELESEN.sperren, baustellen: GELESEN.baustellen, mitarbeiter: GELESEN.mitarbeiter }),
  material: [{ baustelle: "nord", datum: "2026-12-17", kasten: 0, text: "Warnleuchte", menge: 12, einheit: "Stück" }],
  ln: [{ baustelle: "nord", ma: "m1", datum: "2026-12-14", status: "eingereicht" }],
  signale: [{ id: "x1", name: "Schicht unbestätigt", datum: "2026-12-16", baustelle: "nord", code: "schicht_unbestaetigt" }],
  dossiers: { ketten: [kette("k1", { baustelle: "nord" }, "Material planen", "Material bestellen"), kette("k2", { ma: "m1" }, "Material ausgeben", "Übergabe bestätigen")] },
  nachtraege: [...GELESEN.nachtraege, { id: "n7", projektId: "p1", nr: "N-007", typ: "frei", status: "abgerechnet", updatedAt: "2026-12-15" }] };
const o = (x = {}) => opt({ gelesen: Q, ...x }), basis = { profil: "chefin", heute: opt().heute, kw: null, rechte: opt().rechte, selbst: null };
const ids = (M) => new Set(M.objekte.map((x) => x.id)), je = (M, k) => M.inhalte.filter((x) => x.art === k);
/** [avant, retrouvés, manquants] */
function zaehlen(alt, neu, objekte) {
  const v = [...objekte, ...(Array.isArray(alt.ablaeufe) ? alt.ablaeufe : []).filter((a) => a.ablaufId && a.schritte).map((a) => [`Ablauf ${a.name}`, je(neu, "ablauf").some((x) => x.id === `ablauf:${a.ablaufId}` && x.schritte.length === a.schritte.length)]),
    ...(Array.isArray(alt.signale) ? alt.signale : []).filter((s) => s.code).map((s) => [`Signal ${s.titel}`, je(neu, "signal").some((x) => x.id === `signal:${s.code}`)]), ...(alt.gesten || []).map((g) => [`Geste ${g.titel}`, je(neu, "geste").some((x) => x.id === `geste:${g.gesteId}`)])];
  return { vorher: v.length, gefunden: v.filter(([, d]) => d).length, fehlt: v.filter(([, d]) => !d).map(([n]) => n) };
}
const voll = (name, z) => { if (process.env.W1_ZAHLEN) process.stdout.write(`${name}: vorher ${z.vorher}, gefunden ${z.gefunden}\n`); expect(z.vorher, name).toBeGreaterThan(0); expect(z.fehlt, name).toEqual([]); };

describe("tout ce que montre l'intérieur d'aujourd'hui est dans une pièce", () => {
  it("Wochenplan", () => {
    const A = lesenInnenWochenplan(Q, basis), N = wochenplan(o()), I = ids(N); vertragPruefen(N);
    voll("wochenplan", zaehlen(A, N, A.objekte.map((x) => [x.id, x.art === "schicht" ? I.has(x.id.replace("schicht:", `schicht:${MO}:`)) : x.art === "kasten" ? N.objekte.some((y) => y.id.startsWith(`schicht:${MO}:${x.id.split(":")[1]}-`)) : x.art === "sperre" ? I.has(x.id.replace(/^sperre:(.*?)-(\d{4}.*)$/, "abwesend:$1:$2")) : N.titel === "Wochenplan KW 51"])));
  });
  it("Baustellen, et une Baustelle", () => {
    const A = lesenInnenBaustelle(Q, basis), N = baustellen(o()); vertragPruefen(N); voll("baustellen", zaehlen(A, N, A.objekte.map((x) => [x.id, ids(N).has(x.id)])));
    const a = lesenInnenBaustelle(Q, { ...basis, ziel: "nord" }), n = baustelle(o({ ziel: "nord" })), I = ids(n); vertragPruefen(n);
    const S = a.objekte.schichten, wer = JSON.stringify(n.objekte);
    voll("baustelle", zaehlen(a, n, [["Adresse", n.adresse === a.objekte.adresse], ...S.map((s) => [`Schicht ${s.datum}`, n.objekte.some((x) => x.art === "schicht" && x.name.includes(s.datum.split("-").reverse().join(".")))]), ...S.flatMap((s) => s.mitarbeiter.map((m) => [m.anzeige, wer.includes(m.anzeige)])), ...S.flatMap((s) => s.material.map((m) => [m.name, wer.includes(m.name)])), ...S.flatMap((s) => s.fahrzeuge.map((f) => [f, I.has(`fahrzeug:${f}`)])),
      ...a.objekte.unterkunft.map((u) => [`Bett ${u.von}`, [...I].some((i) => i.startsWith("bett:") && i.endsWith(u.von))]), ...a.objekte.tagesberichte.map((t) => [`Bericht ${t.datum}`, I.has(`tagesbericht:${t.datum}`)]), ...a.objekte.ln.map((l) => [`LN ${l.datum}`, [...I].some((i) => i === `ln:${MO}:0-0`)]), ...a.ketten.map((k) => [k.name, I.has(`vorgang:${k.ketteId}`)]), ...a.signale.map((s) => [s.name, n.objekte.some((x) => x.art === "signal" && x.name === s.name)]), ...a.links.map((l) => [l.titel, wer.includes("ort=%2Fplan%2Fkw51-2026")])]));
  });
  it("Berichte", () => {
    const A = lesenInnenBerichte(Q, basis), N = berichte(o()), I = ids(N); vertragPruefen(N);
    voll("berichte", zaehlen(A, N, A.objekte.map((x) => [x.id, I.has(x.art === "ln" ? x.id.replace("ln:", `ln:${MO}:`) : x.id)])));
  });
  it("Projekte", () => {
    const A = lesenInnenProjekte(Q, basis), N = projekte(o()); vertragPruefen(N);
    voll("projekte", zaehlen(A, N, [...A.objekte.map((x) => [x.id, ids(N).has(x.id)]), ...A.objekte.filter((x) => x.art === "projekt" && x.zustand === "aktiv" && !/gelesen/.test(x.werte.kunde)).map((x) => [x.werte.kunde, JSON.stringify(N).includes(x.werte.kunde)])]));
  });
  it("Mitarbeiter, et une personne", () => {
    const A = lesenInnenMitarbeiter(Q, basis), N = mitarbeiter(o()); vertragPruefen(N);
    voll("mitarbeiter", zaehlen({}, N, [...A.objekte.map((x) => [x.anzeige, ids(N).has(`mitarbeiter:${x.id}`)]), ...A.objekte.flatMap((x) => x.ablaeufe.map((k) => [k.name, ids(N).has(`vorgang:${k.ketteId}`)]))]));
    const a = lesenInnenMitarbeiter(Q, { ...basis, ma: "m1" }).objekte[0], n = mitarbeiter(o({ ma: "m1" })), z = (art) => n.objekte.filter((x) => x.art === art), t = (d) => d.split("-").reverse().join("."); vertragPruefen(n);
    voll("eine Person", zaehlen({}, n, [...a.schichten.map((s) => [s.datum, n.objekte.some((x) => `${x.name} ${x.unter}`.includes(t(s.datum)))]), ...a.antraege.map((x, i) => [x.art, !!z("antrag")[i]]), ...a.kraftstoff.map((x) => [`Tank ${x.datum}`, z("beleg").some((y) => y.name.includes(t(x.datum)))]), ...a.tagesberichte.map((x) => [x.datum, z("dokument").some((y) => y.name.includes(t(x.datum)))]),
      ...a.ln.map((x) => [`LN ${x.datum}`, z("schicht").some((y) => y.unter.includes(t(x.datum)) && y.bedingungen.some((b) => b.id === "nachweis"))]), ...a.unterkunft.map((x) => [x.von, n.objekte.some((y) => y.id.startsWith("bett:"))]), ...a.fahrgemeinschaft.map((x) => [`Fahrt ${x.datum}`, z("fahrzeug").some((y) => y.name.includes(t(x.datum)))]), ...a.austausch.map((x) => [x.profil, z("nachricht").some((y) => y.id === `nachricht:${x.profil}`) || (x.an + x.von === 0 && x.ueber.length > 0)]), ...a.ablaeufe.map((k) => [k.name, ids(n).has(`vorgang:${k.ketteId}`)])]));
  });
});

describe("les portes", () => {
  it("chaque Schicht se tient là où son travail s'arrête", () => {
    const M = wochenplan(o()), r = Object.fromEntries(M.objekte.filter((x) => x.art === "schicht").map((x) => [x.id.replace(`schicht:${MO}:`, ""), x.stufe]));
    expect(r).toEqual({ "0-0": "nachweis", "0-1": "einsatz", "0-2": "bestaetigung", "0-3": "besetzung", "1-3": "besetzung", "2-3": "besetzung", "3-4": "ablage", "3-5": "bereit" });
    expect(M.objekte.find((x) => x.id === `schicht:${MO}:1-3`).tuer).toEqual({ nach: "bestaetigung", name: "Tür zu Bestätigung", grund: "Besetzt: niemand eingeteilt.", wer: "Einsatzleitung" });
  });
  it("un Nachweis refusé retourne à la Prüfung ; le Nachweis de demain attend", () => {
    const M = berichte(o({ kw: "2026-W50" })); expect(M.objekte.find((x) => x.stufe === "korrektur").tuer).toMatchObject({ nach: "pruefung", name: "Tür zu LN-Management" });
    expect(berichte(o()).objekte.find((x) => x.id === `ln:${MO}:3-5`)).toMatchObject({ stufe: "kommt", grund: "Erst nach der Schicht fällig.", gesten: [] });
  });
  it("une pièce dont la source n'est pas lue ne se dit pas vide", () => {
    const M = projekte(opt({ gelesen: ohne("nachtraege") })); expect(M.achse.stufen.find((s) => s.id === "nt_kunde").leer).toMatch(/nicht gelesen/); vertragPruefen(sakra(o()));
  });
  it("sans le droit LN, ses pièces n'existent pas", () => { const M = berichte(o({ rechte: ["berichte"] })); vertragPruefen(M); expect(M.achse.stufen.map((s) => s.id)).toEqual(["tagesberichte", "fertig"]); });
});
