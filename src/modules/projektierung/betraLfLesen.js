// ============================================================
//  PROJEKTIERUNG · LES SIGNAUX LF D'UNE BETRA (rubrique 3.1.1), LECTURE ÉLARGIE
//
//  Ordre du propriétaire, 19.11.2026 : pour les Lf, comme pour la Feste
//  Absperrung, pas de Projektierung : le système remplit l'Abschnitt 1 du
//  Sicherungsplan « Auf- und Abbau Lf-Signale ». Les points de ce plan sont
//  les emplacements des signaux Lf 1, Lf 2 et Lf 3 (et de leurs Wiederholer)
//  que la Betra fixe en 3.1.1.
//
//  betraLesenDb.js lit déjà UNE forme de la rubrique (« La 12 … », « Züge in
//  Fahrtrichtung … », un tableau « Lf 1  12  35,300 »). Les Betras de la
//  maison en montrent deux autres, lues ici :
//    · par sous-rubrique « 3.1.1.1 La-Strecke 98 a … », la période sur deux
//      lignes (« Von Mo., 20.07.2026, 06:00 Uhr, » / « bis Mo., … »), « Züge
//      von A nach B », puis un tableau dont la Kennziffer peut manquer
//      (« Lf 2   37,300 ») et dont le Wiederholer s'écrit « Lf 1 wiederholt » ;
//    · en phrases : « Lf 1 mit Kennziffer 12 in Regelrichtung A – B in km
//      34,300 rechts », « Lf 1w m. Kennziffer 12 am Gleis 2 … in km 35,722 ».
//
//  Calcul pur, sur les rubriques déjà découpées par betraLesenDb.js. Rien
//  n'est deviné : une ligne de signal sans km n'entre pas, et le dit.
// ============================================================

const KM = "(\\d{1,3}[,.]\\d{1,3})";
const RE_WOCHENTAG = /\b(?:Mo|Di|Mi|Do|Fr|Sa|So)\.?,?\s+(?=\d{1,2}\.\d{1,2}\.)/gi;
const RE_ZEIT = /^(?:vom|von|ab)\s+(\d{1,2})\.(\d{1,2})\.(\d{2,4})[,\s]*(?:um\s*)?(\d{1,2}[:.]\d\d)\s*Uhr[,\s]*(?:bis|–|-)\s*(?:zum\s*)?(\d{1,2})\.(\d{1,2})\.(\d{2,4})[,\s]*(?:um\s*)?(\d{1,2}[:.]\d\d)\s*Uhr/i;
const RE_LA = new RegExp(`^von\\s+km\\s+${KM}\\s+bis\\s+km\\s+${KM}\\b(.*?)(\\d{1,3})\\s*km\\/h`, "i");
const RE_LAENGE = /(\d{1,5})\s*-?\s*m\b/;
const RE_ZUEGE = /^Z[üu]ge\s+(.+?):?$/i;
const RE_SIGNAL_TABELLE = new RegExp(`^Lf\\s*([123])\\s*(w\\b|wiederholt\\b)?\\s*(?:(\\d{1,2})\\s+)?${KM}(?![\\d,.])\\s*(.*)$`, "i");
const RE_SIGNAL_SATZ = new RegExp(`^Lf\\s*([123])\\s*(w\\b|wiederholt\\b)?(.*?)\\bkm\\s+${KM}(?![\\d,.])\\s*(.*)$`, "i");
const RE_KENNZIFFER = /(?:mit|m\.)\s*Kennziffer\s+(\d{1,2})\b/i;
const RE_SEITE = /\b(rechts|links)\b/i;
const RE_GLEIS = /\b(?:Haupt)?gleis(?:es)?\s+([0-9][0-9A-Za-z/]*)/i;

const zahl = (s) => Number(String(s).replace(",", "."));
const zz = (n) => String(Number(n)).padStart(2, "0");
const isoTag = (t, mo, j) => {
  const jahr = Number(j) < 100 ? 2000 + Number(j) : Number(j);
  const d = new Date(Date.UTC(jahr, Number(mo) - 1, Number(t)));
  return d.getUTCFullYear() === jahr && d.getUTCMonth() === Number(mo) - 1 && d.getUTCDate() === Number(t) ? `${jahr}-${zz(mo)}-${zz(t)}` : null;
};
const uhr = (s) => { const m = /^(\d{1,2})[:.](\d\d)$/.exec(String(s || "")); return m && Number(m[1]) <= 24 && Number(m[2]) < 60 ? `${zz(m[1])}:${m[2]}` : null; };

/** La période d'une Langsamfahrstelle, sur une ligne ou deux (« Von … , » puis « bis … »). */
function zeitLesen(text) {
  const m = RE_ZEIT.exec(String(text).replace(RE_WOCHENTAG, ""));
  if (!m) return null;
  const vonDatum = isoTag(m[1], m[2], m[3]); const bisDatum = isoTag(m[5], m[6], m[7]);
  if (!vonDatum || !bisDatum || vonDatum > bisDatum) return null;
  return { vonDatum, vonZeit: uhr(m[4]), bisDatum, bisZeit: uhr(m[8]) };
}

const RE_ORT_GLEIS = /\b(?:am|im)\s+Gleis\s+(\d[0-9A-Za-z/]*)/i;
const RE_ORT_BF = /\b(?:des\s+Bf|des\s+Bahnhofs?|Bahnhof|Bf)\s+([A-ZÄÖÜ][\wÄÖÜäöüß./()-]*(?:\s+(?!in\b|rechts\b|links\b|am\b)[A-ZÄÖÜ(][\wÄÖÜäöüß./()-]*)*)/;
/** La voie et la gare que nomme une ligne, posées sur la Langsamfahrstelle si elle ne les a pas encore. */
function ortLesen(la, zeile) {
  const g = RE_ORT_GLEIS.exec(zeile);
  if (g && !la.gleisText) la.gleisText = `Gleis ${g[1]}`;
  const b = RE_ORT_BF.exec(zeile);
  if (b && !la.bahnhof) la.bahnhof = `Bf ${b[1].trim()}`;
}

/** Les rubriques de la 3.1.1 : « 3.1.1 Langsamfahrstellen » et ses sous-rubriques « 3.1.1.n ». */
export const istLfRubrik = (t) => Boolean(t) && (/^3\.1\.1(?:\.\d+)?$/.test(t.nr) || (t.nr === "3.1" && /Langsamfahr/i.test(t.titel)));

/**
 * Les Langsamfahrstellen et leurs signaux, dans les formes que betraLesenDb.js ne lit pas.
 * @param {Array<{nr:string, titel:string, zeilen:string[]}>} teile  les rubriques de la Betra
 * @returns {{stellen: Array<object>, hinweise: Array<{code:string}>}}
 *   chaque stelle : { gleis:null, planGleis:null, kmVon, kmBis, vKmh, laengeM?, richtung?, bezeichnung?, gleisText?, bahnhof?,
 *   vonDatum?, vonZeit?, bisDatum?, bisZeit?, signale:[{ signal, kennziffer, km, seite?, bemerkung? }] }
 */
export function lfStellenLesen(teile) {
  const stellen = []; const hinweise = [];
  for (const t of (Array.isArray(teile) ? teile : []).filter(istLfRubrik)) {
    // Une sous-rubrique « La-Strecke 98 a Schweinfurt – Grimmenthal » nomme sa La.
    const bezeichnung = /^3\.1\.1\.\d+$/.test(t.nr) ? String(t.titel || "").replace(/\s+/g, " ").trim() || null : null;
    let zeit = null; let richtung = null; let gleisText = null; let bahnhof = null; let la = null;
    const z = t.zeilen || [];
    for (let i = 0; i < z.length; i += 1) {
      const zeile = String(z[i] || "").replace(/\s+/g, " ").trim();
      let m;
      if (/^(?:vom|von)\s+(?:(?:Mo|Di|Mi|Do|Fr|Sa|So)\.?,?\s+)?\d{1,2}\.\d{1,2}\./i.test(zeile)) {
        // « Von Mo., 20.07.2026, 06:00 Uhr, » et « bis Mo., 10.08.2026, 06:00 Uhr. » : une seule période.
        const zwei = !/\bbis\b/i.test(zeile) && /^bis\b/i.test(String(z[i + 1] || "").trim());
        const gelesen = zeitLesen(zwei ? `${zeile} ${String(z[i + 1]).trim()}` : zeile);
        if (zwei) i += 1;
        if (gelesen) { zeit = gelesen; la = null; } else hinweise.push({ code: "betra_zeitangabe_unsicher", text: zeile.slice(0, 160), rubrik: t.nr });
        continue;
      }
      if ((m = RE_ZUEGE.exec(zeile))) {
        richtung = m[1].trim(); la = null;
        const g = RE_GLEIS.exec(richtung);
        gleisText = g ? `Gleis ${g[1]}` : null;
        const bf = RE_ORT_BF.exec(richtung);
        bahnhof = bf ? `Bf ${bf[1].trim()}` : null;
        continue;
      }
      if ((m = RE_LA.exec(zeile))) {
        const kmVon = zahl(m[1]); const kmBis = zahl(m[2]); const vKmh = Number(m[4]);
        const l = RE_LAENGE.exec(m[3] || "");
        la = {
          gleis: null, planGleis: null, kmVon, kmBis, vKmh,
          ...(l ? { laengeM: Number(l[1]) } : {}), ...(richtung ? { richtung } : {}), ...(bezeichnung ? { bezeichnung } : {}),
          ...(gleisText ? { gleisText } : {}), ...(bahnhof ? { bahnhof } : {}), ...(zeit || {}), signale: [],
        };
        stellen.push(la);
        continue;
      }
      // « rechts im Gleis 9403 des Bf Bad Neustadt/Saale », « am Gleis 2 Bahnhof Einsiedlerhof » : la voie et la gare des signaux.
      if (la) ortLesen(la, zeile);
      if (!/^Lf\s*[123]/i.test(zeile)) continue;
      const tab = RE_SIGNAL_TABELLE.exec(zeile);
      const satz = tab ? null : RE_SIGNAL_SATZ.exec(zeile);
      if (!tab && !satz) { hinweise.push({ code: "lf_signal_ohne_km", text: zeile.slice(0, 160), rubrik: t.nr }); continue; }
      if (!la) { hinweise.push({ code: "lf_signal_ohne_la", text: zeile.slice(0, 160), rubrik: t.nr }); continue; }
      const nr = (tab || satz)[1];
      const wiederholt = Boolean((tab || satz)[2]);
      const kz = tab ? (tab[3] != null ? Number(tab[3]) : null) : (RE_KENNZIFFER.exec(satz[3]) ? Number(RE_KENNZIFFER.exec(satz[3])[1]) : null);
      const km = zahl(tab ? tab[4] : satz[4]);
      const rest = (tab ? tab[5] : `${satz[3]} ${satz[5]}`).replace(RE_KENNZIFFER, "").replace(/\s+/g, " ").trim();
      const seite = RE_SEITE.exec(zeile);
      la.signale.push({
        signal: `Lf ${nr}${wiederholt ? "w" : ""}`, kennziffer: Number.isFinite(kz) ? kz : null, km,
        ...(seite ? { seite: seite[1].toLowerCase() } : {}), ...(rest ? { bemerkung: rest.slice(0, 160) } : {}),
      });
    }
  }
  return { stellen, hinweise };
}

/** Tous les emplacements de signaux d'une Betra lue : un point par km, du plus petit au plus grand. */
export function lfSignalPunkte(betra) {
  const punkte = new Map();
  for (const la of (betra && Array.isArray(betra.langsamfahrstellen) ? betra.langsamfahrstellen : [])) {
    for (const s of (la && Array.isArray(la.signale) ? la.signale : [])) {
      if (!s || typeof s.km !== "number" || !Number.isFinite(s.km)) continue;
      const schluessel = Math.round(s.km * 1000);
      const p = punkte.get(schluessel) || { km: schluessel / 1000, signale: [] };
      if (!p.signale.includes(s.signal)) p.signale.push(s.signal);
      punkte.set(schluessel, p);
    }
  }
  return [...punkte.values()].sort((a, b) => a.km - b.km);
}

/**
 * Le Formbogen 819.1305 « Planung und Errichtung vorübergehender Langsamfahrstellen mit Lf-Signalen » (DB InfraGO).
 * Ses valeurs sont des CHAMPS du PDF, pas du texte : betraLesen.js les lit (pdf.js, getAnnotations) et les passe ici
 * par leur nom. Il porte la période, la VzG-Strecke, le lieu, la vitesse, la Kennziffer et le numéro de la demande de
 * Betra ; les emplacements des signaux sont dans son Lageplan, une pièce à part : ils restent à saisir.
 * @param {Record<string,string>} felder  nom du champ → valeur
 * @returns {null|{betra:object, hinweise:Array<{code:string}>}}  null : ce n'est pas ce Formbogen
 */
export function lfFormbogenAusFeldern(felder) {
  const f = felder && typeof felder === "object" ? felder : {};
  const wert = (name) => String(f[name] ?? "").replace(/\s+/g, " ").trim();
  if (!wert("Lfst-Bestehenszeitraum_Datum_Beginn") && !wert("Verortung der vorübergehenden Lfst")) return null;
  const tag = (t) => { const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(t); return m ? isoTag(m[1], m[2], m[3]) : null; };
  const von = tag(wert("Lfst-Bestehenszeitraum_Datum_Beginn")); const bis = tag(wert("Lfst-Bestehenszeitraum_Datum_Ende"));
  const gut = von && bis && von <= bis;
  const zahlOder = (t) => (/^\d{1,3}$/.test(t) ? Number(t) : null);
  const antrag = /Antrags/i.test(wert("-[Antrags-]Nr._Auswahl")) || !wert("-[Antrags-]Nr._Auswahl") ? wert("Betra-[Antrags-]Nummer") : "";
  const nummer = antrag ? "" : wert("Betra-[Antrags-]Nummer");
  const formbogen = {
    ...(antrag ? { antrag } : {}), ...(wert("VzG-Strecke") ? { strecke: wert("VzG-Strecke") } : {}),
    ...(wert("Verortung der vorübergehenden Lfst") ? { verortung: wert("Verortung der vorübergehenden Lfst") } : {}),
    ...(zahlOder(wert("Geschwindigkeit der Lfst")) != null ? { vKmh: zahlOder(wert("Geschwindigkeit der Lfst")) } : {}),
    ...(zahlOder(wert("Signal-Lf-1-Kennziffer")) != null ? { kennziffer: zahlOder(wert("Signal-Lf-1-Kennziffer")) } : {}),
  };
  const betra = {
    nummer: nummer || null, sperrungen: [], gleise: [], langsamfahrstellen: [], formbogen,
    ...(gut ? { gueltigVon: von, gueltigVonZeit: uhr(wert("Lfst-Bestehenszeitraum_Uhrzeit_Beginn")), gueltigBis: bis, gueltigBisZeit: uhr(wert("Lfst-Bestehenszeitraum_Uhrzeit_Ende")) } : {}),
  };
  const hinweise = [{ code: "lf_formbogen_ohne_standorte" }];
  if (!gut) hinweise.push({ code: "lf_formbogen_zeitraum_offen" });
  return { betra, hinweise };
}
