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
//
//  SUITE (12.11.2026, RAPPORT m2-josan-suite G1, G2, G4), toujours derrière
//  `josan.handeln` :
//   · G1 — la Schicht préparée est SIMULÉE sur le Zwilling quand l'hôte offre
//     `zwillingVorschau` (handelnTueren.js, avec `smart.zwilling_woche`) :
//     « Simuliert auf dem Zwilling : n Konflikte », motifs nommés. Montré, pas
//     bloquant : seul l'ArbZG bloque. Sans la porte : la phrase d'avant.
//   · G2 — `wartendeEntwuerfe(liste)` lit les brouillons « wartet auf Ja » du
//     livre des ordres pour la carte des tâches de la Lage (le Kompass).
//   · G4 — une relance qui parle d'une ABSENCE (krank, fällt aus…) propose,
//     dans le même brouillon, d'ouvrir la Ersatz-Kette (`ketteStarten`),
//     quand l'hôte offre cette porte. Rien ne part sans le oui.
// ============================================================
import { readFromKarte, schalterAn } from "../../data/backendFlag.js";
import { STUFE, auftragNeu, auftragMerken, auftragSetzen, STAND, ENTWURF_PRAEFIX } from "../../lib/assistent/auftraege.js"; import { gefallenerSchritt, laufOffen } from "../../lib/assistent/auftragLauf.js";
import { anzeigeTag } from "../../lib/dates.js"; import { arbzgRegelungAn } from "./arbzgRegelung.js";   // HOTFIX 13.11 : la Arbeitszeitregelung

export const HANDELN_SCHALTER = "josan.handeln";
export const HANDELN_ART = Object.freeze({ SCHICHT: "schicht", ANTRAG: "antrag", NACHFASSEN: "nachfassen" });
export const ANTRAG_TUER = "antragVorbereiten";
/** La porte du Zwilling (G1) et celle de la Kette (G4), offertes par l'hôte. */
export const ZWILLING_TUER = "zwillingVorschau";
export const KETTE_TUER = "ketteStarten";
/** Le préfixe des brouillons au livre des ordres (`entwurfMerken`). */
export { ENTWURF_PRAEFIX };
/** Les phrases du Zwilling dans le brouillon (règle S74 : le nombre voyage à côté). */
export const ZWILLING_TEXT = Object.freeze({
  ALT: "Zwilling: nicht simuliert (die Simulation gibt es noch nicht).",
  SIMULIERT: "Simuliert auf dem Zwilling",
  NICHT_GELESEN: "Zwilling: nicht beurteilbar — der Wochenplan oder die Stammdaten wurden nicht gelesen.",
});
/** G4 : les mots d'une absence dans la phrase. */
const ABWESEND = /\b(krank|krankgemeldet|krankmeldung|f(ä|ae)llt\s+aus|ausgefallen|abwesend|nicht\s+da)\b/i;

export function handelnAn(karte = null) {
  try { const k = karte || readFromKarte(); return !!k && k[HANDELN_SCHALTER] === "ein"; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v)).trim();
const zeitWort = (z) => {
  if (!z) return "";
  if (typeof z === "string") return z;
  if (z.datum) return [z.datum.tag, z.datum.monat, z.datum.jahr].filter((x) => x != null).join(".");
  if (z.iso) return schalterAn("josan:zwilling_eins_1223") === true ? anzeigeTag(z.iso) : z.iso;   // « Wann 25.12.2026 », jamais « 2026-12-25 » (S1-FRAGEN, AUS : comme hier)
  if (z.kw != null) return `KW ${z.kw}`;
  return "";
};

/** L'état d'un contrôle. `offen` n'est ni un oui ni un non : il se dit. */
export const PRUEFUNG = Object.freeze({ OK: "ok", VERWEIGERT: "verweigert", OFFEN: "offen" });

function artVon(befehl) {
  const id = txt(befehl && befehl.auftrag && befehl.auftrag.id) || txt(befehl && befehl.id);
  if (id === "plan-schreiben") return HANDELN_ART.SCHICHT;
  if (id === "erinnern" || id === "verfuegbarkeit-fragen" || (id === "nachricht-senden" && nachrichtVorabAn())) return HANDELN_ART.NACHFASSEN;   // SMART-FIN-1121 lot 7
  if (id === "urlaub-beantragen" || ANTRAG_ARTEN_IDS.includes(id)) return HANDELN_ART.ANTRAG;   // G3 : krank-melden, material-anfragen (josan.antrag_arten)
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
  const pruefungen = (() => { try { const k = karte || readFromKarte(); return !!k && k["josan:eine_skala_1213"] === "an"; } catch { return false; } })() ? (Array.isArray(befehl.pruefungen) ? befehl.pruefungen.filter((p) => p && p.art === "autonomie") : []) : [];   // J2 13.12 (tableau C l. 350) : le contrôle de l'échelle unique reste dans l'aperçu (AUS : liste neuve, comme hier)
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
    } else if (arbzgRegelungAn(t.arbzgSchalter || null)) {   // HOTFIX 13.11 : Arbeitszeitregelung AUS → aucune ligne ArbZG
      pruefungen.push({ art: "arbzg", stand: PRUEFUNG.OFFEN, text: "Arbeitszeitgesetz: hier nicht geprüft (die ArbZG-Tür ist aus)." });
    }
    if (typeof t.planVorab === "function") { const v = await Promise.resolve().then(() => t.planVorab(a)).catch(() => null); if (v && v.ok === false && v.refus && txt(v.refus.text)) pruefungen.push({ art: "plan", stand: PRUEFUNG.VERWEIGERT, text: /[.!?]$/u.test(txt(v.refus.text)) ? txt(v.refus.text) : `Nicht möglich, wegen: ${txt(v.refus.text)}` }); if (v && v.ok && v.neueZeile) { zeilen = [...zeilen.filter(([k]) => k !== "Funktion"), ["Funktion", txt(v.funktion)], ["Platz", "eine neue Zeile in der Schicht"]]; } } if (!txt(a.person) || pruefungen.some((x) => x.art === "plan")) { /* der Plan lehnt schon ab : dann gibt es nichts zu simulieren (S5 24.12) ;  sans nom, rien à simuler : la carte dit seulement qu'il manque un nom */ } else if (typeof t[ZWILLING_TUER] === "function") {   // SMART-FIN-1121 lot 3 : le refus du plan avant le oui (porte offerte sous josan:plan_vorab_1121) — sur UNE ligne, les registres de liens comptent les lignes
      const z = await Promise.resolve().then(() => t[ZWILLING_TUER](a)).catch(() => null);
      pruefungen.push(zwillingPruefung(z));
    } else {
      pruefungen.push({ art: "zwilling", stand: PRUEFUNG.OFFEN, text: ZWILLING_TEXT.ALT });
    }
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
    const k = txt(auftrag.id) === "nachricht-senden" && nachrichtVorabAn() ? null : ketteVorschlag(befehl, l, t, txt(a.an) || txt(l.person));   // lot 7 : un message ne gagne aucune étape
    if (k) {
      auftrag = { ...auftrag, schritte: [...auftrag.schritte, k.schritt],
        ...(Array.isArray(auftrag.vorschau) ? { vorschau: [...auftrag.vorschau, k.schritt.text] } : null) };
      zeilen = [...zeilen, ["Danach", k.zeile]];
    }
  }

  if (art === HANDELN_ART.ANTRAG) { const aa = antragArtFuer(befehl, karte); if (!aa) return befehl;   // G3 : AUS josan.antrag_arten → Krank/Material restent le formulaire d'hier
    if (typeof t[ANTRAG_TUER] !== "function") return befehl;   // sans la porte de l'hôte : le formulaire, comme avant
    const von = zeitWort(l.zeit);
    zeilen = aa.zeilen(von);
    if (!von && aa.datumPflicht) pruefungen.push({ art: "zeit", stand: PRUEFUNG.OFFEN, text: "Ohne Datum: du wählst die Tage im Formular." });   // AUDIT2-1113 A2-outils-05 — décision du propriétaire 13.11 05:00Z : sans date, le formulaire Urlaub s'ouvre et le MA y choisit ses dates
    auftrag = aa.auftrag(l);
  }

  const blockiert = pruefungen.some((p) => p.stand === PRUEFUNG.VERWEIGERT);
  return { ...befehl, titel: befehl.titel || (auftrag && auftrag.titel), auftrag, entwurf: { art, zeilen }, pruefungen, blockiert, wartetAufJa: true };
}

/** G1 — le contrôle « zwilling » tiré de ce que la porte a rendu.
 *  `null` / non lu : « nicht beurteilbar », jamais « 0 Konflikte ». */
export function zwillingPruefung(z) {
  if (!z || !z.gelesen || typeof z.anzahl !== "number") {
    return { art: "zwilling", stand: PRUEFUNG.OFFEN, text: ZWILLING_TEXT.NICHT_GELESEN };
  }
  const liste = (x) => (Array.isArray(x) ? x.map(txt).filter(Boolean) : []);
  return {
    art: "zwilling", stand: z.anzahl ? PRUEFUNG.OFFEN : PRUEFUNG.OK, text: ZWILLING_TEXT.SIMULIERT,
    zahl: z.anzahl, gruende: liste(z.gruende), unsicher: liste(z.unsicher), vorbehalt: liste(z.vorbehalt),
  };
}

/** G4 — l'étape Kette proposée avec une relance qui parle d'une absence.
 *  `null` sans la porte, sans personne, ou sans mot d'absence dans la phrase. */
export function ketteVorschlag(befehl, l, t, person) {
  if (!t || typeof t[KETTE_TUER] !== "function" || !person) return null;
  const satz = [l && l.roh, befehl && befehl.satz, befehl && befehl.frage].map(txt).join(" ");
  if (!ABWESEND.test(satz)) return null;
  return {
    schritt: { porte: KETTE_TUER, args: { kette: "abwesenheit", person, zeit: (l && l.zeit) || null },
      text: "Die Ersatz-Kette für die ausgefallene Person öffnen" },
    zeile: "Ersatz-Kette öffnen",
  };
}

/** G2 — les brouillons qui attendent un oui, pour la carte des tâches.
 *  `liste` : le livre des ordres lu (`l.auftraege.liste`). Rend `[]` si rien,
 *  `null` si la liste n'est pas lue. Le plus ancien d'abord. */
export function wartendeEntwuerfe(liste) {
  if (!Array.isArray(liste)) return null;
  return liste
    .filter((e) => e && txt(e.stufe) === STUFE.VORBEREITEN && txt(e.stand) === STAND.OFFEN && txt(e.titel).startsWith(ENTWURF_PRAEFIX.trim()))
    .map((e) => ({ id: e.id, titel: txt(e.titel).slice(ENTWURF_PRAEFIX.trim().length).trim(), seit: e.zeit || null }))
    .sort((x, y) => txt(x.seit).localeCompare(txt(y.seit)));
}

/** Le brouillon entre au livre des ordres : « wartet auf Ja » (Lage, Kompass).
 *  Rend l'id de la ligne, ou `null`. Rien de la maison n'est écrit. */
export function entwurfMerken(speicher, befehl, { akteur = null, frage = null, jetzt = null } = {}) {
  if (!befehl || !befehl.wartetAufJa || !befehl.auftrag) return null;
  const e = auftragNeu({ titel: ENTWURF_PRAEFIX + txt(befehl.auftrag.titel), stufe: STUFE.VORBEREITEN, person: akteur, frage, zeit: jetzt });
  if (e.refus) return null;
  return auftragMerken(speicher, e) ? e.id : null;
}

/** Le oui ou le non solde la ligne « wartet auf Ja ». */
export function entwurfSchliessen(speicher, id, ja, jetzt = null) {
  if (!id) return null;
  return auftragSetzen(speicher, id, ja ? STAND.ERLEDIGT : STAND.VERWORFEN, ja ? null : "Nein gesagt.", jetzt);
}

// ============================================================
//  G3 · 12.11.2026 — ANTRAG : KRANK ET MATERIAL, PAS SEULEMENT URLAUB
//  (RAPPORT smart-f2 m2/josan-suite-1112 §G3 ; plan M2.smart-f4, GO M2 14:36Z).
//
//  « Ich bin krank » ⇒ brouillon « Krankmeldung » ; « Ich brauche Handschuhe »
//  ⇒ brouillon « Sonstiger Antrag » (S37 : la demande de Material du MA). Le oui
//  OUVRE le formulaire de la maison (porte `antragVorbereiten`, art réel) ; la
//  personne remplit et envoie elle-même. AUCUN droit nouveau : le MA dépose déjà
//  ces deux formulaires lui-même.
//  INTERRUPTEUR `josan.antrag_arten` (en plus de `josan.handeln`) : AUS → ces
//  deux ordres rendent le befehl LUI-MÊME (le formulaire d'hier, niveau
//  « zeigen ») ; Urlaub est rendu au bit près comme avant, EIN comme AUS.
// ============================================================
export const ANTRAG_ARTEN_SCHALTER = "josan.antrag_arten";
export const ANTRAG_ARTEN_IDS = Object.freeze(["krank-melden", "material-anfragen"]);

export function antragArtenAn(karte = null) {
  try { const k = karte || readFromKarte(); return !!k && k[ANTRAG_ARTEN_SCHALTER] === "ein"; } catch { return false; }
}

/** Ce que la personne a nommé (« Handschuhe ») : le mot lu comme objet. */
function vorlageVon(l) {
  const v = Array.isArray(l && l.verstanden) ? l.verstanden.find((x) => x && x.feld === "objekt") : null;
  return txt(v && v.text);
}

/** Les trois formulaires, et ce que le brouillon en dit. Urlaub : les mêmes
 *  littéraux qu'avant G3 (le brouillon Urlaub ne change pas d'un octet). */
const ANTRAG_FORM = Object.freeze({
  urlaub: {
    datumPflicht: true,
    zeilen: (von) => [["Antrag", "Urlaub"], ["Wann", von]].filter(([, w]) => w),
    auftrag: (l) => ({
      id: "antrag-vorbereiten", titel: "Urlaubsformular öffnen", stufe: STUFE.AUSFUEHREN,
      schritte: [{ porte: ANTRAG_TUER, args: { art: "urlaub", zeit: l.zeit || null }, text: "Das Urlaubsformular öffnen" }],
      vorschau: ["Das Urlaubsformular öffnen", "Du trägst den Tag ein und schickst den Antrag selbst ab"],
    }),
  },
  krank: {
    datumPflicht: false,
    zeilen: (von) => [["Antrag", "Krankmeldung"], ["Ab", von]].filter(([, w]) => w),
    auftrag: (l) => ({
      id: "antrag-vorbereiten", titel: "Krankmeldung öffnen", stufe: STUFE.AUSFUEHREN,
      schritte: [{ porte: ANTRAG_TUER, args: { art: "krank", zeit: l.zeit || null }, text: "Die Krankmeldung öffnen" }],
      vorschau: ["Die Krankmeldung öffnen", "Du trägst die Tage ein, fügst das AU-Foto an und schickst sie selbst ab"],
    }),
  },
  sonstige: {
    datumPflicht: false,
    zeilen: (von, l) => [["Antrag", "Material (Sonstiger Antrag)"], ["Was", vorlageVon(l)], ["Wann", von]].filter(([, w]) => w),
    auftrag: (l) => ({
      id: "antrag-vorbereiten", titel: "Antrag für Material öffnen", stufe: STUFE.AUSFUEHREN,
      schritte: [{ porte: ANTRAG_TUER, args: { art: "sonstige", zeit: l.zeit || null, vorlage: vorlageVon(l) || null }, text: "Den Sonstigen Antrag öffnen" }],
      vorschau: ["Den Sonstigen Antrag öffnen", "Du schreibst hinein, was dir fehlt" + (vorlageVon(l) ? ` (${vorlageVon(l)})` : "") + ", und schickst ihn selbst ab"],
    }),
  },
});

/** Le formulaire d'un befehl ANTRAG, ou `null` (= rendre le befehl tel quel). */
function antragArtFuer(befehl, karte) {
  const id = txt(befehl && befehl.auftrag && befehl.auftrag.id) || txt(befehl && befehl.id);
  const l = (befehl && befehl.lesart) || {};
  const f = id === "krank-melden" ? ANTRAG_FORM.krank : id === "material-anfragen" ? ANTRAG_FORM.sonstige : ANTRAG_FORM.urlaub;
  if (f !== ANTRAG_FORM.urlaub && !antragArtenAn(karte)) return null;
  return { ...f, zeilen: (von) => f.zeilen(von, l) };
}

/** AUDIT2-1113 A2-outils-04 : après le « Ja », la ligne du brouillon prend l'état RÉEL du
 *  lauf — ERLEDIGT s'il a abouti, GESCHEITERT (avec son motif) sinon. Elle disait toujours
 *  « Erledigt », même quand la porte, l'ArbZG ou le destinataire avaient refusé. */
export function entwurfNachLauf(speicher, id, lauf, jetzt = null) {
  if (!id) return null;
  if (lauf && lauf.ok) return entwurfSchliessen(speicher, id, true, jetzt);
  const g = gefallenerSchritt(lauf && lauf.bericht); const r = (lauf && lauf.refus) || (laufOffen(lauf) && g && g.refus) || null;
  const grund = (r && typeof r === "object" ? (r.text || r.grund) : r) || "Nicht ausgeführt.";
  return auftragSetzen(speicher, id, STAND.GESCHEITERT, String(grund), jetzt);
}

// ============================================================
//  SMART-FIN-1121 · LOT 7 — « Nachricht senden » A SON BROUILLON.
//  « Schick eine Nachricht » sans destinataire (ou à un nom inconnu) offrait
//  « Ja, ausführen », puis échouait : « Ohne Personalkennung … ». Sous la clé
//  NEUVE AUS read_from["josan:nachricht_vorab_1121"] === "an" (fiche
//  docs/schalter/josan-nachricht-vorab-1121.md ; demande `josan.handeln`),
//  l'ordre reçoit le brouillon de « Erinnere … » : le destinataire est cherché
//  avant le oui par la même porte `empfaengerFuer` que le lot joue après.
//  Posé en FIN de fichier : les registres de liens comptent les lignes.
// ============================================================
export const NACHRICHT_VORAB_SCHALTER = "josan:nachricht_vorab_1121";
export function nachrichtVorabAn() {
  try { return schalterAn(NACHRICHT_VORAB_SCHALTER) === true; } catch { return false; }
}
