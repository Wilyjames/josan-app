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
//  ln et projekte (LOT 52) : LN akzeptieren ↔ Akzeptanz zurücknehmen (et l'inverse), Datei löschen ↔ wiederherstellen (et
//  l'inverse), Erlös zuordnen ↔ entfernen, Dossier neu ↔ löschen (4) ; LN entkoppeln, Box neu zuordnen, Dossier ändern,
//  Nachweis (3). Le `rec` de la vue voyage dans `json` (les portes relisent le stock avant lui).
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
import { lnManagementRepository } from "../../../modules/ln/managementRepository.js";
import { erloesSchichtRepository } from "../../../modules/ln/erloesSchichtRepository.js";
import { projektierungRepository } from "../../../modules/projektierung/repository.js";
import { projekteRepository } from "../../../modules/projekte/repository.js";
import { ich, ichPflicht } from "../ich.js";
import { wer } from "../wer.js";

export const OBJEKT_SCHALTER = "vernetzung:entwurf_objekt_1217";
const recText = (r) => (r && istObjekt(r.rec) ? JSON.stringify(r.rec) : null);   // ln : le `rec` rendu par la porte, en texte (survit à flach)
const recAus = (erg) => { try { const r = erg && erg.rec ? JSON.parse(erg.rec) : null; return istObjekt(r) ? r : null; } catch { return null; } };
export const OBJEKT_MAX = 64 * 1024;
const txt = (v) => (v == null ? "" : String(v).trim());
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
const drei = (aufruf) => ({ entwurf: (c) => objektEntwurf(c), ausfuehren: async (e, ctx) => { const r = await aufruf(objektAus(e), ctx); return { id: txt(r && r.id) }; }, deckel: 3, deckelGrund: UNWIDERRUF });

export const OBJEKT_TUER = Object.freeze({
  // ---------- Fahrgemeinschaft ----------
  "rs.fahrgemeinschaft.ablauf.fahrten.anlegen": {
    entwurf: (c) => objektEntwurf(c),
    ausfuehren: async (e, ctx) => { const o = mitRolle(objektAus(e)); const f = await fahrgemeinschaftRepository.anlegen(o, wer(ctx)); return { id: txt(f && f.id), rolle: txt(o.rolle) }; },
    rueckgaengig: async (e, ctx, erg) => { if (erg && erg.id) await fahrgemeinschaftRepository.loeschen(erg.id, wer(ctx), RUECK, { rolle: erg.rolle || null }); },
  },
  "rs.fahrgemeinschaft.ablauf.storno.stornoKaskade": drei((o, ctx) => fahrgemeinschaftenRepository.stornoKaskade(o, wer(ctx))),
  "rs.fahrgemeinschaft.ablauf.vorschlag.speichern": drei((o, ctx) => fgVorschlagRepository.speichern(o, wer(ctx))),
  "rs.fahrgemeinschaft.ablauf.vorschlag.bestaetigen": drei((o, ctx) => fahrgemeinschaftenRepository.bestaetigen(mitRolle(o), wer(ctx))),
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
  "rs.kraftstoff.ablauf.einstellungen.wocheArchivieren": drei((o, ctx) => kraftstoffRepository.wocheArchivieren({ ...o, akteur: wer(ctx), rolle: o.rolle != null ? o.rolle : rolle() })),
  // ---------- Material ----------
  "rs.material.ablauf.ausgabe.vorschlagEntscheiden": drei((o, ctx) => materialRepository.vorschlagEntscheiden({ ...o, wer: wer(ctx) })),
  "rs.material.ablauf.katalog.inventarSpeichern": drei((o) => materialRepository.inventarSpeichern(mitRolle(o))),
  "rs.material.ablauf.miete.mieteSpeichern": {
    entwurf: (c) => objektEntwurf(c),
    ausfuehren: async (e, ctx) => { const daten = objektAus(e); const neu = !daten.id; const r = await materialRepository.mieteSpeichern({ daten, wer: wer(ctx), rolle: rolle() }); return { id: txt(r && r.id), neu }; },
    rueckgaengig: async (e, ctx, erg) => { if (erg && erg.neu && erg.id) await materialRepository.mieteArchivieren({ id: erg.id, art: "archiviert", grund: RUECK, wer: wer(ctx), rolle: rolle() }); },
    deckelFuer: (c) => (c && istObjekt(c.objekt) && c.objekt.id ? 3 : 4),   // une modification n'a pas de retour dans la porte
  },
  // ---------- Unterkunft ----------
  "rs.unterkunft.ablauf.belegung.unterkunftZuordnen": { entwurf: () => ({}), deckel: 2, deckelGrund: OBJEKT_GRUENDE.ZUSTAND },
  "rs.unterkunft.ablauf.belegung.befehle.unterkunftZuordnen": { entwurf: () => ({}), deckel: 2, deckelGrund: OBJEKT_GRUENDE.ZUSTAND },
  "rs.unterkunft.ablauf.entscheidung.kandidatHinzufuegen": drei((o, ctx) => unterkunftEntscheidungRepository.kandidatHinzufuegen(o, wer(ctx))),
  "rs.unterkunft.ablauf.entscheidung.entscheidungFesthalten": drei((o, ctx) => unterkunftEntscheidungRepository.entscheidungFesthalten(o, wer(ctx))),
  "rs.unterkunft.ablauf.entscheidung.unterkunftZuordnung.anlegen": drei((o, ctx) => unterkunftZuordnungRepository.anlegen(o, wer(ctx))),
  "rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.anlegen": drei((o, ctx) => unterkunftZuordnungRepository.anlegen(o, wer(ctx))),
  "rs.unterkunft.ablauf.haus.unterkunftMitVertragAnlegen": drei(async (o, ctx) => { const r = await unterkunftMitVertragAnlegen(o, wer(ctx)); return r && r.unterkunft; }),
  "rs.unterkunft.ablauf.vertragZahlung.vertragZurFiche": drei(async (o, ctx) => { if (!istObjekt(o.unterkunft) || !istObjekt(o.form)) throw new Error("Unterkunft und Formular fehlen"); return vertragZurFiche(o.unterkunft, o.form, wer(ctx)); }),
  "rs.unterkunft.ablauf.vertragZahlung.unterkunftVertrag.anlegen": drei((o, ctx) => unterkunftVertragRepository.anlegen(o, wer(ctx))),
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
  // ---------- ln (LOT 52) : le `rec` de la vue dans l'objet ----------
  // Le Rückgängig passe le `rec` que la porte a RENDU (texte JSON dans l'ergebnis) : les portes relisent le stock et
  // refusent un `rec` d'écran périmé (« Inzwischen entschieden »). Une acceptation déjà en place n'est pas défaite.
  "ln.ln.pruefung.lnAkzeptieren": {
    entwurf: (c) => objektEntwurf(c),
    ausfuehren: async (e, ctx) => { const o = objektAus(e); if (!txt(o.key)) throw new Error("LN fehlt"); const r = await lnManagementRepository.akzeptieren({ ...o, akteur: wer(ctx) });
      return { key: txt(o.key), neu: !!(r && "lohnMonatZu" in r), rec: recText(r) }; },   // sans lohnMonatZu : la porte a trouvé l'LN déjà accepté
    rueckgaengig: async (e, ctx, erg) => { if (!erg || !erg.neu) return; const o = objektAus(e);
      await lnManagementRepository.akzeptanzZuruecknehmen({ key: o.key, rec: recAus(erg), grund: RUECK, akteur: wer(ctx), rolle: rolle(), baustelle: o.baustelle, wer: o.wer, monat: o.monat || null }); },
  },
  "ln.ln.pruefung.lnAkzeptanzZuruecknehmen": {
    entwurf: (c) => objektEntwurf(c),
    ausfuehren: async (e, ctx) => { const o = objektAus(e); if (!txt(o.key) || !txt(o.grund)) throw new Error("LN oder Grund fehlt");
      const r = await lnManagementRepository.akzeptanzZuruecknehmen({ ...o, akteur: wer(ctx), rolle: o.rolle != null ? o.rolle : rolle() }); return { key: txt(o.key), rec: recText(r) }; },
    rueckgaengig: async (e, ctx, erg) => { const o = objektAus(e); await lnManagementRepository.akzeptieren({ key: o.key, rec: recAus(erg), akteur: wer(ctx), baustelle: o.baustelle, wer: o.wer, monat: o.monat || null }); },
  },
  "ln.ln.pruefung.dateiLoeschen": {
    entwurf: (c) => objektEntwurf(c),
    ausfuehren: async (e, ctx) => { const o = objektAus(e); if (!txt(o.key) || !txt(o.grund)) throw new Error("LN oder Grund fehlt"); const r = await lnManagementRepository.dateiLoeschen({ ...o, akteur: wer(ctx) }); return { key: txt(o.key), rec: recText(r) }; },
    rueckgaengig: async (e, ctx, erg) => { const o = objektAus(e); await lnManagementRepository.dateiWiederherstellen({ key: o.key, rec: recAus(erg), akteur: wer(ctx), baustelle: o.baustelle, art: o.art || "ln" }); },
  },
  "ln.ln.pruefung.dateiWiederherstellen": {
    entwurf: (c) => objektEntwurf(c),
    ausfuehren: async (e, ctx) => { const o = objektAus(e); if (!txt(o.key)) throw new Error("LN fehlt"); const r = await lnManagementRepository.dateiWiederherstellen({ ...o, akteur: wer(ctx) }); return { key: txt(o.key), rec: recText(r) }; },
    rueckgaengig: async (e, ctx, erg) => { const o = objektAus(e); await lnManagementRepository.dateiLoeschen({ key: o.key, rec: recAus(erg), akteur: wer(ctx), baustelle: o.baustelle, art: o.art || "ln", grund: RUECK }); },
  },
  "ln.ln.pruefung.lnEntkoppeln": drei(async (o, ctx) => { if (!txt(o.key) || !txt(o.grund)) throw new Error("LN oder Grund fehlt"); await lnManagementRepository.entkoppeln({ ...o, akteur: wer(ctx), rolle: o.rolle != null ? o.rolle : rolle() }); return { id: o.key }; }),
  "ln.ln.zeitraum.boxNeuZuordnen": drei(async (o, ctx) => { if (!txt(o.vonBoxKey) || !txt(o.zielBoxKey)) throw new Error("Box fehlt"); await lnManagementRepository.boxNeuZuordnen({ ...o, akteur: wer(ctx) }); return { id: o.zielBoxKey }; }),
  "ln.ln.erloes.erloesZuordnen": {
    entwurf: (c) => objektEntwurf(c),
    ausfuehren: async (e, ctx) => { const o = objektAus(e); const keys = Array.isArray(o.keys) ? o.keys.map(txt).filter(Boolean) : []; if (!keys.length) throw new Error("Keine Schichten");
      await erloesSchichtRepository.zuordnen({ ...o, keys, akteur: wer(ctx) }); return { nr: txt(o.nr) }; },
    rueckgaengig: async (e, ctx) => { const o = objektAus(e); await erloesSchichtRepository.entfernen({ keys: o.keys, akteur: wer(ctx), baustelle: o.baustelle || "", grund: RUECK, nr: o.nr || "" }); },
  },
  // ---------- projekte (LOT 52) : le Dossier de la Projektierung, au nom de la session ----------
  ...Object.fromEntries(["pj.projektierung.planLesen.dossierSpeichern", "pj.projektierung.pruefung.dossierSpeichern", "pj.projektierung.tafelAufgaben.dossierSpeichern", "pj.projektierung.planErneuern.dossierSpeichern"].map((id) => [id, {
    ...(id === "pj.projektierung.pruefung.dossierSpeichern" ? { vierAugen: true } : {}),   // la Prüfung : le nom de la session y est écrit, donc la bonne session
    entwurf: (c) => objektEntwurf(c),
    ausfuehren: async (e) => { const o = objektAus(e); if (!istObjekt(o.dossier)) throw new Error("Dossier fehlt"); const i = ichPflicht();
      const r = await projektierungRepository.speichern({ dossier: o.dossier, stand: o.stand ?? null, akteur: { id: i.name, name: i.name }, rolle: i.drole });
      if (r && r.fehler) throw new Error(String(r.fehler)); return { id: txt(o.dossier.id), neu: o.stand == null, stand: r && r.stand != null ? r.stand : null }; },
    rueckgaengig: async (e, ctx, erg) => { if (!erg || !erg.neu || !erg.id) return; const i = ichPflicht();
      const r = await projektierungRepository.loeschen({ id: erg.id, stand: erg.stand, grund: RUECK, akteur: { id: i.name, name: i.name }, rolle: i.drole }); if (r && r.fehler) throw new Error(String(r.fehler)); },
    deckelFuer: (c) => (c && istObjekt(c.objekt) && c.objekt.stand != null ? 3 : 4),   // un dossier existant n'a pas de retour dans la porte
  }])),
  "pj.projekte.ablauf.nachtragKreislauf.nachtragNachweisSetzen": drei(async (o, ctx) => { if (!txt(o.id)) throw new Error("Nachtrag fehlt"); await projekteRepository.nachtragNachweisSetzen(o, wer(ctx)); return { id: o.id }; }),
  ...Object.fromEntries(["schichtAusPlan.schichtAusPlanAnlegen", "besetzung.positionenAnlegen", "wochenplan.wochenplanUebernehmen", "wochenplan.schichtenSerieAnlegen", "wochenplan.lagerMelden"]
    .map((k) => [`pj.projektierung.${k}`, { entwurf: () => ({}), deckel: 2, deckelGrund: OBJEKT_GRUENDE.ZUSTAND }])),
});

/** Les gestes V9b d'un domaine, bâtis sur les siens (id, Ablauf, pas, texte). */
export function objektTuerGesten(basis) {
  const da = new Set(basis.map((g) => g.id));
  return Object.entries(OBJEKT_TUER).filter(([id]) => da.has(id)).map(([id, s]) => { const b = basis.find((g) => g.id === id);
    return Object.freeze({ id, ablauf: b.ablauf, schritt: b.schritt, text: b.text, ...s }); });
}
