// ============================================================
//  V10 · LA RONDE — les trois couloirs paralleles, 24h/24, zero token
//  (KONZEPT-MOTEUR, fige le 27.08 : « les test doivent se faire 24h/24
//  ne doivent jamais s aretter »).
//
//  UN processus, CINQ boucles entrelacees (A, B, C, D et la Porte) :
//   Couloir A : les sondes SCHIRM sur la PRODUCTION, toutes les 10 min.
//   Couloir B : l'Oeil et le volet mobile, a CHAQUE BUILD NEUF.
//   Couloir C : le calcul pur (balayages, couverture, docket du Juge,
//               Vigile et Confronteur quand un instantane existe),
//               toutes les 30 min.
//   Couloir D (l'ecluse) : toutes les 5 min, si la voie est libre, le
//               Greffier ingere les boites de sortie et rafraichit le
//               digest — SEUL ecrivain des registres.
//  La Porte rejoue le patrimoine toutes les 2 heures (decision 2 de
//  le propriétaire) ; elle prend elle-meme la fenetre de mesure, et chaque
//  couloir la respecte avant de lancer un outil qui lit le build ou la
//  production.
//
//  La ronde MESURE et CONSTATE ; elle ne corrige rien, ne decide rien,
//  ne deploie rien. Le fichier STOP (USERPROFILE JosanV10) la couche
//  proprement ; la tache planifiee la releve. Chaque tour est
//  journalise : un moteur qui ne dit pas ce qu'il fait n'est pas un
//  moteur, c'est un fantome.
//
//  03.09 (nuit) — CE QUE LA CAMPAGNE DES AGENTS CHANGE ICI. 32 agents de
//  mesure ont depose 245 defauts (112 graves : 73 CONFIRMES par refutateur,
//  39 refutes ; 133 moyens/bas), registre K-1452..K-1524 ; dossier des 59
//  regles K-1525 clos par K-1542, toutes recommandations retenues. Puis 45
//  agents de reparation : 194 reparees, 37 REFUSEES (scenario sans
//  producteur — la preuve devient un test SAIN), 32 renvoyees. Puis 42
//  agents, un par banc : 146 preuves de plus reparees, 39 rendues SAINES,
//  13 laissees debout, 31 questions posees a le propriétaire. Au registre, 69 des 73
//  clefs de campagne sont FERMEES ; QUATRE restent ouvertes — K-1462, K-1463
//  (Verlauf absent : cloture/reouverture d'un mois de paie, notation), K-1468,
//  K-1469 (Urlaub corrige sans humain ni trace, ecran qui promet avant de
//  savoir). Sources : docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md,
//  AGENTEN-REPARATION-2026-09-02.md, AGENTEN-98-PREUVES-2026-09-03.md,
//  AGENTEN-V10-NACHT-2026-09-03.md. Quatre consequences pour la ronde :
//   · un defaut d'agent se prouve par `it.fails(...)` — le banc PASSE tant
//     que le defaut vit et se RETOURNE en `it(...)` a la reparation. Les
//     « expected fail » d'une suite NE SONT PAS des rouges. La ronde ne lit
//     aucun bilan vitest (c'est la Porte qui le fait, porte.mjs/vitestBilanz)
//     et elle ne doit jamais se mettre a en lire un sans compter ces
//     passes-la comme des passes ;
//   · LA SUITE A CHANGE DE TAILLE ET DE FORME (mesure du 03.09 au matin,
//     apres la vague des 42 et les quinze agents d'implementation) : 790
//     fichiers, ~10 975 tests verts, et seulement SEPT « expected fail » —
//     c'etaient 98 cette nuit, 469 le 02.09. La duree n'a plus une valeur
//     mais deux : 2 a 3 minutes machine libre, 6 a 10 minutes sous charge.
//     Tout filet pose au-dessus de la Porte se tare sur le PIRE des deux,
//     jamais sur le meilleur — c'est sous charge que la ronde tourne (voir
//     PORTE_FILET_MIN plus bas) ;
//   · LA BASE A BOUGE QUATRE FOIS (03.09, 04h puis 09h) : la garde des
//     migrations (couloir C) est VERTE a 57 migrations — 54 le 02.09 au soir.
//     Les quatre neuves sont APPLIQUEES en production :
//     20260903031700_rolle_aus_drole_drei_profile (les trois profils perdus —
//     unterkunft, fahrgemeinschaft, projektmanager — obtiennent leur claim
//     user_role), 20260903090000 (Q13 : leurs permissions miroir),
//     20260903091000 (Q15 : permission lohnsatz.select, les taux nominatifs
//     aux trois roles d'hier, les euros du suivi a l'Einsatzleitung) et
//     20260903092000 (kosten_zuordnung_manuell accepte le texte). Empreinte
//     des droits, re-posee au meme moment : e1334423811b. Un ecart n'est pas
//     une panne de l'outil, c'est un constat, et il se depose comme tel ;
//   · CE QUI N'EST PAS UN ROUGE (03.09, matin) — LA CLASSIFICATION AVANT
//     L'ACCUSATION. Les TRENTE ET UNE regles ne sont plus en attente : le propriétaire
//     a repondu en bloc (« toutes ont comme reponse ta recommandation ») et
//     quinze agents les ont POSEES ce matin (ENTSCHEIDUNGEN-31-2026-09-03.md).
//     Consequence exacte pour la ronde : une sonde mesure desormais la regle
//     NOUVELLE, jamais l'ancienne — les trois profils rendus par la 54e
//     migration ONT leurs permissions depuis la 55e (Q13), et une sonde restee
//     sur l'etat d'hier fait naitre ici un constat rouge sur une app SAINE.
//     Ce qui reste legitimement ouvert et n'est pas un defaut a mesurer : les
//     QUATRE clefs de campagne ci-dessus, et les points « offen » nommes par
//     les agents d'implementation (ENTSCHEIDUNGEN-31, section du bas). Or le
//     couloir A depose au registre TOUT verdict de sonde qui n'est ni VERT ni
//     UEBERSPRUNGEN, et schirm.mjs n'en connait pas d'autre (rapport.verdict
//     ne vaut que VERT ou ROUGE, la ligne d'une sonde y ajoute
//     UEBERSPRUNGEN) : le tri « en attente de decision » ne peut donc se faire
//     que CHEZ LA SONDE, en amont, jamais ici — et une clef ouverte a tort
//     coute un tick de jugement par nuit ;
//   · UNE CLEF FERMEE NE SE ROUVRE QUE SUR UN FAIT NEUF. Le registre refuse le
//     re-constat d'une clef OUVERTE (« Deja au registre, ouvert ») et ACCEPTE
//     celui d'une clef close : rouvrir est donc un geste libre, et c'est la
//     ronde qui doit se l'interdire sans preuve. Sa preuve est `gemessen` —
//     un rapport de CE tour (`joue_le` posterieur au lancement). Sans lui, ni
//     constat ni cloture : on ne rouvre pas une clef fermee cette nuit sur un
//     rapport de dix minutes d'age, et on ne ferme pas non plus sur un vert
//     perime. Apres une nuit ou 69 des 73 clefs de campagne se sont fermees,
//     c'est cette garde-la qui les tient fermees.
// ============================================================

import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { lege, einlesen, schliesse, schliesseAlle } from "./ausgang.mjs";
import { pruefe, nimm, gib } from "./schleuse.mjs";
import { buildKennungAusIndex, RONDE_A_TAKT_MIN, RONDE_C_TAKT_MIN, PORTE_TAKT_MIN, SCHLEUSE_MESS_MAX_MIN, schirmPlafondMin } from "./logik.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const MAISON = join(homedir(), "JosanV10");
const STOP = join(MAISON, "STOP");
const JOURNAL = join(MAISON, "ronde.log");
const HERZSCHLAG = join(MAISON, "ronde.herzschlag");
mkdirSync(MAISON, { recursive: true });

const log = (was) => {
  const zeile = `${new Date().toISOString().slice(0, 19)} ${was}`;
  console.log(zeile);
  try { appendFileSync(JOURNAL, zeile + "\n", "utf8"); } catch { /* journal best effort */ }
};

const stopGesetzt = () => existsSync(STOP);

// LE PARALLELISME ETAIT EN TROMPE-L'OEIL (mesure du 28.08). Promise.all
// lance bien les quatre couloirs ensemble, mais `spawnSync` BLOQUE la
// boucle d'evenements de Node, qui est mono-thread : des qu'un couloir
// lancait un outil — SCHIRM ~60 s, l'Oeil ~30 s — les trois autres
// etaient FIGES. Le journal le montrait : les couloirs ne se
// chevauchaient jamais. Ils etaient serialises depuis le premier jour,
// sous un mot qui promettait le contraire — la famille du n368.
// `spawn` asynchrone rend au concept ce que le code lui devait.
// `umgebung` : ce que le couloir veut dire a l'outil sans passer par la
// ligne de commande — aujourd'hui le NOM DU RAPPORT que l'outil doit
// ecrire, pour qu'aucun couloir n'ecrase la preuve d'un autre (K-0087).
function werkzeug(nom, args, timeoutMin = 20, umgebung = null) {
  return new Promise((fertig) => {
    const p = spawn("node", args, { cwd: repo, shell: false, env: umgebung ? { ...process.env, ...umgebung } : process.env });
    let aus = "", tot = false;
    // 03.09 : ABATTRE LE PERE NE SUFFISAIT PAS. `p.kill()` termine le node
    // de l'outil ; sous Windows le Chrome que SCHIRM ou l'Oeil avait lance
    // lui SURVIT — il garde le verrou CHROME (25 min, logik.mjs) et ecrit
    // encore pendant que la mesure suivante croit mesurer seule. Meme lecon
    // que waisenFaellen de porte.mjs (02.09 soir) : on abat l'arbre, et le
    // geste rate se DIT au lieu d'etre avale par un catch muet.
    const uhr = setTimeout(() => {
      tot = true;
      try { p.kill(); } catch (e) { log(`${nom}: abattage impossible — ${e.message}`); }
      if (process.platform === "win32" && p.pid) {
        try { spawn("taskkill", ["/PID", String(p.pid), "/T", "/F"], { stdio: "ignore", shell: false }).unref(); }
        catch (e) { log(`${nom}: descendance non abattue — ${e.message}`); }
      }
    }, timeoutMin * 60000);
    const sammle = (d) => { aus += d; if (aus.length > 65536) aus = aus.slice(-65536); };
    p.stdout.on("data", sammle);
    p.stderr.on("data", sammle);
    p.on("error", (e) => { clearTimeout(uhr); fertig({ ok: false, code: -1, ausgabe: String(e).slice(-4000) }); });
    p.on("close", (code) => {
      clearTimeout(uhr);
      fertig({ ok: code === 0 && !tot, code, ausgabe: aus.slice(-4000) + (tot ? `\n[abattu : ${timeoutMin} min]` : "") });
    });
  });
}

const liesJson = (p) => { try { return JSON.parse(readFileSync(join(repo, p), "utf8")); } catch { return null; } };

/** Attendre la fenetre de mesure : si la Porte build ou deploie, le
 *  couloir patiente au lieu de mesurer un sol qui bouge.
 *
 *  03.09 : L'ATTENTE ETAIT MUETTE ET SANS BORNE. Un `for (;;)` qui ne disait
 *  rien : quand MESS restait pris, le couloir dormait sans une ligne au
 *  journal — le fantome que l'en-tete interdit. Elle se NOMME toutes les
 *  deux minutes (avec le porteur et son age) et elle rend la main au bout
 *  d'un plafond : le tour est saute, avec son motif, et le couloir revient
 *  au tic suivant plutot que de rester couche pour de bon. Le plafond est
 *  volontairement plus large que SCHLEUSE_MESS_MAX_MIN : c'est le verdict
 *  de l'ecluse qui reprend un verrou orphelin, pas cette attente.
 *
 *  03.09 (adaptation) : IL ETAIT DEVENU PLUS COURT QUE CE QU'IL PROTEGE.
 *  Le nombre en dur valait 25 et son commentaire citait « SCHLEUSE_MESS_MAX_MIN
 *  (15) » — vrai le 02.09. Depuis, le plafond de la fenetre couvre la course
 *  entiere de la Porte (45 min, logik.mjs : P2 a 20 min + build/deploy +
 *  P5/P7) : la phrase disait donc le contraire de ce que faisait le code, et
 *  les couloirs A et B sautaient leur tour a 25 min sous une Porte encore
 *  parfaitement VIVANTE, vingt minutes avant que l'ecluse n'ait le droit de
 *  la declarer orpheline. Le plafond se DERIVE maintenant du seul chiffre qui
 *  commande (+5 min, la meme marge que standardWartenMs de schleuse.mjs), et
 *  il ne peut plus deriver quand la suite rallonge encore. */
const MESS_WARTE_MAX_MIN = SCHLEUSE_MESS_MAX_MIN + 5;
// 03.09.2026 — LE QUOTA DE SORTIE (voir RONDE_A_TAKT_MIN dans logik.mjs). Le
// couloir A dort trois heures entre deux tours ; un build neuf, vu par le
// couloir B, le reveille avant l'heure : c'est le seul moment ou la production
// a change et merite d'etre remesuree. Le sommeil se prend par tranches d'une
// minute pour lire le drapeau — et STOP — sans attendre la fin du battement.
let buildSeitLetzterMessung = false;
async function schlafenBisBuild(ms) {
  const bis = Date.now() + ms;
  while (Date.now() < bis) {
    if (stopGesetzt() || buildSeitLetzterMessung) return;
    await schlafen(Math.min(60000, bis - Date.now()));
  }
}
async function messfensterFrei() {
  const bis = Date.now() + MESS_WARTE_MAX_MIN * 60000;
  let gesagt = 0;
  for (; ;) {
    if (stopGesetzt()) return false;
    const v = pruefe("MESS");
    if (v.frei) return true;
    if (Date.now() > bis) {
      log(`MESS: tenue par ${v.wer || "?"} depuis ${v.alterMin ?? "?"} min — tour saute apres ${MESS_WARTE_MAX_MIN} min d'attente`);
      return false;
    }
    if (Date.now() - gesagt > 120000) {
      gesagt = Date.now();
      log(`MESS: fenetre occupee par ${v.wer || "?"} (${v.alterMin ?? "?"} min) — le couloir attend`);
    }
    await new Promise((r) => setTimeout(r, 10000));
  }
}

// ---------- Couloir A : les sondes de production ----------
// K-0087 (29.08) — LE COULOIR A SON RAPPORT A LUI. Il tourne toutes les
// 10 minutes ; tant qu'il ecrivait dans SCHIRM-LETZTER-LAUF.json, sa
// course suivante effacait le P7 de la Porte, et la Porte relisait la
// sienne. Le 28.08, un P7 ROUGE de 10:17 a disparu sous la ronde de
// 11:00 : le detail de la sonde qui avait rougi est perdu pour de bon.
// Un verdict qu'on ne peut plus relire n'est pas une preuve.
const SCHIRM_RONDE_A = "SCHIRM-RONDE-A.json";
// DECISION DE LE PROPRIÉTAIRE (02.09) : LA RONDE JOUE AUSSI LES SONDES AUTHENTIFIEES.
// Le couloir A tournait sans --profil : les sondes « sitzung » (lohn-*,
// chrome-handy-daumen) ne pouvaient etre mesurees qu'au P7 d'un deploiement,
// et cinq d'entre elles restaient rouges depuis le 29.08 sans que personne
// ne les rejoue. Comme la Porte au P7, la ronde prend le profil MAITRE
// (celui que le propriétaire connecte a la main) — la fenetre MESS garantit qu'elle
// ne le partage jamais avec une Porte en cours ; les mesureurs, eux, ont
// leurs couloirs (copies). Sans maitre connecte, on joue le public seulement,
// et on le dit.
const PROFIL_MAITRE = join(homedir(), "JosanV10", "profil");
// 03.09.2026 — LA COLLISION DE TEMPS. On donnait a SCHIRM un plafond de
// 20 min : EXACTEMENT ce que SCHIRM attend l'ecluse CHROME avant de renoncer
// (schirm.mjs). Un SCHIRM qui obtenait l'ecluse a la 19e minute etait donc
// abattu par SIGTERM a la seconde ou sa premiere sonde commencait — et abattu
// avant d'avoir pu ecrire son rapport rouge, si bien que le couloir ne lisait
// plus qu'un « rapport absent ou illisible » la ou la verite etait « l'ecluse
// etait tenue ». Deux nombres egaux par coincidence, dans deux fichiers.
// Le plafond se DERIVE maintenant (schirmPlafondMin, logik.mjs : attente de
// l'ecluse + une minute par sonde + reserve) et le compte des sondes se MESURE
// sur proben/ : une sonde de plus rallonge le plafond toute seule. Le compte
// se prend UNE fois, au chargement — un readdir par tour ne dirait rien de
// plus, et un dossier devenu illisible en pleine ronde ne doit pas raccourcir
// le plafond en silence (schirmPlafondMin retombe alors sur les 34 du 03.09).
const PROBEN_DIR = join(repo, "scripts", "v10", "schirm", "proben");
let sondenZahl = 0;
try { sondenZahl = readdirSync(PROBEN_DIR).filter((f) => f.endsWith(".schirm.mjs")).length; }
catch (e) { log(`A: proben/ illisible (${e.code || e.message}) — plafond SCHIRM calcule sur le compte de repli`); }
const SCHIRM_PLAFOND_MIN = schirmPlafondMin(sondenZahl);
let ohneProfilGesagt = false;
async function couloirA() {
  while (!stopGesetzt()) {
    if (await messfensterFrei()) {
      const args = ["scripts/v10/schirm/schirm.mjs", "--produktion"];
      if (existsSync(PROFIL_MAITRE)) args.push("--profil", PROFIL_MAITRE);
      else if (!ohneProfilGesagt) { ohneProfilGesagt = true; log("A: pas de profil maitre (" + PROFIL_MAITRE + ") — sondes publiques seulement, jusqu'a fenetre-anmeldung"); }
      const beginn = Date.now();
      const r = await werkzeug("schirm", args, SCHIRM_PLAFOND_MIN, { JOSAN_V10_SCHIRM_RAPPORT: SCHIRM_RONDE_A });
      const rapport = liesJson(`docs/AUTOPILOT/V10/${SCHIRM_RONDE_A}`);
      // 03.09 : LA RONDE LISAIT LE RAPPORT SANS EN DATER LA MESURE. Si SCHIRM
      // meurt avant d'ecrire (abattu au plafond, Chrome introuvable, verrou
      // CHROME tenu, profil verrouille), `liesJson` rend celui du TOUR
      // PRECEDENT — et la ronde FERMAIT des clefs au vu d'un « VERT » vieux
      // de dix minutes. Une cloture est une mesure : elle exige une mesure de
      // CE tour. Le rapport porte `joue_le`, pose au demarrage de SCHIRM
      // (schirm.mjs) ; s'il est anterieur au lancement, il n'a pas ete ecrit
      // par nous, on ne lit rien et on le DIT — l'aveuglement se depose.
      const gemessen = Boolean(rapport) && Date.parse(rapport.joue_le || "") >= beginn;
      if (!gemessen) {
        log(`A: rapport ${SCHIRM_RONDE_A} ${rapport ? `plus vieux que ce tour (joue_le ${rapport.joue_le})` : "absent ou illisible"}`
          + ` — aucun constat, aucune cloture (schirm exit ${r.code})`);
        try {
          lege("A", {
            schluessel: "schirm|sans-rapport",
            was: "le couloir A n'a pas de mesure de ce tour : SCHIRM ne rend pas de rapport frais",
            fehl: [`exit ${r.code}`, r.ausgabe.slice(-600)],
          });
        } catch (e) { log(`A: depot impossible — ${e.message}`); }
      } else {
        try {
          if (schliesse("A", { schluessel: "schirm|sans-rapport", was: `SCHIRM rend a nouveau un rapport frais (${rapport.joue_le}) — la clef ouverte sur l'aveuglement se ferme sur cette mesure` }))
            log("A: rapport frais retrouve — clef fermee");
        } catch (e) { log(`A: cloture impossible — ${e.message}`); }
      }
      let rouges = 0;
      for (const s of (gemessen && rapport.sondes) || []) {
        if (s.verdict === "VERT") {
          // 02.09 : CE QUI S'OUVRE AU ROUGE SE FERME AU VERT (voir ausgang.mjs).
          try {
            if (schliesse("A", { schluessel: `schirm|${s.nom}`, was: `la sonde ${s.nom} est VERTE en production au rejeu de la ronde (${(rapport && rapport.joue_le) || new Date().toISOString()}) — la clef ouverte au rouge se ferme sur cette mesure` }))
              log(`A: ${s.nom} verte — clef fermee`);
          } catch (e) { log(`A: cloture impossible — ${e.message}`); }
          continue;
        }
        if (s.verdict === "UEBERSPRUNGEN") continue;
        // ============================================================
        //  04.09.2026 · K-1928 — UNE SONDE QUI N'A RIEN VU N'ACCUSE PAS
        //  L'APP. Le troisieme etat (schirm.mjs, `o.ohneMessung`) arrive
        //  jusqu'ici : la sonde a JOUE, mais une de ses assertions n'a
        //  trouve AUCUN objet a mesurer. Elle ne ferme donc pas sa clef
        //  (ce n'est pas un vert) — et elle ne doit pas non plus deposer
        //  « la sonde X est ROUGE en production », qui enverrait le
        //  prochain correcteur chercher un defaut d'ecran qui n'a jamais
        //  ete mesure. Le constat se depose sous son vrai nom, avec les
        //  phrases SANS MESURE en cause, et le lecteur sait quoi reparer :
        //  l'instrument, pas l'app.
        // ============================================================
        if (s.verdict === "OHNE MESSUNG") {
          const pourquoi = (s.assertions || []).filter((a) => a.ohne_messung).map((a) => a.phrase).slice(0, 5);
          try {
            lege("A", {
              schluessel: `schirm|${s.nom}|ohne-messung`,
              was: `la sonde ${s.nom} a JOUE mais n'a trouve AUCUN objet a mesurer sur au moins une de ses`
                + " assertions : ce n'est NI un vert NI un defaut de l'app, c'est un defaut d'INSTRUMENT"
                + " (K-1928). La clef d'ecran de cette sonde ne se ferme pas sur ce lauf.",
              origine: s.origine || "",
              fehl: pourquoi.length ? pourquoi : ["aucune phrase SANS MESURE au rapport — le cadre a bascule la sonde sans dire pourquoi"],
            });
          } catch (e) { log(`A: depot impossible — ${e.message}`); }
          log(`A: ${s.nom} SANS MESURE — clef d'ecran NON fermee, constat d'instrument depose`);
          continue;
        }
        rouges += 1;
        // n°381 (28.08) — UN CONSTAT DOIT SAVOIR DIRE POURQUOI IL EST
        // ROUGE. `fehl` ne se recopiait que des ASSERTIONS ratees. Or une
        // sonde rougit aussi par la CONSOLE (n°365) : elle deposait alors
        // un constat parfaitement muet sur sa propre cause, et le moteur
        // recevait « la sonde X est ROUGE », fehl: [] — inexploitable.
        // C'est exactement K-0042. Les trois causes possibles entrent donc
        // toutes les trois dans le constat, et le constat ne peut plus
        // naitre vide.
        const fehl = [
          ...(s.assertions || []).filter((a) => !a.ok).map((a) => a.phrase),
          ...(s.console_ueberzaehlig || []).map((u) => `refus declare AU-DELA du plafond (${u.plafond}) : ${u.zeile}`),
          ...(s.console_erreurs || []).map((z) => `erreur console jamais declaree : ${z}`),
        ].slice(0, 5);
        if (!fehl.length) fehl.push(`verdict ROUGE sans cause nommee au rapport de SCHIRM `
          + `— sonde ${s.nom}, ${(s.assertions || []).length} assertion(s) toutes vertes, `
          + `console: ${(s.console_erreurs || []).length} erreur(s), `
          + `${(s.console_absorbiert || []).length} refus absorbe(s)`);
        try {
          lege("A", {
            schluessel: `schirm|${s.nom}`,
            was: `la sonde ${s.nom} est ${s.verdict} en production`,
            origine: s.origine || "",
            fehl,
          });
        } catch (e) { log(`A: depot impossible — ${e.message}`); }
      }
      log(`A: sondes production ${gemessen ? (r.ok ? "vertes" : "ROUGES") : "NON MESUREES"} (${rouges} constat(s) depose(s))`);
    } else if (!stopGesetzt()) log("A: tour saute — la fenetre de mesure n'a pas ete rendue");
    await schlafenBisBuild(RONDE_A_TAKT_MIN * 60000);
    if (buildSeitLetzterMessung) log("A: build neuf — le couloir se leve avant l'heure");
    buildSeitLetzterMessung = false;
  }
}

// ---------- Couloir B : l'Oeil a chaque build neuf ----------
let dernierBuild = null;
async function couloirB() {
  while (!stopGesetzt()) {
    const index = join(repo, "dist", "index.html");
    const kennung = existsSync(index) ? buildKennungAusIndex(readFileSync(index, "utf8")) : null;
    if (kennung && kennung !== dernierBuild && await messfensterFrei()) {
      log(`B: build neuf (${kennung}) — l'Oeil regarde`);
      const oeil = await werkzeug("oeil", ["scripts/v10/oeil/oeil.mjs", "--serveur"], 10);
      const mobil = await werkzeug("mobil", ["scripts/v10/oeil/mobil.mjs"], 10);
      dernierBuild = kennung;
      buildSeitLetzterMessung = true;   // 03.09 : reveille le couloir A (quota de sortie)
      const rapport = liesJson("docs/AUTOPILOT/V10/OEIL-LETZTER-LAUF.json");
      for (const c of (rapport && rapport.cellules) || []) {
        const v = c.verdicts || {};
        const rouges = Object.entries(v).filter(([k, ok]) => /^L\d$/.test(k) && ok === false).map(([k]) => k);
        if (c.pixels === "ECART") rouges.push("pixels");
        // n426 (K-0085) — une cellule NON GELEE n'a pas mesure l'ecran :
        // elle a photographie le poster de la video de fond. Trois
        // konstats du 28.08 sont nes de ce silence. Elle se NOMME au
        // journal, elle ne se depose plus au registre.
        if (c.pixels === "GEL_IMPOSSIBLE") log(`B: ${c.cle} NON GELEE (poster photographie) — non mesuree, aucun konstat depose`);
        for (const loi of rouges) {
          try {
            lege("B", { schluessel: `oeil|${c.cle}|${loi}`, was: `l'Oeil voit ${loi} rouge sur ${c.cle} (build ${kennung})` });
          } catch (e) { log(`B: depot impossible — ${e.message}`); }
        }
      }
      log(`B: Oeil ${oeil.ok ? "vert" : "ROUGE"} · mobile ${mobil.ok ? "vert" : "ROUGE"}`);
    } else if (kennung && kennung !== dernierBuild && !stopGesetzt()) {
      // 03.09 : le build neuf reste NON VU tant que la fenetre est prise —
      // `dernierBuild` ne bouge pas, l'Oeil le regardera au tic suivant.
      log(`B: build neuf (${kennung}) en attente — la fenetre de mesure n'a pas ete rendue`);
    }
    await schlafen(60000);
  }
}

// ---------- Couloir C : le calcul pur ----------
async function couloirC() {
  while (!stopGesetzt()) {
    const schnapp = join(MAISON, "schnappschuss.json");
    const outils = [
      ["balayage (i)", ["scripts/v10/balayage/familie-i.mjs"]],
      ["balayage (ii)", ["scripts/v10/balayage/familie-ii.mjs"]],
      ["balayage (iii)", ["scripts/v10/balayage/familie-iii.mjs"]],
      // Wortlaut 184, etage 1 : la derive des migrations surveillee en
      // continu — liste depot<->base et empreinte des droits effectifs
      // (GRANTs, RLS, policies, fonctions). Rouge = constat depose,
      // dedup par le Greffier (§39) ; la lecon n371 en mecanisme,
      // plus jamais neuf jours d'angle mort sur un reglage change.
      ["garde-migrations", ["scripts/v10/balayage/migrations-wache.mjs"]],
      ["couverture", ["scripts/v10/loi/wortlaut-abdeckung.mjs"]],
      ["docket", ["scripts/v10/richter/richter.mjs"]],
    ];
    if (existsSync(schnapp)) {
      outils.push(["vigile", ["scripts/v10/vigile/vigile.mjs", "--schnappschuss", schnapp]]);
      outils.push(["confronteur", ["scripts/v10/confronteur/confronteur.mjs", "--schnappschuss", schnapp]]);
    } else {
      log("C: pas d'instantane (schnappschuss.json) — Vigile et Confronteur sautes, avec motif");
    }
    // 03.09 (adaptation) : LE DOCKET SE JOUAIT DEUX FOIS PAR TOUR. Il est dans
    // la liste ci-dessus (budget 15 min) ET relance juste apres pour etre LU
    // (budget par defaut, 20 min) : deux lectures du Wortlaut et du registre
    // des jugements toutes les 30 min, et surtout DEUX VERITES possibles —
    // la clef `outil|docket` se fermait sur la premiere course pendant que la
    // seconde, seule lue, pouvait dire autre chose. Une seule course, sa
    // sortie gardee, lue plus bas. Sous STOP la boucle rompt : `docketLauf`
    // reste nul et le depouillement est saute avec son motif, plutot que de
    // lancer un outil de plus sur une ronde qui s'eteint.
    let docketLauf = null;
    for (const [nom, args] of outils) {
      if (stopGesetzt()) break;
      const r = await werkzeug(nom, args, 15);
      if (nom === "docket") docketLauf = r;
      if (!r.ok) {
        log(`C: ${nom} ROUGE (exit ${r.code})`);
        try { lege("C", { schluessel: `outil|${nom}`, was: `l'outil ${nom} sort rouge (exit ${r.code})`, queue: r.ausgabe.slice(-600) }); }
        catch (e) { log(`C: depot impossible — ${e.message}`); }
      } else {
        // 02.09 : l'outil revenu vert ferme sa propre clef (voir ausgang.mjs).
        try {
          if (schliesse("C", { schluessel: `outil|${nom}`, was: `l'outil ${nom} sort vert (exit 0) au tour de calcul — la clef ouverte au rouge se ferme sur cette mesure` }))
            log(`C: ${nom} vert — clef fermee`);
        } catch (e) { log(`C: cloture impossible — ${e.message}`); }
      }
    }
    // Le docket du Juge : chaque prediction echue devient un constat. Sa
    // sortie est celle de la course unique faite dans la boucle ci-dessus.
    if (!docketLauf) log("C: docket non depouille — la course n'a pas eu lieu (STOP pendant le tour)");
    for (const ligne of (docketLauf ? docketLauf.ausgabe : "").split("\n").filter((l) => l.includes("a juger :"))) {
      const m = ligne.match(/\((\d+)\).*echue le (\d{4}-\d{2}-\d{2})/);
      // 03.09 : le catch etait MUET (« deja depose ») — il avalait aussi bien
      // un doublon qu'un registre en panne. Un depot rate se dit.
      if (m) try { lege("C", { schluessel: `urteil|${m[1]}|${m[2]}`, was: ligne.trim() }); }
      catch (e) { log(`C: depot du docket impossible (${m[1]}) — ${e.message}`); }
    }
    log("C: tour de calcul fini");
    await schlafen(RONDE_C_TAKT_MIN * 60000);
  }
}

// ---------- Couloir D : l'ingestion du Greffier ----------
async function couloirD() {
  while (!stopGesetzt()) {
    const d = nimm("D", "ronde-einlesen");
    if (d.genommen) {
      // 03.09 : `einlesen()` etait NU dans le try. Le finally rendait bien la
      // voie, mais l'exception remontait, rejetait le Promise.all du bas de
      // page et TUAIT la ronde entiere — le 24h/24 devenait « jusqu'a la
      // premiere ecriture refusee ». L'echec s'ecrit, la voie se rend, le
      // couloir revient dans cinq minutes.
      try {
        const r = einlesen();
        if (r.gelesen) {
          await werkzeug("greffier", ["scripts/v10/greffier/greffier.mjs"], 5);
          log(`D: ingere ${r.versetzt} constat(s) neuf(s), ${r.doppelt} deja connus`
            + (r.abgelehnt ? `, ${r.abgelehnt} mis a l'ecart` : "") + (r.nachgeholt ? `, ${r.nachgeholt} boite(s) .arbeit reprise(s)` : ""));
        }
      } catch (e) { log(`D: ingestion en echec — ${e.message}`); }
      finally { gib("D", "ronde-einlesen"); }
    } else if (d.wer && d.wer !== "ronde-einlesen") {
      log(`D: voie occupee par ${d.wer} (${d.alterMin} min) — l'ingestion attend`);
    }
    await schlafen(5 * 60000);
  }
}

// ---------- La Porte, toutes les deux heures ----------
// 03.09 : LE FILET ETAIT PLUS COURT QUE LA MARCHE. La ronde abattait la Porte
// a 30 min. Or porte.mjs se tare sur la suite telle qu'elle est ce matin
// (790 fichiers / ~10 975 tests ; 2 a 3 min machine libre, mais 6 a 10 min
// SOUS CHARGE — et une Porte de cadence tourne pendant que quatre couloirs
// mesurent, donc c'est le second chiffre qui commande) : ZEITBUDGET_MIN = 20
// PAR MARCHE, et son propre en-tete le dit — « P1 + P2 au pire font deja
// 19 min, une reprise de P2 passe la borne de 30 min de la ronde ». Le filet
// abattait donc une Porte SAINE au milieu d'un deploiement, en laissant MESS
// pris et des Chrome orphelins derriere elle. Un filet se pose AU-DESSUS du
// budget de l'outil : la Porte declare elle-meme son rouge (« SANS REPONSE »),
// la ronde n'abat que ce qui a vraiment cesse de vivre. 75 min = les marches a
// leur budget plein, et bien en dessous des 120 min de cadence (PORTE_TAKT_MIN).
const PORTE_FILET_MIN = 75;
async function porteTakt() {
  while (!stopGesetzt()) {
    await schlafen(PORTE_TAKT_MIN * 60000);
    if (stopGesetzt()) break;
    log("PORTE: rejeu du patrimoine (cadence 2 h)");
    const r = await werkzeug("porte", ["scripts/v10/porte/porte.mjs"], PORTE_FILET_MIN);
    if (!r.ok) {
      log(`PORTE: ROUGE (exit ${r.code}) — constat depose`);
      // 02.09 : UNE clef stable, pas une par jour — six clefs porte|<date>
      // ouvertes pour la meme Porte rouge coutaient six ticks de jugement.
      // 03.09 : catch muet retire — un registre qui refuse n'est pas « deja depose ».
      try { lege("C", { schluessel: "porte|rouge-au-rejeu", was: `la Porte est ROUGE au rejeu de cadence (${new Date().toISOString().slice(0, 10)})`, queue: r.ausgabe.slice(-600) }); }
      catch (e) { log(`PORTE: depot impossible — ${e.message}`); }
    } else {
      log("PORTE: verte");
      // 02.09 : la Porte revenue verte ferme la clef stable ET les anciennes
      // clefs datees encore ouvertes — sur SA mesure, pas sur une lecture.
      try {
        const jour = new Date().toISOString().slice(0, 10);
        const zu = schliesseAlle("C", /^porte\|(rouge-au-rejeu|\d{4}-\d{2}-\d{2})$/,
          (e) => `la Porte est VERTE au rejeu de cadence du ${jour} — la clef ${e.schluessel} ouverte au rouge se ferme sur cette mesure`);
        if (zu.length) log(`PORTE: verte — ${zu.length} clef(s) fermee(s) : ${zu.join(", ")}`);
      } catch (e) { log(`PORTE: cloture impossible — ${e.message}`); }
    }
  }
}

// ---------- le sommeil interruptible et le coeur ----------
async function schlafen(ms) {
  const bis = Date.now() + ms;
  while (Date.now() < bis) {
    if (stopGesetzt()) return;
    try { writeFileSync(HERZSCHLAG, new Date().toISOString(), "utf8"); } catch { /* rien */ }
    await new Promise((r) => setTimeout(r, Math.min(15000, bis - Date.now())));
  }
}

// ---------- un couloir qui tombe ne couche pas la maison ----------
// 03.09 : les cinq boucles partent d'un seul Promise.all. La moindre
// exception non rattrapee dans l'une (registre verrouille, disque plein,
// ausgang qui refuse une ligne) rejetait la promesse globale et le processus
// mourait EN ENTIER, silencieusement, jusqu'a la prochaine tache planifiee :
// « 24h/24 » devenait « jusqu'a la premiere erreur ». Le couloir qui tombe se
// releve seul apres une minute, et sa chute s'ecrit avec sa pile.
async function dauerlauf(nom, lauf) {
  while (!stopGesetzt()) {
    try { await lauf(); return; }
    catch (e) {
      const pile = e && e.stack ? e.stack.split("\n").slice(0, 3).map((l) => l.trim()).join(" | ") : String(e);
      log(`${nom}: TOMBE — ${pile} — releve dans 60 s`);
    }
    await schlafen(60000);
  }
}

log(`RONDE: demarrage (pid ${process.pid}) — couloirs A/B/C/D + Porte 2 h. STOP: ${STOP}`);
await Promise.all([
  dauerlauf("A", couloirA), dauerlauf("B", couloirB), dauerlauf("C", couloirC),
  dauerlauf("D", couloirD), dauerlauf("PORTE", porteTakt),
]);
log("RONDE: STOP vu — extinction propre.");
