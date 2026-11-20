// ============================================================
//  17.11.2026 · « TOUT SUR COMMANDE » — LES PIÈCES QUI ATTENDENT UN CLIC.
//  Sous dokument:nachfuehren_auf_kommando (AN), le passage du Wochenplan ne réécrit plus une pièce existante : il la
//  marque « Plan geändert » (lib/dokument/nachfuehrenAufKommando.js). Ici, chaque pièce marquée et SON bouton
//  « Nach Plan aktualisieren » : le geste de la personne, la même porte (`nachfuehren`), le droit `dateien`, la trace
//  à son nom. Un bouton désactivé dit pourquoi (title + ligne visible, garde S38). AUS : ne rend rien.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../i18n.js";
import { nachfuehrenAufKommandoAn, veraltetListe, veraltetAbonnieren } from "../../lib/dokument/nachfuehrenAufKommando.js";
import { dokumentAblage } from "../../lib/dokument/ablage.js";
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";
import { verlaufAkteur } from "../../lib/verlauf.js";
import { istLnwVorlage } from "../../lib/lnwVordruck.js";
import { CHECKLISTE_VORLAGE } from "../../lib/checkliste.js";
import { KONTROLLE_VORLAGE_ID } from "../../lib/kontrolle.js";

const vorlageName = (v) => (istLnwVorlage(v) ? tt("Leistungsnachweis") : v === CHECKLISTE_VORLAGE ? tt("Checkliste") : v === KONTROLLE_VORLAGE_ID ? tt("Baustellenkontrolle") : String(v || ""));

const datum = (z) => { const v = z && z.von, b = z && z.bis; const f = (t) => (t ? String(t).slice(8, 10) + "." + String(t).slice(5, 7) + "." : ""); return v ? f(v) + (b && b !== v ? "–" + f(b) : "") : ""; };

// 20.11 · rendu seul (purement visuel) : la pastille reprend `.wchip.amber` (déjà stylée, clair et sombre) avec les
// variables du thème ; le bouton reste petit (≈32 px) ; la Baustelle s'affiche sans le suffixe de grappe « |0 »
// (m.baustelle et m.kette restent intacts, la valeur brute reste dans le title).
const CHIP = { background: "var(--st-warn-fl)", color: "var(--st-warn)", fontSize: "var(--fs-xxs)", fontWeight: 600, textTransform: "none", letterSpacing: 0, padding: "1px 8px", margin: 0, display: "inline-block", whiteSpace: "nowrap", lineHeight: 1.5 };
const KNOPF = { minHeight: 32, height: 32, padding: "0 var(--sp-3)", fontSize: "var(--fs-sm)", lineHeight: 1, whiteSpace: "nowrap", width: "auto" };
const baustelleSicht = (b) => { const t = String(b || ""); const k = t.lastIndexOf("|"); if (k < 0) return t; const n = t.slice(k + 1).trim(); return t.slice(0, k).trim() + (n && n !== "0" ? " (" + n + ")" : ""); };

export default function PlanVeraltetLeiste({ data, drole = "", wer = "", toast = null }) {
  const [liste, setListe] = useState(() => veraltetListe());
  const [laeuft, setLaeuft] = useState("");
  useEffect(() => veraltetAbonnieren(() => setListe(veraltetListe())), []);
  if (!nachfuehrenAufKommandoAn() || !liste.length) return null;
  const darf = darfSchreiben("dateien", drole, schreibRechteAktuell());
  const sag = (t, art) => { if (typeof toast === "function") toast(t, art); };
  const aktualisieren = async (m) => {
    if (!darf || laeuft) return;
    setLaeuft(m.kette);
    try {
      const { nachPlanAktualisieren } = await import("../../lib/dokument/planFolger.js");
      const von = (verlaufAkteur() && verlaufAkteur().name) || drole || "Disposition";
      const r = await nachPlanAktualisieren(data, { ablage: dokumentAblage, von, wer: wer || drole, kette: m.kette, gruppe: m.gruppe });
      if (r.ohneRecht) sag(tt("Keine Berechtigung, Dokumente zu schreiben."), "err");
      else if (r.refus && r.refus.length) sag(tt("Nicht aktualisiert") + ": " + r.refus.map((x) => String((x && (x.text || x.code)) || x)).join(", "), "err");
      else if (r.geschrieben) sag(tt("Neue Version nach dem aktuellen Plan angelegt."));
      else sag(tt("Keine Änderung gegenüber der letzten Version — nichts neu erzeugt."));
    } catch (e) { sag(tt("Nicht aktualisiert") + ": " + String((e && e.message) || e), "err"); }
    finally { setLaeuft(""); }
  };
  const grund = !darf ? tt("Kein Schreibrecht für Dokumente (dateien).") : laeuft ? tt("Wird aktualisiert …") : "";
  return (
    <section className="card" data-anker="plan-veraltet.leiste" style={{ margin: "0 0 var(--sp-3)", padding: "var(--sp-3) var(--sp-4)", fontSize: "var(--fs-md)", lineHeight: 1.4, minWidth: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "var(--sp-2)", flexWrap: "wrap", alignItems: "baseline" }}>
        <b style={{ fontSize: "var(--fs-md)", fontWeight: 600 }}>{tt("Plan geändert — Dokumente warten auf Aktualisierung")}</b>
        <span className="lnp-zahl" style={{ fontSize: "var(--fs-sm)", color: "var(--tx-muted)", whiteSpace: "nowrap" }}><b style={{ fontWeight: 600 }}>{liste.length}</b> {tt(liste.length === 1 ? "Dokument" : "Dokumente")}</span>
      </div>
      <div style={{ margin: "2px 0 var(--sp-2)", fontSize: "var(--fs-sm)", color: "var(--tx-muted)" }}>{tt("Der Wochenplan hat sich nach diesen Dokumenten geändert. Eine neue Version entsteht erst, wenn du sie anstößt.")}</div>
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {liste.map((m, i) => {
          const aus = !darf || (!!laeuft && laeuft !== m.kette);
          return (
            <li key={m.kette} data-anker="plan-veraltet.stueck" data-kette={m.kette}
              style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-1) var(--sp-3)", alignItems: "center", justifyContent: "space-between", minWidth: 0, padding: "var(--sp-2) 0", borderTop: i ? "var(--bd-soft)" : "none" }}>
              <span style={{ flex: "1 1 18rem", minWidth: 0, overflowWrap: "anywhere" }}>
                <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-1) var(--sp-2)" }}>
                  <b style={{ fontWeight: 600 }}>{vorlageName(m.vorlage) || m.vorlage}</b>
                  <span className="wchip amber" style={CHIP}>{tt("Plan geändert")}</span>
                </span>
                <span style={{ display: "block", fontSize: "var(--fs-sm)", color: "var(--tx-muted)" }}>
                  {m.baustelle ? <span title={m.baustelle}>{baustelleSicht(m.baustelle)}{" · "}</span> : null}{datum(m.zeitraum) ? datum(m.zeitraum) + " · " : ""}{tt("Version")} {m.version}
                </span>
              </span>
              <span style={{ display: "grid", justifyItems: "end", gap: 2, marginLeft: "auto", flex: "0 0 auto" }}>
                <button type="button" className="btn btn-sm" data-anker="plan-veraltet.aktualisieren" style={KNOPF}
                  disabled={aus || laeuft === m.kette} title={aus || laeuft === m.kette ? grund : tt("Neue Version nach dem aktuellen Plan anlegen")}
                  aria-busy={laeuft === m.kette ? "true" : "false"} onClick={() => aktualisieren(m)}>
                  {laeuft === m.kette ? tt("Wird aktualisiert …") : tt("Nach Plan aktualisieren")}</button>
                {!darf && <small className="hint" data-anker="plan-veraltet.grund" style={{ fontSize: "var(--fs-xs)", color: "var(--tx-muted)", background: "none", padding: 0, margin: 0 }}>{grund}</small>}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
