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
import { unterkunftRepository, unterkunftZuordnungRepository } from "../../../modules/unterkunft/repository.js";
import { projekteRepository } from "../../../modules/projekte/repository.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
// 08.10.2026 — `KALENDER` n'est plus lu ici : le dépliage du calendrier a
// déménagé dans `entfalten.js`, qui lit le sol lui-même. Le nom restait
// importé sans lecteur, et le lint le disait.
import { AKTEURE, DATENSATZ, alsAkteur, baustelleName, baustelleVon, maVon,
  rechnungenSchreiben, stammdatenLesenRoh } from "./welt.js";
import { stammdatenSchreiben } from "../../../lib/lohnsaetze.js";

export const IST_KEY = "state:ist";
export const MATERIAL_FOTO = "file:vt2609-material-foto";

const D = (iso) => new Date(`${iso}T00:00:00`);
const wochentag = (iso) => (D(iso).getDay() + 6) % 7;
const montagVon = (iso) => { const d = D(iso); d.setDate(d.getDate() - wochentag(iso)); return d; };
const plusTage = (iso, n) => { const d = D(iso); d.setDate(d.getDate() + n); return isoDay(d); };
/** Une date jamais au-delà de la fenêtre : ce qui devrait tomber après le 07.10 tombe le 07.10. */
const imFenster = (iso) => (iso > DATENSATZ.periode.bis ? DATENSATZ.periode.bis : iso);
// ------------------------------------------------------------
//  ① Le calendrier DÉPLIÉ — pur, et il a DÉMÉNAGÉ (08.10.2026, lot des sondes
//  manquantes du LAUF 3). Le dépliage vit dans `entfalten.js`, qui n'importe
//  ni `vitest` ni un repository, pour que la sonde `vt2609-zeiterfassung`
//  (node, hors banc) lise la MÊME vérité que ce rejeu. Rien de ce qui
//  importait `kalenderEntfalten` ou `bisFuerNetto` d'ici ne change de chemin :
//  les deux sont ré-exportées, et il n'en existe qu'une.
//
//  08.10.2026 — POURQUOI IL Y A UN `import` EN PLUS DU `export … from`.
//  Un ré-export (`export { x } from "…"`) ne crée AUCUNE liaison locale : il
//  branche le nom sur la sortie du module, et rien de plus. `kalenderSpielen`
//  appelle `kalenderEntfalten()` dans SON corps ; avec le seul ré-export, le
//  banc maître rendait « ReferenceError: kalenderEntfalten is not defined » et
//  ses vingt-deux cas étaient SAUTÉS — un module qui s'importe « OK » et dont
//  une fonction ne trouve pas son propre nom. On importe donc pour soi, et on
//  ré-exporte pour les autres ; le dépliage reste unique.
// ------------------------------------------------------------
import { bisFuerNetto, kalenderEntfalten, absenzTage } from "./entfalten.js";
export { bisFuerNetto, kalenderEntfalten, absenzTage };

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
  // 11.10.2026 · LAUF 4 : le plan va jusqu'au jour du sol `j0Plan.bis` même quand le rejeu s'arrête
  // avant (le J0, 25.11) : le staging porte déjà le plan du 26.11 (RAPPORTS/M2-PHASE-E.md §2.4).
  // Ses Schichten restent PLANIFIÉES : la Bestätigung et la Durchführung, plus bas, s'arrêtent à `bisDatum`.
  const planBis = DATENSATZ.j0Plan && DATENSATZ.j0Plan.bis > bisDatum ? DATENSATZ.j0Plan.bis : bisDatum;
  const schichten = entfaltet.schichten.filter((s) => s.datum <= planBis);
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
      // 14.10.2026 · LAUF 4 (K3, décision de Wilfrid du 14.10) — LE SOL NE FAIT PLUS L'ACTE QUE LE
      // DREHBUCH JOUE. La confirmation (`lohnabzugBestaetigen`) était faite ici, le jour même où
      // six gestes `#v3` la jouent, et la correspondance est exacte au jour, à l'homme et au
      // montant : M03 50 € le 29.11, M09 100 € + M13 50 € + M05 25 € le 30.11, M11 35 € le 01.12,
      // M02 30 € le 03.12 — soit les paliers de `lohnabzuege` que l'oracle portait, 1/50, 4/225,
      // 5/260, 6/290. Le geste du banc trouvait donc un abzug DÉJÀ confirmé, et aucun adaptateur
      // ne pouvait le sauver. La PROPOSITION reste : c'est l'objet que le geste confirme, et sans
      // elle il n'aurait rien à trouver. L'objet est mis dans le monde, l'acte est laissé au test.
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
  //
  //  14.10.2026 · LAUF 4 (K3) — UNE GARDE PAR ACTE, ET NON UNE SEULE POUR DEUX.
  //  Ce bloc portait `if (!bis(abz.abgezogenAm)) continue` : la RETENUE gardait
  //  aussi la DEMANDE, donc un monde rejoué jusqu'au 27.11 ne contenait aucune
  //  demande d'avance, alors que le sol en pose trois à cette date (m01 et m14
  //  le 26.11, m04 et m07 le 27.11, m12 le 30.11 — toutes retenues le 09.12).
  //  Mesuré dans l'oracle : `tagesJalon.tage.*.vorschuesse.beantragt` valait 0
  //  du 26.11 au 08.12 puis 5, et `ersterTag` le disait déjà, 2026-12-09 pour
  //  un acte du 26.11. Treize soirs annonçaient donc zéro demande là où l'écran
  //  en montre deux, quatre puis cinq, et aucun de ces soirs ne pouvait se
  //  fermer. L'invariant des jalons ne l'a pas vu : il interdit à un compteur de
  //  DÉCROÎTRE, pas d'arriver en retard.
  //
  //  Les trois gardes de la cascade du Kraftstoff ci-dessus (`belegTag`,
  //  `pruefTag`, `folgeTag`) montrent le motif juste : chaque acte est gardé par
  //  SA date. Le dernier jour de la fenêtre est inchangé — au 16.12 les deux
  //  compteurs valent 5 et 5 comme avant, et pas un euro de la paie ne bouge.
  for (const m of DATENSATZ.mitarbeiter) {
    for (const abz of (m.abzuege || []).filter((x) => x.art === "vorschuss")) {
      if (!bis(abz.beantragtAm)) continue;
      vi.setSystemTime(D(abz.beantragtAm));
      const antrag = await alsAkteur(AKTEURE.ma[m.id], () => antraegeRepository.antragStellen({
        id: `vt2609-vorschuss-${m.id}-${abz.monat}`, typ: "vorschuss", name: m.name,
        mitarbeiterId: m.id, betrag: abz.betrag, grund: abz.grund,
      }));
      await alsAkteur(AKTEURE.gf, () => antraegeRepository.antragBearbeiten({
        id: antrag.id, status: "genehmigt", bearbeitetVon: AKTEURE.gf.name, darfEntscheiden: true,
      }));
      // 14.10.2026 · LAUF 4 (K3, décision de Wilfrid du 14.10) — LE SOL NE RETIENT PLUS L'AVANCE.
      // La retenue (`vorschussAbziehen`) était faite ici au `abgezogenAm` du sol, le 09.12, le
      // jour même où cinq gestes `#v3` la jouent à 09:00 sur les mêmes cinq hommes et les mêmes
      // montants (M01 300, M04 200, M07 250, M12 150, M14 400 €, tous sur 2026-12). Le geste du
      // banc trouvait donc un Antrag DÉJÀ `abgezogen` : l'identifiant, pourtant déterministe
      // (`vt2609-vorschuss-<maId>-<monat>`), n'était pas le vrai obstacle.
      // L'avance reste DEMANDÉE et APPROUVÉE au sol — c'est l'objet que le geste retient, et son
      // identifiant est dans `abzugIds.vorschuss` pour l'appelant du banc. `abgezogenAm` du sol
      // n'est plus une date d'acte : elle reste le JOUR OÙ LE DREHBUCH retient, et c'est elle qui
      // nomme ce jour dans `VORSCHUESSE`.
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

  const woche3 = await woche3Spielen(bis);

  vi.setSystemTime(D(bisDatum));
  return { wochen, index, einsatzRef, entfaltet, antragIds, abzugIds, fuelIds, rueckzahlungIds,
    materialIds, ereignisIds, kfzKostenIds, artikelId, rechnungen: spaete.map((r) => r.nr), woche3 };
}

// ------------------------------------------------------------
//  ④ 11.10.2026 · LAUF 4 — LA CLÔTURE DE NOVEMBRE ET LA TROISIÈME SEMAINE.
//
//  Ce que le sol décrit sous `woche3` avec `spielt: true`, joué par la porte
//  de chaque domaine, à sa date, sous son profil. Les absences, les journées
//  de bureau et l'Unterweisung de la troisième semaine passent par les
//  familles ci-dessus (ce sont des jetons du PLAN) ; ici, seulement ce qui
//  n'est pas un jeton. Rien de tout cela ne pose un euro sur 2026 : c'est la
//  règle du sol, et l'oracle la mesure (jalons du 09.12 et du 16.12).
//
//  LA CLÔTURE DE NOVEMBRE (le 03.12, jour 8) se joue APRÈS toutes les
//  familles : le rejeu va famille par famille et non jour par jour, et aucune
//  écriture qu'il pose après le 03.12 n'est datée de novembre (les Lohnabzüge
//  de fin novembre tombent en décembre, Beleg + 3 jours). Elle ne change aucun
//  nombre : le Lohn-Monat se recalcule (lohn/logic.js est pur), la clôture
//  verrouille les écritures datées du mois. Sans photo, comme le banc
//  buecher.test.js la joue : la photo est un geste d'écran.
// ------------------------------------------------------------
const W3 = () => DATENSATZ.woche3 || {};
const w3Uhr = (iso, h) => { const d = D(iso); d.setHours(h); return d; };

async function woche3Spielen(bis) {
  const w3 = W3();
  const out = { abschluss: null, auszuege: [], fahrzeugeFrei: [], projektId: null, planTag: null, ukZuordnungId: null };

  // — la clôture de novembre, sous le Lohn (Lohn-Monat et Büro-Monat).
  const ma = w3.monatsabschluss;
  if (ma && ma.spielt && bis(ma.datum)) {
    vi.setSystemTime(w3Uhr(ma.datum, 18));
    await alsAkteur(AKTEURE.lohn, async () => {
      await abschlussRepository.schliessen({ monat: ma.monat, akteur: AKTEURE.lohn.name, rolle: ma.rolle });
      await bueroRepository.monatSchliessen(ma.monat, AKTEURE.lohn.name, ma.rolle);
    });
    out.abschluss = ma.monat;
  }

  // — l'Auszug, le lendemain de la fin des chantiers : chaque séjour qui finit avec eux est rendu.
  const az = w3.auszug;
  if (az && az.spielt && bis(az.datum)) {
    vi.setSystemTime(w3Uhr(az.datum, 9));
    await alsAkteur(AKTEURE.unterkunft, async () => {
      for (const u of await unterkunftRepository.liste()) {
        for (const b of (u.belegungen || []).filter((x) => x.bis === az.bis)) {
          await unterkunftRepository.freigeben(u.id, b.id, az.bis, AKTEURE.unterkunft.name);
          out.auszuege.push(`${u.name}|${b.maId}`);
        }
      }
    });
  }

  // — les véhicules rendus, sauf celui que l'équipe du nouvel Auftrag garde.
  const ff = w3.fahrzeugeFrei;
  if (ff && ff.spielt && bis(ff.datum)) {
    vi.setSystemTime(w3Uhr(ff.datum, 9));
    await alsAkteur(AKTEURE.fuhrpark, async () => {
      const liste = await fuhrparkRepository.liste();
      for (const f of DATENSATZ.fahrzeuge) {
        if ((ff.ausser || []).includes(f.id)) continue;
        const fz = liste.find((x) => x.kennzeichen === f.kennzeichen);
        if (!fz || !fz.mitarbeiterId) continue;
        await fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: null,
          mitarbeiterName: (maVon(fz.mitarbeiterId) || {}).name || "", akteur: AKTEURE.fuhrpark.name, rolle: "fuhrpark" });
        out.fahrzeugeFrei.push(f.id);
      }
    });
  }

  // — le nouvel Auftrag : le Projekt et son budget (Projektmanager), puis le plan de sa
  //   première semaine (Einsatzleitung) et les lits qu'elle demande (Unterkunft).
  const a = w3.auftrag;
  if (a && a.spielt && bis(a.projekt.datum)) {
    vi.setSystemTime(w3Uhr(a.projekt.datum, 10));
    const p = await alsAkteur(AKTEURE.projektmanager, () => projekteRepository.anlegen({
      titel: a.name, kunde: a.kunde, anrs: [a.anr], von: a.leistungszeitraum.von, bis: a.leistungszeitraum.bis,
      budget: a.projekt.budget }, AKTEURE.projektmanager.name));
    out.projektId = p && p.id;
  }
  if (a && a.spielt && bis(a.planung.datum)) {
    vi.setSystemTime(w3Uhr(a.planung.datum, 10));
    const woche = auftragWocheBauen(a);
    await alsAkteur(AKTEURE.einsatzleiter, async () => {
      await planungRepository.writeWeek(woche.tag, woche);
      const idx = (await planungRepository.listWeeks()) || [];
      if (!idx.includes(woche.tag)) await planungRepository.writeIndex([...idx, woche.tag]);
    });
    out.planTag = woche.tag;
    const uk = a.unterkunft;
    if (uk && bis(uk.datum)) {
      const ziel = DATENSATZ.unterkuenfte.find((x) => x.id === uk.unterkunftId);
      const echt = (await unterkunftRepository.liste()).find((x) => x.name === (ziel || {}).name);
      const z = await alsAkteur(AKTEURE.unterkunft, () => unterkunftZuordnungRepository.anlegen({
        unterkunftId: echt.id, baustelle: a.name, von: uk.von, bis: uk.bis, geplant: uk.geplant,
      }, AKTEURE.unterkunft.name));
      out.ukZuordnungId = z && z.id;
    }
  }
  return out;
}

/** La première semaine du nouvel Auftrag, à la forme de `wochenBauen` : un Kasten par homme, le
 *  nom, le Kunde et l'A-Nummer de l'Auftrag sur chaque jour. Ses Schichten ne sont pas confirmées :
 *  elles sont PLANIFIÉES, et le Bestätigungs-Tor les tient hors du Lohn tant que personne ne les
 *  confirme (lib/woche.js:865). */
export function auftragWocheBauen(a) {
  const monday = montagVon(a.schichten[0].datum);
  const tag = weekTagFor(monday);
  const week = { tag, monday: monday.toISOString(), blocks: [] };
  const je = new Map();
  for (const s of a.schichten) {
    if (montagVon(s.datum).getTime() !== monday.getTime()) throw new Error(`${a.key} : une seule semaine de plan (${s.datum})`);
    if (!je.has(s.maId)) {
      const b = emptyBlock();
      b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
      week.blocks.push(b); je.set(s.maId, b);
    }
    const b = je.get(s.maId); const d = wochentag(s.datum);
    b.titles[d] = a.name;
    b.days[d] = { ...leererTag(), uhrzeit: `${s.von}-${s.bis}`, kunde: a.kunde, anr: a.anr, status: "Erfolgreich" };
    // 12.10.2026 · LAUF 4 : une Schicht peut nommer une personne que le monde ne connaît pas encore
    // (le seizième homme de la variante de K7) ; elle porte alors son nom avec elle.
    const gemeldet = (maVon(s.maId) || {}).name || s.name || s.maId;
    b.pers[0].perDay[d] = { funktion: s.funktion, gemeldet, abgerechnet: "", auto: "", maId: s.maId, abMaId: "" };
  }
  return week;
}

export async function torenNeuSetzen() {
  const [conf, conf2] = await Promise.all([sGet("state:conf", {}), sGet("state:conf2", {})]);
  setBestaetigungsTor({ conf, conf2 });
  setDurchfuehrung(await sGet("state:durchfuehrung", {}));
}

// ------------------------------------------------------------
//  ⑤ 12.10.2026 · LAUF 4 — LA SEMAINE 3 DE K7, JOUÉE EN VARIANTE.
//
//  Les objets relevés dans ses fichiers (sol : woche3.k7), posés par les portes
//  après le rejeu : les deux semaines de plan, chaque Schicht confirmée et
//  constatée, la facture par la garde du Statistiker, les 80 € de Kfz affectés.
//  Le seizième homme entre aux Stammdaten SANS taux, comme une fiche neuve du
//  staging : c'est la paie qui doit dire ce qu'elle en fait.
//  Rien de tout cela n'est le monde du sol : la variante vit dans l'oracle.
// ------------------------------------------------------------
export async function varianteK7Spielen() {
  const k7 = (DATENSATZ.woche3 || {}).k7;
  if (!k7) throw new Error("le sol ne porte pas woche3.k7");
  const out = { wochen: [], schichten: 0, bestaetigt: 0 };

  // ① le seizième homme, aux Stammdaten, sans Stundenlohn.
  const n = k7.neuerMann;
  const sd = await stammdatenLesenRoh();
  await alsAkteur(AKTEURE.verwaltung, () => stammdatenSchreiben({
    ...sd, mitarbeiter: [...(sd.mitarbeiter || []), { id: n.maId, name: n.name, personalnr: n.personalnr,
      funktionen: [...n.funktionen], vertrag: "vollzeit_168", steuerklasse: "1" }],
  }, { schreiben: async (k, v) => { await sSet(k, v); return true; }, drole: "verwaltung" }));

  // ② les semaines de plan, puis la Bestätigung et la Durchführung de chaque Schicht.
  const defs = k7.wochen.map((w) => (w.key !== "B08" ? w : { ...w, schichten: [...w.schichten,
    ...n.schichten.map((datum) => ({ datum, maId: n.maId, name: n.name, funktion: n.funktion, von: n.von, bis: n.bis })),
  ] }));
  for (const w of defs) {
    const woche = auftragWocheBauen(w);
    vi.setSystemTime(D(w.schichten[0].datum));
    // 12.10.2026 · LAUF 4 — ON AJOUTE UN KASTEN À LA SEMAINE, ON NE RÉÉCRIT PAS LA SEMAINE.
    // `writeWeek` écrit la semaine ENTIÈRE : la première écriture du Restabbau du 10.12 a effacé la
    // semaine du 07 au 13.12 que le rejeu avait posée, avec les Schichten des 07, 08 et 09.12 et
    // les vingt-deux Ausgleich — 9 937,30 € de salaire disparus, et une variante qui aurait accusé
    // K7 d'un Lohn en BAISSE. `writeWeekZusammengefuehrt` ne sauve pas : sans base de confiance
    // (`planBasis`, que seul l'écran pose en chargeant la semaine), elle réécrit tout aussi.
    // On fait donc ce que fait l'Einsatzleitung : elle tient la semaine à l'écran et y AJOUTE son
    // Kasten.
    await alsAkteur(AKTEURE.einsatzleiter, async () => {
      const idx = (await planungRepository.listWeeks()) || [];
      const bestand = idx.includes(woche.tag) ? await planungRepository.readWeek(woche.tag) : null;
      const fusion = bestand ? { ...bestand, blocks: [...(bestand.blocks || []), ...woche.blocks] } : woche;
      await planungRepository.writeWeek(woche.tag, fusion);
      if (!idx.includes(woche.tag)) await planungRepository.writeIndex([...idx, woche.tag]);
    });
    const eins = weekEinsaetze(await planungRepository.readWeek(woche.tag));
    for (const e of eins) {
      const dd = dayDate(woche.monday, e.tag);
      if (!dd) continue;
      if (isoDay(dd) < w.schichten[0].datum) continue; // les Schichten du rejeu sont déjà confirmées
      vi.setSystemTime(dd);
      await bestaetigungRepository.antwort({ tag: woche.tag, name: e.name,
        schichtKey: `b${e.block}:t${e.tag}:p${e.pi}`, status: "bestaetigt",
        snap: schnappschuss(e, woche.monday), quelle: "app",
        alleSchichten: eins.filter((x) => x.name === e.name).map((x) => `b${x.block}:t${x.tag}:p${x.pi}`) });
      out.bestaetigt++;
      vi.setSystemTime(new Date(dd.getTime() + 20 * 3600000));
      await alsAkteur(AKTEURE.einsatzleiter, () => durchfuehrungRepository.setzen({
        tag: woche.tag, name: e.name, maId: (maVon(e.name) || {}).id || null,
        schichtKey: `b${e.block}:t${e.tag}:p${e.pi}`, status: "durchgefuehrt",
        akteur: AKTEURE.einsatzleiter.name, rolle: "einsatzleiter", schichtDatum: isoDay(dd) }));
    }
    const neu = eins.filter((e) => { const dd = dayDate(woche.monday, e.tag); return dd && isoDay(dd) >= w.schichten[0].datum; });
    out.wochen.push({ key: w.key, tag: woche.tag, schichten: neu.length, inDerWoche: eins.length });
    out.schichten += neu.length;
  }
  // Les DEUX portes se ré-arment sur TOUT le magasin, jamais sur une semaine : relire une seule
  // semaine laisserait les Schichten des autres pour non confirmées, et leur salaire tomberait à
  // zéro (mesuré le 12.10 : −5 271,70 € de Lohn, par mon instrument et non par l'app).
  await torenNeuSetzen();

  // ③ la facture du Restabbau, par la garde du Statistiker.
  vi.setSystemTime(D(k7.rechnung.gestelltAm));
  await rechnungenSchreiben([k7.rechnung]);

  // ④ les 80 € de Kfz, affectés par le Statistiker comme tous les autres.
  vi.setSystemTime(D(k7.kfz.datum));
  const kz = (DATENSATZ.fahrzeuge.find((f) => f.id === k7.kfz.fahrzeugId) || {}).kennzeichen;
  const fz = (await fuhrparkRepository.liste()).find((x) => x.kennzeichen === kz);
  const neu = await alsAkteur(AKTEURE.fuhrpark, () => fuhrparkRepository.kfzKostenSpeichern({
    art: k7.kfz.art, fahrzeugId: fz.id, bezeichnung: k7.kfz.bezeichnung, betrag: k7.kfz.betrag,
    datum: k7.kfz.datum, rolle: "fuhrpark" }));
  await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungSetzen({
    kostenId: `fuhrpark:${neu.id}`, status: "manuell", baustelle: baustelleName(k7.kfz.baustelle),
    akteur: AKTEURE.statistiker.name, drole: "statistiker", datum: k7.kfz.datum, kategorie: "frei" }));
  // 12.10.2026 au soir — L'ORACLE NE PORTE PLUS L'ID DU KFZ. `kfzKostenSpeichern` TIRE son id
  // (uuid) : trois dérivations rendaient trois valeurs, et un oracle qui porte un nombre qui n'est
  // pas un fait salit chaque diff sans qu'aucun banc ne le compare. L'id reste utilisé au vol pour
  // l'affectation ci-dessus ; ce qui entre dans l'oracle, ce sont les FAITS de la ligne.
  out.rechnung = k7.rechnung.nr;
  out.kfz = { art: k7.kfz.art, betrag: k7.kfz.betrag, datum: k7.kfz.datum,
    kennzeichen: kz, zugeordnet: baustelleName(k7.kfz.baustelle), idGezogen: true };
  return out;
}
