// ============================================================
//  Repository Fahrgemeinschaft — cahier §9 (Bloc 3.2).
//  state:fahrgemeinschaft = { fahrten: [...] } — géré à DEUX MAINS
//  (Einsatzplanung + Fuhrpark) : les deux profils écrivent ICI, la file
//  sérialisée empêche qu'ils s'écrasent. Chaque acte est tracé (§1).
// ============================================================
import { sGet, sSet, seriellesRepository, KOLLISION_MELDUNG } from "../../lib/storage.js"; import { zuFehler } from "../../lib/monatUngelesen1224.js"; import * as storageModul from "../../lib/storage.js";   // PR-verw-c-09 : la porte nachPruefungSetzen (a/l-storage-1111), lue si elle existe
import { torWache } from "../../lib/torwache.js";
import { clean, gleicherName } from "../../lib/format.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis, verlaufAkteur } from "../../lib/verlauf.js";
import { berlinTag, berlinTagPlus, berlinTeile } from "../../lib/dates.js";
import { fahrtFehler, freiePlaetze, fahrzeugEinsatzFehler, fuehrerscheinPruefen, maFahrtAm, sitzplaetze, ueberbelegt, plaetzeVorgabe, belegungsFehler, fgAlsFahrten, plaetzeDeckelFehler } from "./logic.js";
// La règle du TÜV vit chez le Fuhrpark : on l'importe, on ne la recopie pas.
import { fahrzeugNutzungssperre } from "../fuhrpark/logic.js";
// VT10F-G4-001 (10.09.2026) — le droit AVANT le magasin, comme chez Fuhrpark
// (`fuhrparkRechtFehler`) et Kraftstoff (`entscheidungsRechtFehler`).
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js"; import { schalterAn } from "../../data/backendFlag.js"; import { fahrerSelbstPerName } from "./fahrerSelbst1123.js"; import { textTag } from "../../lib/datumKlartext1121.js";   // n°211 (clé AUS)
// 04.09.2026, constructeur R6 — le verrou du mois clos (audit
// ENTSCHEIDUNGEN-OHNE-RUECKWEG, § « LE MOIS CLOS » : 1 domaine sur 26 le
// consultait). Une Fahrgemeinschaft d'un mois PAYÉ ne se rejuge plus en
// silence : son « durchgeführt » nourrit l'économie réelle de la Statistik.
import { abschlussRepository, ABSCHLUSS_KEY } from "../abschluss/repository.js"; import { frischGelesen } from "../../lib/storage.js"; import { leseFehlerFuer } from "../../lib/leseFehler.js"; import { h3MonateZu, monatVonFahrt, h3ListeSicher } from "./monateZu.js"; import { fgOhneLesungHalt } from "./keineSchreibungOhneLesung1122.js";   // H3 (06.11.2026) : gardes en ligne (monatGeschlossen, l.54) ; tour 3 : mitarbeiterEntfernt (monateZu.js)

export const FAHRG_KEY = "state:fahrgemeinschaft";
// 04.09.2026, constructeur B — la CORBEILLE de la Fahrt supprimée (règle du
// 04.09 : jamais un filter sec sur une pièce qui porte une preuve).
export const FAHRG_PAPIERKORB_KEY = "state:fahrgemeinschaft_papierkorb";
export const FAHRG_QK = ["fahrgemeinschaft"];

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const invalidiere = () => { try { queryClient.invalidateQueries({ queryKey: FAHRG_QK }); } catch { /* hors React */ } };

// Bloc 25 — comparer deux Baustellen se fait TOUJOURS de la même façon.
// Hissé au module le 02.09.2026 (agents, défaut « déplacer une Fahrt sur une
// Baustelle déjà desservie neutralise la justification du deuxième
// véhicule ») : la règle vaut à la création ET au changement, donc son
// critère ne peut pas vivre dans une seule des deux fonctions.
const gleich = (x) => String(x || "").trim().toLowerCase();

/** 04.09.2026, constructeur R6 — LE VERROU DU MOIS CLOS, une seule fois pour
 *  le module. Modelé sur `korrekturKontext` (durchfuehrung/repository.js
 *  l.99-106) : une date inconnue ou un magasin illisible ne deviennent
 *  JAMAIS un refus — l'absence de donnée n'est pas une preuve de faute. */
/** 17.09.2026 (Gate Sweep ④) — LE VERROU SE DEMANDE AUSSI SANS REFUSER. Un
 *  contrôle d'actualité passe sur les Fahrten de plusieurs jours : il doit
 *  pouvoir SAUTER celles d'un mois clos, pas lever au premier venu. Même
 *  lecture, même indulgence devant l'inconnu (date illisible, magasin muet :
 *  « pas fermé »), deux usages. */
async function monatGeschlossen(datum, { hintergrund = false } = {}) {   // H3 (garde en ligne, l.57-58) : pour un écrivain de fond, « inconnu » vaut « fermé »
  const m = String(datum || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(m)) return false;
  try { if (await abschlussRepository.istGeschlossen(m)) return true; } catch { return hintergrund && "unlesbar"; }   // H3 · tour 2 : « unlesbar » (vrai) dit pourquoi
  return (frischGelesen(ABSCHLUSS_KEY) && !leseFehlerFuer(ABSCHLUSS_KEY)) ? false : hintergrund && "unlesbar";   // H3 · audit prod 06.11.2026 : `sGet` ne jette pas — un Monatsabschluss lu en échec (repli `{}`) n'est pas « ouvert » pour aktualitaetPruefen et stornoKaskade, qui écrivent sans personne devant ; les GESTES gardent « inconnu = ouvert » (la porte du serveur peut encore refuser). Même motif que H1.3 du hotfix.
}

export async function monatSperrePruefen(datum, was, { hintergrund = false } = {}) {   // H3 · tour 2 : la cascade de la Durchführung (fahrerAusgefallen / fahrerZurueck) écrit sans personne devant
  const m = String(datum || "").slice(0, 7);
  const geschlossen = await monatGeschlossen(datum, { hintergrund });
  if (geschlossen)
    throw Object.assign(zuFehler(geschlossen === "unlesbar" ? `Stand des Monatsabschlusses nicht lesbar — wie geschlossen behandelt (${m}): ${was} wird nicht ausgeführt.` : `Monat ${m} ist geschlossen — ${was} nicht mehr möglich. Erst den Monatsabschluss öffnen.`), { monatUnlesbar: geschlossen === "unlesbar" });   // H3 · tour 3 : la marque que l'annonce lit (kaskadeRefus.js)
}

/** Bloc 25 — combien de véhicules roulent DÉJÀ vers ce chantier ce jour-là
 *  (la Fahrt jugée exclue). Le compte se fait pour les deux portes. */
const schonUnterwegs = (fahrten, datum, baustelle, ausserId) =>
  fahrten.filter((x) => x.id !== ausserId && x.datum === datum
    && gleich(x.baustelle) === gleich(baustelle)).length;
/** PR-verw-c-10 : le parc pour juger un véhicule AU MOMENT d'écrire — la fiche relue dans state:fuhrpark quand elle y est (le Fuhrpark a pu la passer en Werkstatt depuis l'ouverture de l'écran), sinon la liste de l'écran (comportement d'avant). */ async function parcFrisch(fahrzeugId, liste) { if (!fahrzeugId || fahrzeugId === "privat") return liste; let fz; try { const S = await sGet("state:fuhrpark", null); fz = S && Array.isArray(S.fahrzeuge) ? S.fahrzeuge.find((x) => x && x.id === fahrzeugId) : null; } catch { fz = null; } if (!fz) return liste; return [...(Array.isArray(liste) ? liste.filter((x) => x && x.id !== fahrzeugId) : []), fz]; }
const MEHRFAHRZEUG_PFLICHT =
  "Für diese Baustelle fährt an dem Tag schon ein Fahrzeug — Grund für das weitere Fahrzeug ist Pflicht";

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

// ============================================================
//  10.09.2026 · VT10F-G4-001 — LA FRONTIÈRE NEGATIVE RIGHTS QUI MANQUAIT.
//
//  §5 du contrat : « chaque chemin d'écriture important a ≥ 1 mauvais
//  acteur, refusé À LA FRONTIÈRE REPOSITORY (pas seulement bouton caché) ».
//  Fuhrpark (`fuhrpark/repository.js#fuhrparkRechtFehler`) et Kraftstoff
//  (`kraftstoff/repository.js#entscheidungsRechtFehler`) posent déjà cette
//  garde ; ce module — géré à DEUX MAINS (Einsatzplanung + Fuhrpark, l.4) —
//  ne la posait nulle part : `schreibRechte` n'apparaissait que dans le
//  commentaire du §23 (« ① rôle (l'écran, darfSchreiben) »), jamais lu par
//  un magasin. MÊME MODÈLE, mot pour mot :
//    LE DOUTE NE REFUSE JAMAIS — un appel SANS rôle (écrans existants, bancs,
//    machine) passe comme avant, aucun appelant ne casse.
//    CE QUI EST REFUSÉ, C'EST UN RÔLE NOMMÉ à qui la maison a retiré le
//    domaine `fahrgemeinschaft`.
// ============================================================
function fahrgemeinschaftRechtFehler(rolle, schreibRechte) {
  if (rolle == null || String(rolle).trim() === "") return null;
  return darfSchreiben("fahrgemeinschaft", clean(rolle), schreibRechte) ? null
    : "Kein Schreibrecht „Fahrgemeinschaft“ — die Freigabe wurde entzogen";
} export const FG_REGISTER_RECHT_SCHALTER = "fahrgemeinschaft_register_recht"; function registerRechtPruefen(rolle, schreibRechte) { let an; try { an = schalterAn(FG_REGISTER_RECHT_SCHALTER); } catch { an = false; } const ak = verlaufAkteur() || {}; const rf = an ? fahrgemeinschaftRechtFehler(clean(rolle) || ak.drole || null, schreibRechte ?? schreibRechteAktuell()) : null; if (rf) throw new Error(rf); } function berlinMinute(x) { const t = berlinTeile(x); if (!t) return String(x || "").slice(0, 16).replace("T", " "); const z = (n) => String(n).padStart(2, "0"); return `${t.jahr}-${z(t.monat)}-${z(t.tag)} ${z(t.stunde)}:${z(t.minute)}`; }   // BA-05 · AB2-3 (VT2609) : le registre §23b (bestaetigen/ablehnen/statusSetzen) garde le droit, DERRIÈRE l'interrupteur AUS ; fiche docs/schalter/fahrgemeinschaft-register-recht.md

const _roh = {
  async liste() {
    const s = await sGet(FAHRG_KEY, {});
    return Array.isArray(s.fahrten) ? s.fahrten : [];
  },

  async anlegen(daten, akteur) {
    // VT10F-G4-001 — le droit AVANT le magasin.
    const rfAnlegen = fahrgemeinschaftRechtFehler(daten && daten.rolle, daten && daten.schreibRechte);
    if (rfAnlegen) throw new Error(rfAnlegen);
    const fehler = fahrtFehler(daten);
    if (fehler) throw new Error(fehler);
    fahrzeugPruefen(daten.fahrzeugId, daten.fahrzeuge); if (fgSchalter(FG_PLAETZE_DECKEL_SCHALTER)) { const deckel = plaetzeDeckelFehler(daten.plaetze, daten.fahrzeugId, daten.fahrzeuge); if (deckel) throw new Error(deckel); }   // K14.9b (FZ-09) : sous Schalter EIN seulement
    // n°151 : la regle 7 du module — « sans Fuehrerschein VALIDE, personne ne
    // conduit » — vivait dans l analyse et le controle d actualite, et AUCUN
    // des deux ne gardait la porte de la creation. Ici, TOUT chemin passe :
    // l ecran manuel comme la reprise d un Vorschlag.
    fuehrerscheinPruefen(daten.fahrerId, daten.fuehrerscheine, daten.datum);
    // 17.09.2026 (Gate Sweep ④) — le mois clos gèle aussi les CRÉATIONS.
    await monatSperrePruefen(daten.datum, "Fahrt anlegen");
    const alt = await _roh.liste();
    // Bloc 25 : « justification si plusieurs véhicules sont utilisés » —
    // un DEUXIÈME véhicule vers la même Baustelle le même jour exige un
    // Grund (l'objectif : pas de véhicules inutiles).
    const schonDa = schonUnterwegs(alt, daten.datum, daten.baustelle, null);
    if (schonDa > 0 && !String(daten.mehrfahrzeugGrund || "").trim())
      throw new Error(MEHRFAHRZEUG_PFLICHT); { const mitFg = [...alt, ...await fgDesTages(daten.datum)]; const belegt = belegungsFehler(alt, daten, { fahrzeuge: daten.fahrzeuge }) || fahrerSitztSchon(mitFg, daten, null); if (belegt) throw new Error(belegt); }   // PR-dispo-c-01/02 : une voiture, un conducteur, une Fahrt à la fois — sur la liste FRAÎCHE
    const f = { id: rid(), datum: daten.datum, baustelle: daten.baustelle,
      abfahrtOrt: daten.abfahrtOrt || "", abfahrtZeit: daten.abfahrtZeit || "",
      // Bloc 25 : la DESTINATION est un champ propre (défaut : la Baustelle).
      zielOrt: daten.zielOrt || daten.baustelle || "",
      fahrzeugId: daten.fahrzeugId || null, fahrerId: daten.fahrerId || null,
      fahrerName: daten.fahrerName || "", plaetze: plaetzeVorgabe(daten.plaetze, daten.fahrzeugId, daten.fahrzeuge), // 07-B-02
      mehrfahrzeugGrund: schonDa > 0 ? String(daten.mehrfahrzeugGrund).trim() : null,
      mitfahrer: [], ts: new Date().toISOString() };
    await sSet(FAHRG_KEY, { fahrten: [...alt, f] });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "fahrt_angelegt", akteur,
      ref: f.id, details: { datum: f.datum, ziel: f.zielOrt || f.baustelle, fahrer: f.fahrerName,
        mehrfahrzeugGrund: f.mehrfahrzeugGrund } });
    invalidiere(); await hfAngelegt(f, melde);   // n°188 D (constat n°2) : sous fahrgemeinschaft:handfahrten_glocken_1121 seulement (clé neuve AUS)
    return f;
  },

  async aendern(id, patch, akteur) {
    // VT10F-G4-001 — le droit AVANT le magasin.
    const rfAendern = fahrgemeinschaftRechtFehler(patch && patch.rolle, patch && patch.schreibRechte);
    if (rfAendern) throw new Error(rfAendern);
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fahrt nicht gefunden.");
    const neu = { ...f, ...patch, id: f.id, mitfahrer: f.mitfahrer };
    // 17.09.2026 (Gate Sweep ④) — on ne retouche pas une Fahrt d'un mois payé.
    // BUGS-947 : L ANCIENNE ET LA NOUVELLE DATE. La garde ne lisait que
    // `f.datum` : un patch portant `datum` faisait donc ENTRER une Fahrt dans
    // un mois deja ferme — le mois clos n etait protege que contre les
    // retouches de ce qu il contenait deja, pas contre ce qu on y poussait.
    // Une garde de mois cloture se pose sur les deux bouts du deplacement.
    await monatSperrePruefen(f.datum, "Fahrt ändern");
    if (patch && patch.datum && patch.datum !== f.datum)
      await monatSperrePruefen(patch.datum, "Fahrt in diesen Monat verschieben");
    // Le rôle/droit est un PARAMÈTRE du contrôle, pas une donnée de la Fahrt —
    // exactement comme `fahrzeuge`/`fuehrerscheine` juste en dessous.
    delete neu.rolle; delete neu.erwartet; if (patch && patch.erwartet && typeof patch.erwartet === "object" && Object.keys(patch.erwartet).some((k) => String(f[k] ?? "") !== String(patch.erwartet[k] ?? ""))) throw new Error(KOLLISION_MELDUNG);   // PR-dispo-c-03 : un champ touché que l'autre a changé depuis l'ouverture → refus, rien n'est écrit
    delete neu.schreibRechte;
    // VT10F-G4-003 (10.09.2026) — poser un NOUVEAU fahrerId non-nul efface
    // toute ancienne trace de défaillance : même geste que `fahrerZurueck`
    // (l. plus bas), mais déclenché ici par le changement de `fahrerId`
    // lui-même — pas seulement par le retour du MÊME conducteur. Sans quoi
    // une Fahrt réassignée à un Ersatz pouvait porter à la fois un `fahrerId`
    // valide ET `fahrerFehlt:true` — état contradictoire (§4, T5). Un simple
    // retrait (`fahrerId` posé à null) ne déclenche rien : ce n'est pas une
    // réassignation.
    if (patch && "fahrerId" in patch && patch.fahrerId != null) {
      neu.fahrerFehlt = false;
      neu.fahrerFehltGrund = null;
      neu.fahrerFehltSeit = null;
      neu.fahrerAusgefallenId = null;
    }
    const fehler = fahrtFehler(neu);
    if (fehler) throw new Error(fehler);
    // Changer le véhicule d'une Fahrt existante passe par le même contrôle :
    // sinon la règle ne tiendrait qu'à la création, et une modification
    // suffirait à y mettre la voiture qui est au garage.
    if (patch && "fahrzeugId" in patch) fahrzeugPruefen(neu.fahrzeugId, patch.fahrzeuge); if (patch && "fahrzeugId" in patch) plaetzeNachFahrzeug(f, neu, patch); plaetzeVonHand(neu, patch); // n°11 ; AUDIT 07-B-02 (fin de fichier)
    // « Le changement de conducteur (TEST 78) contourne la porte du permis »
    // — 02.09.2026, agents. La phrase juste au-dessus vaut MOT POUR MOT pour
    // le CONDUCTEUR : Wortlaut 170 / décision Q16 du 26.08 — personne ne
    // conduit sans permis au dossier. `anlegen` appelait
    // `fuehrerscheinPruefen` (l.51), `aendern` non, et le geste du TEST 78
    // (changement de véhicule ET de conducteur en cours de semaine) passe
    // précisément par ici. Le DATUM compte autant que le nom : un permis
    // valable le 07.09 peut être périmé quand on déplace la Fahrt plus loin
    // (§ `fahrbereitAm` : la seule date qui compte est celle où la voiture
    // roule).
    if (patch && ("fahrerId" in patch || "fahrerName" in patch || "datum" in patch))
      fuehrerscheinPruefen(neu.fahrerId, patch.fuehrerscheine, neu.datum);
    // « Déplacer une Fahrt sur une Baustelle déjà desservie neutralise la
    // justification du deuxième véhicule (Bloc 25) » — 02.09.2026, agents.
    // Même raison que le véhicule : une règle posée à la seule création se
    // contourne par une modification. Changer la destination ou le jour, c'est
    // se poser la question du deuxième véhicule pour la PREMIÈRE fois.
    if (patch && ["fahrzeugId", "fahrerId", "datum", "abfahrtZeit"].some((k) => k in patch && patch[k] !== f[k])) { const mitFg = [...alt, ...await fgDesTages(neu.datum)]; const belegt = belegungsFehler(alt, neu, { ausserId: id, fahrzeuge: patch.fahrzeuge }) || fahrerSitztSchon(mitFg, neu, id); if (belegt) throw new Error(belegt); } if (patch && ("fahrerId" in patch || "fahrerName" in patch)) neu.mitfahrer = (neu.mitfahrer || []).filter((m) => !((neu.fahrerId && m.maId === neu.fahrerId) || (clean(neu.fahrerName) && gleicherName(m.name, neu.fahrerName))));   /* AUDIT2-1113 A2-gestes-05 : le nouveau Fahrer quitte la banquette, et ne roule pas ailleurs (Fahrt ou FG) */ if (patch && ("baustelle" in patch || "datum" in patch)) {   // PR-dispo-c-01/02 : « Fahrt bearbeiten » aussi (une voiture, un conducteur)
      const schonDa = schonUnterwegs(alt, neu.datum, neu.baustelle, id);
      if (schonDa > 0 && !String(neu.mehrfahrzeugGrund || "").trim())
        throw new Error(MEHRFAHRZEUG_PFLICHT);
      // Le motif n'appartient qu'à la situation qui l'exige : la Fahrt qui
      // redevient seule sur son chantier ne garde pas une justification vide.
      neu.mehrfahrzeugGrund = schonDa > 0 ? String(neu.mehrfahrzeugGrund).trim() : null;
    }
    delete neu.fahrzeuge;
    // La table des permis est un PARAMÈTRE du contrôle, pas une donnée de la
    // Fahrt — exactement comme la flotte juste au-dessus.
    delete neu.fuehrerscheine;
    await sSet(FAHRG_KEY, { fahrten: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "fahrt_geaendert", akteur,
      ref: id, details: { felder: Object.keys(patch || {}), datum: neu.datum, ziel: neu.zielOrt || neu.baustelle } });
    invalidiere(); await hfGeaendert(f, neu, alt.map((x) => (x.id === id ? neu : x)), melde, zieheZurueck);   // n°188 D (constat n°3)
    return neu;
  },

  async loeschen(id, akteur, grund, { rolle = null, schreibRechte = null } = {}) {
    // VT10F-G4-001 — le droit AVANT le magasin.
    const rfLoeschen = fahrgemeinschaftRechtFehler(rolle, schreibRechte);
    if (rfLoeschen) throw new Error(rfLoeschen);
    // 17.09.2026 (Gate Sweep ⑤) — « Un refus exige son motif » (09.08) vaut
    // pour un retrait : la corbeille garde `geloeschtGrund`, encore faut-il
    // qu'il y en ait un. L'écran le demande déjà (FahrgemeinschaftBereich).
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) return false;
    // 17.09.2026 (Gate Sweep ④) — une Fahrt d'un mois clos ne se retire plus :
    // `wiederherstellen` le disait déjà de l'autre côté du geste.
    await monatSperrePruefen(f.datum, "Fahrt löschen");
    // ============================================================
    //  04.09.2026, constructeur B — LA CORBEILLE DE LA FAHRT (liste B).
    //
    //  RÈGLE DU 04.09 (Proprietaire) : « une suppression = corbeille
    //  (geloescht:true / deletedAt) + Papierkorb + wiederherstellen, jamais
    //  un filter sec sur une pièce qui porte de l'argent ou une preuve ».
    //  Une Fahrt EST une preuve : elle nomme un conducteur, des passagers,
    //  un véhicule et un jour — c'est elle qui justifie l'économie comptée
    //  par la Statistik et qui dit qui était dans quelle voiture le jour
    //  d'un accident. Elle partait dans un `filter` sec.
    //
    //  Modèle : `dateien/repository.js` (FOTOS_PAPIERKORB_KEY) — la pièce
    //  garde son contenu, plus `geloescht`, `deletedAt`, l'auteur et le motif.
    // ============================================================
    try {
      const korb = await sGet(FAHRG_PAPIERKORB_KEY, []);
      await sSet(FAHRG_PAPIERKORB_KEY, [
        ...(Array.isArray(korb) ? korb.filter((x) => x && x.id !== id) : []),
        { ...f, geloescht: true, deletedAt: new Date().toISOString(),
          geloeschtVon: akteur || null, geloeschtGrund: grund || null },
      ]);
    } catch (e) { console.warn("[fahrgemeinschaft] Papierkorb", e); }
    await sSet(FAHRG_KEY, { fahrten: alt.filter((x) => x.id !== id) });
    // « La suppression est la seule action du module dont la trace n'ancre
    // aucune Fahrt (`ref` absent) » — 02.09.2026, agents. `ref` est l'ancre
    // métier du Verlauf (lib/verlauf.js) : ses quatre sœurs du même fichier la
    // portent, et sans elle le fil fahrt_angelegt → eingestiegen →
    // ausgestiegen → fahrt_geloescht ne se recolle sur aucun identifiant.
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "fahrt_geloescht", akteur,
      ref: id, grund: grund || null,
      details: { datum: f.datum, ziel: f.baustelle, mitfahrer: (f.mitfahrer || []).length } });
    invalidiere(); await hfGeloescht(f, clean(grund), alt.filter((x) => x.id !== id), melde, zieheZurueck);   // n°188 D (constat n°4)
    return true;
  },

  /** Monter dans une voiture — refusé quand elle est pleine : une place
   *  promise qui n'existe pas laisse un homme au bord de la route. */
  async einsteigen(id, { maId, name, rolle = null, schreibRechte = null } = {}, akteur) {
    // VT10F-G4-001 — le droit AVANT le magasin.
    const rfEinsteigen = fahrgemeinschaftRechtFehler(rolle, schreibRechte);
    if (rfEinsteigen) throw new Error(rfEinsteigen); werPruefen(maId, name);   // 11.11.2026 : personne choisi = personne ne monte (fgTueren1111.js ①)
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fahrt nicht gefunden.");
    // « déjà assis » se juge AVANT « complet » : remonter dans sa propre
    // voiture n'est pas un problème de place, c'est un doublon.
    // n°321 : « est-il déjà assis ? » est une question d'identité. Répondre
    // « non » à l'octet près, c'est l'asseoir deux fois et manger une place.
    const schon = (f.mitfahrer || []).some((m) => (maId && m.maId === maId) || (name && gleicherName(m.name, name)));
    if (schon) throw new Error("Sitzt schon in diesem Auto."); einsteigenPruefen([...alt, ...fgAlsFahrten(((await sGet(FAHRGN_KEY, {})) || {}).fahrgemeinschaften, f.datum).filter((x) => !((x.fahrerId && x.fahrerId === f.fahrerId) || (clean(x.fahrerName) && gleicherName(x.fahrerName, f.fahrerName))))], f, { maId, name }); // 27.10.2026 · audit FG n°10 ; BA-05 · G-01 : la FG confirmée du jour compte aussi (sauf celle du MÊME conducteur : c'est la même voiture)
    // 17.09.2026 (Gate Sweep ④) — monter dans une voiture d'un mois clos
    // changerait le partage des frais d'un mois déjà payé.
    await monatSperrePruefen(f.datum, "Einsteigen");
    if (freiePlaetze(f) < 1) throw new Error("Kein freier Platz — Auto ist voll.");
    const neu = { ...f, mitfahrer: [...(f.mitfahrer || []), { maId: maId || null, name: name || "" }] };
    await sSet(FAHRG_KEY, { fahrten: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "eingestiegen", akteur,
      ref: id, details: { wer: name || maId, ziel: f.baustelle, datum: f.datum } }); if (fgSchalter(FG_HANDFAHRTEN_MA_SCHALTER)) await handwegGlocke(neu, [{ maId: maId || null, name: name || "" }], "ein");   // 07-B-01 (FZ-09) : sous Schalter EIN seulement
    invalidiere();
    return neu;
  },

  async aussteigen(id, maIdOderName, akteur, { rolle = null, schreibRechte = null } = {}) {
    // VT10F-G4-001 — le droit AVANT le magasin.
    const rfAussteigen = fahrgemeinschaftRechtFehler(rolle, schreibRechte);
    if (rfAussteigen) throw new Error(rfAussteigen);
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fahrt nicht gefunden.");
    // n°321 : et « descendre » est la même question. Un nom qui diverge d'une
    // espace laissait le passager dans la voiture après son propre geste.
    const bleiben = (f.mitfahrer || []).filter((m) =>
      m.maId !== maIdOderName && !gleicherName(m.name, maIdOderName));
    // « Faire descendre quelqu'un qui n'est pas à bord réussit — et le Verlauf
    // enregistre une descente qui n'a pas eu lieu » — 02.09.2026, agents.
    // La MONTÉE refuse le doublon et le DIT (l. « Sitzt schon in diesem
    // Auto. ») ; la descente n'avait pas de symétrique : elle réécrivait
    // l'état pour rien et posait une ligne « ausgestiegen » au nom d'un homme
    // qui n'était jamais monté — et deux lignes pour un double clic. Le §1 veut
    // un journal qui dit ce qui S'EST PASSÉ, pas ce qu'on a cliqué : pas de
    // fait, pas d'écriture, pas de trace.
    if (bleiben.length === (f.mitfahrer || []).length)
      throw new Error("Sitzt nicht in diesem Auto.");
    await monatSperrePruefen(f.datum, "Aussteigen");
    const neu = { ...f, mitfahrer: bleiben };
    await sSet(FAHRG_KEY, { fahrten: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "ausgestiegen", akteur,
      ref: id, details: { wer: maIdOderName, ziel: f.baustelle, datum: f.datum } }); if (fgSchalter(FG_HANDFAHRTEN_MA_SCHALTER)) await handwegGlocke(neu, (f.mitfahrer || []).filter((m) => !bleiben.includes(m)), "aus");   // 07-B-01 (FZ-09) : sous Schalter EIN seulement
    invalidiere();
    return neu;
  },

  /** La corbeille — lecture pure, le plus récent d'abord. */
  async papierkorb() {
    const korb = await sGet(FAHRG_PAPIERKORB_KEY, []);
    return (Array.isArray(korb) ? korb.filter((x) => x && x.art !== "vorschlag") : [])   // les Vorschläge retirés : vorschlagKorb1224.js
      .slice().sort((a, b) => String(b.deletedAt || "").localeCompare(String(a.deletedAt || "")));
  },

  /** 04.09.2026, constructeur B — LE RETOUR DE LA FAHRT SUPPRIMÉE.
   *
   *  La Fahrt revient TELLE QU'ELLE ÉTAIT — conducteur, passagers, véhicule
   *  et jour compris : c'est une pièce, pas un brouillon. Les marques de la
   *  corbeille (`geloescht`, `deletedAt`, l'auteur, le motif) restent DANS
   *  la corbeille et ne remontent pas sur la Fahrt.
   *
   *  Un jour dont le mois est CLOS ne se ressuscite pas en silence : la
   *  Statistik a compté ce mois-là sans cette Fahrt, la remettre changerait
   *  l'économie d'un mois payé. */
  async wiederherstellen(id, akteur, grund, { rolle = null, schreibRechte = null } = {}) {
    // VT10F-G4-001 — le droit AVANT le magasin.
    const rfWieder = fahrgemeinschaftRechtFehler(rolle, schreibRechte);
    if (rfWieder) throw new Error(rfWieder);
    // 17.09.2026 (Gate Sweep ⑤) — ressusciter une Fahrt d'un mois compté est
    // un acte : il se motive, comme le retrait qui l'a mise là.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const korb = await sGet(FAHRG_PAPIERKORB_KEY, []);
    const weg = (Array.isArray(korb) ? korb : []).find((x) => x && x.id === id && x.art !== "vorschlag");
    if (!weg) throw new Error("Diese Fahrt ist nicht im Papierkorb.");
    const alt = await _roh.liste();
    if (alt.some((x) => x.id === id)) throw new Error("Diese Fahrt existiert schon wieder.");
    await monatSperrePruefen(weg.datum, "Fahrt wiederherstellen");
    const { geloescht, deletedAt, geloeschtVon, geloeschtGrund, ...rein } = weg;
    void geloescht; void deletedAt; void geloeschtVon; void geloeschtGrund;
    const f = { ...rein,
      wiederhergestelltVon: akteur || null, wiederhergestelltGrund: clean(grund) || null,
      wiederhergestelltTs: new Date().toISOString() };
    await sSet(FAHRG_KEY, { fahrten: [...alt, f] });
    await sSet(FAHRG_PAPIERKORB_KEY, (Array.isArray(korb) ? korb : []).filter((x) => x && x.id !== id));
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "fahrt_wiederhergestellt",
      akteur, ref: id, grund: clean(grund) || null,
      vorher: "gelöscht", nachher: "aktiv",
      details: { datum: f.datum, ziel: f.zielOrt || f.baustelle, fahrer: f.fahrerName,
        mitfahrer: (f.mitfahrer || []).length,
        geloeschtVon: weg.geloeschtVon || null, geloeschtAm: weg.deletedAt || null } });
    invalidiere(); await hfWieder(f, melde);   // n°188 D (constat n°4)
    return f;
  },

  // ------------------------------------------------------------
  //  05.09.2026, scénario S33 — LA MÊME RÈGLE SUR L'AUTRE MAGASIN.
  //  Le module tient DEUX registres : les Fahrten saisies (ici, FAHRG_KEY —
  //  c'est ce que montre l'écran « Fahrgemeinschaft ») et les FG traitées du
  //  §23b (FAHRGN_KEY). Une cascade qui n'en connaîtrait qu'un laisserait
  //  l'écran principal désigner un conducteur qui n'existe plus. La règle est
  //  identique : le trajet reste, les passagers restent, le conducteur manque
  //  et SE DIT. La cloche, elle, appartient au registre §23b — une seule pour
  //  le domaine (« 5 cloches, aucun doublon »).
  // ------------------------------------------------------------
  async mitarbeiterEntfernt(maId, akteur = null) {
    if (!maId) return { fahrten: 0, alsFahrer: 0, alsMitfahrer: 0 };
    const alt = await _roh.liste(); const h3Nein = h3ListeSicher(FAHRG_KEY); if (h3Nein) return h3Nein;   // H3 · tour 4 : la liste elle-même (monateZu.js, fin)
    const erIst = (m) => !!(m && m.maId && m.maId === maId); const heute = berlinTag(new Date()), offen = (f) => !!f && !(f.datum && f.datum < heute);   // Z5 23.12 : un trajet déjà fait est un fait ; un départ ne dit pas après coup « Fahrer fehlt »
    const zu = await h3MonateZu(alt.filter((f) => offen(f) && (f.fahrerId === maId || (f.mitfahrer || []).some(erIst))).map(monatVonFahrt)); const betroffen = alt.filter((f) => offen(f) && !zu.has(monatVonFahrt(f))   // H3 · tour 3 : un mois clos (ou passé et illisible) reste de l'histoire (monateZu.js)
      && (f.fahrerId === maId || (f.mitfahrer || []).some(erIst)));
    if (!betroffen.length) return { fahrten: 0, alsFahrer: 0, alsMitfahrer: 0 };
    const jetzt = new Date().toISOString();
    let alsFahrer = 0, alsMitfahrer = 0;
    const neuListe = alt.map((f) => {
      if (!betroffen.includes(f)) return f;
      const neu = { ...f };
      if (f.fahrerId === maId) {
        alsFahrer += 1;
        // Le nom reste — qui conduisait est un fait ; le lien part.
        neu.fahrerId = null;
        neu.fahrerFehlt = true;
        neu.fahrerFehltSeit = jetzt;
        neu.fahrerFehltGrund = "Mitarbeiter entfernt";
      }
      if ((f.mitfahrer || []).some(erIst)) {
        alsMitfahrer += 1;
        neu.mitfahrer = (f.mitfahrer || []).map((m) => (erIst(m)
          ? { ...m, maId: null, weg: true, wegGrund: "Mitarbeiter entfernt", wegAm: jetzt } : m));
      }
      return neu;
    });
    await sSet(FAHRG_KEY, { fahrten: neuListe });
    for (const f of betroffen)
      await logEreignis({ domaene: "fahrgemeinschaft",
        aktion: f.fahrerId === maId ? "fahrer_entfallen" : "mitfahrer_entfallen",
        akteur, ref: f.id, grund: "Mitarbeiter entfernt",
        vorher: f.fahrerId === maId ? (f.fahrerName || maId)
          : ((f.mitfahrer || []).filter(erIst).map((m) => m.name).join(", ") || maId),
        nachher: f.fahrerId === maId ? "Fahrer fehlt" : null,
        details: { mitarbeiterId: maId, datum: f.datum || null, baustelle: f.baustelle || null,
          mitfahrer: (f.mitfahrer || []).length } });
    invalidiere();
    return { fahrten: betroffen.length, alsFahrer, alsMitfahrer };
  },

  // ------------------------------------------------------------
  //  05.09.2026 · S63 — LE CONDUCTEUR N'EST PAS PARTI DE LA MAISON :
  //  IL N'EST PAS VENU CE JOUR-LÀ.
  //
  //  `mitarbeiterEntfernt` (juste au-dessus) répondait à UN fait — l'homme
  //  quitte l'entreprise. La Durchführung en produit un second, tous les
  //  matins : « constaté nicht durchgeführt le 15.09 ». Pour les deux
  //  passagers qui l'attendent au départ, la conséquence est la MÊME, et une
  //  seule des deux portes existait.
  //
  //  DEUX DIFFÉRENCES, et elles comptent : (a) le fait est daté — seuls les
  //  trajets DE CE JOUR perdent leur conducteur, pas les cinquante autres ;
  //  (b) le fait se DÉMENT — un constat retiré rend le conducteur, ce que
  //  la suppression d'un salarié ne fait jamais. D'où la porte inverse
  //  `fahrerZurueck`, et le motif rangé (`fahrerFehltGrund`) qui dit
  //  laquelle des deux causes a frappé.
  //
  //  Le NOM du conducteur reste, comme chez sa voisine : savoir qui devait
  //  conduire est un fait. C'est le LIEN qui se coupe.
  // ------------------------------------------------------------
  async fahrerAusgefallen(maId, datum, { grund, akteur, rolle = null, schreibRechte = null, hintergrund = false } = {}) {
    // VT10F-G4-001 — le droit AVANT le magasin.
    const rfAusgefallen = fahrgemeinschaftRechtFehler(rolle, schreibRechte);
    if (rfAusgefallen) throw new Error(rfAusgefallen);
    const tag = String(datum || "").slice(0, 10);
    if (!maId || !tag) return { fahrten: 0 };
    await monatSperrePruefen(tag, "Fahrerausfall melden", { hintergrund });
    const alt = await _roh.liste();
    const betroffen = alt.filter((f) => f && f.fahrerId === maId
      && String(f.datum || "").slice(0, 10) === tag && !f.fahrerFehlt);
    if (!betroffen.length) return { fahrten: 0 };
    const jetzt = new Date().toISOString();
    const motiv = clean(grund) || "Schicht nicht durchgeführt";
    await sSet(FAHRG_KEY, { fahrten: alt.map((f) => (betroffen.includes(f)
      ? { ...f, fahrerId: null, fahrerAusgefallenId: maId,
        fahrerFehlt: true, fahrerFehltSeit: jetzt, fahrerFehltGrund: motiv }
      : f)) });
    for (const f of betroffen)
      await logEreignis({ domaene: "fahrgemeinschaft", aktion: "fahrer_entfallen",
        akteur: akteur || null, ref: f.id, grund: motiv,
        vorher: f.fahrerName || maId, nachher: "Fahrer fehlt",
        details: { mitarbeiterId: maId, datum: f.datum || null,
          baustelle: f.baustelle || null, mitfahrer: (f.mitfahrer || []).length } });
    invalidiere(); await hfFahrerFehlt(maId, tag, betroffen, melde);   // n°188 D (constat n°1) : la Handfahrt seule n'avait pas de « Fahrer fehlt »
    return { fahrten: betroffen.length };
  },

  /** L'inverse exact — le constat est démenti, le conducteur reprend sa
   *  place. On ne rend QUE ce que cette porte-ci a retiré (`fahrerAusgefallenId`) :
   *  un conducteur retiré parce qu'il a quitté la maison ne revient pas
   *  parce qu'une Schicht a été rectifiée. */
  async fahrerZurueck(maId, datum, { akteur, rolle = null, schreibRechte = null, hintergrund = false } = {}) {
    // VT10F-G4-001 — le droit AVANT le magasin.
    const rfZurueck = fahrgemeinschaftRechtFehler(rolle, schreibRechte);
    if (rfZurueck) throw new Error(rfZurueck);
    const tag = String(datum || "").slice(0, 10);
    if (!maId || !tag) return { fahrten: 0 };
    await monatSperrePruefen(tag, "Fahrer zurückmelden", { hintergrund });
    const alt = await _roh.liste();
    const betroffen = alt.filter((f) => f && f.fahrerFehlt
      && f.fahrerAusgefallenId === maId
      && String(f.datum || "").slice(0, 10) === tag);
    if (!betroffen.length) return { fahrten: 0 };
    await sSet(FAHRG_KEY, { fahrten: alt.map((f) => {
      if (!betroffen.includes(f)) return f;
      const neu = { ...f, fahrerId: maId, fahrerFehlt: false };
      delete neu.fahrerAusgefallenId; delete neu.fahrerFehltSeit;
      delete neu.fahrerFehltGrund;
      return neu;
    }) });
    for (const f of betroffen)
      await logEreignis({ domaene: "fahrgemeinschaft", aktion: "fahrer_zurueck",
        akteur: akteur || null, ref: f.id, grund: "Befund zurückgenommen",
        vorher: "Fahrer fehlt", nachher: f.fahrerName || maId,
        details: { mitarbeiterId: maId, datum: f.datum || null,
          baustelle: f.baustelle || null } });
    invalidiere(); await hfFahrerZurueck(maId, tag, zieheZurueck);   // n°188 D (constat n°1) : le constat démenti retire la cloche
    return { fahrten: betroffen.length };
  },
};

export const fahrgemeinschaftRepository = seriellesRepository(FAHRG_KEY, _roh,
  { nurLesen: ["liste", "papierkorb"],
  // 17.09.2026 — domaine `fahrgemeinschaft`. `mitarbeiterEntfernt` reste
  // dehors : c'est la cascade de l'Austritt (verwaltung/repository.js).
  wache: torWache("fahrgemeinschaft", {
    ohneWache: ["mitarbeiterEntfernt"],
  }),
});

// ============================================================
//  Seed DÉMO (n°92 : la démo respecte TOUTES les fonctionnalités) —
//  deux Fahrten du jour : conducteur, places, Mitfahrer, départ/Ziel
//  (Bloc 25). Sans ça, le menu Fahrgemeinschaft était VIDE au banc.
// ============================================================
export async function seedeDemoFahrgemeinschaft(jetztD = new Date()) {
  const iso = (t) => berlinTag(new Date(jetztD.getTime() + t * 86400000));
  await sSet(FAHRG_KEY, { fahrten: [
    { id: "fg-speyer", datum: iso(0), baustelle: "Speyer Bf",
      abfahrtOrt: "Lager Groß-Gerau", abfahrtZeit: "05:45", zielOrt: "Speyer Bf, Bahnhofstr. 1",
      fahrzeugId: null, fahrerId: "enno-sandmark", fahrerName: "Enno Sandmark",
      plaetze: 3, mehrfahrzeugGrund: null,
      mitfahrer: [{ maId: "sverre-morgental", name: "Sverre Morgental" }],
      ts: new Date(jetztD).toISOString() },
    { id: "fg-karlsruhe", datum: iso(1), baustelle: "Karlsruhe Gbf",
      abfahrtOrt: "Lager Groß-Gerau", abfahrtZeit: "06:10", zielOrt: "Karlsruhe Gbf, Rheinhafenstr. 9",
      fahrzeugId: null, fahrerId: "arvid-brachfeld", fahrerName: "Arvid Brachfeld",
      plaetze: 8, mehrfahrzeugGrund: null,
      mitfahrer: [{ maId: "linus-tannreich", name: "Linus Tannreich" }, { maId: "joris-fernbach", name: "Joris Fernbach" }],
      ts: new Date(jetztD).toISOString() },
  ] });
  invalidiere();
}


// ════════════════════════════════════════════════════════════
//  KONZEPT 07.08 (§23) — LES QUATRE CLÉS SŒURS.
//
//  state:fahrgemeinschaft_vorschlaege — résultats calculés, NON validés
//  state:fahrgemeinschaften           — propositions validées ou traitées
//  state:fahrgemeinschaft_regeln      — les seuils réglables (§23)
//  state:fahrgemeinschaft_probleme    — les problèmes à décision humaine
//
//  Règle 2 : une proposition automatique n'est JAMAIS une validation.
//  Le cycle : Vorschlag → Prüfung → Bestätigt / Abgelehnt (motif Pflicht)
//  → Mitarbeiter informiert → Verlauf (§11). Chaque écriture : ① rôle
//  (l'écran, darfSchreiben) → ② garde → ③ conflits → ④ écrire →
//  ⑤ Verlauf → ⑥ invalider Einsatzplanung/Fuhrpark/Kraftstoff →
//  ⑦ notifier LES SEULS CONCERNÉS (§21-22).
// ════════════════════════════════════════════════════════════
import { passeAn, passeGlocke, passeSammler } from "./vorschlagPasse1224.js"; import { notificationsRepository } from "../notifications/repository.js"; import { hfAngelegt, hfGeaendert, hfGeloescht, hfWieder, hfFahrerFehlt, hfFahrerZurueck } from "./handfahrtGlocken1121.js";   // n°188 D
// Lot G du 455 : la cle, les lecteurs et le retrait des cloches vivent dans le
// module PUR ; l emetteur et le retrait composent leurs ids avec les memes
// fonctions (n°266).
import { slugig, fgAbgelehntGlockenId, fgAbgelehntGlockenIds, fgProblemGlockenId,
  fgFahrzeugGlockenId, fgMeldungGlockenId, fgProblemGlockenIds, fgFahrerFehltGlockenId, fgStornoGlockenId, fgVorschlagGlockenIds, fgVorschlagNochOffen } from "./glocken.js"; import { mitfahrerZurueckId } from "../notifications/mitfahrerZurueck.js"; import { fgRetraitsNachWechsel, fgEntferntMerken, fgEmpfangWeg } from "./retraits1121.js"; export const FG_VORSCHLAG_GLOCKE_WEG_SCHALTER = "fahrgemeinschaft:vorschlag_glocke_weg_1121"; function vorschlagGlockeWeg() { try { return schalterAn(FG_VORSCHLAG_GLOCKE_WEG_SCHALTER) === true; } catch { return false; } }   // NUIT 21.11 (n°188) : Schalter neuf, Standard AUS (= hier) ; fiche docs/schalter/fahrgemeinschaft-vorschlag-glocke-weg-1121.md
import { fgFehler, fgRegelnMitStandard, fgAktualitaet, fgWirksam, stornoBetroffeneFgs, gleichePerson, fgDurchfuehrungFehler, berlinUhr } from "./logic.js"; import { tagDe, werPruefen, ohnePrivatadressen, simulationPruefen, entscheidungsRejeu, fgIstDabei, FG_NICHT_DABEI } from "./fgTueren1111.js";   // audit du domaine 11.11.2026

// ------------------------------------------------------------
//  BUGS-947 · 16.10.2026 — LE JOUR D UN EINSATZ EST CELUI DE BERLIN.
//
//  `lib/dates.js#isoDay` lit `getFullYear`/`getMonth`/`getDate`, donc
//  l horloge DU POSTE. Un jour du plan est stocke a minuit UTC : a l ouest de
//  Greenwich il se relit comme la VEILLE. Mesure, sous
//  TZ=America/Los_Angeles : `isoDay(dayDate("2026-08-10T00:00:00.000Z", 0))`
//  rend « 2026-08-09 », donc AUCUN Einsatz du lundi ne correspondait plus au
//  jour demande — `planVorschlaege` rendait zero suggestion, et trois clauses
//  de `erkennung.test.js` (plus une de n°477) tombaient sur la base intacte.
//
//  La racine vit dans `lib/dates.js`, hors du perimetre de ce lot : elle est
//  routee a la coordination (un seul mot y suffit — `isoDay` doit rendre
//  `berlinTag(d)`, que le meme fichier exporte deja). En attendant, CE module
//  nomme son fuseau : etalon n°252, l entreprise decide, pas le navigateur.
// ------------------------------------------------------------

export const FAHRG_VORSCHLAG_KEY = "state:fahrgemeinschaft_vorschlaege";
export const FAHRGN_KEY = "state:fahrgemeinschaften";
export const FAHRG_REGELN_KEY = "state:fahrgemeinschaft_regeln";
export const FAHRG_PROBLEM_KEY = "state:fahrgemeinschaft_probleme"; export const FG_PROBLEM_TYPEN = Object.freeze(["sonstiges", "adresse_pruefen", "passagier_offen", "fahrer_ausgefallen", "fahrzeug_problem"]);   // 05.11.2026 · G6-013 (E9) : die geschlossene Liste der Problem-Arten — alle Schreiber (logic.js#fgAktualitaet, FgVorschlaege, Storno, Passagier, App.jsx « Problem melden ») ; ein CHECK auf fahrgemeinschaft_probleme.typ liest dieselbe Liste

/** Notification best-effort — un échec de cloche ne fait jamais échouer
 *  l'acte métier. */
async function melde(n) {
  try { imHintergrund(() => unterwegsMerken(n && n.id, notificationsRepository.sende(n)), "[fahrgemeinschaft] notification"); }   // NUIT 21.11 · règle du train n°1 : la cloche part en tâche de fond (file ordonnée, voir imHintergrund) — une cloche muette figeait le geste ET la file du module
  catch (e) { console.warn("[fahrgemeinschaft] notification", e); }
} /* FZ-09 (T41, C6b) : deux Schalter read_from, Standard AUS (= hier), lus dans un try → AUS — fahrgemeinschaft:handfahrten_ma (cloche du Handweg « Fahrten » 07-B-01 ; carte du MA dans App.jsx), fahrgemeinschaft:plaetze_deckel (K14.9b) ; fiches docs/schalter/fahrgemeinschaft-handfahrten-ma.md et fahrgemeinschaft-plaetze-deckel.md */ export const FG_HANDFAHRTEN_MA_SCHALTER = "fahrgemeinschaft:handfahrten_ma"; export const FG_PLAETZE_DECKEL_SCHALTER = "fahrgemeinschaft:plaetze_deckel"; function fgSchalter(k) { try { return schalterAn(k); } catch { return false; } } async function handwegGlocke(f, wer, art) { const ein = art === "ein"; const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);   /* une cloche PAR geste : « ein, aus, ein » sonne deux fois (K3-PRÜFER-H) */ const text = `${f.zielOrt || f.baustelle} am ${tagDe(f.datum)}` + (f.abfahrtZeit ? ` · Abfahrt ${f.abfahrtZeit}` : "") + (f.abfahrtOrt ? ` · Treffpunkt: ${f.abfahrtOrt}` : ""); for (const m of wer || []) { if (m && m.maId) await melde({ id: `fahrt-${art}:${f.id}:${m.maId}:${stamp}`, an: "ma:" + m.maId, typ: "fahrgemeinschaft_geaendert", prioritaet: "wichtig", titel: ein ? "Fahrt: du fährst mit" : "Fahrt: du fährst nicht mehr mit", ziel: { view: "plan" }, text: `${text} · Fahrer: ${f.fahrerName || "—"}` }); if (f.fahrerId && f.fahrerId !== (m && m.maId)) await melde({ id: `fahrt-${art}:${f.id}:${f.fahrerId}:${(m && (m.maId || m.name)) || "?"}:${stamp}`, an: "ma:" + f.fahrerId, typ: "fahrgemeinschaft_geaendert", prioritaet: "wichtig", titel: ein ? "Fahrt: neuer Mitfahrer" : "Fahrt: Mitfahrer ausgestiegen", ziel: { view: "plan" }, text: `${text} · ${(m && m.name) || "—"}` }); } }

/** §11.1 — l'émetteur retire sa cloche quand le fait est réglé. Best-effort
 *  comme `melde` : un échec de cloche ne fait jamais échouer l'acte métier, et
 *  retirer un id absent ne fait rien. */
async function zieheZurueck(ids) {
  const liste = (ids || []).filter(Boolean);
  if (!liste.length) return;
  try { imHintergrund(() => nachUnterwegs(liste).then(() => notificationsRepository.zurueckziehenAlle(liste)), "[fahrgemeinschaft] notification zurückziehen"); }   // NUIT 21.11 · idem : le retrait part en tâche de fond, à sa place dans la file
  catch (e) { console.warn("[fahrgemeinschaft] notification zurückziehen", e); }
} /* NUIT 21.11 (n°85) — LA FILE DES CLOCHES DU MODULE : elles partent EN TÂCHE DE FOND, l'une après l'autre dans l'ordre où les gestes les ont demandées (comme avant, quand chaque geste les attendait), sans qu'aucun geste ne les attende. Une cloche MUETTE ne retient la suivante que FG_GLOCKE_FRIST_MS ; un refus est avalé (console.warn), comme avant. `_fgGlockenRuhe` : pour les bancs, rend la main quand la file est vide. */ export const FG_GLOCKE_FRIST_MS = 4000; let glockenReihe = Promise.resolve(); function imHintergrund(fn, wo) { const lauf = () => { let uhr = null; return Promise.race([Promise.resolve().then(fn), new Promise((r) => { uhr = setTimeout(r, FG_GLOCKE_FRIST_MS); })]).catch((e) => console.warn(wo, e)).finally(() => { if (uhr) clearTimeout(uhr); }); }; glockenReihe = glockenReihe.then(lauf, lauf); } export async function _fgGlockenRuhe() { let p; do { p = glockenReihe; await p; } while (p !== glockenReihe); } /* NUIT 21.11 (condition CTRL du n°192) — LE RETRAIT D'UN ID ATTEND LA FIN DE L'ENVOI DU MÊME ID : la file ne retient une cloche lente que FG_GLOCKE_FRIST_MS, son envoi continue derrière ; un retrait qui passait alors devant lui retirait « rien », et la cloche arrivait après. Le retrait attend donc l'envoi encore en route de SES ids (FG_GLOCKE_NACHLAUF_MS au plus : un envoi muet ne le retient pas pour toujours) ; la file, elle, n'attend toujours que sa borne — l'ordre et le délai des AUTRES cloches ne changent pas. */ export const FG_GLOCKE_NACHLAUF_MS = 60000; const glockenUnterwegs = new Map(); function unterwegsMerken(id, p) { if (!id || !p || typeof p.then !== "function") return p; const fertig = p.then(() => {}, () => {}); glockenUnterwegs.set(id, fertig); fertig.then(() => { if (glockenUnterwegs.get(id) === fertig) glockenUnterwegs.delete(id); }); return p; } function nachUnterwegs(ids) { const offen = (ids || []).map((id) => glockenUnterwegs.get(id)).filter(Boolean); if (!offen.length) return Promise.resolve(); let uhr = null; return Promise.race([Promise.all(offen), new Promise((r) => { uhr = setTimeout(r, FG_GLOCKE_NACHLAUF_MS); })]).finally(() => { if (uhr) clearTimeout(uhr); }); }

/** ⑥ — les vues qui lisent ce que ce module écrit. */
const invalidiereAlles = () => {
  try {
    queryClient.invalidateQueries({ queryKey: ["fahrgemeinschaft"] });
    queryClient.invalidateQueries({ queryKey: ["fuhrpark"] });
    queryClient.invalidateQueries({ queryKey: ["fuel"] });
  } catch { /* hors React */ }
};


/** §12 — ce que voit un PARTICIPANT : jamais l'adresse privée d'un autre.
 *  Le point de rencontre : le Treffpunkt choisi, sinon l'Unterkunft. */
function mitfahrTextFuer(fg) {
  const treff = clean(fg.treffpunkt) || clean(fg.unterkunftName) || "";
  const vorher = +fg.abfahrtTageVorher > 0 ? +fg.abfahrtTageVorher : 0, abTag = vorher && fg.abfahrtZeit ? berlinTagPlus(fg.datum, -vorher) : ""; return `${fg.baustelle} am ${tagDe(fg.datum)}`   // BA-05 · G-02 : départ LA VEILLE dit avec son jour
    + (fg.abfahrtZeit ? ` · Abfahrt ${fg.abfahrtZeit}` + (abTag ? ` am ${tagDe(abTag)} (${vorher > 1 ? vorher + " Tage vorher" : "Vortag"})` : "") : fg.uhrzeit ? ` · Beginn ${fg.uhrzeit}` : "")
    + (treff ? ` · Treffpunkt: ${treff}` : "")
    + (fg.kennzeichen ? ` · Fahrzeug ${fg.kennzeichen}` : "");
}

/** ⑦ — le conducteur, chaque passager, l'Einsatzleitung, le Fuhrpark (véhicule concerné). Personne d'autre (§21).
 *  EXT-02 (28.10.2026) : `ausser` = l'auteur du geste n'a pas la cloche de son geste ; `ohneDispo` = la Dispo l'apprend par le cas. */
async function meldeTeilnehmer(fg, typ, titel, extra = "", { ausser = null, ohneDispo = false, zurueck = null } = {}) {
  const text = mitfahrTextFuer(fg) + (extra ? ` — ${extra}` : ""); const nichtEr = (p) => !ausser || !p || !((ausser.maId && p.maId === ausser.maId) || (clean(ausser.name) && gleicherName(p.name, ausser.name)));
  if (fg.fahrer && fg.fahrer.maId && nichtEr(fg.fahrer))
    await melde({ an: "ma:" + fg.fahrer.maId, typ, prioritaet: "wichtig", ...(zurueck ? { id: mitfahrerZurueckId(fg.id, zurueck.wer, zurueck.ts) } : {}),
      titel: zurueck ? `${zurueck.name} fährt doch nicht mit` : `${titel} — du fährst`, ziel: { view: "plan" },   // MA-1 23.12 : la dernière réponse compte
      text: `${text} · Mitfahrer: ${(fg.mitfahrer || []).map((m) => m.name).join(", ") || "—"}` });
  for (const m of fg.mitfahrer || [])
    if (m.maId && nichtEr(m)) await melde({ an: "ma:" + m.maId, typ, prioritaet: "wichtig",
      titel, ziel: { view: "plan" },
      text: `${text} · Fahrer: ${(fg.fahrer && fg.fahrer.name) || "—"}` });
  // n°60 : la confirmation d'un covoiturage ouvre `view: "fahrgemeinschaft"`
  // et n'allait qu'à l'Einsatzleitung. Le profil qui les propose et les
  // confirme n'apprenait pas que les siens partaient.
  if (!ohneDispo) for (const drole of FG_BESTAETIGUNG_EMPFAENGER)
    await melde({ an: "dispo:" + drole, typ, prioritaet: "info", titel,
      text: `${text} · ${(fg.fahrer && fg.fahrer.name) || "?"} + ${(fg.mitfahrer || []).length} Mitfahrer`,
      ziel: { view: "fahrgemeinschaft" } });
  if (fg.fahrzeugId && fg.fahrzeugId !== "privat")
    await melde({ an: "dispo:fuhrpark", typ, prioritaet: "info", titel,
      text: fg.kennzeichen ? text : `${text} · mit Dienstfahrzeug`,   // das Kennzeichen steht schon in `text` ; die interne Nummer sagt niemandem etwas (25.12.2026)
      ziel: { view: "fahrgemeinschaft" } });
}

// ------------------------------------------------------------
//  §23a — LES VORSCHLÄGE calculés : rafraîchis par l'analyse, ids
//  DÉTERMINISTES (datum + Baustelle + conducteur) — un refresh remplace,
//  n'empile pas (§14 : chaque changement de planning relance l'analyse).
// ------------------------------------------------------------
// ------------------------------------------------------------
//  UMZUG U8 (31.10.2026) — `stand` WAR EINE HEISSE ZEILE. Jede Geste
//  (speichern, entfernen) setzte `stand` = jetzt : mit der Zeilen-Tür
//  (schreib_zeile.fahrgemeinschaft_vorschlaege) kollidierten zwei gleichzeitige
//  Gesten an GENAU dieser Zeile, auch an zwei verschiedenen Tagen/Baustellen.
//  Gelesen wurde `stand` von niemandem (nur der Spiegel trägt ihn).
//  Jetzt : der Stand lebt JE BEREICH (Tag × Baustelle, dieselbe Grenze wie
//  der Ersatz in `speichern`) in `staende` ; zwei Gesten an zwei Bereichen
//  berühren zwei Zeilen. Der alte `stand` wird nicht mehr geschrieben (er
//  bleibt, wie er war) ; der Gesamtstand wird beim Lesen abgeleitet :
//  vorschlaegeStand(wert) = der jüngste von `stand` und allen `staende`.
// ------------------------------------------------------------
export const vorschlagBereich = (datum, baustelle) => `${datum || ""}|${slugig(baustelle)}`;
export function vorschlagWert(roh, vorschlaege, bereich) {
  const staende = roh.staende && typeof roh.staende === "object" && !Array.isArray(roh.staende) ? roh.staende : {};
  return { ...roh, vorschlaege, staende: { ...staende, [bereich]: new Date().toISOString() } };
}
/** Der Stand der Vorschläge (jüngste Neuberechnung/Entfernung), beim Lesen abgeleitet. */
export function vorschlaegeStand(wert) {
  const w = wert && typeof wert === "object" ? wert : {};
  const alle = [w.stand, ...Object.values(w.staende && typeof w.staende === "object" ? w.staende : {})]
    .filter((x) => typeof x === "string" && Number.isFinite(Date.parse(x)));
  return alle.length ? alle.reduce((a, b) => (Date.parse(b) > Date.parse(a) ? b : a)) : null;
}

const fgPasse = passeSammler({ fertig: (faelle, nr) => { for (const drole of FG_VORSCHLAG_EMPFAENGER)
  melde({ id: `fg-vorschlag-passe:${drole}:${nr}`, an: "dispo:" + drole, typ: "fahrgemeinschaft_vorschlag", prioritaet: "info", ...passeGlocke(faelle, tagDe), ziel: { view: "fahrgemeinschaft" } }); } });
const _vorschlaege = {
  async liste() {
    const s = await sGet(FAHRG_VORSCHLAG_KEY, {});
    return Array.isArray(s.vorschlaege) ? s.vorschlaege : [];
  },
  /** UMZUG U8 : der ganze Wert (Liste + Stände je Tag × Baustelle). */
  async roh() {
    const s = await sGet(FAHRG_VORSCHLAG_KEY, {});
    return s && typeof s === "object" && !Array.isArray(s) ? s : {};
  },

  /** Remplace les Vorschläge d'UN jour × UNE Baustelle par le calcul frais.
   *  Une liste vide NETTOIE (le planning a changé, plus rien à proposer). */
  async speichern({ datum, baustelle, vorschlaege = [] }, akteur) {
    if (!datum || !clean(baustelle)) throw new Error("Datum und Baustelle sind Pflicht.");
    const s0 = await sGet(FAHRG_VORSCHLAG_KEY, {}), roh = s0 && typeof s0 === "object" && !Array.isArray(s0) ? s0 : {}; // FEHLER 96 : une seule relecture, forme reconnue (= _vorschlaege.roh())
    const alt = Array.isArray(roh.vorschlaege) ? roh.vorschlaege : [];
    // le filtre de remplacement et l'id parlent la MÊME langue (slugig) —
    // sinon deux graphies voisines fabriquent deux entrées au même id.
    const fremd = alt.filter((v) => !(v.datum === datum
      && slugig(v.baustelle) === slugig(baustelle)));
    const neu = vorschlaege.map((v) => ({
      ...v, status: "Vorschlag",
      id: `fgv:${datum}:${slugig(baustelle)}:${(v.fahrer && (v.fahrer.maId || slugig(v.fahrer.name))) || "x"}`,
      ts: new Date().toISOString(),
    }));
    // 17.09.2026 (Gate Sweep ④) — un mois clos ne reçoit plus de propositions :
    // proposer un covoiturage pour un jour déjà payé n'a pas d'objet, et
    // l'écran qui recalcule en feuilletant les semaines passées n'a pas à
    // être arrêté par une exception.
    if (await monatGeschlossen(datum)) return [];   // H3 · tour 2 : `speichern` est un GESTE (« Analyse aktualisieren »), la règle des gestes
    // 17.09.2026 (Gate Sweep ⑦) — LE MÊME CALCUL DEUX FOIS N'EST PAS UN
    // NOUVEAU CALCUL. L'écran recalcule à chaque ouverture : sans cette
    // comparaison, chaque coup d'œil réécrivait la clé, posait une ligne au
    // Verlauf et renvoyait les cloches aux deux profils.
    const bisher = alt.filter((v) => v && v.datum === datum
      && slugig(v.baustelle) === slugig(baustelle));
    const zusammen = vorschlaegeMitEntschiedenen(bisher, neu); if (zusammen.length === bisher.length // 27.10.2026 · audit FG n°4
      && zusammen.every((v, i) => bisher[i] && bisher[i].id === v.id && vorschlagInhaltGleich(bisher[i], v))) return bisher;
    await sSet(FAHRG_VORSCHLAG_KEY, vorschlagWert(roh, [...fremd, ...zusammen], vorschlagBereich(datum, baustelle)));
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "vorschlaege_berechnet", akteur,
      details: { datum, baustelle: clean(baustelle), anzahl: neu.length } });
    invalidiereAlles();
    // n°60 : « Fahrgemeinschaften vorschlagen & bestätigen » est sa fiche de
    // poste — et les propositions calculées ne lui étaient pas annoncées.
    if (passeAn()) { if (neu.length) fgPasse.offen(datum, clean(baustelle)); else { await zieheZurueck(fgVorschlagGlockenIds(datum, baustelle, FG_VORSCHLAG_EMPFAENGER)); fgPasse.leer(datum, clean(baustelle)); return neu; } }   // 24.12.2026 : une fin de passe = UNE cloche par personne (vorschlagPasse1224.js)
    for (const drole of FG_VORSCHLAG_EMPFAENGER)
    await melde({ id: `fg-vorschlag:${drole}:${datum}:${slugig(baustelle)}`,
      an: "dispo:" + drole, typ: "fahrgemeinschaft_vorschlag", prioritaet: "info",
      titel: neu.length ? `Fahrgemeinschaft möglich: ${clean(baustelle)}`
        : `Fahrgemeinschaft: ${clean(baustelle)} — nichts mehr offen`,
      text: neu.length
        ? `${neu.length} Vorschlag/Vorschläge am ${tagDe(datum)} — Ersparnis bis ${neu[0].kmErsparnis != null ? neu[0].kmErsparnis + " km" : "unbekannt"}.`
        : `${tagDe(datum)}: keine offenen Vorschläge mehr.`,
      ziel: { view: "fahrgemeinschaft" } });
    return neu;
  },

  async entfernen(id, akteur, grund) {
    const alt = await _vorschlaege.liste();
    // 17.09.2026 (Gate Sweep ⑤) — retirer une proposition se motive : les deux
    // appelants de la maison le font déjà (« bestätigt », « abgelehnt »).
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const weg = alt.find((v) => v.id === id);
    if (!weg) return false;
    const roh = await _vorschlaege.roh();
    await sSet(FAHRG_VORSCHLAG_KEY, vorschlagWert(roh, alt.filter((v) => v.id !== id), vorschlagBereich(weg.datum, weg.baustelle)));
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "vorschlag_entfernt", akteur,
      grund: grund || null, ref: id, details: { datum: weg.datum, baustelle: weg.baustelle } });
    invalidiereAlles(); if (vorschlagGlockeWeg() && !fgVorschlagNochOffen(alt, weg.datum, weg.baustelle, id)) await zieheZurueck(fgVorschlagGlockenIds(weg.datum, weg.baustelle, FG_VORSCHLAG_EMPFAENGER));   // NUIT 21.11 (n°188) : la DERNIÈRE proposition ouverte du jour × Baustelle est tranchée → « Fahrgemeinschaft möglich » part chez les deux profils (file des cloches du n°85 : le geste n'attend pas)
    return true;
  },
};
export const fgVorschlagRepository =
  seriellesRepository(FAHRG_VORSCHLAG_KEY, _vorschlaege, { nurLesen: ["liste", "roh"],
  wache: torWache("fahrgemeinschaft"),
});

// ------------------------------------------------------------
//  §23b — LES FAHRGEMEINSCHAFTEN traitées : le cycle §11.
//  Vorschlag → Bestätigt / Abgelehnt (motif Pflicht) / Änderung
//  erforderlich / Problem / Beendet. Un refus n'annule pas la Schicht —
//  seulement la Fahrgemeinschaft concernée (§13).
// ------------------------------------------------------------
const _fahrgemeinschaften = {
  async liste() {
    const s = await sGet(FAHRGN_KEY, {});
    return Array.isArray(s.fahrgemeinschaften) ? s.fahrgemeinschaften : [];
  },

  /** Valider un Vorschlag (ou une FG saisie à la main) — Einsatzleiter,
   *  Fuhrpark, Teamleiter, Administrator (§11 ; le rôle est contrôlé par
   *  l'écran). Le Treffpunkt remplace les adresses privées (§12). */
  async bestaetigen(daten, akteur) { registerRechtPruefen(daten && daten.rolle, daten && daten.schreibRechte);
    const fg = { ...daten };
    delete fg.fahrzeuge; delete fg.pruefung; delete fg.rolle; delete fg.schreibRechte;
    const fehler = fgFehler(fg);
    if (fehler) throw new Error(fehler);
    // §4 : les Schichten non confirmées font des SIMULATIONS — jamais
    // intégrées définitivement. D'abord la Bestätigung, ensuite la FG.
    if (fg.simulation)
      throw new Error("Enthält unbestätigte Schichten — erst bestätigen lassen, dann Fahrgemeinschaft festmachen (§4).");
    // §17 / pas ③ : le véhicule doit pouvoir rouler AU MOMENT de valider —
    // même garde que les Fahrten (TÜV/Werkstatt), quand l'écran fournit le parc.
    fahrzeugPruefen(fg.fahrzeugId, await parcFrisch(fg.fahrzeugId, daten.fahrzeuge));   // PR-verw-c-10 : la fiche RELUE (state:fuhrpark) juge, pas la liste de l'écran
    // pas ② : confrontée au planning ACTUEL quand l'écran le fournit —
    // un Vorschlag calculé il y a une heure peut être périmé.
    if (daten.pruefung) {
      const offen = fgAktualitaet({ ...fg, status: "Bestätigt" }, daten.pruefung);
      if (offen.length)
        throw new Error("Nicht mehr aktuell: " + offen.map((x) => x.text).join(" · "));
    }
    const alt = await _fahrgemeinschaften.liste();
    // 17.09.2026 (Gate Sweep ⑦) — LE SECOND CLIC NE CONFIRME PAS DEUX FOIS.
    // `bestaetigen` fabrique une NOUVELLE pièce à chaque appel (`id: rid()`) :
    // deux clics sur « bestätigen » faisaient deux Fahrgemeinschaften pour le
    // même Vorschlag, deux lignes de Verlauf et deux volées de cloches.
    //
    // BUGS-947 : ET ELLE PASSE DEVANT LA COLLISION. L idempotence vivait
    // APRES `pruefeKollision` — or la piece posee par le PREMIER clic est
    // precisement une FG confirmee du meme jour avec le meme equipage : le
    // second clic levait donc « Schon in einer bestätigten Fahrgemeinschaft »
    // au lieu de rendre la confirmation deja posee. Un geste idempotent rend
    // son acte, il ne crie pas. Meme ordre que `kraftstoff#einreichen`, ou la
    // garde est arrivee APRES l idempotence a dessein : un rejeu n a rien de
    // neuf a juger.
    const schonBestaetigt = fg.id
      ? alt.find((x) => x && x.quelleVorschlagId === fg.id && x.status === "Bestätigt")
      : null;
    if (schonBestaetigt && await rejeuErledigt(schonBestaetigt, fg, null, akteur, "bestätigt")) return schonBestaetigt;   // 11.11.2026 : le rejeu se juge sur la file (fgTueren1111.js ④, aide en fin de fichier)
    // Règles 9/10 : personne dans deux FG confirmées de la même journée.
    pruefeKollision(alt, fg, null); await fahrtenKollisionPruefen(fg);   // AUDIT2-1113 A2-gestes-01 : les Fahrten du jour comptent aussi
    await monatSperrePruefen(fg.datum, "Fahrgemeinschaft bestätigen");
    // §12 : le dossier VALIDÉ ne transporte AUCUNE adresse privée — le
    // Treffpunkt suffit à tous. Seule la source du départ (wohnort/
    // unterkunft) et le détour restent, pour la Statistik.
    const ohneAdresse = (p) => { const { start, ...rest } = p || {}; void start; return rest; };
    const neu = { ...fg, id: rid(), status: "Bestätigt",
      fahrer: ohneAdresse(fg.fahrer),
      mitfahrer: (fg.mitfahrer || []).map(ohneAdresse),
      quelleVorschlagId: fg.id || null, bestaetigtVon: akteur || null,
      durchgefuehrt: false, ts: new Date().toISOString() };
    delete neu.hinweis;
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: [...alt, neu] });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "bestaetigt", akteur, ref: neu.id,
      details: { datum: neu.datum, baustelle: neu.baustelle,
        fahrer: neu.fahrer.name, mitfahrer: (neu.mitfahrer || []).map((m) => m.name) } });
    // le Vorschlag source quitte la file — il est TRAITÉ. Par la façade
    // SÉRIALISÉE de SA clé : deux écritures croisées ne s'écrasent pas.
    if (fg.id) await fgVorschlagRepository.entfernen(fg.id, akteur, "bestätigt");
    invalidiereAlles();
    // Le fait est réglé : ce jour, cette Baustelle ont leur Fahrgemeinschaft.
    await zieheZurueck(fgAbgelehntGlockenIds(neu.datum, neu.baustelle));
    await meldeTeilnehmer(neu, "fahrgemeinschaft_bestaetigt", "Fahrgemeinschaft bestätigt");
    return neu;
  },

  /** Refuser — le MOTIF est Pflicht (règle 18 : documenté). */
  async ablehnen(daten, grund, akteur) { registerRechtPruefen(daten && daten.rolle, daten && daten.schreibRechte);
    if (!clean(grund)) throw new Error("Grund der Ablehnung ist Pflicht.");
    const alt = await _fahrgemeinschaften.liste();
    // 17.09.2026 (Gate Sweep ⑦) — un refus déjà posé sur le même Vorschlag ne
    // se repose pas : le second clic rend la pièce qui existe.
    const schonAbgelehnt = daten && daten.id
      ? alt.find((x) => x && x.quelleVorschlagId === daten.id && x.status === "Abgelehnt")
      : null;
    if (schonAbgelehnt && await rejeuErledigt(schonAbgelehnt, daten, grund, akteur, "abgelehnt")) return schonAbgelehnt;   // 11.11.2026 : idem
    await monatSperrePruefen(daten && daten.datum, "Fahrgemeinschaft ablehnen");
    const neu = { ...ohnePrivatadressen(daten), id: rid(), status: "Abgelehnt", ablehnGrund: clean(grund),   // 11.11.2026 : §12, fgTueren1111.js ②
      quelleVorschlagId: daten.id || null, abgelehntVon: akteur || null, ts: new Date().toISOString() };
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: [...alt, neu] });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "abgelehnt", akteur,
      grund: clean(grund), ref: neu.id, details: { datum: neu.datum, baustelle: neu.baustelle } });
    if (daten.id) await fgVorschlagRepository.entfernen(daten.id, akteur, "abgelehnt");
    invalidiereAlles();
    // Lot G du 455 : une clé stable (jour + Baustelle + lecteur). Un second refus
    // du même jour sur la même Baustelle REMPLACE l'avis ; la confirmation d'une
    // autre Fahrgemeinschaft ou la levée du refus le retire (§11.1).
    for (const drole of FG_ABLEHNUNG_EMPFAENGER)
      await melde({ id: fgAbgelehntGlockenId(neu.datum, neu.baustelle, drole),
        an: "dispo:" + drole, typ: "fahrgemeinschaft_abgelehnt", prioritaet: "info",
        titel: `Fahrgemeinschaft abgelehnt: ${neu.baustelle}`,
        text: `${tagDe(neu.datum)} · Grund: ${neu.ablehnGrund} — neue Analyse möglich.`,
        ziel: { view: "fahrgemeinschaft" } });
    return neu;
  },

  /** Modifier une FG traitée (conducteur, Treffpunkt, heure…) — tracé
   *  ancien → nouveau, participants prévenus (§13/§14). */
  async aendern(id, patch, akteur, { altFahrer = null, tausch = null } = {}) {   // altFahrer : zweiter Schritt eines Fahrerwechsels, die Fahrt läuft noch auf den bisherigen Fahrer
    // tausch { id, mitfahrer } (S2 25.12) : zwei Personen wechseln das Auto in EINEM Schreiben ; einzeln säße immer eine kurz in zwei Autos, oder ein Auto wäre leer.
    const vorTausch = await _fahrgemeinschaften.liste(), zweite = tausch ? vorTausch.find((x) => x.id === tausch.id) : null, zweiteNeu = zweite ? { ...zweite, mitfahrer: tausch.mitfahrer } : null; if (tausch && !zweite) throw new Error("Fahrgemeinschaft nicht gefunden.");
    const alt = zweiteNeu ? vorTausch.map((x) => (x.id === zweite.id ? zweiteNeu : x)) : vorTausch;
    const fg = alt.find((x) => x.id === id);
    if (!fg) throw new Error("Fahrgemeinschaft nicht gefunden.");
    await monatSperrePruefen(fg.datum, "Fahrgemeinschaft ändern");
    // BUGS-947 S133-7 : la garde ne lisait que `fg.datum`. Un `patch.datum`
    // deplacait donc la Fahrgemeinschaft DANS un mois ferme, avec son economie
    // et ses cloches. Les deux bouts du deplacement se jugent.
    if (patch && patch.datum && patch.datum !== fg.datum)
      await monatSperrePruefen(patch.datum, "Fahrgemeinschaft in diesen Monat verschieben");
    const neu = { ...fg, ...patch, id: fg.id };
    delete neu.fahrzeuge;
    // 18.10.2026 · train 4 (famille Q20/K1690) — UN PATCH QUI NE CHANGE RIEN
    // N'EST PAS UNE MODIFICATION : le rejeu du même ✎ (double clic, F5)
    // réécrivait la FG à l'identique, laissait une ligne « geaendert » qui ne
    // change rien, et RE-SONNAIT tout l'équipage (conducteur, passagers,
    // Einsatzleitung, Fuhrpark — mesuré : 4 cloches par rejeu, course 2).
    // La pièce est rendue telle qu'elle est, rien ne part.
    {
      const felder = Object.keys(patch || {}).filter((k) => k !== "fahrzeuge");
      const gleich = felder.every((k) => JSON.stringify(fg[k] ?? null) === JSON.stringify(neu[k] ?? null));
      if (gleich) return { ...fg, unveraendert: true };
    }
    const fehler = fgFehler(neu);
    if (fehler) throw new Error(fehler);
    if (patch && "fahrzeugId" in patch) fahrzeugPruefen(neu.fahrzeugId, patch.fahrzeuge);
    const fahrtenNeu = zweite ? await fahrtenMitTausch([fg, neu], [zweite, zweiteNeu]) : null;
    if (neu.status === "Bestätigt") { pruefeKollision(alt, neu, id); await fahrtenKollisionPruefen(neu, altFahrer || fg.fahrer, fahrtenNeu && fahrtenNeu.fahrten); }
    if (zweiteNeu) { const f2 = fgFehler(zweiteNeu); if (f2) throw new Error(f2); await monatSperrePruefen(zweite.datum, "Fahrgemeinschaft ändern"); if (zweiteNeu.status === "Bestätigt") { pruefeKollision(alt.map((x) => (x.id === id ? neu : x)), zweiteNeu, zweite.id); await fahrtenKollisionPruefen(zweiteNeu, zweite.fahrer, fahrtenNeu.fahrten); } }
    if (fahrtenNeu && fahrtenNeu.anders) await sSet(FAHRG_KEY, { ...fahrtenNeu.stand, fahrten: fahrtenNeu.fahrten });
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "geaendert", akteur, ref: id,
      vorher: `${fg.fahrer.name} · ${fg.abfahrtZeit || fg.uhrzeit || ""} · ${fg.treffpunkt || ""}`,
      nachher: `${neu.fahrer.name} · ${neu.abfahrtZeit || neu.uhrzeit || ""} · ${neu.treffpunkt || ""}`,
      details: { felder: Object.keys(patch || {}), datum: neu.datum, baustelle: neu.baustelle, ...(zweite ? { tauschMit: zweite.id } : {}) } });
    if (zweite) await logEreignis({ domaene: "fahrgemeinschaft", aktion: "geaendert", akteur, ref: zweite.id, vorher: (zweite.mitfahrer || []).map((m) => m.name).join(", "), nachher: (zweiteNeu.mitfahrer || []).map((m) => m.name).join(", "), details: { felder: ["mitfahrer"], datum: zweite.datum, baustelle: zweite.baustelle, tauschMit: id } });
    invalidiereAlles();
    await meldeTeilnehmer(neu, "fahrgemeinschaft_geaendert", "Fahrgemeinschaft geändert"); if (zweiteNeu) await meldeTeilnehmer(zweiteNeu, "fahrgemeinschaft_geaendert", "Fahrgemeinschaft geändert");
    return neu;
  },

  // ============================================================
  //  04.09.2026, constructeur R6 — LES TROIS RETOURS QUI MANQUAIENT.
  //
  //  Audit ENTSCHEIDUNGEN-OHNE-RUECKWEG §6.1 : trois décisions du module
  //  étaient terminales alors que la maison ne connaît pas de décision
  //  terminale sans doctrine écrite. Chacune revient ici avec le même
  //  attelage : MOTIF Pflicht, verrou du mois clos, ligne de Verlauf
  //  avant → après, et la cloche à ceux que ça concerne.
  // ============================================================

  /** ① « Vorschlag accepté » — IRRÉVERSIBLE à l'audit (`bestaetigen` l.403,
   *  le Vorschlag source est détruit l.415, et `statusSetzen` n'admet pas
   *  « Vorschlag »). Une confirmation posée sur le mauvais jour immobilisait
   *  conducteur et passagers : la règle 9/10 interdit ensuite de les mettre
   *  ailleurs, et il n'existait AUCUN chemin pour la lever.
   *
   *  Elle se lève vers « Änderung erforderlich » — le statut que
   *  `statusSetzen` accepte depuis toujours (l.465) et que PERSONNE ne
   *  posait : l'équipage redevient libre pour la règle 9/10 (qui ne compte
   *  que les « Bestätigt »), la ligne reste lisible avec son histoire, et
   *  la Statistik ne compte plus l'économie. On n'efface rien. */
  async bestaetigungAufheben(id, grund, akteur) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht — eine Bestätigung wird nie stumm zurückgenommen.");
    const alt = await _fahrgemeinschaften.liste();
    const fg = alt.find((x) => x.id === id);
    if (!fg) throw new Error("Fahrgemeinschaft nicht gefunden.");
    if (fg.status !== "Bestätigt")
      throw new Error(`Nur eine bestätigte Fahrgemeinschaft kann zurückgenommen werden (Status: ${fg.status}).`);
    await monatSperrePruefen(fg.datum, "Bestätigung zurücknehmen");
    const neu = { ...fg, status: "Änderung erforderlich", durchgefuehrt: false,
      bestaetigungAufgehobenVon: akteur || null,
      bestaetigungAufgehobenGrund: clean(grund) };
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "bestaetigung_aufgehoben",
      akteur, grund: clean(grund), ref: id,
      vorher: `Bestätigt${fg.durchgefuehrt ? " · durchgeführt" : ""}`, nachher: "Änderung erforderlich",
      details: { datum: fg.datum, baustelle: fg.baustelle, fahrer: fg.fahrer && fg.fahrer.name } });
    invalidiereAlles();
    await meldeTeilnehmer(neu, "fahrgemeinschaft_bestaetigung_aufgehoben",
      "Fahrgemeinschaft zurückgenommen");
    return neu;
  },

  /** ② Vorschlag REFUSÉ — « RÉVISABLE SANS ÉCRAN » à l'audit : la ligne
   *  existe, la puce rouge lui est réservée (`FgVorschlaege.jsx:26`), et le
   *  filtre `:158` la retirait de l'écran. Un refus posé par erreur — ou
   *  démenti par le terrain — n'avait plus de retour.
   *
   *  Le retour REJOUE les règles 9/10 (`pruefeKollision`) : le monde a pu
   *  changer depuis le refus, et personne ne se retrouve dans deux
   *  équipages confirmés du même jour. */
  async ablehnungAufheben(id, grund, akteur) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht — eine Ablehnung wird nie stumm gelöscht.");
    const alt = await _fahrgemeinschaften.liste();
    const fg = alt.find((x) => x.id === id);
    if (!fg) throw new Error("Fahrgemeinschaft nicht gefunden.");
    if (fg.status !== "Abgelehnt")
      throw new Error(`Diese Fahrgemeinschaft ist nicht abgelehnt (Status: ${fg.status}).`);
    await monatSperrePruefen(fg.datum, "Ablehnung aufheben");
    simulationPruefen(fg); const kandidat = { ...ohnePrivatadressen(fg), status: "Bestätigt" };   // 11.11.2026 : §4 et §12, fgTueren1111.js ②③
    pruefeKollision(alt, kandidat, id); await fahrtenKollisionPruefen(kandidat);
    const neu = { ...kandidat, ablehnGrund: null, abgelehntVon: null,
      ablehnungAufgehobenVon: akteur || null, ablehnungAufgehobenGrund: clean(grund),
      durchgefuehrt: !!fg.durchgefuehrt };
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "ablehnung_aufgehoben",
      akteur, grund: clean(grund), ref: id,
      vorher: `Abgelehnt (${fg.ablehnGrund || "ohne Grund"})`, nachher: "Bestätigt",
      details: { datum: fg.datum, baustelle: fg.baustelle } });
    invalidiereAlles();
    await zieheZurueck(fgAbgelehntGlockenIds(fg.datum, fg.baustelle));
    await meldeTeilnehmer(neu, "fahrgemeinschaft_bestaetigt", "Fahrgemeinschaft doch bestätigt");
    return neu;
  },

  /** ③ Le CONDUCTEUR d'une FG confirmée — « aucun champ Fahrer sur une Fahrt
   *  confirmée » (audit SZENARIEN, « fonctions sans écran ») : l'écran ne
   *  transmet que `{treffpunkt, abfahrtZeit}` (`FgVorschlaege.jsx:304`) et il
   *  fallait DISSOUDRE puis RECRÉER l'équipage pour changer de conducteur.
   *
   *  Et `aendern` (l.442) — contrairement à `anlegen`/`aendern` des Fahrten
   *  (l.51, l.101) — n'a JAMAIS appelé `fuehrerscheinPruefen`. La porte du
   *  permis est donc posée ICI, mot pour mot pour la même raison que chez
   *  les Fahrten : « sinon la règle ne tiendrait qu'à la création ». Wortlaut
   *  170 / décision Q16 du 26.08 : personne ne conduit sans permis au
   *  dossier, et la DATE qui compte est celle où la voiture roule. */
  async fahrerWechseln(id, { fahrerId = null, fahrerName = "", fuehrerscheine = null } = {},
    grund, akteur) {
    if (!clean(fahrerName) && !fahrerId) throw new Error("Neuer Fahrer fehlt.");
    if (!clean(grund)) throw new Error("Grund des Fahrerwechsels ist Pflicht.");
    const alt = await _fahrgemeinschaften.liste();
    const fg = alt.find((x) => x.id === id);
    if (!fg) throw new Error("Fahrgemeinschaft nicht gefunden.");
    await monatSperrePruefen(fg.datum, "Fahrer wechseln");
    fuehrerscheinPruefen(fahrerId, fuehrerscheine, fg.datum);
    const altFahrer = fg.fahrer || {};
    // 27.10.2026 · audit FG n°1 — un conducteur NEUF : ni la panne (fahrerFehlt…) ni les marques `weg` de l ancien.
    const neu = fahrerWechselStand(fg, { fahrerId, fahrerName }); const fwFehler = fgFehler(neu); if (fwFehler) throw new Error(fwFehler); // n°6
    // Le nouveau conducteur ne peut pas déjà rouler ailleurs ce jour-là.
    if (neu.status === "Bestätigt") { pruefeKollision(alt, neu, id); await fahrtenKollisionPruefen(neu, altFahrer); }
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "fahrer_gewechselt",
      akteur, grund: clean(grund), ref: id,
      vorher: altFahrer.name || "—", nachher: neu.fahrer.name,
      details: { datum: fg.datum, baustelle: fg.baustelle } });
    invalidiereAlles();
    await meldeTeilnehmer(neu, "fahrgemeinschaft_geaendert", "Neuer Fahrer"); await fahrerWechselNachlauf(alt, fg, neu); await fgRetraitsNachWechsel(alt, fg, neu, zieheZurueck);   // n°188 C · n°7 + n°9
    return neu;
  },

  // ------------------------------------------------------------
  //  05.09.2026, scénario S33 (« Der Austritt : ce qu'un départ emporte à
  //  travers TOUS les modules ») — LE TRAJET SURVIT SANS CONDUCTEUR.
  //
  //  La cascade du retrait d'un homme (verwaltung/repository.js,
  //  `mitarbeiterEntfernt`) va aux Dokumente, aux Nachweise, aux Freigaben,
  //  aux Anträge et — depuis le 04.09 — au Fuhrpark. Elle ne connaissait PAS
  //  la Fahrgemeinschaft : un homme retiré restait `fahrer.maId` d'un trajet
  //  confirmé. Le lendemain matin, ses passagers attendent un conducteur qui
  //  n'existe plus dans l'app, et RIEN à l'écran ne le dit — la seule autre
  //  issue aurait été de supprimer le trajet, c'est-à-dire de faire
  //  disparaître le transport de quatre hommes au lieu de le signaler.
  //
  //  DOCTRINE (n°168 / n°430, la même que chez le Fuhrpark) : on n'efface pas
  //  un fait, on le NOMME. Le trajet reste, les passagers restent, le statut
  //  n'est pas dégradé en « Abgelehnt » (personne n'a refusé) : la ligne porte
  //  `fahrerFehlt` avec sa date et son motif, une ligne de Verlauf par trajet
  //  (n°158), et UNE cloche à id déterministe pour le profil Fahrgemeinschaft
  //  — le seul qui puisse remettre un conducteur (`fahrerWechseln`). Rejouer
  //  le geste remplace l'avis au lieu d'en empiler un second (règle 19 des
  //  notifications) : « 5 cloches, aucun doublon ».
  // ------------------------------------------------------------
  async mitarbeiterEntfernt(maId, akteur = null) {
    if (!maId) return { fahrten: 0, alsFahrer: 0, alsMitfahrer: 0 };
    const alt = await _fahrgemeinschaften.liste(); const h3Nein = h3ListeSicher(FAHRGN_KEY); if (h3Nein) return h3Nein;   // H3 · tour 4 : idem
    const erIst = (p) => !!(p && p.maId && p.maId === maId);
    // Un trajet clos (Beendet) ou refusé est de l'HISTOIRE : on n'y touche pas.
    const heute = berlinTag(new Date()), lebt = (fg) => fg && fg.status !== "Beendet" && fg.status !== "Abgelehnt" && !(fg.datum && fg.datum < heute);   // Z5 23.12 : jour passé = fait
    const zu = await h3MonateZu(alt.filter((fg) => lebt(fg) && (erIst(fg.fahrer) || (fg.mitfahrer || []).some(erIst))).map(monatVonFahrt)); const betroffen = alt.filter((fg) => lebt(fg) && !zu.has(monatVonFahrt(fg))   // H3 · tour 3 : idem
      && (erIst(fg.fahrer) || (fg.mitfahrer || []).some(erIst)));
    if (!betroffen.length) return { fahrten: 0, alsFahrer: 0, alsMitfahrer: 0 };
    const jetzt = new Date().toISOString();
    const wegMarke = { weg: true, wegGrund: "Mitarbeiter entfernt", wegAm: jetzt };
    let alsFahrer = 0, alsMitfahrer = 0;
    const neuListe = alt.map((fg) => {
      if (!betroffen.includes(fg)) return fg;
      const warFahrer = erIst(fg.fahrer);
      const neu = { ...fg };
      if (warFahrer) {
        alsFahrer += 1;
        // Le NOM reste lisible — savoir qui conduisait est un fait ; le lien
        // vers un homme qui n'existe plus part, sinon la ligne désigne un vide.
        neu.fahrer = { ...(fg.fahrer || {}), maId: null, ...wegMarke }; fgEntferntMerken(neu, maId);   // n°188 C · n°9 (clé fahrgemeinschaft:retraits_1121)
        neu.fahrerFehlt = true;
        neu.fahrerFehltSeit = jetzt;
        neu.fahrerFehltGrund = "Mitarbeiter entfernt";
      }
      if ((fg.mitfahrer || []).some(erIst)) {
        alsMitfahrer += 1;
        neu.mitfahrer = (fg.mitfahrer || []).map((m) => (erIst(m)
          ? { ...m, maId: null, ...wegMarke } : m));
      }
      return neu;
    });
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: neuListe });
    for (const fg of betroffen) {
      const warFahrer = erIst(fg.fahrer);
      await logEreignis({ domaene: "fahrgemeinschaft",
        aktion: warFahrer ? "fahrer_entfallen" : "mitfahrer_entfallen",
        akteur: akteur || null, ref: fg.id, grund: "Mitarbeiter entfernt",
        vorher: warFahrer ? ((fg.fahrer && fg.fahrer.name) || maId)
          : ((fg.mitfahrer || []).filter(erIst).map((m) => m.name).join(", ") || maId),
        nachher: warFahrer ? "Fahrer fehlt" : null,
        details: { mitarbeiterId: maId, datum: fg.datum || null,
          baustelle: fg.baustelle || null, mitfahrer: (fg.mitfahrer || []).length } });
    }
    invalidiereAlles();
    for (const [tagF, fgsF] of fahrerFehltJeTag(betroffen.filter((fg) => erIst(fg.fahrer)))) // 27.10.2026 · audit FG n°5 : une cloche par jour
      await melde({ id: fgFahrerFehltGlockenId(maId, tagF), an: "dispo:fahrgemeinschaft",
        typ: "fahrgemeinschaft_fahrer_fehlt", prioritaet: "wichtig",
        titel: "Fahrer fehlt — Mitarbeiter entfernt",
        text: `${fgsF.length} Fahrgemeinschaft(en) ohne Fahrer: `
          + fgsF
            .map((fg) => `${fg.baustelle || "—"} am ${tagDe(fg.datum) || "—"}`).join(" · ")
          + " — Mitfahrer bleiben eingetragen, bitte neuen Fahrer setzen.",
        ziel: { view: "fahrgemeinschaft" } });
    return { fahrten: betroffen.length, alsFahrer, alsMitfahrer };
  },

  // ------------------------------------------------------------
  //  05.09.2026 · S63 — LA MÊME RÈGLE, SUR LE REGISTRE §23b.
  //  (jumelle de `_roh.fahrerAusgefallen`, à cinq cents lignes d'ici : le
  //  module tient DEUX registres, et une cascade qui n'en connaîtrait qu'un
  //  laisserait l'autre écran désigner un conducteur constaté absent.)
  //
  //  LA CLOCHE APPARTIENT À CE REGISTRE — une seule pour le domaine, comme
  //  l'écrit sa voisine. Elle porte l'id `fg-fahrer-fehlt:<maId>:<jour>` (27.10 : le jour compte) : EXACTEMENT
  //  celui de la cascade « Mitarbeiter entfernt », et c'est voulu. Bord (3) de
  //  S63 : « Tobias retire Ionuț de l'équipage à 07 h 13 pendant que Nina
  //  rouvre la Kontrolle → la cloche du conducteur manquant ne doit pas sonner
  //  deux fois ». Un même homme sans volant = une seule cloche, quelle que
  //  soit celle des deux causes qui a frappé la première (règle 19).
  //
  //  Elle va au profil `fahrgemeinschaft` — le seul qui puisse remettre un
  //  conducteur (`fahrerWechseln`) — et à personne d'autre : ni aux
  //  passagers, ni à celui qui manque. Nommer un transport sans conducteur
  //  n'est pas accuser quelqu'un.
  // ------------------------------------------------------------
  async fahrerAusgefallen(maId, datum, { grund, akteur, hintergrund = false } = {}) {
    const tag = String(datum || "").slice(0, 10);
    if (!maId || !tag) return { fahrten: 0 };
    await monatSperrePruefen(tag, "Fahrerausfall melden", { hintergrund });
    const alt = await _fahrgemeinschaften.liste();
    const lebt = (fg) => fg && fg.status !== "Beendet" && fg.status !== "Abgelehnt";
    const betroffen = alt.filter((fg) => lebt(fg) && !fg.fahrerFehlt
      && fg.fahrer && fg.fahrer.maId === maId
      && String(fg.datum || "").slice(0, 10) === tag);
    if (!betroffen.length) return { fahrten: 0 };
    const jetzt = new Date().toISOString();
    const motiv = clean(grund) || "Schicht nicht durchgeführt";
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: alt.map((fg) => (betroffen.includes(fg)
      ? { ...fg, fahrer: { ...(fg.fahrer || {}), maId: null },
        fahrerAusgefallenId: maId, fahrerFehlt: true,
        fahrerFehltSeit: jetzt, fahrerFehltGrund: motiv }
      : fg)) });
    for (const fg of betroffen)
      await logEreignis({ domaene: "fahrgemeinschaft", aktion: "fahrer_entfallen",
        akteur: akteur || null, ref: fg.id, grund: motiv,
        vorher: (fg.fahrer && fg.fahrer.name) || maId, nachher: "Fahrer fehlt",
        details: { mitarbeiterId: maId, datum: fg.datum || null,
          baustelle: fg.baustelle || null, mitfahrer: (fg.mitfahrer || []).length } });
    invalidiereAlles();
    await melde({ id: fgFahrerFehltGlockenId(maId, tag), an: "dispo:fahrgemeinschaft", // 27.10.2026 · audit FG n°5 : le jour fait partie de la clé
      typ: "fahrgemeinschaft_fahrer_fehlt", prioritaet: "wichtig",
      titel: "Fahrer fehlt — Schicht nicht durchgeführt",
      text: `${betroffen.length} Fahrgemeinschaft(en) ohne Fahrer: `
        + betroffen.map((fg) => `${fg.baustelle || "—"} am ${tagDe(fg.datum) || "—"}`).join(" · ")
        + " — Mitfahrer bleiben eingetragen, bitte neuen Fahrer setzen.",
      ziel: { view: "fahrgemeinschaft" } });
    return { fahrten: betroffen.length };
  },

  /** L'inverse : le constat est démenti, l'équipage retrouve son conducteur
   *  et la cloche part avec le fait qu'elle nommait (n°184). On ne rend que
   *  ce que CETTE porte a retiré — `fahrerAusgefallenId`. */
  async fahrerZurueck(maId, datum, { akteur, hintergrund = false } = {}) {
    const tag = String(datum || "").slice(0, 10);
    if (!maId || !tag) return { fahrten: 0 };
    await monatSperrePruefen(tag, "Fahrer zurückmelden", { hintergrund });
    const alt = await _fahrgemeinschaften.liste();
    const betroffen = alt.filter((fg) => fg && fg.fahrerFehlt
      && fg.fahrerAusgefallenId === maId
      && String(fg.datum || "").slice(0, 10) === tag && !(fg.fahrer && fg.fahrer.maId)); // 27.10.2026 · audit FG n°1 : un volant déjà repris ne se réécrit pas
    if (!betroffen.length) return { fahrten: 0 };
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: alt.map((fg) => {
      if (!betroffen.includes(fg)) return fg;
      const neu = { ...fg, fahrer: { ...(fg.fahrer || {}), maId }, fahrerFehlt: false };
      delete neu.fahrerAusgefallenId; delete neu.fahrerFehltSeit;
      delete neu.fahrerFehltGrund;
      return neu;
    }) });
    for (const fg of betroffen)
      await logEreignis({ domaene: "fahrgemeinschaft", aktion: "fahrer_zurueck",
        akteur: akteur || null, ref: fg.id, grund: "Befund zurückgenommen",
        vorher: "Fahrer fehlt", nachher: (fg.fahrer && fg.fahrer.name) || maId,
        details: { mitarbeiterId: maId, datum: fg.datum || null,
          baustelle: fg.baustelle || null } });
    invalidiereAlles();
    try { await notificationsRepository.zurueckziehen(fgFahrerFehltGlockenId(maId, tag)); }
    catch (e) { console.warn("[fg] Glocke zurückziehen", e); }
    return { fahrten: betroffen.length };
  },

  /** §11/§15 — statut à la main : Problem (à clarifier) ou Beendet
   *  (Schicht/période passée). Beendet garde la ligne — l'histoire. */
  async statusSetzen(id, status, akteur, grund, { rolle = null, schreibRechte = null } = {}) { registerRechtPruefen(rolle, schreibRechte);
    if (!["Problem", "Beendet", "Änderung erforderlich", "Bestätigt"].includes(status))
      throw new Error("Unbekannter Status.");
    const alt = await _fahrgemeinschaften.liste();
    const fg = alt.find((x) => x.id === id);
    if (!fg) throw new Error("Fahrgemeinschaft nicht gefunden."); if (fg.status === status) return fg; // EXT-02 (28.10.2026) : le même statut n'est pas un acte (ni écriture, ni « Problem → Problem »)
    await monatSperrePruefen(fg.datum, "Status setzen");
    // ============================================================
    //  BUGS-947 S133-4 — UN REFUS NE SE LEVE QUE PAR SA PORTE.
    //
    //  `statusSetzen` acceptait « Bestätigt » sans regarder d ou l on vient.
    //  Une Fahrgemeinschaft REFUSEE pouvait donc ressusciter ici, sans motif,
    //  en gardant son `ablehnGrund` — un equipage confirme qui porte encore
    //  la raison pour laquelle on l avait refuse. `ablehnungAufheben` existe
    //  pour cela : elle exige un motif, efface le refus et le trace.
    // ============================================================
    if (status === "Bestätigt" && fg.status === "Abgelehnt")
      throw new Error("Ein abgelehnter Vorschlag wird über „Ablehnung aufheben“ zurückgeholt — mit Grund.");
    // revenir en « Bestätigt » rejoue les règles 9/10 — le monde a pu changer.
    if (status === "Bestätigt") { pruefeKollision(alt, fg, id); await fahrtenKollisionPruefen(fg); }
    const neu = { ...fg, status };
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "status_gesetzt", akteur,
      grund: grund || null, ref: id, vorher: fg.status, nachher: status, details: { datum: fg.datum, baustelle: fg.baustelle } });
    invalidiereAlles(); await statusTeilnehmerMelden(fg, neu, grund); // 27.10.2026 · audit FG n°2
    return neu;
  },

  /** §15/§19 — le trajet a RÉELLEMENT eu lieu : l'estimation devient
   *  une économie confirmée dans la Statistik. */
  async durchgefuehrtSetzen(id, ja, akteur, { schichtStatus = null } = {}) {
    const alt = await _fahrgemeinschaften.liste();
    const fg = alt.find((x) => x.id === id);
    if (!fg) throw new Error("Fahrgemeinschaft nicht gefunden.");
    // 04.11.2026 · AUD-D13-001 — UNE FAHRT FUTURE N'A PAS EU LIEU. La garde
    // vérifiait la Schicht et le mois clos, jamais la DATE : un trajet de
    // vendredi se marquait « durchgeführt » le mercredi, et son économie
    // passait en « BESTÄTIGT REAL » (simulation s.174 ACHTUNG). Même règle que
    // Check-in/Ist : le jour même (Europe/Berlin) ou après.
    if (ja) { const fehler = fgDurchfuehrungFehler(fg, berlinTag(new Date()), berlinUhr()); if (fehler) throw new Error(fehler); }
    // §15 / règle 16 : une Ausfallschicht ou un Storno ne produit JAMAIS
    // d'économie réelle — l'écran fournit le statut de la Schicht.
    if (ja && schichtStatus != null && !fgWirksam({ ...fg, status: "Bestätigt" }, schichtStatus))
      throw new Error(`Schicht ist „${schichtStatus}" — ohne gefahrene Fahrt keine reale Ersparnis (§15).`);
    // BUGS-947 : LE MOIS CLOS, ICI AUSSI. Ce geste fait passer une economie
    // ESTIMEE en economie REELLE dans la Statistik ; c est un chiffre du mois,
    // comme les autres. Toutes ses voisines portaient la garde
    // (`statusSetzen`, `empfangBestaetigen`, `aendern`), celle-ci non : on
    // pouvait donc encore ecrire — ou reprendre — l economie d un mois deja
    // arrete, et le mois arrete ne disait plus la meme chose qu avant.
    await monatSperrePruefen(fg.datum, ja ? "Als durchgeführt markieren" : "Durchführung zurücknehmen");
    if (!!fg.durchgefuehrt === !!ja) return fg; const neu = { ...fg, durchgefuehrt: !!ja }; // 27.10.2026 · audit FG n°14 : le rejeu rend la pièce, sans écrire ni tracer
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft",
      aktion: ja ? "durchgefuehrt" : "durchfuehrung_zurueckgenommen", akteur, ref: id, details: { datum: fg.datum, baustelle: fg.baustelle } });
    invalidiereAlles();
    return neu;
  },

  /** §22 — le Mitarbeiter confirme la réception : « je sais, je viens ».
   *  Horodaté par personne — l'Einsatzleitung voit qui a répondu. */
  async empfangBestaetigen(id, { maId, name }, akteur) {
    const alt = await _fahrgemeinschaften.liste();
    const fg = alt.find((x) => x.id === id);
    if (!fg) throw new Error("Fahrgemeinschaft nicht gefunden.");
    const wer = maId || norm2(name);
    if (!wer) throw new Error("Wer bestätigt?"); if (!fgIstDabei(fg, { maId, name })) throw new Error(FG_NICHT_DABEI);   // 11.11.2026 : fgTueren1111.js ⑤
    // 17.09.2026 (Gate Sweep ⑦) — « ich komme » deux fois n'est pas deux
    // réponses : la seconde rend la pièce telle quelle, sans trace de plus.
    if (fg.empfangen && fg.empfangen[wer]) return fg;
    await monatSperrePruefen(fg.datum, "Empfang bestätigen");
    const neu = { ...fg, empfangen: { ...(fg.empfangen || {}), [wer]: new Date().toISOString() } };
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "empfang_bestaetigt", akteur,
      ref: id, details: { wer: name || maId, datum: fg.datum, baustelle: fg.baustelle } });
    invalidiereAlles();
    // 17.09.2026 (Gate Sweep ⑩) — CELUI QUI CONDUIT DOIT L'APPRENDRE. « Je
    // sais, je viens » était écrit dans la fiche et n'atteignait personne :
    // le conducteur partait sans savoir qui l'attend. L'id est déterministe
    // (une cloche par personne et par Fahrt) : elle se remplace, elle ne
    // s'empile pas.
    if (fg.fahrer && fg.fahrer.maId && fg.fahrer.maId !== maId && !fahrerSelbstPerName(fg, { maId, name }))   // n°606 d3-21 : le conducteur confirmé par son nom ne se sonne pas (AUS fahrgemeinschaft:fahrer_nicht_selbst_1123)
      await melde({ id: `fg-empfang:${id}:${wer}`, an: "ma:" + fg.fahrer.maId, zusage: neu.empfangen[wer],   // NUIT 21.11 : l'instant de la Zusage dans la cloche — une Zusage redonnée après un retrait est un second fait, elle re-sonne
        typ: "fahrgemeinschaft_empfang", prioritaet: "info",
        titel: "Mitfahrer bestätigt", ziel: { view: "fahrgemeinschaft" },
        text: `${name || maId} kommt mit — ${fg.baustelle || ""} am ${tagDe(fg.datum)}.` });
    return neu;
  },

  /** ============================================================
   *  04.09.2026, constructeur B — DIGNITÉ. « ICH KOMME » ÉTAIT TERMINAL
   *  PAR PERSONNE (liste B du 04.09).
   *
   *  `empfangBestaetigen` écrit un horodatage par personne dans `empfangen`
   *  et RIEN, nulle part, ne pouvait le retirer : un homme qui clique sur la
   *  mauvaise carte — ou qui apprend le soir même qu'il ne peut pas venir —
   *  restait annoncé comme présent dans la voiture d'un autre. L'Einsatz-
   *  leitung comptait sur lui, le conducteur l'attendait au point de départ,
   *  et personne n'avait un bouton pour dire le contraire.
   *
   *  ON N'EFFACE PAS L'HISTOIRE : la confirmation retirée est rangée dans
   *  `empfangZurueckgezogen` (avec son horodatage d'origine, son motif et
   *  son auteur) — la ligne dit qu'il avait dit oui, et pourquoi il s'est
   *  repris. La règle du 04.09 : motif Pflicht, Verlauf avant → après,
   *  cloche à l'équipage, verrou du mois clos.
   *  ============================================================ */
  async empfangZurueckziehen(id, { maId, name } = {}, grund, akteur) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht — eine Zusage wird nie stumm zurückgezogen.");
    const alt = await _fahrgemeinschaften.liste();
    const fg = alt.find((x) => x.id === id);
    if (!fg) throw new Error("Fahrgemeinschaft nicht gefunden.");
    const wer = maId || norm2(name);
    if (!wer) throw new Error("Wer zieht zurück?");
    const bisher = (fg.empfangen || {})[wer];
    if (!bisher) throw new Error("Für diese Person liegt keine Zusage vor.");
    await monatSperrePruefen(fg.datum, "Zusage zurückziehen");
    const empfangen = { ...(fg.empfangen || {}) };
    delete empfangen[wer];
    const neu = { ...fg, empfangen,
      empfangZurueckgezogen: { ...(fg.empfangZurueckgezogen || {}),
        [wer]: { bestaetigtAm: bisher, ts: new Date().toISOString(),
          grund: clean(grund), von: akteur || null, name: clean(name) || null } } };
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "empfang_zurueckgezogen",
      akteur, grund: clean(grund), ref: id,
      vorher: `zugesagt am ${berlinMinute(bisher)}`,   // BA-05 · G-07a : l'heure de Berlin, pas l'UTC
      nachher: "keine Zusage",
      details: { wer: name || maId, datum: fg.datum, baustelle: fg.baustelle } });
    invalidiereAlles(); await fgEmpfangWeg(id, wer, zieheZurueck);   // n°188 C · n°8
    // L'équipage l'apprend : le conducteur n'attend plus quelqu'un qui ne vient pas.
    await meldeTeilnehmer(neu, "fahrgemeinschaft_geaendert", "Zusage zurückgezogen",
      `${clean(name) || wer} — ${clean(grund)}`, { ausser: { maId, name }, zurueck: { wer, name: clean(name) || wer, ts: neu.empfangZurueckgezogen[wer].ts } }); // EXT-02 ②
    return neu;
  },

  /** 11.09.2026 · VT2609 — LE REFUS D'UN PASSAGER PRÉVIENT L'ÉQUIPAGE.
   *  Mesuré à l'écran (rz-fg-glocke, profil m14) : après « ✗ Kann nicht
   *  mitfahren » de M15, la cloche du conducteur ne portait rien — le refus
   *  ne passait que par `statusSetzen(Problem)` et le Problem de la planification.
   *  Le conducteur attendait au Treffpunkt quelqu'un qui ne viendrait pas, alors
   *  que le geste plus léger (`empfangZurueckziehen`) prévient tout l'équipage.
   *  Cette porte fait les deux : la Fahrgemeinschaft passe « Problem » (§13, la
   *  planification réorganise, la Schicht ne bouge pas), l'engagement de l'homme
   *  est levé, le refus est journalisé avec son motif, et l'équipage l'apprent
   *  en toutes lettres. Motif Pflicht, verrou du mois clos. */
  async mitfahrtAbsagen(id, { maId, name } = {}, grund, akteur) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht — eine Absage wird nie stumm ausgesprochen.");
    const alt = await _fahrgemeinschaften.liste();
    const fg = alt.find((x) => x.id === id);
    if (!fg) throw new Error("Fahrgemeinschaft nicht gefunden."); if (fg.status === "Beendet") throw new Error("Diese Fahrgemeinschaft ist bereits beendet — eine Absage ist nicht mehr nötig.");   // BA-05 · G-06 : une FG dissoute ne redevient pas « Problem »
    const wer = maId || norm2(name);
    if (!wer) throw new Error("Wer sagt ab?");
    // ============================================================
    //  BUGS-947 S133-5 — ON NE DECOMMANDE QUE POUR SOI.
    //
    //  Aucun controle d appartenance : n importe quel `maId` ou nom faisait
    //  passer la Fahrgemeinschaft en « Problem » et y ecrivait une absage au
    //  nom de quelqu un qui n en fait pas partie. L equipage recevait
    //  l annonce qu un inconnu « ne peut pas venir », la planification
    //  reorganisait une voiture pour rien, et la fiche portait un refus
    //  attribue a un homme qui n avait rien dit.
    // ============================================================
    const dabei = [fg.fahrer, ...(fg.mitfahrer || [])].some((p) => p
      && ((maId && p.maId && p.maId === maId) || (clean(name) && gleicherName(p.name, name))));
    if (!dabei) throw new Error("Diese Person fährt in dieser Fahrgemeinschaft nicht mit.");
    await monatSperrePruefen(fg.datum, "Mitfahrt absagen");
    // 18.10.2026 · train 4 — LA MÊME ABSAGE NE SONNE PAS DEUX FOIS. Le rejeu
    // (double clic, F5) de l'absage déjà posée — même homme, même motif, le
    // statut déjà « Problem », l'engagement déjà levé — rendait cinq avis de
    // plus à l'équipage (mesuré au banc : 412 → 417) et réécrivait l'horodatage
    // de l'absage. La pièce porte déjà la décision : on la rend telle quelle.
    // Un motif DIFFÉRENT est un acte neuf, il s'écrit. Et le verrou du mois a
    // parlé d'abord, comme partout depuis ce matin.
    const schon = (fg.absagen || {})[wer];
    if (schon && schon.grund === clean(grund) && fg.status === "Problem"
      && !(fg.empfangen || {})[wer]) return fg;
    const empfangen = { ...(fg.empfangen || {}) };
    delete empfangen[wer];
    const neu = { ...fg, status: "Problem", empfangen,
      absagen: { ...(fg.absagen || {}),
        [wer]: { ts: new Date().toISOString(), grund: clean(grund), von: akteur || null, name: clean(name) || null } } };
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "mitfahrt_abgesagt",
      akteur, grund: clean(grund), ref: id, vorher: fg.status, nachher: "Problem",
      details: { wer: name || maId, datum: fg.datum, baustelle: fg.baustelle } });
    invalidiereAlles(); await fgProblemRepository.melden({ fgId: id, typ: "passagier_offen", text: `${clean(name) || wer} (${fg.baustelle} ${textTag(fg.datum)}): ${clean(grund)}` }, akteur); // EXT-02 (28.10.2026) : UNE GESTE, UN APPEL — la porte pose le cas (von = le MA, eigen name:von), la Dispo a UNE cloche (celle du cas), l'auteur aucune
    await fgEmpfangWeg(id, wer, zieheZurueck); await meldeTeilnehmer(neu, "fahrgemeinschaft_geaendert", "Absage — Fahrgemeinschaft zu überarbeiten",
      `${clean(name) || wer} kann nicht mitfahren — ${clean(grund)}`, { ausser: { maId, name }, ohneDispo: true, zurueck: { wer, name: clean(name) || wer, ts: neu.absagen[wer].ts } });
    return neu;
  },

  /** Test final 10.08 · S-077 — la cascade d'une annulation, côté covoiturage.
   *
   *  Appelée À LA PORTE (le changement de statut dans le plan), pas à
   *  l'ouverture d'un écran : `aktualitaetPruefen` faisait déjà le constat,
   *  mais seulement si un humain ouvrait l'onglet Fahrgemeinschaft sur ce
   *  jour-là. Entre-temps le conducteur voyait sa FG confirmée sous le
   *  message qui annulait sa mission.
   *
   *  Best-effort et jamais bloquant : un échec ici ne doit pas manger
   *  l'annulation elle-même. */
  async stornoKaskade({ datum, baustelle, eintraege = [] }, akteur) {
    const alt = await _fahrgemeinschaften.liste(); const ohneLesung = fgOhneLesungHalt(FAHRGN_KEY, "stornoKaskade"); if (ohneLesung) return ohneLesung;   // clé AUS fahrgemeinschaft:keine_schreibung_ohne_lesung_1122 (E2 n°700)
    const roh = stornoBetroffeneFgs({ fahrgemeinschaften: alt, datum, baustelle, eintraege });
    // BUGS-947 S133-6 : la cascade ne consultait AUCUNE garde de mois — elle
    // reecrivait donc le statut de Fahrgemeinschaften d un mois arrete. Elle
    // est best-effort et jamais bloquante : on ne LEVE pas, on ECARTE le mois
    // ferme. Ce qu il contient reste tel qu il a ete arrete.
    const betroffen = [];
    for (const b of roh) {
      if (await monatGeschlossen(b.fg && b.fg.datum, { hintergrund: true })) continue;
      betroffen.push(b);
    }
    if (!betroffen.length) return [];
    const wirkungVon = new Map(betroffen.map((b) => [b.fg.id, b]));
    const neu = alt.map((fg) => {
      const b = wirkungVon.get(fg.id);
      return b ? { ...fg, status: b.wirkung === "aufloesen" ? "Beendet" : "Problem" } : fg;
    });
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: neu });
    for (const b of betroffen) {
      const { fg } = b;
      const grund = b.wirkung === "aufloesen"
        ? `Schicht storniert — die Fahrt hat kein Ziel mehr (${fg.baustelle}, ${fg.datum})`
        : `Schicht storniert — ${b.weg.map((p) => p.name).join(", ")} fährt nicht mehr mit; `
          + `${b.bleiben.map((p) => p.name).join(", ")} muss neu organisiert werden`;
      await logEreignis({ domaene: "fahrgemeinschaft",
        aktion: b.wirkung === "aufloesen" ? "storno_aufgeloest" : "storno_zu_pruefen",
        akteur: akteur || "System", grund, ref: fg.id,
        vorher: fg.status, nachher: b.wirkung === "aufloesen" ? "Beendet" : "Problem", details: { datum: fg.datum, baustelle: fg.baustelle } });
      // Une FG dissoute n'appelle personne : ses membres ont déjà « Baustelle
      // storniert ». Celle qui SURVIT en partie, si — quelqu'un doit la reprendre.
      if (b.wirkung === "pruefen") { await stornoBesatzungMelden(b); // 27.10.2026 · audit FG n°3
        await fgProblemRepository.melden({ fgId: fg.id, typ: "sonstiges", text: grund },
          akteur || "System", { still: true }).catch(() => {});
        for (const drole of FG_STORNO_EMPFAENGER)
          await melde({ id: fgStornoGlockenId(fg.id, drole), an: "dispo:" + drole,
            typ: "fahrgemeinschaft_storno", prioritaet: "wichtig",
            titel: `Fahrgemeinschaft neu ordnen: ${fg.baustelle} am ${tagDe(fg.datum)}`,
            text: grund, ziel: { view: "fahrgemeinschaft" } });
      }
    }
    invalidiereAlles();
    return betroffen.map((b) => ({ id: b.fg.id, wirkung: b.wirkung }));
  },

  /** §14 — confronter les FG confirmées d'un jour au plan et au Fuhrpark
   *  d'AUJOURD'HUI. Problème trouvé → statut Problem + fiche + cloches
   *  ciblées à id déterministe (elles se remplacent, ne s'empilent pas). */
  async aktualitaetPruefen({ datum, eintraege = [], fahrzeuge = [], sperreFn = null, fuehrerscheine = null }, akteur) {
    const alt = await _fahrgemeinschaften.liste(); const ohneLesung = fgOhneLesungHalt(FAHRGN_KEY, "aktualitaetPruefen"); if (ohneLesung) return ohneLesung;   // idem
    const befunde = [];
    let geaendert = false;
    const neu = [];
    for (const fg of alt) {
      if (fg.datum !== datum || fg.status !== "Bestätigt") { neu.push(fg); continue; }
      // 17.09.2026 (Gate Sweep ④) — UN MOIS CLOS NE SE FAIT PLUS CORRIGER. Le
      // contrôle ne LÈVE pas ici (il passe sur toute une journée, et une
      // exception emporterait les autres Fahrten avec elle) : il SAUTE la
      // pièce d'un mois payé, exactement comme les portes de ce module
      // refusent de la toucher.
      if (await monatGeschlossen(fg.datum, { hintergrund: true })) { neu.push(fg); continue; }
      const probleme = fgAktualitaet(fg, { eintraege, fahrzeuge, sperreFn, fuehrerscheine });
      if (!probleme.length) { neu.push(fg); continue; }
      geaendert = true;
      neu.push({ ...fg, status: "Problem" });
      befunde.push({ fg, probleme });
    }
    if (geaendert) await sSet(FAHRGN_KEY, { fahrgemeinschaften: neu });
    for (const { fg, probleme } of befunde) {
      for (const p of probleme) {
        await fgProblemRepository.melden({ fgId: fg.id, typ: p.typ, text: p.text }, akteur, { still: true });
        // 02.10.2026 · SMART v1 §5 — LE PROFIL QUI RÉPOND DE LA PLACE L APPREND
        //  AUSSI. Cette cloche n allait qu à l Einsatzleitung, alors que la liste
        //  de la maison pour un problème de covoiturage en nomme deux
        //  (`FG_PROBLEM_EMPFAENGER`). L identifiant de l Einsatzleitung ne bouge
        //  pas : une cloche déjà posée se remplace, elle ne double pas.
        for (const drole of FG_PROBLEM_EMPFAENGER)
          await melde({ id: fgProblemGlockenId(fg.id, p.typ, p.text, drole),
            an: "dispo:" + drole,
            typ: "fahrgemeinschaft_" + p.typ, prioritaet: "wichtig",
            titel: `Fahrgemeinschaft prüfen: ${fg.baustelle} am ${tagDe(fg.datum)}`,
            text: p.text, ziel: { view: "fahrgemeinschaft" } });
        if (p.typ === "fahrzeug_problem")
          await melde({ id: fgFahrzeugGlockenId(fg.id), an: "dispo:fuhrpark",
            typ: "fahrgemeinschaft_fahrzeug_problem", prioritaet: "wichtig",
            titel: `Fahrzeug-Problem in Fahrgemeinschaft: ${fg.baustelle}`,
            text: p.text, ziel: { view: "fahrgemeinschaft" } });
      }
      // §14 : les passagers d'un conducteur tombé l'apprennent tout de suite.
      if (probleme.some((p) => p.typ === "fahrer_ausgefallen"))
        for (const m of fg.mitfahrer || [])
          if (m.maId) await melde({ id: `fg-ausfall:${fg.id}:${m.maId}`, an: "ma:" + m.maId, seit: new Date().toISOString(),   // NUIT 21.11 : l'instant du fait — le conducteur qui retombe re-sonne
            typ: "fahrgemeinschaft_fahrer_ausgefallen", prioritaet: "wichtig",
            titel: "Deine Fahrgemeinschaft hat ein Problem",
            text: `${fg.baustelle} am ${tagDe(fg.datum)}: der Fahrer ist ausgefallen — die Einsatzleitung organisiert neu.`,
            ziel: { view: "plan" } });
    }
    if (geaendert) {
      await logEreignis({ domaene: "fahrgemeinschaft", aktion: "aktualitaet_geprueft", akteur,
        details: { datum, probleme: befunde.length } });
      invalidiereAlles();
    }
    return befunde;
  },
};
export const fahrgemeinschaftenRepository =
  seriellesRepository(FAHRGN_KEY, _fahrgemeinschaften, { nurLesen: ["liste"], still: ["aktualitaetPruefen"],   // W4 · 27.10.2026 : le constat d'ouverture, sauté sans trace sans le droit
  wache: torWache("fahrgemeinschaft", {
    ohneWache: ["mitarbeiterEntfernt", "stornoKaskade"],
  }),
});

// ------------------------------------------------------------
//  05.09.2026 · S63 — LA PORTE UNIQUE DU DOMAINE, pour les appelants du
//  dehors. Le module tient deux registres ; ce n'est pas au constat de la
//  Durchführung de le savoir. Il dit UN fait — « cet homme n'a pas conduit ce
//  jour-là » — et le domaine se charge de ses deux magasins et de sa cloche.
//  (Même forme que ce que la Verwaltung appelle pour `mitarbeiterEntfernt` :
//  deux portes sérialisées, deux files distinctes, aucun interblocage.)
// ------------------------------------------------------------
export async function fahrerAusgefallen(maId, datum, opts = {}) {
  const a = await fahrgemeinschaftRepository.fahrerAusgefallen(maId, datum, opts);
  const b = await fahrgemeinschaftenRepository.fahrerAusgefallen(maId, datum, opts);
  return { fahrten: (a.fahrten || 0) + (b.fahrten || 0) };
}
export async function fahrerZurueck(maId, datum, opts = {}) {
  const a = await fahrgemeinschaftRepository.fahrerZurueck(maId, datum, opts);
  const b = await fahrgemeinschaftenRepository.fahrerZurueck(maId, datum, opts);
  return { fahrten: (a.fahrten || 0) + (b.fahrten || 0) };
}

// ------------------------------------------------------------
//  §23c — LES REGELN : réglées dans l'app, jamais en dur.
// ------------------------------------------------------------
const _fgRegeln = {
  async lesen() { return fgRegelnMitStandard(await sGet(FAHRG_REGELN_KEY, null)); },

  async setzen(patch, akteur) {
    const p = patch || {};
    const positiv = { zeitToleranzMin: "Zeit-Toleranz", umwegMaxKm: "Umweg-Grenze (km)",
      umwegMaxMin: "Umweg-Grenze (min)", startDistanzMaxKm: "Start-Distanz",
      verbrauchL100: "Verbrauch", minMitfahrer: "Mindest-Mitfahrer" };
    for (const [k, wort] of Object.entries(positiv))
      if (p[k] != null && !(+p[k] > 0)) throw new Error(wort + ": positive Zahl.");
    if (p.kraftstoffPreis != null && !(+p.kraftstoffPreis >= 0))
      throw new Error("Kraftstoffpreis darf nicht negativ sein.");
    const alt = await _fgRegeln.lesen();
    const neu = fgRegelnMitStandard({ ...alt, ...p });
    // 17.09.2026 (Gate Sweep ⑦) — un réglage reposé à l'identique n'est pas un
    // changement : ni écriture, ni ligne de Verlauf (« un écran qui s'ouvre dix
    // fois ne doit pas écrire dix fois », lohnkosten#hinterlegen).
    if (JSON.stringify(neu) === JSON.stringify(alt)) return alt;
    await sSet(FAHRG_REGELN_KEY, neu);
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "regeln_geaendert", akteur,
      vorher: JSON.stringify(alt), nachher: JSON.stringify(neu), details: { felder: Object.keys(p) } });
    invalidiereAlles();
    return neu;
  },
};
export const fgRegelnRepository =
  seriellesRepository(FAHRG_REGELN_KEY, _fgRegeln, { nurLesen: ["lesen"],
  wache: torWache("fahrgemeinschaft"),
});

// ------------------------------------------------------------
//  §23d — LES PROBLEME : chaque cas qui exige une décision humaine,
//  ouvert → clarifié, jamais perdu (§19.3).
// ------------------------------------------------------------
// ------------------------------------------------------------
//  Test final 10.08 · DÉFAUT n°53 — même faute que pour l'Unterkunft : la
//  notification ouvre `view: "fahrgemeinschaft"`, l'écran de ce profil, et
//  seule l'Einsatzleitung était prévenue. Le profil dont c'est le métier
//  découvrait le problème en ouvrant son écran par hasard.
//
//  Il passe en premier ; l'Einsatzleitung reste informée — c'est elle qui
//  replanifie la Schicht quand un covoiturage tombe.
// ------------------------------------------------------------
export const FG_PROBLEM_EMPFAENGER = ["fahrgemeinschaft", "einsatzleiter"];

// n°60 — deux autres avis du covoiturage ouvraient `view: "fahrgemeinschaft"`
// sans jamais atteindre ce profil : la confirmation d'un trajet et le calcul
// des propositions. Le second est le cœur même de son métier.
export const FG_BESTAETIGUNG_EMPFAENGER = ["fahrgemeinschaft", "einsatzleiter"];
export const FG_VORSCHLAG_EMPFAENGER = ["fahrgemeinschaft", "einsatzleiter"];

// n°56 (11.08) — MEME FAUTE QUE LE n°53, SUR D'AUTRES EVENEMENTS.
// Ces deux avis ouvrent `view: "fahrgemeinschaft"` et n'etaient adresses qu'a
// l'Einsatzleitung. Le profil dont c'est le metier apprenait l'annulation de
// SES covoiturages par personne.
export const FG_ABLEHNUNG_EMPFAENGER = ["fahrgemeinschaft", "einsatzleiter"];
export const FG_STORNO_EMPFAENGER = ["fahrgemeinschaft", "einsatzleiter"];

const _probleme = {
  async liste() {
    const s = await sGet(FAHRG_PROBLEM_KEY, {});
    return Array.isArray(s.probleme) ? s.probleme : [];
  },

  async melden({ fgId = null, typ = "sonstiges", text }, akteur, { still = false } = {}) {
    if (!clean(text)) throw new Error("Beschreibung ist Pflicht."); if (!FG_PROBLEM_TYPEN.includes(typ)) throw new Error("Unbekannte Problem-Art.");   // G6-013 (E9) : eine Art außerhalb der Liste wird nicht gespeichert
    const alt = await _probleme.liste();
    // le même problème OUVERT ne s'empile pas — il attend sa décision.
    const schon = alt.find((x) => x.status === "offen" && x.typ === typ
      && x.fgId === fgId && x.text === clean(text));
    if (schon) return schon;
    const p = { id: rid(), fgId, typ, text: clean(text), status: "offen",
      von: akteur || null, ts: new Date().toISOString() };
    await sSet(FAHRG_PROBLEM_KEY, { probleme: [...alt, p] });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "problem_gemeldet", akteur,
      ref: fgId, details: { typ, text: p.text } });
    invalidiereAlles();
    // Lot G du 455 : l'avis d'un problème signalé par un humain porte l'identifiant
    // du problème (clé stable) et part quand le cas est clarifié (`geklaert`).
    if (!still)
      for (const drole of FG_PROBLEM_EMPFAENGER)
        await melde({ id: fgMeldungGlockenId(p.id, drole), an: "dispo:" + drole,
          typ: "fahrgemeinschaft_" + typ, prioritaet: "warnung",
          titel: "Fahrgemeinschaft-Problem", text: p.text, ziel: { view: "fahrgemeinschaft" } });
    return p;
  },

  /** @rueckweg wiederOeffnen — un cas clarifié se rouvre (04.09, R6). */
  async geklaert(id, akteur, grund) {
    const alt = await _probleme.liste();
    const p = alt.find((x) => x.id === id);
    if (!p) throw new Error("Problem nicht gefunden.");
    // 17.10.2026 (BUGS-947 · train 4, D1) — UN CAS DEJA CLARIFIE NE SE
    // CLARIFIE PAS DEUX FOIS : meme regle que `wiederOeffnen` juste dessous
    // (« idempotent — pas de trace pour un non-geste »). Le second clic ne
    // repousse pas `geklaertAm`, ne retrace pas, ne retire pas des cloches
    // deja parties.
    if (p.status === "geklaert") return true;
    await sSet(FAHRG_PROBLEM_KEY, { probleme: alt.map((x) => (x.id === id ? { ...x, status: "geklaert", geklaertAm: new Date().toISOString() } : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "problem_geklaert", akteur,
      grund: grund || null, ref: p.fgId, details: { typ: p.typ } });
    invalidiereAlles();
    // Lot G du 455 (§11.1) : le cas est clarifié, ses cloches s'en vont — celles
    // du signalement humain ET celles du contrôle d'actualité.
    await zieheZurueck(fgProblemGlockenIds(p));
    return true;
  },

  /** 04.09.2026, constructeur R6 — audit ENTSCHEIDUNGEN §6.1, ligne
   *  « Problem geklärt » : IRRÉVERSIBLE, « alors que l'écran promet pourtant
   *  *Jeder Fall bleibt offen, bis ein Mensch entscheidet* »
   *  (`FgProbleme.jsx:38`) et que la liste des cas clarifiés (`:53`) n'avait
   *  pas un seul bouton. Un cas clarifié trop vite — ou qui revient — se
   *  rouvre, avec son motif, sous le nom de qui le rouvre.
   *
   *  Le problème REPART à `offen` : il retrouve la file de décision et la
   *  cloche des deux profils qui en répondent (`FG_PROBLEM_EMPFAENGER`). */
  async wiederOeffnen(id, grund, akteur) {
    if (!clean(grund)) throw new Error("Grund der Wiedereröffnung ist Pflicht.");
    const alt = await _probleme.liste();
    const p = alt.find((x) => x.id === id);
    if (!p) throw new Error("Problem nicht gefunden.");
    if (p.status === "offen") return p; // idempotent — pas de trace pour un non-geste
    const neu = { ...p, status: "offen", geklaertAm: null,
      wiederGeoeffnetAm: new Date().toISOString(), wiederGeoeffnetVon: akteur || null,
      wiederGeoeffnetGrund: clean(grund) };
    await sSet(FAHRG_PROBLEM_KEY, { probleme: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "problem_wieder_geoeffnet",
      akteur, grund: clean(grund), ref: p.fgId,
      vorher: "geklaert", nachher: "offen", details: { typ: p.typ, text: p.text } });
    invalidiereAlles();
    for (const drole of FG_PROBLEM_EMPFAENGER)
      await melde({ id: fgMeldungGlockenId(p.id, drole), an: "dispo:" + drole,
        typ: "fahrgemeinschaft_" + p.typ, prioritaet: "warnung",
        titel: "Fahrgemeinschaft-Problem wieder offen",
        text: `${p.text} — ${clean(grund)}`, ziel: { view: "fahrgemeinschaft" } });
    return neu;
  },
};
export const fgProblemRepository =
  seriellesRepository(FAHRG_PROBLEM_KEY, _probleme, { nurLesen: ["liste"],
  wache: torWache("fahrgemeinschaft"),
});

const norm2 = (s) => String(s || "").trim().toLowerCase(); async function rejeuErledigt(schon, daten, grund, akteur, wort) { const r = entscheidungsRejeu(schon, await _vorschlaege.liste(), daten, grund); if (r === "reste") { await fgVorschlagRepository.entfernen(daten.id, akteur, wort); if (grund != null && clean(grund) !== clean(schon.ablehnGrund)) await logEreignis({ domaene: "fahrgemeinschaft", aktion: "erneut_abgelehnt", akteur, grund: clean(grund), ref: schon.id, details: { datum: schon.datum, baustelle: schon.baustelle } }); } return r !== "neu"; }   // audit 11.11.2026 · fgTueren1111.js ④ ; rev F2 : un second motif va au Verlauf, pas dans une seconde pièce

/** Règles 9/10 — personne dans deux Fahrgemeinschaften CONFIRMÉES le même
 *  jour. `ausserId` : la FG en cours de modification ne se heurte pas à
 *  elle-même. Lève, ne rend rien. */
function pruefeKollision(alle, fg, ausserId) {
  const beteiligte = new Set([fg.fahrer && fg.fahrer.maId, norm2(fg.fahrer && fg.fahrer.name),
    ...(fg.mitfahrer || []).flatMap((m) => [m.maId, norm2(m.name)])].filter(Boolean));
  const kollision = (alle || []).find((x) => x.id !== ausserId
    && x.status === "Bestätigt" && x.datum === fg.datum
    && [x.fahrer, ...(x.mitfahrer || [])].some((p) => p
      && ((p.maId && beteiligte.has(p.maId)) || (norm2(p.name) && beteiligte.has(norm2(p.name))))));
  if (kollision)
    throw new Error(`Schon in einer bestätigten Fahrgemeinschaft am ${tagDe(fg.datum)} (${kollision.baustelle}) — erst dort austragen.`);
}

// ============================================================
//  27.10.2026 · AUDIT FG (fix/audit-fg) — LES AIDES DES CORRECTIFS DU JOUR.
//  Posées en fin de fichier, à dessein : d'autres bancs citent les numéros
//  de ligne du corps. Les portes ci-dessus les appellent en fin de ligne.
// ============================================================

/** n°1 — le conducteur qu'on pose est un homme NEUF : `{maId, name}`, rien
 *  de plus. Il n'hérite ni des marques `weg`/`wegGrund` d'un conducteur
 *  retiré de la maison, ni de la panne constatée de l'ancien : poser un
 *  conducteur efface `fahrerFehlt` et ses trois compagnons, exactement comme
 *  `_roh.aendern` le fait pour les Fahrten (VT10F-G4-003). */
function fahrerWechselStand(fg, { fahrerId = null, fahrerName = "" } = {}) {
  const altFahrer = fg.fahrer || {};
  // n°6 — le nouveau conducteur était peut-être passager : il quitte la
  // banquette (sinon il mange une place et reçoit deux cloches).
  const kandidat = { maId: fahrerId || null, name: clean(fahrerName) };
  const warMitfahrer = (fg.mitfahrer || []).find((m) => gleichePerson(m, kandidat));
  const name = clean(fahrerName) || (warMitfahrer && clean(warMitfahrer.name))
    || (!fahrerId || altFahrer.maId === fahrerId ? altFahrer.name || "" : "");
  const neu = { ...fg, fahrer: { maId: fahrerId || null, name },
    mitfahrer: (fg.mitfahrer || []).filter((m) => !gleichePerson(m, { maId: fahrerId || null, name })) };
  if ("fahrerFehlt" in fg) neu.fahrerFehlt = false;
  delete neu.fahrerAusgefallenId; delete neu.fahrerFehltSeit; delete neu.fahrerFehltGrund;
  return neu;
}

/** n°1 — après le changement de conducteur : la cloche « Fahrer fehlt » de
 *  l'homme constaté absent part avec le fait qu'elle nommait (n°184), sauf si
 *  une autre FG l'attend encore. (Le conducteur retiré de la maison ne laisse
 *  pas d'id — doctrine S33, le lien est coupé — sa cloche reste à la main.) */
async function fahrerWechselNachlauf(alt, fg, neu) {
  // n°6 — l'ancien conducteur apprend qu'il ne conduit plus : `meldeTeilnehmer`
  // ne connaît que l'équipage NOUVEAU. Un id par destinataire et par FG.
  const altId = fg && fg.fahrer && fg.fahrer.maId;
  if (altId && altId !== (neu && neu.fahrer && neu.fahrer.maId))
    await melde({ id: `fg-fahrer-abgeloest:${fg.id}:${altId}`, an: "ma:" + altId, seit: new Date().toISOString(),   // NUIT 21.11 : l'instant du fait — remplacé une seconde fois, l'ancien conducteur re-sonne
      typ: "fahrgemeinschaft_geaendert", prioritaet: "wichtig",
      titel: "Fahrgemeinschaft: du fährst nicht mehr", ziel: { view: "plan" },
      text: `${mitfahrTextFuer(neu)} · neuer Fahrer: ${(neu.fahrer && neu.fahrer.name) || "—"}` });
  const weg = fg && fg.fahrerFehlt && fg.fahrerAusgefallenId;
  if (!weg) return;
  const tag = String(fg.datum || "").slice(0, 10);
  const noch = (alt || []).some((x) => x && x.id !== fg.id && x.fahrerFehlt
    && x.fahrerAusgefallenId === weg && String(x.datum || "").slice(0, 10) === tag);
  if (!noch) await zieheZurueck([fgFahrerFehltGlockenId(weg, tag)]);
}

/** n°5 — les trajets sans conducteur, rangés par JOUR : la cloche
 *  « Fahrer fehlt » est clé par homme ET par jour, la cascade de l'Austritt
 *  en sonne donc une par jour (même id que le constat S63 de ce jour-là). */
function fahrerFehltJeTag(fgs) {
  const m = new Map();
  for (const fg of fgs || []) {
    const tag = String((fg && fg.datum) || "").slice(0, 10);
    if (!m.has(tag)) m.set(tag, []);
    m.get(tag).push(fg);
  }
  return [...m.entries()];
}

/** n°2 — « beenden » et « wieder aktivieren » (`statusSetzen`, écran
 *  FgVorschlaege) changent la vie de tout l'équipage : il l'apprend, motif
 *  compris. Un statut reposé à l'identique ne sonne pas. « Problem » et
 *  « Änderung erforderlich » ont leurs propres avis (problème signalé,
 *  bestaetigungAufheben) : ils ne passent pas ici. */
async function statusTeilnehmerMelden(fg, neu, grund) {
  if (!fg || !neu || fg.status === neu.status) return;
  if (neu.status === "Beendet")
    await meldeTeilnehmer(neu, "fahrgemeinschaft_geaendert", "Fahrgemeinschaft beendet", clean(grund));
  else if (neu.status === "Bestätigt")
    await meldeTeilnehmer(neu, "fahrgemeinschaft_geaendert", "Fahrgemeinschaft wieder aktiv", clean(grund));
}

/** n°3 — LA CASCADE D'ANNULATION PRÉVIENT CEUX QUI RESTENT. Celui dont la
 *  Schicht tombe a déjà « Baustelle storniert » : rien de plus pour lui
 *  (S-077). Mais ceux qui restent n'apprenaient rien — et la ronde
 *  d'actualité, qui prévient les passagers d'un conducteur tombé, ne lit
 *  que les « Bestätigt » : après la cascade, elle ne passait plus jamais.
 *  Conducteur parti → chaque passager restant ; sinon → le conducteur.
 *  Un id par destinataire et par FG (`fg-ausfall:…`, celui de la ronde §14). */
async function stornoBesatzungMelden(b) {
  const fg = b && b.fg;
  if (!fg) return;
  const fahrer = fg.fahrer || null;
  const fahrerWeg = !!fahrer && (b.weg || []).some((p) => p === fahrer || gleichePerson(p, fahrer));
  if (fahrerWeg) {
    for (const m of fg.mitfahrer || [])
      if (m && m.maId && (b.bleiben || []).some((p) => p === m || gleichePerson(p, m)))
        await melde({ id: `fg-ausfall:${fg.id}:${m.maId}`, an: "ma:" + m.maId, seit: new Date().toISOString(),   // NUIT 21.11 : l'instant du fait — le conducteur qui retombe re-sonne
          typ: "fahrgemeinschaft_fahrer_ausgefallen", prioritaet: "wichtig",
          titel: "Deine Fahrgemeinschaft hat ein Problem",
          text: `${fg.baustelle} am ${tagDe(fg.datum)}: die Schicht des Fahrers ist storniert — die Einsatzleitung organisiert neu.`,
          ziel: { view: "plan" } });
    return;
  }
  if (fahrer && fahrer.maId)
    await melde({ id: `fg-ausfall:${fg.id}:${fahrer.maId}`, an: "ma:" + fahrer.maId, seit: new Date().toISOString(),   // NUIT 21.11 : idem, vers le conducteur
      typ: "fahrgemeinschaft_geaendert", prioritaet: "wichtig",
      titel: "Fahrgemeinschaft: Mitfahrer fällt weg",
      text: `${fg.baustelle} am ${tagDe(fg.datum)}: ${(b.weg || []).map((p) => p.name).join(", ")} fährt nicht mit — Schicht storniert.`,
      ziel: { view: "plan" } });
}

/** n°4 — « LE MÊME CALCUL » SE JUGE AU CONTENU, PAS À L'ID. L'id d'un
 *  Vorschlag ne dit que jour + Baustelle + conducteur : « Anton conduit
 *  Carlo » et « Anton conduit Dora » portent le même. Comparer les seuls ids
 *  jetait le recalcul et laissait l'ancien équipage affiché et confirmable. */
const VORSCHLAG_INHALT = ["fahrer", "mitfahrer", "fahrzeugId", "plaetze", "kmErsparnis", "simulation", "uhrzeit"];
function vorschlagInhaltGleich(a, b) {
  return VORSCHLAG_INHALT.every((k) =>
    JSON.stringify((a && a[k]) ?? null) === JSON.stringify((b && b[k]) ?? null));
}

/** n°4 — un Vorschlag déjà DÉCIDÉ (statut autre que « Vorschlag ») n'est
 *  jamais écrasé par un recalcul : il reste, et le calcul frais au même id
 *  s'efface devant lui. */
function vorschlaegeMitEntschiedenen(bisher, neu) {
  const entschieden = (bisher || []).filter((v) => v && clean(v.status) && v.status !== "Vorschlag");
  const ids = new Set(entschieden.map((v) => v.id));
  return [...entschieden, ...(neu || []).filter((v) => !ids.has(v.id))];
}

/** n°10 — MONTER DANS UNE FAHRT : ni le conducteur sur sa propre banquette
 *  (une place mangée), ni un homme qui voyage déjà dans une AUTRE Fahrt ce
 *  jour-là (deux voitures l'attendent, il n'en prend qu'une). La question
 *  « où voyage-t-il ce jour-là » a sa réponse unique : `maFahrtAm`. Lève. */
function einsteigenPruefen(alle, f, { maId = null, name = "" } = {}) {
  if ((maId && f.fahrerId && maId === f.fahrerId)
    || (clean(name) && clean(f.fahrerName) && gleicherName(name, f.fahrerName)))
    throw new Error("Ist Fahrer dieser Fahrt — kann nicht zugleich mitfahren.");
  const andere = [maId, clean(name)].filter(Boolean)
    .map((k) => maFahrtAm(alle, k, f.datum))
    .find((r) => r && r.fahrt && r.fahrt.id !== f.id);
  if (andere)
    throw new Error(`Fährt am ${tagDe(f.datum)} schon mit: ${andere.fahrt.baustelle || "—"}`
      + ` (${andere.rolle === "fahrer" ? "als Fahrer" : "als Mitfahrer"}) — erst dort aussteigen.`);
}

/** n°11 — LES PLACES SONT CELLES DU VÉHICULE QUI ROULE. Changer de
 *  véhicule gardait `plaetze` de l'ancien : cinq hommes promis dans une
 *  voiture de quatre, sans un mot. Au changement de `fahrzeugId`, les places
 *  suivent le véhicule du parc (`sitzplaetze`) — sauf si le patch les donne
 *  lui-même — et une Fahrt surchargée est refusée (Regel 8). Un véhicule
 *  hors parc (privé, inconnu) garde les places saisies. Mute `neu`, lève. */
function plaetzeNachFahrzeug(f, neu, patch) {
  if ((neu.fahrzeugId || null) === (f.fahrzeugId || null)) return;
  if (!("plaetze" in patch)) {
    const fz = (Array.isArray(patch.fahrzeuge) ? patch.fahrzeuge : [])
      .find((x) => x && x.id === neu.fahrzeugId);
    if (fz) neu.plaetze = sitzplaetze(fz);
  }
  if (ueberbelegt(neu))
    throw new Error(`Zu wenig Plätze im neuen Fahrzeug (${+neu.plaetze || 0}) für ${(neu.mitfahrer || []).length} Mitfahrer — erst aussteigen lassen (Regel 8).`);
}

/** AUDIT 07-B-02 (30.10.2026) — en fin de fichier : les lignes au-dessus sont
 *  citées par numéro (LAUF-4/drehbuch). Les places se corrigent à la main ;
 *  vide = celles du véhicule (`plaetzeVorgabe`), et jamais moins que les
 *  passagers déjà à bord (Regel 8). Mute `neu`, lève. */
function plaetzeVonHand(neu, patch) {
  if (!patch || !("plaetze" in patch)) return; if (fgSchalter(FG_PLAETZE_DECKEL_SCHALTER)) { const deckel = plaetzeDeckelFehler(patch.plaetze, neu.fahrzeugId, patch.fahrzeuge); if (deckel) throw new Error(deckel); }   // K14.9b (FZ-09) : sous Schalter EIN seulement
  neu.plaetze = plaetzeVorgabe(patch.plaetze, neu.fahrzeugId, patch.fahrzeuge);
  if (ueberbelegt(neu))
    throw new Error(`Zu wenig Plätze (${neu.plaetze}) für ${(neu.mitfahrer || []).length} Mitfahrer — erst aussteigen lassen (Regel 8).`);
}

// ============================================================
//  PR-verw-c-09 (11.11.2026) — LE REJEU HORS LIGNE CONTOURNAIT LA RÈGLE 9/10.
//  A confirme hors ligne une Fahrgemeinschaft avec Bruno ; B, en ligne, en confirme une autre avec Bruno le
//  même jour ; au retour du réseau le rejeu fusionnait les deux listes : Bruno dans deux FG « Bestätigt ».
//  `pruefeKollision` le refuse en ligne ; la valeur FUSIONNÉE est maintenant rejugée par la porte de
//  storage.js (`nachPruefungSetzen`, a/l-storage-1111) : un motif GARE l'entrée (« Ausstehende Änderungen »).
//  Tant que la porte n'est pas au train, l'annonce ne fait rien (et rien ne casse).
// ============================================================
export function fgNachPruefung({ wert } = {}) {
  const liste = wert && Array.isArray(wert.fahrgemeinschaften) ? wert.fahrgemeinschaften : [];
  const bestaetigt = liste.filter((x) => x && x.status === "Bestätigt");
  for (const fg of bestaetigt) {
    try { pruefeKollision(bestaetigt, fg, fg.id); } catch (e) { return e.message; }
  }
  return null;
}
const nachPruefungTor = "nachPruefungSetzen" in storageModul ? storageModul["nachPruefungSetzen"] : null;   // `in` : un module simulé (vi.mock) n'est pas sondé par `get`
if (typeof nachPruefungTor === "function") {
  nachPruefungTor({ name: "fahrgemeinschaft", passt: (k) => String(k || "").replace(/^demo:/, "") === FAHRGN_KEY, pruefe: fgNachPruefung });
}

// ============================================================
//  AUDIT2-1113 · A2-gestes-01 / -05 — UNE PERSONNE, UNE VOITURE PAR JOUR, QUEL QUE SOIT LE REGISTRE.
//  Les Fahrten (FAHRG_KEY) et les FG confirmées (FAHRGN_KEY) sont lues comme une seule réalité par les
//  écrans (`fgAlsFahrten`) ; les portes d'écriture, elles, ne regardaient que leur propre registre.
//  La FG d'un MÊME conducteur reste « la même voiture » (même exception que G-01, et banc vt10f-g4 ③ : la Fahrt du
//  conducteur d'une FG confirmée se crée) : seul le PASSAGER d'une autre voiture ne devient pas Fahrer.
// ============================================================
async function fgDesTages(datum) {
  if (!datum) return [];
  const s = (await sGet(FAHRGN_KEY, {})) || {};
  return fgAlsFahrten(s.fahrgemeinschaften, datum);
}
/** Le conducteur posé ne doit pas être déjà PASSAGER d'une autre voiture ce jour-là. */
function fahrerSitztSchon(alle, k, ausserId) {
  const keys = [k && k.fahrerId, clean(k && k.fahrerName)].filter(Boolean);
  if (!keys.length || !k.datum) return null;
  for (const x of (alle || [])) {
    if (!x || x.id === ausserId || x.datum !== k.datum) continue;
    const sitzt = (x.mitfahrer || []).some((m) => (k.fahrerId && m.maId === k.fahrerId) || (clean(k.fahrerName) && gleicherName(m.name, k.fahrerName)));
    if (sitzt) return `${clean(k.fahrerName) || "Der Fahrer"} fährt am ${tagDe(k.datum)} schon mit: ${clean(x.baustelle) || "—"} (als Mitfahrer) — erst dort aussteigen.`;
  }
  return null;
}
/** Avant qu'une FG passe « Bestätigt » : aucun de ses membres n'est déjà dans une Fahrt du jour
 *  (sauf la Fahrt du même conducteur : c'est la même voiture). */
/** Dieselben zwei Autos stehen oft auch als Fahrt im anderen Register : dort wechseln die zwei Personen mit, sonst säße jede in zwei Autos (S2 25.12). */
async function fahrtenMitTausch([a, aNeu], [b, bNeu]) {
  const ist = (x, y) => !!x && !!y && ((x.maId && x.maId === y.maId) || (clean(x.name) && gleicherName(x.name, y.name))), geht = (v, n) => (v.mitfahrer || []).filter((m) => !(n.mitfahrer || []).some((y) => ist(m, y))), stand = (await sGet(FAHRG_KEY, {})) || {}, vonA = geht(a, aNeu), vonB = geht(b, bNeu); let anders = false;
  const fahrten = (stand.fahrten || []).map((x) => {
    if (!x || x.datum !== a.datum) return x; const lenkt = { maId: x.fahrerId, name: x.fahrerName }, [raus, rein] = ist(lenkt, a.fahrer) ? [vonA, vonB] : ist(lenkt, b.fahrer) ? [vonB, vonA] : [[], []], alt = x.mitfahrer || [];
    if (!alt.some((m) => raus.some((y) => ist(m, y)))) return x; anders = true; return { ...x, mitfahrer: [...alt.filter((m) => !raus.some((y) => ist(m, y))), ...rein.map((m) => ({ maId: m.maId || null, name: m.name }))] };
  });
  return { stand, fahrten, anders };
}
async function fahrtenKollisionPruefen(fg, altFahrer = null, liste = null) {   // altFahrer : beim Wechsel ist die Fahrt des bisherigen Fahrers zur selben Baustelle dasselbe Auto (S2 25.12)
  if (!fg || !fg.datum) return;
  const fahrten = liste || ((await sGet(FAHRG_KEY, {})) || {}).fahrten || [];
  const fahrer = fg.fahrer || {};
  const andere = fahrten.filter((x) => x && x.datum === fg.datum
    && !((fahrer.maId && x.fahrerId === fahrer.maId) || (clean(fahrer.name) && clean(x.fahrerName) && gleicherName(x.fahrerName, fahrer.name)))
    && !(altFahrer && clean(x.baustelle) === clean(fg.baustelle) && ((altFahrer.maId && x.fahrerId === altFahrer.maId) || (clean(altFahrer.name) && clean(x.fahrerName) && gleicherName(x.fahrerName, altFahrer.name)))));
  for (const p of [fahrer, ...(fg.mitfahrer || [])]) {
    if (!p || (!p.maId && !clean(p.name))) continue;
    const r = [p.maId, clean(p.name)].filter(Boolean).map((k) => maFahrtAm(andere, k, fg.datum)).find(Boolean);
    if (r) throw new Error(`${clean(p.name) || "Ein Mitglied"} fährt am ${tagDe(fg.datum)} schon: ${clean(r.fahrt.baustelle) || "—"} (${r.rolle === "fahrer" ? "als Fahrer" : "als Mitfahrer"}) — erst dort austragen.`);
  }
}
