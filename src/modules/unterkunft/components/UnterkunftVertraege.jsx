// ============================================================
//  VUE ④ — VERTRÄGE & ZAHLUNGEN (Konzept 07.08 §9.4).
//  · Verträge : partner, période, Miete + Nebenkosten, Kaution,
//    Kündigungsfrist → deadline calculée (§11.4). JAMAIS supprimés,
//    seulement Beendet (règle 13).
//  · Zahlungen : le plan d'échéances par contrat (ids déterministes,
//    règle 19), six statuts, acomptes cumulés, In Klärung décidé (§5D).
//  · Regeln : les seuils du module, réglés ICI, jamais codés en dur (§17).
// ============================================================
import { folgeFuer, folgeTun } from "../../zwillingFolgen/folge.js";   // JUMEAU-2 25.12 : was die Geste auslöst, und die Lösung
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import { useRef, useState } from "react"; import { useWochenFilter } from "../../kraftstoff/kopfWoche1225.js"; import KopfWocheZeile from "../../kraftstoff/components/KopfWocheZeile.jsx"; import { spanneInWoche } from "../wocheOben1225.js"; import { secIkone, zeichen } from "../../gemeinsam/SecIkone.jsx"; import { rufFuerInhalt } from "../schirmRegeln.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import KautionSchluessel from "./KautionSchluessel.jsx"; import { ukKautionSchluesselAn } from "../kautionSchluessel.js";   // M1.ba-01 12.11 · T10
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { monthKey, heuteIso as heute } from "../../../lib/dates.js";
import { unterkunftVertragRepository, unterkunftZahlungRepository,
  unterkunftRegelnRepository } from "../repository.js";
import { zahlungStatus, zahlungDifferenz, zahlungVorgabe, zahlungBetragFehler, zahlungBetragZahl, vertragStorniert, kuendigungsDeadline,
  vertragBezeichnung, VERTRAG_ZYKLEN, vertragStatusAm, datumDe } from "../logic.js";   // 04.11.2026 · AUD-D12-005/010
// n°124 : la boîte de la maison remplace la fenêtre système —
// invisible en WebView native, et validée d'un geste distrait.
import { frage } from "../../../lib/frage.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
// 04.09.2026, constructeur R7 — LA MATRICE D'ÉCRITURE, comme à l'écran des
// maisons (UnterkunftHaeuser.jsx l.130-156, axe A1 de la ronde 13). Les
// gestes NEUFS de cet écran touchent des euros : ils s'effacent quand
// `SCHREIB_BEREICHE.unterkunft` dit non. La lecture, elle, ne change pas.
import { darfSchreiben } from "../../../lib/roles.js";
import { vertraegeAusHausdaten, vertragZurFiche } from "../anlegenMitVertrag.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { UNTERKUNFT_VERTRAG_KEY } from "../repository.js";   // T28 (12.11) : la panne n'est pas « rien »
import ZahlFeld from "../../../components/ZahlFeld.jsx"; /* AUD-D10-301 (04.11.2026) : un champ numérique avalait la virgule (« 7,5 » → 75) */ 
const FORM_LEER = { unterkunftId: "", partner: "", von: "", bis: "", betrag: "",
  nebenkosten: "", kaution: "", zyklus: "monatlich", kuendigungsfristTage: "" };
const Z_FARBE = { Bezahlt: "green", Teilbezahlt: "amber", Überfällig: "red",
  "Fällig": "blue", "In Klärung": "amber", Geplant: "slate" };
// La valeur stockée reste technique — l'œil lit un mot allemand propre.
const ZYKLUS_WORT = { monatlich: "monatlich", woechentlich: "wöchentlich",
  pauschal: "pauschal", pro_person: "pro Person", pro_nacht: "pro Nacht" };

export default function UnterkunftVertraege({ kopf = null, unterkuenfte = [], vertraege = [],
  zahlungen = [], regeln = {}, toast, akteur = "Verwaltung", drole = "verwaltung",
  schreibRechte = null, mitarbeiter = [] }) {
  const [form, setForm] = useState({ ...FORM_LEER, von: heute() });
  const [regelForm, setRegelForm] = useState(null); const wf = useWochenFilter(kopf), vertraegeW = vertraege.filter((v) => spanneInWoche(wf, v));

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
  // MOD-1111 : la clef est liée au CONTENU (schirmRegeln.js#rufFuerInhalt) — corrigé après un échec, 700 € n'est plus avalé par 650 €.
  const neuRuf = () => rufFuerInhalt(neuRufRef, "ukv-neu-", form);
  // Le retour (`beenden`) se frappe PAR CONTRAT : deux contrats clos sont deux
  // actes, le même contrat cliqué deux fois est un seul.
  const endeRufRef = useRef({});
  const endeRuf = (id) => (endeRufRef.current[id] = endeRufRef.current[id]
    || ("ukv-ende-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));
  const darfIchSchreiben = darfSchreiben("unterkunft", drole, schreibRechte);

  const hausVon = (id) => unterkuenfte.find((u) => u.id === id);

  const anlegen = async () => {
    try {
      const v = await unterkunftVertragRepository.anlegen({ ...form, clientRequestId: neuRuf() }, akteur);
      neuRufRef.current = null;
      setForm({ ...FORM_LEER, von: heute() });
      toast && toast(tt("Vertrag angelegt ✓"));
      // 04.11.2026 · AUD-D12-001 : un second bail sur les mêmes mois se DIT —
      // décision Q2 (04.11) : deux échéances au plan, deux loyers comptés.
      const ueber = (v && v.ueberschneidung) || [];
      if (ueber.length && toast)
        toast(`${tt("Achtung: diese Unterkunft hat im selben Zeitraum schon einen Vertrag")} (${ueber.map((x) => `${datumDe(x.von)} → ${x.bis ? datumDe(x.bis) : tt("offen")}`).join(" · ")}). ${tt("Der Zahlungsplan legt je Vertrag eine Fälligkeit an; beide Mieten zählen als Monatskosten.")}`, "err");
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const beenden = async (v) => {
    // n°328 : un Vertrag n'a pas de champ `name` — le repli sur l'identifiant
    // était donc la seule branche atteignable, et la boîte récitait un UUID.
    // La carte, elle, sait nommer ce contrat depuis toujours.
    // 25.12.2026 (JUMEAU-2) — wer dort noch wohnt und gebraucht wird, steht in der Frage, mit dem freien Haus. Läuft ein zweiter Vertrag für dasselbe Haus weiter, verliert niemand sein Bett.
    const weiter = vertraege.some((x) => x.id !== v.id && x.unterkunftId === v.unterkunftId && (x.status || "Aktiv") !== "Beendet" && !vertragStorniert(x) && (!x.bis || String(x.bis).slice(0, 10) > heute()) && String(x.von || "").slice(0, 10) <= heute());
    const fo = weiter ? null : folgeFuer("uk_vertrag_weg", { id: v.unterkunftId, ab: heute() }, "Beenden"); const a = await frage({ folgen: fo, titel: tt("Vertrag beenden?"),
      text: vertragBezeichnung(v, hausVon(v.unterkunftId)),
      details: tt("Der Vertrag bleibt dokumentiert — nur die Laufzeit endet."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Beenden") });
    if (!a || !a.ok) return;
    const grund = a.text;
    try {
      await unterkunftVertragRepository.beenden(v.id, heute(), akteur, grund, endeRuf(v.id));
      delete endeRufRef.current[v.id];
      toast && toast(tt("Vertrag beendet — bleibt dokumentiert.")); folgeTun(fo);
    } catch (e) { toast && toast(e.message, "err"); }
  };
  // R33 · décision du 27.10 — l'annulation d'un contrat PAS ENCORE COMMENCÉ.
  const stornoRufRef = useRef({});
  const stornieren = async (v) => {
    const fo = folgeFuer("uk_vertrag_weg", { id: v.unterkunftId, ab: v.von }, "Stornieren"); const a = await frage({ folgen: fo, titel: tt("Vertrag stornieren?"),
      text: vertragBezeichnung(v, hausVon(v.unterkunftId)),
      details: tt("Der Vertrag hat noch nicht begonnen. Er bleibt dokumentiert, erzeugt aber nie ein Soll."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Stornieren"), gefahr: true });
    if (!a || !a.ok) return;
    const ruf = stornoRufRef.current[v.id] = stornoRufRef.current[v.id]
      || ("ukv-storno-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36));
    try {
      await unterkunftVertragRepository.stornieren(v.id, a.text, akteur, ruf);
      delete stornoRufRef.current[v.id];
      toast && toast(tt("Vertrag storniert — bleibt dokumentiert.")); folgeTun(fo);
    } catch (e) { toast && toast(e.message, "err"); }
  };
  // R35 · U4-Altbestand — le bail de la fiche devient une ligne par CE geste
  // seulement (clef `uk-anlage:<id>` : un second clic rend la même ligne).
  const ausHausdaten = vertraegeAusHausdaten(unterkuenfte, vertraege);
  const uebernehmen = async (u) => {
    try {
      await vertragZurFiche(u, u, akteur, vertraege);
      toast && toast(tt("Vertrag angelegt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const planErzeugen = async (v) => {
    try {
      const plan = await unterkunftZahlungRepository.planErzeugen(v.id, monthKey(heute()), akteur);
      toast && toast(tt("Zahlungsplan erzeugt ✓") + ` (${plan.length} ${tt("Monate")})`);
      // LOT 524 : un mois clos est saute, pas tu. L'ecran nomme les mois
      // sans echeance et pourquoi.
      const ueber = (plan && plan.uebersprungen) || [];
      if (ueber.length && toast)
        toast(`${tt("Monat geschlossen, keine Fälligkeit angelegt")}: ${ueber.map((u) => u.monat).join(", ")}`, "err");
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const erfassen = async (z) => {
    // 02.09.2026, agents (R13) : la boîte proposait `zahlungDifferenz(z) ||
    // z.betragSoll` — un `||` ne distingue pas « rien à payer » de « pas de
    // valeur », et un mois soldé mis « In Klärung » se voyait reproposer le
    // loyer ENTIER, que `erfassen` AJOUTE : mille euros encaissés deux fois,
    // proposés par l'écran lui-même. `zahlungVorgabe` est la seule autorité
    // du RESTE — 0 quand il n'y a plus rien à payer.
    // LOT 524 (09.10.2026, audit LAUF 3, classe C) : UN REFUS DIT SON MOTIF.
    // Un montant nul, negatif ou illisible faisait `return` en silence : la
    // boite se fermait et rien ne disait pourquoi rien n'etait encaisse.
    // Desormais la boite revient avec la saisie et le motif, et rien n'est
    // ecrit tant que le montant n'est pas positif.
    // La premiere boite propose le reste (zahlungVorgabe) ; apres un refus,
    // elle rend la saisie refusee, pour que la personne la corrige.
    let letzte = null;
    let fehler = null;
    let betrag;
    for (;;) {
      const a = await frage({ titel: tt("Gezahlter Betrag €?"), text: datumDe(z.monat),
        details: fehler,
        eingabe: { label: tt("Betrag €"), pflicht: true,
          ...(letzte != null ? { vorgabe: letzte } : { vorgabe: String(zahlungVorgabe(z)) }) },
        okLabel: tt("Erfassen") });
      if (!a || !a.ok) return;
      const grund = zahlungBetragFehler(a.text);
      if (!grund) { betrag = zahlungBetragZahl(a.text); break; }
      fehler = tt(grund);
      letzte = String(a.text);
      toast && toast(fehler, "err");
    }
    try {
      // PR-verw-c-05 : l'Ist AFFICHÉ part avec le geste ; une échéance soldée
      // demande une confirmation nommée au lieu d'encaisser en silence.
      const basis = { betrag: +betrag, erwartetIst: +z.betragIst || 0 };
      try { await unterkunftZahlungRepository.erfassen(z.id, basis, akteur); }
      catch (e) {
        if (!e || e.code !== "bereits_bezahlt") throw e;
        const b = await frage({ titel: tt("Bereits bezahlt — trotzdem erfassen?"), text: `${datumDe(z.monat)} · ${tt("Überzahlung")}`,
          okLabel: tt("Trotzdem erfassen") });
        if (!b || !b.ok) return;
        await unterkunftZahlungRepository.erfassen(z.id, { ...basis, ueberzahlungBestaetigt: true }, akteur);
      }
      toast && toast(tt("Zahlung erfasst ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const klaerung = async (z, an) => {
    let grund = null;
    if (an) {
      const a = await frage({ titel: tt("Was ist zu klären? (Pflicht)"), text: datumDe(z.monat),
        eingabe: { label: tt("Klärungsgrund"), pflicht: true }, okLabel: tt("In Klärung setzen") });
      if (!a || !a.ok || !String(a.text).trim()) return;
      grund = a.text;
    }
    try {
      await unterkunftZahlungRepository.klaerung(z.id, an, akteur, grund);
      toast && toast(an ? tt("In Klärung gesetzt") : tt("Klärung aufgehoben"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  // ============================================================
  //  04.09.2026, constructeur R7 — LES TROIS GESTES QUI MANQUAIENT À CET
  //  ÉCRAN, tous trois nommés par la ronde 6 ([material+fuhrpark+unterkunft+
  //  fahrgemeinschaft] n°14, n°15, n°16) et par la garde G8 (porte ⑨,
  //  `unterkunftZahlungRepository.loeschen` : « une échéance de logement ne
  //  se retire par AUCUN écran »).
  //
  //  ① ✎ KORRIGIEREN — le montant VERSÉ d'une échéance. `erfassen` AJOUTE :
  //     un acompte tapé de travers ne se reprenait que par destruction.
  //  ② 🗑 LÖSCHEN — l'échéance saisie en trop. Motif Pflicht + mois clos.
  //  ③ ↺ VERTRAG WIEDER ÖFFNEN — un ⏹ sur la mauvaise carte mettait le
  //     loyer dû à ZÉRO (monatsKostenAm) sans aucun retour.
  //
  //  Les trois passent par la boîte de la maison (n°124), exigent leur
  //  motif, et n'apparaissent que pour un rôle qui a le droit d'écrire dans
  //  le domaine `unterkunft`.
  // ============================================================
  const korrigieren = async (z) => {
    const a = await frage({ titel: tt("Gezahlten Betrag korrigieren"),
      text: datumDe(z.monat),
      details: tt("Der Soll-Betrag kommt aus dem Vertrag und bleibt unberührt — korrigiert wird nur das, was tatsächlich gezahlt wurde."),
      eingabe: { label: tt("Gezahlt € (Ist)"), pflicht: true, vorgabe: String(+z.betragIst || 0) },
      okLabel: tt("Weiter") });
    if (!a || !a.ok) return;
    const betrag = zahlungBetragZahl(a.text);
    if (betrag == null || betrag < 0) { toast && toast(tt("Bitte einen gültigen Betrag eintragen."), "err"); return; }
    // Le MOTIF est une question à part entière — la boîte de la maison n'a
    // qu'un champ (frage.js l.44), et un motif glissé dans le même champ que
    // le montant serait perdu ou pris pour un chiffre.
    const g = await frage({ titel: tt("Warum wird der Betrag korrigiert? (Pflicht)"),
      text: `${euro(+z.betragIst || 0)} → ${euro(betrag)}`,
      eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Korrigieren") });
    if (!g || !g.ok) return;
    const grund = String(g.text || "").trim();
    if (!grund) { toast && toast(tt("Grund ist Pflicht"), "err"); return; }
    try {
      await unterkunftZahlungRepository.korrigieren(z.id, { betragIst: +betrag }, grund, akteur);
      toast && toast(tt("Zahlung korrigiert — der Unterschied bleibt lesbar ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const zahlungLoeschen = async (z) => {
    const a = await frage({ titel: tt("Fälligkeit löschen — warum? (Pflicht)"),
      text: `${datumDe(z.monat || z.faelligAm)} · ${euro(+z.betragSoll || 0)}`,
      gefahr: true,
      details: tt("Die Forderung verschwindet aus dem Zahlungsstand. Der Verlauf behält Soll, Ist und den Grund."),
      eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Löschen") });
    if (!a || !a.ok || !String(a.text).trim()) return;
    try {
      await unterkunftZahlungRepository.loeschen(z.id, akteur, a.text);
      toast && toast(tt("Fälligkeit gelöscht — im Verlauf dokumentiert"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const wiederOeffnen = async (v) => {
    const a = await frage({ titel: tt("Vertrag wieder öffnen — warum? (Pflicht)"),
      text: vertragBezeichnung(v, hausVon(v.unterkunftId)),
      details: tt("Ein beendeter Vertrag setzt die Miete auf null. Beim Wiederöffnen gilt wieder das Ende, das vor der Beendigung eingetragen war."),
      eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Wieder öffnen") });
    if (!a || !a.ok || !String(a.text).trim()) return;
    try {
      await unterkunftVertragRepository.wiederOeffnen(v.id, a.text, akteur);
      toast && toast(tt("Vertrag wieder geöffnet — die Miete läuft weiter"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  const regelnSpeichern = async () => {
    try {
      await unterkunftRegelnRepository.setzen(regelForm, akteur);
      setRegelForm(null);
      toast && toast(tt("Regeln gespeichert ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  return (
    <>
      {/* ---------- §5C : les Verträge ---------- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("📄")}</span>
          <span className="sec-t">{tt("VERTRÄGE")} ({vertraege.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Ein Vertrag wird nie gelöscht — er wird beendet und bleibt lesbar. Sein Betrag (Miete + Nebenkosten) macht das Soll des Monats; die Kündigungsfrist rechnet die Deadline aus, bevor sie verstreicht.")}</div>
          <KopfWocheZeile filter={wf} n={vertraegeW.length} von={vertraege.length} /><div className="lange-liste">{ausHausdaten.map(({ unterkunft: u, vorschlag: x }) => (
            <div key={"hausdaten-" + u.id} className="uk-karte uk-karte-dim" data-anker="verwaltung-unterkunft-vertrag-aus-hausdaten" data-id={u.id}>
              <div className="uk-kopf">
                <b className="uk-name">{zeichen("🏠")} {u.name || u.id}</b>
                <span className="wchip amber">{tt("aus Hausdaten (kein Vertrag angelegt)")}</span>
              </div>
              <div className="uk-fakten">{euro(x.betrag)} / {tt("Monat")} · {datumDe(x.von)}{x.bis ? " – " + datumDe(x.bis) : ""}{x.partner ? " · " + x.partner : ""}</div>
              {darfIchSchreiben && <div className="fakt">
                <button className="btn" data-anker="verwaltung-unterkunft-vertrag-uebernehmen" onClick={() => uebernehmen(u)}>{tt("Als Vertrag übernehmen")}</button>
              </div>}
            </div>))}
          {vertraegeW.map((v) => {
            const haus = hausVon(v.unterkunftId);
            const deadline = kuendigungsDeadline(v);
            const storniert = vertragStorniert(v);
            const beendet = (v.status || "Aktiv") === "Beendet" || storniert;
            const vorBeginn = !beendet && !!v.von && v.von > heute();
            const eigene = zahlungen.filter((z) => z.vertragId === v.id);
            // 05.09.2026 : l'opacité était posée à la main. La maison a sa
            // graphie nommée pour « rangé, encore lisible » — la même que
            // `.drow.dim`, en version carte.
            return (
              <div key={v.id} className={"uk-karte" + (beendet ? " uk-karte-dim" : "")} data-anker="verwaltung-unterkunft-vertrag" data-id={v.id} data-such-key={"vertrag:" + v.id}>
                <div className="uk-kopf">
                  {/* n°328 : la carte et la boîte lisent la MÊME autorité —
                      deux façons de nommer la même chose finissent par
                      diverger, et c'est alors la porte qui ment. */}
                  <b className="uk-name">{zeichen("📄")} {vertragBezeichnung(v, haus)}</b>
                  <span className={"wchip " + (beendet ? "slate" : vertragStatusAm(v, heute()) === "Abgelaufen" ? "amber" : "green")}>{tt(vertragStatusAm(v, heute()))}</span>
                  <span className="wchip blue">{euro((+v.betrag || 0) + (+v.nebenkosten || 0))}/{tt("Monat")}</span>
                  {deadline && !beendet && <span className={"wchip " + (deadline <= heute() ? "red" : "amber")}
                    title={tt("Kündigungsfrist") + `: ${v.kuendigungsfristTage} ${tt("Tage")}`}>
                    ✂ {tt("kündbar bis")} {datumDe(deadline)}</span>}
                </div>
                <div className="uk-fakten">
                  <span>{zeichen("📆")} {datumDe(v.von)} → {v.bis ? datumDe(v.bis) : tt("offen")}</span>
                  {+v.nebenkosten > 0 && <span>{zeichen("💡")} {tt("Nebenkosten")}: {euro(+v.nebenkosten)}</span>}
                  {+v.kaution > 0 && !ukKautionSchluesselAn() && <span>{zeichen("🔒")} {tt("Kaution")}: {euro(+v.kaution)}</span>}
                  {v.zyklus && v.zyklus !== "monatlich" && <span>🔁 {tt(ZYKLUS_WORT[v.zyklus] || v.zyklus)}</span>}
                  {v.notiz && <span>{zeichen("📝")} {v.notiz}</span>}
                </div>{ukKautionSchluesselAn() && <KautionSchluessel vertrag={v} akteur={akteur} drole={drole} schreibRechte={schreibRechte} toast={toast} mitarbeiter={mitarbeiter} />}

                {/* ---- §5D : l'échéancier de CE contrat ---- */}
                {eigene.length > 0 &&
                  <div className="table-scroll" style={{ marginTop: 8 }}>
                    {/* 05.09.2026, ronde PREMIUM (loi L2 de Proprietaire) — SIX
                        COLONNES DONT QUATRE GESTES D'ARGENT. Sous 620 px
                        l'echeance devient une carte par mois
                        (`.tbl-karten`), chaque montant nomme par son
                        `data-label` ; au bureau le tableau ne bouge pas. */}
                    <table className={"tbl" + karten(eigene.length, 1, true)}><thead><tr>
                      <th>{tt("Monat")}</th><th className="r">{tt("Soll")}</th><th className="r">{tt("Ist")}</th>
                      <th className="r">{tt("Differenz")}</th><th>{tt("Stand")}</th><th className="no-print" />
                    </tr></thead><tbody>
                      {eigene.map((z) => {
                        const status = zahlungStatus(z, heute());
                        return (
                          <tr key={z.id}>
                            <td className="tnum" data-label={tt("Monat")}>{datumDe(z.monat || z.faelligAm)}</td>
                            <td className="r tnum" data-label={tt("Soll")}>{euro(+z.betragSoll || 0)}</td>
                            <td className="r tnum" data-label={tt("Ist")}>{+z.betragIst ? euro(+z.betragIst) : "—"}</td>
                            <td className="r tnum" data-label={tt("Differenz")}>{zahlungDifferenz(z) !== 0 ? euro(zahlungDifferenz(z)) : "—"}</td>
                            <td data-label={tt("Stand")}><span className={"wchip " + (Z_FARBE[status] || "slate")}>{tt(status)}</span></td>
                            {/* 05.09.2026 : le `white-space:nowrap` pose a la
                                main tenait les quatre gestes sur une ligne
                                infinie — a 360 px la carte debordait par la
                                droite. La classe de la maison garde la ligne
                                au bureau et la laisse replier au pouce. */}
                            <td className="no-print uk-zplan-akt">
                              {/* 02.09.2026, agents (R13) : le bouton n'était caché que sur
                                  « Bezahlt ». Or « In Klärung » est une DÉCISION qui prime sur
                                  les montants : un mois soldé au centime gardait sa boîte
                                  d'encaissement. C'est le RESTE qui décide, pas le seul mot. */}
                              {/* 04.09.2026, ronde ABC (liste B) — LES GESTES ANCIENS
                                  LISENT LA MÊME MATRICE QUE LES NEUFS. Mesuré : ✎, 🗑
                                  et ↺ (ronde 7) s'effaçaient sans droit ; 💶 erfassen,
                                  ❓ klären, 📅 Zahlungsplan, ⏹ beenden, ＋ Anlegen et
                                  ✏ Regeln restaient offerts À TOUT LE MONDE sur le même
                                  écran. Encaisser un loyer, clore un contrat ou changer
                                  les seuils du module sont des gestes d'argent : une
                                  moitié d'écran gardée est un écran qui ment sur ce
                                  qu'il offre. */}
                              {darfIchSchreiben && status !== "Bezahlt" && zahlungVorgabe(z) > 0 && <button className="linkbtn" onClick={() => erfassen(z)}>{zeichen("💶")} {tt("erfassen")}</button>}
                              {darfIchSchreiben && (status === "In Klärung"
                                ? <button className="linkbtn" onClick={() => klaerung(z, false)}>✓ {tt("geklärt")}</button>
                                : <button className="linkbtn" onClick={() => klaerung(z, true)}>{zeichen("❓")} {tt("klären")}</button>)}
                              {/* R7 ① — le montant VERSÉ se corrige : `erfassen` ajoute,
                                  il ne reprend pas. Visible dès qu'un euro est entré. */}
                              {darfIchSchreiben && +z.betragIst > 0 &&
                                <button className="linkbtn" data-anker="unterkunft-zahlung-korrigieren" data-id={z.id} title={tt("Der eingetragene Ist-Betrag war falsch — Soll und Verlauf bleiben")}
                                  onClick={() => korrigieren(z)}>✎ {tt("Betrag korrigieren")}</button>}
                              {/* R7 ② — G8 porte ⑨ : l'échéance saisie en trop part enfin,
                                  motivée, tracée, et jamais sur un mois clos. */}
                              {darfIchSchreiben &&
                                <button className="linkbtn edp-del" data-anker="unterkunft-faelligkeit-loeschen" data-id={z.id} title={tt("Diese Fälligkeit wurde versehentlich angelegt")}
                                  onClick={() => zahlungLoeschen(z)}>🗑 {tt("löschen")}</button>}
                            </td>
                          </tr>);
                      })}
                    </tbody></table>
                  </div>}

                <div className="uk-akt no-print">
                  {darfIchSchreiben && !beendet && <button className="btn-ghost sm" onClick={() => planErzeugen(v)}
                    title={tt("Fällige Monate als Zahlungsplan anlegen — bereits vorhandene bleiben unangetastet")}>
                    {zeichen("📅")} {tt("Zahlungsplan bis heute")}</button>}
                  {darfIchSchreiben && !beendet && !vorBeginn && <button className="btn-ghost sm" data-anker="unterkunft-vertrag-beenden" data-id={v.id} onClick={() => beenden(v)}>⏹ {tt("Vertrag beenden")}</button>}
                  {darfIchSchreiben && vorBeginn && <button className="btn-ghost sm" data-anker="unterkunft.vertrag.stornieren"
                    title={tt("Der Vertrag hat noch nicht begonnen — stornieren statt beenden")}
                    onClick={() => stornieren(v)}>✖ {tt("Vertrag stornieren")}</button>}
                  {!darfIchSchreiben && !beendet && <span className="hint">
                    {tt("Nur lesen — Verträge und Zahlungen ändert die Unterkunftsverwaltung.")}</span>}
                  {/* R7 ③ — le retour du contrat terminé par erreur. Le loyer
                      dû reprend là où la clôture l'avait mis à zéro. */}
                  {beendet && !storniert && darfIchSchreiben &&
                    <button className="btn-ghost sm" data-anker="unterkunft-vertrag-wieder-oeffnen" data-id={v.id} title={tt("Der Vertrag wurde irrtümlich beendet — die Miete läuft weiter")}
                      onClick={() => wiederOeffnen(v)}>↺ {tt("Vertrag wieder öffnen")}</button>}
                </div>
              </div>);
          })}</div>
          {/* 05.09.2026, langue de design §7 : l'etat vide a une forme. */}
          {!vertraege.length && <LeerOderFehlerSchalter quelle={UNTERKUNFT_VERTRAG_KEY}><div className="empty uk-empty">
            <span className="empty-ic" aria-hidden="true">📄</span>
            {tt("Noch kein Vertrag hinterlegt.")}</div></LeerOderFehlerSchalter>}

          {/* ---- Neuer Vertrag ---- */}
          {darfIchSchreiben && <div className="uk-karte no-print" style={{ marginTop: 14 }}>
            <div className="uk-kopf"><b className="uk-name">+ {tt("Neuer Vertrag")}</b></div>
            <div className="fgrid" style={{ marginTop: 8 }}>
              <label>{tt("Unterkunft")}
                <JosanWahl className="inp" value={form.unterkunftId}
                  onChange={(e) => setForm({ ...form, unterkunftId: e.target.value })}>
                  <option value="">{tt("— wählen —")}</option>
                  {unterkuenfte.map((u) => <option key={u.id} value={u.id}>🏠 {u.name}</option>)}
                </JosanWahl></label>
              <label>{tt("Vertragspartner")}
                <input className="inp" value={form.partner} onChange={(e) => setForm({ ...form, partner: e.target.value })} /></label>
              <label>{tt("von")}
                <DatumFeld className="inp" value={form.von} onChange={(e) => setForm({ ...form, von: e.target.value })} /></label>
              <label>{tt("bis (leer = offen)")}
                <DatumFeld className="inp" value={form.bis} onChange={(e) => setForm({ ...form, bis: e.target.value })} /></label>
              <label>{tt("Miete €/Monat")}
                <ZahlFeld className="inp" geld value={form.betrag} onChange={(e) => setForm({ ...form, betrag: e.target.value })} /></label>
              <label>{tt("Nebenkosten €")}
                <ZahlFeld className="inp" geld value={form.nebenkosten} onChange={(e) => setForm({ ...form, nebenkosten: e.target.value })} /></label>
              <label>{tt("Kaution €")}
                <ZahlFeld className="inp" geld value={form.kaution} onChange={(e) => setForm({ ...form, kaution: e.target.value })} /></label>
              <label>{tt("Zyklus")}
                <JosanWahl className="inp" value={form.zyklus} onChange={(e) => setForm({ ...form, zyklus: e.target.value })}>
                  {VERTRAG_ZYKLEN.map((z) => <option key={z} value={z}>{tt(ZYKLUS_WORT[z] || z)}</option>)}
                </JosanWahl></label>
              <label>{tt("Kündigungsfrist (Tage)")}
                <input className="inp" type="number" min="0" value={form.kuendigungsfristTage}
                  onChange={(e) => setForm({ ...form, kuendigungsfristTage: e.target.value })} /></label>
              <div className="fakt">
                <button className="btn-prim fp-einst-btn" data-anker="unterkunft-vertrag-anlegen" onClick={anlegen}>{tt("Anlegen")}</button>
              </div>
            </div>
          </div>}
        </div>
      </section>

      {/* ---------- §17 : les Regeln ---------- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("⚙")}</span>
          <span className="sec-t">{tt("REGELN")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Die Schwellen des Moduls — einstellbar hier, nirgends im Code fest verdrahtet.")}</div>
          {!regelForm
            ? <div className="uk-fakten" style={{ marginTop: 6 }}>
                <span>📏 {tt("Bedarf ab Entfernung")}: <b>{regeln.bedarfAbStufe === "mittel" ? tt("mittel (schon Nachbarort)") : tt("fern (andere Region)")}</b></span>
                <span>{zeichen("📉")} {tt("Warnung unterbelegt unter")}: <b>{Math.round((regeln.warnAuslastung || 0.5) * 100)} %</b></span>
                <span>{zeichen("⏰")} {tt("Vertragswarnung Tage vorher")}: <b>{regeln.vertragWarnTage || 60}</b></span>
                {/* Les seuils du module décident quand la maison est dite
                    sous-occupée et quand le contrat alerte : les changer
                    change ce que toute la maison lit. Même matrice. */}
                {darfIchSchreiben && <button className="btn-ghost sm no-print" data-anker="unterkunft-regeln" data-wert="aendern" onClick={() => setRegelForm({ ...regeln })}>✏ {tt("Regeln ändern")}</button>}
              </div>
            : <div className="fgrid no-print" style={{ marginTop: 8 }}>
                <label>{tt("Bedarf ab Entfernung")}
                  <JosanWahl className="inp" value={regelForm.bedarfAbStufe}
                    onChange={(e) => setRegelForm({ ...regelForm, bedarfAbStufe: e.target.value })}>
                    <option value="fern">{tt("fern (andere Region)")}</option>
                    <option value="mittel">{tt("mittel (schon Nachbarort)")}</option>
                  </JosanWahl></label>
                <label>{tt("Warnung unterbelegt unter (0–1)")}
                  <ZahlFeld className="inp" min="0.05" max="1" value={regelForm.warnAuslastung}
                    onChange={(e) => setRegelForm({ ...regelForm, warnAuslastung: +e.target.value })} /></label>
                <label>{tt("Vertragswarnung Tage vorher")}
                  <input className="inp" type="number" min="1" value={regelForm.vertragWarnTage}
                    onChange={(e) => setRegelForm({ ...regelForm, vertragWarnTage: +e.target.value })} /></label>
                <div className="fakt">
                  <button className="btn-ghost sm" onClick={() => setRegelForm(null)}>{tt("Abbrechen")}</button>
                  <button className="btn-prim fp-einst-btn" data-anker="unterkunft-regeln" data-wert="speichern" onClick={regelnSpeichern}>{tt("Speichern")}</button>
                </div>
              </div>}
        </div>
      </section>
    </>
  );
}
