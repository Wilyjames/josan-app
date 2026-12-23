// ============================================================
//  05.09.2026 — BANC DE SCÉNARIO · S97 « Zwei Hände auf derselben Zelle ».
//
//  CE QUE LE SCÉNARIO DEMANDE (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md,
//  tableau d'impact) :
//    · « Speicher/conflit — 1 conflit dit en clair, saisie gardée
//      "verweigert" · bandeau + Diagnose → Warteschlange · AUTEUR, HEURE ET
//      VALEUR DU SERVEUR NOMMÉS » ;
//    · « Speicher (règle dure) — la valeur refusée n'est JAMAIS renvoyée
//      seule · 0 envoi automatique » ;
//    · signature d'échec : « le conflit dit en anglais technique
//      ("409 conflict") au lieu d'une phrase ».
//
//  CE QUI ÉTAIT MESURÉ À L'ÉCRAN (rendu du mesureur, 04→05.09) : le semis de
//  la Baustelle ne survivait pas au F5 « sans un mot ». Deux causes trouvées
//  dans le code, et corrigées ici :
//   ① `persistAll` (App.jsx) abandonnait au PREMIER refus et son échec était
//      MUET aux deux endroits qui l'appellent sans `await` (`addWeek`,
//      `copyWeek`) — la semaine s'affichait, rien n'était écrit, personne ne
//      le disait. C'est mot pour mot le défaut que §14.3 avait corrigé pour
//      `saveWeekDebounced` et qui vivait encore quatre lignes plus haut.
//   ② le conflit, lui, ne nommait RIEN : le bandeau du pied de menu et la
//      Diagnose affichaient la CLEF DE MAGASIN (`plan:week:14.09-20.09.26`)
//      et le JETON de cause (`Grund: kollision`). Un identifiant de KV est le
//      « 409 conflict » du scénario, écrit dans une autre langue de machine.
//
//  CE BANC NE LIT PAS UN VERDICT : les cellules ① et ② se jouent sur le VRAI
//  `sSet` au-dessus d'un magasin d'équipe qui refuse sur version périmée —
//  l'objet d'erreur, la file d'attente et sa cause sont ceux de l'app. Seules
//  les deux dernières assertions regardent la source, et seulement pour
//  prouver un BRANCHEMENT (le `.catch` qui manquait), jamais un calcul.
//
//  CE QUE LE BANC NE PROUVE PAS, et le scénario le demandait : L'AUTEUR.
//  `app_state` porte key/value/version/updated_at et aucune colonne d'auteur
//  (baseline 20260717000000, l.97). Nommer « qui a écrit » exige une
//  migration — un geste de Proprietaire. Rendu dans `offen`, pas maquillé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  MEM, setDemo, sGet, sSet, istKollision, schreibFehlerText, KOLLISION_MELDUNG,
  versionVergessen, ausstehendeSchreibungen,
} from "../storage.js";
import {
  schluesselText, haltGrundSatz, haltZeile, zeitText,
  serverWertKurz, serverStandSatz, schreibFehlerSatz,
} from "../kollisionsText.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const SUPA = readFileSync(new URL("../../supabase.js", import.meta.url), "utf8");
const leereMem = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

// ------------------------------------------------------------
//  ① LA PHRASE — ce que la saisie porte, pourquoi elle est retenue, quand.
// ------------------------------------------------------------
describe("① S97 · le conflit se dit en phrases, jamais en clefs de magasin", () => {
  it("la clef du Wochenplan devient le nom du Wochenplan, et la clef reste disponible", () => {
    const s = schluesselText("plan:week:14.09-20.09.26");
    expect(s.text).toContain("14.09-20.09.26");
    expect(s.text).not.toMatch(/plan:week:/);
    expect(s.roh, "la clef n'est pas perdue — elle passe en infobulle").toBe("plan:week:14.09-20.09.26");
  });

  it("les clefs connues portent le nom du module, les inconnues gardent leur clef (on n'invente pas)", () => {
    expect(schluesselText("state:conf2").text).not.toMatch(/^state:/);
    expect(schluesselText("app:stammdaten").text).not.toMatch(/^app:/);
    expect(schluesselText("state:gibtsnicht").text, "aucun nom inventé").toBe("state:gibtsnicht");
    expect(schluesselText("").text).toBeTruthy();
  });

  it("la cause est une PHRASE, jamais le jeton du magasin", () => {
    for (const g of ["kollision", "verweigert", "sitzung", "netz", "bestaetigt"]) {
      const satz = haltGrundSatz(g);
      expect(satz, `la cause « ${g} » doit être une phrase`).not.toBe(g);
      expect(satz.split(" ").length, `« ${g} » : au moins cinq mots`).toBeGreaterThan(4);
    }
    // Le conflit nomme le fait — quelqu'un d'autre a écrit — et, depuis le
    // 22.10 (Proprietaire : « tout automatiquement, sans OK »), ce qui va se passer :
    // la saisie est fusionnée et envoyée seule. C'est la cellule « dit en clair ».
    expect(haltGrundSatz("kollision")).toMatch(/gespeichert/);
    expect(haltGrundSatz("kollision")).toMatch(/automatisch zusammengeführt und gesendet/);
    // Une cause inconnue ne se maquille pas : elle retombe sur celle du tunnel.
    expect(haltGrundSatz("was-auch-immer")).toBe(haltGrundSatz("netz"));
    expect(haltGrundSatz(null)).toBe(haltGrundSatz("netz"));
  });

  it("la ligne du bandeau rend les trois morceaux : quoi · pourquoi · quand", () => {
    const z = haltZeile({ key: "plan:week:14.09-20.09.26", grund: "kollision", ts: Date.UTC(2026, 8, 13, 17, 41) });
    expect(z.was).toContain("14.09-20.09.26");
    expect(z.warum).toMatch(/gespeichert/);
    expect(z.wann, "l'heure de la maison, pas un horodatage brut").toMatch(/13\.09\.2026/);
    expect(z.wann).toMatch(/19:41/);   // Europe/Berlin
  });

  it("sans horodatage, rien n'est inventé", () => {
    expect(zeitText(null)).toBe("");
    expect(zeitText("")).toBe("");
    expect(haltZeile({ key: "state:conf2", grund: "verweigert" }).wann).toBe("");
  });
});

// ------------------------------------------------------------
//  ② L'ÉTAT DU SERVEUR — l'heure et la valeur, nommées.
// ------------------------------------------------------------
describe("② S97 · le conflit nomme l'heure et la valeur du serveur", () => {
  it("la phrase nomme l'heure, la fassung et la valeur", () => {
    const satz = serverStandSatz({ updated_at: "2026-09-13T17:41:04.000Z", version: 7,
      value: JSON.stringify({ mo: "Krzysztof" }) });
    expect(satz).toMatch(/13\.09\.2026/);
    expect(satz).toMatch(/19:41/);
    expect(satz).toMatch(/7/);
    expect(satz, "la valeur du serveur — c'est Krzysztof qui est en place").toContain("Krzysztof");
  });

  it("une valeur longue est coupée, et la coupe se voit", () => {
    const lang = serverWertKurz("x".repeat(400));
    expect(lang.length).toBeLessThan(400);
    expect(lang.endsWith("…"), "on ne coupe jamais en silence").toBe(true);
    expect(serverWertKurz(null)).toBe("");
    expect(serverWertKurz("   ")).toBe("");
  });

  it("sans état de serveur connu, la phrase de la maison ne change pas d'un caractère", () => {
    const e = new Error("Kollision: plan:week:14.09-20.09.26");
    e.kollision = true;
    // La cellule dure du scénario : la phrase existante est ÉPINGLÉE par deux
    // bancs voisins. `schreibFehlerSatz` ne la touche jamais quand il n'a rien
    // à ajouter.
    expect(schreibFehlerText(e)).toBe(KOLLISION_MELDUNG);
    expect(schreibFehlerSatz(e, KOLLISION_MELDUNG)).toBe(KOLLISION_MELDUNG);
  });

  it("avec l'état du serveur, la phrase le nomme APRÈS la phrase de la maison", () => {
    const e = new Error("Kollision: plan:week:14.09-20.09.26");
    e.kollision = true;
    e.serverStand = { updated_at: "2026-09-13T17:41:04.000Z", version: 7, value: "Krzysztof" };
    const satz = schreibFehlerSatz(e, KOLLISION_MELDUNG);
    expect(satz.startsWith(KOLLISION_MELDUNG), "la phrase de la maison d'abord").toBe(true);
    expect(satz).toContain("Krzysztof");
    expect(satz).toMatch(/19:41/);
    expect(satz, "et jamais la clef technique").not.toMatch(/plan:week:/);
  });
});

// ------------------------------------------------------------
//  ③ JOUÉ SUR LE VRAI MAGASIN — la saisie refusée est GARDÉE, elle ne
//  repart jamais seule, et le bandeau la dit en clair.
// ------------------------------------------------------------
describe("③ S97 · deux mains sur la même cellule, joué par la vraie porte", () => {
  let alterWindow;
  beforeEach(() => { alterWindow = globalThis.window; leereMem(); setDemo(false); });
  afterEach(() => {
    if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
    leereMem(); setDemo(false);
  });

  /** Le serveur de la maison, tenu comme le vrai : une version par clef, un
   *  refus `{kollision:true}` sur version périmée — et, depuis le 05.09,
   *  l'état du serveur accroché au refus (src/supabase.js). */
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

  // Une clef PAR mesure : `nachKollision` (storage.js, n°428) est un état de
  // module qui survit d'un `it` à l'autre — partager la clef ferait tomber la
  // seconde mesure sur la garde du n°428 dès sa PREMIÈRE écriture, et le banc
  // mesurerait alors autre chose que ce qu'il annonce.
  const KEY = "plan:week:14.09-20.09.26";
  const KEY2 = "plan:week:21.09-27.09.26";

  it("Nadine pose Krzysztof ; Tobias, périmé, pose Marlène : REFUSÉ, et le serveur porte toujours Krzysztof", async () => {
    const daten = serveurMonter();
    await sSet(KEY, { mo: "Krzysztof" });          // Nadine, 19:41
    await sGet(KEY, null);                          // Tobias a lu la version
    daten.set(KEY, { value: JSON.stringify({ mo: "Krzysztof", v: 2 }), version: 42,
      updated_at: "2026-09-13T17:41:04.000Z" });    // Nadine réécrit, la version bouge
    let refus = null;
    await sSet(KEY, { mo: "Marlène" }).catch((e) => { refus = e; });
    expect(istKollision(refus), "le serveur a refusé pour collision").toBe(true);
    // LA SIGNATURE D'ÉCHEC DU SCÉNARIO : « Marlène qui écrase Krzysztof en
    // silence ». Elle ne l'écrase pas, et ce n'est pas silencieux.
    expect(JSON.parse(daten.get(KEY).value).mo).toBe("Krzysztof");
    // L'état du serveur voyage jusqu'à l'appelant : la phrase peut le nommer.
    expect(refus.serverStand, "sSet relaie l'état du serveur sans le manger").toBeTruthy();
    const satz = schreibFehlerSatz(refus, KOLLISION_MELDUNG);
    expect(satz).toContain("Krzysztof");
    expect(satz).toMatch(/19:41/);
  });

  it("le second geste, fait sans relire, GARDE la saisie en file — et le bandeau la dit en phrases", async () => {
    const daten = serveurMonter();
    await sSet(KEY2, { mo: "Krzysztof" });
    await sGet(KEY2, null);
    daten.set(KEY2, { value: JSON.stringify({ mo: "Krzysztof" }), version: 42,
      updated_at: "2026-09-13T17:41:04.000Z" });
    await sSet(KEY2, { mo: "Marlène" }).catch(() => {});
    versionVergessen(KEY2);                         // aucune lecture fraîche
    await sSet(KEY2, { mo: "Marlène" }).catch(() => {});
    const file = ausstehendeSchreibungen().filter((x) => x.key === KEY2);
    expect(file.length, "la saisie refusée n'est pas perdue").toBe(1);
    expect(file[0].grund).toBe("kollision");
    // 22.10 : elle ne repart pas TELLE QUELLE par-dessus le serveur, mais elle
    // n'attend plus un OK : le prochain envoi la relit et la fusionne (banc
    // urgence-2210-nichts-wartet-auf-ok ②, le même champ des deux côtés).
    expect(file[0].wartetAufBestaetigung, "plus aucun OK à donner").toBe(false);
    // Et voici la cellule du tableau d'impact, lue là où le scénario la lit :
    // le bandeau (WarteschlangeFuss) et la Diagnose montrent CE TEXTE-LÀ.
    const z = haltZeile(file[0]);
    expect(z.was).toContain("21.09-27.09.26");
    expect(z.was).not.toMatch(/plan:week:/);
    expect(z.warum).not.toBe("kollision");
    expect(z.warum).toMatch(/gespeichert/);
    expect(z.wann).toBeTruthy();
    // Le serveur, lui, n'a pas bougé : Krzysztof tient sa case.
    expect(JSON.parse(daten.get(KEY2).value).mo).toBe("Krzysztof");
  });
});

// ------------------------------------------------------------
//  ④ LE BRANCHEMENT — ce qui manquait, et qui ne se prouve que dans la source.
// ------------------------------------------------------------
describe("④ S97 · le semis qui ne survivait pas au F5 : l'échec a enfin une voix", () => {
  it("`persistAll` ne s'arrête plus au premier refus : chaque semaine tente sa chance", () => {
    // 30.10.2026 · W1-h 05-H1 : persistAll(d,nur) n'écrit que les semaines nommées (planTeilSchreiben.js).
    const bloc = APP.slice(APP.indexOf("const persistAll=async(d,nur)=>{"),
      APP.indexOf("const saveWeekDebounced="));
    expect(bloc, "la boucle des semaines est sous try/catch").toMatch(/for\(const w of teil\.wochen\)\{\s*try\{await planungRepository\.writeWeek/);
    expect(bloc, "les refus sont ramassés, pas avalés").toMatch(/fehler\.push/);
    expect(bloc, "et ce qui n'est pas parti se NOMME").toMatch(/fehler\.map\(f=>f\.was\)/);
    // L'ancienne forme — celle qui abandonnait — ne doit plus exister.
    expect(bloc).not.toMatch(/for\(const w of d\.weeks\)await planungRepository\.writeWeek/);
  });

  it("`addWeek` et `copyWeek` ne jettent plus la promesse : les deux disent l'échec", () => {
    // Sept appels en tout : cinq sous `await` (leur appelant est asynchrone et
    // porte déjà l'erreur) et DEUX qui ne pouvaient pas attendre — ceux-là ont
    // maintenant leur `.catch`. Aucun appel nu ne subsiste.
    // 30.10.2026 · W1-h 05-H1 : persistAll(d,nur) n'écrit que les semaines nommées (planTeilSchreiben.js).
    const alle = (APP.match(/persistAll\(nd[,)]/g) || []).length;
    const bewacht = (APP.match(/await persistAll\(nd\)/g) || []).length;
    const gefangen = (APP.match(/persistAll\(nd(?:,\{[^}]*\})?\)\.catch\(/g) || []).length;
    expect(gefangen, "addWeek ET copyWeek").toBe(2);
    expect(bewacht + gefangen, "aucun `persistAll(nd)` nu").toBe(alle);
    expect(APP).toMatch(/\[plan\] Woche nicht angelegt/);
    expect(APP).toMatch(/\[plan\] Woche nicht kopiert/);
  });

  it("le toast du Wochenplan nomme l'état du serveur, sans toucher à `schreibFehlerText`", () => {
    expect(APP).toMatch(/toast\(schreibFehlerSatz\(e,tt\(schreibFehlerText\(e\)\)\),"err"\)/);
  });

  it("la collision du magasin relit la ligne gagnante et l'accroche au refus", () => {
    expect(SUPA, "plus aucun `throw k` nu pour une collision")
      .not.toMatch(/const k = new Error\("Kollision: " \+ key\); k\.kollision = true; throw k;/);
    // H2 (06.11.2026, grappe « lecture ») a ajouté EXPRÈS quatre chemins de collision nommés — même
    // énumération que sim5-t6s ⑨ (2efe503db) : tout AUTRE chemin fait tomber le banc.
    const H2_WEGE = [
      // MA-TELEFON (23.12.2026, a825d49a23c) : ce chemin redemande d'abord au serveur ; si c'est le réseau qui manque, c'est une panne, pas
      // une collision (lib/netzOderWeiter.js, banc ma-telefon-netz-ist-keine-kollision-1223-pglite). Le serveur répond : la même collision.
      "if (eigenSchluessel(key) && leseGefallen.has(key)) { await netzOderWeiter(() => SUPABASE_SPEICHER.get(key)); leseGefallen.add(key); } if (eigenSchluessel(key) && leseGefallen.has(key)) throw Object.assign(await kollisionsFehler(key), { leseGefallen: true });",
      "if (zeile && erw && erw.da === false) throw await kollisionsFehler(key);",
      "if (!zeile && erwV != null) throw await kollisionsFehler(key);",
      "if (zeile && erwV == null && leseGefallen.has(key)) throw Object.assign(await kollisionsFehler(key), { leseGefallen: true });",
    ];
    for (const w of H2_WEGE) expect(SUPA, "chemin H2 nommé").toContain(w);
    expect((SUPA.match(/throw (?:Object\.assign\()?await kollisionsFehler\(key\)/g) || []).length,
      "les deux chemins de collision (CAS et clef neuve) + les quatre chemins H2 énumérés").toBe(2 + H2_WEGE.length);
    expect(SUPA).toMatch(/f\.serverStand = stand/);
    // Best-effort : la relecture ne doit JAMAIS transformer le refus.
    expect(SUPA).toMatch(/Serverstand nach Kollision nicht lesbar/);
  });
});
