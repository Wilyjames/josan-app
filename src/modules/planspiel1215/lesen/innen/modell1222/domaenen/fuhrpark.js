// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — INTÉRIEUR « FUHRPARK » (clé planspiel:innen_modell_1222). Module PUR.
//  LA QUESTION : quel véhicule peut rouler, lequel est arrêté, et pourquoi ? LE PLACEMENT : l'état réel du véhicule, de « wartet auf
//  eine Entscheidung » à « stillgelegt ». Chaque véhicule porte `woche` (sept cases : qui le conduit ce jour-là).
//  SOURCES (`gelesen`) : uebersicht = fuhrparkRepository.uebersicht() (fahrzeuge, zuordnungen, ereignisse, versicherungen,
//  fuehrerscheine, protokolle, fahrzeugAnfragen), schichten, mitarbeiter, karte (seulement la clé de la libération des réparations).
//  C2-ANSCHLUSS-MITTEL 23.12.2026 : la remise signée (km, Tank, défauts, état, clés) et la police (échéance, numéro ; le Beitrag) sont dites
//  sur la carte. Défauts et état : pour le bureau. Police et Beitrag : seulement avec l'écran « Versicherung » (fzversicherung), qui les montre.
//  Puis les écrans que la carte taisait : Fahrten je Fahrzeug (source `fahrten`), ADAC, Kfz-Kosten de l'année, Ereignisse, Fahrzeugpostfach, chacun
//  avec l'écran de l'app qui le montre ; ce qui n'est pas écrit tient en une seule ligne « Noch nicht eingetragen ».
//  JAMAIS LUS : montants des réparations d'une panne (kosten), Bußgeld et Lohnabzug, motif et texte libres d'une panne, numéro et date d'un Führerschein
//  (seulement gültig / abgelaufen / fehlt, comme condition du véhicule).
//  LES GESTES suivent l'état, comme FuhrparkBereich.jsx : pas d'attribution d'un véhicule sans TÜV valable ou en atelier ; une panne avance
//  d'un pas à la fois (gemeldet → geschätzt → bei der Leitung → freigegeben → erledigt).
// ============================================================
import { stueck } from "./_belegeW2.js";
export const TUEV_BALD_TAGE = WARN_STANDARD[1];   // le standard ; ce qui vaut : baldTage()
import {
  txt, liste, istObj, tagAus, datumDe, plusTage, tageBis, mehr, woche, leser, personen, WOCHENTAG,
  schichtenVon, stundenSumme, gestenMacher, bed, objekt, ordnen, darfDomaene, ohneRecht, zahl, zahlDe, kmDe, euro, freiText,
} from "./_hilfeW2.js";
import { mitBestand } from "./_bestandW2.js"; import { baldTage, WARN_STANDARD } from "../../../../../../lib/warnFristen1225.js";   // la Frist réglée, comme fuhrpark/logic.js#tuevInfo
import { gebaeude, raum } from "./_gebaeudeW2.js";
import { lesenInnenFuhrpark } from "../../fuhrpark.js";

export const DOMAENE = "fuhrpark";
export const ANSICHTEN = Object.freeze(["fzliste", "fzzuord", "fzprotokoll", "fzpostfach", "fzereignis", "fzwartung", "fzfahrten"]);
export const FRAGE = "Welches Fahrzeug kann fahren, welches steht, und warum?";
const ALLES = "Fahrzeuge, Zuordnungen und Pannen", FZ = "Fahrzeuge";
export const PLAN = Object.freeze({
  raeume: [
    raum("anfrage", "Anfrage beantworten", "schalter", "Ausgabeschalter", "Hier wird jede Anfrage nach einem Fahrzeug beantwortet.", "Keine Anfrage wartet auf ein Fahrzeug.", ALLES, "Fahrzeug-Anfragen"),
    raum("frei", "Bereit zur Übergabe", "parkplatz", "Stellplatz", "Hier stehen Fahrzeuge, die ohne Fahrer bereit sind.", "Kein Fahrzeug steht frei bereit.", ALLES, FZ),
    raum("vergeben", "Im Einsatz", "tafel", "Schlüsselbrett", "Hier hängen die Schlüssel der Fahrzeuge, die mit Fahrer unterwegs sind.", "Kein Fahrzeug ist mit Fahrer unterwegs.", ALLES, FZ),
    raum("pruefen", "Prüfen und verlängern", "schreibtisch", "Prüftisch", "Hier werden TÜV, Versicherung und Führerschein geprüft und verlängert.", "Keine Frist läuft ab.", ALLES, FZ, "Versicherungen"),
    raum("werkstatt", "Panne und Werkstatt", "pult", "Werkbank", "Hier werden Pannen geklärt und Fahrzeuge repariert.", "Keine Panne und kein Fahrzeug in der Werkstatt.", ALLES, FZ, "Pannen und Unfälle"),
    raum("stillgelegt", "Außer Dienst", "parkplatz", "Abstellplatz", "Hier stehen Fahrzeuge, die nicht mehr eingesetzt werden.", "Kein Fahrzeug ist stillgelegt.", ALLES, FZ),
  ],
  kurz: { anfrage: "Noch nicht beantwortet" },
  tuer: { pruefen: "vergeben", werkstatt: "frei" }, zurueck: [["pruefen", "frei", "Nach der Prüfung: wieder bereit"], ["werkstatt", "frei", "Nach der Reparatur: wieder bereit"]],
  eingang: { domaene: "wochenplan", name: "Wochenplan" }, ausgang: { domaene: "fahrgemeinschaft", name: "Fahrgemeinschaft" },
  ablauf: [[/anfrage|ma_fahrzeug|profil_fahrzeug/, "anfrage"], [/schaden|reparatur/, "werkstatt"], [/austritt/, "stillgelegt"], [/einstellungen/, "pruefen"], [/./, "frei"]],
  signal: [[/bedarf|anfrage/, "anfrage"], [/panne|schaden|reparatur/, "werkstatt"], [/./, "pruefen"]],
});
/** Où va ce que le lecteur d'hier montre et qui n'a pas de véhicule à l'écran. */
const RAEUME = {
  sonst: ["stillgelegt", "dokument", "weiterer Eintrag", "weitere Einträge"], fahrzeug: ["frei", "fahrzeug", "weiteres Fahrzeug", "weitere Fahrzeuge"], zuordnung: ["vergeben", "dokument", "Zuordnung", "Zuordnungen"],
  panne: ["werkstatt", "signal", "erledigte Panne", "erledigte Pannen"], unfall: ["werkstatt", "signal", "Unfall", "Unfälle"], fahrzeuganfrage: ["anfrage", "antrag", "beantwortete Anfrage", "beantwortete Anfragen"],
  protokoll: ["frei", "dokument", "Protokoll", "Protokolle"], versicherung: ["pruefen", "dokument", "Versicherung", "Versicherungen"], kfzkosten: ["pruefen", "rechnung", "Kfz-Kosten-Eintrag", "Kfz-Kosten-Einträge"], dokument: ["pruefen", "dokument", "Dokument im Fahrzeugpostfach", "Dokumente im Fahrzeugpostfach"],
};
const GLEICH = (id) => id.replace(/^ereignis:/, "panne:").replace(/^fahrzeuganfrage:/, "anfrage:");
const FREIGABE_SCHLUESSEL = "fuhrpark:gf11_reparatur_freigabe";

const G = {
  zuordnen: ["fuhrpark.zuordnen", "Fahrer zuordnen", "fzzuord"],
  loesen: ["fuhrpark.zuordnen", "Fahrer vom Fahrzeug nehmen", "fzzuord"],
  periode: ["fuhrpark.zuordnungPeriodeSpeichern", "Zeitraum mit Fahrer planen", "fzzuord"],
  tuev: ["fuhrpark.tuevNeuEintragen", "Neues TÜV-Datum eintragen", "fzwartung"],
  status: ["fuhrpark.speichern", "Fahrzeug und Status ändern", "fzliste"],
  protokoll: ["fuhrpark.protokollAufnehmen", "Übernahme-Protokoll aufnehmen", "fzprotokoll"],
  schein: ["fuhrpark.fuehrerscheinSetzen", "Führerschein eintragen", "fzfuehrerschein"],
  versicherung: ["fuhrpark.versicherungSpeichern", "Versicherung eintragen", "fzversicherung"],
  adac: ["fuhrpark.speichern", "ADAC-Schutz eintragen", "fzadac"],
  kosten: ["fuhrpark.kfzKostenSpeichern", "Kfz-Kosten eintragen", "fzkosten"],
  papier: ["fuhrpark.fahrzeugDokumentAnlegen", "Dokument zum Fahrzeug hochladen", "fzpostfach"],
  ereignis: ["fuhrpark.ereignisSpeichern", "Ereignis eintragen", "fzereignis"],
  anfrageZuordnen: ["fuhrpark.anfrageZuordnen", "Zuordnen und beantworten", "fzprotokoll"],
  anfrageAntwort: ["fuhrpark.fahrzeugAnfrageErledigen", "Anfrage beantworten", "fzprotokoll"],
  meldung: ["fuhrpark.ereignisSpeichern", "Meldung bearbeiten und speichern", "fzereignis"],
  schaetzen: ["fuhrpark.panneStatusSetzen", "Kosten schätzen", "fzereignis"],
  leitung: ["fuhrpark.panneStatusSetzen", "Rechnung an die Leitung senden", "fzereignis"],
  freigeben: ["fuhrpark.reparaturFreigeben", "Reparatur freigeben oder ablehnen", "fzereignis"],
  erledigt: ["fuhrpark.panneStatusSetzen", "Panne als erledigt eintragen", "fzereignis"],
};
const SCHRITTE = ["gemeldet", "geschaetzt", "an_leitung", "erledigt"];
const PANNE = Object.freeze({ gemeldet: "Panne gemeldet, die Kosten sind noch nicht geschätzt.", geschaetzt: "Kosten geschätzt, die Leitung hat die Rechnung noch nicht.",
  an_leitung: "Die Rechnung liegt bei der Leitung.", freigegeben: "Reparatur freigegeben, noch nicht erledigt.", abgelehnt: "Die Leitung hat die Reparatur abgelehnt." });

const TEILE = [["karosserie", "Karosserie"], ["scheiben", "Scheiben"], ["reifen", "Reifen"], ["beleuchtung", "Beleuchtung"], ["innenraum", "Innenraum"], ["warnleuchten", "Warnleuchten"]];   // fuhrpark/josanFormular.js#ZUSTAND_ZEILEN
/** L'état coché au protocole, en un mot ; sans les cases, le texte écrit. null : rien d'écrit. */
function zustandWort(p) {
  const z = istObj(p.formular) && istObj(p.formular.zustand) ? p.formular.zustand : {}, mit = (w) => TEILE.filter(([k]) => z[k] === w).map(([, n]) => n);
  const mangel = mit("mangel"), ohne = mit("nicht_geprueft"), gut = mit("ok");
  if (!mangel.length && !ohne.length && !gut.length) return freiText(p.zustand);
  return [mangel.length ? `Mangel bei ${mangel.join(", ")}` : gut.length ? "in Ordnung" : null, ohne.length ? `nicht geprüft: ${ohne.join(", ")}` : null].filter(Boolean).join(", ");
}
/** Ce que la dernière remise signée dit du véhicule : km et Tank, défauts, clés et état. Un champ vide se nomme. */
function uebergabeZeilen(p) {
  const zurueck = txt(p.art) === "rueckgabe", was = zurueck ? "Rückgabe" : "Übergabe", am = datumDe(p.zeitpunkt || p.ts), wann = am ? ` am ${am}` : "";
  const km = zahl(p.km), form = istObj(p.formular) ? p.formular : {}, n = zahl(form.schluesselAnzahl), mangel = freiText(p.maengel) || freiText(form.bemerkungen), wort = zustandWort(p);
  return [
    bed("km", `${km == null ? `Km-Stand bei der ${was}${wann} nicht eingetragen` : `${kmDe(km)} km bei der ${was}${wann}`}${txt(p.tank) ? `, Tank ${txt(p.tank)}` : ""}`, null),
    bed("maengel", mangel ? `Mangel notiert${wann}: ${mangel}` : `Bei der ${was}${wann} kein Mangel notiert`, null),
    bed("schluessel", `${zurueck ? "Zurückgegeben" : "Übergeben"} ${n == null ? "(Zahl der Schlüssel nicht eingetragen)" : `mit ${mehr(n, "Schlüssel", "Schlüsseln")}`}, Zustand ${wort || "nicht eingetragen"}`, null),
  ];
}
/** La police qui vaut aujourd'hui, sinon la dernière : échéance et numéro, puis le Beitrag. `darf` : l'écran « Versicherung » est ouvert à ce profil. */
function policeZeilen(police, tag, darf, zu) {
  if (!police.length && !zu) return [];
  if (!darf || zu) return [bed("police", "Vertrag und Beitrag der Versicherung: für dein Profil nicht freigegeben", null)];
  const gilt = (v) => !!tag && (!tagAus(v.von) || tagAus(v.von) <= tag) && (!tagAus(v.bis) || tagAus(v.bis) >= tag), bis = (v) => tagAus(v.bis) || "9999";
  const v = [...police].sort((a, b) => gilt(b) - gilt(a) || bis(b).localeCompare(bis(a)))[0], nr = txt(v.versicherungsnummer), b = zahl(v.beitrag), jan = zahl(v.beitragBisJanuar);
  return [
    bed("police", `${tagAus(v.bis) ? `Versichert bis ${datumDe(v.bis)}` : "Versichert, Ende nicht eingetragen"}, ${nr ? `Vertrag ${nr}` : "Vertragsnummer nicht eingetragen"}`, null),
    // l'app écrit 0 quand le Beitrag est laissé vide (repository.js#versicherungSpeichern)
    bed("beitrag", b || jan ? `Beitrag der Versicherung: ${[b ? euro(b) : null, jan ? `${euro(jan)} bis Januar` : null].filter(Boolean).join(", ")}` : "Beitrag der Versicherung nicht eingetragen", null),
  ];
}

const MONAT = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const KOSTENART = Object.freeze({ kfz_steuer: "Kfz-Steuer", versicherung: "Versicherung", leasing: "Leasing", reparatur: "Reparatur" });   // fuhrpark/logic.js#kfzKostenArtLabel
const EREIGNIS = Object.freeze({ panne: "Panne", unfall: "Unfall", wartung: "Wartung", tuev: "TÜV / HU", sonstiges: "Sonstiges" });   // #ereignisTypLabel ; un Bußgeld concerne une personne : jamais ici
const PAPIER = Object.freeze({ uebergabeprotokoll: "Übergabeprotokoll", fahrzeugschein: "Fahrzeugschein", versicherung: "Versicherung", tuev: "TÜV-Bericht", adac: "ADAC-Ausweis", rechnung: "Rechnung" });
const reiheVon = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}`);
const neueste = (l, f) => [...l].sort((a, b) => txt(f(b)).localeCompare(txt(f(a))))[0];
/** Les trajets du véhicule : le mois en cours (nombre, kilomètres), le dernier et le prochain. `F` : la source `fahrten`. */
function fahrtZeilen(F, fid, tag) {
  if (!istObj(F) || !tag) return [bed("fahrten", "Fahrten nicht gelesen", null)];
  if (F.zu) return [bed("fahrten", "Fahrten: für dein Profil nicht freigegeben", null)];
  const alle = liste((liste(F.wagen).find((w) => txt(w.id) === fid) || {}).fahrten).filter((x) => tagAus(x.tag)), monat = `${MONAT[Number(tag.slice(5, 7)) - 1]} ${tag.slice(0, 4)}`;
  const da = alle.filter((x) => x.tag.slice(0, 7) === tag.slice(0, 7)), mitKm = da.filter((x) => zahl(x.km) > 0), km = mitKm.reduce((n, x) => n + zahl(x.km), 0);
  const wie = (x) => `${datumDe(x.tag)}${txt(x.wer) ? `, ${txt(x.wer)}` : ""}${txt(x.ort) ? ` nach ${txt(x.ort)}` : ""}`, letzte = neueste(alle.filter((x) => x.tag < tag), (x) => x.tag), kommt = alle.filter((x) => x.tag >= tag).sort((a, b) => a.tag.localeCompare(b.tag))[0];
  return [
    bed("fahrten", !da.length ? `Im ${monat} keine Fahrt eingetragen` : `${mehr(da.length, "Fahrt", "Fahrten")} im ${monat}, ${!F.tank ? "Kilometer nicht gelesen" : mitKm.length ? `${kmDe(km)} km bei ${mitKm.length === da.length ? "allen" : `${mitKm.length} davon`}` : "Kilometer nicht eingetragen"}`, null),
    letzte && bed("fahrtLetzte", `Letzte Fahrt: ${wie(letzte)}`, null), kommt && bed("fahrtNaechste", `Nächste Fahrt: ${wie(kommt)}`, null),
  ];
}
/** ADAC, coûts de l'année, événements, papiers : ce qui est écrit a sa ligne ; ce qui manque et ce que ce profil ne voit pas tiennent chacun en une. null : la partie n'a pas été lue. */
function akteZeilen(f, { kosten, ereignisse, papiere }, tag, rechte, nurTeil) {
  const fid = txt(f.id), leer = [], zu = [], stumm = [], aus = [], jahr = txt(tag).slice(0, 4), R = liste(rechte);
  const teil = (ansicht, wort, l, sagen) => { if (!R.includes(ansicht) || nurTeil.includes(ansicht)) zu.push(wort); else if (!l) stumm.push(wort); else if (!l.length) leer.push(wort); else aus.push(sagen(l)); };
  const bis = tagAus(f.adacBis);
  teil("fzadac", "ADAC-Schutz", f.adac ? [f] : [], () => bed("adac", !bis ? "ADAC-Schutz eingetragen, Ende nicht eingetragen" : tag && bis < tag ? `ADAC-Schutz abgelaufen am ${datumDe(bis)}` : `ADAC-Schutz bis ${datumDe(bis)}`, null));
  teil("fzkosten", `Kosten ${jahr}`, kosten && kosten.filter((k) => txt(k.fahrzeugId) === fid && txt(k.datum).startsWith(jahr) && zahl(k.betrag) > 0), (l) => { const z = neueste(l, (k) => k.datum); return bed("kosten", `Kosten ${jahr}: ${euro(l.reduce((n, k) => n + zahl(k.betrag), 0))} in ${mehr(l.length, "Eintrag", "Einträgen")}, zuletzt ${KOSTENART[txt(z.art)] || "Sonstiges"} am ${datumDe(z.datum)}`, null); });
  teil("fzereignis", "Ereignisse", ereignisse && ereignisse.filter((e) => txt(e.fahrzeugId) === fid && EREIGNIS[txt(e.typ)]), (l) => { const z = neueste(l, (e) => e.datum || e.createdAt); return bed("ereignis", `${mehr(l.length, "Ereignis", "Ereignisse")}, zuletzt ${EREIGNIS[txt(z.typ)]}${datumDe(z.datum || z.createdAt) ? ` am ${datumDe(z.datum || z.createdAt)}` : ""}`, null); });
  teil("fzpostfach", "Dokumente im Fahrzeugpostfach", papiere && papiere.filter((d) => txt(d.fahrzeugId) === fid), (l) => { const z = neueste(l, (d) => d.ts); return bed("postfach", `${mehr(l.length, "Dokument", "Dokumente")} im Fahrzeugpostfach, zuletzt ${PAPIER[txt(z.art)] || "Sonstiges"}${datumDe(z.ts) ? ` am ${datumDe(z.ts)}` : ""}`, null); });
  return [...aus, leer.length && bed("akteLeer", `Noch nicht eingetragen: ${leer.join(", ")}`, null), stumm.length && bed("akteStumm", `Nicht gelesen: ${stumm.join(", ")}`, null), zu.length && bed("akteZu", `${zu.join(", ")}: für dein Profil nicht freigegeben`, null)];
}

/** Le permis, comme condition seulement : true gültig, false fehlt, "blockiert" abgelaufen. */
function schein(fs, tag) {
  if (!istObj(fs) || !txt(fs.nummer)) return false;
  const bis = tagAus(fs.gueltigBis);
  return bis && tag && bis < tag ? "blockiert" : true;
}

export function modell({ gelesen = {}, heute = null, kw = null, rechte = null, profil = null, selbst = null, alt = null } = {}) {
  if (!darfDomaene(rechte, ANSICHTEN)) return ohneRecht(DOMAENE, FRAGE);
  const L = leser(gelesen), tag = tagAus(heute), g = woche(kw, heute);
  const U = L.objekt("uebersicht", "Fahrzeuge, Zuordnungen und Pannen");
  const S = L.reihe("schichten", "Schichten im Wochenplan");
  if (!Array.isArray(L.q.mitarbeiter)) L.fehlt("Mitarbeiter");
  const teil = (n, wort) => (U ? L.teil(U, n, wort) : null);
  const F = teil("fahrzeuge", "Fahrzeuge"), Z = teil("zuordnungen", "Zuordnung der Fahrer"), E = teil("ereignisse", "Pannen und Unfälle");
  const VS = teil("versicherungen", "Versicherungen"), PK = teil("protokolle", "Übernahme-Protokolle"), AN = teil("fahrzeugAnfragen", "Fahrzeug-Anfragen");
  const FS = U ? (istObj(U.fuehrerscheine) ? U.fuehrerscheine : L.fehlt("Führerscheine")) : null;
  const nurObj = (x) => (Array.isArray(x) ? x.filter(istObj) : null), akte = { kosten: nurObj(U && U.kfzKosten), ereignisse: E, papiere: nurObj(U && U.dokumente) };
  // le serveur a donné la clé « en partie » : sans ces trois listes. Leur vide n'est pas « noch nicht eingetragen »
  const nurTeil = ["teil", "zu"].includes(istObj(L.q.serverSicht) ? L.q.serverSicht["state:fuhrpark"] : null) ? ["fzkosten", "fzversicherung", "fzereignis"] : [];
  if (!tag) L.fehlt("Heutiger Tag");
  if (!g) L.fehlt("Kalenderwoche");
  const P = personen(profil, selbst, L.q.mitarbeiter), geste = gestenMacher(rechte);
  const tage = g ? g.tage : [];
  const karte = istObj(L.q.karte) ? L.q.karte : null, freigabe = karte ? karte[FREIGABE_SCHLUESSEL] === "an" : null;
  const objekte = [];
  let ohneStunden = false;
  const pannen = liste(E).filter((e) => txt(e.id) && txt(e.typ) === "panne" && (txt(e.panneStatus) || "gemeldet") !== "erledigt");
  const fahrzeug = new Map(liste(F).filter((f) => txt(f.id) && !f.geloescht).map((f) => [txt(f.id), f]));
  const kz = (id) => txt((fahrzeug.get(txt(id)) || {}).kennzeichen) || "Fahrzeug";

  for (const [fid, f] of fahrzeug) {
    const st = txt(f.status) || "verfuegbar", tuev = tagAus(f.tuevBis), rest = tag && tuev ? tageBis(tag, tuev) : null;
    const perioden = liste(Z).filter((z) => txt(z.fahrzeugId) === fid && txt(z.mitarbeiterId));
    const am = (t) => perioden.filter((z) => tagAus(z.von) && tagAus(z.von) <= t && (!tagAus(z.bis) || t <= tagAus(z.bis))).sort((a, b) => tagAus(b.von).localeCompare(tagAus(a.von)))[0] || null;
    const jetzt = txt(f.mitarbeiterId) || txt((tag && am(tag) || {}).mitarbeiterId) || null;
    if (!P.team && !P.sicht(jetzt)) continue;
    const nameVon = (id) => { const z = perioden.find((x) => txt(x.mitarbeiterId) === id); return P.name(id, z && z.mitarbeiterName) || "eingetragen"; };
    const wochen = tage.map((t) => { const z = Z ? am(t) : null; return { tag: t, zustand: !Z ? null : z ? "vergeben" : "frei", name: z ? P.name(z.mitarbeiterId, z.mitarbeiterName) : null }; });
    const police = liste(VS).filter((v) => txt(v.fahrzeugId) === fid && (!txt(v.status) || txt(v.status).toLowerCase() === "aktiv"));
    const versichert = !VS || !tag ? null : !police.length ? null : police.some((v) => (!tagAus(v.von) || tagAus(v.von) <= tag) && (!tagAus(v.bis) || tagAus(v.bis) >= tag));
    const letzte = liste(PK).filter((p) => txt(p.fahrzeugId) === fid && !p.widerrufen).sort((a, b) => txt(b.ts).localeCompare(txt(a.ts)))[0] || null;
    const uebernommen = !jetzt || !PK ? null : !!(letzte && txt(letzte.art) !== "rueckgabe" && txt(letzte.maId) === jetzt);
    const fs = !jetzt || !FS || !P.team ? null : schein(FS[jetzt], tag);
    const offen = pannen.filter((e) => txt(e.fahrzeugId) === fid);
    const tuevWeg = rest != null && rest < 0;
    // jusqu'où la personne garde le véhicule (cette semaine) : un titre qui finit pendant l'affectation l'arrête à son jour, pas après
    const einsatzBis = wochen.filter((x) => x.zustand === "vergeben").map((x) => x.tag).pop() || null, jetztFs = jetzt && FS && istObj(FS[jetzt]) ? tagAus(FS[jetzt].gueltigBis) : null;
    const mitten = jetzt && tag && einsatzBis && fs === true && jetztFs && jetztFs >= tag && jetztFs < einsatzBis ? plusTage(jetztFs, 1) : null, tuevMitten = einsatzBis && tuev && !tuevWeg && tuev < einsatzBis;

    let stufe, zustand, grund, frist = tuev, wer = "Fuhrpark";   // die Frist gehört zum Grund : fehlt der Führerschein oder die Versicherung, zählt heute, nicht das TÜV-Datum
    if (st === "stillgelegt") { stufe = "stillgelegt"; zustand = jetzt ? "offen" : "ohne"; grund = jetzt ? "Das Fahrzeug ist stillgelegt, hat aber noch einen Fahrer." : "Das Fahrzeug ist stillgelegt."; frist = null; }
    else if (tuevWeg) { stufe = "pruefen"; zustand = "blockiert"; grund = `Der TÜV ist seit ${datumDe(tuev)} abgelaufen, das Fahrzeug darf nicht fahren.`; }
    else if (st === "werkstatt") { stufe = "werkstatt"; zustand = "blockiert"; grund = `Das Fahrzeug ist in der Werkstatt${jetzt ? ` und fehlt ${nameVon(jetzt)}` : ""}.`; frist = null; }
    else if (fs === "blockiert") { stufe = "pruefen"; zustand = "blockiert"; frist = tag; grund = `Der Führerschein von ${nameVon(jetzt)} ist abgelaufen.`; }
    else if (fs === false) { stufe = "pruefen"; zustand = "blockiert"; frist = tag; grund = `Für ${nameVon(jetzt)} ist kein Führerschein eingetragen.`; }
    else if (versichert === false) { stufe = "pruefen"; zustand = "blockiert"; frist = jetzt ? tag : police.map((v) => tagAus(v.bis)).filter((t) => t && t < tag).sort().pop() || tag; grund = "Die eingetragene Versicherung läuft nicht mehr."; }
    else if (mitten) { stufe = "pruefen"; zustand = "blockiert"; frist = plusTage(mitten, -1); grund = `Der Führerschein von ${nameVon(jetzt)} läuft während des Einsatzes ab: ab ${datumDe(mitten)} darf nicht mehr gefahren werden, das Fahrzeug ist bis ${datumDe(einsatzBis)} vergeben.`; }
    else if (tuevMitten) { stufe = "pruefen"; zustand = "blockiert"; grund = `Der TÜV endet am ${datumDe(tuev)}, das Fahrzeug ist aber bis ${datumDe(einsatzBis)} vergeben.`; }
    else if (rest != null && rest <= baldTage()) { stufe = "pruefen"; zustand = "offen"; grund = rest === 0 ? "Der TÜV endet heute." : `Der TÜV endet in ${mehr(rest, "Tag", "Tagen")}, am ${datumDe(tuev)}.`; }
    else {
      stufe = jetzt ? "vergeben" : "frei"; zustand = "ok";
      grund = jetzt ? `Fährt mit ${nameVon(jetzt)}.` : "Kein Fahrer, kann vergeben werden.";
      if (uebernommen === false) { zustand = "offen"; grund = `Fährt mit ${nameVon(jetzt)}, aber die Übernahme ist nicht unterschrieben.`; frist = null; }
      else if (!tuev) { zustand = "ohne"; grund = "Es ist kein TÜV-Datum eingetragen."; }
    }
    const nutzbar = st !== "stillgelegt" && st !== "werkstatt" && !tuevWeg;
    const h = jetzt && tag ? stundenSumme(schichtenVon(S, jetzt, (t) => tage.includes(t) && t >= tag)) : null;
    if (jetzt && S && h == null) ohneStunden = true;
    objekte.push({ ...objekt({
      id: `fahrzeug:${fid}`, art: "fahrzeug", name: [txt(f.kennzeichen) || "Ohne Kennzeichen", txt(f.name)].filter(Boolean).join(" · "), stufe, zustand, grund,
      verantwortlich: wer, frist, stunden: h, links: [jetzt && P.link(jetzt), ...offen.map((e) => `panne:${txt(e.id)}`)],
      bedingungen: [
        bed("tuev", !tuev ? "TÜV-Datum fehlt" : tuevWeg ? `TÜV abgelaufen am ${datumDe(tuev)}` : `TÜV bis ${datumDe(tuev)}`, rest == null ? null : tuevWeg ? "blockiert" : rest > baldTage()),
        bed("bereit", st === "werkstatt" ? "In der Werkstatt" : st === "stillgelegt" ? "Stillgelegt" : "Nicht in der Werkstatt", st === "werkstatt" || st === "stillgelegt" ? "blockiert" : "ok"),
        bed("versicherung", !VS ? "Versicherung nicht gelesen" : versichert == null ? "Versicherung nicht eingetragen" : versichert ? "Versicherung läuft" : "Versicherung abgelaufen", versichert === false ? "blockiert" : versichert),
        E && bed("panne", offen.length ? "Offene Panne" : "Keine offene Panne", !offen.length),
        bed("fahrer", jetzt ? `Fahrer: ${nameVon(jetzt)}` : "Kein Fahrer", jetzt ? "ok" : null),
        jetzt && P.team && bed("schein", mitten ? `Führerschein nur bis ${datumDe(plusTage(mitten, -1))}` : fs === true ? "Führerschein gültig" : fs === "blockiert" ? "Führerschein abgelaufen" : fs === false ? "Führerschein fehlt" : "Führerschein", fs === false || mitten ? "blockiert" : fs),
        jetzt && bed("uebernahme", uebernommen ? "Übernahme unterschrieben" : "Übernahme nicht unterschrieben", uebernommen),
        ...(P.team && letzte ? uebergabeZeilen(letzte) : []), ...(P.team ? policeZeilen(police, tag, liste(rechte).includes("fzversicherung"), nurTeil.length > 0) : []),
        ...(P.team ? [...fahrtZeilen(L.q.fahrten, fid, tag), ...akteZeilen(f, akte, tag, rechte, nurTeil)] : []),
        zahl(f.verbrauch) > 0 && bed("verbrauch", `Verbrauch: ${zahlDe(zahl(f.verbrauch))} Liter auf 100 km`, null),
      ],
      geplant: !Z ? null : wochen.length ? (wochen.some((x) => x.zustand === "vergeben") ? `Vergeben an ${wochen.filter((x) => x.zustand === "vergeben").length} von 7 Tagen: ${wochen.map((x, i) => (x.zustand === "vergeben" ? WOCHENTAG[i] : null)).filter(Boolean).join(", ")}.` : "Diese Woche niemandem zugeteilt.") : null,
      getan: jetzt ? `Zugeordnet an ${nameVon(jetzt)}.` : "Keine Zuordnung.",
      beweise: !PK ? null : letzte ? `${txt(letzte.art) === "rueckgabe" ? "Rückgabe" : "Übernahme"} unterschrieben am ${datumDe(letzte.ts) || "unbekanntem Tag"}.` : "Kein unterschriebenes Protokoll.",
      fehlt: zustand === "ok" ? "Nichts." : grund,
      gesten: P.team ? geste(
        tuevWeg || tuevMitten || (stufe === "pruefen" && zustand === "offen") || (!tuev && st !== "stillgelegt") ? G.tuev : null,
        stufe === "werkstatt" || stufe === "stillgelegt" ? G.status : null,
        stufe === "pruefen" && (fs === false || fs === "blockiert" || mitten) ? G.schein : null,
        stufe === "pruefen" && versichert === false ? G.versicherung : null,
        nutzbar && uebernommen === false ? G.protokoll : null,
        nutzbar && !jetzt ? G.zuordnen : null, nutzbar ? G.periode : null, jetzt ? G.loesen : null,
        VS && !police.length && st !== "stillgelegt" ? G.versicherung : null,
      ) : [],
    }), woche: wochen, ...(P.team ? { hand: { typ: "fahrzeug", id: fid, ...(jetzt ? { maId: jetzt } : null) } } : null) });
  }

  // Un écran de l'app où RIEN n'est écrit : une seule carte dit quoi saisir, où, et ce que cela change. Pas lu ou pas le droit : la ligne n'y est pas.
  const autos = [...fahrzeug.values()].filter((f) => txt(f.status) !== "stillgelegt");
  const leer = !P.team || !autos.length ? [] : [
    ["fzadac", !autos.some((f) => f.adac), "ADAC-Schutz", "Noch bei keinem Fahrzeug eingetragen: ADAC-Schutz. Im Bildschirm ADAC eintragen, danach steht an jedem Fahrzeug, bis wann der Schutz gilt", G.adac],
    ["fzkosten", akte.kosten && !akte.kosten.length, "Kfz-Kosten", "Noch keine Kfz-Kosten eingetragen. Im Bildschirm Kfz-Kosten Steuer, Leasing und Reparaturen eintragen, danach siehst du, was jedes Fahrzeug im Jahr kostet", G.kosten],
    ["fzpostfach", akte.papiere && !akte.papiere.length, "Dokumente", "Noch kein Dokument im Fahrzeugpostfach. Dort Fahrzeugschein und TÜV-Bericht hochladen, danach findest du sie direkt am Fahrzeug", G.papier],
    ["fzereignis", akte.ereignisse && !akte.ereignisse.length, "Ereignisse", "Noch kein Ereignis eingetragen. Unfall, Panne oder Wartung im Bildschirm Ereignisse eintragen, danach steht am Fahrzeug, was zuletzt war", G.ereignis],
  ].filter(([ansicht, ist]) => ist && liste(rechte).includes(ansicht));
  if (leer.length) objekte.push(objekt({
    id: "erfassen:akte", art: "dokument", name: `Noch leer: ${leer.map((x) => x[2]).join(", ")}`, stufe: "pruefen", zustand: "ohne", grund: `Dazu ist bei ${mehr(autos.length, "Fahrzeug", "Fahrzeugen")} in der App noch nichts eingetragen.`, verantwortlich: "Fuhrpark",
    bedingungen: leer.map((x) => bed(x[0], x[3], null)), geplant: "Die Akte jedes Fahrzeugs ist vollständig.", getan: "Noch nichts.", beweise: "Kein Eintrag in der App.", fehlt: `${reiheVon(leer.map((x) => x[2]))}.`, gesten: geste(...leer.map((x) => x[4])),
  }));

  // Les pannes ouvertes : un pas à la fois
  for (const e of pannen) {
    if (!P.team && !P.sicht(e.meldungMaId)) continue;
    const ohneStand = !txt(e.panneStatus), ps = txt(e.panneStatus) || "gemeldet", t = tagAus(e.createdAt || e.datum), alt = tag && t ? tageBis(t, tag) : null, von = P.name(e.meldungMaId, e.meldungVon);
    const beiLeitung = ps === "an_leitung", pos = ps === "freigegeben" || ps === "abgelehnt" ? 2 : SCHRITTE.indexOf(ps);
    // sans Stand, l’écran n’offre aucune étape (FuhrparkBereich : e.panneStatus && …) ; enregistrer la Meldung ouvre le cycle
    const g1 = ohneStand ? G.meldung : ps === "gemeldet" ? G.schaetzen : ps === "geschaetzt" || ps === "abgelehnt" ? G.leitung : ps === "freigegeben" ? G.erledigt
      : beiLeitung && freigabe === false ? G.erledigt : beiLeitung && freigabe && ["chefin", "master"].includes(txt(profil)) ? G.freigeben : null;
    if (beiLeitung && freigabe === null) L.fehlt("Regel zur Freigabe von Reparaturen");
    objekte.push(objekt({
      id: `panne:${txt(e.id)}`, art: "signal", name: `Panne · ${kz(e.fahrzeugId)}`, stufe: "werkstatt", zustand: ps === "abgelehnt" ? "blockiert" : "offen",
      grund: `${ohneStand ? "Panne ohne Stand. Beim Speichern der Meldung beginnt ihr Ablauf, danach lassen sich die Kosten schätzen." : PANNE[ps] || "Der Stand der Panne ist nicht eingetragen."}${alt > 0 ? ` Offen seit ${mehr(alt, "Tag", "Tagen")}.` : ""}`,
      verantwortlich: beiLeitung ? "Leitung" : "Fuhrpark", links: [txt(e.fahrzeugId) && `fahrzeug:${txt(e.fahrzeugId)}`, P.link(e.meldungMaId)],
      bedingungen: [bed("geschaetzt", pos >= 1 ? "Kosten geschätzt" : "Kosten noch nicht geschätzt", pos >= 1), bed("leitung", pos >= 2 ? "Rechnung bei der Leitung" : "Rechnung noch nicht bei der Leitung", pos >= 2), freigabe !== false && bed("frei", ps === "abgelehnt" ? "Von der Leitung abgelehnt" : "Von der Leitung freigegeben", ps === "abgelehnt" ? "blockiert" : ps === "freigegeben"), bed("erledigt", "Reparatur noch nicht erledigt", false)],
      geplant: "Kosten schätzen, Rechnung an die Leitung, Reparatur, erledigt.", getan: `Gemeldet${t ? ` am ${datumDe(t)}` : ""}${von ? ` von ${von}` : ""}.`,
      beweise: txt(e.fotoId) || txt(e.rechnungDateiId) ? [txt(e.fotoId) && "Foto", txt(e.rechnungDateiId) && "Rechnung"].filter(Boolean).join(" und ") + " liegt vor." : "Kein Foto und keine Rechnung.",
      fehlt: ohneStand ? "Der Stand der Panne." : ps === "gemeldet" ? "Die Schätzung der Kosten." : beiLeitung ? "Die Entscheidung der Leitung." : ps === "freigegeben" ? "Der Abschluss der Reparatur." : "Die Rechnung bei der Leitung.",
      gesten: P.team ? geste(g1) : [], ohneGeste: beiLeitung ? "Die Leitung entscheidet." : undefined,
    }));
    // ses pièces : la Rechnung (la Leitung la contrôle), la photo (l'app ne tient aucun contrôle d'une photo)
    const ziel = { id: `panne:${txt(e.id)}`, wort: `Panne ${kz(e.fahrzeugId)}` }, fz = txt(e.fahrzeugId) && `fahrzeug:${txt(e.fahrzeugId)}`;
    if (P.team && txt(e.rechnungDateiId)) objekte.push(stueck({
      id: `rechnung:${txt(e.id)}`, art: "rechnung", name: `Rechnung zur Panne ${kz(e.fahrzeugId)}`, stufe: "werkstatt", ziel, links: [fz], pruefung: ps === "freigegeben" ? true : ps === "abgelehnt" ? false : null, gefuehrt: freigabe !== false,
      warten: beiLeitung ? "Liegt bei der Leitung, noch nicht freigegeben." : "Noch nicht bei der Leitung.", gut: freigabe === false ? null : "Von der Leitung freigegeben.", abgelehnt: "Von der Leitung abgelehnt.",
      verantwortlich: beiLeitung ? "Leitung" : "Fuhrpark", geplant: freigabe === false ? "Die Rechnung gehört zur Panne." : "Die Leitung prüft jede Rechnung einer Panne.", gesten: geste(g1), ohneGeste: beiLeitung ? "Die Leitung entscheidet." : undefined,
    }));
    if (P.team && txt(e.fotoId)) objekte.push(stueck({ id: `foto:${txt(e.id)}`, art: "dokument", name: `Foto zur Panne ${kz(e.fahrzeugId)}`, stufe: "werkstatt", ziel, links: [fz], gefuehrt: false, verantwortlich: "Fuhrpark", geplant: "Das Foto zeigt den Schaden." }));
  }

  // Le Führerschein de chaque personne qui a un véhicule : l'état seulement, jamais le numéro ni la date
  if (P.team && FS && tag) for (const [fid, f] of fahrzeug) {
    if (txt(f.status) === "stillgelegt") continue;
    const o = objekte.find((x) => x.id === `fahrzeug:${fid}`), ma = txt(f.mitarbeiterId) || txt((liste(Z).filter((z) => txt(z.fahrzeugId) === fid && tagAus(z.von) && tagAus(z.von) <= tag && (!tagAus(z.bis) || tag <= tagAus(z.bis))).sort((a, b) => tagAus(b.von).localeCompare(tagAus(a.von)))[0] || {}).mitarbeiterId);
    if (!o || !ma) continue;
    const s = schein(FS[ma], tag), ende = s === true ? tagAus(FS[ma].gueltigBis) : null, bald = !!ende && tageBis(tag, ende) <= baldTage("fuehrerschein"), id = `schein:${ma}`, wer = P.name(ma) || "einer Person", schon = objekte.find((x) => x.id === id);
    if (schon) { schon.links = [...new Set([...schon.links, o.id])]; continue; }
    objekte.push(objekt({
      id, art: "dokument", name: `Führerschein von ${wer}`, stufe: "pruefen", zustand: s === true && !bald ? "ok" : "offen", grund: bald ? "Der Führerschein läuft bald ab." : s === true ? "Eingetragen und gültig." : s === false ? "Kein Führerschein eingetragen." : "Der Führerschein ist abgelaufen.",
      verantwortlich: "Fuhrpark", links: [P.link(ma), o.id], bedingungen: [bed("erhalten", s === false ? "Nicht eingetragen" : "Eingetragen", s === false ? "blockiert" : "ok"), bed("zugeordnet", `Zugeordnet: ${wer}`, s === false ? null : "ok"), bed("gueltig", bald ? "Läuft bald ab" : s === true ? "Gültig" : s === false ? "Gültigkeit" : "Abgelaufen", bald ? false : s === true ? "ok" : s === false ? null : "blockiert")],
      geplant: "Wer ein Fahrzeug fährt, braucht einen gültigen Führerschein.", getan: s === false ? "Noch nichts." : "Im Fuhrpark eingetragen.", beweise: s === false ? "Kein Eintrag." : "Der Eintrag im Fuhrpark.", fehlt: bald ? "Der verlängerte Führerschein." : s === true ? "Nichts." : s === false ? "Der Eintrag des Führerscheins." : "Der neue Führerschein.", gesten: geste(G.schein),
    }));
  }

  // Les demandes de véhicule sans réponse
  const freie = objekte.filter((o) => o.stufe === "frei" && o.zustand !== "blockiert").length;
  for (const a of liste(AN)) {
    if (!txt(a.id) || (txt(a.status) || "offen") !== "offen" || (!P.team && !P.sicht(a.maId))) continue;
    const t = tagAus(a.createdAt), alt = tag && t ? tageBis(t, tag) : null, wer = P.name(a.maId, a.maName) || "Eine Person", ziel = txt(a.fahrzeugId) ? objekte.find((o) => o.id === `fahrzeug:${txt(a.fahrzeugId)}`) : null;
    const h = tag ? stundenSumme(schichtenVon(S, a.maId, (x) => tage.includes(x) && x >= tag)) : null;
    if (S && txt(a.maId) && h == null) ohneStunden = true;
    objekte.push(objekt({
      id: `anfrage:${txt(a.id)}`, art: "antrag", name: `${wer} braucht ${ziel ? kz(a.fahrzeugId) : "ein Fahrzeug"}`, stufe: "anfrage", zustand: "offen",
      grund: `Noch keine Antwort${alt == null ? "" : alt > 0 ? ` seit ${mehr(alt, "Tag", "Tagen")}` : ", heute gestellt"}.`, verantwortlich: "Fuhrpark", stunden: h,
      links: [P.link(a.maId), ziel && ziel.id],
      bedingungen: [bed("frei", !P.team ? "Freies Fahrzeug" : ziel ? (ziel.stufe === "frei" ? "Gewünschtes Fahrzeug ist frei" : "Gewünschtes Fahrzeug ist nicht frei") : freie ? `${mehr(freie, "Fahrzeug", "Fahrzeuge")} frei` : "Kein Fahrzeug frei", !P.team || !F ? null : ziel ? ziel.stufe === "frei" : freie > 0),
        P.team && ((r) => bed("schein", r === false ? "Kein Führerschein eingetragen" : r === "blockiert" ? "Führerschein abgelaufen" : "Führerschein der Person", r))(!FS || !txt(a.maId) ? null : schein(FS[txt(a.maId)], tag)), bed("antwort", "Noch nicht beantwortet", false)],
      geplant: "Jede Anfrage bekommt eine Antwort.", getan: `Angefragt${t ? ` am ${datumDe(t)}` : ""}.`, beweise: "Die Anfrage der Person.", fehlt: "Die Antwort.",
      gesten: P.team ? geste(ziel ? (ziel.stufe === "frei" ? G.anfrageZuordnen : null) : freie ? G.anfrageZuordnen : null, G.anfrageAntwort) : [],
    }));
  }
  if (ohneStunden) L.fehlt("Ende der Schichten (Stunden)");
  const heutig = alt || lesenInnenFuhrpark(L.q, { profil, heute, kw, rechte, selbst });
  return gebaeude({ domaene: DOMAENE, frage: FRAGE, kw: g ? g.kw : null, objekte: mitBestand(ordnen(objekte), heutig, { raeume: RAEUME, gleich: GLEICH }), nichtGelesen: L.nichtGelesen }, { plan: PLAN, alt: heutig });
}
