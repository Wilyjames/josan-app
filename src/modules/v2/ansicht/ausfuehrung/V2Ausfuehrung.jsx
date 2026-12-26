// ============================================================
//  V2 · AUSFÜHRUNG (plan 1217, LOT E, 18.12.2026) · V2Ausfuehrung.jsx — L'ÉCRAN D'EXÉCUTION DES DOSSIERS DE DÉCISION.
//  Concept 14.1 (« Exécution », « Vérification »), 14.2, 14.4. Clé concept:v2_ausfuehrung_1218 (+ concept:v2_dossier_1218) ;
//  AUS : ausfuehrungDazu() rend null — l'hôte (MeinZwillingD1, voisin de « Aufträge des Zwillings ») est identique.
//  · Lit les dossiers stockés (R6, speicher.js dossierLesen) : objet, option choisie, quand (heure de Berlin), sources non lues,
//    et l'état de l'ORDRE de la Vernetzung lu par jointure : ausgeführt / nicht ausgeführt / wartet (stand.js).
//  · Gestes : ceux de l'exécuteur UNIQUE de la Vernetzung (src/lib/vernetzung/ausfuehren.js : jaSagen, neinSagen,
//    rueckgaengigMachen) — aucun second chemin d'écriture. « Rückgängig » dit d'abord ce qu'il restaure et ce qui demeure
//    (« nicht gelesen » si le geste ne le dit pas), puis demande une confirmation. L'ordre complet (entwurf, ergebnis) est relu
//    par le lecteur de la Vernetzung avant de défaire.
//  · Reprise : un ordre en échec ne se rejoue pas (un schluessel = un ordre) → « Neu entscheiden » (nouveau dossier).
//  · Lien signal → dossier : « ?v2dossier=ent-… » ouvre ce dossier en tête (stand.js dossierAdresse).
//  Textes allemands, aucun nom, aucun montant, aucun motif d'absence.
// ============================================================
import { useEffect, useState } from "react"; import { useTabellenRuf } from "../../../../lib/useTabellenRunde.js";
import { tt } from "../../../../i18n.js";
import { ZpKarte, ZpKopf, ZpListe, ZpZeile, ZpAktion, ZpLeer, ZpFehler, ZpMeldung, ZpStatus } from "../../../zwillingRegler/premium/Teile.jsx";
import { gesteVon } from "../../../../lib/vernetzung/gesten.js";
import { appSupabase, appTorTeil, appHatRecht } from "../../kern/appTor.js"; const torGesten = () => appTorTeil("vernetzungGesten");   // A61 (DOSSIER) : la base, le droit et les gestes de l'exécuteur unique par la porte (déposés par supabase.js, rechte.js, lib/vernetzung/ausfuehren.js) ; porte vide → l'échec
import { dossierLesen, messungAn, messungenLesen, messungErfassen, dossierGardeAn } from "../../dossier/speicher.js"; import { zwillingBuero } from "../../../zwillingRegler/freigabe1216.js"; import { BUERO_PROFILE } from "../../../zwillingRegler/stand.js"; const gardeBuero = (karte) => (dossierGardeAn(karte) ? zwillingBuero : undefined);   // A44-E (19.12) : clé fix:v2_dossier_garde_1219 — AN : sans profil du bureau, aucun appel ; AUS : undefined, l'appel d'avant
import { v2AusfuehrungAn, audit19An, gesteNachweisAn, ausfuehrungBleibtAn } from "./schalter.js"; import { nachweisZeilen } from "./nachweisAnzeige.js"; /* LOT concept:v2_geste_nachweis_1220 : AUS = aucune ligne */
import { dossierFolgeAn, folgeZeile } from "./folge1220.js"; /* LOT concept:v2_dossier_folge_1220 : AUS = aucune ligne */
import { basisDienste, basisZeile } from "./basis1220.js"; /*basis1220*/   // LOT concept:v2_ausfuehrung_basis_1220 : AUS = les services reçus (identité), aucune ligne
import { wiederZeilen } from "./wieder1220.js"; /*wieder1220*/   // LOT concept:v2_wiederaufnahme_1220 : AUS = aucune ligne
import { stornoZeilen } from "./storno1220.js"; /*storno1220*/   // LOT concept:v2_storno_bedingungen_1220 : AUS = aucune ligne
import { phasenZeile } from "./phasen1220.js"; import { phasenAn, phasenLesen } from "../../dossier/speicher.js"; /*phasen1220*/   // LOT 13 n°105 concept:v2_dossier_phasen_1220 : AUS = aucune lecture, aucune ligne
import { anzeigeOptionen } from "./anzeige1219.js"; /* RACCORD I158c (19.12) : clé fix:ausfuehrung_anzeige_1219, AUS = undefined */ import { dossierZeile, erlaubteAktionen, rueckgaengigSatz, dossierAusAdresse, dreiFragen, rueckgaengigSatzBleibt, bleibtNachKorrektur } from "./stand.js"; import { useLeser } from "../../anschluss/leserHook.js"; import { ohneGeldTief } from "../../anschluss/sicht.js";   /* HOTFIX7b (RECETTE « aucun € ») : montants filtrés hors droit Geld */
import { INZWISCHEN_GEAENDERT } from "../../../../lib/zweiTabs1218/schalter.js"; import { NUR_BUERO } from "../../../../lib/zweiTabs1218/rueckRecht.js";   /* A44 */   // RACCORD C1 §2
import { V2Zweiter } from "../zweiter/V2Zweiter.jsx"; import { zweiterSichtbar } from "../zweiter/zweiterStand.js";   /* A60 : le droit (appHatRecht), injecté dans zweiterStand (pur) */   // A32 (audit DOSSIER K1) : clé v2audit:k1_zweiter_1218, AUS : null

/** G3 : les quatre champs d'une mesure (zeit/vertraege.js pruefeMessung + la source). */
const MESS_FELDER = Object.freeze([["ergebnis", "Ergebnis"], ["population", "Wer oder was (Population)"], ["referenzzeit", "Zeitraum"], ["quelle", "Quelle"]]);
// La feuille du formulaire de mesure (G3), posée en <style> avec le formulaire seulement (clé AUS : rien de plus dans le DOM).
// rem seulement ; .zp-feld vient de zwillingRegler/premium/stil.js.
const FELDER_CSS = ".zp-felder{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin-top:.5rem}.zp-felder>p{flex-basis:100%;margin:0}";
// SIGNALE SICHTBAR (18.12) : la place du signal « entscheidung_auftrag » (R4, signalPlan.js) = la ligne de SON dossier ici —
// un ordre qui attend le Ja, dont l'Einspruch court, ou qui a échoué. Marqué data-signal (le DOM ne change pas clé AUS : l'écran
// n'est pas rendu).
const SIGNAL_TYP = "entscheidung_auftrag";
const SIGNAL_STATUS = Object.freeze(["wartet_ja", "einspruch_frist", "fehler"]);
const STAND = { erfolgreich: "ok", abgelehnt: "warn", wartet: "ungemessen", rueckgaengig: "ungemessen", ohne_wirkung: "ungemessen", offen: "ungemessen", verworfen: "ungemessen", nicht_gelesen: "ungemessen" };

/** Le client serveur de l'app, chargé au premier appel (comme SelbstFaelle.jsx). */
async function echtesRpc(name, args) {
  try {
    const supabase = appSupabase();
    const { data, error } = supabase ? await supabase.rpc(name, args) : { data: null, error: { code: "" } };
    if (error) return { fehler: true, code: String(error.code || "") };
    return data == null ? { fehler: true, code: "" } : data;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}
/** Les services de l'écran ; les bancs passent les leurs (même forme). */
export const ECHTE_DIENSTE = Object.freeze({
  rpc: echtesRpc,
  gesteVon,
  ja: async (a) => { const g = torGesten(); return g ? g.jaSagen(a, {}) : { lief: false }; },
  nein: async (a) => { const g = torGesten(); return g ? g.neinSagen(a, "") : { lief: false }; },
  rueckgaengig: async (a) => { const g = torGesten(); return g ? g.rueckgaengigMachen(a, {}) : { lief: false }; },
  auftragLesen: async (id) => { const g = torGesten(); const l = g ? await g.auftraegeLesen({ p_status: ["ausgefuehrt"] }) : null; return Array.isArray(l) ? l.find((x) => x && x.id === id) || null : null; },
});

/** Le branchement de l'hôte : rien quand la clé est AUS. A32 : la carte « Zweite Verantwortung » (zweiter/V2Zweiter.jsx,
 *  clé v2audit:k1_zweiter_1218 + concept:v2_dossier_1218, droit ansicht.entscheidungen) suit ; AUS → exactement l'élément d'hier. */
export function ausfuehrungDazu(karte = undefined) {
  const a = v2AusfuehrungAn(karte) ? <V2Ausfuehrung /> : null;
  const z = zweiterSichtbar({ karte, recht: appHatRecht }) ? <V2Zweiter rpc={ECHTE_DIENSTE.rpc} karte={karte} /> : null;
  return z ? <>{a}{z}</> : a;
}

export function V2Ausfuehrung({ dienste = ECHTE_DIENSTE, karte = undefined, adresse = typeof window !== "undefined" && window.location ? window.location.search : "" }) {
  const fokus = dossierAusAdresse(adresse); const L = useLeser(); const ohneBetrag = (s) => ohneGeldTief(s, L, () => true);   // sans droit Geld (profil lu des droits, jamais du nom du rôle) : « Betrag nicht freigegeben »
  const drei = audit19An(karte);
  const mess = drei && messungAn(karte);   // AUDIT §19 G3 (clé v2audit:g3_messung_1218, AUS : rien lu, rien montré)
  const [je, setJe] = useState({});
  const [phJe, setPhJe] = useState(undefined);   /*phasen1220*/   // le journal du cycle (clé AN, lu une fois avec la liste)
  const [formular, setFormular] = useState(null);   // { id, werte } : la mesure en cours de saisie

  const [liste, setListe] = useState(null);
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [frage, setFrage] = useState(null);   // id du dossier dont l'annulation attend sa confirmation
  const [basisStand, setBasisStand] = useState({}); dienste = basisDienste(karte, dienste, { lesen: () => dossierLesen(null, { rpc: dienste.rpc, karte, buero: gardeBuero(karte), bueroProfile: BUERO_PROFILE }), melden: (id, p) => setBasisStand((s) => ({ ...s, [id]: p.text })) }); /*basis1220*/   // 13.1 : relire le présent avant tout geste
  const lesen = async () => {
    const alle = await dossierLesen(null, { rpc: dienste.rpc, karte, buero: gardeBuero(karte), bueroProfile: BUERO_PROFILE });
    if (!alle.lief) { setListe({ fehler: true }); return; }
    let l = alle.dossiers;
    if (fokus && !l.some((d) => d.id === fokus)) {
      const f = await dossierLesen(fokus, { rpc: dienste.rpc, karte, buero: gardeBuero(karte), bueroProfile: BUERO_PROFILE });
      if (f.lief) l = [...f.dossiers, ...l];
    }
    setListe(fokus ? [...l.filter((d) => d.id === fokus), ...l.filter((d) => d.id !== fokus)] : l);
    if (mess) { const m = await messungenLesen(l.map((d) => d.id), { rpc: dienste.rpc, karte, buero: gardeBuero(karte), bueroProfile: BUERO_PROFILE }); setJe(m.lief ? m.je : anzeigeOptionen(karte) ? null : {}); }
    if (phasenAn(karte)) { const p = await phasenLesen(l.map((d) => d.id), { rpc: dienste.rpc, karte, buero: gardeBuero(karte), bueroProfile: BUERO_PROFILE }); setPhJe(p.lief ? p.je : null); }   /*phasen1220*/
  };
  const feld = (k, v) => setFormular((f) => (f ? { ...f, werte: { ...f.werte, [k]: v } } : f));
  useEffect(() => { lesen(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useTabellenRuf(/^zwilling_(entscheidung|auftraege$)/, () => { if (!laeuft) lesen(); });   // 26.12 (echtzeit:tabellen_1226)
  const tun = async (f, gut) => {
    setLaeuft(true);
    try { const r = await f(); setMeldung(r && r.lief ? { fehler: false, text: gut } : { fehler: !(r && r.grund === "abgebrochen"), text: r && r.grund === "vergeben" ? INZWISCHEN_GEAENDERT : r && r.grund === "kein_recht" ? NUR_BUERO : r && r.text ? r.text : "Nicht ausgeführt — bitte erneut versuchen." }); setFrage(null); await lesen(); }   // RACCORD C1 §2 : « vergeben » n'existe que clé fix:vernetzung_rueckgaengig_1218 AN
    finally { setLaeuft(false); }
  };
  const zurueck = async (d) => {
    const a = await dienste.auftragLesen(d.auftrag.id);
    if (!a) return { lief: false };
    return dienste.rueckgaengig(a);
  };
  const titel = tt("Ausführung der Entscheidungen");
  if (!liste) return <ZpKarte anker="v2-ausfuehrung"><ZpKopf titel={titel} /><ZpLeer titel={tt("Wird geladen …")} neutral /></ZpKarte>;
  if (liste.fehler) return <ZpKarte anker="v2-ausfuehrung"><ZpKopf titel={titel} /><ZpFehler titel={tt("Entscheidungen nicht gelesen")} onErneut={lesen} /></ZpKarte>;
  return (
    <ZpKarte anker="v2-ausfuehrung" label={titel}>
      <ZpKopf titel={titel} satz={tt("Was entschieden wurde, wann, und was der Ausführer der Vernetzung daraus gemacht hat.")} zahl={liste.length} />
      {meldung ? <ZpMeldung fehler={meldung.fehler}>{tt(meldung.text)}</ZpMeldung> : null}
      {!liste.length ? <ZpLeer titel={tt("Keine Entscheidungen gespeichert")} neutral /> : (
        <ZpListe>
          {liste.map((d) => {
            const z = dossierZeile(d, anzeigeOptionen(karte));
            const g = d.auftrag ? dienste.gesteVon(d.auftrag.geste) : null;
            const akt = erlaubteAktionen(d, g);
            const bleibt = ausfuehrungBleibtAn(karte);   // LOT concept:v2_ausfuehrung_bleibt_1220 : AUS = rueckgaengigSatz d'avant, aucune ligne de plus
            const rs = bleibt ? rueckgaengigSatzBleibt(d, g) : rueckgaengigSatz(d, g);
            const messbar = d.phase === "entschieden" && ["erfolgreich", "ohne_wirkung"].includes(z.zustand);
            const meta = [
              z.option ? `${tt("Gewählt")}: ${z.option}` : "",
              z.entschiedenAm ? `${tt("Entschieden am")} ${z.entschiedenAm}` : "",
              z.grund ? tt(z.grund) : "",
              z.einspruchBis && z.auftragStatus === "einspruch_frist" ? `${tt("Einspruch bis")} ${z.einspruchBis}` : "",
              z.ausgefuehrtAm ? `${tt("Ausgeführt am")} ${z.ausgefuehrtAm}` : "",
              z.nichtGelesen.length ? `${tt("nicht gelesen")}: ${z.nichtGelesen.join(", ")}` : "",
              bleibt ? bleibtNachKorrektur(d) : "",   // 14.4 : ce que le dossier garde après la correction
              dossierFolgeAn(karte) ? folgeZeile(d, { messungen: mess ? (je || {})[d.id] || [] : null, messungNichtGelesen: Boolean(mess) && je === null }) : "",   // 14.1 « Suite » (clé concept:v2_dossier_folge_1220, AUS : rien)
              ...(gesteNachweisAn(karte) ? nachweisZeilen(d) : []),   // 14.7 : droits et preuve propres au geste (clé concept:v2_geste_nachweis_1220, AUS : rien)
              basisZeile(karte, d, akt, basisStand), /*basis1220*/   // 13.1 (clé concept:v2_ausfuehrung_basis_1220, AUS : "")
              ...wiederZeilen(karte, d, { alle: liste, geste: g, offen: frage === d.id }), /*wieder1220*/   // 14.4 : reprise partielle, correction explicite (AUS : [])
              ...stornoZeilen(karte, d, { alle: liste, gesteVon: dienste.gesteVon }), /*storno1220*/   // 14.4 : si renoncement, annulable ?, coût, autorisation (AUS : [])
              phasenZeile(karte, d, { messungen: mess ? (je || {})[d.id] || null : null, journal: phJe }), /*phasen1220*/   // 14.2 : le cycle de vie (clé concept:v2_dossier_phasen_1220, AUS : "")
              akt.includes("neu_entscheiden") ? tt("Neu entscheiden: das Dossier neu rechnen (ein neuer Auftrag, kein zweiter Versuch desselben)") : "",
              frage === d.id ? `${tt(rs.stelltHer)} · ${tt("Bleibt")}: ${tt(rs.bleibt)}` : "",
              ...(drei ? (({ versprochen, getan, belege }) => [`${tt("Versprochen")}: ${versprochen}`, `${tt("Getan")}: ${getan}`, `${tt("Belegt durch")}: ${belege}`])(dreiFragen(d, mess ? (je || {})[d.id] || [] : null, anzeigeOptionen(karte, Boolean(mess) && je === null))) : []),   // AUDIT §19.3 (clé concept:v2_audit_19_1218, AUS : rien)
            ].filter(Boolean).join(" · ");
            return (
              <ZpZeile key={d.id} titel={ohneBetrag(z.objekt)} meta={ohneBetrag(meta)} data-dossier={d.id} data-zustand={z.zustand} data-signal={SIGNAL_STATUS.includes(z.auftragStatus) ? SIGNAL_TYP : undefined} data-fokus={d.id === fokus ? "ja" : undefined}
                rechts={(
                  <>
                    <ZpStatus stand={STAND[z.zustand] || "ungemessen"}>{tt(z.text)}</ZpStatus>
                    {akt.includes("ja") ? <ZpAktion disabled={laeuft} onClick={() => tun(() => dienste.ja(d.auftrag), "Ausgeführt.")}>{tt("Ja, ausführen")}</ZpAktion> : null}
                    {akt.includes("nein") ? <ZpAktion art="sek" disabled={laeuft} onClick={() => tun(() => dienste.nein(d.auftrag), "Abgelehnt.")}>{tt("Nein")}</ZpAktion> : null}
                    {akt.includes("einspruch") ? <ZpAktion art="sek" disabled={laeuft} onClick={() => tun(() => dienste.nein(d.auftrag), "Einspruch eingelegt.")}>{tt("Einspruch")}</ZpAktion> : null}
                    {akt.includes("verwerfen") ? <ZpAktion art="sek" disabled={laeuft} onClick={() => tun(() => dienste.nein(d.auftrag), "Verworfen.")}>{tt("Verwerfen")}</ZpAktion> : null}
                    {akt.includes("rueckgaengig") && frage !== d.id ? <ZpAktion art="sek" disabled={laeuft} onClick={() => setFrage(d.id)}>{tt("Rückgängig …")}</ZpAktion> : null}
                    {akt.includes("rueckgaengig") && frage === d.id ? <ZpAktion disabled={laeuft} onClick={() => tun(() => zurueck(d), "Rückgängig gemacht.")}>{tt("Ja, zurücknehmen")}</ZpAktion> : null}
                    {akt.includes("rueckgaengig") && frage === d.id ? <ZpAktion art="sek" disabled={laeuft} onClick={() => setFrage(null)}>{tt("Abbrechen")}</ZpAktion> : null}
                    {mess && messbar && (!formular || formular.id !== d.id) ? <ZpAktion art="sek" disabled={laeuft} onClick={() => setFormular({ id: d.id, werte: {} })}>{tt("Ergebnis erfassen")}</ZpAktion> : null}
                  </>
                )}
                mehr={mess && formular && formular.id === d.id ? (
                  <div className="zp-felder" data-messung={d.id}>
                    <style>{FELDER_CSS}</style>
                    <p>{tt("Was wurde gemessen? Kein persönlicher Betrag, kein Name.")}</p>
                    {MESS_FELDER.map(([k, l]) => (
                      <label key={k} className="zp-feld">{tt(l)}<input type="text" value={formular.werte[k] || ""} onChange={(e) => feld(k, e.target.value)} aria-label={tt(l)} data-feld={k} /></label>
                    ))}
                    <ZpAktion disabled={laeuft} onClick={() => tun(async () => { const r = await messungErfassen(d, formular.werte, { rpc: dienste.rpc, karte, buero: gardeBuero(karte), bueroProfile: BUERO_PROFILE }); if (r.lief) setFormular(null); return r; }, "Messung gespeichert.")}>{tt("Messung speichern")}</ZpAktion>
                    <ZpAktion art="sek" disabled={laeuft} onClick={() => setFormular(null)}>{tt("Abbrechen")}</ZpAktion>
                  </div>
                ) : null} />
            );
          })}
        </ZpListe>
      )}
    </ZpKarte>
  );
}
