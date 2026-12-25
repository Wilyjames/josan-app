// K-INNEN-REAL · 20.12.2026 (ordre n°136) — banc de la clé fix:innen_real_1220.
//  AUS (absente, « aus », autre valeur, lecteur qui tombe) : l'adaptateur rend LE MÊME objet, et le rendu des intérieurs de profil
//  (Bild, Liste, nur Bild) a l'empreinte écrite SUR 3c602da826 avant toute ligne de ce lot (_innenReal1220Ref.json, INNEN_REAL_REF=schreiben).
//  AN : cas INVENTÉS (aucun nom de personne, aucune paie) — demandes ouvertes, reçu manquant, reçu perdu, Papierkorb, véhicule au TÜV
//  dépassé, véhicule sans Tankkarte connue, lecture ratée, profil sans l'écran Kraftstoff, autre profil (Einsatzleitung).
//  25.12.2026 : référence réécrite, le catalogue a gagné un vrai déroulé (« Einsatz-Freigabe für Urlaub entscheiden ») ; comparé ligne à ligne, rien d’autre ne change.
//  À rejouer en TZ=UTC et TZ=Europe/Berlin.
import { ohneSchritt } from "./_ohneSchritt7.js";
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { ansichtFuer } from "../innenAnsichten.js";
import { universHuelle } from "../../lesen/innen/ansicht/univers/UniversAnsicht.jsx";
import { PROFIL_INNEN } from "../../lesen/innen/profil/index.js";
import { lesenInnenKraftstoff as domaeneKraftstoff } from "../../lesen/innen/kraftstoff.js";
import { universModell } from "../../lesen/innen/ansicht/univers/universModell.js";
import { UniversSeite } from "../../lesen/innen/ansicht/univers/UniversAnsicht.jsx";
import { ALLE, PROJEKTE } from "../../lesen/innen/ansicht/univers/__tests__/_nurBildFaelle.js";

const REF = path.join(__dirname, "_innenReal1220Ref.json");
const SCHREIBEN = process.env.INNEN_REAL_REF === "schreiben";
const U = "concept:planspiel_innen_univers_1220", NB = "fix:planspiel_innen_nur_bild_1220", R = "fix:innen_real_1220";
const HEUTE = "2026-12-18";
afterEach(() => schalterLeserSetzen(null));
const setzen = (m) => { if (m === null) schalterLeserSetzen(() => { throw new Error("x"); }); else schalterLeserSetzen(() => m); };
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const props = (innen, titel) => ({ innen, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel }], onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel", aktionen: null });

// un dossier réel inventé : un pas de Kraftstoff en cours (Frist dans la KW), un pas d'Einsatzleitung qui suit
const kette = (id, modell, schritte, lage) => ({ kette: { id, kontext: { folge: { modell, schritte } } }, lage });
const DOSSIERS = { ketten: [
  kette("k1", { id: "kraftstoff_ablauf_ma_anfrage", name: "Tankanfrage prüfen" }, [{ nr: 1, profil: "kraftstoff" }, { nr: 2, profil: "einsatzleiter" }],
    [{ nr: 1, titel: "Anfrage entscheiden", stand: "offen", aufgabe: { deadline: "2026-12-17" } }]),
] };
const Q = { dossiers: DOSSIERS, schalter: {}, ansichtenVon: (p) => (p === "kraftstoff" ? ["fuel"] : p === "einsatzleiter" ? ["plan", "lage"] : []) };
const PROFILE_FAELLE = [["kraftstoff", "Kraftstoff"], ["einsatzleiter", "Einsatzleitung"], ["chefin", "Geschäftsführung"]];
const lesenProfil = (ziel) => PROFIL_INNEN[ziel](Q, { profil: "chefin", heute: HEUTE, rechte: null });

// --- les rendus AUS : profil, Bild / Liste / nur Bild, plusieurs cartes ---
const KARTEN_AUS = {
  leer: {}, univers: { [U]: "an" }, nurBild: { [U]: "an", [NB]: "an" },
  realAus: { [U]: "an", [NB]: "an", [R]: "aus" }, realWahr: { [U]: "an", [R]: true }, realEin: { [U]: "an", [R]: "ein" }, fallen: null,
};
async function rendern(innen, titel, m, start) {
  setzen(m);
  const A = await ansichtFuer("profil");
  const C = start === "liste" && A && A.liste ? universHuelle(A.liste, "profil", { start: "liste" }) : A;
  return renderToStaticMarkup(<C {...props(innen, titel)} />);
}
// WILY-1224 (ordre du Chef, 24.12.) : l'assistant porte un nouveau nom ; l'empreinte se prend sur le nom d'avant, le reste reste au même octet.
const nameVorher = (t) => t.replaceAll("Wily fragen", "Josan-Assistent fragen").replace(/(Einplanung|Meldung) über Wily/g, "$1 über den Josan-Assistenten").replace(/Wily: (Person|Einplanung|Meldung)/g, "Josan-Assistent: $1").replaceAll("Wily", "Josan");
async function empreintes() {
  const out = {};
  for (const [ziel, titel] of PROFILE_FAELLE) {
    for (const [k, m] of Object.entries(KARTEN_AUS)) {
      out[`${ziel}|${k}|bild`] = sha(nameVorher(ohneSchritt(await rendern(lesenProfil(ziel), titel, m, "bild"))));
      out[`${ziel}|${k}|liste`] = sha(nameVorher(ohneSchritt(await rendern(lesenProfil(ziel), titel, m, "liste"))));
    }
  }
  return out;
}

describe("AUS : rendu d'avant à l'octet", () => {
  it("empreintes écrites sur 3c602da826", async () => {
    const jetzt = await empreintes();
    if (SCHREIBEN) fs.writeFileSync(REF, `${JSON.stringify(jetzt, null, 1)}\n`);
    const ref = JSON.parse(fs.readFileSync(REF, "utf8"));
    expect(Object.keys(jetzt).length).toBe(3 * 7 * 2);
    expect(jetzt).toEqual(ref);
  }, 60000);
});

// --- l'adaptateur de l'hôte (importé ici seulement : AUS, la référence ci-dessus ne le connaît pas) ---
const realModul = () => import("../innenReal1220.js");
const an = (k) => k === R;
const LEITSTAND = {
  anfragen: [
    { id: "a1", maId: "m1", status: "eingereicht", schichtInfo: { datum: "2026-12-17", baustelle: "Baustelle Nord" } },
    { id: "a2", maId: "m2", status: "eingereicht", schichtInfo: { datum: "2026-12-18" } },
    { id: "a3", maId: "m1", status: "angenommen", schichtInfo: { datum: "2026-12-15" } },                           // Beleg fehlt
    { id: "a4", maId: "m3", status: "ausgezahlt", schichtInfo: { datum: "2026-12-16" } },                           // Beleg verloren
    { id: "a5", maId: "m2", status: "abgeschlossen", schichtInfo: { datum: "2026-12-14" }, beleg: { status: "geprueft" } },
    { id: "a6", maId: "m3", status: "abgelehnt", schichtInfo: { datum: "2026-12-16" } },
  ],
  rueckzahlungen: [], belegverluste: [{ anfrageId: "a4" }], tankbelegPapierkorb: [{ id: "pk1", deletedAt: "2026-12-16T10:00:00Z" }],
};
const FAHRZEUGE = [
  { id: "fz1", kennzeichen: "XX-KS 1", typ: "auto", status: "verfuegbar", tuevBis: "2027-06-01" },
  { id: "fz2", kennzeichen: "XX-KS 2", typ: "bus", status: "verfuegbar", tuevBis: "2026-11-30" },
];
const lesen = (o = {}) => ({ leitstand: () => LEITSTAND, fahrzeuge: () => FAHRZEUGE, leser: () => domaeneKraftstoff, ...o });

describe("AUS : l'adaptateur rend le même objet", () => {
  it("clé absente, « aus », autre valeur, lecteur qui tombe, autre domaine", async () => {
    const { innenReal1220 } = await realModul();
    const M = lesenProfil("kraftstoff");
    for (const f of [() => false, (k) => (k === R ? "aus" : false), () => "an", () => { throw new Error("x"); }]) {
      expect(await innenReal1220("profil", "kraftstoff", M, {}, { an: f, rechte: ["fuel"], heute: HEUTE, lesen: lesen() })).toBe(M);
    }
    const K = { domaene: "kraftstoff", objekte: [] };
    for (const f of [() => false, () => "an", () => { throw new Error("x"); }]) expect(await innenReal1220("kraftstoff", null, K, {}, { an: f, rechte: ["fuel"], heute: HEUTE, lesen: lesen() })).toBe(K);
    const V = { verweigert: true };
    expect(await innenReal1220("profil", "kraftstoff", V, {}, { an, rechte: ["fuel"], lesen: lesen() })).toBe(V);
  });
});

async function anRendern(ziel, titel, opts = {}, karte = { [U]: "an", [NB]: "an", [R]: "an" }, start = "bild") {
  const { innenReal1220 } = await realModul();
  const M = await innenReal1220("profil", ziel, lesenProfil(ziel), {}, { an, profil: "chefin", rechte: ["fuel"], heute: HEUTE, lesen: lesen(), ...opts });
  return { M, html: await rendern(M, titel, karte, start) };
}
const OHNE = ["Gibt", "Bekommt", "Meldet", "im Austausch", "kein Austausch"];

describe("AN : Kraftstoff montre la réalité de la semaine", () => {
  it("demandes ouvertes, reçu manquant, reçu perdu, Papierkorb, véhicules", async () => {
    const { M, html } = await anRendern("kraftstoff", "Kraftstoff");
    expect(M.real1220.kraftstoff.zahlen.anfragen).toEqual({ offen: 2, genehmigt: 3, abgelehnt: 1 });
    expect(M.real1220.kraftstoff.zahlen.belege).toEqual({ fehlend: 1, verloren: 1, papierkorb: 1, eingereicht: 0 });
    expect(html).toContain("Kraftstoff in dieser Woche");
    expect(html).toContain("Tankanfragen: 2 offen · 3 genehmigt · 1 abgelehnt");
    expect(html).toContain("Tankbelege: 1 fehlend · 1 verloren gemeldet · 0 noch nicht geprüft · 1 im Papierkorb");
    expect(html).toContain("Fahrzeuge: 2 · davon 1 mit abgelaufenem TÜV");
    expect(html).toContain("Tankkarten: in der App nicht als eigene Liste geführt, nicht gelesen.");
    expect(html).toContain("Zusammenarbeit laut Ablauf");
    expect(html).toMatch(/\d+ Schritte? an /);
    for (const w of OHNE) expect(html).not.toContain(w);
    const mo = universModell(M, { domaene: "profil", alle: true });
    expect(mo.gruppen.map((g) => g.titel)).toEqual(["Tankanfragen", "Tankbelege", "Papierkorb", "Fahrzeuge", "Vorgänge dieser Woche", "Bildschirme des Profils"]);
    expect(mo.gruppen.some((g) => g.art === "profil")).toBe(false);   // plus aucune maison « profil » (lien du catalogue)
    const ton = (id) => mo.gruppen.flatMap((g) => g.alle).find((h) => h.id === id).ton;
    expect(ton("anfrage:a1")).toBe("warn");
    expect(ton("beleg:a3")).toBe("gefahr");
    expect(ton("beleg:a4")).toBe("gefahr");
    expect(ton("fahrzeug:fz2")).toBe("gefahr");
    expect(ton("fahrzeug:fz1")).toBe("ok");
    expect(ton("schirm:fuel")).toBe("neutral");   // un écran n'est pas vérifié : jamais ✓
    const fz = mo.gruppen.find((g) => g.art === "fahrzeug").alle.find((h) => h.id === "fahrzeug:fz1").o;
    expect(fz.werte.hinweis).toBe("Tankkarte: in der App nicht erfasst");   // véhicule sans carte connue
    expect(fz.werte.tuevBis).toBe("01.06.2027");
  });

  it("chaque maison ouvre sa fiche sans erreur (Kraftstoff et Einsatzleitung)", async () => {
    for (const [ziel, titel] of PROFILE_FAELLE.slice(0, 2)) {
      const { M } = await anRendern(ziel, titel);
      const mo = universModell(M, { domaene: "profil", alle: true });
      for (const item of mo.gruppen.flatMap((g) => g.alle)) {
        const html = renderToStaticMarkup(<UniversSeite modell={mo} {...props(M, titel)} nurBild wahl={{ art: "objekt", item }} onWahl={() => {}} ficheZu={() => {}} />);
        expect(html).toContain("Ausgewählt");
        for (const w of OHNE) expect(html).not.toContain(w);
      }
    }
  });

  it("aucun ✓ / « In Ordnung » sans état lu qui le dit", async () => {
    const { M } = await anRendern("kraftstoff", "Kraftstoff");
    const mo = universModell(M, { domaene: "profil", alle: true });
    for (const h of mo.gruppen.flatMap((g) => g.alle)) if (h.ton === "ok") expect(["genehmigt", "genehmigt, ausgezahlt", "genehmigt, Beleg erhalten", "genehmigt, abgeschlossen", "geprüft", "erledigt", "verfügbar", "erledigt diese Woche"].some((w) => h.zustandText.startsWith(w))).toBe(true);
  });

  it("lecture ratée : « nicht gelesen », jamais 0", async () => {
    const { M, html } = await anRendern("kraftstoff", "Kraftstoff", { lesen: lesen({ leitstand: () => { throw new Error("weg"); }, fahrzeuge: () => ({ fehler: "x" }) }) });
    expect(M.real1220.kraftstoff.zahlen).toEqual({ anfragen: null, belege: null, fahrzeuge: null });
    expect(html).toContain("Tankanfragen: nicht gelesen");
    expect(html).toContain("Tankbelege: nicht gelesen");
    expect(html).toContain("Fahrzeuge: nicht gelesen");
    expect(html).not.toMatch(/Tankanfragen: 0/);
  });

  it("profil sans l'écran Kraftstoff : rien n'est lu", async () => {
    let gelesen = 0;
    const { html } = await anRendern("kraftstoff", "Kraftstoff", { rechte: ["plan"], lesen: lesen({ leitstand: () => { gelesen++; return LEITSTAND; } }) });
    expect(gelesen).toBe(0);
    expect(html).toContain("Kraftstoff-Daten: dein Profil darf sie nicht sehen.");
  });

  it("Liste (nur Bild AUS) : plus de tableau Gibt/Bekommt/Meldet", async () => {
    const { html } = await anRendern("kraftstoff", "Kraftstoff", {}, { [U]: "an", [R]: "an" }, "liste");
    for (const w of OHNE) expect(html).not.toContain(w);
    expect(html).toContain("Zusammenarbeit laut Ablauf");
    expect(html).toContain("Tankanfragen: 2 offen");
  });
});

describe("AN : même règle pour tous les intérieurs de profil", () => {
  it("Einsatzleitung : pas de maisons du catalogue, écrans neutres, Vorgänge réels", async () => {
    const { M, html } = await anRendern("einsatzleiter", "Einsatzleitung");
    expect(M.real1220.kraftstoff).toBeNull();
    for (const w of OHNE) expect(html).not.toContain(w);
    expect(html).not.toContain("Kraftstoff in dieser Woche");
    const mo = universModell(M, { domaene: "profil", alle: true });
    expect(mo.gruppen.every((g) => g.alle.every((h) => h.ton !== "ok" || h.o.art === "vorgang"))).toBe(true);
    expect(mo.gruppen.some((g) => g.art === "profil")).toBe(false);
  });
  it("aucun profil de paie dans « Zusammenarbeit »", async () => {
    for (const [ziel, titel] of PROFILE_FAELLE) {
      const { M, html } = await anRendern(ziel, titel);
      expect(M.real1220.zusammenarbeit.some((z) => /lohn/i.test(z.mit))).toBe(false);
      expect(html).not.toMatch(/Lohnbuchhaltung/);
    }
  });
});

// n°137 : la même règle pour chaque intérieur de DOMAINE (cas inventés des bancs univers, lecteurs réels)
describe("AN : tous les intérieurs de domaine", () => {
  const FALSCH = /eingereicht|\baktiv|laufend|läuft|eingestellt/i;
  it("aucun ✓ sur un état non vérifié ; aucun type de signal du catalogue sans Meldung ; mêmes objets sinon", async () => {
    const { innenReal1220 } = await realModul();
    const gesehen = [];
    for (const F of ALLE) {
      const I0 = F.lesen(F.voll());
      const I = await innenReal1220(F.domaene, null, I0, {}, { an, heute: HEUTE });
      setzen({ [R]: "an" });   // Mitarbeiter, Baustelle : le dessin lit la clé
      const mo = universModell(I, { domaene: F.domaene, alle: true });
      if (!mo) continue;
      gesehen.push(F.domaene);
      for (const h of mo.gruppen.flatMap((g) => g.alle)) {
        if (h.ton === "ok") expect(`${F.domaene}:${h.zustandText}`).not.toMatch(FALSCH);
        if (h.o.art === "signaltyp") expect(h.o.werte.offen).toBeGreaterThan(0);
      }
      // la Liste lit les mêmes objets corrigés (objekte en tableau)
      if (Array.isArray(I.objekte)) for (const o of I.objekte) if (/eingereicht/i.test(String(o.zustandText))) expect(o.zustand).toBe("offen");
      const html = renderToStaticMarkup(<UniversSeite modell={mo} {...props(I, F.titel)} nurBild onWahl={() => {}} />);
      if (mo.objekteZahl > 0 && !mo.gruppen.some((g) => g.alle.some((h) => h.ton === "ok"))) expect(html).not.toContain("In Ordnung");
    }
    expect(gesehen.length).toBe(ALLE.length);
  });
  it("rien à corriger : le même objet (Wochenplan, Zwilling…)", async () => {
    const { innenReal1220 } = await realModul();
    for (const d of ["wochenplan", "zwilling", "kommunikation"]) {
      const F = ALLE.find((x) => x.domaene === d); const I0 = F.lesen(F.voll());
      expect(await innenReal1220(d, null, I0, {}, { an, heute: HEUTE })).toBe(I0);
    }
  });
  it("domaine Kraftstoff : l'encadré de la semaine, comptes avant correction", async () => {
    const { innenReal1220 } = await realModul();
    const F = ALLE.find((x) => x.domaene === "kraftstoff");
    const I = await innenReal1220("kraftstoff", null, F.lesen(F.voll()), {}, { an, heute: HEUTE });
    const mo = universModell(I, { domaene: "kraftstoff", alle: true });
    expect(mo.real.kraftstoff.zeilen[0]).toMatch(/^Tankanfragen: \d+ offen/);
    expect(mo.real.kraftstoff.zeilen.join(" ")).toContain("Fahrzeuge: nicht gelesen");   // la liste des Fahrzeuge n'est pas passée ici
  });
  it("Signale : les types du catalogue sans Meldung sont comptés en texte", async () => {
    const { innenReal1220 } = await realModul();
    const F = ALLE.find((x) => x.domaene === "signale");
    const I = await innenReal1220("signale", null, F.lesen(F.voll()), {}, { an, heute: HEUTE });
    expect(I.real1220.katalogOhneMeldung).toBeGreaterThan(100);
    const html = renderToStaticMarkup(<UniversSeite modell={universModell(I, { domaene: "signale", alle: true })} {...props(I, "Signale")} nurBild onWahl={() => {}} />);
    expect(html).toContain("Signalarten aus dem Katalog ohne offene Meldung");
  });
});

// COORD3 23:46Z : le domaine Projekte est refusé au compte 3 → ses intérieurs restent à l'octet, clé AN comprise
describe("Projekte : jamais touché, clé AN", () => {
  it("même objet, même modèle, même rendu (Bild et Liste) qu'avec la clé AUS", async () => {
    const { innenReal1220 } = await realModul();
    const I0 = PROJEKTE.lesen(PROJEKTE.voll());
    expect(await innenReal1220("projekte", null, I0, {}, { an, heute: HEUTE })).toBe(I0);
    const PJ = { [U]: "an", [NB]: "an", "planspiel:innen_projekte_1218": "an" };
    const html = async (m) => { setzen(m); const A = await ansichtFuer("projekte"); return renderToStaticMarkup(<A {...props(I0, "Projekte")} />); };
    const mod = (m) => { setzen(m); return JSON.stringify(universModell(I0, { domaene: "projekte", alle: true })); };
    expect(await html({ ...PJ, [R]: "an" })).toBe(await html(PJ));
    expect(mod({ ...PJ, [R]: "an" })).toBe(mod(PJ));
    expect(mod({ ...PJ, [R]: "an" })).toContain("eingereicht");   // l'état d'avant reste (Nachtrag « eingereicht »)
  });
});
