// 08.11.2026 · KOMM-DESIGN-6 — aufgPanel (lignes du module Aufgaben), jour de Frist, phrase des droits du Profil.
import { describe, it, expect } from "vitest";
import { aufgabeZeile, fristTag, profilRechteSatz, statusAusServer } from "../komm/kommRubriken.js";
import { kommGruppen } from "../../../lib/demo/kommWelt.js";
import { chatZeilen } from "../komm/kommAnsicht.js";
import { gruppeNormalisieren } from "../gruppe.js";
import { teamAufgabenAnsicht } from "../../todo/teamAufgabenAnsicht.js";
import { _kommWeltBauen, ICH_EMAIL } from "../../../lib/demo/kommWelt.js";

const L = { master: "Administrator", chefin: "Geschäftsführung", teamleiter: "Teamleiter", einsatzleiter: "Einsatzleitung", lohn: "Lohnbuchhaltung", fuhrpark: "Fuhrpark" };
const label = (d) => L[d] || d;

describe("komm-design-6", () => {
  it("fristTag : Heute, Morgen, jour de la semaine jusqu'à 6 jours, sinon TT.MM.", () => {
    const jetzt = new Date(2026, 10, 9, 10).getTime();   // lundi
    expect(fristTag(new Date(2026, 10, 9, 17).toISOString(), jetzt)).toBe("Heute");
    expect(fristTag(new Date(2026, 10, 10, 8).toISOString(), jetzt)).toBe("Morgen");
    expect(fristTag(new Date(2026, 10, 13, 16).toISOString(), jetzt)).toBe("Freitag");
    expect(fristTag(new Date(2026, 10, 20, 16).toISOString(), jetzt)).toBe("20.11.");
    expect(fristTag(null, jetzt)).toBe("");
  });
  it("aufgPanel : la ligne de l'image (« für dich · von MA-1 · Frist Freitag », zugewiesen), Abteilung, sans Frist", () => {
    const jetzt = new Date(2026, 10, 9, 10).getTime();
    const w = _kommWeltBauen(jetzt);
    const ich = { kontoId: ICH_EMAIL, drole: w.rolle };
    const zeilen = (f) => teamAufgabenAnsicht(w.aufgaben, f, ich, new Date(jetzt)).zeilen.map((z) => aufgabeZeile(z, w.aufgaben.find((t) => t.id === z.id), ich, { jetzt, label }));
    const [mir] = zeilen("mir");
    expect(mir).toMatchObject({ titel: "Einsatzplan KW 46 prüfen und freigeben.", tm: "Freitag", pv: "für dich · von MA-1 · Frist Freitag", ini: "DU", mein: true, status: { k: "or", l: "zugewiesen" } });
    const abt = zeilen("abt");
    expect(abt.map((z) => z.pv)).toEqual(["für Abteilung Lohnbuchhaltung · von MA-1 · Frist Morgen", "für Abteilung Fuhrpark · von MA-1 · ohne Frist"]);
    expect(zeilen("vergeben")[0].pv).toBe("für MA-7 · von dir · ohne Frist");
  });
  it("Profil : gestes aux mêmes porteurs regroupés, ordre Administrator · GF · Teamleiter", () => {
    expect(profilRechteSatz([["„📢 An ALLE“", ["teamleiter", "master", "chefin"]], ["Anheften", ["chefin", "master", "teamleiter"]], ["Aufgaben zuweisen", ["master", "chefin", "teamleiter"]]], label))
      .toBe("„📢 An ALLE“, Anheften und Aufgaben zuweisen nur Administrator, Geschäftsführung, Teamleiter");
    expect(profilRechteSatz([["A", ["master"]], ["B", ["master", "einsatzleiter"]], ["C", []]], label)).toBe("A nur Administrator · B nur Administrator, Einsatzleitung");
  });
  it("API g · statusAusServer : mon entrée par compte ; absent = l'annuaire décide ; sans statut = Verfügbar", () => {
    const l = [{ id: "k1", wer: "A", status: { text: "Pause", emoji: "", bis: null } }, { id: "k2", wer: "B", status: null }];
    expect(statusAusServer(l, { kontoId: "k1" })).toEqual({ text: "Pause", emoji: "", bis: null });
    expect(statusAusServer(l, { kontoId: "k2" })).toBeNull();
    expect(statusAusServer(l, { kontoId: "k3" })).toBeUndefined();
    expect(statusAusServer(null, { kontoId: "k1" })).toBeUndefined();
  });
  it("API f · groupes : ungelesen et auteur si le serveur les rend, sinon offen et rien ; monde komm en mémoire, lu à l'ouverture", () => {
    const g = (x) => ({ id: "g1", name: "Dispo", letzte: { text: "Hallo", am: "2026-11-12T08:12:00Z", ...x.l }, offen: 2, ...x.g });
    const z = (x) => chatZeilen({ teamGruppen: [g(x)], jetzt: Date.parse("2026-11-12T10:00:00Z") }).find((r) => r.id === "g:g1");
    expect(z({})).toMatchObject({ u: 2, wer: "" });                                    // serveur actuel : repli
    expect(z({ g: { ungelesen: 4 }, l: { wer: "MA-1" } })).toMatchObject({ u: 4, wer: "MA-1: " });
    expect(z({ g: { ungelesen: 0 }, l: { wer: "Du", mein: true } })).toMatchObject({ u: 0, wer: "", mein: true });
    const w = _kommWeltBauen();
    const roh = [{ id: "komm-dispo", letzte: { text: "x" } }, { id: "andere" }];
    expect(kommGruppen(roh, null)).toBe(roh);
    expect(kommGruppen(roh, w)[0]).toMatchObject({ ungelesen: 4, letzte: { wer: "MA-1", mein: false } });
    expect(kommGruppen(roh, w, new Set(["komm-dispo"]))[0].ungelesen).toBe(0);
    expect(kommGruppen(roh, w)[1]).toBe(roh[1]);
  });
  it("API e · Ganzes Team : erinnerung/sichtbarAb, frage/antworten, faellig, dringend passent ; le reste du contenu est filtré", () => {
    const n = (inhalt) => gruppeNormalisieren({ nachrichten: [{ id: "n1", von: "a@x", ts: "2026-11-10T08:02:00Z", inhalt }] }).nachrichten[0];
    expect(n({ art: "erinnerung", text: "t", sichtbarAb: "2026-11-13T15:00:00Z", dringend: true, absender: "faux" }))
      .toMatchObject({ art: "erinnerung", text: "t", sichtbarAb: "2026-11-13T15:00:00Z", dringend: true });
    expect(n({ art: "frage", text: "?", antworten: ["Ja", "Nein"] }).antworten).toEqual(["Ja", "Nein"]);
    expect(n({ text: "x", absender: "faux" }).absender).toBeUndefined();
  });
});
