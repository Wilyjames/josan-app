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
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { AusgabeRueckgabe, MaAnfragen } from "../../gemeinsam/AusgabeRueckgabe.jsx";
import { useOrdnung } from "../../gemeinsam/useOrdnung.js";
import { materialAusgabeRueckgabe } from "../ausgabeRueckgabe.js";

export default function MaterialAusgabeRueckgabe({ mat, weeks = [], week = null, teil = "ar" }) {
  const laedt = !mat || mat.laedt;
  const ar = useMemo(() => (laedt ? null : materialAusgabeRueckgabe({
    inventar: mat.inventar, bewegungen: mat.bewegungen, rueckgaben: mat.rueckgaben, weeks, now: new Date(),
  })), [laedt, mat, weeks]);
  const { nav } = useOrdnung(teil === "anfragen" ? "material-ma-anfragen" : "material-ausgabe-rueckgabe", { weeks, week });
  if (!ar) return teil === "anfragen" ? null : <div className="empty" role="status">{tt("Wird geladen …")}</div>;
  if (teil === "anfragen") {
    return <MaAnfragen nav={nav} anfragen={ar.maAnfragen} titel="Neue Rückgaben von Mitarbeitern" einheit={["Rückgabe", "Rückgaben"]}
      leer="Keine eingereichte Rückgabe von Mitarbeitern wartet auf Prüfung." />;
  }
  return (
    <section className="sec" data-anker="material.ausgabe-rueckgabe">
      <div className="sec-h"><span className="sec-n">⇄</span><span className="sec-t">{tt("MATERIAL · AUSGABE UND RÜCKGABE")}</span></div>
      <div className="sec-sub">{tt("Links, was an Baustellen und Mitarbeiter ausgegeben wurde, rechts, was zurückgekommen ist oder als Rückgabe geprüft wird. Je Baustelle, Woche für Woche.")}</div>
      <div className="sec-b">
        <AusgabeRueckgabe nav={nav} ausgabe={ar.ausgabe} rueckgabe={ar.rueckgabe} einheit={["Buchung", "Buchungen"]}
          worte={{ ausgabeUnter: "Ausgabe-Buchungen an Baustelle oder Person.", rueckgabeUnter: "Rückgabe-Buchungen (ok, defekt, fehlt) und eingereichte Rückgaben in Prüfung.",
            leerAusgabe: "In dieser Woche wurde nichts ausgegeben.", leerRueckgabe: "In dieser Woche ist nichts zurückgekommen." }}
          status={{ id: "status", label: "Stand", optionen: [{ wert: "offen", label: "offen" }, { wert: "zurueck", label: "zurück" }, { wert: "erledigt", label: "erledigt" }] }} />
      </div>
    </section>);
}
