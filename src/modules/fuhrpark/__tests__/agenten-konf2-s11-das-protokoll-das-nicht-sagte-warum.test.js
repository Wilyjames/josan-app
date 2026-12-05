// ============================================================
//  S11 · CONFIRMATION KONF2 (05.09.2026, soir) — LE PROTOCOLE QUI
//  REFUSAIT SANS DIRE POURQUOI.
//
//  CE QUE LA CONFIRMATION A RENDU (S11.confirm.json, verdikt ROUGE) :
//    repariert[1] (le motif au formulaire du véhicule) : VERT, deux fois.
//    repariert[0] (`protokollWiderrufen`) : JAMAIS TESTÉ — « la précondition
//    (un Protokoll signé vérifiable à l'écran) n'a pas été atteinte sur 3
//    tentatives, CAUSE NON ÉLUCIDÉE ». Trois fois : bouton « ✓ Übernahme
//    verbindlich unterschreiben » cliqué, non disabled ; aucune ligne fraîche
//    km=12345 ensuite dans le tableau ÜBERGABE/RÜCKGABE — PROTOKOLLE.
//
//  LA CAUSE, LUE DANS LA PORTE ET REJOUÉE ICI ① : le véhicule choisi par la
//  sonde est un véhicule RÉEL de la flotte (DA-AB 1070, déjà conduit par le
//  témoin) — il porte donc un compteur réel. `protokollFehler` exige la
//  monotonie du compteur depuis le 02.09 (« il pouvait RECULER de 162 000 km »)
//  et refuse « Kilometerstand kann nicht zurückgehen (zuletzt N km) ». Le
//  geste était refusé À LA PORTE, correctement — mais le sheet envoyait ce
//  motif dans un TOAST qui s'efface, et rien ne restait à l'écran. C'est
//  EXACTEMENT la faute réparée le même jour sur le formulaire du véhicule
//  (repariert[1], confirmée VERTE) : elle vivait aussi ici, sur le geste le
//  plus lourd du module. Un homme signe au doigt, appuie, et ne lit rien.
//
//  CE QUE CE BANC MESURE :
//   ① LA PORTE — la situation exacte des trois lauf : refus nommé, chiffré,
//      et AUCUN protocole au dossier (la sonde lisait donc juste : il n'y en
//      avait pas).
//   ② L'ÉCRAN — le motif s'écrit au sheet (`.fp-form-fehler`), il y reste, le
//      toast demeure, et corriger un champ l'efface.
//   ③ L'ÉCRAN RENDU — le plancher du compteur se lit AVANT de signer.
//   ④ LA PORTE, second défaut trouvé en tirant le fil : un PV RÉVOQUÉ faisait
//      encore l'état — il verrouillait le compteur POUR TOUJOURS et le sheet
//      proposait la Rückgabe d'une voiture que plus personne n'a. Le retrait
//      du 04.09 ne réparait donc que la moitié de l'état.
//   ⑤ repariert[0] DE BOUT EN BOUT au banc : le Fuhrpark révoque le PV qu'il
//      a signé, et la voiture peut être reprise juste après.
//
//  Le dépôt n'a pas de jsdom : ② se prouve sur la bande de la source (comme
//  S58/S77), ③ et ④ se rendent pour de vrai par `react-dom/server`, ① ⑤ se
//  jouent sur la VRAIE porte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { bisElementende } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { letztesProtokoll } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";
import FahrzeugProtokollSheet from "../components/FahrzeugProtokollSheet.jsx";

const MOD = path.dirname(fileURLToPath(import.meta.url));
const SHEET = fs.readFileSync(
  path.resolve(MOD, "..", "components", "FahrzeugProtokollSheet.jsx"), "utf8");

const MANAGER = "P-KETTE-S11-K2-FUHRPARK";
const TEMOIN = "P-KETTE-S11-K2-TEMOIN";
const RECHT = { rolle: "fuhrpark" };
const IN_TAGEN = (t) => new Date(Date.now() + t * 86400000).toISOString().slice(0, 10);
const FZ = "fz-s11-k2";

/** LE COMPTEUR RÉEL d'une voiture de la flotte : c'est lui que la sonde a
 *  rencontré sans le voir. 12345 est le nombre qu'elle tapait. */
const KM_REEL = 152340;
const KM_SONDE = "12345";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: MANAGER, rolle: "Fuhrpark" });
  await sSet(FUHRPARK_KEY, {
    fahrzeuge: [{ id: FZ, kennzeichen: "P-KETTE-S11 K2", name: "VW Caddy", typ: "auto",
      tuevBis: IN_TAGEN(300), status: "verfuegbar", mitarbeiterId: "p-kette-alt" }],
    zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [],
    fuehrerscheine: { "p-kette-temoin": { nummer: "B-K2", gueltigBis: IN_TAGEN(300), klassen: "B" } },
    protokolle: [], dokumente: [], fahrzeugAnfragen: [], einstellungen: {} });
});

/** La charge EXACTE que `FahrzeugProtokollSheet.speichern` envoie. */
const chargeDuSheet = (p) => ({
  fahrzeugId: FZ, maId: "p-kette-temoin", maName: TEMOIN, art: "uebernahme",
  km: "", tank: "voll", zustand: "P-KETTE-S11-K2 — Konfirmation", maengel: "",
  bedingungen: "Schäden/Strafen", bedingungenOk: true, schaedenUebernahme: true,
  selbstAbholung: false, unterschriftId: "file:sig-k2", wer: MANAGER, rolle: "fuhrpark",
  ...p });

const dossier = () => fuhrparkRepository.uebersicht();
const protokolleDe = async () => (await dossier()).protokolle.filter((p) => p.fahrzeugId === FZ);

// ------------------------------------------------------------
//  ① LA PORTE — la situation exacte des trois lauf de la sonde
// ------------------------------------------------------------
describe("S11/KONF2 · ① pourquoi les trois lauf n'ont créé AUCUN protocole", () => {
  it("le compteur réel du véhicule refuse le 12345 de la sonde — et il le NOMME", async () => {
    // La voiture roule déjà : un PV d'Übernahme porte son compteur réel.
    await fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: KM_REEL }));
    const avant = (await protokolleDe()).length;

    // Le geste de la sonde, mot pour mot : 12345, tel que l'input number le rend.
    // (`startArt` vaut « rueckgabe » : la voiture est prise — c'est bien ce que
    // le sheet ouvrait à l'écran, et le refus tombe avant même l'art.)
    await expect(fuhrparkRepository.protokollAnlegen(
      chargeDuSheet({ art: "rueckgabe", km: KM_SONDE })))
      .rejects.toThrow(new RegExp(`Kilometerstand kann nicht zurückgehen \\(zuletzt ${KM_REEL} km\\)`));

    expect((await protokolleDe()).length,
      "aucun protocole n'est entré : la sonde lisait juste, il n'y en avait pas")
      .toBe(avant);
  });

  it("le même refus tombe sur l'Übernahme — la sonde ne pouvait pas non plus la signer", async () => {
    await fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: KM_REEL }));
    await expect(fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: KM_SONDE })))
      .rejects.toThrow(/Kilometerstand kann nicht zurückgehen/);
  });

  it("avec un compteur qui AVANCE, la même charge passe — la porte n'était pas en cause", async () => {
    await fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: KM_REEL }));
    const p = await fuhrparkRepository.protokollAnlegen(
      chargeDuSheet({ art: "rueckgabe", km: KM_REEL + 120 }));
    expect(p.km).toBe(KM_REEL + 120);
    expect((await protokolleDe()).length).toBe(2);
  });
});

// ------------------------------------------------------------
//  ② L'ÉCRAN — le sheet NOMME ce qu'il refuse, et il le garde
// ------------------------------------------------------------
describe("S11/KONF2 · ② le sheet du protocole écrit son refus, il ne le murmure plus", () => {
  it("un état garde le motif, et il s'affiche là où on a saisi", () => {
    expect(SHEET, "aucun état ne garde le motif du refus").toMatch(/const \[fehler, setFehler\] = useState\(""\)/);
    expect(SHEET, "le motif ne s'affiche nulle part").toMatch(/hint rot fp-form-fehler/);
    expect(SHEET, "le message de la porte n'atteint pas l'écran").toMatch(/setFehler\(tt\(/);
  });

  it("le toast demeure — il alerte, il ne remplace pas l'écrit", () => {
    expect(SHEET).toMatch(/toast\(tt\(e\.message\), "err"\)/);
  });

  it("un refus NE FERME PAS le sheet et n'efface pas la signature", () => {
    const i = SHEET.indexOf("} catch (e) {");
    expect(i, "le sheet ne rattrape plus le refus").toBeGreaterThan(-1);
    const fang = SHEET.slice(i, SHEET.indexOf("finally", i));
    expect(fang, "un refus refermait le sheet — huit champs et une signature au doigt")
      .not.toMatch(/onClose/);
    // `onClose()` ne doit vivre que sur le chemin du SUCCÈS.
    expect(SHEET.slice(SHEET.indexOf("toast && toast(fz4Toast(\"✓\""), i),   // M12 lot 4 (05.12, GO M3) : le texte vit sous fuhrpark:emoji_lot4_1205 (AUS = hier au caractère près)
      "le succès, lui, referme toujours").toMatch(/onClose && onClose\(\)/);
  });

  it("corriger un champ efface le motif — il ne survit pas à sa réparation", () => {
    const i = SHEET.indexOf('className="fp-form"');
    expect(i, "la grille du formulaire a disparu").toBeGreaterThan(-1);
    const grille = bisElementende(SHEET, i);
    expect(grille, "le motif restait affiché après correction").toMatch(/setFehler\(""\)/);
    // Le changement d'art (Übernahme ↔ Rückgabe) l'efface aussi.
    expect(SHEET).toMatch(/setFehler\(""\); setArt\("uebernahme"\)/);
    expect(SHEET).toMatch(/setFehler\(""\); setArt\("rueckgabe"\)/);
  });

  it("les motifs affichés viennent de la porte : rien d'inventé à traduire", async () => {
    // Les quatre refus que le sheet peut recevoir existent déjà, mot pour mot.
    await expect(fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: "" })))
      .rejects.toThrow(/Kilometerstand ist Pflicht/);
    await expect(fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: 10, zustand: "  " })))
      .rejects.toThrow(/Zustand des Fahrzeugs ist Pflicht/);
    await expect(fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: 10, schaedenUebernahme: false })))
      .rejects.toThrow(/Übernahme von Schäden\/Strafen muss bestätigt werden/);
    await expect(fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: 10, unterschriftId: "" })))
      .rejects.toThrow(/Unterschrift auf dem Telefon ist Pflicht/);
  });
});

// ------------------------------------------------------------
//  ③ L'ÉCRAN RENDU — le plancher du compteur se lit AVANT de signer
// ------------------------------------------------------------
/** Le sheet rendu, avec le dossier qu'on lui donne. */
function sheetHtml(protokolle) {
  return renderToStaticMarkup(createElement(FahrzeugProtokollSheet, {
    fahrzeug: { id: FZ, kennzeichen: "P-KETTE-S11 K2", name: "VW Caddy", tuevBis: IN_TAGEN(300) },
    fp: { protokolle, fuehrerscheine: {} },
    mitarbeiter: [{ id: "p-kette-temoin", name: TEMOIN }],
    wer: MANAGER, rolle: "fuhrpark", toast: () => {}, onClose: () => {},
  }));
}

const pvPose = (extra = {}) => ({ id: "pv-1", fahrzeugId: FZ, art: "uebernahme",
  maId: "p-kette-temoin", maName: TEMOIN, km: KM_REEL, tank: "voll",
  ts: new Date(Date.now() - 86400000).toISOString(), ...extra });

describe("S11/KONF2 · ③ le dernier relevé se lit AU FORMULAIRE", () => {
  it("le sheet montre le compteur d'avant — celui que la sonde n'a jamais vu", () => {
    const html = sheetHtml([pvPose()]);
    expect(html, "le plancher du compteur reste invisible jusqu'au refus")
      .toContain("fz-prot-kmvor");
    expect(html, "le chiffre du plancher doit être lisible tel quel")
      .toContain(String(KM_REEL));
  });

  it("une voiture SANS protocole n'affiche aucun plancher — rien à inventer", () => {
    expect(sheetHtml([])).not.toContain("fz-prot-kmvor");
  });
});

// ------------------------------------------------------------
//  ④ LA PORTE — un PV RÉVOQUÉ ne fait plus l'état
// ------------------------------------------------------------
describe("S11/KONF2 · ④ le retrait répare TOUT l'état, pas la moitié", () => {
  it("un PV signé par erreur à 999 999 km, puis révoqué, ne verrouille plus la voiture", async () => {
    const faute = await fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: 999999 }));
    // AVANT le retrait, la porte tient bon : le compteur ne recule pas.
    await expect(fuhrparkRepository.protokollAnlegen(chargeDuSheet({ art: "rueckgabe", km: KM_REEL })))
      .rejects.toThrow(/zuletzt 999999 km/);

    await fuhrparkRepository.protokollWiderrufen(faute.id, "Falsche Zahl getippt", MANAGER, RECHT);

    const S = await dossier();
    expect(S.protokolle.find((x) => x.id === faute.id).widerrufen,
      "le PV reste au dossier, marqué — on ne supprime rien").toBe(true);
    expect(letztesProtokoll(S.protokolle, FZ),
      "un PV révoqué ne fait plus l'état du véhicule").toBeNull();

    // ET LA VOITURE REVIT : le compteur réel repasse la porte.
    const neuf = await fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: KM_REEL }));
    expect(neuf.km).toBe(KM_REEL);
  });

  it("après le retrait d'une Übernahme, le sheet propose de nouveau l'ÜBERNAHME", () => {
    const html = sheetHtml([pvPose({ widerrufen: true, widerrufGrund: "Falsches Fahrzeug" })]);
    // `seg2` : le bouton actif porte la classe « on ».
    const i = html.indexOf("seg2");
    const bande = html.slice(i, i + 400);
    expect(bande, "le sheet proposait la Rückgabe d'une voiture que plus personne n'a")
      .toMatch(/class="on"[^<]*>➡/);
    expect(html, "le compteur d'un PV révoqué ne fait plus plancher")
      .not.toContain("fz-prot-kmvor");
  });
});

// ------------------------------------------------------------
//  ⑤ repariert[0], DE BOUT EN BOUT — le geste que l'écran n'a jamais atteint
// ------------------------------------------------------------
describe("S11/KONF2 · ⑤ le Fuhrpark révoque le PV qu'il a signé", () => {
  it("la chaîne entière : signer · révoquer · reprendre", async () => {
    const p = await fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: KM_REEL }));
    expect((await dossier()).fahrzeuge.find((f) => f.id === FZ).mitarbeiterId).toBe("p-kette-temoin");

    // La forme que `useFuhrpark().protokollWiderrufen` expose depuis S11 :
    // les QUATRE arguments voyagent ensemble (id, grund, wer, { rolle }).
    const w = await fuhrparkRepository.protokollWiderrufen(
      p.id, "P-KETTE-S11-K2 — Konfirmation écran", MANAGER, RECHT);
    expect(w.widerrufen).toBe(true);
    expect(w.widerrufGrund).toMatch(/P-KETTE-S11-K2/);
    expect(w.widerrufVon).toBe(MANAGER);

    const S = await dossier();
    expect(S.fahrzeuge.find((f) => f.id === FZ).mitarbeiterId,
      "la voiture retourne dans la main d'avant").toBe("p-kette-alt");
    expect(letztesProtokoll(S.protokolle, FZ)).toBeNull();

    // Et le geste se rejoue : la voiture se reprend immédiatement après.
    const encore = await fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: KM_REEL + 5 }));
    expect(encore.mitarbeiterIdVorher,
      "le nouveau PV porte l'état d'avant — celui que le retrait a rétabli").toBe("p-kette-alt");
  });

  it("un rôle SANS droit se voit toujours refuser le retrait — la garde tient", async () => {
    const p = await fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: KM_REEL }));
    await expect(fuhrparkRepository.protokollWiderrufen(p.id, "neugierig", "P-KETTE-LESER", { rolle: "statistiker" }))
      .rejects.toThrow(/Nur der Fuhrpark darf/);
  });
});
