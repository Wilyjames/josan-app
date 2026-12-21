// ============================================================
//  ABSCHLUSS-AMPEL — Konzept Optimierung 08.08 §5.2, logique PURE.
//
//  « Clôture seulement si complet. » Grün / Gelb / Rot — et surtout : ce
//  qui manque, nommé, avec l'endroit où aller le chercher. Une Ampel qui
//  dit « rouge » sans dire pourquoi ne fait que déplacer la question.
//
//  Un point ROUGE empêche la clôture ; un point JAUNE la laisse passer
//  mais reste inscrit. La différence n'est pas cosmétique : ce qui est
//  rouge est ce sans quoi l'argent ou la paie serait faux.
// ============================================================
import { clean } from "../../lib/format.js";
import { isoDay } from "../../lib/dates.js";
// Z3 (clause 226) — la porte de lecture du Zeitbefund, pure.
import { karteOder } from "../zeitbefund/leser.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";   // W4 · 27.10.2026 : droits nommés (role_permissions)

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

// 03.09.2026 — REJEU DES « SAINS » (R10 · ist-zeiten). LA MÊME DÉCISION,
// L'AUTRE SURFACE. Q27 (ENTSCHEIDUNGEN-31-2026-09-03.md) a fermé l'Ampel du
// Wochenplan avec une date de bascule ET une exigence nommée : « il faut une
// Ist-Zeit […] de CHAQUE personne de la Schicht — deux hommes dehors dont un
// seul a déclaré ses heures, c'est une Schicht dont le réel est incomplet et
// dont la paie du second vaudrait 0 » (legacy/App.jsx l.2294, l.3829-3835).
// Ici, la même question se contentait de `mitZeit > 0` : UNE saisie sur trois
// rendait la journée entière verte et clôturable. Famille (iii) — la règle est
// écrite, elle est juste, et cette porte-ci ne l'appelait pas.
// La date de bascule est reprise, et pour la même raison qu'au Wochenplan :
// rendre l'exigence rétroactive repeindrait en rouge des mois dont l'Ist-Zeit
// n'est plus saisissable et dont la paie est déjà payée. Avant elle, le
// comportement d'hier survit à la virgule près.
// 03.09.2026, vague de rejeu — LA FIN OUVERTE EST FERMÉE. Cette ligne disait :
// « OUVERT, hors de ce fichier : legacy/App.jsx l.2294 déclare la MÊME date de
// son côté ; le jour où quelqu'un peut y toucher, elle doit s'importer d'ici. »
// C'est fait, par le propriétaire d'App.jsx : il importe désormais la constante
// de ce fichier et se contente de la ré-exporter. Une seule autorité — ICI.
// Le banc `agenten-r10-ist-zeiten-ampel` le mesure des deux côtés.
export const ISTZEIT_PFLICHT_AB = "2026-09-01";

/** Le jour d'une ligne de Durchführung, en ISO — "" si elle n'en porte pas
 *  (les appelants qui ne passent pas par `arbeitsliste` n'en ont pas). */
const zeilenTag = (z) => {
  const d = z && z.datum;
  if (!d) return "";
  return isoDay(d instanceof Date ? d : new Date(d));
};

export const AMPEL_WORT = { gruen: "Vollständig", gelb: "Punkte offen", rot: "Nicht abschließbar" };
export const AMPEL_FARBE = { gruen: "#3E7A4C", gelb: "#A0601F", rot: "#A2332F" };   // M8 21.11 : gelb #B06A22 = 4,26:1 sous du blanc → 5,0:1

/**
 * §5.2 — l'état d'une Schicht au moment de clore.
 *  daten : { durchgefuehrt, statusGesetzt, teamErfasst, zeitenErfasst,
 *            lnNoetig, lnVorhanden, tankbelegeOffen, materialOffen,
 *            vorfaelleOffen, aufgabenOffen, kostenOhneZuordnung }
 *  Ce qui n'est pas fourni ne se réclame pas : un chantier sans matériel
 *  n'a pas de matériel manquant.
 */
export function abschlussAmpel(daten = {}) {
  const d = daten || {};
  const punkte = [];
  const P = (schwer, was, wo) => punkte.push({ schwer, was, wo });

  // ---- ce sans quoi la paie ou la facture serait fausse (ROUGE) ----
  if (d.durchgefuehrt === false)
    P(true, "Durchführung nicht bestätigt", "Durchführung");
  if (d.statusGesetzt === false)
    P(true, "kein Status gesetzt (Erfolgreich / Problem / Ausfall …)", "Durchführung");
  if (d.teamErfasst === false)
    P(true, "das tatsächlich eingesetzte Team fehlt", "Durchführung");
  if (d.zeitenErfasst === false)
    P(true, "Ist-Zeiten fehlen — die Schicht zählt sonst 0 Stunden", "Durchführung");
  if (+d.kostenOhneZuordnung > 0)
    P(true, `${d.kostenOhneZuordnung} Kostenposition(en) ohne Zuordnung`, "Statistik");

  // ---- ce qui doit suivre, mais ne fausse pas le calcul (JAUNE) ----
  if (d.lnNoetig && !d.lnVorhanden)
    P(false, "kein Leistungsnachweis hinterlegt", "Leistungsnachweise");
  if (+d.tankbelegeOffen > 0)
    P(false, `${d.tankbelegeOffen} Tankbeleg(e) fehlen`, "Kraftstoff");
  if (+d.materialOffen > 0)
    P(false, `${d.materialOffen} Material-Position(en) nicht zurückgemeldet`, "Material");
  if (+d.vorfaelleOffen > 0)
    P(false, `${d.vorfaelleOffen} Vorfall/Vorfälle ohne Abschluss`, "Ereignisse");
  if (+d.aufgabenOffen > 0)
    P(false, `${d.aufgabenOffen} offene Aufgabe(n) zur Schicht`, "Aufgaben");

  const blocker = punkte.filter((p) => p.schwer);
  const ampel = blocker.length ? "rot" : punkte.length ? "gelb" : "gruen";
  return { ampel, wort: AMPEL_WORT[ampel], punkte, blocker,
    abschliessbar: blocker.length === 0,
    text: punkte.length ? punkte.map((p) => p.was).join(" · ") : "alles vollständig" };
}

// ============================================================
//  §5.2 CORRIGER APRÈS CLÔTURE
// ============================================================
export const KORREKTUR_ARTEN = ["normal", "spaet", "nachtrag"];
export const KORREKTUR_WORT = { normal: "Korrektur", spaet: "Späte Korrektur",
  nachtrag: "Nachtrag nötig" };

/**
 * « Correction après clôture : profils autorisés, motif, nouvelle entrée
 * Verlauf, recalcul Lohn + Statistik ; après Monatsabschluss = correction
 * tardive ou Nachtrag identifiée. »
 *
 * La fonction ne corrige rien : elle dit si c'est recevable, ce que ça
 * va toucher, et sous quel nom la correction entre dans l'histoire.
 *  { rolle, grund, schichtDatum, monatsabschlussBis?, betrifftGeld?,
 *    erlaubteRollen? }
 */
export function korrekturPruefen({ rolle = "", grund = "", schichtDatum = "",
  monatsabschlussBis = "", betrifftGeld = true, objekt = "Schicht",   // P055-F3 : ce qu’on corrige (« Schicht », « Antrag » …) — le refus le nomme
  // ============================================================
  //  13.08 · DÉFAUT n°120 — UNE LISTE DE RÔLES ÉCRITE DANS UN VOCABULAIRE
  //  QUE L'APP NE PARLE PAS (S-110).
  //
  //  Cette liste portait `"gf"`. Ce rôle N'EXISTE PAS : `ROLLEN_DEF`
  //  (lib/roles.js) connaît `chefin`, jamais `gf`. Conséquence mesurée à
  //  l'écran, profil Geschäftsführung, mois d'août clos :
  //
  //      « dieses Profil darf eine abgeschlossene Schicht nicht ändern »
  //
  //  Un fantôme autorisé — personne ne peut être `"gf"` — et la personne
  //  visée verrouillée dehors, alors que sa propre fiche de poste dans cette
  //  app dit « voller Zugriff (wie Master) ».
  //
  //  Même famille que le n°109 : une règle de droits que rien ne confronte au
  //  vocabulaire réel. Le banc `n120-rollen-die-es-gibt` le fait désormais —
  //  toute entrée qui ne correspond à aucun rôle connu le fait échouer.
  // ============================================================
  erlaubteRollen = ["einsatzleiter", "master", "chefin", "teamleiter"] } = {}) {
  const fehler = [];
  if (!rechtOderStandard("sonder.schicht_nachbearbeiten", clean(rolle).toLowerCase(), erlaubteRollen))   // W4 · 27.10.2026 : `sonder.schicht_nachbearbeiten`
    fehler.push(objekt === "Schicht" ? "dieses Profil darf eine abgeschlossene Schicht nicht ändern" : "dieses Profil darf in einem abgeschlossenen Monat nichts ändern (Einsatzleitung, Geschäftsführung oder Monat wieder öffnen)");   // P055-F3 : un Antrag n’est pas une Schicht
  if (!clean(grund))
    fehler.push("Grund ist Pflicht — ohne ihn ist die Änderung später nicht erklärbar");

  const tag = String(schichtDatum || "").slice(0, 10);
  const grenze = String(monatsabschlussBis || "").slice(0, 10);
  // après la clôture du mois, une correction n'est plus une correction :
  // c'est soit un rattrapage tardif, soit un Nachtrag à facturer (§9.3).
  const nachAbschluss = !!(tag && grenze && tag <= grenze);
  const art = !nachAbschluss ? "normal" : betrifftGeld ? "nachtrag" : "spaet";

  return {
    erlaubt: fehler.length === 0,
    fehler,
    art, wort: KORREKTUR_WORT[art],
    nachMonatsabschluss: nachAbschluss,
    // ce que la correction va faire bouger — à afficher AVANT de valider
    wirktAuf: [betrifftGeld ? "Lohn" : null, "Statistik", "Verlauf"].filter(Boolean),
    hinweis: art === "nachtrag"
      ? "Der Monat ist abgeschlossen und es geht um Geld — als Nachtrag einreichen, nicht still korrigieren."
      : art === "spaet"
        ? "Der Monat ist abgeschlossen — die Änderung wird als späte Korrektur geführt."
        : "",
  };
}

/**
 * §5.2 — la vue d'ensemble d'une semaine : combien de Schichten sont
 * réellement clôturables, et ce qui bloque le plus souvent. Ce dernier
 * point est le seul qui fasse changer quelque chose : si trente Schichten
 * bloquent sur le même motif, ce n'est pas trente oublis, c'est un défaut
 * de processus.
 */
export function abschlussUebersicht(schichten = []) {
  const zaehler = { gruen: 0, gelb: 0, rot: 0 };
  const gruende = new Map();
  for (const s of schichten || []) {
    if (!s) continue;
    const a = s.ampel ? s : abschlussAmpel(s);
    zaehler[a.ampel] += 1;
    for (const p of a.punkte) gruende.set(p.was, (gruende.get(p.was) || 0) + 1);
  }
  const gesamt = zaehler.gruen + zaehler.gelb + zaehler.rot;
  return { ...zaehler, gesamt,
    quote: gesamt ? R2((zaehler.gruen / gesamt) * 100) : 100,
    haeufigsteGruende: [...gruende.entries()]
      .map(([was, anzahl]) => ({ was, anzahl }))
      .sort((a, b) => b.anzahl - a.anzahl).slice(0, 5) };
}

// ============================================================
//  n°194 — « DURCHFÜHRUNG NICHT BESTÄTIGT » LISAIT LE STATUT DU JOUR.
//
//  Mesuré au TEST 28, KW 32 : les QUATRE lignes terminées étaient constatées
//  — l'écran affichait « 4 BEENDET · 0 NOCH OFFEN · 2 DURCHGEFÜHRT · 2 NICHT
//  DURCHGEFÜHRT » et « BEENDETE SCHICHTEN (0) — alle beendeten Schichten sind
//  erfasst ». Et l'ABSCHLUSS, juste au-dessus, réclamait quand même :
//
//      2× Durchführung nicht bestätigt
//      2× kein Status gesetzt (Erfolgreich / Problem / Ausfall …)
//
//  Toujours le MÊME nombre de part et d'autre — en KW 33 : 1× et 1×. Un seul
//  fait, compté deux fois, sous deux noms différents : `schichtAmpeln`
//  passait `durchgefuehrt: !!clean(D.status)` ET
//  `statusGesetzt: !!clean(D.status)` — la même donnée pour deux questions qui
//  n'ont rien à voir. Le premier point était donc FAUX dès que le statut du
//  jour manquait, même quand chaque personne avait été constatée.
//
//  La donnée existait : `df.liste` porte l'état de constat de CHAQUE ligne
//  (`durchgefuehrt` / `nicht_durchgefuehrt` / `offen`). Personne ne la lisait
//  ici. Douzième défaut d'adressage de cette campagne.
//
//  Ironie utile : la section porte le texte « wenn derselbe Punkt immer
//  wiederkehrt, ist es kein Vergessen, sondern eine Lücke im Ablauf » — et le
//  point qui revenait toujours était un défaut de l'application elle-même.
// ============================================================
// ------------------------------------------------------------
//  02.09.2026 — décision de Proprietaire, les 245 : `zeitenErfasst` lit
//  désormais les IST-Zeiten, plus les heures du PLAN.
//
//  ANCIENNE RÈGLE, REMPLACÉE (celle qui vivait ici, l.198) :
//      `if (String(z.von || "").trim() && String(z.bis || "").trim())`
//  `z` est une ligne d'`arbeitsliste` (logic.js l.156), bâtie par `{ ...e }`
//  sur l'Einsatz du PLAN ; le dossier de constat relu juste au-dessus n'ajoute
//  que `status`, `grundId`, `notiz`, `akteur`, `ts`, `datum` — aucune heure
//  réelle. `z.von` / `z.bis` viennent donc de `splitUhrzeit(D.uhrzeit)`
//  (woche.js l.326), c'est-à-dire du plan. La question « les heures RÉELLES
//  ont-elles été saisies ? » recevait ainsi la réponse d'une AUTRE question :
//  « le plan portait-il un horaire ? ». Le point ROUGE l.40 (« Ist-Zeiten
//  fehlen — die Schicht zählt sonst 0 Stunden ») ne se levait que pour une
//  journée sans horaire au plan — jamais parce que le réel manquait.
//
//  Le REFUTATEUR l'avait écarté (« règle de fond déguisée en bug ; le point
//  rouge PEUT se lever — une Schicht sans horaire »). Vérifié à nouveau : il
//  se lève, mais sur le PLAN, pas sur le réel — aucune Ist-Zeit n'entrait dans
//  ce chemin. Wortlaut entrée 109 : « l'Ist se corrige À LA MAIN, il ne se
//  déduit pas du plan » ; et ce sont ces heures-là qui partent au Stundenzettel
//  puis à la paie (lohn.js `istEinsatz`).
//
//  Ce qui compte comme heure réelle est la règle DÉJÀ écrite du module voisin
//  (ln/klaerung.js l.186, colonne « mit Ist-Zeit ») : un relevé qui porte
//  `von` ET `bis`. L'arbitrage (`st === "ok"`) décide de ce que la paie
//  RETIENT ; il ne décide pas de ce qui a été SAISI — et le point dit
//  « fehlen ».
// ------------------------------------------------------------
/** Les données d'Ampel de chaque Schicht, groupées par `block:tag`.
 *
 *  `liste`     : les lignes de la Durchführung ({ id, block, tag, status })
 *  `statusVon` : (block, tag) -> le statut du JOUR (Erfolgreich / Problem / …)
 *  `istZeiten` : le dossier des heures RÉELLES, `{ [einsatzId]: { von, bis } }`
 *                — la table même que la paie relit (`lohnVoll(…, ist[e.id])`).
 *                Absente : aucune heure réelle n'a été saisie, le point rouge
 *                se lève.
 *
 *  Une journée n'entre que si au moins une de ses lignes est constatée — on ne
 *  réclame rien d'une journée dont personne n'a encore rien dit.
 *  `durchgefuehrt` répond à SA question : reste-t-il une ligne non constatée ?
 *  `statusGesetzt` garde la sienne : le statut du jour est-il posé ?
 *  `zeitenErfasst` garde la sienne : le RÉEL a-t-il été saisi ? */
export function abschlussDatenJeSchicht(liste, statusVon = () => "", istZeiten = {},
  { befund = null } = {}) {
  // 29.09.2026 · Z3, clause 226 — la clôture pose sa question au Zeitbefund.
  // Cette ligne indexait `state:ist` à la main, comme quatre autres endroits
  // du dépôt, chacun avec sa propre écriture de la même clé — le piège exact
  // du n°323. Le troisième argument reste, et reste à sa place :
  // c'est `DurchfuehrungBoard.jsx` qui le passe, et Z3 ne touche pas aux
  // composants. Ce qui change, c'est QUI sait où la réponse est rangée.
  const karte = karteOder(befund, { ist: istZeiten });
  const je = new Map();
  const offen = new Map();
  for (const z of liste || []) {
    if (!z) continue;
    const k = z.block + ":" + z.tag;
    if (z.status === "offen") { offen.set(k, (offen.get(k) || 0) + 1); continue; }
    if (!je.has(k)) je.set(k, { z0: z, personen: 0, mitZeit: 0 });
    const g = je.get(k);
    g.personen += 1;
    const rec = karte.istFuer(z);
    if (rec && String(rec.von || "").trim() && String(rec.bis || "").trim()) g.mitZeit += 1; if (z.status !== "nicht_durchgefuehrt") { g.dehors = (g.dehors || 0) + 1; if (rec && String(rec.von || "").trim() && String(rec.bis || "").trim()) g.dehorsMitZeit = (g.dehorsMitZeit || 0) + 1; }   // FAUTE-A2-partiels-05 (13.11) : Q27 réclame le réel de « la personne qui était dehors » — un « nicht durchgeführt » n'y était pas ; exiger son Ist-Zeit gardait l'Ampel rouge pour toujours, ou forçait des heures fausses (abwesend_mit_zeit)
  }
  return [...je.entries()].map(([k, { z0, personen, mitZeit, dehors = 0, dehorsMitZeit = 0 }]) => {
    const st = String(statusVon(z0.block, z0.tag) || "").trim();
    // 03.09.2026 (rejeu des « sains ») — Q27 : à partir de la bascule, le réel
    // se réclame de CHAQUE personne constatée, pas d'une seule. Avant elle,
    // l'ancienne question (« au moins un relevé ») survit mot pour mot.
    const tag = zeilenTag(z0);
    const pflicht = !!tag && tag >= ISTZEIT_PFLICHT_AB;
    return { schluessel: k, z0,
      durchgefuehrt: (offen.get(k) || 0) === 0,
      statusGesetzt: !!st,
      teamErfasst: personen > 0,
      zeitenErfasst: pflicht ? (personen > 0 && dehorsMitZeit === dehors) : mitZeit > 0,   // FAUTE-A2-partiels-05 : avant la bascule, mot pour mot
      // LN et matériel ne sont pas connus d'ici : on ne les invente pas.
      lnNoetig: false };
  });
}
