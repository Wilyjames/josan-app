// ============================================================
//  Repository Materialwirtschaft — source unique de l'INVENTAIRE du Lager
//  (Wortlaut 18.07 : « le bestant radar ds materiel doit etre rempli ds
//   l application … ca doit etre l inventaire de tout les materiel du laga …
//   il doit pouvoir suivre tt ces materiel en temps reel »).
//
//  Sidecar state:material {
//    inventar[] : { id, name, kategorie, einheit, bestand, mindest, preis,
//                   standort, notiz, createdAt }
//  }
//  Le stock DISPONIBLE (verfügbar) et les radars sont dérivés à l'affichage
//  par la logic (lagerInventar/inventarRadar) à partir de l'inventaire + du
//  Verlauf de la planification — donc en TEMPS RÉEL.
//
//  Backends (comme fuhrpark/verwaltung) :
//    'kv'  → sidecar en mémoire/localStorage — mode DÉMO = banc de recette
//            exerçant EXACTEMENT le code de prod.
//    (Pas de miroir 'tables' tant que la migration d'inventaire n'existe
//     pas ; la lecture reste le sidecar KV, comme fuhrpark/kraftstoff.)
// ============================================================
import { sGet, sSet, DEMO } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { clean } from "../../lib/format.js";
import { inventarArtikelFehler } from "./logic.js";

export const MATERIAL_KEY = "state:material";

export function materialBackend() {
  if (DEMO) return "kv";
  try {
    if (typeof localStorage !== "undefined" && localStorage.getItem("v2:read_from") === "tables")
      return "tables";
  } catch { /* localStorage indisponible */ }
  return "kv";
}

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "mat-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const LEER = { inventar: [], bewegungen: [], vorschlagEntscheidungen: {} };
const norm = (s) => ({ ...LEER, ...(s || {}),
  inventar: (s && s.inventar) || [], bewegungen: (s && s.bewegungen) || [],
  vorschlagEntscheidungen: (s && s.vorschlagEntscheidungen) || {} });

const zahl = (v) => (v == null || String(v) === "" ? null : +v);

// ============================================================
//  Backend KV — sidecar state:material
// ============================================================
const kv = {
  async uebersicht() {
    return norm(await sGet(MATERIAL_KEY, null));
  },

  /** Ajout / édition d'un article d'inventaire (validation logic.js). */
  async inventarSpeichern(artikel) {
    const S = norm(await sGet(MATERIAL_KEY, null));
    const fehler = inventarArtikelFehler(artikel);
    if (fehler) throw new Error(fehler);
    const felder = {
      name: clean(artikel.name),
      kategorie: artikel.kategorie || "sonstiges",
      einheit: clean(artikel.einheit) || "Stück",
      bestand: zahl(artikel.bestand) ?? 0,
      mindest: zahl(artikel.mindest),
      preis: zahl(artikel.preis) ?? 0,
      standort: clean(artikel.standort) || null,
      notiz: clean(artikel.notiz) || null,
    };
    const alt = artikel.id && S.inventar.find((a) => a.id === artikel.id);
    const neu = alt ? { ...alt, ...felder } : { id: artikel.id || uid(), ...felder, createdAt: new Date().toISOString() };
    await sSet(MATERIAL_KEY, {
      ...S,
      inventar: alt ? S.inventar.map((a) => (a.id === neu.id ? neu : a)) : [...S.inventar, neu],
    });
    return neu;
  },

  /** Édition rapide d'un seul champ (Bestand/Mindest/Preis) depuis la table. */
  async inventarFeld(id, feld, wert) {
    if (!["bestand", "mindest", "preis"].includes(feld)) throw new Error("Unbekanntes Feld");
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = S.inventar.find((a) => a.id === id);
    if (!alt) throw new Error("Artikel nicht gefunden");
    const wertNum = feld === "mindest" ? zahl(wert) : (zahl(wert) ?? 0);
    if (wertNum != null && wertNum < 0) throw new Error("Wert darf nicht negativ sein");
    const neu = { ...alt, [feld]: wertNum };
    await sSet(MATERIAL_KEY, { ...S, inventar: S.inventar.map((a) => (a.id === id ? neu : a)) });
    return neu;
  },

  async inventarLoeschen(id) {
    const S = norm(await sGet(MATERIAL_KEY, null));
    // On retire aussi les bewegungen de l'article (pas d'orphelin dans le suivi).
    await sSet(MATERIAL_KEY, {
      ...S,
      inventar: S.inventar.filter((a) => a.id !== id),
      bewegungen: S.bewegungen.filter((b) => b.artikelId !== id),
    });
    return { id };
  },

  /** Enregistre une BEWEGUNG de suivi : ausgabe (Lager → Baustelle) ou
   *  rueckgabe (Baustelle → Lager). menge > 0 ; baustelle obligatoire pour une
   *  ausgabe. Retourne la bewegung créée. */
  async bewegungBuchen({ artikelId, typ, baustelle, menge, wer, empfaenger }) {
    const S = norm(await sGet(MATERIAL_KEY, null));
    if (!S.inventar.some((a) => a.id === artikelId)) throw new Error("Artikel nicht gefunden");
    if (typ !== "ausgabe" && typ !== "rueckgabe") throw new Error("Unbekannte Bewegung");
    const m = zahl(menge);
    if (!(m > 0)) throw new Error("Menge muss größer 0 sein");
    if (typ === "ausgabe" && !clean(baustelle)) throw new Error("Baustelle für die Ausgabe wählen");
    const neu = {
      id: uid(), artikelId, typ, menge: m,
      baustelle: clean(baustelle) || null, wer: clean(wer) || null,
      // empfaenger : à QUI le matériel est remis (pour le relancer en cas de non-retour).
      empfaenger: typ === "ausgabe" ? (clean(empfaenger) || null) : null,
      ts: new Date().toISOString(),
    };
    await sSet(MATERIAL_KEY, { ...S, bewegungen: [...S.bewegungen, neu] });
    return neu;
  },

  /** Décision sur un Vorschlag du radar (Einsatzplaner / Material-Manager) :
   *  · abgelehnt → mémorisé (le Vorschlag ne réapparaît plus, avec motif),
   *  · akzeptiert → EXÉCUTE l'action (ausgabe/rueckgabe/nachbestellen) puis mémorise.
   *  `vorschlag` doit porter { key, aktion:{typ,artikelId,baustelle?,menge?} }. */
  async vorschlagEntscheiden({ vorschlag, status, wer, notiz, empfaenger }) {
    if (!vorschlag || !vorschlag.key) throw new Error("Vorschlag fehlt");
    if (status !== "akzeptiert" && status !== "abgelehnt") throw new Error("Ungültige Entscheidung");
    const a = vorschlag.aktion || {};
    if (status === "akzeptiert") {
      if (a.typ === "rueckgabe" || a.typ === "ausgabe") {
        await this.bewegungBuchen({ artikelId: a.artikelId, typ: a.typ, baustelle: a.baustelle, menge: a.menge, wer, empfaenger });
      }
      // nachbestellen : pas de mouvement de stock — la décision suffit (tracée).
    }
    const S = norm(await sGet(MATERIAL_KEY, null));
    await sSet(MATERIAL_KEY, {
      ...S,
      vorschlagEntscheidungen: {
        ...S.vorschlagEntscheidungen,
        [vorschlag.key]: { status, wer: clean(wer) || null, notiz: clean(notiz) || null, ts: new Date().toISOString() },
      },
    });
    return { key: vorschlag.key, status };
  },

  /** Annule une bewegung (correction de saisie). */
  async bewegungLoeschen(id) {
    const S = norm(await sGet(MATERIAL_KEY, null));
    await sSet(MATERIAL_KEY, { ...S, bewegungen: S.bewegungen.filter((b) => b.id !== id) });
    return { id };
  },
};

// ============================================================
//  Façade
// ============================================================
export const materialRepository = {
  async uebersicht() { return kv.uebersicht(); },
  async inventarSpeichern(a) { return kv.inventarSpeichern(a); },
  async inventarFeld(id, feld, wert) { return kv.inventarFeld(id, feld, wert); },
  async inventarLoeschen(id) { return kv.inventarLoeschen(id); },
  async bewegungBuchen(a) { return kv.bewegungBuchen(a); },
  async bewegungLoeschen(id) { return kv.bewegungLoeschen(id); },
  async vorschlagEntscheiden(a) { return kv.vorschlagEntscheiden(a); },
};

// ============================================================
//  Seed DÉMO — inventaire réaliste du Lager (banc de recette).
//  13 articles de matériel de CHANTIER (ATWS, Absperrung, Signalmittel,
//  Werkzeug, Verbrauch). 2 articles volontairement SOUS le seuil → radar
//  rouge, indépendamment du Verlauf (bestand < mindest).
// ============================================================
export function seedeDemoMaterial() {
  const inventar = [
    { id: "inv-atws-anlage", name: "ATWS-Anlage (automatisches Warnsystem)", kategorie: "atws",       einheit: "Stück",  bestand: 4,   mindest: 3,  preis: 3200, standort: "Lager Regal A1", notiz: null },
    { id: "inv-atws-signal", name: "ATWS-Signalgeber",                        kategorie: "atws",       einheit: "Stück",  bestand: 8,   mindest: 6,  preis: 480,  standort: "Lager Regal A1", notiz: null },
    { id: "inv-warnwesten",  name: "Warnwesten (Lager-Bestand)",             kategorie: "verbrauch",  einheit: "Stück",  bestand: 40,  mindest: 25, preis: 9,    standort: "Lager Regal C2", notiz: "Lagerbestand Baustelle — PSA-Ausgabe läuft über Verwaltung" },
    { id: "inv-absperrgitter", name: "Absperrgitter (Bauzaun)",              kategorie: "absperrung", einheit: "Stück",  bestand: 60,  mindest: 30, preis: 22,   standort: "Hof",            notiz: null },
    { id: "inv-leitkegel",   name: "Leitkegel 75 cm",                        kategorie: "absperrung", einheit: "Stück",  bestand: 18,  mindest: 40, preis: 14,   standort: "Hof",            notiz: null }, // SOUS le seuil → radar
    { id: "inv-leitbake",    name: "Leitbake (Warnbake)",                    kategorie: "absperrung", einheit: "Stück",  bestand: 24,  mindest: 15, preis: 38,   standort: "Hof",            notiz: null },
    { id: "inv-signalhorn",  name: "Signalhorn (Rottenwarnung)",             kategorie: "signalmittel", einheit: "Stück", bestand: 6,  mindest: 4,  preis: 65,   standort: "Lager Regal B3", notiz: null },
    { id: "inv-signalflagge", name: "Signalflaggen-Set (rot/weiß)",          kategorie: "signalmittel", einheit: "Satz", bestand: 3,  mindest: 5,  preis: 28,   standort: "Lager Regal B3", notiz: null }, // SOUS le seuil → radar
    { id: "inv-handlampe",   name: "Handsignallampe",                        kategorie: "signalmittel", einheit: "Stück", bestand: 12, mindest: 8,  preis: 42,   standort: "Lager Regal B3", notiz: null },
    { id: "inv-kabeltrommel", name: "Kabeltrommel 50 m",                     kategorie: "werkzeug",   einheit: "Stück",  bestand: 5,   mindest: 3,  preis: 89,   standort: "Lager Regal D1", notiz: null },
    { id: "inv-akkuschrauber", name: "Akkuschrauber",                        kategorie: "werkzeug",   einheit: "Stück",  bestand: 7,   mindest: 4,  preis: 155,  standort: "Werkzeugschrank", notiz: null },
    { id: "inv-schienenklemme", name: "Schienenklemme",                      kategorie: "werkzeug",   einheit: "Stück",  bestand: 30,  mindest: 20, preis: 17,   standort: "Lager Regal D2", notiz: null },
    { id: "inv-warnband",    name: "Absperrband rot/weiß (Rolle)",           kategorie: "verbrauch",  einheit: "Rolle",  bestand: 22,  mindest: 12, preis: 6,    standort: "Lager Regal C1", notiz: null },
  ].map((a) => ({ ...a, notiz: a.notiz || null, createdAt: new Date().toISOString() }));

  sSet(MATERIAL_KEY, { inventar });
  try { queryClient.invalidateQueries({ queryKey: ["material"] }); } catch { /* hors React */ }
}
