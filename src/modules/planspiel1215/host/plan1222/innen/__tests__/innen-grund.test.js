// C2-PLAN-QUELLEN 1222 — fix:planspiel_innen_grund_1222 : les lectures d'un intérieur tiennent, une source absente dit pourquoi.
// Données inventées ; aucune base, aucun réseau.
import { afterEach, describe, expect, it } from "vitest";
import { INNEN_GRUND_SCHALTER, INNEN_QUELLEN, OHNE_QUELLE, _innenGrundBanc, innenBereiche, innenGrundDazu, innenHalten, keyMotiv, leerKurz } from "../grund.js";
import { liveSatz } from "../live.js";
import { QUELLE_WORT } from "../../../../lesen/innen/quelleWort.js";
import { leerText } from "../../../../lesen/innen/ansicht/univers/universModell.js";

const AN = (k) => k === INNEN_GRUND_SCHALTER, AUS = () => false;
const RECHTE = ["berichte", "stamm", "ln", "fzliste", "unterkunft", "fuel", "antr", "msgs", "plan", "fahrgemeinschaft"];
const ng = (id) => ({ id, text: `${QUELLE_WORT[id]}: nicht gelesen.` });
let fehler = {}, uhr = 0;
const banc = (p = {}) => { fehler = {}; uhr = Date.parse("2026-12-22T09:00:00Z"); _innenGrundBanc({ konto: () => "k1", stadt: () => [], jetzt: () => new Date(uhr).toISOString(), warten: async () => {}, fehler: (ks) => ks.map((k) => fehler[k]).find(Boolean) || null, ...p }); };
const o = (x = {}) => ({ an: AN, rechte: RECHTE, profil: "chefin", heute: "2026-12-22", basis: { weeks: [] }, ...x });
afterEach(() => _innenGrundBanc(null));

describe("fix:planspiel_innen_grund_1222", () => {
  it("AUS : la chaîne et le modèle d'hier, mêmes objets", async () => {
    banc();
    const q = { unterkuenfte: [] }, m = { nichtGelesen: [ng("ln")] };
    expect(await innenHalten("unterkunft", async () => q, o({ an: AUS }))).toBe(q);
    expect(innenGrundDazu("unterkunft", m, q, { an: AUS })).toBe(m);
    expect(leerKurz(m, ["ln"])).toBeNull();
  });
  it("une clé tombée n'est plus une liste vide : relue une fois, puis « nicht gelesen » avec le motif", async () => {
    banc(); fehler["state:unterkunft"] = { status: 500 };
    let n = 0;
    const q = await innenHalten("unterkunft", async () => { n += 1; return { unterkuenfte: [] }; }, o());
    expect(n).toBe(2); expect("unterkuenfte" in q).toBe(false);
    const m = innenGrundDazu("unterkunft", { nichtGelesen: [ng("unterkuenfte")], stand: { quellen: { unterkuenfte: "nicht gelesen" } } }, q, { an: AN });
    expect(m.nichtGelesen[0].text).toBe("Unterkünfte: nicht gelesen. Die Abfrage ist fehlgeschlagen.");
    expect(leerText(m, "unterkunft")).toBe("Nicht gelesen.");
  });
  it("la dernière valeur bonne reste, avec son heure ; jamais pour un autre profil", async () => {
    banc();
    await innenHalten("unterkunft", async () => ({ unterkuenfte: [{ id: "u1" }] }), o());
    uhr += 3600e3; fehler["state:unterkunft"] = { status: 503 };
    const q = await innenHalten("unterkunft", async () => ({ unterkuenfte: [] }), o());
    expect(q.unterkuenfte).toEqual([{ id: "u1" }]); expect(q.quellenAm.unterkuenfte).toBe("2026-12-22T09:00:00.000Z");
    expect(innenGrundDazu("unterkunft", { nichtGelesen: [] }, q, { an: AN }).quellenTexte).toEqual(["Unterkünfte: Stand von 10:00 Uhr. Neu lesen ging gerade nicht."]);
    const p = await innenHalten("unterkunft", async () => ({ unterkuenfte: [] }), o({ profil: "verwaltung" }));
    expect("unterkuenfte" in p).toBe(false);
  });
  it("sans compte connu, ou quand le serveur répond « rien » sans motif (droit peut-être retiré) : rien n'est gardé", async () => {
    banc({ konto: () => null });
    await innenHalten("unterkunft", async () => ({ unterkuenfte: [{ id: "u1" }] }), o());
    fehler["state:unterkunft"] = { status: 503 };
    expect("unterkuenfte" in await innenHalten("unterkunft", async () => ({ unterkuenfte: [] }), o())).toBe(false);
    banc();
    await innenHalten("kommunikation", async () => ({ nachrichten: [{ id: "n1" }], faeden: [] }), o());
    const q = await innenHalten("kommunikation", async () => ({}), o());
    expect("nachrichten" in q).toBe(false); expect(q.quellenGrund.nachrichten).toEqual({ zustand: "nicht_gelesen", grund: "antwort", gelesenAm: null });
  });
  it("refus : « kein Recht », valeur gardée oubliée, aucun nouvel essai", async () => {
    banc(); let n = 0;
    await innenHalten("unterkunft", async () => ({ unterkuenfte: [{ id: "u1" }] }), o());
    fehler["state:unterkunft"] = { status: 403 };
    const q = await innenHalten("unterkunft", async () => { n += 1; return { unterkuenfte: [] }; }, o());
    expect(n).toBe(1); expect("unterkuenfte" in q).toBe(false); expect(q.quellenGrund.unterkuenfte.zustand).toBe("kein_recht");
    const b = await innenHalten("baustelle", async () => ({ ln: [], fahrzeuge: [], unterkunft: [] }), o({ rechte: ["fzliste"] }));
    expect(b.ln).toEqual([]);   // le droit reste jugé par la lecture ; ici seulement le mot
    expect(b.quellenGrund.ln.zustand).toBe("kein_recht"); expect(b.quellenGrund.tagesberichte.zustand).toBe("kein_recht"); expect(b.quellenGrund.fahrzeuge).toBeUndefined();
    const m = innenGrundDazu("baustelle", { nichtGelesen: [ng("ln")] }, b, { an: AN });
    expect(m.nichtGelesen[0].text).toBe("Leistungsnachweise: kein Recht für dein Profil.");
  });
  it("lue et vide : « Noch nichts erfasst. » ; une partie seulement : dit", () => {
    const st = { schichten: "gelesen", unterkunft: "gelesen", tagesberichte: "gelesen", ln: "gelesen" };
    expect(leerText({ quellenGrund: {}, nichtGelesen: [], stand: { quellen: st } }, "baustelle")).toBe("Noch nichts erfasst.");
    const x = { quellenGrund: { tagesberichte: { zustand: "nicht_gelesen" } }, nichtGelesen: [ng("tagesberichte")], stand: { quellen: { ...st, tagesberichte: "nicht gelesen" } } };
    expect(leerText(x, "baustelle")).toBe("Nicht alles gelesen.");
    expect(leerText({ ...x, quellenGrund: { tagesberichte: { zustand: "kein_recht" } } }, "baustelle")).toBe("Noch nichts erfasst.");
  });
  it("aucune source dans l'app : dite, avec sa réparation ; refus muet du serveur : pas affirmé", async () => {
    banc();
    const q = await innenHalten("qm", async () => ({ nichtkonformitaeten: [], auditmappen: [], schulungen: [] }), o({ rechte: ["auditmappe", "schulungen"] }));
    const m = innenGrundDazu("qm", { nichtGelesen: [ng("einweisungen"), ng("unfaelle")] }, q, { an: AN });
    expect(m.nichtGelesen.map((x) => x.text)).toEqual(["Einweisungen: noch nicht in der App. Dafür gibt es noch keine eigene Liste.", "Unfälle: nicht gelesen. Keine Antwort, oder dein Profil darf diese Daten nicht lesen."]);
    for (const v of Object.values(OHNE_QUELLE)) expect(v.reparatur.length).toBeGreaterThan(20);
  });
  it("I.5 (23.12) : le modèle 1222 lit les Einweisungen dans le Wochenplan ; s'il manque, c'est lui qui est dit, avec son motif", async () => {
    banc({ stadt: () => [{ quelle: "leitstand", zustand: "nicht_gelesen", grund: "offline" }] });
    const an = (k) => AN(k) || k === "planspiel:innen_modell_1222", q = await innenHalten("qm", async () => ({}), o({ an }));
    expect(innenGrundDazu("qm", { nichtGelesen: [ng("einweisungen")] }, q, { an }).nichtGelesen[0].text).toBe("Einweisungen: nicht gelesen. Keine Verbindung.");
  });
  it("JUMEAU-1 (24.12) : modèle 1222 et Wochenplan lu : les Einweisungen sont lues, plus de « nicht gelesen » ; sans Wochenplan, la phrase reste", async () => {
    banc();
    const an = (k) => AN(k) || k === "planspiel:innen_modell_1222", q = await innenHalten("qm", async () => ({}), o({ an }));
    const mit = innenGrundDazu("qm", { nichtGelesen: [ng("einweisungen"), ng("unfaelle")] }, { ...q, weeks: [] }, { an });
    expect(mit.nichtGelesen.map((x) => x.id)).toEqual(["unfaelle"]); expect(mit.quellenGrund.einweisungen).toBeUndefined(); expect(mit.quellenTexte.join(" ")).not.toMatch(/Einweisungen/);
    expect(innenGrundDazu("qm", { nichtGelesen: [ng("einweisungen")] }, q, { an }).nichtGelesen[0].text).toBe("Einweisungen: nicht gelesen.");
    expect(innenGrundDazu("qm", { nichtGelesen: [ng("einweisungen")] }, { ...q, weeks: [] }, { an: AN }).nichtGelesen[0].text).toMatch(/^Einweisungen: noch nicht in der App\./);
  });
  it("un profil : ses écrans arrivent (la fonction manquait) ; ses domaines pas lus ne sont plus « 0 Einträge »", async () => {
    banc();
    const q = await innenHalten("profil", async () => ({}), o());
    expect(q.ansichtenVon("fuhrpark").length).toBeGreaterThan(0);
    const teil = (z) => ({ domaene: "unterkunft", r: { art: "innen", modell: { quellenGrund: z ? { unterkuenfte: z } : {}, quellenTexte: z ? ["x"] : [], nichtGelesen: z ? [ng("unterkuenfte")] : [], stand: { quellen: { unterkuenfte: z ? "nicht gelesen" : "gelesen" } }, belege1222: [{ id: "w1" }] } } });
    const m = { quellenTexte: [], bild1221: { domaenen: [{ domaene: "unterkunft", zustand: "gelesen", anzahl: 0 }] } };
    expect(innenBereiche(m, [teil({ zustand: "nicht_gelesen" })], { an: AN }).bild1221.domaenen[0].zustand).toBe("nicht gelesen");
    const gut = innenBereiche(m, [teil(null)], { an: AN }); expect(gut.bild1221.domaenen[0].zustand).toBe("gelesen"); expect(gut.belege1222).toEqual([{ id: "w1" }]);
    expect(innenBereiche(m, [teil(null)], { an: AUS })).toBe(m);
  });
  it("trop lente : la ville n'attend pas ; le motif d'une source de la ville est repris", async () => {
    banc({ frist: 20, stadt: () => [{ quelle: "leitstand", zustand: "nicht_gelesen", grund: "offline" }] });
    const q = await innenHalten("unterkunft", () => new Promise(() => {}), o());
    expect(q.weeks).toEqual([]); expect(q.quellenGrund.unterkuenfte.grund).toBe("langsam");
    expect(innenGrundDazu("unterkunft", { nichtGelesen: [ng("schichten")] }, q, { an: AN }).nichtGelesen[0].text).toBe("Schichten: nicht gelesen. Keine Verbindung.");
    expect(innenGrundDazu("unterkunft", { nichtGelesen: [ng("schichten")] }, q, { an: AN }).quellenGrund.schichten.zustand).toBe("nicht_gelesen");
  });
  it("motifs et mots : chaque source a son mot ; une phrase du lecteur reste", () => {
    expect(keyMotiv({ status: 408 }).grund).toBe("langsam"); expect(keyMotiv({ status: 403 }).nochmal).toBe(false);
    for (const p of Object.values(INNEN_QUELLEN)) for (const n of Object.keys(p)) expect(QUELLE_WORT[n], n).toBeTruthy();
    const satz = { id: "kw", text: "Keine Kalenderwoche: das heutige Datum fehlt." };
    expect(innenGrundDazu("baustelle", { nichtGelesen: [satz] }, {}, { an: AN }).nichtGelesen[0]).toBe(satz);
    const v = { verweigert: true }; expect(innenGrundDazu("baustelle", v, {}, { an: AN })).toBe(v);
  });
  it("Zwilling : l'état live déjà lu par la ville est dit ; sans droit ou sans lecture, jamais un 0", async () => {
    banc();
    const netzVerlauf = { vorschlaege: [{ ablauf_id: "x", erstellt_am: "2026-12-10T08:00:00Z" }, { ablauf_id: "lohn_x", erstellt_am: "2026-12-20T08:00:00Z" }],
      vorgaenge: [{ stand: "offen", eroeffnet_am: "2026-12-09T08:00:00Z" }], aktionen: [{ simuliert: true, erledigt_am: "2026-12-21T08:00:00Z" }] };
    const m = { nichtGelesen: [{ id: "live", text: "Live-Zustand: nicht gelesen." }] };
    const q = await innenHalten("zwilling", async () => ({ netzVerlauf }), o());
    const r = innenGrundDazu("zwilling", m, q, { an: AN });
    expect(r.nichtGelesen).toEqual([]);
    expect(r.quellenTexte).toEqual(["Live-Zustand des ganzen Netzes, letzte 28 Tage: 1 Vorschlag, 1 Vorgang (davon 1 offen). Zuletzt am 10.12.2026."]);
    expect(liveSatz({ vorschlaege: [], vorgaenge: [], aktionen: [] })).toBe("Live-Zustand des ganzen Netzes, letzte 28 Tage: nichts gelaufen.");
    expect(liveSatz({ vorgaenge: [] })).toMatch(/Vorschläge und Aktionen: nicht gelesen\.$/);
    expect(liveSatz({ fehler: "x" })).toBeNull(); expect(liveSatz(null)).toBeNull();
    const v = await innenHalten("zwilling", async () => ({ netzVerlauf }), o({ profil: "verwaltung" }));
    expect("netzVerlauf" in v).toBe(false);
    expect(innenGrundDazu("zwilling", m, v, { an: AN }).nichtGelesen[0].text).toBe("Live-Zustand: kein Recht für dein Profil.");
    expect(innenGrundDazu("zwilling", m, {}, { an: AN }).nichtGelesen[0].text).toMatch(/^Live-Zustand: nicht gelesen\./);
  });
});
