// JOSAN HANDELN 12 (24.12.2026) — « Spiel eine Sicherung ein. » : les photos que l'app garde elle-même se remettent sans fichier, avec toutes les protections de
// l'écran Diagnose (Administrator, mot WIEDERHERSTELLEN, refus de la porte). Un fichier enregistré par une personne se choisit à l'écran, jamais ici.
// Et « Übersetz das für eine Person. » : la maison ne traduit pas de message (i18n.js, 26.10.2026) ; la carte le dit, sans faire semblant.
import { txt, maVon, nein, rufNeu } from "../handelnBueroHilfe.js";
import { eine, wer } from "./geldHilfe.js";
import { berlinZeit } from "../../../lib/dates.js";

export const SYSTEM_TUER = Object.freeze({ SICHERUNG: "sicherungEinspielen" });
const wann = (iso) => { const d = new Date(iso); return iso && !Number.isNaN(d.getTime()) ? `${berlinZeit(d)} Uhr` : "Zeit unbekannt"; };
const ARTEN = Object.freeze({ reset: { wort: "vor der Zurücksetzung", re: /zurücksetz|werksreset|\breset\b/iu }, monat: { wort: "vor der Monatsöffnung", re: /monats?-?öffn|öffn\p{L}*\s+(?:des|eines)\s+monats/iu }, letzte: { wort: "vor der letzten Wiederherstellung", re: /vor\s+der\s+(?:letzten\s+)?wiederherstellung/iu } });
const KEYS = Object.freeze(["VOR_WIEDERHERSTELLUNG_KEY", "VOR_MONAT_OEFFNEN_KEY", "AUTO_RESET_BACKUP_KEY", "WERKSRESET_BACKUP_KEY"]);
/** Les photos gardées. Une lecture tombée rend `null` : « aucune sauvegarde » ne se dit que lu. */
async function sicherungen() {
  const [B, { leseFehlerFuer }] = await Promise.all([import("../../../lib/backup.js"), import("../../../lib/leseFehler.js")]); const [reset, monat, letzte] = await Promise.all([B.letztesResetBackup(), B.vorMonatOeffnenBackup(), B.vorWiederherstellungBackup()]);
  if (leseFehlerFuer(KEYS.map((k) => B[k]).filter(Boolean))) return null; return { reset, monat, letzte };
}
const zeitVon = (b) => txt(b && (b.erstelltAm || b.am || b.zeit));
async function sicherungLesen(o) {
  const { rechtOderStandard } = await import("../../../lib/rechteSpeicher.js"); if (!rechtOderStandard("sonder.werksreset", o.kontext.drole, ["master"])) return { halt: "Eine Sicherung einspielen darf nur der Administrator." };
  const s = await (o.lesen.sicherungen || sicherungen)(); if (!s) return { halt: "Die Sicherungen sind nicht gelesen. Es wird nichts eingespielt." }; const da = Object.keys(ARTEN).filter((k) => s[k]); const zeilen = Object.entries(ARTEN).map(([k, a]) => [`Sicherung ${a.wort}`, s[k] ? wann(zeitVon(s[k])) : "gibt es nicht"]);
  const datei = "Eine Datei, die du selbst gespeichert hast, wählst du unter Diagnose aus. Josan kann sie nicht öffnen."; if (!da.length) return { zeilen, halt: `Die App hat selbst keine Sicherung aufgehoben. ${datei}` };
  const satz = (k) => `Spiel die Sicherung ${ARTEN[k].wort} ein, WIEDERHERSTELLEN`; const gesagt = ["letzte", "monat", "reset"].filter((k) => ARTEN[k].re.test(o.satz)); const k = gesagt.length === 1 ? gesagt[0] : null;
  if (!k) return { zeilen, offen: [datei], halt: `Welche Sicherung? Sag zum Beispiel: ${satz(da[0])}` }; if (!s[k]) return { zeilen, offen: [datei], halt: "Diese Sicherung gibt es nicht." }; const auswahl = [["Sicherung", ARTEN[k].wort], ["Stand vom", wann(zeitVon(s[k]))]];
  if (!/\bWIEDERHERSTELLEN\b/u.test(o.satz)) return { zeilen: auswahl, halt: `Das ersetzt die Daten der ganzen App. Dafür braucht Josan dein Wort. Sag: ${satz(k)}` };
  return { zeilen: auswahl, offen: ["Alles, was nach diesem Stand eingetragen wurde, wird für alle ersetzt.", `Vorher hebt die App den jetzigen Stand auf. Zurück kommst du nur mit diesem Satz: ${satz("letzte")}`, "Danach lädt die App neu."],
    schritt: { porte: SYSTEM_TUER.SICHERUNG, args: { art: k, stand: zeitVon(s[k]), ruf: rufNeu(), ...wer(o) }, text: `Den Stand vom ${wann(zeitVon(s[k]))} für die ganze App einspielen` } };
}

async function uebersetzenLesen(o) {
  const p = eine(o.satz, o); if (p.halt) return p; const m = p.person ? maVon(o.welt).find((x) => txt(x.id) === p.person.maId) || {} : {}; const spr = txt(m.sprache).toLowerCase();
  const NAME = { de: "Deutsch", fr: "Französisch", en: "Englisch", tr: "Türkisch", pl: "Polnisch", ro: "Rumänisch" }; const name = p.person ? p.person.name : "Max Muster";
  return { zeilen: [["Person", p.person ? p.person.name : "nicht genannt"], ...(p.person ? [["Sprache in der App", NAME[spr] || "nicht eingetragen"]] : [])], halt: `Die App übersetzt keine Nachrichten. Josan schreibt deshalb nichts, was niemand geprüft hat. Auf Deutsch geht es sofort. Sag zum Beispiel: Schick ${name} eine Nachricht: Treffpunkt ist um 6 Uhr` };
}
export const SYSTEM_GESTEN = Object.freeze([
  { id: "sicherung", titel: "Sicherung einspielen", auftrag: "aufgabe-zuweisen", ansichten: ["diagnose", "speicher"], re: /^(?:bitte\s+)?(?:spiele?\b.*\bsicherung\b.*\bein\b|stelle?\b.*\bsicherung\b.*\bwieder\s*her\b)/iu, lesen: sicherungLesen },
  { id: "uebersetzen", titel: "Nachricht übersetzen", auftrag: "nachricht-senden", ansichten: ["msgs"], re: /^(?:bitte\s+)?übersetze?(?=\s)/iu, lesen: uebersetzenLesen },
]);
/** Les cartes déjà exécutées : un second « Ja » photographierait l'état remis par-dessus celui d'avant, et le chemin du retour serait perdu. */
const GETAN = new Set();
export const systemTueren = () => ({
  [SYSTEM_TUER.SICHERUNG]: async ({ art, stand, ruf, profil, von } = {}) => {
    if (GETAN.has(ruf)) return { ok: true, hinweis: "Diese Sicherung ist schon eingespielt." }; GETAN.add(ruf); try { return await einspielen({ art, stand, profil, von }, () => GETAN.delete(ruf)); } catch (e) { GETAN.delete(ruf); throw e; }
  },
});
async function einspielen({ art, stand, profil, von }, frei) {
  const s = await sicherungen(); if (!s || !s[art] || zeitVon(s[art]) !== stand) frei(); if (!s) return nein("nicht_gelesen", "Die Sicherungen sind nicht gelesen. Es wird nichts eingespielt."); if (!s[art] || zeitVon(s[art]) !== stand) return nein("geaendert", "Diese Sicherung gibt es so nicht mehr. Es wurde nichts eingespielt.");
  const B = await import("../../../lib/backup.js");   // les trois gestes de l'écran, sans `ohneRueckweg` ni `monateBestaetigt` : un refus de la porte reste un refus
  if (art === "reset") await B.letztesResetBackupWiederherstellen({ rolle: profil }); else if (art === "monat") await B.backupWiederherstellen(s.monat, { wer: von, rolle: profil }); else await B.letzteWiederherstellungRueckgaengig({ wer: von, grund: "Über Josan zurückgeholt", rolle: profil });
  if (typeof window !== "undefined" && window.location && typeof window.location.reload === "function") setTimeout(() => { try { window.location.reload(); } catch { /* la personne recharge elle-même */ } }, 2500);
  return { ok: true, hinweis: "Die Sicherung ist eingespielt. Die App lädt gleich neu." };
}
