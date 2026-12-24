// ============================================================
//  JOSAN VOLL (Z1, 13.12.2026) — clé `josan:wissen_voll_1213`.
//  Concept Zwilling 1213, chapitre 7 : « Josan-Assistent … Répond sur toute la
//  boucle (« où perdons-nous des heures cette semaine ? »). Peut lancer un
//  scénario. Ses Aufträge sont les actions du catalogue. » et raccordement 7
//  « Une seule voix ».
//
//  LE CONTRAT COMMUN DE TOUS LES DOMAINES. Le Faktenraum connaissait neuf
//  familles de questions ; l'app a plus de quatre-vingts modules. Chaque
//  domaine de l'app devient ici une entrée lisible par Josan :
//
//    { id, titel, ansicht, objekte: { de:[…], fr:[…], en:[…], tr:[…], pl:[…], ro:[…] },
//      beispiel, quelle, leser(p, welt) → Antwort }
//
//  `ansicht` est la vue du menu qui porte le DROIT de lire ce domaine
//  (roles.ansichtenVon) : sans elle, Josan refuse et nomme le Relais, comme
//  les familles d'hier. `ansicht: null` = un domaine que tout profil connecté
//  lit pour LUI-MÊME (sa Schicht, ses notifications…).
//
//  Antwort (rendue par `leser`) :
//    { gemessen: boolean,          // false : la source n'a pas été lue — « nicht gemessen », jamais « rien »
//      kopf: string,               // la phrase de tête, en allemand
//      zeilen: [{ text, ziel? }],  // les faits ; `ziel` = { view, anker? } à ouvrir
//      grenze?: string,            // ce que la réponse ne dit pas (droit, donnée absente)
//      ziel?: { view, anker? } }   // l'écran qui porte la réponse entière
//
//  CE QUE LES DOMAINES S'INTERDISENT (et le banc de source le tient) :
//   · aucun montant ni taux de paie, aucune donnée de paie individuelle ; du
//     Lohn, seuls le type d'anomalie et le rôle responsable ;
//   · aucune donnée de santé (Krankmeldung, Arbeitsunfall : le nombre seul,
//     jamais le motif) ;
//   · aucune écriture : Josan écrit seulement par les Aufträge, après « Ja » ;
//   · aucun réseau dans `leser` : il lit `welt`, que l'hôte a rempli.
//  Les textes rendus sont en allemand (textes de l'app).
// ============================================================
import { normalisieren } from "../lesehilfe.js";
import { schalterAn } from "../../schalterKarte.js";

export const WISSEN_SCHALTER = "josan:wissen_voll_1213";
export function wissenAn() {
  try { return schalterAn(WISSEN_SCHALTER) === true; } catch { return false; }
}

/** Ce que la phrase demande, indépendamment du domaine. */
export const ABSICHT = Object.freeze({
  ZAEHLEN: "zaehlen", OFFEN: "offen", LISTE: "liste", STATUS: "status",
  WANN: "wann", WO: "wo", WER: "wer", DROHT: "droht", VERLUST: "verlust", UEBERBLICK: "ueberblick",
});

const ABSICHT_WORTE = [
  [ABSICHT.VERLUST, ["verlieren", "verloren", "verlust", "stunden verloren", "perdons", "perdu", "perte", "lose", "losing", "lost", "kaybed", "tracimy", "pierdem"]],
  [ABSICHT.DROHT, ["droht", "drohen", "risiko", "gefahr", "engpass", "kritisch", "menace", "risque", "risk", "threat", "tehlike", "ryzyko", "risc"]],
  [ABSICHT.UEBERBLICK, ["uberblick", "was ist los", "was gibt es", "zusammenfassung", "lage", "stand", "apercu", "resume", "overview", "summary", "ozet", "przeglad", "rezumat"]],
  [ABSICHT.ZAEHLEN, ["wie viele", "wieviele", "wie viel", "anzahl", "combien", "how many", "how much", "kac", "ile", "cate", "cati"]],
  [ABSICHT.OFFEN, ["offen", "ausstehend", "fehlt", "fehlen", "unerledigt", "zu tun", "en attente", "ouvert", "manque", "open", "missing", "pending", "acik", "eksik", "otwart", "brak", "deschis", "lipsa"]],
  [ABSICHT.WANN, ["wann", "bis wann", "frist", "quand", "when", "deadline", "ne zaman", "kiedy", "cand"]],
  [ABSICHT.WO, ["wo ", "wohin", "ou est", "where", "nerede", "gdzie", "unde"]],
  [ABSICHT.WER, ["wer ", "qui ", "who ", "kim ", "kto ", "cine "]],
  [ABSICHT.STATUS, ["status", "zustand", "wie steht", "etat", "state", "durum", "stan", "stare"]],
];

/** La ou les intentions de la phrase, dans l'ordre de priorité. Jamais vide : LISTE par défaut. */
export function absichtenAus(text) {
  const n = ` ${normalisieren(text).replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ")} `;
  const r = ABSICHT_WORTE.filter(([, w]) => w.some((x) => n.includes(` ${x}`))).map(([a]) => a);
  return r.length ? r : [ABSICHT.LISTE];
}

/** Les mots d'une phrase, normalisés (ß → ss), pour reconnaître un domaine. */
export function woerter(text) {
  return normalisieren(String(text || "").replace(/ß/g, "ss")).split(/[^a-z0-9]+/).filter(Boolean);
}

const WOCHENTAG = /^(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)\p{L}*$/u;
/** Le score d'un domaine pour une phrase : la racine la plus longue trouvée. */
export function domainScore(domain, worte) {
  let best = 0;
  for (const liste of Object.values(domain.objekte || {})) {
    for (const roh of liste || []) {
      const r = woerter(roh).join(" ");
      if (!r) continue;
      if (r.includes(" ")) {
        if (worte.join(" ").includes(r) && r.length > best) best = r.length;
      } else if (worte.some((w) => w === r || (r.length >= 4 && w.startsWith(r) && !WOCHENTAG.test(w))) && r.length > best) best = r.length;   // Z0 24.12 : « Freitag » ist kein « frei »
    }
  }
  return best;
}

/** Une réponse « la source n'a pas été lue ». */
export const nichtGemessen = (titel, ziel = null) => ({
  gemessen: false, kopf: `${titel}: noch nicht gelesen.`, zeilen: [],
  grenze: "Die Quelle ist auf diesem Gerät noch nicht geladen. Öffne das Modul oder frage gleich noch einmal.", ziel,
});

/** Une réponse lue. `zeilen` se coupe à `max` avec « … und N weitere ». */
export function antwort(kopf, zeilen = [], { ziel = null, grenze = null, max = 12 } = {}) {
  const z = (zeilen || []).filter((x) => x && x.text);
  const kurz = z.length > max ? [...z.slice(0, max), { text: `… und ${z.length - max} weitere`, ziel }] : z;
  return { gemessen: true, kopf, zeilen: kurz, ...(grenze ? { grenze } : {}), ...(ziel ? { ziel } : {}) };
}

/** `welt.wissen[quelle]` : undefined = pas lu ; null = lecture échouée ; sinon les données. */
export function quelleVon(welt, name) {
  const w = welt && welt.wissen;
  if (!w || !(name in w)) return undefined;
  return w[name];
}

export const zahlWort = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
