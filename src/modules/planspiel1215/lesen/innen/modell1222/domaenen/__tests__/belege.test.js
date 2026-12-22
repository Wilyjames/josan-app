// C2-PS-INNEN-W3 — H.4 : les pièces reçues (Nachweise, Rechnungsdateien, Dokumente, Aushänge) dans leur bâtiment, données inventées.
import { describe, it, expect } from "vitest";
import { vertrag, von, bed, gesten, ein } from "./_w3Pruefen.js";
import { modell as antraege } from "../antraege.js";
import { modell as finanzen } from "../finanzen.js";
import { modell as verwaltung, Q_DOK } from "../verwaltung.js";
import { modell as qm } from "../qm.js";
import { modell as kommunikation } from "../kommunikation.js";
import { modell as chefin } from "../chefin.js";
import { EINZELN } from "../_belege.js";
import { Q_DOK_PRAEFIX } from "../../../../../../../lib/befaehigungen.js";

const Z = (id, kategorie, mehr = {}) => ({ id, kategorie, titel: null, person: null, von: null, baustelle: null, frist: null, schluessel: null, bezug: null, am: "2026-12-21T08:00:00Z", datei: true, freigegeben: false, zugeordnet: true, stand: "neu", urteil: null, ...mehr });
const belege = (...zeilen) => ({ zeilen, fehlt: [], statusFehlt: false });
const mitBelegen = (m, b, mehr = {}, opt = {}) => vertrag(m(ein({ ...mehr, belege: b }, opt)));

describe("les étapes d'une pièce : erhalten → zugeordnet → geprüft → angenommen", () => {
  it("Anträge : chaque état dans sa pièce du bâtiment, avec ce qui manque", () => {
    const m = mitBelegen(antraege, belege(Z("au:1", "au", { person: "m1", von: "Anna Muster", urteil: "offen", bezug: "abwesenheit:1" }), Z("au:2", "au", { person: "m2", urteil: "offen", stand: "in_bearbeitung" }),
      Z("au:3", "au", { person: "m2", urteil: "offen", stand: "bearbeitet" }), Z("au:4", "au", { person: "m1", urteil: "ja" }), Z("au:5", "au", { person: "m1", urteil: "nein" }), Z("au:6", "au", { person: "m1", urteil: "offen", datei: false })));
    const s = (id) => { const o = von(m, `beleg:au:${id}`); return [o.stufe, o.zustand, o.grund, o.fuenf.fehlt]; };
    expect(s(1)).toEqual(["gestellt", "offen", "Erhalten, Prüfung fehlt · seit 1 Tag", "Prüfung"]);
    expect(s(2)).toEqual(["pruefung", "offen", "Wird geprüft · seit 1 Tag", "Prüfung"]);
    expect(s(3)).toEqual(["pruefung", "offen", "Geprüft, Annahme fehlt · seit 1 Tag", "Annahme"]);
    expect(s(4)).toEqual(["erledigt", "ok", "Angenommen", "Nichts"]);
    expect(s(5)).toEqual(["erledigt", "ok", "Abgelehnt", "Nichts"]);
    expect(s(6)).toEqual(["gestellt", "offen", "Die Datei fehlt · seit 1 Tag", "Datei"]);
    expect(bed(von(m, "beleg:au:3"))).toEqual({ erhalten: "ok", zugeordnet: "ok", geprueft: "ok", angenommen: "offen" });
    expect(von(m, "beleg:au:1")).toMatchObject({ name: "Nachweis zur Abwesenheit – Anna Muster", links: ["mitarbeiter:m1", "abwesenheit:1"], verantwortlich: "Verwaltung", fuenf: { getan: "Erhalten am 21.12.2026 von Anna Muster" } });
    expect(gesten(von(m, "beleg:au:1"))).toEqual(["Nachweis prüfen"]); expect(gesten(von(m, "beleg:au:4"))).toEqual(["Datei ansehen"]);
  });
  it("une personne hors du bureau ne voit que ses propres pièces", () => {
    const m = mitBelegen(antraege, belege(Z("au:1", "au", { person: "m1" }), Z("au:2", "au", { person: "m2" }), Z("au:3", "au")), {}, { profil: "mitarbeiter", selbst: "m1" });
    expect(m.objekte.map((o) => o.id)).toEqual(["beleg:au:1"]);
  });
  it("Prüfstand ou catégorie non lus : nommés, et aucun état inventé", () => {
    const m = mitBelegen(qm, { zeilen: [Z("ausgangsdokument:1", "ausgangsdokument", { stand: null, urteil: "offen", titel: "Baustellenkontrolle" }), Z("dokumentation:1", "dokumentation", { stand: null, zugeordnet: null })], fehlt: ["systemerzeugt"], statusFehlt: true });
    expect(m.nichtGelesen).toEqual(expect.arrayContaining(["Dokumente aus der App", "Prüfstand der Dateien"]));
    expect(bed(von(m, "beleg:ausgangsdokument:1")).geprueft).toBe("ohne"); expect(von(m, "beleg:dokumentation:1")).toMatchObject({ zustand: "ohne", grund: "Erhalten, Prüfstand nicht gelesen · seit 1 Tag" });
  });
  it("beaucoup de pièces : les plus anciennes une à une, le reste compté, jamais tu", () => {
    const viele = Array.from({ length: EINZELN + 5 }, (_, i) => Z(`au:${i}`, "au", { person: "m1", urteil: "offen", am: `2026-11-${String(i + 1).padStart(2, "0")}T08:00:00Z` })), alt = [1, 2, 3].map((i) => Z(`au:alt${i}`, "au", { person: "m1", urteil: "ja", am: "2026-10-01T08:00:00Z" }));
    const m = mitBelegen(antraege, belege(...viele, ...alt));
    expect(m.objekte.filter((o) => o.id.startsWith("beleg:"))).toHaveLength(EINZELN);
    expect(von(m, "belege:au:weitere")).toMatchObject({ name: "5 weitere Nachweise zur Abwesenheit", stufe: "gestellt", grund: "Warten auf Prüfung · die älteste seit 39 Tagen" });
    expect(von(m, "belege:au:fertig")).toMatchObject({ name: "3 Nachweise zur Abwesenheit", stufe: "erledigt", zustand: "ok" });
  });
});

describe("chaque bâtiment", () => {
  it("Finanzen : la datei dite dans sa Rechnung ; sans ligne au registre, elle attend", () => {
    const R = { rows: [{ nr: "RE 1", datum: "2026-12-21", offen: 10, faellig: "2027-01-10" }, { nr: "RE 2", datum: "2026-12-21", offen: 10, faellig: "2027-01-10" }] };
    const m = mitBelegen(finanzen, belege(Z("re:a", "rechnung", { schluessel: "re1", titel: "re1", stand: "bearbeitet" }), Z("re:b", "rechnung", { schluessel: "RE 9", titel: "RE 9", stand: "bearbeitet", baustelle: "Probebaustelle Nord" })), { rechnreg: R, ergebnisse: [] });
    expect(bed(von(m, "rechnung:RE 1")).datei).toBe("ok"); expect("datei" in bed(von(m, "rechnung:RE 2"))).toBe(false);
    expect(m.objekte.map((o) => o.id)).not.toContain("beleg:re:a");
    expect(von(m, "beleg:re:b")).toMatchObject({ stufe: "offen", zustand: "offen", grund: "Steht nicht im Rechnungsausgang · seit 1 Tag", links: ["baustelle:b1"] });
  });
  it("Verwaltung : un Nachweis repris dans les Dokumente n'est montré qu'une fois", () => {
    expect(Q_DOK).toBe(Q_DOK_PRAEFIX);
    const V = { typen: [{ id: "t", name: "Führerschein" }], dokumente: [{ id: `${Q_DOK}7`, typId: "t", mitarbeiterId: "m1", status: "geprueft", ablaufAm: "2028-01-01" }] };
    const m = mitBelegen(verwaltung, belege(Z("quali:7", "ma_dokument", { person: "m1", schluessel: "7" }), Z("quali:8", "ma_dokument", { person: "m2", schluessel: "8", titel: "Kettensäge" })), { verwaltung: V, personen: [] });
    expect(m.objekte.map((o) => o.id).sort()).toEqual(["beleg:quali:8", `dokument:${Q_DOK}7`]);
    expect(von(m, "beleg:quali:8")).toMatchObject({ stufe: "ungeprueft", name: "Nachweis – Kettensäge – Bernd Beispiel" });
  });
  it("QM : envoyé, il attend la signature ; revenu signé, il est au Archiv. Kommunikation : le Aushang et sa fin", () => {
    const m = mitBelegen(qm, belege(Z("ausgangsdokument:1", "ausgangsdokument", { titel: "Checkliste", urteil: "offen", wartet: "unterschrift", stand: "in_bearbeitung" }), Z("ausgangsdokument-rueckgabe:2", "ausgangsdokument", { zurueck: true, urteil: "ja", stand: "bearbeitet" }), Z("ausgangsdokument:3", "ausgangsdokument", { urteil: "offen", zugeordnet: false })));
    expect(von(m, "beleg:ausgangsdokument:1")).toMatchObject({ stufe: "wirksamkeit", grund: "Gesendet, Unterschrift fehlt · seit 1 Tag", fuenf: { fehlt: "Unterschrift" } });
    expect(von(m, "beleg:ausgangsdokument-rueckgabe:2")).toMatchObject({ stufe: "geschlossen", name: "Unterschriebenes Dokument zurück", zustand: "ok" });
    expect(von(m, "beleg:ausgangsdokument:3")).toMatchObject({ stufe: "festgestellt", grund: "Erhalten, noch nicht zugeordnet · seit 1 Tag" });
    const n = mitBelegen(kommunikation, belege(Z("anschlag:1", "anschlag", { aushang: true, titel: "Winterdienst", frist: "2026-12-31", zugeordnet: null }), Z("anschlag:2", "anschlag", { aushang: true, frist: "2026-12-21", zugeordnet: null })), { post: [] });
    expect(n.objekte.map((o) => [o.id, o.stufe, o.zustand, o.grund])).toEqual([["beleg:anschlag:1", "ungelesen", "ok", "Hängt aus"], ["beleg:anschlag:2", "erledigt", "ok", "Aushang beendet"]]);
  });
  it("Geschäftsführung : les pièces restent dans leurs bâtiments, et rien n'est dit « nicht gelesen » pour elles", () => {
    const m = mitBelegen(chefin, belege(Z("au:1", "au", { person: "m1", urteil: "offen" })));
    expect(m.objekte.filter((o) => o.id.startsWith("beleg"))).toEqual([]); expect(m.nichtGelesen).not.toContain("Eingegangene Dateien");
  });
});
