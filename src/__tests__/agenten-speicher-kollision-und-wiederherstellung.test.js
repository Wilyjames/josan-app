// ============================================================
//  SPEICHER · LE STOCKAGE ET LA SYNCHRONISATION — second banc de MESURE V10.
//
//  CE QUI L'A FAIT NAITRE. Le banc `agenten-speicher-warteschlange-et-kanal`
//  a deja mesure ce que la file rejoue sans version, et ce qu'un canal refuse
//  ne dit pas. Il restait, dans les memes fichiers, cinq promesses ecrites
//  noir sur blanc que personne n'avait encore mises a l'epreuve — et l'une
//  d'elles porte, dans la source elle-meme, l'aveu qu'elle n'a jamais ete
//  jouee :
//
//    storage.js l.99-104, au-dessus de la garde du n°428 :
//      « CE QUE CETTE GARDE NE COUVRE PAS, et il faut le savoir en la lisant :
//        une LECTURE tombee (hors ligne, session morte) oublie aussi la
//        version [...] la saisie part dans la file d'attente et repart au
//        retour du reseau. Ce banc-la n'a pas ete joue ; ce commentaire ne
//        promet donc rien sur lui. »
//
//  Ce fichier joue ce banc-la, et quatre autres du meme territoire :
//    · la garde du n°428 croisee avec le tunnel (storage.js l.134 + l.250) ;
//    · un refus DEFINITIF du serveur (403 : ses droits, pas sa session) que
//      `sSet` classe « hors ligne » et resout sans un mot (l.277-297) ;
//    · le mode DEMO qui depose dans `MEM`, et `MEM` que la lecture REELLE
//      tombee ressert (l.121, l.252, l.135) ;
//    · la restauration qui promet « revenir exactement a l'etat precedent »
//      (backup.js l.192-194) et qui saute les cles vides (l.282) ;
//    · la restauration coupee en deux, qui laisse un KV MIXTE sans dire ou
//      elle s'est arretee (l.273-286) ;
//    · `BACKUP_VERSION` ecrit dans chaque fichier et jamais relu (l.86, l.264) ;
//    · `ausstandSenden` non reentrant : deux declencheurs, un envoi double.
//
//  CE QUI EST MESURE, jamais suppose : le VRAI `storage.js` et le VRAI
//  `backup.js` sont charges contre un magasin qui applique la regle de
//  `supabase.js` telle qu'elle est ecrite (CAS quand l'attente est lisible,
//  upsert sinon). Les tests de CHAINE epinglent le TEXTE des sources ; les
//  tests de LOGIQUE exercent les fonctions avec des bords reels : le tunnel,
//  le 403, la cle jamais ecrite, deux declencheurs au meme instant.
//
//  03.09.2026 — LES DEUX DERNIERES PREUVES SE SONT RETOURNEES ; CE BANC NE
//  PORTE PLUS AUCUN `it.fails`. Les deux defauts qui restaient debout ici ont
//  ete repares dans `backup.js` le 02.09 — « SPEICHER ⑯ / R26 ⒣ » (l.396-398)
//  et « Q04 / R26 ⒭ » (l.368-372) — mais leurs preuves etaient restees en
//  `it.fails`, donc comptees comme des defauts vivants. Elles epinglent
//  desormais la verite REMESUREE ce soir, sur le meme scenario :
//   · ⑯ le binaire part AVANT son index (`schreibOrdnung`) : quand il tombe,
//     0 cle sur 4 est ecrite et `plan:index` n'est jamais parti — plus jamais
//     la carte de document sans fichier derriere du n°416 ; et la coupure au
//     MILIEU (403 sur `state:antraege`) laisse 1 cle posee, nommee, avec ce
//     qui reste (`geschrieben`/`fehlgeschlagen`/`verbleibend`/`keys`) ;
//   · ⑱ la porte RELIT `obj.version` : une photo sans version, ou d'un autre
//     format (1 comme 3), est refusee avec son motif, et le KV ne bouge pas
//     d'une seule cle.
//  Le harnais `welt()` a gagne pour cela un troisieme fait de chantier :
//  `verweigertAuf` — le serveur qui dit NON sur UNE cle et pas sur les autres.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const SPEICHER_SRC = readFileSync(new URL("../lib/storage.js", import.meta.url), "utf8");
const BACKUP_SRC = readFileSync(new URL("../lib/backup.js", import.meta.url), "utf8");

const WA = "state:wa";
const LOHN = "state:lohn";

// ------------------------------------------------------------
//  05.09.2026 — L'ISOLATION QUI MANQUAIT (rouge trouvé au banc de la phase
//  VERT, et déjà rouge à HEAD : il n'apparaît QUE quand le fichier est joué
//  en entier).
//
//  `src/supabase.js` installe `window.storage` À SON ÉVALUATION (l.327, juste
//  après « ✅ Supabase — Mode Team »). Ce banc, lui, POSE son propre magasin
//  par `vi.stubGlobal("window", …)` : c'est toute sa méthode. Or une porte
//  jouée plus haut dans ce fichier — la restauration, qui passe par
//  `notifications/repository.js` et son `await import("../../supabase.js")`
//  (l.974) — faisait évaluer le vrai module EN COURS DE FICHIER. Le client
//  réel écrasait alors le stub, et les écritures du test SUIVANT partaient
//  vers un serveur qui n'existe pas : « permission denied for table
//  app_state », prise pour une session morte, saisie mise en file, second
//  incrément jamais posé (⒞, mesuré à `{n:1}` au lieu de `{n:2}`).
//
//  On empêche l'ÉVALUATION du vrai module ; on ne touche à aucune clause. Le
//  banc mesure `storage.js` contre le magasin que `supabase.js` DÉCRIT — ce
//  stub-ci, cité ligne par ligne ci-dessous — et jamais la bibliothèque.
// ------------------------------------------------------------
vi.mock("../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

/** LE MAGASIN, tel que `supabase.js` le sert. `zustand` porte les quatre
 *  faits qu'un chantier produit vraiment : le tunnel, le refus definitif du
 *  serveur (partout, ou — depuis le 03.09 — sur UNE seule cle : `verweigertAuf`,
 *  qui sert a couper une restauration au MILIEU), et l'echec propre aux
 *  binaires. */
function welt() {
  const tisch = new Map();
  const lager = new Map();
  const zustand = { offline: false, abgewiesen: null, nurDateien: false, verweigertAuf: null };
  const gesehen = [];
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, String(v)),
    removeItem: (k) => lager.delete(k),
  });
  const pruefen = (key) => {
    if (zustand.offline) throw new Error("Failed to fetch");
    if (zustand.nurDateien && key.startsWith("file:")) throw new Error("Failed to fetch");
    // 03.09 : le refus definitif porte sur UNE cle — la RLS refuse ce magasin-ci
    // et pas ses voisins. C'est ce qui coupe une restauration en son milieu.
    if (zustand.verweigertAuf && zustand.verweigertAuf.has(key)) {
      const v = new Error("permission denied for table app_state");
      v.status = 403; v.code = "42501"; throw v;
    }
    if (zustand.abgewiesen) {
      const e = new Error(zustand.abgewiesen.message);
      e.status = zustand.abgewiesen.status;
      e.code = zustand.abgewiesen.code;
      throw e;
    }
  };
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) {
        pruefen(key);
        const r = tisch.get(key);
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(key, value, erwartung) {
        gesehen.push({ key, erwartung });
        pruefen(key);
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da) {   // supabase.js l.113
          if (!r || r.version !== erwartung.v) {
            const k = new Error("Kollision: " + key); k.kollision = true; throw k;
          }
          tisch.set(key, { value, version: r.version + 1 });
          return { version: r.version + 1 };
        }
        const v = (r ? r.version : 0) + 1;      // supabase.js l.139 — upsert inconditionnel
        tisch.set(key, { value, version: v });
        return { version: v };
      },
      subscribe() { return () => {}; },
    },
  });
  return {
    tisch, lager, zustand, gesehen,
    saeen: (key, wert, version = 1) => tisch.set(key, { value: JSON.stringify(wert), version }),
    andererSchreibt: (key, wert) => {
      const r = tisch.get(key);
      tisch.set(key, { value: JSON.stringify(wert), version: (r ? r.version : 0) + 1 });
    },
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
  };
}

let U;
const laden = () => import("../lib/storage.js");
const ladenBackup = () => import("../lib/backup.js");
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

// ------------------------------------------------------------
//  ① LA GARDE DU n°428 CROISEE AVEC LE TUNNEL — le banc que la source
//     elle-meme declare non joue.
// ------------------------------------------------------------
describe("SPEICHER · apres une collision, le tunnel", () => {
  beforeEach(() => { U = welt(); vi.resetModules(); });

  it("① SOURCE — la garde s'arme sur `nachKollision`, et une lecture tombee oublie la version", () => {
    // La garde (l.250) : elle exige que la version soit ABSENTE pour refuser.
    // 31.10.2026 (r363.6, K1-BAU-3636-A) — KERN v2 (U1, merge e857b9fd5,
    // GRÜN pour AUS #43 6543001384) pose `!tuer&&` devant : sous la porte de
    // la LIGNE, le CAS est celui de la ligne. La garde reste mot pour mot
    // derrière, et `tuer` ne peut être vrai que si une porte est INSCRITE
    // (`ZEILEN_TUEREN.length>0`) ET allumée (`t.an()`) : schalter AUS = la
    // garde d'avant, intacte (②–⑤ la rejouent sans porte).
    // DELTA (R47 #43 6547022090) : deux écritures équivalentes de la même
    // garde coexistent — `if(!tuer&&!DEMO…` (r363.6) et `if(!tuer)if(!DEMO…`
    // (KERN v2h, r363.7). La garde d'après `tuer` reste mot pour mot.
    expect(SPEICHER_SRC).toMatch(
      /if\(!tuer(?:&&|\)if\()!DEMO&&istTeamModus\(\)&&nachKollision\.has\(key\)&&!versionen\.has\(key\)\)/);
    expect(SPEICHER_SRC).toMatch(
      /export async function sSet\(rohKey,val,teil\)\{const key=echteKey\(rohKey\);[^\n]*?const tuer=zeilenTuerZu\(key\);/);
    expect(SPEICHER_SRC).toMatch(
      /function zeilenTuerZu\(key\)\{return ZEILEN_TUEREN\.length>0&&!!zeilenTuerFuer\(key\);\}/);
    expect(SPEICHER_SRC).toMatch(
      /function zeilenTuerFuer\(key\)\{if\(DEMO\|\|!istTeamModus\(\)\)return null;[^\n]*?if\(t\.passt\(key\)&&t\.an\(\)\)return (?:zeileEigen\(key\)\?null:)?t;/);
    // (`fix/r3636-lohnkosten` : `return zeileEigen(key)?null:t;` — même porte,
    // `passt&&an` reste exigé ; l'hôte n'est interrogé que porte ouverte.)
    // Et la lecture tombee (l.134) : elle SUPPRIME la version, sans jamais
    // toucher `nachKollision`. Les deux phrases se croisent : hors ligne, la
    // condition de la garde est vraie pour toujours.
    expect(SPEICHER_SRC).toMatch(/versionen\.delete\(key\);\s*\/\/ version inconnue/);
    // Le seul levier qui pourrait la lever est exporte... et appele nulle part.
    // H2-bis (06.11.2026) : le levier efface AUSSI zuletztBekannt et leseOhneVersion (le repli H2 · 492
    // ne doit pas reprendre une attente que le geste vient d'oublier) — il commence toujours par la version.
    // P091-2 (11.11.2026) : il retire AUSSI la version datée du miroir, puis relit celle du serveur en fond (`relesen`) — même début.
    expect(SPEICHER_SRC).toMatch(/export function versionVergessen\(key(?:,relesen=true)?\)\{versionen\.delete\(key\);(?:zuletztBekannt\.delete\(key\);leseOhneVersion\.delete\(key\);)?(?:try\{localStorage\.removeItem\(SPIEGELSTAND\(key\)\);\}[^\n]*)?\}/);
  });

  // DELTA (R47 #43 6547022090) — le COMPORTEMENT à AUS, pas seulement le texte :
  // en production les portes sont ANNONCÉES dès l'import, interrupteur coupé.
  // Une porte qui accepte la clé mais dont `an()` est faux ne doit rien changer
  // à la garde : le second geste du tunnel est refusé comme collision, et la
  // saisie attend dans la file — exactement le scénario ② sans porte.
  it("①ᵇ porte annoncée mais AUS (`an()` faux) : la garde s'arme comme sans porte", async () => {
    const S = await laden();
    S.zeilenTuerSetzen({ domaene: "banc-aus", passt: () => true, an: () => false });
    U.saeen(WA, { "2026-08-31": { B1: ["P-R01"] } }, 1);
    await S.sGet(WA, null);
    U.andererSchreibt(WA, { "2026-08-31": { B1: ["P-R01", "P-R02"] } });
    let refus = null;
    try { await S.sSet(WA, { "2026-08-31": { B1: ["P-R01", "P-R09"] } }); }
    catch (e) { refus = e; }
    expect(S.istKollision(refus), "le premier refus est bien une collision").toBe(true);
    U.zustand.offline = true;
    await S.sGet(WA, null);
    let zweiter = null;
    try { await S.sSet(WA, { "2026-08-31": { B1: ["P-R01", "P-R09"] } }); }
    catch (e) { zweiter = e; }
    expect(S.istKollision(zweiter), "porte AUS : la garde du n°428 refuse comme avant").toBe(true);
    expect(S.ausstehendeSchreibungen().map((e) => e.key), "la saisie attend dans la file").toEqual([WA]);
    expect(U.gesehen.filter((g) => g.key === WA).length, "aucune écriture de plus que sans porte").toBe(1);
  });

  it("② dans le tunnel, la saisie refusee n'entre PAS dans la file — elle disparait", async () => {
    const S = await laden();
    // 08h10 — le planificateur ouvre la KW36 : version 1 lue.
    U.saeen(WA, { "2026-08-31": { B1: ["P-R01"] } }, 1);
    await S.sGet(WA, null);
    // 08h11 — l'AUTRE planificateur, au bureau, pose un homme sur la meme
    // semaine et le serveur le lui accorde.
    U.andererSchreibt(WA, { "2026-08-31": { B1: ["P-R01", "P-R02"] } });
    // 08h12 — notre pose part avec la version 1 : le serveur la REFUSE.
    let refus = null;
    try { await S.sSet(WA, { "2026-08-31": { B1: ["P-R01", "P-R09"] } }); }
    catch (e) { refus = e; }
    expect(S.istKollision(refus), "le premier refus est bien une collision").toBe(true);
    // 08h13 — le camion entre dans le tunnel. La relecture tombe : elle rend
    // le miroir, et elle oublie la version (l.134).
    U.zustand.offline = true;
    const ausSpiegel = await S.sGet(WA, null);
    expect(ausSpiegel, "l'ecran garde le dernier etat lu").toBeTruthy();
    // 08h14 — le planificateur refait son geste, comme le toast l'y invite.
    let zweiter = null;
    try { await S.sSet(WA, { "2026-08-31": { B1: ["P-R01", "P-R09"] } }); }
    catch (e) { zweiter = e; }
    expect(zweiter, "le second geste est refuse aussi").toBeTruthy();
    // La file d'attente PROMET (l.303-311) : « ce qui est saisi doit survivre
    // au tunnel, au rechargement de la page et a la fermeture de l'app ».
    // La garde jette AVANT `MEM`, AVANT l'horodatage, AVANT la file : la
    // cellule posee n'existe nulle part, et personne ne le sait.
    expect(S.ausstehendeSchreibungen().map((e) => e.key),
      "③ ce qui est saisi dans le tunnel attend, meme apres une collision")
      .toEqual([WA]);
  });

  // 02.09.2026 — la premisse est fausse : la garde de storage.js l.250
  // (\`nachKollision.has(key) && !versionen.has(key)\`) ne peut s'armer QUE si
  // le serveur a DEJA refuse une ecriture pour collision. Dans ce scenario
  // meme, l'autre onglet a REELLEMENT porte le taux a 1250 : « Daten wurden
  // zwischenzeitlich geaendert » est factuellement VRAI au moment ou il
  // s'affiche. Le code ne change pas ; la preuve devient un banc SAIN qui
  // fixe le comportement juste.
  it("④ SAIN — apres une VRAIE collision, le motif nomme la modification qui existe", async () => {
    const S = await laden();
    U.saeen(LOHN, [{ id: "L1", betrag: 1200 }], 1);
    await S.sGet(LOHN, null);
    U.andererSchreibt(LOHN, [{ id: "L1", betrag: 1250 }]);
    try { await S.sSet(LOHN, [{ id: "L1", betrag: 1300 }]); } catch { /* le refus attendu */ }
    U.zustand.offline = true;
    await S.sGet(LOHN, null);            // tombe : la version est oubliee
    let e = null;
    try { await S.sSet(LOHN, [{ id: "L1", betrag: 1300 }]); } catch (x) { e = x; }
    expect(e, "le geste est refuse").toBeTruthy();
    // `App.jsx` l.829 affiche `schreibFehlerText(e)` tel quel. Hors ligne,
    // personne n'a rien change entre-temps et il n'y a AUCUNE nouvelle
    // version a consulter : le message envoie l'utilisateur chercher ce qui
    // n'existe pas, au lieu de lui dire qu'il est hors ligne.
    expect(S.schreibFehlerText(e),
      "la modification de l'autre onglet est encore sur le serveur, non "
      + "reconciliee : c'est bien le fait que la personne doit traiter")
      .toBe(S.KOLLISION_MELDUNG);
  });
});

// ------------------------------------------------------------
//  ⑥ LE REFUS DEFINITIF — 403 : ses droits, pas sa session, pas le reseau.
// ------------------------------------------------------------
describe("SPEICHER · un refus que le temps ne guerira pas", () => {
  beforeEach(() => { U = welt(); vi.resetModules(); });

  it("⑥ SOURCE — seules la collision et le 401 sont lus ; TOUT le reste est nomme « hors ligne »", () => {
    expect(SPEICHER_SRC).toMatch(/if\(istKollision\(e\)\)\{versionen\.delete\(key\);nachKollision\.add\(key\);throw e;\}/);
    expect(SPEICHER_SRC).toMatch(/else console\.warn\("\[storage\] hors ligne — mis en attente:",key\)/);
    // Et la regle voisine dit expressement que 403 n'est PAS une session morte.
    const TOT = readFileSync(new URL("../lib/sitzung-tot.js", import.meta.url), "utf8");
    expect(TOT).toMatch(/if \(st === 403\) return false;/);
  });

  it("⑦ un 403 (droits refuses) : `sSet` se termine sans erreur, l'ecran dit « enregistre »", async () => {
    const S = await laden();
    // Le Mitarbeiter note son Tankbeleg. La regle RLS lui refuse l'ecriture :
    // le reseau est la, le serveur a compris, et il a dit NON pour de bon.
    U.zustand.abgewiesen = { status: 403, code: "42501", message: "permission denied for table app_state" };
    let gemeldet = null;
    try { await S.sSet("state:tankbelegzuordnung", { B1: "F1" }); } catch (e) { gemeldet = e; }
    // Mesure du second fait, pour le proces-verbal : la saisie est bien en file.
    expect(S.ausstehendeSchreibungen().map((e) => e.key), "elle est mise en attente")
      .toEqual(["state:tankbelegzuordnung"]);
    expect(gemeldet,
      "⑧ ce que le serveur a refuse POUR DE BON est annonce a l'appelant")
      .toBeInstanceOf(Error);
  });

  it("⑨ et la file promet un envoi automatique qui ne partira jamais", async () => {
    const S = await laden();
    U.zustand.abgewiesen = { status: 403, code: "42501", message: "permission denied for table app_state" };
    // Le refus definitif est desormais ANNONCE a l'appelant (⑦) : on l'attrape
    // ici, la mesure porte sur ce que la FILE en dit.
    try { await S.sSet("state:tankbelegzuordnung", { B1: "F1" }); } catch { /* refus attendu */ }
    // Trois reprises — un retour de tunnel, un montage d'app, un clic sur
    // « Jetzt senden ». Rien ne compte les echecs, rien ne les date, rien
    // n'abandonne : le bandeau redira « rien n'est perdu » indefiniment.
    // Regle retenue : un refus de droits n'est ni un tunnel ni une session
    // morte — il porte son propre motif et n'est plus annonce comme « reseau ».
    expect(S.ausstehendeSchreibungen()[0].grund, "elle porte le motif du refus, pas celui du reseau").toBe("verweigert");
    await S.ausstandSenden(); await S.ausstandSenden(); await S.ausstandSenden();
    // 22.10.2026 (le propriétaire : « tout automatiquement, sans OK ») : le refus ne
    // reste plus « en file » sous une promesse fausse, et n'attend plus un
    // geste. Retenté une fois, il part à la corbeille de la file — récupérable,
    // dit au Verlauf — et plus rien ne martèle le serveur.
    expect(S.ausstehendeSchreibungen(), "plus de fausse promesse dans la file").toHaveLength(0);
    const korb = S.verworfeneSchreibungen().find((x) => x.key === "state:tankbelegzuordnung");
    expect(korb, "⑩ la saisie n'est pas perdue : elle est à la corbeille").toBeTruthy();
  });
});

// ------------------------------------------------------------
//  ⑪ LE MONDE DE LA DEMO QUI DEBORDE — Wortlaut 68.
// ------------------------------------------------------------
describe("SPEICHER · ce qui est saisi en demo ne doit compter pour personne", () => {
  beforeEach(() => { U = welt(); vi.resetModules(); });

  it("⑪ une lecture REELLE tombee ressert la valeur saisie en mode demo", async () => {
    const S = await laden();
    // 14h00 — le formateur montre l'application a un nouveau. Mode demo.
    S.setDemo(true);
    await S.sSet(LOHN, [{ id: "DEMO", betrag: 9999 }]);
    // 14h20 — la demonstration est finie, on revient au reel.
    S.setDemo(false);
    U.saeen(LOHN, [{ id: "L1", betrag: 1200 }], 1);
    // 14h25 — le reseau tombe. `sGet` sert `MEM[key]` AVANT le miroir
    // (l.135), et `MEM` n'a jamais ete nettoye a la sortie de la demo (l.252).
    U.zustand.offline = true;
    const gelesen = await S.sGet(LOHN, null);
    expect(gelesen,
      "⑫ « toutes les donnees des tests ne doivent pas etre considerees » (Wortlaut 68)")
      .not.toEqual([{ id: "DEMO", betrag: 9999 }]);
  });

  it("⒜ SAIN — la demo GLOBALE, elle, tient : son prefixe isole jusqu'au miroir", async () => {
    const S = await laden();
    S.setGlobalDemo(true);
    await S.sSet(WA, { "2026-08-31": "demo" });
    S.setGlobalDemo(false);
    U.saeen(WA, { "2026-08-31": "echt" }, 1);
    await S.sGet(WA, null);              // le miroir REEL se remplit
    U.zustand.offline = true;
    expect(await S.sGet(WA, null), "le monde parallele reste parallele")
      .toEqual({ "2026-08-31": "echt" });
  });
});

// ------------------------------------------------------------
//  ⑬ LA RESTAURATION — « revenir exactement a l'etat precedent ».
// ------------------------------------------------------------
describe("SPEICHER · la photo du KV et ce qu'elle rend vraiment", () => {
  beforeEach(() => { U = welt(); vi.resetModules(); });

  it("⑬ SOURCE — la promesse et la ligne qui l'empeche", () => {
    expect(BACKUP_SRC).toMatch(
      /La photo automatique permet [aà] l'admin de revenir exactement [aà] l'[eé]tat[\s\S]{0,20}pr[eé]c[eé]dent/);
    expect(BACKUP_SRC).not.toMatch(/if \(v == null\) continue; \/\/ ne pas [eé]craser avec du vide/);
    // 02.09 : la ligne qui empechait la promesse a disparu — la restauration REND l'etat de la photo
    expect(BACKUP_SRC).toMatch(/REND L'ÉTAT DE LA PHOTO/);
  });

  it("⑭ ce qui est ne APRES la photo survit a la restauration, en silence", async () => {
    const S = await laden();
    const B = await ladenBackup();
    S.setDemo(true);                    // tout en memoire : la photo, rien d'autre
    await S.sSet("plan:index", ["2026-08-31"]);
    await S.sSet("state:antraege", [{ id: "A1" }]);
    // 10h00 — l'administrateur prend sa photo. `state:projekte` n'a jamais
    // servi : il vaut `null`, et la photo l'emporte comme `null`.
    const foto = await B.sammleBackup();
    expect(foto.keys["state:projekte"], "la photo a bien vu un magasin vide").toBeNull();
    // 11h00 — quelqu'un cree un projet, puis on decouvre que la matinee est
    // a jeter : on restaure la photo de 10h00.
    await S.sSet("state:projekte", [{ id: "P1", name: "Falsch angelegt" }]);
    const r = await B.backupWiederherstellen(foto, { rolle: "master", ohneRueckweg: true });   // H3 (06.11.2026) : ce faux magasin ne lit pas par préfixe, le filet ne se pose jamais — sans la seconde confirmation, la restauration s'arrêterait avant ce que ce banc mesure
    expect(r.geschrieben, "la restauration a bien travaille").toBeGreaterThan(0);
    // Or `if (v == null) continue` (l.282) saute precisement les magasins que
    // la photo a vus vides. L'etat rendu n'est celui d'AUCUN instant : les
    // demandes de 10h00 et le projet de 11h00 — « un etat MIXTE », que ce
    // meme fichier nomme « pire qu'une perte franche : indetectable » (l.46-48).
    expect(await S.sGet("state:projekte", null),
      "⑮ restaurer 10h00 rend l'etat de 10h00, y compris ses magasins vides")
      .toBeNull();
  });

  // 03.09.2026 — LA PREUVE SE RETOURNE. Ce qui etait mesure le 02.09 : la
  // boucle de restauration ecrivait dans l'ordre de `Object.entries`, donc
  // `plan:index` et `state:fileindex` etaient DEJA en base quand `file:F1`
  // tombait — une carte de document sans fichier derriere, l'orphelin du
  // n°416 — et l'appelant ne recevait qu'un « Failed to fetch », sans pouvoir
  // dire ou la coupure avait eu lieu ni combien de magasins avaient change.
  // Ce qui est REPARE (backup.js l.379-398, « SPEICHER ⑯ / R26 ⒣ ») :
  // `schreibOrdnung` met les blobs en tete et les index en queue, et
  // l'interruption jette une erreur qui porte `geschrieben`, `fehlgeschlagen`,
  // `verbleibend` et `keys`. Remesure de ce soir, ci-dessous.
  it("⑯ REPARE — une restauration coupee dit ou elle s'est arretee, et le blob passe avant son index", async () => {
    await laden();                      // le vrai chemin d'ecriture, sur le magasin stubbe
    const B = await ladenBackup();
    const foto = {
      app: "josan-cockpit", typ: "backup", version: 2, erstelltAm: "2026-08-31T08:00:00.000Z",
      keys: {
        "plan:index": ["2026-08-31"],
        "state:fileindex": ["F1"],
        "file:F1": { name: "Sicherheitsplan.pdf", data: "..." },
        "state:antraege": [{ id: "A1" }],
      },
    };
    // Le reseau lache pendant la restauration, sur le binaire : `sSet` d'un
    // `file:` ne sait pas attendre (n°416) — il JETTE, et la boucle s'arrete.
    U.zustand.nurDateien = true;
    let e = null;
    try { await B.backupWiederherstellen(foto, { rolle: "master", ohneRueckweg: true }); } catch (x) { e = x; }   // H3 (06.11.2026) : ce faux magasin ne lit pas par préfixe, le filet ne se pose jamais — sans la seconde confirmation, la restauration s'arrêterait avant ce que ce banc mesure
    expect(e, "la restauration s'est bien interrompue").toBeInstanceOf(Error);
    // ⒜ AUCUN ORPHELIN. Le binaire part le PREMIER, donc il tombe le premier :
    // ni son index, ni celui des semaines n'ont bouge. L'app n'affiche aucune
    // carte de document — au lieu d'une carte dont le fichier n'existe pas.
    expect(U.lies("file:F1"), "le fichier n'est pas passe").toBeNull();
    expect(U.lies("state:fileindex"), "et son index n'est pas parti devant lui").toBeNull();
    expect(U.lies("plan:index"), "l'index des semaines non plus").toBeNull();
    // ⒝ ET ELLE DIT OU. L'appelant peut reprendre, revenir, ou l'afficher.
    expect(e.geschrieben,
      "⑰ une restauration interrompue dit combien de cles sont deja en place").toBe(0);
    expect(e.fehlgeschlagen, "elle nomme la cle qui a casse").toBe("file:F1");
    expect(e.verbleibend, "et ce qui reste a poser : les 4 cles de la photo").toBe(4);
    expect(e.keys, "la liste de ce qui est deja en place — vide ici").toEqual([]);
    expect(e.message, "et le message le dit en allemand, avec les memes chiffres")
      .toMatch(/file:F1.*0 von 4/);
    // ⒞ LE SECOND BORD — LA COUPURE AU MILIEU. Le reseau est la, mais la RLS
    // refuse `state:antraege` (403) : le blob, lui, est deja pose. Ce qui reste
    // en base est un fichier SANS sa carte — invisible, rattrapable — jamais
    // l'inverse ; et le compte, la cle et le reste sont nommes.
    U.zustand.nurDateien = false;
    U.zustand.verweigertAuf = new Set(["state:antraege"]);
    let e2 = null;
    try { await B.backupWiederherstellen(foto, { rolle: "master", ohneRueckweg: true }); } catch (x) { e2 = x; }   // H3 (06.11.2026) : ce faux magasin ne lit pas par préfixe, le filet ne se pose jamais — sans la seconde confirmation, la restauration s'arrêterait avant ce que ce banc mesure
    expect(e2, "la coupure du milieu s'annonce aussi").toBeInstanceOf(Error);
    expect(e2.geschrieben, "une cle est passee avant la coupure").toBe(1);
    expect(e2.keys, "et elle est nommee").toEqual(["file:F1"]);
    expect(e2.fehlgeschlagen, "la cle qui a casse").toBe("state:antraege");
    expect(e2.verbleibend, "trois cles restent a poser").toBe(3);
    expect(U.lies("file:F1"), "le fichier est en place")
      .toEqual({ name: "Sicherheitsplan.pdf", data: "..." });
    expect(U.lies("state:fileindex"), "sa carte, elle, n'est pas encore la").toBeNull();
  });

  // 03.09.2026 — LA PREUVE SE RETOURNE. Ce qui etait mesure le 02.09 :
  // `BACKUP_VERSION` etait ecrit dans chaque fichier et jamais relu — une photo
  // sans version (celle d'une v1, celle qu'un editeur de texte a amputee) ou
  // d'un format futur passait la porte et partait ecrire dans le KV.
  // Ce qui est REPARE (backup.js l.368-372, « Q04 / R26 ⒭ ») : la porte relit
  // `obj.version`, refuse l'absence et refuse l'ecart, chacun avec son motif.
  it("⑱ REPARE — `BACKUP_VERSION` est relu a la porte, et une photo d'un autre format n'ecrit rien", async () => {
    await laden();
    const B = await ladenBackup();
    expect(B.BACKUP_VERSION, "la version existe, et elle vaut 2").toBe(2);
    expect(BACKUP_SRC.includes("obj.version"), "et `backupPruefen` la regarde").toBe(true);
    const ohne = { app: "josan-cockpit", typ: "backup",
      keys: { "state:wa": { "2026-08-31": { B1: ["P-R01"] } } } };
    expect(B.backupPruefen(ohne),
      "⑲ une photo sans version connue est refusee, avec son motif").toMatch(/Versionsnummer/);
    expect(B.backupPruefen({ ...ohne, version: 1 }), "un format d'AVANT est nomme")
      .toMatch(/Backup-Version 1, erwartet 2/);
    expect(B.backupPruefen({ ...ohne, version: 3 }), "un format d'APRES aussi")
      .toMatch(/Backup-Version 3, erwartet 2/);
    expect(B.backupPruefen({ ...ohne, version: 2 }), "et la photo de CE format entre").toBeNull();
    // Et le refus ARRETE la restauration avant la premiere ecriture : le KV ne
    // bouge pas d'une cle. C'est le fait qui compte — un motif qui n'empeche
    // rien ne vaut pas mieux qu'un silence.
    let e = null;
    try { await B.backupWiederherstellen(ohne, { rolle: "master", ohneRueckweg: true }); } catch (x) { e = x; }   // H3 (06.11.2026) : ce faux magasin ne lit pas par préfixe, le filet ne se pose jamais — sans la seconde confirmation, la restauration s'arrêterait avant ce que ce banc mesure
    expect(e, "la restauration refuse d'ouvrir").toBeInstanceOf(Error);
    expect(e.message, "avec le motif de la porte").toMatch(/Versionsnummer/);
    expect(U.lies(WA), "et rien n'est parti dans le magasin").toBeNull();
  });
});

// ------------------------------------------------------------
//  ⑳ LA REPETITION — deux declencheurs, un seul envoi.
// ------------------------------------------------------------
describe("SPEICHER · deux declencheurs au meme instant", () => {
  beforeEach(() => { U = welt(); vi.resetModules(); });

  it("⑳ `ausstandSenden` n'est pas reentrant : la meme saisie part deux fois et se compte deux fois", async () => {
    const S = await laden();
    U.zustand.offline = true;
    await S.sSet("state:brett", [{ id: "B1", text: "Sperrung Gleis 3" }]);
    U.zustand.offline = false;
    U.gesehen.length = 0;
    // Le retour du reseau (l.393) et le montage de l'app (`ausstandBeimStart`)
    // tombent dans le meme tick — c'est exactement la vie d'un telephone qui
    // sort d'un tunnel pendant que l'app se recharge.
    const [a, b] = await Promise.all([S.ausstandSenden(), S.ausstandSenden()]);
    const envois = U.gesehen.filter((g) => g.key === "state:brett").length;
    expect(envois, "la saisie n'est envoyee qu'une fois").toBe(1);
    expect(a.gesendet + b.gesendet,
      "㉑ et le bandeau annonce une saisie renvoyee, pas deux").toBe(1);
  });
});

// ------------------------------------------------------------
//  CE QUI EST SAIN — mesure aussi, et elle protege.
// ------------------------------------------------------------
describe("SPEICHER · SAIN — ce que ce banc a verifie et trouve juste", () => {
  beforeEach(() => { U = welt(); vi.resetModules(); });

  it("⒝ le compare-and-swap rejoue la mutation ENTIERE : la pose de l'autre onglet survit", async () => {
    const S = await laden();
    U.saeen(WA, { a: 1 }, 1);
    let erstesMal = true;
    const meineMutation = async () => {
      const s = await S.sGet(WA, {});
      // Pendant notre aller-retour, l'autre planificateur pose sa cellule.
      if (erstesMal) { erstesMal = false; U.andererSchreibt(WA, { ...s, b: 2 }); }
      await S.sSet(WA, { ...s, c: 3 });
    };
    await S.sSeriell(WA, meineMutation);
    expect(U.lies(WA), "les deux poses sont la : rien n'a disparu")
      .toEqual({ a: 1, b: 2, c: 3 });
    expect(U.tisch.get(WA).version, "et la version a monte d'un pas par geste").toBe(3);
  });

  it("⒞ `sSeriell` : deux mutations sur la MEME cle ne se chevauchent pas, et un echec ne bloque pas la file", async () => {
    const S = await laden();
    U.saeen("state:zaehler", { n: 0 }, 1);
    const plusEins = async () => {
      const s = await S.sGet("state:zaehler", { n: 0 });
      await new Promise((r) => setTimeout(r, 5));   // l'aller-retour reseau
      await S.sSet("state:zaehler", { n: s.n + 1 });
    };
    const kaputt = () => Promise.reject(new Error("Regelverstoss"));
    const r = await Promise.all([
      S.sSeriell("state:zaehler", plusEins),
      S.sSeriell("state:zaehler", kaputt).catch(() => "gefangen"),
      S.sSeriell("state:zaehler", plusEins),
    ]);
    expect(r[1], "l'echec du milieu est rendu a son appelant").toBe("gefangen");
    expect(U.lies("state:zaehler"), "et les deux increments survivent tous les deux")
      .toEqual({ n: 2 });
  });

  it("⒟ le nom du fichier de sauvegarde tient minuit, le changement de mois et le changement d'annee", async () => {
    const B = await ladenBackup();
    // Trois bords, en heure LOCALE (c'est ce que `backupDateiname` lit).
    expect(B.backupDateiname(new Date(2026, 0, 1, 0, 3)), "1er janvier, 00h03")
      .toBe("josan-backup_2026-01-01_0003.json");
    expect(B.backupDateiname(new Date(2025, 11, 31, 23, 59)), "31 decembre, 23h59")
      .toBe("josan-backup_2025-12-31_2359.json");
    expect(B.backupDateiname(new Date(2026, 8, 30, 9, 5)), "fin de mois, un chiffre")
      .toBe("josan-backup_2026-09-30_0905.json");
  });

  it("⒠ `backupPruefen` refuse ce qui n'est pas une photo Josan, et dit pourquoi", async () => {
    const B = await ladenBackup();
    expect(B.backupPruefen(null)).toMatch(/JSON/);
    expect(B.backupPruefen("texte")).toMatch(/JSON/);
    expect(B.backupPruefen({ app: "autre", typ: "backup", keys: {} })).toMatch(/Josan/);
    expect(B.backupPruefen({ app: "josan-cockpit", typ: "export", keys: {} })).toMatch(/Josan/);
    expect(B.backupPruefen({ app: "josan-cockpit", typ: "backup" })).toMatch(/keys/);
    expect(B.backupPruefen({ app: "josan-cockpit", typ: "backup", version: 2, keys: {} })).toBeNull();
  });

  it("⒡ dix ecritures hors ligne sur la MEME cle ne laissent qu'une entree — la derniere", async () => {
    const S = await laden();
    U.zustand.offline = true;
    for (let i = 1; i <= 10; i++) await S.sSet(WA, { "2026-08-31": { B1: i } });
    const offen = S.ausstehendeSchreibungen();
    expect(offen.length, "une entree par cle, jamais un journal").toBe(1);
    U.zustand.offline = false;
    await S.ausstandSenden();
    expect(U.lies(WA), "et c'est la derniere valeur qui part").toEqual({ "2026-08-31": { B1: 10 } });
  });
});
