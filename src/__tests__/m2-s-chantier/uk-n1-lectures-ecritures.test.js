// ============================================================
//  M2 · S-CHANTIER (11.11.2026) — UNTERKUNFT : N+1 CÔTÉ JS (src/modules/unterkunft/repository.js).
//  uk-06 : `monatSperrePruefen` (l.61) appelle `abschlussRepository.istGeschlossen(m)`, qui relit le
//          magasin ENTIER state:monatsabschluss (abschluss/repository.js l.184-185, 395-397) — une fois PAR MOIS
//          de la période, en série : l.339, 465, 532, 698, 742, 850, 1245, 1270, 1299, 1377, 1447, 1470,
//          1505, 1569, 1670.
//  uk-07 : `planErzeugen` (l.1685-1710) appelle `planen` (l.1630-1653) UNE FOIS PAR MOIS : chaque tour
//          relit la liste entière state:unterkunft_zahlungen, relit state:monatsabschluss, RÉÉCRIT la liste
//          entière, et ajoute une ligne de Verlauf.
//  Mesure : le monde de démonstration (MEM) — un `sGet`/`sSet` y est un accès à MEM[clé] ; en mode
//  équipe le même appel est un aller-retour serveur (storage.js l.461-486 : state:monatsabschluss et
//  state:unterkunft_zahlungen ne sont pas dans VERSIONS_GEPRUEFT ; une clé ABSENTE attestée ne repart pas).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { unterkunftRepository as U, unterkunftVertragRepository as V, unterkunftZahlungRepository as Z } from "../../modules/unterkunft/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const AKTEUR = "S-CHANTIER-uk";
const zaehler = (key) => {
  let wert = MEM[key]; const z = { lesen: 0, schreiben: 0 };
  Object.defineProperty(MEM, key, { configurable: true, enumerable: true, get() { z.lesen += 1; return wert; }, set(v) { z.schreiben += 1; wert = v; } });
  return z;
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

describe("uk-06 · le verrou du mois relit state:monatsabschluss une fois par mois de la période", () => {
  const messen = async () => {
    const h = await U.anlegen({ name: "Haus Alpha", adresse: "Erfundene Str. 1", plaetze: 6, kostenMonat: 900 }, AKTEUR);
    const a = zaehler("state:monatsabschluss");
    await U.belegen(h.id, { maId: "ma-1", name: "Person Eins", von: "2026-01-01", bis: "2026-12-31", clientRequestId: "r-1" }, AKTEUR);
    return a.lesen;
  };

  // zéro rouge ④ (12.11, M1.ba-13) : constat RÉÉCRIT, déclaré (verdict M2 15:05Z, …lh3g). Mesure d'AVANT (prod @ed7fbec01e) :
  // 12 lectures, une par mois. Le correctif (unterkunft/repository.js, fin : monateSperrePruefen) lit le verrou de la
  // période UNE fois ; l'assertion reste, avec la valeur d'après.
  it("constat : « belegen » sur 12 mois (01.01–31.12.2026) = 1 lecture du magasin state:monatsabschluss (avant S-CHANTIER uk-06 : 12)", async () => {
    const n = await messen();
    console.log("[uk-06] belegen 12 mois : lectures de state:monatsabschluss =", n);
    expect(n).toBe(1);
  });

  // zéro rouge ④ (12.11, M1.ba-13) : ex-`it.fails`, retourné — le correctif est là (même nom, même assertion).
  it("S-CHANTIER uk-06 : un geste lit state:monatsabschluss UNE fois, quelle que soit la longueur de la période", async () => {
    expect(await messen()).toBeLessThanOrEqual(1);
  });
});

describe("uk-07 · « Zahlungsplan erzeugen » : une lecture et une écriture ENTIÈRES de la liste par mois", () => {
  const messen = async () => {
    const h = await U.anlegen({ name: "Haus Alpha", adresse: "Erfundene Str. 1", plaetze: 6 }, AKTEUR);
    const v = await V.anlegen({ unterkunftId: h.id, partner: "Erfunden GmbH", von: "2025-01-01", bis: "2026-12-31", betrag: 700 }, AKTEUR);
    const zahl = zaehler("state:unterkunft_zahlungen"), ab = zaehler("state:monatsabschluss");
    const plan = await Z.planErzeugen(v.id, "2026-12", AKTEUR);
    return { monate: plan.length, lesen: zahl.lesen, schreiben: zahl.schreiben, abschluss: ab.lesen };
  };

  // zéro rouge ④ (12.11, M1.ba-13) : constat RÉÉCRIT, déclaré (verdict M2 15:05Z, …lh3g). Mesure d'AVANT (prod @ed7fbec01e) :
  // 24 échéances, ≥ 24 lectures et 24 écritures de la liste, ≥ 24 lectures du verrou. Le correctif (planErzeugen →
  // zahlungenPlanenMehrere, fin de fichier) : 3 accès en lecture à la liste (planAbgleichen, le plan, la relecture
  // interne de sSet), 1 écriture, 1 lecture du verrou. Les assertions restent, avec les valeurs d'après.
  it("constat : un contrat de 24 mois → 24 échéances, 3 lectures et 1 écriture de state:unterkunft_zahlungen, 1 lecture de state:monatsabschluss (avant S-CHANTIER uk-07 : ≥ 24, 24, ≥ 24)", async () => {
    const m = await messen();
    console.log("[uk-07] planErzeugen 24 mois :", JSON.stringify(m));
    expect(m.monate).toBe(24);
    expect(m.schreiben).toBe(1);
    expect(m.lesen).toBe(3);
    expect(m.abschluss).toBe(1);
  });

  // zéro rouge ④ (12.11, M1.ba-13) : ex-`it.fails`, retourné — le correctif est là (même nom, même assertion).
  it("S-CHANTIER uk-07 : le plan de 24 mois s'écrit en UNE écriture de la liste (et une lecture du verrou)", async () => {
    const m = await messen();
    expect(m.monate).toBe(24);
    expect(m.schreiben).toBeLessThanOrEqual(1);
    expect(m.abschluss).toBeLessThanOrEqual(1);
  });
});
