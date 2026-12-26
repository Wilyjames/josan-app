// ============================================================
//  SMART v2 · LOT A — LES SEPT DIMENSIONS NOMMÉES, LA BANDE « JOSAN DENKT
//  MIT », LE REPORT SUR L'APPAREIL. (Concept V2 §2.2, §2.5, §3 ; clauses
//  381, 384, 385.)
//
//  Ce banc joue les trois fichiers purs de `lib/smart` sur un monde inventé,
//  sans navigateur. Il tient quatre promesses du concept :
//   ① chaque règle de la file a UNE dimension, et les sept mots existent ;
//   ② la bande ne montre que ce que CET écran a à décider, trois au plus,
//      le reste compté ; elle se tait sur l'écran du Kompass ; elle mène à
//      la Lage quand tout presse ailleurs ; elle dit « pas lu » quand le
//      monde est absent ;
//   ③ un report écrit sur l'appareil est relu par le Kompass et masque la
//      tâche jusqu'à demain six heures, pas une heure de plus ;
//   ④ aucun nombre ne voyage dans une phrase : les comptes sont à côté.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  DIMENSIONEN, DIMENSION, DIMENSION_IDS, dimensionVonRegel, dimensionWort,
  dimensionZiel, REGEL_DIMENSION,
} from "../dimensionen.js";
import {
  beifahrerFuer, josanZahl, satzVon, namenVon, BEIFAHRER_GRUND, BEIFAHRER_MAX,
  kompassAnsicht,
} from "../beifahrer.js";
import { spaeter, ablehnen, aufschuebeLesen, morgenFrueh, AUFSCHUB_KEY } from "../aufschub.js";
import { ENTSCHEIDUNG_REGELN, SCHALTER_REGELN, Q2_REGELN } from "../../entscheidungen.js";
import { KOMPASS_HEIMAT } from "../../kompass.js";
import { ansichtenVon } from "../../roles.js";

/** Un stockage de banc : la forme de localStorage, en mémoire. */
function speicherNeu() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
  };
}

const JETZT = "2026-10-07T08:00:00.000Z";

/** Un monde où l'Einsatzleitung a du travail sur trois écrans : des
 *  Schichten non confirmées (→ unbest), une Einweisung manquante (→ plan)
 *  et une Unterkunft absente (→ unterkunft, qui n'est pas à lui). */
function weltEinsatzleiter() {
  return {
    jetzt: JETZT,
    schichtUnbestaetigt: [
      { sid: "s1", baustelle: "Kandel", tag: "2026-10-08", name: "Adel Muster", beginn: "22:00" },
      { sid: "s2", baustelle: "Kandel", tag: "2026-10-09", name: "Stefan Beispiel", beginn: "22:00" },
    ],
    einweisungFehlt: [
      { sid: "s3", baustelle: "Hanau", tag: "2026-10-08", name: "Malik Probe" },
    ],
    unterkunftFehlt: [
      { sid: "s1", baustelle: "Kandel", tag: "2026-10-08", personen: 3 },
    ],
  };
}

describe("① les sept dimensions, et une par règle", () => {
  it("il y a sept dimensions, chacune avec un mot, un signe et une phrase", () => {
    expect(DIMENSIONEN).toHaveLength(7);
    for (const d of DIMENSIONEN) {
      expect(d.wort).toBeTruthy();
      expect(d.ic).toBeTruthy();
      expect(d.satz.length).toBeGreaterThan(20);
      // Aucun nombre dans une phrase de la maison.
      expect(d.satz).not.toMatch(/\d/);
    }
    expect(new Set(DIMENSION_IDS).size).toBe(7);
  });

  it("chaque règle de la file unique tombe sur une dimension connue", () => {
    for (const r of ENTSCHEIDUNG_REGELN) {
      const d = dimensionVonRegel(r.regel);
      expect(DIMENSION_IDS).toContain(d.id);
      expect(d.bekannt).toBe(true);
    }
  });

  it("les règles nommées à part existent vraiment dans la file", () => {
    // 15.11.2026 (gel 41, M4 gfbh, M6 dyns, au 42) : nk_bewertung_offen est passée dans SCHALTER_REGELN (e6728f94a6, P84) ;
    // la file connaît ce que regelVon résout, ENTSCHEIDUNG_REGELN ∪ SCHALTER_REGELN, comme s4-kompass (ac96065143).
    const codes = new Set([...ENTSCHEIDUNG_REGELN, ...SCHALTER_REGELN, ...Q2_REGELN].map((r) => r.regel));   // 26.12 : Q2_REGELN (Abweichung ohne Maßnahme)
    for (const regel of Object.keys(REGEL_DIMENSION)) expect(codes.has(regel)).toBe(true);
  });

  it("une règle inconnue tombe sur le Kompass et le dit ; une vide aussi", () => {
    expect(dimensionVonRegel("regel_die_es_nicht_gibt")).toEqual({ id: DIMENSION.KOMPASS, bekannt: true });
    expect(dimensionVonRegel("")).toEqual({ id: DIMENSION.KOMPASS, bekannt: false });
    expect(dimensionWort("nichts")).toBe("Kompass");
  });

  it("l'écran d'une dimension est le premier que le profil a ; sinon null", () => {
    expect(dimensionZiel(DIMENSION.RADAR, ansichtenVon("qm"))).toBe("qmcockpit");
    // Le Material a « abweichungen » au socle commun : son Radar y mène.
    expect(dimensionZiel(DIMENSION.RADAR, ansichtenVon("material"))).toBe("abweichungen");
    expect(dimensionZiel(DIMENSION.RADAR, [])).toBe(null);
    expect(dimensionZiel(DIMENSION.ASSISTENT, ansichtenVon("lohn"))).toBe("assistent");
  });
});

describe("② la bande dit ce que CET écran a à décider", () => {
  it("sur « plan », l'Einsatzleitung lit ce qui atterrit sur le plan, et rien d'autre", () => {
    const b = beifahrerFuer("einsatzleiter", "plan", weltEinsatzleiter(), { jetzt: JETZT });
    expect(b.gelesen).toBe(true);
    expect(b.grund).toBe(null);
    expect(b.saetze.length).toBeGreaterThan(0);
    for (const s of b.saetze) {
      expect(s.aktion.view).toBe("plan");
      expect(s.regel).toBe("einweisung_fehlt");
      expect(s.dimension).toBe(DIMENSION.KOMPASS);
      // Les noms sont à côté du texte, jamais dedans.
      expect(s.text).not.toMatch(/Kandel|Adel/);
      expect(s.text).not.toMatch(/\d/);
    }
    // Ce qui atterrit ailleurs se compte, il ne se montre pas ici.
    expect(b.anderswo).toBeGreaterThan(0);
  });

  it("sur « plan », c'est l'Einweisung qui manque, avec son chantier et sa personne à côté", () => {
    const b = beifahrerFuer("einsatzleiter", "plan", weltEinsatzleiter(), { jetzt: JETZT });
    const s = b.saetze.find((x) => x.regel === "einweisung_fehlt");
    expect(s).toBeTruthy();
    expect(s.namen).toContain("Hanau");
    expect(s.ursache).toBeTruthy();
    expect(s.abschluss).toBeTruthy();
  });

  it("l'Unterkunft manquante n'apparaît que sur l'écran où son geste atterrit, jamais ailleurs", () => {
    const w = weltEinsatzleiter();
    for (const v of ansichtenVon("einsatzleiter")) {
      const b = beifahrerFuer("einsatzleiter", v, w, { jetzt: JETZT });
      const da = b.saetze.some((s) => s.regel === "unterkunft_fehlt");
      expect(da).toBe(v === "unterkunft");
    }
  });

  it("trois phrases au plus, le reste compté dans « weitere »", () => {
    const w = { jetzt: JETZT, einweisungFehlt: Array.from({ length: 9 }, (_, i) => (
      { sid: "s" + i, baustelle: "Ort " + i, tag: "2026-10-0" + ((i % 7) + 1), name: "Person " + i })) };
    const b = beifahrerFuer("einsatzleiter", "plan", w, { jetzt: JETZT });
    expect(b.saetze.length).toBe(BEIFAHRER_MAX);
    expect(b.weitere).toBe(9 - BEIFAHRER_MAX);
    // La file regroupe par règle : une seule tâche portant un compte ; ou
    // plusieurs lignes. Dans les deux cas la bande ne dépasse pas son plafond.
    expect(b.saetze.length).toBeLessThanOrEqual(BEIFAHRER_MAX);
    expect(b.saetze.length + b.weitere).toBeGreaterThan(0);
  });

  it("sur l'écran qui porte le Kompass, la bande se tait et le dit", () => {
    const heim = KOMPASS_HEIMAT.einsatzleiter;
    const b = beifahrerFuer("einsatzleiter", heim, weltEinsatzleiter(), { jetzt: JETZT });
    expect(b.grund).toBe(BEIFAHRER_GRUND.KOMPASS_HIER);
    expect(b.saetze).toEqual([]);
    // Et quand le profil a une Lage, c'est elle qui porte le Kompass.
    expect(kompassAnsicht("einsatzleiter", ["lage", "plan"])).toBe("lage");
    expect(kompassAnsicht("einsatzleiter", ["plan"])).toBe(heim);
  });

  it("rien ici mais des choses ailleurs : une ligne vers la Lage, le compte à côté", () => {
    const b = beifahrerFuer("einsatzleiter", "konto", weltEinsatzleiter(), { jetzt: JETZT });
    expect(b.saetze).toEqual([]);
    expect(b.grund).toBe(BEIFAHRER_GRUND.ANDERSWO);
    expect(b.anderswo).toBeGreaterThan(0);
  });

  it("rien nulle part : le silence, nommé", () => {
    const b = beifahrerFuer("einsatzleiter", "konto", { jetzt: JETZT, schichtUnbestaetigt: [], einweisungFehlt: [], unterkunftFehlt: [] }, { jetzt: JETZT });
    expect(b.saetze).toEqual([]);
    expect(b.grund).toBe(BEIFAHRER_GRUND.NICHTS);
  });

  it("un monde absent n'est pas un monde vide : « pas lu », et la pastille est null", () => {
    const b = beifahrerFuer("einsatzleiter", "plan", null, { jetzt: JETZT });
    expect(b.gelesen).toBe(false);
    expect(b.grund).toBe(BEIFAHRER_GRUND.NICHT_GELESEN);
    expect(josanZahl("einsatzleiter", null)).toEqual({ gelesen: false, zahl: null, dringend: null });
    const z = josanZahl("einsatzleiter", weltEinsatzleiter(), { jetzt: JETZT });
    expect(z.gelesen).toBe(true);
    expect(z.zahl).toBeGreaterThan(0);
  });

  it("les noms d'une tâche se dédoublonnent et ne portent pas de vide", () => {
    expect(namenVon({ baustelle: "Kandel", tag: "2026-10-08", person: "", objekte: ["Kandel", "GSM-R", null] }))
      .toEqual(["Kandel", "2026-10-08", "GSM-R"]);
    const s = satzVon({ id: "x", regel: "ln_fehlt", anzahl: 1, aktion: { view: "ln" } });
    expect(s.anzahl).toBe(null);
    expect(s.dimension).toBe(DIMENSION.KOMPASS);
  });
});

describe("③ « Später » : un report sur l'appareil, relu par le Kompass", () => {
  it("demain six heures, heure locale", () => {
    const bis = new Date(morgenFrueh("2026-10-07T20:30:00.000Z"));
    const ref = new Date("2026-10-07T20:30:00.000Z");
    expect(bis.getHours()).toBe(6);
    expect(bis.getMinutes()).toBe(0);
    expect(bis.getDate()).toBe(new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() + 1).getDate());
    expect(morgenFrueh("kein datum")).toBe(null);
  });

  it("un report écrit masque la tâche jusqu'à sa date, puis la rend", () => {
    const sp = speicherNeu();
    const w = weltEinsatzleiter();
    const vorher = beifahrerFuer("einsatzleiter", "plan", w, { jetzt: JETZT });
    const satz = vorher.saetze.find((x) => x.regel === "einweisung_fehlt");
    expect(satz).toBeTruthy();

    const liste = spaeter(sp, { aufgabe: satz, wer: "Einsatzleitung", jetzt: JETZT });
    expect(Array.isArray(liste)).toBe(true);
    expect(liste).toHaveLength(1);
    expect(liste[0].art).toBe("vertagt");
    expect(liste[0].id).toBe(satz.id);

    const gelesen = aufschuebeLesen(sp);
    const nachher = beifahrerFuer("einsatzleiter", "plan", w, { jetzt: JETZT, aufschuebe: gelesen });
    expect(nachher.saetze.some((x) => x.regel === "einweisung_fehlt")).toBe(false);

    // Le lendemain à sept heures, la tâche est de retour.
    const spaet = beifahrerFuer("einsatzleiter", "plan", w, { jetzt: "2026-10-08T07:00:00.000Z", aufschuebe: gelesen });
    expect(spaet.saetze.some((x) => x.regel === "einweisung_fehlt")).toBe(true);
  });

  it("un refus ne masque rien", () => {
    const sp = speicherNeu();
    const w = weltEinsatzleiter();
    const satz = beifahrerFuer("einsatzleiter", "plan", w, { jetzt: JETZT }).saetze[0];
    ablehnen(sp, { aufgabe: satz, grund: "Nicht meine Baustelle", wer: "Einsatzleitung", jetzt: JETZT });
    const b = beifahrerFuer("einsatzleiter", "plan", w, { jetzt: JETZT, aufschuebe: aufschuebeLesen(sp) });
    expect(b.saetze.some((x) => x.id === satz.id)).toBe(true);
  });

  it("trois états du stockage : muet, vide, lu ; un refus sans motif n'est pas écrit", () => {
    expect(aufschuebeLesen(null)).toBe(null);
    const sp = speicherNeu();
    expect(aufschuebeLesen(sp)).toEqual([]);
    sp.setItem(AUFSCHUB_KEY, "{kaputt");
    expect(aufschuebeLesen(sp)).toBe(null);
    const sp2 = speicherNeu();
    expect(ablehnen(sp2, { aufgabe: { id: "x" }, grund: "" })).toBe(null);
    expect(aufschuebeLesen(sp2)).toEqual([]);
  });
});
