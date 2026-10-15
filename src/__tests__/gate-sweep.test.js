// ============================================================
//  Wortlaut 232 : le Gate Sweep à zéro rouge est la moitié de la clause (l autre moitié, le registre des pages à 100 %, vit dans seiten-abdeckung).
//  GATE SWEEP DES PORTES DE REPOSITORY — le bloc BF du cahier, au banc.
//
//  POURQUOI CE FICHIER EXISTE (ordre de Wilfrid, 11.09.2026). Le cahier
//  V10 (docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md, §16 bloc BF) nomme un
//  « Gate Sweep des 604 Repository Gates » et ses onze contrôles. Jusqu'à
//  ce jour il n'existait NULLE PART : ni dans src/, ni dans un banc, ni à
//  l'écran. La sonde du profil master le disait en toutes lettres
//  (scripts/v10/schirm/proben/rz-frei-master.schirm.mjs, geste du 07.10 :
//  « aucun composant ne porte 604 portes … non tentés »). Un contrôle que
//  personne ne peut ni jouer ni lire n'est pas un contrôle : c'est une
//  phrase dans un document. Wilfrid a tranché : les deux registres du
//  cahier doivent EXISTER et se LIRE À L'ÉCRAN, dans l'app, par le Master.
//
//  CE QUE CE BANC FAIT. Il énumère les PORTES de la maison — les méthodes
//  des objets `xxxRepository` (et `abwesenheitTor`) exportés par src/ —, et
//  pour chacune il évalue les onze contrôles du bloc BF sur ce que la
//  SOURCE dit, jamais sur une intention. Chaque contrôle rend « gruen »,
//  « rot » ou « ohne » (sans objet) AVEC la ligne de source qui le prouve :
//  un vert sans ligne n'aurait pas plus de valeur que la phrase du cahier.
//
//  IL NE DEVINE RIEN, ET IL LE DIT. Un contrôle lit un IDIOME de la maison
//  (darfSchreiben, monatsTor, logEreignis, melde, sSet…). Il mesure donc ce
//  qui est ÉCRIT, pas ce qui est vrai à l'exécution — la différence est la
//  leçon « un banc n'est pas un navigateur ». Le rouge d'un contrôle est
//  une QUESTION posée à la porte, pas une condamnation ; le vert est une
//  preuve textuelle, pas une quittance de comportement.
//
//  LE FICHIER PRODUIT EST LA MÉMOIRE. `src/diagnose/gate-sweep.json` est
//  relu au début de chaque course : une porte qui PERD un contrôle déjà
//  vert fait rougir le banc, et le fichier n'est alors PAS réécrit — sinon
//  la régression s'effacerait elle-même à la course suivante. Le fichier
//  est aussi ce que l'écran Diagnose affiche (import statique) : rien n'est
//  calculé dans le navigateur.
//
//  LE DÉCOUPAGE DE LA SOURCE N'EST PAS RECOPIÉ ICI. Il vient de l'outil de
//  la garde G8 (scripts/v10/gardes/g8-bildschirm-je-tuer.mjs), éprouvé
//  depuis le 04.09 : deux vérités sur la même source, c'est une de trop.
//
//  LA MESURE A DÉMÉNAGÉ, PAS CHANGÉ (17.09.2026). Le balayage lui-même vit
//  désormais dans scripts/v10/gardes/gate-sweep.mjs, à côté du découpage de
//  source qu'il emprunte à la garde G8. Ce banc l'importe : il AFFIRME, et
//  il écrit le registre. Le moteur, lui, se laisse INTERROGER porte par
//  porte en ligne de commande — sans quoi on corrige un rouge à l'aveugle.
//
//  WORTLAUT 541 (11.10.2026, LAUF 4) — TROIS COLONNES PAR CONTRÔLE. « le
//  test doit retester le gate sweep et le seitenabdeckung mm a l ecran ».
//  Le balayage du texte ne suffit plus : chaque contrôle de chaque porte
//  porte désormais trois colonnes. La colonne CODE, ce sont les champs
//  d'aujourd'hui (stand, zeile, beleg, grund), inchangés et à leur place,
//  parce que huit lecteurs les lisent là. Les colonnes BANC et ÉCRAN
//  (`banc`, `ecran`) disent ce que le LAUF 4 a JOUÉ : PASS, FAIL ou « nicht
//  gespielt », avec la preuve (l'id du geste, le fichier BEWEIS-BANC-<jour>
//  ou BEWEIS-<jour>, la ligne). Elles se lisent par
//  scripts/v10/lauf4/register-spalten.mjs, dans docs/AUTOPILOT/VT2609/LAUF-4/
//  SEULEMENT. Tant que rien n'est joué, elles valent « nicht gespielt »,
//  jamais vert. La garde de la mémoire ne change pas : elle compare la
//  colonne CODE, et un contrôle déjà vert au code qui le perd fait rougir
//  ce banc.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, statSync, utimesSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { repositoriesVon, nacktAlle } from "../../scripts/v10/gardes/g8-bildschirm-je-tuer.mjs";
import {
  SRC, KONTROLLEN, GRUENDE, RUECKWEG_WORT, KRITERIEN, balayen, zaehle,
  hilfsObjekte, hilfsFunktionen, korpusVon, signaturVon, kontrollenVon, ruferVon,
} from "../../scripts/v10/gardes/gate-sweep.mjs";
import {
  beweiseLaden, spaltenFuerTore, gruenMitBeweis, SPALTEN_GATE, SEITEN, STAENDE, OFFEN, PASS, FAIL, BLOCKED, herkunftVon,
  LAUF4_DIR, BEWEIS_ORDNER, DATEI_MUSTER,
  beweisTraegtSeinGeste, beweisZeilen, beweisZeilenLesungen, beweisZeilenEntfaltungen, beweisZeilenCacheLeeren, idDerZeile, kontrollZiele,
  HORS_BANC, RACINE as RACINE_PROJEKT, VERTS_EN_DOUTE, ENTSCHIEDENES_VERHALTEN,
  einzelparameterTore, basculeGemessen,
} from "../../scripts/v10/lauf4/register-spalten.mjs";

const ZIEL = join(SRC, "diagnose", "gate-sweep.json");

/** UNE LIGNE PAR PORTE. Le registre pèse dans le BUILD (l'écran l'importe
 *  statiquement) et se relit dans un diff : indenté à la vitest, il faisait
 *  vingt mille lignes et six cents kilo-octets ; sur une seule ligne, il
 *  serait illisible au diff. Une ligne par porte tient les deux. */
function alsJson(o, tabellen) {
  const kopf = { ...o };
  for (const t of tabellen) delete kopf[t];
  const stuecke = Object.entries(kopf).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
  for (const t of tabellen)
    stuecke.push(` ${JSON.stringify(t)}: [\n` + (o[t] || []).map((x) => "  " + JSON.stringify(x)).join(",\n") + "\n ]");
  return "{\n" + stuecke.join(",\n") + "\n}\n";
}

const TORE = balayen();
const SUMME = zaehle(TORE);

// L'EMPREINTE DES CRITÈRES vit avec la règle qu'elle signe, dans le moteur.

// La mémoire committée, si elle existe.
const ALT = existsSync(ZIEL) ? JSON.parse(readFileSync(ZIEL, "utf8")) : null;
const GLEICHE_REGEL = !!ALT && ALT.kriterien === KRITERIEN;

/** Les contrôles qui étaient VERTS et ne le sont plus. */
function rueckschritte(alt, neu) {
  if (!alt || !Array.isArray(alt.tore)) return [];
  const jetzt = new Map(neu.map((t) => [t.porte, t]));
  const raus = [];
  for (const a of alt.tore) {
    const n = jetzt.get(a.porte);
    if (!n) continue;                     // porte disparue : ce n'est pas une régression de contrôle
    for (const k of KONTROLLEN) {
      const avant = ((a.kontrollen || {})[k] || {}).stand;
      const apres = ((n.kontrollen || {})[k] || {}).stand;
      if (avant === "gruen" && apres !== "gruen") raus.push(`${a.porte} · ${k} : ${avant} → ${apres || "absent"}`);
    }
  }
  return raus;
}

const RUECK = GLEICHE_REGEL ? rueckschritte(ALT, TORE) : [];

// Wortlaut 541 : les preuves du LAUF 4, et les colonnes banc et écran qu'elles portent.
const BEWEISE = beweiseLaden();
const SPALTEN = spaltenFuerTore(TORE, BEWEISE);

// ------------------------------------------------------------
//  ① LE DÉTECTEUR D'ABORD — un banc qui ne mesure rien ne prouve rien.
// ------------------------------------------------------------

describe("GATE SWEEP · le balayage lui-même", () => {
  it("SAIN — la maison rend bien un peuple de portes, réparties sur ses modules", () => {
    expect(TORE.length, "aucune porte trouvée : le balayage est cassé").toBeGreaterThan(400);
    const module = new Set(TORE.map((t) => t.modul));
    expect(module.size, "les portes se concentrent sur trop peu de modules").toBeGreaterThan(15);
    for (const mod of ["kraftstoff", "verwaltung", "material", "lohn", "fuhrpark", "unterkunft"])
      expect(module.has(mod), `le module ${mod} n'a plus une seule porte`).toBe(true);
  });

  it("SAIN — chaque porte porte ses onze contrôles, chacun avec un état connu", () => {
    const mauvais = [];
    for (const t of TORE) {
      for (const k of KONTROLLEN) {
        const c = t.kontrollen[k];
        if (!c || !["gruen", "rot", "ohne"].includes(c.stand)) mauvais.push(`${t.porte} · ${k}`);
      }
    }
    expect(mauvais, `contrôles manquants ou illisibles : ${mauvais.slice(0, 10).join(", ")}`).toEqual([]);
    expect(SUMME.gruen + SUMME.rot + SUMME.ohne).toBe(TORE.length * KONTROLLEN.length);
  });

  it("SAIN — un vert cite TOUJOURS une ligne de source, sauf le RÜCKWEG qui cite sa porte jumelle", () => {
    const ohneBeleg = [];
    for (const t of TORE) for (const k of KONTROLLEN) {
      const c = t.kontrollen[k];
      if (c.stand !== "gruen") continue;
      if (k === "RÜCKWEG") { if (!String(c.beleg || "").startsWith(RUECKWEG_WORT)) ohneBeleg.push(`${t.porte} · ${k}`); continue; }
      if (!c.zeile || !c.beleg) ohneBeleg.push(`${t.porte} · ${k}`);
    }
    expect(ohneBeleg, `verts sans preuve : ${ohneBeleg.slice(0, 10).join(", ")}`).toEqual([]);
  });

  it("SAIN — un rouge et un « sans objet » citent TOUJOURS un motif de la légende", () => {
    const unbekannt = new Set();
    for (const t of TORE) for (const k of KONTROLLEN) {
      const c = t.kontrollen[k];
      if (c.stand === "gruen") continue;
      if (!c.grund || !GRUENDE[c.grund]) unbekannt.add(`${k} → ${c.grund || "(vide)"}`);
    }
    expect([...unbekannt], "des motifs sans légende : l'écran n'aurait rien à montrer").toEqual([]);
  });

  it("SAIN — le détecteur distingue une porte nue d'une porte complète, sur un témoin écrit ici", () => {
    // Deux portes, la même forme, tout ce qui les sépare est ÉCRIT.
    const TEMOIN = [
      'import { sSet, sGet, seriellesRepository } from "../../lib/storage.js";',
      "const kv = {",
      // Le témoin nu POSE de l'argent, et il l'écrit comme la maison l'écrit :
      // un CHAMP, avec son deux-points. L'instrument ne compte plus l'argent dont
      // on PARLE (une cloche, une ligne de Verlauf en citent sans rien poser dans
      // un mois) mais celui qu'une porte POSE — un témoin qui nommait `betrag`
      // en raccourci ne portait donc plus la matière que ④ surveille.
      // 23.09.2026 — et il EMPILE sur ce qu'il relit, sans rien refuser : c'est la
      // forme réelle d'une porte que le second clic double. Une porte qui
      // REMPLACE la clé entière par la valeur reçue (D4) ne double rien, et
      // un témoin écrit ainsi n'aurait plus rien prouvé sur ⑦.
      "  async nackt({ id, monat, betrag }) { const S = await sGet(KEY, []); await sSet(KEY, [...S, { id, monat, betrag: betrag }]); },",
      "  async voll({ id, monat, grund, rolle, schreibRechte }) {",
      "    if (!darfSchreiben(rolle, \"demo\", schreibRechte)) throw new Error(\"kein Recht\");",
      "    await monatsTor(monat, \"\");",
      "    const S = await sGet(KEY, {});",
      "    if (S[id]) throw new Error(\"bereits erledigt\");",
      "    const neu = { id: id || uid(), monat, grund };",
      "    await sSet(KEY, { ...S, [neu.id]: neu });",
      "    await logEreignis({ domaene: \"demo\", aktion: \"demo_voll\" });",
      "    await melde({ an: \"dispo:lohn\", typ: \"demo\" });",
      "  },",
      "  async vollLoeschen(id, grund) {",
      "    const S = await sGet(KEY, {});",
      "    if (!grund) throw new Error(\"Grund ist Pflicht\");",
      "    await sSet(KEY, S);",
      "    await logEreignis({ domaene: \"demo\" });",
      "  },",
      "};",
      "export const demoRepository = seriellesRepository(KEY, kv);",
      "",
    ].join("\n");
    const zeilen = TEMOIN.split("\n");
    const nz = nacktAlle(zeilen);
    const objekte = hilfsObjekte(zeilen, nz);
    const repo = repositoriesVon(TEMOIN, "src/modules/demo/repository.js")[0];
    expect(repo, "le témoin n'expose aucun repository").toBeTruthy();
    const lis = (nom) => {
      const m = repo.methoden.find((x) => x.name === nom);
      const korpus = korpusVon(m, zeilen, nz, objekte, hilfsFunktionen(zeilen, nz));
      return kontrollenVon({
        korpus, signatur: signaturVon(korpus), schreibend: true, name: nom,
        geschwister: new Set(repo.methoden.map((x) => x.name)),
      });
    };
    const nackt = lis("nackt");
    const voll = lis("voll");
    const zurueck = lis("vollLoeschen");
    // La porte nue : rouge partout où la maison attend quelque chose.
    for (const k of ["GOOD ACTOR", "WRONG ACTOR", "CLOSED MONTH", "DOUBLE CLICK", "AUDIT"])
      expect(nackt[k].stand, `le détecteur ne voit pas le manque : ${k}`).toBe("rot");
    // La porte complète : verte, et chaque vert cite sa ligne.
    for (const k of ["GOOD ACTOR", "WRONG ACTOR", "LIVE RIGHT REMOVED", "CLOSED MONTH",
      "STALE VERSION/CAS", "DOUBLE CLICK", "IDEMPOTENCE", "AUDIT", "NOTIFICATION"])
      expect(voll[k].stand, `le détecteur ne voit pas ce qui est écrit : ${k}`).toBe("gruen");
    // Elle ne défait rien : aucun motif ne lui est dû.
    expect(voll["MISSING REASON"].stand, "un motif exigé d'une porte qui ne défait rien").toBe("ohne");
    expect(voll["RÜCKWEG"].stand, "le frère `vollLoeschen` existe pourtant").toBe("gruen");
    expect(voll["RÜCKWEG"].beleg).toBe(RUECKWEG_WORT + "vollLoeschen");
    // Le retour, lui, DOIT son motif — et il n'attend pas de retour.
    expect(zurueck["MISSING REASON"].stand, "le motif « Grund ist Pflicht » n'est pas lu").toBe("gruen");
    expect(zurueck["RÜCKWEG"].stand).toBe("ohne");
  });

  it("SAIN — une façade d'une ligne hérite de l'implémentation qu'elle appelle", () => {
    // `kraftstoffRepository.annehmen` est une façade (`return kv.annehmen(...)`)
    // dont TOUT le travail vit dans l'objet `kv`. Sans la résolution, elle
    // serait muette, sans cloche et sans verrou — trois rouges faux.
    const t = TORE.find((x) => x.porte === "kraftstoffRepository.annehmen");
    expect(t, "la porte kraftstoffRepository.annehmen a disparu").toBeTruthy();
    expect(t.kontrollen["AUDIT"].stand, "la façade n'a pas retrouvé son implémentation").toBe("gruen");
    expect(t.kontrollen["AUDIT"].zeile).toBeGreaterThan(t.zeile === null ? 0 : 0);
  });
});

// ------------------------------------------------------------
//  ② LA MÉMOIRE — une porte qui perd un contrôle fait rougir la maison.
// ------------------------------------------------------------
describe("GATE SWEEP · la mémoire du fichier committé", () => {
  it("GARDE — aucune porte ne PERD un contrôle déjà vert", () => {
    // Quand la RÈGLE a changé, la garde se tait au lieu d'accuser : elle ne
    // compare que deux mesures faites avec le même mètre (voir KRITERIEN).
    if (!GLEICHE_REGEL) {
      expect(ALT === null || typeof ALT.kriterien === "string" || ALT.kriterien === undefined).toBe(true);
      return;
    }
    expect(RUECK, `régressions : ${RUECK.slice(0, 12).join(" | ")}`).toEqual([]);
  });

  it("le registre est écrit dans src/diagnose/gate-sweep.json, pour l'écran du Master", () => {
    // Une régression ne se réécrit JAMAIS : le fichier est la mémoire, et
    // une mémoire qui s'aligne sur la faute ne garde plus rien.
    expect(RUECK).toEqual([]);
    const neu = {
      erzeugtAm: new Date().toISOString(),
      quelle: "src/__tests__/gate-sweep.test.js",
      cahier: "docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md §16, bloc BF",
      kriterien: KRITERIEN,
      gruende: GRUENDE,
      kontrollen: KONTROLLEN,
      summe: SUMME,
      // Wortlaut 541 : ce que les colonnes veulent dire, ce qu'elles comptent, d'où elles viennent.
      spalten: SPALTEN_GATE,
      summeSpalten: SPALTEN.summe,
      quellenLauf4: SPALTEN.quellen,
      // 13.10.2026 — ce qui est hors registre se compte et se NOMME ici :
      // une mesure qui ne se pose nulle part ne doit pas pour autant
      // disparaitre. L'ecran du Master la montre.
      ausserRegister: SPALTEN.summeAusserRegister,
      // 13.10.2026 — d'ou vient ce qu'on lit : le lecteur, SON empreinte, la
      // fenetre lue et ce qui a ete lu. Relire sur la tete du moment ne suffit
      // pas si le producteur relisait plus vieux.
      herkunft: herkunftVon(BEWEISE),
      tore: SPALTEN.tore,
    };
    // L'horodatage ne change que si le CONTENU change : sinon chaque course
    // salirait le dépôt d'un fichier « modifié » qui dit la même chose.
    const sansDatum = (o) => JSON.stringify({ ...o, erzeugtAm: null });
    if (ALT && sansDatum(ALT) === sansDatum(neu)) return expect(ALT.tore.length).toBe(TORE.length);
    mkdirSync(dirname(ZIEL), { recursive: true });
    writeFileSync(ZIEL, alsJson(neu, ["tore"]), "utf8");
    expect(JSON.parse(readFileSync(ZIEL, "utf8")).tore.length).toBe(TORE.length);
  });
});

// ------------------------------------------------------------
//  ③ CE QUE LE BALAYAGE DIT DE LA MAISON, AUJOURD'HUI.
// ------------------------------------------------------------
describe("GATE SWEEP · ce que la maison montre", () => {
  it("le compte des portes est rendu tel qu'il est, jamais arrondi sur le cahier", () => {
    // Le cahier écrit « 604 » (bloc BF). Ce banc ne s'y aligne pas : il rend
    // le nombre MESURÉ sur la surface exportée. L'écart est expliqué dans le
    // rapport de mission, pas maquillé ici.
    expect(SUMME.portes).toBe(TORE.length);
    expect(SUMME.portes).toBeGreaterThan(400);
    expect(SUMME.portes).toBeLessThan(800);
  });

  it("les portes de lecture pure ne portent aucun rouge : rien ne leur est demandé", () => {
    const faux = TORE.filter((t) => !t.schreibend)
      .filter((t) => KONTROLLEN.some((k) => t.kontrollen[k].stand === "rot"));
    expect(faux.map((t) => t.porte), "une lecture accusée d'un manque d'écriture").toEqual([]);
  });

  it("les portes qui écrivent sont la grande majorité, et chacune a son module et sa ligne", () => {
    const schreibend = TORE.filter((t) => t.schreibend);
    expect(schreibend.length).toBeGreaterThan(TORE.length / 2);
    for (const t of TORE.slice(0, 50)) {
      expect(t.datei, `${t.porte} sans fichier`).toMatch(/^src\//);
      expect(t.zeile, `${t.porte} sans ligne`).toBeGreaterThan(0);
      expect(t.modul, `${t.porte} sans module`).toBeTruthy();
    }
  });
});

// ------------------------------------------------------------
//  ④ WORTLAUT 541 — LES COLONNES BANC ET ÉCRAN, À CÔTÉ DU CODE.
// ------------------------------------------------------------
describe("GATE SWEEP · les colonnes banc et écran du LAUF 4 (Wortlaut 541)", () => {
  it("chaque contrôle de chaque porte porte ses trois colonnes, chacune dans un état connu", () => {
    const mauvais = [];
    for (const t of SPALTEN.tore) for (const k of KONTROLLEN) {
      const c = t.kontrollen[k];
      if (!c || !["gruen", "rot", "ohne"].includes(c.stand)) mauvais.push(`${t.porte} · ${k} · code`);
      for (const s of SEITEN) if (!c || !c[s] || !STAENDE.includes(c[s].stand)) mauvais.push(`${t.porte} · ${k} · ${s}`);
    }
    expect(mauvais, mauvais.slice(0, 10).join(", ")).toEqual([]);
    for (const s of SEITEN) {
      const z = SPALTEN.summe[s];
      expect(z.pass + z.fail + z.blockiert + z.ohneObjekt + z.nichtGespielt, `le compte de la colonne ${s}`).toBe(TORE.length * KONTROLLEN.length);
    }
  });

  it("la colonne CODE est le balayage d'aujourd'hui, inchangé par les deux autres", () => {
    const parPorte = new Map(TORE.map((t) => [t.porte, t]));
    const veraendert = [];
    for (const t of SPALTEN.tore) for (const k of KONTROLLEN) {
      const { banc, ecran, ...code } = t.kontrollen[k];
      if (JSON.stringify(code) !== JSON.stringify(parPorte.get(t.porte).kontrollen[k])) veraendert.push(`${t.porte} · ${k}`);
      expect(banc).toBeTruthy();
      expect(ecran).toBeTruthy();
    }
    expect(veraendert).toEqual([]);
    expect(SPALTEN.tore.map((t) => t.porte)).toEqual(TORE.map((t) => t.porte));
  });

  it("un vert du banc ou de l'écran cite son geste, son fichier et sa ligne, et la ligne porte bien ce geste", () => {
    const faux = [];
    for (const t of SPALTEN.tore) for (const k of KONTROLLEN) for (const s of SEITEN) {
      const c = t.kontrollen[k][s];
      if (c.stand !== PASS) continue;
      if (!gruenMitBeweis(c)) { faux.push(`${t.porte} · ${k} · ${s} : vert sans preuve`); continue; }
      expect(c.beweis.datei, "le fichier de preuve porte le nom de son côté").toMatch(DATEI_MUSTER[s]);
      // La MÊME vérification, sur le même octet du même fichier ; chaque
      // fichier n'est lu qu'une fois (register-spalten.mjs, bloc du 13.10).
      if (!beweisTraegtSeinGeste(c.beweis)) faux.push(`${t.porte} · ${k} · ${s} : ${c.beweis.datei}:${c.beweis.zeile} ne porte pas ${c.beweis.geste}`);
    }
    expect(faux, faux.slice(0, 10).join(" | ")).toEqual([]);
  });

  it("GARDE — vérifier un vert ne RELIT pas son fichier : le coût suit les fichiers, pas les cellules", () => {
    // 13.10.2026, K12 — LE DÉFAUT QUE CE GARDE EMPÊCHE DE ROUVRIR. L'essai
    // ci-dessus relisait le fichier de preuve ENTIER à chaque cellule PASS :
    // 2 099 cellules pour 21 fichiers, 2,18 Go lus, 11 386 ms, à 8,6 s d'un
    // plafond qui NE MONTE PAS. Le coût grandissait avec chaque jour joué du
    // LAUF 4, donc le banc serait tombé de lui-même, et un timeout n'est pas
    // un vert. La primitive lit chaque fichier une fois ; ce garde le MESURE,
    // parce qu'une famille close sans garde se rouvre en silence.
    const dateien = BEWEISE.banc.dateien;
    expect(dateien.length, "aucun fichier de preuve au banc : ce garde ne mesurerait rien").toBeGreaterThan(0);
    beweisZeilenCacheLeeren();
    const demandes = 400;
    for (let i = 0; i < demandes; i += 1) beweisZeilen(dateien[i % dateien.length]);
    const attendu = Math.min(demandes, dateien.length);
    expect(beweisZeilenEntfaltungen(),
      `${demandes} demandes sur ${attendu} fichiers : le contenu est DÉPLIÉ à chaque demande`).toBe(attendu);
    // 15.10.2026 — LE COMPTE QUE CETTE GARDE MESURE A CHANGÉ DE NOM AVEC LA
    // CLEF. Les octets sont désormais relus à CHAQUE demande (12,1 ms pour les
    // 29 fichiers de preuve, 11,6 Mo) parce que la clef porte sur le CONTENU ;
    // ce que le cache économise est le DÉCODAGE utf8 + le découpage (216,8 +
    // 6,7 ms), soit dix-huit fois plus. La garde mesure donc l'économie
    // réelle, et le prix assumé est dans une assertion, pas un commentaire.
    expect(beweisZeilenLesungen(),
      "les octets sont lus à chaque demande : c'est le prix d'une clef qui porte sur le contenu").toBe(demandes);

    // ET LE CACHE NE SERT JAMAIS UNE MESURE PÉRIMÉE : un fichier qui change
    // en cours de course est relu. Sans cette moitié, l'économie ci-dessus
    // deviendrait un mensonge dès qu'un lot écrit une preuve pendant la course.
    const bac = mkdtempSync(join(tmpdir(), "k12-preuve-"));
    const nom = "BEWEIS-BANC-2026-11-26.jsonl";
    writeFileSync(join(bac, nom), JSON.stringify({ id: "avant" }) + "\n");
    expect(idDerZeile(beweisZeilen(nom, { dir: bac })[0])).toBe("avant");
    writeFileSync(join(bac, nom), JSON.stringify({ id: "apres" }) + "\n");
    expect(idDerZeile(beweisZeilen(nom, { dir: bac })[0]), "le cache sert une mesure périmée").toBe("apres");

    // 15.10.2026 (mesure du boss sur NTFS, reproduite par la coordination) —
    // LA COLLISION EST FORCÉE, PAS ESPÉRÉE. L'ancienne clef était
    // `taille \u0000 mtimeMs` : deux écritures de MÊME TAILLE dans la MÊME
    // milliseconde rendaient une marque identique et le cache servait une
    // mesure périmée. Le rouge était INTERMITTENT — 19 collisions sur 20 chez
    // le boss, 4 sur 20 chez la coordination, un facteur cinq — donc un rejeu
    // vert n'aurait rien prouvé. Ici la date est REPOSÉE À L'IDENTIQUE après
    // chaque écriture (`utimesSync`) et les deux contenus font le même nombre
    // d'octets : la marque de l'ancienne clef est alors identique PAR
    // CONSTRUCTION, sur tout système de fichiers, à chaque tour. Une garde qui
    // dépend de la granularité de l'horloge n'est pas une garde.
    const fest = new Date(1763000000000);
    const paar = [JSON.stringify({ id: "aaaaa" }) + "\n", JSON.stringify({ id: "bbbbb" }) + "\n"];
    expect(paar[0].length, "les deux contenus doivent faire la MÊME taille, sinon rien n'est forcé")
      .toBe(paar[1].length);
    for (let tour = 0; tour < 25; tour += 1) {
      const attenduTour = tour % 2 === 0 ? "aaaaa" : "bbbbb";
      writeFileSync(join(bac, nom), paar[tour % 2]);
      utimesSync(join(bac, nom), fest, fest);
      const stt = statSync(join(bac, nom));
      expect(`${stt.size}\u0000${stt.mtimeMs}`,
        `tour ${tour} : la collision n'est pas forcée, l'épreuve ne prouverait rien`)
        .toBe(`${paar[0].length}\u0000${fest.getTime()}`);
      expect(idDerZeile(beweisZeilen(nom, { dir: bac })[0]),
        `tour ${tour} : le cache sert une mesure périmée sous une marque de stat IDENTIQUE`)
        .toBe(attenduTour);
    }
    rmSync(bac, { recursive: true, force: true });
  });

  it("une absence d'appelant n'est jamais conclue d'un NOM : l'alias d'import est cherché", () => {
    // 13.10.2026 (trouvaille de la session S2, mesurée ici) — UN MAGASIN PEUT
    // ÊTRE ÉTALÉ DANS UN AUTRE, et alors les appelants écrivent l'ALIAS.
    //
    // `src/modules/datencenter/registerRepository.js:560-562` étale deux
    // magasins entiers : `{ ...dokumentregisterRepository,
    // ...dokumentregisterZeigerRepository }`. Un appelant écrit donc
    // `registerRepository.zeigerSetzen(`, et une recherche sur le nom RÉEL de
    // la porte ne trouvait RIEN : 12 portes du registre étaient dans ce cas.
    // La tolérance W0 d'une porte déclarée sans garde exige un appelant réel ;
    // sans l'alias, elle la refuse pour une absence qui n'existe pas.
    //
    // MESURÉ le jour du correctif : résoudre l'alias ne change AUCUN contrôle
    // du registre d'aujourd'hui (ces douze portes sont gardées à l'export et
    // n'avaient pas besoin de la tolérance). Le piège était donc latent, et ce
    // banc est là pour qu'il ne se rouvre pas en silence : ce que le crible
    // conclut d'un nom, il le conclut faux sur tout module aliasé.
    const rufer = ruferVon(SRC);
    const alias = "registerRepository.zeigerSetzen";
    const echt = "dokumentregisterZeigerRepository.zeigerSetzen";
    const sousAlias = rufer.get(alias);
    expect(sousAlias && sousAlias.size, `aucun appelant sous l'alias « ${alias} » : la source a changé, relire ce banc`).toBeGreaterThan(0);
    const sousNom = rufer.get(echt);
    expect(sousNom && sousNom.size, `« ${echt} » n'a aucun appelant sous son vrai nom : l'alias n'est plus cherché`).toBeGreaterThan(0);
    // Et les deux listes disent les MÊMES fichiers : c'est le même appel.
    expect([...sousNom].sort()).toEqual([...sousAlias].sort());
  });

  it("aucune preuve du LAUF 4 ne nomme une porte ou un contrôle inconnus : rien ne se perd en silence", () => {
    // Une porte hors registre mais SIGNEE dans TORE-AUSSER-REGISTER.json n'est
    // pas perdue en silence : la liste d'exclusions est son acte (12.10). Tout
    // le reste, un controle inconnu en tete, reste un rouge.
    //
    // 13.10.2026, MESURE QUI A CHANGE CETTE REGLE. Sur le rejeu de K2 (6 773
    // lignes), 419 lignes nomment une porte absente du registre, sur 40 noms
    // dont 39 etaient deja signes. La signature les excusait TOUTES ; or onze
    // d'entre elles portaient une REPONSE DE L'APP (4 PASS et 7 FAIL) sur huit
    // portes que le registre n'a pas. Quatre verts et sept rouges reellement
    // joues ne se voyaient donc nulle part : la signature rendait le nom
    // legitime et laissait tomber la mesure, ce que ce banc existe justement
    // pour empecher.
    //
    // Quatre regles, donc, la ou il n'y en avait qu'une :
    //   ① tout ce qui est hors registre est COMPTE et NOMME dans la tete du
    //      registre, que son nom soit signe ou non ;
    //   ② une REPONSE DE L'APP portee par un nom hors registre est un rouge
    //      DUR : aucune signature ne couvre la perte d'une mesure ;
    //   ③ un NOM NOUVEAU reste un rouge, signe ou bloque : c'est le
    //      declencheur que la coordination s'est donne, et il reste entier ;
    //   ④ une valeur qui n'est pas un nom de porte ne se signe pas ; elle est
    //      nommee dans le registre avec le motif que le joueur a ecrit, et
    //      rapportee a qui l'a produite. Signer « logEreignis
    //      (src/lib/verlauf.js) » comme une porte ecrirait la faute deux fois
    //      au lieu de la corriger.
    const AUSSER = JSON.parse(readFileSync(join(LAUF4_DIR, "TORE-AUSSER-REGISTER.json"), "utf8"));
    const gezeichnet = new Set(AUSSER.tore.map((t) => t.tor));
    for (const s of SEITEN) {
      const liste = SPALTEN.ausserRegister[s];
      // ① aucune ligne hors registre n'echappe au compte : les phrases du banc
      //    et les objets du registre disent la MEME chose, ligne pour ligne.
      const phrases = SPALTEN.verwaist[s].filter((v) => /porte inconnue|ce n'est pas un nom de porte/.test(v));
      expect(liste.length, `${s} : ${phrases.length} phrase(s) hors registre pour ${liste.length} ligne(s) comptée(s)`).toBe(phrases.length);
      const summe = SPALTEN.summeAusserRegister[s];
      expect(summe.zeilen).toBe(liste.length);
      expect(summe.mitVerdikt + summe.blockiert + summe.nichtGespielt).toBe(liste.length);
      // ② une REPONSE DE L'APP portee par une porte hors registre ne se pose
      //    dans aucune cellule : elle doit donc etre NOMMEE dans la tete du
      //    registre, avec sa porte, son fichier et sa ligne, et son nom doit
      //    etre signe. Mesure du 13.10 : onze lignes (4 PASS, 7 FAIL) sur huit
      //    portes. Le rouge dur serait injuste ici — il exigerait huit portes
      //    neuves dans l'app pour une faute qui n'est pas la sienne — mais le
      //    SILENCE serait pire : c'est la visibilite qui est exigee, et elle
      //    se verifie, nom par nom.
      const perdu = liste.filter((x) => x.stand === PASS || x.stand === FAIL);
      for (const x of perdu) {
        expect(x.name, "une réponse perdue sans sa porte").toBeTruthy();
        expect(x.datei, `${x.name} : une réponse perdue sans son fichier`).toMatch(DATEI_MUSTER[s]);
        expect(Number.isInteger(x.zeile) && x.zeile > 0, `${x.name} : une réponse perdue sans sa ligne`).toBe(true);
        expect(gezeichnet.has(x.name), `${x.name} : une réponse de l'app sur une porte hors registre NON signée`).toBe(true);
        const n = summe.namen.find((y) => y.name === x.name);
        expect(n && n.mitVerdikt > 0, `${x.name} : la tête du registre ne dit pas qu'une réponse y a été jouée`).toBe(true);
      }
      expect(summe.mitVerdikt, `${s} : le compte des réponses perdues`).toBe(perdu.length);
      // ③ un nom de porte nouveau : rouge jusqu'a sa signature.
      const neu = [...new Set(liste.filter((x) => x.istName && !gezeichnet.has(x.name)).map((x) => x.name))];
      expect(neu, `${s} : porte(s) hors registre non signée(s) : ${neu.join(" | ")}`).toEqual([]);
      // ④ une valeur qui n'est pas un nom n'est jamais signee, et jamais verte.
      for (const x of liste.filter((y) => !y.istName)) {
        expect(gezeichnet.has(x.name), `une valeur qui n'est pas un nom de porte est signée : « ${x.name} »`).toBe(false);
        expect(x.grund, `${x.datei}:${x.zeile} : « ${x.name} » sans le motif de son joueur`).toBeTruthy();
      }
      // Le reste des phrases (controle inconnu, empreinte perimee) reste rouge.
      const andere = SPALTEN.verwaist[s].filter((v) => !/porte inconnue|ce n'est pas un nom de porte/.test(v));
      expect(andere, `${s} : ${andere.slice(0, 6).join(" | ")}`).toEqual([]);
    }
  });

  it("un refus du monde n'est pas un rouge de l'app : BLOCKED porte son motif, et sans motif il reste rouge", () => {
    // Mesure du 13.10 sur le rejeu de K2 : des 13 343 cibles de controle que
    // les preuves posent, 6 115 (45,8 %) ne sont PAS une reponse de l'app —
    // 4 065 NICHT_SPIELBAR, 1 826 MONDE, 224 FEHLER (le banc a leve). Les
    // compter en rouge accusait l'app de ce que le monde n'avait pas seme et
    // noyait les vrais rouges : 901 rouges mesures contre 3 938 annonces.
    for (const s of SEITEN) {
      const zellen = SPALTEN.tore.flatMap((t) => KONTROLLEN.map((k) => ({ t, k, c: t.kontrollen[k][s] })));
      const bloque = zellen.filter((x) => x.c.stand === BLOCKED);
      expect(SPALTEN.summe[s].blockiert).toBe(bloque.length);
      for (const x of bloque) {
        // Un BLOCKED sans motif reste rouge : c'est la regle de l'audit M6, et
        // elle vaut pour les deux registres.
        expect(x.c.beweis && x.c.beweis.grund, `${x.t.porte} · ${x.k} · ${s} : un bloqué sans motif`).toBeTruthy();
        expect(x.c.beweis.datei, `${x.t.porte} · ${x.k} · ${s} : un bloqué sans son fichier`).toMatch(DATEI_MUSTER[s]);
      }
      // Un vrai rouge ne se cache jamais derriere un bloque : une cellule
      // rouge cite un statut, et ce statut n'est pas un motif de blocage.
      for (const x of zellen.filter((y) => y.c.stand === FAIL).slice(0, 200)) {
        expect(x.c.beweis, `${x.t.porte} · ${x.k} · ${s} : un rouge sans preuve`).toBeTruthy();
      }
    }
  });

  it("GARDE — une dette ouverte sur les verts interdit de citer un compte de verts, et chaque dette porte son motif", () => {
    // 15.10.2026, consigne de la coordination : « AUCUNE PORTE DE PHASE NE SE
    // DÉCLARE VERTE TANT QUE CES LIGNES NE SONT PAS CORRIGÉES OU MARQUÉES », et
    // « un vert faux dans un chiffre est pire qu'un trou dans le chiffre ».
    //
    // Ce banc rend cette consigne MÉCANIQUE au lieu de la laisser à la
    // mémoire d'un lecteur : tant qu'une dette est ouverte, la tête du
    // registre porte `gruenZitierbar: false`, et chaque dette doit porter de
    // quoi être jugée — son motif, sa date, son propriétaire, et ce qui la
    // refermerait. Une dette sans motif serait un trou sans explication, donc
    // le pire des deux mondes.
    expect(VERTS_EN_DOUTE.length, "plus aucune dette déclarée : relire les mesures avant de les supprimer").toBeGreaterThan(0);
    for (const d of VERTS_EN_DOUTE) {
      expect(d.id, "une dette sans nom").toBeTruthy();
      expect(d.grund, `${d.id} : une dette sans motif`).toBeTruthy();
      expect(d.datum, `${d.id} : une dette sans date`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(d.besitzer, `${d.id} : une dette sans propriétaire ne se referme jamais`).toBeTruthy();
      expect(d.aufloesung, `${d.id} : une dette sans ce qui la refermerait`).toBeTruthy();
    }
    // Le mécanisme est CÂBLÉ, pas décoratif : le drapeau suit les dettes.
    const offen = VERTS_EN_DOUTE.filter((d) => d.offen).map((d) => d.id);
    expect(SPALTEN.vertsEnDoute.offen).toEqual(offen);
    expect(SPALTEN.vertsEnDoute.gruenZitierbar,
      `dettes ouvertes (${offen.join(", ")}) et pourtant les verts se citent`).toBe(offen.length === 0);
    // Et le compte des cellules mises en doute est MONTRÉ, pour que personne
    // n'ait à le deviner — quand la portée est bornée par des portes.
    for (const p of SPALTEN.vertsEnDoute.proDette) {
      const d = VERTS_EN_DOUTE.find((x) => x.id === p.id);
      if (d.tore) expect(p.zellen, `${p.id} : la portée est bornée mais rien n'est compté`).toBeGreaterThanOrEqual(0);
      else expect(p.hinweis, `${p.id} : portée non bornée et non expliquée`).toBeTruthy();
    }
    // 15.10.2026 — UNE TRANSITION ANNONCÉE DOIT ÊTRE DANS LE REGISTRE, PAS
    // SEULEMENT DANS MA SOURCE.
    //
    //  POURQUOI CETTE GARDE EXISTE. Le correctif ③ de K2 fera tomber 84 verts
    //  en abstentions motivées au prochain rejeu. Qui comparera les deux
    //  rejeux SANS la cause conclura à une régression — la maison a payé
    //  quatre fois cette nuit un chiffre lu sans sa cause. La phrase ne vaut
    //  donc que si elle voyage AVEC le registre, parce que ce lecteur-là
    //  n'ouvre pas `register-spalten.mjs`.
    //
    //  ET UNE DETTE NE SE FERME PAS SUR UNE ANNONCE. Tant que le socle que je
    //  lis ne porte pas le correctif, la dette reste `offen` : basculer sur
    //  une annonce déclarerait citables des verts produits AVANT lui.
    for (const d of VERTS_EN_DOUTE) {
      if (!d.korrektivGemeldet) continue;
      const p = SPALTEN.vertsEnDoute.proDette.find((x) => x.id === d.id);
      expect(p && p.korrektivGemeldet,
        `${d.id} : un correctif est annoncé en amont et le registre ne le dit pas`).toBeTruthy();
      expect(d.korrektivGemeldet.von, `${d.id} : un correctif annoncé sans sa source`).toBeTruthy();
      expect(d.korrektivGemeldet.am, `${d.id} : un correctif annoncé sans sa date`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      // 15.10.2026 — CETTE CLAUSE NE VAUT QUE POUR UNE DETTE SANS BASCULE
      // MESURÉE, et c'est mon propre succès qui l'a bornée. MESURÉ ICI :
      // RELEVE-SANS-LE-RENDU annonce un correctif et n'a PAS de bloc
      // `bascule` — c'est cette clause, et elle seule, qui l'empêche de se
      // fermer sur une annonce. GRUEN-OHNE-GELESENE-SCHRIFT, elle, EN a un :
      // son `offen` n'est plus une déclaration mais la DÉRIVATION des deux
      // jambes, et ⑳ bis la juge sur la paire mesurée. Garder `toBe(true)`
      // ici l'exigerait ouverte même quand les deux jambes sont remplies :
      // deux clauses qui ne peuvent plus être vraies ensemble dès que la
      // dérivation réussit, dont l'une SUPPOSE et l'autre MESURE. On garde
      // celle qui mesure, et on ne retire rien à celles qui n'ont pas de
      // quoi être mesurées.
      if (!d.korrektivGemeldet.bascule) {
        expect(d.offen,
          `${d.id} : fermée sur une ANNONCE et sans bascule mesurée — le correctif doit être dans le socle lu, et un rejeu l'avoir produit`).toBe(true);
      }
      if (d.uebergang) {
        expect(p.uebergang && p.uebergang.satz,
          `${d.id} : la transition ne voyage pas avec le registre`).toBeTruthy();
        expect(p.uebergang.satz,
          `${d.id} : une transition qui ne dit pas que c'est un PROGRÈS se lira comme une rechute`).toMatch(/PROGRÈS/);
      }
    }
  });

  it("⑳ GARDE — la famille de l'enveloppe EST la dérivation, et la garde prouve qu'elle RÉPOND à ses entrées", async () => {
    // 15.10.2026 — CETTE GARDE A CHANGÉ DE TRAVAIL, ET C'EST LE VERDICT A2
    // `8c066f5df` QUI ME L'A FAIT VOIR. K2 M'AVAIT PRÉVENUE AVANT DE LIVRER.
    //
    //  AVANT : le registre portait une liste écrite à la main et cette garde
    //  redérivait pour la comparer. Un cran de trop — le littéral restait ce
    //  que les LECTEURS du registre lisent, et la garde ne faisait que crier
    //  après coup. Le nom de cette garde disait « une liste écrite à la main
    //  ne décide de rien » PENDANT QUE la liste décidait.
    //
    //  MAINTENANT : `dette.tore` EST la dérivation (`einzelparameterTore`).
    //  Comparer la dérivation à elle-même ne prouverait rien, alors cette
    //  garde prouve autre chose, et de plus fort : que la valeur RÉPOND À SES
    //  ENTRÉES. Une constante déguisée en dérivation passerait l'ancienne
    //  garde et échoue celle-ci.
    const { FAKTEN } = await import(join(RACINE_PROJEKT, "scripts", "v10", "lauf4", "kontrollen.mjs"));
    const dette = VERTS_EN_DOUTE.find((d) => d.id === "EINZELPARAMETER-HUELLE");
    expect(dette, "la dette EINZELPARAMETER-HUELLE a disparu").toBeTruthy();
    expect(dette.herleitung, "une liste sans la commande qui la refait").toBeTruthy();

    // ① CE QU'ELLE REND AUJOURD'HUI, et chaque membre revérifié sur SES DEUX
    //    jambes depuis les sources — pas depuis le registre.
    const famille = dette.tore;
    expect(Array.isArray(famille) && famille.length > 0,
      "la dérivation ne rend plus de famille : la dette n'a plus de portée mesurée").toBe(true);
    const parPorte = new Map(TORE.map((t) => [t.porte, t]));
    const paramVon = (porte) => {
      const t = parPorte.get(porte); if (!t) return null;
      const texte = readFileSync(join(RACINE_PROJEKT, t.datei), "utf8").split("\n");
      const m = /\(\s*([A-Za-z_$][\w$]*)\s*\)/.exec(texte[t.zeile - 1] || "");
      return m ? m[1] : null;
    };
    // Le mode d'appel RÉEL, lu au relevé : le défaut n'existe qu'en
    // `modus: "objet"`, où le banc passe UN SEUL argument (l'eingabe entière),
    // donc `{n: valeur}` arrive dans `n` et le DOUBLE. `beweiseLaden` laisse
    // tomber `aufruf` : on lit les fichiers BRUTS, par la primitive mémoïsée.
    const objetModus = new Set();
    for (const datei of BEWEISE.banc.dateien) {
      for (const l of beweisZeilen(datei)) {
        if (!l.trim()) continue;
        let o; try { o = JSON.parse(l); } catch { continue; }
        if (o.aufruf && o.aufruf.modus === "objet" && o.tor) objetModus.add(o.tor);
      }
    }
    for (const porte of famille) {
      const f = FAKTEN[porte];
      expect(f, `${porte} : rendue par la dérivation mais absente de FAKTEN`).toBeTruthy();
      const last = Object.keys(f.eingabe || {}).filter((k) => k !== "basis");
      expect(last.length, `${porte} : la charge n'a plus une seule clef (${last.join(",")})`).toBe(1);
      expect(last[0], `${porte} : la clef de charge ne porte plus le nom du paramètre unique`).toBe(paramVon(porte));
      expect(objetModus.has(porte),
        `${porte} : plus aucun appel en modus "objet" au relevé — le défaut n'existe qu'à cet appel-là`).toBe(true);
    }

    // ② ET LA PREUVE QU'ELLE DÉRIVE : on lui donne un relevé AMPUTÉ d'une des
    //    portes de la famille, et la famille doit RÉTRÉCIR d'exactement elle.
    //    Une constante rendrait la même liste et cette garde rougirait.
    const victime = famille[0];
    const ampute = einzelparameterTore(TORE.filter((t) => t.porte !== victime));
    expect([...ampute].sort(),
      `la dérivation ne répond pas à son relevé : amputée de ${victime}, elle rend la même famille — c'est une constante déguisée`)
      .toEqual(famille.filter((p) => p !== victime).sort());
  });

  it("⑳ bis GARDE — les deux jambes de la bascule SONT mesurées, et `offen` se dérive d'elles", () => {
    // 15.10.2026 — CE QUE CE BOOLÉEN COÛTAIT À QUELQU'UN D'AUTRE.
    //
    //  `jambeBErfuellt: false` était écrit à la main. Le rejeu de K2 fait
    //  passer sa seconde jambe de 0 à 120 — et mon registre n'aurait pas
    //  bougé, donc K2 restait hors du train EN ATTENDANT MA MAIN. Une dette
    //  dont la fermeture dépend de ma disponibilité n'est pas une mesure,
    //  c'est un verrou.
    //
    //  Les deux jambes et `offen` sont maintenant dérivés. Cette garde ne
    //  compare donc plus un littéral à une mesure : elle prouve que la mesure
    //  RÉPOND, dans les deux sens, et que `offen` suit.
    for (const d of VERTS_EN_DOUTE) {
      const b = d.korrektivGemeldet && d.korrektivGemeldet.bascule;
      if (!b) continue;

      // ① LA JAMBE (a), REVÉRIFIÉE DEPUIS LA SOURCE DU BANC.
      const prueferQuelle = readFileSync(
        join(RACINE_PROJEKT, "scripts", "v10", "lauf4", "banc", "pruefer.mjs"), "utf8");
      expect(b.jambeAErfuellt,
        `${d.id} : la jambe (a) dérivée ne suit plus la source de pruefer.mjs`)
        .toBe(prueferQuelle.includes("passageOhneSchrift"));

      // ② LA JAMBE (b), REVÉRIFIÉE DANS LA DONNÉE — jamais sur une date de
      //    fichier : une date dit quand on a écrit, pas ce qu'on a écrit.
      let bMesure = false;
      for (const datei of BEWEISE.banc.dateien) {
        if (beweisZeilen(datei).some((l) => l.includes(b.marke))) { bMesure = true; break; }
      }
      expect(b.jambeBErfuellt,
        `${d.id} : la jambe (b) dérivée ne suit plus les preuves`).toBe(bMesure);

      // ③ ET LA PREUVE QU'ELLE RÉPOND, DANS LES DEUX SENS. C'est elle qui
      //    garantit qu'au rejeu de K2 la jambe basculera TOUTE SEULE.
      const present = basculeGemessen("lohnExportRepository");
      expect(present.jambeBErfuellt,
        "la jambe (b) ne voit pas un motif qui EST dans les preuves : elle ne mesure rien").toBe(true);
      const absent = basculeGemessen("motif-que-personne-n-a-jamais-ecrit-K12");
      expect(absent.jambeBErfuellt,
        "la jambe (b) voit un motif qui n'est PAS dans les preuves : elle rend vrai sans lire").toBe(false);

      // ④ ET `offen` SE DÉRIVE DES DEUX JAMBES. Ni une de moins, ni
      //    « c'est annoncé » : la dette est ouverte tant que les deux ne sont
      //    pas remplies, et elle se fermera sans qu'une main y revienne.
      expect(d.offen,
        `${d.id} : jambes (a)=${b.jambeAErfuellt} (b)=${b.jambeBErfuellt} — la dette doit être ${!(b.jambeAErfuellt && b.jambeBErfuellt)}`)
        .toBe(!(b.jambeAErfuellt && b.jambeBErfuellt));
    }
  });

  it("㉒ GARDE — un rouge qui cite un comportement DÉCIDÉ porte des citations qui existent, et la cellule reste rouge", () => {
    // 15.10.2026 — POURQUOI, ET J'AVAIS ÉCRIT LE CONTRAIRE LA VEILLE.
    //
    //  J'ai publié qu'« un export rejoué qui ajoute une seconde ligne d'export
    //  est un vrai constat ». FAUX : l'export REMPLACE et le DIT (décision
    //  28), rien n'est détruit, et la maison a rencontré ce cas à l'écran puis
    //  corrigé LE DÉTECTEUR et non le dépôt. Mon rouge était juste comme
    //  MESURE et faux comme VERDICT, et je l'avais routé à D2 comme un défaut.
    //
    //  CE BANC NE REPEINT RIEN : la loi du 13.10 garde le FAIL nommé. Il
    //  vérifie que chaque citation EXISTE — une citation non vérifiée est
    //  exactement ce que ce registre existe pour empêcher.
    expect(ENTSCHIEDENES_VERHALTEN.length,
      "plus aucun comportement décidé déclaré : relire avant de supprimer").toBeGreaterThan(0);
    for (const e of ENTSCHIEDENES_VERHALTEN) {
      expect(e.datum, `${e.anker} : sans date`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(e.entscheidung, `${e.anker} : sans la décision qu'il cite`).toBeTruthy();
      expect(e.belege.length, `${e.anker} : sans citation`).toBeGreaterThan(0);
      // UNE CITATION SE VÉRIFIE PAR SON TEXTE, PAS PAR SON NUMÉRO. J'ai cité
      // `aufrufer.mjs:2495`, M4 `:2322`, et la ligne est au `:2499` ici : un
      // numéro dérive à chaque fonte, un fragment attendu rougit quand il
      // dérive. C'est la différence entre corriger un cas et fermer la cause.
      for (const b of e.belege) {
        const abs = join(RACINE_PROJEKT, b.datei);
        expect(existsSync(abs), `${e.anker} : la citation ${b.datei} n'existe pas`).toBe(true);
        expect(b.note, `${e.anker} : ${b.datei} citée sans dire ce qu'elle prouve`).toBeTruthy();
        if (b.erwartet) {
          expect(readFileSync(abs, "utf8").includes(b.erwartet),
            `${e.anker} : ${b.datei} ne dit plus « ${b.erwartet} » — la citation a dérivé`).toBe(true);
        }
      }
      // ET LA CELLULE RESTE ROUGE : nommer n'est pas repeindre.
      const abdeckungPfad = join(RACINE_PROJEKT, "src", "diagnose", "seiten-abdeckung.json");
      const abdeckung = existsSync(abdeckungPfad)
        ? JSON.parse(readFileSync(abdeckungPfad, "utf8")) : { zeilen: [] };
      const z = (abdeckung.zeilen || []).find((x) => x.anker === e.anker);
      if (z && z.banc) {
        expect(z.banc.stand,
          `${e.anker} : le registre a été repeint — un comportement décidé se NOMME, il ne se blanchit pas`).toBe("FAIL");
      }
    }
  });

  it("㉓ GARDE — l'étage 3 cherche dans le corps RASSEMBLÉ, et un témoin écrit ici le prouve dans les deux sens", () => {
    // 15.10.2026 — CE QUE CETTE GARDE TIENT, ET POURQUOI ELLE EXISTE.
    //
    //  `korpusVon` monte trois étages : les appels directs de la façade, les
    //  méthodes du même objet (cherchées dans `zweiteRunde`, le corps DÉJÀ
    //  rassemblé), puis jusqu'à six fonctions de module. L'étage 3 cherchait
    //  ses noms dans la FAÇADE SEULE : une fonction appelée depuis un corps
    //  délégué n'était donc jamais ramassée, et l'écriture qu'elle porte était
    //  invisible au texte alors que l'arbre la voyait. C'était la famille A des
    //  écarts de verdict de K1.
    //
    //  ET J'AVAIS D'ABORD ÉCRIT LA CAUSE DE TRAVERS : « l'arbre voit une
    //  écriture un cran plus loin que ne descend `korpusVon` ». Faux — le
    //  balayage descend bien trois étages (2,6 segments en moyenne). Ce
    //  n'était pas une PROFONDEUR, c'était une ASYMÉTRIE entre deux étages
    //  qui cherchent la même chose dans deux textes différents.
    //
    //  LE TÉMOIN EST ÉCRIT ICI, donc il ne dérive avec aucun fichier de la
    //  maison : `trace(` n'apparaît NULLE PART dans les lignes propres de la
    //  façade, et seulement dans le corps délégué. Les deux sens sont donc
    //  tenus par construction — si l'étage 3 repasse sur `fassade`, la
    //  définition de `trace` sort du corpus et cette garde rougit.
    const TEMOIN = [
      'import { sSet, sGet } from "../../lib/storage.js";',
      "async function trace(e) {",
      '  const { logEreignis } = await import("../../lib/verlauf.js");',
      '  await logEreignis({ domaene: "demo", ...e });',
      "}",
      "const kv = {",
      "  async aendern({ id, grund }) {",
      '    if (!grund) throw new Error("Grund ist Pflicht");',
      "    const S = await sGet(KEY, {});",
      '    await trace({ aktion: "demo_geaendert", ref: id, vorher: S[id] });',
      "  },",
      "};",
      "export const demoRepository = {",
      "  async aendern(e) { return kv.aendern(e); },",
      "};",
      "",
    ].join("\n");
    const zeilen = TEMOIN.split("\n");
    const nz = nacktAlle(zeilen);
    const repo = repositoriesVon(TEMOIN, "src/modules/demo/repository.js")[0];
    expect(repo, "le témoin n'expose aucun repository").toBeTruthy();
    const m = repo.methoden.find((x) => x.name === "aendern");
    expect(m, "le témoin n'expose pas sa porte").toBeTruthy();
    const korpus = korpusVon(m, zeilen, nz, hilfsObjekte(zeilen, nz), hilfsFunktionen(zeilen, nz));

    // ① LE PRÉALABLE : la façade ne nomme PAS `trace`. Sans cela le témoin
    //    prouverait l'étage 1 et non l'étage 3, et la garde serait décorative.
    const eigen = korpus.filter((z) => !z.seg).map((z) => z.txt).join("\n");
    expect(/\btrace\s*\(/.test(eigen),
      "préalable rompu : la façade du témoin nomme `trace`, le témoin ne prouve plus l'étage 3").toBe(false);

    // ② LA MESURE : la définition de `trace` est dans le corpus, donc
    //    l'étage 3 a cherché dans le corps rassemblé et non dans la façade.
    const alles = korpus.map((z) => z.txt).join("\n");
    expect(/async function trace\s*\(/.test(alles),
      "l'étage 3 ne ramasse plus une fonction appelée depuis un corps délégué : l'asymétrie est revenue").toBe(true);
    expect(/\blogEreignis\s*\(/.test(alles),
      "l'écriture portée par la fonction de module est redevenue invisible au texte").toBe(true);

    // ③ LES SEPT QUE LA POSE A FAIT APPARAÎTRE, chacune avec sa chaîne.
    //    Elles ne sont pas une liste de confort : leur écriture se RELIT ici,
    //    et le segment où elle vit dit par où elle a été atteinte.
    const SEPT = [
      "sonstigeAntraegeRepository.mitarbeiterEntfernt",
      "sonstigeAntraegeRepository.schichtStorniert",
      "sonstigeAntraegeRepository.schichtenAbgleichen",
      "notificationsRepository.ablehnen",
      "notificationsRepository.bestaetigen",
      "notificationsRepository.markUngelesen",
      "notificationsRepository.quittungZuruecknehmen",
    ];
    const MARKE = /\bsSet\s*\(|\bsRemove\s*\(|\bsDel\s*\(|\bsSeriell\s*\(|\.setItem\s*\(|\blogEreignis\s*\(|\bsaveFile\s*\(|\bschreiben\s*\(/;
    const mitKorpus = balayen(SRC, { mitKorpus: true });
    for (const n of SEPT) {
      const t = mitKorpus.find((x) => x.porte === n);
      expect(t, `${n} a disparu du relevé`).toBeTruthy();
      expect(t.schreibend, `${n} n'est plus comptée écrivante : la pose a été défaite`).toBe(true);
      const ecrit = t.korpus.filter((z) => MARKE.test(z.txt));
      expect(ecrit.length, `${n} : plus aucune marque d'écriture à son corpus`).toBeGreaterThan(0);
      // L'ÉCRITURE VIT DANS UN SEGMENT DÉLÉGUÉ, jamais dans la façade : c'est
      // exactement ce que l'ancienne règle manquait.
      expect(ecrit.every((z) => !!z.seg),
        `${n} : la marque d'écriture est dans la façade — cette porte n'avait pas besoin de la pose`).toBe(true);
    }

    // ④ ET L'EMPREINTE LE DIT. Une règle de lecture qui change sans le dire
    //    laisse comparer deux registres faits avec deux mètres différents.
    expect(JSON.parse(KRITERIEN).gelernt,
      "la règle a changé et l'empreinte ne le dit pas").toContain("durchgereichterKorpus");
  });

  it("\u3254 GARDE — une constante d'une ligne s'arr\u00eate sur sa ligne, et une porte `nurLesen` se juge sur ce QU'ELLE APPELLE", () => {
    // 15.10.2026 — DEUX R\u00c8GLES, ET LES DEUX CORRIGENT UNE MESURE FAUSSE.
    //
    //  \u2460 LA BORNE. `hilfsFunktionen` donnait \u00e0 une constante d'une ligne une
    //  fin courant jusqu'au PROCHAIN point-virgule, et si une accolade passait
    //  entre-temps, jusqu'\u00e0 son accolade fermante. `const gelesen = (l) =>
    //  lehreGelesen(l);` recevait une borne 105 lignes plus bas et avalait
    //  trois S\u0152URS \u00e9crivantes. C'est l'artefact que K1 avait vu sur
    //  `lehrenRepository.holen`, et sa cause n'\u00e9tait pas « le corps rassembl\u00e9
    //  va trop loin » : la fin de la fonction \u00e9tait FAUSSE.
    //
    //  \u2461 L'APPEL. Pour une porte d\u00e9clar\u00e9e `nurLesen`, le pr\u00e9dicat n'est ni
    //  la d\u00e9claration ni le corps rassembl\u00e9 : c'est ce que le corps PROPRE
    //  appelle. J'avais nomm\u00e9 cette dette dans g8 et refus\u00e9 de l'\u00e9largir sans
    //  pr\u00e9dicat ; K1 l'a mesur\u00e9 ligne par ligne, et il ferme les deux cas
    //  sans rouvrir l'artefact.
    //
    //  LE T\u00c9MOIN EST \u00c9CRIT ICI, donc il ne d\u00e9rive avec aucun fichier.
    const TEMOIN = [
      'import { sSet, sGet, seriellesRepository } from "../../lib/storage.js";',
      "const KEY = \"state:demo\";",
      // La constante d'une ligne : sans accolade, et SUIVIE d'une s\u0153ur qui
      // \u00e9crit. Avec l'ancienne borne, elle avalait cette s\u0153ur.
      "const gelesen = (l) => formeVon(l);",
      "const kv = {",
      "  async holen(id) {",
      "    const S = await sGet(KEY, null);",
      "    return gelesen(S && S[id]);",
      "  },",
      "  async setzen(id, v) {",
      "    const S = await sGet(KEY, {});",
      "    await sSet(KEY, { ...S, [id]: v });",
      "  },",
      "  async uebersicht() {",
      "    const S = await sGet(KEY, {});",
      "    const neu = { ...S, gesehen: true };",
      "    await sSet(KEY, neu);",
      "    return neu;",
      "  },",
      "};",
      "export const demoRepository = {",
      "  async holen(id) { return kv.holen(id); },",
      "  async setzen(id, v) { return kv.setzen(id, v); },",
      "  async uebersicht() { return kv.uebersicht(); },",
      "};",
      "",
    ].join("\n");
    const zeilen = TEMOIN.split("\n");
    const nz = nacktAlle(zeilen);
    const fns = hilfsFunktionen(zeilen, nz);

    // \u2460 LA BORNE : `gelesen` est \u00e0 la ligne 3 et s'arr\u00eate \u00e0 la ligne 3.
    const g = fns.get("gelesen");
    expect(g, "la constante d'une ligne a \u00e9t\u00e9 PERDUE de la table des fonctions").toBeTruthy();
    expect(g.zeile, "la constante d'une ligne n'est plus trouv\u00e9e \u00e0 sa ligne").toBe(3);
    expect(g.bis,
      "la borne d'une constante d'une ligne court de nouveau au-del\u00e0 d'elle : elle avale les s\u0153urs \u00e9crivantes qui suivent").toBe(3);

    const repo = repositoriesVon(TEMOIN, "src/modules/demo/repository.js")[0];
    expect(repo, "le t\u00e9moin n'expose aucun repository").toBeTruthy();
    const korpusDe = (nom) => korpusVon(
      repo.methoden.find((x) => x.name === nom), zeilen, nz, hilfsObjekte(zeilen, nz), fns);
    const MARKE = /\bsSet\s*\(|\bsRemove\s*\(|\bsDel\s*\(|\bsSeriell\s*\(|\.setItem\s*\(|\blogEreignis\s*\(|\bsaveFile\s*\(|\bschreiben\s*\(/;
    const txt = (k, filtre) => k.filter(filtre).map((z) => z.txt).join("\n");

    // La lecture pure : rien de ce qu'elle APPELLE n'\u00e9crit.
    const kHolen = korpusDe("holen");
    expect(MARKE.test(txt(kHolen, (z) => z.vomEigenen)),
      "la lecture pure du t\u00e9moin appelle maintenant une \u00e9criture : l'artefact des s\u0153urs est revenu").toBe(false);

    // La d\u00e9l\u00e9gation R\u00c9ELLE : son corps propre n'\u00e9crit pas, mais ce qu'il
    // APPELLE \u00e9crit — et c'est exactement `materialRepository.uebersicht`.
    const kUeber = korpusDe("uebersicht");
    expect(MARKE.test(txt(kUeber, (z) => !z.seg)),
      "pr\u00e9alable rompu : la fa\u00e7ade du t\u00e9moin \u00e9crit elle-m\u00eame, la d\u00e9l\u00e9gation ne prouve plus rien").toBe(false);
    expect(MARKE.test(txt(kUeber, (z) => z.vomEigenen)),
      "une d\u00e9l\u00e9gation r\u00e9elle n'est plus suivie : `vomEigenen` ne porte plus ce que le corps propre appelle").toBe(true);

    // \u2461 LE PR\u00c9DICAT, SUR LE RELEV\u00c9 R\u00c9EL. Les deux portes que l'appel
    //    ajoute, chacune avec sa ligne d'\u00e9criture relue.
    const tore = balayen(SRC, { mitKorpus: true });
    for (const [nom, ligne] of [["materialRepository.uebersicht", 216], ["planungRepository.readWeek", 515]]) {
      const t = tore.find((x) => x.porte === nom);
      expect(t, `${nom} a disparu du relev\u00e9`).toBeTruthy();
      expect(t.schreibend, `${nom} n'est plus compt\u00e9e \u00e9crivante : le pr\u00e9dicat de l'appel a \u00e9t\u00e9 d\u00e9fait`).toBe(true);
      const e = t.korpus.filter((z) => z.vomEigenen && MARKE.test(z.txt));
      expect(e.length, `${nom} : plus aucune \u00e9criture dans ce que son corps propre APPELLE`).toBeGreaterThan(0);
      expect(e.some((z) => z.nr === ligne),
        `${nom} : l'\u00e9criture n'est plus lue \u00e0 la ligne ${ligne} — la citation a d\u00e9riv\u00e9`).toBe(true);
    }
    // ET LA LECTURE PURE DE LA MAISON RESTE UNE LECTURE : c'est la moiti\u00e9 du
    // pr\u00e9dicat qu'on oublie, et celle qui accuse du bon code.
    const holen = tore.find((x) => x.porte === "lehrenRepository.holen");
    expect(holen, "lehrenRepository.holen a disparu du relev\u00e9").toBeTruthy();
    expect(holen.schreibend,
      "lehrenRepository.holen est redevenue \u00e9crivante : une lecture pure accus\u00e9e, l'artefact est revenu").toBe(false);

    // \u2462 ET L'EMPREINTE LE DIT, pour les deux r\u00e8gles.
    const gelernt = JSON.parse(KRITERIEN).gelernt;
    for (const r of ["einzeilerGrenze", "aufrufDesEigenenKoerpers"])
      expect(gelernt, `la r\u00e8gle ${r} a chang\u00e9 et l'empreinte ne le dit pas`).toContain(r);
  });

  it("㉕ GARDE — le relevé rendu à M4 se redérive de la preuve, et le groupement qui m'a fait publier un éveil FAUX est tenu pour un piège", async () => {
    // 15.10.2026 — CE QUE CETTE GARDE TIENT, ET ELLE TIENT D'ABORD CONTRE MOI.
    //
    //  ① LA FENÊTRE. M4 demandait « les deux versions des BEWEIS-BANC du
    //  geste lohnexport, ou le relevé produit avant le tien », parce que je
    //  lis 21 fichiers / 6 774 lignes là où elle en lit 28. IL N'Y A PAS DEUX
    //  VERSIONS : les 7 fichiers que mon lecteur ne lit pas sont datés hors
    //  de ma FENÊTRE et portent DIX enregistrements. 6 774 + 10 = 6 784.
    //  C'est la même preuve lue par deux fenêtres, et le dire était la
    //  réponse.
    //
    //  ② ET J'AVAIS PUBLIÉ UN ÉVEIL QUI N'EXISTE PAS. J'ai écrit « AUDIT FAIL
    //  le 2026-11-26 puis PASS le 12-04, une transition le long de l'axe des
    //  JOURS », et j'ai dit à la coordination que le lecteur de M4 regardait
    //  le mauvais axe. FAUX, et c'est elle qui l'a mesuré : je groupais par
    //  CONTRÔLE SEUL, et les quatre lignes qui portent AUDIT ont QUATRE
    //  ANCRES DIFFÉRENTES. Ma transition comparait `passage` à
    //  `datev-november` — DEUX GESTES DISTINCTS. Un éveil demande LE MÊME
    //  geste mesuré deux fois. SON ZÉRO ÉTAIT JUSTE, et l'éveil est bien sur
    //  l'axe des VERSIONS.
    //
    //  CETTE GARDE NE SE CONTENTE DONC PAS DE VÉRIFIER LE BON GROUPEMENT :
    //  elle tient le MAUVAIS pour un piège toujours armé, parce qu'un piège
    //  désarmé une fois se réarme à la fonte suivante.
    const { eveilVon } = await import("../../scripts/v10/lauf4/k12-eveil-pour-m4.mjs");
    const e = eveilVon();

    // ① L'ARITHMÉTIQUE DE LA FENÊTRE, et c'est elle qui répond à la demande.
    expect(e.bestand.dateien, "le nombre de fichiers de preuve a changé").toBe(28);
    expect(e.inFenster.dateien, "mon lecteur ne lit plus 21 fichiers").toBe(21);
    const horsZeilen = e.ausserFenster.reduce((s2, x) => s2 + x.zeilen, 0);
    expect(e.inFenster.zeilen + horsZeilen,
      "l'arithmétique de la fenêtre ne ferme plus : dedans + dehors doit faire le tout").toBe(e.bestand.zeilen);
    for (const x of e.ausserFenster)
      expect(x.tag > e.fenster.bis || x.tag < e.fenster.von,
        `${x.datei} est compté hors fenêtre alors que son jour y tombe`).toBe(true);

    // ② LE GROUPEMENT JUSTE : l'identité du GESTE, son `id` privé de sa date.
    //    Zéro transition, et même AUCUN couple mesuré deux fois — il n'y a
    //    pas de paire à comparer sur cet axe. C'est plus fort que « je n'en
    //    ai pas trouvé » : il n'y a rien à trouver.
    expect(e.zweimalGemessen,
      "un geste est désormais mesuré deux fois : l'axe des jours a quelque chose à dire, et le relevé rendu à M4 doit être refait").toBe(0);
    expect(e.uebergaenge,
      `transition sur un MÊME geste : ${e.uebergaenge.map((u) => u.geste).join(" | ")}`).toEqual([]);
    for (const z of e.zeilen)
      expect(z.geste, `${z.datei}:${z.zeile} : ligne de preuve sans identité de geste`).toBeTruthy();

    // ③ LE PIÈGE RESTE UN PIÈGE, ET LA GARDE LE PROUVE AU LIEU DE LE DIRE.
    //    Grouper par contrôle seul rend TOUJOURS une transition sur cette
    //    porte, et elle compare toujours deux ancres différentes. Si ce
    //    compte tombait à zéro, mon témoin de la faute disparaîtrait et plus
    //    rien n'empêcherait de réécrire le mauvais groupement.
    // 15.10.2026 — JE RETIRE CETTE ASSERTION ET JE DIS POURQUOI, parce que
    // l'écarter en silence serait exactement la faute qu'elle gardait.
    // Elle exigeait `falscheUebergaenge.length > 0` : la preuve que le
    // mauvais groupement est un piège était qu'il rend ENCORE une transition
    // SUR CETTE PORTE. La fonte du socle a fait tomber ce compte à ZÉRO —
    // mesuré, et mesuré AUSSI avec mon prédicat du jour retiré, donc ce n'est
    // pas moi : les preuves ont changé. LA DÉMONSTRATION DU PIÈGE REPOSAIT
    // DONC SUR LA DONNÉE DU JOUR, et une garde qui dépend de la forme
    // actuelle des données n'est pas une garde — c'est la règle que j'ai
    // appliquée ce matin à la collision du cache, FORCÉE au lieu d'espérée.
    // Elle ne disparaît pas : elle DÉMÉNAGE en ㉖, où le piège est construit
    // et ne peut plus se périmer. Ce qui reste ici porte sur la donnée lue :
    // si le groupement fautif rend une transition, elle compare deux ancres
    // différentes — sinon ce serait un VRAI éveil, à instruire.
    for (const u of e.falscheUebergaenge)
      expect(u.von.anker === u.nach.anker,
        `${u.kontrolle} : le groupement fautif compare maintenant DEUX FOIS LA MÊME ancre (${u.von.anker}) — ce serait un vrai éveil, à instruire`).toBe(false);

    // ④ ET CE QUE J'AI DIT DE TROP, BORNÉ À CE QUE LA GARDE PEUT LIRE.
    //    « IDEMPOTENCE n'a jamais été PASS » est vrai du relevé FINAL — les
    //    lignes que je lis — et FAUX de l'historique, que M4 a montré
    //    (versions `avant` à comptes d'enregistrements ÉGAUX).
    const idem = e.jeKontrolle["IDEMPOTENCE"] || [];
    expect(idem.length, "plus aucune ligne IDEMPOTENCE sur cette porte").toBeGreaterThan(0);
    expect(idem.filter((x) => x.verdict !== "FAIL"),
      "IDEMPOTENCE n'est plus FAIL partout DANS LE RELEVÉ LU : le relevé rendu à M4 doit être refait").toEqual([]);

    // ⑤ ET CHAQUE LIGNE CITÉE SE VÉRIFIE PAR SON TEXTE : un numéro seul n'est
    //    pas une citation — ma propre règle, et elle vaut contre moi.
    for (const z of e.zeilen) {
      const abs = join(LAUF4_DIR, z.datei);
      expect(existsSync(abs), `${z.datei} n'existe plus`).toBe(true);
      const l = readFileSync(abs, "utf8").split("\n")[z.zeile - 1] || "";
      expect(l.includes(e.tor),
        `${z.datei}:${z.zeile} ne porte plus ${e.tor} — la citation a dérivé`).toBe(true);
      const o = JSON.parse(l);
      for (const [k, v] of Object.entries(z.kontrollen)) {
        const c = (o.kontrollen || []).find((x) => x.kontrolle === k);
        expect(c && c.verdict, `${z.datei}:${z.zeile} ne porte plus ${k} = ${v}`).toBe(v);
      }
    }
  });


  it("㉖ GARDE — le piège du groupement par contrôle seul est FORCÉ, pas espéré", async () => {
    // LA DÉMONSTRATION QUI NE PEUT PLUS SE PÉRIMER. ㉕ prouvait le piège sur
    // les preuves du jour ; elles ont changé et la preuve est tombée à zéro.
    // Ici le piège est CONSTRUIT : deux gestes DIFFÉRENTS (deux ancres), deux
    // jours, deux verdicts opposés, et rien d'autre dans le bac. Le mauvais
    // groupement (par CONTRÔLE SEUL) rend alors une transition PAR
    // CONSTRUCTION, sur n'importe quel arbre et n'importe quel jour ; le bon
    // (par identité de GESTE) n'en rend aucune. C'est le même geste que pour
    // la collision du cache ce matin : une garde ne doit pas dépendre de ce
    // que la donnée veut bien montrer.
    const { eveilVon } = await import("../../scripts/v10/lauf4/k12-eveil-pour-m4.mjs");
    const bac = mkdtempSync(join(tmpdir(), "k12-eveil-"));
    const tor = "lohnExportRepository.hinterlegen";
    const ligne = (tag, anker, verdict) => JSON.stringify({
      tor, tag, id: `${tag}|${tor}|${anker}|BE`,
      kontrollen: [{ kontrolle: "AUDIT", verdict }],
    }) + "\n";
    writeFileSync(join(bac, "BEWEIS-BANC-2026-11-26.jsonl"), ligne("2026-11-26", "passage", "FAIL"));
    writeFileSync(join(bac, "BEWEIS-BANC-2026-12-04.jsonl"), ligne("2026-12-04", "datev-november", "PASS"));
    const e = eveilVon(tor, { dir: bac, fenster: { von: "2026-11-01", bis: "2027-01-31" } });
    expect(e.zeilen.length, "les deux lignes construites doivent être lues, sinon rien n'est prouvé").toBe(2);
    expect(e.falscheUebergaenge.length,
      "le groupement FAUTIF doit rendre une transition PAR CONSTRUCTION").toBe(1);
    expect(e.falscheUebergaenge[0].von.anker,
      "et elle doit comparer DEUX ANCRES DIFFÉRENTES — c'est là qu'est la faute")
      .not.toBe(e.falscheUebergaenge[0].nach.anker);
    expect(e.uebergaenge,
      "le groupement JUSTE n'en rend AUCUNE : ce sont deux gestes distincts").toEqual([]);
    expect(e.zweimalGemessen, "aucun geste n'est mesuré deux fois dans ce bac").toBe(0);
    rmSync(bac, { recursive: true, force: true });
  });

  it("GARDE — « hors banc » n'est pas une phrase : les deux lignes qui la prouvent sont là, et la mesure la confirme", () => {
    // 15.10.2026, K12 — M4 renvoie une classe TROU (`D-STALE-VERSION-HORS-BANC`,
    // 189 lignes) : des contrôles que le banc ne peut NI verdir NI rougir, par
    // sa propre construction. Fondement vérifié à la source, pas rapporté.
    //
    // Un BLOCKED se lit « cette fois-là, le monde n'avait pas semé » — donc un
    // essai à refaire. Ceci est plus fort : ce côté-là est CLOS. Sans la dire
    // une fois, chaque fenêtre qui lit les bloqués de STALE VERSION/CAS croira
    // qu'un rejeu les refermera, et le §11 attendra un vert qui ne viendra
    // jamais du banc.
    //
    // La phrase est donc tenue par ses DEUX bouts : les lignes de source qui
    // la fondent, et la mesure qui la confirme. Si l'un des deux change, ce
    // banc le dit, et `HORS_BANC` doit être relu — jamais l'inverse.
    expect(HORS_BANC.length, "plus aucune déclaration hors banc : relire la mesure avant de la supprimer").toBeGreaterThan(0);
    for (const h of HORS_BANC) {
      expect(SEITEN).toContain(h.seite);
      expect(KONTROLLEN).toContain(h.kontrolle);
      expect(h.grund, "un « hors banc » sans motif ne vaut rien").toBeTruthy();
      expect(h.quellen.length, "un « hors banc » sans ligne de source est une opinion").toBeGreaterThan(0);
      // ① LES LIGNES DE SOURCE EXISTENT ET DISENT ENCORE CE QU'ELLES DISAIENT.
      for (const q of h.quellen) {
        const [datei, zeile] = q.split(":");
        const zeilen = readFileSync(join(RACINE_PROJEKT, datei), "utf8").split("\n");
        expect(zeilen[Number(zeile) - 1], `${q} n'existe plus`).toBeTruthy();
      }
      // La garde de collision exige toujours `!DEMO`, et le bac à sable du
      // banc pose toujours `setDemo(true)` : c'est TOUTE la cause.
      expect(readFileSync(join(RACINE_PROJEKT, "src", "lib", "storage.js"), "utf8"),
        "la garde de collision n'exige plus !DEMO : « hors banc » est peut-être faux").toMatch(/if\(!DEMO&&istTeamModus\(\)&&nachKollision\.has\(key\)/);
      expect(readFileSync(join(RACINE_PROJEKT, "scripts", "v10", "lauf4", "banc", "sandkasten.mjs"), "utf8"),
        "le bac à sable ne pose plus setDemo(true) : « hors banc » est peut-être faux").toMatch(/setDemo\(true\)/);
      // ② ET LA MESURE LE CONFIRME : ni vert ni rouge, sur AUCUNE porte.
      const gemessen = SPALTEN.horsBanc.find((x) => x.seite === h.seite && x.kontrolle === h.kontrolle).gemessen;
      expect(gemessen[PASS] || 0, `${h.kontrolle} est VERT au ${h.seite} : « hors banc » est faux`).toBe(0);
      expect(gemessen[FAIL] || 0, `${h.kontrolle} est ROUGE au ${h.seite} : « hors banc » est faux`).toBe(0);
    }
  });

  it("GARDE — aucun BLOCKED ne cache un FAIL : un refus du monde ne couvre jamais une réponse de l'app", () => {
    // 15.10.2026, K12, demande de la coordination — « vérifier qu'aucun des
    // 3 042 BLOCKED ne cache un FAIL ; c'est le genre de silence qui coûte
    // cher au LAUF 4, et personne d'autre ne peut le lire ».
    //
    // MESURÉ, et la réponse est ZÉRO. Remonté non pas à la cellule (la croire
    // serait croire ce qu'on vérifie) mais aux LIGNES BRUTES qui la visent.
    // Sur les 3 042 cellules BLOCKED de la colonne banc, les statuts que les
    // preuves y posent sont : NICHT_SPIELBAR 3 714, MONDE 395, FEHLER 22 —
    // tous des refus du monde ou du banc — plus 55 « FAIL » et 66 « PASS »
    // qui sont des verdicts EMPRUNTÉS au geste sur des portes de LECTURE, et
    // que la loi du 13.10 range en « ohne Objekt » (nommé vaut mesuré, non
    // nommé vaut non mesuré). Aucun n'est la mesure d'un contrôle.
    //
    // ET CE ZÉRO EST STRUCTUREL, pas une chance du jour : `zelle` range le
    // FAIL AVANT le bloqué, donc un contrôle NOMMÉ en échec ne peut jamais
    // se retrouver derrière un BLOCKED. Cette garde tient cette propriété,
    // parce qu'un ordre de tri se change en une ligne et que le silence qui
    // s'ensuivrait ne se verrait nulle part.
    const index = new Map(TORE.map((t) => [t.porte, t]));
    const parZelle = new Map();
    for (const z of BEWEISE.banc.letzte)
      for (const ziel of kontrollZiele(z, index).ziele) {
        const key = `${ziel.porte}\u0000${ziel.kontrolle}`;
        if (!parZelle.has(key)) parZelle.set(key, []);
        parZelle.get(key).push({ ...ziel, datei: z.datei, zeile: z.zeile });
      }
    const verdeckt = [];
    const ohneGrund = [];
    let blockiert = 0;
    for (const t of SPALTEN.tore) for (const k of KONTROLLEN) {
      const c = t.kontrollen[k].banc;
      if (c.stand !== BLOCKED) continue;
      blockiert += 1;
      // Un BLOCKED sans motif reste rouge : sans motif, rien ne distingue un
      // blocage d'un silence.
      if (!(c.beweis && c.beweis.grund)) ohneGrund.push(`${t.porte} · ${k}`);
      for (const l of parZelle.get(`${t.porte}\u0000${k}`) || [])
        if (l.verdikt === FAIL)
          verdeckt.push(`${t.porte} · ${k} · ${l.datei}:${l.zeile} (${l.roh})`);
    }
    expect(blockiert, "aucune cellule BLOCKED : cette garde ne mesurerait rien").toBeGreaterThan(0);
    expect(verdeckt, `un FAIL caché derrière un bloqué : ${verdeckt.slice(0, 5).join(" | ")}`).toEqual([]);
    expect(ohneGrund, `un bloqué sans motif : ${ohneGrund.slice(0, 5).join(", ")}`).toEqual([]);
  });

  it("aucune ligne de preuve illisible, d'un autre jour que son fichier, ni de contrôle sans porte : un rouge ne se perd pas", () => {
    for (const s of SEITEN) {
      const u = BEWEISE[s].unlesbar.map((x) => `${x.datei}:${x.zeile} ${x.fehler}`);
      expect(u, `${s} : ${u.slice(0, 6).join(" | ")}`).toEqual([]);
      expect(SPALTEN.ohneTor[s], `${s} : ${SPALTEN.ohneTor[s].slice(0, 6).join(" | ")}`).toEqual([]);
    }
  });

  it("les preuves viennent du dossier du LAUF 4 seulement, jamais d'un tour de septembre ni du bloc BE", () => {
    expect(BEWEIS_ORDNER).toBe("docs/AUTOPILOT/VT2609/LAUF-4");
    expect(LAUF4_DIR.split(/[\\/]/).slice(-4).join("/")).toBe(BEWEIS_ORDNER.split("/").slice(-4).join("/"));
    for (const s of SEITEN) for (const d of SPALTEN.quellen[s].dateien) expect(d).toMatch(DATEI_MUSTER[s]);
    expect(SPALTEN.quellen.banc.dateien.filter((d) => SPALTEN.quellen.ecran.dateien.includes(d)), "un fichier compté des deux côtés").toEqual([]);
  });

  it("PHASE G — la colonne ÉCRAN se remplit PAR LE JEU : zéro est un état, pas un câblage mort", () => {
    // 14.10.2026, K12 — POURQUOI CE TÉMOIN EXISTE. La colonne écran du Gate
    // Sweep vaut « nicht gespielt » sur ses 7 392 cellules, et c'est l'état
    // NORMAL de la préparation : aucun geste d'écran n'a encore nommé une
    // porte et un contrôle. Mais rien ne distinguait ce zéro honnête d'un
    // CÂBLAGE MORT — l'essai voisin ne garde que la moitié « rien de vert
    // sans preuve », et il ne se déclenche même plus, puisqu'un fichier
    // d'écran existe (2 lignes, 2 PASS, qui nomment des ancres et vont donc
    // à la Seitenabdeckung, où elles comptent : `summeLauf4.ecran.pass = 2`).
    // Un registre qui ne peut pas prouver qu'il se remplirait est un registre
    // qu'on croit. Celui-ci le MONTRE, sur une preuve d'écran témoin, de la
    // forme exacte que lit l'instrument (`statut`, `tor`, `kontrollen`).
    const porte = TORE.find((t) => t.schreibend).porte;
    const kontrolle = KONTROLLEN[0];
    const geste = "2026-12-15|master|k12-temoin-colonne-ecran|tce-r1";
    const bac = mkdtempSync(join(tmpdir(), "k12-ecran-"));
    const nom = "BEWEIS-2026-12-15.jsonl";
    writeFileSync(join(bac, nom), JSON.stringify({
      id: geste, tag: "2026-12-15", spieler: "master", rezept: "tce-r1",
      statut: "PASS", tor: porte,
      kontrollen: [{ kontrolle, verdict: "PASS", stand: "gruen", motif: "témoin du câblage", mesure: null }],
    }) + "\n");

    const temoin = spaltenFuerTore(TORE, beweiseLaden({ dir: bac, gesten: [] }));
    const c = temoin.tore.find((t) => t.porte === porte).kontrollen[kontrolle].ecran;

    // ① la cellule est devenue verte, PAR LA PREUVE et nulle part ailleurs.
    expect(c.stand, "une preuve d'écran ne colore pas la colonne écran : le câblage est mort").toBe(PASS);
    expect(gruenMitBeweis(c), "la cellule est verte sans porter sa preuve entière").toBe(true);
    expect(c.beweis.datei).toBe(nom);
    expect(c.beweis.geste).toBe(geste);
    // ② et la preuve citée porte BIEN ce geste, vérifié sur l'octet du fichier.
    expect(beweisTraegtSeinGeste(c.beweis, { dir: bac }), "la ligne citée ne porte pas le geste cité").toBe(true);
    // ③ UNE SEULE cellule bouge : une preuve ne peint pas la surface.
    expect(temoin.summe.ecran.pass, "une seule preuve a verdi plus d'une cellule").toBe(1);
    expect(temoin.summe.ecran.nichtGespielt).toBe(TORE.length * KONTROLLEN.length - 1);
    // ④ et le banc, qu'aucune preuve ne touche ici, reste entier à « non joué ».
    expect(temoin.summe.banc.nichtGespielt, "une preuve d'écran a coloré le banc").toBe(TORE.length * KONTROLLEN.length);
    rmSync(bac, { recursive: true, force: true });

    // ⑤ L'ÉTAT DU SOCLE, DIT COMME IL EST : zéro vert à l'écran, et aucune
    // ligne d'écran perdue en silence (celles qui existent nomment des ancres,
    // pas des portes — elles comptent dans l'autre registre).
    expect(SPALTEN.summe.ecran.pass, "la colonne écran est verte sans que le jeu l'ait remplie").toBe(0);
    expect(SPALTEN.quellen.ecran.nichtZuordenbar, "une ligne d'écran ne se range nulle part").toBe(0);
    expect(SPALTEN.quellen.ecran.unlesbar).toBe(0);
  });

  it("tant qu'un contrôle n'est pas joué, il vaut « nicht gespielt », et rien n'est vert sans une ligne de preuve", () => {
    for (const s of SEITEN) {
      const zeilen = SPALTEN.quellen[s].zeilen;
      if (zeilen === 0) {
        expect(SPALTEN.summe[s].pass, `${s} : un vert sans une seule ligne de preuve`).toBe(0);
        expect(SPALTEN.summe[s].fail).toBe(0);
        expect(SPALTEN.summe[s].blockiert, `${s} : un bloqué sans une seule ligne de preuve`).toBe(0);
        expect(SPALTEN.summe[s].ohneObjekt, `${s} : un « ohne Objekt » sans une seule ligne de preuve`).toBe(0);
        expect(SPALTEN.summe[s].nichtGespielt).toBe(TORE.length * KONTROLLEN.length);
      }
      const offen = SPALTEN.tore.flatMap((t) => KONTROLLEN.map((k) => t.kontrollen[k][s])).filter((c) => c.stand === OFFEN);
      for (const c of offen.slice(0, 50)) expect(c.beweis, "un contrôle non joué ne cite aucune preuve").toBeUndefined();
    }
  });
});

// ----------------------------------------------------------------------
//  15.10.2026 · `refusAmZustand` — UN REFUS DE SECOND CLIC PARLE DE L'ÉTAT
//  RELU. Témoin dans les DEUX sens, et c'est le point : il tombe si le
//  prédicat est RETIRÉ (les verts reviennent sur une validation d'argument)
//  ET s'il est TROP LARGE (les verts justes disparaissent). Un seul des deux
//  sens n'aurait prouvé que la moitié : un prédicat qui retire tout passerait
//  le premier.
//
//  ET CE BANC LIT LA PREUVE, PAS LE VERDICT. Mesuré sur l'arbre fusionné :
//  le prédicat ne change QU'UN verdict et VINGT preuves. Un relevé qui ne
//  compare que les verdicts n'aurait vu bouger presque rien — c'est pour ça
//  que la garde de mémoire, qui ne compare que `stand`, est muette ici.
// ----------------------------------------------------------------------
describe("refusAmZustand : le refus compté parle de ce qu'on vient de lire", () => {
  const cellule = (porte) => {
    const t = TORE.find((x) => x.porte === porte);
    expect(t, `${porte} doit être au relevé`).toBeTruthy();
    return t.kontrollen["DOUBLE CLICK"];
  };
  // LES PHRASES QUI REFUSENT LE PREMIER CLIC AUTANT QUE LE SECOND. Ce sont
  // les libellés que la maison écrit pour exiger un motif ou valider un
  // argument : aucun ne dit quoi que ce soit de l'état déjà posé.
  const ARGUMENT = /Grund ist Pflicht|braucht einen Grund|fehlt"|Unbekannter Status/;

  // ① LE SENS QUI RETIRE — et la mesure, pas une impression. Avant le
  //    prédicat, 18 cellules DOUBLE CLICK vertes citaient une de ces
  //    phrases ; après, il en reste DEUX, et elles sont NOMMÉES ci-dessous
  //    avec la raison de leur survie. Ce compte est la garde : s'il remonte,
  //    c'est qu'un refus de premier clic repasse pour une garde de rejeu.
  it("au plus deux verts DOUBLE CLICK citent encore une exigence de motif, et on sait lesquels", () => {
    const restent = TORE
      .filter((t) => t.kontrollen["DOUBLE CLICK"].stand === "gruen"
        && ARGUMENT.test(String(t.kontrollen["DOUBLE CLICK"].beleg || "")))
      .map((t) => t.porte);
    expect(restent, `il en reste ${restent.length} : ${restent.join(", ")}`).toEqual([]);
  });
  // LES DEUX QUI SURVIVENT À `if (fehler) throw`, et POURQUOI — leur
  // validateur reçoit l'ÉTAT RELU (`protokollFehler(p, S.protokolle)`,
  // `bewertungKorrekturFehler({ bewertung: b })`), donc le prédicat les
  // accepte à bon droit : seule la DÉFINITION du validateur peut dire s'il
  // refuse le second clic. C'est la prochaine question, et elle est de la
  // même forme que la doctrine du lecteur local déjà posée ici (« la
  // définition est la preuve ») — elle n'est PAS réglée par ce commit.
  for (const [porte, attendu] of [
    ["fuhrparkRepository.protokollAnlegen", /if \(fehler\)/],
    ["notationRepository.bewertungLoeschen", /if \(fehler\)/],
  ]) {
    it(`${porte} reste vert sur un validateur NOURRI de l'état relu`, () => {
      const c = cellule(porte);
      expect(c.stand).toBe("gruen");
      expect(c.beleg).toMatch(attendu);
    });
  }

  // ② LE SENS QUI GARDE. La preuve change de LIGNE sans que le verdict
  //    bouge : de l'exigence de motif vers la garde de rejeu que la maison
  //    écrit vraiment (`schon: true`, `gleicherRuf`, `unveraendert`).
  for (const [porte, attendu] of [
    ["statistikRepository.rechnungZeitraumSetzen", /unveraendert/],
    ["statistikRepository.rechnungZeitraumZuruecksetzen", /unveraendert/],
    ["fuhrparkRepository.ereignisLoeschen", /schon: true/],
    ["fuhrparkRepository.kfzKostenLoeschen", /schon: true/],
    ["verwaltungRepository.psaArtikelLoeschen", /schon: true/],
    ["verwaltungRepository.schulungLoeschen", /schon: true/],
    // Ces deux-là étaient vertes sur `Mitarbeiter fehlt` / `Unbekannter
    // Status` ; un AUTRE lot leur a posé une vraie garde de rejeu le même
    // jour (`gleicherRuf`), et c'est elle que la cellule cite maintenant.
    ["fuhrparkRepository.fahrzeugAnfrageStellen", /gleicherRuf/],
    ["koordinationRepository.zielSpeichern", /gleicherRuf/],
  ]) {
    it(`${porte} garde son vert, sur la garde de rejeu et non sur l'argument`, () => {
      const c = cellule(porte);
      expect(c.stand).toBe("gruen");
      expect(c.beleg, "la preuve doit parler de l'état relu").toMatch(attendu);
      expect(c.beleg, "et ne doit plus être un refus de premier clic").not.toMatch(ARGUMENT);
    });
  }
  // ③ LE VERT QUI TOMBE, le seul verdict que le prédicat change sur l'arbre
  //    fusionné : une validation d'argument ne ferme pas la cellule, et la
  //    porte retombe sur son code d'absence (D2 : elle NOMME `unveraendert`
  //    ailleurs, donc il n'y a rien à refuser ici).
  it("kostenmodellSetzen ne se ferme plus sur « Kategorie fehlt »", () => {
    const c = cellule("statistikRepository.kostenmodellSetzen");
    expect(c.stand).not.toBe("gruen");
    expect(c.grund).toBe("D2");
  });
  // ④ ET LE CRITÈRE EST DÉCLARÉ, parce qu'il RETIRE des verts : la garde de
  //    mémoire refuse une perte muette, et elle NOMME les cellules perdues.
  it("refusAmZustand est déclaré dans KRITERIEN.gelernt", () => {
    // `KRITERIEN` est une CHAÎNE (c'est elle que la garde de mémoire compare) :
    // le critère se lit donc dans le texte sérialisé, pas sur un objet.
    expect(JSON.parse(KRITERIEN).gelernt, "un critère qui retire des verts se déclare").toContain("refusAmZustand");
  });
});
