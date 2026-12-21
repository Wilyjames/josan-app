// V2 · R-C vague 2 — §12.1–12.3 et §16.5. Données fictives. TZ=UTC et TZ=Europe/Berlin.
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import {
  EREIGNISSE, SERVER_PROFILE, GESUNDHEIT_ARTEN, ereignisNormalisieren, ereignisseAusVerdikten,
  ereignisseEinmal, dossiersBilden, ausbreiten, signaleBilden, buendeln, signalZustand, meinZwillingStand, ESKALATION_AN,
  verdiktFuer, GESCHUETZT, V2_PROPAGATION_SCHALTER, v2PropagationAn,
} from "../index.js";
import { GESCHUETZT as SERVER_GESCHUETZT } from "../../../zwillingZustand/zustand.js";
import { fahrzeugePruefen, bettenPruefen } from "../../ressourcen/index.js";
import { berlinMinuten } from "../../kern/index.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const WURZEL = join(HIER, "../../../../..");
const NACHT = { von: berlinMinuten("2026-12-14", "22:00"), bis: berlinMinuten("2026-12-15", "06:00") };

describe("§12.1 · le catalogue des événements, construit sur le code réel", () => {
  it("les 17 lignes du concept, chacune avec un état réel, des profils et un critère de fin", () => {
    expect(EREIGNISSE).toHaveLength(17);
    for (const e of EREIGNISSE) {
      expect(["server+emitter", "server_ohne_emitter", "befund", "v2"]).toContain(e.stand);
      expect(e.reagieren.length).toBeGreaterThan(0);
      expect(e.abschluss).toBeTruthy();
      expect(e.konzept).toMatch(/^12\.1 /);
    }
  });
  it("les profils recopiés sont ceux du serveur (zwilling_ereignis_profile, liste v_alt)", () => {
    const sql = readFileSync(join(WURZEL, "supabase/migrations/20261213170000_zwilling_concept_reste.sql"), "utf8");
    for (const [art, profile] of Object.entries(SERVER_PROFILE)) {
      const zeile = new RegExp(`when '${art}'\\s+then (?:case when public\\.zwilling_concept_reste_an\\(\\) then )?array\\[([^\\]]*)\\]`).exec(sql);
      expect(zeile, art).not.toBe(null);
      expect(zeile[1].split(",").map((x) => x.trim().replace(/'/g, ""))).toEqual(profile);
    }
  });
  it("chaque fichier cité comme source existe dans le dépôt", () => {
    for (const e of EREIGNISSE) for (const m of e.quelle.matchAll(/((?:src|migrations)\/[\w/.-]+\.(?:js|jsx|sql))/g)) {
      const pfad = m[1].startsWith("migrations/") ? join(WURZEL, "supabase", m[1]) : join(WURZEL, m[1]);
      expect(existsSync(pfad), m[1]).toBe(true);
    }
  });
  it("santé : jamais par la porte générale, jamais de motif ; la liste protégée est celle du serveur", () => {
    expect(GESUNDHEIT_ARTEN).toEqual(["krankmeldung", "arbeitsunfall", "ausfall"]);
    expect(GESCHUETZT).toEqual(SERVER_GESCHUETZT);
    for (const e of EREIGNISSE.filter((x) => GESUNDHEIT_ARTEN.includes(x.art))) expect(e.gesundheit).toBe(true);
  });
  it("l'identifiant d'un fait suit la règle du serveur : deux canaux, un fait", () => {
    const a = ereignisNormalisieren({ art: "panne", objektRef: "FZ|1", kanal: "chat" });
    const b = ereignisNormalisieren({ typ: "panne", objektRef: "FZ|1", kanal: "formular" });
    expect(a.id).toBe("ereignis:panne:fahrzeug:fz|1");
    expect(b.id).toBe(a.id);
    expect(ereignisseEinmal([a, b])[0]).toMatchObject({ meldungen: 2, kanaele: ["chat", "formular"] });
  });
  it("les verdicts V2 font naître les événements que l'app n'émet pas (panne, conducteur, lit)", () => {
    const fz = fahrzeugePruefen({ bedarfe: [{ engagementId: "B", baustelle: "B", segment: NACHT, personen: 2, fahrer: [{ personId: "P", fuehrerschein: "gueltig" }] }],
      fahrzeuge: [{ typ: "fahrzeug", id: "V-B", verfuegbar: [{ von: 0, bis: 9e12 }], eigenschaften: { status: "werkstatt", sitze: 2 } }], quellen: { fuehrerscheine: "gelesen" } }).verdikte;
    const bt = bettenPruefen({ bedarfe: [{ engagementId: "C", baustelle: "C", naechte: ["2026-12-15"], personen: [{ personId: "S2" }] }], unterkuenfte: [] }).verdikte;
    const ev = ereignisseAusVerdikten([...fz, ...bt]);
    expect(ev.map((e) => e.def).sort()).toEqual(["panne", "unterkunft_weg"]);
    expect(JSON.stringify(ev)).not.toMatch(/"P"|S2/);   // aucune personne dans l'événement
  });
});

describe("§12.2 · un dossier par incident", () => {
  const zut = [{ ressourceId: "V1", engagementId: "A" }, { ressourceId: "V1", engagementId: "B" }, { ressourceId: "L1", engagementId: "B" }, { ressourceId: "L1", engagementId: "C" }];
  it("la propagation marque les objets visités (aucune boucle) et garde les chemins", () => {
    const r = ausbreiten(["ressource:V1"], [...zut, ...zut], { tiefe: 9 });
    expect([...r.objekte].sort()).toEqual(["engagement:A", "engagement:B", "engagement:C", "ressource:L1", "ressource:V1"]);
    expect(r.pfade.find((p) => p[p.length - 1] === "engagement:C")).toEqual(["ressource:V1", "engagement:B", "ressource:L1", "engagement:C"]);
    expect(ausbreiten(["ressource:V1"], zut, { tiefe: 1 }).objekte.has("engagement:C")).toBe(false);
  });
  it("deux incidents sur la même vacation : deux dossiers, deux causes, heures sur l'union", () => {
    const r = dossiersBilden({ ereignisse: [
      { typ: "panne", objektRef: "v1", engagementIds: ["A"], segmente: [NACHT] },
      { typ: "unterkunft_weg", objektRef: "bett|a", engagementIds: ["A"], segmente: [{ von: NACHT.von + 240, bis: NACHT.bis + 120 }] }] });
    expect(r.dossiers).toHaveLength(2);
    expect(r.jeEngagement.A.ursachen).toHaveLength(2);
    expect(r.jeEngagement.A.minuten).toBe(600);   // 480 + 360 − 240 de recouvrement
  });
  it("un texte semblable seul ne rapproche rien : proposition « zu_bestaetigen »", () => {
    const r = dossiersBilden({ ereignisse: [{ typ: "panne", objektRef: "v1", text: "Auto springt nicht an" }, { typ: "panne", objektRef: "v2", text: "auto springt nicht an!" }] });
    expect(r.dossiers).toHaveLength(2);
    expect(r.vorschlaege).toEqual([{ a: "ereignis:panne:fahrzeug:v1", b: "ereignis:panne:fahrzeug:v2", stand: "zu_bestaetigen", grund: "Nur ähnlicher Text — Zuordnung bitte bestätigen" }]);
  });
});

describe("§12.3 · règles de notification (pour SIGNALE)", () => {
  const { dossiers } = dossiersBilden({ ereignisse: [{ typ: "panne", objektRef: "v1", engagementIds: ["A"], frist: NACHT.von }] });
  it("destinataire = profil, lieu = Mein Zwilling ; qui agit et avant quand", () => {
    const s = signaleBilden(dossiers, { jetzt: NACHT.von - 60 });
    expect(s.map((x) => x.an.profil)).toEqual(SERVER_PROFILE.panne);
    for (const x of s) { expect(Object.keys(x.an)).toEqual(["profil"]); expect(x.ort).toBe("mein_zwilling"); expect(x.bis).toBe(NACHT.von); }
    expect(s.find((x) => x.an.profil === "fuhrpark").handeln).toBe("du");
    expect(s.find((x) => x.an.profil === "einsatzleiter").handeln).toBe("fuhrpark");
  });
  it("l'escalade n'arrive qu'à l'échéance, et seulement si le résultat n'est pas vérifié", () => {
    expect(signaleBilden(dossiers, { jetzt: NACHT.von - 1 }).some((x) => x.eskalation)).toBe(false);
    const f = signaleBilden(dossiers, { jetzt: NACHT.von });
    expect(f.filter((x) => x.eskalation).map((x) => x.eskalation.an)).toEqual([{ profil: ESKALATION_AN }]);
    const ok = signaleBilden(dossiers, { jetzt: NACHT.von + 60, marken: { [`${dossiers[0].id}|fuhrpark`]: { gelesen: true, ergebnisGeprueft: true } } });
    expect(ok.some((x) => x.eskalation)).toBe(false);
  });
  it("lu, pris en charge, exécuté, vérifié : quatre états ; seul le dernier ferme", () => {
    expect(signalZustand({ gelesen: true })).toBe("gelesen");
    expect(signalZustand({ gelesen: true, uebernommen: true, ausgefuehrt: true })).toBe("ausgefuehrt");
    expect(signalZustand({ ergebnisGeprueft: true })).toBe("ergebnis_geprueft");
  });
  it("informatif regroupé ; changement important explicite ; voie prioritaire à part", () => {
    const d = dossiersBilden({ ereignisse: [
      { typ: "aufnahme", objektRef: "p1" }, { typ: "nachweis_ablauf", objektRef: "d1" },
      { typ: "schicht_verschoben", objektRef: "w51", aenderung: ["datum"] }, { typ: "terrain_alarm", objektRef: "s1" }] }).dossiers;
    const b = buendeln(signaleBilden(d, { jetzt: 0 }));
    const verw = b.filter((x) => x.an.profil === "verwaltung" && x.gebuendelt);
    expect(verw).toEqual([{ an: { profil: "verwaltung" }, ort: "mein_zwilling", gebuendelt: true, dossiers: ["dossier:person:p1", "dossier:dokument:d1"], anzahl: 2 }]);
    expect(b.filter((x) => x.wichtig).every((x) => x.dossierId === "dossier:projekt:w51")).toBe(true);
    expect(b.filter((x) => x.kanal === "vorrang").every((x) => x.dossierId === "dossier:schicht:s1")).toBe(true);
  });
  it("réponse utile : rappels annulés ; réponse sur une version dépassée : demande gardée ouverte", () => {
    const d2 = dossiersBilden({ ereignisse: [{ typ: "panne", objektRef: "v1", version: 2 }] }).dossiers;
    const er = { [d2[0].id]: ["r1", "r2"] };
    expect(signaleBilden(d2, { jetzt: 0, antworten: { [d2[0].id]: { version: 2 } }, erinnerungen: er })[0].erinnerungen).toEqual([]);
    const alt = signaleBilden(d2, { jetzt: 0, antworten: { [d2[0].id]: { version: 1 } }, erinnerungen: er })[0];
    expect(alt.erinnerungen).toEqual(["r1", "r2"]);
    expect(alt.hinweis).toMatch(/ältere Version/);
  });
  it("santé : aucun contenu, même à l'escalade", () => {
    const d = dossiersBilden({ ereignisse: [{ art: "ausfall", objektRef: "s9", frist: 10 }] }).dossiers;
    const s = signaleBilden(d, { jetzt: 10 });
    expect(s.every((x) => x.was === "Schicht ohne Besetzung")).toBe(true);
    expect(JSON.stringify(s)).not.toMatch(/krank|arzt/i);
  });
  it("Mein Zwilling : propre tâche, surveillance, lecture incomplète", () => {
    const s = signaleBilden(dossiers, { jetzt: 0 });
    expect(meinZwillingStand(s, "fuhrpark").text).toBe("1 eigene Aufgabe offen");
    expect(meinZwillingStand(s, "einsatzleiter").text).toBe("Keine eigene Aufgabe offen · 1 im Blick behalten");
  });
});

describe("§16.5 · qui voit quel verdict", () => {
  const v = fahrzeugePruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, personen: 2, fahrer: [{ personId: "P1", fuehrerschein: "gueltig" }], personIds: ["P1"] }],
    fahrzeuge: [{ typ: "fahrzeug", id: "V1", verfuegbar: [{ von: 0, bis: 9e12 }], eigenschaften: { kennzeichen: "K-1", sitze: 2 } }], quellen: { fuehrerscheine: "gelesen" } }).verdikte[0];
  it("le métier voit le détail ; un autre profil voit l'état et le premier motif seulement", () => {
    expect(verdiktFuer(v, { profil: "fuhrpark" }).fahrzeugId).toBe("V1");
    const lnb = verdiktFuer(v, { profil: "lnb" });
    expect(lnb.zustand).toBe("bereit");
    expect(lnb.fahrzeugId).toBe(undefined);
    expect(lnb.gruende).toHaveLength(1);
  });
  it("les personnes ne sortent que vers la Leitung ; aucun montant ; profil inconnu : rien", () => {
    expect(verdiktFuer(v, { profil: "fuhrpark" }).betroffenePersonen).toBe(undefined);
    expect(verdiktFuer(v, { profil: "einsatzleiter" }).betroffenePersonen).toBe(2);
    expect(verdiktFuer({ ...v, kostenEuro: 90 }, { profil: "chefin" }).kostenEuro).toBe(undefined);
    expect(verdiktFuer(v, {})).toBe(null);
  });
});

describe("clé et pureté", () => {
  it("concept:v2_propagation_1216, AUS sans carte", () => {
    expect(V2_PROPAGATION_SCHALTER).toBe("concept:v2_propagation_1216");
    expect(v2PropagationAn()).toBe(false);
  });
  const VERBOTEN = [/(^|\/)lohn[^/]*\.js$/i, /lohnsaetze/i, /^src\/lib\/lohn/i, /^src\/modules\/lohn\//i, /AbwesenheitenView/, /(^|\/)woche\.js$/, /(^|\/)supabase\.js$/];
  const dateien = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === "__tests__" ? [] : dateien(join(d, e.name))) : (/\.js$/.test(e.name) ? [join(d, e.name)] : [])));
  for (const f of [...dateien(join(HIER, "..")), ...dateien(join(HIER, "../../recette"))]) {
    it(`pur : ${relative(join(HIER, "../.."), f)}`, () => {
      const r = reinheit(f);
      expect(r.verboten).toEqual([]);
      expect(r.dateien.map((x) => relative(WURZEL, x)).filter((x) => VERBOTEN.some((re) => re.test(x)))).toEqual([]);
    });
  }
});
