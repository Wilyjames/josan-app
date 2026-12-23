// ============================================================
//  « MEIN DIGITALER ZWILLING · FOKUS » (hotfix M3, 08.12.2026 ; clé zwilling:mein_fokus_1208, serveur ET client).
//  Propriétaire, capture du 08.12 : « cet écran doit respecter toute la largeur de l'écran », « pourquoi je dois recevoir
//  ces Aufgaben ? », « plus premium ». Sous la clé AN seulement (AUS : jamais rendu, l'écran d'avant à l'octet).
//   · TOUTE la largeur de la zone de travail (le cadre .tb-modul[data-design] n'est plus borné à 1200 px, ni centré) ;
//   · UNE vérité en tête : les tuiles Offen / Überfällig / Heute fällig / Diese Woche comptent EXACTEMENT ce qui est listé
//     (jamais « nichts bei dir » au-dessus d'une liste) ;
//   · une grille de cartes par Vorgang (1 colonne au téléphone, 2–3 au bureau, 4 au très grand écran ; requête de
//     conteneur, pas de fenêtre), triées par Frist ; badge de Frist (überfällig rouge, heute ambre, später neutre) ;
//   · « Erledigt » léger ; les gestes secondaires (« … und an X weitergeben ») dans un menu ;
//   · Signale et Vertretung en bas, compacts ; un état vide soigné.
//  Les données : la même lecture serveur (tagesbericht_mein_zwilling_lesen) + les étapes du moteur (netz_schritt_ende_meine,
//  qui sous la même clé ne rend plus que les étapes des fonctions DU JOUR de la personne, de son profil ou de ses parties).
//  Les gestes : ceux d'hier (passés par MeinZwilling.jsx ; netz_schritt_erledigt). Styles : CE composant (préfixe tb-mzf-,
//  jetons --tbd-*), rendus avec lui, donc seulement sous la clé.
// ============================================================
import { useEffect, useRef, useState, useSyncExternalStore } from "react"; import { ProjektAuftraege } from "../../zwillingRegler/vernetzung/ZwillingAuftraege.jsx";
import { tt } from "../../../i18n.js"; import { lesbarAn, mzRuheTitel, mzRuheSatz, ohneAbo } from "../../../lib/lesbarErledigt1215.js"; import { zustandAn, zustandStand, zustandVersion, zustandAbonnieren } from "../../zwillingZustand/zustand.js"; import { conceptResteAn } from "../../zwillingRegler/conceptReste/schalter.js"; import { gemeinsamOffen } from "../../zwillingRegler/conceptReste/EinZustand.jsx"; import { gemeinsamZahlMeine } from "../../zwillingRegler/conceptReste/gemeinsamFilter.js";
import { ERLEDIGT_LABEL, weitergebenText } from "../ablauf.js";
import StartIcon from "../../smart/components/StartIcon.jsx";
import { tagLang } from "../meinZwillingTag.js"; import { auftraegeDazu } from "../../zwillingRegler/vernetzung/ZwillingAuftraege.jsx";
import { liste, iso, kurz, BADGE, fokusEintraege, fokusZahlen, fokusGruppen } from "../meinZwillingFokus.js";
import { meineNetzSchritte, schrittErledigt, zwillingSchrittEndeAn } from "../zwillingSchrittEnde.js";
import { breitAttr, breitStil } from "../bueroBreite.jsx";
import { fokusPremiumAn } from "../schalter.js";   // Z1 HOTFIX 2 (13.12) : clé zwilling:fokus_premium_1213 (AUS : rien ne change)
import { FokusStufen, FokusRuhe } from "./FokusPremium.jsx"; import { offenWert, ruheTitel, ruheSatz } from "../../../lib/hotfixChiffresZwilling1215.js"; import { maMindestensAn, mindWert } from "../../../lib/hotfixMaMindestens1216.js";   // REPRISE 15.12 hotfix:chiffres_zwilling_1215 (Z-05, Z-06 ; AUS : les valeurs d'hier)

const SCHWERE = ["ueberfaellig", "heute", "woche", "spaeter", "ohne"];

const REFUS = Object.freeze({
  "55000": "Nicht erledigt — das Netz führt gerade nichts aus.",
  "42501": "Nicht erledigt — nur wer den Schritt trägt, oder die Geschäftsführung.",
  "22023": "Nicht erledigt — der Schritt ist nicht mehr da.",
});

export const MZF_RUHE_TITEL = "Alles erledigt";
/** N1 (13.12) : le titre quand une lecture est tombée (jamais « Alles erledigt » sans savoir). */
export const MZF_NICHT_GELESEN_TITEL = "Nicht alles gelesen";
export const MZF_NICHT_GELESEN_SATZ = "Ob noch etwas offen ist, ist gerade unbekannt. Bitte später erneut öffnen.";
export const MZF_RUHE_SATZ = "Heute liegt nichts bei dir — keine offenen Schritte oder Aufträge für deine Funktionen.";

const CSS = `
.tb-modul[data-design].tb-mzf[data-fokus]{max-width:none;margin-inline:0;width:100%;gap:var(--tbd-s5);container-type:inline-size;container-name:mzf}
.tb-mzf .tb-mzf-kopf{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:var(--tbd-s4) var(--tbd-s6);min-width:0}
.tb-mzf .tb-mzf-titelblock{display:flex;flex-direction:column;gap:var(--tbd-s1);min-width:0;flex:1 1 20rem}
.tb-mzf .tb-mzf-titelblock>h2{margin:0;font-size:var(--tbd-t-xxl);font-weight:700;letter-spacing:-.01em;line-height:1.2;color:var(--tbd-ink)}
.tb-mzf .tb-mzf-satz{margin:0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-body)}
.tb-mzf .tb-mzf-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2) var(--tbd-s3);margin-top:var(--tbd-s2);min-width:0}
.tb-mzf .tb-mzf-zeile>.tb-mz-funktionen{margin:0}
.tb-mzf .tb-mzf-datum{font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.tb-mzf .tb-mzf-zahlen{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--tbd-s3);margin:0;padding:0;list-style:none;min-width:0;flex:1 1 34rem}
@container mzf (min-width:640px){.tb-mzf .tb-mzf-zahlen{grid-template-columns:repeat(4,minmax(0,1fr))}}
.tb-mzf .tb-mzf-zahl{display:flex;flex-direction:column;gap:2px;min-width:0;padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-mzf .tb-mzf-zahl>strong{font-size:var(--tbd-t-xxl);font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums;color:var(--tbd-ink)}
.tb-mzf .tb-mzf-zahl>span{font-size:var(--tbd-t-xs);font-weight:600;letter-spacing:.02em;color:var(--tbd-muted)}
.tb-mzf .tb-mzf-zahl[data-ton=gefahr]{border-color:color-mix(in oklab,var(--tbd-gefahr) 35%,var(--tbd-line-weich));background:var(--tbd-gefahr-fl)}
.tb-mzf .tb-mzf-zahl[data-ton=gefahr]>*{color:var(--tbd-gefahr)}
.tb-mzf .tb-mzf-zahl[data-ton=warn]{border-color:color-mix(in oklab,var(--tbd-warn) 35%,var(--tbd-line-weich));background:var(--tbd-warn-fl)}
.tb-mzf .tb-mzf-zahl[data-ton=warn]>*{color:var(--tbd-warn)}
.tb-mzf .tb-mzf-abschnitt{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0}
.tb-mzf .tb-mzf-abschnitt>h3{margin:0;font-size:var(--tbd-t-sm);font-weight:650;letter-spacing:.02em;color:var(--tbd-body)}
.tb-mzf .tb-mzf-raster{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s4);align-items:start;margin:0;padding:0;list-style:none;min-width:0}
@container mzf (min-width:700px){.tb-mzf .tb-mzf-raster{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container mzf (min-width:1060px){.tb-mzf .tb-mzf-raster{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container mzf (min-width:1480px){.tb-mzf .tb-mzf-raster{grid-template-columns:repeat(4,minmax(0,1fr))}}
.tb-mzf .tb-mzf-karte{display:flex;flex-direction:column;min-width:0;box-sizing:border-box;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten);transition:box-shadow var(--tbd-tr),border-color var(--tbd-tr)}
.tb-mzf .tb-mzf-karte:hover{border-color:var(--tbd-line);box-shadow:var(--tbd-schatten-hoch)}
.tb-mzf .tb-mzf-vorgang{display:flex;align-items:center;justify-content:space-between;gap:var(--tbd-s2);min-width:0;padding:var(--tbd-s3) var(--tbd-s4) 0;font-size:var(--tbd-t-xs);font-weight:600;letter-spacing:.02em;color:var(--tbd-muted)}
.tb-mzf .tb-mzf-vorgang>span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tb-mzf .tb-mzf-schritt{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0;padding:var(--tbd-s2) var(--tbd-s4) var(--tbd-s4)}
.tb-mzf .tb-mzf-schritt+.tb-mzf-schritt{border-top:1px solid var(--tbd-line-weich);padding-top:var(--tbd-s3)}
.tb-mzf .tb-mzf-fortschritt{display:flex;align-items:center;gap:var(--tbd-s2);min-width:0;font-size:var(--tbd-t-xs);color:var(--tbd-muted);font-variant-numeric:tabular-nums}
.tb-mzf .tb-mzf-balken{flex:1 1 auto;display:flex;gap:3px;min-width:0;max-width:8rem}
.tb-mzf .tb-mzf-balken>i{flex:1 1 0;height:4px;border-radius:999px;background:var(--tbd-line-weich)}
.tb-mzf .tb-mzf-balken>i[data-an]{background:var(--tbd-gold)}
.tb-mzf .tb-mzf-titel{margin:0;font-size:var(--tbd-t-md);font-weight:650;line-height:1.4;color:var(--tbd-ink);overflow-wrap:break-word;hyphens:manual}
.tb-mzf .tb-mzf-unten{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2);min-width:0;margin-top:var(--tbd-s1)}
.tb-mzf .tb-mzf-frist{display:inline-flex;align-items:center;gap:var(--tbd-s1);padding:2px var(--tbd-s2);border-radius:999px;border:1px solid var(--tbd-line);background:var(--tbd-bg);color:var(--tbd-body);font-size:var(--tbd-t-xs);font-weight:600;line-height:1.5;font-variant-numeric:tabular-nums;white-space:nowrap}
.tb-mzf .tb-mzf-frist[data-status=ueberfaellig]{border-color:color-mix(in oklab,var(--tbd-gefahr) 40%,transparent);background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.tb-mzf .tb-mzf-frist[data-status=heute]{border-color:color-mix(in oklab,var(--tbd-warn) 40%,transparent);background:var(--tbd-warn-fl);color:var(--tbd-warn)}
.tb-mzf .tb-mzf-meta{font-size:var(--tbd-t-xs);color:var(--tbd-muted);overflow-wrap:break-word}
.tb-mzf .tb-mzf-aktion{display:flex;align-items:center;gap:var(--tbd-s1);margin-left:auto}
.tb-mzf .tb-mzf-knopf{display:inline-flex;align-items:center;justify-content:center;gap:var(--tbd-s1);min-height:36px;padding:0 var(--tbd-s3);box-sizing:border-box;border:1px solid var(--tbd-line);border-radius:999px;background:transparent;color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;transition:background var(--tbd-tr),border-color var(--tbd-tr),color var(--tbd-tr)}
.tb-mzf .tb-mzf-knopf:hover:not(:disabled){border-color:color-mix(in oklab,var(--tbd-ok) 45%,var(--tbd-line));background:var(--tbd-ok-fl);color:var(--tbd-ok)}
.tb-mzf .tb-mzf-knopf:focus-visible,.tb-mzf .tb-mzf-menue>summary:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.tb-mzf .tb-mzf-knopf:disabled{opacity:.55;cursor:default}
.tb-mzf .tb-mzf-menue{position:relative}
.tb-mzf .tb-mzf-menue>summary{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;box-sizing:border-box;border:1px solid transparent;border-radius:999px;color:var(--tbd-body);cursor:pointer;list-style:none;font-size:var(--tbd-t-lg);line-height:1}
.tb-mzf .tb-mzf-menue>summary::-webkit-details-marker{display:none}
.tb-mzf .tb-mzf-menue>summary:hover,.tb-mzf .tb-mzf-menue[open]>summary{border-color:var(--tbd-line);background:var(--tbd-bg)}
.tb-mzf .tb-mzf-menue>div{position:absolute;right:0;top:calc(100% + 4px);z-index:5;display:flex;flex-direction:column;min-width:14rem;max-width:min(20rem,80vw);padding:var(--tbd-s1);border:1px solid var(--tbd-line);border-radius:var(--tbd-r);background:var(--tbd-card);box-shadow:var(--tbd-schatten-hoch)}
.tb-mzf .tb-mzf-menue>div>button{display:block;width:100%;min-height:40px;padding:var(--tbd-s2) var(--tbd-s3);border:0;border-radius:var(--tbd-r-s);background:transparent;color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);text-align:left;cursor:pointer}
.tb-mzf .tb-mzf-menue>div>button:hover:not(:disabled){background:var(--tbd-bg)}
.tb-mzf .tb-mzf-neben{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s4);min-width:0}
@container mzf (min-width:900px){.tb-mzf .tb-mzf-neben{grid-template-columns:repeat(2,minmax(0,1fr))}}
.tb-mzf .tb-mzf-block{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0;padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card)}
.tb-mzf .tb-mzf-block>h3{margin:0;font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-ink)}
.tb-mzf .tb-mzf-block ul{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;min-width:0}
.tb-mzf .tb-mzf-block li{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--tbd-s1) var(--tbd-s3);padding:var(--tbd-s2) 0;border-top:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-sm);color:var(--tbd-ink)}
.tb-mzf .tb-mzf-block li:first-child{border-top:0}
.tb-mzf .tb-mzf-block p{margin:0;font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.tb-mzf .tb-mzf-ruhe{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:var(--tbd-s4);padding:var(--tbd-s6) var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-mzf .tb-mzf-ruhe-ikon{display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:999px;background:var(--tbd-ok-fl);color:var(--tbd-ok)}
.tb-mzf .tb-mzf-ruhe h3{margin:0;font-size:var(--tbd-t-xl);font-weight:650;color:var(--tbd-ink)}
.tb-mzf .tb-mzf-ruhe p{margin:var(--tbd-s1) 0 0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-body)}
.tb-mzf .tb-mzf-hinweis{margin:0;font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.tb-mzf .tb-mzf-kenntnis{display:inline-flex;align-items:center;min-height:28px;padding:0 var(--tbd-s3);border-radius:999px;border:1px dashed var(--tbd-line);color:var(--tbd-muted);font-size:var(--tbd-t-xs);font-weight:600;letter-spacing:.02em;white-space:nowrap}
.tb-mzf .tb-mzf-schritt[data-art=katalog] .tb-mzf-titel{color:var(--tbd-body)}
@media(pointer:coarse){.tb-mzf .tb-mzf-knopf{min-height:var(--tap,44px)}.tb-mzf .tb-mzf-menue>summary{width:var(--tap,44px);height:var(--tap,44px)}.tb-mzf .tb-mzf-menue>div>button{min-height:var(--tap,44px)}}
@media(max-width:640px){.tb-mzf .tb-mzf-titelblock>h2{font-size:var(--tbd-t-xl)}.tb-mzf .tb-mzf-zahl>strong{font-size:var(--tbd-t-xl)}.tb-mzf .tb-mzf-ruhe{padding:var(--tbd-s5) var(--tbd-s4)}}
`;

function Fortschritt({ nr, anzahl }) {
  const n = Number(nr); const a = Number(anzahl);
  if (!Number.isFinite(n) || !Number.isFinite(a) || a <= 0) return null;
  const teile = Math.min(a, 12);
  return (
    <div className="tb-mzf-fortschritt" aria-label={`${tt("Schritt")} ${n} ${tt("von")} ${a}`}>
      <span>{tt("Schritt")} {n}/{a}</span>
      <span className="tb-mzf-balken" aria-hidden="true">{Array.from({ length: teile }, (_, i) => <i key={i} {...(i < Math.round((n / a) * teile) ? { "data-an": "" } : {})} />)}</span>
    </div>
  );
}

/** @param {{ daten: object|null, fehlerKnoten?: any, heute: string, titel: string, satz: string, leerText: string, meldung: object|null,
 *  laeuft: boolean, melden: Function, quittieren: Function, netzLesen?: Function, netzErledigen?: Function, netzStart?: Array|null }} props */
export default function MeinZwillingFokus({ daten = null, fehlerKnoten = null, heute = "", titel = "", satz = "", leerText = "", meldung = null,
  laeuft = false, melden = () => {}, quittieren = () => {}, netzLesen = meineNetzSchritte, netzErledigen = schrittErledigt, netzStart = null,
  katalog = null, zusatz = null, katalogSchliessen = false, premium = undefined, katalogStand = null, nurTitelAnzahl = 0, vorne = null } = {}) {   // Z1 (13.12) : `katalog` (étapes adressées par le catalogue) et `zusatz` (réglage) — clé AUS : null, l'écran d'hier
  const netzAn = Array.isArray(netzStart) || zwillingSchrittEndeAn();
  const premiumAn = premium === undefined ? fokusPremiumAn() : premium === true;   // Z1 HOTFIX 2 : « Was bei dir liegt » premium
  // undefined : pas encore lu ; null : illisible ; sinon la liste
  const [netz, setNetz] = useState(() => (Array.isArray(netzStart) ? netzStart : netzAn ? undefined : []));
  const [netzMeldung, setNetzMeldung] = useState(null);
  const [netzLaeuft, setNetzLaeuft] = useState(false);
  const verrou = useRef(false);
  const holen = async () => {
    let r;
    try { r = await netzLesen(); } catch { r = null; }
    if (r && Array.isArray(r.schritte)) return r.schritte;
    return r && String(r.code || "") === "42501" ? [] : null;
  };
  useEffect(() => {
    if (Array.isArray(netzStart) || !netzAn) return undefined;
    let lebt = true;
    holen().then((s) => { if (lebt) setNetz(s); });
    return () => { lebt = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [netzLesen, netzStart, netzAn]);
  const netzErledigt = async (z) => {
    if (verrou.current) return;
    verrou.current = true; setNetzLaeuft(true); setNetzMeldung(null);
    try {
      let r;
      try { r = await netzErledigen(z.vorgang); } catch { r = { fehler: "x", code: null }; }
      if (!r || r.fehler !== undefined) setNetzMeldung({ fehler: true, text: REFUS[String((r && r.code) || "")] || "Nicht gespeichert — bitte erneut versuchen." });
      else setNetzMeldung({ fehler: false, text: r.stand && r.stand !== "offen" ? "Als erledigt eingetragen." : "Gespeichert." });
      setNetz(await holen());
    } finally { verrou.current = false; setNetzLaeuft(false); }
  };

  const d = daten && typeof daten === "object" && daten.fehler === undefined ? daten : null;
  const tag = (d && d.heute) || heute;
  const funktionen = liste(d && d.funktionen);
  const eintraege = d ? fokusEintraege({ schritte: d.schritte_gelesen === false ? [] : d.schritte, netz: Array.isArray(netz) ? netz : [], auftraege: d.auftraege,
    ...(Array.isArray(katalog) ? { katalog, nurKatalog: katalogAllein() } : {}) }, tag) : [];   // Z1 étape 8 : zwilling:alt_rueckbau_1213 — le catalogue seul
  const zahlen = fokusZahlen(eintraege);
  const gruppen = fokusGruppen(eintraege);
  const signale = liste(d && d.signale);
  const v = (d && d.vertretung) || {};
  const ichVertrete = liste(v.ich_vertrete);
  const michVertreten = liste(v.mich_vertreten);
  const quittiert = liste(d && d.auftraege).filter((a) => a.empfang && a.empfang.art).length;
  const sperre = laeuft || netzLaeuft;
  const datumText = tagLang(tag); useSyncExternalStore(lesbarAn() ? zustandAbonnieren : ohneAbo, zustandVersion, zustandVersion); const gemeinsam = lesbarAn() && conceptResteAn() && zustandAn() ? (gemeinsamZahlMeine(gemeinsamOffen(zustandStand())) ?? undefined) : null;   // A53-4 : compté comme la liste s'ouvre (fix:v2_a53_rueckweg_1219 ; AUS : toute la liste)

  const kopf = (
    <header className="tb-mzf-kopf" data-anker="mein-zwilling.kopf">
      <div className="tb-mzf-titelblock">
        <h2>{tt(titel)}</h2>
        <p className="tb-mzf-satz">{tt(satz)}{profileZeile() || null}</p>
        {datumText || funktionen.length ? (
          <div className="tb-mzf-zeile">
            {datumText ? <time className="tb-mzf-datum" dateTime={iso(tag)}>{datumText}</time> : null}
            {funktionen.length ? (
              <ul className="tb-mz-funktionen" aria-label={tt("Meine Funktionen heute")}>
                {funktionen.map((f) => (
                  <li key={f.funktion_id} className={f.als === "vertretung" ? "tb-mz-funktion tb-mz-funktion--vertretung" : "tb-mz-funktion"} data-funktion={f.funktion_id}>
                    {f.name}{f.als === "vertretung" ? <span className="tb-mz-meta">· {tt("Vertretung")}</span> : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>
      {d && eintraege.length ? (
        <ul className="tb-mzf-zahlen" aria-label={tt("Überblick")} data-anker="mein-zwilling.zahlen">
          <li className="tb-mzf-zahl" data-zahl="offen"><strong>{maMindestensAn() ? mindWert(zahlen.offen, netz == null || d.schritte_gelesen === false || katalogStand === "laedt" || katalogStand === "fehler") : offenWert(zahlen.offen, netz == null || d.schritte_gelesen === false || katalogStand === "laedt" || katalogStand === "fehler")}</strong><span>{tt("Offen")}</span></li>
          <li className="tb-mzf-zahl" data-zahl="ueberfaellig" {...(zahlen.ueberfaellig ? { "data-ton": "gefahr" } : {})}><strong>{mindWert(zahlen.ueberfaellig, (maMindestensAn() && (netz == null || d.schritte_gelesen === false || katalogStand === "laedt" || katalogStand === "fehler")))}</strong><span>{tt("Überfällig")}</span></li>
          <li className="tb-mzf-zahl" data-zahl="heute" {...(zahlen.heute ? { "data-ton": "warn" } : {})}><strong>{mindWert(zahlen.heute, (maMindestensAn() && (netz == null || d.schritte_gelesen === false || katalogStand === "laedt" || katalogStand === "fehler")))}</strong><span>{tt("Heute fällig")}</span></li>
          <li className="tb-mzf-zahl" data-zahl="woche"><strong>{mindWert(zahlen.woche, (maMindestensAn() && (netz == null || d.schritte_gelesen === false || katalogStand === "laedt" || katalogStand === "fehler")))}</strong><span>{tt("Diese Woche")}</span></li>
        </ul>
      ) : null}
    </header>
  );
  const wurzel = (kinder, extra = {}) => (
    <div className="tb-modul tb-mz tb-mzf" data-design="ja" data-anker="mein-zwilling" data-fokus="ja" {...extra} {...breitAttr()}>
      <style>{CSS}</style>
      {kopf}{vorne}
      {kinder}
      {zusatz}{titel !== "Was bei dir liegt" ? (auftraegeDazu() || <ProjektAuftraege />) : null}{/* C2-BLOCKADEN 23.12 (clé zwilling:vorschlag_ja_1223) : la carte entière, qui contient aussi les projets ; clé AUS : P3 (23.12) : sans cette carte, personne ne peut dire Ja, Nein ou Einspruch ici ; les ordres des projets seulement ; pas dans la Lage (MZ_TITEL_LAGE) ; clé vernetzung:wirkung_projekte_1217 AUS : rien */}
      {breitStil()}
    </div>
  );

  if (!daten) return wurzel(<p className="tb-mzf-hinweis" role="status">{tt("Wird geladen …")}</p>);
  if (!d) return wurzel(fehlerKnoten);

  const hinweise = (
    <>
      {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
      {netzMeldung ? <p className={netzMeldung.fehler ? "tb-fehler" : "tb-hinweis"} role={netzMeldung.fehler ? "alert" : "status"}>{tt(netzMeldung.text)}</p> : null}
      {d.schritte_gelesen === false ? <p className="tb-fehler" role="alert">{tt("Abläufe nicht gelesen.")}</p> : null}
      {netz === null ? <p className="tb-fehler" role="alert" data-schritt-ende="nicht-gelesen">{tt("Vom Netz gestartete Schritte: nicht gelesen.")}</p> : null}
      {netz === undefined ? <p className="tb-mzf-hinweis" role="status" data-schritt-ende="liest">{tt("Schritte des Netzes werden gelesen …")}</p> : null}
    </>
  );

  // les gestes d'une étape (une seule source : l'écran d'hier et la carte premium)
  const aktion = (e) => (
    <div className="tb-mzf-aktion">
      {e.art === "katalog" && katalogSchliessen === true ? (   // Z1 (13.12) : clé zwilling:schliessen_katalog_1213 — le catalogue me donne le droit de fermer (le serveur juge encore)
        <button type="button" className="tb-mzf-knopf" disabled={sperre} data-geste="katalog-erledigt" aria-label={`${tt("Erledigt")}: ${e.titel}`}
          onClick={() => melden(e.z, false)}>
          <StartIcon name="haken" groesse={16} />{tt("Erledigt")}
        </button>
      ) : e.art === "katalog" ? (
        <span className="tb-mzf-kenntnis" data-geste="zur-kenntnis" title={tt("Der Träger des Schritts schließt ihn ab.")}>{premiumAn ? `${tt("Zur Kenntnis")} · ${tt("der Träger schließt ab")}` : tt("Zur Kenntnis")}</span>
      ) : e.art === "auftrag" ? (
        e.z && e.z.nur_traeger ? <span className="tb-mzf-kenntnis" data-anker="mein-zwilling.nur-traeger">{tt("Übernehmen nur durch Träger der Funktion")}</span> : <button type="button" className="tb-mzf-knopf" disabled={laeuft || netzLaeuft} data-geste="uebernehmen" onClick={() => quittieren(e.z)}>{tt("Übernehmen")}</button>
      ) : (
        <button type="button" className="tb-mzf-knopf" disabled={sperre} data-geste={e.art === "netz" ? "netz-erledigt" : "erledigt"} aria-label={`${tt(e.art === "netz" ? "Erledigt" : ERLEDIGT_LABEL)}: ${e.titel}`}
          onClick={() => (e.art === "netz" ? netzErledigt(e.z) : melden(e.z, false))}>
          <StartIcon name="haken" groesse={16} />{tt("Erledigt")}
        </button>
      )}
      {e.art === "schritt" && e.z.naechster ? (
        <details className="tb-mzf-menue">
          <summary aria-label={tt("Weitere Aktionen")} title={tt("Weitere Aktionen")}>⋯</summary>
          <div role="menu">
            <button type="button" role="menuitem" disabled={laeuft || netzLaeuft} data-geste="weitergeben" onClick={() => melden(e.z, true)}>
              {weitergebenText({ funktion_name: e.z.naechster.name, funktion_id: e.z.naechster.funktion_id })}
            </button>
          </div>
        </details>
      ) : null}
    </div>
  );

  const vertretungBlock = ichVertrete.length || michVertreten.length ? (
    <section className="tb-mzf-block" data-anker="mein-zwilling.vertretung" aria-label={tt("Meine Vertretung")}>
      <h3>{tt("Vertretung")}</h3>
      <ul>
        {ichVertrete.map((x) => (
          <li key={`i:${x.funktion_id}:${x.datum}`} data-vertrete={x.funktion_id}>
            <span>{tt("Ich vertrete")} · {x.titular || x.funktion}</span>
            <span className="tb-mzf-meta">{x.titular ? `${x.funktion} · ` : ""}{x.datum === tag ? tt("heute") : iso(x.datum) ? kurz(iso(x.datum)) : ""}</span>
          </li>
        ))}
        {michVertreten.map((x) => (
          <li key={`m:${x.funktion_id}:${x.rang}:${x.name}`} data-vertreter={x.funktion_id}>
            <span>{x.name}</span>
            <span className="tb-mzf-meta">{x.funktion}{x.rang != null ? ` · ${tt("Rang")} ${x.rang}` : ""}{x.heute ? ` · ${tt("heute")}` : ""}</span>
          </li>
        ))}
      </ul>
    </section>
  ) : null;
  const vertretungLeer = vertretungBlock ? null : <p className="tb-mzf-meta" data-anker="mein-zwilling.vertretung">{tt("Vertretung: in den nächsten 14 Tagen nichts eingetragen.")}</p>;
  const signalBlock = signale.length ? (
    <section className="tb-mzf-block" data-anker="mein-zwilling.signale" aria-label={tt("Meine Signale")}>
      <h3>{tt("Signale")} <span className="tb-mz-zahl">{signale.length}</span></h3>
      <ul>{signale.map((g) => <li key={g.typ} data-signal={g.typ}><span>{tt(g.text || g.typ)}</span><span className="tb-mzf-meta">{g.funktion}</span></li>)}</ul>
    </section>
  ) : null;
  const neben = signalBlock || vertretungBlock ? <div className="tb-mzf-neben">{signalBlock}{vertretungBlock}</div> : null;

  if (!eintraege.length) {
    const ohneFunktion = !funktionen.length;
    // N1 (13.12) : une lecture tombée (Abläufe, étapes du Netz) n'est jamais « Alles erledigt » — on ne sait pas ; une
    //  lecture en cours non plus (« werden gelesen … » suffit, pas de « Alles erledigt » qui clignote).
    if (!ohneFunktion && (netz === undefined || (lesbarAn() && katalogStand === "laedt")) && d.schritte_gelesen !== false) return wurzel(<>{hinweise}</>);
    if (!ohneFunktion && (d.schritte_gelesen === false || netz === null || (lesbarAn() && katalogStand === "fehler"))) {
      return wurzel(
        <>
          {hinweise}
          <section className="tb-mzf-ruhe" data-anker="mein-zwilling.nicht-gelesen" aria-label={tt(MZF_NICHT_GELESEN_TITEL)}>
            <div><h3>{tt(MZF_NICHT_GELESEN_TITEL)}</h3><p>{tt(MZF_NICHT_GELESEN_SATZ)}</p></div>
          </section>
        </>);
    }
    if (premiumAn) {
      return wurzel(
        <>
          {hinweise}
          <FokusRuhe anker={ohneFunktion ? "mein-zwilling.leer" : "mein-zwilling.ruhe"} titel={tt(ruheTitel(ohneFunktion ? "Heute nichts für dich" : mzRuheTitel(MZF_RUHE_TITEL, gemeinsam), nurTitelAnzahl))}
            satz={tt(ruheSatz(ohneFunktion ? leerText : mzRuheSatz(MZF_RUHE_SATZ, gemeinsam), nurTitelAnzahl))} zusatz={quittiert ? <p className="tb-mzf-meta">{quittiert} {tt("Auftrag/Aufträge übernommen")}</p> : null} />
          {neben}{vertretungLeer}
        </>,
        { "data-leer": "ja" },
      );
    }
    return wurzel(
      <>
        {hinweise}
        <section className="tb-mzf-ruhe" data-anker={ohneFunktion ? "mein-zwilling.leer" : "mein-zwilling.ruhe"} aria-label={tt(ruheTitel(ohneFunktion ? "Heute nichts für dich" : mzRuheTitel(MZF_RUHE_TITEL, gemeinsam), nurTitelAnzahl))}>
          <span className="tb-mzf-ruhe-ikon"><StartIcon name="kreishaken" groesse={30} /></span>
          <div><h3>{tt(ruheTitel(ohneFunktion ? "Heute nichts für dich" : mzRuheTitel(MZF_RUHE_TITEL, gemeinsam), nurTitelAnzahl))}</h3><p>{tt(ruheSatz(ohneFunktion ? leerText : mzRuheSatz(MZF_RUHE_SATZ, gemeinsam), nurTitelAnzahl))}</p>
            {quittiert ? <p className="tb-mzf-meta">{quittiert} {tt("Auftrag/Aufträge übernommen")}</p> : null}</div>
        </section>
        {neben}{vertretungLeer}
      </>,
      { "data-leer": "ja" },
    );
  }

  if (premiumAn) {
    return wurzel(
      <>
        {hinweise}
        <section className="tb-mzf-abschnitt" data-anker="mein-zwilling.schritte" aria-label={tt("Was bei dir liegt")}>
          <FokusStufen eintraege={eintraege} heute={tag} aktion={aktion} />
          {quittiert ? <p className="tb-mzf-meta">{quittiert} {tt("Auftrag/Aufträge übernommen")}</p> : null}
        </section>
        {neben}{vertretungLeer}
      </>,
    );
  }
  return wurzel(
    <>
      {hinweise}
      <section className="tb-mzf-abschnitt" data-anker="mein-zwilling.schritte" aria-label={tt("Was bei dir liegt")}>
        <h3>{tt("Was bei dir liegt")} · {tt("nach Frist")}</h3>
        <ul className="tb-mzf-raster">
          {gruppen.map((g) => {
            const schwer = SCHWERE.find((s) => g.eintraege.some((e) => e.status === s)) || "ohne";
            return (
              <li key={g.key} className="tb-mzf-karte" data-status={schwer} data-vorgang-name={g.vorgang}>
                <div className="tb-mzf-vorgang"><span title={g.vorgang}>{g.vorgang}</span>{g.eintraege.length > 1 ? <span className="tb-mz-zahl">{g.eintraege.length}</span> : null}</div>
                {g.eintraege.map((e) => (
                  <article key={e.key} className="tb-mzf-schritt" data-art={e.art} {...(e.art === "netz" ? { "data-vorgang": e.z.vorgang } : e.art === "schritt" ? { "data-aufgabe": e.z.aufgabe_id } : { "data-auftrag": e.z.id })}>
                    {e.art !== "auftrag" ? <Fortschritt nr={e.nr} anzahl={e.anzahl} /> : null}
                    <h4 className="tb-mzf-titel">{e.titel}</h4>
                    {e.meta ? <span className="tb-mzf-meta">{e.meta}</span> : null}
                    <div className="tb-mzf-unten">
                      <span className="tb-mzf-frist" data-status={e.status}>{BADGE[e.status](e.frist)}</span>
                      {aktion(e)}
                    </div>
                  </article>
                ))}
              </li>
            );
          })}
        </ul>
        {quittiert ? <p className="tb-mzf-meta">{quittiert} {tt("Auftrag/Aufträge übernommen")}</p> : null}
      </section>
      {neben}{vertretungLeer}
    </>,
  );
}
// Z1 · étape 8 (13.12) : « Meine Schritte » lit zwilling_meine_ablaeufe seul quand zwilling:alt_rueckbau_1213 et le catalogue sont AN.
import { rueckbauAn } from "../../zwillingRegler/etape8/schalter.js";
import { verteilungAn as katalogVerteilungAn } from "../../zwillingRegler/stand.js"; import { profileZeile } from "../../../lib/fixProfileAlle1217.js";   // C7 17.12 : fix:profile_alle_1217 (AUS : "")
function katalogAllein() { return rueckbauAn() && katalogVerteilungAn(); }
