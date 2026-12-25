// ============================================================
//  PROJEKTIERUNG · LE MAGASIN DES DOSSIERS ET DES RÉGLAGES DE LA MAISON
//
//  Source : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, sections 10, 10 bis et
//  12 bis (point 5 : « les réglages de la maison n'ont pas encore de lieu de
//  stockage »). Jusqu'ici rien n'était enregistré : un dossier vivait le temps
//  d'un écran. Ce fichier range et rend ; il ne calcule rien. Les règles du
//  dossier restent dans `dossier.js`, celles des paramètres dans
//  `regelwerk.js`.
//
//  OÙ CELA VIT. Dans le magasin KV de la maison (`app_state`, par `sGet` et
//  `sSet` de lib/storage.js), comme tous les autres repositories ; la démo
//  passe par la même porte (mémoire). Trois noms :
//    · `projektierung:dossier:<id>`        un dossier par clef ;
//    · `state:projektierung_index`         la liste légère des dossiers ;
//    · `state:projektierung_regelwerk`     les réglages de la maison.
//
//  POURQUOI UNE CLEF PAR DOSSIER, et pas une clef pour tout le domaine.
//  `app_state.value` est un texte sans borne côté base (baseline
//  20260717000000) ; les bornes réelles sont chez le lecteur : `sSet` renvoie
//  la valeur ENTIÈRE à chaque écriture, le miroir local partage environ 5 Mo
//  de localStorage entre toutes les clefs, et la file hors ligne y loge aussi.
//  La maison a déjà payé ce prix avec le journal (1,46 Mo réécrits à chaque
//  acte, puis découpé par jour). Un dossier porte le plan lu (`modell`) et,
//  une fois contrôlé, le calcul figé (`gepruefterPlan`) : mesuré sur le cas
//  d'école, 2,6 Ko à la naissance et 5,2 Ko de calcul figé. Rangés ensemble,
//  cent dossiers par an feraient une valeur de l'ordre du Mo réécrite à chaque
//  saisie, et deux planificateurs sur deux plans différents se heurteraient
//  sur la même ligne. Rangé seul, un dossier ne coûte que lui-même, et une
//  collision ne peut venir que du même dossier. Rien n'est allégé : le plan lu
//  et le calcul figé sont nécessaires tous les deux (`planVon`). Une borne
//  propre (`DOSSIER_MAX_ZEICHEN`) refuse un dossier anormalement lourd : il
//  porterait autre chose qu'un plan lu.
//
//  LE PDF N'ENTRE PAS. Il porte des noms et des téléphones ; le dossier n'en
//  garde que le nom de fichier et l'empreinte (`datei.name`, `datei.sha256`).
//  Un `datei` qui porte un autre champ est refusé.
//
//  LE DOSSIER FAIT FOI, L'INDEX EN EST LA COPIE. Deux écritures ne sont pas
//  une transaction : le dossier s'écrit d'abord, l'index ensuite. Si la
//  seconde tombe, le geste rejoué retrouve le dossier déjà écrit et ne remet
//  que l'index ; `indexNeuAufbauen` le refait depuis la famille des clefs.
//
//  PAS D'ÉCRASEMENT SILENCIEUX. `laden` rend, avec le dossier, son `stand` :
//  { revision, version, geaendert }. `speichern` et `loeschen` le reçoivent en
//  retour ; si ce qui est rangé n'est plus ce qui a été chargé, la porte rend
//  le refus `konflikt` avec le stand rangé, et n'écrit rien. « Plus récent »
//  se juge par « différent de ce qui a été chargé » : les horloges de deux
//  postes ne se comparent pas, et `revision` (comptée ici, +1 par écriture)
//  ne dépend d'aucune horloge. Le compare-and-swap du magasin reste dessous :
//  une collision de clef rejoue la porte entière (`sSeriell`), qui relit.
//  Une lecture qui n'a pas atteint le serveur n'autorise aucune écriture
//  (refus `nicht_frisch_gelesen`) : l'index se réécrit en entier, et le
//  réécrire depuis un miroir effacerait les dossiers des autres.
//
//  LE DROIT. La garde est celle de la matrice (`torWache`), domaine `plan` :
//  c'est la décision déjà posée dans `schalter.js` (le module s'ouvre aux
//  profils qui écrivent le Wochenplan). Un domaine propre attend la réponse à
//  la question 11 du concept.
//
//  CE QUE LES PORTES RENDENT. Un refus de métier est une valeur : un objet
//  dont le champ `fehler` porte un code en minuscules, sans phrase d'écran
//  (la forme de `dossier.js`). Les codes sont tous dans `PROJEKTIERUNG_FEHLER`,
//  comme ceux du Lageplan dans le sien : l'écran qui montre un refus y trouve
//  la liste entière, et lui donne ses phrases. Une panne du magasin (réseau,
//  session, collision qui ne se résout pas) LÈVE, comme partout dans la
//  maison. Chaque écriture laisse sa ligne au Verlauf.
//
//  LES TABLES. Le jour où le domaine passe en tables (migration
//  20261116120000, livrée en fichier), `projektierungBackend` est l'endroit
//  où `backendFuer` entrera ; d'ici là la lecture est le KV, et lui seul.
//
//  Banc : src/modules/projektierung/__tests__/repository.test.js
// ============================================================
import { bedarfKurz, bedarfOffen, planBedarfAn } from "./planBedarf1225.js"; import { materialAufgabeAbgleichen } from "./materialAufgabe1225.js";
import { sGet, sSet, sGetPraefix, frischGelesen, DEMO, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis, ohneWarten } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js";
import { ZUSTAND, gleichePerson, kopfAngaben } from "./dossier.js";
import { PARAMETER, regelwerk } from "./regelwerk.js";
import { PARAMETER_WEITERE, regelwerkWeitere } from "./weitereProjektierungen.js";
import { geltung } from "./wochenplan.js";
import { BEDARF_FELD, bedarfHausWerte } from "./bedarf.js";

export const PROJEKTIERUNG_INDEX_KEY = "state:projektierung_index";
// Une FAMILLE de clés (une par dossier) ne porte pas le préfixe `state:` : comme
// `chat:konv:*`, elle entre dans la sauvegarde par son index (lib/backup.js), et
// le garde-fou « toute clé state: est dans BACKUP_KEYS » ne connaît que des
// clés fixes.
export const PROJEKTIERUNG_DOSSIER_PRAEFIX = "projektierung:dossier:";
export const PROJEKTIERUNG_REGELWERK_KEY = "state:projektierung_regelwerk";
export const PROJEKTIERUNG_QK = ["projektierung"];
export const PROJEKTIERUNG_DOMAENE = "projektierung";

/** La forme de ce qui est rangé. Elle change le jour où un lecteur d'avant ne
 *  saurait plus lire ce qu'un écrivain d'après range. */
export const SPEICHER_FORMAT = 1;

/** Borne propre d'un dossier rangé, en caractères JSON. Le cas d'école pèse
 *  environ 8 000 caractères une fois contrôlé ; au-delà de la borne, le
 *  dossier porte autre chose qu'un plan lu (un fichier, une image). */
export const DOSSIER_MAX_ZEICHEN = 200000;

/** Les refus que ces portes rendent, et eux seuls. Quatre sont ceux de
 *  `dossier.js`, repris sous le même code : le même refus garde le même nom. */
export const PROJEKTIERUNG_FEHLER = Object.freeze({
  AKTEUR_FEHLT: "akteur_fehlt", GRUND_FEHLT: "grund_fehlt", PLANER_PRUEFT: "planer_darf_nicht_pruefen", WERT_AUSSERHALB: "wert_ausserhalb_regel",
  ID_UNGUELTIG: "id_ungueltig", DOSSIER_UNGUELTIG: "dossier_ungueltig", DATEI_INHALT: "datei_inhalt_nicht_erlaubt", ZU_GROSS: "zu_gross",
  NICHT_GEFUNDEN: "nicht_gefunden", DOSSIER_UNLESBAR: "dossier_unlesbar", KONFLIKT: "konflikt", NICHT_FRISCH: "nicht_frisch_gelesen",
  FAMILIE_ABGESCHNITTEN: "familie_abgeschnitten", WERTE_UNGUELTIG: "werte_ungueltig", PARAMETER_UNBEKANNT: "parameter_unbekannt",
  REGELWERK_UNLESBAR: "regelwerk_unlesbar", KEINE_BERECHTIGUNG: "keine_berechtigung",
});
const F = PROJEKTIERUNG_FEHLER;

/** Où le domaine se lit. Aujourd'hui le KV, démo comprise ; la branche des
 *  tables entrera ici, après la démo, comme chez les domaines déjà câblés. */
export function projektierungBackend() {
  if (DEMO) return "kv";
  return "kv";
}

/** L'identifiant entre dans le nom de la clef : lettres, chiffres, tiret et
 *  souligné, 80 signes au plus. Ni joker de famille, ni séparateur. */
const ID_FORM = /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/;
export const dossierIdGueltig = (id) => typeof id === "string" && ID_FORM.test(id);
export const dossierKey = (id) => PROJEKTIERUNG_DOSSIER_PRAEFIX + id;

/** Un identifiant neuf, pour l'écran qui crée un dossier. */
export function dossierIdNeu() {
  return (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "pj-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}

const ZUSTAENDE = Object.values(ZUSTAND);
const jetztIso = () => new Date().toISOString();
const kopie = (wert) => JSON.parse(JSON.stringify(wert));
const istObjekt = (v) => v != null && typeof v === "object" && !Array.isArray(v);
const istText = (v) => typeof v === "string" && v.length > 0;
/** La personne qui agit, dans la forme du dossier : { id, name }. */
const wer = (akteur) => (akteur && akteur.id ? { id: String(akteur.id), name: akteur.name || "" } : null);
const person = (p) => (p && p.id ? { id: String(p.id), name: p.name || "" } : null);

const invalidiere = () => {
  try { queryClient.invalidateQueries({ queryKey: ["projektierung"] }); } catch { /* hors React */ }
};

/** La ligne au Verlauf de la maison : elle part, personne ne l'attend. Un
 *  journal muet ne défait pas une écriture faite. */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: PROJEKTIERUNG_DOMAENE, ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[projektierung] Verlauf", err); }
}

/** Lit une clef et dit si la lecture a atteint le magasin (hors ligne, `sGet`
 *  rend le miroir ou le repli : ce n'est pas une base pour écrire). */
async function lesen(key) {
  const wert = await sGet(key, null);
  return { wert, frisch: frischGelesen(key) };
}

/** Ce qui est rangé sous la clef d'un dossier : { format, revision, gespeichert, dossier }. */
const istHuelle = (h, id) => istObjekt(h) && Number.isInteger(h.revision) && h.revision >= 1
  && istObjekt(h.dossier) && h.dossier.id === id;

const standVon = (h) => ({ revision: h.revision, version: h.dossier.version, geaendert: h.dossier.geaendert });

/** Ce qui est rangé est-il ce que l'appelant a chargé ? `revision` se compare
 *  quand l'appelant la rend ; `version` et `geaendert`, toujours. */
const gleicherStand = (rangiert, geladen) => istObjekt(geladen)
  && rangiert.version === geladen.version && rangiert.geaendert === geladen.geaendert
  && (geladen.revision == null || rangiert.revision === geladen.revision);

/** Une date du Kopf telle que l'index la porte : { datum, uhrzeit } ou `null`. */
const kopfZeit = (z) => (istObjekt(z) && z.datum ? { datum: z.datum, uhrzeit: z.uhrzeit || null } : null);

/** La ligne d'index d'un dossier rangé : de quoi lister sans tout charger.
 *  Avec l'en-tête (`kopfAngaben` : BETRA, Betriebsstelle, Strecke, gueltigVon,
 *  gueltigBis, lesung, vorgaengerId, versionenGeprueft) pour la liste, la
 *  validité (`geltung` : { von, bis, vonZeit, bisZeit } en ISO, ou `null`) pour
 *  le tableau de bord et la puce de Schicht, et `beispiel` pour un cas d'école.
 *  Un Kopf illisible ne casse pas la liste : la ligne sort sans validité. */
const eintragVon = (h, haus = null) => {
  const d = h.dossier;
  const kopf = istObjekt(d.modell) && istObjekt(d.modell.kopf) ? d.modell.kopf : {};
  const sicher = (lesen, sonst) => { try { return lesen(); } catch { return sonst; } };
  const angaben = sicher(() => kopfAngaben(d), {});
  const g = sicher(() => geltung(kopf), null), bedarf = haus ? sicher(() => bedarfKurz(d, haus), null) : null;
  return {
    id: d.id, nummer: d.nummer, zustand: d.zustand, version: d.version,
    angelegt: d.angelegt, geaendert: d.geaendert,
    planer: person(d.planer), pruefer: person(d.pruefer),
    revision: h.revision, gespeichert: h.gespeichert,
    ...angaben, geltung: g, inKraft: kopfZeit(kopf.inKraft), ausserKraft: kopfZeit(kopf.ausserKraft),
    ...(istObjekt(d.modell) && d.modell.beispiel === true ? { beispiel: true } : {}), ...(haus ? { bedarf } : {}),   // der Materialbedarf für den Digitalen Zwilling (planBedarf1225.js) ; null : gerechnet, nichts zu melden
    ...(istObjekt(d.pruefPerson) && typeof d.pruefPerson.konto === "string" ? { pruefPerson: { konto: d.pruefPerson.konto } } : {}),   // F3 C19 : l'adresse de la cloche « pruefung » (jamais un nom)
  };
};

/** Die Regeln des Hauses für den Materialbedarf ; `null` : Schalter aus, dann rechnet niemand. */
const hausFuerBedarf = async () => { if (!planBedarfAn()) return null; try { const { wert } = await lesen(PROJEKTIERUNG_REGELWERK_KEY); return istRegelwerk(wert) ? wert.werte : {}; } catch { return {}; } };
/** Zeilen von vor dem 25.12. tragen noch keinen Bedarf : Für die Pläne, die der Wochenplan ab heute nennt, wird er aus dem Dossier gerechnet. Nur gelesen, nichts geschrieben ; ein nicht gelesenes Dossier bleibt, wie es ist. */
export async function bedarfNachlesen(eintraege, { weeks, heute }) {
  const offen = bedarfOffen(eintraege, { weeks, heute }); if (!offen.length) return eintraege; const haus = await hausFuerBedarf(); if (!haus) return eintraege;
  const je = new Map(await Promise.all(offen.map(async (e) => { try { const { wert } = await lesen(dossierKey(e.id)); return [e.id, istHuelle(wert, e.id) ? eintragVon(wert, haus).bedarf : undefined]; } catch { return [e.id, undefined]; } })));
  return eintraege.map((e) => (e && je.get(e.id) !== undefined ? { ...e, bedarf: je.get(e.id) } : e));
}
const istEintrag = (e) => istObjekt(e) && dossierIdGueltig(e.id);
const indexAus = (wert) => (Array.isArray(wert) ? wert.filter(istEintrag) : []);
const sortiert = (eintraege) => [...eintraege].sort((a, b) => {
  const x = String(a.geaendert || ""), y = String(b.geaendert || "");
  if (x !== y) return x < y ? 1 : -1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
});
const zustandKurz = (d) => `${d.zustand}/v${d.version}`;

/** Ce qui manque à un dossier pour être rangé. `null` = rien. Les règles du
 *  métier (états, contrôle à deux) sont celles de `dossier.js` ; la porte
 *  refuse seulement ce qui ne peut pas en être sorti. */
function dossierMangel(d) {
  const mangel = (feld) => ({ fehler: F.DOSSIER_UNGUELTIG, feld });
  if (!istObjekt(d)) return mangel("dossier");
  if (!dossierIdGueltig(d.id)) return { fehler: F.ID_UNGUELTIG };
  if (!istText(d.nummer)) return mangel("nummer");
  if (!ZUSTAENDE.includes(d.zustand)) return mangel("zustand");
  if (!Number.isInteger(d.version) || d.version < 1) return mangel("version");
  if (!istObjekt(d.modell) || !Array.isArray(d.modell.gleise)) return mangel("modell");
  if (!istText(d.angelegt)) return mangel("angelegt");
  if (!istText(d.geaendert)) return mangel("geaendert");
  if (!person(d.planer)) return mangel("planer");
  if (!Array.isArray(d.spur)) return mangel("spur");
  // Le PDF ne se range pas : nom et empreinte, rien d'autre.
  if (d.datei != null && (!istObjekt(d.datei) || Object.keys(d.datei).some((k) => k !== "name" && k !== "sha256")))
    return { fehler: F.DATEI_INHALT };
  const geprueft = d.zustand === ZUSTAND.GEPRUEFT || d.zustand === ZUSTAND.EXPORTIERT;
  if (geprueft && (!person(d.pruefer) || !istObjekt(d.gepruefterPlan))) return mangel("pruefer");
  // Vordruck 132.0118V10 : le Planer ne se contrôle pas lui-même.
  if (d.pruefer && gleichePerson(person(d.pruefer), person(d.planer))) return { fehler: F.PLANER_PRUEFT };
  return null;
}

/** Les réglages de la maison tels qu'ils se rangent : seulement des
 *  paramètres connus (`PARAMETER` de regelwerk.js, `PARAMETER_WEITERE` de
 *  weitereProjektierungen.js), dans leurs bornes. Une valeur `null` retire le
 *  réglage. */
function hausWerte(werte) {
  if (!istObjekt(werte)) return { fehler: F.WERTE_UNGUELTIG };
  const eigen = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const rein = {};
  // `ki` : l'aide KI en option (kiHilfe.js). Un seul réglage admis, `{ an: true|false }` ; absent = éteint.
  let ki;
  let bedarfHaus;
  for (const [k, v] of Object.entries(werte)) {
    if (k === "ki") {
      if (v == null) continue;
      if (!istObjekt(v) || Object.keys(v).length !== 1 || typeof v.an !== "boolean") return { fehler: F.WERTE_UNGUELTIG, parameter: k };
      ki = { an: v.an };
      continue;
    }
    // `bedarf` : les règles de la maison pour le matériel (bedarf.js `bedarfHausWerte`), dans leurs bornes.
    if (k === BEDARF_FELD) {
      const b = bedarfHausWerte(v);
      if (b.fehler) return { fehler: F.WERTE_UNGUELTIG, parameter: b.parameter };
      bedarfHaus = b.rein;
      continue;
    }
    if (!eigen(PARAMETER, k) && !eigen(PARAMETER_WEITERE, k)) return { fehler: F.PARAMETER_UNBEKANNT, parameter: k };
    if (v != null) rein[k] = v;
  }
  const verstoesse = [...regelwerk(rein).verstoesse, ...regelwerkWeitere(rein).verstoesse];
  if (verstoesse.length) return { fehler: F.WERT_AUSSERHALB, verstoesse };
  return { rein: { ...rein, ...(ki ? { ki } : {}), ...(bedarfHaus ? { [BEDARF_FELD]: bedarfHaus } : {}) } };
}

const LEERES_REGELWERK = Object.freeze({ werte: {}, version: 0, geaendert: null, von: null });
const istRegelwerk = (r) => istObjekt(r) && istObjekt(r.werte) && Number.isInteger(r.version) && r.version >= 1;

const roh = {
  // ──────────────────────────────────────────────────────────
  //  LECTURES — hors file, jamais refusées par la matrice d'écriture.
  // ──────────────────────────────────────────────────────────

  /** La liste légère des dossiers, le plus récemment modifié d'abord.
   *  Filtres facultatifs : le numéro du Sicherungsplan, l'état.
   *  Une clef absente est une liste vide ; le silence du magasin LÈVE. */
  async auflisten({ nummer = null, zustand = null } = {}) {
    const { wert, frisch } = await lesen(PROJEKTIERUNG_INDEX_KEY);
    const eintraege = sortiert(indexAus(wert))
      .filter((e) => (nummer == null || e.nummer === nummer) && (zustand == null || e.zustand === zustand));
    return { eintraege, frisch };
  },

  /** Un dossier, et le `stand` à rendre à `speichern` ou à `loeschen`. */
  async laden(id) {
    if (!dossierIdGueltig(id)) return { fehler: F.ID_UNGUELTIG };
    const { wert, frisch } = await lesen(dossierKey(id));
    if (wert == null) return { fehler: F.NICHT_GEFUNDEN, frisch };
    if (!istHuelle(wert, id)) return { fehler: F.DOSSIER_UNLESBAR };
    return { dossier: kopie(wert.dossier), stand: standVon(wert), frisch };
  },

  /** Les réglages de la maison : la couche `haus` de `regelwerk(haus, erkannt,
   *  dossier)`. Rien de rangé = aucun réglage, version 0 : les valeurs par
   *  défaut de `regelwerk.js` valent. */
  async regelwerkLesen() {
    const { wert, frisch } = await lesen(PROJEKTIERUNG_REGELWERK_KEY);
    if (wert == null) return { ...LEERES_REGELWERK, frisch };
    if (!istRegelwerk(wert)) return { fehler: F.REGELWERK_UNLESBAR };
    return { werte: kopie(wert.werte), version: wert.version, geaendert: wert.geaendert || null, von: person(wert.von), frisch };
  },

  // ──────────────────────────────────────────────────────────
  //  PORTE ① — RANGER UN DOSSIER (neuf : `stand` absent ; connu : le
  //  `stand` rendu par `laden` ou par l'écriture précédente).
  //
  //  @rueckweg loeschen
  // ──────────────────────────────────────────────────────────
  async speichern({ dossier, stand = null, akteur, rolle = null, zeit = null, weeks = null } = {}) {
    const von = wer(akteur);
    if (!von) return { fehler: F.AKTEUR_FEHLT };
    const mangel = dossierMangel(dossier);
    if (mangel) return mangel;
    const id = dossier.id;
    const key = dossierKey(id);

    // La relecture est DANS la file (`seriellesRepository`) : ce qui est lu
    // ici est ce que la porte précédente de cette page vient d'écrire.
    const index = await lesen(PROJEKTIERUNG_INDEX_KEY);
    const rangiert = await lesen(key);
    if (!index.frisch || !rangiert.frisch) return { fehler: F.NICHT_FRISCH };
    const alt = rangiert.wert;
    if (alt != null && !istHuelle(alt, id)) return { fehler: F.DOSSIER_UNLESBAR };

    // Le second clic, et le rejeu après une écriture d'index tombée : le
    // même contenu est déjà rangé. Rien ne se réécrit, rien ne se refuse.
    const inhalt = JSON.stringify(dossier);
    const gleicherInhalt = alt != null && JSON.stringify(alt.dossier) === inhalt;
    let huelle = alt;
    if (!gleicherInhalt) {
      if (alt == null && stand != null) return { fehler: F.NICHT_GEFUNDEN };
      if (alt != null && !gleicherStand(standVon(alt), stand)) return { fehler: F.KONFLIKT, gespeichert: standVon(alt) };
      if (alt != null && alt.dossier.nummer !== dossier.nummer) return { fehler: F.DOSSIER_UNGUELTIG, feld: "nummer" };
      if (alt != null && dossier.version < alt.dossier.version) return { fehler: F.DOSSIER_UNGUELTIG, feld: "version" };
      huelle = { format: SPEICHER_FORMAT, revision: alt ? alt.revision + 1 : 1, gespeichert: clean(zeit) || jetztIso(), dossier: JSON.parse(inhalt) };
      const zeichen = JSON.stringify(huelle).length;
      if (zeichen > DOSSIER_MAX_ZEICHEN) return { fehler: F.ZU_GROSS, zeichen, grenze: DOSSIER_MAX_ZEICHEN };
      await sSet(key, huelle);
    }

    const eintraege = indexAus(index.wert);
    const eintrag = eintragVon(huelle, await hausFuerBedarf());
    const eintragAlt = eintraege.find((e) => e.id === id) || null;
    const indexStimmt = eintragAlt != null && JSON.stringify(eintragAlt) === JSON.stringify(eintrag);
    if (gleicherInhalt && indexStimmt) return { dossier: kopie(huelle.dossier), stand: standVon(huelle), eintrag, unveraendert: true };
    if (!indexStimmt) await sSet(PROJEKTIERUNG_INDEX_KEY, [...eintraege.filter((e) => e.id !== id), eintrag]);

    const davor = gleicherInhalt ? eintragAlt : (alt ? alt.dossier : null);
    await spure({ aktion: "projektierung_dossier_gespeichert", akteur: von, rolle, ref: id,
      vorher: davor ? zustandKurz(davor) : null, nachher: zustandKurz(huelle.dossier),
      details: { nummer: huelle.dossier.nummer, zustand: huelle.dossier.zustand, version: huelle.dossier.version,
        revision: huelle.revision, neu: alt == null, wiederholt: gleicherInhalt,
        // Les gestes du dossier depuis l'état rangé, tels que sa propre trace les nomme.
        schritte: gleicherInhalt ? [] : dossier.spur.slice(alt ? alt.dossier.spur.length : 0).map((s) => s && s.aktion) } });
    const material = planBedarfAn() ? await materialAufgabeAbgleichen({ eintrag, weeks, rolle }) : null; invalidiere();   // « Material bereitstellen » bei der Materialwirtschaft (materialAufgabe1225.js)
    return { dossier: kopie(huelle.dossier), stand: standVon(huelle), eintrag, ...(material && material.fehler ? { materialFehlt: true } : {}) };
  },

  // ──────────────────────────────────────────────────────────
  //  PORTE ② — SUPPRIMER UN DOSSIER. Le motif est obligatoire, et le
  //  `stand` aussi : on ne supprime pas ce qu'un autre vient de modifier.
  //  Le magasin n'a pas de suppression : la clef reçoit `null`, comme les
  //  fichiers (`lib/files.js`), et la ligne du Verlauf garde l'identité.
  // ──────────────────────────────────────────────────────────
  async loeschen({ id, stand = null, grund = "", akteur, rolle = null } = {}) {
    const von = wer(akteur);
    if (!von) return { fehler: F.AKTEUR_FEHLT };
    if (!dossierIdGueltig(id)) return { fehler: F.ID_UNGUELTIG };
    if (!clean(grund)) return { fehler: F.GRUND_FEHLT };
    const key = dossierKey(id);
    const index = await lesen(PROJEKTIERUNG_INDEX_KEY);
    const rangiert = await lesen(key);
    if (!index.frisch || !rangiert.frisch) return { fehler: F.NICHT_FRISCH };
    const alt = rangiert.wert;
    const eintraege = indexAus(index.wert);
    const eintragAlt = eintraege.find((e) => e.id === id) || null;
    // Déjà parti, et l'index le sait : le second clic ne fait rien.
    if (alt == null && !eintragAlt) return { fehler: F.NICHT_GEFUNDEN };
    if (alt != null && !istHuelle(alt, id)) return { fehler: F.DOSSIER_UNLESBAR };
    if (alt != null && !gleicherStand(standVon(alt), stand)) return { fehler: F.KONFLIKT, gespeichert: standVon(alt) };

    if (alt != null) await sSet(key, null);
    // Le rejeu après une écriture d'index tombée arrive ici avec `alt` vide :
    // il ne reste que la ligne d'index à retirer.
    if (eintragAlt) await sSet(PROJEKTIERUNG_INDEX_KEY, eintraege.filter((e) => e.id !== id));
    const geloescht = alt ? eintragVon(alt) : eintragAlt;
    await spure({ aktion: "projektierung_dossier_geloescht", akteur: von, rolle, ref: id, grund: clean(grund),
      vorher: zustandKurz(geloescht), nachher: null,
      details: { nummer: geloescht.nummer, zustand: geloescht.zustand, version: geloescht.version,
        revision: geloescht.revision, datei: alt && alt.dossier.datei ? alt.dossier.datei : null } });
    if (planBedarfAn() && !eintraege.some((e) => e.id !== id && e.nummer === geloescht.nummer)) await materialAufgabeAbgleichen({ eintrag: geloescht, rolle, weg: true }); invalidiere();
    return { geloescht };
  },

  // ──────────────────────────────────────────────────────────
  //  PORTE ③ — REFAIRE L'INDEX DEPUIS LES DOSSIERS RANGÉS. Le dossier fait
  //  foi ; l'index n'en est que la copie. Hors ligne, la lecture de la
  //  famille LÈVE : un index refait depuis rien effacerait la liste.
  // ──────────────────────────────────────────────────────────
  async indexNeuAufbauen({ akteur, rolle = null } = {}) {
    const von = wer(akteur);
    if (!von) return { fehler: F.AKTEUR_FEHLT };
    const index = await lesen(PROJEKTIERUNG_INDEX_KEY);
    if (!index.frisch) return { fehler: F.NICHT_FRISCH };
    const { zeilen, abgeschnitten } = await sGetPraefix(PROJEKTIERUNG_DOSSIER_PRAEFIX);
    if (abgeschnitten) return { fehler: F.FAMILIE_ABGESCHNITTEN };
    const haus = await hausFuerBedarf(), neu = sortiert(zeilen
      .filter((z) => istHuelle(z.wert, z.key.slice(PROJEKTIERUNG_DOSSIER_PRAEFIX.length)))
      .map((z) => eintragVon(z.wert, haus)));
    const alt = sortiert(indexAus(index.wert));
    if (JSON.stringify(alt) === JSON.stringify(neu)) return { eintraege: neu, unveraendert: true };
    await sSet(PROJEKTIERUNG_INDEX_KEY, neu);
    await spure({ aktion: "projektierung_index_neu_aufgebaut", akteur: von, rolle, ref: PROJEKTIERUNG_INDEX_KEY,
      vorher: String(alt.length), nachher: String(neu.length),
      details: { vorher: alt.length, nachher: neu.length,
        unlesbar: zeilen.filter((z) => z.wert != null).length - neu.length } });
    invalidiere();
    return { eintraege: neu };
  },

  // ──────────────────────────────────────────────────────────
  //  PORTE ④ — LES RÉGLAGES DE LA MAISON. `werte` remplace la couche
  //  entière ; `version` est celle que `regelwerkLesen` a rendue (0 quand
  //  rien n'était rangé). Une clef inconnue ou une valeur hors des bornes
  //  de `regelwerk.js` est refusée : rien ne s'écrit.
  //  Le motif (`grund`) est obligatoire, et il part au Verlauf.
  //
  //  @rueckweg regelwerkZuruecksetzen
  // ──────────────────────────────────────────────────────────
  async regelwerkSpeichern({ werte, version = null, grund = "", akteur, rolle = null, zeit = null } = {}) {
    const von = wer(akteur);
    if (!von) return { fehler: F.AKTEUR_FEHLT };
    if (!clean(grund)) return { fehler: F.GRUND_FEHLT };
    const geprueft = hausWerte(werte);
    if (geprueft.fehler) return geprueft;
    const rangiert = await lesen(PROJEKTIERUNG_REGELWERK_KEY);
    if (!rangiert.frisch) return { fehler: F.NICHT_FRISCH };
    if (rangiert.wert != null && !istRegelwerk(rangiert.wert)) return { fehler: F.REGELWERK_UNLESBAR };
    const alt = rangiert.wert || LEERES_REGELWERK;
    const gleicherInhalt = JSON.stringify(alt.werte) === JSON.stringify(geprueft.rein);
    if (gleicherInhalt) return { werte: kopie(alt.werte), version: alt.version, geaendert: alt.geaendert || null, von: person(alt.von), unveraendert: true };
    if (version !== alt.version) return { fehler: F.KONFLIKT, gespeichert: { version: alt.version, geaendert: alt.geaendert || null } };
    const neu = { format: SPEICHER_FORMAT, werte: geprueft.rein, version: alt.version + 1, geaendert: clean(zeit) || jetztIso(), von };
    await sSet(PROJEKTIERUNG_REGELWERK_KEY, neu);
    await spure({ aktion: "projektierung_regelwerk_gespeichert", akteur: von, rolle, ref: PROJEKTIERUNG_REGELWERK_KEY,
      grund: clean(grund), vorher: JSON.stringify(alt.werte), nachher: JSON.stringify(neu.werte),
      details: { version: neu.version, vorher: alt.werte, nachher: neu.werte } });
    invalidiere();
    return { werte: kopie(neu.werte), version: neu.version, geaendert: neu.geaendert, von };
  },

  // ──────────────────────────────────────────────────────────
  //  PORTE ⑤ — LE CHEMIN DE RETOUR DES RÉGLAGES : la maison revient aux
  //  valeurs par défaut de `regelwerk.js`. Motif obligatoire ; la version
  //  continue de monter, pour qu'un écran périmé se voie refuser.
  // ──────────────────────────────────────────────────────────
  async regelwerkZuruecksetzen({ version = null, grund = "", akteur, rolle = null, zeit = null } = {}) {
    const von = wer(akteur);
    if (!von) return { fehler: F.AKTEUR_FEHLT };
    if (!clean(grund)) return { fehler: F.GRUND_FEHLT };
    const rangiert = await lesen(PROJEKTIERUNG_REGELWERK_KEY);
    if (!rangiert.frisch) return { fehler: F.NICHT_FRISCH };
    if (rangiert.wert != null && !istRegelwerk(rangiert.wert)) return { fehler: F.REGELWERK_UNLESBAR };
    const alt = rangiert.wert || LEERES_REGELWERK;
    // Rien n'est réglé : il n'y a rien à reprendre, et la porte le dit.
    if (!Object.keys(alt.werte).length) return { werte: {}, version: alt.version, geaendert: alt.geaendert || null, von: person(alt.von), unveraendert: true };
    if (version !== alt.version) return { fehler: F.KONFLIKT, gespeichert: { version: alt.version, geaendert: alt.geaendert || null } };
    const neu = { format: SPEICHER_FORMAT, werte: {}, version: alt.version + 1, geaendert: clean(zeit) || jetztIso(), von };
    await sSet(PROJEKTIERUNG_REGELWERK_KEY, neu);
    await spure({ aktion: "projektierung_regelwerk_zurueckgesetzt", akteur: von, rolle, ref: PROJEKTIERUNG_REGELWERK_KEY,
      grund: clean(grund), vorher: JSON.stringify(alt.werte), nachher: JSON.stringify(neu.werte),
      details: { version: neu.version, vorher: alt.werte } });
    invalidiere();
    return { werte: {}, version: neu.version, geaendert: neu.geaendert, von };
  },
};

export const _projektierungRepositoryRoh = roh;

// Écritures SÉRIALISÉES sur la clef de l'index (une file pour tout le domaine :
// deux écritures de cette page ne se chevauchent pas, la seconde relit ce que
// la première a rangé), et garde de droit EN CLAIR. Le refus de la garde prend
// la forme du magasin : une valeur, pas une exception.
export const projektierungRepository = seriellesRepository(PROJEKTIERUNG_INDEX_KEY, roh, {
  nurLesen: ["auflisten", "laden", "regelwerkLesen"],
  wache: torWache("plan"),
  verweigert: (grund) => ({ fehler: F.KEINE_BERECHTIGUNG, grund }),
});
