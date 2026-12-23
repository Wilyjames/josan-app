// A2-TERRAIN · 23.12.2026 — « Läuft alles so, wie es soll? » dans l'app : mêmes cas, mêmes nombres, même ordre que la fonction ; « Als Abweichung festhalten » arrive rempli et n'écrit rien. Données inventées.
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { NK_QK } from "../../../lib/audit/nichtkonformitaeten.js";
import { gesteOeffnen, gestenAnschliessen } from "../../planspielFassung/direkt/gesten/anschluss.js";
import { felderAus, nachfassSehen, nachfassWeg, QM_AN_MARKE, vorlageLegen, vorlageSehen, vorlageWeg } from "../abweichungVorlage.js";
import { nachfassGlocken, nachfassMeldung } from "../nachfassen.js";
import NkRegister from "../components/NkRegister.jsx";
import QmUebersicht from "../components/QmUebersicht.jsx";
import { QmTafelSicht } from "../components/QmTafel.jsx";
import ZwillingModulBand from "../../zwillingRegler/etape5/ZwillingModulBand.jsx";
import { qmInfoAn, QM_INFO_SCHALTER } from "../qmInfo.js";
import { qmLeitwerk } from "../qmLeitwerk.js";
import { qmLage } from "../qmLage.js";
import { rechnungFehltQuelle } from "../../../lib/c2Quellen.js";
import { nachfassBlatt, nachfassVon, vorlageVon, zeilenVon, zeileVon } from "../qmTafel.js";

const fehlt = vi.hoisted(() => ({ noch: false }));
vi.mock("../../zwillingZustand/zustand.js", async (orig) => ({ ...(await orig()), zustandFehltNoch: (ids) => (fehlt.noch && ids.length > 0 ? "unterwegs" : false) }));
const HEUTE = "2026-12-23", f = (id, regel, x = {}) => ({ id, regel, schwere: "orange", text: "Text", objekte: [], besitzer: "verwaltung", ziel: "lage", ...x });
const DATEI = [f("1", "pflicht_vor_einsatz", { person: "Falk Demowski", baustelle: "Probeheim Strecke", tag: "2026-12-24", schwere: "rot" }), ...[1, 2, 3, 4].map((i) => f(`r${i}`, "ln_fehlt", { baustelle: `Ort ${i}`, tag: `2026-12-2${i - 1}`, frist: `2026-12-2${i}` }))];
const mit = (el, abw = []) => { const c = new QueryClient(); c.setQueryData(NK_QK, abw); return renderToStaticMarkup(h(QueryClientProvider, { client: c }, el)); };
const NK = { nkBewertungOffen: [{ id: "nk-1", titel: "Absperrung unvollständig (Übung)" }] }, AN = { "qm:nk_bewertung_offen": "an" };
afterEach(() => { _readFromFuerBank({}); fehlt.noch = false; vorlageWeg(); });

describe("la même liste que la ville", () => {
  const VIEL = [...DATEI, ...[5, 6, 7].map((i) => f(`r${i}`, "ln_fehlt", { baustelle: `Ort ${i}`, tag: "2026-12-23", frist: "2026-12-24" }))];
  const q = qmLeitwerk(VIEL, { heute: HEUTE, abweichungen: [] }), html = renderToStaticMarkup(h(QmTafelSicht, { leitwerk: q, heute: HEUTE, oeffnen: () => "" }));
  it("la question, la réponse, chaque nombre, et l'ordre de la fonction", () => {
    expect(html).toContain("Läuft alles so, wie es soll?"); expect(html).toContain(q.satz);
    for (const t of q.teile) { const s = html.split(`qm.teil.${t.teil}`)[1].split("qm.teil.")[0], ids = [...s.matchAll(/data-eintrag="([^"]+)"/g)].map((m) => m[1]); expect(ids).toEqual(t.faelle.slice(0, ids.length).map((x) => x.id)); if (t.zahl) expect(s).toContain(`<small>${t.zahl} F`); else expect(s).toContain(t.leer); }
    expect(html).toContain("Alle zeigen");
  });
  it("premier écran court : la première partie qui a des cas est ouverte, les autres fermées, chacune avec son nombre", () => {
    const zu = html.split("<details").slice(1); expect(zu.length).toBe(q.teile.length - 1); expect(html).not.toMatch(/<details[^>]* open/);
    expect(html.split("<details")[0]).toContain("qm.teil.1"); for (const x of zu) expect(x).toMatch(/<summary><span>[^<]+<\/span><small>(\d+ F|nichts offen)/);
    const ohne = renderToStaticMarkup(h(QmTafelSicht, { leitwerk: qmLeitwerk(VIEL.slice(1), { heute: HEUTE, abweichungen: [] }), heute: HEUTE, oeffnen: () => "" }));
    expect(ohne.split("<details")[0]).toContain("qm.teil.2"); expect([...ohne.split("<details")[0].matchAll(/data-eintrag/g)].length).toBe(5);
  });
  it("pas lu n'est pas « nichts »", () => {
    const o = (laedt) => renderToStaticMarkup(h(QmTafelSicht, { leitwerk: qmLeitwerk(null, { heute: HEUTE }), heute: HEUTE, laedt, oeffnen: () => "" }));
    expect(o(true)).toContain("Wird noch gelesen"); expect(o(false)).toContain("Nicht gelesen"); expect(o(false)).not.toContain("Kein Ablauf wartet");
  });
});

it("à moitié lu : un « Nein » trouvé se dit déjà, avec « noch gelesen » ; jamais « Ja » ni « rien », et le nombre dit « bisher »", () => {
  const t = renderToStaticMarkup(h(QmTafelSicht, { leitwerk: qmLeitwerk(DATEI, { heute: HEUTE, abweichungen: [] }), heute: HEUTE, laedt: true, oeffnen: () => "" }));
  const u = renderToStaticMarkup(h(QmTafelSicht, { leitwerk: qmLeitwerk(DATEI, { heute: HEUTE, abweichungen: [] }), heute: HEUTE, teilweise: true, oeffnen: () => "" })); expect(u).toContain("Nicht alles ist gelesen"); expect(u).toContain("Nein:");
  expect(t).toContain("bisher 1 Fall"); expect(t).toContain("Nein:"); expect(t).toContain("Weitere Fälle werden noch gelesen");
  const v = renderToStaticMarkup(h(QmTafelSicht, { leitwerk: qmLeitwerk([], { heute: HEUTE, abweichungen: [] }), heute: HEUTE, laedt: true, oeffnen: () => "" })); expect(v).toContain("Wird noch gelesen"); expect(v).not.toContain("Ja"); expect(v).not.toContain("nichts offen");
  expect(t).not.toContain("Noch keine Abweichung");
});

it("un délai passé ne « läuft » plus « ab »", () => {
  const t = (frist) => zeileVon(qmLeitwerk([f("t", "fahrzeug_tuev_laeuft_ab", { frist, objekt: "XX-UE 101" })], { heute: HEUTE }).teile[0].faelle[0], HEUTE).was; expect(t("2026-12-17")).toBe("TÜV ist abgelaufen"); expect(t("2026-12-30")).toBe("TÜV läuft ab");
});

it("« Rechnung fehlt » de plusieurs semaines le dit dans la ligne ; une seule semaine garde sa date ; la semaine d'avant s'écrit avec une virgule", () => {
  const r = rechnungFehltQuelle(["2026-11-03", "2026-11-10", "2026-11-17", "2026-12-22"].map((t, i) => ({ key: `w${i}|1`, baustelle: "Modellingen Hbf", datum: new Date(`${t}T12:00:00`) })), HEUTE).map((x) => f(x.id, "rechnung_fehlt", { baustelle: x.baustelle, tag: x.tag, ursache: x.satz, anzahl: x.zaehlt || 1 }));
  const t = qmLeitwerk(r, { heute: HEUTE }).teile.find((x) => x.teil === 2); expect(zeilenVon(t.faelle, HEUTE, "qm", null).map((x) => [x.wo, x.kurz]).sort()).toEqual([["3 ältere Wochen, Modellingen Hbf", "3 Rechnungen fehlen"], ["Modellingen Hbf", null]]);
  const z = { teil: 7, name: "Diese Woche in Zahlen", gelesen: true, zahlen: [{ name: "Stunden", wert: 12.5, einheit: "Stunden", vorwoche: 247.5 }] };
  const html = renderToStaticMarkup(h(QmTafelSicht, { leitwerk: qmLeitwerk([], { heute: HEUTE, abweichungen: [] }), spaeter: { laedt: false, teile: [z] }, heute: HEUTE, oeffnen: () => "" })); expect(html).toContain("letzte Woche 247,5"); expect(html).not.toContain("247.5");
});

it("deux cas que rien ne distingue : « 1 von 2 », « 2 von 2 » ; les autres sans numéro", () => {
  const t = qmLeitwerk([f("a", "ln_ruecklauf_zu_pruefen", { baustelle: "Modellingen Hbf" }), f("b", "ln_ruecklauf_zu_pruefen", { baustelle: "Modellingen Hbf" }), f("c", "ln_ruecklauf_zu_pruefen", { baustelle: "Ort 3" })], { heute: HEUTE }).teile.find((x) => x.teil === 5);
  expect(zeilenVon(t.faelle, HEUTE, "qm", null).map((x) => x.wo)).toEqual(["Modellingen Hbf, 1 von 2", "Modellingen Hbf, 2 von 2", "Ort 3"]);
});

describe("le nom d'un document médical ne sort pas chez le QM (ABNAHME-2)", () => {
  const PAPIER = "Bahnarzt-Untersuchung", E = [f("m1", "pflicht_vor_einsatz", { person: "Quinn Schablone", tag: "2026-12-24", objekte: [PAPIER], ursache: `${PAPIER} fehlt.` }), f("m2", "ma_nicht_planbar", { person: "Alba Testmann", baustelle: "Testdorf BÜ", objekte: [PAPIER], text: `${PAPIER} ist abgelaufen` }), f("m3", "nachweis_laeuft_ab", { person: "Alba Testmann", objekte: ["medizinisch"] }), f("m4", "pflicht_vor_einsatz", { person: "Bruno Probst-Probe", objekte: ["SiPo-Schein (Übung)"], tag: "2026-12-26" }), f("m5", "fahrzeug_tuev_laeuft_ab", { objekte: ["XX-UE 101"] })];
  const lw = (profil) => qmLeitwerk(E, { heute: HEUTE, abweichungen: [], profil }), alle = (q) => q.teile.flatMap((t) => t.faelle);
  it("ni dans la liste, ni dans la feuille, ni dans « Abweichung » ; les autres papiers et les objets restent nommés", () => {
    for (const p of ["qm", null]) { const q = lw(p), z = zeilenVon(alle(q), HEUTE, "qm", () => {}); expect(JSON.stringify([q, z])).not.toMatch(/Bahnarzt|medizinisch/); expect(JSON.stringify(z)).toContain("Ein Nachweis"); expect(JSON.stringify(q)).toContain("SiPo-Schein (Übung)"); expect(JSON.stringify(q)).toContain("XX-UE 101"); expect(z.find((x) => x.id === "m1").wo).toBe("Quinn Schablone"); }
  });
  it("qui a le droit lit le nom ; dans le registre, lu à plusieurs, il n'entre pas, même si la ville l'envoie", () => {
    const m1 = alle(lw("verwaltung")).find((x) => x.id === "m1"); expect(m1.objekt).toBe(PAPIER); expect(m1.warum).toContain(PAPIER);
    vorlageLegen(vorlageVon(m1)); expect(JSON.stringify([vorlageSehen(), felderAus(vorlageSehen(), [])])).not.toContain("Bahnarzt"); expect(felderAus(vorlageSehen(), []).zielId).toBe("Ein Nachweis");
    vorlageLegen({ titel: "Nachweis fehlt", objekt: PAPIER }); expect(vorlageSehen().objekt).toBe("Ein Nachweis"); vorlageLegen({ titel: "TÜV läuft ab", objekt: "XX-UE 101", regel: "fahrzeug_tuev_laeuft_ab" }); expect(vorlageSehen().objekt).toBe("XX-UE 101");
  });
});

it("la feuille « nachfassen » vit dans .zn : elle y prend son fond et ses couleurs", () => {
  const t = renderToStaticMarkup(h(QmTafelSicht, { leitwerk: qmLeitwerk(DATEI, { heute: HEUTE, abweichungen: [] }), heute: HEUTE, blatt: h("i", null, "BLATT"), oeffnen: () => "" })); expect(t).toMatch(/^<section class="zn"[^]*BLATT<\/i><\/section>$/);
});

describe("la QM-Übersicht", () => {
  const ue = () => mit(h(QmUebersicht, { welt: NK, profil: "qm" }));
  it("livrée AUS ; AN : la question en haut, les phases et les espaces dessous, fermés", () => {
    _readFromFuerBank(AN); expect(qmInfoAn()).toBe(false); expect(ue()).not.toContain("qm.tafel"); expect(ue()).not.toContain("qm.weitere");
    _readFromFuerBank({ ...AN, [QM_INFO_SCHALTER]: "an" }); const t = ue(); expect(t.indexOf("qm.tafel")).toBeGreaterThan(0); expect(t.indexOf("qm.tafel")).toBeLessThan(t.indexOf("qm.weitere")); expect(t).toMatch(/<details class="qmu-rest" data-anker="qm.weitere">/); expect(t).toContain("qm.phasen"); expect(t).not.toContain("qm.summe");
  });
  it("sous la réponse tout est fermé : demandes des autres avec leur nombre, Kennzahlen ; sans la clé, ouvert comme aujourd'hui", () => {
    const an = [{ id: "a1", maName: "Falk Demowski", status: "offen", createdAt: "2026-12-22T09:00:00Z" }], schirm = (x) => mit(h(QmUebersicht, { welt: NK, profil: "qm", parcours: true, antraege: [], ...x }));
    _readFromFuerBank({ ...AN, [QM_INFO_SCHALTER]: "an" }); const t = schirm({ anfragen: an }); for (const x of ["qm.weitere", "qm.antraege", "qm.kennzahlen-zu"]) expect(t).toContain(`<details class="qmu-rest" data-anker="${x}">`);
    expect(t).toMatch(/Anträge, die andere entscheiden: 1 offen/); expect(schirm({ anfragen: null })).toMatch(/entscheiden: wird gelesen/); expect(t.match(/data-anker="qm.nachfassen"/g).length).toBe(1);
    _readFromFuerBank(AN); expect(schirm({ anfragen: an })).not.toMatch(/qm.antraege|qm.kennzahlen-zu/);
  });
  it("ce qui vient d'être mesuré est déjà là, et jamais deux fois", () => {
    _readFromFuerBank(AN); const raum = () => qmLage(NK, { profil: "qm" }).raeume.find((r) => r.code === "abweichungen").offen;
    expect(raum()).toBe(1); fehlt.noch = true; expect(raum()).toBe(1);
  });
});

describe("« Als Abweichung festhalten »", () => {
  const B = [{ id: "Probeheim Strecke", name: "Probeheim Strecke" }], fall = qmLeitwerk(DATEI, { heute: HEUTE }).teile[0].faelle[0];
  it("depuis chaque cas sauf une Abweichung ; jamais le nom de la personne", () => {
    expect(zeileVon(fall, HEUTE).auch.map((x) => x.geste)).toEqual(["Als Abweichung festhalten"]); expect(JSON.stringify(vorlageVon(fall))).not.toContain("Demowski");
    const e = { ...fall, wer: "qm" }; expect([zeileVon(e, HEUTE).warumDu, zeileVon(e, HEUTE, "chefin").warumDu]).toEqual(["Dran bist du.", "Dran ist Qualitätsmanagement."]);
    const nk = qmLeitwerk([], { heute: HEUTE, abweichungen: [{ id: "x", titel: "Absperrung", erfasstAm: "2026-12-20T08:00:00Z", ziel: { art: "baustelle", id: "Ort 1" } }] }).teile.find((t) => t.teil === 3).faelle[0]; expect(zeileVon(nk, HEUTE).auch).toBe(undefined); expect(zeileVon(nk, HEUTE).such).toEqual(["nk:x"]);
  });
  it("la feuille est remplie ; une Baustelle inconnue est écrite, pas devinée ; un véhicule est une Sache", () => {
    expect(felderAus(vorlageLegen(vorlageVon(fall)), B)).toMatchObject({ herkunft: "", zielArt: "baustelle", zielId: "Probeheim Strecke", titel: "Nachweis fehlt vor der Schicht", beschreibung: "Tag: Do 24.12.2026. Gesehen in: QM-Übersicht." });
    expect(felderAus(vorlageLegen({ titel: "X", baustelle: "Fremd" }), B)).toMatchObject({ zielArt: "sache", zielId: "Fremd" });
    expect(felderAus(vorlageLegen({ titel: "TÜV läuft ab", objekt: "Bus 5" }), B)).toMatchObject({ zielArt: "sache", zielId: "Bus 5" }); expect(vorlageLegen({ baustelle: "ohne Titel" })).toBe(null);
  });
  it("le registre s'ouvre sur la feuille remplie ; sans demande, il s'ouvre comme hier", () => {
    const reg = () => mit(h(NkRegister, { drole: "qm", baustellen: B, mitarbeiter: [] })); expect(reg()).not.toContain("nk.panel.erfassen");
    vorlageLegen(vorlageVon(fall)); const t = reg(); expect(t).toContain("nk.panel.erfassen"); expect(t).toContain('value="Nachweis fehlt vor der Schicht"');
  });
  it("la ville : le champ `qm` remplit la feuille ; un message vide n'ouvre rien ; la marque suit la clé", () => {
    const ziel = vi.fn(() => true), hand = () => ({ weeks: [], ziel });
    expect(gesteOeffnen({ pfad: "/abweichungen", qm: { tun: "abweichung", titel: "TÜV läuft ab", objekt: "Bus 5" } }, {}, hand)).toBe(""); expect(vorlageSehen()).toMatchObject({ titel: "TÜV läuft ab", objekt: "Bus 5" }); expect(ziel).toHaveBeenCalledTimes(1);
    expect(gesteOeffnen({ pfad: "/abweichungen", qm: { tun: "abweichung" } }, {}, hand)).toBe("ziel_ungueltig"); expect(ziel).toHaveBeenCalledTimes(1);
    const m = new Map(), fenster = { sessionStorage: { setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }, addEventListener() {}, removeEventListener() {} };
    gestenAnschliessen({ rahmen: () => null, fenster }); expect(m.has(QM_AN_MARKE)).toBe(false);
    _readFromFuerBank({ [QM_INFO_SCHALTER]: "an" }); gestenAnschliessen({ rahmen: () => null, fenster }); expect(m.get(QM_AN_MARKE)).toBe("1");
  });
});

describe("« Bei … nachfassen »", () => {
  const fall = { ...qmLeitwerk(DATEI, { heute: HEUTE }).teile[0].faelle[0], wer: "verwaltung" };
  it("seulement chez un autre profil, et avec le droit", () => {
    const g = (f, p, n) => zeileVon(f, HEUTE, p, n).auch.map((x) => x.geste); expect(g(fall, "qm", () => {})[0]).toBe("Bei Verwaltung nachfassen"); expect(g(fall, "qm", null)).toHaveLength(1); expect(g({ ...fall, wer: "qm" }, "qm", () => {})).toHaveLength(1); expect(g(fall, "verwaltung", () => {})).toHaveLength(1);
  });
  it("la Glocke va au profil responsable, avec la sorte et le lieu, jamais la personne ; un profil inconnu ou le QM : rien", () => {
    const m = nachfassMeldung({ ...nachfassVon(fall), autor: "QM", ts: "x" }), [n] = nachfassGlocken(m); expect(m.rollen).toEqual(["verwaltung"]); expect(n.an).toBe("dispo:verwaltung"); expect(n.titel).toBe("Nachfassen: Nachweis fehlt vor der Schicht"); expect(n.text).toContain("Probeheim Strecke"); expect(JSON.stringify(m)).not.toContain("Demowski"); expect(n.ziel.view).toBeTruthy();
    for (const wer of ["qm", "niemand", ""]) expect(nachfassMeldung({ ...nachfassVon(fall), wer })).toBe(null);
  });
  it("la ville ne donne que le numéro du cas", () => {
    const hand = () => ({ weeks: [], ziel: () => true }); expect(gesteOeffnen({ pfad: "/qmcockpit", qm: { tun: "nachfassen", fall: fall.id, wer: "master", titel: "fremd" } }, {}, hand)).toBe(""); expect(nachfassSehen()).toBe(fall.id); nachfassWeg();
    expect(gesteOeffnen({ pfad: "/qmcockpit", qm: { tun: "nachfassen" } }, {}, hand)).toBe("ziel_ungueltig");
  });
  it("la feuille demande un Ja et dit le dernier rappel", () => { const b = nachfassBlatt(fall, "2026-12-22T13:05:00Z"); expect(b).toMatchObject({ was: "Bei Verwaltung nachfassen?", geste: "Jetzt erinnern" }); expect(b.warumDu).toContain("Zuletzt erinnert am 22.12.2026, 14:05 Uhr."); expect(nachfassBlatt(fall, "").warumDu).not.toContain("Zuletzt"); });
});

it("aucune bande « ruhig » d'un autre calcul au-dessus de la réponse ; sans la clé, la bande d'aujourd'hui", () => {
  const b = () => mit(h(ZwillingModulBand, { view: "qmcockpit", drole: "qm", an: true }));
  _readFromFuerBank({}); expect(b()).not.toBe(""); _readFromFuerBank({ [QM_INFO_SCHALTER]: "an" }); expect(b()).toBe("");
  expect(mit(h(ZwillingModulBand, { view: "durchfuehrung", drole: "qm", an: true }))).not.toBe("");
});
