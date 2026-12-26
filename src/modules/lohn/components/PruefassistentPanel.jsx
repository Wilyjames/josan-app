// ============================================================
//  §8.2 — LE LOHN-PRÜFASSISTENT À L'ÉCRAN.
//  « Vérifier uniquement les anomalies. » Le Lohn-Manager ne relit pas
//  soixante lignes : il regarde les dix cas que le concept nomme, et rien
//  d'autre. Quand il n'y en a aucun, la phrase le dit et il passe.
//
//  L'adaptateur ci-dessous est la seule chose non triviale : le calcul du
//  mois parle de `netMin`, `rows`, `L` — le Prüfassistent parle d'heures,
//  de Schichten et de retenues. Traduire ici évite de tordre l'un ou
//  l'autre.
// ============================================================
import { nichtAllesGeladen, oderLuecke, zahlOderStrich, leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { useMemo, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { euroTausend as euro, clean, gleicherName } from "../../../lib/format.js";   // 04.11.2026 · AUD-D16-G5-004 : l'euro des écrans Lohn porte son point de milliers
import { heuteIso, monthLabel } from "../../../lib/dates.js";
import { lohnAnomalien, lohnSimulation, lohnErklaerung, gemischteStunden, lohnZeilenAus, lohnBlocker,
  pruefPunkte, pruefGruppen, beifahrerKopf, pruefGedaechtnis } from "../pruefassistent.js";
// 07.10.2026 · SMART v2 §7.5 — le signe de la couche : la phrase de tête est
// celle de Josan, et elle le porte.
import { JosanMarke } from "../../smart/components/JosanBand.jsx";
import { DROLE_LABEL } from "../../../lib/roles.js"; import { lageSichtErlaubt } from "../../smart/lageTuer.js";
import { planenSmartAn } from "../../planenSmart/schalter.js"; import { PruefVorschau, PruefFrage, PruefGeste, PruefOrte, PruefOffen } from "../../planenSmart/pruefung/PruefSmart.jsx"; import { gedaechtnisOrte, vergangeneMonate, abschlussOffen } from "../../planenSmart/pruefung/pruefung.js";   // S6-PLANEN (V5 §7.5), clé josan:zwilling_eins_1223 ; AUS : rien de rendu
import { satzOhneRecht, satzSatz } from "../satzUngelesen.js"; import { useLohnStandMelden } from "../../zwillingZustand/lohnStand1223.js"; import { useLohnPruefMelden } from "../../zwillingZustand/lohnPruefung.js";   // Z1 13.12 · ligne 155 (ordre de la propriétaire) : type d'anomalie + rôles vers la file, rien d'individuel ; clé zwilling:lohn_pruefung_1213
// 04.09 (R01 · A9) — « ANSEHEN » a ete lu a 3,74:1 par la sonde (le jeton
// `.kf-chip.orange`) ; l'encre lisible et son calcul sont dans `../farben.js`.
import "../pruefRuhig1224.css"; import { azkVergleichSatz } from "../azkStandVergleich1224.js"; import { AMBER_LESBAR } from "../farben.js"; import { vormonatVergleich } from "../vormonatVergleich.js"; const zahlDe = (x) => (Math.round((+x || 0) * 100) / 100).toLocaleString("de-DE"), euroDe = (x) => `${(Math.round((+x || 0) * 100) / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;   // 30.10.2026 · K1-LOHN-AZK-CSS (Inhaber, Foto 3) : les Kacheln parlent allemand — « 1.182,25 h », « 27.121,92 € » (toLocaleString de-DE), plus « 1182.25 »

const SCHWERE_FARBE = { hoch: "rot", mittel: "orange", niedrig: "grau" };

/**
 * `res`        : le retour de berechneLohnMonat (rows + summe)
 * `vorschuesse`: les Vorschüsse approuvés et pas encore coupés
 * `kraftstoff` : les retenues carburant encore ouvertes
 * `statusMap`  : la confirmation par Einsatz (null si l'option est off)
 */
/** Le nom d'un responsable : le libellé du profil, ou « Mitarbeiter ». */
const verantwortlichWort = (r) => (r === "mitarbeiter" ? "Mitarbeiter" : (DROLE_LABEL[r] || r));

/** « Kommt wieder » : dieselbe Ursache in denselben Monaten wird eine Gruppe. PUR. */
const wiederholtNachUrsache = (liste) => {
  const m = new Map();
  for (const w of liste) {
    const k = `${w.satz}|${w.monate.join("|")}`;
    if (!m.has(k)) m.set(k, { satz: w.satz, monate: w.monate, wer: [] });
    m.get(k).wer.push(w);
  }
  return [...m.values()];
};

export default function PruefassistentPanel({ res, monat, vorschuesse = [],
  kraftstoff = [], vormonatBrutto = null, statusMap = null, sd, azkStand = null, onZiel = null, drole = null, vormonate = null,
  // Clause 419 ④ : les semaines payees au-dela du seuil sur leur estimation
  // (`verbrauchPruefPunkte`), deja sous la forme d une anomalie « mittel ».
  kraftstoffVerbrauch = [], konstatOffen = 0, konstatMonat = null, bstStand = null, abschluss = null, auszahlungBisher = null,
  // A6 (23.12) : la clôture telle que l'écran la compte (`abschlussPruefung`) et ses listes nommées, par mois (`abschluss/offen.js`).
  pruefung = null, offenIm = null, belege = null, gruende = null, nachweise = null,   // Z2 24.12 : les Tankbelege manquants, le motif d'une Schicht, la préparation des Nachweise ; null = pas lu
  profil = "", relais = null, darf = false, sperre = null, satzWeg = false }) { const luecke = sperre && sperre.art === "fehler" ? sperre : null;   // R35 W2′ : le mois clos (abschlussRepository.fuerMonat)
  // C2-ROLLEN16 (23.12) : une ligne ne s'ouvre que vers un écran du menu (le Teamleiter lisait « Stundenlöhne … nicht freigegeben »).
  const hin = (z) => !!onZiel && (!z.view || !drole || lageSichtErlaubt(drole, z.view));
  const [erklaertFuer, setErklaertFuer] = useState(null);
  const [smart] = useState(planenSmartAn), [heute] = useState(heuteIso);   // S6 : lue une fois au montage
  // §7.5.3 — « au choix d'un onglet » : par cause, ou par personne.
  const [nach, setNach] = useState("ursache");

  // ---- l'adaptateur vit maintenant dans pruefassistent.js : le contrôle de
  //      clôture lit EXACTEMENT la même chose que ce panneau. ----
  const zeilen = useMemo(
    () => lohnZeilenAus({ res, vorschuesse, kraftstoff, statusMap, sd, azkStand }),
    [res, vorschuesse, kraftstoff, statusMap, sd, azkStand]);

  // 3ᵉ argument : la date du jour. C'est le composant qui connaît le
  // calendrier — la logique pure ne lit pas l'horloge. Sans elle, le panneau
  // annonçait « abschlussbereit » sur un mois contenant des Schichten à venir.
  const anomalien = useMemo(() => [...lohnAnomalien(zeilen, null, heuteIso()),
    ...(Array.isArray(kraftstoffVerbrauch) ? kraftstoffVerbrauch : [])], [zeilen, kraftstoffVerbrauch]);
  const sim = useMemo(() => lohnSimulation({ zeilen, anomalien, vormonatBrutto, auszahlungBisher }),
    [zeilen, anomalien, vormonatBrutto, auszahlungBisher]);
  const vergleich = vormonatVergleich({ monat, heute: heuteIso(), veraenderung: sim.veraenderung, veraenderungProzent: sim.veraenderungProzent });
  const jeMa = useMemo(() => {
    const m = new Map();
    for (const a of anomalien) {   // zwei Personen mit demselben Namen : zwei Karten
      const k = a.maId && anomalien.some((x) => x.name === a.name && x.maId && x.maId !== a.maId) ? `${a.name}#${a.maId}` : a.name;
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(a);
    }
    return [...m.entries()];
  }, [anomalien]);

  // ============================================================
  //  05.09.2026 · S08 — LA VACATION A ZERO EURO BLOQUAIT LA CLOTURE
  //  SANS JAMAIS PARAITRE DANS LE PRUFASSISTENT.
  //
  //  MESURE (S08, tableau d'impact, ligne « Prüfassistent ») : le mois de
  //  Piotr Kowal porte 54,00 h et 0,00 EUR — aucun Stundensatz n'est
  //  enregistre. `lohnBlocker` COMPTE deja ce cas (`res.rows[].ohneSatz`) et
  //  `LohnBereich` le donne au controle de cloture ; mais CE panneau, celui
  //  qu'on ouvre precisement pour savoir si le mois est payable, ne lisait
  //  QUE `lohnAnomalien` — et aucune des dix regles ne parle du taux
  //  manquant. Resultat a l'ecran : « ✓ abschlussbereit » et « Keine
  //  Auffälligkeiten — der Monat kann abgeschlossen werden. » au-dessus d'un
  //  homme paye zero. C'est mot pour mot la signature d'echec du scenario :
  //  « le mois se declare bereit alors que le blocage etait encore la ».
  //
  //  ON NE FABRIQUE PAS UNE ONZIEME REGLE. `lohnBlocker` est deja l'autorite
  //  du « ce qui empeche de fermer » (schwere anomalien + ohneSatz), et
  //  `abschlussPruefung` lit SA somme. Le panneau lit donc LA MEME, au lieu
  //  d'un second comptage qui divergerait au premier correctif.
  //
  //  LA TUILE RESTE VISIBLE A ZERO. Le scenario veut lire « 1 » puis « 0 » :
  //  une tuile qui disparait quand tout va bien ne se lit pas — on ne peut
  //  pas mesurer la disparition d'un chiffre.
  // ============================================================
  const blocker = useMemo(() => lohnBlocker(res, anomalien), [res, anomalien]);
  const nullEuro = useMemo(() => ((!satzWeg && res && res.rows) || [])   /* Z4 24.12 : Sätze nicht gelesen → keine « Null-Euro-Schicht » je Person */
    .filter((r) => +r.ohneSatz > 0)
    .map((r) => ({ name: clean(r.name), maId: r.maId || "", n: +r.ohneSatz })), [res, satzWeg]);
  // 07.10.2026 · §7.5 — les causes groupées, la phrase de tête, la mémoire.
  // Tout vient de la logique pure ; l'écran ne compte rien lui-même.
  const punkte = useMemo(() => pruefPunkte(anomalien, satzWeg ? null : res), [anomalien, res, satzWeg]);
  useLohnPruefMelden(luecke || satzWeg ? null : punkte, monat);   // Z4 24.12 : aus nicht gelesenen Daten geht kein Befund an den Zwilling
  const gruppen = useMemo(() => pruefGruppen(punkte, "ursache"), [punkte]);
  const kopf = useMemo(() => beifahrerKopf(punkte, abschluss), [punkte, abschluss]);
  // A6 (23.12) : ce qui retient le mois, TOUT ce que la clôture compte. « Keine Auffälligkeiten » au-dessus de « 24 offen » était faux.
  const offenPunkte = useMemo(() => abschlussOffen({ kopf, pruefung }).punkte, [kopf, pruefung]), offen = useMemo(() => (offenIm ? offenIm(monat) : null), [offenIm, monat]); useLohnStandMelden(monat, blocker.gesamt, kopf.geschlossen, pruefung ? offenPunkte.length : null);
  const gedaechtnis = useMemo(() => {
    if (!Array.isArray(vormonate) || satzWeg) return pruefGedaechtnis(null);
    // Les mois passés se lisent par la MÊME porte que le mois courant
    // (`lohnZeilenAus` puis `lohnAnomalien`). Leurs Vorschüsse et leurs
    // retenues carburant ne sont pas relus : l'écran le dit (`ohneAbzuege`).
    const vergangen = vormonate.filter((v) => v && v.res).map((v) => ({
      monat: v.monat,
      res: v.res, anomalien: lohnAnomalien(lohnZeilenAus({ res: v.res, vorschuesse: [], kraftstoff: [], statusMap, sd }), null, heuteIso()),
    })).map((v) => ({ monat: v.monat, anomalien: pruefPunkte(v.anomalien, v.res) }));
    return pruefGedaechtnis([{ monat, anomalien: punkte }, ...vergangen]);   // `punkte` : le taux manquant revient aussi, il n'est pas une anomalie
  }, [vormonate, monat, punkte, statusMap, sd, satzWeg]);
  // S6 (V5 §7.5.4 à §7.5.6) : le champ de question et la mémoire des chantiers lisent les mêmes lignes et les mêmes points que ce panneau.
  const welt = useMemo(() => {
    if (!smart) return null;
    const vergangen = vergangeneMonate({ vormonate, statusMap, sd, heute, offenIm });
    return { zeilen, punkte, kopf, res, monat, sd, heute, offen, pruefung, gedaechtnis, belege, gruende, vergangen, orte: gedaechtnisOrte([{ monat, zeilen, res, offen }, ...vergangen]) };
  }, [smart, vormonate, statusMap, sd, heute, offenIm, offen, pruefung, gedaechtnis, belege, gruende, zeilen, punkte, kopf, res, monat]);
  const nichtVoll = !luecke && nichtAllesGeladen(QUELLE.lohn) && blocker.gesamt === 0;   /* MA-3 23.12 : aus nicht gelesenen Daten folgt kein « abschlussbereit » */ const bereit = blocker.gesamt === 0;

  return (
    // 05.09.2026 — `lohn-pruef` n'est qu'un ANCRAGE de territoire (`sec` reste
    // en place) : il porte les 44 px au pouce sur les lignes cliquables du
    // panneau et le repli des tuiles de chiffres à 360 px.
    <section data-anker="lohn-pruefassistent" className="sec lohn-pruef">
      <div className="sec-h"><span className="sec-n">{secIkone("🔎")}</span>
        <span className="sec-t">{tt("PRÜFASSISTENT")} {monat ? `· ${monthLabel(monat) || monat}` : ""}</span>
        <span className="grow" />
        <span className={"kf-chip " + (kopf.geschlossen ? "blau" : nichtVoll ? "grau" : !bereit ? "rot" : offenPunkte.length ? "orange" : "gruen")}>
          {kopf.geschlossen ? "🔒 " + tt("geschlossen") : luecke ? satzOhneRecht() ? tt("nur Lohnbüro") : "⚠ " + tt("nicht geladen") : nichtVoll ? tt("nicht gelesen") : bereit ? offenPunkte.length ? `⚠ ${offenPunkte.length} ${offenPunkte.length === 1 ? tt("Punkt offen") : tt("Punkte offen")}` : "✓ " + tt("abschlussbereit")
            : `⚠ ${blocker.gesamt} ${blocker.gesamt === 1 ? tt("schwerer Punkt offen") : tt("schwere Punkte offen")}`}</span>
      </div>
      <div className="sec-b">
        {/* §7.5.5 — JOSAN PARLE LE PREMIER. La phrase nomme les causes qui
            bloquent, chacune avec son compte dans une pastille ; elle se
            raccourcit à mesure et devient « Keine Auffälligkeiten ». Elle
            porte le signe de la couche : c'est l'Assistent qui parle. La
            clôture reste le clic de la Lohn. */}
        <div className="pa-kopf" data-anker="lohn-pruef-beifahrer">
          <span className="pa-marke"><JosanMarke /><b>{tt("Assistent")}</b></span>
          {kopf.geschlossen ? <span className="pa-satz" data-anker="lohn-pruef-beifahrer-geschlossen">{tt("Monat geschlossen")}{kopf.geschlossen.am ? ` ${tt("am")} ${kopf.geschlossen.am}` : ""}{kopf.geschlossen.von ? ` ${tt("von")} ${kopf.geschlossen.von}` : ""}{kopf.geschlossen.erzwungen ? ` (${tt("erzwungen")})` : ""}.{kopf.punkte.length > 0 && <>{" "}{tt("Beim Abschluss offen (nur zur Info):")}{kopf.punkte.map((p) => (<span key={p.typ} className="pa-punkt"><span className="kf-chip grau">{p.anzahl}</span> {tt(p.satz)}</span>))}</>}{luecke && <span role="alert" data-testid="lohn-pruef-luecke">{" "}{tt(luecke.text)}</span>}</span>
            : luecke ? <span className="pa-satz" role="alert" data-testid="lohn-pruef-luecke">{tt(luecke.text)}</span> : kopf.abschliessbar && !offenPunkte.length
            ? <span className="pa-satz" data-anker="lohn-pruef-beifahrer-frei">{tt(leerSatz("Keine Auffälligkeiten — der Monat kann abgeschlossen werden.", QUELLE.lohn))}</span>
            : <span className="pa-satz" data-anker="lohn-pruef-beifahrer-offen">
              <span className="pa-frage">{tt("Der Monat ist ohne diese Punkte nicht abschließbar — nur erzwungen („Trotzdem schließen“):")}</span>{/* 04.11.2026 · AUD-D16-G5-002 : le bouton s'appelle « Trotzdem schließen » — le texte le dit · 24.12 (Chef) : une ligne par point, le nombre devant */}
              <span className="pa-punkte">{offenPunkte.map((p) => (
                <span key={p.typ} className="pa-punkt">
                  <span className="kf-chip rot">{p.anzahl}</span> {tt(p.satz)}
                </span>))}</span>
            </span>}
        </div>
        {smart ? <><PruefVorschau monat={monat} heute={heute} punkte={punkte} pruefung={pruefung} offen={offen} abschluss={abschluss} /><PruefFrage welt={welt} onZiel={onZiel} darf={darf} nachweise={nachweise} /></> : null}
        {sperre && sperre.art === "frage" && <div className="hint orange" role="alert" data-testid="lohn-pruef-frueher">⚠ {tt(sperre.text)}</div>}

        {/* La simulation AVANT clôture : la masse, ce qui reste ouvert, et
            l'écart au mois précédent. Trois chiffres, pas un tableau. */}
        <div className="kf-zahlen" style={{ marginTop: 10 }}>
          <div className="kf-zahl"><b className="tnum">{zahlOderStrich(euroDe(sim.brutto), QUELLE.lohn)}</b>
            <span>{tt("Brutto gesamt")}</span></div>
          <div className="kf-zahl" data-anker="lohn-pa-stunden"><b className="tnum">{zahlOderStrich(zahlDe(sim.stunden) + " h", QUELLE.lohn)}</b>
            <span>{tt("Stunden")}</span>{sim.abwesenheitStunden > 0 && <small className="tnum">+ {zahlDe(sim.abwesenheitStunden)} h {tt("bezahlte Abwesenheit")}</small>}</div>
          {/* S08 — la tuile reste a l'ecran meme a 0 : c'est le passage de 1 a
              0 qui se mesure, et un chiffre qui s'efface ne se lit pas. */}
          <div className="kf-zahl"><b className={"tnum " + (blocker.ohneSatz > 0 && !satzWeg ? "red" : "")}>
            {satzWeg ? "–" : <>{zahlOderStrich(blocker.ohneSatz, QUELLE.lohn)}</>}</b>
            <span>{tt("Null-Euro-Schicht")}</span></div>
          {/* n°72 — Proprietaire : « on doit voir le montant général ET le montant
              avec les Abzüge ». Les deux retenues se coupent au même endroit
              (onglet Abzüge) : elles se montrent donc ensemble, chacune
              nommée, et le total après retenues paraît dès qu'il en existe
              UNE — pas seulement un Vorschuss. */}
          {sim.vorschuesse > 0 &&
            <div className="kf-zahl"><b className="tnum red">−{euroDe(sim.vorschuesse)}</b>
              <span>{tt("Vorschüsse offen")}</span></div>}
          {sim.kraftstoff > 0 &&
            <div className="kf-zahl"><b className="tnum red">−{euroDe(sim.kraftstoff)}</b>
              <span>{tt("Kraftstoff-Abzüge offen")}</span></div>}
          {sim.abzuege > 0 &&
            <div className="kf-zahl"><b className="tnum">{zahlOderStrich(euroDe(sim.auszahlung), QUELLE.lohn)}</b>
              <span>{tt("voraussichtliche Auszahlung")}</span></div>}
          {/* HOTFIX 11.11 ① : mois en cours → pas de chiffre (11 jours contre un mois complet) ; couleur neutre, l'écart ne juge pas */}
          {vergleich && (vergleich.laeuft
            ? <div className="kf-zahl" data-anker="lohn-pa-vormonat"><b className="tnum">—</b>
              <span>{tt("gegenüber Vormonat")}: {tt("Monat läuft — Vergleich am Monatsende")}</span></div>
            : <div className="kf-zahl" data-anker="lohn-pa-vormonat"><b className="tnum">
                {vergleich.wert > 0 ? "+" : ""}{euroDe(vergleich.wert)}</b>
              <span>{tt("gegenüber Vormonat")}{vergleich.prozent != null ? ` (${zahlDe(vergleich.prozent)} %)` : ""}</span></div>)}
          {sim.ausfallStunden > 0 &&
            <div className="kf-zahl"><b className="tnum amber">{zahlDe(sim.ausfallStunden)} h</b>
              <span>{tt("Ausfallschichten")}</span></div>}
        </div>{konstatMonat}{((konstatOffen > 0 && !konstatMonat) || (bstStand && ((bstStand.unbestaetigt > 0 && !konstatMonat) || bstStand.abweichung > 0))) && <div className="hint orange" style={{ marginTop: 8 }}>{/* Foto 3 : les deux sous-avis de la Kachel « Stunden » la faisaient éclater (et, flex oblige, toute la rangée avec elle). Ils se lisent maintenant SOUS la rangée, une ligne chacun, dans l'avis orange existant. */}{konstatOffen > 0 && !konstatMonat && <div data-anker="lohn-pa-konstat-offen">{konstatOffen} {tt("Schichten ohne Durchführungs-Konstat — nicht bezahlt bis geklärt")}</div>}{bstStand && bstStand.unbestaetigt > 0 && !konstatMonat && <div data-anker="lohn-pa-unbestaetigt">{bstStand.unbestaetigt} {tt("Schichten nicht bestätigt — nicht bezahlt")}{bstStand.fremd > 0 ? ` · ${bstStand.fremd} ${tt("Bestätigungen unter Namen, die im Plan fehlen")}` : ""}</div>}{bstStand && bstStand.abweichung > 0 && <div data-anker="lohn-pa-zwei-richter">{bstStand.abweichung} {tt("Schichten im Plan bestätigt, im Lohn nicht gezählt — zwei Prüfungen urteilen verschieden")}</div>}</div>}{smart ? <PruefOffen offen={offen} sd={sd} darf={darf} /> : null}

        {(anomalien.length > 0 || nullEuro.length > 0) &&
          <div className="pa-tabs no-print" role="tablist" data-anker="lohn-pruef-gruppierung">
            {[["ursache", "Nach Ursache"], ["person", "Nach Person"]].map(([k, w]) => (
              <button key={k} type="button" role="tab" aria-selected={nach === k ? "true" : "false"}
                className={"chip-pick" + (nach === k ? " on" : "")} data-anker={"lohn-pruef-nach-" + k}
                onClick={() => setNach(k)}>{tt(w)}</button>))}
          </div>}

        {(anomalien.length > 0 || nullEuro.length > 0) && nach === "ursache" &&
          <div className="kf-liste" style={{ marginTop: 10 }} data-anker="lohn-pruef-ursachen">
            {gruppen.map((g) => {
              const inhalt = <>
                <span className={"kf-chip " + (g.blockiert ? "rot" : "orange")}
                  style={g.blockiert ? undefined : { color: AMBER_LESBAR }}>{g.anzahl}</span>
                <span>{tt(g.satz)}</span>
              </>;
              return (
                <div key={g.key} className={"kf-item " + (g.blockiert ? "rot" : "orange")}
                  data-anker="lohn-pruef-ursache" data-ursache={g.key}>
                  <div className="kf-item-h">
                    {g.ziel && hin(g.ziel)
                      ? <button type="button" className="kf-item-z kf-item-z-klick" title={tt("Zur Stelle springen")}
                        onClick={() => onZiel(g.ziel)}>{inhalt}<span className="grow" />
                        <span className="kf-spring no-print" aria-hidden="true">›</span></button>
                      : <div className="kf-item-z">{inhalt}</div>}
                  </div>
                  <div className="pa-wer">
                    <span className="pa-label">{tt("Zuständig")}:</span>
                    {g.verantwortlich.map((r) => <span key={r} className="kf-chip grau">{tt(verantwortlichWort(r))}</span>)}
                  </div>
                  <div className="fns">{g.personen.join(", ")}</div>{smart ? <PruefGeste gruppe={g} zeilen={zeilen} monat={monat} profil={profil} relais={relais} darf={darf} onZiel={onZiel} /> : null}
                </div>);
            })}
          </div>}

        {satzWeg && blocker.ohneSatz > 0 && <div className="hint" data-testid="lohn-pruef-satz-ungelesen">{tt(satzSatz())}</div>}{(luecke || (satzWeg && blocker.ohneSatz > 0)) && !punkte.length ? null : !anomalien.length && !nullEuro.length
          ? <div className="okrow" style={{ marginTop: 10 }}>{nichtVoll ? "" : "✓"}
            <span>{tt(leerSatz(offenPunkte.length ? "Keine Auffälligkeiten im Lohn." : "Keine Auffälligkeiten — der Monat kann abgeschlossen werden.", QUELLE.lohn))}</span></div>
          : nach !== "person" ? null : <div className="kf-liste" style={{ marginTop: 10 }}>
            {/* S08 — le taux manquant EN PREMIER : c'est le seul point qui
                rende un euro FAUX, pas seulement douteux. Il mene la ou il se
                repare (les Stundenlöhne), comme les regles ⑨ et ⑩. */}
            {nullEuro.map((z) => {
              const inhalt = <>
                <span className="kf-chip rot">{tt("prüfen")}</span>
                <span>{z.n} {tt("Schicht(en)")} — {tt("Kein Stundensatz hinterlegt")}</span>
              </>;
              return (
                <div key={"nulleuro:" + z.name + "#" + z.maId} className="kf-item rot">
                  <div className="kf-item-h">
                    <b className="kf-item-t">{z.name}</b>
                    <span className="grow" />
                    <span className="kf-chip rot">{tt("Null-Euro-Schicht")}: {z.n}</span>
                  </div>
                  {/* 05.09.2026 · S08 (KONF2) — LE NOM PART AVEC LA PORTE.
                      La destination menait a l'ecran des Stundenlöhne et y
                      abandonnait le Lohnbuero devant 66 lignes : le nom etait
                      la (`z.name`) et ne montait pas. Meme forme que les
                      regles ⑨/⑩, qui portent deja `lohnSeg` ET `name`. */}
                  {hin({ view: "loehne" })
                    ? <button type="button" className="kf-item-z kf-item-z-klick"
                      title={tt("Zur Stelle springen")}
                      onClick={() => onZiel({ view: "loehne", name: z.name })}>
                      {inhalt}
                      <span className="grow" />
                      <span className="kf-spring no-print" aria-hidden="true">›</span>
                    </button>
                    : <div className="kf-item-z">{inhalt}</div>}
                </div>);
            })}
            {jeMa.map(([name, liste]) => (
              <div key={name} className={"kf-item " + (liste.some((a) => a.schwere === "hoch") ? "rot" : "orange")}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{liste[0].name}</b>
                  <span className="grow" />
                  <span className="kf-chip grau">{liste.length} {tt("Punkt(e)")}</span>
                  <button className="linkbtn no-print"
                    onClick={() => setErklaertFuer(erklaertFuer === name ? null : name)}>
                    {erklaertFuer === name ? tt("weniger") : tt("Wie kommt der Betrag zustande?")}</button>
                </div>
                {/* 11.08 — « les cas qui remontent dans le Prüfassistent
                    doivent pouvoir être cliquables afin d'arriver à l'endroit
                    où le problème se trouve. » La ligne devient un bouton
                    quand la règle a nommé une destination ; sinon elle reste
                    du texte, sans faux affordance. La destination vient de la
                    RÈGLE (`a.ziel`) — l'écran ne devine jamais où aller. */}
                {liste.map((a, i) => {
                  const inhalt = <>
                    <span className={"kf-chip " + (SCHWERE_FARBE[a.schwere] || "grau")}
                      style={SCHWERE_FARBE[a.schwere] === "orange" ? { color: AMBER_LESBAR } : undefined}>
                      {tt(a.schwere === "hoch" ? "prüfen" : "ansehen")}</span>
                    <span>{tt(a.text)}</span>
                  </>;
                  if (!a.ziel || !hin(a.ziel)) return <div key={i} className="kf-item-z">{inhalt}</div>;
                  return (
                    <button key={i} type="button" className="kf-item-z kf-item-z-klick"
                      title={tt("Zur Stelle springen")}
                      onClick={() => onZiel(a.ziel)}>
                      {inhalt}
                      <span className="grow" />
                      <span className="kf-spring no-print" aria-hidden="true">›</span>
                    </button>
                  );
                })}
                {erklaertFuer === name && (() => {
                  const z = zeilen.find((x) => liste[0].maId && x.maId === liste[0].maId) || zeilen.find((x) => gleicherName(x.name, liste[0].name)) || {};
                  const stundensatz = z.stunden > 0 ? Math.round((z.brutto / z.stunden) * 100) / 100 : 0;
                  const e = lohnErklaerung({ grundlohn: stundensatz, stunden: z.stunden });
                  return (
                    <div className="kf-item-g">
                      {/* §8.2 « chaque montant doit être traçable » — le calcul
                          en clair, ligne par ligne. Le taux affiché est le taux
                          MOYEN du mois : il tient compte des majorations déjà
                          incluses, et on le dit plutôt que de laisser croire à
                          un Grundlohn. */}
                      <div className="fns">{tt("Durchschnittlicher Stundensatz des Monats (Zuschläge enthalten)")}</div>
                      {e.zeilen.map((l, k) => (
                        <div key={k} className="kf-item-z"><span>{tt(l.label)}</span>
                          <span className="grow" /><b>{l.wert}</b></div>))}
                      <div className="kf-item-z"><b>{tt("Summe")}</b>
                        <span className="grow" /><b>{euro(z.brutto)}</b></div>
                    </div>
                  );
                })()}
              </div>))}
          </div>}

        {/* §7.5.6 — LA MÉMOIRE : ce qui revient chez une même personne sur
            les trois derniers mois, compté et non deviné. Sans mois passés
            lus, la section le dit. Les Vorschüsse et retenues carburant des
            mois passés ne sont pas relus, et la note le dit aussi. */}
        <div className="pa-gedaechtnis" data-anker="lohn-pruef-gedaechtnis" style={{ marginTop: 12 }}>
          <div className="lbl">{tt("Kommt wieder")} <span className="pa-erfahrung">· {tt("Erfahrung")}</span></div>
          {!gedaechtnis.gemessen
            ? <div className="fns" data-anker="lohn-pruef-gedaechtnis-stumm">{tt(satzOhneRecht() ? "nur Lohnbüro" : Array.isArray(vormonate) ? "nicht gelesen" : "wird gelesen")}</div>
            : gedaechtnis.wiederholt.length
              ? <div className="kf-liste">
                {/* 24.12 (Chef) : dieselbe Ursache bei mehreren Personen ist eine Zeile ; die Namen stehen einen Klick darunter. */}
                {wiederholtNachUrsache(gedaechtnis.wiederholt).map(({ satz, monate, wer }) => {
                  const wann = monate.map(monthLabel).join(", ");
                  return wer.length > 2
                    ? <details key={satz + wann} className="kf-item pa-gruppe" data-anker="lohn-pruef-wiederholt">
                      <summary><b className="kf-item-t">{wer.length} {tt("Personen")}: {tt(satz)}</b> <span className="fns">{wann}</span></summary>
                      <ul>{wer.map((w) => <li key={w.name + (w.maId || "")}>{w.name}</li>)}</ul>
                    </details>
                    : wer.map((w) => (
                      <div key={w.name + w.typ + (w.maId || "")} className="kf-item" data-anker="lohn-pruef-wiederholt">
                        <div className="kf-item-h"><b className="kf-item-t">{w.name}</b><span className="grow" />
                          <span className="kf-chip grau">{w.monate.length} / {gedaechtnis.monateGelesen}</span></div>
                        <div className="fns">{tt(w.satz)} · {wann}</div>
                      </div>));
                })}
              </div>
              : <div className="fns">{tt(oderLuecke("Nichts wiederholt sich in den gelesenen Monaten.", QUELLE.lohn))}</div>}
          {smart && welt ? <PruefOrte orte={welt.orte} /> : null}
          {gedaechtnis.gemessen
            ? <div className="fns">{tt("Vorschüsse und Kraftstoff-Abzüge der Vormonate werden hier nicht nachgelesen.")}</div>
            : null}
        </div>

        {/* §8.2 MIXTE — Büro et Baustelle comptés séparément, puis
            consolidés. Ne s'affiche que pour ceux qui font les deux.
            LE PARTAGE VIENT DE `gemischteStunden`, pas d'un second calcul
            écrit ici : cet écran recomptait les heures à la main pendant
            que la fonction du §8.2 les comptait ailleurs. Deux calculs pour
            un même chiffre finissent toujours par ne plus dire pareil. */}
        {(() => {
          const geteilt = zeilen
            .map((z) => ({ z, g: gemischteStunden(z) }))
            .filter((x) => x.g.gemischt);
          if (!geteilt.length) return null;
          return (
            <div style={{ marginTop: 12 }}>
              <div className="lbl">{tt("Gemischte Monate — Büro und Baustelle getrennt gerechnet")}</div>
              <div className="kf-liste">
                {geteilt.map(({ z, g }) => (
                  <div key={z.name} className="kf-item">
                    <div className="kf-item-h"><b className="kf-item-t">{clean(z.name)}</b>
                      <span className="grow" />
                      <span className="kf-chip blau">{g.baustelle.stunden} h {tt("Baustelle")}</span>
                      <span className="kf-chip grau">{g.buero.stunden} h {tt("Büro")}</span>
                    </div>
                    <div className="fns">{tt("getrennt gerechnet — der Gesamtbetrag addiert die beiden Rechnungen, er mittelt keinen Satz")}</div>
                  </div>))}
              </div>
            </div>
          );
        })()}
        {azkVergleichSatz(azkStand) && <div className="fns" data-testid="lohn-pruef-azk-stand">{tt(azkVergleichSatz(azkStand))}</div>}
        <div className="fns pa-fuss">{tt("Nur die Auffälligkeiten — was stimmt, steht hier nicht. Nichts wird automatisch geändert: jede Zeile nennt den Mitarbeiter und was zu prüfen ist.")}</div>
      </div>
    </section>
  );
}
