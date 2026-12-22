// ============================================================
//  V2 · LAGE · auftragArt1222.js (C2-PS-KONZEPT-ENTSCHEIDUNG-2, mission 2, 22.12.2026) — LA RÉPONSE 1 « Was müssen wir
//  zusichern? » LIT ENFIN L'ART DES AUFTRAGS (concept ch. 2 Q1 : commande ferme, enveloppe contractuelle, besoin demandé,
//  hypothèse commerciale). Source : la RPC public.konzept_auftrag_je_projekt() (migration 20261222130000), une ligne par
//  projet non archivé de state:projekte (numéros, chantiers) avec l'Art saisie dans l'écran Projekte (table projekt_auftrag).
//  Clé planspiel:konzept_auftrag_daten_1222, livrée AUS : `auftragArtAn` faux → l'appelant ne change rien (à l'octet).
//  Rien n'est deviné : Einsatz sans projet ou projet sans Art → « nicht hinterlegt » ; deux projets d'Art différente pour
//  le même Einsatz → « Projekt nicht eindeutig » ; RPC refusée ou absente → « nicht gelesen ». Aucune écriture.
//  La lecture elle-même : anschluss/auftragLesen1222.js (ce dossier ne parle jamais à la base). PUR ici.
//  Les mots des Arts sont ceux de modell/auftrag.js (AUFTRAGSART_TEXT).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { AUFTRAGSARTEN, AUFTRAGSART_TEXT } from "../../modell/auftrag.js";

export const AUFTRAG_ART_SCHALTER = "planspiel:konzept_auftrag_daten_1222";
export const auftragArtAn = (an = schalterAn) => { try { return an(AUFTRAG_ART_SCHALTER) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v)).trim();
const norm = (v) => txt(v).toLowerCase();

/** Le Kasten d'un Einsatz (`engagementId` = « semaine|Kasten|jour », personal/lesen/wocheLesen.js) → ses numéros.
 *  `weeks` : le Wochenplan du relais (appStand), décodé (days = objets) ou compact (d = tableaux : 2 = A-Nr, 10 = Projekt-Nr). */
export function einsatzNummern(engagementId, weeks) {
  const teile = String(engagementId || "").split("|");
  if (teile.length !== 3) return null;
  const w = (Array.isArray(weeks) ? weeks : []).find((x) => x && x.tag === teile[0]);
  const b = w && Array.isArray(w.blocks) ? w.blocks[Number(teile[1])] : null;
  if (!b) return null;
  const d = Number(teile[2]), T = (b.days || b.d || [])[d];
  return Array.isArray(T) ? { anr: norm(T[2]), pnr: norm(T[10]) } : { anr: norm(T && T.anr), pnr: norm(T && T.pnr) };
}

/** Les projets d'un Einsatz : LA règle de l'app (projekte/einsatzProjekt.js#einsatzProjektLos, le banc prouve l'égalité) —
 *  Projekt-Nr d'un Los d'abord ; sinon Projekt-Nr du projet, A-Nummer ou nom de la Baustelle. Jamais par le client. */
export function projekteFuerEinsatz(e, zeilen) {
  const l = (Array.isArray(zeilen) ? zeilen : []).filter((z) => z && txt(z.projekt_kv_id));
  const hat = (liste, x) => !!x && (Array.isArray(liste) ? liste : []).some((y) => norm(y) === x);
  const los = e.pnr ? l.flatMap((z) => (Array.isArray(z.los_nrn) ? z.los_nrn : []).filter((n) => norm(n) === e.pnr).map(() => z)) : [];
  if (los.length) return los;
  return l.filter((z) => (!!e.pnr && norm(z.pnr) === e.pnr) || hat(z.anrs, e.anr) || hat(z.baustellen, e.baustelle));
}

/** L'Art d'un Einsatz : la clé d'Art, « leer » (projet trouvé ou non, rien saisi) ou « mehrdeutig » (Arts différentes). */
export function artFuerEinsatz(v, zeilen, weeks = []) {
  const n = einsatzNummern(v && v.engagementId, weeks) || { pnr: "", anr: "" };
  const arten = new Set(projekteFuerEinsatz({ ...n, baustelle: norm(v && v.baustelle) }, zeilen).map((z) => (AUFTRAGSARTEN.includes(z.auftragsart) ? z.auftragsart : null)));
  if (arten.size > 1) return "mehrdeutig";
  const [a] = [...arten];
  return a || "leer";
}

/** Les Einsätze uniques de la liste de la Lage (einsatzListe : gruppen[].eintraege). */
function einsaetze(liste) {
  const gesehen = new Set(), out = [];
  for (const g of liste && Array.isArray(liste.gruppen) ? liste.gruppen : []) {
    for (const v of Array.isArray(g && g.eintraege) ? g.eintraege : []) {
      const id = v && v.id != null ? String(v.id) : null;
      if (id && gesehen.has(id)) continue;
      if (id) gesehen.add(id);
      out.push(v);
    }
  }
  return out;
}

/**
 * Le texte « Art des Auftrags … » de la réponse 1.
 * @param liste    einsatzListe de la Lage
 * @param lesung   { gelesen: boolean, zeilen: [] } (null → nicht gelesen)
 * @param weeks    le Wochenplan du relais (Projekt-Nr et A-Nummer de chaque Kasten)
 */
export function artZeile(liste, lesung, weeks = []) {
  if (!lesung || lesung.gelesen !== true) return "Art des Auftrags: nicht gelesen";
  const zahl = new Map();
  for (const v of einsaetze(liste)) { const a = artFuerEinsatz(v, lesung.zeilen, weeks); zahl.set(a, (zahl.get(a) || 0) + 1); }
  if (!zahl.size) return "Art des Auftrags: keine Einsätze";
  const teile = [];
  for (const a of AUFTRAGSARTEN) if (zahl.get(a)) teile.push(`${zahl.get(a)} ${AUFTRAGSART_TEXT[a]}`);
  if (zahl.get("mehrdeutig")) teile.push(`${zahl.get("mehrdeutig")} Projekt nicht eindeutig`);
  if (zahl.get("leer")) teile.push(`${zahl.get("leer")} nicht hinterlegt`);
  return `Art des Auftrags: ${teile.join(", ")}`;
}
