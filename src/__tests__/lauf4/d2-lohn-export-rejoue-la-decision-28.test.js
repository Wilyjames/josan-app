// ============================================================
//  LAUF 4 · LOT D2 · `lohnExportRepository.hinterlegen` — IDEMPOTENCE
//  PASS → FAIL : CE N'EST PAS UN DÉFAUT, C'EST LA DÉCISION 28
//
//  K12 a relevé un rouge neuf : « le geste rejoué change le monde :
//  state:lohnexporte.items ». Le module `dateien` est à D2 (§3), donc la
//  porte est à moi. Instruite ici par les six espèces de fausse accusation,
//  et JOUÉE plutôt que relue.
//
//  ① LA CITATION EST BIEN LA PORTE, pas une façade. `hinterlegen` est le
//     corps, `lohnexport.js:344` — la ligne que la campagne cite. Le
//     `lohnExportRepository` qui l'expose est le SÉRIALISEUR de la maison
//     (`seriellesRepository`, avec `torWache("lohn_export")`), pas une
//     délégation d'une ligne vers un autre fichier.
//  ② L'IDENTITÉ N'EST PAS DÉRIVÉE D'UN COMPTE. C'est la forme que D1 a
//     fermée trois fois ce soir (`-E01` / `-E02` dérivés du nombre de
//     pièces) ; ici `uid()` est `crypto.randomUUID()`. Deux dépôts rendent
//     deux identifiants aléatoires, et aucun ne porte de rang. La famille de
//     D1 ne s'applique pas.
//  ③ ET LE REJEU N'EMPILE PAS : il REMPLACE, et il le dit. Joué : deux
//     dépôts identiques laissent exactement UNE pièce `aktuell`, la première
//     passe `archiviert` en portant `ersetztAm` et `ersetztDurch` =
//     l'identifiant de la neuve, et la neuve porte `ersetzt` = celui de
//     l'ancienne. Rien n'est détruit, et chaque pièce sait par quoi elle a
//     été remplacée.
//  ④ LA MAISON A DÉJÀ TRANCHÉ CE CAS, ET PAR SON NUMÉRO. Décision 28 :
//     « chaque export refait remplace le précédent (“Ersetzt die Datei
//     vom …”) et l'ancien reste au centre, `archiviert`, jamais détruit ».
//     Mieux : la maison a RENCONTRÉ exactement cette situation à l'écran —
//     vingt-huit versions archivées du même fichier comptées « 3 Dubletten »
//     au Datencenter — et elle a corrigé LE DÉTECTEUR, pas le dépôt, en
//     posant qu'« une pièce archivée est, par définition, remplacée par une
//     autre : elle n'est pas un doublon de celle qui la remplace ». Le banc
//     voisin qui tient cette décision construit sa preuve avec « un
//     `aktuell`, DEUX `archiviert` du même fichier, même jour ».
//  ⑤ DONC LE CORRECTIF QUI SEMBLAIT ÉVIDENT EST CELUI QU'IL NE FAUT PAS
//     POSER. La pièce porte une `pruefsumme` : une garde « même clef, même
//     empreinte → inchangé » serait techniquement possible, et c'est
//     précisément ce que la décision 28 refuse. Elle rendrait IMPOSSIBLE la
//     situation que le banc voisin construit comme normale. Poser cette
//     garde, ce serait contredire une décision numérotée de la maison sur ma
//     seule lecture d'un rouge d'instrument.
//
//  ET LE ROUGE VIENT DE L'INSTRUMENT QUI S'ÉVEILLE, pas de l'app : la porte
//  n'a pas changé d'une ligne depuis AVANT la campagne. Sur les trois rejeux
//  précédents, ce geste portait `AUDIT = NICHT_SPIELBAR` et son IDEMPOTENCE
//  était PASS — un PASS qui ne mesurait RIEN, puisque le geste n'était pas
//  joué. Le rejeu de K2 le joue enfin : `AUDIT` passe à PASS, le dépôt écrit
//  vraiment, et l'IDEMPOTENCE voit le monde changer. Un PASS né de
//  « rien n'a été mesuré » qui devient FAIL quand la chose est enfin mesurée
//  n'est pas une régression — c'est la même famille que la leçon du compte
//  global : UN TOTAL NE PROUVE PAS SA POPULATION, et ici la population a
//  changé sous le delta.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const lire = (rel) =>
  readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { lohnExportRepository, lohnExportEintrag, exportSchluessel, LOHNEXPORT_KEY } =
  await import("../../modules/dateien/lohnexport.js");

const SRC = lire("../../modules/dateien/lohnexport.js");
const L = SRC.split("\n");
const BANC_28 = lire("../../modules/datencenter/__tests__/agenten-fix-datencenter-archivierte-exporte-keine-dubletten.test.js");

const REF = { modul: "lohn", monat: "2026-11", datei: "DATEV_Lohn_monat_2026-11.csv" };
const INHALT = "Konto;Betrag\n1200;4711,00\n";
const items = async () => ((await S.sGet(LOHNEXPORT_KEY, { items: [] })) || {}).items || [];

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("① la citation est la porte, pas une façade", () => {
  it("`:344` est le corps de `hinterlegen`", () => {
    expect(L[343], "lohnexport.js:344").toContain("async hinterlegen(eintrag, {");
  });

  it("et ce qui l'expose est le sérialiseur de la maison, avec sa garde", () => {
    expect(SRC).toContain("export const lohnExportRepository = seriellesRepository(");
    expect(SRC).toContain('wache: torWache("lohn_export")');
    // pas une délégation d'une ligne vers un autre fichier
    expect(L[343]).not.toMatch(/=>\s*\w+\.\w+\(/);
  });
});

describe("② l'identité n'est pas dérivée d'un compte — la forme de D1 est absente", () => {
  it("`uid()` est un identifiant aléatoire", () => {
    expect(SRC).toContain("crypto.randomUUID()");
    expect(SRC).toContain("const id = uid();");
  });

  it("joué : deux dépôts, deux identifiants, et aucun ne porte de rang", async () => {
    // LE RETOUR DE CETTE PORTE, mesuré et non supposé :
    //   { eintrag, ersetzt, anzahlErsetzt }
    // — la pièce NEUVE, la pièce REMPLACÉE, et combien. C'est ce que son
    // en-tête veut dire par « elle rend la pièce remplacée à son appelant »,
    // et c'est par là que l'écran DIT « ersetzt die Datei vom … ». Je l'ai
    // lu de travers deux fois avant de le jouer ; le banc porte la forme
    // exacte, pour que le suivant n'ait pas à la deviner.
    const e = lohnExportEintrag("datev", REF, INHALT);
    const r1 = await lohnExportRepository.hinterlegen(e, { akteur: "Sabine Krug" });
    expect(r1.ersetzt, "le premier dépôt ne remplace rien").toBeNull();
    expect(r1.anzahlErsetzt).toBe(0);
    const r2 = await lohnExportRepository.hinterlegen(e, { akteur: "Sabine Krug" });
    expect(r2.ersetzt && r2.ersetzt.id, "le second nomme ce qu'il remplace").toBe(r1.eintrag.id);
    expect(r2.anzahlErsetzt).toBe(1);

    expect(r1.eintrag.id).not.toBe(r2.eintrag.id);
    for (const id of [r1.eintrag.id, r2.eintrag.id]) {
      expect(String(id), "aucun rang dans l'identifiant").not.toMatch(/-(E|M)?0\d$/);
    }
  });
});

describe("③ le rejeu ne s'empile pas : il REMPLACE, et il le dit", () => {
  it("deux dépôts identiques → une seule pièce `aktuell`, l'autre archivée et chaînée", async () => {
    const e = lohnExportEintrag("datev", REF, INHALT);
    const r1 = await lohnExportRepository.hinterlegen(e, { akteur: "Sabine Krug" });
    const r2 = await lohnExportRepository.hinterlegen(e, { akteur: "Sabine Krug" });

    const alle = await items();
    expect(alle, "deux pièces au dépôt — c'est ce que l'IDEMPOTENCE voit").toHaveLength(2);
    const aktuell = alle.filter((x) => x.status === "aktuell");
    const archiv = alle.filter((x) => x.status === "archiviert");
    expect(aktuell, "une seule pièce courante").toHaveLength(1);
    expect(archiv, "et une seule archivée").toHaveLength(1);

    // la chaîne, dans les deux sens : rien n'est perdu
    expect(aktuell[0].id).toBe(r2.eintrag.id);
    expect(archiv[0].id).toBe(r1.eintrag.id);
    expect(archiv[0].ersetztDurch, "l'ancienne sait par quoi elle est remplacée").toBe(aktuell[0].id);
    expect(archiv[0].ersetztAm, "et quand").toBeTruthy();
    expect(aktuell[0].ersetzt, "la neuve sait ce qu'elle remplace").toBe(archiv[0].id);
  });

  it("et les deux pièces portent la MÊME clef : c'est bien le même export", async () => {
    const e = lohnExportEintrag("datev", REF, INHALT);
    await lohnExportRepository.hinterlegen(e, { akteur: "Sabine Krug" });
    await lohnExportRepository.hinterlegen(e, { akteur: "Sabine Krug" });
    const alle = await items();
    const clefs = new Set(alle.map((x) => exportSchluessel(x)));
    expect(clefs.size, "une seule clef pour les deux").toBe(1);
  });
});

describe("④ la maison a tranché ce cas, et par son numéro", () => {
  it("la pièce porte une empreinte — une garde par contenu serait POSSIBLE", async () => {
    const e = lohnExportEintrag("datev", REF, INHALT);
    expect(e.pruefsumme, "l'empreinte existe").toBeTruthy();
    expect(e.summeQuelle, "et elle porte sur le CONTENU quand la maison l'a").toBe("inhalt");
    // deux dépôts du même contenu portent la même empreinte : le
    // discriminateur d'une garde « inchangé » est là, sous la main.
    const f = lohnExportEintrag("datev", REF, INHALT);
    expect(f.pruefsumme).toBe(e.pruefsumme);
  });

  it("mais la DÉCISION 28 veut le remplacement, et un banc voisin la tient", () => {
    expect(BANC_28, "la décision est nommée").toContain("Décision 28 : chaque export refait remplace le précédent");
    // la phrase court sur deux lignes de commentaire : mesurée en deux morceaux
    expect(BANC_28).toContain("l'ancien reste au centre, `archiviert`,");
    expect(BANC_28).toContain("jamais détruit");
    // et la maison a corrigé LE DÉTECTEUR, pas le dépôt
    expect(BANC_28).toContain("UNE VERSION REMPLACÉE N'EST PAS UN DOUBLON");
    expect(BANC_28).toContain("elle n'est pas un doublon de celle qui la");
    // sa preuve se construit avec PLUSIEURS archivées du même fichier, le
    // même jour : exactement ce qu'une garde par empreinte rendrait impossible
    expect(BANC_28).toContain('deux `archiviert` du même fichier, même jour');
  });

  it("⑤ donc la garde « même clef, même empreinte → inchangé » n'est PAS à poser", async () => {
    // On le montre par ce qu'elle détruirait : la situation normale de la
    // décision 28 — trois dépôts du même fichier le même jour, deux archivées.
    const e = lohnExportEintrag("datev", REF, INHALT);
    await lohnExportRepository.hinterlegen(e, { akteur: "Sabine Krug" });
    await lohnExportRepository.hinterlegen(e, { akteur: "Sabine Krug" });
    await lohnExportRepository.hinterlegen(e, { akteur: "Sabine Krug" });
    const alle = await items();
    expect(alle.filter((x) => x.status === "archiviert"), "deux archivées").toHaveLength(2);
    expect(alle.filter((x) => x.status === "aktuell"), "une courante").toHaveLength(1);
    // Une garde par empreinte aurait rendu `alle.length === 1`, et le banc
    // voisin n'aurait plus de fixture. D2 ne pose pas ça contre une décision
    // numérotée, sur la foi d'un rouge d'instrument.
  });
});

describe("⑥ et la preuve de la campagne dit elle-même que le geste écrit enfin", () => {
  it("la ligne 68 du 04.12 : AUDIT PASS, IDEMPOTENCE FAIL sur `state:lohnexporte`", () => {
    const P = lire("../../../docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-BANC-2026-12-04.jsonl");
    const ligne = P.split("\n").find((l) => l.includes("2026-12-04|lohn|datev-november|2026-11#v3"));
    expect(ligne, "la preuve est là").toBeTruthy();
    const o = JSON.parse(ligne);
    expect(o.tor).toBe("lohnExportRepository.hinterlegen");
    const par = Object.fromEntries((o.kontrollen || []).map((k) => [k.kontrolle, k.verdict]));
    expect(par.AUDIT, "le geste écrit, et le journal le dit").toBe("PASS");
    expect(par.IDEMPOTENCE, "et le rejeu déplace le dépôt — par conception").toBe("FAIL");
    const idem = (o.kontrollen || []).find((k) => k.kontrolle === "IDEMPOTENCE");
    expect(idem.mesure.abweichung, "et l'écart nommé est bien le dépôt").toEqual(["state:lohnexporte"]);
  });
});
