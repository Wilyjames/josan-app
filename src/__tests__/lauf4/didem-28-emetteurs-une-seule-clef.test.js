// ============================================================
//  LAUF 4 · D-IDEM ㉘ · LES ÉCRANS ÉMETTEURS — UN DOUBLE CLIC N'ENVOIE
//  QU'UNE SEULE CLEF.
//
//  Décision de A (g3te, relayée par B le 07.11.2026) : les ÉCRANS qui
//  envoient sont à D-IDEM. La forme (a) est pilotée par l'émetteur : la
//  porte n'ignore le second envoi que s'il porte LA MÊME clef que le
//  premier. Les bancs didem-01..23 tiennent la PORTE ; ce banc tient
//  l'ÉCRAN, qui n'avait aucun banc.
//
//  L'IDIOME DE LA MAISON, celui que ce banc exige de chaque émetteur :
//    const xRuf = () => (xRufRef.current = xRufRef.current || <neuve>);
//  ① frappée au PREMIER appel, ② RENDUE TELLE QUELLE aux appels suivants
//  (le double clic, le F5 pendant l'envoi, le rejeu), ③ RETOMBÉE seulement
//  APRÈS un envoi réussi — jamais dans un `catch` ni un `finally`, sinon un
//  échec suivi d'un nouvel essai partirait avec une clef neuve et la porte
//  écrirait deux fois.
//
//  COMMENT, SANS NAVIGATEUR : la définition de la clef est relue dans la
//  SOURCE de l'écran, à côté de SON site d'appel, et jouée telle qu'écrite
//  (avec un `useRef` simulé). Le site d'appel est lu au texte : la clef y
//  entre, et sa remise à zéro vient après l'envoi, hors de tout `catch`.
//  Ce banc LIT les fichiers des lots ANC2/ANC3 (App.jsx, FuhrparkBereich,
//  VerwaltungBereich) ; il n'en écrit aucun.
//
//  ROUGE PUIS VERT : les émetteurs ont été posés le 15.10 par la fenêtre
//  précédente de D-IDEM (jeton accordé pour App.jsx), AVANT ce banc. Le
//  ROUGE est donc tenu par la clause ⑤ : la même mesure, jouée sur la forme
//  fautive (une clef neuve à chaque appel, ou remise à zéro dans `finally`),
//  rougit. Et la mutation réelle d'un fichier source est mesurée au RENDU.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lies = (f) => readFileSync(join(RACINE, f), "utf8");

/** Les émetteurs des portes D-IDEM, par écran : la porte appelée et le nom
 *  de la fonction-clef attendue au site d'appel. Relevé site par site le
 *  07.11.2026 sur 39f14f7cc (`TABLEAU/D-IDEM.md`, état du 07.11). */
const EMETTEURS = [
  ["src/legacy/App.jsx", "inventarSpeichern", "invRuf"],
  ["src/legacy/App.jsx", "panneMelden", "panneRuf"],
  ["src/legacy/App.jsx", "fahrzeugAnfrageStellen", "anfrageRuf"],
  ["src/modules/anschlaege/components/SchwarzesBrett.jsx", "erstellen", "neuRuf"],
  ["src/modules/anschlaege/components/SchwarzesBrett.jsx", "loeschen", "delRuf"],
  ["src/modules/dateien/components/BaustellenPostfach.jsx", "tankbelegAnlegenMitDoppelFrage", "tankRuf"],
  ["src/modules/fuhrpark/components/FuhrparkBereich.jsx", "fahrzeugDokumentAnlegen", "dokRuf"],
  ["src/modules/fuhrpark/components/FuhrparkBereich.jsx", "ereignisSpeichern", "ruf"],
  ["src/modules/fuhrpark/components/FuhrparkBereich.jsx", "versicherungSpeichern", "vsRuf"],
  ["src/modules/fuhrpark/components/FuhrparkBereich.jsx", "kfzKostenSpeichern", "ruf"],
  ["src/modules/koordination/components/TeamleiterBereich.jsx", "zielSpeichern", "zielRuf"],
  ["src/modules/lohn/components/BueroTab.jsx", "eintragen", "ruf"],
  ["src/modules/notation/components/StellungnahmeBereich.jsx", "bewertungHinzufuegen", "objRuf"],
  ["src/modules/statistik/components/StatistikBereich.jsx", "eigeneKostenSpeichern", "ruf"],
  ["src/modules/todo/components/TodoEcke.jsx", "berichtSpeichern", "ruf"],
  ["src/modules/verwaltung/components/VerwaltungBereich.jsx", "dokumentSpeichern", "dokRuf"],
  ["src/modules/verwaltung/components/VerwaltungBereich.jsx", "dokumentSpeichern", "medRuf"],
  ["src/modules/verwaltung/components/VerwaltungBereich.jsx", "schulungSpeichern", "schulRuf"],
  ["src/modules/verwaltung/components/VerwaltungBereich.jsx", "kostenSpeichern", "ruf"],
  ["src/modules/verwaltung/components/VerwaltungBereich.jsx", "kostenSpeichern", "vpfRuf"],
  ["src/modules/verwaltung/components/VerwaltungBereich.jsx", "psaArtikelSpeichern", "psaRuf"],
];

/** Les envois EN LOT : une clef de lot lue une fois avant la boucle, une
 *  clef par ligne dérivée d'elle (`${lotRuf}-…`). */
const LOTS = [
  ["src/modules/lohn/components/BueroKalender.jsx", "eintragen", "uebernahmeRufRef"],
  ["src/modules/dateien/components/BaustellenPostfach.jsx", "lnHochladen", "lnRufRef"],
];

/** Le site d'appel : `.<porte>(` suivi, dans l'appel, de la clef (champ
 *  `clientRequestId`, ou argument de position). */
function siteDAppel(src, porte, ruf) {
  const re = new RegExp(`\\.?\\b${porte}\\(`, "g");
  let m;
  while ((m = re.exec(src))) {
    const fenetre = src.slice(m.index, m.index + 700);
    const direct = new RegExp(`clientRequestId\\s*:\\s*${ruf}\\(`).test(fenetre)
      // `an.loeschen(a.id, r.text, delRuf(a.id))` : la clef passe en argument
      // de position, dans la parenthèse même de l'appel.
      || new RegExp(`^\\.?\\b${porte}\\([^;]{0,120}\\b${ruf}\\(`).test(fenetre);
    // `const r = panneRuf(); … clientRequestId: r` (App.jsx, Panne) : la clef
    // est frappée juste avant l'appel, sous un nom court.
    const avant = src.slice(Math.max(0, m.index - 160), m.index);
    const viaNom = new RegExp(`const\\s+(\\w+)\\s*=\\s*${ruf}\\(\\)`).exec(avant);
    const indirect = viaNom && new RegExp(`clientRequestId\\s*:\\s*${viaNom[1]}\\b`).test(fenetre);
    if (direct || indirect) return m.index;
  }
  return -1;
}

/** La définition `const <ruf> = (…) => ( … );` la plus proche AVANT le site. */
function definition(src, ruf, avant) {
  const re = new RegExp(`const\\s+${ruf}\\s*=\\s*\\(`, "g");
  let m, dernier = null;
  while ((m = re.exec(src)) && m.index < avant) dernier = m.index;
  if (dernier == null) return null;
  const fleche = src.indexOf("=>", dernier);
  let i = fleche + 2;
  while (/\s/.test(src[i])) i++;
  if (src[i] !== "(") return null;
  let tiefe = 0;
  for (let j = i; j < src.length; j++) {
    if (src[j] === "(") tiefe++;
    else if (src[j] === ")" && --tiefe === 0) return src.slice(dernier, j + 1);
  }
  return null;
}

/** Joue la définition telle qu'écrite, avec un `useRef` simulé. */
function jouer(def, ruf) {
  const refs = [...new Set([...def.matchAll(/(\w+Ref)\.current(\[)?/g)].map((x) => x[1] + (x[2] ? "[" : "")))];
  const prelude = refs.map((r) => (r.endsWith("[")
    ? `const ${r.slice(0, -1)} = { current: {} };` : `const ${r} = { current: null };`)).join("\n");
  const ref = refs[0].replace(/\[$/, "");
  const neu = `() => "r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)`;
  return new Function(`const neuerRuf = ${neu}; const neueObjRufKlef = ${neu}; const uid = ${neu};
${prelude}
${def};
return { f: ${ruf}, ref: ${ref}, objet: ${refs[0].endsWith("[") ? "true" : "false"} };`)();
}

/** ① même clef au second appel, ② clef neuve après la remise à zéro. */
function mesure(def, ruf) {
  const { f, ref, objet } = jouer(def, ruf);
  const un = f("k"), deux = f("k");
  if (objet) delete ref.current.k; else ref.current = null;
  const apres = f("k");
  const autre = objet ? f("autre") : null;
  return { un, deux, apres, autre, objet };
}

/** ③ la remise à zéro suit l'envoi, hors `catch`/`finally`. */
function remise(src, refName, site) {
  const re = new RegExp(`(${refName}\\.current(\\[[^\\]]+\\])?\\s*=\\s*null|delete\\s+${refName}\\.current\\[)`, "g");
  re.lastIndex = site;
  const m = re.exec(src);
  if (!m) return { ok: false, pourquoi: "aucune remise à zéro après l'envoi" };
  const entre = src.slice(site, m.index);
  if (/\b(catch|finally)\b/.test(entre)) return { ok: false, pourquoi: "remise à zéro dans un catch/finally" };
  return { ok: true };
}

describe("LAUF 4 · D-IDEM ㉘ · les écrans émetteurs — un double clic, une seule clef", () => {
  for (const [datei, porte, ruf] of EMETTEURS) {
    describe(`${datei.split("/").pop()} → ${porte} (${ruf})`, () => {
      const src = lies(datei);
      const site = siteDAppel(src, porte, ruf);
      const def = site >= 0 ? definition(src, ruf, site) : null;

      it("① la clef entre dans l'envoi", () => {
        expect(site, `${datei} : aucun appel de ${porte} ne porte clientRequestId: ${ruf}(…)`).toBeGreaterThanOrEqual(0);
        expect(def, `${datei} : définition de ${ruf} introuvable avant le site d'appel`).toBeTruthy();
      });

      it("② le DOUBLE CLIC rend la MÊME clef ; après un succès, une clef neuve", () => {
        const m = mesure(def, ruf);
        expect(m.un, `${datei} · ${ruf} : pas de clef`).toMatch(/\S/);
        expect(m.deux, `${datei} · ${ruf} : le second clic part avec une clef NEUVE — la porte écrirait deux fois`).toBe(m.un);
        expect(m.apres, `${datei} · ${ruf} : après un succès, la clef doit retomber`).not.toBe(m.un);
        if (m.objet) expect(m.autre, `${datei} · ${ruf} : deux objets distincts partagent une clef`).not.toBe(m.un);
      });

      it("③ la clef retombe APRÈS l'envoi réussi, jamais dans un catch/finally", () => {
        const refName = (def.match(/(\w+Ref)\.current/) || [])[1];
        const r = remise(src, refName, site);
        expect(r.ok, `${datei} · ${porte} : ${r.pourquoi}`).toBe(true);
      });
    });
  }

  for (const [datei, porte, refName] of LOTS) {
    it(`④ LOT · ${datei.split("/").pop()} → ${porte} : une clef de lot lue une fois, une clef par ligne`, () => {
      const src = lies(datei);
      const lot = new RegExp(`const\\s+lotRuf\\s*=\\s*${refName}\\.current\\s*\\|\\|\\s*\\(${refName}\\.current\\s*=`).exec(src);
      expect(lot, `${datei} : la clef de lot n'est pas « gardée tant que le lot n'a pas abouti »`).toBeTruthy();
      const site = src.indexOf(`.${porte}(`, lot.index);
      const fenetre = src.slice(site, site + 700);
      expect(/clientRequestId\s*:\s*`\$\{lotRuf\}-/.test(fenetre),
        `${datei} : la ligne ne dérive pas sa clef de celle du lot`).toBe(true);
    });
  }

  // ⑥ LES DEUX AUTRES IDIOMES DE LA MAISON, même propriété, autre forme :
  //  · NkRegister : une clef par PORTE dans `rufeRef.current[nom]`, gardée
  //    par `||`, retirée au succès (`delete`) ;
  //  · UnbestaetigtBoard : une table de MODULE (`OFFENE_RUFE`) par
  //    (nom, Schicht), posée seulement si absente, retirée au succès.
  //  Zeiterfassung frappe une clef PAR GESTE (`neuerRuf()`) parce que chaque
  //  geste passe par une boîte `frage` neuve : un double clic n'atteint pas la
  //  porte, et la clef couvre le rejeu de la file (décision du 16.10, écrite
  //  dans le fichier, banc didem-17). Ce n'est pas un trou : c'est noté ici
  //  pour qu'aucune relecture ne le prenne pour un oubli.
  it("⑥ NkRegister et UnbestaetigtBoard : la clef est gardée jusqu'au succès, retirée hors catch", () => {
    const nk = lies("src/modules/audit/components/NkRegister.jsx");
    expect(/rufeRef\.current\[nom\]\s*=\s*rufeRef\.current\[nom\]\s*\|\|/.test(nk), "NkRegister : la clef n'est plus gardée").toBe(true);
    const iNk = nk.indexOf("clientRequestId: ruf");
    expect(iNk).toBeGreaterThan(0);
    expect(remise(nk, "rufeRef", iNk).ok, "NkRegister : la clef retombe dans un catch/finally").toBe(true);

    const ub = lies("src/modules/bestaetigung/components/UnbestaetigtBoard.jsx");
    expect(/if\s*\(!OFFENE_RUFE\.has\(rufSchluessel\)\)\s*OFFENE_RUFE\.set\(rufSchluessel/.test(ub),
      "UnbestaetigtBoard : la clef n'est plus posée « seulement si absente »").toBe(true);
    const iUb = ub.indexOf("clientRequestId: OFFENE_RUFE.get(rufSchluessel)");
    const iDel = ub.indexOf("OFFENE_RUFE.delete(rufSchluessel)", iUb);
    expect(iUb > 0 && iDel > iUb, "UnbestaetigtBoard : la clef ne retombe pas après l'envoi").toBe(true);
    expect(/\b(catch|finally)\b/.test(ub.slice(iUb, iDel)), "UnbestaetigtBoard : la clef retombe dans un catch/finally").toBe(false);
  });

  it("⑤ LE BANC MORD : une clef neuve à chaque appel, ou remise à zéro dans finally, rougit", () => {
    // La forme fautive, celle d'avant le 15.10 (BaustellenPostfach : `uid()` à
    // chaque essai) : deux clics, deux clefs.
    const fautive = `const ruf = () => (neuerRuf())`;
    const m = mesure(fautive.replace("neuerRuf()", "xRufRef.current = neuerRuf()"), "ruf");
    expect(m.deux).not.toBe(m.un);
    // Et la remise dans un finally : un échec repartirait avec une clef neuve.
    const src = `await p.x({ clientRequestId: ruf() }); } finally { rufRef.current = null; }`;
    expect(remise(src, "rufRef", 0).ok).toBe(false);
  });
});
