// ============================================================
//  M3 (08.12.2026) — le bloc « Lexoffice — Abgleich » du Leitstand (Belege), pour le Büro (Kraftstoff-Manager, GF, Admin :
//  darfFreigeben ; le serveur juge à nouveau, 42501). Monté SEULEMENT sous kraftstoff:lexoffice_status_1201 ET
//  kraftstoff:lexoffice_schon_da_1208 (AUS : rien de monté, rien de lu).
//  « Mit Lexoffice abgleichen » : kraftstoff_lexoffice_abgleichen → la fonction de bord compare les Belege en attente
//  avec la liste Lexware (même montant au cent, ±1 jour) et MARQUE seulement — jamais un envoi. L'écran relit le suivi
//  30 s et 90 s plus tard ; les pastilles des cartes disent le résultat (« Bereits in Lexoffice … » / « nicht vorhanden »).
//  Aucune règle CSS neuve (sec, hint, bst-ok, kf-chip).
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js"; import { fehlerKlartext as klartext } from "../../../lib/fehlerKlartext.js";   // N4 (13.12, app-B BAS)
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { lexofficeAbgleichen, abgleichText, schonDaZaehlen, lexofficeKarte, lexofficeZeilenLaden, lexofficeAbonnieren,
  lexofficeVeraltet } from "../lexofficeStatus.js";

const NACHLESEN_MS = [30_000, 90_000];

export default function LexofficeAbgleich({ toast = null, api = { abgleichen: lexofficeAbgleichen } }) {   // api : bancs
  const [karte, setKarte] = useState(() => lexofficeKarte());
  const [busy, setBusy] = useState(false);
  const [meldung, setMeldung] = useState("");
  const uhren = useRef([]);
  useEffect(() => {
    let lebt = true;
    lexofficeZeilenLaden().then((k) => { if (lebt) setKarte(k); }).catch(() => {});
    const ab = lexofficeAbonnieren((k) => { if (lebt) setKarte(k); });
    return () => { lebt = false; ab(); for (const u of uhren.current) clearTimeout(u); uhren.current = []; };
  }, []);
  const z = schonDaZaehlen(karte);
  const los = async () => {
    setBusy(true);
    try {
      const r = await api.abgleichen();
      const t = tt(abgleichText(r));
      setMeldung(t);
      if (toast) toast(r && r.status === "aufgerufen" ? "✓ " + t : t);
      if (r && r.status === "aufgerufen")
        for (const ms of NACHLESEN_MS) uhren.current.push(setTimeout(() => { lexofficeVeraltet().catch(() => {}); }, ms));
    } catch (e) {
      const t = tt("Nicht möglich") + " — " + (klartext(e) || tt("unbekannter Fehler"));   // N4 (13.12, app-B BAS) : la meldung reste à l'écran — jamais le texte technique brut
      setMeldung(t);
      if (toast) toast(t);
    } finally { setBusy(false); }
  };
  return (
    <section className="sec" data-anker="kraftstoff.lexoffice-abgleich-block">
      <div className="sec-h"><span className="sec-n">{secIkone("⇄")}</span>
        <span className="sec-t">{tt("LEXOFFICE — ABGLEICH")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Prüft die wartenden Tankbelege: liegt derselbe Betrag (± 1 Tag) schon in Lexoffice, z. B. von Hand hochgeladen? Es wird nichts gesendet — die Belege werden nur markiert.")}</div>
        <div className="hint" data-anker="kraftstoff.lexoffice-abgleich-zahlen" style={{ display: "flex", flexWrap: "wrap", gap: "4px 6px", alignItems: "center" }}>
          <span className="kf-chip gruen">{tt("In Lexoffice")}: {z.gesendet}</span>
          <span className={"kf-chip " + (z.bereits ? "orange" : "grau")}>{tt("Bereits vorhanden, offen")}: {z.bereits}</span>
          <span className="kf-chip grau">{tt("Als erledigt markiert")}: {z.erledigt}</span>
          <span className="kf-chip grau">{tt("Wartend")}: {z.wartend}</span>
        </div>
        <div className="kf-lt-akt no-print" style={{ marginTop: "var(--sp-3)" }}>
          <button className="bst-ok" data-anker="kraftstoff.lexoffice-abgleichen" disabled={busy} onClick={los}>
            ⇄ {tt("Mit Lexoffice abgleichen")}</button>
        </div>
        {meldung && <div className="hint" role="status" data-anker="kraftstoff.lexoffice-abgleich-meldung">{meldung}</div>}
      </div>
    </section>
  );
}
