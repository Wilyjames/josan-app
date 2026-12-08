// Banc glocke:noetig_1208 — la cloche de la GF, du Teamleiter et de l'Administrator ne porte que le nécessaire,
// à partir du 08.12.2026 (Berlin). AUS = la règle d'hier, à l'octet (même fonction `select`).
import { describe, it, expect, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { alsGelesenVorStichtag } from "../stichtag.js";
import { zaehleUngelesen } from "../logic.js";
import { glockeAbfrage } from "../hooks.js";
import {
  GLOCKE_NOETIG_SCHALTER, NOETIG_AB, glockeSelect, glockeNoetig, glockeNoetigAn, istNoetig,
  noetigKategorie, vorNoetigAb,
} from "../glockeNoetig.js";

const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");
const GF = { art: "dispo", drole: "chefin" };
const TL = { art: "dispo", drole: "teamleiter" };
const ADMIN = { art: "dispo", drole: "master" };
const EL = { art: "dispo", drole: "einsatzleiter" };
const MA = { art: "ma", id: "MA-1" };
const NEU = "2026-12-08T09:00:00.000Z";
const ALT = "2026-12-05T09:00:00.000Z";

let nr = 0;
const n = (o) => ({ id: "n" + (++nr), titel: "Titel " + nr, text: "", prioritaet: "info", created_at: NEU, gelesen_am: null, bestaetigt_am: null, ...o });

// Ce que la cloche de l'Administrator recevait le 08.12 (formes relevées sur la capture, sans nom).
const LISTE = [
  n({ an: "dispo:fuhrpark", typ: "fz_fuehrerschein", prioritaet: "kritisch", titel: "Führerschein ist ABGELAUFEN" }),
  n({ an: "dispo:verwaltung", typ: "dokument_ablauf", prioritaet: "kritisch", titel: "Dokument läuft ab" }),
  n({ an: "dispo", typ: "antrag_krank", prioritaet: "kritisch", titel: "Krankmeldung" }),
  n({ an: "dispo", typ: "schicht_kritisch", prioritaet: "kritisch", titel: "Standort unbesetzt" }),
  n({ an: "dispo", typ: "bestaetigung_offen", prioritaet: "wichtig", titel: "Bestätigung offen" }),
  n({ an: "dispo", typ: "antrag_neu", prioritaet: "wichtig", titel: "Neuer Antrag" }),
  n({ an: "dispo", typ: "arbeitsunfall", prioritaet: "kritisch", titel: "Arbeitsunfall" }),
  n({ an: "dispo", typ: "aufgabe_zugewiesen", prioritaet: "wichtig", titel: "Aufgabe zugewiesen" }),
  n({ an: "dispo", typ: "backup_erstellt", prioritaet: "info", titel: "Backup erstellt" }),
  n({ an: "dispo:chefin", typ: "aufgabe_eskaliert", prioritaet: "kritisch", titel: "Aufgabe eskaliert — keine Rückmeldung", text: "A — seit über 24 Stunden" }),
  n({ an: "dispo:teamleiter", typ: "aufgabe_eskaliert", prioritaet: "kritisch", titel: "Aufgabe eskaliert — keine Rückmeldung", text: "B — seit über 24 Stunden" }),
  n({ an: "dispo:chefin", typ: "lohn_monat_geschlossen", prioritaet: "info", titel: "Monat geschlossen" }),
  n({ an: "dispo:master", typ: "recht_geaendert", prioritaet: "info", titel: "Recht geändert" }),
  n({ an: "konto:K-1", typ: "netz_motor", prioritaet: "wichtig", titel: "Netz: Schritt offen" }),
];

afterEach(() => _readFromFuerBank(null));

describe("glocke:noetig_1208 — AUS = hier, à l'octet", () => {
  it("clé absente : AUS ; seul \"an\" allume", () => {
    _readFromFuerBank(null); expect(glockeNoetigAn()).toBe(false);
    _readFromFuerBank({ [GLOCKE_NOETIG_SCHALTER]: "true" }); expect(glockeNoetigAn()).toBe(false);
    _readFromFuerBank({ [GLOCKE_NOETIG_SCHALTER]: "an" }); expect(glockeNoetigAn()).toBe(true);
  });
  it("AUS : le select de chaque profil EST alsGelesenVorStichtag (même identité), et la liste rendue a le même md5", () => {
    _readFromFuerBank(null);
    for (const who of [GF, TL, ADMIN, EL, MA]) {
      expect(glockeSelect(who)).toBe(alsGelesenVorStichtag);
      expect(glockeAbfrage(who).select).toBe(alsGelesenVorStichtag);
      expect(md5(glockeAbfrage(who).select(LISTE))).toBe(md5(alsGelesenVorStichtag(LISTE)));
    }
  });
  it("AN : les autres profils et les Mitarbeiter gardent la règle d'hier", () => {
    _readFromFuerBank({ [GLOCKE_NOETIG_SCHALTER]: "an" });
    for (const who of [EL, MA, { art: "dispo", drole: "fuhrpark" }]) expect(glockeAbfrage(who).select).toBe(alsGelesenVorStichtag);
  });
});

describe("glocke:noetig_1208 — AN : ce que chaque profil reçoit", () => {
  const titel = (who) => glockeNoetig(LISTE, who).map((x) => x.titel);
  it("Administrator : technique, son adresse, sa boîte personnelle — plus les adresses des autres profils", () => {
    expect(titel(ADMIN)).toEqual(["Backup erstellt", "Recht geändert", "Netz: Schritt offen"]);
  });
  it("GF : décisions, escalades, urgences légales kritisch, son adresse (sauf pure info), sa boîte personnelle", () => {
    expect(titel(GF)).toEqual(["Neuer Antrag", "Arbeitsunfall", "Aufgabe eskaliert — keine Rückmeldung", "Netz: Schritt offen"]);
  });
  it("Teamleiter : tâches, escalades, urgences kritisch, son adresse, sa boîte personnelle", () => {
    expect(titel(TL)).toEqual(["Arbeitsunfall", "Aufgabe zugewiesen", "Aufgabe eskaliert — keine Rückmeldung", "Netz: Schritt offen"]);
  });
  it("le badge suit : 99+ devient le compte du nécessaire (select de la requête)", () => {
    _readFromFuerBank({ [GLOCKE_NOETIG_SCHALTER]: "an" });
    const viele = [];
    for (let i = 0; i < 150; i++) viele.push(n({ an: i % 2 ? "dispo:fuhrpark" : "dispo", typ: i % 2 ? "fz_fuehrerschein" : "antrag_krank", prioritaet: "kritisch", titel: "Fall " + String.fromCharCode(65 + (i % 26)) + i }));
    viele.push(n({ an: "dispo:master", typ: "backup_fehler", prioritaet: "kritisch", titel: "Backup fehlgeschlagen" }));
    expect(zaehleUngelesen(alsGelesenVorStichtag(viele))).toBe(151);
    expect(zaehleUngelesen(glockeAbfrage(ADMIN).select(viele))).toBe(1);
    expect(glockeAbfrage(ADMIN).select).toBe(glockeAbfrage(ADMIN).select);   // stable : TanStack ne relance pas select à chaque rendu
  });
  it("catégories", () => {
    expect(noetigKategorie({ typ: "aufgabe_eskaliert" })).toBe("eskalation");
    expect(noetigKategorie({ typ: "antrag_neu" })).toBe("entscheidung");
    expect(noetigKategorie({ typ: "antrag_entschieden" })).toBe("betrieb");   // un résultat n'est pas une décision
    expect(noetigKategorie({ typ: "kraftstoff_freigabe_korrigiert" })).not.toBe("entscheidung");
    expect(noetigKategorie({ typ: "fz_fuehrerschein" })).toBe("recht");
    expect(noetigKategorie({ typ: "backup_erstellt" })).toBe("technik");
    expect(noetigKategorie({ typ: "schicht_kritisch" })).toBe("betrieb");
    expect(istNoetig({ an: "dispo:chefin", typ: "x", prioritaet: "info", deadline: "2026-12-20" }, GF)).toBe(true);
  });
});

describe("glocke:noetig_1208 — AN : à partir du 08.12.2026 (Berlin), un sujet = une entrée", () => {
  it("la frontière est minuit à Berlin", () => {
    expect(NOETIG_AB).toBe("2026-12-08T00:00:00+01:00");
    expect(vorNoetigAb({ created_at: "2026-12-07T22:59:59.000Z" })).toBe(true);
    expect(vorNoetigAb({ created_at: "2026-12-07T23:00:00.000Z" })).toBe(false);
    expect(vorNoetigAb({ created_at: null })).toBe(false);
  });
  it("l'ancien se tait ; un ancien encore ouvert dont l'échéance court reste", () => {
    const L = [
      n({ an: "dispo", typ: "antrag_neu", prioritaet: "wichtig", titel: "Alt", created_at: ALT }),
      n({ an: "dispo", typ: "antrag_neu", prioritaet: "wichtig", titel: "Alt mit Frist", created_at: ALT, deadline: "2026-12-15" }),
      n({ an: "dispo", typ: "antrag_neu", prioritaet: "wichtig", titel: "Alt mit Frist gelesen", created_at: ALT, deadline: "2026-12-15", gelesen_am: ALT }),
      n({ an: "dispo", typ: "antrag_neu", prioritaet: "wichtig", titel: "Neu" }),
    ];
    expect(glockeNoetig(L, GF).map((x) => x.titel)).toEqual(["Alt mit Frist", "Neu"]);
  });
  it("le même rappel répété ne sonne qu'une fois (la plus récente reste)", () => {
    const L = [
      n({ an: "konto:K", typ: "netz_motor", prioritaet: "wichtig", titel: "Erinnerung", text: "seit 2 Tagen offen", created_at: "2026-12-08T08:00:00.000Z" }),
      n({ an: "konto:K", typ: "netz_motor", prioritaet: "wichtig", titel: "Erinnerung", text: "seit 3 Tagen offen", created_at: "2026-12-09T08:00:00.000Z" }),
      n({ an: "konto:K", typ: "netz_motor", prioritaet: "wichtig", titel: "Erinnerung", text: "anderer Vorgang", created_at: "2026-12-09T08:00:00.000Z" }),
    ];
    const aus = glockeNoetig(L, TL);
    expect(aus.map((x) => x.text)).toEqual(["seit 3 Tagen offen", "anderer Vorgang"]);
    expect(glockeNoetig(L, EL)).toBe(L);   // un autre profil : rien ne bouge
  });
  it("rien n'est écrit : la liste d'entrée n'est pas modifiée", () => {
    const avant = md5(LISTE);
    glockeNoetig(LISTE, ADMIN); glockeNoetig(LISTE, GF); glockeNoetig(LISTE, TL);
    expect(md5(LISTE)).toBe(avant);
  });
});
