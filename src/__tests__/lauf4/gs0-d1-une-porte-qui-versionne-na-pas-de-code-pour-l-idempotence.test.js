// ============================================================
//  LAUF 4 · GS-0 · D1 ⑤ — UNE PORTE QUI VERSIONNE PAR DESSEIN : DEUX COLONNES
//  VOISINES LA DÉCRIVENT AUTREMENT, ET SEULE L'UNE A UN CODE POUR LE DIRE.
//
//  CE QUE LA PREUVE DIT. `lohnExportRepository.hinterlegen` · IDEMPOTENCE,
//  colonne CODE **verte** : « le geste rejoué change le monde :
//  state:lohnexporte.items : [...] → [...] » (BEWEIS-BANC-2026-12-16.jsonl:33).
//
//  CE QUE LE MÊME REGISTRE DIT DEUX CELLULES PLUS LOIN, SUR LA MÊME PORTE :
//    · DOUBLE CLICK : `ohne`, code **D5** — et le contrôle rend alors
//      NICHT_SPIELBAR, avec les mots du banc : « un second clic est une seconde
//      sortie réelle, qui doit sa ligne » ;
//    · IDEMPOTENCE : `gruen`, aucun code — donc la même porte doit être
//      idempotente dans une colonne et a le droit de produire une seconde
//      sortie dans la voisine.
//  Et la FICHE, elle, décrit le versionnement en entier :
//  « chaque appel écrit une pièce neuve (uid) et archive celle de même clé
//  encore aktuelle : une seule pièce “aktuell” par clé, l'ancienne passe
//  archiviert avec ersetztAm et ersetztDurch ».
//
//  LA PORTE FAIT EXACTEMENT CELA, ET CE BANC LE JOUE : deux dépôts du même
//  export laissent **une** pièce `aktuell` et **une** `archiviert`, chaînées
//  par `ersetzt` / `ersetztDurch`. Ce n'est pas un doublon : c'est la pièce du
//  second export, avec sa somme de contrôle, qui remplace celle du premier et
//  garde la trace de ce qu'elle remplace. Un dépôt DATEV qu'on refait parce que
//  les chiffres ont changé DOIT produire une pièce neuve — l'effacer serait
//  perdre la version qui est partie chez le comptable.
//
//  CE QUI MANQUE, ET OÙ. Le vocabulaire du balayage a un code pour ce cas du
//  côté DOUBLE CLICK (D5) et **aucun** du côté IDEMPOTENCE : son seul code,
//  `I0`, dit « das Tor schreibt den Schlüssel als Ganzes … eine Wiederholung
//  ersetzt, sie häuft nichts an » — ce qui est faux ici (la porte n'écrase pas,
//  elle empile une version et archive l'ancienne). Et le contrôle IDEMPOTENCE
//  du banc **n'a aucune branche de code du tout** : là où AUDIT rend
//  NICHT_SPIELBAR sur `s.code` et DOUBLE CLICK le fait sur D3/D5, IDEMPOTENCE
//  juge toujours. Une porte qui versionne par dessein ne peut donc pas être
//  jugée honnêtement, quoi que la fiche déclare.
//  PROPRIÉTAIRES : le **balayage** (`scripts/v10/gardes/gate-sweep.mjs`, le
//  vocabulaire de la colonne IDEMPOTENCE) et **M4/K12** (`banc/pruefer.mjs`,
//  la branche de code manquante). Classe C du §2.
//  05.11.2026 — CÔTÉ BANC, RÉPARÉ : IDEMPOTENCE lit le code DOUBLE CLICK de
//  la même porte (0c639d356) et, sous D3/D5, compte la seconde sortie par
//  `zweiteSortie` (97a4ed276, fusion a5ec7d036). Le verdict NICHT_SPIELBAR et
//  ses mots (« un second clic est une seconde sortie réelle, qui doit sa
//  ligne ») ont disparu avec lui. CÔTÉ BALAYAGE, ENCORE OUVERT : I0 est
//  toujours le seul code d'IDEMPOTENCE (clauses ③ et ④).
//  **Aucune ligne de produit ne change ici**, et surtout pas le versionnement :
//  rendre `hinterlegen` idempotente ferait disparaître la pièce qu'un second
//  export remplace, et avec elle la preuve de ce qui est parti au comptable.
//
//  LA MÊME ANOMALIE DE STRUCTURE, SUR UNE SECONDE CELLULE, et je ne dis que ce
//  que j'ai lu : `dokumentAblage.nachfuehren` porte elle aussi un code en
//  DOUBLE CLICK (**D2**) et un `gruen` SANS code en IDEMPOTENCE (clause ④).
//  Je ne reproduis pas ici son écart — sa cellule reste à instruire — mais le
//  trou de vocabulaire est le même, et il se vérifie sans rejouer.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const L = await import("../../modules/dateien/lohnexport.js");
const { lohnExportRepository, LOHNEXPORT_KEY } = L;

const PRUEFER = "scripts/v10/lauf4/banc/pruefer.mjs";
const SWEEP = "scripts/v10/gardes/gate-sweep.mjs";
const LOHNEXPORT = "src/modules/dateien/lohnexport.js";
const REGISTRE = JSON.parse(readFileSync("src/diagnose/gate-sweep.json", "utf8"));
const colonne = (porte, k) => REGISTRE.tore.find((x) => x.porte === porte).kontrollen[k];

/** 05.11.2026 (train 18) — LA RÉPARATION SE MESURE AVANT DE S'AFFIRMER. ③ et ④
 *  disent RÉPARÉ quand le juge porte `zweiteSortie` (97a4ed276, fusion
 *  a5ec7d036). Un train monté sans ces commits porte encore le juge d'avant :
 *  ce sont alors les épingles du DÉFAUT PRÉSENT, inchangées, qui jouent. Jamais
 *  un vert qui affirmerait une réparation absente, jamais un rouge sur un
 *  défaut réparé. */
const JUGE_COMPTE_D5 = readFileSync(PRUEFER, "utf8").includes("async function zweiteSortie(k, s, name)");

const EXPORT = { typ: "DATEV", art: "datev", modul: "Lohn-Monat", monat: "2026-12",
  kanal: "baustelle", datei: "DATEV_Lohn_monat_2026-12.csv", pruefsumme: "abc123" };
const items = async () => (((await S.sGet(LOHNEXPORT_KEY, {})) || {}).items) || [];
const deposer = (o = {}) => lohnExportRepository.hinterlegen({ ...EXPORT, ...o },
  { akteur: "Sabine Krug", drole: "lohn" });

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "Sabine Krug", drole: "lohn" });
});

// Le titre suit ce que le juge porte : sur un train sans zweiteSortie, ce sont
// les clauses DÉFAUT PRÉSENT qui jouent, et le rapport ne doit pas dire RÉPARÉ.
describe(`LAUF 4 · GS-0 · D1 ⑤ une porte qui versionne n'avait pas de code pour l'IDEMPOTENCE ${JUGE_COMPTE_D5
  ? "(juge RÉPARÉ le 05.11.2026, vocabulaire du balayage encore ouvert)"
  : "(juge encore sans branche de code sur ce train)"}`, () => {
  it("① deux dépôts du même export : UNE pièce `aktuell`, UNE `archiviert`, chaînées", async () => {
    const a = await deposer();
    expect(a).toBeTruthy();
    expect((await items()).length).toBe(1);
    const b = await deposer({ pruefsumme: "def456" });
    expect(b).toBeTruthy();
    const l = await items();
    expect(l.length).toBe(2);                                   // la seconde version
    const actuelles = l.filter((e) => e.status === "aktuell");
    const archivees = l.filter((e) => e.status === "archiviert");
    expect(actuelles.length).toBe(1);                           // une seule vivante
    expect(archivees.length).toBe(1);
    // et la chaîne du remplacement, dans les deux sens
    expect(archivees[0].ersetztDurch).toBe(actuelles[0].id);
    expect(actuelles[0].ersetzt).toBe(archivees[0].id);
  });

  it("② le versionnement est la raison d'être de la porte, et il est écrit à sa ligne", () => {
    const src = readFileSync(LOHNEXPORT, "utf8");
    expect(src).toContain("const vorher = items.filter((e) => exportSchluessel(e) === schluessel && e.status !== \"archiviert\");");
    expect(src).toContain('{ ...e, status: "archiviert", ersetztAm: jetzt, ersetztDurch: id }');
  });

  it.runIf(JUGE_COMPTE_D5)("③ RÉPARÉ (05.11.2026) — les deux colonnes voisines ne la décrivent toujours pas pareil, mais le juge compte D5", () => {
    // Le registre n'a pas bougé : D5 en DOUBLE CLICK, `gruen` sans code en IDEMPOTENCE.
    expect(colonne("lohnExportRepository.hinterlegen", "DOUBLE CLICK").grund).toBe("D5");
    expect(colonne("lohnExportRepository.hinterlegen", "IDEMPOTENCE").stand).toBe("gruen");
    expect(colonne("lohnExportRepository.hinterlegen", "IDEMPOTENCE").grund == null).toBe(true);
    // HISTOIRE (05.11.2026). On épinglait ici les mots de D5 tels que le banc les
    //  RENDAIT en verdict NICHT_SPIELBAR : « code D5 : un second clic est une
    //  seconde sortie réelle, qui doit sa ligne ». Le commit 97a4ed276 (« D3/D5 se
    //  comptent », entré par la fusion a5ec7d036) a retiré ce verdict injouable :
    //  l'affirmation se MESURE désormais par `zweiteSortie` (deux sorties abouties,
    //  2n lignes de l'aktion déclarée, sinon FAIL). La phrase ne vit plus que comme
    //  titre (en capitales) du commentaire qui ouvre cette mesure.
    const p = readFileSync(PRUEFER, "utf8");
    expect(p).not.toContain("un second clic est une seconde sortie réelle, qui doit sa ligne`");
    expect(p).toContain("D3/D5 SE MESURE : « UN SECOND CLIC EST UNE SECONDE SORTIE");
    expect(p).toContain("async function zweiteSortie(k, s, name)");
    expect(p).toContain('if (["D3", "D5"].includes(s.code)) return zweiteSortie(k, s, "DOUBLE CLICK");');
    // TOUJOURS OUVERT (balayage) : le seul code d'IDEMPOTENCE du vocabulaire dit
    //  l'inverse de ce que fait la porte (elle empile une version, n'écrase pas).
    expect(readFileSync(SWEEP, "utf8")).toMatch(/I0: "Das Tor schreibt den Schlüssel als Ganzes/);
  });

  it.runIf(JUGE_COMPTE_D5)("④ RÉPARÉ (05.11.2026) — le contrôle IDEMPOTENCE a désormais une branche de code : il emprunte D3/D5 au DOUBLE CLICK et compte", () => {
    // HISTOIRE (05.11.2026). On épinglait que le corps d'IDEMPOTENCE n'avait
    //  aucune sortie par code, là où AUDIT et DOUBLE CLICK en avaient une : une
    //  porte qui versionne par dessein était jugée comme un doublon. Le commit
    //  0c639d356 a ajouté la branche (lecture du code DOUBLE CLICK de la même
    //  porte, rendu alors NICHT_SPIELBAR) ; 97a4ed276 l'a fait MESURER par
    //  `zweiteSortie` (deux appels successifs de la même soumission `k.built`).
    const p = readFileSync(PRUEFER, "utf8");
    const i = p.indexOf("async IDEMPOTENCE(k)");
    const fin = p.indexOf("\n  async ", i + 10);
    expect(fin).toBeGreaterThan(i);
    const corps = p.slice(i, fin);
    // la branche lit le code de la colonne voisine, sur la MÊME porte…
    // 05.11.2026 (vague 3, 47717eddd) : le code DOUBLE CLICK se lit désormais par
    // `doppelStand(k)`, qui rend aussi la décision « une ligne par ouverture »
    // de la fiche. La branche reste celle de la même porte.
    expect(corps).toMatch(/const dcI = (?:standVon\(k, "DOUBLE CLICK"\)|doppelStand\(k\));/);
    // …et juge la seconde sortie au lieu de la tenir pour un doublon
    expect(corps).toContain('if (["D3", "D5"].includes(dcI.code)) return zweiteSortie(k, { ...s, code: dcI.code }, "IDEMPOTENCE");');
    // elle ne rend plus l'injouable d'avant
    expect(corps).not.toContain("la porte versionne par dessein, un rejeu est une seconde sortie réelle`");
    // les voisins gardent leur branche
    expect(p).toContain('if (s.code) return r("AUDIT", NS, s.text');
    // la seconde cellule de même structure, lue au registre (inchangée)
    expect(colonne("dokumentAblage.nachfuehren", "DOUBLE CLICK").grund).toBe("D2");
    expect(colonne("dokumentAblage.nachfuehren", "IDEMPOTENCE").stand).toBe("gruen");
  });

  // ---- le DÉFAUT PRÉSENT, tant que le juge ne porte pas `zweiteSortie` ----
  it.runIf(!JUGE_COMPTE_D5)("③ DÉFAUT PRÉSENT — les deux colonnes voisines de la MÊME porte ne la décrivent pas pareil", () => {
    expect(colonne("lohnExportRepository.hinterlegen", "DOUBLE CLICK").grund).toBe("D5");
    expect(colonne("lohnExportRepository.hinterlegen", "IDEMPOTENCE").stand).toBe("gruen");
    expect(colonne("lohnExportRepository.hinterlegen", "IDEMPOTENCE").grund == null).toBe(true);
    // D5 a ses mots dans le banc, et ils décrivent exactement cette porte
    expect(readFileSync(PRUEFER, "utf8"))
      .toContain("un second clic est une seconde sortie réelle, qui doit sa ligne");
    // le seul code d'IDEMPOTENCE du balayage dit l'inverse de ce que fait la porte
    expect(readFileSync(SWEEP, "utf8")).toMatch(/I0: "Das Tor schreibt den Schlüssel als Ganzes/);
  });

  it.runIf(!JUGE_COMPTE_D5)("④ DÉFAUT PRÉSENT — le contrôle IDEMPOTENCE n'a aucune branche de code, là où ses voisins en ont", () => {
    const p = readFileSync(PRUEFER, "utf8");
    // le corps d'IDEMPOTENCE SEUL : jusqu'à la méthode suivante, sinon la
    // clause lirait la branche de code de sa voisine et se croirait démentie.
    const i = p.indexOf("async IDEMPOTENCE(k)");
    const fin = p.indexOf("\n  async ", i + 10);
    expect(fin).toBeGreaterThan(i);
    const corps = p.slice(i, fin);
    expect(corps).not.toMatch(/if \(s\.code\)/);                // aucune sortie par code
    expect(corps).not.toContain('const dcI = ');                  // ni emprunt au DOUBLE CLICK
    // ses voisins, eux, en ont une
    expect(p).toContain('if (["D3", "D5"].includes(s.code))');  // DOUBLE CLICK
    expect(p).toContain('if (s.code) return r("AUDIT", NS, s.text');
    // et la même anomalie de structure sur une seconde cellule, lue au registre
    expect(colonne("dokumentAblage.nachfuehren", "DOUBLE CLICK").grund).toBe("D2");
    expect(colonne("dokumentAblage.nachfuehren", "IDEMPOTENCE").stand).toBe("gruen");
  });
});
