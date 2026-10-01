// ============================================================
//  K2 · 01.10.2026 — LE CATALOGUE DES EXIGENCES A UNE HISTOIRE.
//  (Concept Datencenter v3 §8 et §9 ; mission K2, livrable ②.)
//
//  CE QUE CE BANC TIENT :
//   · le catalogue se LIT de la maison et n'invente rien (un type ni
//     `pflicht` ni exigé pour une fonction n'en sort pas ; R1 à R17 non plus) ;
//   · sa version est une EMPREINTE de ce qui le définit : stable d'une lecture
//     à l'autre, changée par un changement de type, jamais par l'horloge ;
//   · le blocage du LN n'est décidé par personne : il sort `null`, avec son
//     motif, jamais `false` ;
//   · l'histoire s'écrit en AJOUT : une version neuve clôt la précédente, un
//     rejeu n'écrit rien, un catalogue lu en partie ne s'écrit pas, et avant
//     la première observation on ne sait pas (`null`) ;
//   · la porte (`katalogBeobachten`) trace une ligne par version, avec son
//     libellé, et la clé tient ses trois obligations.
//
//  DEUX ÉTAGES. UNITÉ : `lib/dokument/katalog.js`. CHAÎNE : la vraie porte,
//  le vrai magasin, le vrai journal, la vraie migration (lue comme fichier).
//  UN BANC N'EST PAS UN NAVIGATEUR : rien ne s'affiche ici.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import {
  katalogAusHaus, katalogFortschreiben, katalogAm, regelStand, fingerabdruck,
  anforderungenFuer, KATALOG_FAMILIE, KATALOG_GRUND,
} from "../../../lib/dokument/katalog.js";
import { dokumentkatalogRepository, KATALOG_KEY } from "../katalogRepository.js";
import { BACKUP_KEYS, ZUSATZ_BACKUP_KEYS } from "../../../lib/backup.js";
import { KOMPLETT_LEEREN } from "../../demo/global.js";
import { WARNUNG_STANDARD } from "../../verwaltung/logic.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const TYPEN = [
  { id: "bahnarzt", name: "Bahnarzt-Untersuchung", pflicht: true },
  { id: "bue-si", name: "Prüfungsschein Sicherungsposten", voraussetzungFuerFunktionen: ["100 SI"] },
  { id: "sonst", name: "Sonstiges Papier" },
];
const T1 = "2026-10-01T06:00:00.000Z";
const T2 = "2026-10-08T06:00:00.000Z";

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur(null);
});

describe("UNITÉ · le catalogue se lit de la maison, et n'invente rien", () => {
  it("trois familles, et seulement les types qui obligent", () => {
    const k = katalogAusHaus({ dokumentTypen: TYPEN, einstellungen: null });
    expect(k.anforderungen.map((a) => a.code)).toEqual(["bahnarzt", "bue-si", "fahrzeug.tuev", "ln.je_schicht"]);
    expect(anforderungenFuer(k, { familie: KATALOG_FAMILIE.DOKUMENT }).map((a) => a.code)).toEqual(["bahnarzt", "bue-si"]);
    expect(anforderungenFuer(k, { zielArt: "fahrzeug" })[0].quelle).toBe("src/modules/fuhrpark/logic.js#fahrzeugNutzungssperre");
    expect(k.fehlendeQuellen).toEqual([]);
  });

  it("chaque exigence dit sa source, son autorité et sa version ; la date d'effet absente se NOMME", () => {
    const k = katalogAusHaus({ dokumentTypen: TYPEN });
    const b = k.anforderungen.find((a) => a.code === "bahnarzt");
    expect(b.quelle).toBe("src/modules/verwaltung/logic.js#dokumentTyp.pflicht");
    expect(b.autoritaet).toBe("verwaltung");
    expect(b.regelVersion).toMatch(/^[0-9a-f]{16}$/);
    expect(b.gilt).toEqual({ von: null, bis: null });
    expect(b.giltGrund).toBe(KATALOG_GRUND.QUELLE_OHNE_DATUM);
  });

  it("le blocage du LN n'est décidé par personne : null avec son motif, jamais false", () => {
    const ln = katalogAusHaus({ dokumentTypen: TYPEN }).anforderungen.find((a) => a.code === "ln.je_schicht");
    expect(ln.blockierendEntschieden).toBe(false);
    expect(ln.blockierendGrund).toBe(KATALOG_GRUND.BLOCKIEREND_OFFEN);
    expect(ln.autoritaet).toBe("lnb");
    expect(ln.faellig).toBe("nachher");
  });

  it("les seuils de prévenance sont des HORIZONS lus de la maison, pas des exigences", () => {
    const k = katalogAusHaus({ dokumentTypen: TYPEN });
    expect(k.vorwarnung.tage).toEqual(WARNUNG_STANDARD.slice().sort((a, b) => b - a));
    expect(k.anforderungen.some((a) => /warn/i.test(a.code))).toBe(false);
    expect(katalogAusHaus({ dokumentTypen: TYPEN, einstellungen: { warnungTage: [60, 14] } }).vorwarnung.quelle)
      .toBe("einstellungen.warnungTage");
  });

  it("des types jamais lus ne font pas un catalogue « sans exigence » : la source manquante se nomme", () => {
    const k = katalogAusHaus({ dokumentTypen: null });
    expect(k.fehlendeQuellen).toEqual(["dokumentTypen"]);
    expect(anforderungenFuer(k, { familie: KATALOG_FAMILIE.DOKUMENT })).toEqual([]);
  });
});

describe("UNITÉ · la version est une empreinte, pas une date", () => {
  it("deux lectures du même monde rendent la même version", () => {
    expect(katalogAusHaus({ dokumentTypen: TYPEN }).version).toBe(katalogAusHaus({ dokumentTypen: [...TYPEN].reverse() }).version);
    expect(fingerabdruck({ a: 1, b: 2 })).toBe(fingerabdruck({ b: 2, a: 1 }));
  });

  it("un type qui change de fonctions change SA version et celle du catalogue, et seulement la sienne", () => {
    const a = katalogAusHaus({ dokumentTypen: TYPEN });
    const b = katalogAusHaus({ dokumentTypen: TYPEN.map((t) => t.id === "bue-si" ? { ...t, voraussetzungFuerFunktionen: ["100 SI", "375"] } : t) });
    expect(b.version).not.toBe(a.version);
    const v = (k, c) => k.anforderungen.find((x) => x.code === c).regelVersion;
    expect(v(b, "bue-si")).not.toBe(v(a, "bue-si"));
    expect(v(b, "bahnarzt")).toBe(v(a, "bahnarzt"));
  });

  it("le régime fait partie de la règle : le durcir change la version", () => {
    expect(katalogAusHaus({ dokumentTypen: TYPEN, einstellungen: { dokumentRegel: "auch_fehlend" } }).version)
      .not.toBe(katalogAusHaus({ dokumentTypen: TYPEN }).version);
  });

  it("une décision garde les règles qu'elle a lues", () => {
    const k = katalogAusHaus({ dokumentTypen: TYPEN });
    const s = regelStand(k, [{ anforderung: { code: "bahnarzt" } }]);
    expect(s.katalogVersion).toBe(k.version);
    expect(s.regeln.map((r) => r.code)).toEqual(["bahnarzt"]);
  });
});

describe("UNITÉ · l'histoire s'écrit en ajout, jamais en réécriture", () => {
  const k1 = katalogAusHaus({ dokumentTypen: TYPEN });
  const k2 = katalogAusHaus({ dokumentTypen: [...TYPEN, { id: "g25", name: "Sehtest G25", pflicht: true }] });

  it("une version neuve CLÔT la précédente, et la ligne passée garde ce qu'elle exigeait", () => {
    const a = katalogFortschreiben([], k1, { am: T1 });
    expect(a.geaendert).toBe(true);
    const b = katalogFortschreiben(a.historie, k2, { am: T2 });
    expect(b.historie.length).toBe(2);
    expect(b.historie[0].beobachtetBis).toBe(T2);
    expect(b.historie[0].anforderungen.map((x) => x.code)).not.toContain("g25");
    expect(b.historie[1].beobachtetBis).toBe(null);
  });

  it("rejouer la même version n'écrit rien", () => {
    const a = katalogFortschreiben([], k1, { am: T1 });
    const b = katalogFortschreiben(a.historie, k1, { am: T2 });
    expect(b.geaendert).toBe(false);
    expect(b.historie).toEqual(a.historie);
  });

  it("un catalogue lu EN PARTIE ne s'écrit pas : il ferait croire une règle abrogée", () => {
    const r = katalogFortschreiben([], katalogAusHaus({ dokumentTypen: null }), { am: T1 });
    expect(r.geaendert).toBe(false);
    expect(r.grund).toBe("katalog_unvollstaendig");
  });

  it("avant la première observation on NE SAIT PAS ; ensuite chaque instant a sa version", () => {
    const h = katalogFortschreiben(katalogFortschreiben([], k1, { am: T1 }).historie, k2, { am: T2 }).historie;
    expect(katalogAm(h, "2026-09-30T00:00:00.000Z"), "une règle inconnue a été affirmée").toBe(null);
    expect(katalogAm(h, "2026-10-05T00:00:00.000Z").version).toBe(k1.version);
    expect(katalogAm(h, "2026-10-09T00:00:00.000Z").version).toBe(k2.version);
  });
});

describe("CHAÎNE · la vraie porte, le vrai magasin, le vrai journal", () => {
  it("une version notée une fois, une trace avec son libellé ; le rejeu ne raconte rien", async () => {
    const k = katalogAusHaus({ dokumentTypen: TYPEN });
    const a = await dokumentkatalogRepository.katalogBeobachten(k, { von: "Verwaltung Muster", jetzt: T1 });
    expect(a.geaendert).toBe(true);
    const b = await dokumentkatalogRepository.katalogBeobachten(k, { von: "Verwaltung Muster", jetzt: T2 });
    expect(b.geaendert).toBe(false);
    const spuren = (await verlaufListe("dateien")).filter((s) => s.aktion === "dokumentkatalog_beobachtet");
    expect(spuren.length).toBe(1);
    expect(spuren[0].akteur).toBe("Verwaltung Muster");
    expect(AKTION_LABEL.dokumentkatalog_beobachtet).toBeTruthy();
    expect((await dokumentkatalogRepository.am(T2)).version).toBe(k.version);
  });

  it("un magasin d'une autre forme ne s'écrase pas : la porte refuse en le nommant", async () => {
    await sSet(KATALOG_KEY, { kaputt: true });
    const r = await dokumentkatalogRepository.katalogBeobachten(katalogAusHaus({ dokumentTypen: TYPEN }), { jetzt: T1 });
    expect(r.grund).toBe("magasin_illisible");
    expect(await sGet(KATALOG_KEY, null)).toEqual({ kaputt: true });
    expect(await dokumentkatalogRepository.am(T1)).toBe(null);
  });

  it("la clé tient ses trois obligations : sauvegarde, sortie d'usine, table classée", () => {
    expect(BACKUP_KEYS).toContain(KATALOG_KEY);
    expect(ZUSATZ_BACKUP_KEYS).toContain(KATALOG_KEY);
    expect(KOMPLETT_LEEREN).toContain(KATALOG_KEY);
    const sql = readFileSync(join(ICI, "..", "..", "..", "..", "supabase", "migrations",
      "20261001180000_dokumentkatalog_tabelle_und_klasse.sql"), "utf8");
    expect(sql).toMatch(/create table if not exists public\.dokumentkatalog/);
    expect(sql).toMatch(/'dokumentkatalog', 'betrieb'/);
    expect(sql).toMatch(/'state:dokumentkatalog'\)/);
  });
});
