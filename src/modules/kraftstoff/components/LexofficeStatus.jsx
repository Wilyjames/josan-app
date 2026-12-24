// ============================================================
//  M9 (01.12) lexoffice-tankbeleg — la pastille « Lexoffice » d'un Tankbeleg geprüft (Leitstand · Belege).
//  Rendue seulement sous la clé client kraftstoff:lexoffice_status_1201 (le parent ne la monte pas sous AUS).
//  Lit le cache partagé (lexofficeStatus.js), le rafraîchit au montage ; rien pour un Beleg sans ligne de suivi.
//  UNE pastille par unité Lexoffice : le Beleg entier, ou chaque Teil geprüft (« Teil 1 », « Teil 2 »… — jamais un id).
//  « Wartet auf Freigabe » : le bouton « An Lexoffice freigeben » (Kraftstoff-Manager, GF, Admin), puis une confirmation
//  avec deux champs MODIFIABLES (Bezeichnung = le nom de la Tankanfrage par défaut, Betrag = le montant geprüft) et la
//  date, le nombre de pièces en lecture — jamais un identifiant. En « fehler » sans voucher : « Angaben korrigieren ».
//  Ces valeurs ne nourrissent QUE le payload Lexoffice. Le serveur juge droit et valeurs (42501 / 22023 / 55000).
// ============================================================
import { Fragment, useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { lexofficeAnzeige, lexofficeKarte, lexofficeZeilenLaden, darfFreigeben, freigabeText, lexofficeFreigeben,
  lexofficeBearbeiten, lexofficeErneutFreigeben, erneutFreigebbar, wiederBereitMoeglich, lexofficeWiederBereit, vorgaben, aenderungFuer, bearbeitbar, bezeichnungFehler, betragFehler,
  betragLesen, lexofficeFrischAn, lexofficeAbonnieren, lexofficeVeraltet, lexofficeSignatur, lexofficeGesehen, lexofficeUnterwegs,
  LEXOFFICE_FRISCH_MS } from "../lexofficeStatus.js";   // M10-L 06.12 (B2 T2) : clé kraftstoff:lexoffice_status_frisch_1206
import { lexofficeVersandAn, lexofficeVersandAnzeige, lexofficeVersandOffen, lexofficeVersandAuffrischen, lexofficeVersandBeobachten,
  lexofficeFokusBeobachten } from "../lexofficeStatus.js";   // M3 08.12 (2e passage) : kraftstoff:lexoffice_status_frisch_1208 (ou la clé Zuschnitt)
import { lexofficeSchonDaAn, lexofficeSchonDaAnzeige, schonDaOffen, imLexoffice, imLexofficeText, lexofficeDochSenden,
  lexofficeErledigt } from "../lexofficeStatus.js";   // M3 08.12 kraftstoff:lexoffice_schon_da_1208 (AUS : rien de ceci n'est appelé)
import { lexofficeStrengAn, strengPruefungNoetig, lexofficeVorabPruefen, lexofficeVorabPlanen, strengGesperrt, STRENG_OHNE_GRUND, STRENG_NICHT_MOEGLICH } from "../lexofficeStatus.js";   // M3 08.12 kraftstoff:lexoffice_streng_1208 (AUS : rien)
import { belegZuschnittAn, zuschnittFehlend } from "../belegZuschnitt.js";   // M3 08.12 HOTFIX kraftstoff:beleg_zuschneiden_1208
import { BelegZuschnittDialog, ZuschnittKnopf } from "./BelegZuschnitt.jsx"; import LexofficeVorschauBlatt from "./LexofficeVorschauBlatt.jsx"; import { lexofficeVorschauAn, lexofficeVorschauSenden, vorschauAuftrag } from "../lexofficeVorschau1214.js"; import { mitAntwortFrist, freigabeKlaeren } from "../lexofficeFreigabeKlar1224.js"; import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";   // AUTO-GELD 14.12 HOTFIX hotfix:lexoffice_vorschau_1214 (AUS : rien)

//  M9 (02.12) css-hotfix P2b : quand il y a PLUSIEURS unités (Teile), chacune est UN groupe inline-flex — sa pastille,
//  ses pastilles secondaires (préfixées « Teil n: ») et son bouton (aria-label « Teil n: … », libellé visible d'hier) — qui ne se mêle jamais à la ligne du Teil voisin ;
//  marge verticale = l'écart entre les rangées de groupes. Une seule unité : le balisage d'hier, à l'octet (vor = "").
const GRUPPE = { display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: "4px 6px", maxWidth: "100%", verticalAlign: "middle", margin: "3px 0" };

//  huelle (revue M3, D2) : monté HORS de la phase « abgeschlossen » (Prüfung en cours, rouverte, refusée) — une ligne
//  « Lexoffice: … » à part, rendue SEULEMENT s'il existe une ligne de suivi (sinon rien du tout).
export default function LexofficeStatus({ belegId, name = "", drole = null, schreibRechte = null, toast = null, startFrage = false, huelle = false, beleg = null, nurTeil = undefined, knoepfe = false, nachher = null }) {   // startFrage : la confirmation de la 1re unité déjà ouverte (banc, rendu serveur)
  const [karte, setKarte] = useState(() => lexofficeKarte());
  const [frage, setFrage] = useState(startFrage ? 0 : -1);
  const [felder, setFelder] = useState(null);
  const [busy, setBusy] = useState(false);
  const [zuschnitt, setZuschnitt] = useState(null); const [blatt, setBlatt] = useState(null);   // M3 08.12 : { i, ids, n } — les pièces de l'unité i à rogner avant la Freigabe (AUS : toujours null)
  const versand = lexofficeVersandAn();   // M3 08.12 (2e passage) — AUS : false, les effets ci-dessous ne font rien de neuf
  const schonDa = lexofficeSchonDaAn();   // M3 08.12 schon-da — AUS : false, l'écran d'hier
  const streng = lexofficeStrengAn();   // M3 08.12 streng — AUS : false (vérification avant la Freigabe, plus de « Doch senden »)
  const [ablehnung, setAblehnung] = useState(null);   // M3 08.12 streng : { teil, text } — le refus affiché à côté de l'unité (AUS : toujours null)
  useEffect(() => {
    let lebt = true;
    (versand ? lexofficeVersandAuffrischen() : lexofficeZeilenLaden()).then((k) => { if (lebt) setKarte(k); }).catch(() => {});
    return () => { lebt = false; };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- au montage seulement, comme hier
  // M10-L 06.12 (B2 T2), clé kraftstoff:lexoffice_status_frisch_1206 — AUS : ces deux effets ne font rien (le cache d'hier).
  // AN : abonnée aux relectures ; un Beleg changé depuis la dernière vue (Prüfung, refus, réouverture…) périme le cache.
  const frisch = lexofficeFrischAn();
  const signatur = frisch ? lexofficeSignatur(beleg) : "";
  useEffect(() => {
    if (!frisch) return undefined;
    let lebt = true;
    const ab = lexofficeAbonnieren((k) => { if (lebt) setKarte(k); });
    if (lexofficeGesehen(belegId, signatur)) lexofficeVeraltet().catch(() => {});
    return () => { lebt = false; ab(); };
  }, [frisch, belegId, signatur]);
  useEffect(() => {   // M3 08.12 (2e passage) : sous 1208 sans 1206, la carte reçoit aussi chaque relecture
    if (frisch || !versand) return undefined;
    let lebt = true;
    const ab = lexofficeAbonnieren((k) => { if (lebt) setKarte(k); });
    return () => { lebt = false; ab(); };
  }, [frisch, versand]);
  const zeilen = (karte && karte.get(belegId)) || [];
  const unterwegs = frisch && lexofficeUnterwegs(zeilen);   // en route (wartet, bail) : relecture au plus une fois par minute
  useEffect(() => {
    if (!unterwegs) return undefined;
    const t = setInterval(() => { lexofficeZeilenLaden().catch(() => {}); }, LEXOFFICE_FRISCH_MS);
    return () => clearInterval(t);
  }, [unterwegs]);
  //  M3 08.12 (2e passage) : une unité en route → la page relit toutes les 20 s (une minuterie pour toutes les cartes) ;
  //  une carte avec une ligne de suivi → relecture au retour sur l'onglet
  const versandOffen = versand && lexofficeVersandOffen(zeilen);
  useEffect(() => (versandOffen ? lexofficeVersandBeobachten() : undefined), [versandOffen]);
  const fokus = versand && zeilen.length > 0;
  useEffect(() => (fokus ? lexofficeFokusBeobachten() : undefined), [fokus]);
  const mehrere = zeilen.length > 1 || zeilen.some((z) => z.teil_id);
  const darfRolle = darfFreigeben(drole, schreibRechte);
  //  M3 08.12 streng, 2e ordre « EN AMONT » (AUS : rien) : chaque unité en attente affichée est vérifiée d'avance (une fois
  //  tant que rien ne change, file commune, 2 req/s) ; trouvé → la carte prend « bereits » sans attendre un clic.
  useEffect(() => {
    if (!streng || !darfRolle || !zeilen.length) return undefined;
    let lebt = true;
    lexofficeVorabPlanen(zeilen, () => { if (lebt) setKarte(lexofficeKarte()); lexofficeVeraltet().catch(() => {}); });
    return () => { lebt = false; };
  }, [streng, darfRolle, zeilen]);
  const oeffnenRoh = (i) => { if (lexofficeVorschauAn() && zeilen[i] && zeilen[i].status === "wartet_freigabe" && bearbeitbar(zeilen[i])) { setBlatt({ i }); return; } setFelder(vorgaben(zeilen[i], name)); setFrage(i); };   /* AUTO-GELD 14.12 HOTFIX : AN, « An Lexoffice freigeben » ouvre « Vor dem Senden prüfen » (AUS : le formulaire d'hier) */
  //  M3 08.12 HOTFIX kraftstoff:beleg_zuschneiden_1208 — AN : une Freigabe (ou une reprise) d'une unité dont une pièce n'est
  //  pas encore rognée ouvre d'abord le rognage, pièce après pièce ; le formulaire vient ensuite. AUS : le geste d'hier.
  const sendet = (z) => !!z && (z.status === "wartet_freigabe" || erneutFreigebbar(z) || (schonDa && !streng && schonDaOffen(z)));   // schonDa : « Doch senden » rogne aussi d'abord
  //  08.12 (2e passage) : `senden` = la ligne dont la Freigabe a déjà été CONFIRMÉE — une fois la dernière pièce rognée, elle
  //  part sans redemander (Bezeichnung / Betrag saisis gardés) ; sinon on revient au formulaire, tel qu'il était.
  const zuschnittZuerst = async (i, senden = null) => {
    const fehlt = await zuschnittFehlend(zeilen[i] && zeilen[i].datei_ids);
    if (fehlt.length) { setZuschnitt({ i, ids: fehlt, n: fehlt.length, senden }); return true; }
    return false;
  };
  const oeffnen = (i) => {
    if (!belegZuschnittAn() || !sendet(zeilen[i])) { oeffnenRoh(i); return; }
    setBusy(true);
    zuschnittZuerst(i).then((offen) => { if (!offen) oeffnenRoh(i); }).catch(() => {}).finally(() => setBusy(false));
  };
  const zuschnittWeiter = () => {
    const z = zuschnitt;
    if (!z) return;
    const rest = z.ids.slice(1);
    if (rest.length) { setZuschnitt({ ...z, ids: rest }); return; }
    setZuschnitt(null);
    if (z.senden) {   // déjà confirmée : elle part, rien n'est redemandé (la ligne relue entre-temps, si le cache a changé)
      tun(zeilen.find((x) => (x.teil_id || null) === (z.senden.teil_id || null)) || z.senden);
      return;
    }
    if (frage !== z.i) oeffnenRoh(z.i);         // sinon le formulaire, ou celui qui était ouvert, tel quel
  };
  // 24.12 : un seul envoi à la fois. Le verrou tombe au premier clic, avant tout « await » : trois clics rapides demandaient trois fois au serveur
  // (il n'en gardait qu'un) et le dernier disait « Schon an Lexoffice freigegeben » à la personne qui venait elle-même de libérer.
  const laeuft = useRef(false);
  const allein = async (fn) => {
    if (laeuft.current) return;
    laeuft.current = true; setBusy(true);
    try { await fn(); } finally { laeuft.current = false; setBusy(false); }
  };
  const tun = (z, vs = null) => allein(() => tunRoh(z, vs));
  const tunRoh = async (z, vs) => {
    const w = vs ? vs.felder : felder || vorgaben(z, name);
    const mitFeldern = bearbeitbar(z);   // N4 : un voucher existe (ou cause passagère) → ni Bezeichnung ni Betrag
    const fehler = mitFeldern ? (bezeichnungFehler(w.bezeichnung) || betragFehler(w.betrag)) : null;
    if (fehler) { if (toast) toast(tt(fehler)); return; }
    // M3 08.12 HOTFIX : AN, rien ne part tant qu'une pièce de l'unité n'est pas rognée (re-vérifié au clic de confirmation)
    if (belegZuschnittAn() && sendet(z)) {
      const i = zeilen.indexOf(z);
      if (await zuschnittZuerst(i < 0 ? 0 : i, z)) { if (toast) toast(tt("Zuerst den Beleg zuschneiden — danach wird gesendet")); return; }
    }
    setBusy(true); if (vs) setAblehnung(null);   // 24.12 : le refus écrit dans la feuille tient jusqu'à cet essai-ci
    const doch = schonDa && !streng && schonDaOffen(z);   // M3 08.12 schon-da : « Doch senden » (AUS : false ; streng : jamais)
    try {
      const aend = { ...(vs ? vs.aend : mitFeldern ? aenderungFuer(z, name, w) : { bezeichnung: null, betrag: null }) };
      // 24.12 : « gesendet wird genau, was hier steht » — le nom proposé part aussi quand personne ne l'a touché. Hier le serveur le
      // recherchait seul au moment de l'envoi ; sans réponse il abandonnait (« daten:name_fehlt »), avec une autre fiche il en prenait un autre.
      if (mitFeldern && aend.bezeichnung == null && !z.bezeichnung && (z.status === "wartet_freigabe" || erneutFreigebbar(z))) aend.bezeichnung = String(w.bezeichnung).trim();
      // M3 08.12 streng (AUS : rien) : AVANT la Freigabe, Lexoffice est interrogé ; trouvé ou injoignable → REFUS, rien ne part
      if (streng && !doch && strengPruefungNoetig(z)) {
        setAblehnung(null);
        const p = await lexofficeVorabPruefen(belegId, z.teil_id || null, { betrag: mitFeldern ? betragLesen(w.betrag) : null });
        if (!p.ok) {
          setAblehnung({ teil: z.teil_id || null, text: p.text, grund: p.grund || (p.text === STRENG_NICHT_MOEGLICH ? STRENG_OHNE_GRUND : "") });
          if (p.treffer) { setKarte(lexofficeKarte()); setFrage(-1); setFelder(null); lexofficeVeraltet().catch(() => {}); }
          if (toast) toast(tt(p.text));
          return;
        }
      }
      if (doch) await lexofficeDochSenden(belegId, z.teil_id || null);
      else if (z.status === "wartet_freigabe") await mitAntwortFrist(vs ? lexofficeVorschauSenden(belegId, z.teil_id || null, aend, vs.werte) : lexofficeFreigeben(belegId, z.teil_id || null, aend));
      else if (erneutFreigebbar(z)) await mitAntwortFrist(lexofficeErneutFreigeben(belegId, z.teil_id || null, aend));
      else await lexofficeBearbeiten(belegId, z.teil_id || null, aend);
      setKarte(lexofficeKarte());
      if (frisch) lexofficeVeraltet().catch(() => {});   // M10-L 06.12 (B2 T2) : la ligne entière (Betrag / Bezeichnung saisis, statut)
      else if (versand) lexofficeVeraltet().catch(() => {});   // M3 08.12 (2e passage) : « wartet auf Versand », puis la suite
      setFrage(-1); setFelder(null); setBlatt(null);
      if (nachher) nachher();   // M3 12.12 kraftstoff:lexoffice_tab_1212 : l'onglet Lexoffice relit (hier : jamais passé)
      if (toast) toast("✓ " + tt(doch ? "Wird doch an Lexoffice gesendet" : z.status === "wartet_freigabe" || erneutFreigebbar(z) ? "An Lexoffice freigegeben" : "Angaben für Lexoffice korrigiert"));
    } catch (e) {
      const u = !doch && (z.status === "wartet_freigabe" || erneutFreigebbar(z)) ? await freigabeKlaeren(belegId, z.teil_id || null, e) : null;   // 24.12 : la ligne relue au serveur juge, plus « Nicht gesendet » à tort
      if (u) lexofficeVeraltet().catch(() => {});
      if (u && u.frei) { setAblehnung(null); setFrage(-1); setFelder(null); setBlatt(null); if (nachher) nachher(); if (toast) toast("✓ " + tt(u.text)); return; }
      if (toast) toast(u ? tt(u.text) + (u.grund ? " " + tt(u.grund) : "") : tt("Nicht möglich") + " — " + String((e && e.message) || ""));
      if (vs) setAblehnung({ teil: z.teil_id || null, text: u ? u.text : "Nicht gesendet.", grund: u ? u.grund : fehlerKlartext(String((e && e.message) || "")) });   // 24.12 : écrit dans la feuille
    } finally { setBusy(false); }
  };
  // M3 08.12 schon-da : « Als erledigt markieren » — rien ne part, la ligne passe au vert
  const erledigen = (z) => allein(async () => {
    try {
      await lexofficeErledigt(belegId, z.teil_id || null);
      setKarte(lexofficeKarte());
      lexofficeVeraltet().catch(() => {});
      if (nachher) nachher();   // M3 12.12 kraftstoff:lexoffice_tab_1212 (hier : jamais passé)
      if (toast) toast("✓ " + tt("Als erledigt markiert — bereits in Lexoffice"));
    } catch (e) {
      if (toast) toast(tt("Nicht möglich") + " — " + String((e && e.message) || ""));
    }
  });
  // 24.12 (20261224013600) : abandonné pendant le contrôle → de nouveau « Wartet auf Freigabe » ; rien ne part, la Freigabe reste un second clic
  const bereitMachen = (z) => allein(async () => {
    try {
      await lexofficeWiederBereit(belegId, z.teil_id || null);
      setKarte(lexofficeKarte());
      if (frisch) lexofficeVeraltet().catch(() => {});
      if (toast) toast("✓ " + tt("Wieder bereit — nichts wurde gesendet"));
    } catch (e) {
      if (toast) toast(tt("Nicht möglich") + " — " + tt(String((e && e.message) || "")));
    }
  });
  const teile = zeilen.map((z, i) => {
    if (nurTeil !== undefined && (z.teil_id || null) !== nurTeil) return null;   // M3 12.12 kraftstoff:lexoffice_tab_1212 : une seule unité (hier : jamais passé)
    const a = schonDa ? lexofficeSchonDaAnzeige(z, versand ? lexofficeVersandAnzeige : lexofficeAnzeige) : versand ? lexofficeVersandAnzeige(z) : lexofficeAnzeige(z);
    if (!a) return null;
    const erneut = erneutFreigebbar(z);
    const erledigbar = schonDa && darfRolle && schonDaOffen(z);   // AUS : false — « Als erledigt markieren » (reste sous streng)
    const doch = erledigbar && !streng;   // AUS : false ; streng : plus de « Doch senden »
    const gesperrt = streng && strengGesperrt(z);   // M3 08.12 streng (AUS : false) : déjà dans Lexoffice → plus jamais envoyée
    const darf = darfRolle && !gesperrt && (bearbeitbar(z) || erneut || doch);
    const abgelehnt = streng && ablehnung && (ablehnung.teil || null) === (z.teil_id || null) ? ablehnung.text : null;   // M3 08.12 streng (AUS : null)
    const freigabe = z.status === "wartet_freigabe" || erneut;
    const vor = mehrere ? tt("Teil") + " " + (i + 1) + ": " : "";
    const w = frage === i ? (felder || vorgaben(z, name)) : null;
    const weicht = w && bearbeitbar(z) && betragLesen(w.betrag) != null && Number(z.betrag_aktuell) !== betragLesen(w.betrag);
    const knopf = tt(doch ? "Doch senden" : erneut ? "Erneut an Lexoffice freigeben" : freigabe ? "An Lexoffice freigeben" : "Angaben korrigieren");
    const schonWarnung = schonDa && erneut && imLexoffice(z);   // M3 08.12 : la reprise d'une unité qui a déjà un voucher avertit
    const kern = (<>{!knoepfe && <>{/* M3 12.12 kraftstoff:lexoffice_tab_1212 : l'onglet ne prend que les gestes (hier : knoepfe faux, tout) */}
      {" "}<span className={"kf-chip " + a.farbe} data-anker="kraftstoff.lexoffice-status" data-wert={a.farbe} style={versand ? GRUND : undefined}>{vor}{tt(a.text)}</span>
      {a.geaendert && <>{" "}<span className="kf-chip orange" data-anker="kraftstoff.lexoffice-betrag-geaendert">{vor + tt(a.geaendert)}</span></>}
      {a.abweichung && <>{" "}<span className="kf-chip orange" data-anker="kraftstoff.lexoffice-betrag-abweichung">{vor + tt(a.abweichung)}</span></>}
      {a.zurueckgezogen && <>{" "}<span className="kf-chip orange" data-anker="kraftstoff.lexoffice-zurueckgezogen">{vor + tt(a.zurueckgezogen)}</span></>}
      {a.vorgefunden && <>{" "}<span className="kf-chip orange" data-anker="kraftstoff.lexoffice-vorgefunden">{vor + tt(a.vorgefunden)}</span></>}
      {a.grund && <>{" "}<span className={"kf-chip " + (a.farbe === "rot" ? "rot" : "orange")} role="status" data-anker="kraftstoff.lexoffice-fehler"
        style={GRUND}>{vor + tt("Grund") + ": " + a.grund}</span></>}
      {a.imLexofficeChip && <>{" "}<span className="kf-chip gruen" data-anker="kraftstoff.lexoffice-im-lexoffice" style={GRUND}>{vor + tt(a.imLexofficeChip)}</span></>}
      {a.mehrere && <>{" "}<span className="kf-chip orange" data-anker="kraftstoff.lexoffice-schon-da-mehrere">{vor + tt(a.mehrere)}</span></>}
      {a.hinweis && <>{" "}<span className="kf-chip grau" data-anker="kraftstoff.lexoffice-doch-gesendet">{vor + tt(a.hinweis)}</span></>}
      {a.abgleich && <>{" "}<span className="kf-chip grau" data-anker="kraftstoff.lexoffice-abgleich" style={GRUND}>{vor + tt(a.abgleich)}</span></>}</>}
      {darf && frage !== i && <>{" "}<button className="btn-ghost sm no-print" data-anker={doch ? "kraftstoff.lexoffice-doch-senden" : "kraftstoff.lexoffice-freigeben"} disabled={busy}
        aria-label={vor ? vor + knopf : undefined} onClick={() => oeffnen(i)}>{knopf}</button></>}
      {abgelehnt && <>{" "}<span className="kf-chip rot" role="alert" data-anker="kraftstoff.lexoffice-streng-abgelehnt" style={GRUND}>{vor + tt(abgelehnt)}</span></>}
      {erledigbar && frage !== i && <>{" "}<button className="btn-ghost sm no-print" data-anker="kraftstoff.lexoffice-erledigt" disabled={busy}
        aria-label={vor ? vor + tt("Als erledigt markieren") : undefined} onClick={() => erledigen(z)}>✓ {tt("Als erledigt markieren")}</button></>}
      {darfRolle && wiederBereitMoeglich(z) && frage !== i && <>{" "}<button className="btn-ghost sm no-print" data-anker="kraftstoff.lexoffice-wieder-bereit" disabled={busy}
        aria-label={vor ? vor + tt("Wieder bereit machen") : undefined} onClick={() => bereitMachen(z)}>{tt("Wieder bereit machen")}</button></>}
    </>);
    return (<Fragment key={i}>
      {mehrere ? <>{" "}<span data-teil={i + 1} style={GRUPPE}>{kern}</span></> : kern}
      {darf && frage === i && <span className="kf-lt-akt no-print" data-anker="kraftstoff.lexoffice-freigabe-frage">
        <span className={huelle ? undefined : "hint"} style={huelle ? FORM_INFO_IN_HINT : FORM_INFO}>{tt(doch ? "Trotzdem an Lexoffice senden — dort liegt schon ein passender Beleg:" : erneut ? "Erneut an Lexoffice senden:" : freigabe ? "An Lexoffice senden:" : "Für Lexoffice korrigieren:")} {vor}{freigabeText(z)}</span>
        {schonWarnung && <span className="kf-chip orange" role="alert" data-anker="kraftstoff.lexoffice-bereits-warnung" style={GRUND}>{tt("Achtung: bereits in Lexoffice")} — {imLexofficeText(z)}. {tt("Es wird kein zweiter Beleg angelegt, nur fehlende Anhänge werden nachgereicht.")}</span>}
        {doch && <span className="kf-chip orange" role="alert" data-anker="kraftstoff.lexoffice-bereits-warnung" style={GRUND}>{tt(a.text)}. {tt("Doch senden legt einen ZWEITEN Beleg in Lexoffice an.")}</span>}
        {bearbeitbar(z) && <><label className="lbl" style={FORM_BEZEICHNUNG}>{tt("Bezeichnung")}
          <input className="inp" maxLength={80} value={w.bezeichnung} disabled={busy}
            onChange={(e) => setFelder({ ...w, bezeichnung: e.target.value.replace(/[\r\n]/g, " ") })} /></label>
        <label className="lbl" style={FORM_BETRAG}>{tt("Betrag (€)")}
          <input className="inp" inputMode="decimal" value={w.betrag} disabled={busy}
            onChange={(e) => setFelder({ ...w, betrag: e.target.value })} /></label></>}
        {weicht && <span className="kf-chip orange" data-anker="kraftstoff.lexoffice-betrag-abweichung">{tt("weicht vom geprüften Betrag ab")}</span>}
        {freigabe && belegZuschnittAn() && (Array.isArray(z.datei_ids) ? z.datei_ids : []).map((id, k) => <ZuschnittKnopf key={id} dateiId={id} nummer={k + 1} toast={toast} />)}
        <button className="bst-ok" style={FORM_KNOPF} data-anker="kraftstoff.lexoffice-freigeben" data-wert="bestaetigen" disabled={busy} onClick={() => tun(z)}>
          ✓ {tt(doch ? "Doch senden bestätigen" : erneut ? "Erneute Freigabe bestätigen" : freigabe ? "Freigabe bestätigen" : "Korrektur speichern")}</button>
        <button className="btn-ghost sm" style={FORM_KNOPF} disabled={busy} onClick={() => { setFrage(-1); setFelder(null); }}>✕ {tt("Abbrechen")}</button>
      </span>}
    </Fragment>);
  });
  const dialog = zuschnitt ? <BelegZuschnittDialog key={zuschnitt.ids[0]} dateiId={zuschnitt.ids[0]} toast={toast}
    schritt={zuschnitt.n > 1 ? `${zuschnitt.n - zuschnitt.ids.length + 1} / ${zuschnitt.n}` : ""}
    onFertig={zuschnittWeiter} onAbbrechen={() => setZuschnitt(null)} /> : blatt && zeilen[blatt.i] ? <LexofficeVorschauBlatt key={blatt.i} toast={toast} zeile={zeilen[blatt.i]} name={name} person={name} busy={busy} abgelehnt={ablehnung && (ablehnung.teil || null) === (zeilen[blatt.i].teil_id || null) ? ablehnung : null} onAbbrechen={() => setBlatt(null)} onSenden={(f, o) => { const a = vorschauAuftrag(f, o, name); tun(zeilen[blatt.i], { felder: { bezeichnung: f.lieferant, betrag: f.brutto }, aend: a.aend, werte: a.werte }); }} /> : null;   // M3 08.12 HOTFIX (AUS : jamais monté)
  if (!huelle) return dialog ? <>{teile}{dialog}</> : teile;
  if (!teile.some(Boolean)) return null;
  return <div className="hint" data-anker="kraftstoff.lexoffice-zeile">Lexoffice:{teile}{dialog}</div>;
}

//  M9 (02.12) css-feinschliff P3 — le formulaire de confirmation (styles en ligne, aucune règle neuve) : l'encadré d'information
//  prend sa ligne (flex-basis 100 %) ; Bezeichnung et Betrag partagent la ligne suivante (2:1, ils passent à la ligne sous ~24rem) ;
//  les deux boutons s'alignent en bas, sur le bas des champs ; sous la ligne « Lexoffice: » (huelle, déjà un div.hint) l'encadré
//  n'est plus un span.hint DANS un div.hint (hier : boîte dans la boîte). Banc : css-feinschliff-1202-chromium.test.js.
const FORM_INFO = Object.freeze({ margin: 0, flex: "1 1 100%" });
const FORM_INFO_IN_HINT = Object.freeze({ margin: 0, flex: "1 1 100%", minWidth: 0 });
const FORM_BEZEICHNUNG = Object.freeze({ flex: "2 1 16rem" });
const FORM_BETRAG = Object.freeze({ flex: "1 1 8rem" });
const FORM_KNOPF = Object.freeze({ alignSelf: "flex-end" });
const GRUND = Object.freeze({ display: "inline-block", whiteSpace: "normal", maxWidth: "100%", overflowWrap: "anywhere" });   // M3 08.12 : un texte long (motif, heure) passe à la ligne EN BLOC (AUS : aucun style posé)
