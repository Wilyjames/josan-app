// ============================================================
//  n°445 — LE CARNET À SOUCHES DES DOCUMENTATIONS : SES LIGNES PARTENT,
//  SON COMPTEUR RESTE (Wortlaut n°217 ②).
//
//  12.09.2026 — CE BANC S'EST D'ABORD APPELÉ « n217 », ET LA GARDE DES
//  DOUBLONS A EU RAISON DE LE REFUSER : j'avais pris le numéro de la CLAUSE
//  pour un numéro de BANC. Ce sont deux séries indépendantes, et « n217 »
//  était déjà pris par « un jour ne compte qu'une fois ». Un numéro de banc se
//  tire de la série des bancs, jamais du registre des exigences.
//
//  DÉCISION DE WILFRID, 12.09.2026, et sa raison, qui sort des murs de la
//  maison : « un compteur remis à zéro redistribue un numéro déjà parti sur du
//  papier, et une documentation remise à un client, à un assureur ou à une
//  administration se retrouve avec un second exemplaire portant le même
//  numéro. Cela ne se rattrape pas une fois la pièce sortie. »
//
//  CE QUE LE CODE FAISAIT, ET QUI LA CONTREDISAIT : « state:dokumentationen »
//  était dans la liste des magasins VIDÉS EN ENTIER. Après une sortie d'usine,
//  la première documentation d'un service reprenait le numéro 0001 — celui
//  d'une pièce peut-être déjà partie chez un client.
//
//  POURQUOI PAS « ELLE RESTE ENTIÈRE », comme la clause le suppose. La clause
//  écrit « la ligne ne porte ni nom, ni euro, ni chantier ». C'est faux de la
//  structure réelle : une ligne porte `von` (qui a archivé), `fokus` (souvent
//  un chantier ou un homme), un titre et le sommaire du document. La garder
//  entière ferait survivre des noms et du contenu d'exploitation à une sortie
//  d'usine — l'inverse exact de la doctrine « ce qui se saisit part ».
//
//  CE QUE CE BANC PROUVE, et c'est le point qui décide : après le vidage, le
//  prochain numéro émis n'est PAS 0001, et aucune ligne ancienne ne subsiste.
//  Les deux moitiés comptent : garder le compteur sans jeter les lignes serait
//  une fuite de données ; jeter les deux réémettrait un numéro déjà sorti.
// ============================================================
import { describe, it, expect } from "vitest";
import { archivEintragBauen, normArchiv } from "../../dokumentation/archiv.js";

/** Ce que la sortie d'usine fait maintenant de ce magasin (demo/global.js). */
const werksResetSurLeCarnet = (archiv) => ({ eintraege: [], zaehler: (archiv && archiv.zaehler) || {} });

const dok = (titre) => ({ titel: titre, meta: [], teile: [{ titel: titre, zeilen: [titre] }] });
// UN NUMÉRO PAR LIGNE DE REGISTRE, pas par document : deux pièces de la MÊME
// période et du MÊME service sont deux VERSIONS d'une même ligne et gardent le
// même numéro (archiv.js, `archivSchluessel`). Pour tirer un numéro neuf il
// faut une période neuve — mon premier banc l'ignorait et accusait le code.
const poser = (archiv, abteilungId, periode, titre) => archivEintragBauen(archiv, {
  abteilungId, art: "monat", schluessel: periode, fokus: "", variante: "",
  dok: dok(titre), erstelltVon: { name: "Anna Müller", rolle: "Verwaltung" },
  stand: "endgueltig", jetzt: new Date("2026-09-12T10:00:00Z"),
});

describe("n°445 · le carnet à souches survit à la sortie d'usine", () => {
  it("① avant la sortie d'usine : les numéros se suivent", () => {
    let a = normArchiv(null);
    const un = poser(a, "verwaltung", "2026-09", "Septembre"); a = un.archiv;
    const deux = poser(a, "verwaltung", "2026-10", "Octobre"); a = deux.archiv;
    expect(un.eintrag.nummer).toMatch(/-0001$/);
    expect(deux.eintrag.nummer).toMatch(/-0002$/);
  });

  it("② LE POINT QUI DÉCIDE : après le vidage, le prochain numéro ne repart PAS à 0001", () => {
    let a = normArchiv(null);
    a = poser(a, "verwaltung", "2026-09", "Septembre").archiv;
    a = poser(a, "verwaltung", "2026-10", "Octobre").archiv;
    const apres = werksResetSurLeCarnet(a);
    const suivant = poser(normArchiv(apres), "verwaltung", "2026-11", "Novembre");
    expect(suivant.eintrag.nummer, "le numéro 0002 est déjà parti sur du papier").not.toMatch(/-0001$/);
    expect(suivant.eintrag.nummer).toMatch(/-0003$/);
  });

  it("③ L'AUTRE MOITIÉ : aucune ligne ancienne ne survit — ni nom, ni chantier, ni titre", () => {
    // Sans ce contrôle, « garder le compteur » deviendrait « tout garder », et
    // une sortie d'usine laisserait le nom de celui qui a archivé, le chantier
    // et le sommaire des pièces de la maison précédente.
    let a = normArchiv(null);
    a = poser(a, "verwaltung", "2026-09", "Septembre").archiv;
    const avant = a.eintraege[0];
    expect(avant.von, "la ligne PORTE bien un nom, contrairement à ce que la clause suppose").toBe("Anna Müller");
    const apres = werksResetSurLeCarnet(a);
    expect(apres.eintraege, "les lignes partent").toEqual([]);
    expect(JSON.stringify(apres)).not.toContain("Anna Müller");
    expect(JSON.stringify(apres)).not.toContain("Septembre");
  });

  it("④ le compteur est gardé SERVICE par SERVICE, pas globalement", () => {
    let a = normArchiv(null);
    a = poser(a, "verwaltung", "2026-09", "A").archiv;
    a = poser(a, "verwaltung", "2026-10", "B").archiv;
    a = poser(a, "lohn", "2026-09", "C").archiv;
    const apres = werksResetSurLeCarnet(a);
    const suiteVw = poser(normArchiv(apres), "verwaltung", "2026-11", "D");
    const suiteLohn = poser(normArchiv(suiteVw.archiv), "lohn", "2026-10", "E");
    expect(suiteVw.eintrag.nummer, "la Verwaltung continue après son 0002").toMatch(/-0003$/);
    expect(suiteLohn.eintrag.nummer, "la paie continue après son 0001").toMatch(/-0002$/);
  });

  it("⑤ un carnet jamais utilisé ne casse pas la sortie d'usine", () => {
    expect(werksResetSurLeCarnet(null)).toEqual({ eintraege: [], zaehler: {} });
    expect(werksResetSurLeCarnet({})).toEqual({ eintraege: [], zaehler: {} });
  });

  it("⑥ la sortie d'usine NE VIDE PLUS ce magasin en entier", async () => {
    const { readFileSync } = await import("node:fs");
    const { join, dirname } = await import("node:path");
    const { fileURLToPath } = await import("node:url");
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "global.js"), "utf8");
    const liste = src.slice(src.indexOf("export const KOMPLETT_LEEREN"), src.indexOf("];", src.indexOf("export const KOMPLETT_LEEREN")));
    expect(liste, "il a quitté la liste des magasins vidés en entier").not.toContain('"state:dokumentationen"');
    expect(src, "et il reçoit le traitement mixte").toMatch(/sSet\("state:dokumentationen",\s*\{\s*eintraege:\s*\[\],\s*zaehler:/);
  });
});
