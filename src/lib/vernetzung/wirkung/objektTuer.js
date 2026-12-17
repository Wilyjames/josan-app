// ============================================================
//  V9b (17.12.2026, B5) — LE BROUILLON STRUCTURÉ : un objet JSON, validé par la porte.
//  L'entwurf d'un ordre est aplati (ausfuehren.js#flach : valeurs simples seulement), d'où la raison OBJEKT (plafond 2)
//  des pas dont la porte prend un objet de la vue. Ici, l'objet voyage en TEXTE dans un seul champ simple, `json`
//  (≤ 64 KiB, objet ordinaire seulement) ; l'exécuteur le relit et le remet à la porte EXISTANTE, qui le valide comme
//  pour la vue (fahrtFehler, zuordnungFehler, vertragFehler, droit sur `rolle`…). Rien n'est validé à moitié ici.
//  `rolle` (de la session, porte ich V9c) n'est ajouté QU'AUX portes qui le lisent dans l'objet sans le recopier.
//  Sous la clé OBJEKT_SCHALTER (AUS) seulement, res.js enregistre ces gestes PAR-DESSUS les siens (même id).
//  ≤ 4 : Fahrt anlegen ↔ löschen ; Miete anlegen ↔ archivieren (une modification reste à 3) ; Verbrauch-Einstellungen ↔
//  valeurs d'avant. ≤ 3 : le reste (pas de rückweg dans la porte).
//  komm (LOT 50) : Nachricht markieren ↔ entmarkieren, Alle-Profil ↔ valeurs d'avant, Schulung zuweisen ↔ archivieren,
//  Vorschlag als Aufgabe ↔ Aufgabe löschen (4) ; erledigte Glocken aufräumen, Gruppenprofil (3, au nom de la session).
//  Restent à 2 : la porte prend un état ou une poignée de la vue (Fuhrpark-Anfrage : l'état `fp` ; Suche beauftragen :
//  le repository de la vue ; Unterkunft zuordnen : un Befehl de l'écran).
// ============================================================
import { fahrgemeinschaftRepository, fgVorschlagRepository, fahrgemeinschaftenRepository } from "../../../modules/fahrgemeinschaft/repository.js";
import { fuhrparkRepository } from "../../../modules/fuhrpark/repository.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { materialRepository } from "../../../modules/material/repository.js";
import { unterkunftZuordnungRepository, unterkunftVertragRepository, unterkunftEntscheidungRepository } from "../../../modules/unterkunft/repository.js";
import { unterkunftMitVertragAnlegen, vertragZurFiche } from "../../../modules/unterkunft/anlegenMitVertrag.js";
import { alleProfilRepository } from "../../../modules/chat/alleProfil.js";
import { dispoGruppeRepository } from "../../../modules/dispoteam/gruppe.js";
import { markiertUmschalten } from "../../../modules/dispoteam/komm/markiert.js";
import { postfachAktionen } from "../../../modules/dispoteam/komm/postfachAktionen.js";
import { aufraeumenAusfuehren } from "../../../modules/notifications/aufraeumen.js";
import { todoRepository } from "../../../modules/todo/repository.js";
import { ich, ichPflicht } from "../ich.js";

export const OBJEKT_SCHALTER = "vernetzung:entwurf_objekt_1217";
export const OBJEKT_MAX = 64 * 1024;
const txt = (v) => (v == null ? "" : String(v).trim());
const WER = "Zwilling";
const RUECK = "Rückgängig (Zwilling)";
const UNWIDERRUF = "Ohne Rückweg in der Porte: nur nach Ja";
export const OBJEKT_GRUENDE = Object.freeze({
  ZUSTAND: "Die Porte nimmt einen Zustand oder Zugriff der offenen Ansicht (Fuhrpark-Stand, Repository, Befehl des Schirms): der Zwilling legt einen Entwurf vor",
});

const istObjekt = (o) => !!o && typeof o === "object" && !Array.isArray(o) && Object.getPrototypeOf(o) === Object.prototype;
/** Le brouillon : l'objet du contexte (`ctx.objekt`) en texte. Un objet absent ou d'une autre forme → `{}` (rien à faire). */
export function objektEntwurf(c, extra = {}) {
  const o = c && c.objekt;
  if (!istObjekt(o)) return { ...extra };
  const json = JSON.stringify(o);
  if (json.length > OBJEKT_MAX) throw new Error("Objekt zu groß für einen Entwurf");
  return { ...extra, json };
}
/** L'objet relu du brouillon ; refuse ce qui n'est pas un objet ordinaire. */
export function objektAus(e) {
  const t = e && typeof e.json === "string" ? e.json : "";
  if (!t) throw new Error("Kein Objekt im Entwurf");
  if (t.length > OBJEKT_MAX) throw new Error("Objekt zu groß für einen Entwurf");
  let o; try { o = JSON.parse(t); } catch { throw new Error("Objekt im Entwurf unlesbar"); }
  if (!istObjekt(o)) throw new Error("Objekt im Entwurf unlesbar");
  return o;
}
const rolle = () => { const i = ich(); return i ? i.drole : null; };
const mitRolle = (o) => (o.rolle != null ? o : { ...o, rolle: rolle() });   // seulement pour les portes qui lisent `rolle` sans le recopier
const drei = (aufruf) => ({ entwurf: (c) => objektEntwurf(c), ausfuehren: async (e) => { const r = await aufruf(objektAus(e)); return { id: txt(r && r.id) }; }, deckel: 3, deckelGrund: UNWIDERRUF });

export const OBJEKT_TUER = Object.freeze({
  // ---------- Fahrgemeinschaft ----------
  "rs.fahrgemeinschaft.ablauf.fahrten.anlegen": {
    entwurf: (c) => objektEntwurf(c),
    ausfuehren: async (e) => { const o = mitRolle(objektAus(e)); const f = await fahrgemeinschaftRepository.anlegen(o, WER); return { id: txt(f && f.id), rolle: txt(o.rolle) }; },
    rueckgaengig: async (e, ctx, erg) => { if (erg && erg.id) await fahrgemeinschaftRepository.loeschen(erg.id, WER, RUECK, { rolle: erg.rolle || null }); },
  },
  "rs.fahrgemeinschaft.ablauf.storno.stornoKaskade": drei((o) => fahrgemeinschaftenRepository.stornoKaskade(o, WER)),
  "rs.fahrgemeinschaft.ablauf.vorschlag.speichern": drei((o) => fgVorschlagRepository.speichern(o, WER)),
  "rs.fahrgemeinschaft.ablauf.vorschlag.bestaetigen": drei((o) => fahrgemeinschaftenRepository.bestaetigen(mitRolle(o), WER)),
  // ---------- Fuhrpark ----------
  "rs.fuhrpark.ablauf.anfrage.anfrageZuordnen": { entwurf: () => ({}), deckel: 2, deckelGrund: OBJEKT_GRUENDE.ZUSTAND },
  "rs.fuhrpark.ablauf.einstellungen.einstellungenSpeichern": {
    entwurf: (c) => ({ verbrauchAuto: txt(c.verbrauchAuto), verbrauchBus: txt(c.verbrauchBus) }),
    ausfuehren: async (e) => {
      const alt = (await fuhrparkRepository.einstellungen()) || {};
      const neu = { verbrauchAuto: e.verbrauchAuto === "" ? alt.verbrauchAuto : Number(e.verbrauchAuto.replace(",", ".")), verbrauchBus: e.verbrauchBus === "" ? alt.verbrauchBus : Number(e.verbrauchBus.replace(",", ".")) };
      await fuhrparkRepository.einstellungenSpeichern({ ...neu, rolle: rolle() });
      return { vorherAuto: alt.verbrauchAuto ?? null, vorherBus: alt.verbrauchBus ?? null };
    },
    rueckgaengig: async (e, ctx, erg) => { if (!erg) return; await fuhrparkRepository.einstellungenSpeichern({ verbrauchAuto: erg.vorherAuto, verbrauchBus: erg.vorherBus, rolle: rolle() }); },
  },
  "rs.fuhrpark.ablauf.einstellungen.versicherungSpeichern": drei((o) => fuhrparkRepository.versicherungSpeichern(mitRolle(o))),
  "rs.fuhrpark.ablauf.einstellungen.kfzKostenSpeichern": drei((o) => fuhrparkRepository.kfzKostenSpeichern(mitRolle(o))),
  "rs.fuhrpark.ablauf.flotte.speichern": drei((o) => fuhrparkRepository.speichern(mitRolle(o))),
  // ---------- Kraftstoff ----------
  "rs.kraftstoff.ablauf.einstellungen.wocheArchivieren": drei((o) => kraftstoffRepository.wocheArchivieren({ ...o, akteur: WER, rolle: o.rolle != null ? o.rolle : rolle() })),
  // ---------- Material ----------
  "rs.material.ablauf.ausgabe.vorschlagEntscheiden": drei((o) => materialRepository.vorschlagEntscheiden({ ...o, wer: WER })),
  "rs.material.ablauf.katalog.inventarSpeichern": drei((o) => materialRepository.inventarSpeichern(mitRolle(o))),
  "rs.material.ablauf.miete.mieteSpeichern": {
    entwurf: (c) => objektEntwurf(c),
    ausfuehren: async (e) => { const daten = objektAus(e); const neu = !daten.id; const r = await materialRepository.mieteSpeichern({ daten, wer: WER, rolle: rolle() }); return { id: txt(r && r.id), neu }; },
    rueckgaengig: async (e, ctx, erg) => { if (erg && erg.neu && erg.id) await materialRepository.mieteArchivieren({ id: erg.id, art: "archiviert", grund: RUECK, wer: WER, rolle: rolle() }); },
    deckelFuer: (c) => (c && istObjekt(c.objekt) && c.objekt.id ? 3 : 4),   // une modification n'a pas de retour dans la porte
  },
  // ---------- Unterkunft ----------
  "rs.unterkunft.ablauf.belegung.unterkunftZuordnen": { entwurf: () => ({}), deckel: 2, deckelGrund: OBJEKT_GRUENDE.ZUSTAND },
  "rs.unterkunft.ablauf.belegung.befehle.unterkunftZuordnen": { entwurf: () => ({}), deckel: 2, deckelGrund: OBJEKT_GRUENDE.ZUSTAND },
  "rs.unterkunft.ablauf.entscheidung.kandidatHinzufuegen": drei((o) => unterkunftEntscheidungRepository.kandidatHinzufuegen(o, WER)),
  "rs.unterkunft.ablauf.entscheidung.entscheidungFesthalten": drei((o) => unterkunftEntscheidungRepository.entscheidungFesthalten(o, WER)),
  "rs.unterkunft.ablauf.entscheidung.unterkunftZuordnung.anlegen": drei((o) => unterkunftZuordnungRepository.anlegen(o, WER)),
  "rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.anlegen": drei((o) => unterkunftZuordnungRepository.anlegen(o, WER)),
  "rs.unterkunft.ablauf.haus.unterkunftMitVertragAnlegen": drei(async (o) => { const r = await unterkunftMitVertragAnlegen(o, WER); return r && r.unterkunft; }),
  "rs.unterkunft.ablauf.vertragZahlung.vertragZurFiche": drei(async (o) => { if (!istObjekt(o.unterkunft) || !istObjekt(o.form)) throw new Error("Unterkunft und Formular fehlen"); return vertragZurFiche(o.unterkunft, o.form, WER); }),
  "rs.unterkunft.ablauf.vertragZahlung.unterkunftVertrag.anlegen": drei((o) => unterkunftVertragRepository.anlegen(o, WER)),
  "rs.unterkunft.ablauf.wochenplanBedarf.sucheBeauftragen": { entwurf: () => ({}), deckel: 2, deckelGrund: OBJEKT_GRUENDE.ZUSTAND },
  // ---------- komm (LOT 50) ----------
  "km.dispoteam.chatOrdnen.nachrichtMarkieren": {
    entwurf: (c) => objektEntwurf(c, { an: c && c.an === false ? "nein" : "ja" }),
    ausfuehren: async (e) => { const roh = objektAus(e); const an = e.an !== "nein"; const r = await markiertUmschalten(roh, an, {}); if (r === null) throw new Error("Nachricht nicht markierbar"); return { an }; },
    rueckgaengig: async (e) => { await markiertUmschalten(objektAus(e), e.an === "nein", {}); },
  },
  ...Object.fromEntries(["km.chat.alleProfil.alleProfilSetzen", "km.chat.alleProfil.dispoteam.alleProfilSetzen"].map((id) => [id, {
    entwurf: (c) => ({ name: txt(c.name), beschreibung: txt(c.beschreibung) }),   // la photo reste au geste de la vue (Datei)
    ausfuehren: async (e) => {
      if (!e.name && !e.beschreibung) throw new Error("Keine Änderung");
      const alt = await alleProfilRepository.lesen();
      await alleProfilRepository.setzen({ name: e.name || null, beschreibung: e.beschreibung || null });
      return { vorherName: txt(alt && alt.name), vorherBeschreibung: txt(alt && alt.beschreibung) };
    },
    rueckgaengig: async (e, ctx, erg) => { if (!erg) return; await alleProfilRepository.setzen({ name: erg.vorherName || null, beschreibung: erg.vorherBeschreibung }); },
  }])),
  "km.chat.alleProfil.gruppeProfilSetzen": {
    entwurf: (c) => ({ name: txt(c.name), beschreibung: txt(c.beschreibung) }),
    ausfuehren: async (e) => { if (!e.name && !e.beschreibung) throw new Error("Keine Änderung"); const i = ichPflicht(); if (!i.email) throw new Error("Konto ohne E-Mail: nur von Hand");
      await dispoGruppeRepository.profilSetzen({ email: i.email, name: i.name, drole: i.drole }, { name: e.name || null, beschreibung: e.beschreibung || null }); return {}; },
    deckel: 3, deckelGrund: UNWIDERRUF,
  },
  "km.dispoteam.schulung.schulungZuweisen": {
    entwurf: (c) => ({ maId: txt(c.maId), thema: txt(c.thema), datum: txt(c.datum), notiz: txt(c.notiz) }),
    ausfuehren: async (e) => { const r = await postfachAktionen.schulungZuweisen(e.maId, { thema: e.thema, datum: e.datum || null, notiz: e.notiz || null }, {});
      if (!r) throw new Error("Mitarbeiter fehlt"); return { id: txt(r.id) }; },
    rueckgaengig: async (e, ctx, erg) => { if (erg && erg.id) await postfachAktionen.schulungArchivieren(erg.id, {}); },
  },
  "km.notifications.glockeDispoBearbeiten.erledigteAufraeumen": drei(async (o) => { if (!Array.isArray(o.meldungen)) throw new Error("Keine Glocken"); await aufraeumenAusfuehren(o.meldungen); return {}; }),
  "km.todo.vorschlagUebernehmen.vorschlagUebernehmen": {
    entwurf: (c) => objektEntwurf(c),
    ausfuehren: async (e) => { const r = await todoRepository.vorschlagUebernehmen(objektAus(e)); return { id: txt(r && r.id) }; },   // null : déjà repris → rien à défaire
    rueckgaengig: async (e, ctx, erg) => { if (erg && erg.id) await todoRepository.todoLoeschen(erg.id, RUECK, { rolle: rolle() }); },
  },
});

/** Les gestes V9b d'un domaine, bâtis sur les siens (id, Ablauf, pas, texte). */
export function objektTuerGesten(basis) {
  const da = new Set(basis.map((g) => g.id));
  return Object.entries(OBJEKT_TUER).filter(([id]) => da.has(id)).map(([id, s]) => { const b = basis.find((g) => g.id === id);
    return Object.freeze({ id, ablauf: b.ablauf, schritt: b.schritt, text: b.text, ...s }); });
}
