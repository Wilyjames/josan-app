// ============================================================
//  PLANSPIEL · PLAN 1222 · STUNDE — « WOHER KOMMT DIESE ZAHL? » (audit du Chef § 5, AU-5.1 et AU-5.8). PUR : ni DOM, ni horloge, ni lecture.
//  Au clic sur une valeur : source, ce qui est compté, jours, fuseau, chantiers, version du plan, état exigé, unité, responsable, dernière
//  lecture réussie ; et l'objectif : son rang parmi les six, sa date, la valeur atteignable, celui du contrat, la durée habituelle jusqu'à
//  la mesure. Rien n'est recalculé : tout sort de l'état commun (stand.js). Ce qui n'existe pas est dit, jamais inventé.
// ============================================================
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { berlinTeile } from "../../../../../lib/dates.js";
import { minuten } from "./_vertrag.js";

const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const F = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const F2 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });
const std = (x) => `${F.format(x)} Std.`, pz = (x) => `${F.format(x * 100)} %`, zwei = (n) => String(n).padStart(2, "0");
const tag = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : null);
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
/** « 22.12.2026, 12:26 Uhr » à la montre de Berlin. */
export function zeitText(iso) { const d = new Date(iso || NaN); if (Number.isNaN(d.getTime())) return null; const t = berlinTeile(d); return t ? `${zwei(t.tag)}.${zwei(t.monat)}.${t.jahr}, ${zwei(t.stunde)}:${zwei(t.minute)} Uhr` : null; }

/** Ce que chaque maillon compte, et l'état qu'une Schicht doit avoir. */
export const GEZAEHLT = Object.freeze({
  1: ["Alle Schichten im Wochenplan, Ausfälle mitgezählt", "im Plan"],
  2: ["Schichten mit einer Person, ohne Storno und Ausfall", "besetzt"],
  3: ["Schichten, die zugesagt sind oder keine Zusage brauchen", "bestätigt"],
  4: ["Schichten, bei denen die Arbeit festgestellt ist", "durchgeführt"],
  5: ["Schichten mit Leistungsnachweis", "Nachweis unterschrieben oder angenommen"],
  6: ["Schichten mit geprüfter Zeit, nur für das ganze Unternehmen", "Zeit freigegeben"],
  7: ["Mengen im LV-Tracker, je Projekt", "in der Bilanz eingetragen"],
});

function tage(stand) {
  const f = stand.fenster; if (!f || !f.montag) return "nicht gelesen";
  const bis = f.bis && f.bis >= f.montag ? f.bis : plus(f.montag, 6);
  return `${stand.kw}, ${tag(f.montag)} bis ${tag(bis)}, ${f.text || ""}`.replace(/, $/, "");
}
function gemeinsam(stand, m, profil) {
  const orte = new Set((stand.schichten || []).filter((s) => s.gezaehlt).map((s) => s.baustelle)).size, plan = zeitText(stand.gelesenAm), inStd = m.einheit === "h";
  return [["Tage", tage(stand)], ["Uhrzeit", "Berlin. Eine Nachtschicht zählt ganz an dem Tag, an dem sie beginnt."],
    ["Baustellen", orte ? `alle ${orte} mit gezählten Schichten` : "alle, noch keine Schicht gezählt"],
    ["Plan", plan ? `Fassung vom ${plan}. Eine Nummer führt der Plan nicht.` : "nicht gelesen"],
    ["Einheit", inStd ? "Stunden ohne Pause, auf die Minute gerechnet, auf 0,1 gerundet" : "Fälle"],
    ["Verantwortlich", DROLE_LABEL[profil] || profil], ["Zuletzt gelesen", zeitText(m.istZeit || stand.gelesenAm) || "nicht gelesen"]];
}

/** L'objectif : d'où il vient (rang 1 à 6), quand, ce qui est atteignable, ce que dit le contrat. */
export function zielZeilen(stand, x) {
  const m = x.messung, h = m.sollHerkunft, v = x.vertragsZiel || null, inStd = m.einheit === "h", basis = stand.summe && zahl(stand.summe.stunden), Z = [];
  if (!h || m.soll == null) Z.push(["Ziel", "noch keins eingestellt"]);
  else {
    Z.push(["Ziel", `${inStd ? std(m.soll) : `${F.format(m.soll)} Fälle`}${zahl(h.anteil) != null ? ` (${pz(h.anteil)} der beauftragten Stunden)` : ""}`], ["Woher", `${h.text} (Stufe ${h.rang} von 6)`]);
    Z.push(["Ziel vom", tag(h.stand) || "kein Datum: wird bei jedem Lesen neu abgeleitet"]);
    if (h.gedeckelt) Z.push(["Begrenzt", `nicht höher als das Ziel von Schritt ${h.gedeckelt}`]);
    if (zahl(h.anteil) != null) Z.push(["Erreichbar", zahl(h.erreichbar) == null ? "noch unbekannt, dafür braucht es 4 gemessene Wochen" : `${pz(h.erreichbar)}${basis ? `, das wären ${std(Math.round(basis * h.erreichbar * 10) / 10)}` : "."}${h.nieErreicht ? " Das Ziel wurde noch nie erreicht." : ""}`]);
  }
  if (v) {
    const da = zahl(v.geplant), fehlt = da == null ? null : Math.round((v.stunden - da) * 10) / 10;
    Z.push([v.woche ? "Vertrag, ganze Woche" : "Vertrag", `${std(v.stunden)}${da == null ? "" : fehlt > 0 ? ` Geplant sind ${std(da)}, es fehlen ${std(fehlt)}` : ` Geplant sind ${std(da)}, das reicht.`}`]);
  }
  return Z;
}

/** AU-5.5 : les heures perdues à ce maillon par les deux chemins, à la minute : Schicht → Baustelle → Unternehmen, et Abteilung → Unternehmen. Le reste est toujours dit. null : rien de perdu ou pas mesuré. */
export function wegeZeilen(stand, x) {
  const ganz = minuten(x.verlustStunden); if (zahl(x.verlustStunden) == null || !ganz) return null;
  const l = (stand.schichten || []).filter((s) => s.gezaehlt !== false && s.verlorenAn === x.nr), h = (m) => `${F2.format(m / 60)} Std.`;
  const weg = (teile, wort) => { const je = new Map(); for (const [k, st] of teile) je.set(k, (je.get(k) || 0) + minuten(st)); const da = [...je.values()].reduce((a, b) => a + b, 0), n = [...je].filter((e) => e[1]).sort((a, b) => b[1] - a[1]);
    return `${n.length ? `${wort(n)}, ` : ""}nicht zugeordnet ${h(ganz - da)} Zusammen ${h(ganz)}`; };
  return [["Fehlt hier", h(ganz)], ["Über die Baustellen", weg(l.map((s) => [s.baustelle || s.projekt || "ohne", s.stunden]), (n) => `${l.length} ${l.length === 1 ? "Schicht" : "Schichten"} auf ${n.length} ${n.length === 1 ? "Baustelle" : "Baustellen"} ${h(n.reduce((a, e) => a + e[1], 0))}`)],
    ["Über die Abteilungen", weg(l.flatMap((s) => (s.verlustAn || []).map((v) => [v.profil, v.stunden])), (n) => n.map(([p, m]) => `${DROLE_LABEL[p] || p} ${h(m)}`).join(", "))]];
}

/** → { zahl: [[mot, valeur]…], ziel: [[mot, valeur]…], wege? } pour un maillon ({ nr }) ou une condition ({ key }) ; null : état pas lu ou inconnu. */
export function nachweisVon(stand, { nr = null, key = null } = {}) {
  if (!stand || !stand.fenster) return null;
  const x = nr != null ? (stand.glieder || []).find((g) => g.nr === nr) : (stand.bedingungen || []).find((b) => b.key === key);
  if (!x || !x.messung) return null;
  const m = x.messung, n = (stand.schichten || []).filter((s) => s.gezaehlt).length, w = nr != null ? GEZAEHLT[nr] : ["Offene Fälle dieser Bedingung und die Schichten, die sie treffen", "Fall ist offen"];
  const quelle = m.ist != null ? `${m.istQuelle}${m.geschaetzt ? " (geschätzt)" : ""}` : x.nichtErfasstStunden ? "gelesen, aber noch nicht erfasst" : `nicht gelesen: ${m.nichtGelesen}`;
  const t = x.totzeit, wege = nr != null ? wegeZeilen(stand, x) : null;
  return { zahl: [["Gelesen aus", quelle], ["Gezählt", `${w[0]}${nr != null ? `. ${n} ${n === 1 ? "Schicht" : "Schichten"} im Zeitraum, jede einmal` : ""}`], ["Nötiger Stand", w[1]], ...gemeinsam(stand, m, x.profil),
    ...(nr > 1 ? [["Dauer bis zur Messung", t && zahl(t.medianStunden) != null ? `meist ${std(t.medianStunden)}` : x.totzeitFehlt || "Noch kein Fall gemessen."]] : [])],
    ziel: zielZeilen(stand, x), ...(wege ? { wege } : {}) };
}
