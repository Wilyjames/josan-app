// ============================================================
//  HOTFIX 15.12 (propriétaire) — clé client `hotfix:einsatz_ruhig_1215`. Fiche : docs/schalter/hotfix-einsatz-ruhig-1215.md.
//  Ses mots : « les 2 ci c est fait too much.. tu dois trouver une façon de donner l'info sans surmener le
//  einsatzplanung » ; puis « ça a sa place, l'info est essentielle... mais on ne doit pas trop souffrir pour arriver
//  au planning ».
//  SEULEMENT les deux cartes du Zwilling au-dessus du Wochenplan (même endroit) :
//   · « Abdeckung der nächsten Wochen » (zwilling.plan-abdeckung) ;
//   · « Ablauf der nächsten Woche » (zwilling.plan-ablauf).
//  Chaque carte devient UNE ligne : une phrase qui dit l'essentiel, au plus une ligne de contexte, au plus un bouton ;
//  tout le détail d'aujourd'hui (tuiles, ligne KW, modèle, les 4 étapes, « Warum? ») reste derrière « Details »,
//  replié. Rien n'est recalculé : les phrases sont faites des chiffres de la MÊME source (abdeckung4Wochen →
//  abdeckungBefund, planAblaufBefund), aucun chiffre nouveau.
//  Logique PURE (aucune lecture, aucune écriture). AUS (absente, « aus », autre valeur, carte illisible) : jamais
//  appelée — l'app d'aujourd'hui, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const HF_EINSATZ_RUHIG_SCHALTER = "hotfix:einsatz_ruhig_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function einsatzRuhigAn() {
  try { return schalterAn(HF_EINSATZ_RUHIG_SCHALTER) === true; } catch { return false; }
}

const plural = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const kwText = (w) => `KW ${String(w.kw).padStart(2, "0")}`;
const sicherVon = (w) => (Number.isFinite(w.defizitSicher) ? w.defizitSicher : Math.max(0, (w.defizit || 0) - (w.unsicher || 0)));
const summe = (o) => Object.values(o || {}).reduce((s, n) => s + (Number(n) > 0 ? Number(n) : 0), 0);

/** Les personnes sans réponse sur l'horizon, une fois chacune (la même règle que la tuile d'aujourd'hui). */
function ohneRueckmeldung(wochen) {
  const k = new Set();
  for (const w of wochen) for (const p of w.ohneRueckmeldung || []) k.add(p.k);
  return k.size;
}

/** Les Personen-Tage dont les motifs se recouvrent : la somme des motifs moins le total « noch offen » (0 si aucun). */
export function ueberschneidung(w) {
  const u = Number(w && w.unsicher) || 0;
  const g = summe(w && w.unsicherGrund);
  return u > 0 && g > u ? g - u : 0;
}

// ------------------------------------------------------------------------------------------------
//  Abdeckung der nächsten Wochen
// ------------------------------------------------------------------------------------------------
/**
 * Le Befund d'aujourd'hui (`abdeckungBefund`) et son entrée → le même Befund, plus `kurz1215` :
 *   { satz, kontext, ton: "ok" | "orange" | "rot" | "neutral", aktion }.
 * Le détail est celui d'aujourd'hui ; seule la ligne d'une semaine dont les motifs se recouvrent le dit (« darunter »,
 * et une ligne « Warum? »), pour qu'aucune addition fausse ne soit lue.
 */
export function abdeckungRuhig(befund, { abdeckung = null } = {}) {
  if (!befund || typeof befund !== "object") return befund;
  const wochen = abdeckung && Array.isArray(abdeckung.wochen) ? abdeckung.wochen : [];
  const fehlend = abdeckung && Array.isArray(abdeckung.fehlend) ? abdeckung.fehlend : [];
  if (befund.ruhig || !wochen.length) {
    const gemessen = !!abdeckung && abdeckung.stand !== "nicht_gemessen" && !fehlend.includes("stammdaten") && wochen.length > 0;
    return { ...befund, kurz1215: { satz: befund.ruhigText || befund.titel || "", kontext: "", ton: gemessen ? "ok" : "neutral", aktion: null } };
  }
  const offen = wochen.filter((w) => sicherVon(w) > 0);
  const unsicher = wochen.filter((w) => (w.unsicher || 0) > 0);
  const verfNichtGelesen = fehlend.includes("verf");
  const ohne = ohneRueckmeldung(wochen);
  const eineOffen = unsicher.length === 1 ? unsicher[0] : null;
  const rueck = verfNichtGelesen ? "Verfügbarkeit nicht gelesen"
    : ohne ? `${plural(ohne, "Person hat", "Personen haben")} ihre Verfügbarkeit noch nicht bestätigt`
      : eineOffen ? `${kwText(eineOffen)}: ${plural(eineOffen.unsicher, "Personen-Tag", "Personen-Tage")} noch offen`
        : unsicher.length ? "noch offene Personen-Tage stehen in den Details" : "";
  let satz, kontext = "", ton;
  if (offen.length) {
    satz = befund.titel;
    kontext = rueck;
    ton = "rot";
  } else {
    const nur = wochen.filter((w) => (w.defizit || 0) > 0);
    const w = nur.length === 1 ? nur[0] : wochen.length === 1 ? wochen[0] : null;
    satz = w ? `${kwText(w)}: ${w.bedarf === 1 ? "der 1 Schichttag" : `alle ${w.bedarf} Schichttage`} besetzbar` : befund.ruhigText || befund.titel;
    if (rueck) satz += ` · ${rueck}`;
    if (w && (w.unsicher || 0) > 0) kontext = `Sicher verfügbar: ${plural(w.kapazitaet || 0, "Personen-Tag", "Personen-Tage")} · noch offen: ${plural(w.unsicher, "Personen-Tag", "Personen-Tage")} (${kwText(w)})`;
    ton = unsicher.length || verfNichtGelesen ? "orange" : "ok";
  }
  // la ligne de semaine du détail : des motifs qui se recouvrent ne s'additionnent pas
  const zeilen = (befund.zeilen || []).map((z) => {
    const w = wochen.find((x) => `${x.isoJahr || ""}-${x.kw}` === z.key);
    const doppelt = w ? ueberschneidung(w) : 0;
    if (!doppelt) return z;
    const darunter = (t) => String(t || "").replace(/ \((?=[^()]*\)$)/, " (darunter ");
    const knoepfe = z.knoepfe && z.knoepfe.nach ? { knoepfe: { ...z.knoepfe, nach: darunter(z.knoepfe.nach) } } : {};
    return { ...z, ...(z.grund ? { grund: darunter(z.grund) } : {}), ...knoepfe, warum: [...(z.warum || []), `Die Gründe überschneiden sich: ${plural(doppelt, "Personen-Tag hat", "Personen-Tage haben")} zwei Gründe oder ${doppelt === 1 ? "zählt" : "zählen"} an dem Tag für eine andere Funktion schon als verfügbar. In „noch offen“ zählt jede Person je Tag nur einmal (${plural(w.unsicher, "Personen-Tag", "Personen-Tage")}).`] };
  });
  return { ...befund, zeilen, kurz1215: { satz, kontext, ton, aktion: befund.aktion || null } };
}

// ------------------------------------------------------------------------------------------------
//  Ablauf der nächsten Woche
// ------------------------------------------------------------------------------------------------
/**
 * Le Befund d'aujourd'hui (`planAblaufBefund`) → le même, plus `kurz1215`. La phrase : l'étape la plus urgente
 * (rot, puis orange), dans ses propres mots ; « nicht prüfbar » et « nicht gemessen » n'apparaissent jamais hors du
 * détail. Le bouton : celui d'aujourd'hui (la semaine existe) ; sinon, si la semaine n'est pas angelegt, le geste
 * existant « + Woche » du Wochenplan (aller au champ, rien n'est créé d'ici).
 */
export function ablaufRuhig(befund) {
  if (!befund || typeof befund !== "object") return befund;
  if (befund.ruhig) {
    const gemessen = !/nicht gemessen/.test(String(befund.ruhigText || befund.titel || ""));
    return { ...befund, kurz1215: { satz: befund.ruhigText || befund.titel || "", kontext: "", ton: gemessen ? "ok" : "neutral", aktion: null } };
  }
  const zeilen = befund.zeilen || [];
  const erste = zeilen.find((z) => z.ton === "rot") || zeilen.find((z) => z.ton === "orange") || null;
  const kw = (/^KW \d+/.exec(String(befund.titel || "")) || [""])[0];
  const zahl = (i) => { const z = (befund.zahlen || [])[i]; return z && Number.isFinite(z.n) ? z.n : 0; };
  const offen = zahl(0), spaet = zahl(1);
  let satz = befund.titel || "", aktion = befund.aktion || null;
  const nichtAngelegt = !!erste && erste.key === "s1" && erste.was === "nicht im Plan";
  if (nichtAngelegt) satz = `${kw} ist noch nicht angelegt`;
  else if (erste && erste.ton !== "rot" && erste.grund) satz = `${kw}: ${String(erste.grund).replace(/^[^—]*—\s*/, "")}`;
  if (nichtAngelegt && !aktion) aktion = { text: "Zu „+ Woche“", anker: "zwilling.plan-ablauf-anlegen", wohin: "anlegen", title: `Springt zu „+ Woche“ im Wochenplan — dort ${kw} anlegen.` };
  const mehr = offen + (spaet ? 1 : 0) > 1;
  const kontext = mehr ? [offen ? `${plural(offen, "Schritt", "Schritte")} offen` : "", spaet ? `${spaet} verspätet` : ""].filter(Boolean).join(" · ") : "";
  return { ...befund, kurz1215: { satz, kontext, ton: spaet ? "rot" : "orange", aktion } };
}
