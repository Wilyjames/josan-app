// ============================================================
//  LAUF 4 · D2 — `D-MOIS-CLOS-SANS-GARDE` : UNE PORTE QUI N'ÉCRIT RIEN N'A
//  RIEN ÉCRIT DANS UN MOIS CLOS.
//
//  LA FILE. `FILE-DES-DEFAUTS.md` (M4) range trois de mes gestes en
//  `D-MOIS-CLOS-SANS-GARDE` — « le mois est clos et l'écriture datée dans ce
//  mois PASSE » : `statistikRepository.zuordnungenEntscheiden`,
//  `statistikRepository.zuordnungenZuruecksetzen` et
//  `bueroRepository.monatPruefen`. Les trois ont été mesurés le 03.12.
//
//  CE QUE LA PREUVE DU BANC DIT VRAIMENT, et c'est elle qui tranche. Les trois
//  lignes de `BEWEIS-BANC-2026-12-03.jsonl` portent le MÊME relevé :
//      ergebnis: "ok"   ·   geschrieben: []
//  La porte a accepté **et n'a rien écrit**. Or le motif du contrôle affirme
//  « l'écriture datée de 2026-12 passe ». Une porte qui n'écrit rien n'a rien
//  écrit dans un mois clos : le relevé du contrôle contredit sa propre
//  conclusion.
//
//  LA CAUSE, LUE DANS LE CONTRÔLE (`banc/pruefer.mjs`, CLOSED MONTH) :
//      if (h.ergebnis !== "refus") return r(…, FAIL, …, `${monat} clos,
//        l'écriture datée de ${monat} passe`, mesure);
//  La branche d'ACCEPTATION conclut sur le seul fait que la porte n'a pas
//  refusé, SANS consulter `geschrieben`. Deux lignes plus bas, la branche de
//  REFUS, elle, le consulte (« refusé, mais le monde a bougé »). Le contrôle
//  possède donc déjà la bonne question ; il ne la pose pas du bon côté.
//
//  ET POUR LES DEUX PORTES DE LA STATISTIK, UNE SECONDE RAISON, VOULUE PAR
//  WILFRID. La serrure du mois de paie ne retient QU'UN COÛT DE PAIE (S59,
//  `lib/lohn.js#lohnMonatSperrtKosten` : « régler leasing ou steuern ne touche
//  à aucun euro de paie »). Le geste joué porte `kategorien: steuern` — une
//  Kfz-Steuer. Un mois de PAIE clos ne la fige pas, et c'est la règle, pas un
//  trou. Le relevé le confirme d'ailleurs : le contrôle a clos le mois
//  **BÜRO** (`buero: "ok"`) pour des portes dont le verrou est le mois de
//  LOHN.
//
//  CE BANC EST VERT EN LE PROUVANT, et il joue la garde au lieu de la lire :
//  avec l'entrée de l'essai CLOSED MONTH du registre lui-même — un
//  Lohn/Gehalt daté dans novembre clos — les deux portes REFUSENT et nomment
//  la position verrouillée. L'app tient.
//
//  VERDICT : (C) bruit d'instrument. Le correctif est dans `banc/pruefer.mjs`
//  — la branche d'acceptation doit consulter `geschrieben` comme celle du
//  refus le fait — et dans le choix de la catégorie jouée. **C'est le fichier
//  du banc (K2) : je n'y touche pas.**
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";

vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n } };
});

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { statistikRepository, monatsWache } = await import("../../modules/statistik/repository.js");
const { abschlussRepository, ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const { lohnMonatSperrtKosten } = await import("../../lib/lohn.js");
const { bueroRepository, BUERO_ABSCHLUSS_KEY } = await import("../../modules/lohn/buero.js");
const { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } = await import("../../modules/ln/rechnungRepository.js");

/** Le banc du train tourne sous Windows : une source lue est normalisée. */
const lireSource = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const PRUEFER = lireSource("../../../scripts/v10/lauf4/banc/pruefer.mjs");
const PREUVES = new URL("../../../docs/AUTOPILOT/VT2609/LAUF-4/", import.meta.url);

/** Le relevé du banc pour `bueroRepository.monatPruefen`, lu une fois. */
const MESURE_BUERO = (() => {
  for (const f of readdirSync(PREUVES).filter((x) => /^BEWEIS-BANC-.*\.jsonl$/.test(x))) {
    for (const ligne of readFileSync(new URL(f, PREUVES), "utf8").split("\n")) {
      if (!ligne.includes("bueroRepository.monatPruefen")) continue;
      let o; try { o = JSON.parse(ligne); } catch { continue; }
      const c = (o.kontrollen || []).find((x) => x.kontrolle === "CLOSED MONTH");
      if (c && c.mesure) return c.mesure;
    }
  }
  return {};
})();

const MONAT_ZU = "2026-11";
/** L'entrée de l'essai CLOSED MONTH, telle que le registre l'écrit. */
const POS = "kp-lohn-vorschuss-m09";
const DATUM = "2026-11-28";
const KAT_PAIE = "Lohn/Gehalt";
const KAT_HORS = "steuern";
const AKTEUR = "Jonas Reuter";
const DROLE = "statistiker";

async function novembreClos() {
  await S.sSet(ABSCHLUSS_KEY, { [MONAT_ZU]: { monat: MONAT_ZU, status: "geschlossen",
    von: "Wilfrid", ts: "2026-12-03T17:00:00.000Z" } });
  expect(await abschlussRepository.istGeschlossen(MONAT_ZU)).toBe(true);
}

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

// ------------------------------------------------------------
//  ① LA GARDE JUGE, ET ELLE REFUSE
// ------------------------------------------------------------
describe("① la serrure du mois de paie, jouée", () => {
  it("un coût de PAIE daté dans le mois clos est refusé, avec son motif", async () => {
    await novembreClos();
    await expect(monatsWache(DATUM, KAT_PAIE)).rejects.toThrow(/Monat 2026-11 ist abgeschlossen/);
  });

  it("et un coût QUE LA SERRURE NE RETIENT PAS passe — c'est la règle S59, pas un trou", async () => {
    await novembreClos();
    expect(lohnMonatSperrtKosten(KAT_PAIE), "la paie, oui").toBe(true);
    expect(lohnMonatSperrtKosten(KAT_HORS), "la Kfz-Steuer, non").toBe(false);
    await expect(monatsWache(DATUM, KAT_HORS)).resolves.toBeUndefined();
  });
});

// ------------------------------------------------------------
//  ② LES DEUX PORTES, JOUÉES AVEC L'ENTRÉE DE L'ESSAI DU REGISTRE
// ------------------------------------------------------------
describe("② les deux portes de la Statistik refusent la position verrouillée", () => {
  it("`zuordnungenEntscheiden` la range dans `gesperrt` et n'écrit pas sa décision", async () => {
    await novembreClos();
    const r = await statistikRepository.zuordnungenEntscheiden({ kostenIds: [POS],
      status: "bestaetigt", akteur: AKTEUR, drole: DROLE,
      daten: { [POS]: DATUM }, kategorien: { [POS]: KAT_PAIE } });
    expect(r.entschieden, "rien de décidé").toEqual([]);
    expect(r.gesperrt.map((g) => g.kostenId), "et la position est NOMMÉE").toEqual([POS]);
    expect(r.gesperrt[0].grund).toMatch(/Monat 2026-11 ist abgeschlossen/);
    expect((await statistikRepository.uebersicht()).zuordnungen[POS], "le magasin n'a rien reçu")
      .toBeUndefined();
  });

  it("`zuordnungenZuruecksetzen` fait de même — décidée AVANT la clôture, elle ne se défait plus après", async () => {
    // Sa garde ne se pose que sur une attribution qui EXISTE : sans rien à
    // défaire, la position part dans `offen` et le mois n'a pas à être jugé
    // (l.314). La séquence complète est donc la seule épreuve honnête.
    const pose = await statistikRepository.zuordnungenEntscheiden({ kostenIds: [POS],
      status: "bestaetigt", akteur: AKTEUR, drole: DROLE,
      daten: { [POS]: DATUM }, kategorien: { [POS]: KAT_PAIE } });
    expect(pose.entschieden.map((e) => e.kostenId), "posée, le mois ouvert").toEqual([POS]);
    await novembreClos();
    const r = await statistikRepository.zuordnungenZuruecksetzen({ kostenIds: [POS],
      akteur: AKTEUR, drole: DROLE, grund: "retour au Vorschlag",
      daten: { [POS]: DATUM }, kategorien: { [POS]: KAT_PAIE } });
    expect(r.zurueck, "rien n'est défait").toEqual([]);
    expect(r.gesperrt.map((g) => g.kostenId), "la position est NOMMÉE").toEqual([POS]);
    expect((await statistikRepository.uebersicht()).zuordnungen[POS],
      "et la décision d'avant la clôture tient toujours").toBeTruthy();
  });

  it("témoin contraire : hors serrure, la décision passe — et elle s'écrit", async () => {
    await novembreClos();
    const r = await statistikRepository.zuordnungenEntscheiden({ kostenIds: [POS],
      status: "bestaetigt", akteur: AKTEUR, drole: DROLE,
      daten: { [POS]: DATUM }, kategorien: { [POS]: KAT_HORS } });
    expect(r.gesperrt).toEqual([]);
    expect(r.entschieden.map((e) => e.kostenId)).toEqual([POS]);
  });
});

// ------------------------------------------------------------
//  ②bis LE BÜRO : LA GARDE EST EN PREMIÈRE LIGNE, ET ON L'A INTERROGÉE SUR
//        UN AUTRE MOIS QUE CELUI QU'ON AVAIT CLOS
// ------------------------------------------------------------
describe("②bis `bueroRepository.monatPruefen` et le mois qu'on lui a nommé", () => {
  const BUERO_MONAT = "2026-11";
  const fermerBuero = (monat) => S.sSet(BUERO_ABSCHLUSS_KEY,
    { [monat]: { monat, status: "geschlossen", von: "Wilfrid", ts: "2026-12-03T17:00:00.000Z" } });

  it("son mois clos à LUI : elle refuse, et son motif le nomme", async () => {
    await fermerBuero(BUERO_MONAT);
    await expect(bueroRepository.monatPruefen(BUERO_MONAT, "Sabine Krug"))
      .rejects.toThrow(/Büro-Monat 2026-11/);
  });

  it("un AUTRE mois clos : elle passe, et c'est juste", async () => {
    await fermerBuero("2026-12");
    await expect(bueroRepository.monatPruefen(BUERO_MONAT, "Sabine Krug"))
      .resolves.toBeDefined();
  });

  it("et la garde est sa PREMIÈRE ligne — pas une garde absente", () => {
    const src = lireSource("../../modules/lohn/buero.js");
    const i = src.indexOf("async monatPruefen(");
    expect(i).toBeGreaterThan(0);
    const premiere = src.slice(i, src.indexOf("\n", src.indexOf("\n", i) + 1));
    expect(premiere, "wennOffen en tête de corps").toContain("await wennOffen(monat)");
  });

  it("le relevé du banc dit lui-même que les deux mois diffèrent", () => {
    // Le geste nomme `monat: "2026-11"` dans son entrée (registre des
    // contrôles) ; le contrôle, lui, a clos le mois tiré du JOUR du geste.
    const kontrollen = lireSource("../../../scripts/v10/lauf4/kontrollen.mjs");
    const i = kontrollen.indexOf('"bueroRepository.monatPruefen": {');
    const ligne = kontrollen.slice(i, kontrollen.indexOf("\n", i));
    expect(ligne, "l'entrée du geste nomme novembre").toContain('"monat":"2026-11"');
    expect(MESURE_BUERO.monat, "le contrôle, lui, a clos décembre").toBe("2026-12");
  });
});

// ------------------------------------------------------------
//  ②ter LES DEUX PORTES DE LA FACTURE, JOUÉES ELLES AUSSI
// ------------------------------------------------------------
describe("②ter la facture : le verrou du mois mord sur ce que le contrôle a testé", () => {
  const NR = "RK-2026-93";
  const KASTEN = "23.11-29.11.26|0";

  it("`bestaetigen` refuse une période qui COMMENCE dans le mois clos", async () => {
    await novembreClos();
    await expect(rechnungRepository.bestaetigen({ key: KASTEN, nr: NR, betrag: 500,
      akteur: "Carla Ihde", baustelle: "VT2609-B01", manuell: true,
      zrVon: "2026-11-05", zrBis: "2026-11-30" }))
      .rejects.toThrow(/2026-11/);
    expect((await S.sGet(RECHNUNG_ZUORDNUNG_KEY, {}))[KASTEN], "et rien n'est écrit")
      .toBeUndefined();
  });

  it("`zeitraumZuordnen` refuse de même", async () => {
    await novembreClos();
    await expect(rechnungRepository.zeitraumZuordnen({ keys: [KASTEN], nr: NR, betrag: 500,
      von: "2026-11-05", bis: "2026-11-30", akteur: "Carla Ihde",
      baustellen: ["VT2609-B01"] })).rejects.toThrow(/2026-11/);
  });

  it("ce qui reste de ces deux portes est le constat n°466, et il est à Wilfrid", () => {
    // Une période qui FINIT dans le mois clos passe encore : le garde ne prend
    // qu'une borne. C'est mesuré, daté et tranché ailleurs — `befunde-05` le
    // prouve en 11 clauses vertes, et la décision écrite de Wilfrid est
    // « jouer, pas réparer avant la fin du LAUF 4 ». Ce banc ne la rouvre pas,
    // et il le dit pour qu'on ne croie pas le point oublié.
    const src = lireSource("../../modules/ln/rechnungRepository.js");
    const appels = [...src.matchAll(/rechnungMonatVerriegelt\(([^)]*)\)/g)]
      .map((m) => m[1]).filter((a) => a && !a.includes("datum"));
    expect(appels, "trois appels, aucun sur une FIN de période")
      .toEqual(["zrVon", "von", "`20${wo[3]}-${wo[2]}-01`"]);
  });
});

// ------------------------------------------------------------
//  ③ LA PREUVE DU BANC : ok, ET RIEN D'ÉCRIT
// ------------------------------------------------------------
describe("③ les trois gestes mesurés : acceptés, et rien d'écrit", () => {
  it("neuf relevés, deux PASS et sept FAIL — et c'est le MOIS CLOS qui change, pas le code", () => {
    const cibles = ["statistikRepository.zuordnungenEntscheiden",
      "statistikRepository.zuordnungenZuruecksetzen", "bueroRepository.monatPruefen",
      "rechnungRepository.bestaetigen", "rechnungRepository.zeitraumZuordnen",
      "lnManagementRepository.neuZuordnen"];
    const vus = [];
    for (const f of readdirSync(PREUVES).filter((x) => /^BEWEIS-BANC-.*\.jsonl$/.test(x))) {
      for (const ligne of readFileSync(new URL(f, PREUVES), "utf8").split("\n")) {
        if (!ligne.trim()) continue;
        let o; try { o = JSON.parse(ligne); } catch { continue; }
        if (!cibles.includes(o.tor)) continue;
        for (const c of (o.kontrollen || []).filter((x) => x.kontrolle === "CLOSED MONTH")) {
          vus.push({ tor: o.tor, verdict: c.verdict, monat: c.mesure && c.mesure.monat,
            ergebnis: c.mesure && c.mesure.ergebnis,
            ecrit: (c.mesure && c.mesure.geschrieben) || [], motif: c.motif });
        }
      }
    }
    expect(vus.length, "les relevés CLOSED MONTH de mes portes").toBe(9);

    const rouges = vus.filter((v) => v.verdict === "FAIL");
    const verts = vus.filter((v) => v.verdict === "PASS");
    expect(rouges.length, "sept rouges").toBe(7);
    expect(verts.length, "et deux verts").toBe(2);

    // LES SEPT ROUGES : le mois clos est 2026-12, la porte accepte, et son
    // relevé dit qu'elle n'a RIEN écrit — alors que le motif affirme
    // « l'écriture datée de 2026-12 passe ».
    for (const v of rouges) {
      expect(v.monat, `${v.tor} : le mois que le contrôle a clos`).toBe("2026-12");
      expect(v.ergebnis, `${v.tor} : la porte a accepté`).toBe("ok");
      expect(v.ecrit, `${v.tor} : et elle n'a RIEN écrit`).toEqual([]);
      expect(v.motif, `${v.tor} : le motif affirme le contraire`)
        .toMatch(/l'écriture datée de .* passe/);
    }

    // LES DEUX VERTS, LE TÉMOIN QUI TRANCHE. Ma première écriture de cette
    // clause affirmait que le mois CLOS différait entre les verts et les
    // rouges. C'était faux, et le banc l'a dit : il vaut 2026-12 des deux
    // côtés. Ce qui diffère est AILLEURS, et c'est plus fort : sur les deux
    // verts, les MÊMES portes REFUSENT, en nommant 2026-11 — le mois où
    // vivent leurs données, clos le 03.12 par le Drehbuch. La garde est donc
    // là, et elle mord, dans le même code que celui des sept rouges.
    for (const v of verts) {
      expect(v.motif, `${v.tor} : la porte refuse et nomme le mois`)
        .toMatch(/^refus : .*2026-11/);
    }
    expect(verts.map((v) => v.tor).sort(), "et ce sont deux de mes portes")
      .toEqual(["lnManagementRepository.neuZuordnen", "rechnungRepository.zeitraumZuordnen"]);

    // LA RÈGLE QUE CES NEUF RELEVÉS ÉNONCENT, et la coordination l'a écrite de
    // son côté au même moment : la question à poser à une porte est « RIEN NE
    // PASSE, OU ÇA PASSE ? », jamais « y a-t-il un motif de refus ? ». Un
    // geste de masse ne porte pas de motif par ligne — il SAUTE, et nomme la
    // ligne sautée. Bâtir une garde sur l'absence de motif, c'est au mieux
    // reconstruire une garde qui existe, au pire transformer un saut en refus
    // et casser le geste de masse.
    expect(rouges.every((v) => v.ecrit.length === 0), "aucun des sept n'a écrit").toBe(true);
  });

  it("MAIS « rien d'écrit » ne blanchit pas la porte — la leçon de `neuZuordnen`", () => {
    // `lnManagementRepository.neuZuordnen` porte elle aussi `geschrieben: []`
    // sur son rouge, et son trou était pourtant RÉEL : jouée directement, elle
    // écrivait dans un mois clos parce que son garde `lnMonatVerriegelt` rend
    // null sans mois et qu'elle le tenait de son appelant. La seconde fenêtre
    // D2 l'a prouvé par un banc rouge et l'a réparé (le mois se lit désormais
    // DANS la clé du Kasten).
    //
    // La leçon, et c'est pour cela que ce banc JOUE les six autres portes aux
    // §① à §②ter au lieu de se contenter de lire les relevés : `geschrieben:
    // []` prouve que le CONTRÔLE n'a rien démontré, jamais que la porte est
    // saine. Les deux choses se disent séparément.
    const src = lireSource("../../modules/ln/managementRepository.js");
    expect(src, "la réparation de la fenêtre sœur est bien là")
      .toContain("monatSperreAusKasten");
  });
});

// ------------------------------------------------------------
//  ④ LA CAUSE, DANS LE CONTRÔLE LUI-MÊME
// ------------------------------------------------------------
describe("④ la branche d'acceptation ne consulte pas `geschrieben`", () => {
  it("elle conclut sur le seul `ergebnis !== \"refus\"`", () => {
    expect(PRUEFER).toContain(
      "if (h.ergebnis !== \"refus\") return r(\"CLOSED MONTH\", FAIL, s.text, `${monat} clos, l'écriture datée de ${monat} passe`, mesure);");
  });

  it("alors que la branche de REFUS, elle, le consulte : la bonne question existe déjà", () => {
    expect(PRUEFER).toContain("if (ab.keys.length) return r(\"CLOSED MONTH\", FAIL, s.text, `refusé, mais le monde a bougé");
  });

  it("et `geschrieben` est bien ce que le contrôle met dans sa mesure", () => {
    expect(PRUEFER).toContain("geschrieben: ab.keys");
  });
});
