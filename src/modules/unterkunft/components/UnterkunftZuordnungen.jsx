// ============================================================
//  VUE ③ — BAUSTELLEN (Konzept 07.08 §9.3) : le besoin et la couverture.
//  · par Baustelle : planifiés · besoin probable (naehe × règle réglable)
//    · capacité couverte · NON COUVERT (§6)
//  · les Zuordnungen : quelle Baustelle occupe combien de places, où,
//    quand — geplant ET tatsaechlich réglables, clôture bornée (§5B)
//  Dépasser la capacité ALERTE, ne bloque pas (règle 15) — le repository
//  s'en charge.
// ============================================================
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import { useMemo, useRef, useState } from "react"; import { useWochenFilter } from "../../kraftstoff/kopfWoche1225.js"; import KopfWocheZeile from "../../kraftstoff/components/KopfWocheZeile.jsx"; import { spanneInWoche } from "../wocheOben1225.js"; import { secIkone, zeichen } from "../../gemeinsam/SecIkone.jsx"; import { useUkFehlt } from "../ungelesen.js"; import { useUrteilMoeglich } from "../../../lib/quellenGelesen1223.js"; import { LUECKE_TEXT } from "../../../lib/planUngelesen.js"; import { rufFuerInhalt } from "../schirmRegeln.js"; import { datumDe } from "../logic.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { unterkunftZuordnungRepository } from "../repository.js";
// n°124 : la boîte de la maison remplace la fenêtre système —
// invisible en WebView native, et validée d'un geste distrait.
import { frage } from "../../../lib/frage.js";
import { baustellenAdresse } from "../../../lib/baustellen-adresse.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { heuteIso as heute } from "../../../lib/dates.js";
import { bedarfJeBaustelle, kapazitaetsBilanz,
  zuordnungLage, zuordnungenJeUnterkunft, zuordnungBezeichnung } from "../logic.js";
// 04.09.2026, ronde ABC — la matrice d'écriture : rouvrir une Zuordnung
// ramène une part de loyer sur un chantier. Le bouton s'efface pour qui n'a
// pas le droit d'écrire dans le domaine `unterkunft` — il ne se grise pas.
import { darfSchreiben } from "../../../lib/roles.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { UNTERKUNFT_ZUORDNUNG_KEY } from "../repository.js";   // T28 (12.11) : la panne n'est pas « rien »

const FORM_LEER = { unterkunftId: "", baustelle: "", von: "", bis: "", geplant: "", tatsaechlich: "" };

export default function UnterkunftZuordnungen({ kopf = null, planWoche = null, unterkuenfte = [], zuordnungen = [],
  baustellen = [], baustellenAdr = {}, planEintraege = {}, regeln = {}, toast, akteur = "Verwaltung",
  drole = "verwaltung", schreibRechte = null, weeks = null }) {
  const wf = useWochenFilter(kopf), ab = wf.an ? kopf.montag : "", inW = (z) => spanneInWoche(wf, z), offeneZ = zuordnungen.filter((z) => z && !z.beendet); const urteil = useUrteilMoeglich(weeks, null), planFehlt = !urteil.plan || !urteil.conf;   // S2 24.12 : ohne gelesenen Plan ist « keine Baustelle » erfunden
  const [form, setForm] = useState({ ...FORM_LEER, von: heute() });
  const darfIchSchreiben = darfSchreiben("unterkunft", drole, schreibRechte);
  // 04.09.2026, ronde ABC (liste A n°7) — LA VUE « BEENDETE ». `beenden`
  // posait `beendet:true` et la Zuordnung sortait de TOUTES les listes de cet
  // écran : plus personne ne la voyait, donc plus personne ne pouvait dire
  // qu'un ⏹ était tombé sur la mauvaise carte — pendant que la part du loyer
  // qu'elle portait retombait sur le compte général.
  const fehlt = useUkFehlt(), belegungFehlt = fehlt("haus", "zuordnung");   // nicht gelesen steht als « – » da, nie als 0
  const beendete = useMemo(
    () => zuordnungen.filter((z) => z && z.beendet)
      .sort((a, b) => String(b.bis || "").localeCompare(String(a.bis || ""))),
    [zuordnungen]);

  // §6 — le besoin par Baustelle active : qui vient de loin, qui est couvert.
  const bedarf = useMemo(() => baustellen.map((b) => bedarfJeBaustelle({
    baustelle: b, von: ab || heute(), bis: "",
    eintraege: ((ab && planWoche) || planEintraege)[b] || [],
    baustellenAdr: baustellenAdresse(baustellenAdr, b),   // n°175 — jamais le nom
    zuordnungen, unterkuenfte, regeln,
  })).map((r) => {   // A4 23.12 : les personnes déjà logées ici comptent « gedeckt » et ne sont plus « Adressen prüfen »
    if (!r.mitBett.length) return r;
    const gedeckt = Math.max(r.gedeckt, r.mitBett.length), ohne = (l) => l.filter((p) => !r.mitBett.includes(p));
    return { ...r, gedeckt, pruefen: ohne(r.pruefen), fehlt: Math.max(0, r.mitBedarf.length - Math.max(r.gedeckt, r.mitBedarf.length - ohne(r.mitBedarf).length)) };
  }).filter((r) => r.geplant > 0 || r.gedeckt > 0), [baustellen, planEintraege, baustellenAdr, zuordnungen, unterkuenfte, regeln, ab, planWoche]);

  /** 25.10.2026 · GATE SWEEP ⓿ — LA CLEF DE L'ACTE, FRAPPÉE PAR L'ÉCRAN.
   *  La garde du groupe ① vit dans la porte (`repository.js:1428` pour le bail,
   *  `:1216` pour l'affectation) et ne s'exécute QUE si l'appelant lui donne sa
   *  clef : sans elle, deux appels en vol écrivent deux enregistrements, et la
   *  règle 13 (« un contrat ne se supprime pas ») interdit d'effacer le double.
   *  Elle n'était frappée nulle part ici — mesuré par le rejeu du banc, cellules
   *  DOUBLE CLICK et IDEMPOTENCE, avec `"clientRequestId":null` dans la pièce
   *  écrite. Même idiome que `FuhrparkBereich.jsx:1073` : une clef par acte EN
   *  ATTENTE, reposée à null quand l'acte a réussi — deux actes délibérés
   *  gardent donc deux clefs (clause ⑬ de `gs1-rejeu-garde`). */
  const neuRufRef = useRef(null);
  // MOD-1111 : la clef est liée au CONTENU (schirmRegeln.js#rufFuerInhalt) — « geplant 3 » corrigé après un échec n'est plus avalé par « 2 ».
  const neuRuf = () => rufFuerInhalt(neuRufRef, "ukz-neu-", form); const [neuZeichnen, setNeuZeichnen] = useState(0);

  const anlegen = async () => {
    try {
      await unterkunftZuordnungRepository.anlegen({ ...form, clientRequestId: neuRuf() }, akteur);
      neuRufRef.current = null;
      setForm({ ...FORM_LEER, von: heute() });
      toast && toast(tt("Zuordnung angelegt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  // ============================================================
  //  BUGS-947 · S197-4 — UN CHAMP VIDÉ N'EST PAS UN ZÉRO.
  //
  //  `+wert || 0` : l'homme efface « 12 » pour retaper, sort du champ par
  //  mégarde (un clic ailleurs, une tabulation), et `+"" = 0` s'écrivait —
  //  « 0 geplant » sur cette Baustelle, donc un besoin éteint et une part de
  //  loyer qui ne se répartit plus, avec un toast « Zuordnung angepasst ✓ »
  //  pour le dire. Une absence et un zéro ne disent pas la même chose : le
  //  vide ne s'écrit plus, il se refuse et se dit. Le zéro VOULU, lui, passe
  //  comme avant.
  // ============================================================
  const zahlSetzen = async (z, feld, wert) => {
    const roh = String(wert == null ? "" : wert).trim();
    const n = roh === "" ? NaN : Number(roh);
    if (!Number.isFinite(n) || n < 0) {
      toast && toast(tt("Bitte eine Zahl eintragen — ein leeres Feld ändert nichts."), "err"); setNeuZeichnen((x) => x + 1);   // MOD-1111 : la cellule reprend la valeur gardée
      return;
    }
    try {
      await unterkunftZuordnungRepository.aendern(z.id, { [feld]: n }, akteur);
      toast && toast(tt("Zuordnung angepasst ✓"));
    } catch (e) { toast && toast(e.message, "err"); setNeuZeichnen((x) => x + 1); }
  };
  const beenden = async (z) => {
    // n°328, balayage de famille : une Zuordnung n'a pas de champ `name` non
    // plus — la boîte annonçait donc toujours un UUID. Elle nomme maintenant
    // la maison, le chantier et la période, comme la ligne du tableau.
    // ============================================================
    //  04.09.2026, règle (1) de Proprietaire · audit A2-19 — LA QUESTION NE
    //  DISAIT PAS CE QU'ELLE COÛTE, ET N'EXIGEAIT RIEN.
    //
    //  Son voisin `wiederOeffnen` (vingt lignes plus bas) sait dire l'effet
    //  financier AVANT le geste — « die Baustelle zahlt nichts mehr » — et
    //  réclame un motif obligatoire. Le ⏹ qui produit CET effet-là, lui,
    //  posait un `Grund (optional)` et aucun `details` : le chantier cessait
    //  de porter sa part de loyer sans qu'un mot l'annonce, et sans qu'on
    //  puisse ensuite dire pourquoi. Les deux portes sont alignées.
    //
    //  PAS de mot d'irréversibilité : la vue « Beendete Zuordnungen » et son
    //  ↺ « wieder öffnen » (même fichier) ramènent la ligne. On ne promet
    //  pas une perte définitive qui n'a pas lieu (leçon n°125).
    // ============================================================
    const a = await frage({ titel: tt("Zuordnung beenden?"),
      text: zuordnungBezeichnung(z, unterkuenfte.find((u) => u.id === z.unterkunftId)),
      details: tt("Eine beendete Zuordnung trägt keinen Anteil der Miete mehr — die Baustelle zahlt nichts mehr für dieses Haus, das Haus steht in der Statistik leer.") + "\n"
        + tt("Rückgängig: über « Beendete Zuordnungen » wieder öffnen."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Zuordnung beenden") });
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    const grund = String(a.text).trim();
    try {
      await unterkunftZuordnungRepository.beenden(z.id, heute(), akteur, grund || null);
      toast && toast(tt("Zuordnung beendet ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  /** 04.09.2026, ronde ABC — LE RETOUR. Motif Pflicht (règle du 04.09), et le
   *  message de la porte revient TEL QUEL : « Monat 2026-08 ist geschlossen …»
   *  nomme LE mois, une paraphrase le perdrait. */
  const wiederOeffnen = async (z) => {
    const a = await frage({ titel: tt("Zuordnung wieder öffnen — warum? (Pflicht)"),
      text: zuordnungBezeichnung(z, unterkuenfte.find((u) => u.id === z.unterkunftId)),
      details: tt("Eine beendete Zuordnung trägt keinen Anteil der Miete mehr — die Baustelle zahlt nichts, das Haus steht in der Statistik leer. Beim Wiederöffnen gilt wieder das Ende, das vor der Beendigung eingetragen war."),
      eingabe: { label: tt("Grund"), pflicht: true, mehrzeilig: true }, okLabel: tt("Wieder öffnen") });
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    try {
      await unterkunftZuordnungRepository.wiederOeffnen(z.id, String(a.text).trim(), akteur);
      toast && toast(tt("Zuordnung wieder geöffnet — die Baustelle trägt ihren Anteil wieder"));
    } catch (e) { toast && toast(tt((e && e.message) || "Wieder öffnen fehlgeschlagen"), "err"); }
  };

  return (
    <>
      {/* ---------- §6 : le besoin, chantier par chantier ---------- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🏗")}</span>
          <span className="sec-t">{tt("BEDARF JE BAUSTELLE")} ({planFehlt && !bedarf.length ? "–" : bedarf.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Wer weit von der Baustelle wohnt, braucht wahrscheinlich ein Bett — die Schwelle ist einstellbar (Regeln, Reiter Verträge). Das System zeigt, es entscheidet nicht: kein Mitarbeiter wird still ausgeschlossen, unklare Adressen stehen als Prüfen da.")}</div>
          {/* 05.09.2026, langue de design §7 : l'etat vide a une forme. */}
          {!bedarf.length && <LeerOderFehlerSchalter quelle={UNTERKUNFT_ZUORDNUNG_KEY}><div className="empty uk-empty">
            <span className="empty-ic" aria-hidden="true">🏗</span>
            {tt(planFehlt ? LUECKE_TEXT : "Keine aktive Baustelle mit geplanten Mitarbeitern.")}</div></LeerOderFehlerSchalter>}
          {/* 04.09.2026, ronde RESPONSIVE (loi L1/L3) — SEPT COLONNES DE
              LECTURE. Aucun champ, aucun bouton : sous 620 px `.tbl-karten`
              rend un chantier par carte, chaque nombre sur sa ligne avec son
              etiquette (`data-label`). Au bureau, le tableau est inchange. */}
          {bedarf.length > 0 &&
            <div className="table-scroll" style={{ marginTop: 8 }}>
              <table className={"tbl" + karten(bedarf.length, 3)}><thead><tr>
                <th>{tt("Baustelle")}</th><th className="r">{tt("geplant")}</th>
                <th className="r">{tt("Bedarf wahrscheinlich")}</th><th className="r">{tt("prüfen")}</th>
                <th className="r">{tt("gedeckt")}</th><th className="r">{tt("frei gesamt")}</th><th>{tt("Stand")}</th>
              </tr></thead><tbody>
                {bedarf.map((r) => (
                  <tr key={r.baustelle}>
                    <td className="b" data-label={tt("Baustelle")}>{r.baustelle}</td>
                    <td className="r tnum" data-label={tt("geplant")}>{r.geplant}</td>
                    <td className="r tnum" data-label={tt("Bedarf wahrscheinlich")} title={r.mitBedarf.map((p) => p.name).join(", ")}>{r.mitBedarf.length}</td>
                    <td className="r tnum" data-label={tt("prüfen")} title={r.pruefen.map((p) => p.name).join(", ")}>{r.pruefen.length}</td>
                    <td className="r tnum" data-label={tt("gedeckt")} title={r.mitBett.map((p) => p.name).join(", ")}>{belegungFehlt ? "–" : r.gedeckt}</td>
                    <td className="r tnum" data-label={tt("frei gesamt")}>{belegungFehlt ? "–" : r.freieKapazitaet}</td>
                    {/* n°104 : le manque avait sa pastille depuis toujours ;
                        l'EXCÉDENT n'en avait aucune. Un chantier raccourci
                        garde ses lits réservés — et les paie. */}
                    <td data-label={tt("Stand")}>{belegungFehlt ? <span className="wchip slate">{tt("nicht gelesen")}</span> : r.fehlt > 0
                      ? <span className="wchip red">{r.fehlt} {tt("nicht gedeckt")}</span>
                      : r.zuviel > 0
                        ? <span className="wchip amber" title={tt("Die Baustelle wurde verkürzt oder verkleinert — die Betten bleiben gebucht.")}>
                            {r.zuviel} {tt("zu viel gebucht")}</span>
                        : r.pruefen.length > 0
                          ? <span className="wchip amber">{tt("Adressen prüfen")}</span>
                          : <span className="wchip green">{tt("gedeckt")}</span>}</td>
                  </tr>))}
              </tbody></table>
            </div>}
        </div>
      </section>

      {/* ---------- §5B : les Zuordnungen ---------- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🔗")}</span>
          <span className="sec-t">{tt("ZUORDNUNGEN BAUSTELLE ↔ UNTERKUNFT")} ({fehlt("zuordnung") ? "–" : zuordnungen.filter((z) => !z.beendet).length})</span></div>
        <div className="sec-b">{belegungFehlt && <div className="hint">{tt("Gerade nicht gelesen: hier fehlen Häuser oder Zuordnungen.")}</div>}
          <KopfWocheZeile filter={wf} n={offeneZ.filter(inW).length} von={offeneZ.length} /><div className="lange-liste">{unterkuenfte.map((u) => {
            // ============================================================
            //  12.08 · DÉFAUT n°101 — LA RÉSERVATION QU'ON ENREGISTRE ET
            //  QU'ON NE REVOIT JAMAIS.
            //
            //  Ce filtre exigeait un chevauchement avec AUJOURD'HUI. Une
            //  Zuordnung créée pour le 17.08 disparaissait donc de la table à
            //  la seconde où on l'enregistrait — pendant que le compteur de
            //  section, lui, comptait TOUTES les non terminées :
            //
            //      « ZUORDNUNGEN BAUSTELLE ↔ UNTERKUNFT (2) »   ← deux
            //      table                                          ← une ligne
            //
            //  Elle était bien écrite, bien comptée, et introuvable : ni
            //  relisible, ni modifiable, ni clôturable. Or planifier un
            //  logement, c'est par nature écrire une date FUTURE — le module
            //  cachait exactement ce pour quoi il existe.
            //
            //  On les montre toutes, et on DIT laquelle ne compte pas encore.
            //  La pastille de capacité, elle, ne bouge pas : elle parle
            //  d'aujourd'hui, et c'est son droit — à condition de le dire.
            // ============================================================
            const eigene = zuordnungenJeUnterkunft(zuordnungen, u.id).filter(inW); if (wf.an && !eigene.length) return null;
            const lage = (z) => zuordnungLage(z, heute());
            const b = kapazitaetsBilanz(u, zuordnungen, heute());
            if (!eigene.length && !b.geplant) return null;
            return (
              <div key={u.id} className="uk-karte">
                <div className="uk-kopf">
                  <b className="uk-name">{zeichen("🏠")} {u.name}</b>
                  <span className={"wchip " + (b.ueberplant || b.ueberbelegt ? "red" : "green")}>
                    {b.geplant} {tt("geplant")} · {b.tatsaechlich} {tt("untergebracht")} · {b.frei}/{b.kapazitaet} {tt("frei")}</span>
                  {b.nichtGenutzt > 0 && <span className="wchip amber">{b.nichtGenutzt} {tt("reserviert, ungenutzt")}</span>}
                </div>
                <div className="table-scroll" style={{ marginTop: 8 }}>
                  {/* 05.09.2026, ronde PREMIUM (loi L2 de Proprietaire) — SIX
                      COLONNES DONT DEUX CHAMPS DE NOMBRE. Sous 620 px la
                      Zuordnung devient une carte nommee (`.tbl-karten`,
                      `data-label`) ; au bureau le tableau ne bouge pas. */}
                  <table className={"tbl" + karten(eigene.length)}><thead><tr>
                    <th>{tt("Baustelle")}</th><th>{tt("von")}</th><th>{tt("bis")}</th>
                    <th className="r">{tt("geplant")}</th><th className="r">{tt("tatsächlich")}</th><th className="no-print" />
                  </tr></thead><tbody>
                    {eigene.map((z) => (
                      <tr key={z.id} data-such-key={"zuordnung:" + z.id}>
                        <td className="b" data-label={tt("Baustelle")}>{z.baustelle}
                          {/* n°101 : pourquoi cette ligne ne pèse pas encore
                              sur la capacité — dit, au lieu d'être caché. */}
                          {lage(z) === "bevorstehend" && <span className="wchip blue" style={{ marginLeft: 6 }}>{tt("bevorstehend")}</span>}
                          {lage(z) === "abgelaufen" && <span className="wchip slate" style={{ marginLeft: 6 }}>{tt("abgelaufen")}</span>}</td>
                        <td className="tnum" data-label={tt("von")}>{datumDe(z.von)}</td><td className="tnum" data-label={tt("bis")}>{z.bis ? datumDe(z.bis) : tt("offen")}</td>
                        {/* 04.09.2026, règle (3) · audit des champs : la
                            largeur nommée de la maison (`w-menge`, 6 ch)
                            remplace le 64 px réinventé ici. `.r` garde
                            l'alignement à droite et les chiffres tabulaires. */}
                        {/* ============================================================
                              BUGS-947 · S197-3 — LA PORTE DU RÔLE TIENT AUSSI
                              SUR CETTE LIGNE.

                              Le ↺ « wieder öffnen » du tableau d'à côté est
                              derrière `darfIchSchreiben`, et c'est la règle de
                              la maison : ce qu'un rôle ne peut pas écrire, il
                              ne le voit pas proposer. Ici les deux nombres et
                              le ⏹ s'offraient à tous — un chef de chantier les
                              posait, le dépôt refusait, et il ne lisait qu'un
                              message d'erreur sur un geste qu'on venait de lui
                              tendre. Les nombres restent LISIBLES (c'est leur
                              colonne), ils ne sont plus modifiables ; le ⏹ s'en
                              va comme son frère.
                            ============================================================ */}
                        <td className="r" data-label={tt("geplant")}>{darfIchSchreiben
                          ? <input aria-label={tt("geplant")} className="inp cell r w-menge" type="number" min="0" key={`g:${z.geplant}:${neuZeichnen}`}
                            defaultValue={z.geplant}
                            onBlur={(e) => +e.target.value !== +z.geplant && zahlSetzen(z, "geplant", e.target.value)} />
                          : <span className="tnum">{z.geplant}</span>}</td>
                        <td className="r" data-label={tt("tatsächlich")}>{darfIchSchreiben
                          ? <input aria-label={tt("tatsächlich")} className="inp cell r w-menge" type="number" min="0" key={`t:${z.tatsaechlich}:${neuZeichnen}`}
                            defaultValue={z.tatsaechlich}
                            onBlur={(e) => +e.target.value !== +z.tatsaechlich && zahlSetzen(z, "tatsaechlich", e.target.value)} />
                          : <span className="tnum">{z.tatsaechlich}</span>}</td>
                        <td className="no-print uk-zplan-akt">{darfIchSchreiben && (
                          <button className="linkbtn" data-anker="unterkunft-zuordnung-beenden" data-id={z.id} onClick={() => beenden(z)}>⏹ {tt("beenden")}</button>)}</td>
                      </tr>))}
                  </tbody></table>
                </div>
              </div>);
          })}</div>

          {/* ---------- 04.09.2026, ronde ABC : LES BEENDETE ----------
              Une pièce close qu'aucun écran ne montre est une décision qu'on
              ne peut plus démentir. Elles sont listées, nommées, datées — et
              le retour est là pour qui a le droit d'écrire. */}
          {!!beendete.length && (
            <details className="uk-beendete">
              <summary data-testid="zuordnungen-beendete">
                ⏹ {tt("Beendete Zuordnungen")} ({beendete.length})</summary>
              <div className="hint" style={{ marginTop: 6 }}>{tt("Eine beendete Zuordnung trägt keinen Anteil der Miete mehr. Wurde sie versehentlich beendet, holt sie der Rückweg mit Grund zurück — auf einem abgeschlossenen Monat verweigert die Tür.")}</div>
              <div className="table-scroll" style={{ marginTop: 8 }}>
                {/* 05.09.2026, ronde PREMIUM : meme grammaire que les deux
                    tableaux au-dessus — une carte nommee sous 620 px. */}
                <table className={"tbl" + karten(beendete.length)}><thead><tr>
                  <th>{tt("Unterkunft")}</th><th>{tt("Baustelle")}</th><th>{tt("von")}</th>
                  <th>{tt("beendet zum")}</th><th className="r">{tt("geplant")}</th><th className="no-print" />
                </tr></thead><tbody>
                  {beendete.map((z) => {
                    const haus = unterkuenfte.find((u) => u.id === z.unterkunftId);
                    return (
                      <tr key={z.id} data-such-key={"zuordnung:" + z.id}>
                        <td className="b" data-label={tt("Unterkunft")}>{zeichen("🏠")} {(haus && haus.name) || "—"}</td>
                        <td data-label={tt("Baustelle")}>{z.baustelle}</td>
                        <td className="tnum" data-label={tt("von")}>{datumDe(z.von)}</td>
                        <td className="tnum" data-label={tt("beendet zum")}>{z.bis ? datumDe(z.bis) : "—"}</td>
                        <td className="r tnum" data-label={tt("geplant")}>{z.geplant}</td>
                        <td className="no-print uk-zplan-akt">
                          {darfIchSchreiben && (
                            <button className="linkbtn" data-anker="unterkunft-zuordnung-wieder-oeffnen" data-id={z.id} data-testid={"zuordnung-wieder-" + z.id}
                              title={tt("Die Zuordnung wurde irrtümlich beendet — der Anteil der Miete läuft weiter")}
                              onClick={() => wiederOeffnen(z)}>↺ {tt("wieder öffnen")}</button>)}
                          {z.wiederGeoeffnetGrund && <span className="wchip" style={{ marginLeft: 6 }}>
                            ↺ {tt("zuletzt wieder geöffnet")} · {z.wiederGeoeffnetVon || "—"}</span>}
                        </td>
                      </tr>);
                  })}
                </tbody></table>
              </div>
            </details>)}

          {/* ---- Neue Zuordnung ---- */}
          {darfIchSchreiben && <div className="uk-karte no-print" style={{ marginTop: 14 }}>   {/* P019-F4 : lecture seule = pas de formulaire */}
            <div className="uk-kopf"><b className="uk-name">+ {tt("Neue Zuordnung")}</b></div>
            <div className="fgrid" style={{ marginTop: 8 }}>
              <label>{tt("Unterkunft")}
                <JosanWahl className="inp" value={form.unterkunftId}
                  onChange={(e) => setForm({ ...form, unterkunftId: e.target.value })}>
                  <option value="">{tt("— wählen —")}</option>
                  {unterkuenfte.map((u) => <option key={u.id} value={u.id}>🏠 {u.name}</option>)}
                </JosanWahl></label>
              <label>{tt("Baustelle")}
                <input className="inp" list="ukz-baustellen" value={form.baustelle}
                  onChange={(e) => setForm({ ...form, baustelle: e.target.value })} /></label>
              <datalist id="ukz-baustellen">{baustellen.map((b) => <option key={b} value={b} />)}</datalist>
              <label>{tt("von")}
                <DatumFeld className="inp" value={form.von} onChange={(e) => setForm({ ...form, von: e.target.value })} /></label>
              <label>{tt("bis (leer = offen)")}
                <DatumFeld className="inp" value={form.bis} onChange={(e) => setForm({ ...form, bis: e.target.value })} /></label>
              <label>{tt("geplante Mitarbeiter")}
                <input className="inp" type="number" min="0" value={form.geplant}
                  onChange={(e) => setForm({ ...form, geplant: e.target.value })} /></label>
              <label>{tt("tatsächlich untergebracht")}
                <input className="inp" type="number" min="0" value={form.tatsaechlich}
                  onChange={(e) => setForm({ ...form, tatsaechlich: e.target.value })} /></label>
              <div className="fakt">
                <button className="btn-prim fp-einst-btn" data-anker="unterkunft-zuordnung-anlegen" onClick={anlegen}>{tt("Anlegen")}</button>
              </div>
            </div>
          </div>}
        </div>
      </section>
    </>
  );
}
