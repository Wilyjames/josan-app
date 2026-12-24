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
import { BEDINGUNGEN, GLIEDER } from "../stundenKette.js"; import { chiffresC1217An, berlinTagAus } from "../../../lib/hotfixChiffresC1217.js";
import { einFensterAn } from "../../../lib/einFenster1222.js";   // PLAN 1222 (recette 13.5)
import { hotfixAnzeigeAn } from "../../../lib/hotfixAnzeige1214.js"; import { stundenVoll } from "./ziele.js"; import { freieWoche, freiesFenster } from "../q2/wocheNachspielen.js";   // Z1 Q2 ligne 80   // HOTFIX 14.12 ③
import { stundenEinmalAn, ausnahmeDazu, bedingungenEinmal, bedingungenEinmalText, ausnahmenEinmal } from "./stundenEinmal.js"; import { q1KonzeptAn, nachEngpass } from "../q1Konzept/q1Konzept.js";   // Q1 #47 (zwilling:q1_konzept_1213) : le goulot d'abord ; AUS : rien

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
export function ausnahmen(faelle = [], { einsaetze = [], katalogProfile = null, max = 6, fenster = null, deckel = null, engpass = null, kette = null } = {}) {
  const je = new Map();
  const imFenster = fensterPruefer(fenster);
  (Array.isArray(faelle) ? faelle : []).forEach((a, i) => {
    if (!a || !a.aktion || !txt(a.aktion.view)) return;   // sans action possible : pas montré
    const r = txt(a.regel) || txt(a.id);
    const g = je.get(r) || { regel: r, text: txt(a.text), ic: a.ic || null, stunden: null, stundenArt: null, faelle: 0, pos: i, erste: a, verantwortlich: a.verantwortlich };
    const n = Number.isInteger(a.anzahl) && a.anzahl > 0 ? a.anzahl : 1;
    g.faelle += n;
    let hh = stundenVoll(a, einsaetze);
    // Arbitrage Z1 (13.12) : les heures d'une exception se limitent à la fenêtre affichée (celle de « beauftragt ») —
    // un fait hors fenêtre ou sans date reste compté comme Fall, sans heure. Les heures du plan viennent déjà de la fenêtre.
    if (hh && hh.art !== "plan" && imFenster && !imFenster(a)) hh = null;
    if (hh) { g.stunden = stundenEinmalAn() ? ausnahmeDazu(g, a, einsaetze, hh) : R1((g.stunden || 0) + hh.h); g.stundenArt = g.stundenArt === "geschaetzt" || hh.art === "geschaetzt" ? "geschaetzt" : (g.stundenArt || hh.art); }
    je.set(r, g);
  });
  // Arbitrage Z1 (13.12) : une exception ne met pas en jeu plus d'heures que la semaine n'en porte (le plafond : beauftragt
  // ou geplant de la même fenêtre, le plus grand) — au-delà, « ≤ » et le plafond, jamais un cumul de forfaits.
  if (Number.isFinite(deckel) && deckel >= 0) for (const g of je.values()) if (g.stunden != null && g.stunden > deckel) { g.stunden = R1(deckel); g.gedeckelt = true; }
  const sortiert = [...je.values()]
    .sort((x, y) => ((y.stunden == null ? -1 : y.stunden) - (x.stunden == null ? -1 : x.stunden)) || (y.faelle - x.faelle) || (x.pos - y.pos));
  return (engpass && q1KonzeptAn() ? nachEngpass(sortiert, engpass) : sortiert)
    .slice(0, Math.max(0, max))
    .map((g) => {
      const eigen = OPTIONEN[g.regel] || (q1KonzeptAn() ? Q1_OPTIONEN[g.regel] : null) || [];
      const erste = { text: "Jetzt lösen", view: g.erste.aktion.view, anker: g.erste.aktion.anker || null, fall: g.erste };   // FONCTIONS-1 24.12 : « Jetzt lösen » öffnet den ersten Fall selbst (smart/fallOeffnen1224.js)
      const weitere = eigen.filter(([, v]) => v !== erste.view || eigen.length === 1).map(([text, view]) => ({ text: wahreOption(text), view, anker: null }));   // FIX-COHÉRENCE 16.12 (hotfix:wahre_worte_1216) : le mot vrai ; AUS : tel quel
      const optionen = [erste, ...weitere].slice(0, 3);
      if (optionen.length < 2) optionen.push({ text: "In die Aufgabenliste", view: "todosall", anker: null });
      if (q1KonzeptAn()) for (const o of optionen) o.katalog = optionZeile(g.regel, o.text, (REGEL_ANKER[g.regel] || {}).id);   // Q1 #17 : la ligne du geste ; AUS : rien
      if (q1KonzeptAn()) {   // Q1 #48 : l'effet de chaque geste sur les autres maillons ; les autres options classées par leur effet sur la boucle générale
        for (const o of optionen) { o.wirkung = katalogWirkung(katalogZeile(o.katalog)); o.gewicht = wirkungGewicht(o.wirkung, kette); }
        const rest = optionen.slice(1).map((o, i) => [o, i]).sort(([a, i], [b, j]) => (b.gewicht - a.gewicht) || (i - j)).map(([o]) => o);
        optionen.splice(1, rest.length, ...rest);
      }
      return { regel: g.regel, text: g.text, ic: g.ic, stunden: g.stunden, stundenArt: g.stundenArt, faelle: g.faelle, gedeckelt: g.gedeckelt === true, ...(g.schichten ? { schichten: g.schichten, ohne: g.ohne } : {}),
        profile: profileDerRegel(g.regel, { katalogProfile, verantwortlich: g.verantwortlich }), optionen, erste: g.erste };
    });
}

/** Les quatre tuiles d'état. `kette` : ketteSumme ; `bed` : bedingungenMessen ; `aus` : ausnahmen. */
/** Le plafond des heures d'exception d'une fenêtre : le plus grand de beauftragt et geplant mesurés ; null sans mesure. */
export function ausnahmenDeckel(kette) {
  const w = ((kette && kette.glieder) || []).slice(0, 2).filter((g) => g && g.gemessen && Number.isFinite(g.wirksam)).map((g) => g.wirksam);
  return w.length ? Math.max(...w) : null;
}

export function zustandKacheln({ kette = null, bed = [], aus = [], faelleGelesen = true } = {}) {
  const engpass = kette && kette.engpass ? GLIEDER[kette.engpass - 1] : null;
  const bedH = stundenEinmalAn() ? bedingungenEinmal(bed).stunden : (bed || []).reduce((s, b) => s + (b.stunden || 0), 0);
  const bedOffen = (bed || []).filter((b) => b.faelle > 0).length;
  const ausDeckel = ausnahmenDeckel(kette);
  const ausSumme = stundenEinmalAn() ? ausnahmenEinmal(aus) : (aus || []).reduce((s, a) => s + (a.stunden || 0), 0);
  const ausH = ausDeckel != null && ausSumme > ausDeckel ? ausDeckel : ausSumme;   // arbitrage Z1 13.12 : jamais plus que la semaine
  const ausGedeckelt = ausH < ausSumme || (aus || []).some((a) => a.gedeckelt);
  const ton = (h) => (h > 0 ? "gefahr" : "ok");
  // Revue d'intégration 13.12 : des cas ouverts SANS heure reliée ne font pas « 0 h » — on compte les Fälle.
  const bedMitH = (bed || []).some((b) => b.faelle > 0 && b.stunden != null);
  const bedFaelle = (bed || []).reduce((s, b) => s + (b.faelle > 0 ? b.faelle : 0), 0);
  const ausMitH = (aus || []).some((a) => a.stunden != null);
  const ausFaelle = (aus || []).reduce((s, a) => s + (Number(a.faelle) || 0), 0);
  const faelleText = (n) => `${n} ${n === 1 ? "Fall" : "Fälle"}`;
  return [
    { key: "luecke", titel: "Lücke der Woche", wert: kette && kette.luecke != null ? kette.luecke : null, einheit: "h", ton: kette && kette.luecke > 0 ? "gefahr" : "ok",
      unter: kette && kette.luecke != null ? "beauftragt, aber nicht bis zum Ende der Kette" : "nicht gemessen" },
    { key: "engpass", titel: "Engpass", wert: engpass ? engpass.label : (kette && "engpassLuecke" in kette && kette.glieder && kette.glieder[0] && kette.glieder[0].gemessen ? "Keiner" : null), einheit: "", ton: engpass ? "warn" : "ok",
      unter: engpass ? (kette.engpassLuecke != null ? `${R1(kette.engpassLuecke).toLocaleString("de-DE")} Std. unter Soll` : `${R1((kette.glieder[engpass.nr - 1] || {}).verlust || 0).toLocaleString("de-DE")} Std. verloren`) : (kette && "engpassLuecke" in kette ? "kein Glied unter Soll" : "kein Glied verliert") },   // Q1 #47 : engpassLuecke n'existe que clé AN
    bedOffen && !bedMitH
      ? { key: "bedingungen", titel: "Bedingungen", wert: faelleText(bedFaelle), einheit: "", ton: "gefahr", unter: `${bedOffen} offen · ohne Stundenbezug` }
      : { key: "bedingungen", titel: "Bedingungen", wert: R1(bedH), einheit: "h", ton: bedOffen ? ton(bedH || 1) : "ok",
        unter: bedOffen ? `${bedOffen} offen${stundenEinmalAn() ? bedingungenEinmalText(bed) : ""}` : "alle in Ordnung" },
    aus.length && !ausMitH
      ? { key: "ausnahmen", titel: "Ausnahmen", wert: faelleText(ausFaelle), einheit: "", ton: "gefahr", unter: `${aus.length} mit Handlung · ohne Stundenbezug` }
      : { key: "ausnahmen", titel: "Ausnahmen", wert: R1(ausH), einheit: "h", ton: aus.length ? ton(ausH || 1) : "ok",
        unter: aus.length ? `${aus.length} mit Handlung${ausGedeckelt ? " · höchstens die Stunden der Woche" : ""}` : "keine offene Ausnahme" },
  // fix:stundenkette_wahrheit_1213 : la file des cas pas lue — ni « alle in Ordnung », ni « keine offene Ausnahme », ni 0 h
  ].map((k) => (!faelleGelesen && (k.key === "bedingungen" || k.key === "ausnahmen") ? { ...k, wert: null, ton: "ok", unter: "Fälle nicht gelesen" } : k));
}

// ------------------------------------------------------------
//  LE CURSEUR DE TEMPS
// ------------------------------------------------------------
const isoTag = (s) => { if (chiffresC1217An()) return berlinTagAus(txt(s)); const t = txt(s).slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : null; };   // C8 17.12 C11 (hotfix:chiffres_c_1217) : le jour de Berlin ; AUS : slice(0,10)
/** Le jour d'un fait (la Schicht touchée, sinon son début, sa Frist, son ouverture) ; null : sans date. */
export function fallTag(a) { return a ? (isoTag(a.tag) || isoTag(a.beginn) || isoTag(a.frist) || isoTag(a.seit)) : null; }
/** { montag, bis } → (fait) → vrai si son jour est dans [montag, bis] (bis null : la semaine entière) ; null sans fenêtre. */
export function fensterPruefer(fenster) {
  if (!fenster || !isoTag(fenster.montag)) return null;
  const ende = isoTag(fenster.bis) || plus(fenster.montag, 6);
  return (a) => { const d = fallTag(a); return d != null && d >= fenster.montag && d <= ende; };
}

export const ZEITRAEUME = Object.freeze([
  { key: "vorwoche", label: "Vorwoche", satz: "Die vergangene Woche, nachgespielt." },
  { key: "woche", label: "Diese Woche", satz: "Diese Woche, nur die Tage bis heute." },
  { key: "naechste", label: "Nächste Woche", satz: "Vorschau: geplant und bestätigt — noch nichts ist fällig." },
]);
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export function montagVon(iso) { const d = new Date(`${String(iso).slice(0, 10)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); }

/** Le fenêtre d'un réglage du curseur : { montag, bis, vorschau }. */
export function zeitraumFenster(key, heute) {
  const mo = montagVon(heute); const frei = freieWoche(key, heute); if (frei) return freiesFenster(frei);   // Z1 Q2 ligne 80 : une semaine close quelconque, rejouée entière (AUS : null, la suite d'hier)
  if (key === "vorwoche") return { montag: plus(mo, -7), bis: plus(mo, -1), vorschau: false };
  if (key === "naechste") return { montag: plus(mo, 7), bis: null, vorschau: true }; if (hotfixAnzeigeAn() && !einFensterAn()) return { montag: mo, bis: plus(heute, -1), vorschau: false };   // HOTFIX 14.12 ③ : seuls les jours clos ; le lundi, rien n'est encore « perdu »
  return { montag: mo, bis: heute, vorschau: false };
}

/** La semaine du plan dont le lundi est `montag` (lecture de l'app : week.monday → ISO). */
export function wocheMitMontag(weeks, montag, isoVonWoche) {
  return (Array.isArray(weeks) ? weeks : []).find((w) => { try { return isoVonWoche(w) === montag; } catch { return false; } }) || null;
}
import { optionZeile } from "../q1Konzept/aktoren.js";   // Q1 #17 (zwilling:q1_konzept_1213)
import { REGEL_ANKER } from "../anker.js";
import { katalogWirkung, wirkungGewicht } from "../q1Konzept/wirkung.js";   // Q1 #48 (zwilling:q1_konzept_1213)
import { katalogZeile } from "../q1Konzept/katalogAuszug.js"; import { wahreOption } from "../../../lib/kohaerenz1216.js"; /* FIX-COHÉRENCE 16.12 (hotfix:wahre_worte_1216) */
