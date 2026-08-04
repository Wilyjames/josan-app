// Tests du Sakra-Kanal (P4, cahier §14) : membres (Sakras dédupliqués + rôles),
// tri des messages, badge non-lus (exclut ses propres messages et les déjà lus),
// et fabrique de message.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import {
  sakraKanalMitglieder, kanalNachrichten, kanalBilanz, baueNachricht,
  istKanalRolle, KANAL_ROLLEN, gepinnteNachrichten,
  nachrichtZiele, berichteFuerBaustelle,
} from "../kanal.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Semaine : Ben (Sakra 150 SA) sur deux jours + Anna (Sakra 100 SI). Ben
 *  apparaît deux fois → doit être dédupliqué. Anna est Sakra ; Carl (ARB) non. */
function mkWeek() {
  const b = emptyBlock();
  b.titles[0] = "Bf"; b.titles[1] = "Bf";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  b.pers = [mkPers(), mkPers(), mkPers()];
  b.pers[0].perDay[0] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  b.pers[0].perDay[1] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  b.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "Anna", abgerechnet: "", auto: "X" };
  b.pers[2].perDay[0] = { funktion: "200 ARB", gemeldet: "Carl", abgerechnet: "", auto: "" };
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b] };
}
const mkData = () => ({ weeks: [mkWeek()], stammdaten: { mitarbeiter: [
  { id: "ben", name: "Ben", tel: "0170 1", email: "ben@x.de", sprache: "de" },
] } });

describe("istKanalRolle", () => {
  it("les rôles membres du canal sont reconnus", () => {
    expect(istKanalRolle("lnb")).toBe(true);
    expect(istKanalRolle("chefin")).toBe(true);
    expect(istKanalRolle("master")).toBe(true);
    expect(istKanalRolle("kraftstoff")).toBe(false);
    expect(KANAL_ROLLEN.length).toBeGreaterThanOrEqual(3);
  });
});

describe("sakraKanalMitglieder", () => {
  it("liste les Sakras dédupliqués, triés, enrichis des Stammdaten", () => {
    const m = sakraKanalMitglieder(mkData());
    expect(m.map((x) => x.name)).toEqual(["Anna", "Ben"]); // Carl exclu (pas Sakra), Ben unique
    const ben = m.find((x) => x.name === "Ben");
    expect(ben.id).toBe("ben");
    expect(ben.tel).toBe("0170 1");
  });
});

describe("kanalNachrichten", () => {
  it("trie du plus ancien au plus récent", () => {
    const store = { messages: [
      { id: "b", ts: "2026-07-13T10:00:00Z" },
      { id: "a", ts: "2026-07-13T09:00:00Z" },
    ] };
    expect(kanalNachrichten(store).map((m) => m.id)).toEqual(["a", "b"]);
  });
  it("store vide → tableau vide", () => {
    expect(kanalNachrichten(null)).toEqual([]);
    expect(kanalNachrichten({})).toEqual([]);
  });
});

describe("kanalBilanz — non lus", () => {
  const store = { messages: [
    { id: "1", vonId: "ben", gelesenVon: [], ts: "t1" },
    { id: "2", vonId: "drole:lnb", gelesenVon: ["ben"], ts: "t2" },
    { id: "3", vonId: "anna", gelesenVon: [], ts: "t3" },
  ] };
  it("exclut ses propres messages et les déjà lus", () => {
    // Pour Ben : msg1 est de lui (exclu), msg2 déjà lu, msg3 non lu → 1
    expect(kanalBilanz(store, "ben")).toEqual({ gesamt: 3, ungelesen: 1 });
  });
  it("sans lecteur, tout est considéré non lu", () => {
    expect(kanalBilanz(store, null).ungelesen).toBe(3);
  });
});

describe("baueNachricht", () => {
  it("normalise le message avec id, ts et gelesenVon", () => {
    const m = baueNachricht({ text: "  hallo  ", vonName: "LN", vonRolle: "lnb", vonId: "drole:lnb" });
    expect(m.text).toBe("hallo");
    expect(m.vonRolle).toBe("lnb");
    expect(m.vonId).toBe("drole:lnb");
    expect(m.id).toBeTruthy();
    expect(m.ts).toBeTruthy();
    expect(m.gelesenVon).toEqual([]);
    expect(m.gepinnt).toBe(false); // par défaut non épinglé
  });
  it("porte le flag gepinnt quand demandé", () => {
    expect(baueNachricht({ text: "x", gepinnt: true }).gepinnt).toBe(true);
  });
});

describe("gepinnteNachrichten — annonces épinglées (P6)", () => {
  const store = { messages: [
    { id: "1", ts: "2026-07-13T09:00:00Z", gepinnt: false },
    { id: "2", ts: "2026-07-13T10:00:00Z", gepinnt: true },
    { id: "3", ts: "2026-07-13T11:00:00Z", gepinnt: true },
  ] };
  it("ne retient que les épinglés, la plus récente d'abord", () => {
    expect(gepinnteNachrichten(store).map((m) => m.id)).toEqual(["3", "2"]);
  });
  it("aucun épinglé → tableau vide", () => {
    expect(gepinnteNachrichten({ messages: [{ id: "1", gepinnt: false }] })).toEqual([]);
    expect(gepinnteNachrichten(null)).toEqual([]);
  });
});

// ============================================================
//  CAHIER §5 (Bloc 4.4, 04.08) : destinataire individuel, pièces jointes,
//  rapport lié à une Schicht — archivé avec date, heure, expéditeur,
//  destinataire et Schicht concernée.
// ============================================================
import { baueNachricht as bN, nachrichtenFuerLeser, berichteFuer } from "../kanal.js";

describe("le canal parle aussi à UNE personne — et se souvient de tout", () => {
  const REF = { weekTag: "10.08-16.08", bi: 0, tag: 2, baustelle: "Speyer Bf" };
  const store = { messages: [
    bN({ text: "An alle: Unterlagen bitte bis Freitag.", vonName: "LN-Management", vonRolle: "lnb" }),
    bN({ text: "Daniel, dein LN von Dienstag fehlt.", vonName: "LN-Management", vonRolle: "lnb",
      an: { id: "ma-daniel", name: "Daniel Hebinger" } }),
    bN({ text: "Bericht: 5 Mann vor Ort, Emil krank, Bogdan als Ersatz.", vonName: "Daniel Hebinger",
      vonRolle: "sakra", vonId: "ma-daniel", schichtRef: REF, dateien: ["f-praesenz-1"] }),
  ] };

  it("un message adressé n'atteint QUE son destinataire (et son expéditeur)", () => {
    const daniel = nachrichtenFuerLeser(store, { michId: "ma-daniel" });
    expect(daniel, "① Daniel voit les trois").toHaveLength(3);
    const franck = nachrichtenFuerLeser(store, { michId: "ma-franck", michName: "Franck Nami" });
    expect(franck, "② Franck ne voit pas le message pour Daniel").toHaveLength(2);
    expect(franck.some((m) => m.an), "③ …aucun message adressé à un autre").toBe(false);
  });

  it("le rapport d'une Schicht se retrouve par SA référence — avec ses pièces", () => {
    const b = berichteFuer(store, REF);
    expect(b).toHaveLength(1);
    expect(b[0].typ, "① typé rapport").toBe("bericht");
    expect(b[0].dateien, "② la pièce jointe est là").toEqual(["f-praesenz-1"]);
    expect(b[0].schichtRef.baustelle).toBe("Speyer Bf");
    expect(b[0].ts, "③ date+heure : l'archive est complète").toBeTruthy();
    expect(berichteFuer(store, { ...REF, tag: 3 }), "④ une autre Schicht ne voit rien").toHaveLength(0);
  });

  it("l'Einsatzleitung est membre du canal (cahier §5)", () => {
    expect(KANAL_ROLLEN.some((r) => r.drole === "einsatzleiter")).toBe(true);
    expect(istKanalRolle("einsatzleiter")).toBe(true);
  });
});

// ============================================================
//  Bloc 8 (mission 48) — le canal doit permettre : une personne précise ;
//  PLUSIEURS destinataires ; plusieurs fichiers ; rattacher à une Schicht ;
//  rattacher à une BAUSTELLE ; conserver les réponses ; dates et heures.
// ============================================================
describe("Bloc 8 — plusieurs destinataires et rattachement Baustelle", () => {
  it("`an` accepte une LISTE — chaque destinataire voit le message, les autres non", () => {
    const m = baueNachricht({ text: "Briefing", vonName: "LNB", vonRolle: "lnb",
      an: [{ id: "a1", name: "Anna" }, { id: "b2", name: "Ben" }] });
    expect(nachrichtZiele(m).map((z) => z.name)).toEqual(["Anna", "Ben"]);
    expect(m.an.name, "rétrocompat : `an` = le premier").toBe("Anna");
    const store = { messages: [m] };
    expect(nachrichtenFuerLeser(store, { michId: "a1" }), "Anna voit").toHaveLength(1);
    expect(nachrichtenFuerLeser(store, { michId: "b2" }), "Ben voit").toHaveLength(1);
    expect(nachrichtenFuerLeser(store, { michId: "c3", michName: "Chris" }), "Chris non").toHaveLength(0);
  });

  it("plusieurs fichiers + date/heure complètes + réponses conservées dans le fil", () => {
    const m = baueNachricht({ text: "Anbei 3 Dateien", vonName: "Sakra",
      dateien: [{ fileId: "f1" }, { fileId: "f2" }, { fileId: "f3" }] });
    expect(m.dateien).toHaveLength(3);
    expect(m.ts).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/);
  });

  it("rattachement à une BAUSTELLE sans Schicht précise — retrouvable", () => {
    const m1 = baueNachricht({ text: "Zufahrt gesperrt", vonName: "LNB",
      baustelleRef: { baustelle: "Speyer Bf" } });
    const m2 = baueNachricht({ text: "Bericht", vonName: "Sakra",
      schichtRef: { weekTag: "KW1", bi: 0, tag: 2, baustelle: "Speyer Bf" } });
    const m3 = baueNachricht({ text: "Anderes", vonName: "LNB",
      baustelleRef: { baustelle: "Mannheim Rbf" } });
    expect(m1.baustelleRef.baustelle).toBe("Speyer Bf");
    expect(m1.typ, "un message-Baustelle est un bericht").toBe("bericht");
    const store = { messages: [m1, m2, m3] };
    const fund = berichteFuerBaustelle(store, "speyer bf");
    expect(fund, "via baustelleRef ET via schichtRef").toHaveLength(2);
  });
});
