// ============================================================
//  MATERIAL · AUSGABE ↔ RÜCKGABE (K1-AUSGABE-RUECKGABE, 31.10.2026).
//
//  Inhaber, 31.10.2026 (~09:12Z, laut Auftrag des Koordinators) : « Même pour
//  le matériel, on doit bien diviser. Ausgabe d'un côté, Rückgabe de l'autre.
//  Ce n'est pas bien facile de savoir. »
//
//  Ein eigener Reiter der Material-Ansicht. Die Ordnung (KW, Baustelle,
//  Spalten, Telefon-Reiter) ist die gemeinsame (`gemeinsam/AusgabeRueckgabe`),
//  die Lesung `materialAusgabeRueckgabe` (rein, eigene Bank). Die KW folgt der
//  Kopfleiste der App (`week`). `teil="anfragen"` zeigt nur den Block
//  « Neue Rückgaben von Mitarbeitern (N) » für den Kopf des Moduls.
//  Geschrieben wird hier nichts ; die Sammel-Gesten bleiben in « Material je
//  Baustelle » (QR-Verfolgung), die Prüfung in deren Prüf-Liste.
// ============================================================
import { oderLuecke } from "../../../lib/planUngelesen.js"; import { useMemo } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { AusgabeRueckgabe, MaAnfragen } from "../../gemeinsam/AusgabeRueckgabe.jsx";
import { useOrdnung } from "../../gemeinsam/useOrdnung.js"; import { Kurz } from "../../gemeinsam/Platz1223.jsx"; import { useBerlinJetzt } from "../hooks.js";
import { materialAusgabeRueckgabe, materialArWorte, MATERIAL_AR_STAND } from "../ausgabeRueckgabe.js";

export default function MaterialAusgabeRueckgabe({ mat, weeks = [], week = null, teil = "ar" }) {
  const laedt = !mat || mat.laedt;
  // 11.11 · revue : l'heure est une dépendance (useBerlinJetzt, hooks.js, S174-7).
  const jetzt = useBerlinJetzt();
  const ar = useMemo(() => (laedt ? null : materialAusgabeRueckgabe({
    inventar: mat.inventar, bewegungen: mat.bewegungen, rueckgaben: mat.rueckgaben, weeks, now: jetzt,
  })), [laedt, mat, weeks, jetzt]);
  const { nav } = useOrdnung(teil === "anfragen" ? "material-ma-anfragen" : "material-ausgabe-rueckgabe", { weeks, week });
  if (!ar) return teil === "anfragen" ? null : <div className="empty" role="status">{tt("Wird geladen …")}</div>;
  if (teil === "anfragen") { if (mat.fehler) return null;   // A4 (23.12) : Lager nicht gelesen ≠ « keine Rückgabe wartet » — der Kopf sagt es
    return <Kurz was={tt("Neue Rückgaben von Mitarbeitern")} wert={String(ar.maAnfragen.length)} ton={ar.maAnfragen.length ? "orange" : ""} art="bereich"><MaAnfragen nav={nav} anfragen={ar.maAnfragen} titel="Neue Rückgaben von Mitarbeitern" einheit={["Rückgabe", "Rückgaben"]}
      leer={oderLuecke("Keine eingereichte Rückgabe von Mitarbeitern wartet auf Prüfung.", ["state:material"])} /></Kurz>;
  }
  return (
    <section className="sec" data-anker="material.ausgabe-rueckgabe">
      <div className="sec-h"><span className="sec-n">{secIkone("⇄")}</span><span className="sec-t">{tt("Material · Ausgabe und Rückgabe")}</span></div>
      <div className="sec-sub">{tt("Links, was an Baustellen und Mitarbeiter ausgegeben wurde, rechts, was zurückgekommen ist oder als Rückgabe geprüft wird. Je Baustelle, Woche für Woche.")}</div>
      <div className="sec-b">
        <AusgabeRueckgabe nav={nav} ausgabe={ar.ausgabe} rueckgabe={ar.rueckgabe} einheit={["Buchung", "Buchungen"]}
          worte={materialArWorte(nav.filter)} status={MATERIAL_AR_STAND} />
      </div>
    </section>);
}
