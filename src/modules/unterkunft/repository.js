// ============================================================
//  Repository Unterkunft — cahier §9 (Bloc 3.1).
//  state:unterkunft = { unterkuenfte: [...] } — source unique du module.
//  Chaque opération passe par la trace universelle (cahier §1) : quoi,
//  quand, qui, ancien → nouveau, motif. Écritures sérialisées.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { clean } from "../../lib/format.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { unterkunftFehler, deckt, tagVorher } from "./logic.js";

export const UNTERKUNFT_KEY = "state:unterkunft";
export const UNTERKUNFT_QK = ["unterkunft"];

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const invalidiere = () => { try { queryClient.invalidateQueries({ queryKey: UNTERKUNFT_QK } ); } catch { /* hors React */ } };

const _roh = {
  async liste() {
    const s = await sGet(UNTERKUNFT_KEY, {});
    return Array.isArray(s.unterkuenfte) ? s.unterkuenfte : [];
  },

  async anlegen(daten, akteur) {
    const fehler = unterkunftFehler(daten);
    if (fehler) throw new Error(fehler);
    const u = { id: rid(), name: daten.name, adresse: daten.adresse || "",
      baustelle: daten.baustelle || "", entfernungKm: +daten.entfernungKm || 0,
      plaetze: +daten.plaetze || 0, kostenMonat: +daten.kostenMonat || 0,
      vertragsBeginn: daten.vertragsBeginn || "", vertragsEnde: daten.vertragsEnde || "",
      // Bloc 24 : coordonnées (contact), propriétaire, remarques, documents.
      kontakt: daten.kontakt || "", eigentuemer: daten.eigentuemer || "",
      notiz: daten.notiz || "", dateien: Array.isArray(daten.dateien) ? daten.dateien : [],
      belegungen: [], zahlungen: [], ts: new Date().toISOString() };
    const alt = await _roh.liste();
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: [...alt, u] });
    await logEreignis({ domaene: "unterkunft", aktion: "angelegt", akteur, ref: u.id,
      details: { name: u.name, adresse: u.adresse } });
    invalidiere();
    return u;
  },

  async aendern(id, patch, akteur) {
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    if (!u) throw new Error("Unterkunft nicht gefunden.");
    const neu = { ...u, ...patch, id: u.id, belegungen: u.belegungen, zahlungen: u.zahlungen || [] };
    const fehler = unterkunftFehler(neu);
    if (fehler) throw new Error(fehler);
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "geaendert", akteur, ref: id,
      details: { felder: Object.keys(patch || {}) } });
    invalidiere();
    return neu;
  },

  /** Suppression = cascade documentée (Wortlaut 40) : le logement part avec
   *  ses occupations ; seul le Verlauf garde l'acte, motivé. */
  async loeschen(id, akteur, grund) {
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    if (!u) return false;
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.filter((x) => x.id !== id) });
    await logEreignis({ domaene: "unterkunft", aktion: "geloescht", akteur,
      grund: grund || null, details: { geloescht: [u.name], belegungen: (u.belegungen || []).length } });
    invalidiere();
    return true;
  },

  /** Loger un Mitarbeiter sur une période. */
  async belegen(id, { maId, name, von, bis = "" }, akteur) {
    if (!von) throw new Error("Beginn (von) ist Pflicht.");
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    if (!u) throw new Error("Unterkunft nicht gefunden.");
    const b = { id: rid(), maId: maId || null, name: name || "", von, bis };
    const neu = { ...u, belegungen: [...(u.belegungen || []), b] };
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "belegt", akteur, ref: id,
      details: { wer: name || maId, von, bis: bis || "offen" } });
    invalidiere();
    return b;
  },

  /** EINSTELLEN une période (Wortlaut 45) : von/bis/nom modifiables après
   *  coup — ancien → nouveau tracés. */
  async belegungAendern(id, belegungId, patch, akteur) {
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    const b = u && (u.belegungen || []).find((x) => x.id === belegungId);
    if (!b) throw new Error("Belegung nicht gefunden.");
    const nb = { ...b, ...patch, id: b.id };
    if (!nb.von) throw new Error("Beginn (von) ist Pflicht.");
    if (nb.bis && nb.bis < nb.von) throw new Error("Ende liegt vor dem Beginn.");
    const neu = { ...u, belegungen: u.belegungen.map((x) => (x.id === belegungId ? nb : x)) };
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === u.id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "belegung_geaendert", akteur, ref: id,
      vorher: `${b.von}→${b.bis || "offen"}`, nachher: `${nb.von}→${nb.bis || "offen"}`,
      details: { wer: nb.name || nb.maId } });
    invalidiere();
    return nb;
  },

  /** LA COLONNE DE L'EINSATZTABELLE (Wortlaut 45bis) : setzen manuel par
   *  homme et par JOUR. Choisir un logement ferme proprement la période
   *  couvrante d'un AUTRE logement (l'homme a déménagé) ; `unterkunftId`
   *  vide = auszug ce jour-là. Tout est tracé. */
  async tagSetzen({ maId = null, name = "", datum, unterkunftId = null }, akteur) {
    if (!datum) throw new Error("Datum ist Pflicht.");
    const wer = (b) => (maId && b.maId === maId) || (name && clean(b.name) === clean(name));
    const alt = await _roh.liste();
    const aktionen = [];
    const neu = alt.map((u) => {
      let belegungen = u.belegungen || [];
      // dans les AUTRES maisons : la journée s'en va — période d'un jour
      // supprimée, période longue bornée à la veille (déménagement).
      if (u.id !== unterkunftId) {
        belegungen = belegungen.flatMap((b) => {
          if (!wer(b) || !deckt(b, datum)) return [b];
          if (b.von === datum) {
            // couvrait à partir de ce jour : le séjour recommence demain ? Non —
            // le jour part ; s'il restait des jours après, la période repart au lendemain.
            aktionen.push({ aktion: "tag_entfernt", haus: u.name, vorher: `${b.von}→${b.bis || "offen"}` });
            if (!b.bis || b.bis === datum) return [];
            const morgen = new Date(datum + "T12:00:00"); morgen.setDate(morgen.getDate() + 1);
            return [{ ...b, von: morgen.toISOString().slice(0, 10) }];
          }
          aktionen.push({ aktion: "umgezogen", haus: u.name, vorher: `${b.von}→${b.bis || "offen"}`, nachher: `${b.von}→${tagVorher(datum)}` });
          return [{ ...b, bis: tagVorher(datum) }];
        });
      }
      // dans la maison CIBLE : une journée, si rien ne couvre déjà.
      if (u.id === unterkunftId && !belegungen.some((b) => wer(b) && deckt(b, datum))) {
        belegungen = [...belegungen, { id: rid(), maId, name: name || "", von: datum, bis: datum }];
        aktionen.push({ aktion: "tag_gesetzt", haus: u.name });
      }
      return belegungen === u.belegungen ? u : { ...u, belegungen };
    });
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: neu });
    await logEreignis({ domaene: "unterkunft",
      aktion: unterkunftId ? "tag_gesetzt" : "tag_entfernt", akteur,
      ref: unterkunftId, details: { wer: name || maId, datum, schritte: aktionen } });
    invalidiere();
    return aktionen;
  },

  // ---------- Le suivi des paiements (Wortlaut 45) ----------
  async zahlungErfassen(id, { monat, betrag, bezahltAm = "", notiz = "" }, akteur) {
    if (!monat) throw new Error("Monat ist Pflicht.");
    if (!(+betrag > 0)) throw new Error("Betrag muss positiv sein.");
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    if (!u) throw new Error("Unterkunft nicht gefunden.");
    const z = { id: rid(), monat, betrag: +betrag,
      bezahltAm: bezahltAm || new Date().toISOString().slice(0, 10), notiz, akteur: akteur || "Verwaltung" };
    const neu = { ...u, zahlungen: [...(u.zahlungen || []), z] };
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "zahlung_erfasst", akteur,
      ref: id, details: { monat, betrag: z.betrag, bezahltAm: z.bezahltAm } });
    invalidiere();
    return z;
  },

  async zahlungLoeschen(id, zahlungId, akteur, grund) {
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    const z = u && (u.zahlungen || []).find((x) => x.id === zahlungId);
    if (!z) return false;
    const neu = { ...u, zahlungen: u.zahlungen.filter((x) => x.id !== zahlungId) };
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === u.id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "zahlung_geloescht", akteur,
      grund: grund || null, ref: id, details: { monat: z.monat, betrag: z.betrag } });
    invalidiere();
    return true;
  },

  /** Clore une occupation (départ) — la période reste, bornée, pour l'histoire. */
  async freigeben(id, belegungId, bis, akteur) {
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    const b = u && (u.belegungen || []).find((x) => x.id === belegungId);
    if (!b) throw new Error("Belegung nicht gefunden.");
    const ende = bis || new Date().toISOString().slice(0, 10);
    const neu = { ...u, belegungen: u.belegungen.map((x) => (x.id === belegungId ? { ...x, bis: ende } : x)) };
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === u.id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "freigegeben", akteur, ref: id,
      vorher: b.bis || "offen", nachher: ende, details: { wer: b.name || b.maId } });
    invalidiere();
    return true;
  },
};

export const unterkunftRepository = seriellesRepository(UNTERKUNFT_KEY, _roh, { nurLesen: ["liste"] });

// ============================================================
//  Seed DÉMO (n°92 : la démo respecte TOUTES les fonctionnalités) —
//  deux logements réels : Belegungen (une ouverte, une close), Zahlungen,
//  contrat, contact. Sans ça, le module Unterkunft était VIDE au banc.
// ============================================================
export async function seedeDemoUnterkunft(jetztD = new Date()) {
  const iso = (t) => new Date(jetztD.getTime() + t * 86400000).toISOString().slice(0, 10);
  const monat = new Date(jetztD).toISOString().slice(0, 7);
  await sSet(UNTERKUNFT_KEY, { unterkuenfte: [
    { id: "uk-pension", name: "Pension Bahnblick", adresse: "Bahnhofstr. 12, 67346 Speyer",
      baustelle: "Speyer Bf", entfernungKm: 2, plaetze: 3, kostenMonat: 1350,
      vertragsBeginn: iso(-90), vertragsEnde: "",
      kontakt: "Frau Berger · 06232 99881", eigentuemer: "H. Berger", notiz: "Frühstück ab 05:30 möglich.",
      dateien: [],
      belegungen: [
        { id: "ub-1", maId: "mesut-akbas", name: "Mesut Akbas", von: iso(-14), bis: "" },
        { id: "ub-2", maId: "teddy-noumsi", name: "Teddy Noumsi", von: iso(-60), bis: iso(-30) },
      ],
      zahlungen: [
        { id: "uz-1", monat, betrag: 1350, bezahltAm: iso(-3), notiz: "Überweisung" },
      ],
      ts: new Date(jetztD).toISOString() },
    { id: "uk-wohnung", name: "Monteurwohnung Rheinhafen", adresse: "Rheinhafenstr. 4, 76189 Karlsruhe",
      baustelle: "Karlsruhe Gbf", entfernungKm: 5, plaetze: 2, kostenMonat: 980,
      vertragsBeginn: iso(-30), vertragsEnde: iso(150),
      kontakt: "WEG Rheinhafen · 0721 445566", eigentuemer: "WEG Rheinhafen", notiz: "",
      dateien: [], belegungen: [], zahlungen: [],
      ts: new Date(jetztD).toISOString() },
  ] });
  invalidiere();
}
