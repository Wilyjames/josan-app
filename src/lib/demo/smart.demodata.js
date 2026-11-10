// ============================================================
//  08.10.2026 · WORTLAUT 484 — LES DOSSIERS ET LE BILAN DE LA SEMAINE.
//  (« les donnèes demo doivent expliquer tt l app ».)
//
//  CE QUE LA DÉMO RACONTE ICI, à celui qui l'ouvre. Lundi matin, la file de
//  Josan portait quatre problèmes de Schicht et des pleins sans pièce. Depuis :
//
//   · KARLSRUHE GBF est toujours en « Problem » : son dossier est OUVERT, une
//     décision y est notée sans le fermer (un SI de remplacement est demandé),
//     et l'Einsatzleitung a passé le témoin au Teamleiter, qui l'a reçu à la
//     cloche ;
//   · LES TANKBELEGE QUI MANQUENT ont été AJOURNÉS de trois jours, avec leur
//     motif (la fin du mois de la carte carburant) : le dossier dort, il
//     reviendra seul à sa date ;
//   · MANNHEIM RBF a été RÉSOLU PAR UNE DÉCISION nommée (la Schicht a été
//     reprise par l'équipe du soir) : le dossier est clos, avec ses mots, sa
//     main et son heure, et le bilan le range sous « geschlossen » ;
//   · SPEYER BF a été pris comme TÂCHE par l'Einsatzleitung, puis le problème
//     a disparu : Josan l'a CONSTATÉ, et le dossier attend la confirmation
//     d'un humain (la pastille « Lösung festgestellt ») ; le bilan le compte
//     comme « angenommen », la seule mesure honnête d'un fait évité ;
//   · NEUSTADT (WEINSTR.) a disparu sans qu'aucun geste ne le touche : le bilan le dit
//     « verschwunden, Ursache nicht gemessen », il n'invente pas de mérite.
//
//  LES PHOTOS DE LA FILE. Le bilan compare la file d'une photo à la suivante.
//  Deux photos sont posées : celle de la semaine passée et celle de lundi de
//  cette semaine, toutes deux datées par rapport à la semaine affichée, jamais
//  en dur. La photo de cette semaine porte les faits ci-dessus ; l'écran ne la
//  remplace pas (« la première photo de la semaine gagne »).
//
//  LE WÖRTERBUCH DE LA MAISON (lot H). Josan comprend les mots de la maison :
//  « KL » veut dire Kaiserslautern Hbf (accepté par l'Administrator), et
//  « Gbf » proposé pour Karlsruhe Gbf attend encore son oui. Sans eux, la
//  page du Wörterbuch s'ouvrait vide.
//
//  LES RÈGLES DU SEMIS D'OCTOBRE, les mêmes : par les PORTES (le magasin des
//  dossiers, la Koordination pour décider et ajourner, la file des tâches),
//  une clé ne s'écrit que VIDE, aucun nom réel (la démo signe « Demo »), et
//  les faits sont CALCULÉS par la règle de la maison (`entscheidungen`) sur
//  les Schichten de la démo, jamais recopiés à la main.
// ============================================================
import { dayDate, isoDay } from "../dates.js";
import { problemSchichten } from "../woche.js";
import { entscheidungen, uebernahmeAufgabe } from "../entscheidungen.js";
import { logEreignis } from "../verlauf.js"; import { dossierRepository } from "../../modules/smart/dossierRepository.js"; import { bilanzRepository } from "../../modules/smart/bilanzRepository.js"; import { woerterbuchRepository } from "../../modules/smart/woerterbuchRepository.js";   // audit2 perf P2 (10.11.2026) : ces trois portes vivent déjà dans le chunk App — import statique, trois façades de 60 octets en moins

const WER = "Demo";
const TAG_MS = 24 * 3600 * 1000;

/** Une semaine copiée dont certains jours passent en « Problem » : l'état de
 *  lundi matin, que la règle de la maison transforme en faits. */
function mitProblemen(week, titel) {
  const w = JSON.parse(JSON.stringify(week));
  (w.blocks || []).forEach((b) => {
    (b.titles || []).forEach((t, d) => {
      if (t && titel.includes(t) && b.days && b.days[d] && b.days[d].uhrzeit && !b.days[d].status) {
        b.days[d] = { ...b.days[d], status: "Problem" };
      }
    });
  });
  return w;
}

/** La file d'un monde partiel, sans les entrées « nicht gemessen » : ce que
 *  la règle produit pour les sources qu'on lui donne. */
const fileVon = (welt) => entscheidungen(welt).filter((e) => e && !e.nichtGemessen);

/** Lundi de la semaine affichée, à une heure donnée, en ISO. */
function montagUm(week, tage, stunde) {
  const d = dayDate(week.monday, tage);
  if (!d) return null;
  d.setHours(stunde, 0, 0, 0);
  return d.toISOString();
}

export async function seede(l) {
  const w1 = l && l.w1;
  if (!w1 || !Array.isArray(w1.blocks)) return "keine Woche: nichts gesät";
  const aus = [];

  // Les sources que la Lage lit aussi : les Schichten en Problem de la semaine,
  // et les demandes de carburant (posées avant par `seedeDemoKraftstoff`).
  const { kraftstoffRepository } = await import("../../modules/kraftstoff/repository.js");
  const { kraftstoffOffenZahl, belegeFehlenZahl } = await import("../../modules/kraftstoff/logic.js");
  let anfragen;
  try { anfragen = (await kraftstoffRepository.leitstand()).anfragen; } catch { anfragen = null; }
  const jetzt = new Date().toISOString();
  const weltHeute = {
    jetzt,
    problemSchichten: problemSchichten(w1),
    ...(Array.isArray(anfragen) ? { kraftstoffOffen: kraftstoffOffenZahl(anfragen), belegeFehlen: belegeFehlenZahl(anfragen) } : {}),
  };
  const heute = fileVon(weltHeute);
  const weg = ["Mannheim Rbf", "Speyer Bf", "Neustadt (Weinstr.)"];
  const lundi = fileVon({ ...weltHeute, problemSchichten: problemSchichten(mitProblemen(w1, weg)) });
  const neuIds = new Set(heute.map((e) => e.id));
  const gegangen = lundi.filter((e) => !neuIds.has(e.id));
  const fakt = (name) => gegangen.find((e) => e.regel === "schicht_problem" && e.baustelle === name) || null;
  const mannheim = fakt("Mannheim Rbf");
  const speyer = fakt("Speyer Bf");
  const karlsruhe = heute.find((e) => e.regel === "schicht_problem");
  const beleg = heute.find((e) => e.regel === "beleg_fehlt");

  // ① LES DOSSIERS, par leur porte.
  // (dossierRepository : import statique en tête — audit2 perf P2)
  const { koordinationRepository } = await import("../../modules/koordination/repository.js");
  const deja = await dossierRepository.liste();
  if (Array.isArray(deja) && deja.length) {
    aus.push(`${deja.length} Dossier(s) schon da`);
  } else {
    const woche = isoDay(dayDate(w1.monday, 0));
    const n = { offen: 0, aufgeschoben: 0, erledigt: 0, festgestellt: 0 };
    if (karlsruhe) {
      const r = await dossierRepository.anlegen({ fakt: karlsruhe, wer: WER, rolle: "einsatzleiter", woche });
      if (r && r.dossier) {
        await dossierRepository.entscheiden({ id: r.dossier.id, erledigen: false, wer: WER, rolle: "einsatzleiter",
          text: "Ersatz für den Sicherungsposten angefragt; Entscheidung bis heute Mittag." });
        await dossierRepository.weitergeben({ id: r.dossier.id, an: "teamleiter", anLabel: "Teamleiter", wer: WER,
          rolle: "einsatzleiter", notiz: "Bitte die Ursache mit dem Kunden klären." });
        n.offen += 1;
      }
    }
    if (beleg) {
      const r = await dossierRepository.anlegen({ fakt: beleg, wer: WER, rolle: "kraftstoff", woche });
      if (r && r.dossier) {
        const bis = isoDay(new Date(Date.now() + 3 * TAG_MS));
        const a = await dossierRepository.aufschieben({ id: r.dossier.id, bis, wer: WER, rolle: "kraftstoff",
          grund: "Die Tankkarten-Abrechnung des Monats kommt erst; dann werden die Belege gesammelt angefordert." });
        if (a && !a.refus) n.aufgeschoben += 1;
      }
    }
    if (mannheim) {
      const r = await dossierRepository.anlegen({ fakt: mannheim, wer: WER, rolle: "einsatzleiter", woche });
      if (r && r.dossier) {
        const e = await dossierRepository.entscheiden({ id: r.dossier.id, erledigen: true, wer: WER, rolle: "einsatzleiter",
          text: "Die Schicht übernimmt das Team der Spätschicht; der Kunde hat zugestimmt." });
        if (e && !e.refus) n.erledigt += 1;
      }
    }
    if (speyer) {
      // La tâche naît du fait (le geste « übernehmen » du champ des décisions),
      // puis le fait disparaît : Josan le constate, un humain confirmera.
      const entwurf = uebernahmeAufgabe(speyer, WER);
      if (entwurf) {
        try {
          await koordinationRepository.todoSpeichern(entwurf);
          await logEreignis({ domaene: "koordination", aktion: "entscheidung_uebernommen", akteur: WER,
            rolle: "einsatzleiter", ref: speyer.id, details: { regel: speyer.regel, ziel: speyer.ziel, sid: speyer.sid || null } });
        } catch (err) { aus.push(`Aufgabe nicht angelegt: ${String((err && err.message) || err).slice(0, 60)}`); }
      }
      const r = await dossierRepository.anlegen({ fakt: speyer, wer: WER, rolle: "einsatzleiter", woche });
      if (r && r.dossier) {
        let akten;
        try { akten = ((await koordinationRepository.uebersicht()) || {}).entscheidungen || []; } catch { akten = undefined; }
        const g = await dossierRepository.abgleichen({ welt: { ...weltHeute, ...(akten ? { akten } : {}) },
          profil: "einsatzleiter", woche, jetzt });
        if (g && g.ereignisse && g.ereignisse.some((x) => x.dossierId === r.dossier.id)) n.festgestellt += 1;
      }
    }
    aus.push(`Dossiers: ${n.offen} offen, ${n.aufgeschoben} aufgeschoben, ${n.erledigt} entschieden, ${n.festgestellt} Lösung festgestellt`);
  }

  // ② LES DEUX PHOTOS DE LA FILE, par la porte du bilan : elle refuse une
  // seconde photo de la même semaine, donc rejouée, elle ne double rien.
  // (bilanzRepository : import statique en tête — audit2 perf P2)
  const da = await bilanzRepository.wochen();
  if (Array.isArray(da) && da.length) {
    aus.push(`${da.length} Momentaufnahme(n) schon da`);
  } else {
    let n = 0;
    const photos = [[montagUm(w1, -7, 7), heute.filter((e) => e.regel !== "schicht_problem")], [montagUm(w1, 0, 7), lundi]];
    for (const [zeit, file] of photos) {
      if (!zeit) continue;
      const r = await bilanzRepository.wochenbildVormerken({ file, jetzt: zeit, wer: WER, rolle: "master" });
      if (r && !r.refus) n += 1;
    }
    aus.push(`${n} Momentaufnahme(n) der Warteschlange`);
  }
  // ③ LE WÖRTERBUCH, par sa porte (seul l'Administrator y écrit).
  // (woerterbuchRepository : import statique en tête — audit2 perf P2)
  const wb = await woerterbuchRepository.liste();
  if (Array.isArray(wb) && wb.length) {
    aus.push(`${wb.length} Wort/Wörter schon da`);
  } else if (Array.isArray(wb)) {
    const kl = await woerterbuchRepository.vorschlagen({ wort: "KL", bedeutung: { art: "baustelle", name: "Kaiserslautern Hbf" },
      von: WER, rolle: "master" });
    if (kl && kl.eintrag) await woerterbuchRepository.annehmen({ id: kl.eintrag.id, wer: WER, rolle: "master" });
    await woerterbuchRepository.vorschlagen({ wort: "Gbf", bedeutung: { art: "baustelle", name: "Karlsruhe Gbf" },
      von: WER, rolle: "master" });
    aus.push("Wörterbuch: 1 angenommen, 1 vorgeschlagen");
  }
  return aus.join(" · ");
}
