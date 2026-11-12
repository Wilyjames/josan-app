// ============================================================
//  09.11.2026 · LAUF 4, FUHRPARK-SUCHE — LES SOURCES DU FUHRPARK.
//  le propriétaire : « dans le module fuhrpark tu dois instaurer un systeme de
//  recherche ». Le Fuhrpark est le premier client de <ModulSuche>
//  (gemeinsam/modulSuche.js) : il déclare ici ses huit catégories, dans
//  l'ordre du module. Tout vient de `useFuhrpark()` — la même lecture, les
//  mêmes droits que les écrans — et de la liste des Mitarbeiter que la coque
//  donne déjà à l'écran. Rien n'est lu de neuf, rien n'est écrit.
//
//  CHAQUE LIGNE DIT CE QU'ELLE EST (`art`) ET À QUOI ELLE SE RATTACHE
//  (`bezug`) ; `oeffnen` nomme l'écran et l'objet sur lequel se poser
//  (`data-fuhrpark-key` de la ligne de cet écran).
// ============================================================
import { tt } from "../../../i18n.js";
import { dateLabel } from "../../../lib/dates.js";
import { euro } from "../../../lib/format.js"; import { tageZahl } from "../tageWort.js";
import {
  statusInfo, ereignisTypLabel, kfzKostenArtLabel, ereignisseAngereichert, tuevWartungInfo,
} from "../logic.js";

/** Les huit catégories, dans l'ordre du module, et l'écran qui ouvre chacune. */
export const FUHRPARK_KATEGORIEN = Object.freeze([
  ["fahrzeuge", "Fahrzeuge", "fzliste"],
  ["mitarbeiter", "Mitarbeiter / Führerscheine", "fzfuehrerschein"],
  ["protokolle", "Protokolle", "fzprotokoll"],
  ["dokumente", "Dokumente", "fzpostfach"],
  ["wartung", "TÜV / Wartung", "fzwartung"],
  ["ereignisse", "Ereignisse", "fzereignis"],
  ["versicherung", "Versicherung", "fzversicherung"],
  ["kosten", "Kosten", "fzkosten"],
]);

const TYP_WORT = { auto: "Auto", bus: "Bus" };
const tag = (d) => { if (!d) return ""; const x = new Date(/^\d{4}-\d{2}-\d{2}$/.test(String(d)) ? `${d}T12:00:00` : d); return Number.isNaN(x.getTime()) ? "" : dateLabel(x); };
const fahrzeugText = (f, fallback = "") => (f ? [f.kennzeichen, f.name].filter(Boolean).join(" · ") : fallback);

/**
 *  @param fp           ce que rend useFuhrpark() (fahrzeuge, zuordnungen, ereignisse, …)
 *  @param mitarbeiter  la liste de la coque (data.stammdaten.mitarbeiter)
 *  @param oeffnen      (view, schluessel) => void — la navigation de l'écran
 *  @param dokArtLabel  le libellé d'une sorte de pièce du Fahrzeugpostfach
 */
export function fuhrparkSuchQuellen({ fp, mitarbeiter = [], oeffnen, dokArtLabel = (a) => a || "" }) {
  const fahrzeuge = (fp && fp.fahrzeuge) || [];
  const fzVon = new Map(fahrzeuge.map((f) => [f.id, f]));
  const maVon = new Map((mitarbeiter || []).filter(Boolean).map((m) => [m.id, m]));
  const maName = (id) => (maVon.get(id) || {}).name || "";
  // Qui conduit quoi : le miroir de la fiche (comme la Fahrzeugliste l'affiche).
  const autoVon = new Map();
  for (const f of fahrzeuge) if (f && f.mitarbeiterId && !autoVon.has(f.mitarbeiterId)) autoVon.set(f.mitarbeiterId, f);
  const geh = (view) => (schluessel) => oeffnen && oeffnen(view, schluessel);
  const zu = Object.fromEntries(FUHRPARK_KATEGORIEN.map(([id, , view]) => [id, geh(view)]));
  const titel = Object.fromEntries(FUHRPARK_KATEGORIEN.map(([id, t]) => [id, t]));

  return [
    {
      id: "fahrzeuge", titel: titel.fahrzeuge,
      lesen: () => fahrzeuge,
      felder: (f) => [f.kennzeichen, f.name, f.modell, f.marke, TYP_WORT[f.typ], tt(statusInfo(f.status).label),
        f.notiz, f.versicherungsnummer, maName(f.mitarbeiterId)],
      zeile: (f) => ({
        art: tt(TYP_WORT[f.typ] || "Fahrzeug"),
        titel: fahrzeugText(f, "—"),
        bezug: [tt(statusInfo(f.status).label), maName(f.mitarbeiterId) || tt("niemand zugeordnet")].filter(Boolean).join(" · "),
      }),
      schluessel: (f) => f.id,
      oeffnen: (f) => zu.fahrzeuge(f.id),
    },
    {
      id: "mitarbeiter", titel: titel.mitarbeiter,
      lesen: () => (mitarbeiter || []).filter((m) => m && m.id),
      felder: (m) => {
        const fs = ((fp && fp.fuehrerscheine) || {})[m.id];
        return [m.name, fs && fs.nummer, fs && fs.klasse && `Klasse ${fs.klasse}`, fs && "Führerschein"];
      },
      zeile: (m) => {
        const fs = ((fp && fp.fuehrerscheine) || {})[m.id];
        const auto = autoVon.get(m.id);
        return {
          art: tt(fs ? "Führerschein" : "Mitarbeiter"),
          titel: m.name || "—",
          bezug: [fs ? `${tt("Kl.")} ${fs.klasse || "—"} · ${fs.nummer || tt("ohne Nummer")}` : tt("kein Führerschein erfasst"),
            auto ? `🚗 ${auto.kennzeichen}` : ""].filter(Boolean).join(" · "),
        };
      },
      schluessel: (m) => m.id,
      oeffnen: (m) => zu.mitarbeiter(m.id),
    },
    {
      id: "protokolle", titel: titel.protokolle,
      lesen: () => (fp && fp.protokolle) || [],
      felder: (p) => [p.kennzeichen, fahrzeugText(fzVon.get(p.fahrzeugId)), p.maName,
        p.art === "uebernahme" ? "Übernahme" : "Rückgabe", "Protokoll", p.ort, p.id],
      zeile: (p) => ({
        art: tt(p.art === "uebernahme" ? "Übernahme" : "Rückgabe"),
        titel: [p.kennzeichen || fahrzeugText(fzVon.get(p.fahrzeugId)), p.maName].filter(Boolean).join(" · ") || "—",
        bezug: [tag(p.ts), p.widerrufen ? tt("widerrufen") : ""].filter(Boolean).join(" · "),
      }),
      schluessel: (p) => p.id,
      oeffnen: (p) => zu.protokolle(p.id),
    },
    {
      id: "dokumente", titel: titel.dokumente,
      lesen: () => (fp && fp.dokumente) || [],
      felder: (d) => [d.titel, d.dateiName, tt(dokArtLabel(d.art)), fahrzeugText(fzVon.get(d.fahrzeugId)), d.maName, d.nummer],
      zeile: (d) => ({
        art: tt(dokArtLabel(d.art)),
        titel: d.titel || d.dateiName || "—",
        bezug: [fahrzeugText(fzVon.get(d.fahrzeugId)), tag(d.ts)].filter(Boolean).join(" · "),
      }),
      schluessel: (d) => d.id,
      // Une pièce vit dans le Postfach DE SON VÉHICULE : on se pose sur lui.
      oeffnen: (d) => zu.dokumente(d.fahrzeugId),
    },
    {
      id: "wartung", titel: titel.wartung,
      // Le TÜV de chaque véhicule, puis les Ereignisse d'entretien.
      lesen: () => [
        ...fahrzeuge.filter((f) => f && f.tuevBis).map((f) => ({ _tuev: true, f })),
        ...ereignisseAngereichert((fp && fp.ereignisse) || [], fahrzeuge)
          .filter((e) => e.typ === "wartung" || e.typ === "tuev").map((e) => ({ _tuev: false, e })),
      ],
      felder: (x) => (x._tuev
        ? [x.f.kennzeichen, x.f.name, "TÜV", "HU", "Hauptuntersuchung", tag(x.f.tuevBis)]
        : [x.e.beschreibung, ereignisTypLabel(x.e.typ), "Wartung", fahrzeugText(fzVon.get(x.e.fahrzeugId))]),
      zeile: (x) => {
        if (x._tuev) {
          const w = tuevWartungInfo(x.f.tuevBis);
          const lage = !w ? "" : w.tage < 0 ? tt("abgelaufen") : `${tt("noch")} ${tt(tageZahl(w.tage))}`;
          return { art: tt("TÜV"), titel: fahrzeugText(x.f), bezug: [`${tt("bis")} ${tag(x.f.tuevBis)}`, lage].filter(Boolean).join(" · ") };
        }
        return { art: tt(ereignisTypLabel(x.e.typ)), titel: x.e.beschreibung || "—",
          bezug: [fahrzeugText(fzVon.get(x.e.fahrzeugId)), tag(x.e.datum)].filter(Boolean).join(" · ") };
      },
      schluessel: (x) => (x._tuev ? `tuev-${x.f.id}` : x.e.id),
      // Le TÜV se lit sur « TÜV & Wartung » ; l'entretien, sur la liste COMPLÈTE des Ereignisse.
      oeffnen: (x) => (x._tuev ? zu.wartung(x.f.id) : zu.ereignisse(x.e.id)),
    },
    {
      id: "ereignisse", titel: titel.ereignisse,
      lesen: () => ((fp && fp.ereignisse) || []).filter((e) => e && e.typ !== "wartung" && e.typ !== "tuev"),
      felder: (e) => [e.beschreibung, ereignisTypLabel(e.typ), fahrzeugText(fzVon.get(e.fahrzeugId)), e.status, e.maName],
      zeile: (e) => ({
        art: tt(ereignisTypLabel(e.typ)),
        titel: e.beschreibung || "—",
        bezug: [fahrzeugText(fzVon.get(e.fahrzeugId)), tag(e.datum)].filter(Boolean).join(" · "),
      }),
      schluessel: (e) => e.id,
      oeffnen: (e) => zu.ereignisse(e.id),
    },
    {
      id: "versicherung", titel: titel.versicherung,
      lesen: () => (fp && fp.versicherungen) || [],
      felder: (v) => [v.versicherungsnummer, v.kennzeichen, fahrzeugText(fzVon.get(v.fahrzeugId)), v.versicherer, v.status, "Versicherung"],
      zeile: (v) => ({
        art: tt("Versicherung"),
        titel: v.versicherungsnummer || tt("ohne Nummer"),
        bezug: [fahrzeugText(fzVon.get(v.fahrzeugId), v.kennzeichen || ""), [tag(v.von), tag(v.bis)].filter(Boolean).join(" – ")].filter(Boolean).join(" · "),
      }),
      schluessel: (v) => v.id,
      oeffnen: (v) => zu.versicherung(v.id),
    },
    {
      id: "kosten", titel: titel.kosten,
      lesen: () => (fp && fp.kfzKosten) || [],
      felder: (k) => [k.bezeichnung, tt(kfzKostenArtLabel(k.art)), fahrzeugText(fzVon.get(k.fahrzeugId)), k.belegNr, k.rechnungsnummer],
      zeile: (k) => ({
        art: tt(kfzKostenArtLabel(k.art)),
        titel: k.bezeichnung || "—",
        bezug: [fahrzeugText(fzVon.get(k.fahrzeugId)), euro(Number(k.betrag) || 0), tag(k.datum)].filter(Boolean).join(" · "),
      }),
      schluessel: (k) => k.id,
      oeffnen: (k) => zu.kosten(k.id),
    },
  ];
}
