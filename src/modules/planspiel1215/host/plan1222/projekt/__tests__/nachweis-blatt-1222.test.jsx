// ============================================================
//  C2-KONZEPT-RECHTE, audit du Chef AU-6.2 et AU-6.22 (22.12.2026) — le justificatif horodaté, le même des deux côtés. Semaine INVENTÉE de
//  _wennEinsWelt.js (KW 51 : trois SI, tous libres le samedi ; véhicules F1 et F2), valeurs à la main.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as M from "../../../wennEinsModell1222.js";
import { gesamtPruefen } from "../../../../../v2/szenario/gesamt.js";
import { weltStand, H, LESER, leserMit, P } from "../../../__tests__/_wennEinsWelt.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { blaetterAus, blattAus, blattText, blattGueltig, planKennung, nachpruefen } from "../nachweisBlatt1222.js";
import { nachweiseAus, anDisposition, meldungAus, nachweisAblehnen } from "../auftragNachweis1222.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import NachweisBlatt from "../NachweisBlatt.jsx";
import { MachbarkeitOrt } from "../MachbarkeitOrt.jsx";
import * as pied from "../../../pied1221/machbarkeit.js";

beforeAll(() => schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" }))); afterAll(() => schalterLeserSetzen(null));
const JETZT = berlinMinuten(H, "10:00"), SA = "2026-12-19";
const basis = (st = weltStand(), leser = LESER, profil = "chefin") => M.basisLesen(st, { heute: H, jetzt: JETZT, profil, leser });
const auftrag = (nr, posten, fahrzeug = false) => M.ereignis("auftrag", `${nr}`, { tag: SA, uhr: { von: "06:00", bis: "14:00" }, posten, fahrzeug });
const si = (n) => [{ funktion: "100", anzahl: n }];
const rechnen = async (w) => gesamtPruefen(w);
const blatt = (E, b = basis(), e = E[0]) => blattAus(b, E, M.durchspielen(b, E), e, { um: JETZT, rolle: "chefin" });
const NAMEN = /Bernd|Cem|Detlef|Anna|Britta|Carla|Nord|Süd|Ost|West|€/;

describe("① AU-6.2 : faisable seul, refusé ensemble", () => {
  const z = (E) => { const b = basis(), r = M.durchspielen(b, E); return E.filter((e) => e.art === "auftrag").map((e) => r.zeilen.find((x) => x.auftrag === e.id).nachher); };
  it("deux Aufträge le même samedi, 2 SI chacun, 3 SI libres : chacun seul oui, les deux non", () => {
    const a = auftrag("a", si(2)), c = auftrag("c", si(2));
    expect(z([a])).not.toContain("nicht_moeglich"); expect(z([c])).not.toContain("nicht_moeglich"); expect(z([a, c]).filter((x) => x === "nicht_moeglich")).toHaveLength(1);
  });
  it("la même voiture : F2 en panne, il reste F1 ; chacun seul oui, les deux non", () => {
    const weg = M.ereignis("fahrzeug", "F2"), a = auftrag("a", si(1), true), c = auftrag("c", si(1), true);
    expect(z([weg, a])).not.toContain("nicht_moeglich"); expect(z([weg, a, c]).filter((x) => x === "nicht_moeglich")).toHaveLength(1);
  });
});

describe("② AU-6.22 : tout ce que le justificatif doit porter", () => {
  const n = () => blatt([auftrag("a", si(2)), M.ereignis("person", P.SI1)]);
  it("périmètre, version, contraintes vérifiées et non vérifiées, hypothèses, confirmations, durée, responsable", () => {
    const b = basis(), t = Object.fromEntries(blattText(b, n()).teile);
    expect(t.Umfang[0]).toBe("Woche Mo 14.12.2026 – So 20.12.2026, ab Di 15.12.2026, 10:00 Uhr: 4 Schichten auf 4 Baustellen, zusammen gerechnet.");
    expect(t.Version[0]).toMatch(/^Geprüft am Di 15\.12\.2026, 10:00 Uhr\. Kennung des Plans: [0-9A-Z]{4}-[0-9A-Z]{4}\.$/);
    expect(t.Geprüft).toHaveLength(4);
    expect(t["Nicht geprüft"]).toEqual(expect.arrayContaining(["Fahrzeug, Fahrer mit Führerschein, Plätze: kein Fahrzeug angefragt. Bitte klären.", "Unterkunft: keine Unterkunft angefragt. Bitte klären.", "Material: kein Material angefragt. Bitte klären."]));
    expect(t.Annahmen).toEqual(["Bernd SI-1 fällt aus", "Wer im Plan frei ist, gilt als frei."]);
    expect(t["Es fehlt noch"].filter((x) => x.startsWith("Zusage von"))).toHaveLength(2);
    expect(t.Gültig[0]).toContain("Sa 19.12.2026, 06:00 Uhr"); expect(t.Verantwortlich[0]).toBe("Einsatzleitung. Durchgespielt von: Geschäftsführung.");
  });
  it("avec véhicule demandé : le véhicule passe dans « Geprüft »", () => { const t = Object.fromEntries(blattText(basis(), blatt([auftrag("a", si(1), true)])).teile); expect(t.Geprüft).toHaveLength(5); expect(t["Nicht geprüft"].join()).not.toContain("Fahrzeug"); });
  it("l'enregistrement ne porte que des ids : aucun nom, aucune Baustelle, aucun montant", () => { expect(JSON.stringify(n())).not.toMatch(NAMEN); });
  it("la version : même plan, même empreinte ; une affectation de plus, une autre", () => {
    expect(planKennung(basis())).toBe(planKennung(basis())); const st = weltStand(); st.week.blocks[0].pers.pop(); st.weeks = [st.week]; expect(planKennung(basis(st))).not.toBe(planKennung(basis()));
  });
});

describe("③ la Disposition retrouve exactement les mêmes lignes", () => {
  it("à travers la Mitteilung (JSON) : le même affichage à l'octet", async () => {
    const E = [auftrag("a", si(2)), M.ereignis("person", P.SI1)], b = basis(), r = M.durchspielen(b, E), n = blatt(E, b), senden = vi.fn(async () => {});
    expect((await anDisposition(nachweiseAus(E, r, JETZT * 60000)[0], { senden, blatt: n })).ok).toBe(true);
    const m = JSON.parse(JSON.stringify(senden.mock.calls[0][0])); expect(m.ziel.view).toBe("mein_zwilling"); expect(JSON.stringify(m)).not.toMatch(NAMEN);
    const da = blaetterAus([m, { ziel: { view: "x" } }, null, { ziel: { nachweis: { form: 9 } } }]); expect(da).toHaveLength(1);
    const bei = basis(weltStand(), LESER, "einsatzleiter"), html = (x, y) => renderToStaticMarkup(<NachweisBlatt b={x} n={y} />);
    expect(html(bei, da[0].n)).toBe(html(basis(weltStand(), LESER, "einsatzleiter"), n)); expect(html(bei, da[0].n)).toContain("data-nachweis-zeile");
    expect(blattText(bei, da[0].n).zeilen.length).toBe(n.zeilen.length);
  });
  it("les droits sont ceux de qui lit : une Baustelle cachée ne se nomme pas", () => {
    const E = [auftrag("a", si(1)), M.ereignis("person", P.SI1)], n = blatt(E), b = basis(); b.sichtbar = (o) => o !== "Nord";
    const t = JSON.stringify(blattText(b, n)); expect(t).not.toContain("Nord"); expect(t).toContain("Baustelle ohne Berechtigung");
  });
  it("sans l'enregistrement : la Mitteilung d'hier, sans champ de plus", () => { const E = [auftrag("a", si(1))], b = basis(); expect(meldungAus(nachweiseAus(E, M.durchspielen(b, E), JETZT * 60000)[0]).ziel).toEqual({ view: "mein_zwilling" }); });
});

describe("④ rejouer avec le plan d'aujourd'hui", () => {
  it("rien n'a bougé : pareil ; deux SI de moins : autre résultat, dit", async () => {
    const E = [auftrag("a", si(2))], n = blatt(E);
    expect(await nachpruefen(basis(), n, rechnen, { um: JETZT + 60 })).toMatchObject({ gleich: true, anders: 0 });
    const st = weltStand(); for (const p of [P.SI1, P.SI2]) st.verf[p][SA] = "nein";
    const r = await nachpruefen(basis(st), n, rechnen, { um: JETZT + 60 }); expect(r.gleich).toBe(false); expect(r.anders).toBeGreaterThan(0);
  });
  it("autre semaine ou début passé : non rejouable", async () => {
    const n = blatt([auftrag("a", si(1))]); expect(await nachpruefen(basis(), { ...n, woche: "2026-12-07" }, rechnen, { um: JETZT })).toBe(null);
    const spaet = M.basisLesen(weltStand(), { heute: SA, jetzt: berlinMinuten(SA, "07:00"), profil: "chefin", leser: LESER }); expect(await nachpruefen(spaet, n, rechnen, { um: JETZT })).toBe(null);
  });
});

describe("⑤ le bâtiment Einsatzleiter", () => {
  const n = () => ({ m: "m1", n: blatt([auftrag("a", si(2))]), nein: null });
  const html = (p) => renderToStaticMarkup(<MachbarkeitOrt heute={H} profil="einsatzleiter" stand={weltStand()} leser={LESER} jetztMin={JETZT + 5} darf {...p} />);
  it("clé AUS : pas de pied ; AN : ce bâtiment seulement", () => { expect(pied.an(() => false)).toBe(false); expect(pied.an((k) => k === "planspiel:wenn_neues_projekt_1222")).toBe(true); expect(pied.passt("prof.einsatzleiter")).toBeTruthy(); expect(pied.passt("prof.master")).toBe(null); });
  it("vide : dit où en faire un ; plan inchangé ; plan changé ; droit plan fermé", () => {
    expect(html({ start: [] })).toContain("Kein Nachweis abgegeben"); expect(html({ start: [n()] })).toContain("Gilt noch: Der Plan ist seit Di 15.12.2026, 10:00 Uhr unverändert.");
    expect(html({ start: [{ ...n(), n: { ...n().n, kennung: "ALT0-ALT0" } }] })).toContain("Bitte neu prüfen"); expect(html({ start: [n()], leser: leserMit(["plan"]) })).toContain("nicht gelesen");
    expect(html({ start: [n()], jetztMin: berlinMinuten(SA, "06:00") })).toContain("Abgelaufen");
    for (const h of [html({ start: [n()] })]) { expect(h).not.toMatch(/<select|data-geste|\d{4}-\d{2}-\d{2}/); }
  });
  it("une forme inconnue n'est jamais montrée à moitié", () => { expect(blattGueltig(null)).toBe(false); expect(blattGueltig({ form: 1 })).toBe(false); expect(blattGueltig(n().n)).toBe(true); });
});

describe("⑥ AU-8.3 : refuser garde la raison, rien d'autre ; convertir est un geste à part", () => {
  const x = () => { const E = [auftrag("a", si(1))]; return { m: "m1", n: blatt(E) }; }, wer = { art: "dispo", drole: "einsatzleiter" };
  it("refus : la raison sur la Mitteilung, une réponse à l'auteur, aucune autre écriture", async () => {
    const repo = { ablehnen: vi.fn(async () => {}), sende: vi.fn(async () => {}) }, { m, n } = x();
    expect(await nachweisAblehnen({ wer, m, n, grund: " Kein Fahrer. " }, { repo })).toEqual({ ok: true, grund: null });
    expect(repo.ablehnen).toHaveBeenCalledExactlyOnceWith(wer, "m1", "Kein Fahrer.");
    expect(repo.sende).toHaveBeenCalledOnce(); expect(repo.sende.mock.calls[0][0]).toMatchObject({ an: "dispo:chefin", titel: "Machbarkeit abgelehnt: Neuer Auftrag Sa 19.12.2026", text: "Grund: Kein Fahrer. Im Plan wurde nichts geändert." });
  });
  it("sans raison : rien n'est écrit ; déjà confirmé dans la Glocke : dit, aucune réponse envoyée", async () => {
    const repo = { ablehnen: vi.fn(async () => { throw new Error("Bereits bestätigt"); }), sende: vi.fn() };
    expect((await nachweisAblehnen({ wer, ...x(), grund: "  " }, { repo })).ok).toBe(false); expect(repo.ablehnen).not.toHaveBeenCalled();
    expect(await nachweisAblehnen({ wer, ...x(), grund: "Nein" }, { repo })).toMatchObject({ ok: false, grund: expect.stringContaining("schon bestätigt") }); expect(repo.sende).not.toHaveBeenCalled();
  });
  it("refusé : la raison se lit, plus aucun geste ; sans le droit Projekte : pas de conversion", () => {
    const h = (p, s) => renderToStaticMarkup(<MachbarkeitOrt heute={H} profil="einsatzleiter" stand={weltStand()} leser={LESER} jetztMin={JETZT + 5} start={[{ ...x(), nein: null, ...s }]} {...p} />);
    expect(h({ darf: true })).toContain("data-machbarkeit-projekt"); expect(h({ darf: false })).not.toContain("data-machbarkeit-projekt");
    const nein = h({ darf: true }, { nein: "Kein Fahrer." }); expect(nein).toContain("Abgelehnt. Grund: Kein Fahrer."); expect(nein).not.toMatch(/data-machbarkeit-(projekt|ablehnen|pruefen)/);
  });
});

describe("⑦ plusieurs jours, une Baustelle existante, les hypothèses de l'auteur (h94)", () => {
  const FR = "2026-12-18", mehr = (o = {}) => M.ereignis("auftrag", `Nord|${FR}+${SA}|x`, { tag: FR, tage: [FR, SA], ort: "Nord", uhr: { von: "06:00", bis: "14:00" }, posten: si(2), fahrzeug: false, ...o });
  it("chaque jour a sa ligne ; le résultat est celui du jour le plus difficile ; Umfang, titre et heures couvrent tout", () => {
    const b = basis(), E = [mehr()], r = M.durchspielen(b, E), n = blatt(E, b), k = nachweiseAus(E, r, JETZT * 60000)[0], Z = r.zeilen.filter((x) => x.auftrag);
    expect(Z).toHaveLength(2); expect(n.zeilen.filter((x) => x.auftrag)).toHaveLength(2); expect(n.auftrag.tage).toEqual([FR, SA]); expect(k.gebraucht).toBe(4); expect(k.stunden).toMatch(/^3[02]|^2[89]/);
    expect(M.RANG[k.ergebnis]).toBe(Math.max(...Z.map((x) => M.RANG[x.nachher]))); expect(k.tag).toBe("Fr 18.12.2026, Sa 19.12.2026"); expect(blattText(b, n).titel).toMatch(/^Fr 18\.12\.2026, Sa 19\.12\.2026, .* · Nord$/);
    expect(n.beginn).toBe(berlinMinuten(FR, "06:00"));
  });
  it("aucun nom ne voyage, même celui de la Baustelle choisie ou tombée ; le lecteur le retrouve dans son plan, ou « ohne Berechtigung »", async () => {
    const E = [mehr(), M.ereignis("baustelle", "Süd")], b = basis(), n = JSON.parse(JSON.stringify(blatt(E, b))), m = meldungAus(nachweiseAus(E, M.durchspielen(b, E), JETZT * 60000)[0], n);
    expect(JSON.stringify(m)).not.toMatch(NAMEN); const t = JSON.stringify(blattText(b, n)); expect(t).toContain("Neuer Auftrag · Nord"); expect(t).toContain("Süd fällt weg");
    const zu = basis(); zu.sichtbar = (o) => o !== "Nord"; expect(JSON.stringify(blattText(zu, n))).not.toContain("Nord");
    expect(await nachpruefen(b, n, rechnen, { um: JETZT })).toMatchObject({ gleich: true, anders: 0 });
  });
  it("sans Pause ou avec partage : la Disposition compte comme l'auteur", async () => {
    const lesen = (o) => M.basisLesen(weltStand(), { heute: H, jetzt: JETZT, profil: "chefin", leser: LESER, ...o }), E = [auftrag("a", si(1))], b = lesen({ netto: true }), n = blatt(E, b);
    expect(n.netto).toBe(true); expect((await nachpruefen(b, n, rechnen, { um: JETZT })).gleich).toBe(true); expect((await nachpruefen(lesen({ netto: false }), n, rechnen, { um: JETZT })).gleich).toBe(false);
    expect(JSON.stringify(blattText(b, n))).toContain("ohne Pause gezählt");
  });
  it("la base range les champs autrement (jsonb) : le même contenu reste « dasselbe »", async () => {
    const um = (v) => (Array.isArray(v) ? v.map(um) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort((x, y) => x.length - y.length || (x < y ? -1 : 1)).map((k) => [k, um(v[k])])) : v);
    const b = basis(), n = um(JSON.parse(JSON.stringify(blatt([auftrag("a", si(1)), auftrag("c", si(1))], b)))); expect(await nachpruefen(b, n, rechnen, { um: JETZT })).toMatchObject({ gleich: true, anders: 0 });
  });
});
