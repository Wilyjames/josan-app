// ============================================================
//  LN · la carte d'une Baustellenbox, Leistungszeitraum (BoxCard) — sortie de LnManagementView.jsx TELLE QUELLE (M9, 03.12, lot LN-STRUKTUR A, extraction neutre ;
//  ordre de la propriétaire via M3 : « Le module LN est trop touffu… mieux structuré »).
//  Le corps est celui d'hier, à l'octet : la carte était une fermeture sur l'état de la vue ; elle reçoit maintenant cet
//  état dans `ctx` (mêmes noms), et la vue l'appelle comme avant (`BoxCard(box)`). Aucun hook ici : c'est une
//  fonction de rendu, appelée pendant le rendu de la vue — même arbre React, mêmes clés, mêmes gestes, mêmes droits.
// ============================================================
import { C } from "../../../styles.js";
import { DAYS_S, dateLabel } from "../../../lib/dates.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { LN_STATUS_META, lnRecAkzeptiert, quelleMeta } from "../logic.js";
import LnEinreichungen from "./LnEinreichungen.jsx";
import { PHASEC_SCHIRME, phaseCOeffnen } from "../../../lib/phasec.js";
import { anrDerBoxen, boxenImZeitraum, boxenNachAnr, sakraZiele } from "../management.js";
import { lesbar } from "../../../lib/farbeLesbar.js";
import { lnEinreichungen } from "../lnTafelStand.js";
import { lnVorbereitetNurAufWunsch } from "../../../lib/lnPapier.js";
import { tt } from "../../../i18n.js"; import { werSchreibt } from "../../../lib/werDarf.js"; import { darfSchreiben } from "../../../lib/roles.js"; import LnIkon from "./LnIkon.jsx"; import BoxDateienKnopf from "./BoxDateienKnopf.jsx"; import VerbundenKnopf from "../../smart/components/VerbundenKnopf.jsx"; import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js";   // M13 (04.12) format LN : les icônes du module à la place des emoji (règle 9)

/** la carte d'une Baustellenbox, Leistungszeitraum (BoxCard) ; `ctx` : l'état et les gestes de LnManagementView (mêmes noms qu'hier). */
export function boxKarte(box, ctx) {
  const { CHIP, ContactActions, QuelleChip, aBis, aVon, alleSenden, alleStart, alleZiel, anrBis, anrImZeitraum, anrSenden, anrStart, anrVal, anrVon, anrZiel, ansicht, boxHatUpload, boxLaeuft, boxZielKey, boxZuGrund, boxZuordZiel, boxZuordnenSenden, boxZuordnenStart, boxen, darfEntscheidungZurueck, data, drole, lnState, lnUploadStart, mBis, mVon, mgmt, offeneAnfrage, setABis, setAVon, setAlleZiel, setAnrBis, setAnrImZeitraum, setAnrVal, setAnrVon, setAnrZiel, setBoxLaeuft, setBoxZielKey, setBoxZuordZiel, setDcBox, setMBis, setMVon, setZeitraumZiel, setZrZurueckGrund, setZrZurueckZiel, toast, wTage, zeigDateien, zeigLn, zeitraumManuellSenden, zeitraumManuellStart, zeitraumZiel, zrZurueckGrund, zrZurueckZiel, kompakt, dateiZuerst } = ctx; const dz = dateiZuerst ? dateiZuerst(box) : null, zuerst = !!(dz && (dz.zu || dz.offen.length));   // A2 23.12, lot 27
    // C2-ROLLEN16 (23.12) : la porte de la réclamation juge `ln_anforderung` ; le QM lisait « Keine Berechtigung » après le clic.
    const schreibRechte = (data && data.stammdaten && data.stammdaten.schreibrechte) || null, zeigAnfordern = !drole || darfSchreiben("ln_anforderung", drole, schreibRechte);
    const meta = LN_STATUS_META[box.lnStatus] || LN_STATUS_META.angefordert;
    const chip = CHIP[box.lnStatus] || "amber";
    const einTag = box.vonD === box.bisD;
    const zr = einTag
      ? (box.von ? dateLabel(box.von) : "")
      : `${box.von ? dateLabel(box.von) : ""} – ${box.bis ? dateLabel(box.bis) : ""}`;
    const tageOpts = box.zaehlendTage || [];
    const dLabel = (d) => {
      const t = (box.tage || []).find((x) => x.d === d);
      return `${tt(DAYS_S[d])} ${t && t.dd ? dateLabel(t.dd) : ""}`;
    };
    // n°196 : la BOX ne consultait JAMAIS `sakraZiele`. Elle lisait le champ brut
    // `box.sakra` — un seul Sakra designe — pendant que l ACTION
    // (`mgmt.sakraAnschreiben`) appelait bien `sakraZiele` et ecrivait a toute
    // l equipe. La carte annoncait donc une cible que l acte ne visait pas, et
    // ne nommait jamais personne. La carte-soeur `EintragCard` (l. 295) fait
    // deja ce calcul : on l aligne sur elle, pas sur une regle inventee.
    const bz = sakraZiele(box);
    const bEmpf = bz.anTeam
      ? `${tt("an ganze Team (kein Sakra)")}: ${bz.ziele.join(", ") || "—"}`
      : `${tt("an Sakra")}: ${bz.ziele.join(", ")}`;
    // n°197 : une box dont les postes sont TOUS `(offen)` n a aucun
    // destinataire. Le bouton ecrivait alors a zero personne et ne rendait
    // qu un « Kein Mitarbeiter gefunden » APRES le clic. On le dit AVANT, et
    // on n offre plus un acte qui ne peut pas aboutir — « LN selbst
    // hochladen » reste, c est la voie (c) du Wortlaut §14.
    const bNiemand = !bz.ziele.length;
    return (
      <div key={box.key} data-such-key={"box:" + box.key} className="ln-card">
        <div className="ln-card-h">
          <span className="ln-card-tag"><LnIkon name="kalender" />{zr}{!einTag ? ` · ${box.anzahlTage} ${tt("Tage")}` : ""}</span>
          <b className="ln-card-t"><LnIkon name="baustelle" />{box.title}</b>
          <span className={"wchip " + chip}>{tt(meta.label)}</span>
          <QuelleChip quelle={box.quelle} />
          <span className="grow" />
          {box.needsLn && (box.lnStatus === "eingereicht" ? <span className="wchip amber">{tt("LN noch nicht angenommen")}</span> : <span className="wchip red">{tt("ohne LN")}</span>)}
          {box.needsRe && <span className="wchip amber">{tt("ohne RE")}</span>}
          {box.bestaetigt && box.zuordnungTyp === "manuell" && <span className="wchip blue">{tt("manuell")}</span>}
        </div>
        <div className="ln-card-g">
          {box.uhrzeit}{box.kunde && box.kunde !== box.title ? ` · ${box.kunde}` : ""}{box.anr ? ` · ${box.anr}` : ""}
        </div>

        <div className="ln-card-z">
          {box.sakra
            ? <span className="ln-sakra"><LnIkon name="person" />{box.sakra}<ContactActions name={box.sakra} tel={box.sakraTel} mail={box.sakraMail} /></span>
            : <span className="fns">{tt("Kein Sakra — ganzes Team")}: {bz.ziele.join(", ") || "—"}</span>}
        </div>
        {box.ap && (box.ap.name || box.ap.tel || box.ap.mail) &&
          <div className="ln-card-z ln-ap">
            <LnIkon name="person" />{tt("Ansprechpartner")}: <b>{box.ap.name || "—"}</b>
            <ContactActions name={box.ap.name} tel={box.ap.tel} mail={box.ap.mail} />
            {box.needsLn && box.lnStatus !== "eingereicht" && <span className="fns"> · {tt("Kontakt bei fehlendem LN")}</span>}
          </div>}

        {/* Statut par jour du Zeitraum */}
        <div className="ln-card-z ln-card-tage">
          {tageOpts.map((d) => {
            const t = (box.tage || []).find((x) => x.d === d) || {};
            return <span key={d} className={"wchip " + ((t.planX || (lnVorbereitetNurAufWunsch() && t.lnStatus === "akzeptiert")) ? "green" : "amber")}>
              {tt(DAYS_S[d])} {(t.planX || (lnVorbereitetNurAufWunsch() && t.lnStatus === "akzeptiert")) ? "✓" : tt("LN?")}</span>;
          })}
        </div>

        {/* Vorschlag de Leistungszeitraum + actions (Wortlaut §74/§86).
            n°61 (04.08) : « les vorschlag ne se font que sur les LN deja
            upload..comment est ce qe le systeme peut faire un vorschlag alors
            que le ln n existe pas? » — SANS upload, AUCUN Vorschlag : la box
            attend le LN du Sakra (avec son Zeitraum). */}
        {/* 516 : le Leistungsnachweis DÉRIVÉ du plan (507) existe pour ce
            Kasten : la carte le dit, l'ouvre, et les trois gestes de l'ancien
            modèle (Sakra anschreiben, LN anfordern, LN selbst hochladen) ne
            restent que là où aucun document n'existe (`box.needsLn`). */}
        {box.dokument &&
          <div className="ln-panel" style={{ borderColor: C.prim }} data-anker="ln.kasten.abgeleitet">
            <div className="ln-panel-t"><LnIkon name="stift" />{tt("Leistungsnachweis abgeleitet")} · {tt("Version")} {box.dokument.version} · {tt((LN_STATUS_META[box.lnStatus] || {}).label || "")}</div>
            {box.dokument.offen > 0 &&
              <div className="fns">{tt("Noch zu ergänzen")}: {box.dokument.offen}</div>}
            <div className="rowbtns no-print">
              <button className="btn-mini" data-anker="ln.kasten.abgeleitet-oeffnen"
                onClick={() => { const r = phaseCOeffnen({ schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: box.dokument.id }); if (r && r.refus && toast) toast(tt(r.refus.text)); }}>
                <LnIkon name="dokument" />{tt("Dokument öffnen")}</button>
            </div>
          </div>}
        {box.needsLn && !boxHatUpload(box) &&
          <div className="ln-panel">
            <div className="ln-panel-t"><LnIkon name="uhr" />{tt("Wartet auf den Leistungsnachweis des Sakra")}</div>
            <div className="fns" data-anker="lnb-box-warte-text">{(box.tage || []).some((t) => lnRecAkzeptiert((lnState || {})[t.key])) ? `${tt("Für einen Teil der Tage liegt schon ein geprüfter LN vor")} (${(box.tage || []).filter((t) => lnRecAkzeptiert((lnState || {})[t.key])).length} ${tt("Tage")}) — ${tt("ein neuer Upload ersetzt ihn erst nach Rückfrage.")}` : tt("Kein LN hochgeladen — es gibt nichts zuzuordnen. Der Sakra lädt den Nachweis hoch und setzt dabei den Zeitraum; nach der Prüfung wird der LN über seinen GANZEN Zeitraum zugeordnet.")}</div>{/* REV-LN 1111 · P092-3 ③ : la box ne dit plus « Kein LN hochgeladen » quand un jour porte déjà un LN geprüft */}
            {bNiemand &&
              <div className="fns" style={{ color: lesbar(C.red), fontWeight: 700 }}>
                ⚠ {tt("Niemand ist für diese Baustelle eingeplant — es kann niemand angeschrieben werden.")}</div>}
            <div className="rowbtns no-print">
              {zeigLn && <button className="btn-mini" disabled={bNiemand}
                title={bNiemand ? tt("Niemand ist für diese Baustelle eingeplant — es kann niemand angeschrieben werden.") : bEmpf}
                onClick={() => mgmt.sakraAnschreiben(box, undefined, drole || null,
                  (data && data.stammdaten && data.stammdaten.schreibrechte) || null).catch((err) => toast && toast(err.message, "err"))}>
                <LnIkon name={bz.anTeam ? "team" : "mail"} />{bz.anTeam ? tt("Team anschreiben") : tt("Sakra anschreiben")}</button>}
              {/* La réclamation formelle vivait dans la SEULE branche « un LN a
                  déjà été déposé » — elle manquait donc exactement là où elle
                  sert : le Sakra n'a rien rendu. La fiche ne lui connaît aucune
                  précondition d'upload (« un chantier attend encore son LN et
                  le Sakra-Kanal ne suffit pas »). Un simple message se perd
                  dans un fil ; l'Anfrage, elle, se relance, se voit dans les
                  Anträge du Mitarbeiter, et se referme seule au dépôt. */}
              {zeigAnfordern ? <button className="btn-mini" data-anker="lnb-ln-anfordern" data-id={box.key} onClick={() => mgmt.lnAnfordern(box)}>
                <LnIkon name="senden" />{offeneAnfrage(box) ? tt("Erneut erinnern") : tt("LN anfordern")}</button> : <span className="fns" data-anker="lnb-ln-anfordern-wer">{tt("LN anfordern")} · {werSchreibt("ln_anforderung", schreibRechte)}</span>}
              {zeigDateien && <button className="linkbtn" data-anker="lnb-ln-hochladen" data-id={box.key} onClick={() => lnUploadStart(box)}><LnIkon name="eingang" />{tt("LN selbst hochladen")}</button>}
            </div>
          </div>}
        {/* M9 (03.12) LN-STRUKTUR C-2 — sous AN de ln:struktur_1203, dans « Fehlend » seulement (`kompakt`) : le même encart, rangé.
            Une ligne « Vorschlag … [Akzeptieren] » ; visibles : anfordern / erinnern, hochladen ; les attributions secondaires
            (manuell, auf alle Baustellen, nach A-Nummer, aus dem Datencenter) dans « Zuordnen … », dans leur ordre ; l'explication
            et l'historique des remises dans « ⓘ ». Mêmes conditions, mêmes gestes, mêmes ancres que l'encart d'hier, juste dessous. */}
        {box.needsLn && boxHatUpload(box) && kompakt &&
          <div className="ln-panel ln-struktur-vorschlag" data-anker="ln.struktur.vorschlag" data-id={box.key}>
            <div className="ln-struktur-vorschlag-z">
              <span className="ln-panel-t"><LnIkon name="kalender" />{tt("Vorschlag")}: <b>{zr}</b>{!einTag ? ` (${box.anzahlTage} ${tt("Tage")})` : ""}</span>
              {zeigLn && <BoxDateienKnopf stand={dz} id={box.key} />}{zeigLn && <button className="btn-mini green" data-anker="lnb-box-akzeptieren" data-id={box.key} title={((e) => (e ? `${tt("Akzeptiert diesen LN")}: ${e.fname || tt(quelleMeta(e.quelle).label)}` : tt("Vorschlag akzeptieren")))(lnEinreichungen(box, lnState)[0])}
                disabled={boxLaeuft === box.key || zuerst} aria-busy={boxLaeuft === box.key} onClick={() => { setBoxLaeuft(box.key); Promise.resolve(mgmt.boxAkzeptieren(box))
                  .catch((err) => toast && toast(err.message, "err")).finally(() => setBoxLaeuft(null)); }}>{boxLaeuft === box.key ? `${tt("Wird bestätigt …")}` : `✓ ${tt("Akzeptieren")}`}</button>}
            </div>
            {boxZuGrund(box) && <div className="fns" data-anker="lnb-box-monat-zu" data-id={box.key} style={{ color: lesbar(C.amber) }}><LnIkon name="schloss" />{tt(boxZuGrund(box))}</div>}
            <div className="rowbtns no-print ln-struktur-weiter">
              {zeigAnfordern && <button className="btn-mini" onClick={() => mgmt.lnAnfordern(box)}>
                <LnIkon name="senden" />{offeneAnfrage(box) ? tt("Erneut erinnern") : tt("LN anfordern")}</button>}
              {zeigDateien && <button className="linkbtn" onClick={() => lnUploadStart(box)}><LnIkon name="eingang" />{tt("LN selbst hochladen")}</button>}
              <div className="ln-struktur-zuordnen" data-anker="ln.struktur.zuordnen">{/* M13 HOTFIX (04.12, « où est le zuordnung des LN ? ») : plus de repli — les gestes de Zuordnung sont visibles dans la carte */}
                <span className="ln-struktur-zu-t">{tt("Zuordnen")}:</span>
                <div className="rowbtns">
                  {zeigDateien && <button className="btn-mini btn-dark" data-anker="lnb-box-manuell" data-id={box.key} onClick={() => zeitraumManuellStart(box)}><LnIkon name="kalender" />{tt("Manuell zuordnen")}</button>}
                  {zeigLn && <button className="btn-mini" data-anker="lnb-zeitraum-multi" data-id={box.key} onClick={() => alleStart(box)}><LnIkon name="kalender" />{tt("Zeitraum auf alle Baustellen")}</button>}
                  {zeigLn && <button className="btn-mini" onClick={() => anrStart(box)}><LnIkon name="schluessel" />{tt("Nach A-Nummer")}</button>}
                  {zeigDateien && <button className="btn-mini" onClick={() => setDcBox(box)}>
                    <LnIkon name="archiv" />{tt("Aus Datencenter zuordnen")}</button>}
                </div>
              </div>
              <details className="ln-struktur-info-zu" data-anker="ln.struktur.vorschlag-info">
                <summary aria-label={tt("Erklärung und Einreichungen")} title={tt("Erklärung und Einreichungen")}>ⓘ</summary>
                <div className="fns">{tt("Ein LN je Baustellenbox über den ganzen Zeitraum. Vorschlag akzeptieren, Zeitraum manuell anpassen — oder einen Leistungszeitraum auf ALLE Baustellen der Periode anwenden.")}</div><LnEinreichungen box={box} lnState={lnState} onOeffnen={(id, name) => (dz ? dz.lesen(id, name) : ansicht.oeffnen(id, name))} />
              </details>
            </div>
          </div>}
        {box.needsLn && boxHatUpload(box) && !kompakt &&
          <div className="ln-panel" style={{ borderColor: C.prim }}>
            <div className="ln-panel-t"><LnIkon name="kalender" />{tt("Vorschlag Leistungszeitraum")}: <b>{zr}</b>{!einTag ? ` · ${box.anzahlTage} ${tt("Tage")}` : ""}</div>
            <div className="fns">{tt("Ein LN je Baustellenbox über den ganzen Zeitraum. Vorschlag akzeptieren, Zeitraum manuell anpassen — oder einen Leistungszeitraum auf ALLE Baustellen der Periode anwenden.")}</div><LnEinreichungen box={box} lnState={lnState} onOeffnen={(id, name) => (dz ? dz.lesen(id, name) : ansicht.oeffnen(id, name))} />
            {boxZuGrund(box) && <div className="fns" data-anker="lnb-box-monat-zu" data-id={box.key} style={{ color: lesbar(C.amber) }}><LnIkon name="schloss" />{tt(boxZuGrund(box))}</div>}
            <div className="rowbtns no-print">
              {/* BUGS-947 S155-1 : le hook toaste déjà son propre refus, mais
                  la porte peut jeter avant lui — sans ce `.catch`, le rejet
                  partait en `unhandledrejection`. */}
              {zeigLn && <BoxDateienKnopf stand={dz} id={box.key} />}{zeigLn && <button className="btn-mini green" data-anker="lnb-box-akzeptieren" data-id={box.key} title={((e) => (e ? `${tt("Akzeptiert diesen LN")}: ${e.fname || tt(quelleMeta(e.quelle).label)}` : tt("Vorschlag akzeptieren")))(lnEinreichungen(box, lnState)[0])}
                disabled={boxLaeuft === box.key || zuerst} aria-busy={boxLaeuft === box.key} onClick={() => { setBoxLaeuft(box.key); Promise.resolve(mgmt.boxAkzeptieren(box))
                  .catch((err) => toast && toast(err.message, "err")).finally(() => setBoxLaeuft(null)); }}>{boxLaeuft === box.key ? `${tt("Wird bestätigt …")}` : `✓ ${tt("Vorschlag akzeptieren")}`}</button>}
              {zeigDateien && <button className="btn-mini" data-anker="lnb-box-manuell" data-id={box.key} onClick={() => zeitraumManuellStart(box)}><LnIkon name="kalender" />{tt("Manuell zuordnen")}</button>}
              {zeigLn && <button className="btn-mini" data-anker="lnb-zeitraum-multi" data-id={box.key} onClick={() => alleStart(box)}><LnIkon name="kalender" />{tt("Zeitraum auf alle Baustellen")}</button>}
              {zeigLn && <button className="btn-mini" onClick={() => anrStart(box)}><LnIkon name="schluessel" />{tt("Nach A-Nummer")}</button>}
              {zeigDateien && <button className="linkbtn" onClick={() => lnUploadStart(box)}><LnIkon name="eingang" />{tt("LN selbst hochladen")}</button>}
              {/* Wortlaut 24.07 (14) : depuis la BOX, trois voies —
                  réclamer · piocher dans le Datencenter · déposer soi-même. */}
              {zeigAnfordern && <button className="btn-mini" onClick={() => mgmt.lnAnfordern(box)}>
                <LnIkon name="senden" />{offeneAnfrage(box) ? tt("Erneut erinnern") : tt("LN anfordern")}</button>}
              {zeigDateien && <button className="btn-mini" onClick={() => setDcBox(box)}>
                <LnIkon name="archiv" />{tt("Aus Datencenter zuordnen")}</button>}
            </div>
          </div>}

        {/* Panneau : LN nach A-Nummer anwenden (§139) */}
        {anrZiel === box.key &&
          (() => {
            const liste = anrDerBoxen(boxen);
            const covered = anrVal ? boxenNachAnr(boxen, anrVal, anrImZeitraum ? anrVon : null, anrImZeitraum ? anrBis : null) : [];
            return (
              <div className="ln-panel" data-panel-id={box.key} style={{ borderColor: C.prim }}>
                <div className="ln-panel-t"><LnIkon name="schluessel" />{tt("LN nach A-Nummer zuordnen")}</div>
                <div className="fns">{tt("Die A-Nummer ist der universelle Schlüssel der Baustelle — alle Baustellenboxen mit dieser Auftragsnummer erhalten den LN.")}</div>
                {liste.length
                  ? <JosanWahl className="inp" value={anrVal} onChange={(ev) => setAnrVal(ev.target.value)}>
                      <option value="">{tt("— A-Nummer wählen —")}</option>
                      {liste.map((a) => <option key={a.anr} value={a.anr}>{`${a.anr} · ${a.anzahl} ${tt("Baustellen")}`}</option>)}
                    </JosanWahl>
                  : <div className="hint">{tt("Keine A-Nummer in dieser Woche.")}</div>}
                <label className="fns" style={{ display: "block", margin: "6px 0" }}>
                  <input type="checkbox" checked={anrImZeitraum} onChange={(ev) => setAnrImZeitraum(ev.target.checked)} />
                  {" "}{tt("Nur im Einsatzzeitraum")}
                </label>
                {anrImZeitraum &&
                  <div className="rowbtns">
                    <label className="fns">{tt("Von")} <JosanWahl className="inp" value={anrVon ?? box.vonD} onChange={(ev) => setAnrVon(+ev.target.value)}>
                      {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
                    </JosanWahl></label>
                    <label className="fns">{tt("Bis")} <JosanWahl className="inp" value={anrBis ?? box.bisD} onChange={(ev) => setAnrBis(+ev.target.value)}>
                      {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
                    </JosanWahl></label>
                  </div>}
                <div className="fns" style={{ margin: "4px 0" }}>{tt("Betroffene Baustellen")} ({covered.length}):</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {covered.length
                    ? covered.map((c) => <span key={c.key} className={"wchip " + (c.vollGedeckt ? "green" : "amber")}>
                        <LnIkon name="baustelle" />{c.title} · {c.gedeckteTage.length} {tt("Tage")}{!c.vollGedeckt ? " ⚠" : ""}</span>)
                    : <span className="fns">{tt("Keine Baustelle mit dieser A-Nummer")}</span>}
                </div>
                <div className="rowbtns no-print" style={{ marginTop: 6 }}>
                  {/* S38 — deux refus distincts : pas de A-Nummer choisie
                      (phrase de la garde du clic, l.354) ou une A-Nummer qui
                      ne couvre aucune Baustelle (phrase déjà visible). */}
                  <button className="btn-mini green" disabled={!anrVal || !covered.length}
                    title={!anrVal ? tt("Bitte eine A-Nummer wählen")
                      : (!covered.length ? tt("Keine Baustelle mit dieser A-Nummer") : "")}
                    onClick={anrSenden}>
                    ✓ {tt("Auf alle mit A-Nummer anwenden")} ({covered.length})</button>
                  <button className="linkbtn" onClick={() => setAnrZiel(null)}>{tt("Abbrechen")}</button>
                </div>
              </div>);
          })()}

        {/* Panneau : Leistungszeitraum auf alle Baustellen anwenden (§86) */}
        {alleZiel === box.key &&
          (() => {
            const von = aVon ?? box.vonD, bis = aBis ?? box.bisD;
            const covered = boxenImZeitraum(boxen, von, bis);
            return (
              <div className="ln-panel" data-panel-id={box.key} style={{ borderColor: C.prim }}>
                <div className="ln-panel-t"><LnIkon name="kalender" />{tt("Leistungszeitraum einstellen → auf alle Baustellen der Periode")}</div>
                <div className="rowbtns">
                  <label className="fns">{tt("Von")} <JosanWahl className="inp" value={von} onChange={(ev) => setAVon(+ev.target.value)}>
                    {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
                  </JosanWahl></label>
                  <label className="fns">{tt("Bis")} <JosanWahl className="inp" value={bis} onChange={(ev) => setABis(+ev.target.value)}>
                    {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
                  </JosanWahl></label>
                </div>
                <div className="fns" style={{ margin: "4px 0" }}>
                  {tt("Betroffene Baustellen")} ({covered.length}):
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {covered.length
                    ? covered.map((c) => <span key={c.key} className={"wchip " + (c.vollGedeckt ? "green" : "amber")}>
                        <LnIkon name="baustelle" />{c.title} · {c.gedeckteTage.length} {tt("Tage")}{!c.vollGedeckt ? " ⚠" : ""}</span>)
                    : <span className="fns">{tt("Keine Baustelle in diesem Zeitraum")}</span>}
                </div>
                <div className="rowbtns no-print" style={{ marginTop: 6 }}>
                  {/* S38 — SOURCE UNIQUE : la phrase affichée à la place des
                      pastilles quand la période ne couvre aucune Baustelle. */}
                  <button className="btn-mini green" disabled={!covered.length}
                    title={covered.length ? "" : tt("Keine Baustelle in diesem Zeitraum")}
                    onClick={alleSenden}>
                    ✓ {tt("Auf alle anwenden")} ({covered.length})</button>
                  <button className="linkbtn" onClick={() => setAlleZiel(null)}>{tt("Abbrechen")}</button>
                </div>
              </div>);
          })()}

        {/* Panneau : Manuell zuordnen (édition période) */}
        {zeitraumZiel === box.key &&
          <div className="ln-panel" data-panel-id={box.key}>
            <div className="ln-panel-t"><LnIkon name="kalender" />{tt("Leistungszeitraum anpassen")} — {box.title}</div>
            <div className="rowbtns">
              <label className="fns">{tt("Von")} <JosanWahl className="inp" value={mVon ?? box.vonD} onChange={(ev) => setMVon(+ev.target.value)}>
                {tageOpts.map((d) => <option key={d} value={d}>{dLabel(d)}</option>)}
              </JosanWahl></label>
              <label className="fns">{tt("Bis")} <JosanWahl className="inp" value={mBis ?? box.bisD} onChange={(ev) => setMBis(+ev.target.value)}>
                {tageOpts.map((d) => <option key={d} value={d}>{dLabel(d)}</option>)}
              </JosanWahl></label>
            </div>
            <div className="rowbtns">
              <button className="btn-mini" onClick={() => zeitraumManuellSenden(box)}>{tt("Zuordnen")}</button>
              <button className="linkbtn" onClick={() => setZeitraumZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}

        {/* Box déjà zugeordnet : Prüfung « geprüft? » + réassignation (§86) */}
        {!box.needsLn && box.zaehlt &&
          <div className="ln-card-actions no-print">
            <span className="wchip amber">{tt("geprüft?")}</span>
            <span className="fns">{tt("Ist dieser LN der richtigen Baustelle zugeordnet?")}</span>
            {zeigLn && <button className="linkbtn" onClick={() => boxZuordnenStart(box)}>↔ {tt("Anderer Baustelle zuordnen")}</button>}
            {/* ============================================================
                04.09.2026 — LA SORTIE QUI N'EXIGE PLUS UNE AUTRE BAUSTELLE.
                Un Leistungszeitraum confirmé couvre TOUS les jours de la box
                d'un coup. La seule reprise offerte était la réassignation :
                pour défaire une attribution qui n'aurait dû exister nulle
                part, il fallait en désigner une autre. Ce bouton dit ce qui
                est vrai — « ce LN ne couvre pas cette période » — et rend les
                jours à « ohne LN ». Motif obligatoire, rôle habilité, mois
                clos refusé (la porte le dit, l'écran l'affiche).
                ============================================================ */}
            {box.bestaetigt && darfEntscheidungZurueck && zrZurueckZiel !== box.key &&
              <button className="linkbtn" data-anker="lnb-box-zuordnung-aufheben" data-id={box.key} onClick={() => { setZrZurueckZiel(box.key); setZrZurueckGrund(""); }}>
                ↩ {tt("Zeitraum-Zuordnung aufheben")}</button>}
          </div>}

        {zrZurueckZiel === box.key &&
          <div className="ln-panel">
            <div className="ln-panel-t">↩ {tt("Zeitraum-Zuordnung aufheben")}</div>
            <div className="fns">{tt("Die Tage dieses Zeitraums gelten wieder als „ohne LN“. Der Nachweis selbst bleibt erhalten.")}</div>
            <input className="inp" value={zrZurueckGrund} placeholder={tt("Grund (Pflicht)")}
              onChange={(ev) => setZrZurueckGrund(ev.target.value)} />
            <div className="rowbtns">
              <button className="btn-mini" disabled={!zrZurueckGrund.trim()} onClick={async () => {
                try {
                  await mgmt.boxZuordnungAufheben(box, zrZurueckGrund, drole || null,
                    (data.stammdaten && data.stammdaten.schreibrechte) || null);
                  setZrZurueckZiel(null); setZrZurueckGrund("");
                } catch (err) { toast && toast(err.message, "err"); }
              }}>{tt("Zurücknehmen")}</button>
              <button className="linkbtn" onClick={() => setZrZurueckZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}

        {/* Panneau : réassigner la box à une autre Baustellenbox */}
        {boxZuordZiel === box.key &&
          (() => {
            const ziele = (boxen || []).filter((b) => b.zaehlt && b.key !== box.key);
            return (
              <div className="ln-panel">
                <div className="ln-panel-t">↔ {tt("An welche Baustelle gehört dieser LN?")}</div>
                {ziele.length
                  ? <JosanWahl className="inp" value={boxZielKey} onChange={(ev) => setBoxZielKey(ev.target.value)}>
                      {ziele.map((z) => <option key={z.key} value={z.key}>
                        {`${z.title} · ${z.von ? dateLabel(z.von) : ""}${z.bisD !== z.vonD ? "–" + (z.bis ? dateLabel(z.bis) : "") : ""}${!z.needsLn ? " ✓" : ""}`}
                      </option>)}
                    </JosanWahl>
                  : <div className="hint">{tt("Keine andere Baustelle in dieser Woche.")}</div>}
                <div className="rowbtns">
                  {/* S38 — même refus, même phrase que le panneau jumeau. */}
                  <button className="btn-mini" disabled={!ziele.length}
                    title={ziele.length ? "" : tt("Keine andere Baustelle in dieser Woche.")}
                    onClick={() => boxZuordnenSenden(box)}>{tt("Verschieben")}</button>
                  <button className="linkbtn" onClick={() => setBoxZuordZiel(null)}>{tt("Abbrechen")}</button>
                </div>
              </div>);
          })()}{zwillingEinsAn() && <VerbundenKnopf an objekt={{ art: "ln", baustelle: box.title, weekTag: String(box.key).split("|")[0] }} />}
      </div>);
  }
