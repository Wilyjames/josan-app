// ============================================================
//  VT2609 · LE CALENDRIER — `kalenderSpielen(bisDatum)` — 14 jours du cahier
//
//  Rejoue les QUATORZE JOURS (24.09 → 07.10.2026, trois actes) PAR LES
//  PORTES, dans l'ordre où la maison les pousse : plan → absences décidées
//  → Schulungen → Büro → Bestätigung → Durchführung → Material (sorties,
//  retours, casses, pertes) → Kraftstoff (32 chaînes : Anfrage, Freigabe,
//  Beleg, Prüfung, puis Lohnabzug ou Rückzahlung, ou refus) → Vorschüsse →
//  Fuhrpark (Panne, Kfz-Kosten affectés par le Statistiker) → Rechnungen
//  de l'acte 3. Le temps est PILOTÉ (`vi.setSystemTime`) jour par jour.
//
//  LE JOUR PAR JOUR est dans le sol (datensatz.json, généré) : pas de
//  série, chaque Schicht est nommée. Deux inconnues par cellule homme ×
//  chantier ferment l'argent au centime : les minutes d'un Ausgleich et le
//  delta d'une Schicht « justierbar » (_orakel-ableiten.test.js).
//
//  Un homme peut porter deux Schichten le même jour sur DEUX chantiers
//  (double journée, Büro puis chantier) : deux Kasten. Jamais deux sur le
//  même chantier le même jour — un Kasten n'a qu'un horaire par jour.
//
//  ÉCRITURES DIRECTES NOMMÉES : `state:ist` (la Durchführung n'a pas de
//  repository), `state:finanzen` (par `rechnungenSchreiben`, la GARDE
//  d'abord). Les mêmes que VT-LNS et VT10F, pas une de plus.
// ============================================================
import { vi } from "vitest";
import { sGet, sSet } from "../../../lib/storage.js";
import { isoDay, weekTagFor, dayDate } from "../../../lib/dates.js";
import { netMinutes } from "../../../lib/lohn.js";
import { emptyBlock, leererTag, weekEinsaetze, schnappschuss,
  setBestaetigungsTor, setDurchfuehrung } from "../../../lib/woche.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { bestaetigungRepository } from "../../../modules/bestaetigung/repository.js";
import { durchfuehrungRepository } from "../../../modules/durchfuehrung/repository.js";
import { sonstigeAntraegeRepository as antraegeRepository } from "../../../modules/antraege/repository.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../../../modules/abwesenheit/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { bueroRepository } from "../../../modules/lohn/buero.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { materialRepository } from "../../../modules/material/repository.js";
import { fuhrparkRepository } from "../../../modules/fuhrpark/repository.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { AKTEURE, DATENSATZ, KALENDER, alsAkteur, baustelleName, baustelleVon, maVon,
  rechnungenSchreiben } from "./welt.js";

export const IST_KEY = "state:ist";
export const MATERIAL_FOTO = "file:vt2609-material-foto";

const D = (iso) => new Date(`${iso}T00:00:00`);
const wochentag = (iso) => (D(iso).getDay() + 6) % 7;
const werktag = (iso) => wochentag(iso) <= 4;
const montagVon = (iso) => { const d = D(iso); d.setDate(d.getDate() - wochentag(iso)); return d; };
const plusTage = (iso, n) => { const d = D(iso); d.setDate(d.getDate() + n); return isoDay(d); };
/** Une date jamais au-delà de la fenêtre : ce qui devrait tomber après le 07.10 tombe le 07.10. */
const imFenster = (iso) => (iso > DATENSATZ.periode.bis ? DATENSATZ.periode.bis : iso);
const plusMin = (hhmm, min) => {
  const [h, m] = hhmm.split(":").map(Number);
  const t = (h * 60 + m + min) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};
/** L'heure de fin qui rend EXACTEMENT `netto` minutes payées, Pausenregel comprise. */
export const bisFuerNetto = (von, netto) => {
  for (let brut = netto; brut <= netto + 180; brut++) {
    if (netMinutes(von, plusMin(von, brut)) === netto) return plusMin(von, brut);
  }
  throw new Error(`Ausgleich: keine Brutto-Zeit ergibt ${netto} Netto-Minuten`);
};
function absenzTage(a) {
  const out = [];
  for (let d = D(a.von); isoDay(d) <= a.bis; d.setDate(d.getDate() + 1)) if (werktag(isoDay(d))) out.push(isoDay(d));
  return out;
}

// ------------------------------------------------------------
//  ① Le calendrier DÉPLIÉ — pur.
// ------------------------------------------------------------
export function kalenderEntfalten() {
  const schichten = []; const abwesenheiten = []; const schulungen = []; const buero = [];
  for (const [maId, spec] of Object.entries(KALENDER.mitarbeiter)) {
    for (const s of spec.sonder || []) {
      let bis = s.bis;
      // La Schicht justierbar : son delta de minutes est une inconnue dérivée.
      if (s.justierbar && +s.delta) bis = bisFuerNetto(s.von, netMinutes(s.von, s.bis) + (+s.delta));
      schichten.push({ ...s, bis, maId });
    }
    for (const a of spec.abwesenheit || []) {
      abwesenheiten.push({ ...a, maId });
      if (a.typ === "up") schulungen.push({ maId, von: a.von, bis: a.bis, thema: a.grund || "Sicherheitsunterweisung (UP)" });
    }
    for (const b of spec.buero || []) buero.push({ ...b, maId });
    for (const g of spec.ausgleich || []) {
      if (!(+g.minuten > 0)) continue;
      schichten.push({ datum: g.datum, funktion: g.funktion, von: g.von,
        bis: bisFuerNetto(g.von, +g.minuten), baustelle: g.baustelle,
        fall: `Ausgleich (dérivé — cellule ${g.zelle})`, maId });
    }
  }
  schichten.sort((a, b) => a.datum.localeCompare(b.datum) || a.maId.localeCompare(b.maId) || a.von.localeCompare(b.von));
  return { schichten, abwesenheiten, schulungen, buero, absenzTage };
}

// ------------------------------------------------------------
//  ② Les semaines du plan — un Kasten par (semaine, Baustelle, homme).
// ------------------------------------------------------------
export function wochenBauen(schichten) {
  const wochen = new Map();
  const blockIndex = new Map();
  const einsatzRef = new Map();
  for (const s of schichten) {
    const monday = montagVon(s.datum);
    const tag = weekTagFor(monday);
    if (!wochen.has(tag)) wochen.set(tag, { tag, monday: monday.toISOString(), blocks: [] });
    const w = wochen.get(tag);
    const bName = baustelleName(s.baustelle);
    const bk = `${tag}|${bName}|${s.maId}`;
    if (!blockIndex.has(bk)) {
      const b = emptyBlock();
      b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
      w.blocks.push(b);
      blockIndex.set(bk, w.blocks.length - 1);
    }
    const bi = blockIndex.get(bk);
    const d = wochentag(s.datum);
    const block = w.blocks[bi];
    if (block.days[d] && block.days[d].uhrzeit) {
      throw new Error(`${s.maId} ${s.datum} ${bName} : deux Schichten le même jour sur le même chantier — un Kasten n'a qu'un horaire par jour`);
    }
    const bs = baustelleVon(s.baustelle) || {};
    block.titles[d] = bName;
    block.days[d] = { ...leererTag(), uhrzeit: `${s.von}-${s.bis}`,
      kunde: bs.kunde || "", anr: bs.anr || "", status: "Erfolgreich" };
    block.pers[0].perDay[d] = { funktion: s.funktion, gemeldet: maVon(s.maId).name,
      abgerechnet: "", auto: "", maId: s.maId, abMaId: "" };
    einsatzRef.set(`${s.maId}|${s.datum}|${bName}`, {
      weekTag: tag, monday, bi, tag: d, pi: 0,
      schichtKey: `b${bi}:t${d}:p${0}`, id: `${tag}_${bi}_${d}_${0}`,
      datum: s.datum, maId: s.maId, baustelle: bName,
    });
  }
  const index = [...wochen.keys()]
    .sort((a, b) => wochen.get(a).monday.localeCompare(wochen.get(b).monday));
  return { wochen, index, einsatzRef };
}

// ------------------------------------------------------------
//  ③ LE REJEU
// ------------------------------------------------------------
export async function kalenderSpielen(bisDatum = DATENSATZ.periode.bis) {
  const entfaltet = kalenderEntfalten();
  const schichten = entfaltet.schichten.filter((s) => s.datum <= bisDatum);
  const { wochen, index, einsatzRef } = wochenBauen(schichten);
  const bis = (iso) => String(iso) <= bisDatum;

  // — le plan.
  await alsAkteur(AKTEURE.einsatzleiter, async () => {
    for (const [tag, week] of wochen) await planungRepository.writeWeek(tag, week);
    await planungRepository.writeIndex(index);
  });

  // — les absences (Krank, Urlaub) : la porte du module, décidées par la GF.
  const schreibeAntraege = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
  const antragIds = [];
  for (const a of entfaltet.abwesenheiten) {
    if (a.typ !== "krank" && a.typ !== "urlaub") continue;
    if (!bis(a.von)) continue;
    const ma = maVon(a.maId);
    const id = `vt2609-${a.typ}-${a.maId}-${a.von}`;
    vi.setSystemTime(D(a.von));
    const neu = { id, typ: a.typ, name: ma.name, mitarbeiterId: ma.id,
      von: a.von, bis: a.bis, status: "beantragt",
      grund: a.grund || (a.typ === "krank" ? "Krankmeldung mit AU" : "Urlaubsantrag"),
      createdAt: `${a.von}T07:00:00.000Z` };
    const gestellt = await alsAkteur(AKTEURE.ma[a.maId], () =>
      abwesenheitTor.erfassen({ neu, schreibe: schreibeAntraege }));
    if (gestellt.konflikt) throw new Error(`Abwesenheit ${id} kollidiert`);
    const entschieden = await alsAkteur(AKTEURE.gf, () =>
      abwesenheitTor.entscheiden({ id, status: "genehmigt", schreibe: schreibeAntraege }));
    if (!entschieden.ok) throw new Error(`Abwesenheit ${id} nicht genehmigt`);
    antragIds.push(id);
  }

  // — les Schulungen (UP).
  await alsAkteur(AKTEURE.verwaltung, async () => {
    for (const s of entfaltet.schulungen) {
      if (!bis(s.von)) continue;
      vi.setSystemTime(D(s.von));
      await verwaltungRepository.schulungSpeichern({
        id: `vt2609-up-${s.maId}-${s.von}`, mitarbeiterId: s.maId, thema: s.thema,
        von: s.von, bis: s.bis, stundenProTag: 8,
      });
    }
  });

  // — le Büro des quinze (deux Nachweise par homme et par mois), contrôlé.
  await alsAkteur(AKTEURE.lohn, async () => {
    for (const b of entfaltet.buero) {
      if (!bis(b.datum)) continue;
      vi.setSystemTime(D(b.datum));
      const eintrag = await bueroRepository.eintragen({
        maId: b.maId, datum: b.datum, von: b.von, bis: b.bis,
        notiz: "Bürotag", akteur: AKTEURE.lohn.name,
      });
      await bueroRepository.pruefen(eintrag.id, AKTEURE.lohn.name);
    }
  });

  // — la Bestätigung, Schicht par Schicht, à sa date.
  for (const [tag, week] of wochen) {
    const eins = weekEinsaetze(week);
    for (const e of eins) {
      const d = dayDate(week.monday, e.tag);
      if (!d || !bis(isoDay(d))) continue;
      vi.setSystemTime(d);
      await bestaetigungRepository.antwort({
        tag, name: e.name, schichtKey: `b${e.block}:t${e.tag}:p${e.pi}`,
        status: "bestaetigt", snap: schnappschuss(e, week.monday), quelle: "app",
        alleSchichten: eins.filter((x) => x.name === e.name)
          .map((x) => `b${x.block}:t${x.tag}:p${x.pi}`),
      });
    }
  }
  for (const tag of index) await bestaetigungRepository.list(tag);

  // — la Durchführung.
  await alsAkteur(AKTEURE.einsatzleiter, async () => {
    for (const [tag, week] of wochen) {
      for (const e of weekEinsaetze(week)) {
        const d = dayDate(week.monday, e.tag);
        if (!d || !bis(isoDay(d))) continue;
        vi.setSystemTime(new Date(d.getTime() + 20 * 3600000));
        await durchfuehrungRepository.setzen({
          tag, name: e.name, maId: (maVon(e.name) || {}).id || null,
          schichtKey: `b${e.block}:t${e.tag}:p${e.pi}`,
          status: "durchgefuehrt", akteur: AKTEURE.einsatzleiter.name,
          rolle: "einsatzleiter", schichtDatum: isoDay(d),
        });
      }
    }
  });
  setDurchfuehrung(await durchfuehrungRepository.list());
  await sSet(IST_KEY, {});

  // — LE MATERIAL : sorties par QR avec destinataire, puis ce qu'il en
  //   advient — rendu intact (aucun coût), rendu cassé (Schaden : la valeur
  //   est détruite), perdu (Verlust), ou jamais rendu (consommé).
  const materialIds = { ausgaben: [], rueckgaben: [], verluste: [] };
  const artikelId = {};
  {
    const inv = (await materialRepository.uebersicht()).inventar || [];
    for (const a of DATENSATZ.material.artikel) {
      const treffer = inv.find((x) => x.name === a.name);
      if (treffer) artikelId[a.id] = treffer.id;
    }
  }
  for (const a of DATENSATZ.material.ausgaben) {
    if (!bis(a.datum)) continue;
    const ma = maVon(a.maId);
    vi.setSystemTime(D(a.datum));
    const b = await alsAkteur(AKTEURE.material, () => materialRepository.bewegungBuchen({
      artikelId: artikelId[a.artikelId], typ: "ausgabe",
      baustelle: baustelleName(a.baustelle), menge: a.menge,
      wer: AKTEURE.material.name, empfaenger: ma.name, empfaengerId: ma.id,
      empfaengerGeplant: true, uebergabeArt: "qr",
      notiz: `VT2609 · Ausgabe ${a.id}`, zustand: "einsatzbereit",
    }));
    materialIds.ausgaben.push(b.id);
    if (a.rueckgabe && bis(a.rueckgabe)) {
      vi.setSystemTime(D(a.rueckgabe));
      const eingereicht = await alsAkteur(AKTEURE.ma[a.maId], () => materialRepository.rueckgabeEinreichen({
        artikelId: artikelId[a.artikelId], baustelle: baustelleName(a.baustelle),
        menge: a.menge, maId: ma.id, maName: ma.name,
        fotoId: MATERIAL_FOTO, fotoName: "VT2609-Rueckgabe.jpg",
        notiz: `VT2609 · Rückgabe ${a.id}`, zustand: "einsatzbereit",
      }));
      await alsAkteur(AKTEURE.material, () => materialRepository.rueckgabeEntscheiden({
        id: eingereicht.id, status: "akzeptiert", wer: AKTEURE.material.name, notiz: "geprüft, i. O.",
      }));
      materialIds.rueckgaben.push(eingereicht.id);
    }
    if (a.schaden && bis(a.schaden)) {
      vi.setSystemTime(D(a.schaden));
      const eingereicht = await alsAkteur(AKTEURE.ma[a.maId], () => materialRepository.rueckgabeEinreichen({
        artikelId: artikelId[a.artikelId], baustelle: baustelleName(a.baustelle),
        menge: a.menge, maId: ma.id, maName: ma.name,
        fotoId: MATERIAL_FOTO, fotoName: "VT2609-Schaden.jpg",
        notiz: `VT2609 · Schaden ${a.id}`, zustand: "defekt",
      }));
      await alsAkteur(AKTEURE.material, () => materialRepository.rueckgabeEntscheiden({
        id: eingereicht.id, status: "akzeptiert", wer: AKTEURE.material.name,
        notiz: "Gehäuse gebrochen — nicht einsatzbereit (Schaden)",
      }));
      materialIds.rueckgaben.push(eingereicht.id);
    }
    if (a.verlust && bis(a.verlust)) {
      vi.setSystemTime(D(a.verlust));
      const v = await alsAkteur(AKTEURE.material, () => materialRepository.verlustBuchen({
        artikelId: artikelId[a.artikelId], art: "verlust", baustelle: baustelleName(a.baustelle),
        menge: a.menge, grund: `VT2609 · Verlust ${a.id} — auf der Baustelle abhanden gekommen`,
        wer: AKTEURE.material.name, empfaenger: ma.name, empfaengerId: ma.id, rolle: "material",
      }));
      materialIds.verluste.push(v && v.id);
    }
  }

  // — LE KRAFTSTOFF : 32 chaînes. Anfrage (Einsatzleitung, chantier nommé) →
  //   Freigabe → Tankbeleg → Prüfung → puis, quand le Beleg est plus petit :
  //   Rückzahlung par l'homme, ou Lohnabzug proposé et confirmé. Les refus
  //   sont des Anfragen refusées avec motif ; le brouillon ne s'envoie pas.
  const fuelIds = []; const abzugIds = { vorschuss: [], kraftstoff: [] }; const rueckzahlungIds = [];
  for (const k of DATENSATZ.kosten.filter((x) => x.quelle === "kraftstoff")) {
    if (k.entwurf || !bis(k.datum)) continue;
    const ma = maVon(k.maId);
    vi.setSystemTime(D(k.datum));
    // 17.09.2026 — l'Anfrage est celle de l'HOMME : l'app l'envoie depuis
    // l'écran du Mitarbeiter (modules/kraftstoff/hooks.js), et la commande
    // métier le dit — « le domaine kraftstoff gouverne qui TRAITE, pas qui
    // demande ». Le monde jouait l'Einsatzleitung, qui n'a pas la vue « fuel ».
    const anfrage = await alsAkteur(AKTEURE.ma[ma.id] || AKTEURE.einsatzleiter, () => kraftstoffRepository.einreichen({
      maId: ma.id, maName: ma.name, name: ma.name, betragVorschlag: k.refus ? 100 : k.betrag,
      besonderheit: true, grund: k.bezeichnung,
      schichtInfo: { baustelle: baustelleName(k.baustelle) },
      anr: (baustelleVon(k.baustelle) || {}).anr || "",
    }));
    if (k.refus) {
      await alsAkteur(AKTEURE.kraftstoff, () => kraftstoffRepository.ablehnen({
        anfrageId: anfrage.id, grund: k.fall, bearbeiter: AKTEURE.kraftstoff.name, rolle: "kraftstoff",
      }));
      fuelIds.push(anfrage.id);
      continue;
    }
    await alsAkteur(AKTEURE.kraftstoff, () => kraftstoffRepository.annehmen({
      anfrageId: anfrage.id, betragFreigegeben: k.betrag, notiz: k.fall,
      bearbeiter: AKTEURE.kraftstoff.name, rolle: "kraftstoff",
    }));
    fuelIds.push(anfrage.id);
    const belegTag = imFenster(plusTage(k.datum, 1));
    const pruefTag = imFenster(plusTage(k.datum, 2));
    const folgeTag = imFenster(plusTage(k.datum, 3));
    if (!bis(belegTag)) continue;
    const ueber = await kraftstoffRepository.uebersicht(ma.id);
    const tx = ((ueber.anfragen || []).find((a) => a.id === anfrage.id) || {}).transaktion;
    if (!tx) throw new Error(`Kraftstoff ${k.nr}: keine Transaktion zur Freigabe`);
    vi.setSystemTime(D(belegTag));
    await alsAkteur(AKTEURE.ma[ma.id], () => kraftstoffRepository.belegEinreichen({
      maId: ma.id, transaktionId: tx.id, belegBetrag: k.beleg, tankstelle: "Shell A5",
    }));
    if (!bis(pruefTag)) continue;
    const ueber2 = await kraftstoffRepository.uebersicht(ma.id);
    const beleg = ((ueber2.anfragen || []).find((a) => a.id === anfrage.id) || {}).beleg;
    if (!beleg) throw new Error(`Kraftstoff ${k.nr}: kein Tankbeleg zur Prüfung`);
    vi.setSystemTime(D(pruefTag));
    await alsAkteur(AKTEURE.kraftstoff, () => kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: k.beleg, bearbeiter: AKTEURE.kraftstoff.name,
    }));
    if (!bis(folgeTag)) continue;
    vi.setSystemTime(D(folgeTag));
    if (k.lohnabzug > 0) {
      const abz = (ma.abzuege || []).find((x) => x.art === "kraftstoff" && x.anfrageNr === k.nr);
      const vorschlag = await alsAkteur(AKTEURE.kraftstoff, () => kraftstoffRepository.lohnabzugVorschlagen({
        maId: ma.id, maName: ma.name, monat: (abz && abz.monat) || "2026-09",
        bearbeiter: AKTEURE.kraftstoff.name, grund: (abz && abz.grund) || k.fall,
      }));
      await alsAkteur(AKTEURE.lohn, () => kraftstoffRepository.lohnabzugBestaetigen({
        id: vorschlag.id, bearbeiter: AKTEURE.lohn.name, monat: (abz && abz.monat) || "2026-09",
      }));
      abzugIds.kraftstoff.push(vorschlag.id);
    }
    if (k.rueckzahlung > 0) {
      const rz = await alsAkteur(AKTEURE.kraftstoff, () => kraftstoffRepository.rueckzahlungAnfordern({
        anfrageId: anfrage.id, maId: ma.id, maName: ma.name, betrag: k.rueckzahlung,
        grund: k.fall, bearbeiter: AKTEURE.kraftstoff.name,
      }));
      await alsAkteur(AKTEURE.kraftstoff, () => kraftstoffRepository.rueckzahlungErledigen({ id: rz.id, art: "zurückgezahlt" }));
      rueckzahlungIds.push(rz.id);
    }
  }

  // — LES VORSCHÜSSE (n°115 : demandés après le 15, retenus le mois suivant).
  for (const m of DATENSATZ.mitarbeiter) {
    for (const abz of (m.abzuege || []).filter((x) => x.art === "vorschuss")) {
      if (!bis(abz.abgezogenAm)) continue;
      vi.setSystemTime(D(abz.beantragtAm));
      const antrag = await alsAkteur(AKTEURE.ma[m.id], () => antraegeRepository.antragStellen({
        id: `vt2609-vorschuss-${m.id}-${abz.monat}`, typ: "vorschuss", name: m.name,
        mitarbeiterId: m.id, betrag: abz.betrag, grund: abz.grund,
      }));
      await alsAkteur(AKTEURE.gf, () => antraegeRepository.antragBearbeiten({
        id: antrag.id, status: "genehmigt", bearbeitetVon: AKTEURE.gf.name, darfEntscheiden: true,
      }));
      vi.setSystemTime(D(abz.abgezogenAm));
      await alsAkteur(AKTEURE.lohn, () => antraegeRepository.vorschussAbziehen({
        id: antrag.id, abgezogenVon: AKTEURE.lohn.name, monat: abz.monat, betrag: abz.betrag, rolle: "lohn",
      }));
      abzugIds.vorschuss.push(antrag.id);
    }
  }

  // — LE FUHRPARK : la Panne (événement chiffré), puis les Kfz-Kosten du
  //   ledger (la réparation porte l'id de la Panne : comptée UNE fois), chacun
  //   affecté à SA Baustelle par le Statistiker, par sa porte.
  const ereignisIds = []; const kfzKostenIds = [];
  const fzVon = async (datensatzId) => {
    const kz = (DATENSATZ.fahrzeuge.find((f) => f.id === datensatzId) || {}).kennzeichen;
    return (await fuhrparkRepository.liste()).find((x) => x.kennzeichen === kz);
  };
  const ereignisNachRef = {};
  for (const e of DATENSATZ.fuhrparkEreignisse || []) {
    if (!bis(e.datum)) continue;
    vi.setSystemTime(D(e.datum));
    const fz = await fzVon(e.fahrzeugId);
    const neu = await alsAkteur(AKTEURE.fuhrpark, () => fuhrparkRepository.ereignisSpeichern({
      fahrzeugId: fz.id, typ: e.typ, datum: e.datum, beschreibung: e.beschreibung,
      kosten: e.kosten, rolle: "fuhrpark",
    }));
    ereignisIds.push(neu.id);
    if (e.kfzKostenRef) ereignisNachRef[e.kfzKostenRef] = neu.id;
  }
  const kategorieVonArt = (art) => (art === "leasing" ? "leasing" : (art === "versicherung" || art === "kfz_steuer") ? "steuern" : "frei");
  for (const k of DATENSATZ.kfzKosten || []) {
    if (!bis(k.datum)) continue;
    vi.setSystemTime(D(k.datum));
    const fz = await fzVon(k.fahrzeugId);
    const neu = await alsAkteur(AKTEURE.fuhrpark, () => fuhrparkRepository.kfzKostenSpeichern({
      art: k.art, fahrzeugId: fz.id, bezeichnung: k.bezeichnung, betrag: k.betrag, datum: k.datum,
      ereignisId: ereignisNachRef[k.bezeichnung] || null, rolle: "fuhrpark",
    }));
    kfzKostenIds.push(neu.id);
    await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungSetzen({
      kostenId: `fuhrpark:${neu.id}`, status: "manuell",
      baustelle: baustelleName(k.baustelle), akteur: AKTEURE.statistiker.name,
      drole: "statistiker", datum: k.datum, kategorie: kategorieVonArt(k.art),
    }));
  }

  // — LES RECHNUNGEN DE L'ACTE 3 : B03 (Nachtrag), B05 (d'abord absente),
  //   B07 (après le storno refusé). Avant leur date, B05 et B07 sont
  //   UNVOLLSTÄNDIG — jamais déficitaires à tort.
  const spaete = DATENSATZ.rechnungen.filter((r) => r.phase !== "A1" && bis(r.gestelltAm || r.bis));
  for (const r of spaete) {
    vi.setSystemTime(D(r.gestelltAm || bisDatum));
    await rechnungenSchreiben([r]);
  }

  vi.setSystemTime(D(bisDatum));
  return { wochen, index, einsatzRef, entfaltet, antragIds, abzugIds, fuelIds, rueckzahlungIds,
    materialIds, ereignisIds, kfzKostenIds, artikelId, rechnungen: spaete.map((r) => r.nr) };
}

export async function torenNeuSetzen() {
  const [conf, conf2] = await Promise.all([sGet("state:conf", {}), sGet("state:conf2", {})]);
  setBestaetigungsTor({ conf, conf2 });
  setDurchfuehrung(await sGet("state:durchfuehrung", {}));
}
