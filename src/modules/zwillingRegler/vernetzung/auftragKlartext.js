// ============================================================
//  C2-SIM-FREI (23.12.2026) — « Aufträge des Zwillings » : UN ORDRE SE LIT. Hier la ligne montrait le brouillon brut
//  (« ma: 41 · dok: d-… ») : personne ne pouvait juger, 331 ordres en 30 jours, un seul exécuté.
//  Clé zwilling:auftrag_klartext_1223, livrée AUS : la ligne d'hier. AN : le nom de la personne, du type et de la pièce, lus À L'AFFICHAGE
//  dans ce que ce compte a déjà le droit de lire ; rien n'est écrit, l'ordre garde ses seuls ids. Une pièce médicale ne dit jamais son type
//  (Art. 9 DSGVO). Ce qui ne se retrouve pas se dit « nicht gefunden », ce qui ne se lit pas « nicht gelesen » : jamais un id, jamais deviné.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js"; import { gesteVon } from "../../../lib/vernetzung/gesten.js";
import { ANFORDERUNG_TYP } from "../../anforderungen/anforderungen.js";
import { istMedizinisch } from "../../verwaltung/logic.js"; import { RESSOURCEN_EINTRAEGE, RESSOURCEN_PORTEN, RESSOURCEN_QUELLE } from "./ressourcenEintrag1225.js";   // JUMEAU-3 (25.12.) : Material, Fahrzeug, Unterkunft

export const KLARTEXT_SCHALTER = "zwilling:auftrag_klartext_1223";
export const klartextAn = (lies = schalterAn) => { try { return lies(KLARTEXT_SCHALTER) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : null);
const karte = (l) => (l ? new Map(l.filter(Boolean).map((x) => [txt(x.id), x])) : null);
const datum = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(v)); return m ? `${m[3]}.${m[2]}.${m[1]}` : txt(v); };

const PORTEN = {
  stamm: async () => (await import("../../../lib/storage.js")).sGet("app:stammdaten", null),
  verwaltung: async () => (await import("../../verwaltung/repository.js")).verwaltungRepository.uebersicht(),
  koordination: async () => (await import("../../../lib/storage.js")).sGet("state:koordination", null),
  alle: async () => (await import("../../chat/teamRechte.js")).teamServer.alleLesen(),
  gruppen: async () => (await import("../../chat/gruppen.js")).gruppenServer.meine(),
  anforderungen: async () => (await import("../../anforderungen/anforderungen.js")).anforderungenRepository.lesen(),
  ...RESSOURCEN_PORTEN,
};
/** JUMEAU-2 (24.12.2026) : un ordre qui ne porte qu'un `id` demandait un Ja sans dire sur quoi. Selon son geste, l'écran lit le titre de la
 *  Aufgabe, du Ziel, du Bericht, le début du message, le nom de la Gruppe ou le genre de l'Anforderung ; introuvable : la phrase d'avant. */
const QUELLE = [["koordination", /^(pl\.koordination|km\.todo)\.|\.aufgabe[A-Z]|\.organisation[A-Z]/], ["alle", /\.alle(Mitarbeiter|Moderation)\./], ["gruppen", /\.(teamGruppe|gruppeUnterweisung)\./], ["anforderungen", /^pl\.anforderungen\./], ...RESSOURCEN_QUELLE];
const kurz = (t) => { const x = txt(t).replace(/\s+/g, " "); return x.length > 90 ? x.slice(0, 89).trimEnd() + "…" : x; };
const EINTRAEGE = {
  koordination: (k) => [["todos", "Aufgabe"], ["ziele", "Ziel"], ["berichte", "Bericht"], ["entscheidungen", "Entscheidung"]].flatMap(([f, wort]) => (liste(k && k[f]) || []).filter(Boolean).map((x) => [x.id, wort, x.titel || x.text])),
  alle: (a) => (liste(a && a.nachrichten) || []).map((n) => [n.id, "Nachricht", typeof n.text === "string" ? n.text : ""]),
  gruppen: (g) => (liste(g && g.gruppen) || liste(g) || []).map((x) => [x.id, "Gruppe", x.name]),
  anforderungen: (a) => (liste(a && a.anforderungen) || []).map((x) => [x.id, "Anforderung", [(ANFORDERUNG_TYP[x.typ] || {}).dispo, x.frist ? `Frist ${datum(x.frist)}` : ""].filter(Boolean).join(", ")]),
  ...RESSOURCEN_EINTRAEGE,
};
/** FONCTIONS-1 (25.12.) : une porte qui sait dire de quoi elle parle (`worauf` du geste) le dit ici aussi, comme dans « Mein Zwilling ». Clé : l'objet du brouillon, jamais son contenu (deux portes peuvent porter le même mois). */
async function woraufLaden(auftraege) {
  const m = new WeakMap(); await Promise.all((auftraege || []).map(async (a) => { const g = a && gesteVon(a.geste); if (!g || !g.worauf || !a.entwurf) return; try { const t = txt(await g.worauf(a.entwurf)); if (t) m.set(a.entwurf, t); } catch { /* la ligne reste */ } })); return m;
}
/** Ce que les ordres de cette liste citent : les Stammdaten pour une personne, la Verwaltung pour un type ou une pièce. Rien d'autre n'est lu. */
export async function klartextLaden(auftraege, porten = PORTEN) {
  const felder = new Set((auftraege || []).flatMap((a) => Object.keys((a && a.entwurf) || {})));
  const dok = ["dok", "neuer", "typ"].some((k) => felder.has(k)), ma = felder.has("ma") || felder.has("maId") || felder.has("empfaenger") || dok;
  const lies = async (noetig, f) => { if (!noetig) return null; try { return await f(); } catch { return null; } };
  const braucht = (re) => (auftraege || []).some((a) => a && re.test(txt(a.geste)) && ((a.entwurf || {}).id || (a.entwurf || {}).gruppe));
  const [sd, vw, ...rest] = await Promise.all([lies(ma, porten.stamm), lies(dok, porten.verwaltung), ...QUELLE.map(([n, re]) => lies(!!porten[n] && braucht(re), porten[n]))]);
  const eintraege = new Map(rest.flatMap((x, i) => (x ? EINTRAEGE[QUELLE[i][0]](x) : [])).filter(([id, , t]) => txt(id) && txt(t)).map(([id, wort, t]) => [txt(id), [wort, kurz(t)]]));
  const typen = vw && liste(vw.dokumentTypen) ? [...liste(vw.dokumentTypen), ...(liste(vw.dokumentTypenPapierkorb) || [])] : null;
  return { personen: karte(liste(sd && sd.mitarbeiter)), typen: karte(typen), dokumente: karte(liste(vw && vw.maDokumente)), eintraege, worauf: await woraufLaden(auftraege) };
}

const finde = (m, id, wort) => (!m ? "nicht gelesen" : m.has(txt(id)) ? wort(m.get(txt(id))) : "nicht gefunden");
const person = (id, k) => finde(k.personen, id, (m) => txt(m.name) || "ohne Namen");
const typ = (id, k) => finde(k.typen, id, (t) => (istMedizinisch(t.kategorie) ? "medizinisches Dokument" : txt(t.name) || "ohne Namen"));
/** Une pièce : son type, sa personne (si l'ordre ne la nomme pas déjà), sa date de fin. */
const dokument = (id, k, mitPerson) => finde(k.dokumente, id, (d) => [typ(d.typId, k), mitPerson ? person(d.mitarbeiterId, k) : "", d.ablaufAm ? `gültig bis ${datum(d.ablaufAm)}` : ""].filter(Boolean).join(", "));

const eintrag = (v, k) => (k.eintraege && k.eintraege.get(txt(v))) || null;
const STATUS = { offen: "offen", in_arbeit: "in Arbeit", erledigt: "erledigt", geprueft: "geprüft", blockiert: "blockiert", verworfen: "verworfen", storniert: "storniert" };
/** Un ordre pour plusieurs personnes (Wochenkontingent) : les trois premiers noms et combien suivent, au lieu de « Person: nicht gefunden ». */
const mehrere = (ids, k) => ["Namen", k.personen ? `${ids.slice(0, 3).map((id) => person(id, k)).join(", ")}${ids.length > 3 ? ` und ${ids.length - 3} weitere` : ""}` : "nicht gelesen"];
const FELD = {
  id: eintrag, gruppe: eintrag, status: (v) => ["Neuer Stand", STATUS[txt(v)] || txt(v).replace(/_/g, " ")],
  ma: (v, k) => ["Person", person(v, k)], maId: (v, k) => (txt(v).includes("|") ? mehrere(txt(v).split("|").filter(Boolean), k) : ["Person", person(v, k)]),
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
const STUMM = /^(id|rolle|version|nachfolger|art|schluessel|key|zeiger|drole|pfad|mappe|nk|massnahme|vorlage)$|Id$/;
/** « Leistungsnachweis anfordern » (25.12.) : la Baustelle, la période et les noms, au lieu de « Bi: 1 · Empfaenger: … ». null : un autre ordre. */
const lnAnfrage = (e, k) => { if (!e.key || !e.empfaenger || !e.titel) return null; const wer = txt(e.empfaenger).split(",").map((x) => x.trim()).filter(Boolean), bis = e.bis && e.bis !== e.von ? ` bis ${datum(e.bis)}` : "";
  return [`${txt(e.titel)}${e.von ? `, ${datum(e.von)}${bis}` : ""}`, `an ${wer.length > 3 ? `${wer.length} Personen` : k.personen ? wer.map((id) => person(id, k)).join(", ") : `${wer.length} ${wer.length === 1 ? "Person" : "Personen"}, Namen nicht gelesen`}`].join(" · "); };
const OHNE_EINTRAG = "Welcher Eintrag gemeint ist, steht nicht im Auftrag";
/** → « Person: … · Es fehlt: … » ; un ordre qui ne porte que des ids le dit en clair. `karten` null : pas encore lu. */
export function klartext(entwurf, karten) {
  if (!karten) return "Wird gelesen …";
  const e = entwurf || {}, ln = lnAnfrage(e, karten); if (ln) return ln; const gesagt = karten.worauf && karten.worauf.get(e); if (gesagt) return gesagt;
  const satz = Object.entries(e).map(([f, v]) => {
    if (v == null || txt(v) === "" || (!Object.hasOwn(FELD, f) && STUMM.test(f))) return "";
    const z = Object.hasOwn(FELD, f) ? FELD[f](v, karten, e) : [f.charAt(0).toUpperCase() + f.slice(1), v === true ? "ja" : v === false ? "nein" : txt(v)];
    return z && z[1] ? `${z[0]}: ${z[1]}` : "";
  }).filter(Boolean).join(" · ");
  return satz || (Object.keys(e).length ? OHNE_EINTRAG : "");
}
/** Ce qu'un ordre FAIT portait : comme `klartext`, sans la phrase vide ; une Aufgabe effacée se retrouve dans ce que le retour a gardé (`ergebnis.wieder`, rueckBild1224.js). */
export function getanKlartext(a, karten) {
  const t = klartext(a && a.entwurf, karten); if (t && t !== OHNE_EINTRAG) return t;
  try { const w = JSON.parse(a.ergebnis.wieder).weg; return kurz(w.titel || w.text); } catch { return ""; }
}
