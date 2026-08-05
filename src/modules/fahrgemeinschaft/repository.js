// ============================================================
//  Repository Fahrgemeinschaft — cahier §9 (Bloc 3.2).
//  state:fahrgemeinschaft = { fahrten: [...] } — géré à DEUX MAINS
//  (Einsatzplanung + Fuhrpark) : les deux profils écrivent ICI, la file
//  sérialisée empêche qu'ils s'écrasent. Chaque acte est tracé (§1).
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { fahrtFehler, freiePlaetze, fahrzeugEinsatzFehler } from "./logic.js";
// La règle du TÜV vit chez le Fuhrpark : on l'importe, on ne la recopie pas.
import { fahrzeugNutzungssperre } from "../fuhrpark/logic.js";

export const FAHRG_KEY = "state:fahrgemeinschaft";
export const FAHRG_QK = ["fahrgemeinschaft"];

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const invalidiere = () => { try { queryClient.invalidateQueries({ queryKey: FAHRG_QK }); } catch { /* hors React */ } };

/** JOSAN-P1-010 — le véhicule choisi doit pouvoir rouler. `fahrzeuge` vient de
 *  l'appelant (comme `gueltigeBaustellen` côté Material) ; sans lui, on ne juge
 *  pas — mais on n'invente pas non plus d'autorisation. */
function fahrzeugPruefen(fahrzeugId, fahrzeuge) {
  if (!Array.isArray(fahrzeuge) || !fahrzeugId || fahrzeugId === "privat") return;
  const fz = fahrzeuge.find((x) => x && x.id === fahrzeugId);
  if (!fz) throw new Error("Fahrzeug nicht gefunden — es existiert nicht mehr im Fuhrpark");
  const fehler = fahrzeugEinsatzFehler(fz, { sperre: fahrzeugNutzungssperre(fz) });
  if (fehler) throw new Error(fehler);
}

const _roh = {
  async liste() {
    const s = await sGet(FAHRG_KEY, {});
    return Array.isArray(s.fahrten) ? s.fahrten : [];
  },

  async anlegen(daten, akteur) {
    const fehler = fahrtFehler(daten);
    if (fehler) throw new Error(fehler);
    fahrzeugPruefen(daten.fahrzeugId, daten.fahrzeuge);
    const alt = await _roh.liste();
    // Bloc 25 : « justification si plusieurs véhicules sont utilisés » —
    // un DEUXIÈME véhicule vers la même Baustelle le même jour exige un
    // Grund (l'objectif : pas de véhicules inutiles).
    const gleich = (x) => String(x || "").trim().toLowerCase();
    const schonDa = alt.filter((x) => x.datum === daten.datum
      && gleich(x.baustelle) === gleich(daten.baustelle)).length;
    if (schonDa > 0 && !String(daten.mehrfahrzeugGrund || "").trim())
      throw new Error("Für diese Baustelle fährt an dem Tag schon ein Fahrzeug — Grund für das weitere Fahrzeug ist Pflicht");
    const f = { id: rid(), datum: daten.datum, baustelle: daten.baustelle,
      abfahrtOrt: daten.abfahrtOrt || "", abfahrtZeit: daten.abfahrtZeit || "",
      // Bloc 25 : la DESTINATION est un champ propre (défaut : la Baustelle).
      zielOrt: daten.zielOrt || daten.baustelle || "",
      fahrzeugId: daten.fahrzeugId || null, fahrerId: daten.fahrerId || null,
      fahrerName: daten.fahrerName || "", plaetze: +daten.plaetze || 0,
      mehrfahrzeugGrund: schonDa > 0 ? String(daten.mehrfahrzeugGrund).trim() : null,
      mitfahrer: [], ts: new Date().toISOString() };
    await sSet(FAHRG_KEY, { fahrten: [...alt, f] });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "fahrt_angelegt", akteur,
      ref: f.id, details: { datum: f.datum, ziel: f.zielOrt || f.baustelle, fahrer: f.fahrerName,
        mehrfahrzeugGrund: f.mehrfahrzeugGrund } });
    invalidiere();
    return f;
  },

  async aendern(id, patch, akteur) {
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fahrt nicht gefunden.");
    const neu = { ...f, ...patch, id: f.id, mitfahrer: f.mitfahrer };
    const fehler = fahrtFehler(neu);
    if (fehler) throw new Error(fehler);
    // Changer le véhicule d'une Fahrt existante passe par le même contrôle :
    // sinon la règle ne tiendrait qu'à la création, et une modification
    // suffirait à y mettre la voiture qui est au garage.
    if (patch && "fahrzeugId" in patch) fahrzeugPruefen(neu.fahrzeugId, patch.fahrzeuge);
    delete neu.fahrzeuge;
    await sSet(FAHRG_KEY, { fahrten: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "fahrt_geaendert", akteur,
      ref: id, details: { felder: Object.keys(patch || {}) } });
    invalidiere();
    return neu;
  },

  async loeschen(id, akteur, grund) {
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) return false;
    await sSet(FAHRG_KEY, { fahrten: alt.filter((x) => x.id !== id) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "fahrt_geloescht", akteur,
      grund: grund || null, details: { datum: f.datum, ziel: f.baustelle, mitfahrer: (f.mitfahrer || []).length } });
    invalidiere();
    return true;
  },

  /** Monter dans une voiture — refusé quand elle est pleine : une place
   *  promise qui n'existe pas laisse un homme au bord de la route. */
  async einsteigen(id, { maId, name }, akteur) {
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fahrt nicht gefunden.");
    // « déjà assis » se juge AVANT « complet » : remonter dans sa propre
    // voiture n'est pas un problème de place, c'est un doublon.
    const schon = (f.mitfahrer || []).some((m) => (maId && m.maId === maId) || (name && m.name === name));
    if (schon) throw new Error("Sitzt schon in diesem Auto.");
    if (freiePlaetze(f) < 1) throw new Error("Kein freier Platz — Auto ist voll.");
    const neu = { ...f, mitfahrer: [...(f.mitfahrer || []), { maId: maId || null, name: name || "" }] };
    await sSet(FAHRG_KEY, { fahrten: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "eingestiegen", akteur,
      ref: id, details: { wer: name || maId, ziel: f.baustelle, datum: f.datum } });
    invalidiere();
    return neu;
  },

  async aussteigen(id, maIdOderName, akteur) {
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fahrt nicht gefunden.");
    const neu = { ...f, mitfahrer: (f.mitfahrer || []).filter((m) =>
      m.maId !== maIdOderName && m.name !== maIdOderName) };
    await sSet(FAHRG_KEY, { fahrten: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "ausgestiegen", akteur,
      ref: id, details: { wer: maIdOderName, ziel: f.baustelle, datum: f.datum } });
    invalidiere();
    return neu;
  },
};

export const fahrgemeinschaftRepository = seriellesRepository(FAHRG_KEY, _roh, { nurLesen: ["liste"] });

// ============================================================
//  Seed DÉMO (n°92 : la démo respecte TOUTES les fonctionnalités) —
//  deux Fahrten du jour : conducteur, places, Mitfahrer, départ/Ziel
//  (Bloc 25). Sans ça, le menu Fahrgemeinschaft était VIDE au banc.
// ============================================================
export async function seedeDemoFahrgemeinschaft(jetztD = new Date()) {
  const iso = (t) => new Date(jetztD.getTime() + t * 86400000).toISOString().slice(0, 10);
  await sSet(FAHRG_KEY, { fahrten: [
    { id: "fg-speyer", datum: iso(0), baustelle: "Speyer Bf",
      abfahrtOrt: "Lager Groß-Gerau", abfahrtZeit: "05:45", zielOrt: "Speyer Bf, Bahnhofstr. 1",
      fahrzeugId: null, fahrerId: "daniel-hebinger", fahrerName: "Daniel Hebinger",
      plaetze: 3, mehrfahrzeugGrund: null,
      mitfahrer: [{ maId: "mesut-akbas", name: "Mesut Akbas" }],
      ts: new Date(jetztD).toISOString() },
    { id: "fg-karlsruhe", datum: iso(1), baustelle: "Karlsruhe Gbf",
      abfahrtOrt: "Lager Groß-Gerau", abfahrtZeit: "06:10", zielOrt: "Karlsruhe Gbf, Rheinhafenstr. 9",
      fahrzeugId: null, fahrerId: "franck-nami", fahrerName: "Franck Nami",
      plaetze: 8, mehrfahrzeugGrund: null,
      mitfahrer: [{ maId: "teddy-noumsi", name: "Teddy Noumsi" }, { maId: "bertan-bogazkaya", name: "Bertan Bogazkaya" }],
      ts: new Date(jetztD).toISOString() },
  ] });
  invalidiere();
}
