// JOSAN · Fragen des Katalogs : SYSTEM (sys-f1 … sys-f5). Les calculs sont ceux de la Diagnose (diagnose/logic.js, lib/diagnose.js), des Stammdaten (d1Bereinigung.js, kontenHotfix1213.js) et de la matrice des droits (roles.js).
// Un compte se dit par son nom ou son profil, jamais par son adresse.
import { diagnose } from "../../../../diagnose.js";
import { diagnoseDaten, rollenFuerDiagnose, divergenzFuerDiagnose } from "../../../../../modules/diagnose/sammler.js";
import { doppelteAkten, doppeltePersonalnummern } from "../../../../d1Bereinigung.js";
import { kontenPruefung } from "../../../../../modules/stammdaten/kontenHotfix1213.js";
import { ansichtenVon, DROLE_LABEL, SCHREIB_BEREICHE, schreibRollen } from "../../../../roles.js";
import { ANSICHT_LABEL } from "../../../../rechteKatalog.js";
import { bereichName } from "../../../../../modules/verlauf/bereiche.js";
import { satz, zahlWort, datum, txt, liste, tagVon, einmal, zeitpunkt, zaehlen, zeitraum, inZeit, nameVon, nichtGelesen } from "../werkzeug.js";
import { seitWann, istAenderung } from "./planung.js";
import { abteilungIn } from "./koordination.js";

const DIAG = { view: "diagnose" };
const WORT = { ok: "Dem System geht es gut", warn: "Das System läuft, es gibt Hinweise", kritisch: "Das System hat ein Problem" };
/** Le profil nommé dans la question : son nom exact d'abord, puis l'Abteilung. */
function rolleIn(text) {
  const t = txt(text).toLowerCase(); if (!t) return null;
  const genau = Object.entries(DROLE_LABEL).filter(([, l]) => t.includes(txt(l).toLowerCase())).sort((a, b) => b[1].length - a[1].length)[0]; if (genau) return genau[0];
  const teil = [["master", "admin"], ["teamleiter", "teamleit"], ["statistiker", "statistik"], ["projektmanager", "projekt"], ["qm", "qualit"], ["einsatzleiter", "einsatzleit"], ["lnb", "leistungsnachweis"]].find(([, w]) => t.includes(w)); if (teil && DROLE_LABEL[teil[0]]) return teil[0];
  const a = abteilungIn(text); return a ? a.rollen[0] : null;
}
const schreibt = (x, r) => Object.entries(SCHREIB_BEREICHE).filter(([b]) => schreibRollen(b, x.sd.schreibrechte || null).includes(r)).map(([, d]) => txt(d.label));
const kontoName = (x, p) => txt(p.name) || (txt(p.mitarbeiter_id) ? nameVon(x, p.mitarbeiter_id) : "") || "Konto ohne Namen";
const profilWort = (p) => (p.role === "mitarbeiter" ? "Mitarbeiter" : DROLE_LABEL[txt(p.drole)] || "Büro");
const schichtText = (s) => { const [wer, tag, ort, von] = txt(s).split("|"); return ort === undefined ? txt(s).replace(/\d{4}-\d{2}-\d{2}/g, (m) => datum(m)) : `${wer}, ${datum(tag)}, ${ort}${von ? `, ${von}` : ""}`; };

export const SYSTEM = {
  "sys-f1": {
    titel: "Zustand des Systems", quelle: "Diagnose (dieses Gerät und Fehlerzähler des Servers)", braucht: ["sysStand"],
    leser(x) {
      const s = x.q.sysStand, z = [];
      z.push(s.fehler.fehler || s.fehler.warnungen ? `Fehler auf diesem Gerät: ${s.fehler.fehler}, Warnungen: ${s.fehler.warnungen}${s.fehler.letzterTs ? `, zuletzt ${zeitpunkt(s.fehler.letzterTs)}` : ""}` : "Kein Fehler auf diesem Gerät");
      z.push(s.schlange.wartend ? `${zahlWort(s.schlange.wartend, "Speicherung wartet", "Speicherungen warten")} noch auf den Server` : "Alles ist gespeichert, nichts wartet");
      if (s.schlange.verworfen) z.push(`${zahlWort(s.schlange.verworfen, "Speicherung wurde", "Speicherungen wurden")} nicht übernommen`);
      if (s.sync.kanalLabel) z.push(`Echtzeit-Verbindung: ${s.sync.kanalLabel}`);
      if (Array.isArray(s.server)) z.push(s.server.length ? `Server, letzte 7 Tage: ${s.server.reduce((n, y) => n + (Number(y.n) || 0), 0)} gemeldete Fehler` : "Server, letzte 7 Tage: kein gemeldeter Fehler");
      return satz(`${WORT[s.stufe] || WORT.warn}.`, z.map((text) => ({ text, ziel: DIAG })), { ziel: DIAG, grenze: `Fehler anderer Geräte sehe ich nur über den Zähler des Servers${Array.isArray(s.server) ? "." : ", und der ist gerade nicht lesbar."}` });
    },
  },
  "sys-f2": {
    titel: "Änderungen im System", quelle: "Verlauf (alle Bereiche)", braucht: ["verlauf"],
    leser(x) {
      const z = seitWann(x), l = liste(x.q.verlauf).filter((e) => istAenderung(e) && tagVon(e.ts) >= z), ziel = { view: "verlauf" }, wer = einmal(l.map((e) => e.akteur)).length;
      if (!l.length) return satz(`Seit ${datum(z)} steht keine Änderung im Verlauf.`, [], { ziel });
      return satz(`Seit ${datum(z)}: ${zahlWort(l.length, "Änderung", "Änderungen")}${wer ? ` von ${zahlWort(wer, "Person", "Personen")}` : ""}.`, zaehlen(l, (e) => bereichName(e.domaene)).map(([b, n]) => ({ text: `${b}: ${zahlWort(n, "Änderung", "Änderungen")}`, ziel })), { ziel, grenze: "Änderungen am Lohn sind nicht mitgezählt." });
    },
  },
  "sys-f3": {
    titel: "Rechte einer Rolle", quelle: "Rechte der Profile (Menü und Schreibrechte)", braucht: ["stammdaten"],
    leser(x) {
      const ziel = { view: "stamm" }, r = rolleIn(x.f.text), wort = (n) => zahlWort(n, "Bereich", "Bereiche");
      if (!r) return satz(`Es gibt ${Object.keys(DROLE_LABEL).length} Rollen, jede mit eigenen Rechten.`, Object.entries(DROLE_LABEL).map(([id, l]) => ({ text: `${l}: sieht ${wort((ansichtenVon(id) || []).length)}, schreibt in ${schreibt(x, id).length}`, ziel })), { ziel, max: 20, grenze: "Nenne eine Rolle, dann sage ich die Bereiche." });
      const A = ansichtenVon(r) || [], S = schreibt(x, r), je = new Map();
      for (const v of A) { const [l, g] = ANSICHT_LABEL[v] || [v, "Weitere"]; je.set(g, [...(je.get(g) || []), l]); }
      return satz(`${DROLE_LABEL[r]} sieht ${wort(A.length)} und schreibt in ${S.length}.`, [{ text: `Schreibt in: ${S.length ? S.join(", ") : "keinem Bereich"}`, ziel }, ...[...je].map(([g, l]) => ({ text: `Sieht ${g}: ${einmal(l).join(", ")}`, ziel }))], { ziel, max: 20 });
    },
  },
  "sys-f4": {
    titel: "Anmeldungen", quelle: "Konten (letzte Anmeldung)", braucht: ["sysKonten"],
    leser(x) {
      const K = liste(x.q.sysKonten), ziel = { view: "stamm" };
      if (!K.some((p) => Object.prototype.hasOwnProperty.call(p, "last_sign_in_at"))) return { gemessen: false, recht: true, kopf: "Die letzte Anmeldung zeigt der Server nur der Administration.", zeilen: [], ziel };
      const wer = /^online\b/.test(x.f.text) ? "Wer die App gerade offen hat, sehe ich nicht. " : "", z = zeitraum(x.f, "tag"), l = K.filter((p) => p.last_sign_in_at && inZeit(tagVon(p.last_sign_in_at), z)).sort((a, b) => txt(b.last_sign_in_at).localeCompare(txt(a.last_sign_in_at)));
      const grenze = `Wer angemeldet geblieben ist und die App nur geöffnet hat, steht hier nicht.${z.bis < x.heute ? " Gespeichert ist nur die letzte Anmeldung, eine spätere ersetzt sie." : ""}`;
      if (!l.length) return satz(`${wer}${z.wort}: Niemand hat sich neu angemeldet.`, [], { ziel, grenze });
      return satz(`${wer}${z.wort}: ${zahlWort(l.length, "Person hat", "Personen haben")} sich angemeldet.`, l.map((p) => ({ text: `${kontoName(x, p)} (${profilWort(p)}): ${zeitpunkt(p.last_sign_in_at)}`, ziel })), { ziel, grenze });
    },
  },
  "sys-f5": {
    titel: "Doppelte und widersprüchliche Daten", quelle: "Diagnose (Wochenplan, Stammdaten, Konten)", braucht: ["plan", "stammdaten"], gern: ["sysKonten", "sysDivergenz"],
    leser(x) {
      const nurAkten = /^akten\b/.test(x.f.text), K = x.q.sysKonten, M = divergenzFuerDiagnose(x.q.sysDivergenz), D = diagnose(diagnoseDaten({ weeks: x.weeks, rollen: rollenFuerDiagnose(K), divergenz: M })), z = [];
      const NUR = ["doppelte_schichten", "widerspruechliche_schichten", "rollen", "divergenz_offen"], PLAN = { view: "plan" }, STAMM = { view: "stamm" };
      if (!nurAkten) for (const b of D.probleme.filter((y) => NUR.includes(y.pruefung))) {
        if (b.pruefung === "doppelte_schichten") for (const s of b.betroffen) z.push({ text: `Schicht doppelt eingetragen: ${schichtText(s)}`, ziel: PLAN });
        else if (b.pruefung === "widerspruechliche_schichten") for (const s of b.betroffen) z.push({ text: `Zur gleichen Zeit an zwei Orten: ${schichtText(s)}`, ziel: PLAN });
        else z.push({ text: b.pruefung === "rollen" ? `${zahlWort(b.betroffen.length, "Konto hat", "Konten haben")} keine gültige Rolle` : `Zwei Speicher der App stimmen${datum(M.seit) ? ` seit ${datum(M.seit)}` : ""} nicht überein, das ist noch nicht geklärt`, ziel: b.pruefung === "rollen" ? STAMM : DIAG });
      }
      for (const g of doppelteAkten(x.leute)) z.push({ text: `${nameVon(x, g.bleibt)}: ${g.akten} Akten mit demselben Namen`, ziel: STAMM });
      for (const g of doppeltePersonalnummern(x.leute)) z.push({ text: `Gleiche Personalnummer: ${g.akten_ids.map((id) => nameVon(x, id)).join(", ")}`, ziel: STAMM });
      if (Array.isArray(K)) for (const g of kontenPruefung({ konten: K, mitarbeiter: x.leute, heute: x.heute }).doppelt) z.push({ text: `${txt(g.akte.name)}: ${g.konten.length} Konten für dieselbe Akte`, ziel: STAMM });
      const ohne = [!Array.isArray(K) ? "die Konten" : "", !Array.isArray(x.q.sysDivergenz) ? "der Abgleich der Speicher" : ""].filter(Boolean), grenze = `Geprüft sind die geladenen Wochen und die Stammdaten.${ohne.length ? ` Nicht gelesen: ${ohne.join(" und ")}.` : ""}`;
      if (!z.length) return satz("Es gibt keine doppelten oder widersprüchlichen Daten, soweit geprüft.", [], { ziel: DIAG, grenze });
      return satz(`${zahlWort(z.length, "Stelle ist", "Stellen sind")} doppelt oder widersprüchlich.`, z, { ziel: DIAG, grenze });
    },
  },
};
