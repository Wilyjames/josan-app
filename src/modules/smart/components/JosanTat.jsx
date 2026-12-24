// S5, 24.12.2026 (Smart zu Ende) — « JOSAN MACHT ES » : die zweite Taste einer Sache. « Öffnen » führt hin ; diese hier erledigt den nächsten Schritt gleich an Ort und Stelle.
//   · die Sache ist deine, und eine Person muss etwas schicken oder antworten : Josan fragt sie (Vorschau, dann « Senden ») ;
//   · die Sache liegt bei einem anderen Profil : « Schick das an … » (dieselbe Tür wie im Prüfassistenten).
// Nichts geht ohne einen Klick auf « Senden » hinaus ; das Recht prüft der Server. Keine Aufgabe für Josan : nichts wird gezeigt. Nie im Konto eines Mitarbeiters.
// Die Karten selbst kommen erst, wenn es etwas zu tun gibt : ein Mitarbeiter-Konto lädt sie nie.
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { tatVon } from "../josanTat.js";

const Karte = faul(() => import("./JosanTatKarte.jsx"), { still: true });

export default function JosanTat({ e, klasse, akteur = verlaufAkteur() }) {
  const t = akteur ? tatVon(e, akteur.drole) : null; if (!t) return null;
  return <Karte t={t} akteur={akteur} klasse={klasse} />;
}
