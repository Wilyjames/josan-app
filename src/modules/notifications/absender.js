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

export const E1_ZIEL_REFUS = "Ein Mitarbeiter schickt eine Glocke nur an die Disposition oder an sich selbst";
export const E1_ID_REFUS = "Eine Glocke mit fester Kennung muss ihren Absender nennen";

// ------------------------------------------------------------
//  DIE BENANNTE AUSNAHME — DIE NOTFALL-GLOCKE (Auflage des Koordinators zu
//  E1, weitergegeben von K1-QCM-LOS-D, #36 20:11:33Z; Konflikt 6532235994).
//
//  N1 / `fix/w1g-notfall-glocke` gibt dem Mitarbeiter eine Glocke an den
//  Sakra DERSELBEN Schicht — ein anderer Mitarbeiter also, Adresse
//  `ma:<id>`. Genau diese Adresse verbietet E1. Die Ausnahme steht hier mit
//  ihrem Namen, und sie hängt am TYP, nicht an einer Adressliste: der Typ
//  sagt, WAS die Glocke ist, und nur dieses eine Was darf die Grenze
//  überschreiten. Sicherheit vor Einschränkung.
//
//  WAS SIE NICHT PRÜFT, und warum nicht: ob der Empfänger wirklich der Sakra
//  dieser Schicht ist. Das weiß der Schirm, der die Glocke anbietet — er
//  stellt nur den Sakra der Schicht hin. Dieselbe Frage hier ein zweites Mal
//  zu beantworten hieße, die Plan-Lesung in das Absender-Tor zu kopieren;
//  zwei Richter über denselben Satz laufen auseinander, und der zweite irrt
//  sich zuerst (dieselbe Begründung wie `belegFehlt`, aufraeumen.js).
// ------------------------------------------------------------
export const NOTFALL_TYP = "ma_notfall";

/** E1 ① — darf dieser Absender an dieses Ziel? Gibt den Refus, oder `null`.
 *  `n` ist die Glocke: ihr Ziel UND ihr Typ entscheiden (Notfall-Ausnahme). */
export function zielFehler(n, abs = absender()) {
  if (!abs || abs.art !== "ma") return null;      // Büro und außerhalb einer Sitzung: wie heute
  const ziel = clean(n && n.an);
  if (!ziel) return null;                          // ohne Empfänger urteilt `pruefeEmpfaenger`
  if (ziel === DISPO_ZIEL) return null;
  if (ziel.startsWith(DISPO_PRAEFIX) && ziel.length > DISPO_PRAEFIX.length) return null;
  if (abs.marke && ziel === abs.marke) return null;
  if (clean(n && n.typ) === NOTFALL_TYP && ziel.startsWith(MA_PRAEFIX)
      && ziel.length > MA_PRAEFIX.length && ziel !== MA_PRAEFIX + "*") return null;
  return `${E1_ZIEL_REFUS} — „${ziel}“ ist keines von beiden.`;
}

/** E1 ② — eine feste Id, die ein Mitarbeiter setzt, muss seine Kennung
 *  tragen; sonst wäre sie für zwei Absender dieselbe. Ohne Id (die App
 *  erfindet dann eine frische) ist nichts zu überschreiben. */
export function idFehler(n, abs = absender()) {
  if (!abs || abs.art !== "ma") return null;
  const id = clean(n && n.id);
  if (!id) return null;
  if (!abs.maId) return null;                      // ohne eigene Kennung nichts zu prüfen
  return id.includes(abs.maId) ? null
    : `${E1_ID_REFUS} — „${id}“ nennt ${abs.maId} nicht.`;
}

/** Die beiden Urteile in einem: der erste Refus, oder `null`. */
export function absenderFehler(n, abs = absender()) {
  return zielFehler(n, abs) || idFehler(n, abs);
}
