// ============================================================
//  C2-PS-INNEN-W3 · 22.12.2026 — H.4 : LES PIÈCES REÇUES (Nachweise, Rechnungsdateien, Ausgangsdokumente, Aushänge) dans leur bâtiment
//  (clé planspiel:innen_modell_1222). Une seule lecture, celle du Datencenter : `datencenterRepository.quellen({ nur })` puis
//  `sammleDokumente` + sa couche document + son voile par profil. Rien n'est recopié, aucun fichier n'est ouvert.
//  JAMAIS lu : la Personalakte (`state:verwaltung` passe par elle : ses documents restent à la lecture de verwaltungLesen1220), la paie.
//  JAMAIS repris : le nom du fichier, le motif d'une absence, un montant, une adresse e-mail.
//  LECTURE SEULE. Une source tombée = sa catégorie est nommée dans `fehlt` → « nicht gelesen », jamais 0.
// ============================================================
import { txt, istObj } from "./innenW3Auszug1222.js";
import { isoTag } from "../lesen/innen/_innen.js";
import { PAIE_ANTRAG } from "./innenAntraegeLesen1220.js";

/** Catégorie du Datencenter → sa source. Les catégories des autres fenêtres (LN, Fotos, Tankbelege, Fahrzeuge) s'y ajoutent sans autre code. */
export const BELEG_QUELLE = Object.freeze({ foto: "state:baustellenfotos", au: "state:antraege", ma_dokument: "state:qualis", rechnung: "state:rechnungzuordnung", ausgangsdokument: "state:dokumente", systemerzeugt: "state:dokumente", dokumentation: "state:dokumentationen", anschlag: "state:anschlaege" });
/** Le bâtiment où chaque pièce arrive. */
export const BELEG_ORT = Object.freeze({ antraege: ["au"], finanzen: ["rechnung"], verwaltung: ["ma_dokument"], qm: ["ausgangsdokument", "systemerzeugt", "dokumentation"], kommunikation: ["anschlag"] });
const STATUS_KEY = "state:dateien_status", SCHICHT_KEY = "state:datencenter";

const tag = (v) => (/^\d{4}-\d{2}-\d{2}/.test(txt(v)) ? txt(v) : null);
const liste = (v) => (Array.isArray(v) ? v.filter(istObj) : []);
const name = (v) => (txt(v) && !txt(v).includes("@") ? txt(v) : null);
const MEDIZIN = /medizin|gesundheit|krank|arzt|ärzt|befund|\bau\b|attest|impf|pf[äa]nd|steuer|sozialvers|bank/i;
/** Le nom d'un fichier de travail. Jamais celui d'une photo, d'un certificat ou d'une pièce de paie. */
const DATEINAME = new Set(["rechnung", "ausgangsdokument", "systemerzeugt", "dokumentation", "anschlag"]);
const dateiname = (kategorie, d) => { const n = txt(d.name); return DATEINAME.has(kategorie) && /\.[a-z0-9]{2,5}$/i.test(n) && !MEDIZIN.test(n) && !PAIE.test(n) ? n : null; };
const PAIE = /lohn|gehalt|verdienst|vorschuss|\bazk\b/i;

/** Ce que la SOURCE sait de sa pièce : personne, Baustelle, rattachement, décision. `urteil` null = aucune décision n'est prévue. */
const AUS = {
  foto(r) { return { ...r.kasten(r.roh.kasten), zugeordnet: !!r.kasten(r.roh.kasten).montag, urteil: null }; },   // C2-PS-INNEN-W1 : les photos de la Baustelle ; ni leur nom de fichier ni leur note
  au(r) { const a = r.roh; return PAIE_ANTRAG.test(`${txt(a.typ)} ${txt(a.art)}`) || a.storniert === true || /storniert|entfallen/.test(txt(a.status)) ? null
    : { person: txt(a.maId) || txt(a.mitarbeiterId) || r.idVonName(a.name) || null, von: name(a.name), zugeordnet: true, urteil: a.status === "genehmigt" ? "ja" : a.status === "abgelehnt" ? "nein" : "offen", bezug: `abwesenheit:${txt(a.id)}` }; },
  ma_dokument(r) { const q = r.roh, n = txt(q.name); return MEDIZIN.test(`${n} ${txt(q.fname)}`) || PAIE.test(`${n} ${txt(q.fname)}`) ? null
    : { person: txt(q.maId) || null, titel: n || null, von: name(q.von), zugeordnet: !!txt(q.maId), urteil: null, frist: tag(q.ablauf), schluessel: txt(q.id) }; },
  rechnung(r) { const [w, b] = r.id.split("|"); return { ...r.kasten(r.id), titel: txt(r.roh.nr) || null, baustelle: r.titelVon(w, b), von: name(r.roh.von || r.roh.akteur), zugeordnet: true, urteil: null, schluessel: txt(r.roh.nr) || null }; },
  ausgangsdokument(r) { const d = r.roh, [w, b] = txt(d.baustelle).split("|"), z = txt(d.zustand).toLowerCase(), zurueck = r.vor === "ausgangsdokument-rueckgabe";
    return { ...r.kasten(d.baustelle), titel: txt(d.vorlage) || null, baustelle: r.titelVon(w, b), von: name(((zurueck ? d.rueckgabe : d.ausgabe) || {}).von), zugeordnet: !!(txt(d.akte) || txt(d.baustelle)), zurueck,
      urteil: /^(unterschrieben|archiviert)$/.test(z) ? "ja" : z === "abgelehnt" ? "nein" : "offen", wartet: z === "gesendet" ? "unterschrift" : null }; },
  dokumentation(r) { const d = r.roh; return PAIE.test(`${txt(d.titel)} ${txt(d.abteilungId)}`) ? null : { titel: txt(d.titel) || txt(d.nummer) || null, von: name(d.von), zugeordnet: null, urteil: d.stand === "endgueltig" ? "ja" : "offen" }; },
  anschlag(r) { return { titel: txt(r.roh.titel) || null, von: name(r.roh.von), zugeordnet: null, urteil: null, frist: tag(r.roh.gueltigBis), aushang: true }; },
};
AUS.systemerzeugt = AUS.ausgangsdokument;

/** L'objet source d'une ligne du centre, par son id (« au:… », « quali:… »). */
function rohKarten(q) {
  const je = (l) => new Map(liste(l).map((x) => [txt(x.id), x])), doks = je(q.ausgangsdokumente);
  const fotos = Object.entries(istObj(q.fotos) ? q.fotos : {}).flatMap(([kasten, l]) => liste(l).map((f) => ({ ...f, kasten })));
  return { foto: je(fotos), au: je(q.antraege), quali: je(q.qualis), re: new Map(Object.entries(istObj(q.rechnungZuordnung) ? q.rechnungZuordnung : {})), ausgangsdokument: doks, "ausgangsdokument-rueckgabe": doks, dokumentation: je(q.dokumentationen), anschlag: je(q.anschlaege) };
}

/**
 * PUR. `q` = quellen() du Datencenter, `R` = ses règles (logic.js), `overlay` / `status` = ses deux couches (null = non lues), `kaputt` = clés non lues.
 * → { zeilen, fehlt: [catégorie], statusFehlt } ; une ligne : { id, kategorie, titel, person, von, baustelle, am, datei, freigegeben, zugeordnet, stand, urteil, … }.
 */
export function belegeAuszug(q, { R, kategorien, profil, weeks = [], overlay = null, status = null, kaputt = [], idVonName = () => null }) {
  if (!istObj(q)) return null;
  const darf = new Set(R.sichtbareKategorien(profil)), fehlt = kategorien.filter((k) => kaputt.includes(BELEG_QUELLE[k]) || !darf.has(k)), offen = new Set(kategorien.filter((k) => !fehlt.includes(k)));
  const titelVon = (w, b) => { const s = liste(weeks).find((x) => x.tag === w), B = s && Array.isArray(s.blocks) ? s.blocks[Number(b)] : null; return (B && txt((B.titles || []).find(Boolean))) || null; };
  const kasten = (key) => { const [w, b] = txt(key).split("|"), s = liste(weeks).find((x) => txt(x.tag) === w), montag = s && b !== "" && Number.isInteger(Number(b)) ? isoTag(s.monday) || null : null; return montag ? { montag, bi: Number(b) } : { montag: null, bi: null }; };
  const karten = rohKarten(q), alle = R.wendeOverlayAn(R.sammleDokumente({ ...q, weeks: weeks || [] }), overlay || {}, { statusOverlay: status || {} });
  // le voile et le bâtiment suivent la SOURCE : un reclassement du centre range, il ne déplace pas la pièce d'un service à l'autre
  const zeilen = [], dazu = (id, kategorie, roh, d) => {
    const m = /^([a-z-]+):(.+)$/.exec(id), x = AUS[kategorie]({ id: m[2], vor: m[1], roh, titelVon, idVonName, kasten });
    if (!x) return;
    zeilen.push({ id, kategorie, titel: null, person: null, von: null, baustelle: null, frist: null, schluessel: null, bezug: null, ...x, am: tag(d.datum), datei: !!d.dateiId, dateiname: dateiname(kategorie, d), freigegeben: roh.freigegeben === true,
      stand: status == null && !d.bearbStatus ? null : status == null && d.bearbStatus === "neu" ? null : d.bearbStatus });
  };
  for (const d of alle) {
    const kategorie = d.quellKategorie || d.kategorie, m = /^([a-z-]+):(.+)$/.exec(txt(d.id));
    if (!m || !offen.has(kategorie) || !karten[m[1]]) continue;
    const roh = karten[m[1]].get(m[2]);
    if (roh) dazu(d.id, kategorie, roh, d);
  }
  return { zeilen, fehlt, statusFehlt: status == null };
}

/** La lecture réelle. `nur` = les clés des catégories demandées ; rend { q, overlay, status, kaputt }. */
export async function belegeLesen(nur) {
  const [D, S, F] = await Promise.all([import("../../datencenter/repository.js"), import("../../../lib/storage.js"), import("../../../lib/leseFehler.js")]);
  const [q, einst, status] = await Promise.all([D.datencenterRepository.quellen({ nur }), D.datencenterRepository.einstellungen(), D.datencenterRepository.bearbStatusList()]);
  const tot = (k) => !!F.leseFehlerFuer(k) || (k !== "state:dokumente" && !S.frischGelesen(k));   // state:dokumente a son propre lecteur (têtes de liste)
  const kaputt = nur.filter((k) => ((q._stand || {}).fehlendeQuellen || []).includes(k) || tot(k));
  // la couche du centre porte les retraits : sans elle, une pièce retirée passerait pour reçue → rien ne se montre
  return { q, overlay: istObj(einst) ? einst.dokumente || {} : {}, status: tot(STATUS_KEY) ? null : status || {}, kaputt: tot(SCHICHT_KEY) ? [...nur] : kaputt };
}

/** Les pièces de ces catégories, pour ce profil. */
export async function belegeLaden(kategorien, { lesen = belegeLesen, profil = null, weeks = [], idVonName } = {}) {
  const R = await import("../../datencenter/logic.js"), nur = [...new Set(kategorien.map((k) => BELEG_QUELLE[k]))];
  const r = await lesen(nur);
  return r ? belegeAuszug(r.q, { R, kategorien, profil, weeks, overlay: r.overlay, status: r.status, kaputt: r.kaputt || [], idVonName }) : null;
}
