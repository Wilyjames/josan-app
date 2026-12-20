// ============================================================
//  HF-TEXTE · Abläufe neu (14.12.2026, mission DOK d'après l'inventaire d'AUTO-TERRAIN be21732483) — clé client
//  `zwilling:ablaeufe_neu_1214`. Fiche : docs/schalter/zwilling-ablaeufe-neu-1214.md.
//  L'onglet « Abläufe » de Tagesberichte Team devient « Entscheidungen & Abläufe » de la Leitung :
//   (a) « Steuern » et « So entscheidet das Netz » (Stufen) — doublés au Regler — cèdent la place à deux liens clairs
//       (Regler › Übersicht › Erweitert ; Regler › Selbstständigkeit) ; « Was ist das hier? » réécrit (plus de « Testbetrieb ») ;
//       l'Expertenansicht, « Lohn entscheidest immer du » et « Automatik fortsetzen » (s'il est là) restent ;
//   (b) « Wartet auf dich » est REGROUPÉ par nature (« 24 × Tankbeleg-Mahnungen · Alle ansehen / Alle bestätigen ») ;
//       « Alle bestätigen » ne fait QUE ce que ferait « Ja » ligne par ligne (même porte, une décision à la fois, arrêt au
//       premier refus), après une confirmation ; une nature « Lohn » ne se confirme jamais en bloc ;
//   (c) les renvois vers l'onglet (« Zu den Vorschlägen », « Was wäre, wenn? — im Netz ») l'ouvrent vraiment.
//  (a)(b) seulement pour un profil qui atteint Regler › Erweitert (eineSeiteRueckbauAn) : sinon personne ne perd rien.
//  AUS (absente, « aus », autre valeur, carte illisible) : l'écran d'aujourd'hui, au caractère près.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { eineSeiteRueckbauAn } from "../eineSeiteRueckbau/schalter.js";
import { zielSetzen, zielNehmen, zuSchirm, ZIEL_EREIGNIS } from "../../suche/ziel.js";

export const ABLAEUFE_NEU_SCHALTER = "zwilling:ablaeufe_neu_1214";
export const ABLAUF_VIEW = "tagesberichte_team";
export const ABLAUF_REITER_KEY = "ablauf";
const SIM_KEY = "zwilling:sim_absicht";   // le même tiroir que q6/simAbsicht.js (l'onglet du Regler à ouvrir, une fois)

const txt = (v) => (v == null ? "" : String(v).trim());

/** Seul « an » allume. */
export function ablaeufeNeuAn() {
  try { return schalterAn(ABLAEUFE_NEU_SCHALTER) === true; } catch { return false; }
}
/** (a)(b) : la clé ET la section « Erweitert » de la Steuerung atteignable pour ce profil (eineSeiteRueckbauAn : page unique,
 *  rückbau et menu « Regler ») — sinon les réglages n'auraient pas d'autre place et l'écran reste celui d'hier. */
export function ablaeufeNeuHier(drole) {
  try { return ablaeufeNeuAn() && eineSeiteRueckbauAn(drole) === true; } catch { return false; }
}

export const ABLAEUFE_TEXT = Object.freeze({
  reiter: "Entscheidungen & Abläufe",
  bereich_unter: "Entscheidungen des Netzes, laufende Abläufe und Probleme.",
  was: "Hier entscheidest du, was das Netz vorschlägt: gleiche Vorschläge sind nach Art gebündelt. Darunter siehst du, welche Abläufe gerade laufen und wo etwas hängt. Die Einstellungen des Netzes und seine Stufen stehen in der Zwilling-Steuerung.",
  links_titel: "Einstellungen des Netzes",
  links_satz: "Pause, „Alles prüfen“, Einstufen und die Stufen des Netzes stellst du in der Zwilling-Steuerung ein – mit derselben Wirkung wie bisher hier.",
  zum_erweitert: "Steuerung öffnen",
  zum_erweitert_wo: "Zwilling-Steuerung › Übersicht › Erweitert",
  zum_selbst: "Selbstständigkeit öffnen",
  zum_selbst_wo: "Zwilling-Steuerung › Selbstständigkeit",
  experten_wo: "Vorlagen, laufende Abläufe und alle Vorschläge einzeln",
  alle_ansehen: "Alle ansehen",
  alle_zu: "Weniger anzeigen",
  alle_ok: "Alle bestätigen",
  alle_folge: "„Alle bestätigen“ sagt zu jedem Eintrag einzeln „Ja“ – genau wie die Knöpfe in der Liste.",
  lohn_einzeln: "Lohn entscheidest immer du – hier nur einzeln.",
  frage_titel: "Alle bestätigen?",
  frage_text: (n, titel) => `${n} × „${titel}“: Für jeden Eintrag wird „Ja“ gesagt, einer nach dem anderen. Beim ersten Fehler wird angehalten; der Rest bleibt offen.`,
  frage_ok: "Ja, alle bestätigen",
  ja: "Ja",
  nein: "Nein",
});

/** Le message après « Alle bestätigen ». */
export function naturAlleText(ok, gesamt) {
  if (ok === gesamt) return ok === 1 ? "1 Eintrag bestätigt." : `${ok} Einträge bestätigt.`;
  return `${ok} von ${gesamt} bestätigt. Der Rest bleibt offen – bitte erneut versuchen.`;
}

// Le nom d'une nature : les sources connues, en allemand simple ; sinon le nom du Ablauf.
const QUELLE_NAME = Object.freeze({
  "glocke:tankbeleg_mahnung": "Tankbeleg-Mahnungen",
  "glocke:tankbeleg_eingereicht": "Eingereichte Tankbelege",
  "glocke:fz_protokoll": "Fahrzeug-Protokolle",
  "glocke:fahrzeug_entzogen": "Entzogene Fahrzeuge",
  "glocke:ln_eingereicht": "Eingereichte Leistungsnachweise",
});
// Le geste du moteur se lit à son icône (motorKarte, netzCockpit.js : une icône par action, rien d'autre ne la change).
const MOTOR_NATUR = Object.freeze({ "🔔": ["erinnern", "Erinnerungen"], "➡️": ["weitergeben", "Weitergaben"], "🚀": ["starten", "Abläufe starten"],
  "🏁": ["schliessen", "Schritte abschließen"], "✔️": ["pruefen", "Prüfungen"] });

/** La nature d'une carte « Wartet auf dich » → { key, titel, lohn } ; null : la carte reste seule. */
export function naturVon(k) {
  if (!k || typeof k !== "object") return null;
  if (k.quelle === "vorschlag") {
    const roh = k.roh && typeof k.roh === "object" ? k.roh : {};
    const q = txt(roh.quelle);
    const titel = QUELLE_NAME[q] || (txt(k.ablauf) ? `Vorschläge zu „${txt(k.ablauf)}“` : "Weitere Vorschläge");
    return { key: `v:${q || txt(roh.ablauf_id)}:${txt(roh.tun)}`, titel, lohn: false };
  }
  if (k.quelle === "motor") {
    const [art, titel] = MOTOR_NATUR[k.ic] || MOTOR_NATUR["✔️"];
    const lohn = k.stufe === "lohn";
    return { key: `m:${art}${lohn ? ":lohn" : ""}`, titel: lohn ? `${titel} (Lohn)` : titel, lohn };
  }
  return null;
}

/**
 * Les cartes → la même liste, où chaque nature d'au moins deux cartes devient UNE entrée
 * { natur: true, key, karten, titel, lohn, ic, … } à la place de la première. Les autres : inchangées, même ordre.
 */
export function nachNatur(karten) {
  const xs = Array.isArray(karten) ? karten : [];
  const gruppen = new Map();
  for (const k of xs) { const n = naturVon(k); if (n) gruppen.set(n.key, { ...n, karten: [...((gruppen.get(n.key) || {}).karten || []), k] }); }
  const raus = []; const fertig = new Set();
  for (const k of xs) {
    const n = naturVon(k);
    const g = n ? gruppen.get(n.key) : null;
    if (!g || g.karten.length < 2) { raus.push(k); continue; }
    if (fertig.has(g.key)) continue;
    fertig.add(g.key);
    raus.push(Object.freeze({ natur: true, key: `n:${g.key}`, karten: g.karten, titel: g.titel, lohn: g.lohn, ic: g.karten[0].ic, stufe: g.karten[0].stufe,
      jaGesperrt: g.karten.some((x) => x.jaGesperrt), gesperrtText: (g.karten.find((x) => x.jaGesperrt) || {}).gesperrtText || "" }));
  }
  return raus;
}

/**
 * « Alle bestätigen » : pour chaque carte, EXACTEMENT le geste de « Ja » (NetzCockpit : annehmen pour une proposition,
 * leitungRepo.entscheiden({ ref, wahl: "ja" }) pour un geste du moteur), une à la fois ; au premier refus on s'arrête.
 */
export async function naturAlleTun(g, { annehmen, annehmenArgs = {}, leitungRepo, weg = () => {}, istFehler = () => false } = {}) {
  const karten = g && Array.isArray(g.karten) ? g.karten : [];
  if (g && g.lohn) return { fehler: "lohn", fehlerText: ABLAEUFE_TEXT.lohn_einzeln };
  let ok = 0;
  for (const x of karten) {
    let r;
    try { r = x.quelle === "vorschlag" ? await annehmen({ vorschlag: x.roh, ...annehmenArgs }) : await leitungRepo.entscheiden({ ref: x.ref, wahl: "ja" }); } catch { r = null; }
    if (!r || r.refus || istFehler(r)) break;
    ok += 1;
    weg(x.key);
  }
  return ok === karten.length ? { alle: ok } : { fehler: "x", fehlerText: naturAlleText(ok, karten.length) };
}

/** Le nom de l'onglet et de la bande : AN « Entscheidungen & Abläufe » ; AUS : l'objet d'hier, tel quel. */
export function ablaufReiterNeu(reiter) {
  if (!ablaeufeNeuAn() || !reiter || typeof reiter !== "object") return reiter;
  if ("label" in reiter) return Object.freeze({ ...reiter, label: ABLAEUFE_TEXT.reiter });
  if ("titel" in reiter) return Object.freeze({ ...reiter, titel: ABLAEUFE_TEXT.reiter, unter: ABLAEUFE_TEXT.bereich_unter });
  return reiter;
}

/** (c) À l'ouverture de Tagesberichte Team (ou sur ZIEL_EREIGNIS / popstate) : « ablauf » si un renvoi l'a demandé ; sinon `sonst`. */
export function ablaufZielNehmen(sonst) {
  if (!ablaeufeNeuAn()) return sonst;
  try { const z = zielNehmen(ABLAUF_VIEW); return z && z.schluessel === ABLAUF_REITER_KEY ? ABLAUF_REITER_KEY : sonst; } catch { return sonst; }
}
/** (c) « Was wäre, wenn? — im Netz » (bande du Zwilling) : noter l'onglet avant d'ouvrir l'écran. AUS : rien. */
export function ablaufSimSetzen(sim) {
  if (!ablaeufeNeuAn() || !sim || sim.view !== ABLAUF_VIEW) return false;
  zielSetzen(ABLAUF_VIEW, ABLAUF_REITER_KEY);
  try { window.dispatchEvent(new CustomEvent(ZIEL_EREIGNIS)); } catch { /* l'écran lit la cible en s'ouvrant */ }
  return true;
}

/** Les deux liens : ouvrir la Zwilling-Steuerung sur son onglet (« uebersicht » : Erweitert ; « autonomie » : Selbstständigkeit). */
export function zumRegler(tab) {
  const t = tab === "autonomie" ? "autonomie" : "uebersicht";
  try { sessionStorage.setItem(SIM_KEY, t); } catch { /* sans stockage : la Steuerung s'ouvre sur son premier onglet */ }
  try { return zuSchirm("zwilling_regler", t === "uebersicht" ? "zwilling.regler.erweitert" : ""); } catch { return "weg"; }
}
/** Lu par q6/simAbsicht.js : les onglets que ces liens peuvent demander (clé AN seulement). */
export const REGLER_TABS_NEU = Object.freeze(["uebersicht", "autonomie"]);
