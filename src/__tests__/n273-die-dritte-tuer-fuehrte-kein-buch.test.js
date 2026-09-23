// ============================================================
//  19.08 · DÉFAUT n°273 — LA TROISIÈME PORTE N'AVAIT PAS DE JOURNAL.
//
//  Wortlaut 155 (19.08), verbatim : « il ya un endroit dans le module
//  statistique ou on importe le rechnungsausgangstabelle excel pour tirer le
//  einahmen d un baustelle..on zuordnen donc un rechnungsnummer au
//  baustelle..cet endroit doit etre synchrone avec le zuordnung qui sefait au
//  baustellepostfach et dans le module leistungsnachweis ».
//
//  CE QUE LA MESURE À L'ÉCRAN A CORRIGÉ DU CONSTAT DE DÉPART. La ligne de
//  RETEST qui ouvrait ce travail affirmait que `geld.js` ne lisant jamais le
//  sidecar `state:rechnungzuordnung`, une affectation faite au Postfach ou au
//  LN « ne déplace AUCUN euro » dans la Statistique. C'est FAUX, et c'est le
//  jeu en production du 19.08 qui l'a dit : les trois portes écrivent le MÊME
//  `week.blocks[bi].rechnr`, et c'est LUI que `geld.js#rnOf` lit en règle ①.
//  RK-2026-3 posée à la Statistik → P-TEST17-STORNO passe de « noch ohne
//  Erlös » à 337,80 € ; « ✕ aufheben » au module LN → retour à 0,00 €. Les
//  deux sens marchent. L'argent EST synchrone.
//
//  CE QUI NE L'ÉTAIT PAS : LA TRACE. Le Postfach et le LN écrivent le sidecar
//  + un event_log ; la Statistik n'écrivait rien. Trois symptômes mesurés,
//  l'un après l'autre, sur le même chantier :
//    · Postfach : la facture s'affichait SANS provenance là où le même geste
//      fait au LN affiche « Administrator · 19.08.26 » ;
//    · LN : la ligne ZUGEORDNET perdait son « manuell · Administrator » ;
//    · Verlauf « wer hat was getan » : le geste N'EXISTAIT PAS — ni la pose,
//      ni le retrait, alors qu'il déplace des centaines d'euros. Le journal
//      restait figé à 15 entrées pendant que 337,80 € entraient et sortaient.
//
//  ET LE MENSONGE QUI EN DÉCOULE. Le sidecar est indexé par KASTEN, pas par
//  numéro. Une trace que personne ne nettoie se recolle donc à la facture
//  suivante : mesuré à l'écran, « 🧾 RK-2026-2 … · Administrator · 19.08.26 »
//  alors qu'Administrator n'avait jamais touché RK-2026-2 — c'était la trace
//  de RK-2026-3, retirée trois minutes plus tôt.
//
//  Famille (ii) — une valeur que personne n'écrit, et une autre que personne
//  ne lit. Et la même structure que le n°93, un cran plus loin : « deux portes
//  pour le même acte, une seule referme la boucle ». Le n°93 avait rendu le
//  drapeau RE ; il restait le journal.
//
//  Les valeurs attendues ci-dessous viennent du Wortlaut et de la MESURE en
//  production (337,80 € · 2 035,55 €), jamais du code corrigé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { buildGeld } from "../lib/geld.js";
import { emptyBlock } from "../lib/woche.js";
import { mitStandardStammdaten } from "../lib/stammdaten.js";
import { herkunftFuerRechnung } from "../lib/herkunft.js";
import { rechnungRepository } from "../modules/ln/rechnungRepository.js";
import { rechnungAbgleich } from "../modules/ln/rechnung.js";

const TAG = "17.08-23.08.26";
const BAUSTELLE = "P-TEST17-STORNO";
const KASTEN = `${TAG}|0`;          // la clé du sidecar : wtag|bi
const AKTEUR = "Administrator";

// Le registre tel qu'il est en production : la colonne « Baustelle » de la
// facture ne nomme PAS notre chantier. Seule l'affectation humaine peut donc
// faire le lien — c'est exactement ce que le Wortlaut veut faire primer.
const REGISTER = { stand: "19.08.26", rows: [
  { nr: "RK-2026-3", anr: "", baustelle: "Mainz-Bischofsheim", kunde: "DB Infra Go",
    eingNetto: 337.80, brutto: 414.42, offen: 0, status: "bez.", von: null, bis: null },
  { nr: "RK-2026-2", anr: "", baustelle: "Sontra", kunde: "DB Fahrwegdienste",
    eingNetto: 2035.55, brutto: 2497.22, offen: 0, status: "bez.", von: null, bis: null },
] };

/** Une semaine vivante : jeudi 20.08, une personne, 07:00–15:00 sur le chantier. */
function daten(rechnr = "") {
  const b = emptyBlock();
  b.titles[3] = BAUSTELLE;
  b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", kunde: "DB Infra Go" };
  if (rechnr) b.rechnr = rechnr;
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
  return {
    stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }),
    weeks: [{ tag: TAG, monday: new Date(2026, 7, 17).toISOString(), blocks: [b] }],
  };
}

const erloesGesamt = (rechnr) => {
  const G = buildGeld(daten(rechnr), {}, { rechnreg: REGISTER });
  return Math.round(Object.values(G.erloes).reduce((s, v) => s + v, 0) * 100) / 100;
};
const woche = (rechnr) => daten(rechnr).weeks[0];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ============================================================
//  UNIT — la règle propre : une provenance ne vaut que pour SA facture
//  (`lib/herkunft.js#herkunftFuerRechnung`, surface exportée).
// ============================================================
describe("n°273 · UNIT — la provenance ne parle que de sa facture", () => {
  const rec = { nr: "RK-2026-3", bestaetigt: true, manuell: true,
    von: AKTEUR, ts: "2026-08-19T09:02:25.000Z" };

  it("① sans trace, rien à dire — et surtout rien à inventer", () => {
    expect(herkunftFuerRechnung(null, "RK-2026-3")).toEqual({ text: "", fremd: "" });
    expect(herkunftFuerRechnung(undefined, "RK-2026-3")).toEqual({ text: "", fremd: "" });
  });

  it("② même numéro → la provenance s'affiche, avec qui et quand", () => {
    const h = herkunftFuerRechnung(rec, "RK-2026-3");
    expect(h.fremd).toBe("");
    expect(h.text).toContain(AKTEUR);
    expect(h.text).toContain("19.08.26");
  });

  it("③ AUTRE numéro → la trace ne se recolle plus : elle se NOMME", () => {
    // Le cas mesuré à l'écran : le Kasten porte RK-2026-2, le sidecar parle
    // encore de RK-2026-3. Avant le n°273, l'écran affichait « Administrator ·
    // 19.08.26 » à côté de RK-2026-2 — un auteur pour un acte qu'il n'a pas fait.
    const h = herkunftFuerRechnung(rec, "RK-2026-2");
    expect(h.text, "aucun auteur ne se voit attribuer une facture qu'il n'a pas touchée").toBe("");
    expect(h.fremd, "Wortlaut 155 : l'écart est VISIBLE, jamais résolu en silence").toBe("RK-2026-3");
  });

  it("④ trace ancienne sans numéro → on ne l'accuse pas de diverger", () => {
    const h = herkunftFuerRechnung({ von: AKTEUR, ts: "2026-07-24T10:00:00.000Z" }, "RK-2026-3");
    expect(h.fremd).toBe("");
    expect(h.text).toContain(AKTEUR);
  });

  it("⑤ des espaces autour du numéro ne fabriquent pas un faux écart", () => {
    expect(herkunftFuerRechnung({ ...rec, nr: " RK-2026-3 " }, "RK-2026-3").fremd).toBe("");
    expect(herkunftFuerRechnung(rec, " RK-2026-3 ").fremd).toBe("");
  });

  it("⑥ un Kasten sans facture affichée n'accuse personne", () => {
    expect(herkunftFuerRechnung(rec, "").fremd).toBe("");
  });
});

// ============================================================
//  KETTE — les vrais voisins, dans les DEUX directions.
//    amont → module : la porte Statistik pose `blocks[bi].rechnr`, et
//                     `lib/geld.js` en fait de l'argent ;
//    module → aval  : la trace écrite par cette même porte remonte par
//                     `modules/ln/rechnungRepository` jusqu'à ce que l'écran
//                     du Baustellen-Postfach (`lib/herkunft.js`) affiche.
// ============================================================
describe("n°273 · KETTE — l'argent ET la trace passent la frontière", () => {
  it("⑦ amont → aval : le numéro au Kasten fait entrer 337,80 € (lib/geld.js)", () => {
    // La facture ne nomme pas ce chantier : sans affectation humaine, rien.
    expect(erloesGesamt(""), "aucune affectation → aucun euro").toBe(0);
    expect(erloesGesamt("RK-2026-3"), "mesuré à l'écran le 19.08").toBe(337.80);
    expect(erloesGesamt("RK-2026-2"), "l'autre facture, l'autre montant").toBe(2035.55);
  });

  it("⑧ le retrait rend l'argent — la porte marche dans les deux sens", () => {
    expect(erloesGesamt("RK-2026-3")).toBe(337.80);
    expect(erloesGesamt(""), "retirer le numéro remet le chantier à zéro").toBe(0);
    const G = buildGeld(daten(""), {}, { rechnreg: REGISTER });
    expect(G.unmatched.map((u) => u.nr), "et la facture redevient visible comme non rattachée")
      .toEqual(expect.arrayContaining(["RK-2026-3", "RK-2026-2"]));
  });

  it("⑨ module → aval : ce que la porte Statistik écrit, l'écran du Postfach le lit", async () => {
    // La porte Statistik écrit désormais EXACTEMENT le même enregistrement que
    // le LN et le Postfach, sur la même clé `wtag|bi`.
    await rechnungRepository.bestaetigen({ key: KASTEN, nr: "RK-2026-3", betrag: 337.80,
      akteur: AKTEUR, baustelle: BAUSTELLE, manuell: true });
    const rec = (await rechnungRepository.list())[KASTEN];
    expect(rec, "le sidecar porte la trace").toBeTruthy();
    expect(rec.bestaetigt).toBe(true);
    expect(rec.manuell, "une affectation humaine, pas une déduction de l'import").toBe(true);
    expect(rec.nr).toBe("RK-2026-3");
    // …et c'est cette trace-là que l'écran du Postfach met en mots.
    expect(herkunftFuerRechnung(rec, "RK-2026-3").text).toContain(AKTEUR);
  });

  it("⑩ le retrait par la porte Statistik efface la trace — plus d'orphelin", async () => {
    await rechnungRepository.bestaetigen({ key: KASTEN, nr: "RK-2026-3", betrag: 337.80,
      akteur: AKTEUR, baustelle: BAUSTELLE, manuell: true });
    await rechnungRepository.aufheben({ key: KASTEN, akteur: AKTEUR, baustelle: BAUSTELLE, grund: "Zuordnung war falsch" });
    expect((await rechnungRepository.list())[KASTEN],
      "sans ce nettoyage, la trace se recolle à la facture suivante").toBeUndefined();
  });

  it("⑪ module → aval : le LN voit la même affectation, avec le même montant", async () => {
    await rechnungRepository.bestaetigen({ key: KASTEN, nr: "RK-2026-3", betrag: 337.80,
      akteur: AKTEUR, baustelle: BAUSTELLE, manuell: true });
    const zuordnung = await rechnungRepository.list();
    const [box] = rechnungAbgleich(woche("RK-2026-3"), REGISTER, zuordnung).eintraege;
    expect(box.title).toBe(BAUSTELLE);
    expect(box.klasse, "le LN annonce « zugeordnet »").toBe("zugeordnet");
    expect(box.rechnr).toBe("RK-2026-3");
    expect(box.bestaetigt, "et il sait qui l'a décidé").toBe(true);
    // SINGLE_SOURCE : le montant du LN et celui de la Statistik sont le même euro.
    expect(box.betrag).toBe(337.80);
    expect(box.betrag).toBe(erloesGesamt("RK-2026-3"));
  });

  it("⑫ l'écart entre les deux autorités se VOIT au lieu de se taire", async () => {
    // Le sidecar parle de RK-2026-3, le Kasten porte RK-2026-2 : c'est
    // exactement l'état laissé par l'ancienne porte muette.
    await rechnungRepository.bestaetigen({ key: KASTEN, nr: "RK-2026-3", betrag: 337.80,
      akteur: AKTEUR, baustelle: BAUSTELLE, manuell: true });
    const rec = (await rechnungRepository.list())[KASTEN];
    const [box] = rechnungAbgleich(woche("RK-2026-2"), REGISTER, zuordnungMit(rec)).eintraege;
    expect(box.rechnr, "le Kasten fait foi pour l'argent").toBe("RK-2026-2");
    expect(erloesGesamt("RK-2026-2"), "et l'argent suit le Kasten").toBe(2035.55);
    const h = herkunftFuerRechnung(rec, box.rechnr);
    expect(h.text, "mais personne ne signe l'acte d'un autre").toBe("");
    expect(h.fremd, "l'écran nomme la facture dont la trace parle").toBe("RK-2026-3");
  });
});

function zuordnungMit(rec) { return { [KASTEN]: rec }; }
