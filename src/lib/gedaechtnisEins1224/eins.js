// ============================================================
//  EIN GEDÄCHTNIS (ZWILLING-SMART-4, T6 lot 5, 24.12.2026). PUR.
//
//  Wily, Smart et la ville gardent aujourd'hui leur mémoire à quatre endroits :
//    · « Erfahrung » de Smart   : state:lehren, une phrase écrite par une personne (lib/erfahrung) ;
//    · « Gelernt » de la ville  : Z_ged, compté à chaque lecture depuis les réponses (planspielFassung/direkt/form/ged.js) ;
//    · les décisions et leur effet : ENTSCHIEDEN (planspielFassung/direkt/entschieden.js), lu aussi par Wily ;
//    · le retour donné à Wily   : josan_rueckmeldung, par profil (modules/assistent/lernenRepository.js).
//  Ce fichier ne garde RIEN et ne compte rien une seconde fois : il prend ces quatre lectures telles qu'elles sont
//  (déjà filtrées par leur propre porte) et rend UNE liste, de même forme, avec UN nombre.
//  Une source pas demandée (undefined) ne compte pas ; une source pas lue (null) est nommée, jamais « rien appris ».
//  Aucune ligne ne parle d'une personne : la leçon ne vise jamais une personne (lib/erfahrung/lehren.js).
// ============================================================
import { schalterAn } from "../schalterKarte.js"; import { DROLE_LABEL } from "../profilWort.js";
import { normLehre, lehreStand, letzterSchluss, GELTUNG_TEXT } from "../erfahrung/lehren.js";

export const EIN_GEDAECHTNIS_SCHALTER = "zwilling:ein_gedaechtnis_1224";
export const einGedaechtnisAn = () => schalterAn(EIN_GEDAECHTNIS_SCHALTER) === true;

export const QUELLEN = Object.freeze({
  erfahrung: "Festgehaltene Lehren",
  antworten: "Antworten auf Schichten",
  entscheidung: "Entscheidungen und ihr Ergebnis",
  wily: "Rückmeldungen an Wily",
  plan: "Geplant und wirklich gelaufen",
  knoepfe: "Deine Wahl bei den Lösungen",
});
const BEREICH_TEXT = { ln: "Leistungsnachweis", unterkunft: "Unterkunft", material: "Material", plan: "Wochenplan" };
/** À partir de combien de « Nein » une famille descend : le seuil de lernenRepository.js, pas un second. */
export const WILY_SCHWELLE = 3;

const L = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).replace(/\s+/g, " ").trim();
const punkt = (t) => txt(t).replace(/[.\s]+$/, "") + ".";
const mal = (n) => (n === 1 ? "einmal" : `${n}-mal`);
const tagDe = (iso) => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(txt(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : txt(iso) || null; };

function ausLehren(lehren, darfKorrigieren, faellig) {
  const pruefen = new Set(L(faellig).map((l) => l.id));
  return L(lehren).map(normLehre).filter(Boolean).map((l) => {
    const zu = lehreStand(l) === "geschlossen", s = zu ? letzterSchluss(l) : null;
    const gilt = Object.entries(l.geltung || {}).filter(([, v]) => txt(v)).map(([k, v]) => `${GELTUNG_TEXT[k] || k}: ${txt(v)}`);
    return {
      id: "lehre:" + l.id, quelle: "erfahrung", text: punkt(l.text), wo: BEREICH_TEXT[l.bereich] || l.bereich,
      gilt: gilt.join(" · ") || null, seit: tagDe(l.am), von: DROLE_LABEL[l.autorRolle] || null,   // jamais le mot interne du profil
      stand: zu ? "geschlossen" : "aktiv", zaehlt: !zu, beleg: zu && s && txt(s.grund) ? `Geschlossen: ${punkt(s.grund)}` : null,
      korrektur: darfKorrigieren ? { art: zu ? "lehre_oeffnen" : "lehre_schliessen", id: l.id } : null, ...(pruefen.has(l.id) ? { pruefen: true } : {}),
    };
  });
}

function ausAntworten(ged, entschieden, D1) {
  const g = ged && ged.g, aus = [], bs = L(D1 && D1.bs);
  if (g) {
    for (const [b, n, ab] of L(g.bs)) {
      if (!ab) continue;
      const name = (bs[b] && txt(bs[b].n)) || null; if (!name) continue;
      aus.push({ id: "antwort:bs:" + name, quelle: "antworten", text: `${name}: ${ab} von ${n} Schichten wurden abgelehnt.`, wo: "Baustelle", wieOft: n });
    }
    const [nn, na] = L(g.nacht), [tn, ta] = L(g.tag);
    if (nn && na) aus.push({ id: "antwort:nacht", quelle: "antworten", text: `Nachtschichten: ${na} von ${nn} abgelehnt${tn ? `; Tagschichten: ${ta || 0} von ${tn}` : ""}.`, wo: "Schichtzeit", wieOft: nn });
    if (g.mehrfachZahl) aus.push({ id: "antwort:mehrfach", quelle: "antworten", text: `${g.mehrfachZahl === 1 ? "Ein Platz wurde" : `${g.mehrfachZahl} Plätze wurden`} von mehreren Personen abgelehnt.`, wo: "Plan", wieOft: g.mehrfachZahl });
    if (g.mv && g.sp) aus.push({ id: "antwort:spaet", quelle: "antworten", text: `${g.sp} von ${g.mv} Antworten kamen später als 24 Std. nach dem Versand.`, wo: "Versand", wieOft: g.mv });
  }
  const E = entschieden;
  if (E && Array.isArray(E.gruende)) for (const [k, t, n] of E.gruende) {
    if (!n) continue;
    aus.push({ id: "antwort:grund:" + k, quelle: "antworten", text: `Grund für Absagen: ${t} — ${n} von ${E.absagen8} in 8 Wochen.`, wo: "Absagen", wieOft: n });
  }
  return aus.map((e) => ({ gilt: null, seit: null, von: null, stand: "gezählt", zaehlt: true, beleg: null, korrektur: null, ...e }));
}

function ausEntschieden(E) {
  const je = new Map();
  for (const w of L(E && E.wahlen)) { const t = txt(w.titel); if (!t) continue; if (!je.has(t)) je.set(t, []); je.get(t).push(w); }
  return [...je].map(([titel, l]) => {
    const n = l.length, zurueck = l.filter((w) => w.zurueck).length, gemessen = l.filter((w) => w.wirkung && !w.zurueck);
    const neu = [...l].sort((a, b) => String(b.um).localeCompare(String(a.um)))[0];
    const teile = [`${titel}: ${mal(n)} entschieden in ${E.tage} Tagen.`];
    if (zurueck) teile.push(n === 1 ? "Wieder zurückgenommen." : `${zurueck} von ${n} wieder zurückgenommen.`);
    return {
      id: "entscheidung:" + titel, quelle: "entscheidung", text: teile.join(" "), wo: "Entscheidung", gilt: null,
      seit: tagDe(neu && neu.um), von: null, stand: zurueck === n ? "zurückgenommen" : gemessen.length ? "gemessen" : "nicht gemessen",
      zaehlt: true, wieOft: n, beleg: gemessen.length ? punkt(gemessen[0].wirkung) : zurueck === n ? null : "Ergebnis noch nicht gemessen.", korrektur: null,
    };
  });
}

function ausWily(stand) {
  return L(stand).filter((x) => x && Number(x.nein) >= WILY_SCHWELLE && txt(x.familie)).map((x) => ({
    id: "wily:" + txt(x.familie), quelle: "wily", text: `Wily zeigt weniger Beispiele zu „${txt(x.familie)}“, weil du ${Number(x.nein)}× Nein gesagt hast.`,
    wo: "Wily", gilt: "nur für dich", seit: null, von: null, stand: "aktiv", zaehlt: true, wieOft: Number(x.nein), beleg: null,
    korrektur: { art: "wily_zuruecksetzen", familie: txt(x.familie) },
  }));
}

/** Ce que le plan choisi par « Ja » a donné (lot 6) : déjà en phrases, une par plan. */
function ausPlan(liste) {
  return L(liste).filter((x) => x && txt(x.id) && txt(x.text)).map((x) => ({
    id: "plan:" + txt(x.id), quelle: "plan", text: punkt(x.text), wo: "Plan", gilt: txt(x.gilt) || null, seit: tagDe(x.seit), von: null,
    stand: txt(x.stand) || "gemessen", zaehlt: x.zaehlt !== false, beleg: txt(x.beleg) || null, korrektur: null,
  }));
}

const satzVorn = (vorn, statt, n) => `${vorn.charAt(0).toUpperCase()}${vorn.slice(1)} steht vor ${statt.startsWith("„") ? statt : statt.replace(/^die (\S+)e /u, "der $1en ")}, weil du ${vorn.startsWith("„") ? "es" : "sie"} ${mal(n)} genommen hast.`;
/** V9 (ZWILLING-SMART-3, 25.12.) : le bouton que cette personne prend d'habitude, posé en premier (lib/zwilling/loesen/gelernt.js) ; pour elle seule, « Vergessen » le retire. */
function ausKnoepfe(liste) {
  return L(liste).map((x) => ({
    id: "knopf:" + txt(x.id), quelle: "knoepfe", text: satzVorn(txt(x.vorn), txt(x.statt), Number(x.n)),
    wo: "Lösungen", gilt: "nur für dich", seit: null, von: null, stand: "aktiv", zaehlt: true, wieOft: Number(x.n), beleg: null,
    korrektur: { art: "knoepfe_vergessen", id: txt(x.id) },
  }));
}

const ORDNUNG = ["erfahrung", "plan", "entscheidung", "antworten", "knoepfe", "wily"];

/**
 * LA lecture. Chaque source : undefined = pas demandée ; null = demandée, pas lue ; sinon sa valeur telle que sa porte la rend.
 * @param q { lehren, faellig (celles à revoir, lib/erfahrung/lehreRevision1225.js), ged, entschieden, wily, plan, knoepfe, D1 }
 * @param o { darfKorrigieren } : le droit « erfahrung » de la matrice, décidé par l'hôte (roles.js), jamais ici.
 * @returns { eintraege, zahl, jeQuelle, nichtGelesen, satz }
 */
export function gedaechtnisEins(q = {}, { darfKorrigieren = false } = {}) {
  const nichtGelesen = [], da = [];
  const nimm = (name, wert, lies) => {
    if (wert === undefined) return [];
    if (wert === null) { nichtGelesen.push({ quelle: name, wort: QUELLEN[name] }); return []; }
    da.push(name); return lies(wert);
  };
  const antwortQuelle = q.ged === undefined && q.entschieden === undefined ? undefined : q.ged || (q.entschieden && Array.isArray(q.entschieden.gruende)) ? true : null;
  const entQuelle = q.entschieden === undefined ? undefined : q.entschieden && Array.isArray(q.entschieden.wahlen) ? q.entschieden : null;
  const alle = [
    ...nimm("erfahrung", q.lehren === undefined ? undefined : Array.isArray(q.lehren) ? q.lehren : null, (v) => ausLehren(v, darfKorrigieren, darfKorrigieren ? q.faellig : null)),
    ...nimm("plan", q.plan === undefined ? undefined : Array.isArray(q.plan) ? q.plan : null, ausPlan),
    ...nimm("entscheidung", entQuelle, ausEntschieden),
    ...nimm("antworten", antwortQuelle, () => ausAntworten(q.ged || null, q.entschieden || null, q.D1 || null)),
    ...nimm("knoepfe", q.knoepfe === undefined ? undefined : Array.isArray(q.knoepfe) ? q.knoepfe : null, ausKnoepfe),
    ...nimm("wily", q.wily === undefined ? undefined : Array.isArray(q.wily) ? q.wily : null, ausWily),
  ];
  const eintraege = alle.sort((a, b) => ORDNUNG.indexOf(a.quelle) - ORDNUNG.indexOf(b.quelle) || Number(b.zaehlt) - Number(a.zaehlt) || String(b.seit || "").split(".").reverse().join("").localeCompare(String(a.seit || "").split(".").reverse().join("")) || a.id.localeCompare(b.id));
  const zaehlt = eintraege.filter((e) => e.zaehlt), jeQuelle = {};
  for (const n of da) jeQuelle[n] = zaehlt.filter((e) => e.quelle === n).length;
  return { eintraege, zahl: zaehlt.length, jeQuelle, gelesen: da, nichtGelesen, satz: gedaechtnisSatz(zaehlt.length, da, nichtGelesen, alle.filter((e) => e.pruefen).length) };
}

/** LA phrase, la même aux trois endroits. */
export function gedaechtnisSatz(zahl, gelesen, nichtGelesen, pruefen = 0) {
  const fehlt = L(nichtGelesen).map((x) => x.wort);
  if (!L(gelesen).length) return fehlt.length ? `Das Gedächtnis ist gerade nicht gelesen (${fehlt.join(", ")}).` : "Das Gedächtnis ist nicht gefragt.";
  const kopf = `${zahl === 0 ? "Noch nichts gelernt." : zahl === 1 ? "1 Sache gelernt." : `${zahl} Sachen gelernt.`}${pruefen ? ` ${pruefen === zahl ? (zahl === 1 ? "Bitte prüfen." : "Bitte alle prüfen.") : `${pruefen} davon bitte prüfen.`}` : ""}`;
  return fehlt.length ? `${kopf} Nicht gelesen: ${fehlt.join(", ")}.` : kopf;
}

/** Ce qu'un écran montre d'une ligne : texte, où, depuis quand, preuve. Jamais plus. */
export function eintragZeile(e) {
  return [e.wo, e.gilt, e.seit ? `seit ${e.seit}` : null, e.von, e.stand === "geschlossen" || e.stand === "zurückgenommen" ? e.stand : null].filter(Boolean).join(" · ");
}
