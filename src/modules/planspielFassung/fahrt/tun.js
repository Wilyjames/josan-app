// PLANSPIEL-FASSUNG · FAHRT (L15) — une question → une réponse : le droit, la lecture (gardée une minute), le calcul. Sans écran.
import { ansichtenVon } from "../../../lib/roles.js";
import { heuteIso } from "../../../lib/dates.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { fahrtErlaubt } from "../../planspiel1215/host/fahrtAnalyseOrt1222.js";
import { KANAL, VERSION } from "../geste/vertrag.js";
import { antwortBauen } from "./vertrag.js";

export const FRISCH_MS = 60000, KEIN_RECHT = "Fahrgemeinschaften sind für dein Profil nicht offen.";
const darfJetzt = () => { try { return fahrtErlaubt(ansichtenVon((verlaufAkteur() || {}).drole)); } catch { return false; } };
const lesenJetzt = (x) => import("../../planspiel1215/host/fahrtAnalyseLesen1222.js").then((m) => m.fahrtLesen(x));

/** Une question → une réponse. `halter` garde la dernière lecture : { weeks, sd, am, lauf }. Portes (`darf`, `lesen`, `jetzt`) pour les bancs. */
export async function fahrtBeantworten(frage, halter, { weeks, sd, darf = darfJetzt, lesen = lesenJetzt, jetzt = Date.now, heute = heuteIso }) {
  if (!darf()) return { kanal: KANAL, v: VERSION, art: "fahrt-antwort", ruf: frage.ruf, stand: "abgelehnt", satz: KEIN_RECHT };
  if (frage.neu || !halter.lauf || halter.weeks !== weeks || halter.sd !== sd || jetzt() - halter.am >= FRISCH_MS)
    Object.assign(halter, { weeks, sd, am: jetzt(), lauf: Promise.resolve().then(() => lesen({ weeks, sd })).catch(() => ({ fehlt: ["Fahrgemeinschaft"] })) });
  const { lauf, am } = halter, d = await lauf;
  if (d && d.fehlt && d.fehlt.length && halter.lauf === lauf) halter.lauf = null;   // une lecture tombée n'est pas gardée
  try { return antwortBauen(frage, d, { heute: heute(), um: new Date(am).toISOString() }); }
  catch (e) { console.warn("[planspiel] Fahrten nicht gerechnet", e); return { kanal: KANAL, v: VERSION, art: "fahrt-antwort", ruf: frage.ruf, stand: "ungelesen", satz: "Die Fahrten ließen sich nicht rechnen." }; }
}
