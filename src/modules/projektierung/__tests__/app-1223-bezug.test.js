// ============================================================
//  23.12.2026 · PROJEKTIERUNG · LE DOSSIER, LE WOCHENPLAN ET LE LAGER
//
//  B1 à B15 de l'inventaire P2 : numéros écrits autrement, Schichten doubles ou
//  hors validité, « werktags », Schichten annulées, personne sur deux postes,
//  matériel qui reste posé, demande au Lager répétée, nombres qui se
//  contredisent. Chaque essai était rouge avant la correction, sauf « témoin ».
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../../lib/woche.js";
import { agl, dossierMit, ngl, planMit, rechnen } from "./szenarienFixture.js";
import * as W from "../wochenplan.js";
import * as S from "../schichtenSerie.js";
import * as BL from "../bedarfLager.js";
import * as K from "../kalkulation.js";
import { arbeitszeiten, tafel } from "../wochenplanBindung.js";
import { bedarfVon as materialVon, postenZahlen } from "../bedarf.js";
import { bedarfVon as personalVon } from "../besetzung.js";
import { weitereListenVon } from "../bedarfGesamt.js";
import { planKontrolle, sollvorgaben } from "../planKontrolle.js";
import { abgleichGesamt, abgleichKandidaten } from "../besetzungAbgleich.js";
import { standDerNummer } from "../verbindung.js";
import { handschalterPlan } from "../handschalter.js";
import { BesetzungAbgleichAnsicht } from "../components/BesetzungAbgleich.jsx";

const H = "2026-03-09", NR = "XX9-26-00001";
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "" });
function kasten({ tage, pers = [], titel = "Musterstadt", addr = "", mat = [] }) {
  const b = emptyBlock(); b.addr = addr; b.titles = Array(7).fill(titel);
  for (const [d, x] of Object.entries(tage)) b.days[d] = { ...b.days[d], uhrzeit: x.uhrzeit ?? "08:00-16:00", status: x.status || "", z: { sipla: x.sipla ?? NR } };
  b.pers = pers.map(([funktion, gemeldet]) => ({ perDay: Array(7).fill(0).map((_, d) => (tage[d] ? { ...leer(), funktion, gemeldet } : leer())) }));
  b.mat = mat; return b;
}
const woche = (monday, blocks, tag) => ({ tag: tag || monday, monday: new Date(monday + "T00:00:00"), blocks });
const thema = (s, t) => ((s.themen.find((x) => x.thema === t) || {}).zeilen || []);
const kopf = () => planMit({}).kopf;

describe("B5 · un numéro écrit autrement est le même plan", () => {
  it("tirets, barres, espaces autour du trait, sans trait en majuscules, quatre chiffres", () => {
    for (const t of ["AB1-26-04085", "ab1-26-04085", "AB1 - 26 - 04085", "AB1–26–04085", "AB1\u201126\u201104085", "AB1_26_04085", "AB1/26/04085", "AB1 26 04085", "SiPla Nr.AB1-26-04085"]) expect(W.siplaNummern(t), t).toEqual(["AB1-26-04085"]);
    expect(W.siplaNummern("AB1-26-4085")).toEqual(["AB1-26-4085"]);
  });
  it("une adresse, une date ou un numéro plus long n'en est pas un (témoin)", () => {
    for (const t of ["Weg1 20 10115 Berlin", "am1 12 2026", "AB1-26-040851", "Gleis 1 26 04085"]) expect(W.siplaNummern(t), t).toEqual([]);
  });
  it("la Schicht est retrouvée par le dossier, la puce, le tableau de bord et l'Abgleich ; un numéro d'une autre forme aussi, dans son dossier", () => {
    const w = [woche(H, [kasten({ tage: { 1: { sipla: "XX9 – 26 – 00001" } } })])];
    const e = [{ id: "d", nummer: NR, zustand: "geprueft", angelegt: "2026-03-01", geltung: { von: H, bis: "2026-03-20" } }];
    expect(W.schichtenZumPlan(w, kopf()).schichten).toHaveLength(1);
    expect(tafel({ weeks: w, eintraege: e, heute: H }).zeilen[0].klasse).toBe("geprueft");
    expect(abgleichKandidaten({ weeks: w, eintraege: e, heute: H })).toHaveLength(1);
    expect(standDerNummer("xx9–26–00001", e, { heute: H }).stand).toBe("geprueft");
    const eigen = dossierMit({ nummer: "SP 12345" }).dossier;
    expect(planKontrolle({ dossier: eigen, weeks: [woche(H, [kasten({ tage: { 1: { sipla: "SiPla SP 12345, neu" } } })])], heute: H }).schichten).toHaveLength(1);
  });
});

describe("B2 · l'Abgleich dit ce qu'il n'a pas contrôlé", () => {
  it("25 plans : les 25 ; et le reste au-delà de la limite se dit, sans vert d'ensemble", () => {
    const nr = (i) => `XX9-26-${String(i).padStart(5, "0")}`;
    const w = [woche(H, Array.from({ length: 25 }, (_, i) => kasten({ tage: { 1: { sipla: nr(i) } } })))];
    expect(abgleichKandidaten({ weeks: w, eintraege: Array.from({ length: 25 }, (_, i) => ({ id: "d" + i, nummer: nr(i), zustand: "geprueft" })), heute: H })).toHaveLength(25);
    const gesamt = { schichten: [], zaehler: { geprueft: 3, passt: 3, abweichung: 0, nichtBesetzt: 0, offen: 0 } };
    const html = renderToStaticMarkup(createElement(BesetzungAbgleichAnsicht, { gesamt, uebrig: 2 }));
    expect(html).toContain("2 weitere Sicherungspläne sind hier nicht geprüft."); expect(html).not.toContain('data-urteil="entspricht"');
  });
  it("aucun dossier lu : « nicht geprüft », pas « keine Schicht »", () => {
    const html = renderToStaticMarkup(createElement(BesetzungAbgleichAnsicht, { gesamt: abgleichGesamt([]), fehler: true }));
    expect(html).toContain("Die Besetzung konnte nicht geprüft werden."); expect(html).not.toContain("nennt keine Schicht");
  });
});

it("B3 · une personne sur deux postes au Gleis ne compte qu'une fois ; Aufsicht et Bediener peuvent être la même", () => {
  const { dossier } = rechnen({});
  const pruefe = (pers) => thema(planKontrolle({ dossier, weeks: [woche(H, [kasten({ tage: { 1: {} }, pers })])], heute: H }).schichten[0], "personal");
  const z = pruefe([["150 SA", "Anna"], ["400 ATWS", "Emil"], ["425 HFE", "Bert Muster"], ["425 HFE", "bert  muster"]]);
  expect(z.find((x) => x.rolle === "posten_handschalter" && x.code === "rolle_fehlt")).toMatchObject({ soll: 2, ist: 1, fehlt: 1 });
  expect(z.some((x) => x.code === "person_doppelt")).toBe(true);
  const beide = pruefe([["150 SA", "Anna"], ["400 ATWS", "Anna"], ["425 HFE", "Bert"], ["425 HFE", "Carla"]]);
  expect(beide.some((x) => x.code === "rolle_fehlt")).toBe(false);
  expect(pruefe([["150 SA", "Anna"], ["400 ATWS", "Emil"], ["425 HFE", "Anna"], ["425 HFE", "Carla"]]).some((x) => x.code === "rolle_fehlt")).toBe(true);
});

describe("B4, B9, B13, B14 · le matériel et le Lager", () => {
  const LAGER = { inventar: [{ id: "a-wg", name: "Warngeber", kategorie: "atws_komponenten", einheit: "Stück", bestand: 100, mindest: 0, preis: 0 }], bewegungen: [], miete: [] };
  const lauf = ({ optionen = {}, weeks, lager = LAGER }) => {
    const r = rechnen({ optionen }); const liste = materialVon(r.plan, { optionen, modell: r.modell, weitereListen: weitereListenVon(r.modell, r.plan, optionen, { haus: {} }), schichten: W.schichtenZumPlan(weeks, r.modell.kopf).schichten });
    const abgleich = BL.lagerAbgleich(liste, lager, { weeks }); return { ...r, liste, abgleich, meldung: BL.lagerMeldung(abgleich, liste, { weeks }) };
  };
  const melden = (weeks, m) => { for (const z of m.zeilen) weeks.find((x) => x.tag === z.wochenTag).blocks[z.bi].mat.push({ ...z.zeile }); };
  it("B4 : la demande au Lager répétée n'ajoute rien, Lager lu ou non ; une Schicht ajoutée ensuite reçoit sa part", () => {
    for (const lager of [LAGER, null]) {
      const w = [woche(H, [kasten({ tage: { 1: {} } })])]; const o = { bedarf: { bleibtLiegen: false } };
      const erste = lauf({ weeks: w, lager, optionen: o }).meldung; expect(erste.zeilen.length).toBeGreaterThan(2); melden(w, erste);
      expect(lauf({ weeks: w, lager, optionen: o }).meldung.zeilen).toEqual([]);
      w[0].blocks.push(kasten({ tage: { 3: {} }, titel: "Andere" }));
      const zweite = lauf({ weeks: w, lager, optionen: o }).meldung.zeilen;
      expect(zweite.map((z) => z.schluessel)).toEqual(erste.zeilen.map((z) => z.schluessel)); expect(new Set(zweite.map((z) => z.bi))).toEqual(new Set([1]));
    }
  });
  it("B9 : ce qui reste posé ne manque pas le deuxième jour ; ce qui ne reste pas, si (témoin)", () => {
    for (const bleibtLiegen of [true, false]) {
      const w = [woche(H, [kasten({ tage: { 1: {}, 2: {} } })])]; const o = { bedarf: { bleibtLiegen } };
      const m = lauf({ weeks: w, optionen: o }).meldung; m.zeilen = m.zeilen.filter((z) => z.tag === 1); melden(w, m);
      w[0].blocks[0].mat.push({ tag: 2, name: "Kabelbinder", menge: "5", einheit: "Stück" });
      const zweiter = planKontrolle({ dossier: dossierMit({ optionen: o }).dossier, weeks: w, heute: H }).schichten[1];
      expect(thema(zweiter, "material").some((z) => z.code === "material_fehlt")).toBe(!bleibtLiegen);
    }
  });
  it("B13 : la réservation d'un Kasten sans titre d'une autre semaine compte", () => {
    const fremd = (mo) => woche(mo, [kasten({ tage: { 4: { sipla: "" } }, titel: "", addr: "Hamburg", mat: [{ tag: 4, artikelId: "a-wg", name: "Warngeber", menge: "90", einheit: "Stück" }] })]);
    const w = [woche(H, [kasten({ tage: { 1: {}, 6: {} }, titel: "" })]), fremd("2026-03-02"), fremd("2026-03-16")];
    expect(lauf({ weeks: w }).abgleich.zeilen.find((z) => z.artikel)).toMatchObject({ reserviertAndere: 90, frei: 10 });
  });
  it("B14 : un Bahnübergangsposten est une personne, ni matériel manquant ni commande au Lager", () => {
    const o = { sonder: { buep: { posten: 2, mittel: [], aktiv: true } } };
    const w = [woche(H, [kasten({ tage: { 1: {} }, mat: [{ tag: 1, name: "Kabelbinder", menge: "1", einheit: "Stück" }] })])];
    const s = planKontrolle({ dossier: dossierMit({ optionen: o }).dossier, weeks: w, heute: H }).schichten[0];
    expect(thema(s, "material").map((z) => z.position)).not.toContain("Bahnübergangsposten");
    expect(thema(s, "personal")).toContainEqual(expect.objectContaining({ code: "personal_sonder_offen", position: "Bahnübergangsposten", anzahl: 2 }));
    expect(lauf({ weeks: w, optionen: o }).meldung.zeilen.map((z) => z.zeile.name)).not.toContain("Bahnübergangsposten");
  });
});

describe("B6, B7, B8 · créer les Schichten depuis le plan", () => {
  const anlegen = (soll, datum, weeks) => W.schichtAusPlan({ soll, datum, heute: H, weeks, darf: true, akteur: "x" });
  it("B6 : le second clic ne crée pas une deuxième Schicht ; ni rejoué sur la semaine telle qu'elle est alors", () => {
    const { dossier } = dossierMit({}); const soll = sollvorgaben({ dossier }); const w = [woche(H, [])];
    const a = anlegen(soll, "2026-03-10", w), b = anlegen(soll, "2026-03-10", w);
    a.mutator(w[0]); b.mutator(w[0]); expect(w[0].blocks).toHaveLength(1);
    expect(anlegen(soll, "2026-03-10", w).fehler).toBe("anlegen_schon_da");
    w[0].blocks[0].days[1].uhrzeit = "18:00-22:00"; expect(anlegen(soll, "2026-03-10", w).fehler).toBeUndefined();   // une autre plage : une autre Schicht
  });
  it("B7 : la nuit du dernier jour, qui finit après « Außer Kraft », ne se crée pas", () => {
    const m = planMit({}); m.kopf.ausserKraft = { datum: "20.03.2026", uhrzeit: "06:00" }; m.abschnitte1[0].dauer = "09.03.2026 - 20.03.2026, täglich 22:00 - 05:00 Uhr";
    const soll = sollvorgaben({ dossier: dossierMit({ modell: m }).dossier }); const w = [woche(H, []), woche("2026-03-16", [])];
    const tage = S.serieTage({ soll, zeiten: arbeitszeiten(m), heute: H, weeks: w }).tage;
    expect(tage.at(-1)).toMatchObject({ datum: "2026-03-20", grund: "anlegen_teils_ausserhalb", vorwahl: false }); expect(tage.at(-2)).toMatchObject({ grund: null, vorwahl: true });
    expect(S.serieAusPlan({ soll, tage: ["2026-03-19", "2026-03-20"], heute: H, weeks: w, darf: true, akteur: "x" })).toMatchObject({ angelegt: 1, uebersprungen: [{ datum: "2026-03-20", grund: "anlegen_teils_ausserhalb" }] });
    expect(anlegen(soll, "2026-03-20", w).fehler).toBe("anlegen_teils_ausserhalb");
  });
  it("B8 : « werktags » : ni présélection ni « passt » le dimanche ; le samedi oui", () => {
    const m = planMit({}); m.abschnitte1[0].dauer = "09.03.2026 - 20.03.2026, werktags 08:00 - 16:00 Uhr"; const { dossier } = dossierMit({ modell: m });
    const t = S.serieTage({ soll: sollvorgaben({ dossier }), zeiten: arbeitszeiten(m), heute: H, weeks: [woche(H, [])] }).tage;
    expect(t.filter((x) => x.wt === 6 && x.vorwahl)).toEqual([]); expect(t.find((x) => x.wt === 5).vorwahl).toBe(true);
    const s = planKontrolle({ dossier, weeks: [woche(H, [kasten({ tage: { 5: {}, 6: {} } })])], heute: H }).schichten;
    expect(thema(s[0], "arbeitszeit").map((z) => z.code)).toEqual(["in_arbeitszeit"]); expect(thema(s[1], "arbeitszeit").map((z) => z.code)).toEqual(["schicht_ausserhalb_arbeitszeit"]);
  });
});

it("B8 bis (24.12) · « werktags » : die Feiertage des Bundeslandes der Baustelle sind keine Werktage; ohne Land nur die bundesweiten", async () => {
  const { keinWerktag } = await import("../werktag1224.js"); const sd = (land) => ({ baustellenAdrFelder: { "Bf Nord": { bundesland: land } } });
  const f = (d, land) => { const x = keinWerktag(d, { stammdaten: sd(land), namen: ["Bf Nord"] }); return x && x.grund + ":" + x.land; };
  expect([f("2026-06-04", "HE"), f("2026-06-04", "SN"), f("2026-06-04", ""), f("2026-04-03", ""), f("2026-04-05", "HE"), f("2026-06-06", "HE")]).toEqual(["feiertag:Hessen", null, null, "feiertag:", "sonntag:", null]);   // Fronleichnam, Karfreitag, Ostersonntag, ein Samstag
  // Freitag 20.03.2026 ist Werktag; der Plan wird auf die Karwoche gelegt: Karfreitag 03.04.2026
  const t = S.serieTage({ soll: { geltung: { von: "2026-03-30", bis: "2026-04-05" } }, heute: "2026-03-30", weeks: [woche("2026-03-30", [])], namen: ["Bf Nord"], stammdaten: sd("HE"),
    zeiten: { fenster: [{ art: "taeglich", werktags: true, vonTag: "2026-03-30", bisTag: "2026-04-05", vonZeit: "08:00", bisZeit: "16:00" }] } }).tage;
  expect(t.filter((x) => x.vorwahl).map((x) => x.datum)).toEqual(["2026-03-30", "2026-03-31", "2026-04-01", "2026-04-02", "2026-04-04"]); expect(t[4]).toMatchObject({ feiertag: true, grund: null });
});

it("B8 bis · die Schicht am Feiertag sagt, warum; dieselbe Schicht ohne den Zusatz « werktags » passt", async () => {
  const { kontrolleSatz } = await import("../hinweisTextKontrolle.js"); const M = "2026-03-30";
  const zeile = (dauer, stammdaten = null) => { const m = planMit({}); Object.assign(m.kopf, JSON.parse(JSON.stringify(m.kopf).replaceAll("20.03.2026", "30.06.2026").replaceAll("2026-03-20", "2026-06-30"))); m.abschnitte1[0].dauer = dauer; const { dossier } = dossierMit({ modell: m });
    return thema(planKontrolle({ dossier, weeks: [woche(M, [kasten({ tage: { 4: {} } })])], heute: M, stammdaten }).schichten[0], "arbeitszeit"); };
  const z = zeile("30.03.2026 - 10.04.2026, werktags 08:00 - 16:00 Uhr"); expect(z.map((x) => x.code)).toEqual(["schicht_an_feiertag"]);
  expect(kontrolleSatz(z[0])).toBe("Der 03.04.2026 ist ein gesetzlicher Feiertag: Der Sicherungsplan erlaubt die Arbeiten nach Abschnitt 1.4 nur werktags (30.03.2026 - 10.04.2026, werktags 08:00 - 16:00 Uhr).");
  expect(zeile("30.03.2026 - 10.04.2026, täglich 08:00 - 16:00 Uhr").map((x) => x.code)).toEqual(["in_arbeitszeit"]);
});

it("B12 · une Schicht annulée ne demande ni plan, ni matériel, ni heures ; le contrôle la montre encore", () => {
  const w = [woche(H, [kasten({ tage: { 1: {}, 2: { status: "Storniert" }, 3: { status: "Ausfallschicht unbezahlt" } } })])];
  expect(W.schichtenZumPlan(w, kopf()).schichten.map((s) => s.datum)).toEqual(["2026-03-10"]);
  expect(W.offeneSipla([woche(H, [kasten({ tage: { 2: { status: "Storniert" } } })])])).toEqual([]);
  expect(planKontrolle({ dossier: dossierMit({}).dossier, weeks: w, heute: H }).schichten.map((s) => s.entfaellt)).toEqual([false, true, true]);
});

describe("B10, B11, B15 · un même nombre partout, ou « offen »", () => {
  it("B10 : un capteur pas encore choisi est « offen » dans la calculation, pas zéro ; un câble de longueur inconnue aussi", () => {
    const { plan } = rechnen({ massnahme: 4, system: "se_minimel_95", optionen: { einschaltungWahl: "technisch" } });
    const b = { ...plan.blaetter[0], einschaltArt: "technisch", stueckliste: { ...plan.blaetter[0].stueckliste, detektoren: null, kabel: { ketteM: 30, gesamtM: null } } };
    const m = K.mengenAusPlan({ ...plan, blaetter: [b] });
    expect(m.detektor).toBeNull(); expect(m.kabel).toBeNull();
    expect(K.mengenAusPlan({ ...plan, blaetter: [{ ...b, einschaltArt: "handschalter" }] }).detektor).toBe(0);
  });
  it("B11 : Überwachungsposten : personnel, matériel et calculation disent le même nombre", () => {
    const u = { ueberwachungsposten: true };
    for (const gleise of [[agl({}), ngl({ nr: 1, unter: u }), ngl({ nr: 2, name: "9997-1, x", unter: u })], [agl({ massnahme: 7, v: 60, raeumzeitS: 10 }), ngl({ massnahme: 5, unter: u })]]) {
      const { plan } = rechnen({ gleise, raeumzeitS: 10, optionen: { posten: { ueberwachungspostenAnzahl: 1 } } });
      const personal = personalVon(plan).rollen.flatMap((r) => r.teile).filter((t) => t.grund === "ueberwachungsposten").reduce((n, t) => n + t.anzahl, 0);
      expect([personal, postenZahlen(plan, plan.blaetter).ueberwachungsposten, K.mengenAusPlan(plan).ueberwachungsposten]).toEqual([1, 1, 1]);
    }
  });
  it("B15 : un seul sens choisi au Handschalter : l'écart avec la feuille et le personnel est dit", () => {
    const o = { handschalter: { richtungen: { 0: "A" } } }; const r = rechnen({ optionen: o });
    expect(personalVon(r.plan).rollen.find((x) => x.rolle === "posten_handschalter").anzahl).toBe(2);
    const h = handschalterPlan(r.modell, r.plan, o.handschalter, {});
    expect(h.anzahlPosten).toBe(1); expect(h.hinweise).toContainEqual({ code: "hs_nur_eine_richtung", blatt: 0, richtung: "A" });
  });
});
