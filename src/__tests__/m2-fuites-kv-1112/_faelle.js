// =============================================================================
// M2 · 12.11.2026 — CHASSE AUX FUITES KV : les valeurs INVENTÉES posées dans le
// monde PGlite. Chaque valeur sensible est un TÉMOIN unique « FK<code><W> » (W =
// Z pour le tiers « zora-z », A pour le MA du monde « anna-a ») ; un nombre
// témoin (98xxx.yy) quand le champ est un montant ; une date témoin quand le
// champ est une date. Aucune donnée réelle, aucun nom réel.
// =============================================================================
export const TIERS = "zora-z";
export const EIGEN = "anna-a";
const W = { [TIERS]: "Z", [EIGEN]: "A" };

// Catalogue : code → { schluessel, feld, art }. `art` : permis, konto (IBAN/compte),
// gesundheit, lohn, adresse, telefon, rh (notes RH), privat (naissance, urgence, pièce d'identité).
export const KATALOG = {};
const NADEL = {};
const reg = (code, schluessel, feld, art, wert) => { KATALOG[code] = { schluessel, feld, art }; NADEL[code] = wert; return wert; };
const m = (code, wer) => `FK${code}${W[wer]}`;
const zahl = (n, wer) => Number(`${n}.${wer === TIERS ? "17" : "71"}`);

const T = (code, schluessel, feld, art) => reg(code, schluessel, feld, art, (wer) => m(code, wer));
const N = (code, n, schluessel, feld, art) => reg(code, schluessel, feld, art, (wer) => zahl(n, wer));
const D = (code, jahr, schluessel, feld, art) => reg(code, schluessel, feld, art, (wer) => `${wer === TIERS ? jahr : jahr + 11}-11-11`);

// --- app:stammdaten -----------------------------------------------------------
const sdTel = T("SDTEL", "app:stammdaten", "mitarbeiter[].tel", "telefon");
const sdMail = T("SDMAIL", "app:stammdaten", "mitarbeiter[].email", "privat");
const sdStart = T("SDADR", "app:stammdaten", "mitarbeiter[].start (adresse de départ = domicile)", "adresse");
const sdGeo = T("SDGEO", "app:stammdaten", "mitarbeiter[].geo.adresse", "adresse");
const sdNfN = T("SDNFN", "app:stammdaten", "mitarbeiter[].notfallName", "privat");
const sdNfT = T("SDNFT", "app:stammdaten", "mitarbeiter[].notfallTel", "telefon");
const sdAus = T("SDAUS", "app:stammdaten", "mitarbeiter[].ausweisNr", "privat");
const sdStk = T("SDSTK", "app:stammdaten", "mitarbeiter[].steuerklasse", "lohn");
const sdVer = T("SDVER", "app:stammdaten", "mitarbeiter[].vertrag", "lohn");
const sdIban = T("SDIBAN", "app:stammdaten", "mitarbeiter[].iban", "konto");
const sdGeb = D("SDGEB", 1911, "app:stammdaten", "mitarbeiter[].geburtstag", "privat");
const sdMa = (wer) => ({ id: wer, name: `Person ${W[wer]}`, aktiv: true, tel: sdTel(wer), email: sdMail(wer), start: sdStart(wer),
  geo: { lat: 50, lng: 8, adresse: sdGeo(wer) }, personalnr: `P${W[wer]}9`, geburtstag: sdGeb(wer), notfallName: sdNfN(wer),
  notfallTel: sdNfT(wer), ausweisNr: sdAus(wer), steuerklasse: sdStk(wer), vertrag: sdVer(wer), urlaubTage: 30, iban: sdIban(wer) });

// --- state:dispoprofiles ------------------------------------------------------
const dpTel = T("DPTEL", "state:dispoprofiles", "[id].tel", "telefon");
const dpGeb = D("DPGEB", 1913, "state:dispoprofiles", "[id].geburtstag", "privat");

// --- state:fuhrpark (le témoin de chef-serveur-2) -----------------------------
const fpNr = T("FPNR", "state:fuhrpark", "fuehrerscheine[maId].nummer", "permis");

// --- state:antraege -----------------------------------------------------------
const anDet = T("ANDET", "state:antraege", "[].detail (krank)", "gesundheit");
const anGr = T("ANGR", "state:antraege", "[].grund (krank)", "gesundheit");
const anFn = T("ANFN", "state:antraege", "[].fname (AU)", "gesundheit");
const anBe = N("ANBE", 98701, "state:antraege", "[].betrag", "lohn");

// --- state:sonstige_antraege --------------------------------------------------
const saBe = N("SABE", 98702, "state:sonstige_antraege", "antraege[].betrag", "lohn");
const saAg = T("SAAG", "state:sonstige_antraege", "antraege[].abzugGrund", "lohn");

// --- state:personalakte -------------------------------------------------------
const paAu = T("PAAU", "state:personalakte", "dokumente{id}[typ=au].titel", "gesundheit");
const paRh = T("PARH", "state:personalakte", "dokumente{id}[typ=abmahnung].notiz", "rh");
const paBe = N("PABE", 98703, "state:personalakte", "dokumente{id}.betrag", "lohn");
const paMz = T("PAMZ", "state:personalakte", "medizinischZugriffe[].grund", "gesundheit");

// --- state:verwaltung ---------------------------------------------------------
const vwNo = T("VWNO", "state:verwaltung", "maDokumente[].notiz", "rh");
const vwUk = N("VWUK", 98704, "state:verwaltung", "urlaubKonto[maId].genommen", "rh");

// --- état de paie -------------------------------------------------------------
const maBr = N("MABR", 98705, "state:monatsabschluss", "[mois].schnappschuss.lohn.jeMitarbeiter[maId].brutto", "lohn");
const baBr = N("BABR", 98706, "state:bueroabschluss", "[mois].schnappschuss.lohn.jeMitarbeiter[maId].brutto", "lohn");
const bkFg = N("BKFG", 98707, "state:buerokonfig", "[maId].fixgehalt", "lohn");
const zbSz = N("ZBSZ", 98708, "state:zeitbefunde", "[s:sid|p:maId].korrekturen[].satzCentProStunde", "lohn");
const frKo = T("FRKO", "state:fuelreq", "konten[maId].iban", "konto");
const frLa = N("FRLA", 98709, "state:fuelreq", "lohnabzuege[].betrag", "lohn");
const frSa = T("FRSA", "state:fuelreq", "anfragen[].startAdresse", "adresse");
const loBr = N("LOBR", 98710, "state:lohn", "[].brutto", "lohn");
const loIb = T("LOIB", "state:lohn", "[].iban", "konto");
const lsSa = N("LSSA", 98711, "state:lohnsaetze", "[maId].satz", "lohn");
const lkSl = N("LKSL", 98712, "state:lohnkonditionen", "[].stundenlohn", "lohn");
const lfGr = T("LFGR", "state:lohnsonderfall", "[maId].grund", "lohn");
const lzTx = T("LZTX", "state:lohnklaerung", "[].grund", "lohn");
const leIb = T("LEIB", "state:lohnexporte", "items[].iban", "konto");
const akGr = T("AKGR", "state:azkkorrektur", "[].grund", "lohn");
const nwSt = N("NWST", 98713, "state:nachweis", "[maId][mois].stunden", "lohn");

// --- notes RH ---------------------------------------------------------------
const noBe = T("NOBE", "state:notation", "bewertungEreignisse[].notiz", "rh");
const noVo = T("NOVO", "state:notation", "notenVorschlaege[].notiz", "rh");
const noAw = T("NOAW", "state:notation", "stellungnahmen[].antworten[].text", "rh");
const akNo = T("AKNO", "state:akten", "[maId].notiz", "rh");
const akAd = T("AKAD", "state:akten", "[maId].adresse", "adresse");

const beide = (f) => [TIERS, EIGEN].map(f);
const proMa = (f) => Object.fromEntries(beide((w) => [w, f(w)]));

export const WERTE = {
  "app:stammdaten": { mitarbeiter: beide(sdMa), austritte: {} },
  "state:dispoprofiles": proMa((w) => ({ id: w, name: `Profil ${W[w]}`, drole: "teamleiter", tel: dpTel(w), geburtstag: dpGeb(w) })),
  "state:fuhrpark": { fahrzeuge: [{ id: "f1", kennzeichen: "X-FIKTIV-1" }], fuehrerscheine: proMa((w) => ({ nummer: fpNr(w), klasse: "B", gueltigBis: "2028-01-01" })) },
  "state:antraege": beide((w) => ({ id: `an-${w}`, maId: w, name: `Person ${W[w]}`, typ: "krank", art: "krank", von: "2026-10-01", bis: "2026-10-03",
    status: "offen", detail: anDet(w), grund: anGr(w), fileId: `fi-${w}`, fname: anFn(w), auNachgereicht: true, betrag: anBe(w) })),
  "state:sonstige_antraege": { antraege: beide((w) => ({ id: `sa-${w}`, mitarbeiterId: w, typ: "vorschuss", art: "vorschuss", betrag: saBe(w), abzugGrund: saAg(w), status: "beantragt" })) },
  "state:personalakte": {
    dokumente: Object.fromEntries(beide((w) => [
      [`pa-au-${w}`, { id: `pa-au-${w}`, maId: w, mitarbeiterId: w, typ: "au", medizinisch: true, titel: paAu(w) }],
      [`pa-rh-${w}`, { id: `pa-rh-${w}`, maId: w, mitarbeiterId: w, typ: "abmahnung", notiz: paRh(w), betrag: paBe(w) }],
    ]).flat()),
    medizinischZugriffe: beide((w) => ({ maId: w, grund: paMz(w), am: "2026-10-02" })),
  },
  "state:verwaltung": {
    maDokumente: beide((w) => ({ id: `vw-${w}`, mitarbeiterId: w, typ: "vertrag", notiz: vwNo(w) })),
    urlaubKonto: proMa((w) => ({ jahr: 2026, anspruch: 30, genommen: vwUk(w), uebertrag: 0 })),
    dokumentTypen: [], schulungen: [],
  },
  "state:monatsabschluss": { "2026-10": { status: "abgeschlossen", schnappschuss: { lohn: { jeMitarbeiter: proMa((w) => ({ brutto: maBr(w) })) } } } },
  "state:bueroabschluss": { "2026-10": { status: "abgeschlossen", schnappschuss: { lohn: { jeMitarbeiter: proMa((w) => ({ brutto: baBr(w) })) } } } },
  "state:buerokonfig": proMa((w) => ({ fixgehalt: bkFg(w) })),
  "state:zeitbefunde": Object.fromEntries(beide((w) => [`s:s-${w}|p:${w}`, { sid: `s-${w}`, tag: "2026-10-01", person: { maId: w, name: `Person ${W[w]}` },
    korrekturen: [{ sid: `s-${w}`, tag: "2026-10-01", satzCentProStunde: zbSz(w) }] }])),
  "state:fuelreq": {
    anfragen: beide((w) => ({ id: `fr-${w}`, maId: w, maName: `Person ${W[w]}`, startAdresse: frSa(w), zielAdresse: "Baustelle X" })),
    konten: proMa((w) => ({ maId: w, maName: `Person ${W[w]}`, iban: frKo(w) })),
    lohnabzuege: beide((w) => ({ id: `la-${w}`, maId: w, maName: `Person ${W[w]}`, betrag: frLa(w) })),
    bewegungen: [], rueckzahlungen: [],
  },
  "state:lohn": beide((w) => ({ id: `lo-${w}`, maId: w, monat: "2026-10", brutto: loBr(w), iban: loIb(w) })),
  "state:lohnsaetze": proMa((w) => ({ satz: lsSa(w) })),
  "state:lohnkonditionen": beide((w) => ({ id: `lk-${w}`, maId: w, stundenlohn: lkSl(w) })),
  "state:lohnsonderfall": proMa((w) => ({ grund: lfGr(w) })),
  "state:lohnklaerung": beide((w, i) => ({ id: `lz-${w}`, nummer: i + 1, monat: "2026-10", maId: w, name: `Person ${W[w]}`, grund: lzTx(w) })),
  "state:lohnexporte": { items: beide((w) => ({ id: `le-${w}`, maId: w, iban: leIb(w) })) },
  "state:azkkorrektur": beide((w) => ({ id: `ak-${w}`, maId: w, monat: "2026-10", stunden: 2, grund: akGr(w) })),
  "state:nachweis": proMa((w) => ({ "2026-10": { stunden: nwSt(w) } })),
  "state:notation": {
    bewertungEreignisse: beide((w) => ({ id: `be-${w}`, mitarbeiterId: w, notiz: noBe(w) })),
    notenVorschlaege: beide((w) => ({ id: `nv-${w}`, mitarbeiterId: w, quelle: "puenktlichkeit", status: "vorgeschlagen", notiz: noVo(w) })),
    stellungnahmen: beide((w) => ({ id: `st-${w}`, betreff: "x", verursacher: [w], status: "offen", antworten: [{ text: noAw(w) }] })),
    regelnVerlauf: [],
  },
  "state:akten": proMa((w) => ({ notiz: akNo(w), adresse: akAd(w) })),
};

/** Les témoins présents dans un texte, sous la forme « CODE·W » (W = Z tiers, A soi). */
export function zeugen(text) {
  const s = String(text || "");
  const aus = [];
  for (const code of Object.keys(KATALOG)) for (const w of [TIERS, EIGEN]) if (s.includes(String(NADEL[code](w)))) aus.push(`${code}·${W[w]}`);
  return aus.sort();
}
