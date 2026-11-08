// ============================================================
//  QCM 30.10.2026 · E1 — WER DARF WEM EINE GLOCKE SCHICKEN?
//
//  INHABER-ENTSCHEID E1, Wortlaut der gewählten Antwort:
//    « Salarié seulement vers la Dispo et vers lui-même ;
//      pas d'écrasement entre expéditeurs »
//
//  ① DAS ZIEL. Bis hierher stand VOR dem Absenden nur `pruefeEmpfaenger`
//     (repository.js): sie RUFT in die Konsole, wenn eine Adresse niemanden
//     erreicht, und sie lässt jede Adresse durch, die eine Form hat. Wer
//     schickt, wurde nie gefragt. `torWache("meldungen")` fragt auch nicht:
//     sie SCHWEIGT ohne Dispo-Profil (torwache.js:79, „mitarbeiter ist kein
//     Profil"), damit ein Mitarbeiter seinen Nachweis abgeben kann. Beides
//     zusammen heißt: ein Mitarbeiter konnte an JEDEN schreiben — an einen
//     anderen Mitarbeiter (`ma:<fremde id>`), an alle (`ma:*`), an ein Konto
//     (`konto:<uuid>`). Der Entscheid zieht die Grenze, die bisher fehlte.
//
//     WAS ERLAUBT BLEIBT, und zwar genau das, was der Entscheid nennt:
//       · die Disposition — `dispo` und `dispo:<drole>` (das Büro, an das ein
//         Mitarbeiter seine Meldungen richtet),
//       · er selbst — `ma:<seine eigene maId>`.
//     Alles andere wird VERWEIGERT, mit Grund. Ein Rundruf `ma:*` bleibt der
//     Disposition, wie der Server es schon sagt (glocke_senden, 20261010110000
//     l.165): die Regel des Servers wird hier nicht gelockert, sondern auf dem
//     Client gespiegelt — und um die beiden anderen Formen ergänzt.
//
//     EIN BÜRO-PROFIL UND EINE SITZUNG OHNE PROFIL ÄNDERN SICH NICHT. Der
//     Entscheid spricht vom Salarié; wer heute schicken durfte, schickt weiter
//     (dieselbe Regel wie torwache.js: „celui qui pouvait écrire hier écrit
//     encore aujourd'hui"). Bänke, Saat und Serverrückspiel haben keinen
//     Akteur — sie werden nicht beurteilt.
//
//  ② KEIN ÜBERSCHREIBEN ZWISCHEN ABSENDERN. Die Ids der Glocken sind mit
//     Absicht DETERMINISTISCH: wer denselben Sachverhalt erneut meldet, ersetzt
//     seine eigene Glocke statt zu stapeln. Genau daraus wird ein Loch, sobald
//     die Id den SACHVERHALT nennt, aber nicht die PERSON, die spricht: zwei
//     Mitarbeiter mit demselben Namen, die dieselbe Schicht beantworten,
//     schrieben eine Id — und die zweite Antwort ersetzte die erste
//     (BUGS-947 S180-6, gemessen; ereignisse.js:370-390).
//
//     DIE REGEL WIRD HIER NICHT NEU ERFUNDEN: `zuweisungStatusId` trägt die
//     `maId` seit S180-6 (ereignisse.js:388), und `zuweisungStatusWocheId`
//     kennt überhaupt keinen Namens-Rückfall (ereignisse.js:431). Was fehlte,
//     waren die Aufrufer. Diese Datei prüft deshalb, was eine Id leisten muss,
//     wenn ein Mitarbeiter sie setzt: sie muss IHN nennen. Eine Id ohne seine
//     Kennung wäre für zwei Absender dieselbe — das ist das Überschreiben, das
//     der Entscheid verbietet.
//
//     Geprüft wird nur, wo der Absender eine Person IST. Haus-Glocken
//     (Wächter: `fz-tuev:<fzId>:…`, `beleg-fehlt:<belegId>`) nennen den
//     Sachverhalt und sollen von jedem Büro-Platz ersetzt werden können — das
//     ist ihre Bauart (repository.js:745 ff., „réémettre à l'identique n'est
//     pas émettre"). Sie bleiben unberührt.
// ============================================================
import { verlaufAkteur } from "../../lib/verlauf.js";
import { istProfil } from "../../lib/roles.js";
import { clean } from "../../lib/format.js";

/** Die Form, in der ein Mitarbeiter sich selbst adressiert. */
export const MA_PRAEFIX = "ma:";
/** Die Formen, in denen die Disposition adressiert wird. */
export const DISPO_ZIEL = "dispo";
export const DISPO_PRAEFIX = "dispo:";

/**
 * Der Absender dieser Sitzung, oder `null` (Bank, Saat, Serverrückspiel).
 *   { art: "dispo", drole }           — ein Profil der Disposition
 *   { art: "ma", drole, maId, marke } — ein Mitarbeiter; `marke` ist `ma:<id>`
 *                                       und `null`, solange keine maId steht.
 */
export function absender(akteur = verlaufAkteur()) {
  const drole = clean(akteur && akteur.drole);
  if (!drole) return null;
  if (istProfil(drole)) return { art: "dispo", drole, maId: null, marke: DISPO_PRAEFIX + drole };
  const maId = clean(akteur && akteur.maId);
  return { art: "ma", drole, maId: maId || null, marke: maId ? MA_PRAEFIX + maId : null };
}

export const E1_ZIEL_REFUS = "Ein Mitarbeiter schickt eine Glocke an die Disposition, an sich selbst oder an den, den der Sachverhalt nennt";

/** Die Form, in der ein Konto unmittelbar adressiert wird. */
export const KONTO_PRAEFIX = "konto:";
/** Der Rundruf an alle Mitarbeiter. */
export const MA_RUNDRUF = MA_PRAEFIX + "*";

/** `ma:<id>` mit einer Kennung dahinter — der Rundruf ist keine. */
function istMaZiel(ziel) {
  return ziel.startsWith(MA_PRAEFIX) && ziel.length > MA_PRAEFIX.length && ziel !== MA_RUNDRUF;
}

// ------------------------------------------------------------
//  WARUM DIESE TÜR EINE VERBOTSLISTE IST UND KEINE ERLAUBNISLISTE.
//
//  Zuerst stand hier die wörtliche Lesart: ein Mitarbeiter darf NUR an
//  `dispo`, `dispo:<drole>` und `ma:<seine eigene id>`. Der Nachbarlauf über
//  die ganze Suite hat gezeigt, was diese Lesart kostet — und zwar gemessen,
//  nicht vermutet:
//
//    [fahrgemeinschaft] notification Error: … — „ma:m07" ist keines von beiden.
//        at Object.sende (notifications/repository.js:1897)
//        at melde (fahrgemeinschaft/repository.js:597)
//
//  GEZÄHLT: 125 Stellen in `src/**` richten eine Glocke an `ma:<id>`, rund 80
//  Typen. Zwei Familien davon gehen von einem Mitarbeiter an einen ANDEREN
//  Mitarbeiter — und beide hat der Inhaber selbst bestellt:
//   · der SCHICHTTAUSCH an den genannten Kollegen (antraege/repository.js:407,
//     1381, 1387): „le collègue nommé n'apprenait rien … il doit répondre
//     AVANT l'Einsatzleitung";
//   · die FAHRGEMEINSCHAFT an Fahrer und Mitfahrer (fahrgemeinschaft/
//     repository.js:636, 640, 1229): „le conducteur attendait au Treffpunkt
//     quelqu'un qui ne viendrait pas".
//  Beide laufen durch ein `melde()` mit `try/catch` und `console.warn`
//  (fahrgemeinschaft:597, antraege:1374). EIN REFUS DORT IST IM BETRIEB STUMM:
//  der Fahrer erführe nie, dass sein Mitfahrer abgesagt hat. Das ist genau
//  das, was der Inhaber ausschließt — nichts darf vergessen werden.
//
//  DIE GEGENPROBE, die zeigt, wo der Entscheid wirklich zielt: es gibt KEINE
//  Maske, in der ein Mitarbeiter eine Glocke selbst verfasst und selbst
//  adressiert. Der einzige frei getextete Typ ist `mitteilung`, und
//  `ereignisse.js:1826` sagt wörtlich „une Mitteilung de la DISPOSITION → le
//  Mitarbeiter visé". Für alles, was ein Mitarbeiter SELBST verfasst, ist
//  „seulement vers la Dispo et vers lui-même" also heute schon wahr. Übrig
//  bleiben nur die Glocken, die DIE APP aus einem Sachverhalt adressiert —
//  und die wörtliche Lesart trifft ausschließlich die.
//
//  ALSO: verboten wird, was der Entscheid als Gefahr nennt und was zählbar
//  ist — der Rundruf, die Kontoform, eine unbekannte Adressform, und eine
//  SELBST VERFASSTE Glocke an einen fremden Mann. Erlaubt bleibt, was die App
//  aus dem Sachverhalt adressiert. Eine vergessene Zeile in einer
//  Verbotsliste lässt eine Glocke durch (Stand von heute); eine vergessene
//  Zeile in einer Erlaubnisliste über 80 Typen verlöre eine — stumm. Von zwei
//  Irrtümern ist der zu wählen, der nichts verschweigt.
//
//  DAS GEWICHT DES ENTSCHEIDS TRÄGT DIE ZWEITE HÄLFTE, „pas d'écrasement
//  entre expéditeurs": die Besitzprüfung im Server (20261031123600), die beim
//  `on conflict … absender_id = excluded.absender_id` verbietet, dass ein
//  Zweiter die Zeile eines Ersten übernimmt. Daran ändert diese Tür nichts.
// ------------------------------------------------------------

// ------------------------------------------------------------
//  DIE BENANNTE AUSNAHME — DIE NOTFALL-GLOCKE (Auflage des Koordinators zu
//  E1, weitergegeben von K1-QCM-LOS-D, #36 20:11:33Z; Konflikt 6532235994).
//
//  N1 / `fix/w1g-notfall-glocke` gibt dem Mitarbeiter eine Glocke an den
//  Sakra DERSELBEN Schicht. Sie steht hier mit ihrem Namen, obwohl die Regel
//  oben sie ohnehin durchließe: die Auflage will die Ausnahme IM CODE sehen,
//  nicht nur im Faden. Sie hängt am TYP, nicht an einer Adressliste — der Typ
//  sagt, WAS die Glocke ist, und nur dieses eine Was überschreitet jede
//  Grenze, die hier je hinzukommt. Sicherheit vor Einschränkung.
//
//  WAS SIE NICHT PRÜFT, und warum nicht: ob der Empfänger wirklich der Sakra
//  dieser Schicht ist. Das weiß der Schirm, der die Glocke anbietet — er
//  stellt nur den Sakra der Schicht hin. Dieselbe Frage hier ein zweites Mal
//  zu beantworten hieße, die Plan-Lesung in das Absender-Tor zu kopieren;
//  zwei Richter über denselben Satz laufen auseinander, und der zweite irrt
//  sich zuerst (dieselbe Begründung wie `belegFehlt`, aufraeumen.js).
// ------------------------------------------------------------
export const NOTFALL_TYP = "ma_notfall";

// ------------------------------------------------------------
//  DIE GLOCKEN, DIE EIN MENSCH SELBST VERFASST. Ihr Text kommt aus einer
//  Eingabe, nicht aus einem Sachverhalt — bei ihnen WÄHLT der Absender den
//  Empfänger, und genau das verbietet der Entscheid. Heute sendet sie nur die
//  Disposition (`mitteilungNotif`, ereignisse.js:1829; `anschlag`,
//  repository.js:138), die Tür trifft also keine lebende Stelle. Sie steht
//  für morgen da: eine Maske, die einem Mitarbeiter das freie Adressieren
//  gäbe, liefe in diesen Refus und nicht an der Grenze vorbei.
// ------------------------------------------------------------
export const SELBST_VERFASSTE_TYPEN = Object.freeze(["mitteilung", "anschlag"]);

/** E1 ① — darf dieser Absender an dieses Ziel? Gibt den Refus, oder `null`.
 *  `n` ist die Glocke: ihr Ziel UND ihr Typ entscheiden. */
export function zielFehler(n, abs = absender()) {
  if (!abs || abs.art !== "ma") return null;      /* Büro und außerhalb einer Sitzung: wie heute */
  const ziel = clean(n && n.an);
  if (!ziel) return null;                          /* ohne Empfänger urteilt `pruefeEmpfaenger` */
  if (ziel === DISPO_ZIEL) return null;
  if (ziel.startsWith(DISPO_PRAEFIX) && ziel.length > DISPO_PRAEFIX.length) return null;
  if (abs.marke && ziel === abs.marke) return null;
  const typ = clean(n && n.typ);
  if (typ === NOTFALL_TYP && istMaZiel(ziel)) return null;   /* die benannte Ausnahme */
  if (ziel === MA_RUNDRUF)
    return `${E1_ZIEL_REFUS} — der Rundruf „${ziel}“ gehört der Disposition.`;
  if (ziel.startsWith(KONTO_PRAEFIX))
    return `${E1_ZIEL_REFUS} — „${ziel}“ ist eine Kontoform und gehört dem Server.`;
  if (!istMaZiel(ziel))
    return `${E1_ZIEL_REFUS} — „${ziel}“ ist keine dieser Adressen.`;
  if (SELBST_VERFASSTE_TYPEN.includes(typ))
    return `${E1_ZIEL_REFUS} — eine selbst verfasste Glocke („${typ}“) geht nicht an „${ziel}“.`;
  return null;
}

// ------------------------------------------------------------
//  WARUM HIER KEIN ZWEITES TOR AUF DIE KENNUNG STEHT (E1 ②).
//
//  Nächstliegender Gedanke: eine feste Id, die ein Mitarbeiter setzt, müsse
//  SEINE Kennung tragen — sonst wäre sie für zwei Absender dieselbe. Richtig
//  als Regel, falsch als Tor, und zwar gemessen: `zuweisungStatusId` fällt
//  ohne `maId` auf den NAMEN zurück (ereignisse.js:388), und die Zeile des
//  Plans führt nicht überall eine `maId` (App.jsx:12920 kennt sie nur aus
//  `z.e.maId`). Ein Tor hier würde dann die Antwort eines Mannes abweisen,
//  um die NIEMAND streitet — und `melde()` (bestaetigung/repository.js:52)
//  verschluckt den Refus in die Konsole: die Einsatzplanung erführe nie,
//  dass er bestätigt hat. Eine verschwiegene Glocke ist schlimmer als die
//  Gefahr, die das Tor abwenden soll.
//
//  DIE REGEL WIRD DESHALB AN IHREN BEIDEN ECHTEN STELLEN DURCHGESETZT:
//   · an der URSACHE — die Id trägt die Person: `zuweisungStatusId`
//     (ereignisse.js:388), `zuweisungStatusWocheId` (:431), und seit diesem
//     Los AUCH die drei Aufrufer in `App.jsx` (5209, 12920, 19882), die sie
//     bisher nicht weitergaben;
//   · am BESITZ — der Server fragt vor dem Schreiben, wem die Zeile mit
//     dieser `quelle_id` gehört (Migration 20261031123600), lässt sie stehen
//     und NENNT den Refus (`fremder_absender`). Dort ist der Besitz bekannt;
//     hier wäre er nur geraten.
// ------------------------------------------------------------
