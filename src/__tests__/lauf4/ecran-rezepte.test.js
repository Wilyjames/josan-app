// ============================================================
//  LAUF 4 · K9 · LES GABARITS DE RECETTE, PAR FAMILLE (Wortlaut 540, Wortlaut 541).
//
//  Question de K7, le 12.10 : un geste à porte sans recette propre, est-ce que
//  le joueur trouve ses pas ailleurs ? Oui, par SA FAMILLE, et ce banc garde
//  les trois règles qui empêchent un gabarit de cliquer au hasard :
//  l'appariement est nommé (famille exacte, ou une porte qu'UN SEUL gabarit
//  déclare), le gabarit dit ce qu'il exige du geste, et la preuve porte le
//  gabarit qui a joué. Le geste garde le dernier mot : ses propres pas
//  passent avant le gabarit.
// ============================================================
import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { katalogLesen, pruefeRezept, rezeptFuerGeste, fehlendeWerte, rezeptFehlt, istFamilienName, REZEPTE_DIR } from "../../../scripts/v10/lauf4/ecran/rezepte.mjs";
import { schritteFuer, schritteAufloesen, nurTrockenSpielbar } from "../../../scripts/v10/lauf4/ecran/schritte.mjs";
import { pruefeGesteAmSchirm } from "../../../scripts/v10/lauf4/ecran/pruefen.mjs";
import { Spieler } from "../../../scripts/v10/lauf4/ecran/spielen.mjs";
import { KontextPool } from "../../../scripts/v10/lauf4/ecran/konten.mjs";
import { FakeBrowser, neueSzene, fakeState, fakeStateFs } from "../../../scripts/v10/lauf4/ecran/doublure.mjs";

const BASIS = "http://lauf4.staging.localhost:4609";
const GABARIT = {
  familie: "rz-ma-schicht", schirm: "ma/plan", braucht: ["antwort"], toren: ["bestaetigungRepository.antwort"],
  schritte: [{ warte: "bestaetigung.zeile" }, { klick: "$eingabe.antwortAnker" }],
  anmerkung: "ancres relevées dans src/modules/bestaetigung/components/SchichtBestaetigung.jsx:114 et :120",
};
const GESTE = {
  id: "2026-11-26|mitarbeiter|schicht-bestaetigen|M03", tag: "2026-11-26", uhr: "2026-11-26T05:40", quelle: "v3",
  akteur: { profil: "mitarbeiter", konto: "p-vt2609-m03" }, tor: "bestaetigungRepository.antwort",
  eingabe: { antwort: "bestaetigt", antwortAnker: "bestaetigung.ja" }, erwartet: { ergebnis: "ok" },
  rezept: { familie: "rz-ma-schicht" }, lesen: [], deckt: ["tor:bestaetigungRepository.antwort"], text: "M03 confirme",
};

function katalogMit(...gabarits) {
  const dir = mkdtempSync(join(tmpdir(), "lauf4-rezepte-"));
  for (const g of gabarits) writeFileSync(join(dir, `${g.familie}.json`), JSON.stringify(g));
  const k = katalogLesen(dir);
  rmSync(dir, { recursive: true, force: true });
  return k;
}

describe("LAUF 4 · K9 · les gabarits de recette, par famille", () => {
  it("① un gabarit dit sa famille, ses pas, et d'où viennent ses ancres", () => {
    expect(pruefeRezept(GABARIT, "rz-ma-schicht.json")).toEqual([]);
    expect(pruefeRezept({ ...GABARIT, anmerkung: undefined }).join()).toMatch(/anmerkung absente/);
    expect(pruefeRezept({ ...GABARIT, schritte: [] }).join()).toMatch(/schritte est une liste non vide/);
    expect(pruefeRezept({ ...GABARIT, familie: "Pas Une Famille" }).join()).toMatch(/familie invalide/);
    expect(pruefeRezept({ ...GABARIT, braucht: "antwort" }).join()).toMatch(/braucht est une liste/);
    expect(pruefeRezept(null).join()).toMatch(/n'est pas un objet/);
  });

  it("② le catalogue refuse un fichier mal nommé, un JSON illisible, une famille en double", () => {
    const dir = mkdtempSync(join(tmpdir(), "lauf4-rezepte-"));
    try {
      writeFileSync(join(dir, "rz-ma-schicht.json"), JSON.stringify(GABARIT));
      writeFileSync(join(dir, "autre-nom.json"), JSON.stringify({ ...GABARIT, familie: "rz-el-schicht" }));
      writeFileSync(join(dir, "casse.json"), "{ pas du json");
      writeFileSync(join(dir, "LISEZ-MOI.md"), "# ignoré");
      const k = katalogLesen(dir);
      expect([...k.rezepte.keys()]).toEqual(["rz-el-schicht", "rz-ma-schicht"]);
      expect(k.fehler.join(" | ")).toMatch(/autre-nom\.json : le fichier porte le nom de sa famille/);
      expect(k.fehler.join(" | ")).toMatch(/casse\.json : JSON illisible/);
    } finally { rmSync(dir, { recursive: true, force: true }); }
    expect(katalogLesen(join(tmpdir(), "nulle-part-lauf4"))).toMatchObject({ fehler: [] });
    // le vrai dossier du dépôt : vide ou juste, jamais fautif
    expect(katalogLesen(REZEPTE_DIR).fehler).toEqual([]);
  });

  // 12.10.2026, K7 — UN DOSSIER NUL N'EST PAS UN DOSSIER VIDE. Les deux CLI
  //  (pruefen.mjs, spielen.mjs) lisent leur drapeau par `arg("--rezepte",
  //  undefined)`, et `arg` est déclaré `(n, d = null)` : sans le drapeau,
  //  c'est `null` qui partait au catalogue. Le défaut par paramètre ne prend
  //  que pour `undefined`, et `existsSync(null)` rend `false` sans rien dire :
  //  le catalogue revenait VIDE, et le juge accusait « aucun gabarit ne
  //  déclare la porte … » sans l'avoir ouvert. Mesuré le 12.10 : 3 128 gestes
  //  à reprendre sans le drapeau contre 3 124 avec lui, sur le même arbre.
  it("un dossier nul, vide ou absent de l'appel vaut le dossier de la maison", () => {
    const maison = [...katalogLesen(REZEPTE_DIR).rezepte.keys()];
    for (const nul of [undefined, null, ""])
      expect([...katalogLesen(nul).rezepte.keys()], `katalogLesen(${JSON.stringify(nul)})`).toEqual(maison);
    // un chemin DONNÉ qui n'existe pas rend toujours un catalogue vide, sans faute
    expect([...katalogLesen(join(tmpdir(), "nulle-part-lauf4-k7")).rezepte.keys()]).toEqual([]);
  });

  it("③ l'appariement est nommé : la famille exacte, ou une porte qu'un seul gabarit déclare", () => {
    const { rezepte } = katalogMit(GABARIT);
    expect(rezeptFuerGeste(GESTE, rezepte)).toMatchObject({ quelle: "katalog:rz-ma-schicht", fehlt: [] });
    // sans famille, la porte suffit si UN SEUL gabarit la déclare
    expect(rezeptFuerGeste({ ...GESTE, rezept: undefined }, rezepte).quelle).toMatch(/par la porte bestaetigungRepository\.antwort/);
    const deux = katalogMit(GABARIT, { ...GABARIT, familie: "rz-el-schicht" }).rezepte;
    expect(rezeptFuerGeste({ ...GESTE, rezept: undefined }, deux)).toBe(null);          // deux gabarits : on ne choisit pas
    // une famille nommée et inconnue ne tombe jamais sur un autre gabarit
    expect(rezeptFuerGeste({ ...GESTE, rezept: { familie: "rz-inconnue" } }, rezepte)).toBe(null);
    expect(rezeptFuerGeste(GESTE, new Map())).toBe(null);
    expect(rezeptFuerGeste({ ...GESTE, rezept: undefined, tor: null }, rezepte)).toBe(null);
  });

  it("④ le gabarit dit ce qu'il exige, et une valeur qui manque refuse le geste au lieu de jouer à moitié", () => {
    const { rezepte } = katalogMit(GABARIT);
    expect(fehlendeWerte(GABARIT, GESTE)).toEqual([]);
    // UNE CHAÎNE VIDE N'EST PAS UNE ABSENCE : un contrôle MISSING REASON porte
    // exprès `grund: ""` pour prouver que l'app refuse sans motif, et le
    // compter comme manquant faisait tomber ces gestes de jouables à fautifs.
    // (les gabarits portent `antwortAnker` dans ces trois cas, pour que chaque
    // ligne n'éprouve QUE sa règle : le gabarit cite `$eingabe.antwortAnker`
    // dans ses pas, et depuis le 13.10 cette forme est vérifiée elle aussi)
    expect(fehlendeWerte(GABARIT, { eingabe: { antwort: "", antwortAnker: "a" } })).toEqual([]);
    expect(fehlendeWerte(GABARIT, { eingabe: { antwortAnker: "a" } })).toEqual(["antwort"]);
    expect(fehlendeWerte(GABARIT, { eingabe: { antwort: null, antwortAnker: "a" } })).toEqual(["antwort"]);

    // ET LA FORME ENTIÈRE EST COMPTÉE, ce qui est le défaut que CET a mesuré
    // le 13.10 : le gabarit cite `$eingabe.antwortAnker`, et un geste qui ne
    // le porte pas était compté JOUABLE puis levait « valeur introuvable » au
    // jeu. Démontré ici sur le gabarit de ce banc, qui portait le trou sans
    // que personne le voie.
    expect(fehlendeWerte(GABARIT, { eingabe: { antwort: "bestaetigt" } })).toEqual(["antwortAnker"]);
    expect(fehlendeWerte(GABARIT, { eingabe: {} }).sort()).toEqual(["antwort", "antwortAnker"]);
    expect(rezeptFuerGeste({ ...GESTE, eingabe: { antwortAnker: "a" } }, rezepte).fehlt).toEqual(["antwort"]);
    expect(pruefeGesteAmSchirm({ ...GESTE, eingabe: { antwortAnker: "a" } }, { katalog: rezepte }).join())
      .toMatch(/katalog:rz-ma-schicht exige des valeurs que le geste ne porte pas : antwort/);
    // et avec ses valeurs, le juge le tient pour jouable pour de bon
    expect(pruefeGesteAmSchirm(GESTE, { katalog: rezepte })).toEqual([]);
    // sans catalogue : le geste redevient « sans recette » (il ne nomme même pas d'ancre)
    expect(pruefeGesteAmSchirm(GESTE).join()).toMatch(/aucune recette d'écran.*ne nomme pas une seule ancre/s);
    expect(pruefeGesteAmSchirm({ ...GESTE, rezept: { familie: "rz-ma-schicht", anker: ["bestaetigung.ja"] } }).join())
      .toMatch(/rezepte\/rz-ma-schicht\.json.*suffisent au jeu à blanc, pas au jeu réel/s);
  });

  it("⑤ les pas du geste passent avant le gabarit, et « $eingabe.… » se lit dans l'ancre", () => {
    const { rezepte } = katalogMit(GABARIT);
    const eigene = { ...GESTE, rezept: { familie: "rz-ma-schicht", schritte: [{ klick: "bestaetigung.nein" }] } };
    expect(schritteFuer(eigene, rezepte, rezeptFuerGeste)).toMatchObject({ quelle: "geste", schritte: [{ klick: "bestaetigung.nein" }] });
    const vom = schritteFuer(GESTE, rezepte, rezeptFuerGeste);
    expect(vom).toMatchObject({ quelle: "katalog:rz-ma-schicht", schirm: "ma/plan" });
    expect(schritteAufloesen(vom.schritte, GESTE.eingabe)).toEqual([{ warte: "bestaetigung.zeile" }, { klick: "bestaetigung.ja" }]);
    expect(schritteFuer({ ...GESTE, rezept: { familie: "x" } }, rezepte, rezeptFuerGeste)).toBe(null);
  });

  it("⑥ le joueur joue les pas du gabarit, et la preuve dit lequel a joué", async () => {
    const { rezepte } = katalogMit(GABARIT);
    const szenen = {
      "p-vt2609-m03": neueSzene({
        haus: false, maApp: true,
        anker: {
          "bestaetigung.zeile": [{ text: "VT2609-B05 06:00", attrs: { "data-status": "offen" } }],
          "bestaetigung.ja": [{ text: "✓", onClick: (sz) => { sz.anker["bestaetigung.zeile"][0].attrs["data-status"] = "bestaetigt"; } }],
        },
      }),
    };
    const browser = new FakeBrowser({ szenen });
    const fs = fakeStateFs({ "p-vt2609-m03": fakeState("p-vt2609-m03") });
    const spieler = new Spieler({ browser, basis: BASIS, dir: "/tmp/s", timeoutMs: 250, haltenMs: 0, log: () => {}, katalog: rezepte });
    spieler.pool = new KontextPool({ browser, basisUrl: BASIS, dir: "/tmp/s", einrichten: (c, k) => spieler.einrichten(c, k), fs });
    const r = await spieler.geste({ ...GESTE, lesen: [{ profil: "mitarbeiter", schirm: "ma/plan", anker: "bestaetigung.zeile", zustand: "bestaetigt" }] });
    expect(r.grund).toBe("");
    expect(r.statut).toBe("PASS");
    expect(r.lu.rezept).toBe("katalog:rz-ma-schicht");
    expect(browser.journal.filter((j) => j.tat === "click").map((j) => j.anker)).toEqual(["bestaetigung.ja"]);
    await spieler.pool.alleSchliessen();
    // sans la valeur que le gabarit exige, rien n'est joué
    const b2 = new FakeBrowser({ szenen });
    const s2 = new Spieler({ browser: b2, basis: BASIS, dir: "/tmp/s", timeoutMs: 250, haltenMs: 0, log: () => {}, katalog: rezepte });
    s2.pool = new KontextPool({ browser: b2, basisUrl: BASIS, dir: "/tmp/s", einrichten: (c, k) => s2.einrichten(c, k), fs });
    const r2 = await s2.geste({ ...GESTE, eingabe: { antwortAnker: "bestaetigung.ja" } });
    expect([r2.statut, r2.ursache]).toEqual(["BLOCKED", "rezept"]);
    expect(r2.grund).toMatch(/exige des valeurs que le geste ne porte pas : antwort/);
    expect(b2.journal.map((j) => j.tat)).not.toContain("click");
    await s2.pool.alleSchliessen();
  });

  it("⑦ un geste sans recette d'écran : REFUS NOMMÉ, et pas une improvisation", () => {
    // Demande du dirigeant de la phase F (12.10). Le refus doit dire lequel des
    // trois chemins a été essayé, pourquoi il n'a pas abouti, et quoi écrire.
    const kat = new Map([["rz-el-schicht", { familie: "rz-el-schicht", toren: ["schichtRepository.anlegen"], schritte: [{ klick: "x" }], braucht: [] }]]);
    const g = (x = {}) => ({ id: "2026-11-26|g1", tor: "koordinationRepository.berichtGelesen", rezept: {}, eingabe: {}, ...x });

    const nu = rezeptFehlt(g(), kat);
    expect(nu.ursache).toBe("rezept");
    expect(nu.klasse).toBe("I");
    expect(nu.grund).toContain("rezept.schritte absent");
    expect(nu.grund).toContain("eingabe.schritte absent");
    expect(nu.grund).toContain("rezept.familie non nommée");
    expect(nu.grund).toContain("aucun gabarit ne déclare la porte koordinationRepository.berichtGelesen");
    expect(nu.grund).toContain("poser rezept.familie");
    // CE QU'IL NE FERA JAMAIS : les quatre improvisations, nommées pour qu'on
    // ne les propose plus (ni par l'id, ni par le texte, ni par la porte, ni
    // en lisant une recette de la maison au vol).
    expect(nu.grund).toMatch(/ne devine pas un geste.*ni par son id.*ni par les mots de son texte.*ni par le nom de sa porte.*ni en lisant une recette de la maison au vol/s);
    // sans ancre, même le jeu à blanc s'arrête, et le refus le dit
    expect(nu.anker).toEqual([]);
    expect(nu.grund).toContain("même à blanc, il ne se traverse pas");

    // une famille nommée mais absente du catalogue : le gabarit à écrire est nommé, avec son chemin
    const f = rezeptFehlt(g({ rezept: { familie: "rz-ma-antrag" } }), kat);
    expect(f.grund).toContain("la famille « rz-ma-antrag » n'est pas au catalogue (1 famille(s) chargée(s) : rz-el-schicht)");
    expect(f.grund).toContain("rezepte/rz-ma-antrag.json");
    // et il ne retombe PAS sur la recherche par la porte : une famille nommée et inconnue n'est pas une invitation à choisir
    expect(f.grund).not.toContain("déclare la porte");
    expect(rezeptFuerGeste(g({ rezept: { familie: "rz-ma-antrag" }, tor: "schichtRepository.anlegen" }), kat)).toBe(null);

    // deux gabarits pour une porte : on ne choisit pas, et le refus dit lesquels
    const deux = new Map([
      ["a", { familie: "a", toren: ["t.x"], schritte: [{ klick: "1" }] }],
      ["b", { familie: "b", toren: ["t.x"], schritte: [{ klick: "2" }] }],
    ]);
    expect(rezeptFehlt(g({ tor: "t.x" }), deux).grund).toContain("2 gabarits déclarent la porte t.x (a, b) : on ne choisit pas");

    // des ancres nommées : le jeu à blanc traverse, le jeu réel non, et les deux se disent
    const mitAnker = rezeptFehlt(g({ rezept: { anker: ["ko-bericht-lesen", "ko-bericht-ok"] } }), kat);
    expect(mitAnker.anker).toEqual(["ko-bericht-lesen", "ko-bericht-ok"]);
    expect(mitAnker.grund).toContain("suffisent au jeu à blanc, pas au jeu réel");

    // LE JUGE DIT LE MÊME REFUS, MOT POUR MOT : le lot qui écrit le geste n'a
    // pas à lire un BEWEIS pour savoir quoi écrire.
    const voll = { ...g(), tag: "2026-11-26", uhr: "2026-11-26T06:00", quelle: "v3", akteur: { profil: "teamleiter", konto: "p-rolle-teamleiter" }, erwartet: { ergebnis: "ok" }, deckt: ["tor:x"], text: "t", lesen: [], rezept: { schirm: "koordination" } };
    expect(pruefeGesteAmSchirm(voll, { katalog: kat })).toContain(rezeptFehlt(voll, kat).grund);

    // ET LE COMPTE NE DÉPEND PAS DU TEXTE DU REFUS : « ne se joue qu'à blanc »
    // se décide par les faits (une porte, aucun pas, au moins une ancre).
    expect(nurTrockenSpielbar(g({ rezept: { anker: ["a"] } }), kat, rezeptFuerGeste)).toBe(true);
    expect(nurTrockenSpielbar(g(), kat, rezeptFuerGeste)).toBe(false);                                        // aucune ancre
    expect(nurTrockenSpielbar(g({ tor: null, rezept: { anker: ["a"] } }), kat, rezeptFuerGeste)).toBe(false);  // aucune porte
    expect(nurTrockenSpielbar(g({ rezept: { familie: "rz-el-schicht", anker: ["a"] } }), kat, rezeptFuerGeste)).toBe(false); // il a des pas
    expect(nurTrockenSpielbar(g({ rezept: { anker: ["a"] }, erwartet: { ergebnis: "refus" } }), kat, rezeptFuerGeste)).toBe(false); // un essai interdit n'est pas ça
  });

  it("⑧ un gabarit qui CITE une valeur l'exige, sans que son auteur la répète dans `braucht`", () => {
    // Avec l'interpolation (`${eingabe.id}` dans l'ancre), un gabarit peut
    // dépendre d'une valeur sans la nommer dans `braucht`. Alors il viserait
    // une ancre à trou : `fehlendeWerte` compte donc les chemins cités.
    const rez = { familie: "rz-woerterbuch", toren: ["w.x"], braucht: [], schritte: [{ klick: '[data-anker="woerterbuch-vorschlag"][data-id="${eingabe.id}"]' }] };
    expect(fehlendeWerte(rez, { eingabe: {} })).toEqual(["id"]);
    expect(fehlendeWerte(rez, { eingabe: { id: "K42" } })).toEqual([]);
    expect(fehlendeWerte(rez, { eingabe: { id: "" } })).toEqual([]);         // une chaîne vide est portée, pas absente
    expect(fehlendeWerte(rez, { eingabe: { id: null } })).toEqual(["id"]);
    // `braucht` et les chemins cités se cumulent, sans doublon
    const r2 = { ...rez, braucht: ["id", "grund"] };
    expect(fehlendeWerte(r2, { eingabe: { id: "K42" } })).toEqual(["grund"]);
    expect(fehlendeWerte(r2, { eingabe: {} }).sort()).toEqual(["grund", "id"]);
    // un chemin profond n'exige que sa racine : c'est elle que le geste porte
    expect(fehlendeWerte({ ...rez, schritte: [{ klick: "x-${eingabe.tief.a}" }] }, { eingabe: { tief: { a: "x" } } })).toEqual([]);
    // et le geste reste refusé plutôt que joué à moitié (le mécanisme du ④)
    const treffer = rezeptFuerGeste({ tor: "w.x", eingabe: {} }, new Map([["rz-woerterbuch", rez]]));
    expect(treffer.fehlt).toEqual(["id"]);
  });

  it("⑨ un `null` ÉCRIT DANS UN CHAMP est une décision, pas un oubli — et le cas vient du gabarit lui-même", () => {
    // DEMANDE DE COORD, 15.10 au soir. Elle visait « Bis (leer = laufend) » de
    // `fuhrparkRepository.zuordnungPeriodeSpeichern`, dont le gabarit n'existe
    // pas encore. Mais le défaut vit DÉJÀ, dans un gabarit du dépôt qui porte
    // le doute écrit à la main par son auteur — on tient donc le cas réel, et
    // pas un cas d'école.
    const rez = JSON.parse(readFileSync(join(REZEPTE_DIR, "tor-fuhrparkRepository-einstellungenSpeichern.json"), "utf8"));
    expect(rez.anmerkung).toMatch(/Doute : la variante ok ohne-r2 porte null\/null/);
    // le geste est celui du Drehbuch, lu dans son fichier : son RÜCKWEG R2 pose
    // 7,5 et 10,5 puis REPOSE les valeurs d'origine par la même porte, et
    // « les valeurs d'origine » sont nulles
    const tag = JSON.parse(readFileSync(join(REZEPTE_DIR, "..", "..", "..", "..", "..", "docs", "AUTOPILOT", "VT2609", "LAUF-4", "drehbuch", "2026-11-30.kontrolle.json"), "utf8"));
    const gesten = Array.isArray(tag) ? tag : (tag.gesten || tag.plan || []);
    const r2 = gesten.find((g) => g.tor === "fuhrparkRepository.einstellungenSpeichern" && /\|ohne-r2\|/.test(g.id));
    expect(r2.eingabe).toEqual({ verbrauchAuto: null, verbrauchBus: null });
    expect(r2.erwartet.ergebnis).toBe("ok");
    expect(r2.pruefungen[0].erwartung).toMatch(/reposer les valeurs d'origine \(Standard, null\)/);
    // AVANT : les deux clefs étaient comptées manquantes, et le geste tombait en
    // « exige des valeurs » — un BLOCKED dû à mon compteur, sur un geste dont la
    // remise à zéro EST l'acte attendu.
    expect(fehlendeWerte(rez, r2)).toEqual([]);
    // ET LE PÉRIMÈTRE TIENT : la clef ABSENTE reste un oubli (c'est le cas des
    // refus #deckung à `eingabe: {basis}`, que ce gabarit cite dans sa note)
    expect(fehlendeWerte(rez, { eingabe: { basis: "x" } }).sort()).toEqual(["verbrauchAuto", "verbrauchBus"]);
    // et un `null` cité AILLEURS que dans un champ reste une absence
    const ancre = { familie: "f", toren: ["t"], braucht: [], schritte: [{ klick: "$eingabe.ziel" }] };
    expect(fehlendeWerte(ancre, { eingabe: { ziel: null } })).toEqual(["ziel"]);
    const liste = { familie: "f", toren: ["t"], braucht: [], schritte: [{ waehle: ".l", wert: "$eingabe.ziel" }] };
    expect(fehlendeWerte(liste, { eingabe: { ziel: null } })).toEqual(["ziel"]);
    // `braucht` ne vote pas contre : il dit « la clef doit être PRÉSENTE », et
    // elle l'est — c'est le gabarit réel ci-dessus qui le prouve
    expect(rez.braucht).toEqual(["verbrauchAuto", "verbrauchBus"]);
  });

  it("⑩ un nom EN FORME DE CHEMIN est une citation, pas une famille inconnue — et le témoin contraire : un nom BIEN FORMÉ et absent coupe toujours", () => {
    // DÉCISION DE LA COORDINATION, 15.10 au soir, après ma mesure des 75 : la
    // garde reste (530 coupes contre 75 déblocages), mais elle ne doit plus
    // couper sur ce que `pruefeRezept` déclare, dans le MÊME module, ne pas
    // pouvoir être une famille. Les deux moitiés se mesurent ici ensemble :
    // sans le témoin contraire, cette correction désarmerait la garde.
    const gabarit = { familie: "tor-x-y", toren: ["x.y"], braucht: [], anmerkung: "lu dans rz-x",
      schritte: [{ klick: "ancre-x" }] };
    const katalog = new Map([["tor-x-y", gabarit]]);
    const geste = (familie) => ({ tor: "x.y", eingabe: {}, rezept: { familie, anker: ["ancre-x"] } });

    // ① LA FORME EST UNE SEULE DÉFINITION DANS LE MODULE, et c'est elle qui
    //    sépare les deux cas : `pruefeRezept` refusait déjà le chemin.
    expect(istFamilienName("tor-x-y")).toBe(true);
    expect(istFamilienName("be/mitarbeiter-3.mjs")).toBe(false);
    expect(istFamilienName("rz-ma-fahrgemeinschaft")).toBe(true);
    expect(pruefeRezept({ ...gabarit, familie: "be/mitarbeiter-3.mjs" })).toEqual(["familie invalide : be/mitarbeiter-3.mjs"]);

    // ② UN NOM EN FORME DE CHEMIN NE COUPE PLUS : la voie de la porte joue.
    const parChemin = rezeptFuerGeste(geste("be/mitarbeiter-3.mjs"), katalog);
    expect(parChemin).not.toBeNull();
    expect(parChemin.quelle).toBe("katalog:tor-x-y (par la porte x.y)");
    expect(parChemin.fehlt).toEqual([]);
    // (la même chose pour un chemin sans dossier, et pour un `_helper.mjs`)
    expect(rezeptFuerGeste(geste("mitarbeiter-3.mjs"), katalog)).not.toBeNull();
    expect(rezeptFuerGeste(geste("_master-gemeinsam.mjs"), katalog)).not.toBeNull();

    // ③ LE TÉMOIN CONTRAIRE, et c'est lui qui garde la garde : un nom qui a la
    //    FORME d'une famille et qui n'existe pas coupe TOUJOURS — sinon le
    //    geste serait joué par un gabarit qu'il n'a pas demandé.
    expect(rezeptFuerGeste(geste("rz-ma-fahrgemeinschaft"), katalog)).toBeNull();
    expect(rezeptFuerGeste(geste("famille-qui-nexiste-pas"), katalog)).toBeNull();
    // ET LE CHEMIN NOMMÉ NE SE SUBSTITUE PAS NON PLUS À UN NOM CONNU : quand la
    // famille est au catalogue, c'est elle qui sert, par son nom.
    expect(rezeptFuerGeste(geste("tor-x-y"), katalog).quelle).toBe("katalog:tor-x-y");

    // ④ ET LA PORTE RESTE LA SEULE VOIE DE SECOURS : un chemin cité sur un
    //    geste SANS porte, ou dont la porte a deux gabarits, ne donne rien.
    expect(rezeptFuerGeste({ tor: null, eingabe: {}, rezept: { familie: "be/mitarbeiter-3.mjs" } }, katalog)).toBeNull();
    const deux = new Map([["tor-x-y", gabarit], ["tor-x-y-bis", { ...gabarit, familie: "tor-x-y-bis" }]]);
    expect(rezeptFuerGeste(geste("be/mitarbeiter-3.mjs"), deux)).toBeNull();

    // ⑤ LE REFUS NOMMÉ SUIT LA GARDE : il ne réclame plus un fichier
    //    `rezepte/be/mitarbeiter-3.mjs.json`, qui ne pourrait pas être lu.
    const vide = new Map();
    const refusChemin = rezeptFehlt(geste("be/mitarbeiter-3.mjs"), vide);
    expect(refusChemin.grund).toMatch(/n'a pas la forme d'une famille/);
    expect(refusChemin.grund).toMatch(/CITATION/);
    expect(refusChemin.grund).toMatch(/aucun gabarit ne déclare la porte x\.y/);
    expect(refusChemin.grund).not.toMatch(/rezepte\/be\/mitarbeiter-3\.mjs\.json/);
    expect(refusChemin.grund).not.toMatch(/n'est pas au catalogue/);
    // tandis qu'un nom bien formé garde son refus d'avant, mot pour mot
    const refusFamille = rezeptFehlt(geste("rz-ma-fahrgemeinschaft"), vide);
    expect(refusFamille.grund).toMatch(/la famille « rz-ma-fahrgemeinschaft » n'est pas au catalogue/);
    expect(refusFamille.grund).toMatch(/rezepte\/rz-ma-fahrgemeinschaft\.json/);
  });
});
