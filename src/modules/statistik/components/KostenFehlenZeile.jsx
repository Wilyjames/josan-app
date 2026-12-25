// A4, 24.12.2026 — die eine Zeile « In diesen Kosten fehlt: … » (FehltInKosten.jsx, Z2) und, was darunter aufgeht : « 16 Artikel ohne Preis », je Eintrag ein Tipp
// dorthin, wo der Betrag steht. Dieselbe Rechnung wie Wily (« Welche Kosten fehlen? »). Schalter statistik:kosten_fehlen_1224 ; aus : genau die Zeile von FehltInKosten.
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js"; import FehltInKosten from "./FehltInKosten.jsx"; import { grundText } from "../fehltInKosten1224.js"; import { ansichtenVon } from "../../../lib/roles.js";
import { artikelZielSetzen } from "../../material/artikelZiel1224.js"; import { kostenFehlenAn, eineZeile, eintragView } from "../kostenFehlen1224.js"; import { kostenFehlenLesen } from "../kostenFehlenLesen1224.js";
import { euro } from "../../../lib/format.js"; import { artikelPreis, STANDARD_WORT } from "../../standardwerte/katalog.js"; import { standardJetzt } from "../../standardwerte/jetzt.js"; import { queryClient } from "../../../data/queryClient.js"; import KostenEintragen from "./KostenEintragen.jsx"; import { kostenEintragenAn, hatFeld, NEU_WORT, kostenListeNehmen } from "../kostenEintragen1224.js"; import { zielListe, eintragZiel } from "../kostenZiel1224.js"; import { feldZiel } from "../../../lib/navigation/feldZiel1224.js";

const ZEIGT = 8, darfSehen = (drole, view) => { try { return (ansichtenVon(drole) || []).includes(view); } catch { return false; } };
const wort = (e) => [e.name, e.art === "preis" && e.raus > 0 ? `${String(e.raus).replace(".", ",")} ${e.einheit} ${tt("schon ausgegeben")}` : "", e.nummer, e.tag].filter(Boolean).join(", ");

export function KostenFehlenAnsicht({ fehlt, module, drole = null, goto = null, offenAmAnfang = null }) {
  const [offen, setOffen] = useState(offenAmAnfang), [alle, setAlle] = useState(false), [key, nr] = String(offen || "").split(":");
  const modul = (module || []).find((m) => m.key === key) || null, arten = modul ? [...new Set(modul.eintraege.map((e) => e.art))] : [], liste = modul ? modul.eintraege.filter((e) => e.art === arten[Number(nr)]) : [];
  const hin = (e) => { if (e.art === "preis") artikelZielSetzen(e.id); goto(eintragView(e, modul.view)); }, kann = (e) => typeof goto === "function" && darfSehen(drole, eintragView(e, modul.view));
  return <>
    <FehltInKosten fehlt={{ ...fehlt, liste: eineZeile(fehlt && fehlt.liste, module) }} drole={drole} goto={goto} auf={{ offen, um: (k) => { setOffen(offen === k ? null : k); setAlle(false); } }} />
    {liste.length ? <ul className="kfz-fehlt">
      {liste.slice(0, alle ? liste.length : ZEIGT).map((e) => <li key={e.id}>{kann(e) ? <button type="button" data-anker="statistik.kosten-fehlen-eintrag" onClick={() => hin(e)}>{wort(e)}</button> : <span>{wort(e)}</span>}</li>)}
      {!alle && liste.length > ZEIGT ? <li><button type="button" className="muted" onClick={() => setAlle(true)}>{tt("Alle zeigen")} (+{liste.length - ZEIGT})</button></li> : null}
    </ul> : null}
  </>;
}

/** 25.12.2026 : ein Artikel ohne Preis zählt schon, mit dem Standardwert (standardwerte:rechnen_1223). Wer hier einen kleineren Preis einträgt, sieht die Kosten sinken : die Zeile sagt es vorher. */
const bisher = (e) => { const p = artikelPreis({ name: e.name }, standardJetzt()); return p.standard ? `, ${tt("zählt bisher mit")} ${euro(p.preis)} ${tt("je")} ${e.einheit} (${tt(STANDARD_WORT)})` : ""; };
const zusatzVon = (e) => [e.art === "preis" && e.raus > 0 ? `${String(e.raus).replace(".", ",")} ${e.einheit} ${tt("schon ausgegeben")}${bisher(e)}` : e.art === "preis" ? `${tt("je")} ${e.einheit}` : "", e.nummer, e.tag].filter(Boolean).join(", ");
const SCHIRM = { material: "Material öffnen", fuhrpark: "Fuhrpark öffnen", unterkunft: "Unterkunft öffnen", schulungen: "Schulungen öffnen", psa: "PSA öffnen" };
/** FONCTIONS-1, 24.12.2026 (Schalter statistik:kosten_eintragen_1224) — dieselbe Zeile, aber jedes Wort und jede Klammer öffnet darunter die Liste mit den Feldern. Ein Bereich ohne
 *  Schirm im Menü dieses Profils bleibt reiner Text ; Wörter ohne Liste (Lohn, Kraftstoff …) führen wie bisher zu ihrem Schirm. */
export function KostenSaisieAnsicht({ fehlt, module, drole = null, goto = null, schreibRechte = null, gespeichert = null, offenAmAnfang = null, ziel = null }) {
  const M = module || [], artenVon = (m) => [...new Set(m.eintraege.map((e) => e.art))], von = (key) => M.find((m) => m.key === key);
  const saisie = (k) => { const [key, art] = k.split(":"), m = von(key); return m ? { k, m, neu: NEU_WORT[key] && kann(m) ? key : null, liste: m.eintraege.filter((e) => e.art === art) } : null; };
  /** Der Titel zählt mit der Zeile herunter (MA-TELEFON, 24.12.) : der heutige Stand, nicht der beim Öffnen. */
  const titelVon = (k) => { const [key, art] = k.split(":"), m = von(key); return art === "neu" ? NEU_WORT[key] : (m && m.teile[artenVon(m).indexOf(art)]) || "Alles eingetragen"; };
  const kann = (m) => m && m.stand !== "ungelesen" && darfSehen(drole, m.view) && (NEU_WORT[m.key] || m.eintraege.some(hatFeld));
  const [offen, setOffen] = useState(() => { if (offenAmAnfang) return saisie(offenAmAnfang); const m = ziel && von(ziel); return kann(m) ? saisie(`${ziel}:${artenVon(m)[0] || "neu"}`) : null; });   // die Liste, wie sie beim Öffnen war
  const kopf = useRef(null); useEffect(() => { if (ziel && kopf.current) { const s = kopf.current.nextElementSibling; if (s) { const f = s.querySelector("[data-feld]"); (f || s).scrollIntoView({ block: "center" }); if (f) f.focus({ preventScroll: true }); } } }, [ziel]);
  const roh = eineZeile(fehlt && fehlt.liste, M), zieleVon = (x) => (typeof goto === "function" && darfSehen(drole, x.view) ? zielListe(x, tt) : []);   // Lohnsätze und Kraftstoff : die Namen, je Name sein Feld auf dem anderen Schirm
  const liste = roh.map((x) => { const m = von(x.key), Z = zieleVon(x); if (Z.length) return { ...x, grund: "", teile: [{ key: `hin:${x.key}`, text: grundText(x, tt), view: x.view }], saisie: `hin:${x.key}` }; if (!m || x.grund === "nicht gelesen" || (!kann(m) && !x.teile)) return x;
    const A = artenVon(m); if (!kann(m)) return { ...x, teile: x.teile.map((t, i) => ({ ...t, key: `${m.key}:${A[i]}` })) };   // nur lesen : die Namen, keine Felder
    const teile = x.teile ? x.teile.map((t, i) => ({ ...t, key: `${m.key}:${A[i]}` })) : [{ key: `${m.key}:neu`, text: x.grund, view: m.view }]; return { ...x, grund: "", teile, saisie: teile[0].key }; });
  const [alle, setAlle] = useState(false), [telAuf, setTelAuf] = useState(false), um = (k) => { setAlle(false); setOffen(offen && offen.k === k ? null : k.startsWith("hin:") ? { k, hin: true } : saisie(k)); };
  const hin = (e) => { if (e.art === "preis") artikelZielSetzen(e.id); const z = e.art === "preis" ? null : eintragZiel(e); goto(eintragView(e, offen.m.view)); if (z) feldZiel(z); };   // le nom mène à SA ligne ou à son formulaire, pas en haut de l'écran
  const xHin = offen && offen.hin ? roh.find((x) => `hin:${x.key}` === offen.k) : null, Z = xHin ? zieleVon(xHin) : [];
  return <>
    <FehltInKosten fehlt={{ ...fehlt, liste }} drole={drole} goto={goto} auf={{ offen: offen && offen.k, um }} tel={{ auf: telAuf, um: setTelAuf }} />
    {Z.length ? <ul className="kfz-fehlt" data-anker="statistik.kosten-fehlen-ziele">
      {Z.slice(0, alle ? Z.length : ZEIGT).map((z) => <li key={z.id}><button type="button" title={tt("Hier eintragen")} onClick={() => { goto(z.view, z.ziel); feldZiel(z); }}>{z.name}</button></li>)}
      {!alle && Z.length > ZEIGT ? <li><button type="button" className="muted" onClick={() => setAlle(true)}>{tt("Alle zeigen")} (+{Z.length - ZEIGT})</button></li> : null}
    </ul> : null}
    {ziel ? <span ref={kopf} hidden /> : null}{offen && offen.m ? <KostenEintragen key={offen.k} titel={titelVon(offen.k)} liste={offen.liste} neu={offen.neu} autos={offen.m.autos} wort={(e) => [e.name, zusatzVon(e)]} hin={hin} darf={(e) => typeof goto === "function" && darfSehen(drole, eintragView(e, offen.m.view))} nurLesen={!kann(offen.m)}
      schirm={typeof goto === "function" && darfSehen(drole, offen.m.view) ? { text: SCHIRM[offen.m.key], auf: () => goto(offen.m.view) } : null} drole={drole} schreibRechte={schreibRechte} gespeichert={gespeichert || undefined} zu={() => setOffen(null)} /> : null}
  </>;
}

export default function KostenFehlenZeile({ fehlt, drole = null, goto = null, schreibRechte = null, neuLesen = null }) {
  const an = kostenFehlenAn(), eintragen = an && kostenEintragenAn(), [module, setModule] = useState(null), warten = useRef(0), [ziel] = useState(() => (eintragen ? kostenListeNehmen() : null));
  // Nach dem Speichern : die Summen und diese Zeile neu lesen (das Material zuerst, `neuLesen` kennt es nicht), einmal für mehrere schnelle Einträge.
  const gespeichert = () => { clearTimeout(warten.current); warten.current = setTimeout(() => { queryClient.invalidateQueries({ queryKey: ["material"] }); if (neuLesen) neuLesen(); kostenFehlenLesen({ drole }).then(setModule, () => {}); }, 700); };
  useEffect(() => () => clearTimeout(warten.current), []);
  useEffect(() => { let da = true; if (an) kostenFehlenLesen({ drole }).then((l) => da && setModule(l), () => {}); return () => { da = false; }; }, [an, drole]);
  if (eintragen && module) return <KostenSaisieAnsicht fehlt={fehlt} module={module} drole={drole} goto={goto} schreibRechte={schreibRechte} gespeichert={gespeichert} ziel={ziel} />;
  return an && module ? <KostenFehlenAnsicht fehlt={fehlt} module={module} drole={drole} goto={goto} /> : <FehltInKosten fehlt={fehlt} drole={drole} goto={goto} />;
}
