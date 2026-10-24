// BUGS-947 · L06 · JOSAN-V2-015 — `uebersicht` EST DECLAREE `nurLesen` ET SON
// CORPS ECRIT. CE BANC DIT CE QUE CELA COUTAIT, ET CE QUI A ETE TRANCHE.
//
// LE FAIT, lu dans le code. `materialRepository` est monte par
// `seriellesRepository(MATERIAL_KEY, …, { nurLesen: ["uebersicht"], wache: … })`,
// et `storage.js:1566` dit ce que `nurLesen` fait exactement :
//
//     if (nurLesen.includes(name)) { raus[name] = (...a) => wert.apply(repo, a); continue; }
//     raus[name] = (...a) => sSeriell(key, () => { if (wache) { … } return wert.apply(repo, a); });
//
// Une porte `nurLesen` saute donc LES DEUX enveloppes : `sSeriell` (la file
// d'ecriture) et `wache` (le `torWache` du module). Et le corps d'`uebersicht`
// ECRIT : `mitStammdaten(S)` seme les articles du catalogue Stammdaten qui
// manquent, et la porte les PERSISTE.
//
// LA MESURE, AVANT. Le defaut s'appelle « ecrit sans garde », mais ce n'est pas
// la garde qui coutait. Un `inventarSpeichern` encore en vol, un `uebersicht`
// par-dessus :
//
//     LECTURE RENDUE n=23 alors que l'ecriture est encore en vol
//     TRACE des sSet   : ["sSet n=23", "sSet n=1"]
//     MAGASIN FINAL    : n=1
//     ECART ECRAN/MAGASIN : 23 vs 1
//
// La porte « de lecture » avait saute la file, ecrit ses 23 lignes de catalogue,
// et la vraie porte — qui avait lu AVANT elle, dans la file — les avait toutes
// effacees en posant son propre instantane. L'ecran affichait 23 articles, le
// magasin en gardait 1, et personne ne le disait. Le commentaire du montage
// (repository.js, au-dessus de `seriellesRepository`) promettait le contraire :
// « Les lectures pures restent hors file (elles ne perdent rien). » Celle-ci
// n'etait pas une lecture pure.
//
// LA TRANCHE. Deux sorties etaient possibles, et une seule tient a la mesure :
//
//   · LUI DONNER SA GARDE — refuse. `qm` est le seul profil qui VOIT `material`
//     sans l'ECRIRE (cas ⑤ ci-dessous, lu dans `roles.js`). Poser `torWache`
//     devant `uebersicht` rendrait l'ecran Lager vide pour lui : on fermerait
//     une lecture pour corriger une ecriture.
//   · LA REMETTRE DANS LA FILE — retenu. Le semis est une ECRITURE : il entre
//     dans `sSeriell(MATERIAL_KEY, …)` et il RELIT DEDANS, parce qu'une file ou
//     l'on porte l'instantane d'avant ne sert a rien (storage.js:1506).
//
// Ce que la tranche ne pretend PAS corriger : la porte ECRIT toujours, et le
// detecteur `schreibtOhneGarde` doit continuer a la nommer. Le semis doit bien
// etre persiste — `mitStammdaten` n'est appele que par `uebersicht`, toutes les
// autres portes lisent le magasin brut et ne verraient pas un catalogue garde
// en memoire. Ce qui disparait, c'est la PERTE, et elle est mesuree des deux
// cotes : avant, ci-dessus ; apres, au cas ④.
import { describe, it, expect, beforeEach } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { MEM, setDemo, setGlobalDemo, aufSchreiben } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository, MATERIAL_KEY } from "../../../modules/material/repository.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { DISPO_ALLOW, darfSchreiben } from "../../../lib/roles.js";
import { readFileSync } from "node:fs";

const LAGER = "P-L06-V015";
const ROLLE = { rolle: "material" };
const lire = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const neuerArtikel = (name) => ({
  ...ROLLE, name, kategorie: "absperrung", einheit: "Stück", bestand: 7, preis: 9,
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  // TRAIN 2 (17.10.2026, Wilfrid : « une porte qui écrit demande un droit ») :
  // le semis d'`uebersicht` demande désormais le droit du domaine `material`,
  // lu sur l'acteur de SESSION — les cas de persistance jouent donc avec un
  // `drole` ayant droit (MATERIAL_SCHREIBT), et le cas ⑧ joue l'autre côté.
  setVerlaufAkteur({ name: LAGER, rolle: "Material", drole: "material" });
});

describe("JOSAN-V2-015 · ce que `nurLesen` desactive, lu dans la source", () => {
  it("① `uebersicht` est bien declaree nurLesen", () => {
    const REPO = lire("../../../modules/material/repository.js");
    expect(REPO).toMatch(/nurLesen:\s*\["uebersicht"\]/);
  });

  it("② …et `nurLesen` saute la file ET la garde (storage.js, le montage lui-meme)", () => {
    const S = lire("../../../lib/storage.js");
    // La branche nurLesen appelle la fonction NUE : ni sSeriell, ni wache.
    expect(S).toMatch(/if\(nurLesen\.includes\(name\)\)\{raus\[name\]=\(\.\.\.a\)=>wert\.apply\(repo,a\);continue;\}/);
    // La branche normale, elle, porte les deux.
    expect(S).toMatch(/raus\[name\]=\(\.\.\.a\)=>sSeriell\(key,\(\)=>\{\s*if\(wache\)/);
  });

  it("③ …et le corps d'`uebersicht` ECRIT — mais desormais DANS la file, et il y relit", () => {
    const REPO = lire("../../../modules/material/repository.js");
    const i = REPO.indexOf("async uebersicht() {");
    expect(i).toBeGreaterThan(-1);
    const corps = REPO.slice(i, REPO.indexOf("  },", i));
    expect(corps, "le semis est toujours la").toMatch(/mitStammdaten\(/);
    expect(corps, "la porte ecrit toujours — et le detecteur doit le dire")
      .toMatch(/await sSet\(MATERIAL_KEY, gesaet\)/);
    // LA CORRECTION, lue a l'endroit meme ou elle doit etre : l'ecriture est
    // enveloppee dans la file, et la relecture est DEDANS, avant le sSet.
    const f = corps.indexOf("sSeriell(MATERIAL_KEY");
    expect(f, "le semis passe par la file").toBeGreaterThan(-1);
    const dansLaFile = corps.slice(f);
    expect(dansLaFile.indexOf("await sGet(MATERIAL_KEY"), "elle relit dans la file")
      .toBeGreaterThan(-1);
    expect(dansLaFile.indexOf("await sGet(MATERIAL_KEY"))
      .toBeLessThan(dansLaFile.indexOf("await sSet(MATERIAL_KEY"));
    // TRAIN 2 (17.10.2026) : l'entrée de la file est GARDÉE — le droit du
    // domaine se demande AVANT, sur l'acteur de session, et il se relit à
    // chaque appel (jamais une liste recopiée).
    expect(corps.indexOf('darfSchreiben("material"'), "le semis demande le droit")
      .toBeGreaterThan(-1);
    expect(corps.indexOf('darfSchreiben("material"'))
      .toBeLessThan(corps.indexOf("sSeriell(MATERIAL_KEY"));
  });
});

describe("JOSAN-V2-015 · LE COMPTE DES PIECES — l'ecriture n'est plus perdue", () => {
  it("④ une ecriture EN VOL et un `uebersicht` par-dessus : les deux survivent", async () => {
    // Magasin vide : `mitStammdaten` trouvera tout le catalogue manquant, donc
    // l'ecriture d'`uebersicht` se declenche a coup sur.
    expect(MEM[MATERIAL_KEY], "on part d'un magasin vide").toBeUndefined();

    // On note l'ETAT DU MAGASIN a chaque ecriture de la cle : c'est la trace
    // qui disait le defaut (["sSet n=23", "sSet n=1"]) et qui dit la reparation.
    const trace = [];
    const off = aufSchreiben((k) => {
      if (String(k) === MATERIAL_KEY)
        trace.push((MEM[MATERIAL_KEY]?.inventar || []).length);
    });

    // La VRAIE porte part — elle, est dans la file — et on ne l'attend pas.
    const ecriture = materialRepository.inventarSpeichern(neuerArtikel("P-V015 Artikel du geste"));
    // La « lecture » passe par-dessus pendant que l'ecriture est en vol.
    const vue = await materialRepository.uebersicht();
    const artikel = await ecriture;
    off();

    expect(artikel.id, "l'ecriture a bien eu lieu").toBeTruthy();
    const apres = MEM[MATERIAL_KEY].inventar || [];

    // LE FAIT, apres la tranche : l'article du geste est la, le catalogue est
    // la, et l'ecran ne raconte pas autre chose que le magasin.
    expect(apres.some((a) => a.id === artikel.id),
      "l'article du geste a survecu a la lecture").toBe(true);
    expect(apres.length, "et le catalogue semé a survecu a l'ecriture")
      .toBeGreaterThan(1);
    expect(vue.inventar.length, "aucun ecart entre ce qui est rendu et ce qui est garde")
      .toBe(apres.length);

    // L'ORDRE, qui est la correction elle-meme : le semis ne pose plus son
    // instantane AVANT la porte qui l'effacera — il passe apres elle, dans la
    // file, et chaque ecriture ne fait que monter.
    expect(trace.length, "deux ecritures, pas une de plus").toBe(2);
    expect(trace[1], "la seconde ecriture part de ce que la premiere a laisse")
      .toBeGreaterThan(trace[0]);
  });

  // 24.10.2026, RE-VISEE T11 (Q1 du lot t10) : le Teamleiter est RENDU a
  // MATERIAL_SCHREIBT (roles.js l.930 — le Wortlaut du 19.07 le NOMME titulaire
  // du geste, et un ordre nomme bat la regle generale du 24.10). Clause
  // re-visee 1:1 : il quitte cette liste et `qm` y reste SEUL, comme avant le
  // hotfix. LA RAISON DE NE PAS POSER LA GARDE NE BOUGE PAS D UN MOT — `qm`
  // voit `material` sans l ecrire, donc `torWache("material")` devant
  // `uebersicht` lui rendrait un ecran vide. Mesure refaite : `uebersicht` ne
  // porte aucun `torWache("material")`, la lecture reste entiere.
  it("⑤ et pourquoi la garde n'a PAS ete posee : `qm` lit `material` sans l'ecrire", () => {
    // La seule mesure qui tranche entre les deux sorties. Si un profil VOIT
    // `material` sans pouvoir l'ECRIRE, alors `torWache("material")` devant
    // `uebersicht` lui rend un ecran vide.
    const voientSansEcrire = Object.keys(DISPO_ALLOW)
      .filter((r) => DISPO_ALLOW[r].includes("material") && !darfSchreiben("material", r));
    expect(voientSansEcrire, "`qm` seul — le Teamleiter ecrit de nouveau au magasin").toEqual(["qm"]);
  });

  it("⑥ temoin : la meme paire, jouee l'une apres l'autre, ne perdait jamais rien", async () => {
    // Le temoin existe pour qu'on ne prenne pas le cas ④ pour un hasard : ce
    // qui coutait, c'etait le CROISEMENT, pas le semis.
    await materialRepository.uebersicht();
    const avant = (MEM[MATERIAL_KEY].inventar || []).length;
    expect(avant, "le catalogue est en place").toBeGreaterThan(0);

    const artikel = await materialRepository.inventarSpeichern(neuerArtikel("P-V015 Second article"));
    const apres = MEM[MATERIAL_KEY].inventar || [];
    expect(apres.some((a) => a.id === artikel.id)).toBe(true);
    expect(apres.length, "une ligne de plus, pas une de moins").toBe(avant + 1);
  });

  it("⑧ TRAIN 2 : la garde du semis rougit pour qm et verdit pour l'ayant droit", async () => {
    // LE CHEMIN DE PRODUCTION QUI FAIT ROUGIR LA GARDE (le cadre de L09 :
    // une garde qui ne PEUT PAS rougir n'en est pas une) : `qm` est le seul
    // profil qui VOIT `material` sans l'écrire (cas ⑤). Sous son profil, la
    // porte rend l'écran PLEIN — la vue dérivée en mémoire — et n'écrit RIEN
    // au magasin : l'écran du Lager ne se vide pas, le magasin reste à ceux
    // qui ont le droit.
    setVerlaufAkteur({ name: "P-QM", rolle: "QM", drole: "qm" });
    const vue = await materialRepository.uebersicht();
    expect(vue.inventar.length, "l'écran de qm est plein (vue dérivée)").toBeGreaterThan(0);
    expect(MEM[MATERIAL_KEY], "et le magasin n'a pas été écrit").toBeUndefined();

    // Et sans session du tout (aucun acteur), même silence du magasin.
    setVerlaufAkteur(null);
    const vue2 = await materialRepository.uebersicht();
    expect(vue2.inventar.length).toBeGreaterThan(0);
    expect(MEM[MATERIAL_KEY], "hors session, pas d'écriture non plus").toBeUndefined();

    // L'AYANT DROIT, lui, sème et persiste : la garde verdit.
    setVerlaufAkteur({ name: LAGER, rolle: "Material", drole: "material" });
    const vue3 = await materialRepository.uebersicht();
    expect((MEM[MATERIAL_KEY].inventar || []).length, "l'ayant droit a persisté le semis")
      .toBe(vue3.inventar.length);
  });

  it("⑦ ce que la tranche ne corrige pas : le semis date l'article de la LECTURE", async () => {
    // `createdAt: new Date().toISOString()` est pose au moment ou quelqu'un
    // ouvre l'ecran. La date de creation d'un article du catalogue est donc
    // « quand on a regarde », ce qui n'est l'histoire de personne. Hors
    // perimetre L06 — ecrit ici pour que ce ne soit pas re-trouve comme neuf.
    const REPO = lire("../../../modules/material/repository.js");
    const i = REPO.indexOf("const mitStammdaten = (S) => {");
    expect(i).toBeGreaterThan(-1);
    expect(koerperAb(REPO, i)).toMatch(/createdAt: new Date\(\)\.toISOString\(\)/);

    const avant = new Date().toISOString();
    const u = await materialRepository.uebersicht();
    const seme = u.inventar[0];
    expect(seme.createdAt >= avant,
      "l'article du catalogue est date de cette lecture-ci").toBe(true);
  });
});
