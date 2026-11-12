// ============================================================
//  V10 · LE PONT DU SUPERVISEUR — les decisions pures, appelables du
//  PowerShell. La serie (serie.ps1) ne recopie AUCUNE logique : elle
//  appelle ce CLI, et la verite vit dans logik.mjs, testee au banc.
//
//  Gestes (03.09 : l'en-tete n'en listait que six sur ONZE — cinq
//  gestes nes entre le 28.08 et le 02.09 n'etaient nommes NULLE PART,
//  ni ici ni dans le message d'erreur du bas ; un en-tete qui raconte
//  un etat disparu se met a jour, il ne s'efface pas.
//  03.09 (adaptation du soir) : la liste, elle, en portait bien ONZE —
//  mais le compte disait « sept sur douze » ici et « six sur douze » en
//  bas. Un en-tete a moitie corrige ment encore : ONZE gestes, et le
//  compte se lit sur la liste, jamais de memoire) :
//    schleuse-nimm <D|MESS|CHROME> <wer> [pid]  exit 0 = prise (le JSON
//                                     porte la MARQUE de la pose)
//    schleuse-gib  <D|MESS|CHROME> <wer> [marke]  exit 0 = rendue
//    schleuse-pruefe <D|MESS|CHROME>  LIT une ecluse sans la prendre
//                                     (Wortlaut 187, voie a)
//    klassifiziere <code>             lit la sortie du worker sur stdin,
//                                     rend la classe en JSON
//    warte-ms <stunde> <minute>       ms jusqu'a l'heure locale donnee
//    fehler-warte-ms <n>              ms d'attente apres n echecs de suite
//    worker-wahl <typ> <dossier> <n>  modele + charge pour ce travail
//                                     (Wortlaut 178), en JSON
//    pool-plan <freiMB> <browser> [mesureursDuJour]
//                                     lit les workers VIVANTS sur stdin,
//                                     rend ce qu'il faut lancer (187) et
//                                     le QUOTA DU JOUR (03.09, egress)
//    wiederaufnahmen                  rend leur chance aux mises de cote
//                                     mures, sous l'ecluse D
//    beiseite <id> <motif…>           sort un dossier de la file AVEC son
//                                     motif (Wortlaut 186)
//    einlesen                         verse les boites A/B/C au registre
//                                     sous l'ecluse D (voir ci-dessous)
//
//  LES MODELES NE BOUGENT PAS : opus et sonnet restent ou logik.mjs les
//  pose (MODELL_MESSEN / MODELL_URTEIL) ; ce pont ne fait que relayer
//  workerWahl, il n'en nomme aucun.
// ============================================================

import process from "node:process";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { nimm, gib } from "./schleuse.mjs";
import { einlesen } from "./ausgang.mjs";
import { klassifiziereSortie, warteBisMs, wartezeitNachFehler, workerWahl, istRevierSchluessel } from "./logik.mjs";

const [geste, ...rest] = process.argv.slice(2);

async function stdinLesen() {
  // 03.09 : BOUCLE SANS BORNE. `for await (… of process.stdin)` n'a de fin
  // que si quelqu'un ferme l'entree. Lance a la main dans un terminal
  // (`node moteur-cli.mjs pool-plan`), ou par un appelant qui oublie le
  // pipe, stdin est une CONSOLE : elle ne se ferme jamais et le CLI reste
  // pendu — la serie, elle, attend ce node dans son tick. Une console
  // n'a rien a nous dire : on rend le vide tout de suite, et les gestes
  // qui lisent stdin (klassifiziere, pool-plan) retombent sur leur
  // defaut annonce au lieu de figer le moteur.
  if (process.stdin.isTTY) return "";
  const morceaux = [];
  for await (const c of process.stdin) morceaux.push(c);
  // Le BOM se retire ICI, une fois pour tous les gestes (29.08). Un
  // appelant Windows peut toujours en poser un ; qu'il casse un
  // JSON.parse silencieux serait un defaut sans trace — pool-plan y a
  // perdu sa liste de workers vivants et croyait le pool vide.
  return Buffer.concat(morceaux).toString("utf8").replace(/^﻿/, "");
}

// 03.09 (adaptation du soir) · UNE ECLUSE MAL NOMMEE SORTAIT EN PILE NUE.
//  `chemin()` leve « Ecluse inconnue : X » ; les trois gestes d'ecluse la
//  laissaient remonter : node ecrivait une pile sur stderr et RIEN sur
//  stdout. Cote serie, `($m.out | ConvertFrom-Json).frei` levait a son
//  tour et tombait dans son catch — qui traite le doute comme « fenetre
//  PRISE ». La conduite etait donc juste PAR ACCIDENT, et le journal ne
//  nommait pas la cause. Le refus se DIT maintenant, en JSON parsable, et
//  toujours du cote sur : frei:false, genommen:false.
const ecluseFehler = (e, zusatz) => {
  const motif = String((e && e.message) || e).split("\n")[0];
  console.error(`${geste}: ${motif} — refus rendu en JSON, jamais une pile nue ; le doute se range du cote de l'ecluse PRISE.`);
  console.log(JSON.stringify({ frei: false, wer: "?", alterMin: 0, fehler: motif, ...zusatz }));
  process.exit(1);
};

if (geste === "schleuse-pruefe") {
  // LIRE une ecluse sans la prendre — le pool doit savoir si une Porte
  // mesure, sans lui voler sa fenetre au passage (Wortlaut 187, voie a).
  const { pruefe } = await import("./schleuse.mjs");
  try { console.log(JSON.stringify(pruefe(rest[0] || "MESS"))); }
  catch (e) { ecluseFehler(e); }
} else if (geste === "schleuse-nimm") {
  // 02.09 (n°433, suite) : le porteur REEL de l'ecluse est le processus qui
  // la demande (la serie, $PID), pas ce node ephemere qui meurt aussitot —
  // sinon le verrou etait juge orphelin des sa pose.
  let r;
  try { r = nimm(rest[0], rest[1] || "serie", rest[2] ? +rest[2] : undefined); }
  catch (e) { ecluseFehler(e, { genommen: false }); }
  console.log(JSON.stringify(r));
  process.exit(r.genommen ? 0 : 1);
} else if (geste === "schleuse-gib") {
  // 03.09 (adaptation du soir) · LA MARQUE TRAVERSE LE PONT. schleuse.mjs
  // ne rend que le verrou qu'on a pose (la marque = le `seit` ecrit), mais
  // par ce CLI `nimm` et `gib` sont DEUX node : la marque en memoire est
  // perdue entre les deux et le NOM redevenait seul juge. Or la serie prend
  // D sous le nom fixe « serie » a chaque tick — le defaut ① de l'ecluse
  // (un tick devenu orphelin efface, en finissant, le verrou du tick qui
  // l'a repris) restait donc entier sur le seul chemin qui compte en
  // production. Le JSON de `schleuse-nimm` porte deja `marke` : l'appelant
  // n'a qu'a la rendre ici. Absente, le nom reste juge, comme avant.
  try { process.exit(gib(rest[0], rest[1] || "serie", rest[2] || undefined) ? 0 : 1); }
  catch (e) { ecluseFehler(e, { gegeben: false }); }
} else if (geste === "klassifiziere") {
  const ausgabe = await stdinLesen();
  // 03.09 : un code d'echec ILLISIBLE ne doit jamais passer pour un succes.
  // `+(rest[0] ?? 1)` rendait NaN quand le PowerShell passait "" (un
  // $LASTEXITCODE non pose apres un lancement avorte) ; NaN n'est egal a
  // rien, donc jamais a 0 — la classe tombait deja du bon cote, mais par
  // accident. On le dit maintenant : illisible = echec, et on l'ecrit.
  const roh = rest[0];
  const code = Number.isFinite(+roh) && String(roh ?? "").trim() !== "" ? +roh : 1;
  if (code === 1 && roh !== undefined && String(roh).trim() !== "1")
    console.error(`klassifiziere: code de sortie illisible (${JSON.stringify(roh)}) — traite comme un ECHEC (1), jamais comme un succes.`);
  const r = klassifiziereSortie({ code, ausgabe });
  console.log(JSON.stringify(r));
} else if (geste === "warte-ms") {
  const ms = warteBisMs({ stunde: +rest[0], minute: +(rest[1] || 0) }, new Date());
  console.log(String(ms ?? 0));
} else if (geste === "fehler-warte-ms") {
  console.log(String(wartezeitNachFehler(+rest[0] || 1)));
} else if (geste === "worker-wahl") {
  let dossierText = "";
  // Un dossier illisible fait retomber le calibrage sur « hoch » alors
  // que son texte aurait pu declencher « max » (lohn, migration, droits).
  // Silencieux, cela reviendrait a juger la paie au rabais sans le dire.
  // 03.09 : la RAISON manquait. « illisible » ne disait pas si le dossier
  // etait absent (ENOENT — normal pour un Revier, qui n'en a pas) ou
  // refuse (EPERM/EBUSY — un vrai defaut a corriger) ; on lisait la meme
  // ligne dans les deux cas et on ne savait pas laquelle poursuivre.
  try { dossierText = readFileSync(rest[1] || "", "utf8"); }
  catch (e) { console.error(`worker-wahl: dossier illisible (${rest[1] || "aucun chemin donne"} — ${e.code || e.message}) — calibrage sur le seul typ, la charge max ne peut plus se declencher par le texte.`); }
  console.log(JSON.stringify(workerWahl(rest[0] || "revier", { dossierText, fehlerVorher: +(rest[2] || 0) })));
} else if (geste === "pool-plan") {
  // Wortlaut 187 : le PowerShell mesure le monde (qui vit) et demande ICI
  // ce qu'il lance. Toute la decision vit dans logik.mjs, testee a froid.
  // Entree sur stdin : [{ typ, revier?, pid }] — les workers vivants.
  const { poolPlan, MESSUNGEN_JE_TAG_MAX } = await import("./logik.mjs");
  const { offeneEintraege } = await import("../greffier/register.mjs");
  let laufende = [];
  // UN CATCH MUET EST CE QUI A RENDU LE BOM INVISIBLE (29.08). Ce
  // catch-ci est le plus dangereux du moteur : s'il avale, `laufende`
  // reste VIDE, le plan croit que rien ne tourne, et il relance des
  // Reviere deja en cours. Le BOM est corrige — mais un JSON malforme
  // pour une AUTRE raison ferait exactement le meme degat, en silence.
  // Il parle donc desormais, et il dit ce qu'il n'a pas su lire.
  const brut = (await stdinLesen()) || "[]";
  try { laufende = JSON.parse(brut); }
  catch (e) {
    console.error(`pool-plan: liste des workers vivants ILLISIBLE (${e.message.slice(0, 60)}) — `
      + `debut recu : ${JSON.stringify(brut.slice(0, 40))}. Le pool va se croire VIDE : `
      + `aucun mesureur ne sera lance ce tour, plutot que d'en lancer en double.`);
    // 03.09 : on sortait sans RIEN dire sur stdout. Le `ConvertFrom-Json`
    // de serie.ps1 levait alors sur la chaine vide et tombait dans son
    // `catch { return }` — un plan vide DECIDE et un pont casse s'y
    // lisaient pareil. On rend donc un plan vide, explicite et parsable.
    console.log(JSON.stringify({ starten: [], grund: "liste des workers vivants illisible — tour saute, rien lance" }));
    process.exit(0);   // mieux vaut ne rien lancer que doubler ce qui tourne
  }
  const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
  let stand = {};
  // 03.09 · LE SECOND CATCH MUET DU MOTEUR, frere de celui du BOM ci-dessus.
  // Ce fichier porte la liste des Reviere SEC (deja securises). S'il est
  // illisible et qu'on avale, `stand` reste vide, `secs` reste vide, et
  // les 26 Reviere redeviennent candidats — la campagne RELANCE des
  // Reviere deja finis, en silence, pendant que les vrais restants
  // attendent leur tour. Le fichier ABSENT est normal (premiere
  // campagne) ; le fichier PRESENT et casse ne l'est jamais : il parle.
  const standDatei = join(repo, "docs", "AUTOPILOT", "V10", "KAMPAGNE-STAND.json");
  try { stand = JSON.parse(readFileSync(standDatei, "utf8")); }
  catch (e) {
    if (e.code !== "ENOENT")
      console.error(`pool-plan: KAMPAGNE-STAND.json illisible (${e.code || e.message.slice(0, 60)}) — `
        + `aucun Revier n'est reconnu SEC ce tour : les 26 redeviennent candidats et des Reviere DEJA FINIS `
        + `peuvent etre relances. Le plan reste rendu, mais son choix de Revier n'est pas fiable tant que ce fichier ne se lit pas.`);
  }
  // LE PIEGE DES DEUX ORTHOGRAPHES : le STAND ecrit « R01 », les familles
  // et le concept ecrivent « R1 ». Un Revier mal orthographie tomberait
  // en famille « frei » et se jouerait a cote de son propre jumeau.
  const kurz = (r) => "R" + parseInt(String(r).replace(/^R0*/, ""), 10);
  // LES CLEFS PARASITES D'ABORD (29.08). `revier_stand` n'heberge pas que
  // des Reviere : les workers y logent aussi des compteurs, et
  // `R01_passages_propres` en est un. Le raccourcisseur ci-dessus en tirerait
  // le nombre 1 et rendrait « R1 » — la clef parasite se ferait passer pour
  // le VRAI R01, qui sortirait alors de la campagne sans avoir fini, en
  // disparaissant simplement de la liste des candidats, sans un mot.
  // Le cas est juge dans logik.mjs (istRevierSchluessel), au banc.
  const secs = new Set(Object.entries(stand.revier_stand || {})
    .filter(([k]) => istRevierSchluessel(k))
    .filter(([, v]) => /^\s*SEC\b/i.test(String(v)))
    .map(([k]) => kurz(k)));
  // L'ordre du danger : R1 d'abord, puis le registre. Le Revier courant
  // du STAND garde sa priorite s'il n'est pas SEC.
  const alle = Array.from({ length: 26 }, (_, i) => `R${i + 1}`);
  const courant = stand.revier ? kurz(stand.revier) : null;
  const kandidaten = [
    ...(courant && !secs.has(courant) ? [courant] : []),
    ...alle.filter((r) => r !== courant && !secs.has(r)),
  ];
  // 02.09 : la serie mesure la machine (Mo libres, chrome.exe vivants) et
  // les passe ici ; la regle vit dans logik.mjs, testee a froid.
  const zahl = (x) => (x !== undefined && x !== "" && Number.isFinite(+x)) ? +x : null;
  const plan = poolPlan({
    laufende: laufende.map((w) => ({ ...w, revier: w.revier ? kurz(w.revier) : undefined })),
    konstateOffen: offeneEintraege("konstate").length > 0,
    derivenOffen: offeneEintraege("deriven").length > 0,
    kandidatenReviere: kandidaten,
    freiMB: zahl(rest[0]),
    browser: zahl(rest[1]),
  });
  // 03.09.2026 (adaptation du soir) · LE QUOTA DE SORTIE A UN MOT A DIRE ICI.
  //  Supabase a coupe le projet a 402 (exceed_egress_quota) : 143 mesureurs
  //  dans la seule nuit du 02 au 03, chacun chargeant l'app en production.
  //  Le frein existe — mais il vit dans serie.ps1, avec le nombre 48 ECRIT EN
  //  DUR a cote d'un commentaire qui renvoie a MESSUNGEN_JE_TAG_MAX : deux
  //  verites pour un seul plafond, et la logique (« la verite vit dans
  //  logik.mjs ») du mauvais cote du pont. Le plan REND donc toujours le
  //  quota et ce qu'il en sait, et il freine lui-meme des qu'on lui donne le
  //  compte du jour en 3e argument — un compte absent ne freine rien (le
  //  garde de la serie reste, aucun appelant ne change de comportement).
  //  Seuls les MESUREURS tombent : le quota nomme les mesureurs, et le
  //  correcteur (un seul, seriel) vide la dette sans rejouer la production.
  const heuteSchon = zahl(rest[2]);
  const gebremstTag = heuteSchon !== null && heuteSchon >= MESSUNGEN_JE_TAG_MAX;
  if (gebremstTag) {
    const grund = `budget du jour atteint (${heuteSchon}/${MESSUNGEN_JE_TAG_MAX} mesureurs lances aujourd'hui) `
      + "— quota de sortie Supabase (03.09) : plus aucun mesureur avant minuit, le correcteur passe.";
    console.error(`pool-plan: ${grund}`);
    console.log(JSON.stringify({ ...plan, starten: plan.starten.filter((s) => s.typ !== "revier"),
      platz: 0, tagesQuota: MESSUNGEN_JE_TAG_MAX, heuteSchon, gebremstTag: true, grund }));
    process.exit(0);
  }
  console.log(JSON.stringify({ ...plan, tagesQuota: MESSUNGEN_JE_TAG_MAX, heuteSchon, gebremstTag: false }));
} else if (geste === "wiederaufnahmen") {
  // AUCUNE MESURE NE S'IGNORE (29.08). Toute mise de cote est TEMPORAIRE :
  // arrivee a maturite, elle revient d'elle-meme dans la file. On ne lit
  // pas sa condition (elle est en francais) — on lui redonne sa chance,
  // et le worker qui la reprend re-mesure lui-meme si la cause a disparu.
  const { reifeZurWiederaufnahme } = await import("./logik.mjs");
  const { liesRegister, schreibeEintrag, zurueckgestellteEintraege } = await import("../greffier/register.mjs");
  const d = nimm("D", "serie-wiederaufnahme");
  if (!d.genommen) { console.log(JSON.stringify({ uebersprungen: true, wer: d.wer })); process.exit(0); }
  // 03.09 : le registre se lisait AVANT de prendre l'ecluse. Le compte des
  // reprises deja faites (`deja`) datait alors d'avant le verrou : une
  // reprise ecrite entre la lecture et la prise ne se voyait pas, le
  // palier repartait de zero et le meme fait revenait deux fois dans la
  // file. On lit ce qu'on a le droit de lire : sous l'ecluse.
  const tout = liesRegister("konstate");
  const repris = [];
  try {
    for (const e of zurueckgestellteEintraege("konstate")) {
      const deja = tout.filter((x) => x.schluessel === e.schluessel && x.art === "wiederaufnahme").length;
      const v = reifeZurWiederaufnahme({ am: e.am, schonWiederaufgenommen: deja });
      if (!v.reif) continue;
      schreibeEintrag("konstate", {
        art: "wiederaufnahme", schluessel: e.schluessel, defekt: e.defekt || "",
        was: `REPRISE AUTOMATIQUE — ${v.grund}. Aucune mesure ne s'ignore : la mise de cote etait temporaire, `
          + `sa condition ("${(e.was_weiter || "").slice(0, 120)}") n'est pas lue par la machine mais REDONNEE au worker, `
          + `qui la re-mesure lui-meme. Si la cause tient encore, il remettra ce fait de cote et le palier suivant s'espacera.`,
      });
      repris.push(e.schluessel);
    }
    console.log(JSON.stringify({ repris: repris.length, schluessel: repris }));
  } finally { gib("D", "serie-wiederaufnahme"); }
} else if (geste === "beiseite") {
  // Wortlaut 186 : un dossier qu'un tick n'a pas pu mener au bout sort
  // de la file AVEC SON MOTIF, et la serie prend le suivant dans la
  // seconde. Sans ce geste, le meme dossier bloque revenait en tete a
  // chaque tick et la campagne tournait en rond sur lui.
  const { liesRegister, schreibeEintrag } = await import("../greffier/register.mjs");
  const id = rest[0];
  const motif = (rest.slice(1).join(" ") || "").trim() || "sans motif rendu par le worker";
  const e = liesRegister("konstate").find((x) => x.id === id);
  if (!e || !e.schluessel) { console.log(JSON.stringify({ beiseite: false, grund: `id ${id} introuvable ou sans clef` })); process.exit(0); }
  // 03.09 : SEUL GESTE QUI PRENAIT L'ECLUSE SANS REGARDER SI IL L'AVAIT.
  // `einlesen` et `wiederaufnahmen` verifient `genommen` et se sautent ;
  // ici on ecrivait dans tous les cas, et le rapport ne disait pas sous
  // quel regime. Se sauter serait PIRE que d'ecrire : sans son motif au
  // registre, le dossier bloque revient en tete au tick suivant et la
  // campagne tourne en rond sur lui — exactement le defaut que le
  // Wortlaut 186 a paye. L'ecriture passe donc quand meme (le registre a
  // son propre verrou atomique, mitSchloss/mkdir), mais elle l'AVOUE.
  const d = nimm("D", "serie-beiseite");
  if (!d.genommen)
    console.error(`beiseite: ecluse D tenue par ${d.wer || "?"} — la mise de cote s'ecrit quand meme `
      + `(le registre a son propre verrou) : perdre le motif ferait revenir ce dossier bloque a chaque tick.`);
  try {
    schreibeEintrag("konstate", {
      art: "zurueckgestellt", schluessel: e.schluessel, defekt: e.defekt || "",
      grund: motif,
      was_weiter: "une entree art:'wiederaufnahme' le remet dans la file — quand la cause nommee ci-dessus a disparu, "
        + "ou quand le propriétaire a repondu. Le fait reste VRAI et reste visible (zurueckgestellteEintraege) ; il n'est pas clos.",
      was: `MIS DE COTE par la serie apres un tick qui n'a pas abouti (Wortlaut 186 : le moteur ne bloque plus). Motif : ${motif}`,
    });
    console.log(JSON.stringify({ beiseite: true, schluessel: e.schluessel, unterSchleuse: d.genommen === true }));
  } catch (err) {
    console.log(JSON.stringify({ beiseite: false, grund: err.message }));
  } finally { if (d.genommen) gib("D", "serie-beiseite"); }
} else if (geste === "einlesen") {
  // LA FAMINE DE L'ECLUSE (audit du 27.08 soir) : la serie enchaine les
  // ticks et tient D en continu ; le couloir D de la ronde, qui poll
  // toutes les 5 minutes, ne trouvait JAMAIS la voie libre — mesure :
  // des heures de « l'ingestion attend », zero versement. Un constat
  // depose par une sonde serait reste dans sa boite indefiniment, et la
  // serie, qui lit le REGISTRE, ne l'aurait jamais vu. La serie ingere
  // donc ELLE-MEME au debut de chaque iteration, sous l'ecluse D — les
  // faits des couloirs arrivent au registre AVANT le choix du prochain
  // travail, donc en tete de file. Le couloir D reste le filet quand la
  // serie dort. D occupe = saut silencieux (quelqu'un d'autre ecrit).
  const d = nimm("D", "serie-einlesen");
  if (!d.genommen) { console.log(JSON.stringify({ uebersprungen: true, wer: d.wer })); process.exit(0); }
  try {
    const r = einlesen();
    console.log(JSON.stringify(r));
  } finally { gib("D", "serie-einlesen"); }
} else {
  // 03.09 : ce message n'avait pas suivi. Il nommait six gestes sur ONZE —
  // schleuse-pruefe, pool-plan, wiederaufnahmen, beiseite, einlesen y
  // manquaient depuis leur naissance (28.08 au 02.09). Une faute de frappe
  // sur « pool-plan » rendait donc un message qui ne le citait pas : on
  // cherchait un geste disparu qui n'avait jamais ete retire. La liste
  // vit ici, en un seul endroit, avec celle de l'en-tete — et le compte
  // se lit SUR elle (`GESTEN.length`), pour qu'aucun des deux ne puisse
  // plus annoncer « douze » quand la maison en porte onze.
  const GESTEN = ["schleuse-nimm", "schleuse-gib", "schleuse-pruefe", "klassifiziere", "warte-ms",
    "fehler-warte-ms", "worker-wahl", "pool-plan", "wiederaufnahmen", "beiseite", "einlesen"];
  console.error(`moteur-cli: geste inconnu (${JSON.stringify(geste ?? null)}) — ${GESTEN.length} gestes : ${GESTEN.join("|")}`);
  process.exit(2);
}
