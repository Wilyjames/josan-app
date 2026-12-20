// ============================================================
//  LOT concept:v2_assistent_dossier_1220 (20.12.2026, compte 3) — concept 15.3, ligne « Que s'est-il passé après ma décision ? »
//  (l. 1168) : exécution, résultat, incertitude, suites. Jusqu'ici `nachEntscheidungAntworten` (gedaechtnis/assistent.js) n'avait
//  aucun appelant : l'Assistent ne répondait pas depuis le dossier décidé. Ici un DOMAINE de plus pour la porte des domaines de
//  Josan (lib/assistent/wissen/stellen.js, via anschluss/assistent.js v2DomaeneDazu), au contrat de wissen/vertrag.js : PUR, il lit
//  `welt.wissen.v2_dossiers` (la source nachDossierQuelle1220.js, lecture seule des dossiers stockés) ; AssistentFrage.jsx (épinglé)
//  n'est pas touché. Rien d'inventé : ce que la lecture ne porte pas = « nicht gelesen » / « nicht gemessen » ; aucune écriture.
//  Clé AUS : nachDossierDomaenen() = [] → la porte rend la liste d'hier.  Fiche : docs/schalter/concept-v2-assistent-dossier-1220.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { antwortRahmen, frageTyp } from "../gedaechtnis/assistent.js";
import { mitRahmenLeser } from "../gedaechtnis/rahmenLeser.js";
import { ausfuehrungsZustand, dossierZeile, zeitBerlin } from "../ansicht/ausfuehrung/stand.js";
import { folgeZeile } from "../ansicht/ausfuehrung/folge1220.js";

export const ASSISTENT_DOSSIER_SCHALTER = "concept:v2_assistent_dossier_1220";
export const nachDossierAn = () => { try { return schalterAn(ASSISTENT_DOSSIER_SCHALTER) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v)).trim();
/** Ein Betrag im freien Text eines Dossiers wird nicht wiedergegeben. */
const ohneBetrag = (s) => txt(s).replace(/\d[\d.,]*\s*(€|eur\b|euro\b)/gi, "Betrag nicht freigegeben");
const jetztMin = (welt) => { const j = welt && welt.jetzt; const t = j instanceof Date ? j.getTime() : typeof j === "number" ? j : null; return t == null || Number.isNaN(t) ? null : Math.floor(t / 60000); };

/** Das zuletzt entschiedene Dossier (entschieden_am, dann Kennung) oder null. */
export function letztesEntschiedenes(dossiers) {
  const l = (Array.isArray(dossiers) ? dossiers : []).filter((d) => d && d.phase === "entschieden");
  if (!l.length) return null;
  return [...l].sort((a, b) => txt(b.entschieden_am).localeCompare(txt(a.entschieden_am)) || txt(b.id).localeCompare(txt(a.id)))[0];
}

/** Antwort au contrat des domaines. `gelesen` = welt.wissen.v2_dossiers : undefined (pas encore lu), null (lecture échouée) ou { dossiers, messungen }. */
export function nachDossierAntwort(p = {}, welt = {}) {
  const typ = frageTyp(txt(p.text));
  const jm = jetztMin(welt);
  const gelesen = welt && welt.wissen ? welt.wissen.v2_dossiers : undefined;
  const rahmen = (fehlend, aktion = null) => antwortRahmen({ datum: jm, umfang: "Zuletzt entschiedenes Dossier", quelle: "Gespeicherte Dossiers und ihr Auftrag in der Vernetzung (gelesen)",
    rechnung: typ ? typ.rechnung : "", fehlendeDaten: fehlend, aktion });
  const grenze = "Nur lesen: Josan ändert nichts. Entscheiden und ausführen tut das Büro in „Entscheidung anlegen“ und „Ausführung der Entscheidungen“.";
  if (!typ || typ.typ !== "nach_entscheidung") {
    return { gemessen: false, kopf: "Entscheidungen: ich beantworte hier „Was ist nach meiner Entscheidung passiert?“.", zeilen: [], grenze, rahmen: rahmen(["Frage nicht zugeordnet"]) };
  }
  if (gelesen === undefined) return { gemessen: false, kopf: "Entscheidungen: noch nicht gelesen.", zeilen: [], grenze: "Die Dossiers sind auf diesem Gerät noch nicht geladen. Frage gleich noch einmal.", rahmen: rahmen(["Dossiers noch nicht gelesen"]) };
  if (!gelesen || !Array.isArray(gelesen.dossiers)) return { gemessen: false, kopf: "Entscheidungen: nicht gelesen.", zeilen: [], grenze, rahmen: rahmen(["Dossiers nicht gelesen"]) };
  const d = letztesEntschiedenes(gelesen.dossiers);
  if (!d) return { gemessen: true, kopf: "Es ist noch keine Entscheidung gespeichert.", zeilen: [], grenze, rahmen: rahmen([]) };
  const z = dossierZeile(d, { mitJahr: true });
  const je = gelesen.messungen && typeof gelesen.messungen === "object" ? gelesen.messungen : null;   // null : Ergebnisse nicht gelesen
  const mess = je ? (Array.isArray(je[d.id]) ? je[d.id] : []) : null;
  const letzte = mess && mess.length ? mess[mess.length - 1] : null;
  const ergebnis = mess === null ? "nicht gelesen" : letzte ? `${ohneBetrag(letzte.ergebnis)} (${ohneBetrag(letzte.population)}, ${ohneBetrag(letzte.referenzzeit)}; Quelle: ${ohneBetrag(letzte.quelle)})` : "nicht gemessen";
  const unsicher = [];
  if (z.nichtGelesen.length) unsicher.push(`Quellen der Diagnose nicht gelesen: ${z.nichtGelesen.join(", ")}`);
  if (z.zustand === "nicht_gelesen") unsicher.push("Der Auftrag der Vernetzung ist nicht gelesen");
  if (z.zustand === "abgelehnt" && z.auftragStatus === "fehler") unsicher.push("Der Ausführer meldet einen Fehler; was davon schon geschehen ist: nicht gelesen");
  if (z.zustand === "wartet") unsicher.push("Der Auftrag ist noch nicht ausgeführt");
  if (z.zustand === "erfolgreich" || z.zustand === "rueckgaengig") unsicher.push(`Wirkung außerhalb des Dossiers: nicht gelesen${mess && !mess.length ? "; Ergebnis: nicht gemessen" : ""}`);
  const ausgefuehrt = z.zustand === "erfolgreich" && z.ausgefuehrtAm ? ` am ${z.ausgefuehrtAm}` : "";
  const zeilen = [
    { text: `Entscheidung: ${ohneBetrag(z.objekt)}${z.option ? ` · gewählt: ${ohneBetrag(z.option)}` : ""}${z.entschiedenAm ? ` · entschieden am ${z.entschiedenAm}` : ""}` },
    { text: `Ausführung: ${z.text}${ausgefuehrt}${z.grund ? ` · ${z.grund}` : ""}` },
    { text: `Ergebnis: ${ergebnis}` },
    { text: `Unsicherheit: ${unsicher.length ? unsicher.join("; ") : "keine gelesen"}` },
    ...(folgeZeile(d, { messungen: mess, messungNichtGelesen: mess === null }) ? [{ text: ohneBetrag(folgeZeile(d, { messungen: mess, messungNichtGelesen: mess === null })) }] : []),
  ];
  const fehlend = [...z.nichtGelesen.map((q) => `${q} nicht gelesen`), ...(mess === null ? ["Ergebnis nicht gelesen"] : []), "Lektion nicht gelesen", "Restvorfälle nicht gelesen"];
  return { gemessen: true, kopf: `Dein letztes entschiedenes Dossier: ${z.text}.`, zeilen, grenze, rahmen: rahmen(fehlend, { text: "In der Ausführung ansehen", geste: null }) };
}

/** Das Domäne, nach vertrag.js. Recht : die Ansicht « plan » (wie das V2-Domäne) ; die Quelle liest nur für das Büro. */
export const V2_DOSSIER_DOMAENE = Object.freeze({
  id: "v2_dossier_nach_entscheidung",
  titel: "Entscheidungen und was danach geschah (V2)",
  ansicht: "plan",
  objekte: Object.freeze({
    de: ["nach meiner entscheidung", "seit meiner entscheidung", "nach der entscheidung", "seit der entscheidung"],
    fr: ["apres ma decision", "depuis ma decision"],
    en: ["after my decision", "since my decision"],
    tr: [], pl: [], ro: [],
  }),
  beispiel: "Was ist nach meiner Entscheidung passiert?",
  quelle: "V2 · Entscheidungsdossiers (nur lesen)",
  leser: mitRahmenLeser(nachDossierAntwort),
});

/** Für die Porte der Domänen (anschluss/assistent.js v2DomaeneDazu) : [] bei Schlüssel AUS. */
export const nachDossierDomaenen = () => (nachDossierAn() ? [V2_DOSSIER_DOMAENE] : []);
