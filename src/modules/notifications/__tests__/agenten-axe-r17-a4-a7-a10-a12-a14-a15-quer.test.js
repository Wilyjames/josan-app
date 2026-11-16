// ============================================================
//  R17 — LA BATTERIE JOUEE EN MACHINE, 03.09.2026.
//  A4 (LES DECLENCHEURS) · A7 (LA PANNE) · A10 (ORPHELINS ET CASCADES) ·
//  A12 (LE TEMPS) · A14 (LE POIDS) · A15 (SES CLAUSES DU WORTLAUT) ·
//  A8 (LES SIX LANGUES, part machine) · LE TRANSVERSAL DU LIEU.
//
//  Les clauses de A15 sont lues VERBATIM a la source
//  (docs/ANFORDERUNGEN-WORTLAUT.md) au moment de jouer — loi 1bis : rien
//  n'est recite de memoire, le fichier est ouvert par le banc lui-meme.
// ============================================================
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";   // R33 Etappe 2 : 🧹 verlangt ein Dispo-Profil mit Schreibrecht „meldungen“
import process from "node:process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { MEM, setDemo } from "../../../lib/storage.js";
import {
  prioNorm, istOffen, vergleicheZuErledigen, gruppiere, relZeit, relFrist,
  aktionenFuer, zaehleUngelesen, sicheresZiel, zielErreichbar,
  schichtVergangen, passtZuWho,
} from "../logic.js";
import { _kvBackend, _resetDemo, notificationsRepository } from "../repository.js";
import * as ereignisse from "../ereignisse.js";
import { hinfaelligeMeldungIds } from "../ereignisse.js";
import { pushUrgency, bauePushPayload } from "../push.js";
import { aufraeumenAusfuehren } from "../aufraeumen.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const lies = (p) => readFileSync(join(process.cwd(), p), "utf8");
const WORTLAUT = lies("docs/ANFORDERUNGEN-WORTLAUT.md");
/** La clause N, VERBATIM depuis sa marque `[→ (N)` jusqu'a la marque suivante. */
function klausel(n) {
  const start = WORTLAUT.indexOf(`[→ (${n})`);
  if (start < 0) return "";
  const fin = WORTLAUT.indexOf("[→ (", start + 4);
  return WORTLAUT.slice(start, fin > 0 ? fin : start + 3000);
}

const WHO = { art: "dispo", drole: "lohn" };
const MA = { art: "ma", id: "dorian-hellmann" };
const NOW = new Date("2026-09-03T10:00:00.000Z");

afterEach(() => setVerlaufAkteur(null));
beforeEach(() => {
  setVerlaufAkteur({ name: "Test", drole: "master" });   // R33 Etappe 2 : Aufräumen nur mit Dispo-Sitzung
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  _resetDemo && _resetDemo();
});
afterEach(() => { vi.restoreAllMocks(); });

// ------------------------------------------------------------
//  A4 — LES DECLENCHEURS
// ------------------------------------------------------------
// 11.11.2026 · P065-G1 — `antragBearbeiten` retire maintenant la cloche « Neuer …-Antrag » à la décision. Ces bancs
// mesurent le BALAYAGE d'une cloche restée après un fait réglé : ils vérifient d'abord que la décision l'a retirée,
// puis la reposent telle qu'un ancien poste (ou un retrait tombé) l'aurait laissée.
async function glockeBleibtLiegen(a, who = { art: "dispo", drole: "verwaltung" }) {
  expect((await notificationsRepository.list(who)).some((n) => n.id === "antrag:" + a.id), "la décision a retiré sa cloche").toBe(false);
  await notificationsRepository.sende({ id: "antrag:" + a.id, an: "dispo:" + who.drole, typ: "antrag_neu", prioritaet: "wichtig",
    titel: "Neuer Schichttausch-Antrag", text: a.name || "", ziel: { view: "antr" } });
  expect((await notificationsRepository.list(who)).some((n) => n.id === "antrag:" + a.id), "la cloche restée est là").toBe(true);
}

describe("R17 · A4 — chaque producteur de notification est recense", () => {
  const fabriques = Object.entries(ereignisse)
    .filter(([nom, v]) => typeof v === "function" && /Notif$/.test(nom));

  it("A4 ① — le module recense bien ses fabriques d'avis (au moins vingt)", () => {
    expect(fabriques.length, "les producteurs sont nommes, pas caches").toBeGreaterThanOrEqual(20);
  });

  it("A4 ② — AUCUNE fabrique ne produit une adresse que la cloche ne sait pas router", () => {
    // Chaque fabrique est APPELEE avec des arguments plausibles ; ce qui sort
    // doit porter une adresse des cinq formes connues — sinon l'avis n'arrive
    // chez personne (entree 94 : « aucune action sans suite »).
    const formes = /^(dispo|dispo:[a-z]+|ma:\*|ma:[\w-]+|konto:[\w-]+)$/;
    // MESURE, pas supposition : cinq fabriques ne FORGENT pas l'adresse, elles
    // la RECOIVENT de l'appelant (le premier argument est l'adresse ou le
    // profil). On leur donne donc l'adresse que l'app leur donne vraiment ;
    // les autres fabriquent la leur a partir d'un id de personne.
    const NIMMT_ADRESSE = {
      anschlagNotif: "dispo:material",
      aufgabeZugewiesenNotif: "material",
      organisationVorgeschlagenNotif: "material",
      organisationAkzeptiertNotif: "material",
      // 04.09.2026 — R6 : la jumelle du retrait (audit ENTSCHEIDUNGEN-OHNE-
      // RUECKWEG l.168) appartient a la MEME famille — elle RECOIT le profil
      // porteur, elle ne le forge pas. Meme entree que sa soeur d acceptation.
      organisationZurueckgezogenNotif: "material",
      aufgabeGeloeschtNotif: "material",
      // 29.09.2026 · D4 — les deux cloches du registre des decisions (F5)
      // appartiennent a la MEME famille : elles RECOIVENT l Abteilung que la
      // regle nomme proprietaire du fait, elles ne la forgent pas.
      entscheidungGeschlossenNotif: "material",
      entscheidungGeoeffnetNotif: "material",
      // 01.10.2026 · S4 (Wortlaut 274, §9) — les trois cloches du report, du
      // refus et de son retrait appartiennent a la MEME famille que les deux
      // du registre : elles RECOIVENT le profil proprietaire du fait
      // (`eintrag.besitzer`, un profil de la Dispo), elles ne le forgent pas.
      // Appelees ici avec « m1 », un id de personne, elles rendaient
      // « dispo:m1 », que la cloche ne sait pas router : c etait le banc qui
      // leur passait un id a la place d un profil, pas une adresse forgee.
      entscheidungVertagtNotif: "material",
      entscheidungAbgelehntNotif: "material",
      entscheidungAufschubZurueckNotif: "material",
    };
    const inconnues = [];
    for (const [nom, fn] of fabriques) {
      let out;
      try {
        out = fn(NIMMT_ADRESSE[nom] || "m1",
          { name: "Speyer Bf", titel: "X", id: "b1" }, "storniert", {}, "Grund");
      } catch { continue; } // signature incompatible : joue plus bas, pas ici
      const liste = Array.isArray(out) ? out : (out ? [out] : []);
      for (const n of liste) {
        if (!n || !n.an) continue;
        if (!formes.test(String(n.an))) inconnues.push(`${nom} → ${n.an}`);
      }
    }
    expect(inconnues, "toute adresse produite est une adresse routable").toEqual([]);
  });

  it("A4 ③ — l'avis d'une fabrique nommee arrive REELLEMENT dans la cloche visee", async () => {
    const avis = ereignisse.schichtZuweisungNotif("dorian-hellmann",
      { name: "Speyer Bf" }, { weekTag: "2026-09-07", tag: 1 });
    expect(avis && avis.an, "la fabrique adresse la personne").toBe("ma:dorian-hellmann");
    await _kvBackend.sende(avis);
    const chezLui = await _kvBackend.list(MA);
    const chezDispo = await _kvBackend.list(WHO);
    expect(chezLui, "elle sonne chez lui").toHaveLength(1);
    expect(chezDispo, "…et nulle part ailleurs").toHaveLength(0);
    expect(aktionenFuer(chezLui[0], { now: NOW }).length,
      "entree 94 : aucune action sans suite — la cloche PROPOSE toujours un geste")
      .toBeGreaterThan(0);
  });

  it("A4 ④ — un avis emis SANS adresse ne pretend pas etre livre : il SE REFUSE", async () => {
    // 15.10.2026 · LAUF 4, D1 — LA CLAIM DE CET ESSAI N'A PAS CHANGE, SON
    // MECANISME SI, ET C'EST UN ARBITRAGE DU BOSS (commission COORD) : un
    // objet qui n'est pas un avis SE REFUSE, avec motif nomme, AU LIEU DE
    // S'ECRIRE. Avant, la porte rendait l'entree apres l'avoir RANGEE avec un
    // id fabrique (`nx-…`) et un `console.warn` ; elle n'arrivait chez
    // personne — ce que cet essai verifiait deja — mais elle restait dans le
    // magasin et chaque remise du monde la reemettait.
    //   Les deux assertions d'origine sont GARDEES telles quelles (l'emetteur
    // est averti ; l'orphelin n'est dans la liste de personne). Ce qui
    // s'ajoute : il n'est plus ecrit DU TOUT, et l'emetteur est averti par le
    // MOTIF de son refus, ce qui est plus fort qu'un cri de console.
    // Banc de la commission : src/__tests__/rappels-1114/p72-d1-24-un-non-avis-ne-s-ecrit-pas.test.js
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    // La porte PUBLIQUE (celle que les producteurs appellent) controle l'adresse.
    let motif = null;
    try {
      await notificationsRepository.sende({ id: "a4-orphelin", typ: "x", titel: "Sans adresse" });
    } catch (e) { motif = e && e.message; }
    expect(motif, "l'emetteur est averti — par le motif de son refus").toMatch(/ohne Empfänger/);
    for (const who of [MA, WHO, { art: "dispo", drole: "master" }])
      expect((await _kvBackend.list(who)).map((n) => n.id)).not.toContain("a4-orphelin");
    // ET IL N'EST PLUS ECRIT NULLE PART, pas meme hors des listes routees.
    expect((await notificationsRepository.meldungenVomTyp(null)).map((n) => n.id))
      .not.toContain("a4-orphelin");
    warn.mockRestore();
  });
});

// ------------------------------------------------------------
//  A7 — LA PANNE
// ------------------------------------------------------------
describe("R17 · A7 — le push est un canal, la cloche est le registre", () => {
  it("A7 ① — pas de navigateur, pas de push : la cloche reste vraie", async () => {
    await _kvBackend.sende({ id: "a7-1", an: "dispo:lohn", typ: "antrag",
      titel: "Vorschuss", prioritaet: "kritisch", created_at: NOW.toISOString() });
    // Le module push n'a ni serviceWorker ni Notification ici : il ne doit ni
    // jeter, ni empecher la cloche de porter le fait.
    const { getPushStatus, pushSupport } = await import("../push.js");
    await expect(getPushStatus()).resolves.toBeTruthy();
    expect(["ok", "unsupported", "kein_schluessel"],
      "le canal dit son etat au lieu de jeter").toContain(pushSupport());
    const liste = await _kvBackend.list(WHO);
    expect(liste, "le registre tient sans son canal").toHaveLength(1);
    expect(zaehleUngelesen(liste)).toBe(1);
  });

  it("A7 ② — le retrait qui tombe est COMPTE, jamais avale (le balayage ne ment pas)", async () => {
    setDemo(true);
    const { sonstigeAntraegeRepository } = await import("../../antraege/repository.js");
    // 06.09.2026 · decision 37 (S29) — le depot exige Grund ET Schicht, et le
    // collegue nomme ; l'accord exige sa Zusage. Le sujet de ce banc est le
    // RAPPORT du balayage quand le retrait tombe : il lui faut une demande
    // reellement deposee et reellement tranchee, pas une demande refusee a la
    // porte.
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "m1", name: "Anna", typ: "tausch", grund: "Arzttermin",
      zielMitarbeiterId: "m2", schichtRef: { weekTag: "2026-W37", block: 0, tag: 3 } });
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: a.id, mitarbeiterId: "m2", antwort: "ja" });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "Verwaltung" });
    await glockeBleibtLiegen(a);   // 11.11.2026 (P065-G1) : la décision retire désormais SA cloche — le balayage garde son sujet : une cloche restée (ancien poste, retrait tombé)
    const meldungen = await notificationsRepository.list({ art: "dispo", drole: "verwaltung" });
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(notificationsRepository, "zurueckziehen")
      .mockRejectedValue(new Error("panne reseau / RLS"));

    const r = await aufraeumenAusfuehren(meldungen);
    expect(r.entfernt, "rien n'a pu etre retire").toHaveLength(0);
    expect(r.gescheitert, "…et le rapport le DIT").toBeGreaterThan(0);
    expect(r.gescheitert).toBe(r.geprueft);
  });

  it("A7 ③ — une ecriture de journal qui echoue n'avale pas la cloche", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const verlauf = await import("../../../lib/verlauf.js");
    vi.spyOn(verlauf, "logEreignis").mockRejectedValue(new Error("journal muet"));
    await _kvBackend.sende({ id: "a7-3", an: "dispo:lohn", typ: "antrag",
      titel: "Vorschuss", prioritaet: "wichtig", created_at: NOW.toISOString() });
    expect((await _kvBackend.list(WHO)).map((n) => n.id),
      "la trace est best-effort ; le fait, lui, arrive").toContain("a7-3");
    warn.mockRestore();
  });

  it("A7 ④ — la coupure ne perd aucun fait : ce qui est ecrit se relit", async () => {
    await _kvBackend.sendeAlle([1, 2, 3].map((i) => ({ id: "a7-k" + i, an: "dispo:lohn",
      typ: "antrag", titel: "A" + i, prioritaet: "wichtig", created_at: NOW.toISOString() })));
    // « coupure » : on jette tout l'etat en memoire des backends, on relit le
    // magasin — c'est ce que fait un F5.
    _resetDemo && _resetDemo();
    const liste = await _kvBackend.list(WHO);
    expect(liste.map((n) => n.id).sort()).toEqual(["a7-k1", "a7-k2", "a7-k3"]);
  });
});

// ------------------------------------------------------------
//  A10 — ORPHELINS ET CASCADES (la rubrique reine du lieu)
// ------------------------------------------------------------
describe("R17 · A10 — le fait annule et sa notification", () => {
  it("A10 ① — le fait annule : sa cloche s'eteint, elle ne ment pas", async () => {
    await _kvBackend.sende({ id: "material-geplant:b1", an: "dispo:material",
      typ: "material_geplant", titel: "Material geplant", prioritaet: "wichtig",
      created_at: NOW.toISOString() });
    const mat = { art: "dispo", drole: "material" };
    expect(await _kvBackend.list(mat)).toHaveLength(1);

    // la cascade du module : ce qui n'est plus dans le « soll » est caduc
    const liste = await _kvBackend.meldungenVomTyp(["material_geplant"]);
    const caduques = hinfaelligeMeldungIds(liste, [], { praefix: "material-geplant:" });
    expect(caduques, "l'orphelin est identifie par sa signature").toEqual(["material-geplant:b1"]);
    await _kvBackend.zurueckziehenAlle(caduques);
    expect(await _kvBackend.list(mat), "…et il s'eteint").toHaveLength(0);
  });

  it("A10 ② — sans signature de famille, RIEN n'est retire (on n'efface pas au hasard)", async () => {
    const liste = [{ id: "material-geplant:b1", typ: "material_geplant" }];
    expect(hinfaelligeMeldungIds(liste, [], {}), "sans prefixe : rien").toEqual([]);
    expect(hinfaelligeMeldungIds(liste, ["material-geplant:b1"], { praefix: "material-geplant:" }),
      "ce qui est encore du « soll » n'est pas un orphelin").toEqual([]);
  });

  it("A10 ③ — LE DESTINATAIRE PARTI : son avis ne se rabat sur personne", async () => {
    await _kvBackend.sende({ id: "a10-parti", an: "konto:u-disparu",
      typ: "recht_geaendert", titel: "Recht geändert", prioritaet: "kritisch",
      ziel: { view: "konto" }, created_at: NOW.toISOString() });
    for (const who of [MA, WHO, { art: "dispo", drole: "master" },
      { art: "dispo", drole: "material" }]) {
      expect((await _kvBackend.list(who)).map((n) => n.id),
        "l'avis d'un compte parti n'echoit a personne d'autre").not.toContain("a10-parti");
    }
    // il reste lisible par l'EMETTEUR (meldungenVomTyp), donc nettoyable
    expect((await _kvBackend.meldungenVomTyp(["recht_geaendert"])).map((n) => n.id))
      .toContain("a10-parti");
  });

  it("A10 ④ — le retrait d'une cloche vaut dans les DEUX modes (tables → kv)", async () => {
    const REPO = lies("src/modules/notifications/repository.js");
    // 17.09.2026 — la façade porte maintenant sa garde de domaine : l'objet
    // s'appelle `_notificationsRepositoryRoh` et l'export l'enveloppe
    // (`mitWache`, lib/torwache.js). Ce que ce banc lit — les trois méthodes
    // et leur routage vers le sidecar KV — n'a pas bougé d'une ligne.
    const FASSADE = REPO.slice(REPO.indexOf("const _notificationsRepositoryRoh"));
    // TRAIN 3 wagon 4 (17.10.2026) : les fenêtres de 400 caractères étaient
    // des largeurs figées — du code intercalé les aurait rougies sans que
    // personne ne casse la règle. La borne se DÉRIVE : le corps d'une
    // méthode de la façade court jusqu'à la tête de la suivante.
    const methodeKoerper = (nom) => {
      const debut = FASSADE.indexOf(nom);
      if (debut < 0) return "";
      const fin = FASSADE.indexOf("\n  async ", debut + nom.length);
      return fin < 0 ? FASSADE.slice(debut) : FASSADE.slice(debut, fin);
    };
    // 10.10.2026 · Wortlaut 532 : en mode `tables`, le retrait part à la table
    // PUIS à la copie du magasin ; la relecture de la sentinelle reste au KV.
    for (const [nom, kopie] of [["async zurueckziehen(id)", "kv.zurueckziehen(id)"],
      ["async zurueckziehenAlle(ids)", "kv.zurueckziehenAlle(ids)"]]) {
      expect(FASSADE.indexOf(nom), `${nom} existe bien sur la facade`).toBeGreaterThan(-1);
      const corps = methodeKoerper(nom);
      expect(corps, `${nom} retire d'abord dans la table`).toContain("tables.tabelleZurueckziehen(");
      expect(corps.indexOf(kopie), `${nom} retire ensuite la copie KV`)
        .toBeGreaterThan(corps.indexOf("tables.tabelleZurueckziehen("));
    }
    expect(methodeKoerper("async meldungenVomTyp(typen)")).toContain('be === "tables" ? "kv" : be');
  });

  it("A10 ⑤ — un avis dont la vue n'est pas ouvrable ne fait pas un clic mort", () => {
    const n = { id: "a10-5", an: "dispo:material", ziel: { view: "loehne" } };
    const mat = { art: "dispo", drole: "material" };
    expect(zielErreichbar(n, mat), "la vue n'est pas la sienne").toBe(false);
    const z = sicheresZiel(n, mat);
    expect(z, "…mais le clic est REROUTE, jamais mort").toBeTruthy();
    expect(z.view).not.toBe("loehne");
    expect(zielErreichbar({ ...n, ziel: z }, mat), "et la cible de repli s'ouvre").toBe(true);
  });
});

// ------------------------------------------------------------
//  A12 — LE TEMPS
// ------------------------------------------------------------
describe("R17 · A12 — le bon moment, les echeanciers dates", () => {
  it("A12 ① — deux dates a un an d'ecart ne se rendent plus pareil", () => {
    expect(relZeit("2025-07-13T00:00:00.000Z", NOW))
      .not.toBe(relZeit("2026-07-13T00:00:00.000Z", NOW));
    expect(relZeit("2025-07-13T00:00:00.000Z", NOW)).toContain("2025");
  });

  it("A12 ② — l'echeance depassee se dit « überfällig », et la proche se chiffre", () => {
    expect(relFrist("2026-09-03T09:00:00.000Z", NOW).ueber, "passee").toBe(true);
    const proche = relFrist("2026-09-03T10:30:00.000Z", NOW);
    expect(proche.ueber).toBe(false);
    expect(proche.text).toMatch(/\d+ Min\./);
    expect(relFrist(null, NOW), "sans echeance : rien a dire").toBe(null);
    expect(relFrist("pas-une-date", NOW), "une date illisible ne fabrique pas un delai").toBe(null);
  });

  it("A12 ③ — « Zu erledigen » se range par echeance la plus proche d'abord", () => {
    const liste = [
      { id: "t3", prioritaet: "wichtig", gelesen_am: null, deadline: null, created_at: "2026-09-01" },
      { id: "t1", prioritaet: "wichtig", gelesen_am: null, deadline: "2026-09-03T11:00:00.000Z", created_at: "2026-09-01" },
      { id: "t2", prioritaet: "kritisch", bestaetigt_am: null, deadline: "2026-09-04T11:00:00.000Z", created_at: "2026-09-01" },
    ];
    expect(gruppiere(liste).zuErledigen.map((n) => n.id)).toEqual(["t1", "t2", "t3"]);
    expect([...liste].sort(vergleicheZuErledigen)[0].id).toBe("t1");
  });

  it("A12 ④ — le jour revolu desarme le geste, il n'enferme pas le message", () => {
    const n = { id: "a12-4", typ: "schicht_zuweisung", prioritaet: "kritisch",
      bestaetigt_am: null, gelesen_am: null,
      ziel: { view: "plan", weekTag: "24.8-30.8.26", tag: 1 } };
    expect(schichtVergangen(n, NOW), "le jour est passe").toBe(true);
    const kinds = aktionenFuer(n, { now: NOW }).map((a) => a.kind);
    expect(kinds, "l'accuse §5 reste garanti").toContain("bestaetigen");
    expect(kinds.length, "…et le message garde au moins un geste").toBeGreaterThan(0);
  });

  it("A12 ⑤ — le snooze repousse d'un nombre d'heures REEL", async () => {
    await _kvBackend.sende({ id: "a12-5", an: "ma:dorian-hellmann", typ: "schicht_zuweisung",
      titel: "Schicht", prioritaet: "wichtig", deadline: NOW.toISOString(),
      created_at: NOW.toISOString() });
    await _kvBackend.erinnern(MA, "a12-5", 3);
    const [n] = await _kvBackend.list(MA);
    const ecart = (new Date(n.deadline) - Date.now()) / 3600000;
    expect(ecart, "trois heures, a la minute pres").toBeGreaterThan(2.9);
    expect(ecart).toBeLessThan(3.1);
  });
});

// ------------------------------------------------------------
//  A14 — LE POIDS
// ------------------------------------------------------------
describe("R17 · A14 — cent septante et une notifications, douze groupes", () => {
  it("A14 ① — 171 avis, 12 types : le compte est juste et le calcul ne bat pas", async () => {
    const t0 = Date.now();
    const liste = Array.from({ length: 171 }, (_, i) => ({
      id: "a14-" + i, an: "dispo:lohn", typ: "typ" + (i % 12),
      titel: "Meldung " + i, prioritaet: ["kritisch", "wichtig", "info"][i % 3],
      created_at: new Date(Date.UTC(2026, 8, 1, 8, 0, i)).toISOString(),
    }));
    await _kvBackend.sendeAlle(liste);
    const gelesen = await _kvBackend.list(WHO);
    const ms = Date.now() - t0;
    expect(gelesen).toHaveLength(171);
    const { zuErledigen, infos } = gruppiere(gelesen);
    expect(zuErledigen.length + infos.length, "le panneau ne perd rien").toBe(171);
    expect(new Set(gelesen.map((n) => n.typ)).size, "douze familles").toBe(12);
    expect(zaehleUngelesen(gelesen)).toBe(171);
    expect(ms, "le lot ecrit et se relit sans peiner").toBeLessThan(4000);
  });

  it("A14 ② — le LOT n'ecrit qu'une fois : 171 avis, une seule pose du sidecar", async () => {
    const { sSet } = await import("../../../lib/storage.js");
    // On compte les ecritures REELLES du magasin pendant le lot.
    const store = await import("../../../lib/storage.js");
    const spy = vi.spyOn(store, "sSet");
    void sSet;
    await _kvBackend.sendeAlle(Array.from({ length: 171 }, (_, i) => ({
      id: "a14b-" + i, an: "dispo:lohn", typ: "antrag", titel: "A" + i,
      prioritaet: "info", created_at: NOW.toISOString() })));
    const versSidecar = spy.mock.calls.filter((c) => c[0] === "state:notifv2");
    expect(versSidecar.length,
      "un lot, une lecture, UNE ecriture — pas 171").toBeLessThanOrEqual(1);
  });

  it("A14 ③ — le plafond ne rogne JAMAIS une cloche non traitee", async () => {
    const REPO = lies("src/modules/notifications/repository.js");
    expect(REPO, "le plafond souple existe et il est nomme").toMatch(/NOTIF_WEICH\s*=\s*2000/);
    expect(REPO, "la butee dure aussi").toMatch(/NOTIF_HART\s*=\s*8000/);
    // la regle qui compte : seul ce qui porte un statut (lu ou accuse) est rogne
    expect(REPO).toMatch(/if \(behandelt\.has\(x\.id\)\) weg\.add\(x\.id\)/);
  });
});

// ------------------------------------------------------------
//  A15 — SES CLAUSES DU WORTLAUT, UNE PAR UNE, VERBATIM
// ------------------------------------------------------------
describe("R17 · A15 — les charnieres du Wortlaut, lues a la source", () => {
  it("A15 · l.22 — UNE SEULE CLOCHE POUR TOUT, avec priorites et accuses", async () => {
    const l22 = WORTLAUT.split("\n").find((l) => l.includes("Une seule cloche de notifications"));
    expect(l22, "la clause est bien a la source").toContain("priorités et accusés de lecture");
    // UNE cloche : les quatre familles citees entrent dans la MEME liste
    await _kvBackend.sendeAlle([
      { id: "a15-s", an: "dispo:lohn", typ: "schicht_zuweisung", titel: "Schicht", prioritaet: "kritisch" },
      { id: "a15-k", an: "dispo:lohn", typ: "beleg_fehlt", titel: "Kraftstoff", prioritaet: "wichtig" },
      { id: "a15-l", an: "dispo:lohn", typ: "ln", titel: "LN", prioritaet: "info" },
      { id: "a15-a", an: "dispo:lohn", typ: "aufgabe_zugewiesen", titel: "Aufgabe", prioritaet: "wichtig" },
    ].map((n) => ({ ...n, created_at: NOW.toISOString() })));
    const liste = await _kvBackend.list(WHO);
    expect(liste, "Schicht, Kraftstoff, LN, taches : UNE seule cloche").toHaveLength(4);
    const { zuErledigen, infos } = gruppiere(liste);
    expect(zuErledigen.map((n) => n.typ), "et elle porte des PRIORITES")
      .toEqual(expect.arrayContaining(["schicht_zuweisung", "beleg_fehlt", "aufgabe_zugewiesen"]));
    expect(infos.map((n) => n.typ), "l'info ne bloque jamais").toEqual(["ln"]);
    // et l'ACCUSE de lecture existe pour la kritisch
    expect(aktionenFuer(zuErledigen.find((n) => n.prioritaet === "kritisch"), { now: NOW })
      .map((a) => a.kind)).toContain("bestaetigen");
  });

  it("A15 · (39) — pas de doublons ni de bruit, actionnables, et remplacement", async () => {
    const c39 = klausel(39);
    expect(c39).toContain("pas de doublons ni de bruit");
    expect(c39).toContain("notifications actionnables");
    expect(c39).toContain("remplacement des anciennes par les");
    // joue : deux emissions du meme objet = UNE cloche remplacee, pas empilee
    const base = { id: "a15-39", an: "dispo:lohn", typ: "antrag", prioritaet: "wichtig",
      ziel: { view: "loehne" }, created_at: NOW.toISOString() };
    await _kvBackend.sende({ ...base, titel: "Vorschuss beantragt" });
    await _kvBackend.sende({ ...base, titel: "Vorschuss — Rückfrage" });
    const liste = await _kvBackend.list(WHO);
    expect(liste, "remplacee, pas empilee").toHaveLength(1);
    expect(liste[0].titel).toBe("Vorschuss — Rückfrage");
    expect(aktionenFuer(liste[0], { now: NOW }).length, "actionnable").toBeGreaterThan(0);
  });

  it("A15 · (94) — aucune action sans suite : toute cloche a une cible ou un geste", async () => {
    expect(klausel(94)).toContain("toute action déclenchée doit avoir");
    const avis = ereignisse.schichtProblemNotif({ name: "Speyer Bf" },
      { tag: "Mo", grund: "kein Fahrzeug", ziel: { view: "plan" } });
    const liste = Array.isArray(avis) ? avis : [avis];
    for (const n of liste) {
      expect(aktionenFuer({ ...n, gelesen_am: null }, { now: NOW }).length,
        `« ${n.titel} » propose au moins un geste`).toBeGreaterThan(0);
    }
  });

  it("A15 · (130) — ce qui est ouvert doit s'ouvrir : le clic mene toujours quelque part", () => {
    expect(klausel(130)).toContain("CE QUI EST OUVERT DOIT S'OUVRIR");
    const droles = ["lohn", "material", "kraftstoff", "verwaltung", "master"];
    for (const drole of droles) {
      const who = { art: "dispo", drole };
      const n = { id: "a15-130", an: "dispo:" + drole, ziel: { view: "loehne" } };
      const z = sicheresZiel(n, who);
      if (z) expect(zielErreichbar({ ...n, ziel: z }, who),
        `${drole} : la cible de clic est ouvrable`).toBe(true);
    }
  });

  it("A15 · (167) — un groupe replie porte la couleur de son item le plus urgent", () => {
    const c167 = klausel(167);
    expect(c167).toContain("hérite du");
    expect(c167).toContain("MAXIMUM déclaré de ses items (kritisch > wichtig > info)");
    // joue sur la table de la maison : le maximum d'un groupe mixte
    const groupe = [{ prioritaet: "info" }, { prioritaet: "hoch" }, { prioritaet: "kritisch" }];
    const RANG = { kritisch: 0, wichtig: 1, info: 2 };
    const max = groupe.map((n) => prioNorm(n.prioritaet))
      .sort((a, b) => RANG[a] - RANG[b])[0];
    expect(max, "l'en-tete replie est rouge AVANT d'etre deplie").toBe("kritisch");
    // et un `wichtig` declare ne pese jamais comme un `info`
    expect(RANG[prioNorm("hoch")]).toBeLessThan(RANG.info);
  });

  it("A15 · (172) — la cloche de la Disposition suit l'union, et son texte NOMME le motif", () => {
    const c172 = klausel(172);
    expect(c172).toContain("dispo:material");
    expect(c172).toContain("Einsatz beendet, Material noch draußen");
    expect(c172).toContain("seit über 7 Tagen draußen, Einsatz läuft noch");
    // les deux motifs exacts vivent dans le producteur du module
    const src = lies("src/modules/notifications/ereignisse.js");
    expect(src, "le motif ① est ecrit, pas devine")
      .toContain("Einsatz beendet, Material noch draußen");
    // MESURE : le motif ② est bien ecrit, avec la ponctuation du code
    // (parentheses) la ou le Wortlaut met une virgule — meme motif, meme sens.
    expect(src, "le motif ② aussi")
      .toContain("seit über 7 Tagen draußen (Einsatz läuft noch)");
  });

  it("A15 · (173) — le mot `hoch` porte le devoir d'un `wichtig` chez ses QUATRE consommateurs", () => {
    const c173 = klausel(173);
    expect(c173).toContain("`hoch` est entendu comme `wichtig`");
    expect(c173).toContain("côté client ET côté");
    // ① istOffen
    expect(istOffen({ prioritaet: "hoch", gelesen_am: null }), "① le devoir").toBe(true);
    // ② le classement : hoch ne se range plus apres info
    const range = [{ id: "i", prioritaet: "info", gelesen_am: null },
      { id: "h", prioritaet: "hoch", gelesen_am: null }].sort(vergleicheZuErledigen);
    expect(range[0].id, "② le classement").toBe("h");
    // ③ le push client
    expect(pushUrgency("hoch"), "③ l'urgence du push, pas `low`").toBe("normal");
    // ④ le miroir serveur
    const edge = lies("supabase/functions/push-dispatch/index.ts");
    expect(edge, "④ le miroir serveur connait le mot").toContain("hoch");
    // et le payload garde la priorite telle qu'elle a ete declaree
    expect(bauePushPayload({ id: "x", prioritaet: "hoch" }).prioritaet).toBe("hoch");
  });
});

// ------------------------------------------------------------
//  A8 — LES SIX LANGUES (la part que la machine sait juger)
// ------------------------------------------------------------
describe("R17 · A8 — la cloche parle la langue du LECTEUR (etalon n163)", () => {
  it("A8 ① — le titre voyage en ALLEMAND et se traduit AU RENDU, jamais apres coup", () => {
    const avis = ereignisse.schichtZuweisungNotif("dorian-hellmann", { name: "Speyer Bf" }, {});
    expect(typeof avis.titel, "le titre est une clef allemande").toBe("string");
    const CENTER = lies("src/modules/notifications/components/NotificationCenter.jsx");
    expect(CENTER, "…et l'ecran la passe par tt() au moment de peindre")
      .toMatch(/\{tt\(n\.titel\)\}/);
  });

  it("A8 ② — les MOTS des gestes de la cloche sont des clefs, pas des phrases composees", () => {
    const n = { id: "a8", typ: "schicht_zuweisung", prioritaet: "kritisch",
      bestaetigt_am: null, gelesen_am: null, ziel: { view: "plan" } };
    for (const a of aktionenFuer(n, { now: NOW })) {
      expect(typeof a.label).toBe("string");
      expect(a.label, "un label ne porte ni chiffre ni nom propre interpole")
        .not.toMatch(/\$\{|\d{2}\./);
    }
  });
});

// ------------------------------------------------------------
//  A9 — L'ECRAN (la part que la machine sait juger : la couleur et le mot)
//  A11 — L'ARGENT (sans objet direct : le motif se PROUVE)
// ------------------------------------------------------------
describe("R17 · A9 — les sept mots de priorite et la couleur des groupes", () => {
  it("A9 ① — les SEPT mots que les producteurs ecrivent recoivent tous une couleur (n313)", async () => {
    const { prioKlasse } = await import("../../../lib/aktionen.js");
    const STYLES = lies("src/styles.js");
    const sept = ["kritisch", "wichtig", "hoch", "normal", "warnung", "mittel", "info"];
    for (const mot of sept) {
      const klasse = prioKlasse(mot);
      expect(["kritisch", "wichtig", "info"],
        `« ${mot} » tombe dans une classe connue`).toContain(klasse);
      expect(STYLES, `la feuille de style habille « p-${klasse} »`)
        .toContain(`p-${klasse}`);
    }
    // n344 / entree 173 : `hoch` prend la couleur d'un `wichtig`, pas d'un `info`
    expect(prioKlasse("hoch")).toBe("wichtig");
    expect(prioKlasse("hoch")).toBe(prioKlasse("wichtig"));
    // …et l'ecran et la cloche s'accordent : sur les trois mots canoniques et
    // sur `hoch`, la couleur EST le devoir ; sur les trois autres (`normal`,
    // `warnung`, `mittel`), `prioNorm` garde le mot tel qu'il est ecrit et
    // `prioKlasse` peint `p-info` — MESURE : aucun devoir, aucune couleur
    // d'alerte, les deux tables disent donc la meme chose en effet.
    for (const mot of ["kritisch", "wichtig", "info", "hoch"])
      expect(prioKlasse(mot), `« ${mot} » : la couleur EST le devoir`).toBe(prioNorm(mot));
    for (const mot of ["normal", "warnung", "mittel"]) {
      expect(prioKlasse(mot), `« ${mot} » : peint en p-info`).toBe("info");
      expect(istOffen({ prioritaet: mot, gelesen_am: null, bestaetigt_am: null }),
        `« ${mot} » : et sans devoir — les deux tables s'accordent`).toBe(false);
    }
  });

  it("A9 ② — l'en-tete d'un groupe replie herite du MAXIMUM de ses items (167)", async () => {
    const { prioKlasse } = await import("../../../lib/aktionen.js");
    const RANG = { kritisch: 0, wichtig: 1, info: 2 };
    const groupe = [{ prioritaet: "info" }, { prioritaet: "normal" }, { prioritaet: "hoch" }];
    const entete = groupe.map((n) => prioKlasse(n.prioritaet))
      .sort((a, b) => RANG[a] - RANG[b])[0];
    expect(entete, "un `hoch` declare tire l'en-tete vers `wichtig`").toBe("wichtig");
    const avecKritisch = [...groupe, { prioritaet: "kritisch" }]
      .map((n) => prioKlasse(n.prioritaet)).sort((a, b) => RANG[a] - RANG[b])[0];
    expect(avecKritisch, "un groupe qui contient une escalade est rouge AVANT d'etre deplie")
      .toBe("kritisch");
  });
});

describe("R17 · A11 — l'argent : sans objet direct, et le motif se prouve", () => {
  it("A11 — la cloche ANNONCE l'argent ; elle n'en cree ni n'en detruit", async () => {
    // Le motif du dossier (« les faits d argent vivent dans leurs Reviere »)
    // n'est pas une declaration : il se mesure. Aucune porte de ce module ne
    // touche a un montant, et le journal du lieu ne porte aucun euro.
    const lignes = ["repository.js", "logic.js", "aufraeumen.js", "push.js"]
      .flatMap((f) => lies("src/modules/notifications/" + f).split(/\r?\n/))
      .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)); // les commentaires ne sont pas du code
    const SRC = lignes.join(" | ");
    expect(SRC, "aucune ecriture d'un montant ici")
      .not.toMatch(/(^|[^a-z])(betrag|summe|brutto|netto|auszahlung)\s*=/i);

    await _kvBackend.sende({ id: "a11-1", an: "dispo:lohn", typ: "antrag",
      titel: "Vorschuss genehmigt — 300,00 €", prioritaet: "wichtig",
      created_at: NOW.toISOString() });
    await _kvBackend.bestaetigen(WHO, "a11-1");
    const j = (await verlaufListe("notifications")) || [];
    for (const e of j) {
      expect(e.domaene, "tout ce que le lieu ecrit reste dans son domaine")
        .toBe("notifications");
      expect(JSON.stringify(e.details || {}),
        "…et aucune ligne ne porte un montant").not.toMatch(/betrag|eur|€/i);
    }
    // le montant reste ce qu'il est : un TEXTE annonce, jamais recalcule ici
    const [n] = await _kvBackend.list(WHO);
    expect(n.titel).toContain("300,00 €");
  });
});

// ------------------------------------------------------------
//  LE TRANSVERSAL DU LIEU
// ------------------------------------------------------------
describe("R17 · TRANSVERSAL — concurrence, integrite, panne, repetition, frontieres", () => {
  it("T-concurrence ① — deux lecteurs du MEME compte : une lecture, un badge juste", async () => {
    await _kvBackend.sende({ id: "tc-1", an: "dispo:lohn", typ: "antrag", titel: "A",
      prioritaet: "wichtig", created_at: NOW.toISOString() });
    // deux onglets du meme profil cliquent en meme temps
    await Promise.all([
      _kvBackend.markGelesen(WHO, "tc-1"),
      _kvBackend.markGelesen(WHO, "tc-1"),
      _kvBackend.markGelesen(WHO, "tc-1"),
    ]);
    const [n] = await _kvBackend.list(WHO);
    expect(zaehleUngelesen([n]), "le badge est juste").toBe(0);
    expect(n.gelesen_am, "…et UNE seule date de lecture a ete posee").toBeTruthy();
    const traces = (await verlaufListe("notifications")) || [];
    expect(traces.filter((e) => e.aktion === "notification_gelesen"),
      "Q8 : la lecture unitaire ne trace pas — et surtout pas trois fois").toHaveLength(0);
  });

  it("T-concurrence ② — le producteur ecrit pendant que le lecteur nettoie : rien ne se perd", async () => {
    await _kvBackend.sendeAlle([1, 2].map((i) => ({ id: "tc2-" + i, an: "dispo:lohn",
      typ: "antrag", titel: "A" + i, prioritaet: "wichtig", created_at: NOW.toISOString() })));
    await Promise.all([
      _kvBackend.sende({ id: "tc2-3", an: "dispo:lohn", typ: "antrag", titel: "A3",
        prioritaet: "wichtig", created_at: NOW.toISOString() }),
      _kvBackend.zurueckziehenAlle(["tc2-1"]),
      _kvBackend.sende({ id: "tc2-4", an: "dispo:lohn", typ: "antrag", titel: "A4",
        prioritaet: "wichtig", created_at: NOW.toISOString() }),
    ]);
    const ids = (await _kvBackend.list(WHO)).map((n) => n.id).sort();
    expect(ids, "les deux emissions concurrentes survivent au retrait simultane")
      .toEqual(["tc2-2", "tc2-3", "tc2-4"]);
  });

  it("T-integrite — le fait a devoir et sa cloche : jamais l'un sans l'autre", async () => {
    await _kvBackend.sende({ id: "ti-1", an: "ma:dorian-hellmann", typ: "schicht_zuweisung",
      titel: "Schicht Speyer", prioritaet: "kritisch", created_at: NOW.toISOString() });
    const [n] = await _kvBackend.list(MA);
    expect(istOffen(n), "le devoir existe").toBe(true);
    // le fait se regle : la cloche part, ET le journal garde le lien
    await _kvBackend.zurueckziehen("ti-1");
    expect(await _kvBackend.list(MA)).toHaveLength(0);
    const j = (await verlaufListe("notifications")) || [];
    expect(j.map((e) => String(e.ref)), "le fait source reste lie dans la trace")
      .toContain("ti-1");
  });

  it("T-panne — le push tombe, la cloche tient (le push est un canal)", async () => {
    await _kvBackend.sende({ id: "tp-1", an: "dispo:lohn", typ: "antrag", titel: "A",
      prioritaet: "kritisch", created_at: NOW.toISOString() });
    // aucune des trois portes push n'existe ici : elles ne doivent pas jeter
    const push = await import("../push.js");
    await expect(push.subscribeToPush()).resolves.toBeTruthy();
    expect((await _kvBackend.list(WHO)), "…et la cloche porte toujours le fait").toHaveLength(1);
  });

  it("T-repetition — le fait unique, la notification unique (id deterministe)", async () => {
    const base = { id: "beleg-fehlt:42", an: "dispo:kraftstoff", typ: "beleg_fehlt",
      titel: "Tankbeleg fehlt", prioritaet: "wichtig", created_at: NOW.toISOString() };
    for (let i = 0; i < 10; i++) await _kvBackend.sende({ ...base });
    expect(await _kvBackend.list({ art: "dispo", drole: "kraftstoff" }),
      "dix passages de la sentinelle : UNE cloche").toHaveLength(1);
  });

  it("T-frontieres — les cinq formes d'adresse sont les MEMES des deux cotes (client / Edge notify)", () => {
    const edge = lies("supabase/functions/notify/index.ts");
    for (const forme of ["ma:", "dispo:", "konto:"])
      expect(edge, `la fonction Edge connait « ${forme} »`).toContain(forme);
    // et le client ne produit rien d'autre
    expect(passtZuWho({ an: "ma:*" }, MA)).toBe(true);
    expect(passtZuWho({ an: "dispo" }, WHO)).toBe(true);
    expect(passtZuWho({ an: "konto:u-1" }, { ...WHO, kontoId: "u-1" })).toBe(true);
  });

  it("T-frontieres — R10/R12/R18 : un avis d'un voisin retire ne survit pas ici", async () => {
    // Ce que les voisins deposent : leurs cloches deviennent orphelines quand
    // leur fait disparait. Le lieu doit savoir les eteindre PAR SIGNATURE.
    await _kvBackend.sendeAlle([
      { id: "material-geplant:b9", an: "dispo:material", typ: "material_geplant",
        titel: "Material geplant", prioritaet: "wichtig", created_at: NOW.toISOString() },
      { id: "material-rg-faellig:x9", an: "dispo:material", typ: "rueckgabe_faellig",
        titel: "Rückgabe fällig", prioritaet: "wichtig", created_at: NOW.toISOString() },
    ]);
    const liste = await _kvBackend.meldungenVomTyp(["material_geplant", "rueckgabe_faellig"]);
    const caduques = [
      ...hinfaelligeMeldungIds(liste, [], { praefix: "material-geplant:" }),
      ...hinfaelligeMeldungIds(liste, [], { praefix: "material-rg-faellig:" }),
    ];
    expect(caduques.sort()).toEqual(["material-geplant:b9", "material-rg-faellig:x9"]);
    await _kvBackend.zurueckziehenAlle(caduques);
    expect(await _kvBackend.list({ art: "dispo", drole: "material" }),
      "les orphelins des voisins s'eteignent ici").toHaveLength(0);
  });

  it("T-frontieres — R24 : le payload push est le MIROIR du serveur et de sw.js", () => {
    const p = bauePushPayload({ id: "x1", titel: "T", text: "B", prioritaet: "kritisch" });
    expect(Object.keys(p).sort())
      .toEqual(["id", "prioritaet", "tag", "text", "titel", "url"]);
    const dispatch = lies("supabase/functions/push-dispatch/index.ts");
    for (const clef of ["titel", "text", "url", "prioritaet", "tag"])
      expect(dispatch, `le serveur porte « ${clef} »`).toContain(clef);
  });
});
