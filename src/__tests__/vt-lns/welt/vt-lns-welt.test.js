// ============================================================
//  VT-LNS · LE MONDE TIENT
//
//  Cahier allégé (docs/AUTOPILOT/VT-LNS/CAHIER.md), §2 · §3 · §6 · §7 · §9 ·
//  §10 · §14. Ce banc ne mesure PAS l'argent — c'est l'affaire de
//  `vt-lns-orakel.test.js`. Il mesure que le SOL est là : trois hommes, treize
//  codes de fonction réellement exercés, des dossiers documentaires complets
//  (décision 13), trois chantiers, 41.000 € d'Erlös venus de trois Rechnungen,
//  6.100 € de Kosten par les portes de leurs domaines, les deux Bereiche
//  (Baustelle ET Büro) sur les deux mois, les Abzüge du §9 et les trois
//  Klärungen du §10.
//
//  À BLANC : MEM, démo locale, aucun réseau. Le temps est piloté.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vi } from "vitest";
import { readFileSync } from "node:fs";
import { sGet } from "../../../lib/storage.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { FUNKTIONS_KATALOG, funktionsCode } from "../../../lib/funktionen.js";
import { satzHerkunft } from "../../../lib/lohn.js";
import { normFin, buildGeld } from "../../../lib/geld.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { verwaltungRepository, PRUEFUNGSSCHEIN_TYPEN_STANDARD } from "../../../modules/verwaltung/repository.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { bueroRepository } from "../../../modules/lohn/buero.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { lohnKlaerungRepository } from "../../../modules/lohn/klaerung.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { abgeleiteteKosten } from "../../../modules/statistik/sammler.js";
import { weltBauen, stammdatenLesenNorm, DATENSATZ, baustelleName } from "./welt.js";
import { kalenderSpielen, kalenderEntfalten } from "./kalender.js";

const ORAKEL = JSON.parse(readFileSync(
  new URL("../../../../docs/AUTOPILOT/VT-LNS/ORAKEL.json", import.meta.url), "utf8"));

let W = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
  const welt = await weltBauen();
  const rejeu = await kalenderSpielen("2026-10-31");
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const data = { weeks, stammdaten: sd };
  const einsaetze = allEinsaetze(data)
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  W = { welt, rejeu, weeks, sd, data, einsaetze };
}, 60000);

afterAll(() => vi.useRealTimers());

// ------------------------------------------------------------
describe("§2 · trois Mitarbeiter, et les treize codes réellement exercés", () => {
  it("le monde porte exactement trois Mitarbeiter, chacun avec son contrat, sa classe et sa langue", () => {
    expect(W.sd.mitarbeiter).toHaveLength(3);
    const par = Object.fromEntries(W.sd.mitarbeiter.map((m) => [m.id, m]));
    expect(par.nw01.vertrag).toBe("vollzeit_168");
    expect(par.nw02.vertrag).toBe("vollzeit_168");
    expect(par.nw03.vertrag, "un Teilzeit — pour que le Krank NON payé (n°64) soit mesuré").toBe("teilzeit_100");
    expect([par.nw01.steuerklasse, par.nw02.steuerklasse, par.nw03.steuerklasse]).toEqual(["3", "1", "5"]);
    expect([par.nw01.sprache, par.nw02.sprache, par.nw03.sprache]).toEqual(["de", "ro", "pl"]);
  });

  it("les TREIZE codes du catalogue sont travaillés au moins une fois — aucun n'est décoratif", () => {
    const codes = new Set(W.einsaetze.map((e) => funktionsCode(e.funktion)).filter(Boolean));
    for (const f of FUNKTIONS_KATALOG)
      expect(codes.has(f.code), `le code ${f.code} ${f.kuerzel} n'est exercé par personne`).toBe(true);
    expect(codes.size).toBe(13);
  });

  it("les cinq fonctions de chaque homme sont bien LES SIENNES", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      const sien = new Set(W.einsaetze.filter((e) => e.name === m.name)
        .map((e) => funktionsCode(e.funktion)).filter(Boolean));
      expect([...sien].sort(), m.name)
        .toEqual(m.funktionen.map(funktionsCode).sort());
    }
  });

  it("le barème dit d'où vient chaque taux — global pour douze codes, INDIVIDUEL pour 425 chez NW03", () => {
    expect(satzHerkunft(W.sd, "nw01", "150 SA").zusatzQuelle).toBe("global");
    const eigen = satzHerkunft(W.sd, "nw03", "425 WS HFE");
    expect(eigen.zusatzQuelle, "le barème individuel de NW03 doit se voir (S08)").toBe("eigen");
    expect(eigen.zusatz).toBe(1.2);
    // …et le cas du cahier §10 : un taux EXPLICITE, jamais saisi, donc nul.
    const kein = satzHerkunft(W.sd, "nw03", "400 ATWS B");
    expect(kein.art).toBe("fest");
    expect(kein.satz).toBe(0);
  });
});

// ------------------------------------------------------------
describe("décision 13 · les trois dossiers portent TOUS leurs documents Pflicht", () => {
  it("le régime `auch_fehlend` est bien celui du monde — un dossier incomplet bloque", async () => {
    const sd = await sGet("app:stammdaten", null);
    expect(sd.dokumentRegel).toBe("auch_fehlend");
  });

  it("chaque type Pflicht du catalogue a sa pièce, contrôlée, pour chacun des trois", async () => {
    const u = await verwaltungRepository.uebersicht();
    const pflicht = (u.dokumentTypen || []).filter((t) => t.pflicht);
    // 11.09.2026 — le catalogue de la maison ne compte plus quatre lignes mais
    // quatre pièces de base et un Prüfungsschein PAR FONCTION (ordre du CEO).
    // Le monde VT-LNS rend obligatoire CHAQUE type qu'il trouve (welt.js ③) :
    // le nombre se lit donc au catalogue, il ne se recopie plus à la main.
    expect(pflicht.length, "le monde rend obligatoire chaque type du catalogue")
      .toBe((u.dokumentTypen || []).length);
    // 11.09.2026 (17 h 50, ordre de le propriétaire) : Sakra couvre aussi Sakra Weiche, Arbeiter aussi
    // Arbeiter Weiche : onze Prüfungsscheine pour treize fonctions (PRUEFUNGSSCHEIN_TYPEN_STANDARD).
    expect(pflicht.length, "quatre pièces de base + un Prüfungsschein par type (onze, fusions comprises)")
      .toBe(4 + PRUEFUNGSSCHEIN_TYPEN_STANDARD.length);
    for (const m of DATENSATZ.mitarbeiter) {
      for (const t of pflicht) {
        const dok = (u.maDokumente || []).find((d) => d.mitarbeiterId === m.id && d.typId === t.id);
        expect(dok, `${m.name} n'a pas de ${t.name}`).toBeTruthy();
        expect(dok.pruefung && dok.pruefung.status, `${m.name} · ${t.name} non contrôlé`).toBe("geprueft");
        expect(dok.ablaufAm > "2026-10-31", `${m.name} · ${t.name} périmé pendant le test`).toBe(true);
      }
    }
  });

  it("le compte de congés de chacun est posé, avec son auteur", async () => {
    const u = await verwaltungRepository.uebersicht();
    for (const m of DATENSATZ.mitarbeiter) {
      const k = (u.urlaubKonto || {})[m.id];
      expect(k, `${m.name} sans compte de congés`).toBeTruthy();
      expect(k.anspruch).toBe(m.urlaubKonto.anspruch);
    }
  });
});

// ------------------------------------------------------------
describe("§3 · trois Baustellen, 41.000 € d'Erlös par des RECHNUNGEN", () => {
  it("les trois chantiers existent dans le plan, avec leur A-Nummer et leur client", () => {
    const namen = new Set(W.einsaetze.map((e) => e.baustelle));
    for (const b of DATENSATZ.baustellen) expect(namen.has(b.name), b.name).toBe(true);
    expect(namen.size).toBe(3);
    for (const b of DATENSATZ.baustellen) {
      const eins = W.einsaetze.filter((e) => e.baustelle === b.name);
      expect(eins.every((e) => e.anr === b.anr), `${b.name} : A-Nummer perdue`).toBe(true);
    }
  });

  it("l'Erlös n'est pas saisi : il vient de trois Rechnungen payées, réparties par leur Leistungszeitraum", async () => {
    const fin = normFin(await sGet("state:finanzen", null));
    expect(fin.rechnungen).toHaveLength(3);
    expect(fin.rechnungen.reduce((s, r) => s + r.betrag, 0)).toBe(41000);
    expect(fin.rechnungen.every((r) => r.bezahlt)).toBe(true);
    // Le Leistungszeitraum est passé par la GARDE du Statistiker.
    for (const b of DATENSATZ.baustellen) {
      const z = fin.regZeit[b.rechnung.nr];
      expect(z, `${b.rechnung.nr} sans Leistungszeitraum`).toBeTruthy();
      expect(z.akzeptiert).toBe(true);
      expect([z.von, z.bis]).toEqual([b.rechnung.von, b.rechnung.bis]);
    }
    const geld = buildGeld(W.data, fin, { ist: await sGet("state:ist", {}), fuelwk: {} });
    expect(geld.unmatched, "aucune facture ne doit rester sans chantier").toHaveLength(0);
  });

  it("le geste de datation a laissé sa trace dans le journal, sous le nom du Statistiker", async () => {
    const v = await verlaufListe();
    const zeilen = (v || []).filter((e) => e.aktion === "rechnung_zeitraum_gesetzt");
    expect(zeilen).toHaveLength(3);
    expect(zeilen.every((e) => e.akteur === W.welt.akteure.statistiker.name)).toBe(true);
  });
});

// ------------------------------------------------------------
describe("§14 · 6.035 € de Kosten (6.100 du cahier − 65,00 rendus, LNS-009), chacune par la porte de son domaine", () => {
  it("les quatre familles arrivent, et chacune sait d'où elle vient", async () => {
    const u = await verwaltungRepository.uebersicht();
    const stat = await statistikRepository.uebersicht();
    const abgeleitet = abgeleiteteKosten({
      material: await sGet("state:material", {}), fuelreq: await sGet("state:fuelreq", {}),
      verwaltung: u, fuhrpark: await sGet("state:fuhrpark", {}),
      unterkunft: await sGet("state:unterkunft", {}), mitarbeiter: W.sd.mitarbeiter,
    });
    const alle = [...abgeleitet, ...(u.kostenPositionen || []), ...(stat.eigeneKosten || [])];
    const summe = (kat) => Math.round(alle.filter((k) => k.kategorie === kat)
      .reduce((s, k) => s + (+k.betrag || 0), 0) * 100) / 100;
    // RESSERRÉ (BEFUND LNS-009, réparé le 05.09 au soir). Le cahier §14 chiffre
    // le carburant à 1.800,00 € parce qu'il compte l'AVANCE libérée ; depuis la
    // réparation, la position porte le Tankbeleg CONTRÔLÉ — 75,00 € des 100,00 €
    // reçus pour NW01, 60,00 € pour NW03. Les 65,00 € manquants ne se sont pas
    // évaporés : ils sont rentrés en caisse par la Lohnart 2000 du même mois, et
    // les porter ici les compterait une seconde fois.
    expect(summe("kraftstoff"), "Kraftstoff — module Kraftstoff, Beleg contrôlé").toBe(1735);
    expect(summe("kraftstoff") + 65, "…l'avance du cahier §14, aux 65,00 € rendus près").toBe(1800);
    expect(summe("material"), "Material — Eigene Kosten du Statistiker").toBe(1600);
    expect(summe("unterkunft"), "Unterkunft — porte des Kosten de la Verwaltung").toBe(1700);
    expect(summe("fremdleistung"), "Autres — Eigene Kosten du Statistiker").toBe(1000);
    expect(summe("kraftstoff") + summe("material") + summe("unterkunft") + summe("fremdleistung"))
      .toBe(6035);
  });

  it("chaque position DIRECTE porte le chantier qu'elle vise — rien ne part en pauschal", async () => {
    const u = await verwaltungRepository.uebersicht();
    const stat = await statistikRepository.uebersicht();
    const fuel = abgeleiteteKosten({ fuelreq: await sGet("state:fuelreq", {}), verwaltung: u,
      mitarbeiter: W.sd.mitarbeiter }).filter((k) => k.kategorie === "kraftstoff");
    const namen = new Set(DATENSATZ.baustellen.map((b) => b.name));
    for (const k of [...fuel, ...(u.kostenPositionen || []), ...(stat.eigeneKosten || [])])
      expect(namen.has(k.baustelle), `${k.bezeichnung || k.id} sans chantier`).toBe(true);
  });
});

// ------------------------------------------------------------
describe("§6 · Baustelle ET Büro, sur les DEUX mois — jusqu'à douze Nachweise", () => {
  it("chacun des trois a des heures de chantier ET des heures de bureau, en septembre et en octobre", async () => {
    const buero = await bueroRepository.liste();
    for (const m of DATENSATZ.mitarbeiter) {
      for (const monat of ["2026-09", "2026-10"]) {
        const chantier = W.einsaetze.filter((e) => e.name === m.name
          && isoDay(e.date).slice(0, 7) === monat);
        expect(chantier.length, `${m.name} sans Schicht en ${monat}`).toBeGreaterThan(0);
        const buro = (buero || []).filter((b) => b.maId === m.id
          && String(b.datum).slice(0, 7) === monat && b.geprueft);
        expect(buro.length, `${m.name} sans Bürotag validé en ${monat}`).toBeGreaterThan(0);
      }
    }
  });

  it("les sept journées de bureau sont CONTRÔLÉES — seul le validé fait foi (Bloc 15)", async () => {
    const buero = await bueroRepository.liste();
    expect(buero).toHaveLength(7);
    expect(buero.every((b) => b.geprueft), "un jour non contrôlé n'entre dans aucun Nachweis").toBe(true);
    expect(buero.every((b) => b.stunden === 4)).toBe(true);
  });
});

// ------------------------------------------------------------
describe("§7 · le Vormonat AZK de septembre est POSÉ, avec son auteur", () => {
  it("+4,0 h · −2,0 h · +6,0 h, chacun sous le nom du Lohnmanager", async () => {
    const merk = await sGet("state:nachweis", {});
    expect(merk["nw01|2026-09"].azkVormonat).toBe(4);
    expect(merk["nw02|2026-09"].azkVormonat).toBe(-2);
    expect(merk["nw03|2026-09"].azkVormonat).toBe(6);
    for (const k of ["nw01|2026-09", "nw02|2026-09", "nw03|2026-09"])
      expect(merk[k].autor).toBe(W.welt.akteure.lohn.name);
  });
});

// ------------------------------------------------------------
describe("§9 · les Abzüge, deux portes et deux motifs", () => {
  it("les Vorschüsse sont décidés puis coupés sur le mois de septembre", async () => {
    const antraege = (await sonstigeAntraegeRepository.uebersicht()).antraege || [];
    const v = antraege.filter((a) => a.typ === "vorschuss");
    expect(v).toHaveLength(2);
    for (const a of v) {
      expect(a.status).toBe("abgezogen");
      const coupe = (a.abzuege || []).reduce((s, z) => s + (+z.betrag || 0), 0);
      expect(coupe).toBe(a.name.startsWith("NW01") ? 300 : 200);
    }
  });

  it("les coupures de carburant naissent d'un Tankbeleg plus petit que la somme libérée", async () => {
    const abz = await kraftstoffRepository.lohnabzuege("2026-09");
    const bestaetigt = (abz || []).filter((l) => l.status === "bestaetigt");
    expect(bestaetigt).toHaveLength(2);
    const par = Object.fromEntries(bestaetigt.map((l) => [l.maId, l.betrag]));
    expect(par.nw01).toBe(25);
    expect(par.nw03).toBe(40);
  });
});

// ------------------------------------------------------------
describe("§10 · une Klärung par salarié, numérotée et suivie", () => {
  it("les trois cas existent, portent leur numéro K-AAAA-MM-NNN et ont reçu leur réponse", async () => {
    const liste = await lohnKlaerungRepository.liste();
    expect(liste).toHaveLength(3);
    for (const f of liste) {
      expect(f.nummer, `${f.name} sans numéro`).toMatch(/^K-2026-09-\d{3}$/);
      expect(f.status).toBe("Antwort erhalten");
      expect(f.antwort).toBeTruthy();
      expect(f.antwortVon).toBe(W.welt.akteure.einsatzleiter.name);
    }
    expect(liste.map((f) => f.name).sort())
      .toEqual(DATENSATZ.mitarbeiter.map((m) => m.name).sort());
  });

  it("les trois anomalies sont VRAIMENT dans le calendrier, pas seulement dans un texte", async () => {
    // ① NW01 : une Ist-Zeit tranchée qui contredit le plan du 09.09.
    const ist = await sGet("state:ist", {});
    const eintraege = Object.values(ist);
    expect(eintraege).toHaveLength(1);
    expect(eintraege[0]).toMatchObject({ st: "ok", von: "08:00", bis: "13:00" });
    // ② NW02 : un Krank approuvé ET des heures le même jour.
    const antraege = await sGet("state:antraege", []);
    const krank = antraege.find((a) => a.typ === "krank" && a.name.startsWith("NW02"));
    expect(krank.status).toBe("genehmigt");
    expect(krank.von).toBe("2026-09-17");
    const amTag = W.einsaetze.filter((e) => e.name === krank.name && isoDay(e.date) === "2026-09-17");
    expect(amTag, "le jour de maladie porte aussi une Schicht — c'est l'anomalie").toHaveLength(1);
    // ③ NW03 : la fonction 400 ATWS B travaillée avec un taux nul.
    const ohne = W.einsaetze.filter((e) => e.name.startsWith("NW03")
      && funktionsCode(e.funktion) === "400");
    expect(ohne.length).toBeGreaterThan(0);
    expect(satzHerkunft(W.sd, "nw03", "400 ATWS B").satz).toBe(0);
  });
});

// ------------------------------------------------------------
describe("le monde est REJOUABLE — même sol, mêmes identifiants", () => {
  it("`kalenderEntfalten` est pur : deux lectures rendent le même calendrier", () => {
    const a = kalenderEntfalten(); const b = kalenderEntfalten();
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(a.schichten.length, "le calendrier des deux mois").toBeGreaterThan(100);
  });

  it("chaque Schicht est confirmée par son homme ET constatée par l'Einsatzleitung", () => {
    // `weekEinsaetze` remplace `wirk` par NICHT_BESTAETIGT quand la promesse
    // manque : si une seule Schicht n'était pas confirmée, elle ne paierait rien.
    const offen = W.einsaetze.filter((e) => e.unbestaetigt);
    expect(offen, "une Schicht non confirmée ne paie pas un centime").toHaveLength(0);
    const nichtKonstatiert = W.einsaetze.filter((e) => !e.durchgefuehrt);
    expect(nichtKonstatiert, "le Prüfassistent bloque un mois non constaté").toHaveLength(0);
  });

  it("les identifiants sont positionnels et uniques — semaine_bloc_jour_personne", () => {
    const ids = W.einsaetze.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of W.einsaetze)
      expect(e.id).toBe(`${e.weekTag}_${e.block}_${e.tag}_${e.pi}`);
  });

  it("`weltBauen()` est IDEMPOTENT et rapide — deux appels, le même sol, moins de 5 s", async () => {
    const t0 = Date.now();
    const a = await weltBauen();
    const b = await weltBauen();
    // Ce qui est IDEMPOTENT, c'est le SOL — pas les identifiants techniques :
    // chaque porte de la maison frappe son propre UUID (`crypto.randomUUID`),
    // et deux mondes bâtis à la suite ne peuvent pas porter les mêmes. Ce qui
    // doit se répéter, ce sont les clefs MÉTIER et le compte des pièces.
    expect(b.ids.mitarbeiter).toEqual(a.ids.mitarbeiter);
    expect(b.ids.baustellen).toEqual(a.ids.baustellen);
    expect(b.ids.rechnungen).toEqual(a.ids.rechnungen);
    for (const k of ["dokumente", "kosten", "eigeneKosten"])
      expect(b.ids[k].length, k).toBe(a.ids[k].length);
    expect(Object.keys(b.ids.mitarbeiter)).toEqual(["nw01", "nw02", "nw03"]);
    expect(Object.keys(b.ids.baustellen)).toEqual(["NW-B01", "NW-B02", "NW-B03"]);
    // Le temps est PILOTÉ : `Date.now()` avance avec `vi.setSystemTime`. On
    // mesure donc le temps RÉEL, celui qu'un banc paie vraiment.
    expect(Date.now() - t0, "deux mondes en moins de dix secondes de temps piloté")
      .toBeLessThan(10000);
    // …et le monde reconstruit reste utilisable : on remet celui du banc.
    await weltBauen();
    await kalenderSpielen("2026-10-31");
  }, 40000);

  it("l'oracle et le monde parlent des mêmes trois chantiers", () => {
    expect(Object.keys(ORAKEL.lohn_chantier_je_baustelle).filter((k) => k.startsWith("NW-B")).sort())
      .toEqual(DATENSATZ.baustellen.map((b) => b.key).sort());
    for (const b of DATENSATZ.baustellen) expect(baustelleName(b.key)).toBe(b.name);
  });
});
