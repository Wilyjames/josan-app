// ============================================================
//  V10 · K-1715 §2 — LE POOL CESSAIT DE DÉRIVER LE MAÎTRE, ET IL FALLAIT
//  QUE LES MESUREURS SACHENT SE CONNECTER SEULS.
//
//  L'ÉTAT DÉNONCÉ (K-1715, mesuré le 03.09 à 12h45). Chaque mesureur du
//  pool recevait un COULOIR fabriqué par `profil-couloir.mjs` : une copie
//  du profil Chrome MAÎTRE de le propriétaire, session vivante comprise. Supabase
//  fait TOURNER le refresh token (rotation avec détection de
//  réutilisation) : la première copie qui relève le jeton invalide celui
//  du maître et de toutes les autres copies. D'où les « session perdue »
//  à répétition (K-1684, K-1688, blockade K-0139) et la fenêtre
//  d'anmeldung que le propriétaire rejouait deux fois par jour.
//
//  §1 EST POSÉ AILLEURS (banc v10.couloir-dreht-das-token) : l'outil DIT
//  ce qu'il emporte, et sait ne PAS l'emporter (`--ohne-sitzung`).
//  CE BANC-CI POSE §2, en deux moitiés :
//   · la SÉRIE fabrique les couloirs du pool avec `--ohne-sitzung` — le
//     maître n'est plus copié, donc plus jamais dérivé ;
//   · SCHIRM, arrivé devant le formulaire, se connecte DANS SA FENÊTRE
//     par le coffre DPAPI : une session PROPRE, sa propre famille de
//     refresh token, qui ne fait tourner celle de personne.
//
//  LA LIGNE À NE PAS FRANCHIR, ET C'EST ELLE QUE CE BANC GARDE : le
//  profil MAÎTRE ne se connecte JAMAIS par le coffre en automatique.
//  C'est le geste de le propriétaire (fenetre-anmeldung.mjs). La décision « se
//  connecter ou non » est donc une fonction PURE et exportée — on
//  l'appelle ici sur ses quatre cas au lieu de lire du code et d'espérer.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

import { couloirKarteLesen, anmeldungImFensterErlaubt } from "../../scripts/v10/gemeinsam.mjs";
import { coffreVorhanden, COFFRE_DATEI } from "../../scripts/v10/oeil/anmeldung-im-fenster.mjs";

const SRC = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
/** On juge le CODE, pas les commentaires : ces fichiers PARLENT de ce
 *  qu'ils font, et un commentaire ne prouve rien. */
const ohneKommentar = (t) => t.replace(/^[ \t]*[/][/].*$/gm, "");
const ohnePsKommentar = (t) => t.replace(/^[ \t]*#.*$/gm, "");

const SERIE = SRC("scripts/v10/moteur/serie.ps1");
const SCHIRM = SRC("scripts/v10/schirm/schirm.mjs");

let heim;
/** Un couloir sur le disque, avec la carte que `profil-couloir.mjs` y
 *  écrit vraiment (mêmes clés, même orthographe). */
function couloirBauen(nom, karte) {
  const p = join(heim, `profil-${nom}`);
  mkdirSync(p, { recursive: true });
  if (karte) writeFileSync(join(p, "JOSAN-COULOIR.json"), JSON.stringify(karte, null, 2));
  return p;
}

beforeAll(() => { heim = mkdtempSync(join(tmpdir(), "josan-k1715-2-")); });
afterAll(() => { try { rmSync(heim, { recursive: true, force: true }); } catch { /* un fichier tenu */ } });

// ------------------------------------------------------------
//  ① LA SÉRIE — la moitié qui arrête l'hémorragie.
// ------------------------------------------------------------
describe("K-1715 §2 · le pool ne dérive plus le profil maître", () => {
  it("① DÉFAUT RÉPARÉ — PoolPflegen fabrique le couloir SANS la session du maître", () => {
    const code = ohnePsKommentar(SERIE);
    const appels = code.match(/profil-couloir\.mjs[^\r\n]*/g) || [];
    expect(appels.length, "un seul endroit fabrique les couloirs du pool").toBe(1);
    expect(appels[0], "le drapeau qui laisse la session chez le maître est passé").toContain("--ohne-sitzung");
    // L'état d'avant, mot pour mot : `... profil-couloir.mjs" $r 2>$null`.
    // Sans le drapeau, chaque mesureur repartait avec une copie vivante.
    expect(appels[0]).toMatch(/profil-couloir\.mjs"\s+\$r\s+"--ohne-sitzung"/);
  });

  it("② le motif est daté et cite le constat : un lecteur de janvier remonte à K-1715", () => {
    const bloc = SERIE.slice(SERIE.indexOf("2. son couloir de profil"), SERIE.indexOf("profil-couloir.mjs\" $r"));
    expect(bloc, "le constat est nommé").toMatch(/K-1715/);
    expect(bloc, "la mécanique est nommée, pas seulement l'effet").toMatch(/refresh token/i);
    expect(bloc, "et la suite du geste (la connexion dans la fenêtre) est annoncée").toMatch(/coffre/i);
  });

  it("③ le couloir reste passé en ABSOLU au mesureur — K-0997 n'est pas défait au passage", () => {
    const code = ohnePsKommentar(SERIE);
    expect(code).toMatch(/IsPathRooted\(\$couloir\)/);
    expect(code).toMatch(/JOSAN_V10_PROFIL='\$couloir'/);
  });
});

// ------------------------------------------------------------
//  ④-⑨ LA DÉCISION, JOUÉE. Pure, exportée, appelée sur ses cas.
// ------------------------------------------------------------
describe("K-1715 §2 · qui se connecte tout seul, et qui ne le fait jamais", () => {
  // `heim` naît au beforeAll : les cartes se fabriquent DANS le test, pas
  // à la collecte (le chemin du maître en dépend).
  const KARTE_OHNE_SITZUNG = (couloir = "R07") => ({
    couloir, maitre: join(heim, "JosanV10", "profil"),
    abgeleitet_am: "2026-09-03T18:00:00.000Z",
    sitzung_kopiert: false, ohne_sitzung: true, meister_trug_sitzung: true,
    genommen: ["Preferences", "Local State"], manques: [],
  });
  const KARTE_MIT_SITZUNG = () => ({ ...KARTE_OHNE_SITZUNG("R08"), sitzung_kopiert: true, ohne_sitzung: false });

  it("④ COULOIR SANS SESSION + formulaire + coffre : OUI — la session naît PROPRE dans cette fenêtre", () => {
    const profil = couloirBauen("R07", KARTE_OHNE_SITZUNG());
    const { karte, befund } = couloirKarteLesen(profil);
    expect(befund, "la carte se lit et se raconte").toMatch(/carte de couloir « R07 »/);
    const d = anmeldungImFensterErlaubt({ profil, zustand: "anmeldeformular", karte, coffre: true });
    expect(d.ja).toBe(true);
    expect(d.grund, "et le motif dit POURQUOI c'est sans danger").toMatch(/propre famille de refresh token/);
    expect(d.grund).toMatch(/K-1715 §2/);
  });

  it("⑤ LE MAÎTRE : JAMAIS. Aucune carte de couloir → c'est le geste de le propriétaire, pas celui du coffre", () => {
    // Le profil maître tel qu'il est sur le disque : un profil Chrome, et
    // aucun JOSAN-COULOIR.json — c'est précisément ce qui le distingue.
    const maitre = join(heim, "JosanV10", "profil");
    mkdirSync(join(maitre, "Default"), { recursive: true });
    const { karte, befund } = couloirKarteLesen(maitre);
    expect(karte, "le maître ne porte aucune carte").toBe(null);
    expect(befund).toMatch(/aucune carte de couloir/);
    const d = anmeldungImFensterErlaubt({ profil: maitre, zustand: "anmeldeformular", karte, coffre: true });
    expect(d.ja, "un instrument ne se connecte JAMAIS à la place de le propriétaire").toBe(false);
    expect(d.grund).toMatch(/profil MAITRE/);
    expect(d.grund, "et le geste juste est nommé sur place").toMatch(/fenetre-anmeldung\.mjs/);
  });

  it("⑤bis même une carte qui se DÉSIGNE comme le maître ne rouvre pas la porte", () => {
    const chemin = couloirBauen("faux-maitre", null);
    const karte = { couloir: "R07", maitre: chemin, sitzung_kopiert: false };
    const d = anmeldungImFensterErlaubt({ profil: chemin, zustand: "anmeldeformular", karte, coffre: true });
    expect(d.ja).toBe(false);
    expect(d.grund).toMatch(/designe ce chemin comme le MAITRE/);
  });

  it("⑥ COULOIR AVEC SESSION COPIÉE : NON — deux familles de jetons dans un profil, c'est le défaut d'origine", () => {
    const profil = couloirBauen("R08", KARTE_MIT_SITZUNG());
    const { karte } = couloirKarteLesen(profil);
    expect(karte.sitzung_kopiert).toBe(true);
    const d = anmeldungImFensterErlaubt({ profil, zustand: "anmeldeformular", karte, coffre: true });
    expect(d.ja).toBe(false);
    expect(d.grund).toMatch(/COPIE de la session du maitre/);
    expect(d.grund, "et la réparation est donnée : refaire le couloir sans la session").toMatch(/--ohne-sitzung/);
  });

  it("⑦ COFFRE ABSENT : NON, avec le motif vrai — jamais « la connexion a échoué »", () => {
    const profil = couloirBauen("R11", KARTE_OHNE_SITZUNG("R11"));
    const { karte } = couloirKarteLesen(profil);
    const d = anmeldungImFensterErlaubt({
      profil, zustand: "anmeldeformular", karte, coffre: false, coffrePfad: "C:/nulle/part/josan.credential.xml",
    });
    expect(d.ja).toBe(false);
    expect(d.grund).toMatch(/AUCUN coffre DPAPI n'est pose/);
    expect(d.grund, "le chemin manquant est nommé").toContain("C:/nulle/part/josan.credential.xml");
    expect(d.grund, "et le geste qui le pose aussi").toMatch(/setup-josan-credentials\.ps1/);
    // Ce cas-là est NOMMÉ, parce que SCHIRM en tire un verdict : un couloir
    // volontairement sans session que personne ne peut connecter n'est pas
    // une absence de session, c'est une absence de MOYEN (SANS MESURE).
    expect(d.code).toBe("kein_coffre");
  });

  it("⑦bis chaque refus porte son CODE — le verdict ne se déduit pas d'une phrase française", () => {
    const profil = couloirBauen("R14", KARTE_OHNE_SITZUNG("R14"));
    const { karte } = couloirKarteLesen(profil);
    expect(anmeldungImFensterErlaubt({ profil, zustand: "anmeldeformular", karte, coffre: true }).code).toBe("ja");
    expect(anmeldungImFensterErlaubt({ profil, zustand: "angemeldet", karte, coffre: true }).code).toBe("kein_formular");
    expect(anmeldungImFensterErlaubt({ profil, zustand: "anmeldeformular", karte: null, coffre: true }).code).toBe("kein_couloir");
    expect(anmeldungImFensterErlaubt({ profil, zustand: "anmeldeformular", karte: { ...karte, sitzung_kopiert: true }, coffre: true }).code)
      .toBe("sitzung_kopiert");
    expect(anmeldungImFensterErlaubt({ zustand: "anmeldeformular", coffre: true }).code).toBe("kein_profil");
    expect(anmeldungImFensterErlaubt({ profil, zustand: "anmeldeformular", karte: { ...karte, maitre: profil }, coffre: true }).code)
      .toBe("meister");
  });

  it("⑧ tout écran qui n'est PAS le formulaire : rien à connecter, et le motif nomme l'état lu", () => {
    const profil = couloirBauen("R12", KARTE_OHNE_SITZUNG("R12"));
    const { karte } = couloirKarteLesen(profil);
    for (const zustand of ["angemeldet", "profilwahl", "unentschieden", "kein_netz", "kein_zugang", "neues_passwort"]) {
      const d = anmeldungImFensterErlaubt({ profil, zustand, karte, coffre: true });
      expect(d.ja, `« ${zustand} » n'appelle aucune connexion`).toBe(false);
      expect(d.grund).toContain(zustand);
    }
  });

  it("⑨ aucun profil (navigateur jetable) : non — et la fonction ne jette sur aucun appel vide", () => {
    expect(anmeldungImFensterErlaubt({}).ja).toBe(false);
    expect(anmeldungImFensterErlaubt().ja).toBe(false);
    expect(anmeldungImFensterErlaubt({ profil: null, zustand: "anmeldeformular", coffre: true }).grund)
      .toMatch(/aucun profil/);
  });

  it("⑩ une carte ILLISIBLE se traite comme absente — un JSON tronqué ne devient pas un droit", () => {
    const profil = couloirBauen("R99", null);
    writeFileSync(join(profil, "JOSAN-COULOIR.json"), "{ \"couloir\": \"R99\", ");
    const { karte, befund } = couloirKarteLesen(profil);
    expect(karte).toBe(null);
    expect(befund).toMatch(/illisible/);
    expect(anmeldungImFensterErlaubt({ profil, zustand: "anmeldeformular", karte, coffre: true }).ja).toBe(false);
  });
});

// ------------------------------------------------------------
//  ⑪-⑫ LE COFFRE : on demande s'il EXISTE, on ne l'ouvre pas.
// ------------------------------------------------------------
describe("K-1715 §2 · la présence du coffre se lit sans sortir le secret", () => {
  it("⑪ coffreVorhanden ne rend que la présence, le chemin et un motif — jamais rien du contenu", () => {
    const faux = join(heim, "faux-coffre.xml");
    writeFileSync(faux, "<Objs><String>ceci-serait-un-secret</String></Objs>");
    const r = coffreVorhanden(faux);
    expect(r.da).toBe(true);
    expect(Object.keys(r).sort(), "trois champs, pas un de plus").toEqual(["da", "datei", "grund"]);
    expect(JSON.stringify(r), "aucun octet du fichier ne ressort").not.toMatch(/ceci-serait-un-secret/);
    const absent = coffreVorhanden(join(heim, "aucun-coffre.xml"));
    expect(absent.da).toBe(false);
    expect(absent.grund).toMatch(/setup-josan-credentials\.ps1/);
    // Le chemin par défaut est celui que le script v6 lit lui-même.
    expect(COFFRE_DATEI).toMatch(/JosanMarathon[\\/]josan-login\.credential\.xml$/);
    expect(SRC("scripts/marathon/josan-secret-clipboard.ps1"),
      "le même fichier des deux côtés, sinon la question ne porte sur rien")
      .toContain("JosanMarathon\\josan-login.credential.xml");
  });

  it("⑫ la question ne LANCE rien : elle ne touche ni PowerShell ni le presse-papiers", () => {
    const geste = ohneKommentar(SRC("scripts/v10/oeil/anmeldung-im-fenster.mjs"));
    const fn = geste.slice(geste.indexOf("export function coffreVorhanden"));
    const corps = fn.slice(0, fn.indexOf("\n}") + 2);
    expect(corps, "aucune lecture du fichier").not.toMatch(/readFileSync|execFileSync|spawn/);
    expect(corps, "la présence, et rien d'autre").toMatch(/existsSync/);
    // Le module entier reste muet : un secret ne traverse pas une sortie (n°379).
    expect(geste.match(/console\.log\(/g)).toBe(null);
  });
});

// ------------------------------------------------------------
//  ⑬-⑯ SCHIRM — ce qu'il fait de la décision.
// ------------------------------------------------------------
describe("K-1715 §2 · SCHIRM se connecte dans sa fenêtre, ou ne rend pas de vert", () => {
  const code = ohneKommentar(SCHIRM);

  it("⑬ la décision vient de la fonction PURE, et le geste n'est joué que si elle dit oui", () => {
    expect(code).toMatch(/anmeldung = anmeldungImFensterErlaubt\(\{/);
    expect(code, "la carte du couloir est lue par la pièce commune").toMatch(/karte = couloirKarteLesen\(PROFIL\)/);
    const appels = code.match(/await anmeldenImFenster\(/g) || [];
    expect(appels.length, "un seul endroit se connecte").toBe(1);
    // Il vit SOUS le `if (anmeldung.ja)` : hors de lui, il connecterait le maître.
    const garde = code.indexOf("if (anmeldung.ja) {");
    expect(garde, "la garde existe").toBeGreaterThan(0);
    expect(code.indexOf("await anmeldenImFenster("), "et le geste est derrière elle").toBeGreaterThan(garde);
  });

  it("⑭ après la connexion, c'est l'ÉCRAN qu'on relit — jamais le retour du geste (n°379)", () => {
    expect(code).toMatch(/if \(geste\.lebt\) \{[\s\S]{0,200}schirm = await sitzungAmSchirm\(sonde, \{/);
  });

  it("⑮ une connexion qui ÉCHOUE rend SANS MESURE avec le motif du geste — jamais un vert", () => {
    expect(code).toMatch(/ohneMessung: true,\s*\n\s*sprungGrund: "SANS MESURE/);
    expect(code, "le motif du refus vient du geste, pas d'une phrase écrite ici").toMatch(/\$\{geste\.grund\}/);
    // Et le chemin du verdict reste celui de K-1713.
    expect(code).toMatch(/if \(ohneMessung && rapport\.verdict === "VERT"\) rapport\.verdict = "OHNE MESSUNG";/);
    expect(code).toMatch(/process\.exitCode = rapport\.verdict === "VERT" \? 0 : \(rapport\.verdict === "OHNE MESSUNG" \? 2 : 1\);/);
  });

  it("⑮bis coffre ABSENT sur un couloir sans session : SANS MESURE aussi — le vert silencieux est fermé", () => {
    // Depuis §1, le couloir du pool arrive VOLONTAIREMENT sans session.
    // Sans coffre, toutes les sondes « sitzung » sautent à chaque tour, et
    // l'ancien chemin (« formulaire tenu = absence mesurée ») aurait rendu
    // VERT, exit 0, indéfiniment.
    expect(code).toMatch(/anmeldung\.code === "kein_coffre"/);
    expect(code).toMatch(/schirm = \{ \.\.\.schirm, ohneMessung: true, sprungGrund: `SANS MESURE : \$\{anmeldung\.grund\}` \};/);
  });

  it("⑯ DÉFAUT RÉPARÉ AU PASSAGE — le verdict lisait trois variables déclarées dans un bloc où il n'entre pas", () => {
    // `let sitzungLebt / sprungGrund / ohneMessung` vivaient DANS le try ;
    // la ligne de verdict, elle, est après le finally. ReferenceError à
    // chaque lauf : plus de rapport écrit, et l'appelant relisait celui du
    // lauf précédent (K-0087, par une autre porte).
    const tryAuf = code.indexOf("\ntry {");
    for (const v of ["let sitzungLebt = false;", "let sprungGrund = null;", "let ohneMessung = false;"]) {
      const i = code.indexOf(v);
      expect(i, `${v} est déclaré`).toBeGreaterThan(0);
      expect(i, `${v} doit vivre HORS du try, comme la ligne qui le relit`).toBeLessThan(tryAuf);
      expect(code.indexOf(v, i + 1), `${v} n'est déclaré qu'une fois`).toBe(-1);
    }
    expect(code.lastIndexOf("if (ohneMessung && rapport.verdict"), "et le verdict est bien APRÈS le finally")
      .toBeGreaterThan(code.indexOf("\n} finally {"));
  });

  it("⑰ le rapport porte ce qui a été permis, tenté, obtenu — un refus muet ne se remonte pas", () => {
    expect(code).toMatch(/rapport\.anmeldung_im_fenster = anmeldung;/);
    expect(code).toMatch(/anmeldung\.versucht = true;/);
  });
});
