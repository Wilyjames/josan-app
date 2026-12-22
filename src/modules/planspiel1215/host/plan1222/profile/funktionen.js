// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/funktionen.js — les 17 fonctions du Netz (concept §2 plan B) : titulaire, Vertretung,
//  porteur du jour, absences. PUR.
//  Source : tagesbericht_vertretungsplan(von, bis) (Leitung seulement) et les affectations « haupt » du Stamm. Le porteur vient
//  du serveur (tagesbericht_traeger_am), jamais recalculé. Une absence n'a jamais de motif ici.
//  NOMS : `namen` ({ id: name }) n'est lu que si `namenErlaubt` === true (droit existant, namenRecht.js) ; sinon « Träger »,
//  « 1. Vertretung »… : comptés, jamais nommés.
// ============================================================
import { NICHT_GELESEN, nameVon, liste, txt, datumText, istZahl } from "./daten.js";

const f = Object.freeze;
/** Les 17 fonctions et leur Abteilung (null = aucune : dit). `lohn` : visible, jamais jouée. */
export const FUNKTIONEN = f([
  ["einsatzleitung", "Einsatzleitung", "einsatzleiter"], ["sicherung", "Sicherung", "einsatzleiter"], ["verwaltung", "Verwaltung", "verwaltung"],
  ["personal_lohn", "Personal & Lohn", "lohn"], ["ln_ausgang", "LN-Ausgang", "lnb"], ["tank_ln", "Tank & LN", "lnb"], ["rechnung_unterkunft", "Rechnung & Unterkunft", "lnb"],
  ["qm", "Qualitätsmanagement", "qm"], ["fuhrpark_uebergabe", "Fuhrpark-Übergabe", "fuhrpark"], ["lager_fuhrpark", "Lager & Fuhrpark", "material"],
  ["material_logistik", "Materiallogistik", "material"], ["rechnungswesen", "Rechnungswesen", "projektmanager"], ["buchhaltung", "Buchhaltung", "master"],
  ["bilanz_eingang", "Bilanz & Eingang", "verwaltung"], ["steuer", "Steuer", "verwaltung"],
  ["projekt_altlasten_steuer", "Projekt, Altlasten, Steuer", null], ["ausschreibung_qm", "Ausschreibung & QM", null],
].map(([id, label, abteilung]) => f({ id, label, abteilung, lohn: id === "personal_lohn" })));

const gilt = (z, tag) => txt(z.gueltig_ab) <= tag && (!z.gueltig_bis || txt(z.gueltig_bis) >= tag) && !z.archiviert;
const ZUSTAND = f({ gedeckt: "Träger ist da", vertreten: "Vertretung trägt heute", ungedeckt: "Heute trägt niemand", konflikt: "Zwei Träger gleichzeitig", frei: "Heute kein Arbeitstag", nicht_gelesen: NICHT_GELESEN, ausser_kraft: "Funktion ist nicht aktiv", fehlt: "In der App nicht angelegt" });

/**
 * @param plan  la réponse du serveur, ou null (pas lue, ou pas le droit)
 * @param stamm { zuordnungen } facultatif (les titulaires) ; sans lui, le titulaire n'est connu que s'il porte aujourd'hui
 * → { gelesen, grund, funktionen:[17 + ajoutées par la Leitung], ungedeckt, vertreten }
 */
export function funktionenHeute({ plan = null, stamm = null, heute = "", namen = null, namenErlaubt = false, darfLesen = true } = {}) {
  const imPlan = !plan || !plan.von || (txt(plan.von) <= heute && (!plan.bis || txt(plan.bis) >= heute));
  const gelesen = !!plan && Array.isArray(plan.tage) && imPlan;
  const person = (id, ersatz) => { if (!id) return null; const n = namenErlaubt && namen ? txt(namen[id]) : ""; return { name: n || ersatz, benannt: !!n }; };
  const fenster = liste(plan && plan.fenster), tage = liste(plan && plan.tage), haupt = liste(stamm && stamm.zuordnungen).filter((z) => (z.art || z.rolle) === "haupt" && gilt(z, heute));
  const abw = (id) => { const w = fenster.find((x) => x.profil_id === id && txt(x.von) <= heute && (!x.bis || txt(x.bis) >= heute)); return w ? { abwesend: true, bis: datumText(w.bis), text: w.bis ? `abwesend bis ${datumText(w.bis)}` : "abwesend, Ende offen" } : { abwesend: false, bis: null, text: null }; };
  const server = liste(plan && plan.funktionen);
  const alle = [...FUNKTIONEN, ...server.filter((x) => !FUNKTIONEN.some((y) => y.id === x.id)).map((x) => ({ id: x.id, label: txt(x.name) || NICHT_GELESEN, abteilung: null, lohn: false, neu: true }))];
  const out = alle.map((fn) => {
    const s = server.find((x) => x.id === fn.id), basis = { id: fn.id, label: (s && txt(s.name)) || fn.label, abteilung: fn.abteilung, abteilungText: fn.abteilung ? nameVon(fn.abteilung) : "ohne Abteilung", lohn: fn.lohn };
    const t = tage.find((x) => x.funktion_id === fn.id && txt(x.datum).slice(0, 10) === heute);
    if (!gelesen) return { ...basis, zustand: "nicht_gelesen", zustandText: NICHT_GELESEN, titular: null, vertretung: null, traeger: null, naechsteLuecke: null };
    const raenge = liste(plan.raenge).filter((r) => r.funktion_id === fn.id && gilt(r, heute)).sort((a, b) => (istZahl(a.rang) ? a.rang : 99) - (istZahl(b.rang) ? b.rang : 99));
    let ids = [...new Set(haupt.filter((z) => z.funktion_id === fn.id).map((z) => z.profil_id))];
    if (!ids.length && t && t.art === "haupt" && t.traeger) ids = [t.traeger];
    const absagen = new Set(liste(plan.kann_nicht).filter((k) => k.funktion_id === fn.id && txt(k.datum).slice(0, 10) === heute).map((k) => k.profil_id));
    const zustand = !t ? (s ? "ausser_kraft" : "fehlt") : t.konflikt ? "konflikt" : t.werktag === false ? "frei" : t.art === "haupt" ? "gedeckt" : t.art === "vertretung" ? "vertreten" : "ungedeckt";
    const luecke = tage.filter((x) => x.funktion_id === fn.id && x.werktag !== false && x.art === "ungedeckt" && txt(x.datum) > heute).map((x) => txt(x.datum).slice(0, 10)).sort()[0];
    return { ...basis, zustand, zustandText: ZUSTAND[zustand],
      titular: ids.length ? ids.map((id) => ({ ...person(id, "Träger"), ...abw(id) })) : stamm ? [] : null,
      vertretung: raenge.map((r, i) => ({ ...person(r.profil_id, `${i + 1}. Vertretung`), rang: istZahl(r.rang) ? r.rang : null, kannNicht: absagen.has(r.profil_id), ...abw(r.profil_id) })),
      traeger: t && t.traeger ? { ...person(t.traeger, t.art === "vertretung" ? "Vertretung" : "Träger"), art: t.art } : null,
      naechsteLuecke: luecke ? datumText(luecke) : null };
  });
  return { gelesen, grund: gelesen ? null : darfLesen ? "Der Vertretungsplan ist nicht gelesen." : "Den Vertretungsplan liest nur die Leitung.", funktionen: out,
    ungedeckt: gelesen ? out.filter((x) => x.zustand === "ungedeckt" || x.zustand === "konflikt").length : null, vertreten: gelesen ? out.filter((x) => x.zustand === "vertreten").length : null };
}
