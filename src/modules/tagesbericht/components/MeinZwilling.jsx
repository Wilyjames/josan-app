// ============================================================
//  « MEIN DIGITALER ZWILLING » (05.12.2026, propriétaire ; clé zwilling:mein_zwilling_1205, vue `mein_zwilling`).
//  La part du jumeau qui concerne la personne connectée, PAR SES FONCTIONS DU JOUR (titulaire, ou remplaçant que D1
//  désigne). Tout vient d'UNE lecture filtrée AU SERVEUR (tagesbericht_mein_zwilling_lesen, 20261205112300) : le client
//  ne filtre rien et ne voit rien d'autre.
//   · Meine Schritte   — ses étapes d'Ablauf ouvertes ; les deux gestes d'aujourd'hui (« Erledigt melden », « … und an
//                        ‹Funktion› weitergeben »), par ablaufGesten.weitergeben : les contrôles serveur d'aujourd'hui ;
//   · Meine Aufträge   — « Übernehmen » par tagesberichtRepository.auftragUebernehmen (contrôle serveur d'aujourd'hui) ;
//   · Meine Signale    — les signaux de ses fonctions (lecture) ;
//   · Meine Vertretung — qui je remplace (fonction, jour, nom affiché du titulaire seul) ; qui me remplace (rang, nom, « heute »).
//  Jamais : réglages, Tagesberichte, données d'autres personnes, argent, paie (le serveur ne les rend pas).
//  Sans fonction ce jour : UN état vide propre. Lecture en échec : « nicht gelesen », jamais une liste vide inventée.
// ============================================================
import { useCallback, useEffect, useState } from "react"; import { auditFix1208An } from "../auditFix1208.js";   // M3 audit-fix 08.12 (19)
import { tt } from "../../../i18n.js"; import { lesbarAn, leseStand } from "../../../lib/lesbarErledigt1215.js";
import { heuteIso } from "../../../lib/dates.js";
import { kontoAktuell } from "../../../lib/storage.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { ablaufGesten } from "../ablaufRepository.js";
import { ERLEDIGT_LABEL, weitergebenText } from "../ablauf.js";
import { tagesberichtRepository, istFehler } from "../repository.js";
import { VORRAT_STANDARD } from "../vorrat.js";
import { meinZwillingPremiumAn, meinProfilSchritteAn, meinFokusAn } from "../schalter.js"; import MeinZwillingFokus from "./MeinZwillingFokus.jsx";   // M3 hotfix 08.12 : sous zwilling:mein_fokus_1208 (AUS : jamais rendu) — import statique, même paquet
import MeinZwillingPremium, { MeinZwillingPremiumHinweis } from "./MeinZwillingPremium.jsx"; import { czAn } from "../../../lib/hotfixChiffresZwilling1215.js";   // REPRISE 15.12 hotfix:chiffres_zwilling_1215 (Z-05 ; AUS : rien de passé)
import { viaText } from "../meinZwillingTag.js"; import MeineSchritteV2 from "./MeineSchritteV2.jsx"; import { ms2An } from "../meineSchritteV2.js"; import { mzVorne } from "../../v2/ansicht/mz/V2MeinZwilling.jsx";   // REPRISE 15.12 hotfix:meine_schritte_v2_1215 (H3 ; AUS : null, rien rendu)
import { schliessenKatalogAn } from "../../zwillingRegler/schliessen.js";   // Z1 (13.12) : zwilling:schliessen_katalog_1213
import { verteilungAn } from "../../zwillingRegler/stand.js"; import { meineAblaeufeLesen } from "../../zwillingRegler/laden.js"; import { VerteilungKarte, LEITUNG } from "../../zwillingRegler/components/VerteilungRegler.jsx"; import { reglerAn } from "../../zwillingRegler/etape7/stand.js"; import { ReglerKarte } from "../../zwillingRegler/etape7/ReglerSeite.jsx";   // Z1 (13.12) : clé zwilling:katalog_verteilung_1213 (AUS : rien lu, rien rendu)   // M3-DF (08.12)   // hotfix 05.12 : rendu sous ui:mein_zwilling_premium_1205 (AUS : jamais rendu)
import NetzSchrittErledigt from "./NetzSchrittErledigt.jsx"; import { zwillingSchrittEndeAn } from "../zwillingSchrittEnde.js"; import AutopilotNurTitel from "./AutopilotNurTitel.jsx";   // M3-DF (08.12) : sous zwilling:mein_profil_schritte_1208 (AUS : jamais monté) — import statique, déjà dans le même paquet (MeineAblaufSchritte)
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { mzSignaleJumeau, mzSignalText } from "../meinZwillingJumeau.js"; import { reglerKarteSichtbar } from "../../../lib/fixProfileSicht1216.js"; import { profileZeile } from "../../../lib/fixProfileAlle1217.js";   // I1 (10.12) : AUS = le texte d'hier · ADAPT JUMEAU 16.12 lot 2 : « Meine Signale » par la porte (concept:jumeau_ablaeufe_1216 + concept:signale_v2_1216 ; AUS : la réponse, même objet)
import { premiumUeberallAn } from "../../zwillingRegler/premium/schalter.js"; import { MeinZwillingD1Tor } from "../../zwillingRegler/premium/MeinZwillingD1.jsx"; import { useSchlangeStand, schlangeSchirmeAn } from "../../zwillingRegler/q2/useSchlange.js"; import { meinZwillingProfilLesen } from "../../zwillingRegler/q2/meinZwillingProfil.js"; import { meinZwillingAusSchlange } from "../../zwillingRegler/q2/schlangeSchirme.js"; import { signaleAn, meinZwillingSignale } from "../../signale1216/anbindung.js";   // Z1 D1 (13.12) · Z1 Q2 ligne 144 : zwilling:q2_konzept_1213 + ein_zustand (AUS : null, les données d'hier) · t7 l. 144/188 : la file par profil (AUS : jamais appelée)

export const MZ_TITEL = "Mein digitaler Zwilling";
export const MZ_SATZ = "Was heute über deine Funktionen bei dir liegt.";
export const MZ_LEER = "Dir ist heute keine Funktion zugeordnet. Sobald du eine Funktion hältst oder vertrittst, erscheint hier, was bei dir liegt.";
export const MZ_NICHT_GELESEN = "Mein digitaler Zwilling konnte nicht gelesen werden.";
// Z1 raccordement 7 (13.12, clé zwilling:raccord_7_1213) : le même écran, posé dans l'accueil (Lage) — titre et phrase de la section ; AUS : jamais lus.
export const MZ_TITEL_LAGE = "Was bei dir liegt";
export const MZ_SATZ_LAGE = "Deine Schritte, Aufträge, Signale und Vertretungen — dieselben wie in „Mein digitaler Zwilling“.";

const datumDe = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");
const liste = (v) => (Array.isArray(v) ? v : []);
const SIGNAL_TEXT = new Map(VORRAT_STANDARD.filter((x) => x && x.typ && x.aufgabe).map((x) => [x.typ, x.aufgabe]));
const signalText = (typ) => SIGNAL_TEXT.get(typ) || String(typ || "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

function ichVon() {
  let kontoId, a;
  try { kontoId = kontoAktuell() || ""; } catch { kontoId = ""; }
  try { a = verlaufAkteur(); } catch { a = null; }
  return { kontoId, name: (a && a.name) || "", drole: (a && a.drole) || "" };
}

function Karte({ titel, anzahl, anker, children }) {
  return (
    <section className="tb-ablauf" data-anker={anker} aria-label={tt(titel)}>
      <div className="tb-ablauf-kopf"><h3>{tt(titel)}</h3>{anzahl != null ? <span className="tb-mz-zahl">{anzahl}</span> : null}</div>
      {children}
    </section>
  );
}
const Leer = ({ text }) => <p className="tb-hinweis">{tt(text)}</p>;

/** @param {{ lesen?: Function, gesten?: object, uebernehmen?: Function, ich?: object, heute?: string, start?: object }} props
 *  `lesen`, `gesten`, `uebernehmen` : les portes (bancs, scène) ; sinon les vraies. `start` : la première réponse. */
export default function MeinZwilling({ lesen = null, gesten = ablaufGesten, uebernehmen = null, ich: ichProp = null, heute: heuteProp = null, start = null, netzLesen = undefined, katalogLesen = meineAblaeufeLesen, verteilungLesen = undefined, reglerPorten = undefined, eingebettet = false } = {}) {
  const heute = heuteProp || heuteIso();
  const titelMz = eingebettet ? MZ_TITEL_LAGE : MZ_TITEL, satzMz = eingebettet ? MZ_SATZ_LAGE : MZ_SATZ;   // Z1 R7 : dans la Lage (eingebettet), la section garde tout sauf les réglages de la Leitung (ils restent ici, dans « Mein digitaler Zwilling »)
  const profilAn = meinProfilSchritteAn();   // M3-DF (08.12) : AUS → false, l'écran d'hier
  const [netzStand, setNetzStand] = useState(undefined); const netzBlock = profilAn && zwillingSchrittEndeAn() ? <NetzSchrittErledigt {...(netzLesen ? { lesen: netzLesen } : {})} {...(lesbarAn() ? { onStand: setNetzStand } : {})} /> : null;   // M3-DF : les étapes du moteur (profil compris, netz:schritt_profil_1207) ; AUS : rien
  const [ich] = useState(() => ichProp || ichVon()); const ms2 = mzVorne(ms2An() ? <MeineSchritteV2 drole={ich && ich.drole} /> : null, ich, () => daten);   // H3 : les étapes de mon profil selon la v2 (AUS : null) · V2-MZ : le bloc V2 du bureau en tête (concept:v2_ecran_mz_1217 ; AUS : ms2 tel quel)
  const [datenRoh, setDaten] = useState(start);
  const schlange = useSchlangeStand(datenRoh), daten = mzSignaleJumeau(schlange ? meinZwillingAusSchlange(datenRoh, schlange) : datenRoh, ich), nurTitel = daten && Array.isArray(daten.schritte_nur_titel) && daten.schritte_nur_titel.length ? <AutopilotNurTitel schritte={daten.schritte_nur_titel} /> : null, mitTitel = nurTitel ? <>{netzBlock}{nurTitel}</> : netzBlock;   // AUTO-1214 : étapes paie/geld en titre seul (serveur, zwilling:autopilot_1214 ; AUS : null, netzBlock d'hier) · Z1 Q2 ligne 144 : les étapes lues dans la file unique (geste, Aufträge, Vertretung : la lecture propre) ; AUS : datenRoh
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const holen = useCallback(() => { const r = lesen ? lesen() : schlangeSchirmeAn() ? meinZwillingProfilLesen(tagesberichtRepository) : tagesberichtRepository.meinZwillingLesen(); return signaleAn() ? Promise.resolve(r).then((x) => meinZwillingSignale(x, ich && ich.drole, true)) : r; }, [lesen, ich]);   /* SIGNALE 16.12 : « Meine Signale » = la source par profil sous concept:signale_v2_1216 (AUS : la réponse telle quelle) */   // t7 l. 144/188 : clé AN, la file servie par profil
  const laden = useCallback(async () => {
    let r;
    try { r = await holen(); } catch (e) { r = { fehler: String((e && e.message) || e) }; }
    setDaten(r || { fehler: MZ_NICHT_GELESEN });
  }, [holen]);
  useEffect(() => {
    if (start) return undefined;
    let lebt = true;
    Promise.resolve().then(holen).then((r) => { if (lebt) setDaten(r || { fehler: MZ_NICHT_GELESEN }); },
      (e) => { if (lebt) setDaten({ fehler: klartextBreit(String((e && e.message) || e)) }); });
    return () => { lebt = false; };
  }, [holen, start]);

  // Z1 · étape 1 (clé zwilling:katalog_verteilung_1213) : les étapes que le catalogue m'adresse, et le réglage (Leitung).
  //  AUS : katAn faux — rien n'est lu, rien n'est passé à l'écran (l'écran d'hier à l'octet).
  const katAn = verteilungAn();
  const [katalog, setKatalog] = useState(null);   // null : pas encore lu ; "fehler" : illisible ; sinon la liste
  const katLaden = useCallback(async () => {
    if (!katAn) return;
    const r = lesbarAn() ? await Promise.resolve().then(katalogLesen).catch(() => ({ fehler: "nicht gelesen" })) : await katalogLesen();
    setKatalog(r && !r.fehler ? r.schritte : r && r.nichtFreigegeben ? "frei" : r ? "fehler" : null);   // FIX-SERVEUR 16.12 B1 : « frei » = nicht freigegeben (clé zwilling:freigabe_vorab_1216 ; AUS : jamais)
  }, [katAn, katalogLesen]);
  useEffect(() => { katLaden(); }, [katLaden]);
  const rgAn = reglerAn();   // Z1 · étape 7 (clé zwilling:regler_1213) : la carte « Regler & Simulation » pour tout le bureau (AUS : rien)
  const katProps = katAn || rgAn ? {
    ...(katAn ? { katalog: Array.isArray(katalog) ? katalog : [], ...(lesbarAn() ? { katalogStand: leseStand(katalog, { laedt: null, fehler: "fehler" }) } : {}) } : {}),
    ...(katAn && schliessenKatalogAn() ? { katalogSchliessen: true } : {}),   // Z1 (13.12) : clé zwilling:schliessen_katalog_1213 (AUS : « Zur Kenntnis », hier)
    zusatz: (
      <>
        {katAn && katalog === "fehler" ? <p className="tb-fehler" role="alert" data-anker="zwilling.katalog.nicht-gelesen">{tt("Schritte aus dem Katalog: nicht gelesen.")}</p> : null}
        {katAn && katalog === "frei" ? <p className="tb-hinweis" data-anker="zwilling.katalog.nicht-freigegeben">{tt("Schritte aus dem Katalog: nicht freigegeben.")}</p> : null}
        {katAn && !eingebettet && LEITUNG.includes(ich && ich.drole) ? <VerteilungKarte {...(verteilungLesen ? { lesen: verteilungLesen } : {})} /> : null}
        {rgAn && !eingebettet && reglerKarteSichtbar() ? <ReglerKarte {...(reglerPorten ? { porten: reglerPorten } : {})} /> : null}
      </>
    ),
  } : {};

  const melden = async (z, mitWeitergabe) => {
    setLaeuft(true); setMeldung(null);
    const r = await gesten.weitergeben({ aufgabeId: z.aufgabe_id, ich, heute, mitWeitergabe });
    setLaeuft(false);
    if (r && r.refus) setMeldung({ fehler: true, text: r.refus.text });
    else if (r && r.fehler) setMeldung({ fehler: true, text: r.fehler });
    else setMeldung({ fehler: false, text: mitWeitergabe && r && r.weitergegeben ? tt("Erledigt und weitergegeben.") : tt("Als erledigt gemeldet.") });
    await laden(); katLaden();
  };
  const quittieren = async (a) => {
    setLaeuft(true); setMeldung(null);
    const r = await (uebernehmen ? uebernehmen({ id: a.id }) : tagesberichtRepository.auftragUebernehmen({ id: a.id }));
    setLaeuft(false);
    setMeldung(istFehler(r) ? { fehler: true, text: r.fehler } : { fehler: false, text: tt("Auftrag übernommen.") });
    await laden();
  };

  const kopf = (funktionen) => (
    <header className="tb-mz-kopf" data-anker="mein-zwilling.kopf">
      <h2>{tt(titelMz)}</h2>
      <p className="tb-hinweis">{tt(satzMz)}{profileZeile() || null}</p>
      {funktionen && funktionen.length ? (
        <ul className="tb-mz-funktionen" aria-label={tt("Meine Funktionen heute")}>
          {funktionen.map((f) => (
            <li key={f.funktion_id} className={f.als === "vertretung" ? "tb-mz-funktion tb-mz-funktion--vertretung" : "tb-mz-funktion"} data-funktion={f.funktion_id}>
              {f.name}{f.als === "vertretung" ? <span className="tb-mz-meta">· {tt("Vertretung")}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </header>
  );

  // M3 audit-fix 08.12 (19) : clé netz:audit_fix_1208 AN → « nicht gelesen » sans le mot brut du serveur, et un geste pour
  // relire ; AUS → la ligne d'hier, à l'octet (mein-zwilling-premium-aus-1205 épingle ce rendu).
  const nichtGelesen = daten && daten.nichtFreigegeben ? <p className="tb-hinweis" role="status" data-anker="mein-zwilling.nicht-freigegeben">{tt(daten.fehler || "Nicht freigegeben.")}</p>   // FIX-SERVEUR 16.12 B1 (clé zwilling:freigabe_vorab_1216 ; AUS : jamais)
    : !auditFix1208An() ? <p className="tb-fehler" role="alert">{tt(MZ_NICHT_GELESEN)} {daten && daten.fehler ? `(${daten.fehler})` : ""}</p> : (
    <div className="tb-ablauf-aktion" data-anker="mein-zwilling.nicht-gelesen">
      <p className="tb-fehler" role="alert">{tt(MZ_NICHT_GELESEN)}</p>
      <button type="button" className="tb-knopf" disabled={laeuft} data-geste="mz-erneut-laden" onClick={async () => { setLaeuft(true); try { await laden(); } finally { setLaeuft(false); } }}>{tt("Erneut laden")}</button>
    </div>
  );
  if (meinFokusAn()) {   // M3 hotfix 08.12, clé zwilling:mein_fokus_1208 : toute la largeur, ce qui est listé est compté, cartes par Vorgang (AUS : la suite, à l'octet)
    return <MeinZwillingFokus daten={daten} fehlerKnoten={nichtGelesen} heute={heute} titel={titelMz} satz={satzMz} leerText={MZ_LEER} meldung={meldung} laeuft={laeuft}
      melden={melden} quittieren={quittieren} {...(daten && !istFehler(daten) ? { daten: { ...daten, signale: liste(daten.signale).map((g) => ({ ...g, text: mzSignalText(g, signalText) })) } } : {})}
      {...(netzLesen ? { netzLesen } : {})} {...katProps} {...(nurTitel ? { zusatz: <>{katProps.zusatz || null}{nurTitel}</> } : {})} {...(nurTitel && czAn() ? { nurTitelAnzahl: daten.schritte_nur_titel.length } : {})} {...(ms2 ? { vorne: ms2 } : {})} />;
  }
  if (premiumUeberallAn()) return <MeinZwillingD1Tor daten={daten} istFehler={istFehler} laden={laden} setLaeuft={setLaeuft} heute={heute} titel={titelMz} satz={satzMz} leerText={MZ_LEER} meldung={meldung} laeuft={laeuft} melden={melden} quittieren={quittieren} signalText={(g) => mzSignalText(g, signalText)} zusatz={katProps.zusatz || null} extra={ms2 ? <>{ms2}{mitTitel}</> : mitTitel} {...(lesbarAn() && netzBlock ? { netzStand: leseStand(netzStand) } : {})} />;   // Z1 D1 : zwilling:premium_ueberall_1213 (hors Fokus, HOTFIX 2) — AUS : la suite, d'hier
  if (meinZwillingPremiumAn()) {   // hotfix 05.12, clé ui:mein_zwilling_premium_1205 : le rendu seul change (mêmes données, mêmes gestes)
    if (!daten) return <MeinZwillingPremiumHinweis titel={titelMz} satz={satzMz} heute={heute} kind={<p className="tb-hinweis" role="status">{tt("Wird geladen …")}</p>} />;
    if (istFehler(daten)) return <MeinZwillingPremiumHinweis titel={titelMz} satz={satzMz} heute={heute} kind={<>{nichtGelesen}</>} />;
    return <MeinZwillingPremium daten={{ ...daten, signale: liste(daten.signale).map((g) => ({ ...g, text: mzSignalText(g, signalText) })) }} heute={heute} titel={titelMz} satz={satzMz}
      leerText={MZ_LEER} meldung={meldung} laeuft={laeuft} melden={melden} quittieren={quittieren} {...(profilAn ? { profilSchritte: true, extra: mitTitel } : nurTitel ? { extra: nurTitel } : {})} {...(ms2 ? { extra: <>{ms2}{profilAn ? mitTitel : nurTitel}</> } : {})} {...(lesbarAn() && netzBlock ? { netzStand: leseStand(netzStand) } : {})} />;
  }
  if (!daten) return <div className="tb-modul tb-mz" data-design="ja" data-anker="mein-zwilling">{kopf(null)}<p className="tb-hinweis" role="status">{tt("Wird geladen …")}</p></div>;
  if (istFehler(daten)) return <div className="tb-modul tb-mz" data-design="ja" data-anker="mein-zwilling">{kopf(null)}{nichtGelesen}</div>;

  const funktionen = liste(daten.funktionen);
  const schritte = liste(daten.schritte);
  const auftraege = liste(daten.auftraege);
  const signale = liste(daten.signale);
  const v = daten.vertretung || {};
  const ichVertrete = liste(v.ich_vertrete);
  const michVertreten = liste(v.mich_vertreten);

  if (!funktionen.length && !(profilAn && schritte.length)) {   // M3-DF : clé AN, une étape de mon profil = pas l'état vide
    return <div className="tb-modul tb-mz" data-design="ja" data-anker="mein-zwilling" data-leer="ja">{kopf(funktionen)}<section className="tb-ablauf tb-mz-leer" data-anker="mein-zwilling.leer" aria-label={tt("Heute nichts für dich")}>
      <div className="tb-ablauf-kopf"><h3>{tt("Heute nichts für dich")}</h3></div><p className="tb-hinweis">{tt(MZ_LEER)}</p></section>{ms2}{mitTitel}</div>;
  }

  return (
    <div className="tb-modul tb-mz" data-design="ja" data-anker="mein-zwilling">
      {kopf(funktionen)}
      {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
      <div className="tb-mz-raster">
        <Karte titel="Meine Schritte" anzahl={daten.schritte_gelesen === false ? null : schritte.length} anker="mein-zwilling.schritte">{ms2}
          {daten.schritte_gelesen === false ? <p className="tb-fehler">{tt("Abläufe nicht gelesen.")}</p>
            : !schritte.length ? <Leer text="Kein offener Schritt." />
            : (
              <ul className="tb-ablauf-schritte">
                {schritte.map((z) => (
                  <li key={z.aufgabe_id} className="tb-ablauf-schritt tb-ablauf-schritt--offen" data-aufgabe={z.aufgabe_id}>
                    <span className="tb-ablauf-name">{z.name} · {tt("Schritt")} {z.nr} {tt("von")} {z.anzahl}</span>
                    <strong className="tb-ablauf-titel">{z.titel}</strong>
                    <span className="tb-mz-meta">{z.funktion}{viaText(z)}{z.frist ? ` · ${tt("Frist")} ${datumDe(z.frist)}` : ""}</span>
                    <div className="tb-ablauf-aktion">
                      <button type="button" className="tb-knopf" disabled={laeuft} data-geste="erledigt" onClick={() => melden(z, false)}>{tt(ERLEDIGT_LABEL)}</button>
                      {z.naechster ? (
                        <button type="button" className="tb-knopf tb-knopf-prim" disabled={laeuft} data-geste="weitergeben" onClick={() => melden(z, true)}>
                          {weitergebenText({ funktion_name: z.naechster.name, funktion_id: z.naechster.funktion_id })}
                        </button>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
        </Karte>
        <Karte titel="Meine Aufträge" anzahl={auftraege.length} anker="mein-zwilling.auftraege">
          {!auftraege.length ? <Leer text="Kein Auftrag für deine Funktionen." /> : (
            <ul className="tb-ablauf-schritte">
              {auftraege.map((a) => {
                const quittiert = !!(a.empfang && a.empfang.art);
                return (
                  <li key={a.id} className={quittiert ? "tb-ablauf-schritt tb-ablauf-schritt--erledigt" : "tb-ablauf-schritt tb-ablauf-schritt--offen"} data-auftrag={a.id}>
                    <strong className="tb-ablauf-titel">{a.titel || tt("Auftrag")}</strong>
                    <span className="tb-mz-meta">{a.funktion}{a.als === "vertretung" ? ` · ${tt("in Vertretung")}` : ""}{a.ueber_funktion ? ` · ${tt("über deine Funktion")}` : ""}{a.frist ? ` · ${tt("Frist")} ${datumDe(a.frist)}` : ""}</span>
                    <div className="tb-ablauf-aktion">
                      {quittiert ? <span className="tb-mz-meta">{a.empfang.von_mir ? tt("Von dir übernommen") : tt("Übernommen")}</span>
                        : a.nur_traeger ? <span className="tb-mz-meta" data-anker="mein-zwilling.nur-traeger">{tt("Übernehmen nur durch Träger der Funktion")}</span> : <button type="button" className="tb-knopf" disabled={laeuft} data-geste="uebernehmen" onClick={() => quittieren(a)}>{tt("Übernehmen")}</button>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Karte>
        <Karte titel="Meine Signale" anzahl={signale.length} anker="mein-zwilling.signale">
          {!signale.length ? <Leer text="Keine Signale für deine Funktionen." /> : (
            <ul className="tb-ablauf-schritte">
              {signale.map((g) => (
                <li key={g.typ} className="tb-ablauf-schritt" data-signal={g.typ}>
                  <div className="tb-mz-zeile"><strong className="tb-ablauf-titel">{tt(g.signalName || mzSignalText(g, signalText))}</strong><span className="tb-mz-meta">{g.funktion}</span></div>
                </li>
              ))}
            </ul>
          )}
        </Karte>
        <Karte titel="Meine Vertretung" anker="mein-zwilling.vertretung">
          <div className="tb-mz-zeile"><span className="tb-ablauf-name">{tt("Ich vertrete")}</span></div>
          {!ichVertrete.length ? <Leer text="In den nächsten 14 Tagen vertrittst du niemanden." /> : (
            <ul className="tb-ablauf-schritte">
              {ichVertrete.map((x) => (
                <li key={`${x.funktion_id}:${x.datum}`} className="tb-ablauf-schritt tb-ablauf-schritt--wartet" data-vertrete={x.funktion_id}>
                  <div className="tb-mz-zeile"><strong className="tb-ablauf-titel">{x.funktion}</strong><span className="tb-mz-meta">{x.datum === daten.heute ? tt("heute") : datumDe(x.datum)}</span></div>
                  {x.titular ? <span className="tb-mz-meta">{tt("für")} {x.titular}</span> : null}
                </li>
              ))}
            </ul>
          )}
          <div className="tb-mz-zeile"><span className="tb-ablauf-name">{tt("Mich vertreten")}</span></div>
          {!michVertreten.length ? <Leer text="Für deine Funktionen ist keine Vertretung eingetragen." /> : (
            <ul className="tb-ablauf-schritte">
              {michVertreten.map((x) => (
                <li key={`${x.funktion_id}:${x.rang}:${x.name}`} className="tb-ablauf-schritt" data-vertreter={x.funktion_id}>
                  <div className="tb-mz-zeile"><strong className="tb-ablauf-titel">{x.name}</strong>
                    <span className="tb-mz-meta">{x.funktion}{x.rang != null ? ` · ${tt("Rang")} ${x.rang}` : ""}{x.heute ? ` · ${tt("heute")}` : ""}</span></div>
                </li>
              ))}
            </ul>
          )}
        </Karte>
      </div>
      {mitTitel}
    </div>
  );
}
