// ============================================================
//  05.09.2026 · S48 — « DER FAHRER VERLIERT AM MITTWOCH SEINEN SCHEIN »
//  Deux cellules du tableau d'impact, mesurées ROUGE à l'écran (voie 3) :
//
//    | Verwaltung    | Le permis de Braun porte sa nouvelle fin de validité
//    | `dokumente` → Braun | gültig bis 09.09.2026 |
//    | Fuhrpark (QR) | Refus de l'Übernahme par Braun, AVEC LA DATE
//    | Scan véhicule, message | « Führerschein abgelaufen seit 09.09.2026 » |
//
//  Signature d'échec nommée par le scénario : « le refus au QR ne porte pas
//  sa date ».
//
//  CE QUI A ÉTÉ MESURÉ À L'ÉCRAN, ET CE QUE LE MESUREUR EN A CONCLU. Le
//  mesureur a posé pour de bon le permis de Braun dans la FÜHRERSCHEIN-
//  DATENBANK (compteur serveur 0/109 → 1/109 : l'écriture est réelle), puis
//  a cherché « 12.03.2029 » dans la table. Introuvable. Il a rendu la cellule
//  « non concluante — défaut d'instrument » et l'a marquée à rejouer.
//
//  L'instrument avait raison ; c'était l'écran. La colonne « Gültig bis »
//  rendait `gueltigBis` BRUT — « 2029-03-12 » — et le sheet du QR rendait
//  « Führerschein abgelaufen (2026-09-09) ». Une date ISO n'est pas une date
//  pour un homme sur un parking à 05:20 : c'est exactement le tort que le S44
//  a corrigé pour le TÜV quatre-vingts lignes plus haut dans `logic.js`
//  (`tuevDatumLabel`, `tuevSperrGrund`). Le permis reçoit le même gabarit.
//
//  CE QUI N'EST PAS TOUCHÉ, et pourquoi :
//   · `fuehrerscheinSperre` garde ses deux motifs mot pour mot (n°332) : c'est
//     la SERRURE, elle est traduite en six langues, le dépôt s'y assoit.
//   · `fuehrerscheinSperrText` / `…FuerZeitraum` gardent leur date ISO : ce
//     sont les phrases que le DÉPÔT lève, et deux bancs verts de la nuit du
//     02.09 les citent tels quels (`agenten-axe-r12-a8` ⑥,
//     `agenten-r12-neue-periode` ②). Ce banc-ci les REPOINTE pour le prouver.
//   · aucune date n'est figée : chaque cas fabrique son échéance depuis
//     l'horloge du scénario.
//
//  ÉTAGE 3 — le mesureur a rendu ROUGE « mécanisme central non joué : la date
//  jugée est celle du TRAJET, pas celle de la saisie » (il ne pouvait pas
//  voyager au 10.09 depuis un écran du 05.09). La machine, elle, le joue :
//  c'est l'AUDIT G04 de `fahrgemeinschaft/logic.js`, et il tient.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  fuehrerscheinDatumLabel, fuehrerscheinSperrGrund, fuehrerscheinSperre,
  fuehrerscheinStatus, fuehrerscheinSperrText, FS_SEIT_WORT,
} from "../logic.js";
import { fahrbereitAm, fgAktualitaet } from "../../fahrgemeinschaft/logic.js";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";

const SHEET = readFileSync(new URL("../components/FahrzeugProtokollSheet.jsx", import.meta.url), "utf8");
const BEREICH = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");

// L'horloge du scénario : jeudi 10.09.2026, 05:20 — Braun devant le -412.
const PARKPLATZ = new Date("2026-09-10T05:20:00");
// Le permis de Braun tel que le courrier de mercredi l'a réduit.
const SCHEIN_BRAUN = { nummer: "P-KETTE-S48-FS-BRAUN", klasse: "B", gueltigBis: "2026-09-09" };

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1 — UNIT : le refus du permis porte sa date, et il la porte JUSTE.
// ════════════════════════════════════════════════════════════
describe("S48 · UNIT — « Führerschein abgelaufen seit <date> »", () => {
  it("① la date se lit comme on l'écrit en Allemagne, sans glisser d'un jour", () => {
    expect(fuehrerscheinDatumLabel("2026-09-09")).toBe("09.09.2026");
    // Celle que le mesureur a cherchée dans la table et n'a pas trouvée.
    expect(fuehrerscheinDatumLabel("2029-03-12")).toBe("12.03.2029");
    // Un horodatage complet ne se replie pas sur la veille (fuseau).
    expect(fuehrerscheinDatumLabel("2026-09-09T23:30:00Z")).toBe("09.09.2026");
    expect(fuehrerscheinDatumLabel(null)).toBe("");
  });

  it("② le 10.09 au matin, le refus NOMME le 09.09.2026 — la phrase du scénario", () => {
    const g = fuehrerscheinSperrGrund(SCHEIN_BRAUN, PARKPLATZ);
    expect(g, "le refus existe").not.toBeNull();
    expect(g.art).toBe("abgelaufen");
    expect(g.wort).toBe(FS_SEIT_WORT);
    expect(g.datum).toBe("09.09.2026");
    // Mot pour mot ce que le tableau d'impact exige à l'écran de scan.
    expect(`${g.wort} ${g.datum}`).toBe("Führerschein abgelaufen seit 09.09.2026");
    expect(g.hinweis, "et l'endroit où régulariser").toContain("Führerschein");
  });

  it("③ « fehlt » n'a pas de date, et on ne lui en invente pas", () => {
    const g = fuehrerscheinSperrGrund(null, PARKPLATZ);
    expect(g.art).toBe("fehlt");
    expect(g.datum, "aucune date fabriquée").toBe("");
    // Le mot retombe alors sur le motif nu du n°332, jamais sur « seit ».
    expect(g.wort).toBe("Kein Führerschein erfasst");
    expect(g.wort).not.toBe(FS_SEIT_WORT);
    // Une fiche sans numéro est une lacune de dossier, pas un document périmé.
    expect(fuehrerscheinSperrGrund({ gueltigBis: "2026-09-09" }, PARKPLATZ).art).toBe("fehlt");
  });

  it("④ un permis valable ne refuse rien — Dumitru prend le volant", () => {
    const dumitru = { nummer: "P-KETTE-S48-FS-DUMITRU", klasse: "B", gueltigBis: "2030-05-03" };
    expect(fuehrerscheinSperrGrund(dumitru, PARKPLATZ)).toBeNull();
    expect(fuehrerscheinStatus(dumitru, PARKPLATZ).fahrbereit).toBe(true);
  });

  it("⑤ bord ③ — la même fiche, deux horloges : mercredi il conduit, jeudi non", () => {
    // Le mercredi 09.09 à 11:43, quand Silke pose la date, Braun est ENCORE
    // au volant : le document meurt à la fin de son jour, pas à sa saisie.
    expect(fuehrerscheinSperrGrund(SCHEIN_BRAUN, new Date("2026-09-09T11:43:00"))).toBeNull();
    expect(fuehrerscheinSperrGrund(SCHEIN_BRAUN, new Date("2026-09-10T05:20:00")).datum).toBe("09.09.2026");
  });

  it("⑥ la SERRURE n'a pas bougé — et le DÉPÔT parle enfin comme l'écran", () => {
    const sp = fuehrerscheinSperre(fuehrerscheinStatus(SCHEIN_BRAUN, PARKPLATZ));
    expect(sp.grund).toBe("Führerschein abgelaufen");
    expect(sp.hinweis).toBe("Fahren ist nicht erlaubt — erst den neuen Führerschein eintragen.");
    // RESSERRÉ 05.09.2026 — DÉCISION DE LE PROPRIÉTAIRE n°26c-date (ENTSCHEIDUNGEN-26
    // §C). Le S48 avait corrigé l'ÉCRAN et laissé le DÉPÔT en ISO, en le disant
    // ici. le propriétaire a tranché l'autre moitié : les quatre portes du dépôt disent
    // « abgelaufen seit <JJ.MM.AAAA> ». Le S48 est donc entier, et le même
    // homme lit la même date sur les deux surfaces.
    const txt = fuehrerscheinSperrText(SCHEIN_BRAUN, "Kai Braun", PARKPLATZ);
    expect(txt).toContain("Führerschein abgelaufen seit 09.09.2026");
    expect(txt, "n°26c-date : plus aucune date machine dans un refus").not.toContain("2026-09-09");
    expect(txt.startsWith("Kai Braun · ")).toBe(true);
    // Les deux disent le même fait : jamais l'un sans l'autre.
    expect(!!fuehrerscheinSperrGrund(SCHEIN_BRAUN, PARKPLATZ)).toBe(!!txt);
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 2 — L'ÉCRAN : ce que le scan montre, ce que la table montre.
// ════════════════════════════════════════════════════════════
describe("S48 · ÉCRAN — le sheet du QR et la FÜHRERSCHEIN-DATENBANK", () => {
  it("⑦ le sheet du QR interroge le refus STRUCTURÉ, comme il le fait pour le TÜV", () => {
    expect(SHEET).toContain("fuehrerscheinSperrGrund");
    expect(SHEET, "et il l'interroge sur la FICHE de l'homme scanné")
      .toContain("fuehrerscheinSperrGrund(fsAkte)");
  });

  it("⑧ il montre le mot ET la date — le mot traduit, la date nue", () => {
    expect(SHEET, "le mot passe par tt()").toMatch(/tt\(sp \? \(g \? g\.wort : sp\.grund\) : fs\.label\)/);
    expect(SHEET, "la date ne passe PAS par tt()").toMatch(/\{g && g\.datum \? " " \+ g\.datum : ""\}/);
    expect(SHEET, "jamais tt() sur la date").not.toMatch(/tt\(g\.datum\)/);
    // L'ISO brut a disparu de cette ligne : c'était le tort mesuré.
    expect(SHEET).not.toMatch(/\(\$\{fsAkte\.gueltigBis\}\)/);
  });

  it("⑨ la colonne « Gültig bis » de la table ne rend plus l'ISO brut", () => {
    expect(BEREICH, "l'ancien rendu brut a disparu")
      .not.toMatch(/<td className="fns">\{f\?\.gueltigBis \|\| "—"\}<\/td>/);
    expect(BEREICH, "et la date passe par le formateur")
      .toContain("fuehrerscheinDatumLabel(f.gueltigBis)");
  });

  // DURCI le 05.09 au soir (S45, confirmation KONF2). Cette clause exigeait que
  // le toast APPELLE `fuehrerscheinDatumLabel(akte.gueltigBis)` — c'est-à-dire
  // qu'il recompose la date LUI-MÊME. Le mesureur KONF2 a lu ce que cette
  // recomposition produit : « Führerschein abgelaufen (30.06.2026) », alors que
  // la décision de le propriétaire n°26c fixe « abgelaufen SEIT 30.06.2026 » et que le
  // dépôt la dit depuis le matin. Une date lisible ne suffit donc pas : il faut
  // LA phrase décidée, et une seule source pour les deux refus que le même
  // homme lit sur le même écran. L'attente est plus forte, pas plus faible.
  it("⑩ le toast de refus de la Zuordnung dit la phrase DÉCIDÉE, à la source unique du dépôt", () => {
    expect(BEREICH, "le mot et la date viennent des pièces du dépôt, pas d'une recomposition")
      .toContain("fuehrerscheinSperrTeile(sp, akte)");
    expect(BEREICH, "le mot passe par tt()").toContain("tt(wort)");
    expect(BEREICH, "la date ne passe PAS par tt()").toContain('(datum ? " " + datum : "")');
    expect(BEREICH, "et la période refusée cite ses bornes lisibles")
      .toContain("fuehrerscheinDatumLabel(von)");
    // n°26c-date : la forme à parenthèses a quitté l'écran.
    expect(BEREICH).not.toMatch(/\(\$\{fuehrerscheinDatumLabel\(akte\.gueltigBis\)\}\)/);
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 3 — LA DATE JUGÉE EST CELLE DU TRAJET (rouge « non joué » du
//  mesureur : il ne pouvait pas voyager au 10.09 depuis un écran du 05.09).
// ════════════════════════════════════════════════════════════
describe("S48 · DATE JUGÉE — le mercredi reste valable, le jeudi non", () => {
  const fgDu = (datum) => ({ id: "P-FG-KW37-BAHNHOF", datum, status: "Bestätigt",
    baustelle: "P-S41-BAHNHOF-NORD", plaetze: 4,
    fahrer: { maId: "p-ma-braun", name: "Kai Braun" },
    mitfahrer: [{ maId: "p-ma-dumitru", name: "Ionuț Dumitru" }] });
  const scheine = { "p-ma-braun": SCHEIN_BRAUN };
  // Cellule « Wochenplan · inchangé » du tableau d'impact : Braun garde ses
  // Schichten — il travaille, il ne conduit pas. Sans ce plan, `fgAktualitaet`
  // crierait « nicht mehr eingeplant » et masquerait ce qu'on mesure ici.
  const PLAN = [
    { name: "Kai Braun", baustelle: "P-S41-BAHNHOF-NORD", status: "" },
    { name: "Ionuț Dumitru", baustelle: "P-S41-BAHNHOF-NORD", status: "" },
  ];
  const pruefen = (datum, fs = scheine, fg = null) =>
    fgAktualitaet(fg || fgDu(datum), { eintraege: PLAN, fuehrerscheine: fs });

  it("⑪ le trajet du 09.09, déjà roulé, ne devient PAS invalide rétroactivement", () => {
    // Signature d'échec nommée par le scénario, en toutes lettres.
    expect(fahrbereitAm(SCHEIN_BRAUN, "2026-09-09").fahrbereit).toBe(true);
    expect(pruefen("2026-09-09")).toEqual([]);
  });

  it("⑫ le trajet du 10.09 tombe, et le motif nomme l'homme et le jour", () => {
    expect(fahrbereitAm(SCHEIN_BRAUN, "2026-09-10").fahrbereit).toBe(false);
    const probleme = pruefen("2026-09-10");
    expect(probleme.length).toBe(1);
    expect(probleme[0].typ).toBe("fahrer_ausgefallen");
    expect(probleme[0].text).toContain("Kai Braun");
    expect(probleme[0].text, "le jour JUGÉ, pas le jour de la saisie").toContain("2026-09-10");
    expect(probleme[0].text).toContain("darf nicht fahren");
  });

  it("⑬ la date de SAISIE n'entre nulle part : mercredi 11:40 juge déjà jeudi", () => {
    // Le courrier arrive le 09.09 à 11:40 ; ce qui décide, c'est `fg.datum`.
    expect(pruefen("2026-09-09").length).toBe(0);
    expect(pruefen("2026-09-10").length).toBe(1);
  });

  it("⑭ conducteur remplacé par Dumitru : le jeudi redevient propre", () => {
    const fg = { ...fgDu("2026-09-10"),
      fahrer: { maId: "p-ma-dumitru", name: "Ionuț Dumitru" },
      mitfahrer: [{ maId: "p-ma-braun", name: "Kai Braun" }] };
    const avec = { ...scheine, "p-ma-dumitru": { nummer: "P-KETTE-S48-FS-DUMITRU", klasse: "B", gueltigBis: "2030-05-03" } };
    expect(pruefen("2026-09-10", avec, fg), "Kai fährt mit, Ionuț fährt").toEqual([]);
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 4 — KETTE : le VRAI dépôt, de la saisie de Silke au parking.
// ════════════════════════════════════════════════════════════
describe("S48 · KETTE — du courrier de mercredi au refus de jeudi", () => {
  it("⑮ le dépôt garde la date, et le parking la nomme en allemand", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen("p-ma-braun", SCHEIN_BRAUN);
    const S = await fuhrparkRepository.uebersicht();
    const akte = (S.fuehrerscheine || {})["p-ma-braun"];
    expect(akte.gueltigBis, "la fiche dort en ISO — c'est sa forme juste").toBe("2026-09-09");
    // …et l'écran, lui, la LIT.
    expect(fuehrerscheinDatumLabel(akte.gueltigBis)).toBe("09.09.2026");
    const g = fuehrerscheinSperrGrund(akte, PARKPLATZ);
    expect(`${g.wort} ${g.datum}`).toBe("Führerschein abgelaufen seit 09.09.2026");
  });

  it("⑯ bord ② — la même date posée deux fois : une seule fiche, un seul refus", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen("p-ma-braun", SCHEIN_BRAUN);
    await fuhrparkRepository.fuehrerscheinSetzen("p-ma-braun", SCHEIN_BRAUN);
    const S = await fuhrparkRepository.uebersicht();
    expect(Object.keys(S.fuehrerscheine || {}).filter((k) => k === "p-ma-braun").length).toBe(1);
    expect(S.fuehrerscheine["p-ma-braun"].gueltigBis).toBe("2026-09-09");
  });

  it("⑰ la restauration au 12.03.2029 se relit en allemand — le sol est rendu", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen("p-ma-braun", SCHEIN_BRAUN);
    await fuhrparkRepository.fuehrerscheinSetzen("p-ma-braun", { ...SCHEIN_BRAUN, gueltigBis: "2029-03-12" });
    const S = await fuhrparkRepository.uebersicht();
    const akte = (S.fuehrerscheine || {})["p-ma-braun"];
    // La lecture que le mesureur cherchait et que l'écran lui refusait.
    expect(fuehrerscheinDatumLabel(akte.gueltigBis)).toBe("12.03.2029");
    expect(fuehrerscheinSperrGrund(akte, PARKPLATZ), "et plus rien ne refuse").toBeNull();
  });
});
