// A5 (23.12.2026) — les sortes décrites pour INFO-STANDARD : chacune existe dans l'app, sans mot vide, et une Schicht qui tombe ne s'annonce pas comme à faire.
import { it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { SORTEN, sorteVon } from "../infoSorten1223.js";
import { reich } from "../infoStandard1223.js";
import { baustelleStorniertNotif, chatNachrichtNotifs, aufgabeZugewiesenNotif, materialBestandNiedrigNotif, mitteilungNotif, anschlagNotif, aufgabeRueckmeldungNotif, materialUebergabeFehlgeschlagenNotif, materialRueckgabePruefungNotif, materialAusgegebenNotif, zielZugewiesenNotif, zielRueckmeldungNotif } from "../ereignisse.js";
import { uhrzeitAenderungNotif } from "../uhrzeitGlocke.js";

import { unfallGlocken, unfallGlockenQ5 } from "../../arbeitsunfall/logic.js";
import { behinderungMeldung } from "../../bautagebuch/logic.js";
import { planOffenNotif } from "../../../lib/bugs947/umbenennenPlanNachziehen.js";
import { nkQmNeuMeldung } from "../../../lib/audit/nichtkonformitaeten.js";
import { mehrleistungGlocke } from "../../projekte/nachtragTerrain.js";

const NOW = new Date("2026-12-23T09:30:00Z"), W = "21.12-27.12.26", ziel = { weekTag: W, block: 0, tag: 3 };
const karte = (n) => Object.fromEntries(reich({ created_at: "2026-12-23T04:12:00Z", id: "x", ...n }, { now: NOW }).karte);
const alle = readdirSync("src", { recursive: true }).map(String).filter((f) => /\.jsx?$/.test(f) && !/__tests__|infoSorten1223|[\\/]demo[\\/]|planspiel1215/.test(f)).map((f) => readFileSync("src/" + f, "utf8")).join("\n");
const server = ["20261224009400_wily_abend_schicht_1224", "20261224013700_dok_ablauf_eine_glocke_1224"].map((f) => readFileSync(`supabase/migrations/${f}.sql`, "utf8")).join("\n");   // MA-1 24.12 : la sorte que seul le serveur envoie
it("chaque sorte décrite est une vraie sorte de l'app", () => { expect(Object.keys(SORTEN).filter((k) => !alle.includes(`"${k}"`) && !server.includes(`'${k}'`))).toEqual([]); });
it("aucun mot vide, aucun point final, aucune phrase au-delà de la ligne", () => {
  for (const [k, so] of Object.entries(SORTEN)) for (const x of [so, so.ma || {}, ...Object.values(so.an || {}), ...(so.je || []).map((z) => z[1])]) for (const f of ["folge", "tun", "woher"]) if (x[f]) {
    expect(x[f], k).not.toMatch(/^(Problem|Hinweis|prüfen|offen|blockiert|Details|Sonstiges)$/i); expect(x[f], k).not.toMatch(/[.!]$/); expect(x[f].length, k).toBeLessThan(75); }
});
it("une Schicht qui tombe : « Du arbeitest nicht », jamais « Bis wann », et rien à faire", () => {
  for (const n of [baustelleStorniertNotif("p1", "Musterbrücke", "Storniert", ziel), { an: "ma:p1", typ: "schicht_entfernt", prioritaet: "kritisch", titel: "Aus Schicht entfernt", text: "Musterbrücke", ziel }]) {
    expect(reich(n, { now: NOW }).zeile).toBe("Du arbeitest nicht: Schicht morgen"); const k = karte(n); expect(k["Bis wann?"]).toBeUndefined(); expect(k["Was tun?"]).toBe("nichts, du musst dort nicht arbeiten"); }
});
it("au bureau et chez la personne, la même sorte dit le geste de chacun", () => {
  expect(sorteVon({ an: "ma:p1", typ: "tankbeleg_mahnung" }).tun).toBe("Tankbeleg einreichen"); expect(sorteVon({ an: "dispo:kraftstoff", typ: "tankbeleg_mahnung" }).tun).toBe("bei der Person nachfragen");
  expect(sorteVon({ an: "ma:p1", typ: "fz_fuehrerschein" }).folge).toMatch(/darfst du/); expect(sorteVon({ an: "dispo:fuhrpark", typ: "fz_fuehrerschein" }).folge).toMatch(/die Person/); expect(sorteVon({ an: "ma:p1", typ: "gibt_es_nicht" })).toEqual({});
});
it("dix cloches des vraies fabriques : le geste et la source partout ; les réponses comptées, 26 avant, 47 après, sur 70", () => {
  const chat = chatNachrichtNotifs({ konvId: "k", baustelle: "Musterbrücke", vonName: "Mara Muster", empfaengerMaIds: ["p1"], msgId: "m2", text: "Hallo" });
  const zehn = [chat[0], mitteilungNotif("p1", { msgId: "m", text: "Hallo" }), anschlagNotif("ma:p1", { id: "s", titel: "Fest" }), uhrzeitAenderungNotif("p1", "Musterbrücke", ziel, { alt: "06:00-14:00", neu: "07:00-15:00" }), baustelleStorniertNotif("p1", "Musterbrücke", "Storniert", ziel),
    aufgabeZugewiesenNotif("material", { titel: "Lager zählen" }), aufgabeRueckmeldungNotif("chefin", { aufgabeId: "a", titel: "Lager zählen", rolle: "material" }), materialBestandNiedrigNotif({ id: "a", name: "Lampe", bestand: 1, mindest: 5 }), mehrleistungGlocke({ id: "n", menge: 2, einheit: "h", beschreibung: "Zaun", baustelle: "Musterbrücke" }), nkQmNeuMeldung({ id: "q", titel: "Zaun fehlt" })];
  for (const x of zehn) { const k = karte(x); expect(k["Was tun?"], x && x.typ).toBeTruthy(); expect(k["Woher weiß die App das?"], x.typ).toMatch(/heute, 05:12 Uhr$/); }
  // avant : comptées à la main dans le titre, le texte et l'heure relative ; « wen » : déjà nommé dans le texte (le Chat, la Rückmeldung), donc compté des deux côtés
  const vorher = [3, 2, 2, 2, 2, 3, 4, 3, 2, 3], wen = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0];
  const zahl = zehn.map((x, i) => 1 + wen[i] + new Set(Object.keys(karte(x)).map((f) => (/wann/.test(f) ? "wann" : f))).size); expect(zahl).toEqual([5, 4, 4, 4, 4, 5, 6, 5, 5, 5]); expect([vorher, zahl].map((l) => l.reduce((a, b) => a + b, 0))).toEqual([26, 47]);
});

const QUELLEN = readdirSync("src", { recursive: true }).map(String).filter((f) => /\.jsx?$/.test(f) && !/__tests__|infoSorten1223|[\\/]demo[\\/]|planspiel1215/.test(f));
it("lot 20 : une sorte à plusieurs sens ne parle que si le titre de la vraie cloche dit lequel ; l'issue d'un Lohnabzug n'est plus « à décider »", () => {
  const an = "dispo:lohn", ma = "ma:p1", s = (typ, titel, a = an, text = "") => sorteVon({ typ, titel, text, an: a });
  for (const typ of ["kraftstoff_lohnabzug", "fuhrpark_lohnabzug"]) {
    expect(s(typ, "Lohnabzug prüfen: 20,00 €").tun).toBe("Abzug bestätigen oder ablehnen"); expect(s(typ, "Schaden: Abzug vom Lohn vorgeschlagen", ma).tun).toMatch(/^nichts/); expect(s(typ, "Schaden: Abzug vom Lohn vorgeschlagen", ma).folge).toBeUndefined();
    for (const x of ["Vom Lohn abgezogen", "Kein Abzug vom Lohn", "Lohnabzug bestätigt", "Lohnabzug abgelehnt", "Lohnabzug zurückgezogen", "Lohnabzug storniert"]) { expect(s(typ, x, ma).tun, x).toBeUndefined(); expect(s(typ, x, ma).folge, x).toBeUndefined(); }
  }
  expect(s("lohn_klaerung", "K-2026-12-001 · Lohn-Klärung: Mara Muster").tun).toBe("Frage beantworten"); expect(s("lohn_klaerung", "Alle Lohn-Klärungen erledigt — 2026-12").tun).toBeUndefined(); expect(s("lohn_klaerung", "Ist-Zeit nach Monatsabschluss").woher).toBe("aus der geänderten Ist-Zeit");
  expect(s("fz_panne", "Panne gemeldet").tun).toBe("Panne bearbeiten"); expect(s("fz_panne", "Reparatur freigegeben").folge).toBeUndefined(); expect(s("nichtkonformitaet", "Wirksamkeit bestätigt").tun).toBeUndefined(); expect(s("nichtkonformitaet", "Maßnahme nicht wirksam").tun).toBe("neue Maßnahme festlegen");
  expect(s("krank_im_urlaub", "Krank", an, "Mara Muster: 2 Tage (01.12. – 02.12.). Ohne AU zählen sie weiter als Urlaub").tun).toBe("AU anfordern"); expect(s("krank_im_urlaub", "Krank", an, "AU liegt vor — die Tage gehen zurück.").tun).toBeUndefined();
});
it("lot 20 : chaque mot attendu dans un titre (`je`) est vraiment écrit par la fabrique de cette sorte", () => {
  const worte = { fuhrpark_lohnabzug: [", verlorenes Material: ", "`${ABZUG_ARTEN[ART]}: Abzug vom Lohn vorgeschlagen`", 'const KEY = "state:material", ART = "material_verlust"', "Lohnabzug prüfen", "vorgeschlagen`"], kraftstoff_lohnabzug: ["Lohnabzug prüfen", 'vorgeschlagen"'], fz_panne: ['"Panne gemeldet"'], fz_protokoll: ["`Fahrzeug und Schlüssel zurückholen"], lohn_klaerung: ["Ist-Zeit nach Monatsabschluss", "Lohn-Klärung: ", "Entscheidung zurückgenommen"], statistik_entscheidung: ["`Entscheidung nötig"],
    nichtkonformitaet: ['"Deine Erklärung ist gefragt"', '"Wirksamkeit prüfen"', '"Maßnahme nicht wirksam"'], krank_im_urlaub: ['"Ohne AU '] };
  expect(Object.keys(worte).sort()).toEqual(Object.keys(SORTEN).filter((k) => SORTEN[k].je).sort());
  for (const [typ, ww] of Object.entries(worte)) { expect(ww.length, typ).toBe(SORTEN[typ].je.length); const texte = QUELLEN.map((f) => readFileSync("src/" + f, "utf8")).filter((x) => x.includes(`"${typ}"`)).join("\n"); for (const w of ww) expect(texte, `${typ} · ${w}`).toContain(w); }
});
it("lot 20 : dix cloches des vraies fabriques ; les réponses comptées, 34 avant, 54 après, sur 70", () => {
  const unfall = { id: "u", ma_name: "Mara Muster", baustelle: "Musterbrücke", unfall_am: "2026-12-23T07:00:00Z" }, [uv, ue] = unfallGlocken(unfall, { q5: false });
  const zehn = [uv, ue, planOffenNotif({ alt: "Alt", neu: "Neu", mid: "m", wochen: [W] }), materialUebergabeFehlgeschlagenNotif({ bewegungId: "b", artikel: "Lampe", menge: 2, baustelle: "Musterbrücke", grund: "niemand da" }), materialRueckgabePruefungNotif({ artikel: "Lampe", maName: "Mara Muster" }), materialAusgegebenNotif("p1", { artikel: "Lampe" }),
    behinderungMeldung({ id: "e", baustelle: "Musterbrücke", tag: "2026-12-23" }, { id: "b", art: "wetter", text: "Sturm" }), zielZugewiesenNotif("material", { zielId: "z", titel: "Lager zählen", neu: true }), zielRueckmeldungNotif("chefin", { zielId: "z", titel: "Lager zählen", rolle: "material" }), zielZugewiesenNotif("material", { zielId: "z", titel: "Lager zählen", urteil: true, status: "unzureichend", nachbesserung: "Regal 2" })];
  // avant, à la main dans le titre et le texte : a was · e wen · n wann · g Grund · f Folge · t tun · w woher
  const vorher = ["aen", "aent", "angft", "ang", "aent", "ant", "ang", "an", "aen", "angt"], buchstabe = { "Wenn niemand etwas tut?": "f", "Was tun?": "t", "Woher weiß die App das?": "w" };
  const nachher = zehn.map((n, i) => new Set([...vorher[i], ...Object.keys(karte(n)).map((k) => buchstabe[k]).filter(Boolean)]).size);
  for (const n of zehn) { expect(karte(n)["Was tun?"], n.typ).toBeTruthy(); expect(karte(n)["Woher weiß die App das?"], n.typ).toBeTruthy(); }
  expect(nachher).toEqual([5, 5, 6, 6, 6, 4, 6, 4, 6, 6]); expect([vorher.join("").length, nachher.reduce((a, b) => a + b, 0)]).toEqual([34, 54]);
  expect(unfallGlockenQ5(unfall).map((n) => sorteVon(n).tun)).toEqual(["Ursache und Maßnahme festhalten", "klären, ob ein Fahrzeug beteiligt war"]);
});
