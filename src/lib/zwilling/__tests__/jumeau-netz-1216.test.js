// ADAPT-JUMEAU-2 (16.12) — banc « sans perte » du lot 4 « Das Netz » (clé concept:jumeau_ablaeufe_1216, livrée AUS).
//  Monde : les 48 modèles serveur générés (katalogModelle.gen.json, anciens ids, fonctions réelles du Stamm, aucun nom).
//  ⑨ AUS : la porte rend les sources, le MÊME objet ; netzBauen identique à l'octet.
//  ⑩ ancien id ⇒ même résultat AN et AUS : Ablauf normalisé, contrôle (befunde des anciens ids), simulation de chaque signal,
//     « Fällt eine Funktion aus » pour chaque fonction, chaîne exécutante.
//  ⑪ AN : les Abläufe du nouveau catalogue entrent, porteur = profil, jamais la paie, « nicht gelesen » reste null.
//  ⑫ AN + concept:signale_v2_1216 : les signaux SIGNALE démarrent l'Ablauf de leur pas 1 ; aucune erreur « Funktion fehlt ».
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { netzBauen, netzPruefen, simuliereSignal, ausfallWirkung, ausfuehrendeKette } from "../ablaufNetz.js";
import { jumeauNetzErgaenzen, istProfilTraeger, JUMEAU_SCHALTER, nrMax, NR_MAX_ALT, NR_MAX_NEU, jumeauVerlauf } from "../katalogTor.js";
import { katalogVerknuepfungen } from "../katalog.js";

const GEN = JSON.parse(readFileSync(new URL("../katalogModelle.gen.json", import.meta.url), "utf8"));
const NEU = JSON.parse(readFileSync(new URL("../../../modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json", import.meta.url), "utf8"));
const AUS = {};
const AN = { [JUMEAU_SCHALTER]: "an" };
const AN_SIG = { [JUMEAU_SCHALTER]: "an", "concept:signale_v2_1216": "an" };
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));

const ALT_IDS = new Set(GEN.modelle.map((m) => m.id));
const FUNKTIONEN = (GEN.funktionen || []).map((f) => (typeof f === "string" ? { id: f, name: f } : f));
const FIDS = [...new Set(GEN.modelle.flatMap((m) => m.schritte.map((s) => s.funktion_id)))].sort();
const quellen = () => ({
  funktionen: FUNKTIONEN.length ? FUNKTIONEN : FIDS.map((id) => ({ id, name: id })),
  aufgaben: FIDS.map((f) => ({ id: `a_${f}`, funktion_id: f, titel: `Aufgabe ${f}` })),
  ablaeufe: GEN.modelle.map((m) => ({ ...m, name: m.id })),
  signalRegeln: GEN.modelle.map((m) => ({ typ: `sig_${m.id}`, funktion_id: m.schritte[0].funktion_id, aufgabe: `Aufgabe ${m.schritte[0].funktion_id}` })),
  ketten: [],
  verknuepfungen: [...GEN.modelle.map((m) => ({ art: "startet", von: `sig_${m.id}`, nach: m.id })),
    ...GEN.modelle.slice(0, -1).map((m, i) => ({ art: "meldet", von: m.id, nach: `sig_${GEN.modelle[i + 1].id}` })), ...katalogVerknuepfungen()],
});
const ALT_SIG = new Set(GEN.modelle.map((m) => `sig_${m.id}`));
const alt = (b) => b.filter((x) => (x.ablauf ? ALT_IDS.has(x.ablauf) : true) && (x.signal ? ALT_SIG.has(x.signal) : true) && !istProfilTraeger(x.funktion) && !(x.ablaeufe || []).some((a) => !ALT_IDS.has(a)));

describe("⑨ AUS : le réseau d'hier, à l'octet", () => {
  it("la porte rend le même objet ; netzBauen sans clé = netzBauen d'hier", () => {
    const q = quellen();
    expect(jumeauNetzErgaenzen(q, AUS)).toBe(q);
    for (const w of ["aus", "AN", true, 1]) expect(jumeauNetzErgaenzen(q, { [JUMEAU_SCHALTER]: w })).toBe(q);
    karte(AUS);
    expect(JSON.stringify(netzBauen(q))).toBe(JSON.stringify(netzBauen(q, { an: AUS })));
    expect(netzBauen(q).ablaeufe.every((a) => ALT_IDS.has(a.id))).toBe(true);
  });
  it("une source non lue reste non lue (AN comme AUS)", () => {
    const n = netzBauen({ funktionen: [] }, { an: AN });
    expect(n.ablaeufe).toBe(null);
    expect(n.nichtGelesen).toContain("ablaeufe");
  });
});

describe("⑩ ancien id ⇒ même résultat AN et AUS", () => {
  for (const k of [AN, AN_SIG]) {
    const tag = k === AN ? "AN" : "AN+SIGNALE";
    it(`${tag} : chaque Ablauf ancien normalisé à l'identique`, () => {
      const a = netzBauen(quellen(), { an: AUS }); const b = netzBauen(quellen(), { an: k });
      const nb = new Map(b.ablaeufe.map((x) => [x.id, x]));
      for (const x of a.ablaeufe) expect(nb.get(x.id)).toEqual(x);
    });
    it(`${tag} : contrôle du réseau — les befunde des anciens ids sont les mêmes`, () => {
      karte(AUS); const a = netzPruefen(netzBauen(quellen(), { an: AUS }));
      karte(k); const b = netzPruefen(netzBauen(quellen(), { an: k }));
      expect(alt(b)).toEqual(alt(a));
      expect(b.some((x) => x.code === "schritt_funktion_fehlt" && istProfilTraeger(x.funktion))).toBe(false);
    });
    it(`${tag} : chaque signal ancien, chaque fonction en panne — même simulation`, () => {
      karte(AUS); const a = netzBauen(quellen(), { an: AUS });
      karte(k); const b = netzBauen(quellen(), { an: k });
      for (const m of GEN.modelle) {
        const opt = { signal: `sig_${m.id}`, am: "2026-12-14", ausfall: [m.schritte[0].funktion_id] };
        expect(simuliereSignal(b, opt)).toEqual(simuliereSignal(a, opt));
        expect(simuliereSignal(b, { ...opt, ausfall: [] })).toEqual(simuliereSignal(a, { ...opt, ausfall: [] }));
        expect(ausfuehrendeKette(b, m.id)).toEqual(ausfuehrendeKette(a, m.id));
      }
      for (const f of FIDS) expect(ausfallWirkung(b, f)).toEqual(ausfallWirkung(a, f));
    });
  }
});

describe("⑪ AN : le nouveau catalogue dans le réseau", () => {
  it("chaque Ablauf tiré du code entre, porté par des profils ; la paie jamais", () => {
    const n = netzBauen(quellen(), { an: AN });
    const neu = n.ablaeufe.filter((a) => !ALT_IDS.has(a.id));
    expect(neu.length).toBe(NEU.ablaeufe.filter((a) => a.schritte.some((s) => s.profil && s.profil !== "lohn")).length);
    for (const a of neu) for (const s of a.schritte) {
      expect(istProfilTraeger(s.funktion_id)).toBe(true);
      expect(s.funktion_id).not.toBe("profil:lohn");
      expect(typeof s.frist_gemessen).toBe("boolean");
    }
    expect(n.kanten.filter((x) => x.art === "schritt" && istProfilTraeger(x.nach)).length).toBeGreaterThan(900);
  });
  it("« Fällt ein Profil aus » : les Abläufe du profil, sans toucher aux fonctions", () => {
    const w = ausfallWirkung(netzBauen(quellen(), { an: AN }), "profil:kraftstoff");
    expect(w.betroffen.length).toBeGreaterThan(0);
    expect(w.betroffen.every((x) => !ALT_IDS.has(x.ablauf))).toBe(true);
  });
});

describe("⑫ AN + SIGNALE : les nouveaux signaux démarrent leurs Abläufe", () => {
  it("un signal adressé au pas 1 démarre son Ablauf ; la simulation suit le catalogue", () => {
    const n = netzBauen(quellen(), { an: AN_SIG });
    const st = n.verknuepfungen.filter((v) => v.notiz === "signale_v2_1216");
    expect(st.length).toBeGreaterThan(0);
    const r = simuliereSignal(n, { signal: st[0].von, am: "2026-12-14" });
    expect(r.gueltig).toBe(true);
    expect(r.zeitlinie.some((z) => z.ablauf === st[0].nach)).toBe(true);
    expect(r.zeitlinie.every((z) => !String(z.funktion_id).includes("lohn"))).toBe(true);
    const nur = netzBauen(quellen(), { an: AN });
    expect(nur.verknuepfungen.some((v) => v.notiz === "signale_v2_1216")).toBe(false);
    const p = netzPruefen(n);
    expect(p.some((x) => (x.code === "signal_funktion_fehlt" || x.code === "signal_ohne_aufgabe") && String(x.signal) && istProfilTraeger(x.funktion))).toBe(false);
  });
});

describe("⑬ lot 5 · la borne nr", () => {
  it("ancien id : 8, AN comme AUS ; nouvel id : 8 AUS, NR_MAX_NEU AN (≥ le plus long Ablauf)", () => {
    const lang = NEU.ablaeufe.reduce((m, a) => Math.max(m, a.schritte.length), 0);
    expect(NR_MAX_NEU).toBeGreaterThanOrEqual(lang);
    for (const id of ALT_IDS) { expect(nrMax(id, AUS)).toBe(NR_MAX_ALT); expect(nrMax(id, AN)).toBe(NR_MAX_ALT); }
    for (const a of NEU.ablaeufe) { expect(nrMax(a.id, AUS)).toBe(8); expect(nrMax(a.id, AN)).toBe(NR_MAX_NEU); expect(nrMax(a.id, true)).toBe(NR_MAX_NEU); }
  });
});

// ---- lot 5 · Was wäre / Regler : la borne nr passe par la porte (ancien id ⇒ même résultat AN et AUS) -------------------------
import { rejoue } from "../reglerSimulation.js";
import { verlaufBasis } from "../../../modules/tagesbericht/rejeuReglage.js";
import { VERLAUF } from "../../../modules/tagesbericht/__tests__/_rejeu-global-daten.js";
import { traegerUrteil } from "../../../modules/tagesbericht/zwillingLernenKomplett.js";
import { schrittAenderung } from "../../../modules/tagesbericht/schrittSteuerung.js";
import { ketteAenderung, KETTE_TEXT } from "../../../modules/tagesbericht/eskalationKette.js";

const LANG = NEU.ablaeufe.find((a) => a.schritte.length > 12);
const langModell = { id: LANG.id, schritte: LANG.schritte.map((s) => ({ nr: s.nr, funktion_id: "einsatzleitung", titel: s.titel, frist_werktage: 1 })) };
const alleFrei = (modelle) => ({ offen: modelle.flatMap((m) => [{ art: "ablauf", element: m.id, kategorie: "frei" },
  ...m.schritte.map((s) => ({ art: "schritt", element: `${m.id}#${s.nr}`, kategorie: "frei" }))]) });
const FN = FIDS.map((id) => ({ id, name: id }));

describe("⑭ lot 5 · Was wäre / Regler : ancien id ⇒ même résultat AN et AUS", () => {
  it("rejoue (moteur du Regler, relais compris) : le Verlauf de banc, à l'octet", () => {
    const o = { stichtag: VERLAUF.stichtag, takt: 15 };
    karte(AUS); const a = rejoue(verlaufBasis(VERLAUF, null), { werte: VERLAUF.einstellungen.werte, stufen: VERLAUF.stufen }, o);
    karte(AN_SIG); const b = rejoue(verlaufBasis(VERLAUF, null), { werte: VERLAUF.einstellungen.werte, stufen: VERLAUF.stufen }, o);
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
  });
  it("le Verlauf du moteur : AUS le même objet ; AN nr_max pour les seuls Abläufe du catalogue (un Verlauf d'anciens ids : le même objet)", () => {
    expect(jumeauVerlauf(VERLAUF, AUS)).toBe(VERLAUF);
    expect(jumeauVerlauf(VERLAUF, AN)).toBe(VERLAUF);
    const v = { ...VERLAUF, ablaeufe: [...VERLAUF.ablaeufe, { id: LANG.id, schritte: langModell.schritte }] };
    expect(jumeauVerlauf(v, AUS)).toBe(v);
    expect(jumeauVerlauf(v, AN).nr_max).toEqual({ [LANG.id]: NR_MAX_NEU });
  });
  it("traegerUrteil, Schritt steuern (ordnung), Eskalation : chaque ancien Ablauf, nr 0–10, identiques", () => {
    const modelle = GEN.modelle.map((m) => ({ ...m, name: m.id }));
    const einstufung = alleFrei(modelle);
    const verlauf = { ablaeufe: modelle, einstellungen: { werte: {} } };
    const antwort = { ketten: [], schutz: Object.fromEntries(modelle.flatMap((m) => m.schritte.map((s) => [`${m.id}#${s.nr}`, null]))) };
    const lauf = () => modelle.flatMap((m) => Array.from({ length: 11 }, (_, nr) => [
      traegerUrteil({ modell: m, schritt: { nr, funktion_id: m.schritte[0].funktion_id }, nach: "einsatzleitung", funktionen: FN, einstufung }),
      schrittAenderung({ art: "ordnung", ablaufId: m.id, nr, wert: 1 }, { verlauf, modelle }),
      ketteAenderung({ art: "eskalation", ablaufId: m.id, nr, wert: null }, verlauf, antwort),
    ]));
    karte(AUS); const a = JSON.stringify(lauf());
    karte(AN); const b = JSON.stringify(lauf());
    expect(b).toBe(a);
  });
  it("un Ablauf du nouveau catalogue au-delà de 8 pas : AUS refusé (comme hier), AN jugé", () => {
    const einstufung = alleFrei([langModell]);
    const u = () => traegerUrteil({ modell: langModell, schritt: { nr: 10, funktion_id: "einsatzleitung" }, nach: "disposition_el", funktionen: [...FN, { id: "disposition_el", name: "x" }], einstufung });
    karte(AUS); expect(u().grund).toBe("ziel_unbekannt");
    karte(AN); expect(u().grund).not.toBe("ziel_unbekannt");
    const verlauf = { ablaeufe: [langModell], einstellungen: { werte: {} } };
    const antwort = { ketten: [], schutz: { [`${LANG.id}#10`]: null } };
    karte(AUS); expect(ketteAenderung({ art: "eskalation", ablaufId: LANG.id, nr: 10, wert: null }, verlauf, antwort).fehler).toBe(KETTE_TEXT.unbekannt);
    karte(AN); expect(ketteAenderung({ art: "eskalation", ablaufId: LANG.id, nr: 10, wert: null }, verlauf, antwort).fehler).not.toBe(KETTE_TEXT.unbekannt);
  });
});
