// ============================================================
//  PLAN 1222 · REGLER — D'OÙ VIENT UN OBJECTIF ET QUAND IL PEUT CHANGER (audit du 22.12 : AU-5.8, AU-9.7). PUR.
//   · herkunftSatz : l'origine et sa date, pour chaque réglage ;
//   · zielAuskunft : pour un maillon, l'origine parmi les six, sa date, la valeur atteignable, le délai habituel entre le fait et
//     sa mesure. Un objectif du contrat reste, même si le plan ne l'atteint pas : il n'est jamais proposé plus bas ;
//   · zielRegeln : les règles avant que le Zwilling propose un nouvel objectif (mesuré récemment, une action utile, pas de geste
//     trop frais, quatre semaines tenues) et la cause en cas d'échec. `darfVorschlagen` : toutes les gardes sont tenues.
//  Rien n'est recalculé : le Soll, l'atteignable et les quatre semaines viennent du Leitstand (sollBewertung), le reste du stand.
// ============================================================
import { HERKUNFT_TEXT } from "./_vertrag.js";
import { FRIST, prozentText } from "./namen.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const fin = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const R1 = (x) => Math.round(x * 10) / 10;
const TAG_MS = 86400000;
/** ISO (jour, ou instant lu à Berlin) → TT.MM.JJJJ ; "" si ce n'est pas une date. */
export function tagText(iso) {
  const s = String(iso || "");
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.split("-").reverse().join(".");
  const t = Date.parse(s);
  return Number.isFinite(t) ? new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(t)) : "";
}
const zahlText = (n) => String(R1(n)).replace(".", ",");
/** Des heures en mots ; à partir de deux jours : en jours. */
export const wartezeitText = (h) => (h >= 48 ? `${zahlText(h / 24)} Tage` : R1(h) === 1 ? "1 Stunde" : `${zahlText(h)} Stunden`);

export function herkunftSatz(heute) {
  if (!heute || heute.nichtGelesen || !heute.herkunft) return "";
  const am = tagText(heute.seit), t = heute.herkunft.text;
  return `${t}${am ? (heute.herkunft.key === "leitung" ? ` am ${am}` : `, Stand ${am}`) : ""}.`;
}

const gliedVon = (stand, nr) => liste(stand && stand.glieder).find((g) => g && g.nr === nr) || null;
/** Le Soll du contrat ou des Fristen, tel que l'état commun l'applique cette semaine ; null : une autre origine vaut. */
export function sollAusStand(stand, nr) {
  const g = gliedVon(stand, nr), m = g && g.messung, h = m && m.sollHerkunft, eins = gliedVon(stand, 1), basis = fin(eins && eins.messung && eins.messung.ist);
  if (!h || !["vertrag", "fristen"].includes(h.key) || !(basis > 0) || fin(m.soll) == null) return null;
  return { wert: Math.min(1, Math.round((m.soll / basis) * 1000) / 1000), quelle: h.key, stand: h.stand || null };
}
/** Le temps habituel (médiane) entre le fait et sa mesure à ce maillon, en heures ; null : pas mesuré. */
export const messdauer = (stand, nr) => { const t = gliedVon(stand, nr)?.totzeit; return fin(t && t.medianStunden); };

/** `v` : la ligne de sollJeGliederVoll ; `letzte` : lundi de la dernière semaine mesurée. → { erreichbar, saetze } */
export function zielAuskunft({ nr, v, stand = null, letzte = null }) {
  if (!v) return { erreichbar: null, saetze: [] };
  const am = tagText(v.stand), erreichbar = fin(v.erreichbar), dauer = messdauer(stand, nr), saetze = [];
  saetze.push(v.quelle === "historie" ? `${HERKUNFT_TEXT.historie}${letzte ? `, gemessen bis zur Woche ab ${tagText(letzte)}` : ""}.`
    : v.quelle === "start" ? "Startwert aus dem Konzept. Er hat kein Datum und gilt, bis vier Wochen gemessen sind."
      : herkunftSatz({ herkunft: { key: v.quelle, text: HERKUNFT_TEXT[v.quelle] || "Abgeleitet" }, seit: am ? v.stand : null }));
  if (v.gedeckelt) saetze.push("Höher geht es nicht: Mehr als die Stufe davor kann hier nicht ankommen.");
  saetze.push(erreichbar == null ? "Was erreichbar ist, lässt sich noch nicht sagen: Dafür braucht es vier gemessene Wochen." : `Erreichbar sind nach den letzten Wochen etwa ${prozentText(erreichbar)}.`);
  if (v.quelle === "vertrag") saetze.push(erreichbar != null && erreichbar < v.wert ? "Das liegt darunter. Das Ziel aus dem Vertrag bleibt trotzdem." : "Das Ziel aus dem Vertrag senkt der Zwilling nie.");
  saetze.push(dauer == null ? "Wie lange es meist bis zur Messung dauert, ist noch nicht gemessen." : `Bis zur Messung dauert es hier meist ${wartezeitText(dauer)}.`);
  return { erreichbar: erreichbar == null ? null : { wert: R1(erreichbar * 100), text: prozentText(erreichbar) }, saetze };
}

function ursacheSatz(stand, nr, v, anteil) {
  if (anteil == null) return "Ob das Ziel erreicht ist, ist noch nicht gemessen.";
  if (anteil >= v.wert) return "In der letzten gemessenen Woche war das Ziel erreicht.";
  const e = stand && stand.engpass, u = e && e.nr === nr ? liste(e.ursachen)[0] : null, g = gliedVon(stand, nr);
  if (u && u.text) return `In der letzten gemessenen Woche nicht erreicht. Häufigster Grund: ${u.text}${fin(u.stunden) ? ` (${zahlText(u.stunden)} Std.)` : ""}.`;
  return `In der letzten gemessenen Woche nicht erreicht. ${g && g.verlustStunden > 0 ? `Diese Woche gehen hier ${zahlText(g.verlustStunden)} Std. verloren. ` : ""}Der Grund ist hier nicht gelesen.`;
}
/**
 * @param anteile  les parts hebdomadaires du maillon (anciennes d'abord) ; geaendert : la date du dernier geste (leitung) ; heute : ISO
 * → { darfVorschlagen, regeln: [{ id, ok, text }] }
 */
export function zielRegeln({ nr, v, gemessen, letzte = null, anteile = [], geaendert = null, heute = "", stand = null }) {
  if (!v) return { darfVorschlagen: false, regeln: [] };
  const tage = Math.max(7, Math.ceil((messdauer(stand, nr) || 0) / 24)), t = Date.parse(geaendert || ""), jetzt = Date.parse(`${heute}T23:59:59Z`);
  const frisch = Number.isFinite(t) && Number.isFinite(jetzt) && jetzt - t < tage * TAG_MS, hebel = Object.values(FRIST).find((f) => f.glieder.includes(nr) || f.wirkt.includes(nr)) || null;
  const anteil = fin(liste(anteile).at(-1));
  return { darfVorschlagen: gemessen === true && !frisch && !!hebel, regeln: [
    { id: "gemessen", ok: gemessen === true, text: gemessen === true ? `Gemessen${letzte ? `, zuletzt in der Woche ab ${tagText(letzte)}` : ""}.` : "In den letzten fünf Wochen nicht gemessen. Ohne Messung gibt es kein neues Ziel." },
    { id: "hebel", ok: !!hebel, text: hebel ? `Hier lässt sich etwas tun, zum Beispiel: „${hebel.name}“.` : "Für diese Stufe kennt der Zwilling keine Einstellung, die hilft." },
    { id: "abwarten", ok: !frisch, text: frisch ? `Geändert am ${tagText(geaendert)}. ${tage} Tage lang kommt kein neuer Vorschlag: Erst dann ist die Wirkung gemessen.` : "Keine frische Änderung, die noch wirken muss." },
    { id: "vier_wochen", ok: v.gehalten === true, text: v.gehalten === true ? "Vier Wochen in Folge gehalten. Das Ziel darf etwas steigen." : "Nicht vier Wochen in Folge gehalten. Das Ziel steigt nicht von allein." },
    { id: "ursache", ok: anteil != null && anteil >= v.wert, text: ursacheSatz(stand, nr, v, anteil) },
  ] };
}
