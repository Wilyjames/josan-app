// « Wer ist da? » · was der Woche fehlt. Gerechnet wird in lib/verfuegbarkeit/mangel1226.js, dieselbe Zahl wie beim Zwilling ; hier nur die Eingabe und die Worte. Erst geladen, wenn die Feuille offen ist.
//  Gezählt werden Schichten (eine Person, ein Tag). Hat für die Woche noch niemand etwas gesagt, gelten die Zahlen von heute, und die Feuille sagt nichts.
import { bedarfsprognose } from "../../lib/bedarfsprognose.js";
import { funktionsName } from "../../lib/funktionen.js";
import { mangelKurz } from "../../lib/verfuegbarkeit/mangel1226.js";
import { werDaSetzen } from "../../lib/verfuegbarkeit/wirksam1226.js";
import { ohneFunktionText } from "../zwillingRegler/verhalten/mangelSicht1226.js";

const L = (x) => (Array.isArray(x) ? x : null);
export function mangelDerWoche({ woche, stand, weeks, sd, verf, antraege, qualis, vw, jetzt = new Date() }, { prognose = bedarfsprognose } = {}) {
  if (stand) werDaSetzen({ zeilen: stand.zeilen, geprueft: stand.geprueft, von: stand.von, bis: stand.bis });
  const lesbar = vw && !vw.laedt && !vw.lesefehler ? vw : null;
  const r = prognose({ weeks: L(weeks), sd: sd || null, verf: verf || null, antraege: L(antraege), schulungen: lesbar ? L(lesbar.schulungen) : null, maDokumente: lesbar ? L(lesbar.maDokumente) : null, dokumentTypen: lesbar ? L(lesbar.dokumentTypen) : null, qualis: L(qualis), projekte: null, jetzt, maFunktionen: (vw && vw.maFunktionen) || null });
  const w = (r.mangel || []).find((x) => x.montag === woche); if (!w || !w.gesagt) return null;
  const k = mangelKurz(w); return { ...k, jeFunktion: k.jeFunktion.map((f) => ({ ...f, funktion: funktionsName(f.funktion) || f.kurz })), noch: ohneFunktionText(w) };
}
