// ============================================================
//  LES BEFUNDE DE L'ÉCRAN WIRTSCHAFT — §E1, update 9 du concept de
//  professionnalisation du 28.09.2026 (Wortlaut 219, clause 232).
//
//  CE QUE CE MAGASIN TIENT, ET POURQUOI IL N'EST PAS LE CENTRE DE DÉCISION.
//  `entscheidungen.js` (§J/§K du 07.08) porte les DÉCISIONS : un problème,
//  une mesure, un responsable, huit statuts, une Wirkung mesurée. Un Befund
//  est la marche d'AVANT, et Proprietaire la nomme précisément : « Une suggestion
//  crée ou lie une tâche avec propriétaire, délai, preuve de correction ;
//  `cause confirmée` distincte d'`hypothèse`, jamais de causalité déduite
//  d'une corrélation. » Trois choses qu'une décision ne sait pas dire :
//
//   ① LA NATURE DE LA CAUSE. Une décision affirme ; un Befund distingue.
//      `bestaetigt` exige au moins un acte NOMMÉ (une facture, un LN, une
//      Schicht, un mouvement) ; tout ce qui vient d'une comparaison reste
//      `hypothese`, sans exception. La règle vit en logique pure
//      (`wirtschaft.js#ursacheArt`) et la porte la RELIT : un écran ne peut
//      pas s'en dispenser en envoyant le bon mot dans le champ.
//
//   ② LA PREUVE DE CORRECTION. Un Befund sans `nachweis` est un vœu. La
//      porte refuse, et elle dit laquelle des cinq obligations manque.
//
//   ③ L'AVANT ET L'APRÈS. Recette du concept : « une action clôturée garde
//      avant et après ». `vorherWert` est pris À LA CRÉATION, `nachherWert`
//      à la clôture, et aucune des deux valeurs n'est recalculée ensuite :
//      une mesure qu'on recalcule n'est plus une preuve.
//
//  LA TÂCHE N'EST PAS ÉCRITE ICI. Elle part par la porte de la maison
//  (`koordinationRepository.todoSpeichern`, module Koordination/Todo),
//  avec la clé d'idempotence que `aufgabeAusBefund` compose : deux clics
//  sur la même suggestion ne font pas deux tâches. Écrire une seconde
//  table de tâches à côté serait la faute que ce dépôt a déjà payée.
//
//  LES ONZE CONTRÔLES (clause 232). Garde en clair `torWache("kosten")` —
//  juger la rentabilité d'un chantier est du même métier que la
//  Kosten-Zuordnung, comme les Wirtschafts-Regeln voisines ; verrou du mois
//  sur toute porte qui pose un montant daté ; motif obligatoire sur les
//  trois chemins de retour ; trace au Verlauf avec un code nommé dans
//  `AKTION_LABEL` (K-1676, cinq langues) ; cloche aux seuls concernés.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js"; import { zuFehler } from "../../lib/monatUngelesen1224.js";
import { torWache } from "../../lib/torwache.js";
import { clean, euro } from "../../lib/format.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js"; import { glockeErledigtRaeumtAn, glockeIdWennAn } from "../notifications/erledigtRaeumt.js";   /* n°1061-a */
import { abschlussRepository } from "../abschluss/repository.js"; import { schalterAn } from "../../data/backendFlag.js";   // P35 (train 41) : interrupteur statistik.befund_nach_abschluss
import { koordinationRepository } from "../koordination/repository.js";
import { befundFehler, aufgabeAusBefund, ursacheArt, abschlussBild } from "./wirtschaft.js";
import { STATISTIK_ALARM_EMPFAENGER } from "./entscheidungen.js"; import { befundGlockeZiel } from "./befundGlockeZiel.js";   // M8 nuit 21.11 · n°183 : la cible suit le menu du porteur (aucun droit changé)

export const BEFUND_KEY = "state:statistik_befunde";

/** Les quatre états de vie d'un Befund. « zurueckgenommen » n'efface rien :
 *  la doctrine §K (« une proposition ne disparaît JAMAIS ») vaut ici aussi. */
export const BEFUND_STATUS = ["offen", "in_arbeit", "abgeschlossen", "zurueckgenommen"];

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "bef-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const invalidiere = () => {
  try { queryClient.invalidateQueries({ queryKey: ["statistik"] }); }
  catch { /* hors React */ }
};

async function melde(n) {
  try { imHintergrund(() => notificationsRepository.sende(n), "[statistik/befunde] notification"); }   // NUIT 21.11 (n°158) · règle du train n°1 : la cloche part en tâche de fond (file ordonnée, voir imHintergrund) — une cloche muette figeait le geste ET la file du magasin
  catch (e) { console.warn("[statistik/befunde] notification", e); }
} function zieheZurueck(id) { if (!glockeErledigtRaeumtAn()) return; try { imHintergrund(() => notificationsRepository.zurueckziehen("statistik-befund:" + id), "[statistik/befunde] zurückziehen"); } catch (e) { console.warn("[statistik/befunde] zurückziehen", e); } }   /* n°1061-a : la même file que l'émission (l'ordre tient) ; AUS : rien */ /* NUIT 21.11 (n°158) — LA FILE DES CLOCHES DES BEFUNDE : elles partent EN TÂCHE DE FOND, l'une après l'autre dans l'ordre où les gestes les ont demandées (comme avant, quand chaque geste les attendait), sans qu'aucun geste ne les attende. Une cloche MUETTE ne retient la suivante que BEFUND_GLOCKE_FRIST_MS ; un refus est avalé (console.warn), comme avant. `_befundGlockenRuhe` : pour les bancs, rend la main quand la file est vide. */ export const BEFUND_GLOCKE_FRIST_MS = 4000; let glockenReihe = Promise.resolve(); function imHintergrund(fn, wo) { const lauf = () => { let uhr = null; return Promise.race([Promise.resolve().then(fn), new Promise((r) => { uhr = setTimeout(r, BEFUND_GLOCKE_FRIST_MS); })]).catch((e) => console.warn(wo, e)).finally(() => { if (uhr) clearTimeout(uhr); }); }; glockenReihe = glockenReihe.then(lauf, lauf); } export async function _befundGlockenRuhe() { let p; do { p = glockenReihe; await p; } while (p !== glockenReihe); } export const BEFUND_GLOCKE_OHNE_BETRAG = "v2:befund_glocke_ohne_betrag"; const glockeOhneBetrag = () => { try { return typeof localStorage !== "undefined" && localStorage.getItem(BEFUND_GLOCKE_OHNE_BETRAG) === "1"; } catch { return false; } };   // POUR PROPRIETAIRE (mod-statistik H6) : interrupteur AUS par défaut — allumé, la cloche du porteur ne porte plus le montant

/** LE VERROU DU MOIS DE PAIE. Un Befund porte un montant et un mois : il
 *  entre dans le tableau économique que la clôture fige. Une date inconnue
 *  n'est PAS un interdit (même règle que kraftstoff/repository.js#monatsTor),
 *  et un magasin illisible ne fabrique pas un refus. */
async function monatsTor(monat, was, nachAbschlussErlaubt = false) {   // P35 (QCM K0304.11b) : sous EIN, Befund et Aufgabe entrent dans un mois clos sans changer ses chiffres ; AUS : la porte d'avant
  if (!/^\d{4}-\d{2}$/.test(String(monat || ""))) return false;
  let zu;
  try { zu = await abschlussRepository.istGeschlossen(monat); }
  catch { return false; }
  if (zu && !(nachAbschlussErlaubt && befundNachAbschlussAn())) throw zuFehler(`Monat ${monat} ist abgeschlossen — ${was || "keine Änderung mehr"}`
    + " (zuerst den Monat wieder öffnen)"); return !!zu;   // rend « le mois était clos » à qui l'a permis
} export const BEFUND_NACH_ABSCHLUSS_SCHALTER = "statistik.befund_nach_abschluss"; function befundNachAbschlussAn() { try { return schalterAn(BEFUND_NACH_ABSCHLUSS_SCHALTER); } catch { return false; } }

// ------------------------------------------------------------
//  L8 · nuit 30.11.2026 (C54-STAT) — LA CLÔTURE ATTEINT AUSSI LE PORTEUR.
//  MESURÉ : les trois sorties d'un Befund ne parlaient pas au même monde.
//  « zurückgenommen » et « wieder offen » sonnent chez `besitzerRolle` ;
//  « abgeschlossen » ne sonnait que chez STATISTIK_ALARM_EMPFAENGER
//  (statistiker, chefin). Le porteur — celui qui a reçu le Befund et sa tâche,
//  et qui ne peut pas écrire state:statistik_befunde (bereich « kosten ») —
//  n'apprenait jamais que son Befund était clos : aucun état d'arrivée chez lui.
//  Sous read_from["statistik:befund_abschluss_besitzer_1130"] = "an", la cloche
//  de clôture va AUSSI à `dispo:<besitzerRolle>` (cible : befundGlockeZiel, son
//  menu). AUS = mot pour mot la liste d'avant. Aucun droit, aucune donnée.
// ------------------------------------------------------------
export const BEFUND_ABSCHLUSS_BESITZER_SCHALTER = "statistik:befund_abschluss_besitzer_1130";
export function befundAbschlussEmpfaenger(b) {
  const liste = [...STATISTIK_ALARM_EMPFAENGER];
  let an;
  try { an = schalterAn(BEFUND_ABSCHLUSS_BESITZER_SCHALTER); } catch { an = false; }
  const r = clean(b && b.besitzerRolle);
  if (an && r && !liste.includes(r)) liste.push(r);
  return liste;
}

const monatVon = (b) => clean(b && b.monat) || String(clean(b && b.datum) || "").slice(0, 7); const fristDe = (x) => String(x == null ? "" : x).replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3.$2.$1");   // NUIT-1121 : « Frist 30.11.2026 » dans la cloche ; un texte libre reste tel quel

const _befunde = {
  async liste() {
    const s = await sGet(BEFUND_KEY, {});
    return Array.isArray(s.befunde) ? s.befunde : [];
  },

  /** §E1 ⑨ — POSER UN BEFUND : la suggestion devient une chose qu'on suit.
   *
   *  Cinq obligations (`befundFehler`) : titre, Baustelle, propriétaire,
   *  délai, preuve de correction. Et une sixième que la porte impose
   *  elle-même : la NATURE DE LA CAUSE est recalculée ici à partir des
   *  belege et du drapeau `ausVergleich`. Un écran qui enverrait
   *  `ursacheArt: "bestaetigt"` sur un écart à la médiane se voit corriger :
   *  une corrélation n'est pas une cause, et ce n'est pas à la surface d'en
   *  décider.
   *
   *  @rueckweg befundZuruecknehmen */
  async befundAnlegen(daten, akteur) {
    const d = daten || {};
    const monat = monatVon(d);
    const nachAbschluss = await monatsTor(monat, "kein neuer Befund", true);   // P35 : vrai seulement sous EIN et mois clos
    // LA NATURE DE LA CAUSE, JUGÉE À LA PORTE.
    const urteil = ursacheArt({ belege: Array.isArray(d.belege) ? d.belege : [],
      ausVergleich: !!d.ausVergleich });
    const kandidat = { ...d, ursacheArt: urteil.art, ursacheGrund: urteil.grund };
    const fehler = befundFehler(kandidat);
    if (fehler) throw new Error(fehler);
    const alt = await _befunde.liste();
    // ⑦ DOUBLE CLIC — le formulaire reste ouvert le temps de l'écriture. Un
    // Befund encore « offen » qui dit déjà la même chose, sur la même
    // Baustelle et au même propriétaire, EST celui-là : on le rend.
    const schon = alt.find((x) => x.status === "offen"
      && x.baustelle === clean(d.baustelle) && x.titel === clean(d.titel)
      && x.besitzerRolle === clean(d.besitzerRolle));
    if (schon) return schon;
    const jetzt = new Date().toISOString();
    const b = {
      id: rid(),
      baustelle: clean(d.baustelle),
      titel: clean(d.titel),
      beschreibung: clean(d.beschreibung) || null,
      besitzerRolle: clean(d.besitzerRolle),
      besitzerName: clean(d.besitzerName) || null,
      frist: clean(d.frist),
      nachweis: clean(d.nachweis),
      ursacheArt: urteil.art,
      ursacheGrund: urteil.grund,
      belege: urteil.belege,
      // `null` n'est pas `0` : un Befund dont l'impact n'est pas chiffré
      // reste un Befund, et son montant se lit « Betrag unbekannt ».
      betrag: d.betrag == null || d.betrag === "" ? null : Math.round(+d.betrag * 100) / 100,
      monat: monat || null, ...(nachAbschluss ? { nachAbschluss: true } : {}),   // P35 : posé après la clôture, la photo du mois ne bouge pas
      // ③ L'AVANT, PRIS MAINTENANT ET PLUS JAMAIS RECALCULÉ.
      vorherWert: d.vorherWert == null || d.vorherWert === "" ? null
        : Math.round(+d.vorherWert * 100) / 100,
      nachherWert: null,
      status: "offen",
      aufgabeId: null,
      verlauf: [{ status: "offen", ts: jetzt, von: akteur || null,
        notiz: urteil.grund }],
      ts: jetzt,
    };
    await sSet(BEFUND_KEY, { befunde: [...alt, b] });
    await logEreignis({ domaene: "statistik", aktion: "befund_angelegt", akteur,
      ref: b.id, details: { baustelle: b.baustelle, titel: b.titel,
        ursacheArt: b.ursacheArt, betrag: b.betrag } });
    invalidiere();
    // LA CLOCHE VA À CELUI QUI PORTE, pas à la maison entière.
    await melde({ ...glockeIdWennAn("statistik-befund:" + b.id), an: "dispo:" + b.besitzerRolle, typ: "statistik_befund",   // n°1061-a : sous AN, un id qui nomme le Befund
      prioritaet: b.ursacheArt === "bestaetigt" ? "wichtig" : "info",
      titel: `Befund ${b.baustelle}: ${b.titel}`,
      text: `${b.ursacheArt === "bestaetigt" ? "Bestätigte Ursache" : "Hypothese"} — `
        + (b.betrag == null ? "Betrag unbekannt" : glockeOhneBetrag() ? "Betrag im Befund" : euro(b.betrag))
        + ` · Frist ${fristDe(b.frist)} · Nachweis: ${b.nachweis}`,
      ziel: befundGlockeZiel(b.besitzerRolle, b.baustelle) });
    return b;
  },

  /** LE CHEMIN DE RETOUR d'un Befund posé à tort. Il ne l'efface pas : il le
   *  marque, avec son motif, et la ligne reste lisible pour toujours. */
  async befundZuruecknehmen({ id, grund, akteur } = {}) {
    if (!clean(grund))
      throw new Error("Zurücknehmen eines Befundes braucht einen Grund — er bleibt im Verlauf.");
    const alt = await _befunde.liste();
    const b = alt.find((x) => x.id === id);
    if (!b) throw new Error("Befund nicht gefunden.");
    if (b.status === "zurueckgenommen") return b;
    await monatsTor(b.monat, "kein Zurücknehmen mehr", !!b.nachAbschluss);   // P35 : son chemin de retour
    const neu = { ...b, status: "zurueckgenommen",
      verlauf: [...(b.verlauf || []), { status: "zurueckgenommen",
        ts: new Date().toISOString(), von: akteur || null, notiz: clean(grund) }] };
    await sSet(BEFUND_KEY, { befunde: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "statistik", aktion: "befund_zurueckgenommen", akteur,
      grund: clean(grund), ref: id, vorher: b.status, nachher: "zurueckgenommen", details: { baustelle: b.baustelle, titel: b.titel } });
    invalidiere();
    zieheZurueck(id); await melde({ an: "dispo:" + b.besitzerRolle, typ: "statistik_befund", prioritaet: "info",   // n°1061-a : zurückgenommen → la cloche du Befund s'éteint
      titel: `Befund zurückgenommen: ${b.titel}`,
      text: `${b.baustelle} — ${clean(grund)}`,
      ziel: befundGlockeZiel(b.besitzerRolle, b.baustelle) });
    return neu;
  },

  /** §E1 ⑩ — CLÔTURER EN GARDANT AVANT ET APRÈS.
   *  Sans valeur d'après, la clôture est refusée : « corrigé » sans mesure
   *  est une parole, et la recette du concept exige la mesure.
   *
   *  @rueckweg befundWiedereroeffnen */
  async befundAbschliessen({ id, nachherWert, grund, akteur } = {}) {
    if (!clean(grund))
      throw new Error("Abschluss eines Befundes braucht einen Grund — er bleibt im Verlauf.");
    const alt = await _befunde.liste();
    const b = alt.find((x) => x.id === id);
    if (!b) throw new Error("Befund nicht gefunden.");
    if (b.status === "abgeschlossen") return b;
    if (b.status === "zurueckgenommen")
      throw new Error("Ein zurückgenommener Befund lässt sich nicht abschließen — zuerst wieder eröffnen.");
    await monatsTor(b.monat, "kein Abschluss mehr");
    const bild = abschlussBild({ vorher: b.vorherWert, nachher: nachherWert });
    if (!bild.messbar)
      throw new Error(`Abschluss ohne Messung: ${bild.satz}`);
    const neu = { ...b, status: "abgeschlossen",
      nachherWert: bild.nachher,
      wirkung: { vorher: bild.vorher, nachher: bild.nachher,
        veraenderung: bild.veraenderung, satz: bild.satz },
      verlauf: [...(b.verlauf || []), { status: "abgeschlossen",
        ts: new Date().toISOString(), von: akteur || null,
        notiz: `${clean(grund)} — ${bild.satz}` }] };
    await sSet(BEFUND_KEY, { befunde: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "statistik", aktion: "befund_abgeschlossen", akteur,
      grund: clean(grund), ref: id,
      vorher: b.vorherWert == null ? "unbekannt" : String(b.vorherWert),
      nachher: String(bild.nachher),
      details: { baustelle: b.baustelle, veraenderung: bild.veraenderung } });
    invalidiere(); zieheZurueck(id);   // n°1061-a · glocke:erledigt_raeumt_1123 : abgeschlossen → la cloche du Befund s'éteint
    for (const an of befundAbschlussEmpfaenger(b)) {
      await melde({ an: "dispo:" + an, typ: "statistik_befund", prioritaet: "info",
        titel: `Befund abgeschlossen: ${b.titel}`,
        text: `${b.baustelle} — ${bild.satz}`,
        ziel: befundGlockeZiel(an, b.baustelle) });
    }
    return neu;
  },

  /** LE CHEMIN DE RETOUR d'une clôture : la mesure d'après tombe, l'avant
   *  reste. Motif obligatoire — rouvrir une action close change ce que le
   *  tableau raconte. */
  async befundWiedereroeffnen({ id, grund, akteur } = {}) {
    if (!clean(grund))
      throw new Error("Wiedereröffnen eines Befundes braucht einen Grund — er bleibt im Verlauf.");
    const alt = await _befunde.liste();
    const b = alt.find((x) => x.id === id);
    if (!b) throw new Error("Befund nicht gefunden.");
    if (b.status === "offen" || b.status === "in_arbeit") return b;
    await monatsTor(b.monat, "kein Wiedereröffnen mehr");
    const neu = { ...b, status: b.aufgabeId ? "in_arbeit" : "offen",
      nachherWert: null, wirkung: null,
      verlauf: [...(b.verlauf || []), { status: b.aufgabeId ? "in_arbeit" : "offen", ts: new Date().toISOString(),   // mod-statistik 4 : la chronique dit le statut réellement posé
        von: akteur || null, notiz: "Wiedereröffnet: " + clean(grund) }] };
    await sSet(BEFUND_KEY, { befunde: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "statistik", aktion: "befund_wiedereroeffnet", akteur,
      grund: clean(grund), ref: id, vorher: b.status, nachher: neu.status, details: { baustelle: b.baustelle, titel: b.titel } });
    invalidiere();
    await melde({ an: "dispo:" + b.besitzerRolle, typ: "statistik_befund", prioritaet: "info",
      titel: `Befund wieder offen: ${b.titel}`,
      text: `${b.baustelle} — ${clean(grund)}`,
      ziel: befundGlockeZiel(b.besitzerRolle, b.baustelle) });
    return neu;
  },

  /** §E1 ⑨ — LA SUGGESTION DEVIENT UNE TÂCHE, PAR LA PORTE DE LA MAISON.
   *  Aucune seconde table de tâches : `koordinationRepository.todoSpeichern`
   *  est la seule, et `vorschlagKey` la rend idempotente.
   *
   *  @rueckweg aufgabeTrennen */
  async aufgabeVerknuepfen({ id, akteur } = {}) {
    const alt = await _befunde.liste();
    const b = alt.find((x) => x.id === id);
    if (!b) throw new Error("Befund nicht gefunden.");
    if (b.status === "zurueckgenommen")
      throw new Error("Ein zurückgenommener Befund bekommt keine Aufgabe.");
    const aufgabeNachAbschluss = await monatsTor(b.monat, "keine neue Aufgabe mehr", true);   // P35
    if (b.aufgabeId) return b;                    // ⑧ idempotence : déjà liée
    const entwurf = aufgabeAusBefund(b);
    // 05.11.2026 · LOT D2 — LA TÂCHE NAÎT AVANT LE BEFUND. Si `sSet(BEFUND_KEY)`
    // tombe sur une collision, `seriellesRepository` rejoue cette méthode
    // entière : le Befund relu n'a toujours pas d'`aufgabeId`, et la porte
    // fabriquait une SECONDE tâche (la première restait orpheline dans
    // state:koordination). Une clé stable par lien (`clientRequestId`,
    // l'idiome de `todoSpeichern`) fait rendre au rejeu la tâche déjà née.
    // Après un Trennen, `getrennteAufgabe` change la clé : un nouveau lien
    // reste une nouvelle tâche.
    const aufgabe = await koordinationRepository.todoSpeichern({ ...entwurf,
      zugewiesenVon: akteur || null,
      clientRequestId: `befund:${b.id}` + (b.getrennteAufgabe ? `:nach:${b.getrennteAufgabe}` : "") });
    const neu = { ...b, status: b.status === "abgeschlossen" ? b.status : "in_arbeit", ...(aufgabeNachAbschluss ? { aufgabeNachAbschluss: true } : {}),   // P35 ; mod-statistik 4 (11.11.2026) : une tâche liée ne ROUVRE pas un Befund clos (la réouverture a sa porte, avec motif)
      aufgabeId: (aufgabe && aufgabe.id) || null,
      // 18.10.2026 · train 4 — L'ID SORT DE LA PROSE. « Aufgabe verknüpft
      // (s1-mwx…) » rangeait un identifiant engendré DANS le texte de la
      // chronique : illisible pour un humain, intraduisible, et aucun rejeu
      // ne peut reproduire le même — le banc voyait deux mondes différents
      // pour le même geste. L'id vit dans son champ, comme partout.
      verlauf: [...(b.verlauf || []), { status: b.status === "abgeschlossen" ? b.status : "in_arbeit", ts: new Date().toISOString(),
        von: akteur || null, notiz: "Aufgabe verknüpft",
        aufgabeId: (aufgabe && aufgabe.id) || null }] };
    await sSet(BEFUND_KEY, { befunde: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "statistik", aktion: "befund_aufgabe_verknuepft", akteur,
      ref: id, nachher: neu.aufgabeId || "",
      details: { baustelle: b.baustelle, besitzerRolle: b.besitzerRolle, frist: b.frist } });
    invalidiere();
    await melde({ an: "dispo:" + b.besitzerRolle, typ: "statistik_befund", prioritaet: "wichtig",
      titel: `Aufgabe: ${b.titel}`,
      text: `${b.baustelle} — Frist ${fristDe(b.frist)} · Nachweis: ${b.nachweis}`,
      ziel: befundGlockeZiel(b.besitzerRolle, b.baustelle) });
    return neu;
  },

  /** LE CHEMIN DE RETOUR du lien : la tâche reste chez son porteur (ce
   *  n'est pas à la Statistik de l'effacer), le Befund la lâche, et le
   *  motif dit pourquoi. */
  async aufgabeTrennen({ id, grund, akteur } = {}) {
    if (!clean(grund))
      throw new Error("Trennen der Aufgabe braucht einen Grund — er bleibt im Verlauf.");
    const alt = await _befunde.liste();
    const b = alt.find((x) => x.id === id);
    if (!b) throw new Error("Befund nicht gefunden.");
    if (!b.aufgabeId) return b;
    await monatsTor(b.monat, "kein Trennen mehr", !!(b.nachAbschluss || b.aufgabeNachAbschluss));   // P35 : son chemin de retour
    const zurueck = statusOhneAufgabe(b);
    const neu = { ...b, status: zurueck,
      aufgabeId: null, getrennteAufgabe: b.aufgabeId,
      verlauf: [...(b.verlauf || []), { status: zurueck, ts: new Date().toISOString(),
        von: akteur || null, notiz: `Aufgabe getrennt (${b.aufgabeId}): ${clean(grund)}` }] };
    await sSet(BEFUND_KEY, { befunde: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "statistik", aktion: "befund_aufgabe_getrennt", akteur,
      grund: clean(grund), ref: id, vorher: b.aufgabeId || "", nachher: "", details: { baustelle: b.baustelle, titel: b.titel } });
    invalidiere();
    await melde({ an: "dispo:" + b.besitzerRolle, typ: "statistik_befund", prioritaet: "info",
      titel: `Aufgabe getrennt: ${b.titel}`,
      text: `${b.baustelle} — ${clean(grund)}`,
      ziel: befundGlockeZiel(b.besitzerRolle, b.baustelle) });
    return neu;
  },
};

/** Le statut que reprend un Befund dont on détache la tâche. Écrit à part
 *  pour que la ligne de `verlauf` et le champ `status` ne puissent pas
 *  diverger d'une relecture à l'autre. */
function statusOhneAufgabe(b) {
  if (!b || !b.status) return "offen";
  return b.status === "in_arbeit" ? "offen" : b.status;
}

export const befundRepository = seriellesRepository(BEFUND_KEY, _befunde, {
  nurLesen: ["liste"],
  // 30.09.2026, clause 232 — LA GARDE EN CLAIR. Juger la rentabilité d'un
  // chantier et poser un Befund dessus est du même métier que la
  // Kosten-Zuordnung : les Wirtschafts-Regeln voisines portent déjà
  // `torWache("kosten")`, et deux domaines pour un même écran feraient
  // qu'un profil pourrait régler le seuil sans pouvoir nommer ce qu'il voit.
  wache: torWache("kosten"),
});
