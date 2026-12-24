// ============================================================
//  V2 · ÉCRANS · Lot « Büro / Strategie » (fenêtre P, 18.12.2026) · BueroEcht.jsx — « Wer fehlt im Büro? » sur les faits
//  ouverts RÉELS du bureau. Monté par l'entrée Szenarien SEULEMENT sous concept:v2_zwilling_echt_1218 (V2Zwilling.jsx,
//  Antwort). Le SEUL accès serveur des écrans du Zwilling : une LECTURE (zwilling_buero_offen_lesen, migration
//  20261218510000), supabase chargé à la demande (même règle que selbst/SelbstFaelle.jsx). Aucune écriture, aucune
//  absence lue : qui manque est le CHOIX de l'écran. Banc : `porten` injectée.
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { BueroVorschlag1224, vertretungOffen } from "./bueroVorschlag1224.jsx"; import { useBueroZeit, bueroZeitBis } from "./bueroKapazitaet1224.js"; import { BueroGeben1224, bildMitGegeben, useBueroGeben } from "./bueroGeben1224.jsx";   // JUMEAU-3 24.12 : zwilling:buero_vertretung_ja_1224
import { tt } from "../../../../i18n.js";
import { tagText } from "./modell.js";
import { DROLE_LABEL } from "../../../../lib/roles.js";
import { bueroPorten, bueroFehlerText, bueroKonten, bueroBild, bueroWeg } from "./echt.js";
import { v2AuditZwillingAn } from "./schalter.js";
import { bueroKonto, nichtBueroFehler } from "./bueroTor.js";   // C2-403-C2 : garde client (AUDIT-403-C2)
// C2-KONTINUITAET-EXPERTE (F38, concept 10.7) : deux lectures comparées + « Für Fachleute », clé concept:v2_kontinuitaet_experte_1219.
import { v2KontinuitaetAn, bueroUnterschied, bueroObjekte, zwillingSchluessel } from "./kontinuitaet.js";
import { BueroUnterschied, Fachleute } from "./Kontinuitaet.jsx";

async function rpcLesen(name, args) {
  if (name !== "zwilling_buero_offen_lesen") throw Object.assign(new Error("nur lesen"), { code: "42501" });
  if (!bueroKonto()) throw nichtBueroFehler();   // C2-403-C2 : 403 pour MA / sans profil (AUDIT-403-C2) → aucun appel, « nicht gelesen »
  const { supabase } = await import("../../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

const profilName = (p) => DROLE_LABEL[p] || p;   // JUMEAU-3 24.12 : le nom du profil comme partout dans l'app, plus son code
const fristText = (iso) => (iso ? tagText(String(iso).slice(0, 10)) : "ohne Frist");

function BueroListe({ titel, zeilen, anker, mitDurch = false }) {
  return (
    <div className="v2z-feld" data-buero-liste={anker}>
      <h3>{tt(titel)} · {zeilen.length}</h3>
      {zeilen.length ? zeilen.map((z) => (
        <div key={z.id} className="v2z-zeile"><span><b>{z.titel}</b> · {tt(fristText(z.frist))}</span>
          <span className="v2e-leise">{mitDurch && z.durch ? `${tt(profilName(z.anProfil))}: ${z.durch.join(", ")}` : z.grund ? tt(z.grund) : z.profile.map((p) => tt(profilName(p))).join(", ")}</span></div>
      )) : <p className="v2e-leise">{tt("keine")}</p>}
    </div>
  );
}

// Audit §09/§10 · 10.7 (clé concept:v2_audit_zwilling_1218) : l'heure de la lecture et « Erneut lesen » si elle a échoué.
const uhrBerlin = (d) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(d);

/** JUMEAU-3 24.12 (concept 11.2) : les autres comptes de la même personne manquent avec elle — dit en une phrase, sous le choix. Pur. */
export function BueroMit1224({ mit = null }) {
  if (!mit || !mit.length) return null;
  return <p className="v2e-leise" data-mit-person-satz="">{tt(mit.length === 1 ? "Dieselbe Person hat noch ein Konto, es fehlt mit" : `Dieselbe Person hat noch ${mit.length} Konten, sie fehlen mit`)}: <b>{mit.map((k) => k.name).join(", ")}</b></p>;
}

export function BueroEcht({ porten = null, Ansicht = null }) {
  const P = useMemo(() => porten || bueroPorten(rpcLesen), [porten]);
  const [antwort, setAntwort] = useState(null);
  const [weg, setWeg] = useState([]), zeit = useBueroZeit(), echt = antwort && !antwort.fehler ? antwort : null, wegAlle = echt ? bueroWeg(echt, weg).weg : [], geben = useBueroGeben(echt, echt ? { ...bueroBild(echt, weg), weg: wegAlle } : null);   // zwilling:buero_kapazitaet_1224 · zwilling:loest_alles_1224
  const [runde, setRunde] = useState(0);
  const [um, setUm] = useState(null);
  const audit = v2AuditZwillingAn();
  const kont = v2KontinuitaetAn();
  const [paar, setPaar] = useState({ alt: null, neu: null });
  useEffect(() => { if (kont && antwort && !antwort.fehler) setPaar((p) => (p.neu === antwort ? p : { alt: p.neu, neu: antwort })); }, [kont, antwort]);
  const nochmal = () => { setAntwort(null); setRunde(runde + 1); };
  useEffect(() => { let lebt = true; P.lesen().then((r) => { if (lebt) { setAntwort(r); setUm(new Date()); } }); return () => { lebt = false; }; }, [P, runde]);
  if (!antwort) return <div className="v2e-karte" data-anker="v2.szenarien.buero"><p className="v2e-leise" role="status">{tt("Wird gelesen …")}</p></div>;
  if (antwort.fehler) return <div className="v2e-karte" data-anker="v2.szenarien.buero"><p className="v2z-wert v2e-ng">{tt("nicht gelesen")}</p><p className="v2e-leise">{tt(bueroFehlerText(antwort))}</p>
    {audit ? <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-geste="v2-buero-erneut" onClick={() => { setAntwort(null); setRunde(runde + 1); }}>{tt("Erneut lesen")}</button></div> : null}
    {!audit && kont ? <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-geste="v2-buero-nochmal" onClick={nochmal}>{tt("Erneut lesen")}</button></div> : null}</div>;
  const konten = bueroKonten(antwort);
  const b = geben ? bildMitGegeben(bueroBild(antwort, weg), geben.getan) : bueroBild(antwort, weg);
  if (typeof Ansicht === "function") return <Ansicht konten={konten} bild={b} weg={weg} setWeg={setWeg} um={um} erneut={audit || kont ? nochmal : null} profilName={profilName} fristText={fristText} geben={geben} vorschlag={<><BueroVorschlag1224 antwort={antwort} bild={{ ...b, weg: bueroWeg(antwort, weg).weg }} profilName={profilName} fristText={fristText} lesen={P.lesen} neu={() => setRunde((x) => x + 1)} zeit={zeit} /><BueroGeben1224 g={geben} profilName={profilName} haupt={!vertretungOffen(antwort, { ...b, weg: wegAlle }, zeit)} /></>} zeitBis={zeit ? (z) => bueroZeitBis(antwort, z.anProfil, z.frist, zeit, bueroWeg(antwort, weg).weg) : null}
    fuss={kont ? <><BueroUnterschied u={paar.alt ? bueroUnterschied(paar.alt, paar.neu, weg) : null} /><Fachleute id="buero" schluessel={zwillingSchluessel()} gelesen={um} objekte={bueroObjekte(antwort)} /></> : null} />;   // zwilling:buero_frage_1224
  return (
    <div className="v2e-karte" data-anker="v2.szenarien.buero">
      <h3>{tt("Wer fehlt im Büro?")}</h3>
      <p className="v2e-leise">{tt("Echte offene Punkte des Büros; die Abwesenheit ist nur angenommen, nichts wird eingetragen.")}</p>
      {audit && um ? <p className="v2e-leise" data-gelesen-um="">{tt("Gelesen um")} {uhrBerlin(um)} · <button type="button" className="v2e-knopf" data-klein="" data-geste="v2-buero-erneut" onClick={() => { setAntwort(null); setRunde(runde + 1); }}>{tt("Erneut lesen")}</button></p> : null}
      {!audit && um && kont ? <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-klein="" data-geste="v2-buero-nochmal" onClick={nochmal}>{tt("Neu lesen und vergleichen")}</button></div> : null}
      <div className="v2e-wahl" role="group" aria-label={tt("Wer fehlt")}>
        {konten.map((k) => <button key={k.id} type="button" aria-pressed={weg.includes(k.id)} data-konto={k.id} onClick={() => setWeg(weg.includes(k.id) ? weg.filter((x) => x !== k.id) : [...weg, k.id])}>{k.name}</button>)}
      </div>
      <BueroMit1224 mit={b.mitPerson} />
      {weg.length ? <>
        <p data-buero-text=""><b>{tt(b.text)}</b></p>
        {b.ersteFrist ? <p className="v2e-leise" data-erste-frist="">{tt("Erste Frist ohne Empfänger")}: <b>{tt(fristText(b.ersteFrist))}</b></p> : null}{b.risiko && b.risiko.liste === "kapazitaet" ? <p className="v2e-leise" data-risiko-frist="">{tt("Erste Frist in Gefahr")}: <b>{tt(fristText(b.risiko.frist))}</b> · {tt("die Vertretung ist da, ihre Kapazität ist nicht gemessen")}</p> : null}
        <div className="v2z-vier">
          <BueroListe titel="Fällig" zeilen={b.faellig} anker="faellig" />
          <BueroListe titel="Übernommen" zeilen={b.uebernommen} anker="uebernommen" mitDurch />
          <BueroListe titel="Vertretung da, Kapazität offen" zeilen={b.kapazitaet} anker="kapazitaet" mitDurch />
          <BueroListe titel="Ohne Empfänger" zeilen={b.ohneEmpfaenger} anker="ohne" />
        </div>
      </> : <p className="v2e-leise">{tt("Wähle, wer fehlen soll.")}</p>}
      {kont ? <><BueroUnterschied u={paar.alt ? bueroUnterschied(paar.alt, paar.neu, weg) : null} /><Fachleute id="buero" schluessel={zwillingSchluessel()} gelesen={um} objekte={bueroObjekte(antwort)} /></> : null}
    </div>
  );
}

