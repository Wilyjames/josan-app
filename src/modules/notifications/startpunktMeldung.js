// ============================================================
//  QCM B9 (30.10.2026, Entscheid des Inhabers) — DER STARTPUNKT, DEN DER
//  MITARBEITER SELBST ÄNDERT, SAGT SICH WEITER.
//
//  Frage des QCM : « Point de départ changé par le salarié ».
//  Antwort : « a) Tout de suite, avec notification au Carburant et à la Dispo ».
//
//  BEFUND auf der Basis (ad11ace5f) : die erste Hälfte der Antwort stand
//  schon. Der Mitarbeiter pflegt seinen Startpunkt selbst (App.jsx l.21748,
//  Feld « Startpunkt / Adresse »), und die Änderung wirkt SOFORT :
//  `updMe({start:v})` schreibt in die Stammdaten der Disposition
//  (App.jsx l.21578), und der Schirm sagt genau das (l.21684).
//  Die zweite Hälfte fehlte : NIEMAND erfuhr davon. Der Startpunkt ist die
//  Basis der Kraftstoff-Rechnung und der Fahrten der Dispo
//  (fahrgemeinschaft/logic.js l.673 `startpunktVon` → `ma.start`) ; änderte
//  der Mitarbeiter ihn abends, rechnete der Kraftstoff am Morgen weiter mit
//  der alten Adresse, ohne ein Zeichen.
//
//  WARUM EINE EIGENE DATEI UND NICHT `ereignisse.js`. Dort wohnen die
//  Ereignis-Familien der Glocke, und das wäre der nächste Platz gewesen.
//  Aber `ereignisse.js` ist auf ihre Zeilenzahl fixiert : zwei Wächter
//  (verwaltung/__tests__/sim5-schulung-trois-portes-lieu-et-date.test.js und
//  -avis-ort-und-datum.test.js, « PAS TOUCHÉ ») zählen sie und werden rot,
//  sobald eine Zeile dazukommt — sie zitieren die Datei nach Zeilennummer.
//  Eine neue Familie in einer neuen Datei lässt beide Wächter grün und
//  bleibt am selben Ort auffindbar.
//
//  ZWEI EMPFÄNGER, genau die der Antwort : `dispo:kraftstoff` (« Carburant »)
//  und `dispo:einsatzleiter` (« la Dispo »). Dieselbe Paarung nutzt
//  fuhrpark/repository.js l.1548 schon. KEINE Rundsendung an `dispo` : die
//  Wohnanschrift eines Mitarbeiters geht nur an die zwei Stellen, die sie
//  ohnehin lesen (Spalte « Startpunkt », App.jsx l.19328).
//  Jeder bekommt das Ziel, das sein Profil wirklich hat (roles.js
//  DISPO_ALLOW l.279/l.321) : der Einsatzleiter `stamm`, der Kraftstoff
//  `fuel`. So greift kein Rückfall in `sicheresZiel`.
//
//  DATENSCHUTZ : die Meldung nennt die ADRESSE NICHT, nur den Namen und die
//  Tatsache. Wer die Anschrift braucht, liest sie dort, wo er sie heute
//  schon liest. Damit trägt der Speicher der Glocke keine Wohnanschrift.
//  Kein Recht wird angefasst (B9 ist kein ⚠ retrait).
//  Bank : src/__tests__/qcm/b9-startpunkt-sagt-sich-weiter.test.js
// ============================================================
import { clean } from "../../lib/format.js";

/** L'INTERRUPTEUR de B9 — ÉTEINT par défaut (`read_from["ma:startpunkt_meldung"] = "an"`).
 *  Lu par App.jsx au moment du changement ; éteint, aucun avis ne part et le
 *  Startpunkt s'enregistre comme aujourd'hui. Toute lecture ratée vaut AUS. */
export const STARTPUNKT_SCHALTER = "ma:startpunkt_meldung";
/** T44 · kastenKarte (16.11.2026, DIAG) : App.jsx lisait la clé par `kastenKarte(clé) === "an"`,
 *  toujours faux. Lue désormais par schalterAn, derrière une clé de LECTURE neuve, AUS par
 *  défaut (V5 pose déjà ma:startpunkt_meldung « an »). NB : au gel, le seul appel est dans
 *  MaProfil (écran mort, MQ_PROFIL) ; le portage P60 a (M3) doit appeler CETTE fonction. */
export const STARTPUNKT_LESUNG = "ma:startpunkt_meldung_lesung";
/** `lese` = schalterAn (ou un lecteur de banc). Allumé seulement si les DEUX clés valent « an ». */
export function startpunktMeldungAn(lese) {
  try { return lese(STARTPUNKT_SCHALTER) === true && lese(STARTPUNKT_LESUNG) === true; } catch { return false; }
}

/** T44.9 (16.11.2026, décision M6 c97p) — LA SECONDE CLÉ, CELLE DU PROFIL.
 *  `ma:startpunkt_meldung` sera POSÉE en V5 : elle allume la cloche telle que
 *  le train 41 l'a écrite. Le portage de T44.9 branche cette même cloche sur
 *  l'écran VIVANT (ProfilMaquette) ; déployé après la pose de V5, il se serait
 *  allumé tout seul et chaque changement de Startpunkt aurait sonné chez tout
 *  le monde, sans que personne ne l'ait demandé.
 *  La cloche du profil exige donc LES DEUX clés à « an ». Celle-ci est neuve
 *  et AUS : tant qu'elle n'est pas posée, la pose de V5 ne change RIEN pour
 *  l'écran vivant. Fiche : docs/schalter/ma.startpunkt_meldung.md.
 */
export const STARTPUNKT_PROFIL_SCHALTER = "ma:startpunkt_meldung_profil";

export const STARTPUNKT_EMPFAENGER = Object.freeze([
  ["dispo:kraftstoff", "fuel"],
  ["dispo:einsatzleiter", "stamm"],
]);

/** B9 — « sofort, mit Meldung an Kraftstoff und Dispo ». Reine Nutzlasten ;
 *  `notificationsRepository.sendeAlle` verschickt sie. Ohne Namen oder ohne
 *  Kennung gibt es nichts zu melden : dann eine leere Liste, nie ein halbes
 *  Ereignis. */
export function startpunktGeaendertNotif({ ma = null, name = null, zeit = null } = {}) {
  const wer = clean(name) || clean(ma && (ma.name || ma.anzeigename));
  const kennung = clean(ma && ma.id) || wer;
  if (!wer || !kennung) return [];
  const marke = clean(zeit) || "";
  return STARTPUNKT_EMPFAENGER.map(([an, view]) => ({
    id: `startpunkt:${kennung}:${marke}:${an}`,
    an,
    typ: "startpunkt_geaendert",
    prioritaet: "wichtig",
    titel: "Startpunkt geändert",
    text: `${wer} hat den eigenen Startpunkt geändert. Die Änderung gilt sofort —`
      + " die neue Adresse steht in den Stammdaten.",
    ziel: { view },
  }));
}

// ------------------------------------------------------------
//  T44.9 · PORTAGE MQ_PROFIL — P60 (a). La DÉCISION d'envoyer, sortie de
//  l'écran pour être mesurable sans monter le profil entier.
//
//  ⚠ CE QUE LA SOURCE FAISAIT, ET QUI NE POUVAIT PAS MARCHER. L'écran mort
//  (App.jsx, MaProfil) lisait `kastenKarte(STARTPUNKT_SCHALTER) === "an"`.
//  `readFromKarte()` ne prend AUCUN argument : elle rend la CARTE. La
//  comparaison d'un objet à "an" est toujours fausse — la cloche n'aurait
//  jamais sonné, même la clé allumée. On lit donc la carte PUIS la clé,
//  comme partout ailleurs (App.jsx l.2601, l.4040).
//
//  Toute lecture ratée, et tout envoi qui tombe, valent AUS : le profil ne
//  tombe jamais parce qu'un avis n'est pas parti. Rend le nombre d'avis mis
//  en route (0 = rien n'est parti).
// ------------------------------------------------------------
export function startpunktMeldungSenden({ ma = null, name = null, zeit = null, karte = null, senden = null } = {}) {
  try {
    const k = (typeof karte === "function" ? karte() : karte) || {};
    if (k[STARTPUNKT_SCHALTER] !== "an") return 0;
    if (k[STARTPUNKT_PROFIL_SCHALTER] !== "an") return 0;   //  T44.9 : les DEUX, jamais une seule
    const avis = startpunktGeaendertNotif({ ma, name, zeit });
    if (!avis.length || typeof senden !== "function") return 0;
    const p = senden(avis);
    if (p && typeof p.catch === "function") p.catch((err) => console.warn("[b9] startpunkt", err));
    return avis.length;
  } catch (err) { console.warn("[b9] startpunkt", err); return 0; }
}
