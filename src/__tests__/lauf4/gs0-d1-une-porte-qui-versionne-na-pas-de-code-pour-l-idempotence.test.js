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

const EXPORT = { typ: "DATEV", art: "datev", modul: "Lohn-Monat", monat: "2026-12",
  kanal: "baustelle", datei: "DATEV_Lohn_monat_2026-12.csv", pruefsumme: "abc123" };
const items = async () => (((await S.sGet(LOHNEXPORT_KEY, {})) || {}).items) || [];
const deposer = (o = {}) => lohnExportRepository.hinterlegen({ ...EXPORT, ...o },
  { akteur: "Sabine Krug", drole: "lohn" });

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "Sabine Krug", drole: "lohn" });
});

describe("LAUF 4 · GS-0 · D1 ⑤ une porte qui versionne n'a pas de code pour l'IDEMPOTENCE", () => {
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

  it("③ les deux colonnes voisines de la MÊME porte ne la décrivent pas pareil", () => {
    expect(colonne("lohnExportRepository.hinterlegen", "DOUBLE CLICK").grund).toBe("D5");
    expect(colonne("lohnExportRepository.hinterlegen", "IDEMPOTENCE").stand).toBe("gruen");
    expect(colonne("lohnExportRepository.hinterlegen", "IDEMPOTENCE").grund == null).toBe(true);
    // D5 a ses mots dans le banc, et ils décrivent exactement cette porte
    expect(readFileSync(PRUEFER, "utf8"))
      .toContain("un second clic est une seconde sortie réelle, qui doit sa ligne");
    // le seul code d'IDEMPOTENCE du balayage dit l'inverse de ce que fait la porte
    expect(readFileSync(SWEEP, "utf8")).toMatch(/I0: "Das Tor schreibt den Schlüssel als Ganzes/);
  });

  it("④ le contrôle IDEMPOTENCE n'a aucune branche de code, là où ses voisins en ont", () => {
    const p = readFileSync(PRUEFER, "utf8");
    // le corps d'IDEMPOTENCE SEUL : jusqu'à la méthode suivante, sinon la
    // clause lirait la branche de code de sa voisine et se croirait démentie.
    const i = p.indexOf("async IDEMPOTENCE(k)");
    const fin = p.indexOf("\n  async ", i + 10);
    expect(fin).toBeGreaterThan(i);
    const corps = p.slice(i, fin);
    expect(corps).not.toMatch(/if \(s\.code\)/);                // aucune sortie par code
    // ses voisins, eux, en ont une
    expect(p).toContain('if (["D3", "D5"].includes(s.code))');  // DOUBLE CLICK
    expect(p).toContain('if (s.code) return r("AUDIT", NS, s.text');
    // et la même anomalie de structure sur une seconde cellule, lue au registre
    expect(colonne("dokumentAblage.nachfuehren", "DOUBLE CLICK").grund).toBe("D2");
    expect(colonne("dokumentAblage.nachfuehren", "IDEMPOTENCE").stand).toBe("gruen");
  });
});
