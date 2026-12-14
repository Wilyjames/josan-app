// ============================================================
//  N3 « reste Q2 » (13.12.2026), concept 6.V5 — « TRÄGER OHNE RECHT » DANS LA FILE DE DÉCISION (Administrator, GF).
//   ① AUS : aucune lecture montée (n3Abfragen, sig inchangé), aucune règle — même si la source était là (le manque :
//      seule konto_akte / dokument_auffaelligkeit existait pour l'Administrator) ;
//   ② AN : la lecture part pour master et chefin seulement ; la file de l'Administrator et de la GF nomme la personne,
//      la fonction et le droit manquant ; la Vertretung a sa phrase ; aucun autre profil ne la reçoit (même avec « stamm ») ;
//   ③ source refusée/illisible → « nicht gemessen », jamais « rien » ; réponse sans ligne → aucun fait ;
//   ④ le Kompass (l'écran de la file) rend la ligne avec la personne et la fonction.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as F from "../../data/backendFlag.js";
import { entscheidungenFuer, regelVon } from "../../lib/entscheidungen.js";
import { kompassFuerProfil } from "../../lib/kompass.js";
import { n3Abfragen } from "../../hooks/useC2Quellen.js";
import { ALLE_PROFILE } from "../../lib/roles.js";
import { traegerOhneRechtListe, torDarf } from "../../lib/n3TraegerOhneRecht1213.js";
import Kompass from "../../components/Kompass.jsx";

const CLE = "n3:q2_reste_1213";
afterEach(() => F._readFromFuerBank({}));
const ANTWORT = { heute: "2026-12-13", zeilen: [
  { profil_id: "p-1", name: "Testperson Einsatz", profil: "einsatzleiter", funktion_id: "verwaltung", funktion: "Verwaltung", art: "haupt",
    recht: "ansicht.dokumente", recht_label: "Menü: Dokumente & Scheine", ablaeufe: ["Neueinstellung"] },
  { profil_id: "p-2", name: "Testperson Fuhrpark", profil: "fuhrpark", funktion_id: "ln_ausgang", funktion: "LN-Ausgang", art: "vertretung",
    recht: "ansicht.ln", recht_label: "Menü: Leistungsnachweise", ablaeufe: ["Neueinstellung", "Rechnung"] },
] };
const welt = (quelle = traegerOhneRechtListe(ANTWORT)) => ({ jetzt: "2026-12-13T09:00:00.000Z", traegerOhneRecht: quelle });
const tor = (p, w = welt()) => entscheidungenFuer(p, w).filter((e) => e.regel === "traeger_ohne_recht");

describe("① AUS : rien", () => {
  it("aucune lecture montée, sig identique ; la source présente ne produit rien", () => {
    for (const p of ALLE_PROFILE) { expect(n3Abfragen(p).traeger, p).toBeUndefined(); expect(n3Abfragen(p).sig, p).toBe(""); }
    expect(torDarf("master")).toBe(false);
    for (const p of ALLE_PROFILE) expect(tor(p), p).toEqual([]);
    F._readFromFuerBank({ [CLE]: "aus" });
    expect(tor("master")).toEqual([]);
    expect(n3Abfragen("master").sig).toBe("");
  });
});

describe("② AN : Administrator et GF", () => {
  it("la lecture part pour master et chefin seulement", () => {
    F._readFromFuerBank({ [CLE]: "an" });
    for (const p of ALLE_PROFILE) expect(!!n3Abfragen(p).traeger, p).toBe(p === "master" || p === "chefin");
    expect(n3Abfragen("master").sig).toBe("t");
    expect(n3Abfragen(null).traeger).toBeUndefined();
  });
  it("deux faits nommés chez master et chefin ; personne d'autre (qm, teamleiter, verwaltung ont « stamm » : rien)", () => {
    F._readFromFuerBank({ [CLE]: "an" });
    const m = tor("master");
    expect(m).toHaveLength(2);
    expect(tor("chefin").map((e) => e.id)).toEqual(m.map((e) => e.id));
    for (const p of ALLE_PROFILE.filter((x) => x !== "master" && x !== "chefin")) expect(tor(p), p).toEqual([]);
    const h = m.find((e) => e.person === "Testperson Einsatz");
    expect(h).toMatchObject({ text: "Träger ohne Recht für den Ablauf-Schritt", objekte: ["Verwaltung (Hauptträger) — fehlt „Menü: Dokumente & Scheine“"], ziel: "stamm", besitzer: "master", schwere: "orange" });
    expect(h.grund).toBe("Es fehlt das Recht „Menü: Dokumente & Scheine“ (ansicht.dokumente) · Ablauf: Neueinstellung");
    const v = m.find((e) => e.person === "Testperson Fuhrpark");
    expect(v).toMatchObject({ text: "Vertretung ohne Recht für den Ablauf-Schritt", objekte: ["LN-Ausgang (Vertretung) — fehlt „Menü: Leistungsnachweise“"] });
    expect(regelVon("traeger_ohne_recht")).toMatchObject({ schalter: CLE, nurWennGefragt: true, quellen: ["traegerOhneRecht"] });
    expect(JSON.stringify(m)).not.toMatch(/krank|Diagnose|Lohn|€/);
  });
});

describe("③ trois états", () => {
  it("source refusée (null) → « nicht gemessen » ; réponse sans ligne → rien ; réponse illisible → null", () => {
    F._readFromFuerBank({ [CLE]: "an" });
    const ng = tor("master", welt(null));
    expect(ng).toHaveLength(1);
    expect(ng[0]).toMatchObject({ nichtGemessen: true });
    expect(traegerOhneRechtListe({ heute: "2026-12-13", zeilen: [] })).toEqual([]);
    expect(tor("master", welt([]))).toEqual([]);
    expect(traegerOhneRechtListe("x")).toBeNull();
    expect(traegerOhneRechtListe({ zeilen: [{ name: "", funktion: "X", recht: "ansicht.plan" }] })).toEqual([]);
  });
});

describe("④ l'écran de la file (Kompass)", () => {
  it("la ligne rend la personne, la fonction et l'art ; rien de technique", () => {
    F._readFromFuerBank({ [CLE]: "an" });
    const k = kompassFuerProfil("master", welt());
    const h = renderToStaticMarkup(createElement(Kompass, { kompass: k, onGehZu: () => {} }));
    const t = h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
    expect(h).toContain('data-regel="traeger_ohne_recht"');
    expect(t).toContain("Träger ohne Recht für den Ablauf-Schritt");
    expect(t).toContain("Testperson Einsatz · Verwaltung (Hauptträger) — fehlt „Menü: Dokumente & Scheine“");
    expect(t).toContain("Vertretung ohne Recht für den Ablauf-Schritt");
    expect(t).not.toMatch(/undefined|NaN|\[object/);
  });
});
