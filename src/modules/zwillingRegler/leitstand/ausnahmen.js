// ============================================================
//  Z1 · CORRECTIONS APRÈS L'AUDIT (13.12.2026) — LE LEITSTAND : TUILES D'ÉTAT, EXCEPTIONS PAR HEURES, CURSEUR DE TEMPS
//  (clé zwilling:leitstand_voll_1213 ; concept ch. 15). Pur.
//   · Les EXCEPTIONS : les faits de la file regroupés par règle, classés par HEURES en jeu (heures planifiées des Schichten
//     touchées, sinon le forfait d'hier marqué « geschätzt », sinon des Fälle — rangées après les heures), puis par nombre.
//     Une exception sans porte d'action n'est pas montrée (comme startKacheln). Chacune porte ses profils touchés (le
//     catalogue, sinon la condition, sinon le responsable) et deux ou trois options, chacune une vraie porte de l'app.
//   · Les QUATRE TUILES : Lücke (heures), Engpass (maillon), Bedingungen bloquées (heures), Ausnahmen (heures en jeu).
//   · Le CURSEUR : Vorwoche (rejouée), diese Woche (jours échus), nächste Woche (prévision : plan, Bestätigung).
// ============================================================
import { BEDINGUNGEN, GLIEDER } from "../stundenKette.js";
import { stundenVoll } from "./ziele.js";
import { q1KonzeptAn, nachEngpass } from "../q1Konzept/q1Konzept.js";   // Q1 #47 (zwilling:q1_konzept_1213) : le goulot d'abord ; AUS : rien

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;

/** Les options par règle (deux ou trois, de vraies vues de l'app). La première est la porte du Kompass. */
export const OPTIONEN = Object.freeze({
  schicht_problem: [["Ersatz vorschlagen", "plan"], ["Schicht umplanen", "plan"], ["Kunde informieren", "projekte"]],
  ma_nicht_planbar: [["Akte vervollständigen", "dokumente"], ["Ersatz einplanen", "plan"]],
  schicht_unbestaetigt: [["Bestätigung nachfassen", "unbest"], ["Ersatz vorschlagen", "plan"]],
  abwesenheit_offen: [["Abwesenheit klären", "abwesenheiten"], ["Ersatz einplanen", "plan"]],
  einweisung_fehlt: [["Einweisung festhalten", "durchfuehrung"], ["Person tauschen", "plan"]],
  pflicht_vor_einsatz: [["Nachweis erneuern", "dokumente"], ["Person tauschen", "plan"]],
  nachweis_laeuft_ab: [["Nachweis erneuern", "dokumente"], ["Einsatz prüfen", "plan"]],
  unterkunft_fehlt: [["Unterkunft entscheiden", "unterkunft"], ["Tankgeld statt Bett", "unterkunft"]],
  fahrt_nach_planaenderung: [["Gruppe neu bilden", "fahrgemeinschaft"], ["Plan prüfen", "plan"]],
  material_nicht_bereit: [["Bereitstellung klären", "material"], ["Schicht verschieben", "plan"]],
  ln_fehlt: [["LN vorbereiten", "ln"], ["Sakra erinnern", "ln"]],
  ln_abgelehnt: [["Korrektur anfordern", "ln"], ["Projekt informieren", "projekte"]],
  lv_alarm: [["Nachtrag erfassen", "projekte"], ["Machbarkeit prüfen", "projekte"]],
  kraftstoff_offen: [["Anfrage entscheiden", "fuel"], ["Rückfrage stellen", "fuel"]],
  aufgabe_ueberfaellig: [["Aufgabe übernehmen", "todosall"], ["Neu zuweisen", "todosall"]],
  aufgabe_blockiert: [["Blockade lösen", "todosall"], ["Neu zuweisen", "todosall"]],
});
// Q1 #42 (zwilling:q1_konzept_1213) : le fait « konto_fehlt » et ses options n'existent que sous la clé ; AUS : le catalogue d'hier.
const Q1_OPTIONEN = Object.freeze({ konto_fehlt: [["Konto anlegen", "konto"], ["Ersatz einplanen", "plan"]] });

/** Les profils qu'une règle touche : le catalogue (katalogProfile), sinon la condition, sinon le responsable du fait. */
export function profileDerRegel(regel, { katalogProfile = null, verantwortlich = null } = {}) {
  const k = typeof katalogProfile === "function" ? katalogProfile(regel) : null;
  if (Array.isArray(k) && k.length) return k.slice(0, 4);
  const b = BEDINGUNGEN.find((x) => x.regeln.includes(regel));
  const out = [b && b.profil, txt(verantwortlich)].filter(Boolean);
  return [...new Set(out)];
}

/**
 * @param faelle    la file (k.aufgaben)
 * @param ctx       { einsaetze, katalogProfile, max }
 * @returns [{ regel, text, ic, stunden, stundenArt, faelle, profile, optionen:[{text, view, anker}], erste }]
 */
export function ausnahmen(faelle = [], { einsaetze = [], katalogProfile = null, max = 6, engpass = null, kette = null } = {}) {
  const je = new Map();
  (Array.isArray(faelle) ? faelle : []).forEach((a, i) => {
    if (!a || !a.aktion || !txt(a.aktion.view)) return;   // sans action possible : pas montré
    const r = txt(a.regel) || txt(a.id);
    const g = je.get(r) || { regel: r, text: txt(a.text), ic: a.ic || null, stunden: null, stundenArt: null, faelle: 0, pos: i, erste: a, verantwortlich: a.verantwortlich };
    const n = Number.isInteger(a.anzahl) && a.anzahl > 0 ? a.anzahl : 1;
    g.faelle += n;
    const hh = stundenVoll(a, einsaetze);
    if (hh) { g.stunden = R1((g.stunden || 0) + hh.h); g.stundenArt = g.stundenArt === "geschaetzt" || hh.art === "geschaetzt" ? "geschaetzt" : (g.stundenArt || hh.art); }
    je.set(r, g);
  });
  const sortiert = [...je.values()]
    .sort((x, y) => ((y.stunden == null ? -1 : y.stunden) - (x.stunden == null ? -1 : x.stunden)) || (y.faelle - x.faelle) || (x.pos - y.pos));
  return (engpass && q1KonzeptAn() ? nachEngpass(sortiert, engpass) : sortiert)
    .slice(0, Math.max(0, max))
    .map((g) => {
      const eigen = OPTIONEN[g.regel] || (q1KonzeptAn() ? Q1_OPTIONEN[g.regel] : null) || [];
      const erste = { text: "Jetzt lösen", view: g.erste.aktion.view, anker: g.erste.aktion.anker || null };
      const weitere = eigen.filter(([, v]) => v !== erste.view || eigen.length === 1).map(([text, view]) => ({ text, view, anker: null }));
      const optionen = [erste, ...weitere].slice(0, 3);
      if (optionen.length < 2) optionen.push({ text: "In die Aufgabenliste", view: "todosall", anker: null });
      if (q1KonzeptAn()) for (const o of optionen) o.katalog = optionZeile(g.regel, o.text, (REGEL_ANKER[g.regel] || {}).id);   // Q1 #17 : la ligne du geste ; AUS : rien
      if (q1KonzeptAn()) {   // Q1 #48 : l'effet de chaque geste sur les autres maillons ; les autres options classées par leur effet sur la boucle générale
        for (const o of optionen) { o.wirkung = katalogWirkung(katalogZeile(o.katalog)); o.gewicht = wirkungGewicht(o.wirkung, kette); }
        const rest = optionen.slice(1).map((o, i) => [o, i]).sort(([a, i], [b, j]) => (b.gewicht - a.gewicht) || (i - j)).map(([o]) => o);
        optionen.splice(1, rest.length, ...rest);
      }
      return { regel: g.regel, text: g.text, ic: g.ic, stunden: g.stunden, stundenArt: g.stundenArt, faelle: g.faelle,
        profile: profileDerRegel(g.regel, { katalogProfile, verantwortlich: g.verantwortlich }), optionen, erste: g.erste };
    });
}

/** Les quatre tuiles d'état. `kette` : ketteSumme ; `bed` : bedingungenMessen ; `aus` : ausnahmen. */
export function zustandKacheln({ kette = null, bed = [], aus = [] } = {}) {
  const engpass = kette && kette.engpass ? GLIEDER[kette.engpass - 1] : null;
  const bedH = (bed || []).reduce((s, b) => s + (b.stunden || 0), 0);
  const bedOffen = (bed || []).filter((b) => b.faelle > 0).length;
  const ausH = (aus || []).reduce((s, a) => s + (a.stunden || 0), 0);
  const ton = (h) => (h > 0 ? "gefahr" : "ok");
  return [
    { key: "luecke", titel: "Lücke der Woche", wert: kette && kette.luecke != null ? kette.luecke : null, einheit: "h", ton: kette && kette.luecke > 0 ? "gefahr" : "ok",
      unter: kette && kette.luecke != null ? "beauftragt, aber nicht bis zum Ende der Kette" : "nicht gemessen" },
    { key: "engpass", titel: "Engpass", wert: engpass ? engpass.label : (kette && "engpassLuecke" in kette && kette.glieder && kette.glieder[0] && kette.glieder[0].gemessen ? "Keiner" : null), einheit: "", ton: engpass ? "warn" : "ok",
      unter: engpass ? (kette.engpassLuecke != null ? `${R1(kette.engpassLuecke).toLocaleString("de-DE")} h unter Soll` : `${R1((kette.glieder[engpass.nr - 1] || {}).verlust || 0).toLocaleString("de-DE")} h verloren`) : (kette && "engpassLuecke" in kette ? "kein Glied unter Soll" : "kein Glied verliert") },   // Q1 #47 : engpassLuecke n'existe que clé AN
    { key: "bedingungen", titel: "Bedingungen", wert: R1(bedH), einheit: "h", ton: bedOffen ? ton(bedH || 1) : "ok",
      unter: bedOffen ? `${bedOffen} offen` : "alle in Ordnung" },
    { key: "ausnahmen", titel: "Ausnahmen", wert: R1(ausH), einheit: "h", ton: aus.length ? ton(ausH || 1) : "ok",
      unter: aus.length ? `${aus.length} mit Handlung` : "keine offene Ausnahme" },
  ];
}

// ------------------------------------------------------------
//  LE CURSEUR DE TEMPS
// ------------------------------------------------------------
export const ZEITRAEUME = Object.freeze([
  { key: "vorwoche", label: "Vorwoche", satz: "Die vergangene Woche, nachgespielt." },
  { key: "woche", label: "Diese Woche", satz: "Diese Woche, nur die Tage bis heute." },
  { key: "naechste", label: "Nächste Woche", satz: "Vorschau: geplant und bestätigt — noch nichts ist fällig." },
]);
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export function montagVon(iso) { const d = new Date(`${String(iso).slice(0, 10)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); }

/** Le fenêtre d'un réglage du curseur : { montag, bis, vorschau }. */
export function zeitraumFenster(key, heute) {
  const mo = montagVon(heute);
  if (key === "vorwoche") return { montag: plus(mo, -7), bis: plus(mo, -1), vorschau: false };
  if (key === "naechste") return { montag: plus(mo, 7), bis: null, vorschau: true };
  return { montag: mo, bis: heute, vorschau: false };
}

/** La semaine du plan dont le lundi est `montag` (lecture de l'app : week.monday → ISO). */
export function wocheMitMontag(weeks, montag, isoVonWoche) {
  return (Array.isArray(weeks) ? weeks : []).find((w) => { try { return isoVonWoche(w) === montag; } catch { return false; } }) || null;
}
import { optionZeile } from "../q1Konzept/aktoren.js";   // Q1 #17 (zwilling:q1_konzept_1213)
import { REGEL_ANKER } from "../anker.js";
import { katalogWirkung, wirkungGewicht } from "../q1Konzept/wirkung.js";   // Q1 #48 (zwilling:q1_konzept_1213)
import { katalogZeile } from "../q1Konzept/katalogAuszug.js";
