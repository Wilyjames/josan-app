// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — POSER LES ÉVÉNEMENTS SUR LA COPIE (PUR ; contrat : _vertrag.js).
//  Deux étages, pour que ce soient les règles de la maison qui décident, jamais une règle écrite ici :
//   ① les FAITS que l'app range dans ses listes (absence, titre, dossier, permis, nouveau Kasten) sont posés dans la copie de
//     l'état brut, là où l'app les écrirait ; la lecture V2 et ses juges disent ensuite ce que cela change ;
//   ② ce que l'app ne range pas sous cette forme (panne de tel jour à tel jour, TÜV à une date, maison perdue, Schicht changée,
//     Baustelle finie, personne de plus) est posé dans le monde de calcul, ou dans la `stoerung` du moteur OPTIMUM.
//  Aucun nom de personne dans une phrase. La santé : l'existence de l'absence, jamais un motif.
// ============================================================
import { schichtSegment, tagSegment, berlinTeile } from "../../../../v2/kern/zeit.js";
import { FUNKTIONS_KATALOG, funktionsCode } from "../../../../../lib/funktionen.js";
import { qualifikationAm } from "../../../../v2/anschluss/juges/richter.js";
import { voraussetzungsFunktionen } from "../../../../v2/anschluss/juges/dokumente.js";
import { EREIGNIS, pflichtFelder } from "./_vertrag.js";
import { liste, txt, gleich, montagDes, plusTage, istIsoTag, tagVon } from "./lesen.js";
import { signalAlsEreignis } from "./signale117.js";
import { ablaufAlsEreignis } from "./ablaeufe.js";

const TITEL = Object.freeze({
  krank: "Krankmeldung", plan_aenderung: "Planänderung", auftrag_neu: "Neuer Auftrag", baustelle_ende: "Baustellenende", aufnahme: "Neue Person",
  nachweis_ab: "Nachweis läuft ab", tuev_ab: "TÜV läuft ab", fuehrerschein_ab: "Führerschein läuft ab", ln_abgelehnt: "Leistungsnachweis abgelehnt",
  ausfall: "Person nicht einsetzbar", stunden_offen: "Schicht hängt",
  unfall: "Arbeitsunfall", panne: "Panne am Fahrzeug", unterkunft_weg: "Unterkunft fällt weg", material_fehlt: "Material fehlt",
});
const datum = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
const spanne = (von, bis) => (von === bis ? `am ${datum(von)}` : `vom ${datum(von)} bis ${datum(bis)}`);
const uhrOk = (u) => /^([01]?\d|2[0-3]):[0-5]\d$/.test(txt(u)) || txt(u) === "24:00";
// « SIPO », « 100 », « 100 SI » : le même code que la lecture de l’app
export const codeVon = (f) => funktionsCode(f) || txt(f);
export const funktionName = (c) => { const f = FUNKTIONS_KATALOG.find((k) => k.code === String(c)); return f ? `${f.code} ${f.kuerzel}` : txt(c); };
const postenLesen = (p) => liste(p).map((x) => ({ funktion: codeVon(x && x.funktion), anzahl: Math.trunc(Number(x && x.anzahl)) || 0 })).filter((x) => x.funktion && x.anzahl > 0);
const postenText = (p) => p.map((x) => `${x.anzahl} × ${funktionName(x.funktion)}`).join(", ");
const FELD_NAME = { personId: "die Person", fahrzeugId: "das Fahrzeug", hausId: "die Unterkunft", schichtId: "die Schicht", baustelle: "die Baustelle", von: "der Beginn", bis: "das Ende", ab: "das Datum", tage: "die Tage", posten: "die Funktionen", funktionen: "die Funktionen", name: "der Name", code: "das Signal", reglerId: "die Einstellung", wert: "der Wert" };

/** Les signaux deviennent des événements ; les champs manquants et les dates impossibles sont refusés, avec leur raison. */
export function ereignissePruefen(ereignisse, { heute, katalog = null }) {
  const gut = [], abgelehnt = [];
  liste(ereignisse).forEach((roh, i) => {
    const id = txt(roh && roh.id) || `e${i + 1}`;
    let e = roh && typeof roh === "object" ? { ...roh, id } : { id, art: "" };
    const nein = (grund) => abgelehnt.push({ id, art: txt(e.art), grund });
    if (e.art === EREIGNIS.signal || e.art === EREIGNIS.ablauf) {
      const sig = e.art === EREIGNIS.signal, s = sig ? signalAlsEreignis(e) : ablaufAlsEreignis(e, katalog);
      if (!s) { nein(sig ? "Dieses Signal kennt die App nicht." : "Diesen Ablauf kennt die App nicht."); return; }
      if (s.ohneRechnung) { gut.push({ ...e, titel: s.titel, satz: s.satz, ohneRechnung: true, profil: s.profil }); return; }
      e = { ...s.ereignis, id, ...(sig ? { signal: e.code } : { ablauf: e.ablaufId }) };
    }
    if (e.art === EREIGNIS.regler) { nein("Einstellungen rechnet « reglerRechnen »."); return; }
    if (!TITEL[e.art]) { nein("Diese Störung kennt die Simulation nicht."); return; }
    const fehlt = pflichtFelder(e.art).filter((k) => e[k] == null || e[k] === "" || (Array.isArray(e[k]) && !e[k].length));
    if (fehlt.length) { nein(`Es fehlt: ${fehlt.map((k) => FELD_NAME[k] || k).join(", ")}.`); return; }
    const uhr = e.art === EREIGNIS.auftragNeu || e.art === EREIGNIS.planAenderung;
    for (const k of uhr ? ["ab", "datum"] : ["von", "bis", "ab", "datum"]) if (e[k] != null && e[k] !== "" && !istIsoTag(e[k])) { nein(`${datumWort(k)} ist kein Datum.`); return; }
    if (uhr) for (const k of ["von", "bis"]) if (e[k] != null && !uhrOk(e[k])) { nein("Die Uhrzeit ist nicht lesbar."); return; }
    if (e.art === EREIGNIS.auftragNeu && liste(e.tage).some((t) => !istIsoTag(t))) { nein("Ein Tag ist kein Datum."); return; }
    if (!uhr && e.von && e.bis && e.bis < e.von) { nein("Das Ende liegt vor dem Beginn."); return; }
    if ((e.art === EREIGNIS.auftragNeu || e.posten) && !postenLesen(e.posten).length) { nein("Es fehlt: wie viele Personen für welche Funktion."); return; }
    gut.push({ ...e, titel: e.signalTitel || TITEL[e.art], ...(e.art === EREIGNIS.unfall && !e.von ? { von: heute } : {}) });
  });
  return { gut, abgelehnt };
}
const datumWort = (k) => ({ von: "Der Beginn", bis: "Das Ende", ab: "Das Datum", datum: "Das Datum" })[k];

/** Les jours que les événements touchent, `heute` compris : la fenêtre du calcul. */
export function fensterTage(ereignisse, heute) {
  const t = [heute];
  for (const e of ereignisse) {
    if (e.art === EREIGNIS.auftragNeu) t.push(...e.tage);
    else if (e.art !== EREIGNIS.planAenderung) t.push(...[e.von, e.bis, e.ab].filter(istIsoTag));
    if (istIsoTag(e.datum)) t.push(e.datum);
  }
  return { von: t.reduce((a, b) => (b < a ? b : a)), bis: t.reduce((a, b) => (b > a ? b : a)) };
}

// ------------------------------------------------------------
//  ① LES FAITS DANS L'ÉTAT BRUT
// ------------------------------------------------------------
/** → un nouvel état (les listes touchées sont copiées) ; `sonntag` : fin de la semaine lue, quand un événement n'a pas de fin. */
export function fakten(stand, ereignisse, { sonntag }) {
  let s = stand;
  const setze = (k, v) => { s = { ...s, [k]: v }; };
  for (const e of ereignisse) {
    if ((e.art === EREIGNIS.krank || e.art === EREIGNIS.unfall) && Array.isArray(s.antraege)) {
      setze("antraege", [...s.antraege, { id: `spiel:${e.id}`, typ: "krank", status: "genehmigt", mitarbeiterId: String(e.personId), maId: String(e.personId), von: e.von, bis: e.bis || sonntag }]);
    }
    if (e.art === EREIGNIS.nachweisAb) {
      const letzter = plusTage(e.ab, -1), fn = e.funktion ? codeVon(e.funktion) : null, wer = String(e.personId);
      const kuerzen = (alt) => (!alt || String(alt).slice(0, 10) > letzter ? letzter : alt);
      if (Array.isArray(s.qualis)) setze("qualis", s.qualis.map((q) => (q && String(q.maId) === wer && (!fn || qualifikationAm({ id: wer, name: "" }, [q], fn, "") === "ja") ? { ...q, ablauf: kuerzen(q.ablauf) } : q)));
      const typ = new Map(liste(s.dokumentTypen).map((t) => [t.id, t]));
      if (Array.isArray(s.maDokumente)) setze("maDokumente", s.maDokumente.map((d) => (d && String(d.mitarbeiterId) === wer && (!fn || voraussetzungsFunktionen(typ.get(d.typId)).includes(fn)) ? { ...d, ablaufAm: kuerzen(d.ablaufAm) } : d)));
    }
    if (e.art === EREIGNIS.fuehrerscheinAb && s.fuehrerscheine && s.fuehrerscheine[e.personId]) {
      setze("fuehrerscheine", { ...s.fuehrerscheine, [e.personId]: { ...s.fuehrerscheine[e.personId], nummer: s.fuehrerscheine[e.personId].nummer || "gespielt", gueltigBis: plusTage(e.ab, -1) } });
    }
    if (e.art === EREIGNIS.auftragNeu) setze("weeks", neuerKasten(s.weeks, e));
  }
  return s;
}
const montagWoche = (w) => (w && w.monday ? tagVon(Math.floor(new Date(w.monday).getTime() / 60000)) : "");
/** Un Kasten de plus, exactement comme le Wochenplan le range : titre, heure, Sollbesetzung, personne dedans. */
function neuerKasten(weeks, e) {
  const soll = postenLesen(e.posten);
  return weeks.map((w) => {
    const mo = montagWoche(w), tage = e.tage.filter((t) => montagDes(t) === mo);
    if (!tage.length) return w;
    const d = new Set(tage.map((t) => Math.round((Date.parse(`${t}T00:00:00Z`) - Date.parse(`${mo}T00:00:00Z`)) / 86400000)));
    const sieben = (f) => Array.from({ length: 7 }, (_, i) => f(d.has(i)));
    const uhr = `${e.von}-${e.bis}`, name = txt(e.baustelle);
    const gepackt = w.blocks.length > 0 && !w.blocks.some((b) => b && Array.isArray(b.days));
    return { ...w, blocks: [...w.blocks, gepackt ? { t: sieben((x) => (x ? name : "")), d: sieben((x) => (x ? [uhr] : null)), p: [], sl: soll }
      : { titles: sieben((x) => (x ? name : "")), days: sieben((x) => (x ? { uhrzeit: uhr } : {})), pers: [], soll, spiel: e.id }] };
  });
}

// ------------------------------------------------------------
//  ② LE MONDE ET LA PERTURBATION
// ------------------------------------------------------------
/**
 * @param welt    le monde lu de l'état DÉJÀ complété par `fakten`
 * @param alt     le monde d'avant (pour dire ce qui existait)
 * → { welt, stoerung, weg: Set(engagementId), geaendert: Set, neu: Set, haengt: [{ ereignis, engagementIds, glied, bedingung }], auchOffene: bool, saetze: [{…}], abgelehnt }
 */
export function anwenden(welt, alt, ereignisse, { sonntag, ln = null, stand = null, jetzt = null }) {
  let w = welt;
  const stoerung = { ohnePersonen: [], ohneFahrzeuge: [], ohneHaeuser: [] };
  const weg = new Set(), geaendert = new Set(), neu = new Set(), haengt = [], saetze = [], abgelehnt = [], fahrerPruefen = [];
  let auchOffene = false;
  const personen = new Map(liste(alt.personal.ressourcen).map((r) => [r.id, r]));
  const e0 = new Map(liste(alt.engagements).map((e) => [e.engagementId, e]));
  const schichten = (id) => new Set(liste(alt.personal.zuteilungen).filter((z) => z.ressourceId === id).map((z) => z.engagementId));
  const sag = (e, satz, wirkt = true, grund = null) => saetze.push({ id: e.id, art: e.art, titel: e.titel, satz, wirkt, ...(grund ? { grund } : {}), ...(e.signal ? { signal: e.signal } : {}) });
  const nein = (e, grund) => abgelehnt.push({ id: e.id, art: e.art, grund });
  const aendern = (id, f) => { w = { ...w, engagements: w.engagements.map((x) => (x.engagementId === id ? f(x) : x)) }; };
  for (const e of ereignisse) {
    if (e.ohneRechnung) { sag({ ...e }, e.satz, false, "Das ändert keine Schicht."); continue; }
    const pid = e.personId == null ? null : String(e.personId);
    if (pid && e.art !== EREIGNIS.aufnahme && !personen.has(pid)) { nein(e, "Diese Person steht nicht in den Stammdaten."); continue; }
    switch (e.art) {
      case EREIGNIS.krank: case EREIGNIS.unfall: case EREIGNIS.ausfall: {
        const bis = e.bis || sonntag;
        // la règle de la maison : le jour où la Schicht COMMENCE décide (une nuit commencée la veille est finie normalement)
        // et à la minute, quand l'horloge est donnée : une Schicht déjà commencée finit normalement, elle aussi (les heures faites ne se perdent pas)
        const laeuft = (x) => jetzt != null && x.segment.von < jetzt;
        const mein = [...schichten(pid)].map((id) => e0.get(id)).filter((x) => x && ((tagVon(x.segment.von) >= e.von && tagVon(x.segment.von) <= bis && !laeuft(x)) || x.engagementId === e.schichtId));
        for (const x of mein) stoerung.ohnePersonen.push({ id: pid, von: x.segment.von, bis: x.segment.bis });
        // « krank » écrit aussi une absence pour le jour entier, jugée au début de la Schicht : elle ne vaut qu'après celle qui tourne déjà
        const weiter = [...schichten(pid)].map((id) => e0.get(id)).filter((x) => x && laeuft(x) && x.engagementId !== e.schichtId && x.segment.bis > jetzt);
        if (weiter.length) {
          const vorher = new Set(liste(((liste(alt.personal && alt.personal.ressourcen).find((r) => String(r.id) === pid) || {}).eigenschaften || {}).sperren).map((q) => `${q.von}-${q.bis}`));
          const kuerzen = (q) => (vorher.has(`${q.von}-${q.bis}`) ? q : weiter.reduce((y, x) => (y.von <= x.segment.von && x.segment.von < y.bis ? { ...y, von: Math.min(y.bis, x.segment.bis) } : y), q));
          w = { ...w, personal: { ...w.personal, ressourcen: w.personal.ressourcen.map((r) => (String(r.id) !== pid ? r : { ...r, eigenschaften: { ...r.eigenschaften, sperren: liste(r.eigenschaften && r.eigenschaften.sperren).map(kuerzen).filter((q) => q.von < q.bis) } })) } };
        }
        // hors de ses Schichten aussi : elle n'est candidate pour rien ; ni après, ni AVANT (25.12. : absente un jour où elle travaille de nuit, elle restait proposée pour le matin)
        let ab = Math.max(tagSegment(e.von).von, ...[...schichten(pid)].map((id) => e0.get(id)).filter((x) => x && (tagVon(x.segment.von) < e.von || (laeuft(x) && x.engagementId !== e.schichtId))).map((x) => x.segment.bis));
        // `gelesen` : cette absence est déjà dans le monde (sperren, jugée au DÉBUT de la Schicht) ; la poser une 2e fois sur les heures lui interdirait la nuit de la veille
        if (!e.gelesen) for (const x of [...mein.map((y) => y.segment).sort((a, b) => a.von - b.von), { von: tagSegment(bis).bis, bis: Infinity }]) { if (ab < x.von) stoerung.ohnePersonen.push({ id: pid, von: ab, bis: x.von }); ab = Math.max(ab, x.bis); }
        sag(e, e.art === EREIGNIS.unfall ? `Eine Person fällt nach einem Arbeitsunfall aus, ${spanne(e.von, bis)}${e.bis ? "" : " (Ende offen, gerechnet bis Sonntag)"}.`
          : `${e.art === EREIGNIS.krank ? "Eine Person ist krank" : "Eine Person ist nicht einsetzbar"}, ${spanne(e.von, bis)}${e.bis ? "" : " (Ende offen, gerechnet bis Sonntag)"}.`, e.art === EREIGNIS.unfall || mein.length > 0, mein.length ? null : "Sie ist in dieser Zeit nicht eingeteilt.");
        break;
      }
      case EREIGNIS.nachweisAb: {
        const mein = [...schichten(pid)].filter((id) => e0.has(id) && tagVon(e0.get(id).segment.von) >= e.ab);
        mein.forEach((id) => geaendert.add(id));
        sag(e, `Ein Nachweis${e.funktion ? ` für ${funktionName(codeVon(e.funktion))}` : ""} gilt ab ${datum(e.ab)} nicht mehr.`, mein.length > 0, mein.length ? null : "Die Person ist danach nicht eingeteilt.");
        break;
      }
      case EREIGNIS.fuehrerscheinAb: {
        if (!(stand && stand.fuehrerscheine && stand.fuehrerscheine[pid])) { nein(e, "Der Führerschein dieser Person ist nicht gelesen."); break; }
        const mein = [...schichten(pid)].filter((id) => e0.has(id) && e0.get(id).fahrzeug && tagVon(e0.get(id).segment.von) >= e.ab);
        mein.forEach((id) => { geaendert.add(id); fahrerPruefen.push({ engagementId: id, personId: pid }); });
        sag(e, `Ein Führerschein gilt ab ${datum(e.ab)} nicht mehr.`, mein.length > 0, mein.length ? null : "Die Person ist danach in keinem Team mit Fahrzeug eingeteilt.");
        break;
      }
      case EREIGNIS.panne: case EREIGNIS.tuevAb: {
        const id = String(e.fahrzeugId);
        if (!(w.fahrzeug && Array.isArray(w.fahrzeug.fahrzeuge))) { nein(e, "Der Fuhrpark ist nicht gelesen."); break; }
        if (!w.fahrzeug.fahrzeuge.some((f) => String(f.id) === id)) { nein(e, "Dieses Fahrzeug steht nicht im Fuhrpark."); break; }
        const f = w.fahrzeug.fahrzeuge.find((x) => String(x.id) === id);
        if (e.art === EREIGNIS.tuevAb) stoerung.ohneFahrzeuge.push({ id: f.id, von: tagSegment(e.ab).von, bis: 9e12 });
        else if (e.von) {
          // la même règle pour le véhicule : la Schicht qui roule déjà avec lui finit normalement, la panne vaut pour les suivantes
          const ab = tagSegment(e.von).von, halter = jetzt == null || ab >= jetzt ? [] : liste(w.fahrzeug.belegt).filter((z) => z && String(z.ressourceId) === id && z.personId != null && (!z.segment || (z.segment.von <= jetzt && z.segment.bis > jetzt))).map((z) => String(z.personId));
          const rollt = halter.flatMap((p) => [...schichten(p)].map((x) => e0.get(x)).filter((x) => x && x.fahrzeug && x.segment.von < jetzt && x.segment.bis > jetzt).map((x) => x.segment.bis));
          stoerung.ohneFahrzeuge.push({ id: f.id, von: Math.max(ab, ...rollt), bis: e.bis ? tagSegment(e.bis).bis : 9e12 });
        }
        else stoerung.ohneFahrzeuge.push(f.id);
        const kz = txt(f.eigenschaften && f.eigenschaften.kennzeichen) || "Ein Fahrzeug";
        sag(e, e.art === EREIGNIS.tuevAb ? `${kz}: der TÜV ist ab ${datum(e.ab)} abgelaufen, das Fahrzeug bleibt stehen.` : `${kz} fällt aus${e.von ? `, ${e.bis ? spanne(e.von, e.bis) : `ab ${datum(e.von)}`}` : ""}.`);
        break;
      }
      case EREIGNIS.unterkunftWeg: {
        const u = liste(w.betten && w.betten.unterkuenfte).find((x) => x && String(x.id) === String(e.hausId));
        if (!w.betten) { nein(e, "Die Unterkünfte sind nicht gelesen."); break; }
        if (!u) { nein(e, "Diese Unterkunft gibt es nicht."); break; }
        stoerung.ohneHaeuser.push(String(e.hausId));
        sag(e, `Die Unterkunft „${txt(u.name) || "ohne Namen"}“ fällt weg.`);
        break;
      }
      case EREIGNIS.materialFehlt: {
        if (!(w.material && Array.isArray(w.material.artikel))) { nein(e, "Das Material ist nicht gelesen."); break; }
        const a = w.material.artikel.find((x) => x && gleich(x.name, e.name));
        if (!a) { nein(e, "Dieser Artikel steht nicht im Lager."); break; }
        w = { ...w, material: { ...w.material, artikel: w.material.artikel.map((x) => (x !== a ? x : { ...x, imLager: 0, jeBaustelle: e.baustelle ? Object.fromEntries(Object.entries(x.jeBaustelle || {}).filter(([b]) => !gleich(b, e.baustelle))) : {} })) } };
        w.engagements.filter((x) => liste(x.material).some((m) => gleich(m.name, e.name)) && (!e.baustelle || gleich(x.baustelle, e.baustelle))).forEach((x) => geaendert.add(x.engagementId));
        sag(e, `„${txt(a.name)}“ ist nicht da${e.baustelle ? ` (${txt(e.baustelle)})` : ""}.`);
        break;
      }
      case EREIGNIS.auftragNeu: {
        const meine = w.engagements.filter((x) => !e0.has(x.engagementId) && gleich(x.baustelle, e.baustelle) && e.tage.includes(tagVon(x.segment.von)) && !neu.has(x.engagementId));
        for (const x of meine) {
          neu.add(x.engagementId);
          aendern(x.engagementId, (y) => ({ ...y, geschuetzt: undefined, ...(e.fahrzeug ? { fahrzeug: y.fahrzeug || {} } : {}), ...(e.naechte && !y.bett ? { bett: { naechte: [tagVon(y.segment.von)], ort: y.baustelle } } : {}),
            ...(liste(e.material).length ? { material: e.material.map((m, i) => ({ name: txt(m.name), menge: m.menge, zeilenId: `spiel:${e.id}:${i}` })) } : {}) }));
        }
        sag(e, `Neuer Auftrag „${txt(e.baustelle)}“: ${meine.length} ${meine.length === 1 ? "Schicht" : "Schichten"}, je ${postenText(postenLesen(e.posten))}, ${e.von}–${e.bis} Uhr.`, meine.length > 0);
        break;
      }
      case EREIGNIS.baustelleEnde: {
        const meine = w.engagements.filter((x) => gleich(x.baustelle, e.baustelle) && tagVon(x.segment.von) >= e.ab).map((x) => x.engagementId);
        if (!w.engagements.some((x) => gleich(x.baustelle, e.baustelle))) { nein(e, "Diese Baustelle hat in dieser Zeit keine Schicht."); break; }
        meine.forEach((id) => weg.add(id)); auchOffene = true;
        sag(e, `„${txt(e.baustelle)}“ endet am ${datum(e.ab)}: ${meine.length} ${meine.length === 1 ? "Schicht fällt" : "Schichten fallen"} weg.`, meine.length > 0);
        break;
      }
      case EREIGNIS.planAenderung: {
        const id = String(e.schichtId), x = w.engagements.find((y) => y.engagementId === id);
        if (!x) { nein(e, "Diese Schicht steht nicht im Wochenplan."); break; }
        if (e.faelltAus === true) { weg.add(id); auchOffene = true; sag(e, `Eine Schicht auf „${txt(x.baustelle)}“ am ${datum(tagVon(x.segment.von))} wird abgesagt.`); break; }
        const a = berlinTeile(x.segment.von), b = berlinTeile(x.segment.bis);
        const segment = schichtSegment(e.datum || a.tag, e.von || a.uhr, e.bis || b.uhr), posten = e.posten ? postenLesen(e.posten) : x.posten;
        const seg = { von: segment.von, bis: segment.bis };
        aendern(id, (y) => ({ ...y, segment: seg, posten, ...(y.bett ? { bett: { ...y.bett, naechte: [tagVon(seg.von)] } } : {}) }));
        w = { ...w, personal: { ...w.personal, zuteilungen: w.personal.zuteilungen.map((z) => (z.engagementId === id ? { ...z, segment: { ...seg } } : z)) } };
        geaendert.add(id);
        const p = berlinTeile(seg.von), q = berlinTeile(seg.bis);
        sag(e, `Eine Schicht auf „${txt(x.baustelle)}“ ist jetzt am ${datum(p.tag)}, ${p.uhr}–${q.uhr} Uhr, mit ${postenText(posten)}.`);
        break;
      }
      case EREIGNIS.aufnahme: {
        const id = `spiel:person:${e.id}`, ab = tagSegment(e.ab).von, immer = [{ von: ab, bis: 9e12 }];
        const fn = liste(e.funktionen).map(codeVon);
        w = { ...w, personal: { ...w.personal, ressourcen: [...w.personal.ressourcen, { typ: "person", id, verfuegbar: immer, eigenschaften: { funktionen: Object.fromEntries(fn.map((f) => [f, { gueltig: immer, offen: [], abgelaufen: [], gesperrt: [] }])), sperren: [], nein: [], unsicher: [], fiktiv: true, anzeige: "Neue Person" } }] } };
        auchOffene = true;
        sag(e, `Eine neue Person (${fn.map(funktionName).join(", ")}) kommt ab ${datum(e.ab)}. Vertrag, Akte und Unterweisung fehlen noch.`);
        break;
      }
      case EREIGNIS.stundenOffen: {
        const wer = liste(e.schichtIds).length ? e.schichtIds.map(String) : e.schichtId ? [String(e.schichtId)] : txt(e.baustelle) ? w.engagements.filter((x) => gleich(x.baustelle, e.baustelle)).map((x) => x.engagementId) : [];
        const da = wer.filter((id) => e0.has(id));
        if (!da.length) { nein(e, wer.length ? "Diese Schicht steht nicht im gelesenen Plan." : "Es fehlt: die Schicht oder die Baustelle."); break; }
        haengt.push({ ereignis: e, engagementIds: da, glied: Number(e.glied), bedingung: e.bedingung || null });
        sag(e, `${e.titel}: ${da.length} ${da.length === 1 ? "Schicht" : "Schichten"}.`);
        break;
      }
      case EREIGNIS.lnAbgelehnt: {
        const ids = liste(e.schichtIds).length ? e.schichtIds.map(String) : liste(ln).filter((l) => gleich(l.baustelle, e.baustelle)).flatMap((l) => liste(l.schichtIds).map(String));
        const da = (ids.length ? ids : w.engagements.filter((x) => gleich(x.baustelle, e.baustelle)).map((x) => x.engagementId)).filter((id) => e0.has(id));
        if (!da.length) { nein(e, "Zu diesem Leistungsnachweis steht keine Schicht im gelesenen Plan."); break; }
        haengt.push({ ereignis: e, engagementIds: da, glied: 5, bedingung: null });
        sag(e, `Der Leistungsnachweis für „${txt(e.baustelle)}“ wurde abgelehnt: ${da.length} ${da.length === 1 ? "Schicht" : "Schichten"} ohne Nachweis.`);
        break;
      }
      default: nein(e, "Diese Störung kennt die Simulation nicht.");
    }
  }
  if (weg.size) w = { ...w, engagements: w.engagements.filter((x) => !weg.has(x.engagementId)), personal: { ...w.personal, zuteilungen: w.personal.zuteilungen.filter((z) => !weg.has(z.engagementId)) } };
  return { welt: w, stoerung, weg, geaendert, neu, haengt, auchOffene, fahrerPruefen, saetze, abgelehnt };
}
