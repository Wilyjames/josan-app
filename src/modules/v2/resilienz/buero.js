// ============================================================
//  V2 · L5 RÉSILIENCE (T-C) · buero.js — LA SUPPLÉANCE DE BUREAU (concept 11.2, 8.3 « Capacité de suppléance », R29).
//   Quatre listes pour un scénario d'absence (un titulaire, ou le profil complet) :
//     ① faellig      : les tâches dues pendant l'absence (délai, chantier dont elles dépendent) ;
//     ② uebernommen  : reprises par un titulaire restant ou un relais habilité, capacité suffisante ;
//     ③ kapazitaet   : relais autorisé, mais capacité insuffisante OU inconnue ;
//     ④ ohneEmpfaenger : responsabilités sans destinataire + la première échéance à risque.
//   QUI porte la fonction ce jour-là : la règle EXISTANTE `traegerAm` (src/modules/tagesbericht/traegerAm.js:174,
//   jumelle du serveur tagesbericht_traeger_am) — on n'en écrit pas une seconde. L'absence simulée est ajoutée comme une
//   fenêtre (`fenster`) sur une COPIE du monde : rien n'est écrit.
//   CAPACITÉ : plages de travail disponibles (minutes par jour et par profil, donnée fournie) contre durées connues des
//   tâches. Une durée ne se déduit JAMAIS d'un nombre de règles ou de lignes du catalogue (R29) : une tâche sans durée,
//   ou une simple ligne de catalogue, rend la capacité « unbekannt » (liste ③), jamais un faux calcul.
//  PUR : kern seul. La règle `traegerAm` est INJECTÉE (o.traeger) par le lecteur : son module atteint la paie
//  (tagesbericht/logic → lib/feiertageLand → lib/lohnEinstellungenWirkung), la V2 ne l'importe donc pas.
// ============================================================
import { stundenText } from "../kern/index.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const tagVonFrist = (f) => txt(f).slice(0, 10);
const ganz = (n) => Number.isInteger(n) && n >= 0;

/**
 * @param o.aufgaben  [{ id, titel, funktion_id, frist: "YYYY-MM-DD"[THH:MM], dauerMin?, baustelle?, nurKatalog?, recht? }]
 * @param o.traeger   (funktionId, tag, welt) → { art, traeger, rang, konflikt, werktag } : la règle traegerAm, injectée
 * @param o.welt      le monde de traegerAm (zuordnungen, fenster, tage, raenge, kannNicht, funktionen, inaktiv)
 * @param o.abwesend  [profil_id] — un titulaire, ou tous ceux du profil (R29 « profil complet »)
 * @param o.von, o.bis  la période d'absence (jours ISO inclus)
 * @param o.kapazitaet  { [profil_id]: minutes disponibles par jour pour reprendre } — absent : capacité inconnue
 * @param o.rechte      { [profil_id]: [recht] } — facultatif ; si une tâche exige un droit que le porteur n'a pas → ④
 */
export function bueroAbwesenheit({ aufgaben = [], traeger = null, welt = {}, abwesend = [], von, bis, kapazitaet = null, rechte = null } = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(txt(von)) || !/^\d{4}-\d{2}-\d{2}$/.test(txt(bis))) {
    return { fehler: true, text: "Daten fehlen: Zeitraum der Abwesenheit" };
  }
  if (typeof traeger !== "function") return { fehler: true, text: "Daten fehlen: Vertretungsregel nicht gelesen" };
  const kopie = { ...welt, fenster: [...liste(welt.fenster), ...liste(abwesend).map((p, i) => ({ id: `sim-${i}`, profil_id: p, von, bis }))] };
  const faellig = liste(aufgaben).filter((a) => a && tagVonFrist(a.frist) >= von && tagVonFrist(a.frist) <= bis)
    .sort((a, b) => txt(a.frist).localeCompare(txt(b.frist)) || txt(a.id).localeCompare(txt(b.id)));
  const uebernommen = [], kapazitaetListe = [], ohneEmpfaenger = [];
  const last = new Map();                                    // `${profil}|${tag}` → minutes déjà reprises
  for (const a of faellig) {
    const tag = tagVonFrist(a.frist);
    const t = traeger(a.funktion_id, tag, kopie);
    const zeile = { id: a.id, titel: a.titel || a.id, frist: a.frist, baustelle: a.baustelle || null, funktion_id: a.funktion_id };
    if (!t || t.art === "ungedeckt" || !t.traeger) {
      ohneEmpfaenger.push({ ...zeile, grund: !t ? "Funktion unbekannt" : t.konflikt ? "Zwei Hauptverantwortliche ohne geteilte Funktion" : !t.werktag ? "Kein Werktag: niemand wird gerufen" : "Niemand vertritt" });
      continue;
    }
    if (a.recht && rechte && !liste(rechte[t.traeger]).includes(a.recht)) {
      ohneEmpfaenger.push({ ...zeile, grund: `Vertretung ohne das Recht „${a.recht}“`, traeger: t.traeger });
      continue;
    }
    const mit = { ...zeile, traeger: t.traeger, art: t.art, rang: t.rang };
    const kap = kapazitaet && ganz(kapazitaet[t.traeger]) ? kapazitaet[t.traeger] : null;
    if (a.nurKatalog || !ganz(a.dauerMin) || kap == null) {
      kapazitaetListe.push({ ...mit, kapazitaet: "unbekannt",
        grund: a.nurKatalog ? "Nur die Katalogzeile ist bekannt, keine Bearbeitungsdauer" : !ganz(a.dauerMin) ? "Bearbeitungsdauer nicht gemessen" : "Arbeitszeit der Vertretung nicht gemessen" });
      continue;
    }
    const k = `${t.traeger}|${tag}`, schon = last.get(k) || 0;
    if (schon + a.dauerMin > kap) {
      kapazitaetListe.push({ ...mit, kapazitaet: "unzureichend", grund: `${stundenText(schon + a.dauerMin)} nötig, ${stundenText(kap)} verfügbar am ${tag}` });
      continue;
    }
    last.set(k, schon + a.dauerMin);
    uebernommen.push(mit);
  }
  const risiko = [...ohneEmpfaenger, ...kapazitaetListe].sort((a, b) => txt(a.frist).localeCompare(txt(b.frist)))[0] || null;
  return {
    faellig: faellig.map((a) => ({ id: a.id, titel: a.titel || a.id, frist: a.frist, baustelle: a.baustelle || null, dauer: ganz(a.dauerMin) ? stundenText(a.dauerMin) : "nicht gemessen" })),
    uebernommen, kapazitaet: kapazitaetListe, ohneEmpfaenger,
    ersteRisikoFrist: risiko ? { id: risiko.id, frist: risiko.frist, liste: ohneEmpfaenger.includes(risiko) ? "ohneEmpfaenger" : "kapazitaet" } : null,
    nurKatalog: faellig.filter((a) => a.nurKatalog).length,
    hinweis: faellig.some((a) => a.nurKatalog) ? "Nur Katalogzeilen bekannt: daraus wird keine Dauer abgeleitet." : null,
  };
}
