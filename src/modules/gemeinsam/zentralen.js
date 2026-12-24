// ============================================================
//  03.11.2026 · LES ZENTRALEN — regrouper les modules qui vont ensemble.
//
//  Inhaber : « crée une Kraftstoff-Zentrale, une Unterkunft-Zentrale, une
//  Lohn-Zentrale, une Statistik-Zentrale, une Fuhrpark-Zentrale, une
//  Kommunikation-Zentrale, une Qualitätsmanagement-Zentrale, une
//  Koordination-Zentrale … le but c'est
//  de regrouper les modules séparés en une centrale, les modules qui vont
//  ensemble » — et il a montré les groupes du menu comme contenu (STATISTIK,
//  KOORDINATION, Lohn, QUALITÄT). Les écrans existaient, éparpillés dans plusieurs groupes du
//  menu (PLANUNG, VERWALTUNG, STEUERUNG …). Une Zentrale les réunit : en
//  tête de chacun de ses écrans, la même bande montre TOUS ses modules en
//  cartes, un clic passe de l'un à l'autre. AUCUN écran n'est retiré,
//  renommé ni déplacé (n°60) ; le menu reste tel quel. Les droits restent
//  ceux du menu : une carte n'apparaît que si le profil voit l'écran.
//  Chaque écran appartient à AU PLUS une Zentrale, et le profil PROPRIÉTAIRE
//  (`eigner`) de la Zentrale voit TOUS ses écrans — une Zentrale ne mélange
//  jamais les domaines de deux profils (banc zentralen, lu dans DISPO_ALLOW).
//  Pur : la table et les règles ; la bande ne fait que les lire.
// ============================================================

import { zwillingNeuAn } from "../zwillingNeu/kern/schalter.js"; import { zwillingModulAn, ZWILLING_MODUL } from "../../lib/zwillingModul1224.js";   // le module « Mein digitaler Zwilling » (AUS : la table d'hier)
import { navOrdnungAn, navOrdnen, ZENTRALE_TITEL_NEU } from "../../lib/navOrdnungPremium1214.js";   // hotfix 14.12 (AUS : rien ne bouge)

export const ZENTRALEN = Object.freeze([
  // Inhaber 03.11 : « tu ne peux pas mettre Fahrzeug et Kfz-Kosten dans
  // Kraftstoff, ce sont deux profils différents ». Le profil Kraftstoff ne
  // travaille que dans `fuel` : sa Zentrale est À L'INTÉRIEUR du module
  // (KraftstoffLeitstand : Kopf + Bereiche de ses onglets) ; la bande ne
  // s'affiche donc pas (un seul module). Fahrten et Kfz-Kosten restent au Fuhrpark.
  { id: "kraftstoff", ic: "⛽", linie: "fuel", titel: "Kraftstoff", eigner: "kraftstoff", einzeln: true,
    satz: "Tankanfragen, Belege, Rückzahlungen, Verbrauch.",
    glieder: [
      { view: "fuel", unter: "Anfragen, Belege & Konten, Zuordnung, Rückzahlungen, Verbrauch, Bericht." },
    ] },
  { id: "fuhrpark", ic: "🚐", linie: "truck", titel: "Fuhrpark", eigner: "fuhrpark",
    satz: "Fahrzeuge, Fahrer, Übergaben, Fristen und Versicherung an einem Ort.",
    glieder: [
      { view: "fzliste", unter: "Alle Fahrzeuge, Status und Stammdaten." },
      { view: "fzzuord", unter: "Wer fährt welches Auto — und seit wann." },
      { view: "fzprotokoll", unter: "Übergabe- und Rückgabeprotokolle mit Fotos." },
      { view: "fzpostfach", unter: "Eingänge rund um die Fahrzeuge." },
      { view: "fzfuehrerschein", unter: "Führerscheine und ihre Kontrolle." },
      { view: "fzadac", unter: "ADAC-Mitgliedschaften und Pannenhilfe." },
      { view: "fzwartung", unter: "TÜV, Inspektion, Wartung — die Fristen." },
      { view: "fzereignis", unter: "Schäden, Unfälle, Bußgelder." },
      { view: "fzfahrten", unter: "Gefahrene Strecken je Fahrzeug." },
      { view: "fzversicherung", unter: "Policen und Schadensfälle." },
      { view: "fzkosten", unter: "Steuer, Versicherung, Leasing und Reparaturen je Fahrzeug." },
    ] },
  // Inhaber 03.11 : Unterkunft et Fahrgemeinschaft sont DEUX profils. Chacun
  // a sa Zentrale ; celle de l'Unterkunft est dans son module
  // (UnterkunftBereich : Kopf + Bereiche), la bande ne s'affiche pas.
  { id: "unterkunft", ic: "🏠", linie: "bett", titel: "Unterkunft", eigner: "unterkunft", einzeln: true,
    satz: "Unterkünfte, Bedarf, Verträge und Zahlungen.",
    glieder: [
      { view: "unterkunft", unter: "Entscheidung, Unterkünfte, Baustellen, Verträge & Zahlungen, Bedarf." },
    ] },
  { id: "fahrgemeinschaft", ic: "🚗", linie: "auto", titel: "Fahrgemeinschaften", eigner: "fahrgemeinschaft", einzeln: true,
    satz: "Wer fährt mit wem zur Baustelle.",
    glieder: [
      { view: "fahrgemeinschaft", unter: "Fahrgemeinschaften vorschlagen und bestätigen." },
    ] },
  // Inhaber 03.11 : « voilà 2 nouvelles Zentralen » — PLANUNG et PROTOKOLL.
  // Les Leistungsnachweise restent hors de la Planung : c'est le module du
  // profil LN-Management (son écran d'accueil), une autre Zentrale.
  { id: "planung", ic: "🗓", linie: "plan", titel: "Disposition", eigner: "einsatzleiter",
    satz: "Wochenplan, Übersicht, Bilanz, Baustellen-Postfach, Datencenter und Notation.",
    glieder: [
      { view: "plan", unter: "Die Woche planen: Baustellen, Teams, Schichten." },
      { view: "quartal", unter: "Mehrere Wochen auf einen Blick." },
      { view: "bilanz", unter: "Was die Woche ergeben hat." },
      { view: "postfach", unter: "Alles, was je Baustelle eingeht." },
      { view: "datencenter", unter: "Alle Dateien und Nachweise der Baustellen." },
      { view: "notation", unter: "Notationen und Stellungnahmen." },
      { view: "cockpit", unter: "Der Tag auf einen Blick: Einsätze, Warnungen, Bestätigungen." },
    ] },
  { id: "protokoll", ic: "📜", linie: "verlauf", titel: "Protokoll & Archiv", eigner: "teamleiter",
    satz: "Die Dokumentation jeder Abteilung und der Verlauf: wer hat was getan.",
    glieder: [
      { view: "dokumentation", unter: "Die Dokumentation zum Herunterladen." },
      { view: "verlauf", unter: "Wer hat was getan — die ganze App." },
      { view: "berichte", unter: "Die Berichte der Geschäftsführung.", ersatz: true },
      { view: "todos", unter: "Meine Aufgaben.", ersatz: true },
    ] },
  { id: "material", ic: "📦", linie: "box", titel: "Material", eigner: "material", band: false,
    satz: "Material je Woche, Lager, Ausgabe und Rückgabe, QR-Verfolgung.",
    glieder: [
      { view: "material", unter: "Planung, Lager, Analyse, Verfolgung." },
      { view: "matverfolgung", unter: "Scannen, prüfen, Journal der QR-Codes." },
    ] },
  { id: "lohn", ic: "💶", linie: "calc", titel: "Lohn & Gehalt", eigner: "lohn",
    satz: "Der Lohn von der automatischen Berechnung bis zur Abrechnung.",
    glieder: [
      { view: "lohnauto", unter: "Lohn-Monat, Nachweis, Büro, Abzüge, Klärung, Konditionen." },
      { view: "lohnmonat", unter: "Der Monat je Mitarbeiter." },
      { view: "lohn", unter: "Die Lohnabrechnungen." },
      { view: "loehne", unter: "Stundenlöhne und Sätze." },
    ] },
  { id: "statistik", ic: "📊", linie: "chart", titel: "Controlling", eigner: "statistiker",
    satz: "Rentabilität, Kosten-Zuordnung, Kostenmodell und Wirtschaft — alle Zahlen beisammen.",
    glieder: [
      { view: "rentab", unter: "Erlös, Kosten und Gewinn je Baustelle." },
      { view: "statzuord", unter: "Kosten den Baustellen zuordnen." },
      { view: "statkosten", unter: "Das Kostenmodell." },
      { view: "defizit", unter: "Wirtschaft und Erlöse." },
      { view: "monat", unter: "Der Monat in Zahlen." },
      { view: "finanzen", unter: "Kosten und Erlöse." },
    ] },
  { id: "koordination", ic: "🧭", linie: "cockpit", titel: "Koordination", eigner: "teamleiter",
    satz: "Koordination, alle Aufgaben, Ziele und Überwachung an einem Ort.",
    glieder: [
      { view: "koord", unter: "Die Koordination der Woche." },
      { view: "todosall", unter: "Alle Aufgaben des Teams." },
      { view: "ziele", unter: "Ziele und ihr Stand." },
      { view: "ueberwachung", unter: "Was überwacht wird." },
      { view: "gfcockpit", unter: "Alle Zahlen der Geschäftsführung.", leitung: true },
      { view: "berichte", unter: "Die Berichte.", leitung: true },
      { view: "todos", unter: "Meine eigenen Aufgaben." },
    ] },
  { id: "kommunikation", ic: "💬", linie: "chat", titel: "Kommunikation", eigner: "einsatzleiter",
    satz: "Team, Bestätigungen, Anträge und Abwesenheiten — alles, was mit dem Team gesprochen wird.",
    // 08.11.2026 · KOMM (Proprietaire) : « Team » remplace Showroom et Mitteilungen.
    // Anträge RESTE une carte avec son écran de prod (Proprietaire, 00:42Z : « Anträge peut rester »).
    // `msgs` reste un écran de la Zentrale (menu, droits, liens profonds inchangés) mais se range
    // SOUS Team (`team: true`) : la bande le montre comme onglet de Team (zentraleSicht → `team`).
    // WhatsApp, Bestätigungen, Durchführung, Anträge, Abwesenheiten : la version en ligne, intacte.
    glieder: [
      // Ordre : Team, puis son écran, puis les autres dans l'ordre de prod — la tête du menu et le
      // clic de la pastille (zentraleZiel) gardent leur ordre d'avant (msgs avant wa).
      { view: "showroom", unter: "Chats, Postfach und Anfragen der Mitarbeiter." },
      // msgs (Mitteilungen) retiré : ordre de Proprietaire 08.11 23:52Z, « Mitteilungen löschen partout… Team le remplace » — son contenu est
      // dans Team › Postfach (App, portail) ; une cible {view:"msgs"} ouvre Team (App.jsx, sitzung.ansicht).
      { view: "wa", unter: "Der Wochenplan für WhatsApp." },
      { view: "unbest", unter: "Wer seinen Einsatz noch nicht bestätigt hat." },
      { view: "durchfuehrung", unter: "Durchführungs-Board und Zeiterfassung." },
      { view: "antr", unter: "Anträge der Mitarbeiter." },
      { view: "abwesenheiten", unter: "Urlaub, Krankheit, Abwesenheiten." },
    ] },
  { id: "qualitaet", ic: "✅", linie: "schild", titel: "Qualitätsmanagement", eigner: "qm",
    satz: "QM-Übersicht, Abweichungen und Maßnahmen, Audit-Mappe.",
    glieder: [
      { view: "qmcockpit", unter: "Die QM-Übersicht." },
      { view: "abweichungen", unter: "Abweichungen erfassen, Maßnahmen verfolgen." },
      { view: "auditmappe", unter: "Die Mappe für das Audit." },
    ] },
  // Inhaber 03.11 soir : « Projekte & Nachträge doit également avoir sa centrale ».
  { id: "projekt", ic: "📁", linie: "doc", titel: "Projekte", eigner: "projektmanager", einzeln: true,
    satz: "Projekte je Kunde, Budget, Soll/Ist und Nachträge.",
    glieder: [
      { view: "projekte", unter: "Projekte je Kunde, Budget, Soll/Ist, Nachträge." },
    ] },
  // Inhaber 03.11 soir : « tout ce qui est sur la barre de navigation doit être soit inclus dans
  // une Zentrale soit être une Zentrale lui-même … rien que les Zentrale ont le droit d'y être ».
  { id: "assistenz", ic: "✨", linie: "stern", titel: "Assistenz", eigner: "einsatzleiter",
    satz: "Die Lage, der Josan-Assistent und die offenen Entscheidungen.",
    glieder: [
      { view: "lage", unter: "Was jetzt zählt — der Tag in einem Blick." },
      { view: "assistent", unter: "Fragen an die App, in ganzen Sätzen." },
      { view: "entscheidungen", unter: "Was auf eine Entscheidung wartet.", leitung: true },
    ] },
  { id: "leistungsnachweise", ic: "✅", linie: "check", titel: "Leistungsnachweise", eigner: "lnb", einzeln: true,
    satz: "Ausgabe, Eingang, Prüfung und Zuordnung der Leistungsnachweise.",
    glieder: [
      { view: "ln", unter: "Alle Leistungsnachweise der Woche." },
    ] },
  { id: "system", ic: "🗄", linie: "einstellungen", titel: "Verwaltung & System", eigner: "master",
    satz: "Stammdaten, Speicher und der Zustand des Systems.",
    glieder: [
      { view: "stamm", unter: "Stammdaten, Rechte und Einstellungen." },
      { view: "speicher", unter: "Speicher und Sicherungen." },
      { view: "diagnose", unter: "System-Health: der Zustand der App." },
    ] },
  { id: "team", ic: "👤", linie: "person", titel: "Mein Konto", eigner: "einsatzleiter", einzeln: true,
    satz: "Dein Konto, Passwort und Einstellungen.",
    glieder: [
      { view: "konto", unter: "Dein Konto, Passwort und Einstellungen." },
    ] },
  { id: "personal", ic: "👷", linie: "users", titel: "Personal", eigner: "verwaltung",
    satz: "Dokumente, Schulungen, Urlaub, PSA und medizinische Unterlagen der Mitarbeiter.",
    glieder: [
      { view: "dokumente", unter: "Dokumente und Befähigungen." },
      { view: "schulungen", unter: "Schulungen und Unterweisungen." },
      { view: "urlaubverw", unter: "Urlaub verwalten." },
      { view: "bestaetigungen", unter: "Bestätigungen der Mitarbeiter." },
      { view: "kosten", unter: "Personalkosten." },
      { view: "psakleidung", unter: "PSA und Arbeitskleidung." },
      { view: "medizinisch", unter: "Medizinische Unterlagen." },
    ] },
]);

// 05.11.2026 · PERF Dispo (démarrage à froid) — LE MENU DEMANDAIT SA ZENTRALE DES DIZAINES DE FOIS PAR RENDU.
//  Mesuré (boot-zeit, einsatzleiter, 390 px, CPU ×4, build non minifié) : `menueZentrale` ≈ 45 ms par rendu de
//  Dispo — appelée plusieurs fois par entrée de menu (App.jsx : einzeln, aktivHier, chaque entrée), et chaque appel
//  refaisait `menueWorte(nav)` et `zentraleVon` pour chaque membre de la Zentrale. Les deux réponses ne dépendent que
//  de (view, contenu du NAV) : on les garde par contenu du NAV (NAV est reconstruit à chaque rendu, son contenu non).
//  Chaque appel rend une COPIE (un appelant qui modifie sa réponse ne touche pas celle des autres).
const NAV_SCHLUESSEL = new WeakMap();
const navSchluessel = (nav) => {
  if (!Array.isArray(nav)) return "";
  let k = NAV_SCHLUESSEL.get(nav);
  if (k === undefined) {
    k = nav.map((g) => (Array.isArray(g) ? String(g[0]) + "\u0004" + (Array.isArray(g[1]) ? g[1] : []).map((it) => (it ? String(it[0]) + "\u0001" + String(it[1]) : "")).join("\u0002") : "")).join("\u0003");
    NAV_SCHLUESSEL.set(nav, k);
  }
  return k;
};
const GEMERKT = new Map();   // "art|view|navSchluessel" → Antwort (eine Handvoll NAV je Sitzung)
function gemerkt(art, view, nav, rechnen) {
  if (!nav) return rechnen();
  const k = art + (navOrdnungAn() ? "+1214" : "") + (zwillingModulAn() ? "+1224" : "") + "|" + view + "|" + navSchluessel(nav);   // hotfix 14.12 : le nom de la Zentrale suit la clé nav:ordnung_premium_1214 (AUS : la clé d'hier)
  if (!GEMERKT.has(k)) { if (GEMERKT.size > 2000) GEMERKT.clear(); GEMERKT.set(k, rechnen()); }
  return GEMERKT.get(k);
}
const kopie = (z) => (z && typeof z === "object" ? { ...z, ...(Array.isArray(z.glieder) ? { glieder: [...z.glieder] } : {}) } : z);

const MIT_ZWILLING = Object.freeze([...ZENTRALEN, ZWILLING_MODUL]);
/** Les Zentralen du moment : avec nav:zwilling_modul_1224, celle du Zwilling en plus. */
const tafel = () => (zwillingModulAn() ? MIT_ZWILLING : ZENTRALEN);

/** HOTFIX 14.12 (clé nav:ordnung_premium_1214, lib/navOrdnungPremium1214.js) — AN : la Zentrale porte son nouveau nom
 *  (« Assistenz » → « Cockpit ») partout où on la nomme (barre, bande, fil d'Ariane, loupe) ; id, vues, droits inchangés.
 *  AUS : l'objet de ZENTRALEN, le même. */
const UMBENANNT = new Map(ZENTRALEN.filter((z) => ZENTRALE_TITEL_NEU[z.id]).map((z) => [z.id, Object.freeze({ ...z, titel: ZENTRALE_TITEL_NEU[z.id] })]));
const mitTitel = (z) => (z && UMBENANNT.has(z.id) && navOrdnungAn() ? UMBENANNT.get(z.id) : z);

/** Die Zentrale eines Schirms, oder null. */
export function zentraleVon(view, nav) { return mitTitel(gemerkt("von", view, nav, () => zentraleVonRoh(view, nav))); }

/** HOTFIX 14.12 — le menu rangé par sections (lib/navOrdnungPremium1214.js), chaque entrée à la section de SA Zentrale.
 *  Clé AUS : le tableau reçu, le même. */
export function navPremium(nav) { return navOrdnen(nav, (v) => { const z = zentraleVon(v, nav); return z ? z.id : null; }); }
function zentraleVonRoh(view, nav) {
  const kandidaten = tafel().filter((z) => z.glieder.some((g) => g.view === view));
  if (kandidaten.length < 2 || !nav) return kandidaten.find((z) => !z.glieder.find((g) => g.view === view).ersatz) || kandidaten[0] || null;
  // Ein Schirm in ZWEI Zentralen (Inhaber 03.11 soir : « Berichte … et pour les Leitungs dans
  // Koordination »). Es gilt die Hauptzentrale, wenn DIESER Profil dort mindestens zwei
  // Schirme sieht ; sonst die Ersatz-Zentrale. Die Sicht ist das gefilterte NAV : kein Recht ändert sich.
  const worte = menueWorte(nav);
  const sichtbar = (z) => z.glieder.filter((g) => worte[g.view]).length >= (z.einzeln ? 1 : 2);
  const haupt = kandidaten.filter((z) => !z.glieder.find((g) => g.view === view).ersatz);
  const ersatz = kandidaten.filter((z) => z.glieder.find((g) => g.view === view).ersatz);
  return haupt.find(sichtbar) || ersatz.find(sichtbar) || haupt[0] || ersatz[0] || null;
}

/** Die Wörter des Menüs ({view: label}) aus NAV ([[grp, [[key, label, icon]…]]…]). */
export function menueWorte(nav) {
  const w = {};
  for (const [, items] of Array.isArray(nav) ? nav : []) for (const it of items || []) if (it && it[0]) w[it[0]] = it[1];
  return w;
}

/** Die Ikonen des Menüs ({view: icon}) — dieselben Zeichen wie in der Leiste. */
export function menueIkonen(nav) {
  const w = {};
  for (const [, items] of Array.isArray(nav) ? nav : []) for (const it of items || []) if (it && it[0]) w[it[0]] = it[2] || null;
  return w;
}

/** KOMM 08.11 : la carte « Team » et les noms de ses onglets (Chats = le chat, ex-Showroom).
 *  Anträge n'en fait pas partie : sa propre carte (Proprietaire, 00:42Z). */
export const TEAM_KOPF = "showroom";
export const TEAM_WORT = Object.freeze({ showroom: "Chats", msgs: "Mitteilungen" });

/** Was die Bande zeigt : die Glieder, die der Profil sieht (im Menü steht).
 *  Unter zwei sichtbaren Gliedern gibt es nichts zu verbinden → null. */
export function zentraleSicht(view, nav) {
  const z = zentraleVon(view, nav);
  if (!z) return null;
  const worte = menueWorte(nav);
  const ikonen = menueIkonen(nav);
  const alle = z.glieder.filter((g) => worte[g.view] && (g.view === view || (zentraleVon(g.view, nav) || {}).id === z.id)).map((g) => ({ ...g, label: worte[g.view], ikone: ikonen[g.view] || null, an: g.view === view }));
  if (alle.length < (z.einzeln ? 1 : 2)) return null;
  // KOMM 08.11 : les écrans `team` se rangent sous la carte « Team » — seulement si
  // le profil voit Team ; sinon ils restent des cartes (aucun accès ne se perd).
  const kopf = alle.find((g) => g.view === TEAM_KOPF);
  const unter = kopf ? alle.filter((g) => g.team) : [];
  if (!unter.length) return { id: z.id, ic: z.ic, linie: z.linie, titel: z.titel, satz: z.satz, glieder: alle };
  const imTeam = view === TEAM_KOPF || unter.some((g) => g.view === view);
  const glieder = alle.filter((g) => !g.team).map((g) => (g.view === TEAM_KOPF ? { ...g, an: imTeam } : g));
  const team = [kopf, ...unter].map((g) => ({ view: g.view, label: TEAM_WORT[g.view] || g.label, an: g.view === view }));
  return { id: z.id, ic: z.ic, linie: z.linie, titel: z.titel, satz: z.satz, glieder, team: imTeam ? team : null };
}

/** Die Bande über dem Schirm — nicht für Zentralen, deren Modul seinen
 *  eigenen Kopf trägt (`band: false`, z. B. Material). */
/** Die Module, die ihre eigene Szene (ModulKopf/LnKopf) tragen : über ihnen
 *  wird die Bande der Zentrale zur Pastillen-Reihe (keine zwei Szenen übereinander). */
export const EIGENER_KOPF = Object.freeze(["lage", "msgs", "ln", "fuel", "unterkunft", "material", "matverfolgung"]); const BANDE_UEBERALL = true;

export function zentraleBand(view, nav) {
  const z = zentraleVon(view, nav);
  if (z && (z.band === false || z.einzeln) && !BANDE_UEBERALL) return null;   // ein einzelnes Modul trägt seinen eigenen Kopf (ModulKopf) ; VARIANTE : die kompakte Ressort-Leiste steht ÜBERALL (einheitliche Köpfe)
  return zentraleSicht(view, nav);
}

/** DAS MENÜ NACH ZENTRALEN (Inhaber 03.11 : « il ne doit plus y avoir trop
 *  de menus à cliquer … selon les profils et selon les accès »).
 *  Für einen Menüeintrag : gehört er zu einer Zentrale, von der DIESER Profil
 *  mindestens zwei Schirme sieht, dann trägt nur der ERSTE sichtbare die
 *  Zentrale im Menü (`kopf`), die anderen werden im Menü eingeklappt — sie
 *  bleiben im DOM, mit ihren Ankern, und die Bande der Zentrale führt hin.
 *  Kein Recht ändert sich : die Sicht ist das gefilterte NAV. */
/** AUDIT-2 G1 (07.11) : LE CHIFFRE MÈNE À CE QU'IL COMPTE.
 *  La pastille d'une tête de Zentrale additionne TOUS ses écrans
 *  (`gruppenZaehler`), mais le clic ouvrait la tête seule : « Kommunikation 7 »
 *  ouvrait `msgs`, qui ne connaît pas les 7 Schichten non confirmées, et
 *  disait « Alles beantwortet ». Le clic ouvre le PREMIER écran (dans l'ordre
 *  du menu) qui porte un compte ; sans compte, la tête, comme avant.
 *  `zaehlen(view)` rend `{ zahl }` (lib/menue.js `menueZaehler`). */
export function zentraleZiel(glieder, zaehlen, kopf = null) {
  const liste = Array.isArray(glieder) ? glieder : [];
  const z = typeof zaehlen === "function" ? zaehlen : () => null;
  // Chef, 23.12, 19:18 : la navigation reste comme elle est. Avec zwilling:nach_planspiel_1223 le nombre des tâches en retard est connu tout de suite ;
  // « Koordination » continue pourtant d'ouvrir son propre écran, où elles se voient aussi (ABNAHME-3).
  const bleibt = (v) => (kopf === "koord" && v === "todosall" && zwillingNeuAn()) || (kopf === "mein_zwilling" && v !== kopf);   // le module du Zwilling s'ouvre toujours sur « Mein Überblick »
  const mitZahl = liste.find((v) => { const r = z(v); return !!r && Number(r.zahl) > 0 && !bleibt(v); });
  return mitZahl || kopf || liste[0] || null;
}

/** AUDIT-2 G2 (07.11) : CE QU'UN EN-TÊTE DE GROUPE COMPTE, IL LE MONTRE.
 *  Un écran replié sous la tête d'une Zentrale (styles/menueZentralen.js :
 *  `button[data-zentrale]:not([data-zentrale-kopf])` caché) comptait dans la
 *  pastille de SON groupe : « GESCHÄFTSFÜHRUNG 1 » sur un groupe qui, ouvert,
 *  ne montre aucune ligne. Le groupe compte ce que ses lignes visibles
 *  comptent : une entrée hors Zentrale pour elle-même, une tête pour ses
 *  écrans ; une entrée repliée, rien (sa tête la compte déjà). */
export function gruppeSichtbareAnsichten(ids, nav) {
  const aus = [];
  for (const id of Array.isArray(ids) ? ids : []) {
    const m = menueZentrale(id, nav);
    for (const v of !m ? [id] : (m.kopf ? m.glieder : [])) if (!aus.includes(v)) aus.push(v);
  }
  return aus;
}

export function menueZentrale(id, nav) { return kopie(gemerkt("menue", id, nav, () => menueZentraleRoh(id, nav))); }
function menueZentraleRoh(id, nav) {
  // Inhaber 03.11 : le nom du Ressort s'affiche même quand le profil n'en voit qu'UN écran.
  const z = zentraleVon(id, nav);
  if (!z) return null;
  const worte = menueWorte(nav);
  const glieder = z.glieder.filter((g) => worte[g.view] && (g.view === id || (zentraleVon(g.view, nav) || {}).id === z.id)).map((g) => g.view);
  if (!glieder.length) return null;
  return { id: z.id, titel: z.titel, ic: z.ic, linie: z.linie, glieder, kopf: glieder[0] === id };
}

/** MEIN KONTO TRÄGT SEINE ZENTRALE (Inhaber 04.11 : « Mein Konto doit avoir
 *  sa Zentrale également »). Ein einziger Schirm — die Karten der Bande sind
 *  hier seine ABSCHNITTE, nicht andere Schirme : ein Klick führt zum
 *  Abschnitt. Es erscheint nur, was der Schirm diesem Profil ohnehin zeigt
 *  (dieselben Bedingungen wie in KontoView) ; kein Recht ändert sich.
 *  `titel` ist der Titel des Abschnitts, wie er im Schirm steht (Sprungziel). */
export const KONTO_ABSCHNITTE = Object.freeze([
  { key: "zugang", label: "Mein Zugang", titel: "Mein Zugang", linie: "person", unter: "Name, Foto, Telefon, Passwort und Profil." },
  { key: "benachrichtigungen", label: "Benachrichtigungen", titel: "BENACHRICHTIGUNGEN", linie: "glocke", unter: "Mitteilungen auf diesem Gerät.", wenn: "benachrichtigungen" },
  { key: "anzeige", label: "Anzeige", titel: "ANZEIGE — STANDARD FÜR ALLE", linie: "einstellungen", unter: "Schrift und Größe als Standard für alle.", wenn: "anzeige" },
  { key: "team", label: "Team & Rollen", titel: "TEAM & ROLLEN", linie: "users", unter: "Zugänge, Rollen und Einladungen.", wenn: "team" },
]);

/** Die Bande von « Mein Konto » für diese Sicht ({benachrichtigungen, anzeige, team}). */
export function kontoBand(sicht = {}) {
  const z = ZENTRALEN.find((x) => x.id === "team");
  const glieder = KONTO_ABSCHNITTE.filter((a) => !a.wenn || sicht[a.wenn]).map((a) => ({ ...a, view: a.key, an: false }));
  return { id: "konto", ic: z.ic, linie: z.linie, titel: z.titel, satz: "Dein Zugang, deine Benachrichtigungen und — wo du es darfst — Team und Rollen.", glieder, wort: "Bereiche" };
}
