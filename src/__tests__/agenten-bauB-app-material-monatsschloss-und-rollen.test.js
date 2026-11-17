// ============================================================
//  04.09.2026 — RONDE ABC, CONSTRUCTEUR « app-jsx ». LE BANC DE CE QUI EST BÂTI.
//
//  Cinq manques nommés par la liste B et la décision C6 de la ronde,
//  tous situés dans `src/legacy/App.jsx` :
//
//   ① C6 — `mat[mi].tag` ET LE MOIS CLOS. `mutMat` ne consultait JAMAIS
//      `abschlussRepository.istGeschlossen` : on ajoutait, corrigeait et
//      SUPPRIMAIT une ligne de matériel d'un mois déjà facturé, en silence,
//      pendant que la ligne d'heures juste à côté était protégée depuis la
//      ronde 7. La décision tranchée : le verrou ne mord QUE si `tag` se LIT
//      comme une date (indice 0…6 de la semaine affichée, `JJ.MM.`,
//      `JJ.MM.AAAA`, ISO) d'un mois clos ; un `tag` vide ou illisible reste un
//      ÉTAT NORMAL — du matériel sur un jour sans Schicht n'est pas une
//      anomalie, et on ne refuse jamais sur une ignorance.
//
//   ② `🗑 Einsatzplanung entfernen` — le geste le plus destructeur de la
//      maison (toutes les semaines + toute la cascade des chantiers) vivait
//      dans les Stammdaten SANS AUCUNE GARDE DE RÔLE. La Verwaltung, qui n'a
//      jamais eu le droit d'écrire une ligne du plan, pouvait le vider entier.
//
//   ③ `GeoLauf` — la correction du km ne se montait POUR PERSONNE : le
//      composant porte sa garde (`darfKorrigieren = !!drole && darfSchreiben
//      ("plan", …)`) et son unique hôte ne lui passait ni `drole` ni
//      `schreibRechte`. Un droit réglable dans la matrice, inatteignable à
//      l'écran. C'est le seul point de la ronde qui se RENDE : il est rendu.
//
//   ④ LN — le `<select>` de statut lisait une liste GRAVÉE
//      `["master","chefin","lnb"]` alors que le domaine `ln` est entré dans
//      `SCHREIB_BEREICHE` à la ronde 7 : la case cochée dans les Stammdaten ne
//      changeait rien. Une case qui ne fait rien est pire qu'une case absente.
//
//   ⑤ Fahrgemeinschaft — « Ich komme » était TERMINAL par personne :
//      `empfangBestaetigen` écrit, rien ne lève. Le bouton de retrait est posé
//      avec motif obligatoire, derrière un `typeof` tant que la porte
//      `empfangZurueckziehen` n'est pas arrivée du territoire voisin.
//
//   ⑥ Les dix-sept domaines des Schreibrechte sortaient EN ALLEMAND BRUT sur
//      le seul écran qui distribue les droits d'écriture.
//
//  MÉTHODE, celle des bancs des rondes 6 et 7 : les PORTES sont JOUÉES sur le
//  magasin en mémoire (MEM/DEMO) ; le CÂBLAGE d'écran, qu'un fichier de 12 200
//  lignes ne laisse pas monter dans un test, est lu à la source ; et le
//  composant qui tient debout seul (`GeoLauf`) est RENDU — bouton présent pour
//  le rôle qui a le droit, ABSENT pour les autres.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { quelle } from "./_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();

// Les cloches sont interceptées : on veut les LIRE, pas les livrer.
const GESENDET = [];
vi.mock("../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; } } };
});

const S = await import("../lib/storage.js");
S.setDemo(true);
const { abschlussRepository, ABSCHLUSS_KEY } = await import("../modules/abschluss/repository.js");
const { SCHREIB_BEREICHE, darfSchreiben, schreibRollen, DROLE_ORDER } = await import("../lib/roles.js");
const { monthKey } = await import("../lib/dates.js");
const GeoLauf = (await import("../modules/einsatzsteuerung/components/GeoLauf.jsx")).default;

const tt = (s) => s;

beforeEach(async () => {
  GESENDET.length = 0;
  await S.sSet(ABSCHLUSS_KEY, {});
});

// ------------------------------------------------------------
//  ① C6 — LE `tag` DU MATÉRIEL ET LE MOIS CLOS
// ------------------------------------------------------------
describe("C6 · le matériel d'un mois clos", () => {
  it("la porte du mois EXISTE et REFUSE — c'est elle que l'écran consulte", async () => {
    // Le verrou n'est pas un état d'écran : c'est le dépôt qui le tient.
    expect(await abschlussRepository.istGeschlossen("2026-07")).toBe(false);
    await abschlussRepository.schliessen({ monat: "2026-07", schnappschuss: { stunden: 0 },
      akteur: "Chefin", rolle: "chefin" });
    expect(await abschlussRepository.istGeschlossen("2026-07")).toBe(true);
    // Un mois voisin ne se ferme pas par contagion.
    expect(await abschlussRepository.istGeschlossen("2026-08")).toBe(false);
  });

  it("`mutMat` porte désormais la garde, et les trois gestes lui donnent le `tag`", () => {
    expect(APP, "mutMat n'accepte pas le tag du geste")
      .toMatch(/const mutMat=\(fn,tagWert\)=>\{if\(!kannMaterial\)return;/);
    expect(APP, "mutMat n'interroge pas le mois clos")
      .toMatch(/if\(tagWert!==undefined&&matSperrt\(tagWert\)\)return;/);
    // addMat connaît le jour qu'il pose ; setMat et delMat lisent celui de la ligne.
    expect(APP).toMatch(/const addMat=\(bi,d\)=>mutMat\([\s\S]{0,160}\},d\);/);
    // 04.09.2026 — RÈGLE (1) DE PROPRIETAIRE : « avant un acte irréversible ou très
    // important, la boîte demande "Bist du sicher ?" ». `delMat` efface une
    // ligne de matériel planifié sur un « × » de 18 px : il passe désormais par
    // `frage()` et devient donc `async`, avec la question AVANT `mutMat`.
    // Ce que ce banc protège n'a pas changé d'un pouce — c'est que le geste
    // donne bien à `mutMat` le `tag` de la ligne, seule garde du mois clos.
    // 16.10.2026 · BUGS-947 · L01 — LA MEME MALADIE QUE CELLE DU DESSOUS, UNE
    // LIGNE PLUS HAUT. Cette mesure-ci pesait DEUX distances : 700 caracteres
    // entre l'entete de `delMat` et son `mutMat(`, puis 80 entre ce `mutMat(`
    // et son dernier argument. La seconde a derive : S018-3 a pose DANS
    // l'updateur la garde de concurrence (la ligne a-t-elle encore le meme nom
    // au moment d'ecrire ?), qui fait a elle seule plus de 80 caracteres.
    // Le FAIT garde n'a pas bouge : `delMat` donne a `mutMat` le `tag` de la
    // ligne, seule garde du mois clos. On le DERIVE donc — on lit le dernier
    // argument de l'appel en comptant les parentheses, au lieu de parier sur
    // la longueur du premier.
    const delI = APP.indexOf("const delMat=async(bi,mi)=>{");
    expect(delI, "`delMat` n'existe plus sous ce nom").toBeGreaterThan(-1);
    const mutI = APP.indexOf("mutMat(", delI);
    expect(mutI, "`delMat` n'ecrit plus par `mutMat`").toBeGreaterThan(delI);
    // Les arguments de premier niveau de cet appel :
    const args = (() => {
      let prof = 0, debut = mutI + "mutMat(".length, out = [];
      for (let i = debut; i < APP.length; i += 1) {
        const c = APP[i];
        if ("({[".includes(c)) prof += 1;
        else if (")}]".includes(c)) { if (prof === 0) { out.push(APP.slice(debut, i)); break; } prof -= 1; }
        else if (c === "," && prof === 0) { out.push(APP.slice(debut, i)); debut = i + 1; }
      }
      return out;
    })();
    expect(args.length, "`mutMat` doit recevoir DEUX arguments : l'updateur et le tag").toBe(2);
    expect(args[1].trim(), "le tag donne a `mutMat` n'est plus celui de la ligne")
      .toBe("matTagVon(bi,mi)");
    // 16.10.2026 · BUGS-947 (coordination) — CETTE MESURE PESAIT UNE DISTANCE,
    // PAS UN ORDRE, ET C'EST LA DISTANCE QUI A DERIVE. Le 15.10 a pose entre la
    // question et l'ecriture un commentaire et une ligne reelle (la Loeschung
    // proposee aux autres jours) : 224 caracteres la ou la fenetre en tolerait
    // 120. Le FAIT garde — la question precede l'ecriture — n'avait pas bouge
    // d'un pouce ; seule sa facon d'etre lue etait devenue fausse. Mesure par
    // le lot L01, verifiee par la coordination : les cinq autres assertions de
    // ce cas passaient, celle-ci seule tombait.
    // On DERIVE donc l'ordre des positions, au lieu de l'approcher par une
    // fenetre : une ligne de plus entre les deux ne pourra plus faire mentir
    // ce banc, et l'exigence reste entiere.
    const delBloc = APP.slice(APP.indexOf("const delMat=async(bi,mi)=>{"), APP.indexOf("const delMat=async(bi,mi)=>{") + 1000);
    const iFrage = delBloc.indexOf("}))return;");
    const iSchreiben = delBloc.indexOf("mutMat(");
    expect(iFrage, "delMat ne pose plus de question avant d'effacer").toBeGreaterThan(-1);
    expect(iSchreiben, "delMat n'ecrit plus par mutMat").toBeGreaterThan(-1);
    expect(iFrage, "la question précède l'écriture, jamais l'inverse").toBeLessThan(iSchreiben);
    expect(APP, "setMat pouvait faire sonner une cloche pour une écriture refusée")
      .toMatch(/const setMat=\(bi,mi,f,v\)=>\{[\s\S]{0,400}if\(matSperrt\(matTagVon\(bi,mi\)\)\)return;/);
  });

  it("la LECTURE du `tag` est celle qui a été tranchée — et rien de plus", () => {
    // La règle est écrite une seule fois, dans `matTagMonat`. On la relit ici
    // telle qu'elle est posée : indice de jour, ISO, JJ.MM.(AAAA) — et null
    // pour tout le reste. `null` = le geste PASSE.
    expect(APP).toMatch(/const matTagMonat=\(v\)=>\{/);
    expect(APP, "un tag vide doit rester un état normal").toMatch(/if\(!s\)return null;/);
    expect(APP, "l'indice de jour de la semaine affichée").toMatch(/if\(\/\^\[0-6\]\$\/\.test\(s\)\)return monatVonTag\(Number\(s\)\);/);
    expect(APP, "la date ISO").toMatch(/if\(\/\^\\d\{4\}-\\d\{2\}-\\d\{2\}\$\/\.test\(s\)\)return monthKey\(s\);/);
    expect(APP, "JJ.MM. et JJ.MM.AAAA").toMatch(/const m=\/\^\(\\d\{1,2\}\)\\\.\(\\d\{1,2\}\)\\\.\(\\d\{4\}\)\?\$\/\.exec\(s\);/);
    expect(APP, "tout le reste doit rendre null, jamais un mois deviné")
      .toMatch(/return null;\};\s*\n\s*\/\*\* Le refus qui NOMME le mois/);
    // Et le refus NOMME le mois, comme `monatSperrt` juste au-dessus.
    expect(APP).toMatch(/const matSperrt=\(v\)=>\{[\s\S]{0,260}monthLabel\(m\)/);
    expect(APP).toMatch(/const matSperrt=\(v\)=>\{[\s\S]{0,320}Monat abgeschlossen: keine Änderung mehr möglich\./);
  });

  it("SAIN — la règle de lecture, rejouée telle quelle sur les cas de la décision", () => {
    // Le même arbre que `matTagMonat`, rejoué ici sur des valeurs réelles :
    // ce qui se lit comme une date rend un mois, le reste rend null.
    // Le mois de la SEMAINE affichée : ici septembre 2026, quel que soit le jour.
    const monatVonTag = () => "2026-09";
    const lesen = (v, jahrDerWoche = 2026) => {
      if (v == null) return null;
      const s = String(v).trim();
      if (!s) return null;
      if (/^[0-6]$/.test(s)) return monatVonTag(Number(s));
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return monthKey(s);
      const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})?$/.exec(s);
      if (m) {
        const jahr = m[3] ? Number(m[3]) : jahrDerWoche;
        const mon = Number(m[2]);
        if (!jahr || mon < 1 || mon > 12) return null;
        return `${jahr}-${String(mon).padStart(2, "0")}`;
      }
      return null;
    };
    expect(lesen(0)).toBe("2026-09");          // indice de jour → mois de la semaine
    expect(lesen("2026-09-14")).toBe("2026-09"); // ISO
    expect(lesen("14.09.")).toBe("2026-09");     // année du lundi affiché
    expect(lesen("14.09.2025")).toBe("2025-09"); // année écrite
    // ÉTATS NORMAUX — le geste passe, personne n'est accusé.
    for (const v of [null, undefined, "", "   ", "Mo", "9", "-1", "14.13.", "irgendwas"])
      expect(lesen(v), `« ${String(v)} » n'engage aucun mois`).toBe(null);
  });
});

// ------------------------------------------------------------
//  ② « Einsatzplanung entfernen » — la garde de rôle
// ------------------------------------------------------------
describe("B · l'effacement de toute la planification", () => {
  it("le bouton ne se monte que pour un profil qui écrit dans le plan", () => {
    const zeile = APP.split("\n").find((l) => l.includes('tt("🗑 Einsatzplanung entfernen")'));
    expect(zeile, "le bouton a disparu").toBeTruthy();
    expect(zeile, "le bouton n'est pas gardé par le rôle")
      .toMatch(/darfSchreiben\("plan",drole,schreibRechte\)&&<button/);
    // Un vide muet se lit comme une panne : l'absence NOMME sa raison.
    expect(APP).toMatch(/!darfSchreiben\("plan",drole,schreibRechte\)&&\s*\n?\s*<span className="fns"[\s\S]{0,200}nur mit Schreibrecht für die Einsatztabelle/);
  });

  it("la matrice REFUSE la Verwaltung et accepte l'Einsatzleitung", () => {
    // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : « par exemple le Einsatztabelle il peut voir sans ecrire ». Le Teamleiter quitte DISPO_PLAN_SCHREIBT (roles.js l.922) et MATERIAL_SCHREIBT (l.930) ; il garde les DEUX VUES. Clause remplacee 1:1.
    for (const r of ["verwaltung", "lohn", "statistiker", "kraftstoff", "material", "fuhrpark", "teamleiter", ""])
      expect(darfSchreiben("plan", r, null), `${r} ne vide pas la planification`).toBe(false);
    for (const r of ["master", "chefin", "einsatzleiter"])
      expect(darfSchreiben("plan", r, null), `${r} édite le plan`).toBe(true);
  });
});

// ------------------------------------------------------------
//  ③ GeoLauf — LE SEUL POINT QUI SE REND
// ------------------------------------------------------------
describe("B · la correction du kilomètre se monte enfin", () => {
  const matrix = { "ma|Ali|Baustelle Nord": { km: 42, quelle: "geo" } };
  const mitarbeiter = [{ id: "m1", name: "Ali", start: "Musterstr. 1, Kassel" }];
  const baustellen = ["Baustelle Nord"];
  const rendern = (drole, schreibRechte = null) => renderToStaticMarkup(
    createElement(GeoLauf, { matrix, mitarbeiter, baustellen, tt, toast: () => {},
      drole, schreibRechte, akteur: "Ali" }));

  it("l'hôte passe le rôle et la surcharge — sans eux la garde était toujours fausse", () => {
    expect(APP).toMatch(/<GeoLauf matrix=\{distanzMatrix\}[\s\S]{0,400}drole=\{drole\} schreibRechte=\{schreibRechte\}/);
  });

  it("le bouton EST là pour l'Einsatzleitung", () => {
    expect(rendern("einsatzleiter")).toContain("Entfernung korrigieren");
  });

  it("le bouton N'EST PAS là pour les profils sans droit d'écriture sur le plan", () => {
    for (const r of ["verwaltung", "lohn", "statistiker", "kraftstoff"])
      expect(rendern(r), `${r} ne corrige pas un km`).not.toContain("Entfernung korrigieren");
  });

  it("sans rôle du tout, rien ne se monte — on ne devine pas un droit", () => {
    expect(renderToStaticMarkup(createElement(GeoLauf,
      { matrix, mitarbeiter, baustellen, tt, toast: () => {} })))
      .not.toContain("Entfernung korrigieren");
  });

  it("une surcharge enregistrée ouvre la porte, et l'écran la lit", () => {
    expect(rendern("verwaltung", { plan: ["master", "verwaltung"] }))
      .toContain("Entfernung korrigieren");
  });
});

// ------------------------------------------------------------
//  ④ LN — la liste gravée devient la matrice
// ------------------------------------------------------------
describe("B · le statut d'un LN se règle dans la matrice", () => {
  it("l'écran lit `darfSchreiben(\"ln\", …)` et non plus une liste écrite en dur", () => {
    expect(APP).toMatch(/const lnRechte=\(data&&data\.stammdaten&&data\.stammdaten\.schreibrechte\)\|\|null;/);
    expect(APP).toMatch(/const lnDarf=darfSchreiben\("ln",drole,lnRechte\);/);
    expect(APP, "la liste gravée traîne encore dans l'écran")
      .not.toMatch(/\["master","chefin","lnb"\]\.includes\(drole/);
  });

  it("personne ne gagne ni ne perd un droit ce jour — la liste standard est la même", () => {
    expect(schreibRollen("ln", null)).toEqual(["master", "chefin", "lnb"]);
    for (const r of ["material", "verwaltung", "statistiker", "einsatzleiter"])
      expect(darfSchreiben("ln", r, null), `${r} ne décide pas d'un LN`).toBe(false);
  });
});

// ------------------------------------------------------------
//  ⑤ Fahrgemeinschaft — « Ich komme » se reprend
// ------------------------------------------------------------
describe("B · la promesse de venir n'est plus terminale", () => {
  it("le bouton de retrait existe, avec motif OBLIGATOIRE", () => {
    expect(APP).toMatch(/tt\("Doch nicht mitfahren"\)/);
    expect(APP).toMatch(/titel:tt\("Zusage zurückziehen\?"\)[\s\S]{0,400}pflicht:true/);
    expect(APP, "le motif doit voyager jusqu'à la porte, à sa vraie place")
      .toMatch(/empfangZurueckziehen\(f\.id,\{maId:me\?\.id,name\},a\.text,name\)/);
  });

  it("la porte est là, et elle REFUSE une reprise muette", async () => {
    const { fahrgemeinschaftenRepository } = await import("../modules/fahrgemeinschaft/repository.js");
    expect(typeof fahrgemeinschaftenRepository.empfangZurueckziehen).toBe("function");
    await expect(fahrgemeinschaftenRepository.empfangZurueckziehen("egal", { name: "Ali" }, "", "Ali"))
      .rejects.toThrow(/Grund ist Pflicht/);
  });

  it("il ne se monte QUE pour qui a déjà dit « Ich komme » — et seulement si la porte est là", () => {
    // 12.10.2026 · n°481 — LES DEUX MOITIÉS DE CE CAS SONT INTACTES : il faut
    // un « Ich komme » enregistré, et la porte de la reprise doit exister. Ce
    // qui a changé est le STATUT : un équipage en « Problem » roule encore, il
    // a seulement perdu quelqu'un, et fermer le bouton là retirait la parole au
    // conducteur et à l'autre passager. `lebt` est ce statut-là, lu une fois.
    expect(APP).toMatch(/!!\(f\.empfangen\|\|\{\}\)\[me\?\.id\|\|clean\(name\)\]&&lebt&&\s*\n?\s*typeof fahrgemeinschaftenRepository\.empfangZurueckziehen==="function"/);
    expect(APP, "et `lebt` ne s'élargit pas au delà des deux statuts vivants")
      .toContain('const lebt=f.status==="Bestätigt"||f.status==="Problem";');
  });

  it("l'engagement d'origine, lui, n'a pas bougé", () => {
    expect(APP).toMatch(/empfangBestaetigen\(f\.id,\{maId:me\?\.id,name\},name\)/);
  });
});

// ------------------------------------------------------------
//  ⑦ LA DISPENSE n158 QUI EST ACCORDÉE ICI SE PAIE D'UNE PREUVE
//
//  `lohn.freigeben` / `lohn.freigabeZuruecknehmen` entrent dans la liste
//  BEKANNT de `n158-kein-akt-ohne-spur.test.js` comme FAUX POSITIFS : leur
//  trace part du helper `freigabeSpur`, que le détecteur de la clause ⑦ ne
//  voit pas (il ne lit que le corps de la méthode). Une dispense sur une porte
//  d'ARGENT ne se donne pas sur parole : la voici jouée, et la ligne relue.
// ------------------------------------------------------------
describe("n158 · la Freigabe du salaire écrit bien au Verlauf", () => {
  it("la porte trace — acteur, avant, après — et la cloche part au salarié", async () => {
    const { lohnRepository, LOHN_FREIGABE_KEY } = await import("../modules/lohn/repository.js");
    const { verlaufListe } = await import("../lib/verlauf.js");
    await S.sSet(LOHN_FREIGABE_KEY, {});
    await lohnRepository.freigeben({ monat: "2026-08", mitarbeiterId: "m1",
      name: "Ali Yılmaz", akteur: "Lohnbuchhaltung", drole: "lohn" });
    const zeilen = (await verlaufListe("lohn")).filter((e) => e.aktion === "lohn_freigegeben");
    expect(zeilen.length, "la Freigabe n'a rien écrit au Verlauf").toBeGreaterThan(0);
    const z = zeilen[zeilen.length - 1];
    expect(z.ref).toBe("2026-08|m1");
    expect(z.nachher).toBeTruthy();
    expect(GESENDET.some((n) => n.an === "ma:m1" && n.typ === "lohn_freigabe"),
      "le salarié n'apprend pas que son salaire est arrêté").toBe(true);
  });

  it("la reprise exige un motif — et le refus le dit", async () => {
    const { lohnRepository } = await import("../modules/lohn/repository.js");
    await expect(lohnRepository.freigabeZuruecknehmen({ monat: "2026-08",
      mitarbeiterId: "m1", grund: "", akteur: "Lohnbuchhaltung", drole: "lohn" }))
      .rejects.toThrow(/Grund/);
  });

  it("un rôle sans droit ne libère aucun salaire", async () => {
    const { lohnRepository } = await import("../modules/lohn/repository.js");
    await expect(lohnRepository.freigeben({ monat: "2026-08", mitarbeiterId: "m2",
      akteur: "Wer", drole: "material" })).rejects.toThrow();
  });
});

// ------------------------------------------------------------
//  ⑥ Les dix-sept domaines, dits dans les six langues
// ------------------------------------------------------------
describe("B · les libellés des domaines passent par tt()", () => {
  it("le tableau des Schreibrechte traduit le nom du domaine", () => {
    expect(APP).toMatch(/<td><b>\{tt\(SCHREIB_BEREICHE\[b\]\.label\)\}<\/b><\/td>/);
    expect(APP, "le libellé brut est resté quelque part")
      .not.toMatch(/<td><b>\{SCHREIB_BEREICHE\[b\]\.label\}<\/b><\/td>/);
  });

  it("chaque domaine a bien un libellé à traduire — aucun n'est vide", () => {
    const bereiche = Object.keys(SCHREIB_BEREICHE);
    expect(bereiche.length).toBeGreaterThanOrEqual(17);
    for (const b of bereiche)
      expect(String(SCHREIB_BEREICHE[b].label || "").trim(), `${b} sans libellé`).not.toBe("");
  });

  it("SAIN — les rôles rendus à côté du libellé restent ceux de la maison", () => {
    expect(DROLE_ORDER.length).toBeGreaterThan(0);
    expect(schreibRollen("material", null)).toContain("material");
  });
});
