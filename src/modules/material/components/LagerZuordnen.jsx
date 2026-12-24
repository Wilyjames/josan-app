// ============================================================
//  REPRISE (15.12.2026) — hotfix:lager_zuordnen_1215 : « ZUORDNEN » DANS « NICHT IM LAGERBESTAND ».
//  Fiche : docs/schalter/hotfix-lager-zuordnen-1215.md. Rendu SEULEMENT clé AN (LagerAbgleich.jsx ne l'appelle pas AUS).
//   · `ZuordnenKnopf` : sous chaque nom du plan sans article (ou avec plusieurs), le bouton « Zuordnen » ouvre une petite
//     liste d'articles du Lager avec un champ de recherche, les plus proches en tête (namenZuordnung.js). La Leitung
//     en choisit un, confirme, et la porte garde le nom sur l'article (namenZuordnungTor.js).
//   · `ZuordnungenListe` : chaque nom gardé se lit « Plan-Name → Artikel », avec ses Baustellen, et « Zuordnung lösen ».
//  Aucune liste déroulante, aucune taille en pixels (sauf 1px), crème et or ; textes en allemand, « du ».
// ============================================================
import { useMemo, useState } from "react"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { zuordnungVorschlaege } from "../namenZuordnung.js";
import { zuordnungenListe } from "../../../lib/hotfixLagerZuordnen1215.js";
import { mengeMitEinheit } from "../lagerBedarf.js";
import { materialSchluessel, materialBasis } from "../materialName.js";

const PANEL = { marginTop: ".5rem", padding: ".75rem", border: "1px solid var(--linie-weich)",
  borderRadius: ".75rem", background: "var(--flaeche)" };
const LISTE = { display: "flex", flexDirection: "column", gap: ".25rem", marginTop: ".5rem" }; const LZU_CSS = ".lzu-teil{flex:1 1 12rem;min-width:0}"; const LzuStil = () => <style href="lzu-1215" precedence="lzu1215">{LZU_CSS}</style>;   // C12 (17.12) : la largeur nommée, posée par le composant seul (clé AN), pas dans la feuille globale
const WAHL = { display: "flex", alignItems: "center", gap: ".5rem", width: "100%", textAlign: "left", justifyContent: "flex-start" };

const fehlerText = (e) => (e && e.message) || tt("Das hat nicht geklappt");

/** Le bouton « Zuordnen » d'une ligne « Nicht im Lagerbestand » et sa petite liste. */
export function ZuordnenKnopf({ p, inventar = [], kannSchreiben = false, toast, children = null }) {
  const [offen, setOffen] = useState(false);
  const [suche, setSuche] = useState("");
  const [busy, setBusy] = useState(false);
  const namen = (p && Array.isArray(p.planNamen) ? p.planNamen : []).filter(Boolean);
  const liste = useMemo(() => (offen ? zuordnungVorschlaege((p && p.planNamen) || [], inventar,
    { kandidaten: (p && p.kandidaten) || [], suche, max: suche ? 12 : 8 }) : []), [offen, inventar, p, suche]);
  if (!kannSchreiben || !namen.length) return children;

  const waehlen = async (z) => {
    if (busy) return;
    const ok = await frage({
      titel: tt("Namen zuordnen?"),
      text: `${namen.join(" / ")} → ${z.name}`,
      details: tt("Der Name aus der Planung zählt dann im Lagerbestand für diesen Artikel, auf allen Baustellen. Die Planung selbst bleibt unverändert. Du kannst die Zuordnung jederzeit lösen."),
      okLabel: tt("Ja, zuordnen"),
    });
    if (!ok) return;
    setBusy(true);
    try {
      await (await import("../repository.js")).materialZuordnungTor.namenZuordnen({ planNamen: namen, artikelId: z.id });
      if (toast) toast(`${tt("Zugeordnet")}: ${namen.join(" / ")} → ${z.name}`, "ok");
      setOffen(false); setSuche("");
    } catch (e) {
      if (toast) toast(fehlerText(e), "err");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-anker="mat.abgleich.zuordnen"><LzuStil />
      <div style={{ display: "flex", alignItems: "center", gap: ".5rem", flexWrap: "wrap" }}>
        <div className="lzu-teil">{children}</div>
        <button type="button" className="btn-ghost sm" data-anker="mat.abgleich.zuordnen-knopf" aria-expanded={offen}
          disabled={busy} onClick={() => setOffen((o) => !o)}>{offen ? tt("Schließen") : tt("Zuordnen")}</button>
      </div>
      {offen && (
        <div style={PANEL} data-anker="mat.abgleich.zuordnen-liste">
          <div className="fns">{tt("Zu welchem Artikel im Lager gehört")} „{namen.join(" / ")}“?</div>
          <input className="inp" style={{ width: "100%", boxSizing: "border-box", marginTop: ".5rem" }}
            value={suche} onChange={(e) => setSuche(e.target.value)} placeholder={tt("Artikel suchen")}
            aria-label={tt("Artikel suchen")} data-anker="mat.abgleich.zuordnen-suche" />
          {!liste.length && <div className="hint" style={{ marginTop: ".5rem" }}>{tt("Kein Artikel gefunden.")}</div>}
          {liste.length > 0 && (
            <div style={LISTE} role="group" aria-label={tt("Artikel im Lager")}>
              {liste.map((z, i) => (
                <button key={z.id} type="button" className="btn-ghost sm" style={WAHL} disabled={busy}
                  data-anker="mat.abgleich.zuordnen-wahl" onClick={() => waehlen(z)}>
                  <b>{z.name}</b>
                  <span className="fns">{z.einheit || tt("Stück")}</span>
                  <span className="grow" />
                  {z.kandidat ? <span className="kf-chip orange">{tt("passt zum Namen")}</span>
                    : (i === 0 && !suche && z.wert >= 0.4 ? <span className="kf-chip gruen">{tt("am ähnlichsten")}</span> : null)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Les noms gardés : « Plan-Name → Artikel », leurs Baustellen, et « Zuordnung lösen ». */
export function ZuordnungenListe({ inventar = [], zeilen = [], kannSchreiben = false, toast }) {
  const [busy, setBusy] = useState("");
  const liste = useMemo(() => zuordnungenListe(inventar), [inventar]);
  if (!liste.length) return null;
  const plie = (s) => String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
  const k = (s) => materialSchluessel(materialBasis(s).basis) || plie(s);
  // l'écriture voisine (« GMS R » pour « GMS-R ») suit la même Zuordnung par sa clé : elle se montre aussi ici
  const orte = (z) => {
    const art = (zeilen || []).find((x) => x && x.artikelId === z.artikelId);
    const bs = art ? art.baustellen.filter((b) => (b.planNamen || []).some((n) => plie(n) === plie(z.planName) || (k(n) && k(n) === k(z.planName)))) : [];
    return bs.map((b) => `${b.baustelle} ${mengeMitEinheit(b.benoetigt, art.einheit)}`);
  };
  const loesen = async (z) => {
    if (busy) return;
    const ok = await frage({
      titel: tt("Zuordnung lösen?"),
      text: `${z.planName} → ${z.artikel}`,
      details: tt("Der Name aus der Planung zählt dann nicht mehr für diesen Artikel und steht wieder unter „Nicht im Lagerbestand“."),
      okLabel: tt("Ja, lösen"),
    });
    if (!ok) return;
    setBusy(`${z.artikelId}|${z.planName}`);
    try {
      await (await import("../repository.js")).materialZuordnungTor.zuordnungLoesen({ planName: z.planName, artikelId: z.artikelId });
      if (toast) toast(`${tt("Zuordnung gelöst")}: ${z.planName}`, "ok");
    } catch (e) {
      if (toast) toast(fehlerText(e), "err");
    } finally {
      setBusy("");
    }
  };
  return (
    <div className="kf-liste" style={{ marginTop: ".75rem" }} data-anker="mat.abgleich.zuordnungen"><LzuStil />
      <div className="fns"><b>{tt("Zugeordnet")}</b> · {tt("zählt im Lagerbestand für den Artikel")}</div>
      {liste.map((z) => {
        const o = orte(z);
        return (
          <div key={`${z.artikelId}|${z.planName}`} className="kf-item gruen" data-anker="mat.abgleich.zuordnung">
            <div className="kf-item-h"><b className="kf-item-t">{z.planName} → {z.artikel}</b><span className="grow" />
              <span className="kf-chip gruen">{tt("zugeordnet")}</span></div>
            <div style={{ display: "flex", alignItems: "center", gap: ".5rem", flexWrap: "wrap" }}>
              <div className="fns lzu-teil">{o.length ? `🚧 ${o.join(" · ")}` : tt(leerSatz("Gerade in keiner Planung.", QUELLE.material))}</div>
              {kannSchreiben && <button type="button" className="btn-ghost sm" data-anker="mat.abgleich.zuordnung-loesen"
                disabled={!!busy} onClick={() => loesen(z)}>{tt("Zuordnung lösen")}</button>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
