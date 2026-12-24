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
//
// R33 · 27.10.2026 (coordinateur, trou de securite `state:material`) — LA
// PORTE N'ECRIT PLUS. Tant qu'elle ecrivait, `state:material` ne pouvait pas
// entrer dans la matrice d'ecriture (BUGS-947 L15). Le catalogue Stammdaten
// est maintenant DERIVE dans `norm` (toute lecture le voit) et n'entre au
// magasin qu'avec une vraie geste qui touche l'article. Les cas ③④⑥⑧
// disent cette verite-la ; la perte « 23 vs 1 » ne peut plus naitre.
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
  // TRAIN 2 (17.10.2026, Proprietaire : « une porte qui écrit demande un droit ») :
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

  it("③ R33 : le corps d'`uebersicht` n'ECRIT plus — ni sSet, ni file", () => {
    const REPO = lire("../../../modules/material/repository.js");
    const i = REPO.indexOf("async uebersicht() {");
    expect(i).toBeGreaterThan(-1);
    const corps = REPO.slice(i, REPO.indexOf("  },", i));
    // R33 · 27.10.2026 (coordinateur, trou state:material) : le semis ne se
    // persiste plus a la lecture ; il est DERIVE dans `norm`.
    expect(corps, "aucune ecriture dans la porte de lecture").not.toMatch(/sSet\(/);
    expect(corps, "aucune file d'ecriture non plus").not.toMatch(/sSeriell\(/);
    expect(corps, "elle lit le magasin par norm").toMatch(/const roh = await sGet\(MATERIAL_KEY, null\); const S = norm\(roh\);/);   // 23.12 : la même lecture en deux pas (l'état brut sert aussi plus bas)
    expect(REPO, "et norm derive le catalogue").toMatch(/const norm = \(s\) => mitStammdaten\(/);
  });
});

describe("JOSAN-V2-015 · LE COMPTE DES PIECES — l'ecriture n'est plus perdue", () => {
  it("④ R33 : une ecriture EN VOL et un `uebersicht` par-dessus — une seule ecriture, rien de perdu", async () => {
    expect(MEM[MATERIAL_KEY], "on part d'un magasin vide").toBeUndefined();
    const trace = [];
    const off = aufSchreiben((k) => {
      if (String(k) === MATERIAL_KEY)
        trace.push((MEM[MATERIAL_KEY]?.inventar || []).length);
    });
    const ecriture = materialRepository.inventarSpeichern(neuerArtikel("P-V015 Artikel du geste"));
    const vue = await materialRepository.uebersicht();
    const artikel = await ecriture;
    off();

    expect(artikel.id, "l'ecriture a bien eu lieu").toBeTruthy();
    const apres = MEM[MATERIAL_KEY].inventar || [];
    // La lecture n'ecrit plus : la seule ecriture est celle du geste, et elle
    // ne persiste QUE son article — le catalogue non touche reste derive.
    expect(trace, "une ecriture, celle du geste").toEqual([1]);
    expect(apres.map((a) => a.id)).toEqual([artikel.id]);
    // L'ecran, lui, est plein : le catalogue est derive a chaque lecture.
    const relu = await materialRepository.uebersicht();
    expect(relu.inventar.length, "le catalogue derive est a l'ecran").toBeGreaterThan(1);
    expect(relu.inventar.some((a) => a.id === artikel.id), "avec l'article du geste").toBe(true);
    expect(vue.inventar.length, "la vue du croisement est pleine aussi").toBeGreaterThan(1);
  });

  // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : « par exemple le Einsatztabelle il peut voir sans ecrire ». Le Teamleiter quitte DISPO_PLAN_SCHREIBT (roles.js l.922) et MATERIAL_SCHREIBT (l.930) ; il garde les DEUX VUES. Clause remplacee 1:1. Ils sont DEUX desormais a voir `material` sans l ecrire, et la raison de ne PAS poser la garde n en est que plus forte : la garde rendrait au Teamleiter un ecran VIDE, alors que l ordre lui promet « il peut voir sans ecrire ». Mesure refaite : `uebersicht` ne porte aucun `torWache("material")`, la lecture reste entiere.
  it("⑤ et pourquoi la garde n'a PAS ete posee : `teamleiter` et `qm` lisent `material` sans l'ecrire", () => {
    // La seule mesure qui tranche entre les deux sorties. Si un profil VOIT
    // `material` sans pouvoir l'ECRIRE, alors `torWache("material")` devant
    // `uebersicht` lui rend un ecran vide.
    const voientSansEcrire = Object.keys(DISPO_ALLOW)
      .filter((r) => DISPO_ALLOW[r].includes("material") && !darfSchreiben("material", r));
    expect(voientSansEcrire, "le Teamleiter depuis le 24.10, et `qm`").toEqual(["teamleiter", "qm"]);
  });

  it("⑥ R33 : ouvrir l'ecran = 0 ecriture, sous TOUT acteur", async () => {
    const ecrits = [];
    const off = aufSchreiben((k) => { ecrits.push(String(k)); });
    for (const drole of ["material", "master", "qm", "teamleiter", "projektmanager", null]) {
      setVerlaufAkteur(drole ? { name: `P-${drole}`, rolle: drole, drole } : null);
      const vue = await materialRepository.uebersicht();
      expect(vue.inventar.length, `ecran plein pour ${drole}`).toBeGreaterThan(0);
    }
    off();
    expect(ecrits, "uebersicht n'ecrit aucune cle").toEqual([]);
    expect(MEM[MATERIAL_KEY], "le magasin n'a pas ete ecrit").toBeUndefined();
  });

  it("⑧ R33 : une VRAIE geste sur un article du catalogue le persiste — lui seul", async () => {
    const vue = await materialRepository.uebersicht();
    const kat = vue.inventar[0];
    expect(MEM[MATERIAL_KEY]).toBeUndefined();
    await materialRepository.inventarFeld(kat.id, "bestand", "5");
    const apres = MEM[MATERIAL_KEY].inventar || [];
    expect(apres.map((a) => a.id), "seul l'article touche entre au magasin").toEqual([kat.id]);
    expect(apres[0].bestand).toBe(5);
    const relu = await materialRepository.uebersicht();
    expect(relu.inventar.length, "et l'ecran n'a ni perdu ni double une ligne").toBe(vue.inventar.length);
    expect(relu.inventar.find((a) => a.id === kat.id).bestand).toBe(5);
  });

  it("⑦ le semis ne date plus l'article de la LECTURE (corrigé BA-05 · L06 §10)", async () => {
    // Ce témoin figeait le défaut (« createdAt: new Date() » à chaque lecture).
    // Corrigé par BA-05 (banc M2 audit-1111-material-e, L06 §10) : la date du
    // catalogue est STABLE ; le témoin dit désormais la correction.
    const REPO = lire("../../../modules/material/repository.js");
    const i = REPO.indexOf("const mitStammdaten = (S) => {");
    expect(i).toBeGreaterThan(-1);
    expect(koerperAb(REPO, i)).not.toMatch(/createdAt: new Date\(\)\.toISOString\(\)/);
    const avant = new Date().toISOString();
    const u = await materialRepository.uebersicht();
    expect(u.inventar[0].createdAt < avant, "l'article du catalogue n'est plus daté de cette lecture-ci").toBe(true);
  });
});
