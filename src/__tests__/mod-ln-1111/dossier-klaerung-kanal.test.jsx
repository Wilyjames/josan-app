// ============================================================
//  MOD-LN 1111 · 20 à 27 — DOSSIER, EINGANGSTAFEL, KLÄRUNG, KANAL, ANFRAGE.
//  Chaque cas affirme l'ATTENDU ; tous étaient rouges avant leur correction.
//   ① un délai inconnu (`fristTage={null}`) devenait une échéance au dernier jour du chantier ;
//   ② Leistungszeitraum accepté : le dossier restait « eingereicht » et ne s'archivait pas ;
//   ③ « Rückgabe erhalten » puis refus : le refus n'apparaissait pas au dossier ;
//   ④ le Leistungszeitraum était vide sur chaque ligne de l'Eingangstafel ; la date
//     affichée (29.09.2026) ne se cherchait pas ;
//   ⑤ double tap sur « LN anfordern » : le Sakra recevait une « Erinnerung kritisch » ;
//   ⑥ répondre à une Klärung close la rouvrait ; la clore deux fois écrivait deux fois ;
//   ⑦ au 301e message, l'annonce épinglée disparaissait ;
//   ⑧ la cloche de phase portait le code brut (« rueckgabe_erhalten »).
//  DONNÉES INVENTÉES : « Probebau Nord », « Musterbahn AG », « P-Sakra ».
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";

const gefangen = vi.hoisted(() => ({ opt: null, liste: null }));
vi.mock("../../modules/ln/dossier.js", async (orig) => {
  const m = await orig();
  return { ...m, lnWarteschlange: (w, s, o) => { gefangen.opt = o; gefangen.liste = m.lnWarteschlange(w, s, o); return gefangen.liste; } };
});

import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { setActiveLang } from "../../i18n.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { emptyBlock } from "../../lib/woche.js";
import { lnKey } from "../../modules/ln/logic.js";
import { lnDossier, lnTagGedeckt, dossierStatusVonRec } from "../../modules/ln/dossier.js";
import { lnDossierRepository } from "../../modules/ln/dossierRepository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { kanalRepository, SAKRA_KANAL_KEY } from "../../modules/ln/kanalRepository.js";
import { gepinnteNachrichten } from "../../modules/ln/kanal.js";
import { klaerungRepository, offeneKlaerungen, KLAERUNG_KEY } from "../../modules/ln/klaerung.js";
import { lnAnfrageRepository } from "../../modules/ln/anfrageRepository.js";
import { eingangFiltern } from "../../modules/ln/eingangNavigation.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { postfachRechnen } from "../../modules/ln/postfachLage.js";
import LnDossier from "../../modules/ln/components/LnDossier.jsx";
import LnEingangTafel from "../../modules/ln/components/LnEingangTafel.jsx";

const TAG = "28.09-04.10.26";
const leer = () => ({ uhrzeit: "", kunde: "", anr: "", status: "", ln: "", re: "", pers: [] });
const tag = (ln = "") => ({ ...leer(), uhrzeit: "06:00-14:00", kunde: "Musterbahn AG", anr: "A-9001", ln });
const woche = (ln = "") => ({ tag: TAG, monday: "2026-09-28", blocks: [{
  titles: ["Probebau Nord", "Probebau Nord", "", "", "", "", ""],
  days: [tag(ln), tag(ln), leer(), leer(), leer(), leer(), leer()] }] });
const K0 = lnKey(TAG, 0, 0), K1 = lnKey(TAG, 0, 1);
const datei = (st, id) => ({ st, fileId: id, fname: id + ".pdf", ts: "2026-10-01T09:00:00Z", wer: "S" });

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setActiveLang("de"); setVerlaufAkteur(null); });

describe("MOD-LN 1111 · dossier, Eingangstafel, Klärung, Kanal, Anfrage", () => {
  it("① un délai inconnu reste inconnu : aucune échéance inventée", () => {
    renderToStaticMarkup(createElement(LnDossier, { weeks: [woche()], lnState: {}, rechnungen: [], fristTage: null }));
    expect("fristTage" in gefangen.opt).toBe(false);
    expect(gefangen.liste[0].frist).toBe(null);
    renderToStaticMarkup(createElement(LnDossier, { weeks: [woche()], lnState: {}, rechnungen: [], fristTage: 14 }));
    expect(gefangen.opt.fristTage, "témoin : un délai réglé passe toujours").toBe(14);
    expect(gefangen.liste[0].frist.tage).toBe(14);
  });

  it("② Leistungszeitraum accepté → dossier « akzeptiert », et il s'archive", async () => {
    await sSet("state:ln", { [K0]: datei("hochgeladen", "f1") });
    await lnManagementRepository.boxAkzeptieren({ tag: TAG, bi: 0, von: "2026-09-28", bis: "2026-09-29", vonD: 0, bisD: 1, tage: [0, 1], baustelle: "Probebau Nord", akteur: "LNM" });
    const st = await sGet("state:ln", {});
    expect([0, 1].map((d) => lnTagGedeckt(st, TAG, 0, d))).toEqual([true, true]);
    expect(lnDossier(woche("X"), 0, st).status).toBe("akzeptiert");
    const r = await lnDossierRepository.phaseSetzen({ key: K0, phase: "archiviert", grund: "fertig", akteur: "LNM" });
    expect(r.phase).toBe("archiviert");
  });

  it("② témoins : la croix du plan seule reste « eingereicht » ; un refus PLUS RÉCENT que la box n'est pas masqué", async () => {
    expect(lnDossier(woche("X"), 0, {}).status, "planX sans décision").toBe("eingereicht");
    const box = { bestaetigt: true, tage: [0, 1], ts: "2026-10-02T09:00:00Z" };
    const spaeter = { ...datei("abgelehnt", "f1"), pruefTs: "2026-10-03T09:00:00Z", motiv: "unleserlich" };
    const frueher = { ...datei("abgelehnt", "f1"), pruefTs: "2026-10-01T10:00:00Z", motiv: "unleserlich" };
    const tage = (rec) => lnDossier(woche("X"), 0, { [`${TAG}|0|box`]: box, [K0]: rec }).tage.map((t) => t.status);
    expect(tage(spaeter)).toEqual(["abgelehnt", "akzeptiert"]);
    expect(tage(frueher)).toEqual(["akzeptiert", "akzeptiert"]);
  });

  it("③ « Rückgabe erhalten » puis refus : le dossier dit « abgelehnt »", async () => {
    await sSet("state:ln", { [K0]: datei("hochgeladen", "f1"), [K1]: datei("hochgeladen", "f2") });
    await lnDossierRepository.phaseSetzen({ key: K0, phase: "rueckgabe_erhalten", akteur: "LNM" });
    let st = await sGet("state:ln", {});
    await lnManagementRepository.ablehnen({ key: K0, rec: st[K0], grundId: "", note: "unleserlich", akteur: "LNM", baustelle: "Probebau Nord", wer: "S", datum: "2026-09-28" });
    st = await sGet("state:ln", {});
    expect(st[K0].st).toBe("abgelehnt");
    expect(dossierStatusVonRec(st[K0])).toBe("abgelehnt");
    expect(lnDossier(woche(), 0, st).status).toBe("abgelehnt");
    expect(dossierStatusVonRec({ st: "abgelehnt", phase: "in_korrektur" }), "témoin : la correction en cours garde sa phase").toBe("in_korrektur");
  });

  it("④ l'Eingangstafel écrit le Leistungszeitraum, et la date se cherche comme elle s'affiche", () => {
    const b = emptyBlock();
    b.titles[1] = "P-Baustelle Nord"; b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "P-Kunde", anr: "A-N1" };
    b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    const welt = postfachRechnen({ dokumente: [], weeks: [{ tag: TAG, monday: "2026-09-28", blocks: [b] }],
      lnState: { [lnKey(TAG, 0, 1)]: { st: "geprueft", fileId: "f1", fname: "nord.pdf", ts: "2026-10-28T10:00:00.000Z", quelle: "sakra", wer: "P-Sakra", von: "2026-09-29", bis: "2026-09-29", tage: [1] } } });
    const html = renderToStaticMarkup(createElement(LnEingangTafel, { lesung: welt.lesung, kaesten: welt.kaesten }));
    expect(/data-testid="ln-eingang-zeile-meta">([^<]*)</.exec(html)[1])
      .toBe("A-N1 · P-Kunde · 29.09.26 – 29.09.26 · KW 40 / 2026 · P-Sakra · nord.pdf");
    for (const suche of ["2026-09-29", "29.09.2026", "29.09.26", "29.09."]) expect(eingangFiltern(welt.lesung.dossiers, { suche }), suche).toHaveLength(1);
    expect(eingangFiltern(welt.lesung.dossiers, { suche: "30.09.2026" })).toHaveLength(0);
  });

  it("⑤ « LN anfordern » : le même geste deux fois = une demande ; le geste suivant, délibéré, reste une Mahnung", async () => {
    const spy = vi.spyOn(notificationsRepository, "sende");
    const arg = { key: `${TAG}|0|box`, tag: TAG, bi: 0, titel: "Probebau", anr: "A-9001", von: "2026-09-28", bis: "2026-09-29",
      wer: "LNM", empfaenger: [{ id: "m1", name: "Sakra Eins" }], ganzesTeam: false };
    // La clef que le hook pose : l'état que l'écran voyait (aucune demande → « neu », puis le compte des Mahnungen).
    const hook = readFileSync(new URL("../../modules/ln/hooks.js", import.meta.url), "utf8");
    expect(hook).toContain('clientRequestId: `anf:${box.key}:${((queryClient.getQueryData(LNANFRAGE_QK) || []).find((x) => x && x.key === box.key && x.status === "offen") || {}).mahnungen ?? "neu"}`');
    const klef = (liste) => `anf:${arg.key}:${((liste || []).find((x) => x && x.key === arg.key && x.status === "offen") || {}).mahnungen ?? "neu"}`;
    const vu = await lnAnfrageRepository.list();
    const [a, b] = await Promise.all([lnAnfrageRepository.anfordern({ ...arg, clientRequestId: klef(vu) }), lnAnfrageRepository.anfordern({ ...arg, clientRequestId: klef(vu) })]);
    await new Promise((r) => setTimeout(r, 20));
    expect([a.mahnungen, b.mahnungen]).toEqual([0, 0]);
    expect(spy.mock.calls.map((c) => c[0].titel)).toEqual(["Leistungsnachweis angefordert"]);
    const c = await lnAnfrageRepository.anfordern({ ...arg, clientRequestId: klef(await lnAnfrageRepository.list()) });
    expect(c.mahnungen, "écran rafraîchi, nouveau clic : une Mahnung (be-2409 ⑤)").toBe(1);
    spy.mockRestore();
  });

  it("⑥ Klärung close : une réponse tardive est refusée, la même décision rejouée n'écrit rien", async () => {
    const k = await klaerungRepository.fragen({ ref: { weekTag: TAG, bi: 0, tag: 1 }, baustelle: "B", frage: "Wer war da?" }, "LNM");
    await klaerungRepository.abschliessen(k.id, "Akzeptiert", "LNM");
    await expect(klaerungRepository.antworten(k.id, "Anton war da", "EL")).rejects.toThrow("Diese Klärung ist bereits abgeschlossen");
    const l = await sGet(KLAERUNG_KEY, []);
    expect(l[0].status).toBe("abgeschlossen");
    expect(offeneKlaerungen(l)).toHaveLength(0);
    await Promise.all([klaerungRepository.abschliessen(k.id, "Akzeptiert", "LNM"), klaerungRepository.abschliessen(k.id, "Akzeptiert", "LNM")]);
    expect((await verlaufListe()).filter((e) => e.aktion === "klaerung_abgeschlossen")).toHaveLength(1);
    await klaerungRepository.abschliessen(k.id, "Abgelehnt nach Rücksprache", "LNM");
    expect((await sGet(KLAERUNG_KEY, []))[0].entscheidung, "une AUTRE décision reste une correction qui s'écrit").toBe("Abgelehnt nach Rücksprache");
  });

  it("⑦ le 301e message ne fait pas tomber l'annonce épinglée", async () => {
    const a = await kanalRepository.senden({ text: "Ansage: LN bis Freitag", vonName: "GF", vonRolle: "chefin", vonId: "drole:chefin" });
    await kanalRepository.pinnen({ id: a.msg.id, on: true });
    const s = await sGet(SAKRA_KANAL_KEY, {});
    const viele = Array.from({ length: 299 }, (_, i) => ({ id: "x" + i, text: "t" + i, vonId: "ma" + i, ts: new Date(Date.now() + i + 1).toISOString(), gelesenVon: [] }));
    await sSet(SAKRA_KANAL_KEY, { messages: [...s.messages, ...viele] });
    await kanalRepository.senden({ text: "Nr. 301", vonName: "S", vonRolle: "sakra", vonId: "ma-z" });
    const nach = await sGet(SAKRA_KANAL_KEY, {});
    expect(gepinnteNachrichten(nach)).toHaveLength(1);
    expect(nach.messages.filter((m) => !m.gepinnt).length, "la borne tient pour les messages ordinaires").toBe(300);
    expect(nach.messages.some((m) => m.text === "Nr. 301")).toBe(true);
  });

  it("⑧ la cloche de phase dit le mot de l'état", async () => {
    const spy = vi.spyOn(notificationsRepository, "sende");
    await sSet("state:ln", { [K0]: datei("hochgeladen", "f1") });
    await lnDossierRepository.phaseSetzen({ key: K0, phase: "rueckgabe_erhalten", akteur: "LNM" });
    expect(spy.mock.calls[0][0].titel).toBe("Leistungsnachweis: Rückgabe erhalten");
    spy.mockRestore();
  });
});
