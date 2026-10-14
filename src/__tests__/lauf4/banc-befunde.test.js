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
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { istStorno } from "../../modules/ln/rechnung.js";
import { unterkunftRepository } from "../../modules/unterkunft/repository.js";
import { weltJ0, tagSpielen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { zustandSetzen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { torZeile } from "../../../scripts/v10/lauf4/banc/tore.mjs";
import { balayen } from "../../../scripts/v10/gardes/gate-sweep.mjs";

// ------------------------------------------------------------
//  LE REGISTRE DU JOUR, POUR LES PORTES QU'ON VIENT DE CORRIGER.
//
//  `torZeile` lit `src/diagnose/gate-sweep.json`, le fichier COMMITTÉ. Cet
//  artefact ne naît qu'À LA POSE, chez la coordinatrice : entre deux poses,
//  il décrit le code d'HIER. Pour un constat qu'on vient de corriger dans
//  l'app, la photo d'hier dirait encore l'ancien état — le banc serait vert
//  sur le défaut et rouge sur le correctif, exactement à l'envers. On
//  rebalaye donc le code du jour avec le MÊME moteur que
//  `src/__tests__/gate-sweep.test.js` (2,6 s mesurées), et `torZeile` reste
//  pour les constats que personne n'a touchés.
// ------------------------------------------------------------
const FRISCH = balayen();
const torFrisch = (porte) => FRISCH.find((t) => t.porte === porte);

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
afterAll(() => vi.useRealTimers());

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

  it("② MESURE : novembre clos, la porte de sortie REFUSE — le constat ① est corrigé", () => {
    // 14.10.2026, lot D3 — LE CONSTAT A ÉTÉ CORRIGÉ DANS L'APP, ce banc le
    // mesure donc à l'endroit. `freigeben` demande `monatSperrePruefen` sur
    // le mois où la fin arrive ET sur celui qu'elle quitte
    // (`src/modules/unterkunft/repository.js`, dans le corps de la porte) ;
    // le banc rouge qui l'a prouvé puis vérifié est
    // `src/__tests__/lauf4/befunde-01-auszug-monat-geschlossen.test.js`.
    // Rien n'a été remonté ni contourné ici : SEULE l'attente a suivi le
    // code, parce que la cause a changé.
    const k = kon(R.zeilen[0], "CLOSED MONTH");
    expect(k.verdict).toBe("PASS");
    expect(k.mesure.monat).toBe("2026-11");
    expect(k.mesure.ergebnis).toBe("refus");
    expect(k.mesure.motif).toMatch(/Monat 2026-11 ist geschlossen/);
    // Et le registre dit maintenant la même chose que l'exécution : son vert
    // cite un APPEL dans le corps de la porte, plus la DÉFINITION du verrou.
    const t = torFrisch("unterkunftRepository.freigeben");
    const reg = t.kontrollen["CLOSED MONTH"];
    expect(reg.stand).toBe("gruen");
    expect(reg.beleg).toMatch(/await monatSperrePruefen/);
    expect(reg.beleg).not.toMatch(/async function/);
    expect(reg.zeile).toBeGreaterThan(t.zeile);
  });

  it("③ TÉMOIN CONTRAIRE : le Rückweg de la même porte, lui, refuse le mois clos", () => {
    const k = kon(R.zeilen[1], "CLOSED MONTH");
    expect(k.verdict).toBe("PASS");
    expect(k.mesure.ergebnis).toBe("refus");
    expect(k.mesure.motif).toMatch(/Monat 2026-11 ist geschlossen/);
    // Le verrou existe, il agit, et il est demandé DANS le corps de la porte
    // voisine — comme désormais dans celui de la porte de sortie. Aucun
    // numéro de ligne n'est figé ici : la correction du constat ① en a
    // décalé plusieurs, et un banc qui épingle un numéro rougit au premier
    // commentaire ajouté au-dessus. Ce qui se mesure, c'est la RELATION.
    const v = torFrisch("unterkunftRepository.belegungWiederOeffnen");
    const reg = v.kontrollen["CLOSED MONTH"];
    expect(reg.zeile).toBeGreaterThan(v.zeile);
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

  it("③ TÉMOIN CONTRAIRE : la même porte refuse ce qu'elle SAIT juger, le mois clos", () => {
    const k = kon(R.zeilen[1], "CLOSED MONTH");
    expect(k.verdict).toBe("PASS");
    expect(k.mesure.ergebnis).toBe("refus");
    expect(k.mesure.motif).toMatch(/geschlossen|abgeschlossen/);
    // Le registre a raison sur ce contrôle, et sa preuve est un vrai appel.
    expect(torZeile("rechnungRepository.bestaetigen").kontrollen["CLOSED MONTH"].zeile).toBe(83);
  });
});
