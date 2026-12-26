/* eslint-disable react-hooks/set-state-in-effect -- form defaults intentionally follow the selected invoice and week */
// ============================================================
//  RechnungAbgleich — vue du rapprochement Rechnung ↔ Baustelle (P4,
//  cahier §12/§13). Détection auto → Vorschlag 1:1 confirmé ou corrigé par le
//  LN-Manager ; Storno / avoirs / multi-chantiers en file manuelle distincte.
//
//  Rétrocompatibilité : confirmer écrit rechnr + haken RE exactement comme
//  FinanzenView / LNView v1 (source de vérité `week.blocks[bi].rechnr`).
// ============================================================
import { oderLuecke, QUELLE } from "../../../lib/planUngelesen.js"; import { useEffect, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import ZahlungseingangFeld from "./ZahlungseingangFeld.jsx";   // L3 v2 (C12)
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { tt } from "../../../i18n.js"; import LnIkon from "./LnIkon.jsx";   // M13 (04.12) format LN : les icônes du module à la place des emoji (règle 9)
import { C } from "../../../styles.js";
import { clean, euroOderStrich } from "../../../lib/format.js";
import { DAYS_S, dateLabel } from "../../../lib/dates.js";
import { manuellGrundLabel, vorschlagListe, manuellListe, zugeordnetListe, abgelehntListe, offenListe,
  ausgangNummern, baustellenImZeitraum, rechnungZeitraum, zeitraumAlsTage,
  anrDerWoche, baustellenNachAnr, rechnungAuswahl, erloesZeile, rechnungBetragText, baustelleZurRechnung, rowAnrs } from "../rechnung.js";
import { wochenTage } from "../management.js"; import { lnStrukturAn } from "../lnStruktur.js"; import { reFehltText } from "../rechnungInsPlan.js"; import { bezahltTag } from "../rechnungBezahlt.js";
import { lesbar } from "../../../lib/farbeLesbar.js";
import ZwillingHier from "../../../components/loesen/ZwillingHier.jsx";   // JUMEAU-2 25.12 : die Lösung steht neben der Rechnung
import { ErledigtHuelle } from "./LnErledigt.jsx";   // M9 (03.12) LN-STRUKTUR C-2

function Sec({ n, t, sub, children }) {
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone(n)}</span><span className="sec-t">{tt(t)}</span></div>
      {sub && <div className="sec-sub">{tt(sub)}</div>}
      <div className="sec-b">{children}</div>
    </section>);
}
function Kpi({ l, v, c }) {
  return (<div className="kpi"><div className="ka" style={{ background: c || "var(--tinte)" }} />
    {/* W9-CONTRASTE, famille 5 : plus de teinte en ligne sur le chiffre.
          `c` vient de la palette CLAIRE et battait [data-theme=dark] :
          mesure 2,29:1 sur la surface sombre. La feuille dit deja
          `.kpi .kv{color:var(--tinte)}` ; le repere de couleur reste la
          barre `.ka`, juste au-dessus. */}
    <div className="kpi-row"><div className="kv">{v}</div></div>
    <div className="kl">{tt(l)}</div></div>);
}
// n°286 — l'euro de cet écran est l'euro des deux autres : une seule
// autorité de format (`lib/format.js`), plus de variante privée qui arrondit.
const eur = euroOderStrich;

// `onWoche(wi, weekTag)` — 05.09.2026 · S66 : la porte vers la semaine qui
// porte le Vorschlag. Facultative : sans elle l'écran NOMME encore les autres
// semaines, il n'y mène simplement pas.
export default function RechnungAbgleich({ mgmt, rechnreg, week, toast, onWoche = null, darfSchreiben = true }) {   // REV-LN 1111 · P012-1 : sans droit « ln », aucun geste d'écriture offert (la porte le refuserait)
  const { rechnung, rechnungFremdeWochen, rechnungBestaetigen, rechnungManuellZuordnen, rechnungAufheben,
    rechnungZeitraumZuordnen, rechnungAnrZuordnen, rechnungVorschlagAblehnen, rechnungVorschlagWiederherstellen, rechnungSchonAuf, rechnungReNachsetzen } = mgmt;
  const { eintraege, bilanz } = rechnung || { eintraege: [], bilanz: {} };
  const [fest, setFest] = useState(null);   // JUMEAU-2 25.12 : gelöst im Zwilling, bleibt die Stelle mit « Rückgängig » stehen, auch wenn die Liste leer wird
  const [pickFor, setPickFor] = useState(null); // key ciblée pour la sélection manuelle
  const [pickNr, setPickNr] = useState("");
  // Rechnung-Zuordnung — Nr TOUJOURS reprise de l'Ausgangstabelle (§90).
  const [zrNr, setZrNr] = useState(() => {
    const a = ausgangNummern(rechnreg);
    return a[0] ? clean(a[0].nr) : "";
  });
  const [zrVon, setZrVon] = useState(null);
  const [zrBis, setZrBis] = useState(null);
  // TROIS modes de Zuordnung distincts (Wortlaut §133 + §139) :
  //   'manuell'  → Rechnung + EINE Baustelle, SANS Leistungszeitraum (1:1 direct) ;
  //   'anr'      → Rechnung + A-Nummer (clé universelle), éventuellement ∩ Zeitraum ;
  //   'zeitraum' → Rechnung + Leistungszeitraum → toutes les Baustellen de la période.
  const [zrModus, setZrModus] = useState("manuell");
  const [zrBst, setZrBst] = useState(null);   // bi de la Baustelle ciblée (mode manuell)
  const [zrAnr, setZrAnr] = useState("");     // A-Nummer choisie (mode anr)
  const [zrAnrImZeitraum, setZrAnrImZeitraum] = useState(false); // borner l'A-Nummer au Zeitraum ?

  const alleRows = ((rechnreg && rechnreg.rows) || []);
  // S66 — les Vorschläge que CETTE semaine ne peut pas montrer (le registre
  // vaut pour toute la maison, la Zuordnung pour la semaine affichée).
  const fremdeWochen = rechnungFremdeWochen || [], ueber = mgmt.rechnungUeberfaellig || [];
  const fremdeAnzahl = fremdeWochen.reduce((s, f) => s + (f.anzahl || 0), 0);
  const vorschlaege = vorschlagListe(eintraege);
  const manuelle = manuellListe(eintraege);
  const zugeordnet = zugeordnetListe(eintraege);
  const abgelehnt = abgelehntListe(eintraege);
  const offen = offenListe(eintraege);
  const wTage = week ? wochenTage(week) : [];
  const ausgang = ausgangNummern(rechnreg);
  const anrListe = week ? anrDerWoche(week) : [];

  // Einsatzzeitraum der gewählten Rechnung (aus der Ausgangstabelle gelesen).
  const zrRow = alleRows.find((r) => clean(r.nr) === clean(zrNr)) || null;
  const zrInfo = rechnungZeitraum(zrRow); // { hat, von, bis }
  const zrMapped = zrInfo.hat ? zeitraumAlsTage(week, zrInfo.von, zrInfo.bis) : null;

  // PRÉ-REMPLISSAGE Von/Bis (utilisé par les modes 'zeitraum' et 'anr ∩ Zeitraum') :
  // si la Rechnung porte un Leistungszeitraum → vorbelegt ; sinon ganze Woche.
  useEffect(() => {
    const row = alleRows.find((r) => clean(r.nr) === clean(zrNr));
    const zr = rechnungZeitraum(row);
    if (zr.hat) {
      const t = zeitraumAlsTage(week, zr.von, zr.bis);
      if (t) { setZrVon(t.vonD); setZrBis(t.bisD); return; }
    }
    setZrVon(wTage[0] ? wTage[0].d : null);
    setZrBis(wTage.length ? wTage[wTage.length - 1].d : null);
    // R3.3 : la semaine par sa clé, pas par l'objet — chaque relecture du plan
    // rend un objet neuf et effaçait le Von/Bis que le Manager venait de choisir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zrNr, week ? week.tag : ""]);

  const covered = (zrVon != null && zrBis != null) ? baustellenImZeitraum(week, zrVon, zrBis) : [];
  // Betroffene Baustellen im Modus 'anr' (A-Nummer, éventuellement ∩ Zeitraum).
  const anrCovered = zrAnr
    ? baustellenNachAnr(week, zrAnr, zrAnrImZeitraum ? zrVon : null, zrAnrImZeitraum ? zrBis : null)
    : [];

  // Baustellen der Woche für den Baustellen-Selektor (Modus 'manuell').
  const alleBaustellen = eintraege.slice().sort((a, b) => a.bi - b.bi);
  const zrBstEintrag = alleBaustellen.find((e) => e.bi === zrBst) || null;
  const schonAuf = rechnungSchonAuf ? rechnungSchonAuf(zrNr, zrModus === "manuell" && zrBstEintrag ? zrBstEintrag.title : "") : [];

  // ------------------------------------------------------------
  //  Vorgaben : Baustelle / A-Nummer der gewählten Rechnung.
  //
  //  16.10.2026 · BUGS-947 S157-5 — ET ELLES NE SURVIVENT PLUS A UN
  //  CHANGEMENT DE SEMAINE. Les deux valeurs par défaut ne se posaient que
  //  tant que le champ était VIDE, et seulement quand la LONGUEUR de la liste
  //  changeait. Après un changement de semaine, l'ancien `bi` et l'ancienne
  //  A-Nummer restaient donc affichés — et deux semaines qui ont le même
  //  nombre de Baustellen ne déclenchaient rien du tout. Le geste partait
  //  alors sur la Baustelle d'une AUTRE semaine, ou sur une A-Nummer que
  //  celle-ci ne porte pas. On rejuge la valeur à chaque semaine, et on la
  //  répare dès qu'elle n'existe plus dans la liste.
  // ------------------------------------------------------------
  const wochenSchluessel = week ? week.tag : "";
  const zurRechnung = baustelleZurRechnung(alleBaustellen, zrNr);
  const eigeneAnr = rowAnrs(zrRow).find((a) => anrListe.some((x) => x.anr === a)) || "";
  useEffect(() => {
    if (zrBst == null || !alleBaustellen.some((e) => e.bi === zrBst)) setZrBst(zurRechnung);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wochenSchluessel, alleBaustellen.length]);
  useEffect(() => {
    if (!zrAnr || !anrListe.some((a) => a.anr === zrAnr)) setZrAnr(eigeneAnr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wochenSchluessel, anrListe.length]);
  // 23.12.2026 — chantier et A-Nummer viennent de la FACTURE choisie (déjà attribuée, ou candidate d'un seul Kasten).
  // Sans lien certain, rien n'est choisi d'avance : la première Baustelle de la semaine n'a rien à voir avec elle.
  useEffect(() => { setZrBst(zurRechnung); }, [zrNr, wochenSchluessel, zurRechnung]);
  useEffect(() => { setZrAnr(eigeneAnr); }, [zrNr, wochenSchluessel, eigeneAnr]);

  const startPick = (e) => {
    setPickFor(e.key);
    // R3.3 : la présélection n'est jamais une facture stornée.
    setPickNr(rechnungAuswahl(e, alleRows).vorwahl);
  };
  const sendPick = async (e) => {
    if (!pickNr) return toast && toast(tt("Bitte eine Rechnung wählen"), "warn");
    const row = alleRows.find((r) => clean(r.nr) === clean(pickNr));
    await rechnungManuellZuordnen(e, clean(pickNr), row ? row.eingNetto : null);
    setPickFor(null); setPickNr("");
  };
  const sendZeitraum = async () => {
    if (!zrNr) return toast && toast(tt("Bitte eine Rechnung aus dem Ausgang wählen"), "warn");
    if (zrVon == null || zrBis == null) return toast && toast(tt("Bitte einen Zeitraum wählen"), "warn");
    // BUGS-947 S157-5 : Von > Bis n'était jamais vérifié. `baustellenImZeitraum`
    // remet les bornes dans l'ordre pour la LISTE affichée, mais la porte
    // reçoit les deux indices tels quels. La phrase est celle de la maison.
    if (zrVon > zrBis) return toast && toast(tt("Bitte einen gültigen Zeitraum wählen"), "warn");
    const row = alleRows.find((r) => clean(r.nr) === clean(zrNr));
    await rechnungZeitraumZuordnen(clean(zrNr), row ? row.eingNetto : null, zrVon, zrBis);
  };
  // Mode MANUEL (Wortlaut §133) : Rechnung + EINE Baustelle, SANS Leistungszeitraum.
  // Pose Nr. + RE-Haken sur tous les jours zählenden de la Baustelle (1:1 direct).
  const sendManuell = async () => {
    if (!zrNr) return toast && toast(tt("Bitte eine Rechnung aus dem Ausgang wählen"), "warn");
    if (!zrBstEintrag) return toast && toast(tt("Bitte eine Baustelle wählen"), "warn");
    const row = alleRows.find((r) => clean(r.nr) === clean(zrNr));
    await rechnungManuellZuordnen(zrBstEintrag, clean(zrNr), row ? row.eingNetto : null);
  };
  // Mode A-NUMMER (Wortlaut §139) : Rechnung + A-Nummer, éventuellement ∩ Zeitraum.
  const sendAnr = async () => {
    if (!zrNr) return toast && toast(tt("Bitte eine Rechnung aus dem Ausgang wählen"), "warn");
    if (!zrAnr) return toast && toast(tt("Bitte eine A-Nummer wählen"), "warn");
    // BUGS-947 S157-5 : idem dès que la période entre dans le geste.
    if (zrAnrImZeitraum && zrVon != null && zrBis != null && zrVon > zrBis)
      return toast && toast(tt("Bitte einen gültigen Zeitraum wählen"), "warn");
    const row = alleRows.find((r) => clean(r.nr) === clean(zrNr));
    await rechnungAnrZuordnen(clean(zrNr), row ? row.eingNetto : null, zrAnr,
      zrAnrImZeitraum ? zrVon : null, zrAnrImZeitraum ? zrBis : null);
  };

  // Sélecteur : d'abord les candidats de la Baustelle, puis tout le registre.
  const optionsFor = (e) => rechnungAuswahl(e, alleRows);

  if (!rechnreg || !rechnreg.stand)
    return <div className="hint">{tt(oderLuecke("Noch kein Rechnungsausgang geladen — Tab „Daten“ → Register hochladen. Ohne Register kann keine Rechnung automatisch erkannt werden.", QUELLE.rechnungen))}</div>;

  const RowOpt = (r) => (
    <option key={r.nr} value={clean(r.nr)}>
      {`Nr. ${r.nr} · ${rechnungBetragText(r)} · ${r.kunde || "—"} · ${r.status || "—"}${r.baustelle ? " · " + r.baustelle : ""}`}
    </option>);

  const reOffene = lnStrukturAn() ? zugeordnet.filter((e) => !e.reGesetzt) : [], fertig = reOffene.length ? zugeordnet.filter((e) => e.reGesetzt) : zugeordnet;
  const zugeordnetZeile = (e) => (
          <div key={e.key} className="drow" data-such-key={"rechnung:" + clean(e.rechnr)}>
            <span className="b w150">{e.title}</span>
            <span className="wchip green" style={{ fontFamily: "var(--jf-mono)" }}>{tt("Nr.")} {e.rechnr}</span>
            {/* n°279 : l'euro s'affiche AUSSI quand la recette a été saisie à la
                main — et l'écart reste nommé. Deux écrans montraient 250,00 €,
                celui-ci montrait un numéro et rien d'autre. */}
            <span className="grow fns">{bezahltTag(e.zrec && e.zrec.bezahltAm) && e.reg ? `${rechnungBetragText(e.reg)}${+e.reg.offen > 0 ? ` · ${tt("im Rechnungsausgang noch offen geführt")}` : ""} · ` : e.betrag != null ? `${eur(e.betrag)}${e.reg ? " " + tt("eingegangen") : ""}${e.reg && +e.reg.offen > 0 ? ` · ${tt("offen")} ${eur(e.reg.offen)}` : ""} · ` : ""}{/* audit 10.11 (ln m6) : l'encaissé se nomme, et le reste dû se dit */}
              {e.imRegister ? tt("im Register")
                : e.manuellErfasst ? `${tt("manuell erfasst")} · ${tt("nicht im Register")}`
                  : tt("nicht im Register")}
              {e.bestaetigt && e.zrec
                ? (e.manuellErfasst ? ` · ${e.zrec.von}`
                  : ` · ${e.zrec.manuell ? tt("manuell") : tt("bestätigt")} · ${e.zrec.von}`)
                : ""}</span>
            {/* n°274 : le montant ci-dessus est celui de la FACTURE, pas la part de
                ce chantier. Tant que deux chantiers la portent, le dire. */}
            {(e.doppeltMit || []).length > 0 &&
              <span className="wchip red">⚠ {tt("Dieselbe Rechnung liegt auch auf:")} {e.doppeltMit.join(", ")} — {tt("Betrag wird pro-rata geteilt")}</span>}
            {/* EXT-05b (28.10.2026) — l'argent que ce Kasten porte VRAIMENT
                (buildGeld) : la Teilrechnung voisine, la Gutschrift qui mindert. */}
            {erloesZeile(e.erloes, e.rechnr) && <span className="fns">{erloesZeile(e.erloes, e.rechnr)}</span>}
            {e.reGesetzt ? <span className="wchip green">{tt("RE ✓")}</span>
              : <span className="wchip amber">{reFehltText(week, e, rechnreg)}</span>}
            {/* Audit 10.11.2026 (baustelle-ln M5) : le geste que le sous-titre promet (« Hier nachsetzen »). */}
            {darfSchreiben && !e.reGesetzt && rechnungReNachsetzen &&
              <button className="btn-mini green no-print" data-a="reNachsetzen" onClick={() => rechnungReNachsetzen(e)}>✓ {tt("RE setzen")}</button>}
            <ZahlungseingangFeld e={e} toast={toast} darfSchreiben={darfSchreiben} />{/* L3 v2 (C12) : rechnung:bezahlt_1130 */}{darfSchreiben && <button className="linkbtn del" onClick={() => rechnungAufheben(e)}>✕ {tt("aufheben")}</button>}
          </div>
  );
  return (
    <div className="ln-mgmt" data-anker="lnb-rechnung-abgleich">
      {ueber.length ? <ZwillingHier ursache="zahlung" dinge={ueber.map((r) => ({ id: `rechnung:${r.id}`, name: r.name, grund: r.grund }))} titel={ueber.length === 1 ? ueber[0].name : "Überfällige Rechnungen"} ort={ueber.length === 1 ? ueber[0].baustelle : ""}
        satz={ueber.length === 1 ? `${ueber[0].name}: ${ueber[0].grund}.` : `${ueber.length} ${tt("Rechnungen sind überfällig")}: ${ueber.slice(0, 3).map((r) => r.id).join(", ")}${ueber.length > 3 ? ` ${tt("und")} ${ueber.length - 3} ${tt("weitere")}` : ""}.`} /> : null}
      {/* ---------- Contrôle de Zuordnung — TROIS modes distincts (Wortlaut
          §133 + §139) — TOUT EN HAUT ----
          (1) la Rechnung est TOUJOURS reprise de l'Ausgangstabelle (§90) ;
          (2) le Manager choisit le MODE : MANUEL (une Baustelle, SANS
          Leistungszeitraum §133), par A-NUMMER (clé universelle du chantier,
          éventuellement ∩ Einsatzzeitraum §139), ou par LEISTUNGSZEITRAUM
          (toutes les Baustellen de la période §88). */}
      {darfSchreiben && <Sec n="🎯" t="Rechnung zuordnen — Manuell · A‑Nummer · Leistungszeitraum"
        sub="Rechnung immer aus der Ausgangstabelle. Drei Modi: MANUELL = eine Baustelle, OHNE Leistungszeitraum (direkt 1:1) · A-NUMMER = alle Baustellen mit dieser Auftragsnummer (optional nur im Zeitraum) · LEISTUNGSZEITRAUM = alle Baustellen der Periode. Zuordnen trägt die Nummer ein und setzt das Häkchen „RE“ (Rechnung).">
        <div className="ln-panel" style={{ borderColor: C.prim }}>
          {/* (1) Rechnung — immer aus dem Ausgang */}
          <div className="ln-panel-t">① {tt("Rechnung aus dem Ausgang")}</div>
          {ausgang.length
            ? <JosanWahl className="inp" value={zrNr} onChange={(ev) => setZrNr(ev.target.value)}>
                <option value="">{tt("— Rechnungs-Nr. aus dem Ausgang —")}</option>
                {ausgang.map((r) => {
                  const zr = rechnungZeitraum(r);
                  return <option key={r.nr} value={clean(r.nr)}>
                    {`Nr. ${r.nr} · ${rechnungBetragText(r)} · ${r.kunde || "—"}${r.baustelle && r.baustelle !== r.kunde ? " · " + r.baustelle : ""}${zr.hat ? ` · ${dateLabel(zr.von)}–${dateLabel(zr.bis)}` : ""}`}
                  </option>;
                })}
              </JosanWahl>
            : <div className="hint">{tt("Kein Rechnungsausgang geladen — Tab „Daten“ → Register hochladen.")}</div>}
          {/* R34 · R2 — que la facture est déjà ailleurs se dit AVANT le geste. */}
          {schonAuf.length > 0 &&
            <div className="wchip amber" data-anker="lnb-rechnung-schon-auf" style={{ marginTop: 6 }}>
              ⚠ {tt("Liegt schon auf")} {schonAuf.join(", ")} — {tt("Erlös wird geteilt")}</div>}

          {/* (2) Modus wählen */}
          <div className="ln-panel-t" style={{ marginTop: 8 }}>② {tt("Zuordnungs-Modus")}</div>
          <div className="rowbtns no-print" style={{ marginBottom: 6 }}>
            <button className={"btn-mini" + (zrModus === "manuell" ? " green" : "")} onClick={() => setZrModus("manuell")}>
              <LnIkon name="baustelle" />{tt("Manuell (eine Baustelle)")}</button>
            <button className={"btn-mini" + (zrModus === "anr" ? " green" : "")} onClick={() => setZrModus("anr")}>
              <LnIkon name="schluessel" />{tt("Nach A-Nummer")}</button>
            <button className={"btn-mini" + (zrModus === "zeitraum" ? " green" : "")} onClick={() => setZrModus("zeitraum")}>
              <LnIkon name="kalender" />{tt("Leistungszeitraum")}</button>
          </div>

          {/* MODE MANUEL — Baustelle, OHNE Leistungszeitraum (§133) */}
          {zrModus === "manuell" && <>
            <div className="fns" style={{ margin: "2px 0 6px", color: lesbar(C.slate) }}>
              {tt("Direkte 1:1-Zuordnung — kein Leistungszeitraum.")}
            </div>
            <JosanWahl className="inp" value={zrBst ?? ""} onChange={(ev) => setZrBst(ev.target.value === "" ? null : +ev.target.value)}>
              <option value="">{tt("— Baustelle wählen —")}</option>
              {alleBaustellen.map((e) => (
                <option key={e.key} value={e.bi}>
                  {`${e.title}${e.rechnr ? ` · Nr. ${e.rechnr}` : ""} · ${e.tage.length} ${tt("Tage")}`}
                </option>))}
            </JosanWahl>
            <div className="rowbtns no-print" style={{ marginTop: 6 }}>
              {/* S38 (11.09.2026) — une facture rattachée à une Baustelle, c'est
                  de l'ARGENT posé sur un chantier. Le bouton nomme lequel des
                  deux choix manque ; la phrase du n° est celle de la garde du
                  clic (l.127), une seule source pour avant et après. */}
              <button className="btn-mini green" disabled={!zrNr || zrBst == null}
                title={!zrNr ? tt("Bitte eine Rechnung aus dem Ausgang wählen")
                  : (zrBst == null ? tt("Zuerst eine Baustelle wählen") : "")}
                onClick={sendManuell}>
                ✓ {tt("Rechnung dieser Baustelle zuordnen")}</button>
              {(!zrNr || zrBst == null) &&
                <span className="fns">{!zrNr ? tt("Bitte eine Rechnung aus dem Ausgang wählen") : tt("Zuerst eine Baustelle wählen")}</span>}
            </div>
          </>}

          {/* MODE A-NUMMER — clé universelle, éventuellement ∩ Zeitraum (§139) */}
          {zrModus === "anr" && <>
            <div className="fns" style={{ margin: "2px 0 6px", color: lesbar(C.slate) }}>
              {tt("Die A-Nummer ist der universelle Schlüssel der Baustelle — alle Baustellen mit dieser Auftragsnummer erhalten die Rechnung.")}
            </div>
            {anrListe.length
              ? <JosanWahl className="inp" value={zrAnr} onChange={(ev) => setZrAnr(ev.target.value)}>
                  <option value="">{tt("— A-Nummer wählen —")}</option>
                  {anrListe.map((a) => <option key={a.anr} value={a.anr}>
                    {`${a.anr} · ${a.anzahl} ${tt("Baustellen")}`}</option>)}
                </JosanWahl>
              : <div className="hint">{tt("Keine A-Nummer in dieser Woche.")}</div>}
            <label className="fns" style={{ display: "block", margin: "6px 0" }}>
              <input type="checkbox" checked={zrAnrImZeitraum} onChange={(ev) => setZrAnrImZeitraum(ev.target.checked)} />
              {" "}{tt("Nur im Einsatzzeitraum")}
            </label>
            {zrAnrImZeitraum &&
              <div className="rowbtns">
                <label className="fns">{tt("Von")} <JosanWahl className="inp" value={zrVon ?? ""} onChange={(ev) => setZrVon(+ev.target.value)}>
                  {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
                </JosanWahl></label>
                <label className="fns">{tt("Bis")} <JosanWahl className="inp" value={zrBis ?? ""} onChange={(ev) => setZrBis(+ev.target.value)}>
                  {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
                </JosanWahl></label>
              </div>}
            <div className="fns" style={{ margin: "6px 0 4px" }}>{tt("Betroffene Baustellen")} ({anrCovered.length}):</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {anrCovered.length
                ? anrCovered.map((c) => <span key={c.key} className="wchip blue">{c.title} · {c.gedeckteTage.length} {tt("Tage")}</span>)
                : <span className="fns">{tt("Keine Baustelle mit dieser A-Nummer")}</span>}
            </div>
            <div className="rowbtns no-print" style={{ marginTop: 6 }}>
              {/* S38 — trois manques possibles, trois phrases, toutes reprises
                  des gardes du clic (l.127, l.143) et de la ligne visible. */}
              <button className="btn-mini green" disabled={!zrNr || !zrAnr || !anrCovered.length}
                title={!zrNr ? tt("Bitte eine Rechnung aus dem Ausgang wählen")
                  : (!zrAnr ? tt("Bitte eine A-Nummer wählen")
                    : (!anrCovered.length ? tt("Keine Baustelle mit dieser A-Nummer") : ""))}
                onClick={sendAnr}>
                ✓ {tt("Nr. allen mit dieser A-Nummer zuordnen")} ({anrCovered.length})</button>
              {(!zrNr || !zrAnr) &&
                <span className="fns">{!zrNr ? tt("Bitte eine Rechnung aus dem Ausgang wählen") : tt("Bitte eine A-Nummer wählen")}</span>}
            </div>
          </>}

          {/* MODE LEISTUNGSZEITRAUM — toutes les Baustellen de la période (§88) */}
          {zrModus === "zeitraum" && <>
            {zrNr && (zrInfo.hat
              ? (zrMapped
                  ? <div className="fns" style={{ color: lesbar(C.green), margin: "6px 0" }}>
                      <LnIkon name="kalender" />{tt("Einsatzzeitraum lt. Rechnung")}: <b>{dateLabel(zrInfo.von)} – {dateLabel(zrInfo.bis)}</b> · {tt("Von/Bis vorbelegt")}
                    </div>
                  : <div className="fns" style={{ color: lesbar(C.amber), margin: "6px 0" }}>
                      <LnIkon name="kalender" />{tt("Einsatzzeitraum lt. Rechnung")}: <b>{dateLabel(zrInfo.von)} – {dateLabel(zrInfo.bis)}</b> · {tt("liegt außerhalb dieser Woche — Woche wechseln oder manuell wählen")}
                    </div>)
              : <div className="fns" style={{ color: lesbar(C.amber), margin: "6px 0" }}>
                  ⚠ {tt("Kein Zeitraum in der Rechnung — bitte manuell wählen")}
                </div>)}
            <div className="rowbtns">
              <label className="fns">{tt("Von")} <JosanWahl className="inp" value={zrVon ?? ""} onChange={(ev) => setZrVon(+ev.target.value)}>
                {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
              </JosanWahl></label>
              <label className="fns">{tt("Bis")} <JosanWahl className="inp" value={zrBis ?? ""} onChange={(ev) => setZrBis(+ev.target.value)}>
                {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
              </JosanWahl></label>
            </div>
            <div className="fns" style={{ margin: "6px 0 4px" }}>{tt("Betroffene Baustellen")} ({covered.length}):</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {covered.length
                ? covered.map((c) => <span key={c.key} className="wchip blue">{c.title} · {c.gedeckteTage.length} {tt("Tage")}</span>)
                : <span className="fns">{tt("Keine Baustelle in diesem Zeitraum")}</span>}
            </div>
            <div className="rowbtns no-print" style={{ marginTop: 6 }}>
              {/* S38 — même argent, mêmes deux phrases déjà en service. */}
              <button className="btn-mini green" disabled={!zrNr || !covered.length}
                title={!zrNr ? tt("Bitte eine Rechnung aus dem Ausgang wählen")
                  : (!covered.length ? tt("Keine Baustelle in diesem Zeitraum") : "")}
                onClick={sendZeitraum}>
                ✓ {tt("Nr. allen zuordnen")} ({covered.length})</button>
              {!zrNr && <span className="fns">{tt("Bitte eine Rechnung aus dem Ausgang wählen")}</span>}
            </div>
          </>}
        </div>
      </Sec>}

      {/* KPI kompakt UNTER dem Steuerpanel (Übersicht, nicht mehr im Weg). */}
      <div className="kpis">
        <Kpi l="Zugeordnet" v={`${bilanz.zugeordnet || 0}/${bilanz.gesamt || 0}`} c={C.green} />
        <Kpi l="Vorschläge (1:1)" v={bilanz.vorschlag || 0} c={bilanz.vorschlag ? C.blue : C.slate} />
        <Kpi l="Manuell (Storno/Sammel)" v={bilanz.manuell || 0} c={bilanz.manuell ? C.amber : C.green} />
        <Kpi l="Abgelehnt" v={bilanz.abgelehnt || 0} c={bilanz.abgelehnt ? C.slate : C.green} />
        <Kpi l="Ohne Rechnung" v={bilanz.offen || 0} c={bilanz.offen ? C.amber : C.green} />
      </div>

      {/* ---------- Vorschläge 1:1 à confirmer ---------- */}
      <Sec n="💶" t={`Automatische Vorschläge 1:1 — bestätigen (${vorschlaege.length})`}
        sub="Aus dem Rechnungsausgang automatisch erkannt (A-Nr. / Kunde). Bestätigen setzt die Rechnungs-Nr. am Kasten und das Häkchen „RE“ (Rechnung) auf der Baustelle — oder korrigieren.">
        {vorschlaege.length ? vorschlaege.map((e) => (
          <div key={e.key} className="rg-card vorschlag" data-such-key={"rechnung:" + clean(e.vorschlag.nr)}>
            <div className="rg-h">
              <b className="rg-t"><LnIkon name="baustelle" />{e.title}</b>
              <span className="wchip blue">{e.vorschlag.konfidenz === "hoch" ? tt("A-Nr. exakt") : tt("Kunde/Name")}</span>
              <span className="grow" />
              <span className="wchip amber">{tt("zu bestätigen")}</span>
            </div>
            <div className="rg-g">{e.anrs.join(", ") || tt("ohne A-Nr.")}{e.kunden.length ? " · " + e.kunden.join(", ") : ""}</div>
            <div className="rg-vs">
              <span className="rg-num">{tt("Nr.")} {e.vorschlag.nr}</span>
              <b>{rechnungBetragText(e.vorschlag)}</b>
              <span className="fns">{e.vorschlag.kunde || ""} · {e.vorschlag.status || "—"}</span>
            </div>
            {/* EXT-05b — vor dem Bestätigen : was der Kasten neben dieser Rechnung trägt. */}
            {erloesZeile(e.erloes, e.vorschlag.nr) && <div className="fns">{erloesZeile(e.erloes, e.vorschlag.nr)}</div>}
            <div className="rg-actions no-print">
              {darfSchreiben && <button className="btn-mini green" onClick={() => rechnungBestaetigen(e)}>✓ {tt("Bestätigen & RE setzen")}</button>}
              {darfSchreiben && <button className="linkbtn" onClick={() => startPick(e)}>↔ {tt("Andere Rechnung wählen")}</button>}
              {darfSchreiben && <button className="linkbtn del" onClick={() => rechnungVorschlagAblehnen(e)}>✕ {tt("Vorschlag ablehnen")}</button>}
            </div>
            {pickFor === e.key && renderPick(e)}
          </div>
        )) : <div className="okrow">✓ <span>{tt("Keine offenen Vorschläge — alles zugeordnet oder in der manuellen Liste.")}</span></div>}

        {/* 05.09.2026 · S66 — CE QUE CETTE SEMAINE NE MONTRE PAS.
            Le Rechnungsausgang est chargé une fois pour toute la maison ; la
            Zuordnung, elle, vit sur la semaine affichée. Trois factures pour
            trois chantiers de deux semaines donnaient « Vorschläge (1:1) : 1 »
            et, juste au-dessus, « Keine offenen Vorschläge ». Les autres se
            NOMMENT maintenant, avec leur semaine et leurs chantiers. */}
        {fremdeAnzahl > 0 &&
          <div className="warn-gross re-fremd" role="alert">
            <LinienIcon name="alert" size={16} className="warn-ic" /> {fremdeAnzahl} {tt("Vorschlag/Vorschläge warten in ANDEREN Wochen — der Rechnungsausgang gilt fürs ganze Haus, die Zuordnung nur für die angezeigte Woche.")}
            {/* 05.09.2026 · S66, 2ᵉ mesure — NOMMER NE SUFFIT PAS. L'écran
                nommait la semaine du Vorschlag et disait « oben umschalten » :
                il fallait compter les ‹ à la main, et la mesure s'est perdue
                d'une semaine (P-4101 en KW36 pendant qu'on regardait KW37).
                Même contrat que le deep-link de la cloche (S-082) : ce qui est
                nommé se rejoint d'un clic. Sans `onWoche`, le texte reste. */}
            <div className="hint re-fremd-wochen" style={{ marginTop: 4 }}>
              {fremdeWochen.slice(0, 6).map((f) => {
                const txt = `${f.weekTag} (${f.anzahl}${f.titel && f.titel.length ? " · " + f.titel.slice(0, 3).join(", ") : ""})`;
                return onWoche
                  ? <button key={f.weekTag} className="linkbtn" title={tt("Woche öffnen →")}
                    onClick={() => onWoche(f.wi, f.weekTag)}>→ {txt}</button>
                  : <span key={f.weekTag} style={{ marginRight: 8 }}>{txt}</span>;
              })}
              {fremdeWochen.length > 6 && <span>{tt("und")} {fremdeWochen.length - 6} {tt(fremdeWochen.length === 7 ? "weitere Woche" : "weitere Wochen")}</span>}
            </div>
            <div className="hint">{tt("Oben die Woche umschalten, dann hier bestätigen oder ablehnen.")}</div>
          </div>}
      </Sec>

      {/* ---------- Vorschläge refusés (abgelehnt) ---------- */}
      {abgelehnt.length > 0 &&
        <Sec n="✕" t={`Abgelehnte Vorschläge (${abgelehnt.length})`}
          sub="Vom LN-Management abgelehnte Zuordnungs-Vorschläge. Nichts wurde zugeordnet. Jederzeit manuell zuordnen oder wieder als Vorschlag aufnehmen.">
          {abgelehnt.map((e) => (
            <div key={e.key} className="rg-card abgelehnt">
              <div className="rg-h">
                <b className="rg-t"><LnIkon name="baustelle" />{e.title}</b>
                <span className="grow" />
                {e.vorschlag && e.vorschlag.nr && <span className="wchip slate">{tt("Nr.")} {e.vorschlag.nr}</span>}
                <span className="wchip slate">{tt("abgelehnt")}</span>
              </div>
              <div className="rg-g">{e.anrs.join(", ") || tt("ohne A-Nr.")}{e.kunden.length ? " · " + e.kunden.join(", ") : ""}</div>
              <div className="fns" style={{ color: lesbar(C.slate) }}>
                ✕ {tt("Vorschlag abgelehnt")}{e.abgelehntVon ? ` · ${e.abgelehntVon}` : ""}
              </div>
              <div className="rg-actions no-print">
                {darfSchreiben && <button className="btn-mini" onClick={() => startPick(e)}>€ {tt("Rechnung zuordnen …")}</button>}
                {darfSchreiben && <button className="linkbtn" onClick={() => rechnungVorschlagWiederherstellen(e)}>↩ {tt("Wieder als Vorschlag")}</button>}
              </div>
              {pickFor === e.key && renderPick(e)}
            </div>
          ))}
        </Sec>}

      {/* ---------- File manuelle ---------- */}
      <Sec n="✋" t={`Manuelle Zuordnung — Storno · Sammel · mehrdeutig (${manuelle.length})`}
        sub="Kein automatisches 1:1 möglich (stornierte Rechnung, Sammelrechnung über mehrere Baustellen, Gutschrift oder mehrere Treffer). Hier ordnet das LN-Management manuell zu.">
        {manuelle.length ? manuelle.map((e) => (
          <div key={e.key} className="rg-card manuell">
            <div className="rg-h">
              <b className="rg-t"><LnIkon name="baustelle" />{e.title}</b>
              <span className="grow" />
              {e.rechnr && <span className="wchip red">{tt("Nr.")} {e.rechnr}</span>}
              <span className="wchip amber">{tt("manuell")}</span>
            </div>
            <div className="rg-g">{e.anrs.join(", ") || tt("ohne A-Nr.")}{e.kunden.length ? " · " + e.kunden.join(", ") : ""}</div>
            <div className="rg-man">⚠ {tt(manuellGrundLabel(e.manuellGrund))}</div>
            {/* EXT-05b — la part d'une Sammelrechnung que ce Kasten porte déjà. */}
            {e.erloes && e.erloes.quellen.length > 0 &&
              <div className="rg-g">{`Erlös dieses Kastens (Woche): ${eur(e.erloes.betrag)} — ${e.erloes.quellen.map((q) => `${q.nr} ${eur(q.betrag)}`).join(" · ")}`}</div>}
            <div className="rg-actions no-print">
              {darfSchreiben && <button className="btn-mini" onClick={() => startPick(e)}>€ {tt("Rechnung zuordnen …")}</button>}
              {darfSchreiben && e.rechnr && <button className="linkbtn del" onClick={() => rechnungAufheben(e)}>✕ {tt("Zuordnung aufheben")}</button>}
            </div>
            {pickFor === e.key && renderPick(e)}
          </div>
        )) : <div className="okrow">✓ <span>{tt("Nichts in der manuellen Liste.")}</span></div>}
      </Sec>

      {/* ---------- Déjà zugeordnet ---------- */}
      {/* 23.12.2026 : une facture dont un jour attend encore son RE n'est pas « erledigt » — elle reste au-dessus, les jours nommés. */}
      {reOffene.length > 0 && <Sec n="€" t={`${tt("Zugeordnet, RE noch offen")} (${reOffene.length})`} sub="Rechnung bestätigt. An diesen Tagen fehlt noch das RE.">
        {reOffene.map(zugeordnetZeile)}
      </Sec>}
      <ErledigtHuelle n={fertig.length} anker="ln.struktur.erledigt-rechnung"><Sec n="✓" t={`Zugeordnet (${fertig.length})`}
        sub="Baustellen mit bestätigter Rechnung. Das Häkchen „RE“ (Rechnung) fehlt? Hier nachsetzen.">
        {fertig.length ? fertig.map(zugeordnetZeile) : <div className="empty">{tt("Noch keine bestätigten Rechnungen.")}</div>}
      </Sec></ErledigtHuelle>{/* M9 (03.12) LN-STRUKTUR C-2 : sous ln:struktur_1203, les factures confirmées descendent dans « ✓ Erledigt » (replié) ; AUS : la section d'hier */}

      {/* ---------- Sans facture au registre ---------- */}
      {(offen.length > 0 || fest) &&
        <Sec n="📋" t={`Ohne Rechnung im Register (${offen.length})`}
          sub="Für diese Baustellen liegt (noch) keine Rechnung im Ausgang. Sobald sie erscheint, wird sie hier automatisch vorgeschlagen — oder manuell zuordnen.">
          <ZwillingHier ursache="rechnung" dinge={fest || offen.map((e) => ({ id: `ergebnis:${e.title}`, name: e.title }))} titel="Rechnung fehlt" ort={offen.length === 1 ? offen[0].title : ""}
            onErledigt={(r) => { if (r.getan.length) setFest((f) => f || offen.map((e) => ({ id: `ergebnis:${e.title}`, name: e.title }))); }} />
          {offen.map((e) => (
            <div key={e.key} className="drow">
              <span className="b w150">{e.title}</span>
              <span className="grow fns">{e.anrs.join(", ") || tt("ohne A-Nr.")}{e.kunden.length ? " · " + e.kunden.join(", ") : ""}</span>
              {darfSchreiben && <button className="linkbtn" onClick={() => startPick(e)}>€ {tt("manuell zuordnen …")}</button>}
            </div>
          ))}
          {offen.map((e) => pickFor === e.key && <div key={e.key + "-p"} className="rg-card offen">{renderPick(e)}</div>)}
        </Sec>}
    </div>);

  // Panneau de sélection manuelle d'une Rechnung.
  function renderPick(e) {
    const { kand, rest } = optionsFor(e);
    return (
      <div className="ln-panel">
        <div className="ln-panel-t">€ {tt("Rechnung für")} {e.title} {tt("wählen")}</div>
        <div className="rg-pick">
          <JosanWahl className="inp" value={pickNr} onChange={(ev) => setPickNr(ev.target.value)}>
            <option value="">{tt("— Rechnung wählen —")}</option>
            {kand.length > 0 && <><option value="__gruppe_vorschlaege" disabled>{tt("Vorschläge (passt zur Baustelle)")}</option>{kand.map(RowOpt)}</>}
            {rest.length > 0 && <><option value="__gruppe_alle" disabled>{tt("Alle Rechnungen")}</option>{rest.map(RowOpt)}</>}
          </JosanWahl>
          {darfSchreiben && <button className="btn-mini" onClick={() => sendPick(e)}>{tt("Zuordnen & RE setzen")}</button>}
          <button className="linkbtn" onClick={() => { setPickFor(null); setPickNr(""); }}>{tt("Abbrechen")}</button>
        </div>
      </div>);
  }
}
