// ============================================================
//  06.09.2026 — BANC DE CONFIRMATION · S97 « Zwei Hände auf derselben Zelle ».
//
//  D'OÙ IL VIENT. `docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/
//  S97.confirm.json` rend l'élément ROUGE : sur les six lignes de
//  `repariert[]` du 05.09, DEUX sont confirmées à l'écran au mot près
//  (`repariert[2]` et `[3]` — le toast nomme « Am Server steht seit
//  06.09.2026, 04:43 · Fassung 486: {…} » après une collision réellement
//  provoquée). Les QUATRE autres ne sont pas fausses : elles n'ont PAS PU
//  ÊTRE LUES.
//
//   · `repariert[0]` / `[1]` — deux courses à deux onglets sur « Woche
//     kopieren → +7 Tage » : la première a buté sur la garde LOCALE
//     (« Zielwoche existiert bereits » des deux côtés), la seconde n'a rien
//     produit du tout. Le chemin `addWeek`/`copyWeek` n'a jamais été mis en
//     défaut.
//   · `repariert[4]` / `[5]` — juste après la collision confirmée,
//     `.fuss-halt` est lu VIDE dans les deux onglets : aucune entrée à
//     inspecter, donc ni bandeau ni persistance à mesurer.
//
//  CE QUE LE BANC A TROUVÉ DERRIÈRE CE « NON LU ». Trois faits, et chacun a
//  sa réparation ou son nom :
//
//   ① LE MOTIF N'ÉTAIT VRAI QUE POUR LA PREMIÈRE PIÈCE. `persistAll` ramasse
//     bien tous les refus depuis le 05.09 (`repariert[0]`), mais sa phrase
//     nommait toutes les pièces puis la cause de `fehler[0]` SEULE. Un
//     `plan:index` en collision et une semaine refusée par une session morte
//     se disaient tous deux « Daten wurden zwischenzeitlich geändert ».
//     Réparé : une cause commune → la phrase d'avant au caractère près ;
//     plusieurs causes → chaque pièce porte la sienne.
//
//   ② LE PAPIERKORB DU PIED DE MENU PARLAIT ENCORE LA LANGUE DU MAGASIN.
//     `repariert[4]` promet que le bandeau ET la Diagnose disent CE QUE /
//     POURQUOI / QUAND « jamais une clef de magasin ». La ligne RETENUE
//     l'avait obtenu le 05.09 (`haltZeile`) ; la ligne du PAPIERKORB — même
//     classe `.fuss-halt`, même bandeau — affichait toujours `x.key` NU. La
//     Diagnose, elle, était déjà passée aux phrases (`SystemLupe.jsx` l.268).
//     Des deux écrans que la cellule nomme, un seul disait vrai. Réparé.
//
//   ③ LE BANDEAU FAISAIT ATTENDRE CINQ SECONDES CE QU'IL VENAIT DE RETENIR.
//     `WarteschlangeFuss` ne relisait la file qu'au `setInterval(…,5000)`.
//     Le mesureur a lu `.fuss-halt` IMMÉDIATEMENT après le toast : même une
//     entrée parfaitement garée serait restée invisible. C'est la cause
//     d'instrument du « vide » rendu, et c'est aussi un vrai défaut d'écran —
//     le toast vient de dire de regarder. Réparé : `aufSchreiben` réveille le
//     comptage, le tick tombe à 1,5 s pour le seul chemin qui ne siffle pas.
//
//  ET CE QUI N'EST PAS RÉPARÉ, parce que ce n'est pas au correcteur de le
//  trancher : LA PREMIÈRE COLLISION SUR UNE CLEF ÉCRITE EN BLOC NE GARE RIEN
//  (`storage.js` l.442 — `versionen.delete` / `nachKollision.add` / `throw`,
//  sans `ausstandMerken`). C'est déjà l'`offen[2]` du 05.09, et c'est
//  EXACTEMENT pourquoi `.fuss-halt` était vide : il faut un SECOND geste pour
//  que la file se garnisse. Le banc l'ÉPINGLE ci-dessous (④) pour que la
//  prochaine sonde sache qu'elle doit taper deux fois — et pour que le jour
//  où la doctrine change, un banc le dise.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  MEM, setDemo, sGet, sSet, istKollision, schreibFehlerText, KOLLISION_MELDUNG,
  versionVergessen, ausstehendeSchreibungen, ausstandSenden,
} from "../storage.js";
import { schreibFehlerSatz, haltZeile, schluesselText, zeitText } from "../kollisionsText.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const LUPE = readFileSync(new URL("../../modules/diagnose/components/SystemLupe.jsx", import.meta.url), "utf8");
const leereMem = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

/** Le bloc de `persistAll`, tel qu'il est écrit dans l'écran. */
const persistAllQuelle = () => APP.slice(
  APP.indexOf("const persistAll=async(d,nur)=>{"),   // 30.10.2026 · W1-h 05-H1 : persistAll(d,nur) n'écrit que les semaines nommées (planTeilSchreiben.js).
  APP.indexOf("const saveWeekDebounced="));
/** Le corps de `WarteschlangeFuss`, tel qu'il est écrit dans l'écran. */
const fussQuelle = () => APP.slice(
  APP.indexOf("function WarteschlangeFuss({onHome,toast}){"),
  APP.indexOf("<WarteschlangeFuss onHome={onHome}"));

// ------------------------------------------------------------
//  ① `repariert[0]` — CHAQUE PIÈCE TENTE SA CHANCE, ET CHACUNE DIT LA
//  SIENNE. La règle de composition, jouée sur les VRAIS modules.
// ------------------------------------------------------------
describe("① S97/KONF2 · ce qui n'est pas parti se nomme, avec SON motif", () => {
  // La règle telle qu'elle est écrite dans `persistAll` — le banc la rejoue
  // sur les vraies phrases (`schreibFehlerText` + `schreibFehlerSatz`) au lieu
  // de la relire. `tt` est l'identité ici : ce qui est mesuré est la RÈGLE,
  // pas la traduction (l'écran, lui, passe le vrai `tt`).
  const satzFuer = (f) => schreibFehlerSatz(f.e, schreibFehlerText(f.e));
  const komponieren = (fehler) => {
    const gruende = [...new Set(fehler.map(satzFuer))];
    return "Nicht gespeichert: " + (gruende.length > 1
      ? fehler.map((f) => `${f.was} — ${satzFuer(f)}`).join(" · ")
      : `${fehler.map((f) => f.was).join(" · ")} — ${gruende[0]}`);
  };
  const kollision = (serverStand) => {
    const e = new Error("Kollision: plan:index"); e.kollision = true;
    if (serverStand) e.serverStand = serverStand;
    return e;
  };

  it("une seule cause : la phrase d'avant, au caractère près", () => {
    const e = kollision(null);
    const satz = komponieren([
      { was: "Wochen-Übersicht", e },
      { was: "Wochenplan 14.09-20.09.26", e },
    ]);
    expect(satz).toBe(`Nicht gespeichert: Wochen-Übersicht · Wochenplan 14.09-20.09.26 — ${KOLLISION_MELDUNG}`);
    expect(satz, "jamais une clef de magasin dans la phrase").not.toMatch(/plan:index|plan:week:/);
  });

  it("deux causes : chaque pièce porte la sienne — le motif de la semaine n'est plus celui de l'index", () => {
    const sitzung = new Error("Sitzung abgelaufen — bitte neu anmelden.");
    const satz = komponieren([
      { was: "Wochen-Übersicht", e: kollision(null) },
      { was: "Wochenplan 14.09-20.09.26", e: sitzung },
    ]);
    expect(satz).toContain(`Wochen-Übersicht — ${KOLLISION_MELDUNG}`);
    expect(satz).toContain("Wochenplan 14.09-20.09.26 — Sitzung abgelaufen");
    // LE DÉFAUT D'AVANT, nommé : la semaine héritait de la cause de l'index.
    expect(satz.indexOf(KOLLISION_MELDUNG), "la collision est dite UNE fois, sur SA pièce")
      .toBe(satz.lastIndexOf(KOLLISION_MELDUNG));
  });

  it("l'état du serveur reste accroché à la pièce qui l'a rencontré (`repariert[3]` ne perd rien)", () => {
    const satz = komponieren([
      { was: "Wochen-Übersicht", e: kollision({ updated_at: "2026-09-13T17:41:04.000Z", version: 486, value: "Krzysztof" }) },
      { was: "Stammdaten", e: new Error("Kein Netz") },
    ]);
    expect(satz).toContain("Fassung 486");
    expect(satz).toContain("Krzysztof");
    expect(satz).toMatch(/19:41/);
    expect(satz).toContain("Stammdaten — Kein Netz");
  });

  it("et l'écran écrit bien CETTE règle-là (`repariert[0]`/`[1]`, le branchement)", () => {
    const bloc = persistAllQuelle();
    expect(bloc, "la boucle des semaines reste sous try/catch")
      .toMatch(/for\(const w of teil\.wochen\)\{\s*try\{await planungRepository\.writeWeek/);
    expect(bloc, "les refus sont toujours ramassés").toMatch(/fehler\.push/);
    expect(bloc, "et ce qui n'est pas parti se NOMME").toMatch(/fehler\.map\(f=>f\.was\)/);
    // Le neuf : la cause n'est plus prise sur `fehler[0]` quand elles diffèrent.
    expect(bloc, "chaque pièce peut porter sa cause").toMatch(/gruende\.length>1/);
    expect(bloc).toMatch(/fehler\.map\(f=>`\$\{f\.was\} — \$\{satzFuer\(f\)\}`\)/);
    expect(bloc, "les objets d'erreur restent disponibles").toMatch(/err\.teile=fehler/);
    // Les deux appelants qui ne pouvaient pas attendre gardent leur voix.
    // 30.10.2026 · W1-h 05-H1 : addWeek/copyWeek passent `nur` (persistAll(nd,{…})).
    const alle = (APP.match(/persistAll\(nd[,)]/g) || []).length;
    const bewacht = (APP.match(/await persistAll\(nd\)/g) || []).length;
    const gefangen = (APP.match(/persistAll\(nd(?:,\{[^}]*\})?\)\.catch\(/g) || []).length;
    expect(gefangen, "addWeek ET copyWeek").toBe(2);
    expect(bewacht + gefangen, "aucun `persistAll(nd)` nu").toBe(alle);
    expect(APP).toMatch(/\[plan\] Woche nicht angelegt/);
    expect(APP).toMatch(/\[plan\] Woche nicht kopiert/);
  });
});

// ------------------------------------------------------------
//  ② `repariert[4]` — LES DEUX ÉCRANS DISENT LA MÊME LANGUE.
// ------------------------------------------------------------
describe("② S97/KONF2 · plus une seule clef de magasin nue dans `.fuss-halt`", () => {
  it("la ligne du Papierkorb ne montre plus `x.key` — elle montre la phrase, la clef passe en infobulle", () => {
    const fuss = fussQuelle();
    expect(fuss, "l'ancienne forme, celle qui affichait la clef nue")
      .not.toMatch(/<span className="fuss-konto">\{x\.key\}<\/span>/);
    expect(fuss, "le Papierkorb passe par le module pur").toMatch(/korbOffen&&korb\.map\(x=>\{const s=schluesselText\(x\.key\)/);
    expect(fuss, "la clef reste, en infobulle").toMatch(/title=\{s\.roh\}>\{s\.text\}</);
    expect(fuss, "et la ligne dit QUAND").toMatch(/zeitText\(x\.verworfenAm\|\|x\.ts\)/);
  });

  it("aucune clef de magasin ne peut plus sortir de ces lignes-là (la règle, jouée)", () => {
    for (const key of ["plan:week:14.09-20.09.26", "plan:index", "app:stammdaten", "state:lohn"]) {
      const s = schluesselText(key);
      expect(s.text, `« ${key} » ne doit jamais s'afficher tel quel`).not.toBe(key);
      expect(s.text).not.toMatch(/^(plan|app|state):/);
      expect(s.roh, "la clef n'est pas perdue").toBe(key);
    }
    // La ligne RETENUE et la ligne du Papierkorb tiennent la même promesse.
    const z = haltZeile({ key: "plan:index", grund: "kollision", ts: Date.parse("2026-09-13T17:41:04.000Z") });
    expect(z.was).not.toMatch(/plan:index/);
    expect(z.warum, "une phrase, jamais le jeton").not.toBe("kollision");
    expect(z.wann).toBeTruthy();
    expect(zeitText(Date.parse("2026-09-13T17:41:04.000Z"))).toMatch(/19:41/);
  });

  it("la Diagnose, elle, n'a pas régressé : mêmes phrases des deux côtés", () => {
    expect(LUPE).toMatch(/haltZeile/);
    expect(LUPE, "le Papierkorb de la Diagnose nomme la pièce").toMatch(/schluesselText\(e\.key\)\.text/);
  });
});

// ------------------------------------------------------------
//  ③ `repariert[4]` (l'instrument) — CE QUI VIENT D'ÊTRE RETENU SE DIT
//  MAINTENANT. La cause du « vide » lu par le mesureur.
// ------------------------------------------------------------
describe("③ S97/KONF2 · le bandeau ne fait plus attendre cinq secondes", () => {
  it("le pied de menu se réveille au bus d'écritures, et son tick ne dépasse plus 1,5 s", () => {
    const fuss = fussQuelle();
    expect(fuss, "l'ancien tick de cinq secondes n'existe plus").not.toMatch(/setInterval\(zaehlen,5000\)/);
    const tick = /setInterval\(zaehlen,(\d+)\)/.exec(fuss);
    expect(tick, "le filet reste — c'est le seul témoin du refus À LA PORTE").toBeTruthy();
    expect(Number(tick[1])).toBeLessThanOrEqual(1500);
    expect(fuss, "et le bus réveille le comptage sans attendre le tick").toMatch(/aufSchreiben\(\(\)=>\{/);
    expect(fuss, "les rafales sont coalescées, pas vingt comptages").toMatch(/if\(anstehend\)return;/);
    expect(fuss, "et l'abonnement se rend").toMatch(/abbestellen&&abbestellen\(\)/);
  });

  it("`aufSchreiben` est bien importé du magasin (pas d'API inventée)", () => {
    expect(APP).toMatch(/ausstandWiederherstellen, aufSchreiben \} from "\.\.\/lib\/storage\.js"/);
    expect(APP).toMatch(/haltZeile, schluesselText, zeitText \} from "\.\.\/lib\/kollisionsText\.js"/);
  });
});

// ------------------------------------------------------------
//  ④ + ⑤ `repariert[4]`/`[5]` — JOUÉ SUR LE VRAI MAGASIN : QUAND LA FILE SE
//  GARNIT, ET CE QU'ELLE FAIT ENSUITE TOUTE SEULE (rien).
// ------------------------------------------------------------
describe("④ S97/KONF2 · la file se garnit au SECOND geste — et jamais ne repart seule", () => {
  let alterWindow;
  beforeEach(() => { alterWindow = globalThis.window; leereMem(); setDemo(false); });
  afterEach(() => {
    if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
    leereMem(); setDemo(false);
  });

  const serveurMonter = () => {
    const daten = new Map();
    globalThis.window = {
      storage: {
        async get(key) { const r = daten.get(key); return r ? { value: r.value, version: r.version } : null; },
        async set(key, value, erwartet) {
          const r = daten.get(key);
          const jetzt = r ? r.version : null;
          if (erwartet && erwartet.v !== jetzt) {
            const e = new Error("Kollision: " + key); e.kollision = true;
            if (r) e.serverStand = { value: r.value, version: r.version, updated_at: r.updated_at || null };
            throw e;
          }
          const version = (jetzt || 0) + 1;
          daten.set(key, { value, version, updated_at: "2026-09-13T17:41:04.000Z" });
          return { version };
        },
      },
      addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; },
      localStorage: undefined,
    };
    return daten;
  };

  // Une clef PAR mesure : `nachKollision` est un état de module qui survit
  // d'un `it` à l'autre (même précaution que le banc du 05.09).
  const K1 = "plan:week:05.10-11.10.26";
  const K2 = "plan:week:12.10-18.10.26";

  it("PREMIÈRE collision : refusée, nommée — et la file reste VIDE. Voilà pourquoi `.fuss-halt` était vide.", async () => {
    const daten = serveurMonter();
    await sSet(K1, { mo: "Krzysztof" });
    await sGet(K1, null);
    daten.set(K1, { value: JSON.stringify({ mo: "Krzysztof" }), version: 486,
      updated_at: "2026-09-13T17:41:04.000Z" });
    let refus = null;
    await sSet(K1, { mo: "Marlène" }).catch((e) => { refus = e; });

    expect(istKollision(refus), "le refus a bien eu lieu").toBe(true);
    expect(schreibFehlerSatz(refus, KOLLISION_MELDUNG), "et il se dit, avec Fassung et valeur")
      .toMatch(/Fassung 486/);
    // LE FAIT MESURÉ À L'ÉCRAN, ici reproduit sans navigateur : au PREMIER
    // refus, la file ne porte rien. Ce n'est pas un défaut de l'écran ni de la
    // sonde — c'est `storage.js` l.442, et c'est l'`offen[2]` du 05.09
    // (doctrine à trancher : garer dès la première ferait double-écrire sur
    // les clefs que `sSeriell` rejoue).
    expect(ausstehendeSchreibungen().filter((x) => x.key === K1).length,
      "la file est vide APRÈS un refus réel — c'est le fait, pas une erreur de lecture").toBe(0);
    expect(JSON.parse(daten.get(K1).value).mo, "et le serveur n'a pas bougé").toBe("Krzysztof");
  });

  it("SECOND geste sans relecture : la porte du n°428 gare la saisie, et le bandeau a enfin sa ligne", async () => {
    const daten = serveurMonter();
    await sSet(K2, { mo: "Krzysztof" });
    await sGet(K2, null);
    daten.set(K2, { value: JSON.stringify({ mo: "Krzysztof" }), version: 486,
      updated_at: "2026-09-13T17:41:04.000Z" });
    await sSet(K2, { mo: "Marlène" }).catch(() => {});
    versionVergessen(K2);                       // rien n'a été relu depuis
    await sSet(K2, { mo: "Marlène" }).catch(() => {});

    const file = ausstehendeSchreibungen().filter((x) => x.key === K2);
    expect(file.length, "LA RECETTE DE LA PROCHAINE SONDE : deux gestes, pas un").toBe(1);
    expect(file[0].grund).toBe("kollision");
    expect(file[0].wartetAufBestaetigung, "22.10 : plus aucun OK à donner").toBe(false);

    // Ce que le bandeau AFFICHE de cette entrée — la cellule du tableau
    // d'impact, lue là où le scénario la lit.
    const z = haltZeile(file[0]);
    expect(z.was).toContain("12.10-18.10.26");
    expect(z.was, "jamais la clef de magasin").not.toMatch(/plan:week:/);
    expect(z.warum, "jamais le jeton").not.toBe("kollision");
    expect(z.warum).toMatch(/automatisch zusammengeführt/);
    expect(z.wann, "et QUAND").toBeTruthy();

    // `repariert[5]` RELU LE 22.10 (le propriétaire : « tout automatiquement, sans
    // OK »). Le rejeu ne renvoie pas la valeur refusée TELLE QUELLE : il relit
    // le serveur et fusionne. Ici, le même champ des deux côtés : la saisie de
    // Marlène, faite APRÈS celle de Krzysztof, gagne (doctrine B), et la valeur
    // de Krzysztof est écrite au Verlauf (storage.js, fin du fichier).
    expect(JSON.parse(daten.get(K2).value).mo, "avant le rejeu, Krzysztof tient sa case").toBe("Krzysztof");
    const r = await ausstandSenden();
    expect(r.gesendet, "réglée sans geste").toBe(1);
    expect(ausstehendeSchreibungen().filter((x) => x.key === K2).length, "plus rien n'attend").toBe(0);
    expect(JSON.parse(daten.get(K2).value).mo, "la saisie la plus récente tient la case").toBe("Marlène");
  });
});
