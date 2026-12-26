// ============================================================
//  M9 · 30.11.2026 · C41 — « PSA erhalten — bitte unterschreiben »,
//  dans « Meine Unterschriften » (Profil de l'app Mitarbeiter).
//
//  Les remises de PSA que le bureau a enregistrées pour CE Mitarbeiter et
//  qu'il n'a pas encore signées ; un bouton les signe (une fois, par la porte
//  psa_ausgabe_unterschreiben : le serveur pose l'heure et le compte).
//  Sous read_from["psa:ausgabe_signatur_1130"] = "an" ; AUS : rien n'est
//  rendu, rien n'est lu (verwaltung/psaAusgabe.js).
// ============================================================
import { useEffect, useState } from "react"; import { useTabellenRunde } from "../../lib/useTabellenRunde.js";
import { tt } from "../../i18n.js"; import { psaSatz } from "./infoSatz.js";
import { psaAusgabeAn, meineErledigtenAusgaben, meineOffenenAusgaben, ausgabenLesen, ausgabeFehlerText, ausgabeLeseText } from "../verwaltung/psaAusgabe.js"; import { psaWarten, psaUnterschreibenOderWarten, PSA_WARTET_TEXT } from "../verwaltung/psaWarten.js"; import { useWartende } from "../../lib/wartelisteHook.js";   // MA-TELEFON 23.12

export default function PsaAusgabeUnterschreiben({ person, an = null, start = null, lesen = ausgabenLesen, unterschreiben = psaUnterschreibenOderWarten, toast = null, mitErledigten = false, leer = null }) {
  const offen = an === null ? psaAusgabeAn() : an === true;
  const [zeilen, setZeilen] = useState(start);
  const [fehler, setFehler] = useState("");
  const [laeuft, setLaeuft] = useState(null); const [runde, setRunde] = useState(0); const wartend = useWartende(psaWarten, () => setRunde((n) => n + 1));   // une signature est arrivée : la liste se relit
  const tabRunde = useTabellenRunde(/^psa_ausgaben$/); useEffect(() => {
    if (!offen || start) return undefined;
    let weg = false;
    const holen = () => lesen().then((z) => { if (!weg) { setZeilen(z); setFehler(""); } }, (e) => { if (!weg) setFehler(ausgabeLeseText(e)); });
    holen(); window.addEventListener("online", holen);   // le réseau revient : la liste se lit seule
    return () => { weg = true; window.removeEventListener("online", holen); };
  }, [offen, start, lesen, runde, tabRunde]);
  const erledigt = offen && mitErledigten ? meineErledigtenAusgaben(zeilen, person && person.maId) : [];
  if (!offen) return leer;   // MA-2 (23.12.2026) : « noch keine Unterschrift » seulement si aucune PSA n'est signée non plus
  const warten = wartend, liste = meineOffenenAusgaben(zeilen, person && person.maId).filter((z) => !warten.some((w) => w.id === z.id));
  if (!liste.length && !fehler && !erledigt.length && !warten.length) return leer;
  const signieren = async (id, z) => {
    setLaeuft(id); setFehler("");
    try {
      const r = await unterschreiben(id, z); if (r && r.wartet) { if (toast) toast(tt(PSA_WARTET_TEXT)); return; }
      setZeilen((alt) => (alt || []).map((z) => (z.id === id ? { ...z, unterschrieben_am: (r && r.unterschrieben_am) || new Date().toISOString() } : z)));
      if (toast) toast("✓ " + tt("PSA-Erhalt unterschrieben"));
    } catch (e) { setFehler(ausgabeFehlerText(e)); }
    finally { setLaeuft(null); }
  };
  return (
    <div data-anker="ma-profil.psa-ausgabe">
      {fehler && <div className="hint orange" role="status" data-stand="fehler">{tt(fehler)}</div>}
      {warten.map((w) => (
        <div key={w.id} className="drow" role="status" data-anker="ma-profil.psa-ausgabe.wartet">
          <span className="b w150">{tt("PSA erhalten")}</span>
          <span>{w.titel}</span>
          <span className="mono">{w.ausgegebenText}</span>
          <span className="wchip amber">{w.fehler ? tt(ausgabeFehlerText(w.fehler)) : <>⏳ {tt("Unterschrift wartet auf Netz")}</>}</span>
          {w.fehler && <button type="button" className="btn-ghost sm" onClick={() => { psaWarten.verwerfen(w.id); }}>{tt("Entfernen")}</button>}
        </div>))}
      {liste.map((z) => (
        <div key={z.id} className="drow" data-anker="ma-profil.psa-ausgabe.zeile">
          <span className="b w150">{tt("PSA erhalten — bitte unterschreiben")}</span>
          <span>{z.titel}</span>
          <span className="mono">{z.ausgegebenText}</span>
          <small className="mx-prof-sm" data-anker="ma-profil.psa-ausgabe.satz">{tt(psaSatz(z.ausgegebenTag))}</small>
          <span className="wchip amber">{tt("Unterschrift fehlt")}</span>
          <button type="button" className="btn-ghost sm" data-anker="ma-profil.psa-ausgabe.unterschreiben" disabled={laeuft === z.id}
            onClick={() => signieren(z.id, z)}>✍ {tt("Erhalt bestätigen und unterschreiben")}</button>
        </div>))}
      {!erledigt.length && leer}
      {erledigt.map((z) => (
        <div key={z.id} className="drow" data-anker="ma-profil.psa-ausgabe.erledigt">
          <span className="b w150">{tt("PSA erhalten")}</span>
          <span>{z.titel}</span>
          <span className="mono">{z.unterschriebenText}</span>
          <span className="wchip green">{tt("unterschrieben")}</span>
        </div>))}
    </div>
  );
}
