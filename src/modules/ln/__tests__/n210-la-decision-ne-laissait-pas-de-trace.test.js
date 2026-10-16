// n°210 — LE JOURNAL PROMETTAIT UNE TRACE QUE PERSONNE NE LUI DONNAIT
//
// L ecran `VERLAUF — WER HAT WAS GETAN` annonce, dans son propre sous-titre :
//   « Jede Aktion des LN-Managements (Pruefung, Ablehnung, Neu-Zuordnung,
//     Loeschung). Einsehbar fuer Administrator, Geschaeftsfuehrung und
//     Teamleiter. »
//
// Le module LN tient parole : `managementRepository.js` appelle `logEreignis`
// avec `ln_akzeptiert` (l.117) et `ln_abgelehnt` (l.140). La table
// hebdomadaire du legacy, elle, ne le faisait pas : ses QUATRE decisions
// (`waErhalten`, `setStatus`, `pruefen`, `ablehnen`) changeaient le sort d un
// Nachweis — et notifiaient meme le salarie — sans laisser une seule ligne au
// journal.
//
// Famille (iii) — un declencheur manquant. Ni « une porte de trop » (aucune
// porte), ni « une valeur que personne ne lit » (la valeur n etait jamais
// ecrite) : le fait arrivait, la regle existait, `logEreignis` etait meme
// importe dans ce fichier et appele 19 fois pour d autres domaines, et rien
// ne l appelait ici.
//
// Mesure d origine, en production : refus joue a l ecran sur
// `P-TEST22-JAHRESWECHSEL` / `Mi 30.12.26`, ligne passee a
// `ABGELEHNT(P-TEST34 : …)`, salarie notifie — et le Verlauf toujours a (7),
// derniere entree 03:05:28, apres remontage complet du composant.
//
// Reference : le sous-titre de l ecran lui-meme, pas l implementation.

import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { verlaufMeta } from "../management.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

function sansCommentaires(rel) {
  return readFileSync(join(RACINE, rel), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/^[ \t]*\/\/.*$/gm, " ");
}

// PIEGE PAYE PAR CE BANC LUI-MEME : `App.jsx` contient DEUX `setStatus` (l un
// pour les Antraege) et DEUX `pruefen`. La premiere version mesurait le
// mauvais objet et accusait un code juste. On ancre donc la recherche sur
// `waErhalten`, qui n existe qu ici et ouvre le bloc de la table LN.
const ANCRE = "const waErhalten=";

/** Le corps d une fonction flechee `const nom=(...)=>{ … }` du legacy,
 *  delimite en comptant les accolades — pas a la distance en caracteres.
 *  Cherche a partir du bloc LN, jamais depuis le debut du fichier. */
function corpsDe(src, nom) {
  const base = src.indexOf(ANCRE);
  if (base < 0) return null;
  const i = src.indexOf(`const ${nom}=`, nom === "lnLog" ? 0 : base);
  if (i < 0) return null;
  const debut = src.indexOf("{", src.indexOf("=>", i));
  if (debut < 0) return null;
  let n = 0;
  for (let k = debut; k < src.length; k++) {
    if (src[k] === "{") n++;
    else if (src[k] === "}" && --n === 0) return src.slice(debut, k + 1);
  }
  return null;
}

const DECISIONS = ["waErhalten", "setStatus", "pruefen", "ablehnen"];

describe("n210 — UNIT : toute decision sur un LN laisse une ligne", () => {
  const src = sansCommentaires(join("legacy", "App.jsx"));

  it.each(DECISIONS)("`%s` journalise sa decision", (nom) => {
    const corps = corpsDe(src, nom);
    expect(corps, `${nom} introuvable`).toBeTruthy();
    expect(corps).toMatch(/\blnLog\(/);
  });

  it("le refus transporte SON MOTIF jusqu au journal, pas seulement au salarie", () => {
    const corps = corpsDe(src, "ablehnen");
    // Le 3e argument de lnLog est le `grund`. Un refus trace sans son motif
    // serait la meme faute que le n203, deplacee d un cran.
    expect(corps).toMatch(/lnLog\(r,\s*"ln_abgelehnt"\s*,\s*motiv\)/);
  });

  it("le journal recoit un `ref` qui designe LE jour, pas la semaine", () => {
    const src2 = sansCommentaires(join("legacy", "App.jsx"));
    const corps = corpsDe(src2, "lnLog");
    expect(corps).toMatch(/ref:\s*lnKey\(week\.tag,\s*r\.bi,\s*r\.d\)/);
  });

  it("la trace part dans le domaine QUE LA VUE LIT — sinon elle est ecrite pour personne", () => {
    // La premiere version de ce correctif ecrivait bien l evenement, en
    // `domaene:"app"` : `verlaufListe(domaene)` filtre sur
    // `e.domaene === domaene` et l ecran du LN demande "ln". La ligne
    // existait dans le KV et n apparaissait nulle part. Un declencheur qui
    // depose hors de portee ne repare rien.
    const corps = corpsDe(src, "lnLog");
    expect(corps).toMatch(/domaene:\s*"ln"/);
  });

  it("une panne du journal ne fait pas echouer la decision", () => {
    // Une trace best-effort qui REMONTE son erreur casserait le refus lui-meme.
    // Elle doit etre attrapee — et dite en console, jamais avalee en silence.
    const corps = corpsDe(src, "lnLog");
    expect(corps).toMatch(/catch/);
    expect(corps).toMatch(/console\.warn/);
  });
});

describe("n210 — KETTE : le vocabulaire du legacy est celui que le Verlauf sait lire", () => {
  // Sens 1 — AVAL : chaque `aktion` emise par la table hebdomadaire doit avoir
  // son libelle dans le module LN. Une action inconnue s afficherait sous son
  // identifiant brut (`verlaufMeta` retombe sur `aktion`), et le journal
  // deviendrait illisible pour l Administrateur a qui il est destine.
  // 16.10.2026 · BUGS-947 — TEMOIN RETOURNE, ET CE QU IL GARDE.
  //
  //  La table hebdomadaire emet desormais une QUATRIEME action : L01 a donne
  //  une trace a la suppression d un Nachweis (`legacy/App.jsx`, le chemin
  //  `if(!st)` qui effacait `lnState` SANS une ligne de Verlauf). La liste a
  //  trois etait donc perimee, pas fausse : l action elle-meme n est pas neuve
  //  — elle vit au vocabulaire partage depuis avant la campagne
  //  (`verlauf/aktionen.js:585`, « Leistungsnachweis entfernt ») et dans la
  //  table du module avec son icone et sa couleur (`ln/management.js:983`) ;
  //  son libelle est traduit dans les cinq langues (`i18n.auto.js`). Rien n a
  //  donc ete AJOUTE a un vocabulaire : c est le temoin qui rattrape une
  //  reparation voisine.
  //
  //  CE QUE LA NOUVELLE FORME GARDE — et elle en garde PLUS qu avant :
  //   · l exigence AVAL est inchangee : chaque action de cette liste doit avoir
  //     un libelle lisible ET une icone, et `ln_entfernt` y entre donc aussi
  //     (le `it.each` ci-dessous le mesure maintenant, soit un test de plus) ;
  //   · l exigence AMONT est inchangee : tout ce que le legacy emet doit etre
  //     DANS cette liste — une action inventee echoue toujours ;
  //   · la contre-preuve reste (`ln_zzz_inexistant` retombe sur son id) ;
  //   · le plancher `>= 4` reste un PLANCHER et n est pas releve au nombre
  //     d appels du jour : il mesure « le legacy journalise ses decisions »,
  //     pas « il en a exactement cinq », et un compte exact rougirait a la
  //     prochaine decision tracee sans rien prouver de plus.
  const EMISES = ["ln_akzeptiert", "ln_abgelehnt", "ln_erhalten", "ln_entfernt"];

  it.each(EMISES)("`%s` a un libelle lisible dans le Verlauf", (aktion) => {
    const meta = verlaufMeta(aktion);
    expect(meta.label).toBeTruthy();
    expect(meta.label).not.toBe(aktion);
    expect(meta.ic).toBeTruthy();
  });

  it("une action inventee retomberait sur son identifiant — d ou l exigence ci-dessus", () => {
    expect(verlaufMeta("ln_zzz_inexistant").label).toBe("ln_zzz_inexistant");
  });

  // Sens 2 — AMONT : le legacy n emet QUE des actions du vocabulaire commun.
  it("la table hebdomadaire n invente aucune action hors du vocabulaire du module", () => {
    const src = sansCommentaires(join("legacy", "App.jsx"));
    const corps = DECISIONS.map((n) => corpsDe(src, n)).join("\n");
    const emises = [...corps.matchAll(/lnLog\(r,\s*"([a-z_]+)"/g)].map((m) => m[1]);

    expect(emises.length).toBeGreaterThanOrEqual(4);
    for (const a of emises) {
      expect(EMISES, `${a} n est pas du vocabulaire commun`).toContain(a);
      expect(verlaufMeta(a).label).not.toBe(a);
    }
  });

  it("le module LN, dont on a copie la convention, journalise toujours ses deux decisions", () => {
    const src = sansCommentaires(join("modules", "ln", "managementRepository.js"));
    expect(src).toMatch(/aktion:\s*"ln_akzeptiert"/);
    expect(src).toMatch(/aktion:\s*"ln_abgelehnt"/);
  });

  it("le domaine choisi par le legacy est celui que le module injecte", () => {
    // Sens 2 bis — le legacy appelle la lib BRUTE, le module l enveloppe.
    // Les deux doivent atterrir dans le meme domaine, sinon l ecran du LN ne
    // montre que la moitie des decisions prises sur les memes Nachweise.
    const mod = sansCommentaires(join("modules", "ln", "managementRepository.js"));
    const enveloppe = mod.match(/logEreignisLib\(\{\s*domaene:\s*"([a-z]+)"/);
    expect(enveloppe, "l enveloppe du module a change de forme").toBeTruthy();

    const leg = sansCommentaires(join("legacy", "App.jsx"));
    const corps = corpsDe(leg, "lnLog");
    expect(corps).toMatch(new RegExp(`domaene:\\s*"${enveloppe[1]}"`));
  });
});
