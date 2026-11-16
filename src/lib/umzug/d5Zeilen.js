// ============================================================
//  K1-UMZUG-D5 (vormals U5, 31.10.2026) — JEDE DOMÄNE IHRE ZEILE :
//  app:stammdaten, state:verwaltung, state:personalakte, state:qualis,
//  state:fuhrpark, state:dispoprofiles — am KERN von K1-UMZUG-U1
//  (KERN v2c : kv_zeilen_setzen, storage.js zeilenTuerSetzen,
//  lib/schreibZeile.js).
//
//  Server : je Domäne EINE Zeile in kv_zeilen_domaenen (Migration
//  20261031500100), Spezifikation = d5_schreib_zeile_spec (20261031500000) =
//  D5_SPEC hier ; die Bank umzug-d5/d5-spec-pglite vergleicht alle drei.
//
//  Schalter je Domäne : app_config.read_from["schreib_zeile.<d>"] = "ein"
//  (KERN), Standard AUS. <d> = stammdaten, verwaltung, personalakte, qualis,
//  fuhrpark, dispoprofile (die Spiegel-Domäne). AUS : alles wie heute.
//
//  ANMELDUNG (d5Anmelden, beim Laden dieses Moduls ; main.jsx lädt es) : wie
//  zeilenDomaeneAnmelden des KERN v2d/v2e (schreiben mit Entfernen-Ankündigung
//  und Prüf-Zeilen `pruefen`, nachsenden in Zeilen samt Ankündigung/Prüfung), dazu die Meldung der D5-Regeln (d5RegelFehler) und
//  — doppelt zur Eigen-Wache des KERN (storage.js zeileEigen) — :
//  ein Schlüssel, den DIESES Konto « en part » gelesen hat (Eigen-Weg,
//  lib/kvEigen.js — das Mitarbeiter-Konto), bleibt beim Eigen-Weg. Die Tür
//  schreibt die KV-Kopie mit den Rechten des Aufrufers ; ein MA-Konto hat dort
//  kein Schreibrecht (Prod : 3 « verweigert » auf app:stammdaten) und verlöre
//  sonst seinen heutigen Weg. Es gewinnt nichts, es verliert nichts.
//
//  Ist der Schalter an UND der Spiegel der Tabelle an (app_config.kv_spiegel :
//  fuhrpark ; verwaltung + verwaltung_dokumente), schreiben die alten
//  Doppel-Schreiber (Testflagge `v2:write_to = "tables"`) nicht mehr in die
//  Spiegel-Tabellen fahrzeuge / dokument_typen (d5EinSchreiber) : eine Hand je
//  Zeile. Spiegel aus oder unbekannt : der Doppel-Schreiber bleibt wie heute.
//
//  Grenze (KERN) : app:stammdaten.mitarbeiter kennt Zahl-ids (sd_id, S04) ;
//  kvEintraege.paareListe nimmt nur Zeichenketten — eine Geste an einer
//  solchen Fiche geht den heutigen Weg (ZEILE_BLOB), sicher, nicht je Zeile
//  (Grenze des KERN, hier nur dokumentiert).
// ============================================================
import { schreibZeile } from "../../data/backendFlag.js";
import { serverSpiegelAn } from "../../data/quellenRegister.js";
import { zeilenTuerSetzen, ZEILE_BLOB, DEMO, istTeamModus } from "../storage.js";
import { zeileSchreiben } from "../schreibZeile.js";
const W = (teil) => ({ teil, pfad: teil, form: "wert" });
const O = (teil) => ({ teil, pfad: teil, form: "objekt" });
const L = (teil) => ({ teil, pfad: teil, form: "liste" });

export const D5_SPEC = Object.freeze([
  { re: /^app:stammdaten$/, domaene: "stammdaten", teile: [
    L("mitarbeiter"), O("austritte"), O("baustellenAdr"), O("rollen"), O("schreibrechte"),
    O("nachweisSaetze"), O("psa"), W("kunden"), W("funktionen"), W("pausenregel"), W("imports"), W("preis"),
    W("chefTel"), W("dispoPin"), W("verbrauch"), W("fuelBudget"), W("urlaubTage"), W("istToleranz"),
    W("zielStunden"), W("dokumentRegel"),
  ] },
  { re: /^state:verwaltung$/, domaene: "verwaltung", teile: [
    O("urlaubKonto"), L("maDokumente"), L("dokumentTypen"), L("dokumentTypenPapierkorb"), O("maFunktionen"),
    L("schulungen"), L("schulungenPapierkorb"), L("psaArtikel"), L("psaArtikelPapierkorb"), L("psaBestellungen"),
    L("psaBestellungenPapierkorb"), L("kostenPositionen"), L("kostenPapierkorb"), L("medizinischZugriffe"),
    O("urlaubFreigaben"), O("uebertragVerfallGebucht"), W("urlaubVorlage"), W("dokumentTypenStandardVersion"),
    W("dokumentTypenDublettenVersion"),
  ] },
  { re: /^state:personalakte$/, domaene: "personalakte", teile: [O("dokumente"), L("medizinischZugriffe")] },
  { re: /^state:qualis$/, domaene: "qualis", teile: [{ teil: "", pfad: null, form: "liste" }] },
  { re: /^state:fuhrpark$/, domaene: "fuhrpark", teile: [
    L("fahrzeuge"), W("einstellungen"), L("ereignisse"), L("kfzKosten"), L("versicherungen"),
    O("fuehrerscheine"), L("protokolle"), L("dokumente"), L("fahrzeugAnfragen"),
  ] },
  { re: /^state:dispoprofiles$/, domaene: "dispoprofile", teile: [{ teil: "", pfad: null, form: "objekt" }] },
]);

/** BEWUSST BLOB (Write-Skew, Lösung (a)) : diese Teile stehen NICHT in der
 *  Spezifikation — eine Geste, die sie ändert, geht ganz mit dem CAS des
 *  Schlüssels (der heutige Schutz). Liste und Begründung : docs/schalter/umzug-u5.md. */
export const D5_BLOB = Object.freeze({ "state:fuhrpark": ["zuordnungen"] });

export const D5_SCHLUESSEL = Object.freeze(["app:stammdaten", "state:verwaltung", "state:personalakte",
  "state:qualis", "state:fuhrpark", "state:dispoprofiles"]);
export const D5_DOMAENEN = Object.freeze(D5_SPEC.map((s) => s.domaene));

/** Die Spezifikation eines Schlüssels ; demo: und fremde Schlüssel : null. */
export function d5Spec(key) {
  const s = D5_SPEC.find((x) => x.re.test(String(key || "")));
  return s ? { domaene: s.domaene, teile: s.teile } : null;
}

/** Schalter `schreib_zeile.<domaene>` = "ein" (geladene Karte, kein Netz). Standard AUS. */
export function d5SchreibZeile(domaene) {
  try { return schreibZeile(domaene); } catch { return false; }
}

/** Die Spiegel der Doppel-Schreiber-Tabellen je Domäne (app_config.kv_spiegel). */
export const D5_TABELLEN_SPIEGEL = Object.freeze({ fuhrpark: ["fuhrpark"], verwaltung: ["verwaltung", "verwaltung_dokumente"] });

/** Die Spiegel-Tabelle gehört der Tür (eine Hand je Zeile) : der alte
 *  Doppel-Schreiber hält NUR still, wenn der Schalter der Domäne an ist UND
 *  der Spiegel, der die Tabelle schreibt, an ist (sonst schriebe niemand). */
export function d5EinSchreiber(domaene) {
  const sp = D5_TABELLEN_SPIEGEL[domaene];
  if (!sp || !d5SchreibZeile(domaene)) return false;
  try { return sp.every((m) => serverSpiegelAn(m)); } catch { return false; }
}

/** Hat DIESES Konto den Schlüssel « en part » gelesen (Eigen-Weg) ? */
const alsTeilGelesen = (key) => {
  try { const st = typeof window !== "undefined" && window.storage; return !!(st && typeof st.alsTeilGelesen === "function" && st.alsTeilGelesen(key)); }
  catch { return false; }
};

/** Eine Server-Regel von D5 (trg_41_d5_regeln, « D5-Regel R-.. : … ») kommt
 *  aus der Tür des KERN als « kv_zeilen_setzen : D5-Regel … » : die Meldung
 *  ohne das Präfix der Tür, die Regel benannt (`d5Regel`), Code und Ursache
 *  bleiben. Jeder andere Fehler unverändert. */
export function d5RegelFehler(e) {
  const m = String((e && e.message) || "");
  const t = /D5-Regel (R-[A-Z]\d+) : (.*)$/s.exec(m);
  if (!t) return e;
  return Object.assign(new Error(t[2]), { d5Regel: t[1], code: e.code, cause: e.cause || e });
}

/** Meldet die sechs Domänen beim KERN an (idempotent : zeilenTuerSetzen ersetzt je Domäne). */
export function d5Anmelden() {
  for (const s of D5_SPEC) {
    const spec = { domaene: s.domaene, teile: s.teile };
    zeilenTuerSetzen({
      domaene: s.domaene,
      passt: (key) => !/^demo:/.test(String(key || "")) && s.re.test(String(key || "")) && !alsTeilGelesen(key),   // regex wie der KERN v2d (echtzeit-karte)
      an: () => !DEMO && istTeamModus() && d5SchreibZeile(s.domaene),
      schreiben: (key, wert, basis, ent, pruefen) => zeileSchreiben(key, wert, basis, spec, ent, pruefen).catch((e) => { throw d5RegelFehler(e); }),
      // wie zeilenDomaeneAnmelden (KERN v2, D5 e) : die Warteschlange geht in Zeilen nach, ab der Basis vor der Unterbrechung
      nachsenden: (key, json, eintrag) => {
        if (!eintrag || typeof eintrag.zeileBasis !== "string") return ZEILE_BLOB;
        let wert, basis;
        try { wert = JSON.parse(json); basis = JSON.parse(eintrag.zeileBasis); } catch { return ZEILE_BLOB; }
        return zeileSchreiben(key, wert, basis, spec, eintrag.entfernen || null, eintrag.zeilePruefen || null).catch((e) => { throw d5RegelFehler(e); });
      },
    });
  }
}
d5Anmelden();
