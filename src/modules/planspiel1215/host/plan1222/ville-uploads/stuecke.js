// ============================================================
//  K4 · 22.12.2026 — DES MAGASINS DE L'APP AUX PIÈCES DÉPOSÉES (H.4). PUR : aucune lecture. Relevé du code du 22.12.2026.
//  Une ligne par chemin de belege/wege.js : { sicht: les écrans qui montrent cette source, quellen, stuecke(q) } → [stueck] (modell.js).
//  Une pièce = un dépôt (un Beleg à trois photos compte une fois ; un Leistungsnachweis sur cinq jours aussi). Une copie d'un même fichier
//  dans un second magasin n'est pas recomptée. Retiré, storniert, archiviert, corbeille : ne compte pas.
//  JAMAIS repris : le nom d'une personne, le nom du fichier, un montant, le motif d'une absence, un texte libre.
//  geprueft : true | false (refusé) | null (pas encore) | undefined (non lu). Chemins absents d'ici : l'app n'en a pas de liste lisible.
// ============================================================
import { dokumentPruefung, istMedizinisch } from "../../../../verwaltung/logic.js";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const txt = (v) => (v == null ? "" : String(v).trim());
const L = (v) => (Array.isArray(v) ? v.filter((x) => istObj(x) && !x.geloescht && !x.deletedAt) : []);
const hatId = (v) => (Array.isArray(v) ? v.some(txt) : !!txt(v));
const S = (id, am, x = {}) => ({ id: txt(id), am: txt(am) || null, zugeordnet: true, geprueft: null, angenommen: null, an: null, bau: null, geraet: null, ...x });
/** Un mot d'état → le jugement. ja = accepté ; nein = refusé ; sinon en attente. */
const urteil = (v, ja, nein) => (ja.includes(txt(v)) ? { geprueft: true, angenommen: true } : nein.includes(txt(v)) ? { geprueft: false } : {});
const annahme = (v) => urteil(v, ["voll", "teilweise"], ["abgelehnt"]);
const bau = (n) => (txt(n) ? { an: txt(n), bau: txt(n) } : {});
const fz = (q) => { const m = new Map(L(q.fuhrpark.fahrzeuge).map((f) => [txt(f.id), txt(f.kennzeichen)])); return (id) => ({ an: m.get(txt(id)) || null, zugeordnet: !!txt(id) }); };

// Kraftstoff : les Belege vivent dans `belege[]` ; ceux du bureau n'ont pas d'Anfrage. status « fehlt » = aucune pièce (aussi après un refus).
const notfallDateien = (q) => new Set(L(q.fuelreq.anfragen).flatMap((a) => (istObj(a.nachtraeglich) ? a.nachtraeglich.dateiIds || [] : [])).map(txt));
const belegBau = (q) => { const t = new Map(L(q.fuelreq.transaktionen).map((x) => [txt(x.id), txt(x.anfrageId)])), a = new Map(L(q.fuelreq.anfragen).map((x) => [txt(x.id), x])); return (b) => { const x = a.get(t.get(txt(b.transaktionId))); return bau(x && istObj(x.schichtInfo) ? x.schichtInfo.baustelle : null); }; };
const belegDateien = (b) => (Array.isArray(b.dateien) && b.dateien.length ? b.dateien : [b.dateiId]).map(txt).filter(Boolean);
const vertreten = (b) => istObj(b.stellvertretend) && !b.stellvertretend.entfernt && !b.stellvertretend.abgelehnt;
const TANK = { eingereicht: {}, geprueft: { geprueft: true }, abgeschlossen: { geprueft: true }, abgelehnt: { geprueft: false } };
const tankbelege = (q, nimm) => { const kopie = notfallDateien(q), ort = belegBau(q); return L(q.fuelreq.belege).filter((b) => !b.dateiGeloescht && TANK[txt(b.status)] && belegDateien(b).length && !belegDateien(b).every((f) => kopie.has(f)) && nimm(b)).map((b) => S(b.id, b.createdAt, { ...TANK[txt(b.status)], ...ort(b) })); };
const anfrageStand = (a) => urteil(a.status, ["angenommen", "ausgezahlt", "beleg_erhalten", "abgeschlossen"], ["abgelehnt"]);

// Leistungsnachweise : la même pièce est écrite sous chaque jour qu'elle couvre → une fois par fichier
/** « week|block|day » → la Baustelle du Wochenplan lu (titles par jour) ; semaine non lue : null, jamais devinée. */
export function planBau(weeks) {
  const je = new Map(L(weeks).map((w) => [txt(w.tag), w]));
  return (key) => { const [t, b, d] = txt(key).split("|"), w = je.get(t), B = w && Array.isArray(w.blocks) ? w.blocks[Number(b)] : null, T = B && Array.isArray(B.titles) ? B.titles : []; return txt(d === undefined ? T.find(txt) : T[Number(d)]) || txt(T.find(txt)) || null; };
}
const lnStuecke = (q, buero) => {
  const je = new Map(), plan = planBau(q.weeks);
  for (const [key, r] of Object.entries(istObj(q.ln) ? q.ln : {})) {
    if (!istObj(r) || !hatId(r.fileId) || (txt(r.quelle) === "ln_manager") !== buero || je.has(txt(r.fileId))) continue;
    je.set(txt(r.fileId), S(key, r.ts, { ...urteil(r.st, ["geprueft", "akzeptiert", "whatsapp", "excel"], ["abgelehnt"]), ...bau(r.baustelle || plan(key)), korrektur: Number(r.anzahlAblehnungen) || 0 }));
  }
  return [...je.values()];
};
const papier = (d) => istObj(d.eingang) && d.eingang.art === "papier";
const dokStand = (d) => { const e = (Array.isArray(d.entscheidungen) ? d.entscheidungen : []).filter(istObj).at(-1), gilt = e && (e.version == null || e.version === d.version) ? txt(e.art) : "";
  return gilt === "angenommen" || txt(d.zustand) === "unterschrieben" ? { geprueft: true, angenommen: true } : gilt === "korrektur_angefordert" || txt(d.zustand) === "abgelehnt" ? { geprueft: false } : {}; };
const rueckgaben = (q, nimm) => L(q.dokumente).filter((d) => txt(d.zustand) !== "archiviert" && istObj(d.rueckgabe) && hatId(d.rueckgabe.dateiId) && nimm(d));

// Anträge : storniert = retiré
const antraege = (q, nimm) => L(q.antraege).filter((a) => hatId(a.fileId) && txt(a.status) !== "storniert" && nimm(a));
const antragStand = (a) => urteil(a.status, ["genehmigt"], ["abgelehnt"]);
const ereignisse = (q, nimm) => { const f = fz(q); return L(q.fuhrpark.ereignisse).filter(nimm).map((e) => ({ e, x: f(e.fahrzeugId) })); };
const bewegungen = (q, nimm) => L(q.material.bewegungen).filter((b) => !b.storniert && !b.fehlgeschlagen && nimm(b));
const mehrDateien = (q) => new Set((Array.isArray(q.mehrleistungen) ? q.mehrleistungen : []).filter(istObj).flatMap((m) => m.fotoIds || []).map(txt));
const medTypen = (q) => new Set(L(q.verwaltung.dokumentTypen).filter((t) => istMedizinisch(t.kategorie)).map((t) => txt(t.id)));
const pruefStand = (s) => (s === "geprueft" ? { geprueft: true } : s === "ungueltig" ? { geprueft: false } : {});

const W = (sicht, quellen, stuecke) => Object.freeze({ sicht: Object.freeze(sicht), quellen: Object.freeze(quellen), stuecke });
export const LESER = Object.freeze({
  tankbeleg: W(["fuel"], ["fuelreq"], (q) => tankbelege(q, (b) => !b.direkt && !vertreten(b))),
  "tankbeleg-weiterer": W(["fuel"], ["fuelreq"], (q) => { const ort = belegBau(q); return L(q.fuelreq.belege).flatMap((b) => L(b.teile).slice(1).filter((t) => hatId(t.dateien) && TANK[txt(t.status)]).map((t, i) => S(`${txt(b.id)}#${txt(t.id) || i + 1}`, t.createdAt, { ...TANK[txt(t.status)], ...ort(b) }))); }),
  "tankbeleg-stellvertretend": W(["fuel"], ["fuelreq"], (q) => tankbelege(q, (b) => !b.direkt && vertreten(b))),
  "tankbeleg-buero": W(["fuel", "postfach"], ["fuelreq", "tankbelegzuordnung"], (q) => tankbelege(q, (b) => b.direkt === true).map((s) => { const z = q.tankbelegzuordnung[s.id], fest = istObj(z) && txt(z.status) !== "vorschlag", ziel = fest ? (Array.isArray(z.ziele) && z.ziele.find(istObj)) || z : null; return { ...s, zugeordnet: fest, ...bau(ziel && ziel.baustelle) }; })),
  "notfall-tankung": W(["fuel"], ["fuelreq"], (q) => L(q.fuelreq.anfragen).filter((a) => !a.zurueckgezogen && istObj(a.nachtraeglich) && hatId(a.nachtraeglich.dateiIds)).map((a) => S(a.id, a.createdAt, anfrageStand(a)))),
  "kraftstoff-anfrage-dokument": W(["fuel"], ["fuelreq"], (q) => L(q.fuelreq.anfragen).filter((a) => !a.zurueckgezogen && !a.nachtraeglich && (hatId(a.dateiIds) || hatId(a.dateiId))).map((a) => S(a.id, a.createdAt, { ...anfrageStand(a), ...bau(istObj(a.schichtInfo) ? a.schichtInfo.baustelle : null) }))),
  "ln-mitarbeiter": W(["ln", "postfach"], ["ln"], (q) => lnStuecke(q, false)),
  "ln-buero-upload": W(["ln", "postfach"], ["ln"], (q) => lnStuecke(q, true)),
  "ln-papier": W(["ln", "postfach"], ["dokumente"], (q) => rueckgaben(q, papier).map((d) => S(d.id, d.eingang.am || d.rueckgabe.am, { ...dokStand(d), zugeordnet: !!txt(d.baustelle) && istObj(d.zeitraum) && !!txt(d.zeitraum.von), ...bau(d.baustelle) }))),
  "ln-mail-ruecklauf": W(["projekte"], ["lnMail"], (q) => q.lnMail.filter((m) => istObj(m) && txt(m.status) !== "verworfen").map((m) => S(m.id, m.empfangen_am, { zugeordnet: txt(m.status) === "bestaetigt" }))),
  "dokument-rueckgabe": W(["datencenter", "ln", "postfach"], ["dokumente"], (q) => rueckgaben(q, (d) => !papier(d)).map((d) => S(d.id, d.rueckgabe.am, { ...dokStand(d), ...bau(d.baustelle) }))),
  "baustellen-foto": W(["postfach"], ["baustellenfotos"], (q) => { const plan = planBau(q.weeks); return Object.entries(q.baustellenfotos).flatMap(([k, l]) => L(l).filter((f) => hatId(f.fileId)).map((f) => S(f.id || f.fileId, f.ts, { an: `Woche ${k.split("|")[0]}`, ...bau(plan(k)) }))); }),
  "bautagebuch-foto": W(["dokumentation"], ["bautagebuch"], (q) => q.bautagebuch.filter((e) => istObj(e) && !e.archiviert_am && L(e.fotos).length).flatMap((e) => L(e.fotos).filter((f) => hatId(f.datei)).map((f) => S(`${txt(e.id)}:${txt(f.id || f.datei)}`, e.erstellt_am, bau(e.baustelle))))),
  "au-bescheinigung": W(["antr"], ["antraege"], (q) => antraege(q, (a) => a.typ === "krank" && !a.auNachgereicht).map((a) => S(a.id, a.erstellt, antragStand(a)))),
  "au-nachgereicht": W(["abwesenheiten"], ["antraege"], (q) => antraege(q, (a) => a.typ === "krank" && istObj(a.auNachgereicht)).map((a) => S(a.id, a.auNachgereicht.am, { geraet: "beide" }))),
  "urlaubsantrag-dokument": W(["antr"], ["antraege"], (q) => antraege(q, (a) => a.typ === "urlaub").map((a) => S(a.id, a.erstellt, antragStand(a)))),
  "sonstiges-anliegen": W(["antr"], ["antraege"], (q) => antraege(q, (a) => a.typ === "sonstige").map((a) => S(a.id, a.erstellt, antragStand(a)))),
  // nur Tausch : das Dokument zu einem Vorschuss gehört zum Lohn und wird hier nicht gezählt
  "vorschuss-tausch-dokument": W(["antr"], ["antraege", "sonstige_antraege"], (q) => [...antraege(q, (a) => a.typ === "tausch").map((a) => S(a.id, a.erstellt, antragStand(a))),
    ...L(q.sonstige_antraege.antraege).filter((a) => /tausch/i.test(`${txt(a.typ)} ${txt(a.art)}`) && hatId(a.dateiId) && txt(a.status) !== "entfallen").map((a) => S(`s:${txt(a.id)}`, a.createdAt, urteil(a.status, ["genehmigt", "umgesetzt"], ["abgelehnt"])))]),
  "nachweis-mitarbeiter": W(["dokumente"], ["qualis", "verwaltung"], (q) => { const je = new Map(L(q.verwaltung.maDokumente).filter((d) => istObj(d.quelle) && d.quelle.art === "qualis").map((d) => [txt(d.quelle.id), d])); return L(q.qualis).filter((x) => hatId(x.fileId)).map((x) => S(x.id, x.erstellt, je.has(txt(x.id)) ? pruefStand(dokumentPruefung(je.get(txt(x.id)))) : {})); }),
  "medizinisches-dokument": W(["medizinisch"], ["verwaltung"], (q) => { const med = medTypen(q); return L(q.verwaltung.maDokumente).filter((d) => med.has(txt(d.typId))).map((d) => S(d.id, d.createdAt || d.ausgestelltAm, { ...pruefStand(dokumentPruefung(d)), dateiGelesen: false })); }),
  "arbeitsunfall-foto": W(["medizinisch", "lohnauto"], ["verbandbuch"], (q) => q.verbandbuch.filter((u) => istObj(u) && !u.archiviert_am && hatId(u.foto_datei)).map((u) => S(u.id, u.gemeldet_am, u.bearbeitet_am ? { geprueft: true } : {}))),
  "fahrzeug-protokoll": W(["fzprotokoll"], ["fuhrpark"], (q) => { const f = fz(q); return L(q.fuhrpark.protokolle).filter((p) => !p.widerrufen && (hatId(p.fotoIds) || hatId(p.unterschriftId))).map((p) => S(p.id, p.ts, f(p.fahrzeugId))); }),
  "panne-foto": W(["fzereignis"], ["fuhrpark"], (q) => ereignisse(q, (e) => e.typ === "panne" && !e.schadenArt && hatId(e.fotoId)).map(({ e, x }) => S(e.id, e.createdAt || e.datum, x))),
  "schaden-foto": W(["fzereignis"], ["fuhrpark"], (q) => ereignisse(q, (e) => (e.schadenArt || e.typ !== "panne") && hatId(e.fotoId)).map(({ e, x }) => S(e.id, e.createdAt || e.datum, x))),
  "fahrzeug-ereignis-anhang": W(["fzereignis"], ["fuhrpark"], (q) => ereignisse(q, (e) => hatId(e.dateiId)).map(({ e, x }) => S(e.id, e.datum, x))),
  "reparatur-rechnung": W(["fzereignis"], ["fuhrpark"], (q) => ereignisse(q, (e) => hatId(e.rechnungDateiId)).map(({ e, x }) => S(e.id, null, x))),
  "fahrzeug-dokument": W(["fzpostfach"], ["fuhrpark"], (q) => { const f = fz(q); return L(q.fuhrpark.dokumente).filter((d) => hatId(d.dateiId)).map((d) => S(d.id, d.ts, f(d.fahrzeugId))); }),
  "material-uebergabe-foto": W(["material", "matverfolgung"], ["material"], (q) => bewegungen(q, (b) => b.typ === "ausgabe" && hatId(b.empfangFotoId)).map((b) => S(b.id, b.empfangBestaetigtTs || b.ts, { ...annahme(b.annahme), ...bau(b.baustelle) }))),
  "material-rueckgabe-foto": W(["material"], ["material"], (q) => L(q.material.rueckgaben).filter((r) => hatId(r.fotoId)).map((r) => S(r.id, r.createdAt, { ...urteil(r.status, ["akzeptiert"], ["abgelehnt"]), ...bau(r.baustelle) }))),
  "material-ausgabe-ablagefoto": W(["material", "matverfolgung"], ["material"], (q) => bewegungen(q, (b) => b.typ === "ausgabe" && b.quelle !== "transfer" && hatId(b.fotoId)).map((b) => S(b.id, b.ts, { ...annahme(b.annahme), ...bau(b.baustelle) }))),
  "material-transfer-beleg": W(["matverfolgung"], ["material"], (q) => bewegungen(q, (b) => b.typ === "ausgabe" && b.quelle === "transfer" && hatId(b.fotoId)).map((b) => S(b.id, b.ts, { ...annahme(b.annahme), ...bau(b.baustelle) }))),
  "material-verlust-foto": W(["material"], ["material"], (q) => {
    const M = q.material, ent = new Map(L(M.verlustMeldungenMaEntscheid).map((e) => [txt(e.meldungId), txt(e.entscheid)])), da = new Set(), aus = [];
    const dazu = (f, s) => { if (!hatId(f) || da.has(txt(f))) return; da.add(txt(f)); aus.push(s); };
    for (const m of L(M.verlustMeldungenMa)) dazu(m.fotoId, S(m.id, m.gemeldetAm, { ...urteil(ent.get(txt(m.id)), ["uebernommen"], ["abgelehnt"]), ...bau(m.baustelle), geraet: "Handy" }));
    for (const b of [...bewegungen(q, (x) => x.typ === "verlust" || x.typ === "schaden"), ...L(M.verlusteNachtraeglich).filter((x) => !x.storniert)]) dazu(b.fotoId, S(b.id, b.ts, { geprueft: true, angenommen: true, ...bau(b.baustelle), geraet: "Büro" }));
    return aus; }),
  mietschein: W(["material"], ["material"], (q) => L(q.material.miete).filter((m) => hatId(m.anhangId) && !m.archiv).map((m) => S(m.id, m.createdAt, { zugeordnet: !!txt(m.baustelle), ...bau(m.baustelle) }))),
  "unterkunft-protokoll-foto": W(["unterkunft"], ["unterkunft_vertraege"], (q) => L(q.unterkunft_vertraege.vertraege).flatMap((v) => L(v.protokolle).filter((p) => hatId(p.fotoIds)).map((p, i) => S(p.id || `${txt(v.id)}:${i}`, p.ts || p.datum)))),
  "abweichung-foto": W(["abweichungen", "qmcockpit"], ["abweichungen"], (q) => q.abweichungen.filter((n) => istObj(n) && istObj(n.herkunft) && n.herkunft.art === "meldung" && hatId(n.herkunft.ref)).map((n) => S(n.id, n.erfasstAm, { ...(n.status === "erfasst" ? {} : n.status ? { geprueft: true } : { geprueft: undefined }), ...bau(istObj(n.ziel) ? n.ziel.bezeichnung : null) }))),
  "nachtrag-nachweis": W(["projekte"], ["nachtraege", "mehrleistungen"], (q) => { const kopie = mehrDateien(q); return L(q.nachtraege).filter((n) => !n.archiviert && txt(n.status) !== "storniert").flatMap((n) => L(n.dateien).filter((d) => hatId(d.dateiId) && !kopie.has(txt(d.dateiId))).map((d) => S(`${txt(n.id)}:${txt(d.dateiId)}`, null, { ...urteil(n.status, ["genehmigt", "abgerechnet"], ["abgelehnt"]) }))); }),
  "mehrleistung-foto": W(["projekte"], ["mehrleistungen"], (q) => L(q.mehrleistungen).filter((m) => hatId(m.fotoIds)).map((m) => S(m.id, m.ts, { ...urteil(m.status, ["uebernommen"], []), ...bau(m.baustelle) }))),
  "team-datei": W(["showroom"], ["dispomsgs"], (q) => L(q.dispomsgs).filter((m) => !m.zurueckgezogen && hatId(m.dateiId)).map((m) => S(m.id, m.ts))),
  "aushang-anhang": W(["msgs"], ["anschlaege"], (q) => L(q.anschlaege.items).filter((a) => hatId(a.dateiId)).map((a) => S(a.id, a.ts))),
  "aufgabe-anhang": W(["todosall", "koord"], ["koordination"], (q) => L(q.koordination.todos).filter((t) => !["storniert", "verworfen"].includes(txt(t.status))).flatMap((t) => L(t.dateien).filter((d) => hatId(d.dateiId)).map((d) => S(`${txt(t.id)}:${txt(d.dateiId)}`, t.createdAt, bau(t.baustelle))))),
  "bericht-anlage": W(["berichte"], ["koordination"], (q) => L(q.koordination.berichte).filter((b) => !b.archiviert).flatMap((b) => L(b.anlagen).filter((a) => !a.archiviert && hatId(a.dateiId)).map((a) => S(`${txt(b.id)}:${txt(a.id || a.dateiId)}`, a.ts || b.createdAt)))),
  "kosten-beleg": W(["kosten"], ["verwaltung"], (q) => L(q.verwaltung.kostenPositionen).filter((k) => hatId(k.dateiId)).map((k) => S(k.id, k.createdAt || k.datum, { zugeordnet: !!(txt(k.baustelle) || txt(k.mitarbeiterId) || txt(k.fahrzeugId)), ...bau(k.baustelle) }))),
  "urlaubsantrag-vorlage": W(["urlaubverw"], ["verwaltung"], (q) => (istObj(q.verwaltung.urlaubVorlage) && hatId(q.verwaltung.urlaubVorlage.fileId) ? [S("vorlage", q.verwaltung.urlaubVorlage.ts)] : [])),
});
/** Les chemins que l'app n'a dans aucune liste lisible d'un coup, et pourquoi (dit à l'écran). */
export const OHNE_LISTE = Object.freeze({
  "kontrolle-mangel-foto": "die App lädt die Fotos erst mit dem einzelnen Kontroll-Protokoll",
  "au-buero": "zählt bei „AU nachreichen“ mit, die App unterscheidet Handy und Büro dort nicht",
  "chat-anhang": "die App führt Chat-Anhänge nur je Gespräch",
  "tagesbericht-anhang": "die App zeigt sie nur je Person und Tag",
});
