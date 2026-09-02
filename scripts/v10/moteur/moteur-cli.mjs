// ============================================================
//  V10 · LE PONT DU SUPERVISEUR — les decisions pures, appelables du
//  PowerShell. La serie (serie.ps1) ne recopie AUCUNE logique : elle
//  appelle ce CLI, et la verite vit dans logik.mjs, testee au banc.
//
//  Gestes :
//    schleuse-nimm <D|MESS> <wer>     exit 0 = prise (stdout JSON)
//    schleuse-gib  <D|MESS> <wer>     exit 0 = rendue
//    klassifiziere <code>             lit la sortie du worker sur stdin,
//                                     rend la classe en JSON
//    warte-ms <stunde> <minute>       ms jusqu'a l'heure locale donnee
//    fehler-warte-ms <n>              ms d'attente apres n echecs de suite
//    worker-wahl <typ> <dossier> <n>  modele + charge pour ce travail
//                                     (Wortlaut 178), en JSON
//    einlesen                         verse les boites A/B/C au registre
//                                     sous l'ecluse D (voir ci-dessous)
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
  const morceaux = [];
  for await (const c of process.stdin) morceaux.push(c);
  // Le BOM se retire ICI, une fois pour tous les gestes (29.08). Un
  // appelant Windows peut toujours en poser un ; qu'il casse un
  // JSON.parse silencieux serait un defaut sans trace — pool-plan y a
  // perdu sa liste de workers vivants et croyait le pool vide.
  return Buffer.concat(morceaux).toString("utf8").replace(/^﻿/, "");
}

if (geste === "schleuse-pruefe") {
  // LIRE une ecluse sans la prendre — le pool doit savoir si une Porte
  // mesure, sans lui voler sa fenetre au passage (Wortlaut 187, voie a).
  const { pruefe } = await import("./schleuse.mjs");
  console.log(JSON.stringify(pruefe(rest[0] || "MESS")));
} else if (geste === "schleuse-nimm") {
  // 02.09 (n°433, suite) : le porteur REEL de l'ecluse est le processus qui
  // la demande (la serie, $PID), pas ce node ephemere qui meurt aussitot —
  // sinon le verrou etait juge orphelin des sa pose.
  const r = nimm(rest[0], rest[1] || "serie", rest[2] ? +rest[2] : undefined);
  console.log(JSON.stringify(r));
  process.exit(r.genommen ? 0 : 1);
} else if (geste === "schleuse-gib") {
  process.exit(gib(rest[0], rest[1] || "serie") ? 0 : 1);
} else if (geste === "klassifiziere") {
  const ausgabe = await stdinLesen();
  const r = klassifiziereSortie({ code: +(rest[0] ?? 1), ausgabe });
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
  try { dossierText = readFileSync(rest[1] || "", "utf8"); }
  catch (e) { console.error(`worker-wahl: dossier illisible (${rest[1]}) — calibrage sur le seul typ, la charge max ne peut plus se declencher par le texte.`); }
  console.log(JSON.stringify(workerWahl(rest[0] || "revier", { dossierText, fehlerVorher: +(rest[2] || 0) })));
} else if (geste === "pool-plan") {
  // Wortlaut 187 : le PowerShell mesure le monde (qui vit) et demande ICI
  // ce qu'il lance. Toute la decision vit dans logik.mjs, testee a froid.
  // Entree sur stdin : [{ typ, revier?, pid }] — les workers vivants.
  const { poolPlan } = await import("./logik.mjs");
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
    process.exit(0);   // mieux vaut ne rien lancer que doubler ce qui tourne
  }
  const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
  let stand = {};
  try { stand = JSON.parse(readFileSync(join(repo, "docs", "AUTOPILOT", "V10", "KAMPAGNE-STAND.json"), "utf8")); } catch { }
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
  console.log(JSON.stringify(plan));
} else if (geste === "wiederaufnahmen") {
  // AUCUNE MESURE NE S'IGNORE (29.08). Toute mise de cote est TEMPORAIRE :
  // arrivee a maturite, elle revient d'elle-meme dans la file. On ne lit
  // pas sa condition (elle est en francais) — on lui redonne sa chance,
  // et le worker qui la reprend re-mesure lui-meme si la cause a disparu.
  const { reifeZurWiederaufnahme } = await import("./logik.mjs");
  const { liesRegister, schreibeEintrag, zurueckgestellteEintraege } = await import("../greffier/register.mjs");
  const tout = liesRegister("konstate");
  const d = nimm("D", "serie-wiederaufnahme");
  if (!d.genommen) { console.log(JSON.stringify({ uebersprungen: true, wer: d.wer })); process.exit(0); }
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
  const d = nimm("D", "serie-beiseite");
  try {
    schreibeEintrag("konstate", {
      art: "zurueckgestellt", schluessel: e.schluessel, defekt: e.defekt || "",
      grund: motif,
      was_weiter: "une entree art:'wiederaufnahme' le remet dans la file — quand la cause nommee ci-dessus a disparu, "
        + "ou quand Wilfrid a repondu. Le fait reste VRAI et reste visible (zurueckgestellteEintraege) ; il n'est pas clos.",
      was: `MIS DE COTE par la serie apres un tick qui n'a pas abouti (Wortlaut 186 : le moteur ne bloque plus). Motif : ${motif}`,
    });
    console.log(JSON.stringify({ beiseite: true, schluessel: e.schluessel }));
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
  console.error("moteur-cli: geste inconnu — schleuse-nimm|schleuse-gib|klassifiziere|warte-ms|fehler-warte-ms|worker-wahl");
  process.exit(2);
}
