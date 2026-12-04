// ============================================================
//  ZWILLING · LE REGISTRE UNIQUE DES SIGNAUX (concept Josan-Netz, docs/KONZEPT-JOSAN-NETZ-2026-11-28.md §4, étape 1).
//
//  UNE SEULE SOURCE, AUCUNE COPIE À LA MAIN (condition 2 du coordinateur, bus zwab du 28.11). Le registre est
//  DÉRIVÉ, à chaque appel, de ce que le code tient déjà :
//   · les règles de la file des décisions (`ENTSCHEIDUNG_REGELN`, `SCHALTER_REGELN`, `C2_REGELN` —
//     src/lib/entscheidungen.js) : le TYPE du signal, sa gravité, son écran, le rôle propriétaire ;
//   · la table signal → fonction → Aufgabe du Tagesbericht (`VORRAT_STANDARD`, jumelle de la migration
//     20261126250000) : la FONCTION qui le porte et son AUFGABE ;
//   · la garde de paie (`istLohnRegel`) : un signal de paie reste un NOM, il n'est jamais routé.
//  Le banc (src/lib/zwilling/__tests__/signal-register.test.js) échoue si un signal du code manque au registre, ou
//  l'inverse.
//
//  LES CANAUX. Aujourd'hui le même fait sonne par plusieurs familles (Glocke, TodoEcke, Material, Postfach…).
//  `KANAL_VORSCHLAEGE` rattache un type de canal au signal unique qu'il double. Ce sont des PROPOSITIONS
//  (question Q-S du concept) : rien ne les applique ; le banc vérifie seulement que chaque type cité existe
//  dans le code et que chaque cible est un signal du registre.
//
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge, ni écriture. Aucun nom de personne. Aucune table de paie.
// ============================================================
import { ENTSCHEIDUNG_REGELN, SCHALTER_REGELN, C2_REGELN, ENTSCHEIDUNG_REF_TABELLE } from "../entscheidungen.js";
import { VORRAT_STANDARD, istLohnRegel } from "../../modules/tagesbericht/vorrat.js";
import { T2_STARTER } from "./drahtVorschlaege.js";   // M10 (04.12) lot T2 : les démarreurs vus du serveur (hier : —)

const text = (v) => (v == null ? "" : String(v).trim());

/** D'où vient la règle, dans la file. */
export const REGEL_FAMILIE = Object.freeze({ FILE: "file", SCHALTER: "schalter", C2: "c2" });

/**
 * L'état de routage d'un signal du registre (liste FERMÉE) :
 *  · zugeordnet    une fonction le porte (et, si la table le dit, une Aufgabe) ;
 *  · ohne_aufgabe  une fonction le porte, sans Aufgabe fixe (voulu par la table : `aufgabe` null) ;
 *  · ohne_funktion aucune fonction ne le porte encore — une décision de routage manque ;
 *  · paie          signal de paie : un nom, jamais routé (condition 4).
 */
export const ROUTING_STAND = Object.freeze(["zugeordnet", "ohne_aufgabe", "ohne_funktion", "paie"]);

/** Le registre : un signal par type, dans l'ordre de la file. */
export function signalRegister() {
  const regeln = [
    ...ENTSCHEIDUNG_REGELN.map((r) => [r, REGEL_FAMILIE.FILE]),
    ...SCHALTER_REGELN.map((r) => [r, REGEL_FAMILIE.SCHALTER]),
    ...C2_REGELN.map((r) => [r, REGEL_FAMILIE.C2]),
  ];
  const route = new Map(VORRAT_STANDARD.map((x) => [x.typ, x]));
  const gesehen = new Set();
  const out = [];
  for (const [r, familie] of regeln) {
    const typ = text(r && r.regel);
    if (!typ || gesehen.has(typ)) continue;
    gesehen.add(typ);
    const paie = istLohnRegel(typ);
    const z = paie ? null : route.get(typ) || null;
    const stand = paie ? "paie" : !z ? "ohne_funktion" : z.aufgabe ? "zugeordnet" : "ohne_aufgabe";
    out.push(Object.freeze({
      typ, familie, stand,
      funktion_id: z ? z.funktion_id : null,
      aufgabe: z ? z.aufgabe || null : null,
      besitzerRolle: text(r.besitzer) || null,
      schwere: text(r.schwere) || null,
      ziel: text(r.ziel) || null,
      quellen: Object.freeze([...(Array.isArray(r.quellen) ? r.quellen : [])]),
    }));
  }
  return Object.freeze(out);
}

/**
 * M10 (04.12) · LOT T2 — LES DÉMARREURS VUS DU SERVEUR (hier : aucun ; le registre ne portait que les règles de la file).
 * Chaque départ qu'un passage serveur voit désormais, derrière sa clé AUS : la source (`quelle`, et la sorte `art` d'une
 * demande), le lien D1 qui le relie à son Ablauf (`draht`, décidé « ja »), l'Ablauf, l'effet, la clé, la migration qui le
 * fournit (null : aucune, la correspondance est dans le noyau) et le garde-fou (paie / geld / person : niveau ≤ 1 au serveur).
 * Une seule source : drahtVorschlaege.js (T2_STARTER) ; copié dans netzKern.gen.json (`starter`) pour l'edge ; banc de
 * concordance : netz-t2-starter-1204.test.js. Une règle du registre ci-dessus (tausch_offen) garde sa ligne telle quelle.
 */
export function serverStarter() {
  return T2_STARTER;
}

/** Le signal du registre pour un type, ou null. */
export function signalVon(typ) {
  return signalRegister().find((s) => s.typ === text(typ)) || null;
}

/**
 * Les règles pour le réseau (`netzBauen({ signalRegeln })`) : seuls les signaux ROUTÉS, jamais la paie.
 * C'est la même forme que `SIGNAL_VORSCHLAEGE` (typ, funktion_id, aufgabe), dérivée du registre.
 */
export function netzSignalRegeln() {
  return signalRegister().filter((s) => s.funktion_id).map((s) => ({ typ: s.typ, funktion_id: s.funktion_id, aufgabe: s.aufgabe, quelle: s.familie }));
}

/**
 * PROPOSITIONS (Q-S) : quel type d'un canal double quel signal unique. Clé = `<canal>:<type>`.
 * Canaux : glocke (table notifications), todo (TodoEcke, `auto:*`), material (Vorschläge de l'écran Material),
 * postfach (Domänen-Postfach). Source : inventaire du 28.11 (concept §4, tableau des doublons).
 */
export const KANAL_VORSCHLAEGE = Object.freeze({
  "glocke:fz_tuev": "fahrzeug_tuev_laeuft_ab",
  "glocke:fahrzeug_tuev": "fahrzeug_tuev_laeuft_ab",
  "glocke:fz_fuehrerschein": "fuehrerschein_laeuft_ab",
  "glocke:fz_bedarf": "fahrzeug_bedarf",
  "glocke:material_rueckgabe_faellig": "material_rueckgabe_ueberfaellig",
  "glocke:material_bestand_niedrig": "bestand_niedrig",
  "glocke:material_nicht_erhalten": "material_nicht_bereit",
  "glocke:kraftstoff_anfrage": "kraftstoff_offen",
  "glocke:tankbeleg_mahnung": "beleg_fehlt",
  "glocke:tankbeleg_fehlt": "beleg_fehlt",
  "todo:auto:anfrage": "kraftstoff_offen",
  "todo:auto:beleg": "beleg_fehlt",
  "todo:auto:re": "rechnung_fehlt",
  "material:rueckgabe_faellig": "material_rueckgabe_ueberfaellig",
  "material:nachbestellen": "bestand_niedrig",
  "postfach:tankgeld": "kraftstoff_offen",
  "postfach:beleg": "beleg_fehlt",
});

/** Le signal unique qu'un type de canal doublerait (proposition), ou null. */
export function kanalZuSignal(kanal, typ) {
  return KANAL_VORSCHLAEGE[`${text(kanal)}:${text(typ)}`] || null;
}

/**
 * Une entrée de la file (forme `eintrag` d'entscheidungen.js : { id "<regel>:<clé>", regel, frist, tag, … })
 * → le SIGNAL UNIQUE du concept §4. L'id est gardé tel quel (même forme `<typ>:<objet>`) : une entrée de la file
 * et son signal sont le même fait, jamais deux. La personne n'est jamais copiée : seul l'id d'objet voyage.
 * Une règle inconnue du registre : null (aucun signal inventé).
 *
 * L'état : une entrée PRÉSENTE dans la file est un fait ouvert. Elle est « in_arbeit » si une tâche de
 * state:koordination la reprend (`refTabelle` « entscheidungen », `refId` = id du fait : le geste « Als Aufgabe »,
 * entscheidungen.js `uebernahmeAufgabe`) et n'est pas close ; sinon « neu ». `todos` null = non lu : l'état reste
 * « neu » et `aufgabeGelesen` le dit — jamais « in_arbeit » deviné.
 */
const AUFGABE_ZU = ["erledigt", "geprueft", "storniert", "verworfen"];
export function signalAusEintrag(eintrag, { todos = null } = {}) {
  const e = eintrag && typeof eintrag === "object" ? eintrag : null;
  if (!e) return null;
  const s = signalVon(e.regel);
  if (!s) return null;
  const id = text(e.id) || null;
  const objekt = id && id.startsWith(`${s.typ}:`) ? id.slice(s.typ.length + 1) : null;
  const gelesen = Array.isArray(todos);
  const aufgabe = gelesen && id
    ? todos.find((t) => t && text(t.refTabelle) === ENTSCHEIDUNG_REF_TABELLE && text(t.refId) === id && !AUFGABE_ZU.includes(text(t.status))) || null
    : null;
  return Object.freeze({
    id, typ: s.typ, objekt,
    funktion_id: s.funktion_id, aufgabe: s.aufgabe, routing: s.stand,
    seit: text(e.tag).slice(0, 10) || null,
    frist: text(e.frist).slice(0, 10) || null,
    stand: aufgabe ? "in_arbeit" : "neu",
    aufgabeGelesen: gelesen,
    quelle: s.familie,
    nichtGemessen: e.nichtGemessen === true,
  });
}
