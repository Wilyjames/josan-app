// ZWILLING-LOHN 1224 (Z4) — les Schichten avec d'autres heures que le plan, réglées par groupe. Noms, chantiers et heures inventés.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../../lib/roles.js";
import { normSd } from "../../../../lib/lohn.js";
import { emptyBlock } from "../../../../lib/woche.js";
import { eKey, zeitbefundAus } from "../../../zeitbefund/adapter.js";
import { befundKarte } from "../../../zeitbefund/leser.js";
import { istAbweichungFuerLohn } from "../../../zeitbefund/abrechnung.js";
import { notificationsRepository, _resetDemo } from "../../../notifications/repository.js";
import { berechneLohnMonat } from "../../logic.js";
import { lohnEinsaetzeAus, lohnMonatKonfig } from "../../lohnMonatQuelle.js";
import { durchziehen } from "../../../../lib/inSchritten1223.js";
import { EINZELN, gruppenVon, hm, stundenFaelle, summe, toleranzVon, ungeseheneGruppen } from "../faelle.js";
import { gruppeAbrechnen, gruppeGesehen, SETZEN_TEXT } from "../setzen.js";
import LohnStunden, { StundenGesehen } from "../../../zwillingNeu/ablaeufe/LohnStunden.jsx";
import { lohnStundenDarf } from "../setzen.js";

const LEUTE = ["Nora Erfunden", "Timo Erfunden", "Lena Erfunden"];
const sd = normSd({ istToleranz: 15, mitarbeiter: LEUTE.map((name, i) => ({ id: `ma-${i}`, name, vertrag: "vollzeit" })), loehne: { "ma-0": { std: 20 }, "ma-1": { std: 20 }, "ma-2": { std: 20 } } });
/** Lundi à mercredi, trois personnes, 07–17 sur « Probe Nord ». */
function woche(tag, montag) {
  const b = emptyBlock(); b.titles[0] = "Probe Nord"; for (let d = 1; d < 7; d += 1) b.titles[d] = "Probe Nord";
  for (let d = 0; d < 3; d += 1) b.days[d] = { ...b.days[d], uhrzeit: "07:00-17:00" };
  b.pers = LEUTE.map((name) => ({ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d < 3 ? "100 SI" : "", gemeldet: d < 3 ? name : "", abgerechnet: "", auto: "" })) }));
  return { tag, monday: new Date(montag[0], montag[1], montag[2]).toISOString(), blocks: [b] };
}
const OKT = woche("19.10-25.10.26", [2026, 9, 19]), NOV = woche("16.11-22.11.26", [2026, 10, 16]);
const ok = (von, bis) => ({ von, bis, st: "ok" });
const IST = {
  [eKey(OKT.tag, 0, 0, 0)]: ok("07:00", "18:30"), [eKey(OKT.tag, 0, 0, 1)]: ok("07:00", "18:30"), [eKey(OKT.tag, 0, 1, 0)]: ok("07:00", "17:10"),   // la dernière : dans la tolérance
  [eKey(NOV.tag, 0, 0, 0)]: ok("07:00", "19:00"), [eKey(NOV.tag, 0, 1, 2)]: ok("07:00", "12:00"), [eKey(NOV.tag, 0, 2, 1)]: { von: "07:00", bis: "19:00", st: "offen" },
};
const WEEKS = [OKT, NOV];
const bild = async (abschluss = {}) => {
  const zusatz = await sGet("state:zeitbefunde", {}), ist = await sGet("state:ist", {}), einsaetze = lohnEinsaetzeAus({ weeks: WEEKS, stammdaten: sd }), befund = befundKarte({ anwesen: {}, ist, durchfuehrung: {}, antraege: [], conf: {}, zusatz });
  return { einsaetze, befund, faelle: durchziehen(stundenFaelle({ weeks: WEEKS, magazine: { anwesen: {}, ist, durchfuehrung: {}, antraege: [], conf: {}, zusatz }, einsaetze, befund, sd, abschluss, mitSatz: true })), alt: istAbweichungFuerLohn(WEEKS.flatMap((w) => zeitbefundAus({ anwesen: {}, ist, durchfuehrung: {}, antraege: [], conf: {}, week: w, zusatz })), { toleranz: toleranzVon(sd) }) };
};
const lohn = async (monat) => { const { einsaetze, befund } = await bild(); const r = berechneLohnMonat({ einsaetze, sd, konfig: lohnMonatKonfig({}, "2026-12-20"), ist: await sGet("state:ist", {}), monat, befund }); return r.rows.map((x) => [x.name, x.stunden ?? x.std ?? null, x.brutto]); };
const tun = (faelle, mehr = {}) => gruppeAbrechnen({ faelle, kategorie: "schicht_vor_ort_geaendert", text: "Sperrpause wurde verlängert", ...mehr });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setSchreibRechteAktuell(null); _resetDemo();
  setVerlaufAkteur({ name: "Lohn Erfunden", drole: "lohn" }); await sSet("state:ist", IST);
});
afterEach(() => { setVerlaufAkteur(null); });

describe("les cas", () => {
  it("les mêmes que la file, ni plus ni moins", async () => {
    const { faelle, alt } = await bild();
    expect(faelle.map((f) => `ist_abweichung_${f.id}`).sort()).toEqual(alt.map((x) => x.id).sort());
    expect(faelle).toHaveLength(4);
    expect(summe(faelle)).toEqual({ mehr: alt.filter((x) => x.minuten > 0).reduce((n, x) => n + x.minuten, 0), weniger: -alt.filter((x) => x.minuten < 0).reduce((n, x) => n + x.minuten, 0) });
  });
  it("un jour sous 8 Stunden ne se règle pas en groupe : le salaire bougerait", async () => {
    const { faelle } = await bild(), kurz = faelle.filter((f) => f.einzeln);
    expect(kurz.map((f) => [f.person.name, f.einzeln])).toEqual([["Lena Erfunden", EINZELN.boden]]);
    expect(gruppenVon(faelle, "baustelle")[0].frei).toHaveLength(3);
  });
  it("Baustelle, Person, Tag", async () => {
    const { faelle } = await bild();
    expect(gruppenVon(faelle, "baustelle").map((g) => [g.name, g.faelle.length])).toEqual([["Probe Nord", 4]]);
    expect(gruppenVon(faelle, "person")[0]).toMatchObject({ name: "Nora Erfunden" });
    expect(gruppenVon(faelle, "tag").map((g) => g.name)).toEqual(["19.10.2026", "16.11.2026", "17.11.2026"]);
    expect([hm(90), hm(-45)]).toEqual(["+1:30", "-0:45"]);
  });
});

describe("le geste", () => {
  it("une pause changée depuis l'écran : la Schicht n'est pas touchée et le dit ; les autres passent", async () => {
    const okt = (await bild()).faelle.filter((f) => f.monat === "2026-10"), k = okt[0].istKey;
    await sSet("state:ist", { ...IST, [k]: { ...IST[k], pause: 120 } });   // mêmes heures, autre pause : la paie compte moins
    expect(await tun(okt)).toEqual({ fertig: okt.slice(1).map((f) => f.id), nicht: [{ id: okt[0].id, text: SETZEN_TEXT.geaendert }] });
  });
  it("ferme les cas choisis et eux seuls ; pas un centime ne bouge ; une trace par Schicht", async () => {
    const vor = [await lohn("2026-10"), await lohn("2026-11")], okt = (await bild()).faelle.filter((f) => f.monat === "2026-10");
    expect(vor[0].some((z) => z[2] > 0)).toBe(true);
    const r = await tun(okt); expect(r).toEqual({ fertig: okt.map((f) => f.id), nicht: [] });
    expect((await bild()).faelle.map((f) => f.monat)).toEqual(["2026-11", "2026-11"]);
    expect([await lohn("2026-10"), await lohn("2026-11")]).toEqual(vor);
    expect((await sGet("state:eventlog", [])).filter((e) => e.aktion === "zeitbefund_abgerechnet")).toHaveLength(2);
  });
  it("novembre aussi, avec le plancher de 8 Stunden en vigueur : pas un centime", async () => {
    const vor = await lohn("2026-11"); await tun((await bild()).faelle.filter((f) => f.monat === "2026-11" && !f.einzeln)); expect(await lohn("2026-11")).toEqual(vor);
  });
  it("une cloche par destinataire pour le groupe, pas une par Schicht ; aucun nom dedans", async () => {
    const da = []; const alt = notificationsRepository.sende; notificationsRepository.sende = async (n) => { da.push(n); return n; };
    try { await tun((await bild()).faelle.filter((f) => f.monat === "2026-10")); } finally { notificationsRepository.sende = alt; }
    const drei = da.filter((n) => n.typ === "zeitbefund_abgerechnet"); expect(drei).toHaveLength(3); for (const n of drei) expect(n.text).toBe("Mehrere Schichten im Oktober 2026");
  });
  it("l'heure réelle a changé depuis l'écran : cette Schicht reste ouverte, les autres passent", async () => {
    const okt = (await bild()).faelle.filter((f) => f.monat === "2026-10"); await sSet("state:ist", { ...IST, [okt[0].istKey]: ok("07:00", "20:00") });
    const r = await tun(okt); expect(r.fertig).toEqual([okt[1].id]); expect(r.nicht).toEqual([{ id: okt[0].id, text: SETZEN_TEXT.geaendert }]);
  });
  it("deux fois le même envoi : une seule écriture", async () => {
    const okt = (await bild()).faelle.filter((f) => f.monat === "2026-10"); await tun(okt); const r = await tun(okt);
    expect(r.fertig).toEqual([]); expect(r.nicht).toHaveLength(2);
  });
  it("sans raison, sans droit : rien n'est écrit", async () => {
    const f = (await bild()).faelle.slice(0, 1);
    expect((await tun(f, { text: " " })).fertig).toEqual([]);
    setVerlaufAkteur({ name: "Leitung Erfunden", drole: "einsatzleiter" }); expect((await tun(f)).fertig).toEqual([]);
    setVerlaufAkteur(null); expect((await tun(f)).fehler).toBe(SETZEN_TEXT.keiner);
    expect(await sGet("state:zeitbefunde", {})).toEqual({});
  });
  it("mois clos : le Lohn est refusé, la Geschäftsführung passe par le Nachtrag, avec sa raison", async () => {
    await sSet("state:monatsabschluss", { "2026-10": { monat: "2026-10", status: "geschlossen" } });
    const okt = (await bild({ "2026-10": { status: "geschlossen" } })).faelle.filter((f) => f.monat === "2026-10"); expect(okt.every((f) => f.zu)).toBe(true);
    expect((await tun(okt, { grund: "Zu spät gemeldet" })).fertig).toEqual([]);
    setVerlaufAkteur({ name: "Chefin Erfunden", drole: "chefin" });
    expect((await tun(okt)).fertig).toEqual([]);
    expect((await tun(okt, { grund: "Zu spät gemeldet" })).fertig).toHaveLength(2);
  });
});

describe("l'écran", () => {
  const html = async (profil, abschluss) => renderToStaticMarkup(<LohnStunden profil={profil} lesen={null} am={1} start={(await bild(abschluss)).faelle} />);
  it("rien n'est coché d'avance, donc rien à envoyer", async () => {
    const h = await html("lohn"); expect(h).toContain("4 Schichten sind im Lohn noch nicht abgerechnet."); expect(h).toContain("Oktober 2026 (2)"); expect(h).not.toContain("checked"); expect(h).not.toContain("lohn-stunden-abrechnen");
  });
  it("sans le droit de décompter : rien ; pas lu : « nicht gelesen », jamais 0", async () => {
    expect(await html("qm")).toBe(""); expect([lohnStundenDarf("lohn"), lohnStundenDarf("chefin"), lohnStundenDarf("master"), lohnStundenDarf("verwaltung")]).toEqual([true, true, true, false]);
    expect(renderToStaticMarkup(<LohnStunden profil="lohn" lesen={null} am={1} />)).toContain("nicht gelesen");
  });
  it("mois clos : le Lohn lit qui le fait, les cases sont fermées", async () => {
    const h = await html("lohn", { "2026-10": { status: "geschlossen" } }); expect(h).toContain("als Nachtrag ab"); expect(h).toContain("disabled");
    expect(await html("chefin", { "2026-10": { status: "geschlossen" } })).not.toContain("als Nachtrag ab");
  });
});

describe("« gesehen » par groupe", () => {
  const offen = async (rolle) => durchziehen(ungeseheneGruppen({ weeks: WEEKS, magazine: { anwesen: {}, ist: await sGet("state:ist", {}), durchfuehrung: {}, antraege: [], conf: {}, zusatz: await sGet("state:zeitbefunde", {}) }, rolle }));
  it("une raison, un geste ; le regard est celui de cette personne, les deux autres restent ouverts", async () => {
    await tun((await bild()).faelle.filter((f) => f.monat === "2026-10")); setVerlaufAkteur({ name: "Chefin Erfunden", drole: "chefin" });
    const g = await offen("chefin"); expect(g).toHaveLength(1); expect(g[0]).toMatchObject({ monat: "2026-10", text: "Sperrpause wurde verlängert", akteur: "Lohn Erfunden" }); expect(g[0].faelle).toHaveLength(2);
    const h = renderToStaticMarkup(<StundenGesehen profil="chefin" lesen={null} am={1} start={g} />); expect(h).toContain("Alle gesehen"); expect(h).toContain("Oktober 2026: 2 Schichten");
    expect((await gruppeGesehen({ faelle: g[0].faelle })).fertig).toHaveLength(2);
    expect(await offen("chefin")).toEqual([]); expect(await offen("teamleiter")).toHaveLength(1); expect(await offen("master")).toHaveLength(1);
  });
  it("le Lohn ne vise pas son propre décompte", async () => {
    await tun((await bild()).faelle.slice(0, 1)); const g = await offen("master");
    expect(renderToStaticMarkup(<StundenGesehen profil="lohn" lesen={null} am={1} start={g} />)).toBe(""); expect((await gruppeGesehen({ faelle: g[0].faelle })).fertig).toEqual([]);
  });
});
