// V2 · ÉCRANS · C3 (20.12.2026, RESTE-CONCEPT l.506, concept 7.4) — banc « Antworten offen » sous le Dossier réel.
// ① clé concept:v2_antwort_ecran_1220 AUS : l'hôte rend l'élément LUI-MÊME, le Dossier réel donne le même HTML ;
// ② AN : sans droit plan rien n'est calculé ; état non lu → « nicht gelesen » ; effet du oui et du non (moteur réel, monde de banc) ;
// aucun id, aucun montant ; ③ règles d'écran ; ④ aucune écriture. Calcul pur + renderToStaticMarkup, aucun serveur.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { setRechteZeilen } from "../../../../../lib/rechteSpeicher.js";
import { _appStandLeeren } from "../../../anschluss/appStand.js";
import { schichtSegment } from "../../../kern/index.js";
import { antwortWirkung } from "../../../personal/antwortWirkung.js";
import { antwortDazu, antwortEcranAn, V2_ANTWORT_ECRAN_1220 } from "../antwortHost.jsx";
import { V2AntwortWirkung } from "../V2AntwortWirkung.jsx";
import { antwortSicht, antwortAus, EINE_PERSON } from "../antwortEcht.js";
import { V2Dossier } from "../../V2Dossier.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen([]); _appStandLeeren(); });
const sichtbar = (t) => t.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");

// monde de banc (aucun nom réel) : une équipe SI + SA, la nuit du lundi 14 ; Y (SA) n'a pas déclaré sa disponibilité
const s0 = schichtSegment("2026-12-14", "22:00", "06:00"); const NACHT = { von: s0.von, bis: s0.bis };
const IMMER = [{ von: -1e9, bis: 1e9 }];
const person = (id, fn, extra = {}) => ({ typ: "person", id, verfuegbar: [], eigenschaften: { funktionen: Object.fromEntries(fn.map((c) => [c, { gueltig: IMMER }])), sperren: [], nein: [], unsicher: [], anzeige: id, ...extra } });
const welt = (extra = {}) => ({ quellen: { Wochenplan: "gelesen", Qualifikationen: "gelesen", Abwesenheiten: "gelesen", ...extra },
  bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, posten: [{ funktion: "SI", anzahl: 1, pflicht: true }, { funktion: "SA", anzahl: 1, pflicht: true }] }],
  ressourcen: [person("X", ["SI"]), person("Y", ["SA"], { unsicher: IMMER })] });
const L_BUERO = { profil: "einsatzleiter", gelesen: true, darf: { plan: true } };
const L_MA = { profil: "mitarbeiter", gelesen: true, darf: { plan: false } };
const DOSSIER_AN = { "concept:v2_ecran_dossier_1217": "an", "concept:v2_echte_daten_1217": "an" };
const rolleSetzen = () => { akteurLeserSetzen(() => ({ drole: "chefin", droles: ["chefin"], name: "Büro" })); setRechteZeilen([{ rolle: "geschaeftsfuehrung", permission: "ansicht.plan" }]); };

describe("① clé AUS : à l'octet", () => {
  it("antwortDazu rend le même objet (absente, « aus », autre valeur)", () => {
    const el = h("p", null, "x");
    expect(antwortEcranAn()).toBe(false);
    expect(antwortDazu(el)).toBe(el);
    karte({ [V2_ANTWORT_ECRAN_1220]: "aus" }); expect(antwortDazu(el)).toBe(el);
    karte({ [V2_ANTWORT_ECRAN_1220]: "ja" }); expect(antwortDazu(el)).toBe(el);
  });
  it("Dossier réel : même HTML clé absente, « aus » ou « ja » ; aucune trace de l'écran", () => {
    rolleSetzen();
    karte(DOSSIER_AN); const a = r(h(V2Dossier));
    karte({ ...DOSSIER_AN, [V2_ANTWORT_ECRAN_1220]: "aus" }); const b = r(h(V2Dossier));
    karte({ ...DOSSIER_AN, [V2_ANTWORT_ECRAN_1220]: "ja" }); const c = r(h(V2Dossier));
    expect(a.length).toBeGreaterThan(0); expect(b).toBe(a); expect(c).toBe(a);
    expect(a).not.toMatch(/Antworten offen|v2\.dossier\.antwort/);
  });
  it("Dossier hors données réelles ou hors clé de l'écran : rien de plus, clé AN ou non", () => {
    rolleSetzen();
    karte({ "concept:v2_ecran_dossier_1217": "an" }); const a = r(h(V2Dossier));
    karte({ "concept:v2_ecran_dossier_1217": "an", [V2_ANTWORT_ECRAN_1220]: "an" }); expect(r(h(V2Dossier))).toBe(a);
    karte({ [V2_ANTWORT_ECRAN_1220]: "an" }); expect(r(h(V2Dossier))).toBe("");
  });
});

describe("② clé AN : l'effet du oui et du non, données absentes = nicht gelesen", () => {
  it("l'hôte ajoute l'écran après l'élément ; la Steuerung n'est pas l'hôte", () => {
    karte({ [V2_ANTWORT_ECRAN_1220]: "an" });
    const el = h("p", null, "x");
    expect(antwortEcranAn()).toBe(true); expect(antwortDazu(el)).not.toBe(el);
    expect(lies("src/modules/v2/ansicht/antwort1220/antwortHost.jsx").split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n")).not.toMatch(/steuerung/i);
  });
  it("sans droit plan (Mitarbeiter, rôle non lu) : rien n'est calculé ni montré", () => {
    expect(antwortSicht({ weeks: [{}] }, L_MA).art).toBe("verweigert");
    expect(antwortSicht({ weeks: [{}] }, null).art).toBe("verweigert");
    expect(antwortSicht({ weeks: [{}] }, { profil: null, gelesen: false, darf: { plan: false } }).art).toBe("verweigert");
  });
  it("état de l'app absent ou sans semaine : « nicht gelesen », jamais 0 ni liste vide", () => {
    for (const st of [null, {}, { weeks: [] }, { weeks: "kaputt" }]) expect(antwortSicht(st, L_BUERO).art).toBe("nicht_gelesen");
    const t = sichtbar(r(h(V2AntwortWirkung)));
    expect(t).toBe("");   // aucun droit lu dans le banc : l'écran ne dit rien
  });
  it("moteur réel : l'effet de la Zusage et de l'Absage de Y, en Std., sans id", () => {
    const s = antwortAus(antwortWirkung(welt()), L_BUERO);
    expect(s.art).toBe("personen");
    expect(s.basis).toBe("Jetzt: 0 Std. von 16 Std. bereit");
    expect(s.personen).toHaveLength(1);
    expect(s.personen[0].name).toBe(EINE_PERSON);   // anzeige = id : jamais l'id
    expect(s.personen[0].zusage).toBe("Bei Zusage: 16 Std. von 16 Std. bereit, 0 Posten fehlen; 1 Einsatz ändert sein Ergebnis");
    expect(s.personen[0].absage).toBe("Bei Absage: 0 Std. von 16 Std. bereit, 1 Posten fehlt; 1 Einsatz ändert sein Ergebnis");
    expect(JSON.stringify(s)).not.toMatch(/"Y"|"A"|\bX\b/);
  });
  it("un nom lisible passe, un identifiant technique jamais ; clé du moteur fermée → rien ; aucune personne sans réponse → texte", () => {
    const w = welt(); w.ressourcen[1].eigenschaften.anzeige = "Beispiel Person";
    expect(antwortAus(antwortWirkung(w), L_BUERO).personen[0].name).toBe("Beispiel Person");
    w.ressourcen[1].eigenschaften.anzeige = "3f2a9c10-aaaa-bbbb-cccc-1234567890ab";
    expect(antwortAus(antwortWirkung(w), L_BUERO).personen[0].name).toBe(EINE_PERSON);
    expect(antwortAus(null, L_BUERO)).toEqual({ art: "aus" });
    expect(antwortAus(antwortWirkung({ ...welt(), ressourcen: [person("X", ["SI"]), person("Y", ["SA"])] }), L_BUERO).art).toBe("leer");
  });
  it("source Verfügbarkeit non lue : « nicht gemessen », pas d'effet inventé", () => {
    const w = antwortWirkung(welt());
    const s = antwortAus({ ...w, nichtGelesen: ["Verfügbarkeit"] }, L_BUERO);
    expect(s.personen[0].zusage).toMatch(/nicht gemessen/); expect(s.personen[0].absage).toMatch(/nicht gemessen/);
    expect(antwortAus({ ...w, personen: [{ ressourceId: "Y", anzeige: "Y", posten: 1 }] }, L_BUERO).personen[0].zusage).toBe("Bei Zusage: nicht gemessen");
  });
  it("même entrée, même sortie (déterministe, sans horloge)", () => {
    expect(JSON.stringify(antwortAus(antwortWirkung(welt()), L_BUERO))).toBe(JSON.stringify(antwortAus(antwortWirkung(welt()), L_BUERO)));
  });
});

describe("③ règles d'écran et ④ aucune écriture", () => {
  const FICHIERS = ["V2AntwortWirkung.jsx", "antwortEcht.js", "antwortHost.jsx"].map((f) => `src/modules/v2/ansicht/antwort1220/${f}`);
  it("pas de <select>, pas de px hors 1px, pas de lookbehind, pas d'écriture, pas de bouton", () => {
    for (const f of FICHIERS) {
      const t = lies(f).split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
      expect(t).not.toMatch(/<select/i);
      expect(t.replace(/\b1px\b/g, "")).not.toMatch(/\d\s?px\b/);
      expect(t).not.toMatch(/\(\?<[=!]/);
      expect(t).not.toMatch(/<button|onClick|fetch\(|insert|update\(|upsert|\.rpc\(|supabase/);
    }
  });
  it("aucun mot de paie, de motif d'absence ou de montant dans les textes produits", () => {
    const s = JSON.stringify(antwortAus(antwortWirkung(welt()), L_BUERO));
    expect(s).not.toMatch(/€|EUR|Lohn|Urlaub|Krank|Projekt/i);
  });
});
