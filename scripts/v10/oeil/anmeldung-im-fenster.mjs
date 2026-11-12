// ============================================================
//  V10 · LA CONNEXION DANS LA FENÊTRE OÙ L'ON MESURE (n°379, Wortlaut
//  181 / Q19 branche b). Le coffre DPAPI de la v6, avec ses gardes mot
//  pour mot, mais rendu RÉUTILISABLE : une page, un geste, aucun
//  navigateur ouvert ni fermé ici.
//
//  POURQUOI CE MODULE EXISTE. Le coffre en ligne de commande
//  (sitzung-coffre.mjs) ouvre SA fenêtre, se connecte, puis la ferme :
//  la mesure qui suit se joue donc dans une AUTRE instance. Mesure du
//  28.08 : quatre lancements successifs du même profil ont donné
//  connecté / déconnecté / connecté / déconnecté sans qu'aucun geste ne
//  s'intercale — le `refresh_token` tourne entre instances, et une
//  mesure qui relance un navigateur par geste n'est pas reproductible.
//  Le tick n°378 s'en est sorti en RECOPIANT le coffre dans son script
//  de mesure. Deux copies d'un même secret finissent par diverger : il
//  n'y en a plus qu'une, et elle est ici.
//
//  LES GARDES, identiques à scripts/marathon/josan-secret-clipboard.ps1
//  (L209, campagne v6, jamais mis en défaut) :
//    · le secret ne quitte JAMAIS ce module vers un contexte, une
//      sortie, un fichier, un registre ou git ;
//    · le presse-papiers est vidé IMMÉDIATEMENT après chaque collage,
//      en plus de l'auto-clear du coffre lui-même ;
//    · rien de ce qui est rendu ou journalisé ne porte le secret.
// ============================================================
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { sitzungAmSchirm, schirmLesen, schirmDeutung, warten } from "../gemeinsam.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const COFFRE_SCRIPT = join(ici, "..", "..", "marathon", "josan-secret-clipboard.ps1");

// ============================================================
//  03.09.2026 (soir) — K-1715 §2 · « LE COFFRE EXISTE-T-IL ? » SE
//  DEMANDE SANS L'OUVRIR.
//
//  SCHIRM doit decider AVANT d'agir s'il peut se connecter dans la
//  fenetre ; sans cette question, il n'avait que deux facons de le
//  savoir — supposer (et rendre « connexion echouee » sur un poste ou
//  le coffre n'a jamais ete pose), ou APPELER le coffre pour voir (et
//  sortir un secret pour une simple question). On lit donc la seule
//  chose qui reponde : la PRESENCE du fichier d'identifiants, la ou le
//  script v6 la lit lui-meme (josan-secret-clipboard.ps1, parametre
//  -CredentialPath). Rien n'est ouvert, rien n'est desechiffre, rien
//  n'est rendu du contenu : `da`, le chemin, et un motif.
// ============================================================
export const COFFRE_DATEI = join(
  process.env.LOCALAPPDATA || join(homedir(), "AppData", "Local"),
  "JosanMarathon", "josan-login.credential.xml",
);

/** Le coffre DPAPI est-il pose sur ce poste ? PRESENCE seule — ce module
 *  ne lit JAMAIS le fichier ici, et ne rend jamais rien de son contenu. */
export function coffreVorhanden(datei = COFFRE_DATEI) {
  let da = false;
  try { da = existsSync(datei); } catch { da = false; }
  return {
    da, datei,
    grund: da
      ? `le coffre DPAPI est pose (${datei}) — son contenu n'est pas lu ici`
      : `aucun coffre DPAPI sur ce poste (${datei} absent) : scripts\\marathon\\setup-josan-credentials.ps1 le pose`,
  };
}

/** Pose le champ demandé au presse-papiers. N'imprime et ne rend JAMAIS
 *  le secret — seul JOSAN_CLIPBOARD_READY sort du process, le même
 *  contrat que le script v6. */
export function poseAuPressePapiers(champ) {
  // 03.09.2026 — l'appel n'avait AUCUNE borne : un powershell.exe qui
  // attend (coffre verrouille, prompt DPAPI) figeait la mesure pour
  // toujours, et le tick mourait sans rien rendre. 30 s, puis l'erreur.
  const out = execFileSync("powershell.exe", [
    "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", COFFRE_SCRIPT,
    "-Field", champ, "-AutoClearSeconds", "20",
  ], { encoding: "utf8", timeout: 30000, windowsHide: true });
  if (!/JOSAN_CLIPBOARD_READY/.test(out)) throw new Error("le coffre n'a pas repondu READY");
}

/** Second filet, en plus de l'auto-clear différé du coffre : on vide
 *  nous-mêmes dès que le collage est fait. */
export async function videPressePapiersMaintenant(page) {
  try { await page.evaluate(async () => { try { await navigator.clipboard.writeText(""); } catch { /* pas de droit */ } }); }
  catch { /* page en cours de navigation */ }
}

// 03.09.2026 — le vidage etait la DERNIERE ligne du chemin heureux :
// si le collage echouait (champ disparu, page en navigation), la
// fonction sortait par l'exception et le secret restait au
// presse-papiers jusqu'a l'auto-clear du coffre — 20 s pendant
// lesquelles n'importe quel Ctrl+V le recopiait. Ce qui se restaure
// se restaure dans un `finally`, jamais sur le chemin heureux.
// 03.09.2026 (K-1788) — LE COLLAGE NE SE RELISAIT PAS. Chrome lance en
// `headless: "new"` ne lit pas le presse-papiers de Windows : le Ctrl+V
// partait, ne collait RIEN, et personne ne le voyait. Le refus affirmait
// ensuite « les identifiants ont ete colles et soumis » — deux
// affirmations mesurees FAUSSES le meme soir (mail 0 signe, mot de passe
// 0 signe, checkValidity false, zero requete /auth/v1/token). C'est ce
// motif menteur qui a fait passer un defaut d'instrument pour un mauvais
// mot de passe pendant deux passes. On rend donc la LONGUEUR obtenue —
// jamais le contenu : le secret ne quitte pas ce module, ni par un
// retour, ni par un motif, ni par un journal.
export async function colleEtVide(page, selecteur, champ) {
  await page.focus(selecteur);
  poseAuPressePapiers(champ);
  try {
    await page.keyboard.down("Control");
    await page.keyboard.press("KeyV");
    await page.keyboard.up("Control");
  } finally {
    await videPressePapiersMaintenant(page);
  }
  // Le champ peut avoir disparu sous nous (page en navigation) : -1 dit
  // « pas de champ a relire », ce qui n'est pas « 0 signe colle ».
  let zeichen = -1;
  try {
    zeichen = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      return el ? String(el.value || "").length : -1;
    }, selecteur);
  } catch { /* la page a bouge : on laisse -1, on n'invente pas */ }
  return { zeichen };
}

/** LE JUGEMENT DU COLLAGE, pur — 03.09.2026 (K-1788). Il ne voit que
 *  deux LONGUEURS, jamais un contenu, et il decide s'il y a matiere a
 *  soumettre. Un champ vide est un defaut d'INSTRUMENT (fenetre
 *  headless, focus perdu, coffre muet), jamais un mauvais mot de passe :
 *  il se nomme AVANT que le clic ne fabrique une fausse piste. */
export function collageUrteil(collage) {
  const mail = Number(collage && collage.mail);
  const pw = Number(collage && collage.pw);
  if (!(mail > 0) || !(pw > 0)) {
    return {
      ok: false,
      grund: `RIEN N'A ETE COLLE : ${mail} signe(s) dans le champ e-mail et ${pw} dans le mot de passe`
        + " — le presse-papiers de Windows n'a pas atteint le champ (Chrome headless ne le lit pas)."
        + " Aucune soumission n'a ete tentee : ce n'est pas un refus d'identifiants.",
    };
  }
  return { ok: true, grund: `${mail} et ${pw} signes, relus dans les champs` };
}

// ============================================================
//  LE GESTE. Il ne demande JAMAIS son avis au stockage — c'est tout le
//  n°379 : le jeton du disque a dit « vivante » devant un formulaire de
//  connexion, et le coffre s'est tu. Ici, l'ordre est inverse :
//    1. attendre que l'écran soit POSÉ (l'app a fini de décider) ;
//    2. s'il travaille, il n'y a rien à faire ;
//    3. s'il montre le formulaire, COLLER et soumettre, quoi que porte
//       le disque ;
//    4. puis redemander à l'écran — jamais au stockage — si la session
//       est née.
//
//  Rend { lebt, zustand, geste, grund, sekunden }. `geste` vaut
//  "schon_offen" (rien fait), "angemeldet" (session née par le coffre)
//  ou "nichts" (l'écran ne demandait pas de connexion et n'en offrait
//  pas : un refus, avec son motif).
//  N'imprime rien. Ne ferme rien. Ne sème rien.
// ============================================================
export async function anmeldenImFenster(page, opts = {}) {
  const sekunden = opts.sekunden || 40;
  const nachSekunden = opts.nachSekunden || 45;
  const depart = Date.now();
  const seit = () => Math.round((Date.now() - depart) / 100) / 10;

  const avant = await sitzungAmSchirm(page, { sekunden, aufProfilwahl: opts.aufProfilwahl });
  if (avant.lebt) return { lebt: true, zustand: avant.zustand, geste: "schon_offen", grund: avant.grund, sekunden: seit() };
  if (avant.zustand !== "anmeldeformular") {
    return { lebt: false, zustand: avant.zustand, geste: "nichts", grund: avant.grund, sekunden: seit() };
  }

  // Le formulaire tient : il attend deux champs, on les lui donne. La
  // forme est vérifiée AVANT de déranger le coffre — un écran qui n'est
  // pas celui attendu ne mérite pas qu'on sorte un secret.
  const forme = await page.evaluate(() => ({
    mails: document.querySelectorAll("form input[type=email]").length,
    pws: document.querySelectorAll("form input[type=password]").length,
  }));
  if (forme.mails !== 1 || forme.pws !== 1) {
    return {
      lebt: false, zustand: "anmeldeformular", geste: "nichts", sekunden: seit(),
      grund: `le formulaire de connexion n'est pas celui attendu (mails=${forme.mails} pws=${forme.pws})`,
    };
  }

  let collage = { mail: -1, pw: -1 };
  try {
    const m = await colleEtVide(page, "form input[type=email]", "Username");
    const p = await colleEtVide(page, "form input[type=password]", "Password");
    collage = { mail: m.zeichen, pw: p.zeichen };
  } catch (e) {
    await videPressePapiersMaintenant(page);
    return {
      lebt: false, zustand: "anmeldeformular", geste: "nichts", sekunden: seit(), collage,
      grund: `le coffre n'a pas pu etre lu : ${(e && e.message) || e}`,
    };
  }

  // 03.09.2026 (K-1788) — ON NE SOUMET PAS UN FORMULAIRE VIDE, et
  // surtout on ne raconte pas qu'on l'a fait. Un champ a 0 signe est un
  // defaut d'INSTRUMENT (fenetre headless, focus perdu, coffre muet),
  // jamais un mauvais mot de passe : il se dit avec ses chiffres, ici,
  // avant que le clic ne fabrique une fausse piste.
  const urteil = collageUrteil(collage);
  if (!urteil.ok) {
    return {
      lebt: false, zustand: "anmeldeformular", geste: "nichts", sekunden: seit(), collage,
      grund: urteil.grund,
    };
  }

  // 03.09.2026 — le bouton est `disabled` pendant que la requete vole
  // (AuthGate : `disabled={busy}`, garde no-reentry du 02.09). Un
  // `.click()` sur un bouton desactive ne fait RIEN et ne leve rien :
  // l'instrument annoncait « soumis » puis attendait 45 s un ecran que
  // personne n'avait demande. On lit son etat, on ne le suppose pas.
  // On releve aussi le texte du formulaire AVANT : c'est le temoin qui
  // permettra de nommer un refus sans dependre d'une langue (l'ecran de
  // connexion passe toutes ses chaines par tt, six langues).
  // 14.10.2026 · URGENCE (le propriétaire, Wortlaut 550) — LA PORTE A DEUX MONDES.
  // L'onglet allumé LIE la session (AuthGate, lib/profil-laden.js « DEUX
  // PORTES, DEUX MONDES ») et « Mitarbeiter » l'est d'avance : un compte
  // Disposition laissé sur lui est refusé. Le coffre porte un compte
  // Disposition — « disposition » par défaut ; `opts.welt` choisit l'autre. Un build d'avant la règle n'a pas
  // de `data-welt` : on n'y clique rien, comme avant.
  const welt = opts.welt === "mitarbeiter" ? "mitarbeiter" : "disposition";
  await page.evaluate((w) => {
    const t = document.querySelector(`form button[data-welt="${w}"]`);
    if (t && t.getAttribute("aria-pressed") !== "true") t.click();
  }, welt);
  const avantTexte = await texteDuFormulaires(page);
  const clic = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return { da: false };
    if (b.disabled) return { da: true, deaktiviert: true };
    b.click();
    return { da: true, deaktiviert: false };
  });
  if (!clic.da) {
    return { lebt: false, zustand: "anmeldeformular", geste: "nichts", collage, grund: "aucun bouton de soumission trouve", sekunden: seit() };
  }
  if (clic.deaktiviert) {
    return {
      lebt: false, zustand: "anmeldeformular", geste: "nichts", sekunden: seit(), collage,
      grund: "le bouton « Anmelden » etait desactive (une connexion est deja en vol) : rien n'a ete soumis",
    };
  }

  // APRÈS le clic, on redemande à l'écran. Rien n'est laissé mûrir ici :
  // un formulaire qui reste ET qui s'est mis à parler est un refus, et
  // il se lit tout de suite, pour ne pas confondre « identifiants
  // refusés » avec « l'app n'a pas fini de décider ».
  const apres = await attendreNachAnmeldung(page, nachSekunden, opts.aufProfilwahl, avantTexte);
  if (apres.lebt) return { lebt: true, zustand: apres.zustand, geste: "angemeldet", grund: apres.grund, sekunden: seit(), collage };
  return {
    lebt: false, zustand: apres.zustand, geste: "nichts", sekunden: seit(), collage,
    grund: `les identifiants ont ete colles (${collage.mail} et ${collage.pw} signes, relus dans les champs) et soumis,`
      + ` aucune session n'est nee (${apres.grund})`,
  };
}

/** Les LIGNES rendues par les <form> de la page. Sert de TÉMOIN : une
 *  ligne qui n'y était pas avant la soumission est un message de l'app.
 *  Lignes, et non un bloc de texte : le libellé du bouton devient « … »
 *  pendant que la requête vole (`disabled={busy}`), et un bloc entier
 *  aurait donc « changé » une seconde après le clic, sans aucun refus. */
async function texteDuFormulaires(page) {
  try {
    return await page.evaluate(() => [...document.querySelectorAll("form")]
      .flatMap((f) => (f.innerText || "").split("\n"))
      .map((s) => s.trim()).filter(Boolean));
  } catch { return []; }
}

/** Après la soumission : on attend l'écran de travail, et on distingue le
 *  refus de l'attente.
 *
 *  03.09.2026 — trois défauts d'instrument corrigés ici :
 *   · le refus n'était pas lu du tout. Le commentaire promettait de
 *     reconnaître « Ungültige Anmeldedaten » : cette phrase n'existe
 *     nulle part dans src/. AuthGate rend QUATRE messages (02.09,
 *     agents) — « E-Mail oder Passwort falsch. », le câble, le
 *     rate-limit, le compte non activé — et les traduit par tt() en six
 *     langues. On ne cherche donc AUCUNE phrase : on compare le texte du
 *     formulaire à celui d'avant le clic, et ce qui a poussé EST le
 *     motif, dans la langue où l'app l'a dit.
 *   · `aufProfilwahl` était rappelé à CHAQUE tour tant que la porte du
 *     profil restait là : une porte qui ne s'ouvre pas se faisait
 *     cliquer quarante-cinq fois. Une seule traversée, comme
 *     `sitzungAmSchirm` (gemeinsam.mjs) le fait déjà.
 *   · `catch { continue; }` avalait la lecture : page fermée ou cible
 *     détachée, l'instrument tournait jusqu'au bout puis accusait
 *     l'écran d'être « resté sur unentschieden ». L'erreur est gardée et
 *     nommée ; une cible morte arrête tout de suite. */
async function attendreNachAnmeldung(page, sekunden, aufProfilwahl, avantTexte = []) {
  const depart = Date.now();
  let zustand = "unentschieden";
  let vue = null;
  let letzterFehler = null;
  let profilwahlDurchschritten = false;
  while (Date.now() - depart < sekunden * 1000) {
    await warten(1000);
    try { vue = await schirmLesen(page); letzterFehler = null; }
    catch (e) {
      letzterFehler = String((e && e.message) || e).slice(0, 160);
      // Une cible morte ne ressuscite pas : continuer serait mentir sur
      // ce qui a été mesuré.
      if (/Target closed|Session closed|detached|Protocol error/i.test(letzterFehler)) {
        return { lebt: false, zustand, grund: `l'ecran n'est plus lisible : ${letzterFehler}` };
      }
      continue;
    }
    zustand = schirmDeutung(vue);
    if (zustand === "angemeldet") return { lebt: true, zustand, grund: "la barre laterale est rendue apres le collage" };
    if (zustand === "profilwahl") {
      if (typeof aufProfilwahl === "function" && !profilwahlDurchschritten) {
        profilwahlDurchschritten = true;
        await aufProfilwahl(page);
        await warten(2500);
        continue;
      }
      return { lebt: true, zustand, grund: "l'ecran « Profil wählen » est rendu apres le collage : la session est nee" };
    }
    if (zustand === "kein_zugang") return { lebt: false, zustand, grund: "le compte est connecte mais SANS role" };
    if (zustand === "anmeldeformular" && avantTexte.length) {
      // Une ligne NEUVE et parlante (le « … » du bouton en vol est trop
      // court pour compter) : l'app vient de dire pourquoi elle refuse.
      const neu = (await texteDuFormulaires(page))
        .filter((l) => l.length >= 5 && !avantTexte.includes(l));
      if (neu.length) {
        return {
          lebt: false, zustand,
          grund: `le formulaire a repondu : « ${neu.join(" · ").slice(0, 200)} » `
            + "(identifiants refuses, compte non active, trop d'essais, ou serveur hors d'atteinte — l'app le dit dans sa langue)",
        };
      }
    }
  }
  const queue = letzterFehler ? ` (derniere lecture impossible : ${letzterFehler})` : "";
  return { lebt: false, zustand, grund: `l'ecran est reste sur « ${zustand} » ${sekunden} s apres la soumission${queue}` };
}
