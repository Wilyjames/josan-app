// ============================================================
//  C2-SIM-FREI (23.12.2026) — « Aufträge des Zwillings » : UN ORDRE SE LIT. Hier la ligne montrait le brouillon brut
//  (« ma: 41 · dok: d-… ») : personne ne pouvait juger, 331 ordres en 30 jours, un seul exécuté.
//  Clé zwilling:auftrag_klartext_1223, livrée AUS : la ligne d'hier. AN : le nom de la personne, du type et de la pièce, lus À L'AFFICHAGE
//  dans ce que ce compte a déjà le droit de lire ; rien n'est écrit, l'ordre garde ses seuls ids. Une pièce médicale ne dit jamais son type
//  (Art. 9 DSGVO). Ce qui ne se retrouve pas se dit « nicht gefunden », ce qui ne se lit pas « nicht gelesen » : jamais un id, jamais deviné.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { istMedizinisch } from "../../verwaltung/logic.js";

export const KLARTEXT_SCHALTER = "zwilling:auftrag_klartext_1223";
export const klartextAn = (lies = schalterAn) => { try { return lies(KLARTEXT_SCHALTER) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : null);
const karte = (l) => (l ? new Map(l.filter(Boolean).map((x) => [txt(x.id), x])) : null);
const datum = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(v)); return m ? `${m[3]}.${m[2]}.${m[1]}` : txt(v); };

const PORTEN = {
  stamm: async () => (await import("../../../lib/storage.js")).sGet("app:stammdaten", null),
  verwaltung: async () => (await import("../../verwaltung/repository.js")).verwaltungRepository.uebersicht(),
};
/** Ce que les ordres de cette liste citent : les Stammdaten pour une personne, la Verwaltung pour un type ou une pièce. Rien d'autre n'est lu. */
export async function klartextLaden(auftraege, porten = PORTEN) {
  const felder = new Set((auftraege || []).flatMap((a) => Object.keys((a && a.entwurf) || {})));
  const dok = ["dok", "neuer", "typ"].some((k) => felder.has(k)), ma = felder.has("ma") || felder.has("maId") || dok;
  const lies = async (noetig, f) => { if (!noetig) return null; try { return await f(); } catch { return null; } };
  const [sd, vw] = await Promise.all([lies(ma, porten.stamm), lies(dok, porten.verwaltung)]);
  const typen = vw && liste(vw.dokumentTypen) ? [...liste(vw.dokumentTypen), ...(liste(vw.dokumentTypenPapierkorb) || [])] : null;
  return { personen: karte(liste(sd && sd.mitarbeiter)), typen: karte(typen), dokumente: karte(liste(vw && vw.maDokumente)) };
}

const finde = (m, id, wort) => (!m ? "nicht gelesen" : m.has(txt(id)) ? wort(m.get(txt(id))) : "nicht gefunden");
const person = (id, k) => finde(k.personen, id, (m) => txt(m.name) || "ohne Namen");
const typ = (id, k) => finde(k.typen, id, (t) => (istMedizinisch(t.kategorie) ? "medizinisches Dokument" : txt(t.name) || "ohne Namen"));
/** Une pièce : son type, sa personne (si l'ordre ne la nomme pas déjà), sa date de fin. */
const dokument = (id, k, mitPerson) => finde(k.dokumente, id, (d) => [typ(d.typId, k), mitPerson ? person(d.mitarbeiterId, k) : "", d.ablaufAm ? `gültig bis ${datum(d.ablaufAm)}` : ""].filter(Boolean).join(", "));

const FELD = {
  ma: (v, k) => ["Person", person(v, k)], maId: (v, k) => ["Person", person(v, k)],
  felder: (v) => ["Es fehlt", txt(v)],
  typ: (v, k, e) => (e.dok ? null : ["Dokumenttyp", typ(v, k)]),   // la pièce dit déjà son type
  dok: (v, k, e) => ["Dokument", dokument(v, k, !e.ma)],
  neuer: (v, k) => ["Ersetzt durch", dokument(v, k, false)],
  stufe: (v, k, e) => (!e.dok ? null : txt(v) === "abgelaufen" ? ["Stand", "abgelaufen"] : /^\d+$/.test(txt(v)) ? ["Stand", `läuft in höchstens ${txt(v)} Tagen ab`] : null),
  werkstunden: (v) => ["Wartet seit", `${txt(v)} Arbeitsstunden`],
  austritt: (v) => ["Austritt", datum(v)], seit: (v) => ["Seit", datum(v)], bis: (v) => ["Bis", datum(v)], frist: (v) => ["Frist", datum(v)],
  organisationDeadline: (v) => ["Vorgeschlagene Frist", datum(v)], anzahl: (v) => ["Anzahl", txt(v)],
};
/** Clé technique sans mot pour une personne : on la tait plutôt que de montrer un id. Un texte (titel, text …) reste lisible. */
const STUMM = /^(id|version|nachfolger|art|schluessel|key|zeiger|drole|pfad|mappe|nk|massnahme|vorlage)$|Id$/;
/** → « Person: … · Es fehlt: … » ; un ordre qui ne porte que des ids le dit en clair. `karten` null : pas encore lu. */
export function klartext(entwurf, karten) {
  if (!karten) return "Wird gelesen …";
  const e = entwurf || {};
  const satz = Object.entries(e).map(([f, v]) => {
    if (v == null || txt(v) === "" || (!Object.hasOwn(FELD, f) && STUMM.test(f))) return "";
    const z = Object.hasOwn(FELD, f) ? FELD[f](v, karten, e) : [f.charAt(0).toUpperCase() + f.slice(1), v === true ? "ja" : v === false ? "nein" : txt(v)];
    return z && z[1] ? `${z[0]}: ${z[1]}` : "";
  }).filter(Boolean).join(" · ");
  return satz || (Object.keys(e).length ? "Welcher Eintrag gemeint ist, steht nicht im Auftrag" : "");
}
