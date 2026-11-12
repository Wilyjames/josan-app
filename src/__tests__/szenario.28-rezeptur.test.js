// ============================================================
//  BLOC 28 — TESTS GLOBAUX ET RECETTE FINALE
//
//  Texte de la mission, point par point :
//   1. Vérifie que chaque bloc est marqué comme terminé.
//   2. Exécute tous les tests.          → ce fichier EST dans la suite.
//   3. Vérifie les permissions.
//   4. Vérifie les migrations.
//   5. Vérifie les anciennes données.
//   6. Vérifie les performances.
//   7. Vérifie la sécurité.
//   8. Vérifie les calculs de Lohn.
//
//  Chaque point est éprouvé MÉCANIQUEMENT — sur les vrais fichiers, jamais
//  sur une liste recopiée qui divergerait au premier changement.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { MEM, setDemo } from "../lib/storage.js";
import { DISPO_ALLOW, DARF_RECHTE_AENDERN, schreibRollen, darfSchreiben, SCHREIB_BEREICHE } from "../lib/roles.js";
import { statusWirkung, normSd } from "../lib/lohn.js";
import { berechneLohnMonat } from "../modules/lohn/logic.js";
import { nachweisMonat } from "../modules/lohn/nachweis.js";
import { azkMonat, azkKette, krankBezahlt } from "../lib/vertrag.js";
import { urlaubRest } from "../modules/verwaltung/logic.js";
import { wendeStatusAn } from "../modules/notifications/logic.js";
import { lnRepository } from "../modules/ln/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { pruefeRegister, formatiereBefund } from "../../scripts/wortlaut-registre.mjs";
import { pruefeFragen, formatiereFragenBefund } from "../../scripts/fragen-register.mjs";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const SUIVI = lies("../../docs/josan-implementation-progress.md");
const WORTLAUT = lies("../../docs/ANFORDERUNGEN-WORTLAUT.md");
const FRAGEN = lies("../../docs/TEST-ULTIME/FRAGEN-LE PROPRIÉTAIRE.md");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ============================================================
//  1 · CHAQUE BLOC EST MARQUÉ TERMINÉ
// ============================================================
describe("1 · l'état de la mission, bloc par bloc", () => {
  const zeilen = SUIVI.split("\n").filter((l) => /^\|\s*\d+[a-c]?\s*\|/.test(l));

  it("1.1 · le tableau de suivi couvre les 29 blocs (+ 15b, 27b, 27c)", () => {
    expect(zeilen.length).toBeGreaterThanOrEqual(30);
  });

  it("1.2 · aucun bloc ne reste « NON VÉRIFIÉ » — sauf le bloc final lui-même", () => {
    const offen = zeilen
      .filter((l) => l.includes("NON VÉRIFIÉ"))
      .map((l) => l.split("|")[1].trim());
    // 28 = cette recette ; 29 = le PDF Mitarbeiterverlauf, dernier de la chaîne.
    expect(offen.filter((n) => !["28", "29"].includes(n)), "blocs encore ouverts").toEqual([]);
  });

  it("1.3 · le bloc 27 est SAUTÉ sur ordre (n°78) — jamais « oublié »", () => {
    const z = zeilen.find((l) => /^\|\s*27\s*\|/.test(l));
    expect(z).toMatch(/SAUTÉ/);
    expect(WORTLAUT).toContain("(78)");
  });

  // n°298 : la règle ne vit plus ici. Elle vit dans scripts/wortlaut-registre.mjs,
  // que le crochet de commit appelle À L'INSTANT de l'écriture. Cette recette
  // reste le second filet — mais elle lit la MÊME implémentation, sans quoi les
  // deux appelants divergeraient au premier ajustement.
  it("1.4 · le registre du Wortlaut est complet et sans double", () => {
    const befund = pruefeRegister(WORTLAUT);
    expect(befund.gesamt).toBeGreaterThan(60);
    expect(befund.max).toBeGreaterThanOrEqual(101);
    // Les blocs d'interprétation anciens numérotent leurs SOUS-points (1)(2)(3)
    // — seuls les numéros de registre (≥ 10) doivent être uniques.
    expect(befund.doublons, formatiereBefund(befund)).toEqual([]);
  });

  // n°340 : le MÊME manque, un registre plus loin. La règle d'unicité était
  // armée sur le Wortlaut et sur lui seul — deux `Q10` et deux `Q12` se sont
  // installés dans le registre des questions, celui dont le propriétaire CITE les
  // numéros quand il tranche. Même doctrine qu'au § 1.4 : la règle vit dans
  // scripts/fragen-register.mjs, que le crochet de commit appelle À L'INSTANT
  // de l'écriture ; cette recette est le second filet, et elle lit la MÊME
  // implémentation pour que les appelants ne divergent jamais.
  it("1.5 · le registre des questions est complet et sans double", () => {
    const befund = pruefeFragen(FRAGEN);
    expect(befund.gesamt).toBeGreaterThanOrEqual(15);
    expect(befund.doublons, formatiereFragenBefund(befund)).toEqual([]);
  });
});

// ============================================================
//  3 · LES PERMISSIONS
// ============================================================
describe("3 · les permissions", () => {
  it("3.1 · chaque profil a un socle utilisable (jamais d'écran d'accueil vide)", () => {
    for (const [drole, views] of Object.entries(DISPO_ALLOW)) {
      expect(views.length, drole).toBeGreaterThan(3);
      expect(views, drole + " doit avoir son compte").toContain("konto");
    }
  });

  it("3.2 · les cloisonnements décidés tiennent", () => {
    // Diagnose : Administrator seul (CORRECTION 3)
    expect(Object.keys(DISPO_ALLOW).filter((d) => DISPO_ALLOW[d].includes("diagnose"))).toEqual(["master", "qm"]);   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300
    // Verlauf : Admin, GF, Teamleiter (n°99) — et, depuis le 07.10, le
    // Qualitätsmanagement. Son Aufgabe 7 est l'analyse de cause, et une
    // cause se cherche dans l'historique des actes ; le §12 de son concept
    // range `verlauf` dans ses vues au rang 9, avec un second motif qui
    // vaut autant : la traçabilité de ses PROPRES accès. Le cloisonnement
    // n°99 portait sur le droit de RECTIFIER le Verlauf, domaine `verlauf`,
    // qui ne le nomme toujours pas — lire n'est pas corriger.
    expect(Object.keys(DISPO_ALLOW).filter((d) => DISPO_ALLOW[d].includes("verlauf")).sort())
      .toEqual(["chefin", "master", "qm", "teamleiter"]);
    expect(darfSchreiben("verlauf", "qm", null), "il lit le Verlauf, il ne le rectifie pas").toBe(false);
  });

  it("3.3 · le Master ne peut jamais perdre le droit d'écrire (sinon l'app se verrouille)", () => {
    for (const bereich of Object.keys(SCHREIB_BEREICHE)) {
      expect(schreibRollen(bereich, { [bereich]: [] }), bereich).toContain("master");
      expect(darfSchreiben(bereich, "master", { [bereich]: ["einsatzleiter"] }), bereich).toBe(true);
    }
  });

  it("3.4 · seuls Admin/GF/Teamleiter changent la règle d'écriture", () => {
    expect(DARF_RECHTE_AENDERN).toContain("master");
    for (const d of ["kraftstoff", "material", "lohn", "lnb", "verwaltung", "einsatzleiter"])
      expect(DARF_RECHTE_AENDERN, d).not.toContain(d);
  });
});

// ============================================================
//  4 · LES MIGRATIONS
// ============================================================
describe("4 · les migrations", () => {
  const dateien = readdirSync(new URL("../../supabase/migrations", import.meta.url))
    .filter((f) => f.endsWith(".sql")).sort();

  it("4.1 · elles existent et couvrent les phases livrées", () => {
    expect(dateien.length).toBeGreaterThanOrEqual(30);
  });

  it("4.2 · chaque nom porte son horodatage — l'ordre d'application est sans ambiguïté", () => {
    for (const f of dateien) expect(f, f).toMatch(/^\d{14}_/);
    const stamps = dateien.map((f) => f.slice(0, 14));
    expect(new Set(stamps).size, "deux migrations au même horodatage = ordre indéfini")
      .toBe(stamps.length);
  });

  it("4.3 · la sécurité serveur (RLS) fait partie du socle", () => {
    expect(dateien.some((f) => /rls/i.test(f))).toBe(true);
  });
});

// ============================================================
//  5 · LES ANCIENNES DONNÉES (rétrocompatibilité)
// ============================================================
describe("5 · les anciennes données restent lisibles", () => {
  it("5.1 · un LN v1 (fileId seul, sans « dateien ») s'ouvre encore", async () => {
    await lnRepository.einreichen({ key: "K|0|0", fileId: "f-alt", fname: "alt.jpg", wer: "Sakra", quelle: "ma" });
    const ln = (await lnRepository.list())["K|0|0"];
    expect(ln.fileId).toBe("f-alt");
  });

  it("5.2 · l'ANCIEN format du statut de notification (global, sans namespace) est honoré", () => {
    const liste = [{ id: "n1", an: "ma:anna", titel: "X" }];
    const angewandt = wendeStatusAn(liste, { n1: { g: "2026-01-01T00:00:00.000Z" } });
    expect(angewandt[0].gelesen_am, "un « lu » hérité ne doit pas être perdu").toBeTruthy();
  });

  it("5.3 · un statut de Schicht INCONNU (ancien libellé) retombe sur l'effet standard", () => {
    const w = statusWirkung("Irgendein alter Status");
    expect(typeof w.zaehlt).toBe("boolean");
    expect(typeof w.lohn).toBe("boolean");
  });

  it("5.4 · un compte de congés VIDE ou absent ne produit jamais NaN", () => {
    expect(Number.isNaN(urlaubRest({}, new Date("2026-08-06")))).toBe(false);
    expect(Number.isNaN(urlaubRest(null, new Date("2026-08-06")))).toBe(false);
  });

  // 11.09.2026 — ORDRE DU CEO : « le blocage du Mitarbeiter doit concerner la
  // fonction concernée ». Un ancien type « je Funktion » ne vaut plus un
  // Pflicht ; il retrouve le sens de son nom, et ferme les fonctions qu'il
  // nomme — celles-là, et pas les autres. La question de cette rubrique ne
  // change pas (« les anciennes données restent lisibles ») : le type écrit
  // avant le champ `pflicht` est toujours lu, et il bloque toujours.
  it("5.5 · un ancien Dokumenttyp « je Funktion » ferme SA fonction (ordre du 11.09.2026)", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({
      name: "Alt-Schein", voraussetzungFuerFunktionen: ["150 SA"] });
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "ma-1", typId: typ.id, ablaufAm: "2020-01-01" });
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "ma-2", typId: typ.id, ablaufAm: "2020-01-01" });
    await verwaltungRepository.funktionenSetzen("ma-1", ["150 SA"]);
    await verwaltungRepository.funktionenSetzen("ma-2", ["200 ARB"]);
    const vw = await verwaltungRepository.uebersicht();
    const { nichtPlanbar } = await import("../modules/verwaltung/logic.js");
    const gesperrt = nichtPlanbar([{ id: "ma-1", name: "Alt" }, { id: "ma-2", name: "Neu" }],
      vw.maDokumente, vw.dokumentTypen, vw.maFunktionen);
    expect(gesperrt.map((x) => x.id), "le Sakra est fermé, l'Arbeiter travaille").toEqual(["ma-1"]);
    expect(gesperrt[0].gesperrteFunktionen).toEqual(["150"]);
  });
});

// ============================================================
//  6 · LES PERFORMANCES (les bornes qui tiennent l'app à 200 Mitarbeiter)
// ============================================================
describe("6 · les performances — chaque magasin est borné", () => {
  it("6.1 · le Verlauf a une fenêtre vive ET des archives (rien n'est jeté)", () => {
    const src = lies("../lib/verlauf.js");
    expect(src).toMatch(/EVENTLOG_MAX\s*=\s*\d+/);
    expect(src).toMatch(/ARCHIV_MAX\s*=\s*\d+/);
    expect(src, "le trop-plein REJOINT les archives").toContain("EVENTLOG_ARCHIV_KEY");
  });

  it("6.2 · les notifications sont bornées SANS sacrifier une non-lue (n°100)", () => {
    const src = lies("../modules/notifications/repository.js");
    expect(src).toMatch(/NOTIF_WEICH\s*=\s*\d+/);
    expect(src, "l'ancien plafond aveugle a disparu").not.toContain(".slice(-200))");
    expect(src, "on ne rogne que le traité").toContain("behandelt");
  });

  it("6.3 · le plan ne charge pas toutes les années d'un coup (Bloc 4)", () => {
    const src = lies("../lib/ladeplan.js");
    expect(src).toContain("wochenFenster");
    expect(src).toContain("inBloecken");
  });

  it("6.4 · le temps réel est debouncé par topic (tenue à 200 Mitarbeiter)", () => {
    const src = lies("../data/broadcast.js");
    expect(src).toMatch(/DEBOUNCE_MS\s*=\s*\d+/);
  });

  it("6.5 · les grands écrans se chargent à la demande (code-split)", () => {
    const app = lies("../legacy/App.jsx");
    // `faul` a quitté App.jsx le 08.08 pour FaulerBildschirm.jsx — mais il
    // reste LE point de passage unique, et App.jsx doit s'en servir.
    expect(app, "faul() vient du module dédié")
      .toMatch(/import\s*\{\s*faul\s*\}\s*from\s*["'][^"']*FaulerBildschirm\.jsx["']/);
    expect((app.match(/faul\(\(\)=>import\(/g) || []).length).toBeGreaterThanOrEqual(20);
  });

  it("6.6 · un écran qui ne se charge pas ne doit PAS blanchir l'app", () => {
    // Vu en production le 08.08 : déploiement pendant qu'un onglet est
    // ouvert → le fichier de l'écran a disparu → `React.lazy` fait remonter
    // l'échec jusqu'à la racine → React démonte TOUT. Écran blanc, sans un
    // mot. Il faut donc une barrière d'erreur AU-DESSUS du Suspense.
    const src = lies("../components/FaulerBildschirm.jsx");
    expect(src, "React.lazy est bien là").toContain("React.lazy");
    expect(src, "…mais sous une barrière d'erreur")
      .toContain("getDerivedStateFromError");
    expect(src, "et elle sait reconnaître le fichier disparu")
      .toContain("istVeralteterChunk");
  });
});

// ============================================================
//  7 · LA SÉCURITÉ
// ============================================================
describe("7 · la sécurité", () => {
  const quellen = ["../supabase.js", "../data/backendFlag.js", "../lib/storage.js"].map(lies).join("\n");

  it("7.1 · aucune clé SECRÈTE côté navigateur (le service_role vit sur le serveur)", () => {
    expect(quellen).not.toMatch(/sb_secret_[A-Za-z0-9]/);
    expect(quellen).not.toMatch(/service_role["']?\s*[:=]\s*["'][A-Za-z0-9._-]{20,}/);
    expect(quellen, "eyJ… = un JWT en dur").not.toMatch(/["']eyJ[A-Za-z0-9._-]{40,}["']/);
  });

  it("7.2 · l'accès aux documents MÉDICAUX est loggé (Art. 9 DSGVO)", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "Psych.", kategorie: "medizinisch" });
    const dok = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "ma-1", typId: typ.id, ablaufAm: "2027-01-01", dateiId: "f-med" });
    await verwaltungRepository.medizinischOeffnen({ dokumentId: dok.id, akteur: "Verwaltung" });
    const vw = await verwaltungRepository.uebersicht();
    expect(vw.medizinischZugriffe).toHaveLength(1);
    expect(vw.medizinischZugriffe[0].akteur).toBe("Verwaltung");
  });

  it("7.3 · un document NON médical ne passe pas par le chemin loggé (pas de contournement)", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "Schein" });
    const dok = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "ma-1", typId: typ.id, ablaufAm: "2027-01-01" });
    await expect(verwaltungRepository.medizinischOeffnen({ dokumentId: dok.id, akteur: "X" }))
      .rejects.toThrow(/nicht medizinisch/);
  });

  it("7.4 · le monde DÉMO ne peut pas écrire dans le réel (préfixe demo:)", () => {
    const src = lies("../lib/storage.js");
    expect(src).toContain("GLOBAL_DEMO_PREFIX");
    for (const familie of ["state:", "plan:", "chat:", "file:", "foto:"])
      expect(src, familie + " doit être isolé en démo globale").toContain(familie);
  });
});

// ============================================================
//  8 · LES CALCULS DE LOHN
// ============================================================
describe("8 · les calculs de Lohn", () => {
  const NW_MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
  const sdVoll = normSd({
    mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "vollzeit_168" }], loehne: { m1: { std: 15 } } });
  // Audit 06.08 : berechneLohnMonat filtre sur e.date — sans elle, les tests
  // tournaient sur ZÉRO ligne et ne prouvaient rien. La date est fournie et
  // la non-vacuité ASSERTÉE.
  const einsatz = (over = {}) => {
    const tag = over.tag ?? 0;
    const d = new Date(NW_MONTAG); d.setUTCDate(d.getUTCDate() + tag);
    return {
      name: "Lili", monday: NW_MONTAG, tag, date: d, funktion: "100 SI", von: "07:00", bis: "15:00",
      net: 450, baustelle: "Speyer Bf", anr: "A-1", wirk: statusWirkung(""), uhrzeit: "07:00-15:00", ...over };
  };

  it("8.1 · aucun brut NÉGATIF, jamais", async () => {
    const E = [einsatz(), einsatz({ tag: 1 }), einsatz({ tag: 6 })];
    const res = berechneLohnMonat({ einsaetze: E, sd: sdVoll, konfig: {}, ist: {},
      monat: "2026-08", statusMap: new Map(E.map((e) => [e.id, { st: "bestaetigt" }])) });
    expect(res.rows.length, "le mois a bien des lignes").toBeGreaterThan(0);
    expect(res.rows.every((r) => r.brutto >= 0)).toBe(true);
    expect(res.summe.brutto).toBeGreaterThan(0);
  });

  it("8.2 · la somme du mois ÉGALE la somme de ses lignes (aucune fuite)", async () => {
    const E = [einsatz(), einsatz({ tag: 1 })];
    const res = berechneLohnMonat({ einsaetze: E, sd: sdVoll, konfig: {}, ist: {},
      monat: "2026-08", statusMap: new Map(E.map((e) => [e.id, { st: "bestaetigt" }])) });
    expect(res.rows.length).toBeGreaterThan(0);
    const summe = res.rows.reduce((s, r) => s + r.brutto, 0);
    expect(summe).toBeGreaterThan(0);
    expect(Math.abs(summe - res.summe.brutto)).toBeLessThan(0.01);
  });

  it("8.3 · le contrôle du Nachweis tient : lignes = damier", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili", sd: sdVoll,
      einsaetze: [einsatz(), einsatz({ tag: 6 })],
      kategorien: [{ datum: "2026-08-13", kuerzel: "Krank", stunden: 8 },
        { datum: "2026-08-14", kuerzel: "Urlaub", stunden: 8 }] });
    expect(n.kontrollen.zeilenGleichZaehler).toBe(true);
    expect(n.kontrollen.azkKette).toBe(true);
  });

  it("8.4 · la chaîne AZK est close : NEU = Vormonat + Aufbau − Abbau", () => {
    const kette = azkKette([{ soll: 168, ist: 180 }, { soll: 168, ist: 150 }, { soll: 168, ist: 168 }], 0);
    expect(kette.map((m) => m.neu)).toEqual([12, -6, -6]);
    for (let i = 1; i < kette.length; i++) expect(kette[i].vormonat).toBe(kette[i - 1].neu);
    expect(azkMonat({ soll: 168, ist: 100, vormonat: 20 }).unterdeckung, "le minus est signalé").toBe(true);
  });

  it("8.5 · n°64 : le Krank n'est payé qu'en VOLLZEIT", () => {
    expect(krankBezahlt({ vertrag: "vollzeit_168" })).toBe(true);
    expect(krankBezahlt({ vertrag: "teilzeit_80" })).toBe(false);
    const sdTeil = normSd({
      mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "teilzeit_80" }], loehne: { m1: { std: 15 } } });
    const n = nachweisMonat({ monat: "2026-08", name: "Lili", sd: sdTeil,
      einsaetze: [einsatz()], kategorien: [{ datum: "2026-08-13", kuerzel: "Krank", stunden: 8 }] });
    expect(n.lohnkosten.grundlohn.stunden, "les 8 h de Krank ne sont pas payées").toBe(7.5);
  });

  it("8.6 · un Ausfall BEZAHLT paie le Grundlohn sans majoration (n°55)", () => {
    const l = nachweisMonat({ monat: "2026-08", name: "Lili", sd: sdVoll,
      einsaetze: [einsatz({ tag: 6, wirk: statusWirkung("Ausfallschicht bezahlt") })] });
    expect(l.lohnkosten.zuschlaege.sz.summe, "aucune majoration du dimanche").toBe(0);
  });

  it("8.7 · un mois VIDE rend zéro — pas d'erreur, pas de chiffre inventé", () => {
    const n = nachweisMonat({ monat: "2026-09", name: "Lili", sd: sdVoll, einsaetze: [] });
    expect(n.zeilen).toHaveLength(0);
    expect(n.lohnkosten.gesamt).toBe(0);
  });
});
