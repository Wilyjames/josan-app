// ============================================================
//  TAGESBERICHT · LOT 4 — LE SCRIPT DE REPRISE DU CLASSEUR (scripts/tagesbericht/classeur-ops.mjs).
//  Le banc FABRIQUE un mini-classeur .xlsx (données inventées : « Anna », « Ben ») dans un dossier
//  temporaire hors dépôt — jamais un vrai fichier.
//   ① la feuille se lit : en-têtes ligne 16, jour = ligne datée, tâches « n) Titel », KW sautées,
//     statut par libellé, heures en fraction de jour, Rückmeldung GF comptée et jamais reprise
//   ② les tâches sont DATÉES par mois quand la liste change ; ids stables d'une passe à l'autre
//   ③ les affectations haupt / vertretung, la date de passage ; paquets ≤ 500 ops, ≤ 400 jours
//   ④ jours vides, futurs, d'avant 2026 : pas repris ; erreurs nommées, rien n'est écrit
//   ⑤ chemins dans le dépôt refusés ; rien n'est écrit dans le dépôt ; aucun appel réseau
//   ⑥ bout à bout : les ops et les jours produits passent tels quels par les RPC (PGlite)
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import * as XLSX from "xlsx";
import {
  ausfuehren, classeurLesen, opsBauen, themenVersionen, datumAusZelle, zeitAusZelle, statusKey, blattName, stabileId,
  OPS_JE_PAKET, TAGE_JE_PAKET, TEXT_MAX,
} from "../../../../scripts/tagesbericht/classeur-ops.mjs";

const SKRIPT = path.join(process.cwd(), "scripts", "tagesbericht", "classeur-ops.mjs");
const ANNA = "00000000-0000-4000-8000-0000112423a1";
const BEN = "00000000-0000-4000-8000-0000112423b2";
const serial = (iso) => (Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0))) - Date.UTC(1899, 11, 30)) / 86400000;
const uhr = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return (h * 60 + m) / 1440; };
const KOPF = ["", "DATUM", "TAG", "KW", "STATUS", "VON", "BIS", "STD.", "THEMA", "ERLEDIGT", "GEPLANTE TÄTIGKEITEN", "ZIELBEZUG & HINDERNISSE", "RÜCKMELDUNG GF"];

/** Une feuille comme le classeur : 15 lignes de tête, les en-têtes en ligne 16, puis les jours. */
function blatt(zeilen) {
  const vor = Array.from({ length: 15 }, (_, i) => (i === 1 ? ["", "Tagesbericht (Probe)"] : []));
  return XLSX.utils.aoa_to_sheet([...vor, KOPF, ...zeilen]);
}
const tag = (iso, status, von, bis) => ["", serial(iso), "", "", status, von ? uhr(von) : "", bis ? uhr(bis) : "", "", "", "", "", "", ""];
const thema = (txt, erl = "", gepl = "", ziel = "", gf = "") => ["", "", "", "", "", "", "", "", txt, erl, gepl, ziel, gf];
const kw = (n) => ["", `KW ${n} · Probewoche`];

function mappeBauen() {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, blatt([
    kw(36),
    tag("2026-09-01", "Büro", "08:15", "16:45"),
    thema("1) Tankbelege", "Belege A–C geprüft", "D–F morgen", "", "Gut so"),
    thema("2) Kartenabgleich", "", "Karten sortieren"),
    tag("2026-09-02", "Homeoffice", "09:00", "17:30"),
    thema("1) Tankbelege", "D–F geprüft"),
    thema("2) Kartenabgleich"),
    tag("2026-09-03", "", "", ""),            // vorbereitete, leere Zeile
    thema("1) Tankbelege"),
    thema("2) Kartenabgleich"),
    kw(37),
    tag("2026-09-07", "Urlaub", "", ""),
    thema("1) Tankbelege"),
    thema("2) Kartenabgleich"),
  ]), "Anna 09-26");
  XLSX.utils.book_append_sheet(wb, blatt([
    kw(40),
    tag("2026-10-01", "Außendienst", "07:30", "15:00"),
    thema("1) Tankbelege", "Monatsabschluss"),
    thema("2) Fahrtenbuch", "", "", "Wartet auf Freigabe"),
    tag("2026-10-02", "Büro", "09:00", ""),   // heure seule : verworfen, Tag bleibt
    thema("1) Tankbelege", "Nachträge"),
    thema("2) Fahrtenbuch"),
    tag("2026-10-21", "Büro", "09:00", "17:00"),   // après « heute » du banc
    thema("1) Tankbelege", "Zukunft"),
    thema("2) Fahrtenbuch"),
  ]), "Anna 10-26");
  XLSX.utils.book_append_sheet(wb, blatt([
    tag("2026-10-05", "Bereitschaft", "10:00", "18:00"),
    thema("1) LN prüfen", "Drei LN freigegeben"),
    tag("2026-10-06", "Krank", "", ""),
    thema("1) LN prüfen"),
  ]), "Ben 10-26");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Cockpit (Formeln)"]]), "Cockpit");
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
}
const ZUORDNUNG = {
  funktionen: [{ id: "tank", name: "Tank", position: 1 }, { id: "ln", name: "LN", position: 2 }],
  personen: [
    { blatt: "Anna", profil_id: ANNA, funktion: "tank", vertretung: [{ funktion: "ln", ab: "2026-10-01" }] },
    { blatt: "Ben", profil_id: BEN, funktion: "ln", ab: "2026-10-05", bis: "2026-10-31" },
  ],
};
const HEUTE = "2026-10-20";

let tmp, xlsxPfad, karte;
beforeAll(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tb-classeur-banc-"));
  xlsxPfad = path.join(tmp, "probe-mappe.xlsx");
  karte = path.join(tmp, "zuordnung.json");
  fs.writeFileSync(xlsxPfad, mappeBauen());
  fs.writeFileSync(karte, JSON.stringify(ZUORDNUNG));
});
afterAll(() => { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });

describe("① lire la feuille", () => {
  it("cellules : date de série, heure en fraction, statut par libellé, nom de feuille", () => {
    expect(datumAusZelle(serial("2026-09-01"))).toBe("2026-09-01");
    expect(datumAusZelle("07.10.2026")).toBe("2026-10-07");
    expect(datumAusZelle("31.02.2026")).toBeNull();
    expect(zeitAusZelle(uhr("08:15"))).toBe("08:15");
    expect(zeitAusZelle(0.7291666666)).toBe("17:30");
    expect(zeitAusZelle("8:05")).toBe("08:05");
    expect(zeitAusZelle("25:00")).toBeNull();
    expect(["Büro", "Einsatz", "Außendienst", "Bereitschaft", "Schulung", "Homeoffice", "Urlaub", "Krank", "Frei", "Feiertag"].map(statusKey))
      .toEqual(["buero", "einsatz", "aussendienst", "bereitschaft", "schulung", "homeoffice", "urlaub", "krank", "frei", "feiertag"]);
    expect(statusKey("")).toBeNull();
    expect(statusKey("Ferien")).toBeUndefined();
    expect(blattName("Anna 09-26")).toEqual({ name: "Anna", ym: "2026-09" });
    expect(blattName("Cockpit")).toBeNull();
  });

  it("le classeur : jours, tâches, KW sautées ; la Rückmeldung GF comptée, jamais reprise", () => {
    const { blaetter, hinweise } = classeurLesen(fs.readFileSync(xlsxPfad));
    expect(blaetter.map((b) => b.wsName)).toEqual(["Anna 09-26", "Anna 10-26", "Ben 10-26"]);
    const sept = blaetter[0];
    expect(sept.tage.map((t) => t.datum)).toEqual(["2026-09-01", "2026-09-02", "2026-09-03", "2026-09-07"]);
    expect(sept.tage[0]).toMatchObject({ status: "buero", von: "08:15", bis: "16:45" });
    expect(sept.tage[0].themen).toEqual([
      { nr: 1, titel: "Tankbelege", erledigt: "Belege A–C geprüft", geplant: "D–F morgen", zielbezug: null },
      { nr: 2, titel: "Kartenabgleich", erledigt: null, geplant: "Karten sortieren", zielbezug: null },
    ]);
    expect(sept.themen.map((t) => t.titel)).toEqual(["Tankbelege", "Kartenabgleich"]);
    expect(hinweise).toContainEqual({ blatt: "Cockpit", art: "blatt_ignoriert" });
    expect(hinweise).toContainEqual({ blatt: "Anna 09-26", art: "rueckmeldung_gf_nicht_uebernommen", anzahl: 1 });
    expect(JSON.stringify(hinweise)).not.toContain("Gut so");
  });
});

describe("② les tâches datées par mois", () => {
  it("une tâche qui quitte la liste se clôt la veille du mois ; une neuve s'ouvre le 1er ; ids stables", () => {
    const { blaetter } = classeurLesen(fs.readFileSync(xlsxPfad));
    const personNach = new Map(ZUORDNUNG.personen.map((p) => [p.blatt, p]));
    const v = themenVersionen(blaetter, personNach);
    expect(v.map(({ funktion_id, titel, gueltig_ab, gueltig_bis, position }) => [funktion_id, titel, gueltig_ab, gueltig_bis, position])).toEqual([
      ["ln", "LN prüfen", "2026-10-01", null, 1],
      ["tank", "Tankbelege", "2026-09-01", null, 1],
      ["tank", "Kartenabgleich", "2026-09-01", "2026-09-30", 2],
      ["tank", "Fahrtenbuch", "2026-10-01", null, 2],
    ]);
    expect(v[1].id).toBe(stabileId("thema", "tank", "Tankbelege", "2026-09-01"));
    expect(v.every((t) => /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(t.id))).toBe(true);
    expect(themenVersionen(blaetter, personNach)).toEqual(v);
  });
});

describe("③ ④ les ops et les jours", () => {
  it("fonctions, tâches, affectations (haupt, vertretung, date de passage), dans l'ordre à jouer", () => {
    const r = opsBauen(classeurLesen(fs.readFileSync(xlsxPfad)), ZUORDNUNG, { heute: HEUTE });
    expect(r.stammOps.length).toBe(1);
    const ops = r.stammOps[0];
    expect(ops.map((o) => o.art)).toEqual(["funktion", "funktion", "thema", "thema", "thema", "thema", "zuordnung", "zuordnung", "zuordnung"]);
    expect(ops.filter((o) => o.art === "zuordnung").map(({ profil_id, funktion_id, rolle, gueltig_ab, gueltig_bis }) => [profil_id, funktion_id, rolle, gueltig_ab, gueltig_bis])).toEqual([
      [ANNA, "tank", "haupt", "2026-09-01", null],
      [ANNA, "ln", "vertretung", "2026-10-01", null],
      [BEN, "ln", "haupt", "2026-10-05", "2026-10-31"],
    ]);
    expect(OPS_JE_PAKET).toBe(500);
    expect(TAGE_JE_PAKET).toBe(400);
  });

  it("p_tage par personne : jours vides et futurs écartés, heure seule verworfen, textes vides retirés", () => {
    const r = opsBauen(classeurLesen(fs.readFileSync(xlsxPfad)), ZUORDNUNG, { heute: HEUTE });
    const themaId = (f, t, ab) => stabileId("thema", f, t, ab);
    const anna = r.personen.find((p) => p.profil_id === ANNA).bloecke.flat();
    expect(anna.map((t) => t.datum)).toEqual(["2026-09-01", "2026-09-02", "2026-09-07", "2026-10-01", "2026-10-02"]);
    expect(anna[0]).toEqual({ datum: "2026-09-01", status: "buero", von: "08:15", bis: "16:45", eintraege: [
      { thema_id: themaId("tank", "Tankbelege", "2026-09-01"), erledigt: "Belege A–C geprüft", geplant: "D–F morgen", zielbezug: null },
      { thema_id: themaId("tank", "Kartenabgleich", "2026-09-01"), erledigt: null, geplant: "Karten sortieren", zielbezug: null },
    ] });
    expect(anna[2]).toEqual({ datum: "2026-09-07", status: "urlaub", von: null, bis: null, eintraege: [] });
    expect(anna[3].eintraege.map((e) => e.thema_id)).toEqual([themaId("tank", "Tankbelege", "2026-09-01"), themaId("tank", "Fahrtenbuch", "2026-10-01")]);
    expect(anna[4]).toMatchObject({ datum: "2026-10-02", von: null, bis: null });
    const ben = r.personen.find((p) => p.profil_id === BEN).bloecke.flat();
    expect(ben.map((t) => [t.datum, t.status])).toEqual([["2026-10-05", "bereitschaft"], ["2026-10-06", "krank"]]);
    expect(r.bericht).toMatchObject({ blaetter: 3, tage: 7, leer: 1, zukunft: 1, vor_2026: 0 });
    expect(r.bericht.hinweise).toContainEqual({ blatt: "Anna 10-26", zeile: 21, art: "zeit_verworfen" });
    expect(JSON.stringify(r)).not.toContain("Gut so");
  });

  it("erreurs nommées : feuille sans correspondance, correspondance invalide, date en double", () => {
    const gelesen = classeurLesen(fs.readFileSync(xlsxPfad));
    expect(() => opsBauen(gelesen, { ...ZUORDNUNG, personen: [ZUORDNUNG.personen[0]] }, { heute: HEUTE })).toThrow(/sans correspondance \(1\)/);
    expect(() => opsBauen(gelesen, { ...ZUORDNUNG, personen: [{ ...ZUORDNUNG.personen[0], profil_id: "x" }, ZUORDNUNG.personen[1]] })).toThrow(/profil_id/);
    expect(() => opsBauen(gelesen, { ...ZUORDNUNG, funktionen: [{ id: "Tank!", name: "x" }] })).toThrow(/fonction invalide/);
    const doppelt = { ...gelesen, blaetter: [...gelesen.blaetter, { ...gelesen.blaetter[2], wsName: "Ben 10-26 (2)" }] };
    expect(() => opsBauen(doppelt, ZUORDNUNG, { heute: HEUTE })).toThrow(/date déjà vue/);
  });
});

describe("④bis un texte trop long : signalé, refusé, jamais coupé", () => {
  it("20000 caractères passent tels quels ; 20001 → erreur nommée, aucun fichier écrit", () => {
    expect(TEXT_MAX).toBe(20000);
    const mig = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261124220000_tagesbericht_import.sql"), "utf8");
    expect(mig, "la même borne que la RPC").toContain(`> ${TEXT_MAX} then`);
    const mappe = (laenge) => {
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, blatt([tag("2026-09-01", "Büro", "08:00", "16:00"), thema("1) Tankbelege", "z".repeat(laenge))]), "Anna 09-26");
      return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
    };
    const nurAnna = { ...ZUORDNUNG, personen: [ZUORDNUNG.personen[0]] };
    const ok = opsBauen(classeurLesen(mappe(20000)), nurAnna, { heute: HEUTE });
    expect(ok.personen[0].bloecke[0][0].eintraege[0].erledigt.length).toBe(20000);
    expect(() => opsBauen(classeurLesen(mappe(20001)), nurAnna, { heute: HEUTE })).toThrow(/Anna 09-26, ligne 17 : tâche n°1, erledigt au-delà de 20000 caractères \(20001\) — à raccourcir dans le classeur, rien n'est coupé/);
    const dir = fs.mkdtempSync(path.join(tmp, "lang-"));
    const datei = path.join(dir, "lang.xlsx");
    fs.writeFileSync(datei, mappe(20001));
    const karte2 = path.join(dir, "z.json");
    fs.writeFileSync(karte2, JSON.stringify(nurAnna));
    expect(() => ausfuehren({ classeur: datei, zuordnung: karte2, ausgabe: path.join(dir, "aus"), heute: HEUTE })).toThrow(/rien n'est écrit/);
    expect(fs.existsSync(path.join(dir, "aus"))).toBe(false);
  });
});

describe("⑤ chemins, dépôt, réseau", () => {
  it("écrit les deux JSON dans le dossier de sortie, et nulle part ailleurs", () => {
    const aus = path.join(tmp, "aus");
    const r = ausfuehren({ classeur: xlsxPfad, zuordnung: karte, ausgabe: aus, heute: HEUTE });
    expect(fs.readdirSync(aus).sort()).toEqual(["tagesbericht-stamm-ops.json", "tagesbericht-tage.json"]);
    const ops = JSON.parse(fs.readFileSync(r.dateiOps, "utf8"));
    const tage = JSON.parse(fs.readFileSync(r.dateiTage, "utf8"));
    expect(ops.rpc).toBe("tagesbericht_stamm_schreiben");
    expect(tage.rpc).toBe("tagesbericht_import");
    expect(tage.personen.map((p) => p.blatt)).toEqual(["Anna", "Ben"]);
    // une seconde passe redonne exactement les mêmes fichiers (rejouable)
    const zweite = ausfuehren({ classeur: xlsxPfad, zuordnung: karte, ausgabe: aus, heute: HEUTE });
    expect(zweite.stammOps).toEqual(r.stammOps);
    expect(zweite.personen).toEqual(r.personen);
  });

  it("un chemin DANS le dépôt est refusé (classeur, correspondance, sortie)", () => {
    const drin = path.join(process.cwd(), "tmp-probe.xlsx");
    expect(() => ausfuehren({ classeur: drin, zuordnung: karte, ausgabe: tmp })).toThrow(/HORS du dépôt/);
    expect(() => ausfuehren({ classeur: xlsxPfad, zuordnung: path.join(process.cwd(), "z.json"), ausgabe: tmp })).toThrow(/HORS du dépôt/);
    expect(() => ausfuehren({ classeur: xlsxPfad, zuordnung: karte, ausgabe: path.join(process.cwd(), "docs") })).toThrow(/HORS du dépôt/);
    expect(() => ausfuehren({ classeur: xlsxPfad, zuordnung: karte, ausgabe: process.cwd() })).toThrow(/HORS du dépôt/);
    expect(() => ausfuehren({})).toThrow(/Usage/);
  });

  it("le script n'ouvre aucun réseau et ne lit aucun fichier de données du dépôt", () => {
    const quelle = fs.readFileSync(SKRIPT, "utf8");
    expect(quelle).not.toMatch(/\bfetch\(|node:https?|node:net|node:dns|supabase|XMLHttpRequest|WebSocket/);
    const importe = [...quelle.matchAll(/^import .* from "([^"]+)";$/gm)].map((m) => m[1]);
    expect(importe).toEqual(["node:fs", "node:path", "node:process", "node:crypto", "node:url", "xlsx", "../../src/modules/tagesbericht/konstanten.js"]);
    expect(quelle).not.toMatch(/lohn\/|abwesenheit\/|zeitbefund\/|stundenzettel/i);
    // aucune feuille de classeur dans le dépôt
    const jsonAusDemDepot = fs.readdirSync(path.join(process.cwd(), "scripts", "tagesbericht"));
    expect(jsonAusDemDepot).toEqual(["classeur-ops.mjs"]);
  });
});

describe("⑥ bout à bout, sous un vrai Postgres", () => {
  it("les ops passent par tagesbericht_stamm_schreiben, les jours par tagesbericht_import, rejouables", async () => {
    const { weltAufbauen } = await import("../../../__tests__/team-t2k/_welt.js");
    const db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", "20261204200120_fuhrpark_adac_frist.sql", "20261125210000_tagesbericht_vorrat.sql", "20261125260000_tagesbericht_auftrag.sql", "20261125340000_tagesbericht_auftrag_auskunft.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql", "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql", "20261125270000_tagesbericht_ablauf.sql", "20261125320000_tagesbericht_uebergabe.sql"] });   // C1-a hors du monde : elle exige D1 (20261125200000, garde) ; son banc : vorrat-pglite ; G1 (260000, et 340000 qui exige D4) hors du monde (intégration TB.2)   // D4 (320000) hors du monde (intégration TB.2 ; D1 reste dans le monde de tb2/int)
    try {
      const gf = "00000000-0000-4000-8000-0000112423f0";
      await db.query("insert into auth.users (id, email) values ($1, 'gf@tb-classeur.test')", [gf]);
      for (const [id, mail, drole] of [[gf, "gf@tb-classeur.test", "chefin"], [ANNA, "anna@tb-classeur.test", "verwaltung"], [BEN, "ben@tb-classeur.test", "lnb"]]) {
        if (id !== gf) await db.query("insert into auth.users (id, email) values ($1, $2)", [id, mail]);
        await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', $3, 'Probe', true)", [id, mail, drole]);
      }
      await db.query(`insert into public.app_config (key, value) values ('read_from', '{"tagesbericht:modul":"an"}'::jsonb)
        on conflict (key) do update set value = public.app_config.value || excluded.value`);
      const r = opsBauen(classeurLesen(fs.readFileSync(xlsxPfad)), ZUORDNUNG, { heute: HEUTE });
      const rpc = async (sql, p) => {
        await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: gf, role: "authenticated" })]);
        await db.exec("set role authenticated");
        try { return (await db.query(sql, p)).rows[0].r; } finally { await db.exec("reset role"); }
      };
      const einmal = async () => {
        const out = [];
        for (const b of r.stammOps) out.push(await rpc("select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(b)]));
        for (const p of r.personen) for (const b of p.bloecke) out.push(await rpc("select public.tagesbericht_import($1, $2::jsonb) r", [p.profil_id, JSON.stringify(b)]));
        return out;
      };
      expect(await einmal()).toEqual([{ angewendet: 9 }, { neu: 5, schon: 0, uebersprungen: 0 }, { neu: 2, schon: 0, uebersprungen: 0 }]);
      expect(await einmal()).toEqual([{ angewendet: 9 }, { neu: 0, schon: 5, uebersprungen: 0 }, { neu: 0, schon: 2, uebersprungen: 0 }]);
      const n = (await db.query("select count(*)::int n from public.tagesbericht_tage where quelle = 'classeur'")).rows[0].n;
      expect(n).toBe(7);
    } finally { await db.close(); }
  }, 600_000);
});
