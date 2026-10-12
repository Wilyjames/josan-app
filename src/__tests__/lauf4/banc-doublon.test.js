// ============================================================
//  LAUF 4 · DEUX ÉCRITURES QUI DOUBLENT AU SECOND CLIC (Wortlaut 540, §5).
//
//  L'instruction des 87 FAIL du 26.11 (12.10.2026) a trouvé DEUX portes que
//  le Gate Sweep déclare vertes sur DOUBLE CLICK et sur IDEMPOTENCE, et qui
//  doublent pourtant au second appel. Les mesures du Drehbuch les montrent 20
//  fois ; ce banc les montre UNE fois chacune, avec ce que le doublon COÛTE —
//  un chiffre, pas une crainte.
//
//  ① LE BÜROTAG PAYÉ DEUX FOIS. `bueroRepository.eintragen`
//  (src/modules/lohn/buero.js:227) frappe `id: rid()` à chaque appel et ne
//  relit RIEN : ni une clef d'appelant (la porte n'en prend pas), ni le
//  couple (homme, jour, heures) déjà saisi. Deux appels en vol — le pouce qui
//  glisse, le réseau qui revient — posent donc deux lignes payables pour la
//  même journée. Le Gate Sweep dit DOUBLE CLICK vert et IDEMPOTENCE vert.
//  La mesure va jusqu'à la PAIE : ce banc relit les heures de bureau du mois
//  par le lecteur du monde, et compte combien d'heures le second clic ajoute.
//
//  ② LA CLOCHE DE LA CONFIRMATION, SANS IDENTITÉ. `bestaetigungRepository.antwort`
//  (src/modules/bestaetigung/repository.js:315-317) envoie
//  `zuweisungStatusNotif` à CHAQUE appel, sans condition sur le statut déjà
//  posé ; et cet avis-là ne porte pas d'`id`
//  (src/modules/notifications/ereignisse.js:328-338), quand son voisin de
//  douze lignes plus bas, `schichtZuweisungNotif` (l.341-353), en frappe un
//  stable par `schichtZuweisungId`. L'ÉTAT, lui, ne double pas : la semaine
//  se réécrit à l'identique. C'est la cloche de l'Einsatzleitung qui prend
//  une seconde ligne, mot pour mot la même.
//
//  Ce banc ne corrige rien et n'attend rien d'autre que ce qui est : chaque
//  cas est VERT quand la mesure confirme le doublon, et il tombe le jour où
//  la maison le ferme — c'est alors qu'il faudra le relire.
//
//  À blanc : MEM, mode démo, horloge pilotée, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { bueroRepository } from "../../modules/lohn/buero.js";
import { zuweisungStatusNotif, schichtZuweisungNotif } from "../../modules/notifications/ereignisse.js";
import { weltJ0, tagSpielen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { zustandSetzen, zustandNehmen, neueMeldungen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { torZeile } from "../../../scripts/v10/lauf4/banc/tore.mjs";
import { bueroMonatJeMitarbeiter } from "../vt2609/welt/messung.js";
import { weltLesen } from "../../../scripts/v10/lauf4/banc/leser.mjs";
import { maVon } from "../vt2609/welt/welt.js";

const TAG = "2026-11-26";
const MONAT = "2026-11";
let J0 = null;

const geste = (x) => ({
  tag: TAG, uhr: `${TAG}T10:00`, quelle: "kontrolle", banc: { spielbar: true },
  ecran: { spielbar: true }, herkunft: "src/__tests__/lauf4/banc-doublon.test.js", ...x,
});
const kon = (z, name) => (z.kontrollen || []).find((k) => k.kontrolle === name);

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 10, 25, 6), toFake: ["Date"] });
  J0 = await weltJ0();
}, 300000);
afterAll(() => vi.useRealTimers());

// ------------------------------------------------------------
//  ① Le Bürotag payé deux fois
// ------------------------------------------------------------
describe("LAUF 4 · constat ① · deux saisies du même Bürotag font deux journées payables", () => {
  const MA = "m04";
  let avant = null; let apres = null; let lignes = null;

  beforeAll(async () => {
    await zustandSetzen(J0);
    const ma = maVon(MA);
    const saisie = { maId: ma.id, datum: TAG, von: "08:00", bis: "12:00",
      notiz: "VT2609 · constat du doublon", akteur: "VT2609 Lohn · Sabine Krug" };
    // Les heures de bureau du mois AVANT le geste, lues par le MÊME chemin que
    // l'écran de la Lohn : `bueroMonatJeMitarbeiter` sur le monde relu
    // (leser.mjs, `weltLesen`), jamais un total recompté ici.
    const heures = async () => bueroMonatJeMitarbeiter(await weltLesen(), MONAT)[ma.id]
      || { erfasst: 0, stunden: 0 };
    avant = await heures();
    // DEUX APPELS EN VOL, comme un double clic : rien d'autre ne change.
    await Promise.all([bueroRepository.eintragen(saisie), bueroRepository.eintragen(saisie)]);
    apres = await heures();
    lignes = (await bueroRepository.alle()).filter((e) => e.maId === ma.id && e.datum === TAG && !e.geloescht);
  }, 300000);

  it("① le registre du Gate Sweep déclare cette porte verte sur les deux contrôles", () => {
    const k = torZeile("bueroRepository.eintragen").kontrollen;
    expect(k["DOUBLE CLICK"].stand).toBe("gruen");
    expect(k.IDEMPOTENCE.stand).toBe("gruen");
  });

  it("② MESURE : deux appels en vol posent DEUX lignes, chacune son id", () => {
    expect(lignes).toHaveLength(2);
    expect(lignes[0].id).not.toBe(lignes[1].id);
    // Les deux lignes sont le même travail : même homme, même jour, mêmes heures.
    expect(lignes[0].stunden).toBe(lignes[1].stunden);
    expect(lignes[0].von).toBe(lignes[1].von);
    expect(lignes[0].bis).toBe(lignes[1].bis);
  });

  it("③ CE QUE LE DOUBLON COÛTE : le mois compte la matinée deux fois, et la paie suit", async () => {
    const uneFois = lignes[0].stunden;
    expect(uneFois).toBeGreaterThan(0);
    // 08:00-12:00 : la règle des pauses de la maison décide du net ; on ne
    // l'écrit pas ici, on la LIT sur la ligne que la porte a posée.
    // ① CE QUI EST SAISI double immédiatement.
    expect(apres.erfasst - avant.erfasst).toBeCloseTo(uneFois * 2, 2);
    // ② CE QUI EST PAYABLE ne compte que les lignes CONTRÔLÉES : au moment du
    // double clic il vaut encore zéro, et c'est la seule chose qui retient la
    // paie. Mais rien ne retient le contrôle : les DEUX lignes se laissent
    // contrôler, et la journée devient payable deux fois.
    expect(apres.stunden).toBe(0);
    for (const e of lignes) await bueroRepository.pruefen(e.id, "VT2609 Lohn · Sabine Krug");
    const m = bueroMonatJeMitarbeiter(await weltLesen(), MONAT)[maVon(MA).id];
    expect(m.stunden).toBeCloseTo(uneFois * 2, 2);
  }, 300000);
});

// ------------------------------------------------------------
//  ② La cloche de la confirmation, sans identité
// ------------------------------------------------------------
describe("LAUF 4 · constat ② · la confirmation rejouée sonne deux fois", () => {
  let z = null;

  beforeAll(async () => {
    await zustandSetzen(J0);
    const r = await tagSpielen({
      tag: TAG, schreiben: false, start: J0,
      gesten: [geste({
        id: `${TAG}|mitarbeiter|constat-cloche|m01`,
        akteur: { profil: "mitarbeiter", konto: "p-vt2609-m01" },
        tor: "bestaetigungRepository.antwort",
        eingabe: { baustelle: "B05", schicht: "13:00-19:00", antwort: "bestaetigt" },
        erwartet: { ergebnis: "ok" },
        kontrollen: ["DOUBLE CLICK", "IDEMPOTENCE"],
        deckt: ["tor:bestaetigungRepository.antwort", "kontrolle:DOUBLE CLICK"],
        text: "M01 confirme sa Schicht de B05, puis le même clic est rejoué",
      })],
    });
    z = r.zeilen[0];
  }, 300000);

  it("① l'avis de la RÉPONSE ne porte pas d'identité, celui de l'ASSIGNATION en porte une", () => {
    const antwort = zuweisungStatusNotif({ name: "Jonas Weber", status: "bestaetigt",
      baustelle: "VT2609-B05 Darmstadt", tag: "23.11-29.11.2026", ziel: { bi: 0, tag: 3 } });
    expect(antwort.id).toBeUndefined();
    const zuweisung = schichtZuweisungNotif("m01", "VT2609-B05 Darmstadt", { weekTag: "23.11-29.11.2026", block: 0, tag: 3 });
    expect(typeof zuweisung.id).toBe("string");
    expect(zuweisung.id.length).toBeGreaterThan(0);
  });

  it("② MESURE : le double clic et le rejeu ajoutent chacun un avis, et rien d'autre", () => {
    expect(z.ergebnis.erhalten).toBe("ok");
    for (const nom of ["DOUBLE CLICK", "IDEMPOTENCE"]) {
      const k = kon(z, nom);
      expect(k.verdict, nom).toBe("FAIL");
      // L'écart est sur la cloche SEULE : aucune clef d'état ne bouge.
      expect(k.mesure.abweichung, nom).toEqual(["<meldungen>"]);
      expect(k.motif, nom).toMatch(/avis/);
    }
    expect(z.verdict).toBe("FAIL");
  });

  it("③ l'avis en trop est mot pour mot le même, et il va à la même cloche", async () => {
    await zustandSetzen(J0);
    const vor = await zustandNehmen();
    const { bestaetigungRepository } = await import("../../modules/bestaetigung/repository.js");
    const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
    const ma = maVon("m01");
    setVerlaufAkteur({ name: ma.name, rolle: "mitarbeiter", drole: "mitarbeiter" });
    const args = { name: ma.name, maId: ma.id, status: "bestaetigt",
      baustelle: "VT2609-B05 Darmstadt", tag: "23.11-29.11.2026", ziel: { bi: 0, tag: 3 } };
    await bestaetigungRepository.antwort(args);
    await bestaetigungRepository.antwort(args);
    const neu = neueMeldungen(vor, await zustandNehmen());
    const avis = neu.filter((n) => n.typ === "zuweisung_status");
    expect(avis).toHaveLength(2);
    expect(avis[0].an).toBe(avis[1].an);
    expect(avis[0].titel).toBe(avis[1].titel);
    expect(avis[0].text).toBe(avis[1].text);
    expect(avis[0].id).not.toBe(avis[1].id);
  }, 300000);
});
