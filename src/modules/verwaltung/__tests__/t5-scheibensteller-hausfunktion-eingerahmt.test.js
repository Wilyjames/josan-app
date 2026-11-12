// ============================================================
//  23.10.2026 · TRAIN 5 — LA FONCTION MAISON EST ENCADRÉE, PAS SEULEMENT CRÉÉE.
//
//  L'ORDRE, mot pour mot (le propriétaire, 23.10.2026) : « j'ai également ajouté la
//  fonction scheibensteller..vérifie que ça sort également dans le nachweis et
//  mets également tout ce qu'il faut pour encadrer cette fonction ».
//
//  CE QUI EXISTAIT DÉJÀ, ET QUE CE BANC PROUVE AU LIEU DE L'AFFIRMER :
//   · le catalogue vivant (14.09) : une fonction réglée dans la maison entre
//     par `normSd` → `setEigeneFunktionen`, et `funktionsCode` relit son sigle ;
//   · le Nachweis suit le catalogue À L'EXÉCUTION (une colonne par code,
//     nachweis.js l.369, nachweisVorlage.js l.89) : la fonction maison y sort
//     d'elle-même, compteur et feuillet ;
//   · le Zusatz (chapitre 6) lit le code, maison ou pas (`funktionsZusatz`).
//
//  LE TROU, mesuré par n451 ① (24.09) et laissé OUVERT à dessein : les onze
//  Prüfungsscheine STANDARD sont calculés une fois, au chargement du module,
//  sur les treize fonctions du Nachweis — une fonction créée après coup n'en
//  reçoit JAMAIS. n451 concluait : « il ne manque QUE la décision de créer le
//  type ; le banc ne décide pas à sa place ». L'ordre du 23.10 EST cette
//  décision : « mets tout ce qu'il faut pour encadrer cette fonction ».
//
//  LE REMÈDE : `hausScheineNachziehen` (fichier NEUF scheinNachzug.js —
//  repository.js est cité 2 605 fois par numéro de ligne et ne reçoit que des
//  remplacements 1:1). Même geste que `scheinSiglenNachziehen` : pur, idempotent,
//  joué par `standardTypenSicherstellen` AVANT la garde de version. Une fonction
//  maison sans Prüfungsschein vivant NI jeté reçoit son type, non-Pflicht,
//  exactement comme les onze du semis. Un type JETÉ est un choix de la maison :
//  il ne revient pas (même doctrine que « les absences sont alors des choix »).
//  Sous la règle standard `nur_abgelaufen`, ce type ne bloque personne tant
//  qu'aucun papier déposé n'expire — l'encadrement est posé, pas un piège.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { FUNKTIONS_KATALOG, EINGEBAUTE_CODES, setEigeneFunktionen,
  funktionsCode, funktionsLabel, funktionsZusatz } from "../../../lib/funktionen.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../../lohn/nachweis.js";
import { nachweisVorlageDaten } from "../../lohn/nachweisVorlage.js";
import { pruefungsscheinName, PRUEFUNGSSCHEIN_FUSIONEN } from "../repository.js";
import { maPlanbar, sperrGruendeText } from "../logic.js";
import { hausScheineNachziehen } from "../scheinNachzug.js";

const EIGEN = { code: "500", kuerzel: "SCHEIBENSTELLER", name: "Scheibensteller" };
const DEPS = { name: pruefungsscheinName, fusionen: PRUEFUNGSSCHEIN_FUSIONEN,
  uid: (() => { let n = 0; return () => `t-neu-${++n}`; })() };
const JETZT = new Date("2026-10-23T08:00:00.000Z");
const GEPRUEFT = { status: "geprueft", wer: "Verwaltung", am: "2026-01-10T09:00:00.000Z" };

afterEach(() => { setEigeneFunktionen([]); });

describe("① le catalogue relit la fonction maison, la Dispo comprise", () => {
  it("« Scheibensteller » écrit seul désigne la fonction ; « SCHEIBENSTELLER ? » reste une inconnue (wortlaut 377)", () => {
    setEigeneFunktionen([EIGEN]);
    expect(funktionsCode("Scheibensteller")).toBe("500");
    expect(funktionsCode("500 SCHEIBENSTELLER")).toBe("500");
    expect(funktionsLabel("500")).toBe("500 SCHEIBENSTELLER");
    // Le point d'interrogation de la Dispo est un doute, pas une écriture :
    // il n'entre pas de force (la personne entre, sa fonction reste ouverte).
    expect(funktionsCode("Scheibensteller ?")).toBe(null);
  });
});

describe("② le Nachweis la compte et le feuillet la montre", () => {
  const NAME = "P-T5-SST";
  const SD = normSd({
    mitarbeiter: [{ id: "m-sst-1", name: NAME, vertrag: "vollzeit_168" }],
    loehne: { "m-sst-1": { std: 20 } },
    funktionen: [EIGEN],
    zuschlaege: { regeln: [], feiertage: [] },
  });
  const EINSAETZE = [{ id: "sst-0", name: NAME,
    monday: new Date("2026-10-05T00:00:00.000Z").toISOString(), tag: 0,
    funktion: "500 SCHEIBENSTELLER", von: "06:00", bis: "14:30", net: 480,
    baustelle: "Speyer Bf", wirk: statusWirkung(""), uhrzeit: "06:00-14:30",
    date: new Date(Date.UTC(2026, 9, 5)) }];
  // Dans l'app, `normSd` resème le catalogue à CHAQUE lecture des Stammdaten ;
  // ici l'afterEach du bloc ① l'a vidé, on resème comme l'app le ferait.
  it("huit heures sous 500, dans le compteur du damier", () => {
    setEigeneFunktionen([EIGEN]);
    const n = nachweisMonat({ monat: "2026-10", name: NAME, sd: SD,
      einsaetze: EINSAETZE, ist: {} });
    expect(n.zaehler.funktionen["500"]).toBe(8);
    expect(n.zaehler.ohneFunktion || 0).toBe(0);
  });
  it("le feuillet imprimé porte la colonne « 500 - SCHEIBENSTELLER » et ses heures", () => {
    setEigeneFunktionen([EIGEN]);
    const n = nachweisMonat({ monat: "2026-10", name: NAME, sd: SD,
      einsaetze: EINSAETZE, ist: {} });
    const flach = JSON.stringify(nachweisVorlageDaten(n));
    expect(flach).toContain("500 - SCHEIBENSTELLER");
    expect(flach).toContain('"label":"500"');
  });
});

describe("③ le Zusatz du chapitre 6 lit son code comme les treize autres", () => {
  it("+2 €/h réglé sur 500 vaut pour « Scheibensteller » écrit en toutes lettres", () => {
    setEigeneFunktionen([EIGEN]);
    expect(funktionsZusatz("Scheibensteller", { "500": 2 })).toBe(2);
    expect(funktionsZusatz("500 SCHEIBENSTELLER", { "500": 2 })).toBe(2);
  });
});

describe("④ hausScheineNachziehen — le Prüfungsschein suit la fonction maison", () => {
  it("une fonction maison sans type reçoit le sien, exactement dans la forme du semis", () => {
    setEigeneFunktionen([EIGEN]);
    const r = hausScheineNachziehen([], [], DEPS);
    expect(r.angelegt.length).toBe(1);
    const t = r.angelegt[0];
    expect(t.name).toBe("Prüfungsschein 500 SCHEIBENSTELLER Scheibensteller");
    expect(t.kategorie).toBe("pruefung");
    expect(t.pflicht).toBe(false);
    expect(t.voraussetzungFuerFunktionen).toEqual(["500"]);
    expect(t.warnungTage).toEqual([30, 7]);
    expect(t.id).toBeTruthy();
    expect(r.dokumentTypen).toContain(t);
  });
  it("sans fonction maison : rien — les treize du Nachweis restent au semis versionné", () => {
    const r = hausScheineNachziehen([], [], DEPS);
    expect(r.angelegt).toEqual([]);
    for (const c of EINGEBAUTE_CODES) expect(FUNKTIONS_KATALOG.some((f) => f.code === c)).toBe(true);
  });
  it("idempotent : un type VIVANT qui couvre déjà 500 suffit, même renommé, même par ancienne graphie", () => {
    setEigeneFunktionen([EIGEN]);
    const einmal = hausScheineNachziehen([], [], DEPS);
    const zweimal = hausScheineNachziehen(einmal.dokumentTypen, [], DEPS);
    expect(zweimal.angelegt).toEqual([]);
    const umbenannt = [{ id: "t-x", name: "Schein Scheibe (maison)", kategorie: "pruefung",
      pflicht: false, voraussetzungFuerFunktionen: ["Scheibensteller"], warnungTage: [30, 7] }];
    expect(hausScheineNachziehen(umbenannt, [], DEPS).angelegt).toEqual([]);
  });
  it("un type JETÉ est un choix : il ne revient pas", () => {
    setEigeneFunktionen([EIGEN]);
    const korb = [{ id: "t-weg", name: "Prüfungsschein 500 SCHEIBENSTELLER Scheibensteller",
      kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["500"],
      warnungTage: [30, 7], deletedAt: "2026-10-01T00:00:00.000Z" }];
    expect(hausScheineNachziehen([], korb, DEPS).angelegt).toEqual([]);
  });
});

describe("⑤ avec son type, la porte ferme PRO FUNKTION — et elle seule", () => {
  it("un papier périmé ferme Scheibensteller, nomme le sigle, et laisse 100 SI ouvert", () => {
    setEigeneFunktionen([EIGEN]);
    const typ = hausScheineNachziehen([], [], DEPS).angelegt[0];
    const dok = [{ id: "d-1", mitarbeiterId: "m1", typId: typ.id, ausgestelltAm: "2025-01-01",
      ablaufAm: "2026-01-01", deletedAt: null, pruefung: GEPRUEFT }];
    const zu = maPlanbar(dok, [typ], ["Scheibensteller"], JETZT);
    expect(zu.planbar).toBe(false);
    expect(sperrGruendeText(zu.gruende)).toContain("nicht planbar als SCHEIBENSTELLER");
    expect(maPlanbar(dok, [typ], ["100 SI"], JETZT).planbar).toBe(true);
    // Et sans papier déposé, la règle standard `nur_abgelaufen` ne ferme rien :
    // l'encadrement est posé, l'exploitation n'est pas figée.
    expect(maPlanbar([], [typ], ["Scheibensteller"], JETZT).planbar).toBe(true);
  });
});

describe("⑥ le magasin joue le rattrapage — même place que les sigles, avant la garde de version", () => {
  const REPO = fs.readFileSync(path.resolve(process.cwd(),
    "src/modules/verwaltung/repository.js"), "utf8");
  it("standardTypenSicherstellen appelle hausScheineNachziehen sur la liste déjà re-siglée", () => {
    expect(REPO).toContain("hausScheineNachziehen(siglen.dokumentTypen");
    expect(REPO.indexOf("hausScheineNachziehen(siglen.dokumentTypen"))
      .toBeLessThan(REPO.indexOf("dokumentTypenStandardVersion >= DOKUMENT_TYPEN_STANDARD_VERSION"));
  });
  it("ce qui est créé s'écrit ET se dit au Verlauf, comme le renommage des sigles", () => {
    expect(REPO).toContain("dokumenttypen_hausfunktion_angelegt");
  });
});
