// ============================================================
//  LAUF 4 · DEUX CONSTATS QUE SEULE L'EXÉCUTION TRANCHE (Wortlaut 540, §5).
//
//  Le lot K6 a LU le code et posé deux questions qu'une lecture ne peut pas
//  fermer. Ce banc les joue par le joueur du banc, et sa mesure est le
//  verdict. Il ne corrige rien : un geste dont l'attente n'est pas tenue
//  reste ROUGE ici, et c'est la preuve qui part dans BEFUNDE.jsonl.
//
//  ① L'AUSZUG ET LE MOIS CLOS. `unterkunftRepository.freigeben`
//  (src/modules/unterkunft/repository.js:529) n'appelle pas le verrou du mois
//  `monatSperrePruefen` (défini l. 56), que ses sept voisines appellent. Le
//  Gate Sweep lui donne pourtant CLOSED MONTH vert, et sa preuve est la
//  LIGNE 56 : la définition du verrou, pas un appel. L'essai du §5 clôt
//  novembre et rejoue la porte avec une date de novembre.
//
//  ② LA RECHNUNG STORNÉE. `rechnungRepository.bestaetigen`
//  (src/modules/ln/rechnungRepository.js:102) ne reçoit que `key`, `nr` et
//  `betrag` : elle ne lit jamais le registre du Rechnungsausgang, où vit le
//  statut « storniert ». Le module SAIT le reconnaître (`istStorno`,
//  src/modules/ln/rechnung.js:31, et le conflit `storno_konflikt`, l. 57),
//  mais dans ses fonctions pures, celles de l'écran. L'essai rattache une
//  pièce stornée par la porte.
//
//  À blanc : MEM, mode démo, horloge pilotée, aucun réseau, aucune base.
// ============================================================
import { tzZurueck } from "./_tz-berlin.js";   // rouge-t3 (13.12) : EN PREMIER, comme banc-spielen (Z1-HF4) et banc-last (d445754095) — le joueur exige Europe/Berlin (spieler.mjs zeitzonePruefen) ; sous TZ=UTC le banc tombait sur ce refus
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { istStorno } from "../../modules/ln/rechnung.js";
import { unterkunftRepository } from "../../modules/unterkunft/repository.js";
import { weltJ0, tagSpielen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { zustandSetzen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { torZeile } from "../../../scripts/v10/lauf4/banc/tore.mjs";

const TAG = "2026-11-26";
const RECHNREG = "state:rechnreg";
let J0 = null;

/** Un geste de contrôle, dans la forme du Drehbuch ; les arguments sont explicites. */
const geste = (x) => ({
  tag: TAG, uhr: `${TAG}T10:00`, quelle: "kontrolle", banc: { spielbar: true },
  ecran: { spielbar: true }, herkunft: "src/__tests__/lauf4/banc-befunde.test.js (constats de K6)", ...x,
});
const kon = (z, name) => (z.kontrollen || []).find((k) => k.kontrolle === name);

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 10, 25, 6), toFake: ["Date"] });
  J0 = await weltJ0();
}, 300000);
afterAll(() => { vi.useRealTimers(); tzZurueck(); });   // rouge-t3 (13.12) : le fuseau d’avant le banc

// ------------------------------------------------------------
//  ① L'Auszug et le mois clos
// ------------------------------------------------------------
describe("LAUF 4 · constat K6 ① · l'Auszug après la clôture du mois", () => {
  let R = null; let lit = null;

  beforeAll(async () => {
    await zustandSetzen(J0);
    // Le monde du J0 porte les habitants des quatre logements (welt.js:252-260).
    const haeuser = await unterkunftRepository.liste();
    const u = haeuser.find((h) => (h.belegungen || []).length);
    lit = { uid: u.id, haus: u.name, b: u.belegungen[0] };
    const UNTERKUNFT = { profil: "unterkunft", konto: "p-vt2609-unterkunft" };
    R = await tagSpielen({
      tag: TAG, start: J0, schreiben: false, aus: null, gesten: [
        geste({
          id: `${TAG}|unterkunft|auszug-mois-clos|${lit.b.maId || "x"}`,
          akteur: UNTERKUNFT, tor: "unterkunftRepository.freigeben",
          // freigeben(id, belegungId, bis, akteur) : des arguments positionnels.
          eingabe: { aufruf: [lit.uid, lit.b.id, "2026-11-30", "{{akteur.name}}"] },
          erwartet: { ergebnis: "ok" },
          kontrollen: ["GOOD ACTOR", "CLOSED MONTH", "AUDIT"],
          kontrollParameter: { "CLOSED MONTH": { monat: "2026-11" } },
          deckt: ["tor:unterkunftRepository.freigeben", "kontrolle:CLOSED MONTH"],
          text: `Auszug de ${lit.b.name || lit.b.maId} du logement ${lit.haus}, au 30.11`,
        }),
        geste({
          id: `${TAG}|unterkunft|auszug-zuruecknehmen|${lit.b.maId || "x"}`,
          akteur: UNTERKUNFT, tor: "unterkunftRepository.belegungWiederOeffnen",
          // belegungWiederOeffnen(id, belegungId, grund, akteur) : le Rückweg de la précédente.
          eingabe: { aufruf: [lit.uid, lit.b.id, "LAUF 4 · constat K6 ①", "{{akteur.name}}"] },
          erwartet: { ergebnis: "ok" },
          kontrollen: ["GOOD ACTOR", "CLOSED MONTH"],
          kontrollParameter: { "CLOSED MONTH": { monat: "2026-11" } },
          deckt: ["tor:unterkunftRepository.belegungWiederOeffnen", "kontrolle:CLOSED MONTH"],
          nach: [`${TAG}|unterkunft|auszug-mois-clos|${lit.b.maId || "x"}`],
          text: "L'Unterkunft reprend l'Auszug : le séjour redevient ouvert",
        }),
      ],
    });
  }, 300000);

  it("① les deux gestes sont conformes au schéma, et la porte accepte l'Auszug du mois ouvert", () => {
    for (const g of R.zeilen) expect(g.motif, g.id).toBeTruthy();
    expect(R.zeilen.map((z) => z.ergebnis.erhalten)).toEqual(["ok", "ok"]);
    expect(kon(R.zeilen[0], "GOOD ACTOR").verdict).toBe("PASS");
  });

  it("② MESURE : novembre clos, la porte de sortie REFUSE la date de novembre — le constat est mort par réparation", () => {
    // 18.10.2026 · train 4, ordre de Proprietaire (« répare les 5 verrous du mois
    // troués ») : `freigeben` garde désormais le mois de la nouvelle fin ET
    // celui de l'ancienne. Ce banc bascule de constat du trou en témoin du
    // verrou ; befunde-01 porte les clauses détaillées.
    const k = kon(R.zeilen[0], "CLOSED MONTH");
    expect(k.verdict).toBe("PASS");
    expect(k.mesure.ergebnis).toBe("refus");
    expect(k.mesure.motif).toMatch(/Monat 2026-11 ist geschlossen/);
    // Et le registre le prouve sur l'APPEL dans le corps, plus sur la définition.
    const reg = torZeile("unterkunftRepository.freigeben").kontrollen["CLOSED MONTH"];
    expect(reg.stand).toBe("gruen");
    expect(reg.zeile).toBeGreaterThan(torZeile("unterkunftRepository.freigeben").zeile);
    expect(reg.beleg).toMatch(/await monatSperrePruefen/);
  });

  it("③ TÉMOIN : le Rückweg de la même porte refuse aussi le mois clos, comme avant", () => {
    const k = kon(R.zeilen[1], "CLOSED MONTH");
    expect(k.verdict).toBe("PASS");
    expect(k.mesure.ergebnis).toBe("refus");
    expect(k.mesure.motif).toMatch(/Monat 2026-11 ist geschlossen/);
    // Le verrou agit des deux côtés désormais. Les positions se dérivent du
    // registre, jamais d'un littéral — un numéro cité appartient à une branche.
    const tw = torZeile("unterkunftRepository.belegungWiederOeffnen");
    const reg = tw.kontrollen["CLOSED MONTH"];
    expect(reg.zeile).toBeGreaterThan(tw.zeile);
    expect(reg.beleg).toMatch(/await monatSperrePruefen/);
  });
});

// ------------------------------------------------------------
//  ② La Rechnung stornée
// ------------------------------------------------------------
describe("LAUF 4 · constat K6 ② · le rattachement d'une facture stornée", () => {
  let R = null; let nr = null;

  beforeAll(async () => {
    // Le registre du Rechnungsausgang du monde, avec UNE pièce passée au
    // storno : c'est l'état que le scénario du 07.12 décrit, et il se pose
    // dans la copie du monde de l'essai, jamais dans le monde semé.
    const reg = J0.mem[RECHNREG];
    nr = reg.rows[0].nr;
    const welt = { ...J0, mem: { ...J0.mem,
      [RECHNREG]: { ...reg, rows: reg.rows.map((r, i) => (i === 0 ? { ...r, status: "storniert" } : r)) } } };
    const LNB = { profil: "lnb", konto: "p-vt2609-lnb" };
    const aufruf = (zrVon) => [{ key: "23.11-29.11.26_0_3", nr, betrag: 1000,
      akteur: "{{akteur.name}}", baustelle: "VT2609-B01 Frankfurt", manuell: true, zrVon, zrBis: zrVon }];
    R = await tagSpielen({
      tag: TAG, start: welt, schreiben: false, aus: null, gesten: [
        geste({
          id: `${TAG}|lnb|rechnung-storniert|${nr}`,
          akteur: LNB, tor: "rechnungRepository.bestaetigen",
          eingabe: { aufruf: aufruf(null) },
          // Ce que le scénario attend d'une pièce stornée : un refus motivé.
          erwartet: { ergebnis: "refus", motif: "/storn/" },
          kontrollen: ["AUDIT"],
          deckt: ["tor:rechnungRepository.bestaetigen", "kontrolle:WRONG ACTOR"],
          text: `Le LNB rattache la facture ${nr}, passée au storno`,
        }),
        geste({
          id: `${TAG}|lnb|rechnung-monat-clos|${nr}`,
          akteur: LNB, tor: "rechnungRepository.bestaetigen",
          // Un AUTRE Kasten que le geste 1 : depuis n465, la question de la
          // repetition passe devant le verrou, et un rejeu A L'IDENTIQUE d'une
          // attribution deja ecrite rend l'existant sans erreur. Le temoin du
          // verrou doit donc ECRIRE pour etre juge : une cellule encore libre.
          eingabe: { aufruf: [{ key: "23.11-29.11.26_0_4", nr, betrag: 1000,
            akteur: "{{akteur.name}}", baustelle: "VT2609-B01 Frankfurt", manuell: true, zrVon: "2026-11-15", zrBis: "2026-11-15" }] },
          erwartet: { ergebnis: "ok" },
          kontrollen: ["CLOSED MONTH"],
          kontrollParameter: { "CLOSED MONTH": { monat: "2026-11" } },
          deckt: ["tor:rechnungRepository.bestaetigen", "kontrolle:CLOSED MONTH"],
          text: `Le LNB rattache la facture ${nr} sur un Leistungszeitraum de novembre`,
        }),
      ],
    });
  }, 300000);

  it("① le registre du monde porte bien une pièce stornée, et l'app sait la reconnaître", () => {
    expect(nr).toBeTruthy();
    expect(istStorno({ status: "storniert" })).toBe(true);
    expect(istStorno({ status: "" })).toBe(false);
  });

  it("② MESURE : la porte accepte le rattachement d'une pièce stornée, sans un mot", () => {
    const z = R.zeilen[0];
    expect(z.ergebnis.erwartet).toBe("refus");
    expect(z.ergebnis.erhalten).toBe("ok");
    expect(z.verdict).toBe("FAIL");
    expect(z.motif).toMatch(/l'oracle attend « refus », le banc obtient « ok »/);
    // Elle écrit l'acte au journal comme un rattachement ordinaire, et aucune
    // trace de refus n'existe : l'exécuteur AUDIT se tait, puisque le geste
    // attendait un refus, et sa mesure dit ce qui a VRAIMENT été écrit.
    const audit = kon(z, "AUDIT");
    expect(audit.verdict).toBe("NICHT_SPIELBAR");
    expect(audit.mesure.eintraege.map((e) => e.aktion)).toEqual(["rechnung_manuell_zugeordnet"]);
    expect(audit.mesure.eintraege[0].aktion).not.toBe("zugriff_verweigert");
  });

  // 28.10.2026 · EXT-05b — TÉMOIN ADAPTÉ, daté. Inhaber-Entscheid du 28.10.2026
  // (Koordinator PR #6) : « Eine Rechnung darf auch einem abgeschlossenen
  // Lohnmonat zugeordnet werden, denn die Rechnung ändert keinen Lohn. Der
  // Vorgang wird im Verlauf vermerkt. » La porte ne refuse donc plus le mois
  // clos : elle ÉCRIT, et le Vermerk (`nach_abschluss`) est éprouvé dans
  // src/modules/ln/__tests__/ext05b-monatssperre-erlauben-und-verfolgen.test.js.
  // Le VERDICT de cette cellule dépend du code CLOSED MONTH que le registre du
  // Gate Sweep donne à la porte (fabriqué à la pose, chez la coordination) :
  // il n'est plus affirmé ici, pas plus que la ligne 85 qu'il cite (le verrou
  // qui y vivait n'existe plus). Avant : verdict PASS, ergebnis « refus »,
  // motif /geschlossen/, ligne 85.
  it("③ TÉMOIN : la même porte, le mois clos — elle écrit (Inhaber-Entscheid 28.10.2026)", () => {
    const k = kon(R.zeilen[1], "CLOSED MONTH");
    expect(k.mesure.ergebnis).toBe("ok");
    expect(k.mesure.motif || null).toBeNull();
    expect(k.mesure.geschrieben).toContain("state:rechnungzuordnung");
    expect(torZeile("rechnungRepository.bestaetigen").kontrollen["CLOSED MONTH"]).toBeTruthy();
  });
});
