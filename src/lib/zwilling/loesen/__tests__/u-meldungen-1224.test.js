// ZWILLING-SMART-4 · 24.12 — les boutons des Meldungen et des Abläufe, par le contrat (register, ausfuehren) et les VRAIES portes, backend en mémoire :
// exactement les lignes montrées, relu avant d'être « fait », repris et relu. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, sGet, sSet, setDemo, setGlobalDemo } from "../../../storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { LOESUNGEN, PROFIL_NAME, glockenIds, nachrichtVon, profilVon, schrittVon } from "../u-meldungen.js";
import { TUEREN, meldungenSchliessen } from "../u-meldungen-tueren.js";
import { dingRein, loesungFehler } from "../vertrag.js";
import { knoepfeFuer } from "../register.js";
import { ausfuehren, zuruecknehmen } from "../ausfuehren.js";
import { notificationsRepository as N, _resetDemo } from "../../../../modules/notifications/repository.js";
import { koordinationRepository as K } from "../../../../modules/koordination/repository.js";
import { dispoGruppeRepository as G } from "../../../../modules/dispoteam/gruppe.js";
import { gruppeLaden, gruppeLeeren } from "../../../../modules/dispoteam/gruppeSpeicher.js";

const A = vi.hoisted(() => ({ liste: vi.fn(), weitergeben: vi.fn() }));
vi.mock("../../../../modules/tagesbericht/ablaufRepository.js", async (echt) => ({ ...(await echt()), ablaufGesten: A }));

const WER = { drole: "einsatzleiter", name: "Übungsleitung", id: null, schreibRechte: null, jetzt: new Date("2026-12-24T10:00:00Z") };
const M = (id, dran = "Fuhrpark", auch = []) => ({ id: `signal:${id}`, auch: auch.map((x) => `signal:${x}`), name: `Meldung ${id}`, dran });
const worte = (u, d, wer = WER) => knoepfeFuer(u, d, wer).knoepfe, tu = (ursache, loesung, dinge, eingabe, wer = WER) => ausfuehren({ ursache, loesung, dinge, eingabe, wer });
const glocke = async (drole = "einsatzleiter") => new Map((await N.list({ art: "dispo", drole })).map((n) => [n.id, n]));
const laeute = async (...l) => { for (const id of l) await N.sende({ id, an: "dispo:einsatzleiter", typ: "kein_checkin", prioritaet: "wichtig", titel: `Übung ${id}`, text: "Übung" }); };
const welt = (demo = true) => { setDemo(demo); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); _readFromFuerBank({}); };
beforeEach(() => { welt(); vi.restoreAllMocks(); });

describe("les identifiants et les mots", () => {
  it("les copies réunies comptent, un groupe sans cloche non ; une chaîne porte ses « : » ; le profil vient des mots de la page", () => {
    expect(glockenIds(M("a", "", ["a", "b"]))).toEqual(["a", "b"]); expect(glockenIds({ id: "signal:abwesenheit", auch: ["signal:c"] })).toEqual(["c"]); expect(glockenIds({ id: "ablauf:x:1" })).toEqual([]);
    expect(schrittVon({ id: "ablauf:kette:funktion_folge:tuev:2026:3" })).toEqual({ ketteId: "kette:funktion_folge:tuev:2026", nr: 3 }); expect(schrittVon({ id: "ablauf:fertig:k:1" })).toBeNull();
    expect(["Geschäftsführung", "LN-Management", "Statistik und Rechnung", "Lohnbuchhaltung", "Eva Muster"].map(profilVon)).toEqual(["chefin", "lnb", "statistiker", null, null]);
    expect(nachrichtVon({ id: "dringend:x", name: "Deine dringende Nachricht an alle" })).toEqual({ art: "mein_alle", id: "x" }); expect(nachrichtVon({ id: "gruppe:erinnerung:e1" })).toEqual({ art: "erinnerung", id: "e1" });
    expect(dingRein({ ...M("a", "Fuhrpark", ["a"]), html: "<b>" })).toEqual({ id: "signal:a", name: "Meldung a", auch: ["signal:a"], dran: "Fuhrpark" });
  });
  it("chaque solution est entière, chaque porte existe, aucune phrase ne casse à 1 ou à 2", () => {
    for (const l of LOESUNGEN) { expect(loesungFehler(l), l.id).toEqual([]); expect(typeof TUEREN[l.porte], l.porte).toBe("function"); }
    for (const drole of [...Object.keys(PROFIL_NAME)]) for (const u of ["ablauf", "spaet", "offen", "alt", "nachricht", "anders", "kenntnis"]) for (const d of [[M("a")], [M("a"), M("b", "Verwaltung")], [{ id: "x:1", name: "Etwas", dran: "Eva Muster" }], [{ id: "gruppe:neu", dran: "Du" }], [{ id: "ablauf:k:1", name: "TÜV", dran: "Fuhrpark" }]]) {
      const l = worte(u, d, { ...WER, drole }); expect(l.filter((x) => x.haupt), `${u} ${drole}`).toHaveLength(1); for (const x of l) { expect(x.knopf + x.wirkung).not.toMatch(/undefined|#|\b1 [A-Z]|0 Abt/); expect(x.wirkung).toMatch(/\.$/); }
    }
  });
  it("un Ablauf chez un autre : « Fuhrpark jetzt erinnern » ; chez moi : « Schritt erledigt, weitergeben »", () => {
    const d = [{ id: "ablauf:k:1", name: "TÜV", dran: "Fuhrpark" }]; expect(worte("ablauf", d).map((x) => x.knopf)).toEqual(["Fuhrpark jetzt erinnern", "Aufgabe an Fuhrpark"]); expect(worte("ablauf", d, { ...WER, drole: "fuhrpark" })[0].knopf).toBe("Schritt erledigt, weitergeben");
    expect(worte("offen", [M("a"), M("b"), M("c")]).map((x) => x.knopf)).toEqual(["Alle 3 bestätigen", "Fuhrpark jetzt erinnern", "Aufgabe an Fuhrpark"]); expect(worte("offen", [M("a")], { ...WER, drole: "qm" }).map((x) => x.knopf)).toEqual(["Bestätigen", "Fuhrpark jetzt erinnern", "Hinweis an die Geschäftsführung"]);
  });
});

describe("un appui, relu dans la base en mémoire", () => {
  it("« Alle 2 bestätigen » : ces lignes et leurs copies, rien d'autre ; la cloche d'un autre dit sa raison ; Rückgängig relu", async () => {
    welt(false); await laeute("a", "a2", "b", "fremd"); const d = [M("a", "", ["a", "a2"]), M("b"), M("weg")];
    const r = await tu("alt", "alt-bestaetigen", d); expect(r).toMatchObject({ ok: true, getan: ["signal:a", "signal:b"], nicht: [["signal:weg", "Diese Meldung gehört jemand anderem."]], text: "2 Meldungen bestätigt, 11:00" });
    const b = async () => { const m = await glocke(); return ["a", "a2", "b", "fremd"].map((i) => !!m.get(i).bestaetigt_am); }; expect(await b()).toEqual([true, true, true, false]);
    expect(await zuruecknehmen(r.zurueck, r.getan, WER)).toMatchObject({ ok: true, text: "Zurückgenommen, 11:00" }); expect(await b()).toEqual([false, false, false, false]);
    const k = await tu("kenntnis", "kenntnis-gelesen", [M("fremd")]); expect((await glocke()).get("fremd").gelesen_am).toBeTruthy(); await zuruecknehmen(k.zurueck, k.getan, WER); expect((await glocke()).get("fremd").gelesen_am).toBeFalsy();
  });
  it("un refus, un silence, une lecture morte : pas « fait » ; un retour qui n'a pas tenu se dit", async () => {
    await laeute("gut", "kaputt", "stumm"); const echt = N.bestaetigen.bind(N); vi.spyOn(N, "bestaetigen").mockImplementation(async (w, id) => { if (id === "kaputt") throw new Error("42501"); if (id === "gut") return echt(w, id); });
    const d = ["gut", "kaputt", "stumm"].map((i) => M(i)), r = await tu("offen", "offen-bestaetigen", d); expect(r.getan).toEqual(["signal:gut"]); expect(r.nicht).toEqual([["signal:kaputt", "42501"], ["signal:stumm", "Nicht bestätigt: Die Antwort des Servers fehlt."]]);
    vi.spyOn(N, "quittungZuruecknehmen").mockResolvedValue(undefined); expect(await zuruecknehmen(r.zurueck, r.getan, WER)).toMatchObject({ ok: false, text: "1 Meldung ließ sich nicht zurücknehmen." });
    vi.spyOn(N, "list").mockRejectedValue(new Error("503")); expect(await tu("offen", "offen-bestaetigen", d)).toMatchObject({ ok: false, getan: [], text: "Nichts bestätigt" });
  });
  it("erinnern : une Nachricht par Abteilung, qui nomme tout ; deux appuis, une seule ; Rückgängig la retire", async () => {
    const d = [M("a"), M("b"), M("c", "Verwaltung")], r = await tu("spaet", "spaet-erinnern", d); await tu("spaet", "spaet-erinnern", d); expect(r).toMatchObject({ getan: d.map((x) => x.id), text: "Fuhrpark, Verwaltung erinnert, 11:00" });
    const e = async (p) => [...(await glocke(p)).values()].filter((n) => n.id.startsWith("zw-erinnerung:")).map((n) => n.text); expect(await e("fuhrpark")).toEqual(["Übungsleitung erinnert dich: Meldung a, Meldung b."]); expect(await e("verwaltung")).toHaveLength(1);
    await zuruecknehmen(r.zurueck, r.getan, WER); expect([...(await e("fuhrpark")), ...(await e("verwaltung"))]).toEqual([]);
  });
  it("Aufgabe : une par Abteilung, avec sa Frist ; Rückgängig la supprime, sauf si quelqu'un y travaille", async () => {
    const d = [M("a"), M("b")], t = async () => (await K.uebersicht({ drole: "einsatzleiter" })).todos.filter((x) => /^2 Punkte klären/.test(x.titel)), r = await tu("anders", "anders-aufgabe-dran", d); expect(r.text).toBe("Aufgabe an Fuhrpark, 11:00");
    expect(await t()).toMatchObject([{ besitzerRolle: "fuhrpark", deadline: "2026-12-25", titel: "2 Punkte klären: Meldung a, Meldung b" }]); expect(await zuruecknehmen(r.zurueck, r.getan, WER)).toMatchObject({ ok: true }); expect(await t()).toEqual([]); expect([...(await glocke("fuhrpark")).values()].filter((n) => n.typ === "aufgabe_zugewiesen" && /Meldung a/.test(n.text))).toEqual([]);
  });
  it("Schritt erledigt : la porte des Abläufe juge ; un pas disparu ou d'un autre reste, avec sa raison ; pas de faux « Rückgängig »", async () => {
    const F = { ...WER, drole: "fuhrpark" }; A.liste.mockResolvedValue({ ketten: [{ kette: { id: "k:1" }, lage: [{ nr: 1, stand: "offen", aufgabe: { id: "t1" } }, { nr: 2, stand: "offen", aufgabe: { id: "t2" } }] }] });
    const w = A.weitergeben.mockImplementation(async ({ aufgabeId }) => (aufgabeId === "t2" ? { erledigt: "t2", weitergegeben: "t3" } : { refus: { text: "Dieser Schritt ist nicht deine Aufgabe." } })), d = ["k:1:2", "k:1:1", "k:9:1"].map((x) => ({ id: `ablauf:${x}`, name: "TÜV", dran: "Fuhrpark" }));
    const { TUEREN: TM } = await import("../u-meldungen-tueren.js"), alleIds = d.map((x) => x.id); expect(await TM.schrittKann({ dinge: alleIds }, F)).toEqual(["ablauf:k:1:2", "ablauf:k:1:1"]);   // le pas disparu ne montre plus le bouton ; pas lu : on ne sait pas
    expect(await tu("ablauf", "ablauf-erledigen", d, "", F)).toMatchObject({ getan: ["ablauf:k:1:2"], nicht: [["ablauf:k:1:1", "Dieser Schritt ist nicht deine Aufgabe."], ["ablauf:k:9:1", "Diesen Schritt gibt es nicht mehr."]], text: "1 Schritt erledigt und weitergegeben, 11:00", zurueck: null }); expect(w).toHaveBeenCalledTimes(2);
    expect((await tu("ablauf", "ablauf-erledigen", d)).ok).toBe(false); expect(w).toHaveBeenCalledTimes(2);
  });
  it("une chose réglée ailleurs emporte ses Meldungen", async () => { await laeute("a", "b"); expect((await meldungenSchliessen([M("a"), { id: "fahrzeug:1" }])).ids).toEqual(["a"]); const m = await glocke(); expect([m.has("a"), m.has("b")]).toEqual([false, true]); });
});

describe("la Gruppe, sur place", () => {
  const ICH = { email: "uebung-a@example.invalid" }, B = { email: "uebung-b@example.invalid" }, PROFILE = { a: { ...ICH, name: "Übung A", drole: "einsatzleiter" }, b: { ...B, name: "Übung B", drole: "fuhrpark" } };
  const neu = { id: "gruppe:neu", name: "Gruppe der Disposition", dran: "Du" }, mein = { id: "gruppe:n2", name: "Deine Nachricht an die Disposition", dran: "Wer sie noch nicht gelesen hat" }, g = async () => (await G.lesen(ICH, PROFILE)).nachrichten;
  it("Gelesen, Antwort senden puis Rückgängig, et « Wer nicht gelesen hat, jetzt erinnern »", async () => {
    await G.senden(B, "n1", { text: "Übung" }); await G.senden(ICH, "n2", { text: "Von mir" }); gruppeLeeren(); expect(await tu("nachricht", "nachricht-lesen", [neu])).toMatchObject({ ok: false, text: expect.stringContaining("Gerade nicht gelesen") }); await gruppeLaden(ICH, PROFILE);
    const l = worte("nachricht", [neu]); expect(l[0]).toMatchObject({ id: "nachricht-lesen", knopf: "Gelesen" }); expect(l.find((x) => x.id === "nachricht-antworten").eingabe).toEqual([{ id: "f0", art: "text", wort: "Antwort", vor: "Gelesen, ich kümmere mich darum.", quelle: false }]);
    const r = await tu("nachricht", "nachricht-antworten", [neu], "Mache ich."); expect(r).toMatchObject({ getan: ["gruppe:neu"], text: "In der Gruppe geantwortet, 11:00" }); expect((await g()).map((n) => n.text)).toContain("Mache ich."); expect((await g()).find((n) => n.id === "n1").gelesenAm).toHaveProperty([ICH.email]);
    await zuruecknehmen(r.zurueck, r.getan, WER); expect(await g()).toHaveLength(2);
    await G.senden(B, "n3", { text: "Noch eine" }); expect(await tu("nachricht", "nachricht-lesen", [neu, mein])).toMatchObject({ getan: ["gruppe:neu"] }); expect((await g()).find((n) => n.id === "n3").gelesenAm).toHaveProperty([ICH.email]);
    expect(worte("nachricht", [mein])[0].id).toBe("nachricht-nochmal"); expect(await tu("nachricht", "nachricht-nochmal", [mein])).toMatchObject({ getan: ["gruppe:n2"], text: "Fuhrpark erinnert, 11:00" }); expect([...(await glocke("fuhrpark")).values()].filter((n) => /^zw-/.test(n.id)).map((n) => n.titel)).toEqual(["Bitte lies die Gruppe der Disposition"]);
  });
});

describe("les messages des Mitarbeiter et le Postfach, sur place", () => {
  const msg = (id, maId, name, mehr = {}) => ({ id, maId, name, from: "ma", topic: "allgemein", text: "Erfunden", ts: "2026-12-23T08:00:00Z", rd: false, rm: true, ...mehr }), Z = (id, name) => ({ id: `mitteilung:${id}`, name: `Nachricht von ${name}`, dran: "Du" });
  const lies = async () => (await sGet("state:msgs", [])) || [];
  it("Gelesen et Antwort senden : le message choisi seulement, une réponse et une cloche par personne ; Rückgängig, sauf si la personne l'a lue", async () => {
    await sSet("state:msgs", [msg("m:1", "ma-1", "Übung Eins"), msg("m2", "ma-1", "Übung Eins"), msg("m3", "ma-2", "Übung Zwei"), msg("m4", "ma-3", "Übung Drei")]); const d = [Z("m_1", "Übung Eins"), Z("m2", "Übung Eins"), Z("m3", "Übung Zwei")];
    expect(worte("nachricht", d).map((x) => x.knopf).slice(0, 2)).toEqual(["Alle 3 gelesen", "Allen 3 antworten"]); const rd = async () => (await lies()).filter((m) => m.from === "ma").map((m) => m.rd);
    let r = await tu("nachricht", "nachricht-lesen", [d[0]]); expect(r).toMatchObject({ getan: ["mitteilung:m_1"], text: "1 Nachricht gelesen, 11:00" }); expect(await rd()).toEqual([true, false, false, false]); await zuruecknehmen(r.zurueck, r.getan, WER); expect(await rd()).toEqual([false, false, false, false]);
    r = await tu("nachricht", "nachricht-antworten", d, "Mache ich."); expect(r).toMatchObject({ getan: d.map((x) => x.id), text: "2 Personen haben deine Antwort, 11:00" }); expect((await lies()).filter((m) => m.from === "dispo").map((m) => [m.maId, m.text, m.von, m.topic])).toEqual([["ma-1", "Mache ich.", "Übungsleitung", "allgemein"], ["ma-2", "Mache ich.", "Übungsleitung", "allgemein"]]); expect(await rd()).toEqual([true, true, true, false]);
    const ma = async (id) => (await N.list({ art: "ma", id })).filter((n) => n.typ === "mitteilung" && /Mache ich/.test(n.text)); expect([(await ma("ma-1")).length, (await ma("ma-2")).length]).toEqual([1, 1]);
    expect(await zuruecknehmen(r.zurueck, r.getan, WER)).toMatchObject({ ok: true }); expect((await lies()).filter((m) => m.from === "dispo")).toEqual([]); expect(await rd()).toEqual([false, false, false, false]); expect((await ma("ma-1")).length).toBe(0);
    r = await tu("nachricht", "nachricht-antworten", [d[2]], "Ja."); await sSet("state:msgs", (await lies()).map((m) => (m.from === "dispo" ? { ...m, rm: true } : m))); expect(await zuruecknehmen(r.zurueck, r.getan, WER)).toMatchObject({ ok: false, text: expect.stringContaining("schon gelesen") }); expect((await lies()).some((m) => m.text === "Ja.")).toBe(true);
  });
  it("un thème que le profil ne lit pas, un message disparu, « weitere Nachrichten » : rien n'est touché, la raison est dite", async () => {
    await sSet("state:msgs", [msg("l1", "ma-1", "Übung Eins", { topic: "lohn" })]); const F = { ...WER, drole: "fuhrpark" }; expect((await tu("nachricht", "nachricht-lesen", [Z("l1", "Übung Eins"), Z("weg", "X")], "", F)).nicht).toEqual([["mitteilung:l1", "Dein Profil liest dieses Thema nicht."], ["mitteilung:weg", "Diese Nachricht gibt es nicht mehr."]]); expect((await lies())[0].rd).toBe(false);
    await sSet("state:msgs", [msg("l:1", "ma-1", "Übung Eins", { topic: "lohn" }), msg("l2", "ma-2", "Übung Zwei")]); const alle = ["mitteilung:l_1", "mitteilung:l2", "mitteilung:weg", "dringend:x"]; expect(await TUEREN.nachrichtMeine({ dinge: alle }, F)).toEqual(alle.slice(1)); expect(await TUEREN.nachrichtMeine({ dinge: ["dringend:x"] }, F)).toBe(null);   // JUMEAU-3 25.12 : fremdes Thema, kein Knopf
    expect(worte("nachricht", [Z("rest", "")]).map((x) => x.id)).toEqual(["aufgabe-nachricht"]); expect(worte("nachricht", [{ id: "postfach:a_verwaltung_x", dran: "Verwaltung", grund: "Zuletzt hat der Mitarbeiter geschrieben, das Büro noch nicht" }])[0].id).toBe("nachricht-antworten");
  });
  it("Postfach : le fil de l'Abteilung est lu, puis on y répond ; Rückgängig retire la réponse", async () => {
    const { chatRepository: C } = await import("../../../../modules/chat/repository.js"), { abteilungKonvId } = await import("../../../../modules/chat/logic.js"), V = { ...WER, drole: "verwaltung", id: "konto-ueb" }; await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-1", name: "Übung Eins" }] });
    const k = abteilungKonvId("verwaltung", "Übung Eins"); await C.senden(k, { text: "Frage", vonId: "ma-1", vonName: "Übung Eins" }); const d = [{ id: `postfach:${k}`, name: "Übung Eins an Verwaltung", dran: "Verwaltung", grund: "1 Nachricht noch nicht gelesen" }];
    const r = await tu("nachricht", "nachricht-antworten", d, "Kommt morgen.", V); expect(r, JSON.stringify(r)).toMatchObject({ getan: [d[0].id], text: "1 Person hat deine Antwort, 11:00" }); const t = async () => (await C.nachrichten(k)).filter((m) => !m.zurueckgezogen).map((m) => m.text); expect(await t()).toEqual(["Frage", "Kommt morgen."]);
    expect(await zuruecknehmen(r.zurueck, r.getan, V)).toMatchObject({ ok: true }); expect(await t()).toEqual(["Frage"]);
  });
});

describe("de la ville à la porte, par le canal", () => {
  it("eine fremde Meldung hat keinen Knopf « Bestätigen » (JUMEAU-2 25.12)", async () => {
    const { ALLE_TUEREN } = await import("../tueren.js"); welt(false); await laeute("a", "a2");
    expect(await ALLE_TUEREN.meldungMeine({ dinge: ["signal:a", "signal:fremd", "zeile:x"], auch: { "signal:a": ["signal:a", "signal:a2"] } }, WER)).toEqual(["signal:a"]); expect(await ALLE_TUEREN.meldungMeine({ dinge: ["signal:a"], auch: { "signal:a": ["signal:fremd"] } }, WER)).toEqual([]);
  });
  it("la ligne réunie nomme ses copies ; la page dit la chose, l'app confirme toutes ses cloches et garde le retour", async () => {
    const { loesenForm } = await import("../../../../modules/planspielFassung/direkt/bauer/loesen.js"), { empfangNeu } = await import("../../../../modules/planspielFassung/loesen/empfang.js"); welt(false); await laeute("a", "a2", "b");
    const F = loesenForm({ o: [{ z: "w" }, { z: "w" }] }, [[{ o: { id: "signal:a", auch: ["signal:a", "signal:a2"] } }], [{ o: { id: "signal:b", auch: ["signal:b"] } }]]); expect([F.i, F.a]).toEqual([{ 0: "signal:a", 1: "signal:b" }, { "signal:a": ["signal:a", "signal:a2"] }]);
    const post = [], annehmen = empfangNeu({ wer: () => WER, erinnert: async () => ({}), darf: () => true }), ruf = (m) => annehmen({ v: 1, ...m }, (x) => post.push(x)), dinge = [{ id: "signal:a", name: "Meldung a", dran: "Fuhrpark", auch: F.a["signal:a"] }];
    await ruf({ nr: "1", art: "loesung-lesen", ursache: "offen", dinge }); expect(post[0].knoepfe.map((k) => [k.knopf, k.kurz])).toEqual([["Bestätigen", "Bestätigen"], ["Fuhrpark jetzt erinnern", "Erinnern"], ["Aufgabe an Fuhrpark", "Aufgabe geben"]]);
    await ruf({ nr: "2", art: "loesung-tun", ursache: "offen", loesung: "offen-bestaetigen", dinge }); expect(post.at(-1)).toMatchObject({ art: "loesung-stand", ok: true, zurueck: true, text: "1 Meldung bestätigt, 11:00" }); const b = async () => { const m = await glocke(); return ["a", "a2", "b"].map((i) => !!m.get(i).bestaetigt_am); }; expect(await b()).toEqual([true, true, false]);
    await ruf({ nr: "3", art: "loesung-zurueck", von: "2" }); expect(post.at(-1)).toMatchObject({ ok: true, zurueckgenommen: true }); expect(await b()).toEqual([false, false, false]);
  });
});
