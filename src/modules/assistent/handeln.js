// ============================================================
//  SMART JA5 · 12.11.2026 — AGIR AVEC OUI : SCHICHT, ANTRAG, RELANCE PRÉPARÉS
//  (PLAN-SMART-1112 §5.c JA5 ; V5 §7.2 « rien ne part sans un oui »).
//
//  CE QUI EXISTAIT. Le catalogue des ordres (`lib/assistent/auftragKatalog.js`)
//  savait déjà écrire une personne au plan (`plan-schreiben`, porte
//  `planSchreiben`, retour `planZuruecknehmen`) et relancer (`erinnern`,
//  porte `sende`) après un oui ; le Mitarbeiter ne pouvait qu'OUVRIR le
//  formulaire du congé (`urlaub-beantragen`, niveau « zeigen »).
//
//  CE QUE CE FICHIER AJOUTE, derrière `read_from["josan.handeln"]` :
//   · un BROUILLON lisible avant le oui (`entwurf` : qui, où, quand, quoi) ;
//   · les CONTRÔLES montrés avant le oui (`pruefungen`) : l'Arbeitszeit
//     (ArbZG) quand l'hôte offre `arbzgVorschau` (handelnTueren.js, porte
//     JA4 allumée), sinon « hier nicht geprüft » ; le Zwilling, dit « nicht
//     simuliert » tant que la simulation (CH9) n'existe pas — jamais inventé ;
//     le destinataire d'une relance, résolu ou non ;
//   · un contrôle qui REFUSE bloque le oui (`blockiert`) : rien ne peut partir ;
//   · le brouillon « wartet auf Ja » est noté au livre des ordres (Lage,
//     Kompass du profil) ; il se solde sur le oui, il est écarté sur le non ;
//   · le congé du Mitarbeiter devient un brouillon à oui QUAND l'hôte offre
//     la porte `antragVorbereiten` (handelnTueren.js) : le oui OUVRE le
//     formulaire Urlaub, la personne envoie elle-même ; sans la porte, rien ne
//     change.
//  L'écriture et le retour arrière restent ceux d'aujourd'hui
//  (`auftragAusfuehren`, `rueckgaengigAusfuehren`) : 0 écriture sans oui.
//
//  AUS (défaut) : `handelnBefehl` rend le befehl LUI-MÊME, au bit près.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";
import { STUFE, auftragNeu, auftragMerken, auftragSetzen, STAND } from "../../lib/assistent/auftraege.js";

export const HANDELN_SCHALTER = "josan.handeln";
export const HANDELN_ART = Object.freeze({ SCHICHT: "schicht", ANTRAG: "antrag", NACHFASSEN: "nachfassen" });
export const ANTRAG_TUER = "antragVorbereiten";

export function handelnAn(karte = null) {
  try { const k = karte || readFromKarte(); return !!k && k[HANDELN_SCHALTER] === "ein"; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v)).trim();
const zeitWort = (z) => {
  if (!z) return "";
  if (typeof z === "string") return z;
  if (z.datum) return [z.datum.tag, z.datum.monat, z.datum.jahr].filter((x) => x != null).join(".");
  if (z.iso) return z.iso;
  if (z.kw != null) return `KW ${z.kw}`;
  return "";
};

/** L'état d'un contrôle. `offen` n'est ni un oui ni un non : il se dit. */
export const PRUEFUNG = Object.freeze({ OK: "ok", VERWEIGERT: "verweigert", OFFEN: "offen" });

function artVon(befehl) {
  const id = txt(befehl && befehl.auftrag && befehl.auftrag.id) || txt(befehl && befehl.id);
  if (id === "plan-schreiben") return HANDELN_ART.SCHICHT;
  if (id === "erinnern" || id === "verfuegbarkeit-fragen") return HANDELN_ART.NACHFASSEN;
  if (id === "urlaub-beantragen") return HANDELN_ART.ANTRAG;
  return null;
}

/**
 *  LE BROUILLON ET SES CONTRÔLES.
 *  @param befehl  ce que `auftragAusSatz` a rendu.
 *  @param opt.tueren  les portes de l'hôte (pour `empfaengerFuer`, `arbzgVorschau`, `antragVorbereiten`).
 *  @returns le befehl LUI-MÊME si AUS ou s'il n'est pas un des trois gestes ;
 *           sinon `{ ...befehl, auftrag, entwurf, pruefungen, blockiert, wartetAufJa: true }`.
 */
export async function handelnBefehl(befehl, { tueren = null, karte = null } = {}) {
  if (!befehl || !handelnAn(karte)) return befehl;
  const art = artVon(befehl);
  if (!art) return befehl;
  const t = tueren && typeof tueren === "object" ? tueren : {};
  const l = befehl.lesart || {};
  const pruefungen = [];
  let auftrag = befehl.auftrag || null;
  let zeilen = [];

  if (art === HANDELN_ART.SCHICHT) {
    if (!auftrag) return befehl;   // ce qui manque (personne, porte) se dit déjà par `fehlt`
    const a = (auftrag.schritte[0] && auftrag.schritte[0].args) || {};
    zeilen = [["Person", txt(a.person)], ["Baustelle", txt(a.ort)], ["Wann", zeitWort(a.zeit)], ["Funktion", txt(a.funktion)]].filter(([, w]) => w);
    if (typeof t.arbzgVorschau === "function") {
      const r = await Promise.resolve().then(() => t.arbzgVorschau(a)).catch(() => null);
      const u = txt(r && r.urteil);
      pruefungen.push({ art: "arbzg", stand: u === "verweigert" ? PRUEFUNG.VERWEIGERT : (u === "frei" || u === "hinweis") ? PRUEFUNG.OK : PRUEFUNG.OFFEN,
        text: u === "verweigert" ? (txt(r && r.grund) || "Arbeitszeitgesetz: so nicht erlaubt.") : u ? "Arbeitszeitgesetz geprüft." : "Arbeitszeitgesetz: nicht bewertet." });
    } else {
      pruefungen.push({ art: "arbzg", stand: PRUEFUNG.OFFEN, text: "Arbeitszeitgesetz: hier nicht geprüft (die ArbZG-Tür ist aus)." });
    }
    pruefungen.push({ art: "zwilling", stand: PRUEFUNG.OFFEN, text: "Zwilling: nicht simuliert (die Simulation gibt es noch nicht)." });
  }

  if (art === HANDELN_ART.NACHFASSEN) {
    if (!auftrag) return befehl;
    const a = (auftrag.schritte[0] && auftrag.schritte[0].args) || {};
    zeilen = [["An", txt(a.an)], ["Betreff", txt(a.betreff)], ["Wann", txt(a.zeit)]].filter(([, w]) => w);
    let adresse = null;
    if (typeof t.empfaengerFuer === "function") { try { adresse = await t.empfaengerFuer(txt(a.an)); } catch { adresse = null; } }
    pruefungen.push(adresse
      ? { art: "empfaenger", stand: PRUEFUNG.OK, text: "Empfänger gefunden." }
      : { art: "empfaenger", stand: PRUEFUNG.VERWEIGERT, text: "Empfänger unbekannt: niemand bekäme die Nachricht." });
  }

  if (art === HANDELN_ART.ANTRAG) {
    if (typeof t[ANTRAG_TUER] !== "function") return befehl;   // sans la porte de l'hôte : le formulaire, comme avant
    const von = zeitWort(l.zeit);
    zeilen = [["Antrag", "Urlaub"], ["Wann", von]].filter(([, w]) => w);
    // AUDIT2-1113 A2-outils-05 — DÉCISION DU PROPRIÉTAIRE 13.11 05:00Z : sans date, le formulaire Urlaub
    //  S'OUVRE et le MA y choisit ses dates. Le contrôle ne refuse plus : il dit où se choisit le jour.
    if (!von) pruefungen.push({ art: "zeit", stand: PRUEFUNG.OFFEN, text: "Ohne Datum: du wählst die Tage im Formular." });
    auftrag = {
      id: "antrag-vorbereiten", titel: "Urlaubsformular öffnen", stufe: STUFE.AUSFUEHREN,
      schritte: [{ porte: ANTRAG_TUER, args: { art: "urlaub", zeit: l.zeit || null }, text: "Das Urlaubsformular öffnen" }],
      vorschau: ["Das Urlaubsformular öffnen", "Du trägst den Tag ein und schickst den Antrag selbst ab"],
    };
  }

  const blockiert = pruefungen.some((p) => p.stand === PRUEFUNG.VERWEIGERT);
  return { ...befehl, titel: befehl.titel || (auftrag && auftrag.titel), auftrag, entwurf: { art, zeilen }, pruefungen, blockiert, wartetAufJa: true };
}

/** Le brouillon entre au livre des ordres : « wartet auf Ja » (Lage, Kompass).
 *  Rend l'id de la ligne, ou `null`. Rien de la maison n'est écrit. */
export function entwurfMerken(speicher, befehl, { akteur = null, frage = null, jetzt = null } = {}) {
  if (!befehl || !befehl.wartetAufJa || !befehl.auftrag) return null;
  const e = auftragNeu({ titel: "Entwurf: " + txt(befehl.auftrag.titel), stufe: STUFE.VORBEREITEN, person: akteur, frage, zeit: jetzt });
  if (e.refus) return null;
  return auftragMerken(speicher, e) ? e.id : null;
}

/** Le oui ou le non solde la ligne « wartet auf Ja ». */
export function entwurfSchliessen(speicher, id, ja, jetzt = null) {
  if (!id) return null;
  return auftragSetzen(speicher, id, ja ? STAND.ERLEDIGT : STAND.VERWORFEN, ja ? null : "Nein gesagt.", jetzt);
}

/** AUDIT2-1113 A2-outils-04 : après le « Ja », la ligne du brouillon prend l'état RÉEL du
 *  lauf — ERLEDIGT s'il a abouti, GESCHEITERT (avec son motif) sinon. Elle disait toujours
 *  « Erledigt », même quand la porte, l'ArbZG ou le destinataire avaient refusé. */
export function entwurfNachLauf(speicher, id, lauf, jetzt = null) {
  if (!id) return null;
  if (lauf && lauf.ok) return entwurfSchliessen(speicher, id, true, jetzt);
  const r = lauf && lauf.refus;
  const grund = (r && typeof r === "object" ? (r.text || r.grund) : r) || "Nicht ausgeführt.";
  return auftragSetzen(speicher, id, STAND.GESCHEITERT, String(grund), jetzt);
}
