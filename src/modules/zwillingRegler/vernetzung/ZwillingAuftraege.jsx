// ============================================================
//  VERNETZUNG V5 (17.12.2026) — « Aufträge des Zwillings » : la carte des ordres (niveaux 2, 3, 4) dans « Mein Zwilling »
//  (MeinZwillingD1), sous la clé vernetzung:ausfuehrer_1217 (avec la maîtresse). Clé AUS : non montée.
//  À l'ouverture : la liste est lue et montrée TOUT DE SUITE (23.12.2026 : elle attendait plus de 200 appels) ; puis V6 — les branchements
//  des domaines allumés sont chargés et leurs déclencheurs passent (lauf.js), sauf si cette session l'a fait il y a moins de 5 min ; puis les
//  ordres « faellig » (délai d'Einspruch passé, ou Ja donné) s'exécutent (faelligeAusfuehren) ; la liste est relue si quelque chose a bougé. Gestes : Vorschlag → Verwerfen ; nach Ja → Ja, ausführen / Nein ; Einspruchsfrist → Einspruch ;
//  ausgeführt → Rückgängig (si le geste le permet). Heures affichées en heure de Berlin. Textes allemands, aucun nom.
// ============================================================
import { useEffect, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js"; import { linkAdresse } from "../../../lib/navigation/adresse.js"; import { useAutomatikDarf } from "../../../lib/automatikTor.js";
import { tt } from "../../../i18n.js";
import { ZpKarte, ZpKopf, ZpListe, ZpZeile, ZpAktion, ZpLeer, ZpFehler, ZpMeldung } from "../premium/Teile.jsx";
import { gesteVon, gesteGrenzeText, rueckMoeglich } from "../../../lib/vernetzung/gesten.js";
import { AUFTRAG_PORTEN, faelligeAusfuehren, jaSagen, neinSagen, rueckgaengigMachen, vorschlagAnnehmen, fehlerKlaeren, HALT_TEXT } from "../../../lib/vernetzung/ausfuehren.js"; import { zusatzGeste, vorschlagJaAn } from "../../../lib/vernetzung/pflege1223.js";   // C2-BLOCKADEN 23.12. (AUS : null)
import { ausfuehrerAn } from "../../../lib/vernetzung/leser.js";
import { AUFTRAG_STATUS_TEXT, uhrzeitBerlin } from "./auftragText.js";
import { wirkungLaden, vernetzungLauf, vernetzungLaufAm, wirkungAn } from "../../../lib/vernetzung/lauf.js";
import { TAKT_MS } from "../../../lib/vernetzung/laufTakt1221.js";
import { klartextAn, klartextLaden, klartext } from "./auftragKlartext.js";

const OFFEN = ["vorschlag", "wartet_ja", "einspruch_frist", "faellig", "ausgefuehrt", "fehler"];

/** `porten` : bancs ; sinon le vrai serveur. */
export default function ZwillingAuftraege({ porten = AUFTRAG_PORTEN, nur = "" }) {   /* P3 : `nur` = début de l'id des gestes montrés ("" : tous) */ const filtern = (l) => (nur ? l.filter((a) => a && String(a.geste || "").startsWith(nur)) : l);
  const [liste, setListe] = useState(null); const [meldung, setMeldung] = useState(null); const [laeuft, setLaeuft] = useState(false); const [zeige, setZeige] = useState(20); const [halt, setHalt] = useState([]);   // halt : les ordres qu'un Stopp retient (clé AUS : toujours vide)
  const lesen = async () => { const l = await porten.lesen({ p_status: OFFEN }); setListe(Array.isArray(l) ? filtern(l) : { fehler: true }); };
  const automatik = useAutomatikDarf(); useEffect(() => { let weg = false; const zeigen = async () => { const l = await porten.lesen({ p_status: OFFEN }); if (!weg) setListe(Array.isArray(l) ? filtern(l) : { fehler: true }); }; (async () => { await zeigen(); if (!automatik) return; /* app_config pas lue : la liste se montre, rien ne s’exécute */ const frisch = vernetzungLaufAm() > 0 && Date.now() - vernetzungLaufAm() < TAKT_MS; let neu = 0; if (!frisch) { await wirkungLaden(); const r = await vernetzungLauf(porten); neu = (r && r.neu) || 0; } const f = await faelligeAusfuehren({}, porten); if (!weg && f && f.angehalten) setHalt(f.angehalten); if (!weg && (neu || (f && f.gelesen))) await zeigen(); })(); return () => { weg = true; }; }, [automatik]);   // eslint-disable-line react-hooks/exhaustive-deps 
  useTabellenRuf(/^zwilling_auftraege$/, () => { if (!laeuft) lesen(); });
  const tun = async (f, gut) => {
    setLaeuft(true);
    try { const r = await f(); setMeldung(r && r.lief ? { ton: "ok", text: gut } : { ton: r && ["abgebrochen", "stopp", "andere_person"].includes(r.grund) ? "ok" : "fehler", text: r && r.grund === "kein_recht" ? "Keine Berechtigung für diesen Schritt." : (r && r.text) || "Nicht ausgeführt — bitte erneut versuchen." }); await lesen(); } finally { setLaeuft(false); }
  };
  const [karten, setKarten] = useState(null);   // C2-SIM-FREI : les noms que la liste cite (auftragKlartext.js)
  useEffect(() => { let weg = false; if (klartextAn() && Array.isArray(liste) && liste.length) klartextLaden(liste).then((k) => { if (!weg) setKarten(k); }); return () => { weg = true; }; }, [liste]);
  if (!liste) return <ZpKarte anker="zwilling-auftraege"><ZpKopf titel={tt("Aufträge des Zwillings")} /><ZpLeer titel={tt("Wird geladen …")} neutral /></ZpKarte>;
  if (liste.fehler) return <ZpKarte anker="zwilling-auftraege"><ZpFehler titel={tt("Aufträge nicht gelesen")} onErneut={lesen} /></ZpKarte>;
  return (
    <ZpKarte anker="zwilling-auftraege" label={tt("Aufträge des Zwillings")}>
      <ZpKopf titel={tt("Aufträge des Zwillings")} satz={tt("Was der Zwilling vorschlägt, nach deinem Ja tut oder nach der Einspruchsfrist selbst erledigt.")} zahl={{ wert: liste.length, label: tt("Aufträge") }} />
      {meldung ? <ZpMeldung fehler={meldung.ton === "fehler"}>{tt(meldung.text)}</ZpMeldung> : null}
      {!liste.length ? <ZpLeer titel={tt("Keine offenen Aufträge")} neutral /> : (
        <ZpListe>
          {(vorschlagJaAn() ? liste.slice(0, zeige) : liste).map((a) => {
            const g = gesteVon(a.geste), mehr = zusatzGeste(a);
            const werte = Object.entries(a.entwurf || {}).filter(([k, v]) => v !== "" && !(nur && OHNE_NUTZEN.test(k))).map(([k, v]) => `${nur ? tt(WORT[k] || k) : k}: ${nur && k === "status" ? tt(WORT[v] || v) : v}`).join(" · ");
            const meta = [tt(a.status === "wartet_ja" && a.darf_entscheiden === false ? "Wartet auf ein Ja (Stufe 3)" : a.status === "faellig" && halt.includes(a.id) ? HALT_TEXT.stopp : AUFTRAG_STATUS_TEXT[a.status] || a.status), a.status === "einspruch_frist" && a.einspruch_bis ? `${tt("Einspruch bis")} ${uhrzeitBerlin(a.einspruch_bis)}` : "", klartextAn() ? klartext(a.entwurf, karten) : werte, g ? tt(gesteGrenzeText(g, a.entwurf || {})) : tt("Geste unbekannt"), a.darf_entscheiden === false ? a.entscheidet : ""].filter(Boolean).join(" — ");
            return (
              <ZpZeile key={a.id} titel={g ? tt(g.text) : a.geste} meta={meta} data-auftrag={a.id} data-status={a.status}
                rechts={(
                  <>
                    {a.status === "wartet_ja" && a.darf_entscheiden !== false ? <ZpAktion disabled={laeuft} onClick={() => tun(async () => { const r = await jaSagen(a, {}, porten); if (r && r.grund === "stopp") setHalt((x) => [...x, a.id]); return r; }, "Ausgeführt.")}>{tt("Ja, ausführen")}</ZpAktion> : null}
                    {mehr === "vorschlag_ja" && a.darf_entscheiden !== false ? <ZpAktion disabled={laeuft} onClick={() => tun(() => vorschlagAnnehmen(a, {}, porten), "Ausgeführt.")}>{tt("Ja, ausführen")}</ZpAktion> : null}
                    {mehr === "stammdaten" ? <a className="zp-aktion" data-art="sek" href={linkAdresse("/stamm")}>{tt("Stammdaten öffnen")}</a> : null}
                    {mehr === "fehler" && a.darf_entscheiden !== false ? <ZpAktion disabled={laeuft} onClick={() => tun(() => fehlerKlaeren(a, "noch_einmal", {}, porten), "Ausgeführt.")}>{tt("Noch einmal")}</ZpAktion> : null}
                    {mehr === "fehler" && a.darf_entscheiden !== false ? <ZpAktion art="sek" disabled={laeuft} onClick={() => tun(() => fehlerKlaeren(a, "verwerfen", {}, porten), "Verworfen.")}>{tt("Verwerfen")}</ZpAktion> : null}
                    {(["vorschlag", "wartet_ja", "einspruch_frist"].includes(a.status) || (a.status === "faellig" && halt.includes(a.id))) && a.darf_entscheiden !== false ? <ZpAktion art="sek" disabled={laeuft} onClick={() => tun(() => neinSagen(a, "", porten), a.status === "einspruch_frist" ? "Einspruch eingelegt." : "Verworfen.")}>{tt(a.status === "einspruch_frist" ? "Einspruch" : a.status === "vorschlag" ? "Verwerfen" : "Nein")}</ZpAktion> : null}
                    {a.status === "ausgefuehrt" && rueckMoeglich(g, a) && !(a.ergebnis && a.ergebnis.geklaert) ? <ZpAktion art="sek" disabled={laeuft} onClick={() => tun(() => rueckgaengigMachen(a, {}, porten), "Rückgängig gemacht.")}>{tt("Rückgängig")}</ZpAktion> : null}
                  </>
                )} />
            );
          })}
        </ZpListe>
      )}
      {vorschlagJaAn() && liste.length > zeige ? <ZpAktion art="sek" onClick={() => setZeige(zeige + 20)}>{tt("Weitere anzeigen")} ({liste.length - zeige})</ZpAktion> : null}
    </ZpKarte>
  );
}
/** C2-BLOCKADEN 23.12 : la carte pour « Mein Zwilling » (vue Fokus), qui ne la montrait pas ; clé zwilling:vorschlag_ja_1223 AUS : null. */
export const auftraegeDazu = () => (vorschlagJaAn() && ausfuehrerAn() ? <ZwillingAuftraege /> : null);   // eslint-disable-line react-refresh/only-export-components
/** Dans la carte des projets : ni identifiant technique ni phrase répétée, des mots lisibles. */
const OHNE_NUTZEN = /^id$|Id$|^notiz$/;
const WORT = Object.freeze({ nr: "Nr.", projektNr: "Projekt-Nr.", los: "Los", positionen: "Positionen", tag: "Tag", art: "Art", vom: "Vom", gueltigBis: "Gültig bis", stand: "Stand", seit: "Seit", von: "Von", status: "Neuer Status", pruefung: "in Prüfung",
  menge: "Menge", einheit: "Einheit", baustelle: "Baustelle" });
const SCHMAL = "@media (max-width:37.5rem){.pj-auftraege .zp-zeile{display:flex;flex-direction:column;align-items:stretch;gap:.625rem}.pj-auftraege .zp-zeile-rechts{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:flex-start}}";
/** P3 (23.12) : les ordres des projets seulement, pour « Mein Zwilling » (MeinZwillingFokus.jsx). Clé vernetzung:wirkung_projekte_1217 AUS : rien. */
export function ProjektAuftraege() { return wirkungAn("projekte") ? <div className="pj-auftraege"><style>{SCHMAL}</style><ZwillingAuftraege nur="pj." /></div> : null; }
