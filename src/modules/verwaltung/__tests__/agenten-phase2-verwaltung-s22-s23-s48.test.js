// ============================================================
//  05.09.2026 — LES TROIS DÉFAUTS DU TERRITOIRE « verwaltung, documents &
//  berichte », ET LA DÉCISION 19 DE LE PROPRIÉTAIRE. Trois réparations écrites ce
//  matin par des agents coupés en pleine course : le CODE était là, le BANC
//  n'existait pas. Une correction sans banc n'est pas une correction — elle
//  est une intention qui tiendra jusqu'au prochain qui passera par là.
//
//  ① S22 — « L'HOMME EST PRÉVENU QUE SON PAPIER EXPIRE ».
//    Mesuré (22.fix.json ①) : « S22 attend une cloche CHEZ L'HOMME, en sa
//    langue. Aujourd'hui `dokumentAblaufMelden` n'envoie qu'au canal
//    “dispo:verwaltung” : l'homme n'est jamais prévenu que SON papier expire —
//    il l'apprend le jour où le Wochenplan le refuse. » Et le chiffre qui
//    interdisait de construire à l'aveugle : « la porte balaie
//    `laeuftAbListe()` sur TOUTE la maison … chaque palier déjà franchi de
//    chaque document des 66 Mitarbeiter réels partirait d'un coup. » D'où le
//    BESTANDSSCHUTZ daté (`MA_ABLAUF_STICHTAG`), même remède que
//    `PRUEF_STICHTAG`.
//
//  ② DÉCISION 19 DE LE PROPRIÉTAIRE (S23) — « la Gruppenschulung à venir COMPTE POUR
//    TOUTE L'ÉQUIPE NOMMÉE ». Mesuré (23.fix.json ①) : `kommendeSchulungen`
//    filtrait `s.mitarbeiterId === maId`, donc une Gruppenschulung n'était
//    dans les formations à venir de PERSONNE — la tuile « kommend » affichait
//    0 pour cinq hommes bloqués deux jours.
//
//  ③ S23, L'ARGENT — cellule du scénario, mot pour mot : « 1 240,00 € en coût
//    général, 0,00 € sur B-A2-03 ». `schulungenKosten()` sommait TOUT sans
//    aucune notion de chantier : la maison ne pouvait ni imputer une formation
//    payée POUR un chantier, ni prouver qu'une Gruppenschulung n'en charge
//    aucun (23.fix.json ②).
//
//  ④ S48 — « les dates ISO se lisent en allemand ». Observation rendue hors
//    S48 (48.fix.json ②) : « le même rendu ISO brut d'une date de validité
//    subsiste sur deux écrans du DATENCENTER — DokumentPruefDialog.jsx l.109
//    et DokumentPruefung.jsx l.163. Même famille de défaut, même correctif
//    d'une ligne. » C'est le défaut qui a coûté un faux rouge au mesureur du
//    04.09 sur les Führerscheine.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import {
  kommendeSchulungen, schulungenKosten, ALLGEMEIN,
  schulungsSperren, inSchulung,
  maAblaufFaellig, warnStufeTag, MA_ABLAUF_STICHTAG,
} from "../logic.js";

const lies = (p) => readFileSync(path.resolve(process.cwd(), p), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  ① S22 — LA CLOCHE DU PORTEUR, ET SON BESTANDSSCHUTZ
// ============================================================
describe("① S22 · l'homme apprend que SON papier expire", () => {
  it("le jour de franchissement se CALCULE — il ne se stocke pas", () => {
    // Un palier de 30 jours est franchi à `ablaufAm - 30` ; « abgelaufen » est
    // franchi le jour de l'échéance elle-même.
    expect(warnStufeTag("2026-10-01", 30)).toBe("2026-09-01");
    expect(warnStufeTag("2026-10-01", 0)).toBe("2026-10-01");
    expect(warnStufeTag("", 30)).toBeNull();
    expect(warnStufeTag("pas-une-date", 7)).toBeNull();
  });

  it("un palier FRANCHI AVANT le Stichtag ne réveille personne — c'est le chiffre de 22.fix.json ①", () => {
    // Le Stichtag est le jour de la mise en service : ce qui est passé avant
    // reste passé. Sans lui, le rattrapage historique des 66 hommes partirait
    // d'un coup au premier chargement d'un écran Verwaltung.
    expect(MA_ABLAUF_STICHTAG).toBe("2026-09-05");
    expect(maAblaufFaellig("2026-09-01", 30), "un palier de juillet a sonné").toBe(false);
    expect(maAblaufFaellig("2026-12-01", 30), "un palier à venir ne sonne pas").toBe(true);
    // Le jour même du Stichtag compte : la marche franchie ce jour prévient.
    expect(maAblaufFaellig("2026-10-05", 30)).toBe(true);
    expect(maAblaufFaellig("2026-10-04", 30), "la veille du Stichtag reste muette").toBe(false);
  });

  it("la porte sonne CHEZ LE PORTEUR, en plus du bureau, avec la date en allemand", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern(
      { name: "S22-Bahnarzt", kategorie: "medizinisch", pflicht: true, warnungTage: [30, 7] });
    // Une échéance dont le palier J-30 tombe APRÈS le Stichtag.
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "S22-ma", typId: t.id,
      ausgestelltAm: "2026-01-01", ablaufAm: "2026-11-15" });
    const r = await verwaltungRepository.dokumentAblaufMelden({
      mitarbeiter: [{ id: "S22-ma", name: "S22, Max" }], now: new Date("2026-10-20T09:00:00") });

    expect(r.gesendet, "le bureau garde sa cloche, sans changement").toBeGreaterThan(0);
    expect(r.anMitarbeiter, "l'homme n'est toujours pas prévenu — c'est S22").toBe(1);

    const beiIhm = await notificationsRepository.list({ art: "ma", id: "S22-ma" });
    const n = beiIhm.find((x) => x.typ === "dokument_ablauf");
    expect(n, "aucune cloche n'est arrivée chez le porteur").toBeTruthy();
    // Le TITRE part en ALLEMAND de source et se traduit chez le lecteur (n°163).
    expect(n.titel).toBe("Dein Dokument läuft ab");
    // La date se lit en ALLEMAND, jamais en ISO brut — c'est la règle S48.
    expect(n.text, "la date sort en ISO chez l'homme").toContain("15.11.2026");
    expect(n.text).not.toContain("2026-11-15");
    // Le corps voyage en MORCEAUX : les mots se traduisent, la date se recopie.
    expect(Array.isArray(n.textTeile)).toBe(true);
    expect(n.textTeile.some((p) => p.v === "15.11.2026")).toBe(true);
    expect(n.textTeile.some((p) => p.t)).toBe(true);
    // Elle ouvre SA Personalakte, jamais un écran du bureau.
    expect(n.ziel).toEqual({ tab: "profil" });
  });

  it("rejouer la porte cent fois ne fait pas cent cloches — l'identifiant porte la marche", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern(
      { name: "S22-G25", kategorie: "medizinisch", pflicht: true, warnungTage: [30, 7] });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "S22-ma", typId: t.id,
      ausgestelltAm: "2026-01-01", ablaufAm: "2026-11-15" });
    const mitarbeiter = [{ id: "S22-ma", name: "S22, Max" }];
    const now = new Date("2026-10-20T09:00:00");
    await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter, now });
    const zweite = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter, now });
    expect(zweite.anMitarbeiter, "un second regard a refait sonner le téléphone").toBe(0);
    const beiIhm = await notificationsRepository.list({ art: "ma", id: "S22-ma" });
    expect(beiIhm.filter((x) => x.typ === "dokument_ablauf")).toHaveLength(1);
  });

  it("un document dont le porteur a été retiré ne fait sonner QUE le bureau", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern(
      { name: "S22-FS", kategorie: "schein", pflicht: true, warnungTage: [30, 7] });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "S22-weg", typId: t.id,
      ausgestelltAm: "2026-01-01", ablaufAm: "2026-11-15" });
    // `mitarbeiter` ne le contient pas : `maFehlt`. Il n'y a personne à prévenir.
    const r = await verwaltungRepository.dokumentAblaufMelden({
      mitarbeiter: [], now: new Date("2026-10-20T09:00:00") });
    expect(r.gesendet).toBeGreaterThan(0);
    expect(r.anMitarbeiter).toBe(0);
  });
});

// ============================================================
//  ② DÉCISION 19 — LA GRUPPENSCHULUNG COMPTE POUR L'ÉQUIPE NOMMÉE
// ============================================================
describe("② Décision 19 de le propriétaire · la Gruppenschulung compte PAR TÊTE", () => {
  it("elle entre dans les formations à venir de CHAQUE homme, et pas dans celles d'un inconnu", async () => {
    await verwaltungRepository.schulungSpeichern({ thema: "S23-Gruppe",
      von: "2026-09-21", bis: "2026-09-22", kosten: 1240 });          // sans mitarbeiterId
    await verwaltungRepository.schulungSpeichern({ thema: "S23-Eigen",
      mitarbeiterId: "S23-a", von: "2026-09-10", bis: "2026-09-10" });
    await verwaltungRepository.schulungSpeichern({ thema: "S23-Fremd",
      mitarbeiterId: "S23-z", von: "2026-09-15", bis: "2026-09-15" });
    const u = await verwaltungRepository.uebersicht();
    const jetzt = new Date("2026-09-03");

    // « la plus proche d'abord » ne bouge pas d'un mot.
    expect(kommendeSchulungen(u.schulungen, "S23-a", jetzt).map((x) => x.thema))
      .toEqual(["S23-Eigen", "S23-Gruppe"]);
    // Cinq hommes → cinq fois « 1 » : c'est le comptage « par tête » que la
    // décision 19 tranche, et c'est ce qui fait passer la tuile de 0 à 5.
    for (const id of ["S23-b", "S23-c", "S23-d", "S23-e"]) {
      expect(kommendeSchulungen(u.schulungen, id, jetzt).map((x) => x.thema)).toEqual(["S23-Gruppe"]);
    }
    // …et sans homme nommé, on ne compte rien : `maId` vide ne récolte pas
    // toutes les Gruppenschulungen de la maison.
    expect(kommendeSchulungen(u.schulungen, "", jetzt)).toEqual([]);
  });

  it("elle verrouillait DÉJÀ chacun : la décision ne change pas la planification, elle la rend LISIBLE", async () => {
    await verwaltungRepository.schulungSpeichern({ thema: "S23-Gruppe",
      von: "2026-09-21", bis: "2026-09-22" });
    const u = await verwaltungRepository.uebersicht();
    const sperren = schulungsSperren(u.schulungen);
    expect(inSchulung(sperren, "S23-a", "2026-09-21")).toBe("S23-Gruppe");
    expect(inSchulung(sperren, "S23-z", "2026-09-22")).toBe("S23-Gruppe");
    expect(inSchulung(sperren, "S23-z", "2026-09-23")).toBeFalsy();
  });
});

// ============================================================
//  ③ S23, L'ARGENT — « 1 240,00 € en coût général, 0,00 € sur B-A2-03 »
// ============================================================
describe("③ S23 · l'argent de la formation trouve son chantier", () => {
  it("la cellule du scénario se lit enfin, chiffre pour chiffre", async () => {
    await verwaltungRepository.schulungSpeichern({ thema: "S23-Gruppe",
      von: "2026-09-21", bis: "2026-09-22", kosten: 1240 });          // aucun chantier nommé
    const u = await verwaltungRepository.uebersicht();
    expect(schulungenKosten(u.schulungen, ALLGEMEIN), "les 1 240,00 € du coût général").toBe(1240);
    expect(schulungenKosten(u.schulungen, "B-A2-03"), "0,00 € sur B-A2-03").toBe(0);
  });

  it("une formation payée POUR un chantier le charge, et le total ne bouge pas d'un centime", async () => {
    await verwaltungRepository.schulungSpeichern({ thema: "S23-Gruppe",
      von: "2026-09-21", bis: "2026-09-22", kosten: 1240 });
    await verwaltungRepository.schulungSpeichern({ thema: "S23-Baustelle",
      mitarbeiterId: "S23-a", von: "2026-09-24", bis: "2026-09-24", kosten: 360, baustelle: "B-A2-03" });
    const u = await verwaltungRepository.uebersicht();

    // Sans second argument, la fonction ne change pas d'un centime : c'est ce
    // que les trois bancs qui l'appellent ainsi lisent depuis toujours.
    expect(schulungenKosten(u.schulungen)).toBe(1600);
    expect(schulungenKosten(u.schulungen, "B-A2-03")).toBe(360);
    expect(schulungenKosten(u.schulungen, ALLGEMEIN)).toBe(1240);
    // Somme des deux côtés = total : aucun euro ne se perd, aucun ne se compte
    // deux fois.
    expect(schulungenKosten(u.schulungen, ALLGEMEIN) + schulungenKosten(u.schulungen, "B-A2-03"))
      .toBe(schulungenKosten(u.schulungen));
    // Et le chantier est ÉCRIT par la porte — il ne se devine pas.
    expect(u.schulungen.find((s) => s.thema === "S23-Baustelle").baustelle).toBe("B-A2-03");
    expect(u.schulungen.find((s) => s.thema === "S23-Gruppe").baustelle).toBeNull();
  });
});

// ============================================================
//  ④ S48 — LA DATE DE VALIDITÉ SE LIT EN ALLEMAND, AU DATENCENTER
//
//  Ces deux-là sont des faits d'ÉCRAN d'une ligne : on mesure la source, comme
//  le fait déjà le banc voisin pour un montage absent. Ce qui compte est
//  qu'aucun des deux ne puisse revenir à l'ISO brut sans que ce banc rougisse.
// ============================================================
describe("④ S48 · plus une seule date ISO sous les yeux de qui juge une échéance", () => {
  const DIALOG = "src/modules/datencenter/components/DokumentPruefDialog.jsx";
  const PRUEFUNG = "src/modules/datencenter/components/DokumentPruefung.jsx";

  it("les deux écrans du Datencenter passent par `berlinDatum` — l'autorité unique du dépôt", () => {
    for (const f of [DIALOG, PRUEFUNG]) {
      const src = lies(f);
      expect(src, f + " n'importe pas l'autorité de date de la maison")
        .toMatch(/import \{ berlinDatum \} from "\.\.\/\.\.\/\.\.\/lib\/dates\.js";/);
    }
  });

  it("la boîte de contrôle rend JJ.MM.AAAA, et « ohne Ablaufdatum » quand il n'y a rien", () => {
    const src = lies(DIALOG);
    expect(src).toMatch(/data-testid="pruef-gueltig">\{dok\.gueltigBis \? berlinDatum\(dok\.gueltigBis\) : tt\("ohne Ablaufdatum"\)\}/);
    expect(src, "l'ISO brut est revenu").not.toMatch(/\{dok\.gueltigBis \|\| tt\("ohne Ablaufdatum"\)\}/);
  });

  it("la liste des pièces expirées aussi — même famille, même remède", () => {
    const src = lies(PRUEFUNG);
    expect(src).toMatch(/\{tt\("gültig bis"\)\} \{berlinDatum\(d\.gueltigBis\)\}/);
    expect(src, "l'ISO brut est revenu").not.toMatch(/\{tt\("gültig bis"\)\} \{d\.gueltigBis\}/);
  });
});
