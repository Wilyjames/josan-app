// ============================================================
//  02.10.2026 · CONCEPT SMART v1, §6 (Wortlaut 368 ; 268, 290, 340) — L HÔTE DE
//  « ERSATZ VORBEREITEN ».
//
//  LE CONSTAT. La mission S3 a livré la chaîne et son écran le 01.10, sans
//  droit de toucher App.jsx : « les lignes que App.jsx doit recevoir sont dans
//  le rapport ». Personne ne les a posées. L écran existait, aucun utilisateur
//  ne pouvait l ouvrir : la sixième dimension du concept n avait pas d écran.
//
//  CE CONTENEUR NE DÉCIDE RIEN. Il relie l écran (`ErsatzVorbereiten`) à la
//  porte (`kettenRepository`) : chaque geste de l écran est un appel, chaque
//  réponse remplace l état, et le dossier se relit après chaque geste. Les
//  candidats viennent de l appelant (le Planungsassistent du Wochenplan), la
//  planifiabilité aussi (la porte `tuer` du Kasten) : rien n est recalculé ici.
//
//  UN REFUS SE MONTRE. Une réponse qui porte `refus` est dite par son texte ;
//  elle ne ferme pas la fenêtre et ne passe jamais pour un succès.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import ErsatzVorbereiten from "./ErsatzVorbereiten.jsx";
import { KetteAbbrechen, FehlgeschlageneSchritte } from "./KetteSteuerung.jsx";
import { abbrechenGeste, wiederholenGeste } from "../steuerung.js";
import { spaeteLesungVerworfenAn } from "../spaeteLesung.js"; import { ersatzRuheAn, kandidatenMitRuhe } from "../ersatzRuhe1223.js"; import { ersatzAntwort, ersatzPlanSendenAn, ersatzSendeLage } from "../ersatzPlanSenden1223.js"; import ErsatzPlanSenden from "./ErsatzPlanSenden1223.jsx"; import NaechsterSchritt from "./NaechsterSchritt1224.jsx"; import { KUNDE, naechsterAn, naechsterSchritt } from "../naechster1224.js";
import { kettenRepository, ketteId } from "../../../lib/ketten/repository.js"; import { gleichesDossier } from "../../../lib/ketten/erneuerung.js";
import { KETTE_ABWESENHEIT, kandidatenLage } from "../../../lib/ketten/abwesenheit.js";
import { sidVon } from "../../../lib/ketten/planErsatz.js"; import ErsatzAbgelehnt from "./ErsatzAbgelehnt.jsx"; import { ersatzAbgelehntWeiter } from "../../../lib/ketten/ersatzAbgelehnt.js";   // L1 v2 · 30.11 (C03) : ketten:ersatz_abgelehnt_1130 (AUS)
import { sGet } from "../../../lib/storage.js"; import LehrenNebenan from "../../zwillingRegler/r36/LehrenNebenan.jsx";   // Z1 raccordement 6 (13.12) : clé zwilling:raccord_36_1213 (AUS : rien)
import { gleicherName } from "../../../lib/format.js";
import { FEHLER_WORT, fehlerText } from "../wortlaut.js"; import { fehlerKlartext } from "../../../lib/fehlerKlartext.js"; import { ersatzZelleUebernehmen } from "../../../lib/ketten/planErsatz.js"; import { zwillingWocheAn } from "../../einsatzsteuerung/zwillingWocheSchalter.js"; import { faul } from "../../../components/FaulerBildschirm.jsx"; const ErsatzSimulation = faul(() => import("./ErsatzSimulation.jsx"), { still: true });   // SMART CH9 (12.11.) : le remplaçant simulé sur le Zwilling avant le oui (AUS smart.zwilling_woche)

// 11.11.2026 (audit du domaine) — UN ÉCHEC SE DIT AUSSI. La porte rend deux
//  formes de « non » : `{ refus }`, et `{ art: "fehlgeschlagen", fehler }` quand
//  l étape a buté sur SA porte (ou que le retour a été refusé). La seconde
//  passait pour un succès : « Zurückziehen » refusé ne peignait rien du tout.
const refusText = (r) => {
  if (r && r.refus) return r.refus.text || r.refus.code || "";
  if (r && r.art === "fehlgeschlagen") return fehlerText(r.fehler) || FEHLER_WORT.unbekannt; if (r && Array.isArray(r.gegeben) && !r.gegeben.length && !(Array.isArray(r.schon) && r.schon.length) && ((Array.isArray(r.verweigert) && r.verweigert.length) || r.plan)) return (r.verweigert || []).some((v) => v && v.grund === "schon_erledigt") ? "Dieser Schritt ist schon erledigt." : "Nicht freigegeben — dieses Profil darf diesen Schritt nicht freigeben.";   // FAUTE-A2-partiels-12 (13.11) : « Ja geben » / « starten » sans droit — la porte rend `verweigert` sans `refus` : il se dit aussi
  return "";
};

/** L identifiant du remplaçant choisi. L appelant qui le connaît le nomme
 *  (`maIdVon`) ; sinon il se lit aux Stammdaten, par le nom, comme le
 *  Wochenplan le fait (`maByName`). Introuvable : vide, jamais inventé. */
async function ersatzKennung(name, maIdVon) {
  const genannt = typeof maIdVon === "function" ? maIdVon(name) : null;
  if (genannt) return String(genannt);
  try {
    const sd = await sGet("app:stammdaten", null);
    const ids = [...new Set(((sd && sd.mitarbeiter) || []).filter((m) => m && m.id && gleicherName(m.name, name)).map((m) => String(m.id)))];
    return ids.length === 1 ? ids[0] : "";   // revue : deux homonymes = « nicht eindeutig », jamais le premier venu
  } catch (e) { console.warn("[kette] Stammdaten nicht gelesen", e); return ""; }
}

export default function ErsatzKetteHost({
  kontext: kontextVomAufrufer, woche = null, befund = null, drole = null, von = null,
  // 02.10.2026 · la MÊME porte sert la fin de chantier : seul le code change.
  ketteCode = KETTE_ABWESENHEIT, titel = null,
  // 07.10.2026 · clause 385 : le geste qui ouvre le dossier d une chaîne à
  // tâches se nomme selon la chaîne (« Aufnahme starten »…). Défaut : celui
  // de la fin de chantier, inchangé.
  oeffnenLabel = "Abschluss vorbereiten",
  darfEingeplant = null, onWoche = null, onNachziehen = null, onSchliessen = null, toast = null,
  // AUD-D06-G2-006 (04.11.2026) : les déclarations de disponibilité que le Planungsassistent lit
  // déjà (state:verf) — sans elles chaque candidat restait « nicht bewertet · Quelle nicht gelesen ».
  verfuegbarGelesen = false, meldung = null,
  // 11.11.2026 : l identifiant du remplaçant, quand l appelant le connaît.
  maIdVon = null,
  // SMART CH9 (12.11.2026) : les sources du Zwilling { weeks, sd, verf, antraege, qualis } ; absentes = pas de simulation.
  zwilling = null, senden = null,   // Z5 23.12 : de quoi envoyer son plan au remplaçant (App.jsx ; null = ne peut pas envoyer)
}) {
  const [vorschau, setVorschau] = useState(null);
  const [ketteRoh, setKette] = useState(null);
  const [dossierRoh, setDossier] = useState(null);
  const [fehler, setFehler] = useState(""); const [verrou] = useState(() => ({ an: false, gesten: 0 }));   // verrou des gestes (rev-ketten, plus bas) ; n°229a : déclaré ici pour l effet d ouverture
  // Les candidats sont ceux du Planungsassistent (`kandidatenBefund`), mis en
  // forme par la chaîne : `null` reste « nicht bewertet », jamais « personne ».
  // La disponibilité déclarée vient de l hôte (AUD-D06-G2-006) ; sans elle, elle se dit non évaluée.
  const ende = ketteCode !== KETTE_ABWESENHEIT;
  // ------------------------------------------------------------
  //  11.11.2026 (audit du domaine) — LE CONTEXTE PORTE LE `sid` DE SA SCHICHT.
  //
  //  Le Wochenplan nomme la cellule par sa PLACE (semaine, bloc, jour, ligne),
  //  sans `sid`. Or la base du oui (`basisSignatur`) se bâtit sur le contexte à
  //  l ouverture, et se relit à l exécution sur le PLAN (`planLage`), qui, lui,
  //  porte le `sid` du jour. Les deux signatures différaient donc TOUJOURS d un
  //  champ, et l étape 1 était refusée à chaque essai : « Die Lage hat sich seit
  //  der Zustimmung geändert », alors que rien n avait bougé. La chaîne ouverte
  //  depuis le Wochenplan ne pouvait pas poser son remplaçant.
  //  Le `sid` se lit là où le plan le range (`sidVon`), jamais deviné ; un
  //  contexte qui le porte déjà, ou une semaine non lue, restent tels quels.
  // ------------------------------------------------------------
  const sid = ende || !woche || !kontextVomAufrufer || kontextVomAufrufer.sid ? "" : (sidVon(woche, kontextVomAufrufer) || "");
  const kontextSchluessel = JSON.stringify(sid ? { ...kontextVomAufrufer, sid } : (kontextVomAufrufer || {}));
  const kontext = useMemo(() => JSON.parse(kontextSchluessel), [kontextSchluessel]);
  // La fin de chantier n a pas de candidat : elle n en cherche aucun.
  const kandidaten = useMemo(() => { const lage = ende ? null : kandidatenLage(befund, { verfuegbarGelesen, meldung }); return lage && ersatzRuheAn() ? kandidatenMitRuhe(lage, { woche, wochen: zwilling && zwilling.weeks, kontext }) : lage;   /* A1 23.12 : clé ketten:ersatz_ruhe_1223 (AUS : la liste d'hier) */  }, [ende, befund, verfuegbarGelesen, meldung, woche, zwilling, kontext]);

  const sag = useCallback((r) => {
    const t = refusText(r);
    setFehler(t);
    if (t && typeof toast === "function") toast(tt(t), "warn");
    return !t;
  }, [toast]);

  const dossierLesen = useCallback(async (id) => {
    if (!id) { setDossier(null); return; }
    const d = await kettenRepository.dossierStand({ ketteId: id });
    if (d && d.refus) sag(d); setDossier(d && !d.refus ? d : null);   // FAUTE-A2-partiels-19 (13.11) : un refus de dossierStand se DIT (contrat l.16), il ne vide plus le dossier en silence
  }, [sag]);

  // Le contexte arrive comme un objet NEUF à chaque rendu de l hôte : l effet
  // dépend de sa forme (`kontextSchluessel`, plus haut), sinon il relirait la
  // porte sans fin.
  // ------------------------------------------------------------
  //  S139-2 (BUGS-947) — LE DOSSIER DE LA SCHICHT D AVANT RESTAIT A L ECRAN,
  //  ET SON IDENTIFIANT PILOTAIT LES GESTES DE LA NOUVELLE.
  //
  //  L effet d ouverture n appelait `setKette` QUE lorsque `holen` trouvait une
  //  chaine. Pour un contexte neuf qui n en a pas, l ancienne `kette` et son
  //  `dossier` restaient affiches — et c est `kette.id` qui part dans `onJa`,
  //  `onSchrittAusfuehren` et `onSchrittZurueckziehen`. Un oui donne devant
  //  l ecran d une Schicht partait sur le dossier d une AUTRE.
  //
  //  LA REMISE A ZERO SE FAIT AU RENDU, et non dans l effet : dans l effet, elle
  //  n arriverait qu apres la lecture de la porte, et un clic dans cette fenetre
  //  irait encore au mauvais dossier. Au rendu, l ecran ne montre jamais le
  //  dossier d un autre contexte, pas meme un instant. (C est aussi la forme que
  //  la regle `react-hooks/set-state-in-effect` de la maison impose.)
  //
  //  ELLE PORTE SUR LA PORTEE DU DOSSIER, PAS SUR LE CONTEXTE ENTIER — et c est
  //  une correction de ma premiere correction (BUGS-947, relecture).
  //  `App.jsx` batit `kontext.abwesender` depuis `effektiveZelle(pd).name`, la
  //  personne EFFECTIVE de la cellule. Or l etape 1 de la chaine ecrit le
  //  remplacant dans `abgerechnet` : apres le geste, la personne effective
  //  CHANGE, donc `kontext` change, et une remise a zero branchee sur le
  //  contexte entier effacait le dossier que le geste venait de rendre — avec
  //  le texte de son refus. Mesure : l id passe de
  //  `abwesenheit:<sid>:karim muster` a `abwesenheit:<sid>:adel muster`, mais
  //  sa part de SCHICHT (`<code>:<sid|semaine_bloc_jour_ligne>`) est
  //  identique. C est cette part-la qui doit faire oublier, et rien de plus :
  //  on change de dossier quand on change de Schicht ou de chaine, pas quand
  //  la chaine deplace l occupant de la cellule qu elle traite.
  //  On la demande a `ketteId` lui-meme, en neutralisant `abwesender`, pour
  //  qu elle ne puisse jamais deriver de la vraie clef (aucune des quatre
  //  chaines a taches ne lit `abwesender` dans son `id`).
  // ------------------------------------------------------------
  const dossierBereich = ketteId(ketteCode, { ...(kontext || {}), abwesender: "" });
  const [lageGesehen, setLageGesehen] = useState(dossierBereich);
  if (dossierBereich !== lageGesehen) {
    setLageGesehen(dossierBereich);
    setKette(null); setDossier(null); setFehler("");
  }
  // 11.11.2026 (audit du domaine) — ET LA RÉPONSE TARDIVE D UN AUTRE DOSSIER.
  //  L oubli ci-dessus vide l écran AU changement de portée ; un geste ou une
  //  lecture partis AVANT répondent APRÈS, et reposaient le dossier de l Akte
  //  d avant sous la nouvelle (dont l id pilotait alors les gestes). Ce qui est
  //  en main ne se montre et ne pilote que s il appartient à la portée courante.
  const kette = ketteRoh && (ende ? gleichesDossier(ketteRoh.id, dossierBereich) : String(ketteRoh.id).startsWith(dossierBereich)) ? ketteRoh : null;
  const dossier = kette && dossierRoh && dossierRoh.kette && dossierRoh.kette.id === kette.id ? dossierRoh : null;
  // À l ouverture : la prévisualisation (le §10 en fait la condition du oui),
  // et le dossier déjà ouvert pour CETTE Schicht et CETTE personne absente.
  useEffect(() => {
    let lebt = true; const gesteVorher = verrou.gesten;   // n°229a : les gestes partis avant cette lecture
    (async () => {
      const v = await kettenRepository.vorschau({ kette: ketteCode, drole, kontext: JSON.parse(kontextSchluessel) });   // PLAN SMART 12.11 · CH10 : l'aperçu montre aussi l'étape qu'une leçon exige (lue dans le contexte)
      if (lebt) setVorschau(v && !v.refus ? (v.vorschau || v) : null);   // la porte rend { vorschau, sammelJaErlaubt } : l'écran lit .schritte
      const id = ketteId(ketteCode, JSON.parse(kontextSchluessel));
      const da = await kettenRepository.holen(id);
      if (!lebt) return;
      if (spaeteLesungVerworfenAn() && verrou.gesten !== gesteVorher) return;   // n°229a (clé AUS) : un geste est parti pendant la lecture — sa chaîne est la plus neuve
      if (da && !da.refus) { setKette(da); await dossierLesen(da.id); }
      // ET SURTOUT : RIEN DANS LE CAS CONTRAIRE. J avais ajoute ici un oubli
      //  d etat PAR SYMETRIE avec la branche du dessus, et c etait la ligne
      //  fautive : la porte venait d ecrire `kette` (le geste rend son
      //  dossier), et cet oubli le detruisait des que le pere recalculait
      //  `kontext` — ce qu il fait apres chaque etape, puisqu il lit
      //  l occupant de la cellule que la chaine vient de changer.
      //  L oubli est a UN SEUL endroit, au rendu, et il porte sur la portee du
      //  dossier : tout ce qui est encore en main ici appartient donc a la
      //  portee courante et y a ete mis expres. Une lecture vide ne prouve pas
      //  qu il faut l effacer — seulement que le pere nomme la cellule
      //  autrement depuis que la chaine l a modifiee.
    })().catch((e) => { console.warn("[kette] Hôte", e); if (lebt) setFehler("Die Kette konnte nicht gelesen werden — die Bewertung fehlt. Bitte neu laden."); });   // FAUTE-A2-partiels-19 : une lecture ratée ne s'affiche plus « Nicht bewertet » sans un mot
    return () => { lebt = false; };
  }, [kontextSchluessel, ketteCode, drole, dossierLesen, verrou]);

  // S139-3 (BUGS-947) : les gestes n avaient aucun verrou. Un double clic
  //  envoyait DEUX appels a la porte — le magasin en refuse ou en ignore le
  //  second (les clefs d execution sont idempotentes), mais l ecran ne le
  //  retenait pas, et l utilisateur voyait passer un refus pour un geste qu il
  //  croyait unique. Un seul geste a la fois, et le bouton le dit par `busy`.
  const [laeuft, setLaeuft] = useState(false); // rev-ketten : `laeuft` ne change qu'au rendu SUIVANT ; deux taps du même rendu passaient tous deux
  const mitVerrou = (fn) => (fn ? async (...a) => {
    if (laeuft || verrou.an) return false;
    verrou.an = true; verrou.gesten += 1; setLaeuft(true);   // n°229a : compteur lu seulement sous la clé ketten:spaete_lesung_verworfen_1121
    // Une exception de la porte se DIT (refus nommé) : jamais un `finally` muet.
    try { return await fn(...a); }
    catch (e) { return sag({ refus: { code: "tor_fehler", text: fehlerKlartext(e) || FEHLER_WORT.unbekannt } }); }   // M3 audit-fix 08.12 (20) : le Klartext de la maison (réseau, droit, délai…), jamais l'exception brute
    finally { verrou.an = false; setLaeuft(false); }
  } : null);

  // Rend `true` si le geste est passé, `false` sur un refus (la boîte du geste
  // reste alors ouverte, motif gardé).
  const nachGeste = async (r) => {
    if (!sag(r)) { if (r && r.kette) setKette(r.kette); return false; }
    if (r && r.kette) { setKette(r.kette); await dossierLesen(r.kette.id); }
    // M3 audit-fix 08.12 (6) : l'hôte reçoit, avec la semaine, de quoi poser SA case seulement ({block,tag,pi} du dossier,
    // les champs `nachher` du geste) — jamais toute la semaine par-dessus une saisie locale pas encore partie.
    if (r && r.woche && typeof onWoche === "function") {
      const k = (r.kette && r.kette.kontext) || kontextVomAufrufer || {};
      const ort = { block: k.block, tag: k.tag, pi: k.pi };
      const nachher = (r.ergebnis && r.ergebnis.nachher) || null;
      onWoche(r.woche, { ort, nachher, uebernehmen: (w) => ersatzZelleUebernehmen(w, r.woche, ort, nachher) });
      // 22.12.2026 (AU-8.2) : la case ne suffit pas. La réponse porte aussi ce qu'un collègue avait changé avant le geste ;
      // l'écran resté sans lui le défaisait à l'enregistrement suivant. `woche` est la semaine partie avec le geste.
      if (typeof onNachziehen === "function") onNachziehen(woche, r.woche);
    }
    return true;
  };

  // 11.11.2026 : une chaîne INTERROMPUE ne reçoit plus aucun geste (la porte
  //  les refuse tous, `kette_abgebrochen`) : on ne pose pas de bouton sans effet.
  const beendet = !!(kette && kette.abgebrochen);
  const id = kette && !beendet ? kette.id : null;
  // Z5 (23.12, ketten:ersatz_plan_senden_1223, AUS) : le remplaçant n'a pas encore son plan → c'est le prochain pas.
  const [gesendetAn, setGesendetAn] = useState("");
  const sendeLage = !ende && id && senden && gesendetAn !== id && ersatzPlanSendenAn() ? ersatzSendeLage({ kette, woche, waState: senden.waState }) : null;
  // La personne répond pendant que la chaîne est ouverte : « noch nicht bestätigt » se relit.
  const antwort = !ende && id && senden && ersatzPlanSendenAn() ? ersatzAntwort(kette, senden.statusMap) : "";
  useEffect(() => {
    if (!antwort) return undefined;
    let lebt = true;
    kettenRepository.dossierStand({ ketteId: id }).then((d) => { if (lebt && d && !d.refus) setDossier(d); }, (e) => console.warn("[kette] Antwort nicht gelesen", e));
    return () => { lebt = false; };
  }, [antwort, id]);
  // A1 (24.12, ketten:naechster_schritt_1224, AUS) : le prochain pas et son bouton, en premier dans la fenêtre. Un toucher = une étape ; son oui s'inscrit d'abord, s'il manque.
  const alle = vorschau && Array.isArray(vorschau.schritte) ? vorschau.schritte : [], kern = alle.find((s) => s && s.kern), kernStand = kern && kette ? (kette.schritte || []).find((s) => s && s.code === kern.code) : null;
  const ns = !ende && naechsterAn(), vorn = ns && id ? naechsterSchritt({ ersatz: (kette.kontext || {}).ersatz, kette, schritte: alle, kernJa: !!(kernStand && (kernStand.freigabe || kernStand.stand === "erledigt")), dossier }) : null;
  const einSchritt = async (code, { wiederholen = false, kundeNein = false } = {}) => {
    if (wiederholen) return nachGeste(await wiederholenGeste({ kette, schritt: code, bestaetigt: true, von, drole, woche, darfEingeplant }));
    const st = (kette.schritte || []).find((s) => s && s.code === code);
    if (!(st && st.freigabe)) { const f = await kettenRepository.freigeben({ ketteId: id, schritte: [code], von, drole }); if (!(await nachGeste(f))) return false; }
    return nachGeste(await kettenRepository.schrittAusfuehren({ ketteId: id, schritt: code, von, drole, woche, darfEingeplant, ...(code === KUNDE ? { kundenregelGeprueft: true, kundeNein } : {}) }));
  };
  const sendeKarte = sendeLage ? <ErsatzPlanSenden lage={sendeLage} senden={{ ...senden, week: woche, toast }} laeuft={laeuft} onGesendet={() => setGesendetAn(kette.id)} /> : null;
  return (
    <div className={ns ? "kf-host kf-host-ns" : "kf-host"} data-anker="kette.host">
      <div className="kf-item-h">
        <b className="kf-item-t">{tt(titel || "Ersatz vorbereiten")}</b>
        {typeof onSchliessen === "function" && (
          <button type="button" className="btn-ghost sm" data-anker="kette.host-schliessen"
            aria-label={tt("Schließen")} title={tt("Schließen")} onClick={onSchliessen}>✕</button>)}
      </div>
      {vorn ? <NaechsterSchritt naechster={vorn} ersatz={kette.kontext.ersatz} total={alle.length} laeuft={laeuft} onSchritt={mitVerrou(einSchritt)} sendeKarte={sendeKarte} fehler={fehler} onSchliessen={onSchliessen} /> : null}
      {!!fehler && !vorn && <div className="kf-item rot" data-anker="kette.host-refus"><div className="kf-item-g">{tt(fehler)}</div></div>}<LehrenNebenan ort="kette" baustelle={(kontext && kontext.baustelle) || ""} kunde={(kontext && kontext.kunde) || ""} funktion={(kontext && kontext.funktion) || ""} wochen={woche} />
      {/* La fin de chantier s ouvre par un geste nommé : poser le dossier ne
          fait encore rien, chaque étape attend SON oui. */}
      {ende && !kette && (
        <div className="kf-item" data-anker="kette.dossier-oeffnen">
          <button type="button" className="btn-prim" disabled={laeuft}
            onClick={mitVerrou(async () => nachGeste(await kettenRepository.vorbereiten({
              kette: ketteCode, kontext, von, drole })))}>{tt(oeffnenLabel)}</button>
        </div>)}
      {/* K3/fn-kette : arrêter la chaîne — confirmation + motif, Verlauf par la porte. */}
      <KetteAbbrechen kette={kette} drole={drole} laeuft={laeuft}
        onAbbrechen={id ? mitVerrou(async (grund) => nachGeste(await abbrechenGeste({
          kette, grund, bestaetigt: true, von, drole }))) : null} />
      <FehlgeschlageneSchritte kette={kette} drole={drole} laeuft={laeuft}
        onWiederholen={id && !vorn ? mitVerrou((code) => einSchritt(code, { wiederholen: code !== KUNDE })) : null} />
      {!ende && zwilling && kette && !beendet && kette.kontext && kette.kontext.ersatz
        && (((kette.schritte || []).find((s) => s && s.code === "plan_ersetzen") || {}).stand !== "erledigt")
        && zwillingWocheAn() ? <ErsatzSimulation kontext={kette.kontext} woche={woche} zwilling={zwilling} /> : null}{!ende && id ? <ErsatzAbgelehnt kette={kette} dossier={dossier} kandidaten={kandidaten} laeuft={laeuft} onWeiter={mitVerrou(async (n) => nachGeste(await ersatzAbgelehntWeiter({ ketteId: id, naechster: n.name, naechsterMaId: n.maId || await ersatzKennung(n.name, maIdVon), woche, von, drole })))} /> : null}
      <ErsatzVorbereiten titel={titel} laeuft={laeuft} ns={ns} weiter={vorn ? <></> : sendeKarte}
        kontext={kette ? kette.kontext : kontext} vorschau={vorschau} kandidaten={kandidaten}
        kette={kette} dossier={dossier}
        onErsatzWaehlen={ende || beendet ? null : mitVerrou(async (name) => nachGeste(await kettenRepository.vorbereiten({
          kette: KETTE_ABWESENHEIT, kontext: { ...kontext, ersatz: name, ersatzMaId: await ersatzKennung(name, maIdVon) }, von, drole })))}
        onStart={id && !ende ? mitVerrou(async () => nachGeste(await kettenRepository.starten({ ketteId: id, von, drole }))) : null}
        onJa={id ? mitVerrou(async (code) => nachGeste(await kettenRepository.freigeben({ ketteId: id, schritte: [code], von, drole }))) : null}
        onSchrittAusfuehren={id ? mitVerrou(async (code) => nachGeste(await kettenRepository.schrittAusfuehren({
          ketteId: id, schritt: code, von, drole, woche, darfEingeplant }))) : null}
        onKunde={id && !ende && !beendet ? mitVerrou((ja) => einSchritt(KUNDE, { kundeNein: !ja })) : null}
        onSchrittZurueckziehen={id ? mitVerrou(async (code, grund) => nachGeste(await kettenRepository.schrittZurueckziehen({
          ketteId: id, schritt: code, grund: String(grund == null ? "" : grund).trim(), von, drole, woche }))) : null}
      />
    </div>
  );
}
