// ============================================================
//  08.11.2026 · KOMM-2 (a) tête 1 — LE PANNEAU « ANFORDERUNGEN » DE TEAM (côté Dispo).
//  Pur : aucune écriture, aucun appel. Lit la réponse de team_anforderungen_lesen
//  (20261108203000) TELLE QUELLE : la Fälligkeit, les compteurs (gesamt, erledigt,
//  ueberfaellig), le statut par destinataire viennent du serveur — rien n'est
//  recalculé ici (le client ne devine aucune échéance). Ce fichier ne fait que
//  filtrer, nommer et bâtir la demande de « stellen » ; le serveur juge tout
//  (droit Dispo, type, Frist obligatoire, destinataires avec compte).
// ============================================================
import { ANFORDERUNG_TYP, neueAnforderungId } from "./anforderungen.js"; import { einspringenFrage } from "./fuerDichAnsicht.js"; import { ficheAktiv } from "../stammdaten/ficheLuecken.js";   // FAUTE-A2-partiels-30 (13.11)

/** Les filtres du panneau (maquette : Alle · Überfällig · Heute & morgen). */
export const ANFORDERUNG_FILTER = Object.freeze([
  Object.freeze({ k: "alle", label: "Alle" }),
  Object.freeze({ k: "ueberfaellig", label: "Überfällig" }),
  Object.freeze({ k: "bald", label: "Heute & morgen" }),
]);

const liste = (lesung) => (Array.isArray(lesung && lesung.anforderungen) ? lesung.anforderungen.filter((a) => a && a.id) : []);
const zahl = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const offenZahl = (a) => Math.max(0, zahl(a.gesamt) - zahl(a.erledigt));
const zurueck = (a) => !!a.zurueckgezogen_am; const WEITERE_TYPEN = Object.freeze({ erinnerung: "Erinnerung", dokument_anfordern: "Dokument anfordern" });   // 260100 / 270100 : zwei Server-Typen außerhalb des Menüs — die Disposition liest ein Wort, nie den Schlüssel
// E8 (KOMM-10, contrat KOMM_E8 / 270500) : la source lue par le serveur — « name · n von m » côté Dispo ;
// n / m null (lecture MA) → le nom seul ; quelle null (source illisible maintenant) → rien.
const quelleText = (q) => {
  const name = q && typeof q.name === "string" ? q.name.trim() : "";
  if (!name) return "";
  return Number.isFinite(q.n) && Number.isFinite(q.m) ? `${name} · ${q.n} von ${q.m}` : name;
};

/** Une ligne lisible : « 2 von 5 », état, étiquette d'échéance du serveur. */
export function anforderungZeile(a) {
  const t = ANFORDERUNG_TYP[a.typ] || null;
  const f = a.faelligkeit || {};
  const offen = offenZahl(a);
  const status = zurueck(a) ? "zurueckgezogen" : offen === 0 ? "erledigt" : zahl(a.ueberfaellig) > 0 ? "ueberfaellig" : "offen";
  return {
    id: a.id,
    titel: t ? t.dispo : WEITERE_TYPEN[a.typ] || String(a.typ || ""),
    text: [a.details && typeof a.details.dokument === "string" ? a.details.dokument.trim() : "", (a.details && typeof a.details.text === "string") ? a.details.text : ""].filter(Boolean).join(" · "),
    stand: `${zahl(a.erledigt)} von ${zahl(a.gesamt)}`,
    quelle: quelleText(a.quelle),
    offen,
    status,
    etikett: zurueck(a) ? "Zurückgezogen" : offen === 0 ? "Erledigt" : String(f.etikett || ""),
    erinnert: zahl(a.erinnert),
    vonName: a.von_name || "",
    meine: !!a.meine,
    darfErinnern: !zurueck(a) && offen > 0,
    darfZurueckziehen: !zurueck(a) && !!a.meine,
    empfaenger: (Array.isArray(a.empfaenger) ? a.empfaenger : []).map((e) => ({
      profil: e.profil, name: e.name || "", status: e.status || "offen", erinnert: zahl(e.erinnert_zahl), ...(einspringenFrage(a) && e.antwort && typeof e.antwort.ja === "boolean" ? { kann: e.antwort.ja } : {}),   // 24.12 : « erledigt » sagte nicht, ob die Person kann
    })),
  };
}

/** Le panneau : offen (dans l'ordre du serveur, par Frist), puis erledigt ; filtre. */
export function anforderungenAnsicht(lesung, filter = "alle") {
  const alle = liste(lesung).map((a) => ({ a, z: anforderungZeile(a) }));
  const passt = ({ a, z }) => filter === "alle" || (filter === "ueberfaellig" ? z.status === "ueberfaellig"
    : filter === "bald" ? z.status !== "erledigt" && z.status !== "zurueckgezogen" && !!(a.faelligkeit && ["dringend", "heute_morgen"].includes(a.faelligkeit.gruppe)) : true);
  const offen = alle.filter((x) => (x.z.status === "offen" || x.z.status === "ueberfaellig") && passt(x)).map((x) => x.z);
  const erledigt = filter === "alle" ? alle.filter((x) => x.z.status === "erledigt" || x.z.status === "zurueckgezogen").map((x) => x.z) : [];
  const zaehler = Object.fromEntries(ANFORDERUNG_FILTER.map((f) => [f.k, alle.filter((x) => (x.z.status === "offen" || x.z.status === "ueberfaellig")
    && (f.k === "alle" || (f.k === "ueberfaellig" ? x.z.status === "ueberfaellig" : !!(x.a.faelligkeit && ["dringend", "heute_morgen"].includes(x.a.faelligkeit.gruppe))))).length]));
  return { offen, erledigt, zaehler, ueberfaelligIds: alle.filter((x) => x.z.status === "ueberfaellig").map((x) => x.z.id) };
}

/** La pastille du rail « Anforderungen » : les Anforderungen en retard (maquette : rouge). */
export function anforderungenPastille(lesung) {
  return anforderungenAnsicht(lesung).ueberfaelligIds.length;
}

/** Les Mitarbeiter proposés comme destinataires (Stammdaten), actifs, triés, filtrés par la recherche. */
export function empfaengerWahl(mitarbeiter, suche = "", { austrittPruefen = false, heute = "" } = {}) {   // FAUTE-A2-partiels-30 : sous EIN (l'appelant lit l'interrupteur), une fiche sortie (`austritt` passé, ficheAktiv) n'est plus proposée
  const q = String(suche || "").trim().toLowerCase();
  return (Array.isArray(mitarbeiter) ? mitarbeiter : [])
    .filter((m) => m && m.id && m.name && m.aktiv !== false && !m.ausgetreten && !(austrittPruefen && !ficheAktiv(m, heute)))
    .filter((m) => !q || String(m.name).toLowerCase().includes(q))
    .map((m) => ({ id: String(m.id), name: String(m.name) }))
    .sort((x, y) => x.name.localeCompare(y.name, "de"));
}

/** `datetime-local` (heure de l'appareil, Berlin pour la Dispo) → ISO ; vide/illisible → "". */
export function fristIso(lokal) {
  if (!lokal || typeof lokal !== "string") return "";
  const d = new Date(lokal);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}

/** Bâtit la demande de `anforderungenRepository.stellen`. Ce qui manque est dit
 *  avant l'envoi (Frist, destinataire, points de la Checkliste) ; le reste, le serveur le juge. */
export function anforderungEntwurf({ typ, fristLokal, maIds, text = "", punkte = "", bezug = null }, id = neueAnforderungId()) {
  const fehler = [];
  if (!ANFORDERUNG_TYP[typ]) fehler.push("Typ wählen");
  const frist = fristIso(fristLokal);
  if (!frist) fehler.push("Frist ist Pflicht");
  const an = [...new Set((Array.isArray(maIds) ? maIds : []).filter(Boolean).map((x) => "ma:" + x))];
  if (!an.length) fehler.push("Mindestens einen Mitarbeiter wählen");
  const details = {};
  if (String(text || "").trim()) details.text = String(text).trim();
  if (typ === "checkliste") {
    const p = String(punkte || "").split("\n").map((s) => s.trim()).filter(Boolean);
    if (!p.length) fehler.push("Checkliste: mindestens ein Punkt");
    details.punkte = p;
  }
  // E8 (KOMM-10, serveur 270500) : la source d'une Anforderung posée depuis un fil — bezug.konv (alle | brett | dispo_gruppe | gruppe:<uuid>),
  // et bezug.nachricht si elle vient d'un message. Le serveur vérifie que l'expéditeur PEUT lire la source, sinon refus.
  if (bezug && typeof bezug.konv === "string" && bezug.konv) details.bezug = { konv: bezug.konv, ...(bezug.nachricht ? { nachricht: String(bezug.nachricht) } : {}) };
  return { fehler, anfrage: fehler.length ? null : { id, typ, frist, an, details } };
}

/** Charte 15:05Z (KOMM-10) : les heures proposées pour la Frist (liste de la maison, plus de datetime-local natif) — 06:00 → 20:00, par demi-heure. */
export const FRIST_ZEITEN = Object.freeze(Array.from({ length: 29 }, (_, i) => String(6 + Math.floor(i / 2)).padStart(2, "0") + (i % 2 ? ":30" : ":00")));

/** TRANCHÉ D4 : l'heure proposée quand la Dispo choisit le jour de la Frist — 12:00 ; mais AUJOURD'HUI, si 12:00 est passé,
 *  le prochain créneau de FRIST_ZEITEN (sinon 20:00, et le serveur dit « in der Vergangenheit »). Heure de l'appareil. */
export function fristStandardZeit(datum, jetzt = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  const heute = `${jetzt.getFullYear()}-${p(jetzt.getMonth() + 1)}-${p(jetzt.getDate())}`;
  if (datum !== heute) return "12:00";
  const nun = p(jetzt.getHours()) + ":" + p(jetzt.getMinutes());
  if ("12:00" > nun) return "12:00";
  return FRIST_ZEITEN.find((z) => z > nun) || FRIST_ZEITEN[FRIST_ZEITEN.length - 1];
}

// 13.11.2026 · FAUTE-A2-partiels-29 — l'heure de la Frist n'était pas revue
// quand la DATE changeait : demain 12:00, puis aujourd'hui à 15:10, il restait
// 12:00 — une Frist déjà passée, que le serveur refusait ensuite. L'heure
// choisie reste tant qu'elle est encore à venir ; sinon, la règle de
// `fristStandardZeit` (la prochaine heure de la liste).
export function fristBeiDatumWechsel(datum, zeit, jetzt = new Date()) {
  if (!zeit) return fristStandardZeit(datum, jetzt);
  const p = (n) => String(n).padStart(2, "0");
  const heute = `${jetzt.getFullYear()}-${p(jetzt.getMonth() + 1)}-${p(jetzt.getDate())}`;
  const nun = p(jetzt.getHours()) + ":" + p(jetzt.getMinutes());
  return datum === heute && zeit <= nun ? fristStandardZeit(datum, jetzt) : zeit;
}

// 13.11.2026 · FAUTE-A2-partiels-30 — le filtre `!m.ausgetreten` lisait un
// champ qu'aucune fiche ne porte : une sortie s'écrit `austritt: "AAAA-MM-JJ"`
// (ficheLuecken.js `ficheAktiv`, décision n°25). Interrupteur
// read_from["anforderungen.austritt_filter"] = "an"
// (docs/schalter/anforderungen-austritt-filter.md), lu par l'appelant.
export const AUSTRITT_FILTER_SCHALTER = "anforderungen.austritt_filter";

