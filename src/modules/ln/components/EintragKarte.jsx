// ============================================================
//  LN · la carte d'un Baustellen-Tag (EintragCard) — sortie de LnManagementView.jsx TELLE QUELLE (M9, 03.12, lot LN-STRUKTUR A, extraction neutre ;
//  ordre de la propriétaire via M3 : « Le module LN est trop touffu… mieux structuré »).
//  Le corps est celui d'hier, à l'octet : la carte était une fermeture sur l'état de la vue ; elle reçoit maintenant cet
//  état dans `ctx` (mêmes noms), et la vue l'appelle comme avant (`EintragCard(e)`). Aucun hook ici : c'est une
//  fonction de rendu, appelée pendant le rendu de la vue — même arbre React, mêmes clés, mêmes gestes, mêmes droits.
// ============================================================
import { ABLEHNUNG_GRUENDE, reZuordnungZiele, sakraZiele } from "../management.js";
import { C } from "../../../styles.js";
import { DAYS_S, dateLabel } from "../../../lib/dates.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import KlaerungFristChip from "./KlaerungFristChip.jsx";
import { LN_ART, lnArtKarteAus, lnArtWirksam } from "../../../lib/lnPapier.js";
import { LN_STATUS_META, lnRecAkzeptiert } from "../logic.js";
import { klaerungRepository, klaerungenFuer } from "../klaerung.js";
import { lesbar } from "../../../lib/farbeLesbar.js";
import { lnArtSetzen } from "../managementRepository.js";
import { tt } from "../../../i18n.js"; import LnIkon from "./LnIkon.jsx";   // M13 (04.12) format LN : les icônes du module à la place des emoji (règle 9)

/** la carte d'un Baustellen-Tag (EintragCard) ; `ctx` : l'état et les gestes de LnManagementView (mêmes noms qu'hier). */
export function eintragKarte(e, ctx) {
  const { nichtLesbar, CHIP, ContactActions, QuelleChip, ablehnZiel, ablehnenSenden, ablehnenStart, akteur, akzeptieren, alleKlaerungen, darfEntscheidungZurueck, darfLnSchreiben, data, dateiLoeschenFragen, dateienVon, drole, entkGrund, entkZiel, entschLaeuft, entschVon, fokusKey, fokusRef, geoeffnet, grundId, klaerDateien, klaerTxt, klaerZiel, korrKlaer, lauf, lnArtKarte, lnPapierAn, lnState, lnUploadStart, loescheEntsch, mgmt, mussOeffnen, note, oeffnen, reZuText, schreibTxt, schreibZiel, schreibenSenden, schreibenStart, setAblehnZiel, setEntkGrund, setEntkZiel, setGrundId, setKlaerDateien, setKlaerDcOffen, setKlaerTxt, setKlaerZiel, setKorrKlaer, setLnArtKarte, setNote, setSchreibTxt, setSchreibZiel, setZielKey, setZuordZiel, setZurueckGrund, setZurueckZiel, setzeEntsch, toast, ungelesen, week, zeigDateien, zeigLn, zielKey, zuordZiel, zuordnenSenden, zuordnenStart, zurueckGrund, zurueckZiel } = ctx;
    const meta = LN_STATUS_META[e.lnStatus] || LN_STATUS_META.angefordert;
    const chip = CHIP[e.lnStatus] || "amber";
    const ziele = zuordZiel === e.key ? reZuordnungZiele(week, e, lnState, data.stammdaten) : [];
    // Destinataire(s) de « écrire au Sakra » (Wortlaut §114 : les Sakra de la
    // team ; la ganze Team seulement si aucun Sakra).
    const zz = sakraZiele(e);
    const empfLabel = zz.anTeam
      ? `${tt("an ganze Team (kein Sakra)")}: ${zz.ziele.join(", ") || "—"}`
      : `${tt("an Sakra")}: ${zz.ziele.join(", ")}`;
    const fokus = fokusKey && fokusKey === e.key;
    return (
      <div key={e.key} data-such-key={"tag:" + e.key} className="ln-card" ref={fokus ? fokusRef : null}
        style={fokus ? { outline: `2px solid ${C.amber}`, outlineOffset: 2, borderRadius: 10 } : undefined}>
        {fokus && <div className="hint" style={{ color: lesbar(C.amber), fontWeight: 700 }}>
          ↳ {tt("Aus der Benachrichtigung geöffnet")}</div>}
        <div className="ln-card-h">
          <span className="ln-card-tag">{tt(DAYS_S[e.d])} {e.dd ? dateLabel(e.dd) : ""}</span>
          <b className="ln-card-t"><LnIkon name="baustelle" />{e.title}</b>
          <span className={"wchip " + chip}>{tt(meta.label)}</span>
          <QuelleChip quelle={e.quelle} />
          <span className="grow" />
          {e.needsLn && (e.lnStatus === "eingereicht" ? <span className="wchip amber">{tt("LN noch nicht angenommen")}</span> : <span className="wchip red">{tt("ohne LN")}</span>)}
          {e.needsRe && <span className="wchip amber">{tt("ohne RE")}</span>}
        </div>
        <div className="ln-card-g">
          {e.uhrzeit}{e.kunde && e.kunde !== e.title ? ` · ${e.kunde}` : ""}{e.anr ? ` · ${e.anr}` : ""}
          {e.statusLabel ? ` · ${e.statusLabel}` : ""}
        </div>

        {/* Sakra + contact */}
        <div className="ln-card-z">
          {e.sakra
            ? <span className="ln-sakra"><LnIkon name="person" />{e.sakra}<ContactActions name={e.sakra} tel={e.sakraTel} mail={e.sakraMail} /></span>
            : <span className="fns">{tt("Kein Sakra — ganzes Team")}: {e.team.join(", ") || "—"}</span>}
        </div>

        {/* Ligne Ansprechpartner du Baustelle (Wortlaut §72 : tel/mail cliquables,
            « Kontakt bei fehlendem LN ») */}
        {e.ap && (e.ap.name || e.ap.tel || e.ap.mail) &&
          <div className="ln-card-z ln-ap">
            <LnIkon name="person" />{tt("Ansprechpartner")}: <b>{e.ap.name || "—"}</b>
            <ContactActions name={e.ap.name} tel={e.ap.tel} mail={e.ap.mail} />
            {e.needsLn && e.lnStatus !== "eingereicht" && <span className="fns"> · {tt("Kontakt bei fehlendem LN")}</span>}
          </div>}

        {/* Bandeau de rejet */}
        {e.lnStatus === "abgelehnt" &&
          <div className="ln-abl">
            ✕ {tt("Abgelehnt")}{e.motiv ? `: ${e.motiv}` : ""}
            {e.anzahlAblehnungen >= 2 && <span className="wchip red" style={{ marginLeft: 8 }}>{e.anzahlAblehnungen}{tt("× —")} {tt("Eskalation")}</span>}
            {e.note && <div style={{ fontWeight: 600, marginTop: 3, overflowWrap: "anywhere" }}>„{e.note}“</div>}{/* REV-LN 1111 · P062-6 : une note sans espace reste dans la carte */}
          </div>}
        {e.verdachtFalschZugeordnet && e.lnStatus === "eingereicht" &&
          <div className="hint" style={{ color: lesbar(C.amber) }}>↔ {tt("Vom Sakra evtl. falscher Baustelle zugeordnet — ggf. neu zuordnen.")}</div>}

        {/* Fichiers reçus — Wortlaut 57 : un LN peut porter PLUSIEURS PDF. */}
        {e.fileId &&
          <div className="ln-card-z">
            {dateienVon(e).map((d, di) =>
              <button key={d.fileId || di} className="linkbtn" data-anker="lnb-ouvrir-avant-decider" data-id={d.fileId || e.key} onClick={() => oeffnen(e, d)}>
                {geoeffnet.current.has(d.fileId) ? "✓ " : <LnIkon name="anhang" />}{d.fname || tt("Nachweis ansehen")}</button>)}
            {mussOeffnen(e) && <span className="fns" style={{ color: lesbar(C.amber) }}>
              · {nichtLesbar(e) ? tt("Datei lässt sich nicht öffnen: noch einmal versuchen, ablehnen oder neu anfordern. Annehmen geht erst, wenn sie gelesen ist.") : dateienVon(e).length > 1
                ? `${ungelesen(e).length}/${dateienVon(e).length} ${tt("noch ungelesen")}`
                : tt("zuerst öffnen")}</span>}
          </div>}

        {/* Actions */}
        <div className="ln-card-actions no-print">
          {e.lnStatus === "eingereicht" && <>
            {/* S38 (11.09.2026) — accepter ou refuser un LN est une DÉCISION.
                SOURCE UNIQUE : l'infobulle reprend la phrase déjà visible
                à côté du nom du fichier (« zuerst öffnen »). */}
            {zeigLn && <button className="btn-mini green" disabled={mussOeffnen(e) || entschLaeuft === e.key} aria-busy={entschLaeuft === e.key}
              title={mussOeffnen(e) ? tt("zuerst öffnen") : ""} data-anker="ln.ln-management.akzeptieren" data-ln-management-key={e.key}
              onClick={() => akzeptieren(e)}>✓ {tt(entschLaeuft === e.key ? "Wird gesendet …" : "Akzeptieren")}</button>}
            {zeigLn && <button className="btn-mini red" disabled={(mussOeffnen(e) && !nichtLesbar(e)) || entschLaeuft === e.key}
              title={mussOeffnen(e) && !nichtLesbar(e) ? tt("zuerst öffnen") : ""} data-anker="lnb-ablehnen" data-id={e.key}
              onClick={() => ablehnenStart(e)}>✕ {tt("Ablehnen")}</button>}
            {zeigLn && <button className="linkbtn" data-anker="lnb-box-neu-zuordnen" data-id={e.key} onClick={() => zuordnenStart(e)}>↔ {tt("Neu zuordnen")}</button>}
            {zeigDateien && <button className="linkbtn del" onClick={() => dateiLoeschenFragen(e)} data-anker="ln.ln-management.datei-loeschen" data-ln-management-key={e.key}><LnIkon name="loeschen" />{tt("Datei löschen")}</button>}
          </>}
          {e.needsLn && e.lnStatus !== "eingereicht" && <>
            {/* n°197 : meme trou ici — sans destinataire, le panneau s ouvre
                pour rien et l envoi rend « Kein Mitarbeiter gefunden ». */}
            {zeigLn && <button className="btn-mini" disabled={!zz.ziele.length}
              title={zz.ziele.length ? empfLabel : tt("Niemand ist für diese Baustelle eingeplant — es kann niemand angeschrieben werden.")}
              data-anker="lnb-sakra-anschreiben" data-id={e.key}
              onClick={() => schreibenStart(e)}><LnIkon name={zz.anTeam ? "team" : "mail"} />{zz.anTeam ? tt("Team anschreiben") : tt("Sakra anschreiben")}</button>}
            {!zz.ziele.length &&
              <span className="fns" style={{ color: lesbar(C.red), fontWeight: 700 }}>
                ⚠ {tt("Niemand ist für diese Baustelle eingeplant — es kann niemand angeschrieben werden.")}</span>}
            {zeigLn && <button className="linkbtn" style={{ color: "var(--st-ok)" }} data-anker="lnb-als-erhalten" data-id={e.key} onClick={() => mgmt.alsErhalten(e)}><LnIkon name="telefon" />{tt("per WhatsApp erhalten ✓")}</button>}
          </>}
          {/* ============================================================
              04.09.2026 — UN LN ACCEPTÉ REDEVIENT EXAMINABLE.
              La carte acceptée n'avait plus un seul bouton de reprise : la
              seule existante vivait dans l'écran legacy (`App.jsx:6960`, un
              <select> sans motif, sans trace, sans rôle). Le document redevient
              « à prüfen », le haken tombe, le Sakra est prévenu — et le motif
              reste au Verlauf.
              ============================================================ */}
          {/* 24.09.2026 — « akzeptiert » à l'écran ne veut pas dire accepté
              dans le rec : la croix du plan ou une box confirmée à la main le
              peignent aussi. Le bouton ne s'offre que là où la porte dira oui
              (`lnRecAkzeptiert`, la liste même de akzeptanzZuruecknehmen) ;
              ailleurs l'acceptation se défait là où elle a été posée (la box :
              « ↩ Zeitraum-Zuordnung aufheben »). */}
          {e.lnStatus === "akzeptiert" && darfEntscheidungZurueck && zurueckZiel !== e.key && lnRecAkzeptiert(e.rec) &&
            <button className="linkbtn" data-anker="lnb-akzeptanz-zurueck" data-id={e.key} onClick={() => { setZurueckZiel(e.key); setZurueckGrund(""); }}>
              ↩ {tt("Entscheidung zurücknehmen")}</button>}
          {/* ============================================================
              04.09.2026 — S77 : LA BAUSTELLE A DISPARU, PAS LE NACHWEIS.
              Le bouton voisin ACCUSE (le document est réexaminé, le Sakra
              prévenu) ; celui-ci constate. Deux gestes, deux boutons : les
              confondre reviendrait à faire porter à un homme la faute d'un
              chantier annulé.
              ============================================================ */}
          {/* 24.09.2026 — même règle : `entkoppeln` n'accepte que `geprueft`
              (managementRepository.js), le bouton ne s'offre pas ailleurs. */}
          {e.lnStatus === "akzeptiert" && darfEntscheidungZurueck && entkZiel !== e.key && !!e.rec && e.rec.st === "geprueft" &&
            <button className="linkbtn" onClick={() => { setEntkZiel(e.key); setEntkGrund(""); }}>
              <LnIkon name="kette" />{tt("Baustelle entfallen — entkoppeln")}</button>}
          {e.needsRe && darfLnSchreiben &&
            <button className="linkbtn" style={{ color: "var(--st-ok)" }} disabled={!!reZuText(e)} title={reZuText(e) || undefined} onClick={() => mgmt.reSetzen(e, true, drole || null,
              (data && data.stammdaten && data.stammdaten.schreibrechte) || null)}>€ {tt("RE setzen ✓")}</button>}
          <button className="linkbtn" title={tt("Frage an die Einsatzleitung — Antwort und Entscheidung bleiben an dieser Schicht")}
            data-anker="lnb-klaerung-fragen" data-id={e.key}
            onClick={() => {
              // 16.10.2026 · BUGS-947 S154-7 — LES PIÈCES JOINTES NE SUIVENT
              // PLUS D'UNE SCHICHT À L'AUTRE. `klaerDateien` n'était vidé
              // qu'après un envoi RÉUSSI : des fichiers choisis sur la
              // Schicht A, puis le panneau refermé, repartaient avec la
              // question de la Schicht B — la photo du MAUVAIS Nachweis
              // comme pièce d'un écart.
              setKlaerZiel(klaerZiel === e.key ? null : e.key); setKlaerTxt(""); setKlaerDateien([]);
            }}><LnIkon name="frage" />{tt("Einsatzleitung fragen")}</button>{lnPapierAn && (() => { const art = lnArtWirksam({ karte: lnArtKarte, tag: week.tag, bi: e.bi, nachweis: ((week.blocks || [])[e.bi] || {}).nachweis }); return <span style={{ display: "inline-flex", gap: 6, alignItems: "center", flexWrap: "wrap" }} data-anker="ln.schicht.ln-art"><JosanWahl className="inp" aria-label={tt("LN für diese Schicht")} data-anker="ln.schicht.ln-art.wahl" value={art} onChange={async (ev) => { try { const r = await lnArtSetzen({ tag: week.tag, bi: e.bi, art: ev.target.value, akteur, rolle: drole || null }); setLnArtKarte(lnArtKarteAus(r.ln)); toast && toast(ev.target.value === LN_ART.PAPIER ? tt("LN: Papier — die App bereitet für diese Schicht keinen LN mehr vor") : tt("LN: Vorbereitet — die App bereitet den LN vor")); } catch (err) { toast && toast(tt(err.message), "err"); } }}><option value={LN_ART.VORBEREITET}>{tt("LN: Vorbereitet")}</option><option value={LN_ART.PAPIER}>{tt("LN: Papier")}</option></JosanWahl><button type="button" className="btn btn-sm" data-anker="ln.schicht.ln-hochladen" onClick={() => lnUploadStart({ bi: e.bi, d: e.d, key: e.key, title: e.title, zaehlendTage: [e.d], aktiveTage: [e.d], von: e.dd, bis: e.dd, tage: [{ anr: e.anr || "" }] })}><LnIkon name="anhang" />{tt("LN hochladen")}</button></span>; })()}{/* HOTFIX LN-PAPIER 12.11 (AN, lnb/master/chefin) : choisir le LN de CE Schicht ; déposer le papier reçu (photo ou PDF) sur CE Schicht → « liegt vor » */}
        </div>

        {/* Panneau : reprendre l'acceptation — motif obligatoire, comme partout */}
        {zurueckZiel === e.key &&
          <div className="ln-panel">
            <div className="ln-panel-t">↩ {tt("Entscheidung zurücknehmen")}</div>
            <input className="inp" value={zurueckGrund} placeholder={tt("Grund (Pflicht)")}
              onChange={(ev) => setZurueckGrund(ev.target.value)} />
            <div className="rowbtns">
              <button className="btn-mini" disabled={!zurueckGrund.trim() || entschLaeuft === e.key} aria-busy={entschLaeuft === e.key} onClick={async () => {
                try {
                  await lauf(e, () => mgmt.akzeptanzZurueck(e, zurueckGrund, drole || null,
                    (data.stammdaten && data.stammdaten.schreibrechte) || null));
                  setZurueckZiel(null); setZurueckGrund("");
                } catch (err) { toast && toast(err.message, "err"); }
              }}>{tt(entschLaeuft === e.key ? "Wird gesendet …" : "Zurücknehmen")}</button>
              <button className="linkbtn" onClick={() => setZurueckZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}

        {/* Panneau : découpler (S77) — motif obligatoire, comme partout */}
        {entkZiel === e.key &&
          <div className="ln-panel">
            <div className="ln-panel-t"><LnIkon name="kette" />{tt("Baustelle entfallen — entkoppeln")}</div>
            <div className="fns">{tt("Der Nachweis bleibt gültig und behält seinen Prüfer. Der Haken fällt, damit der Plan keinen Tag mehr abdeckt, den es nicht gibt.")}</div>
            <input className="inp" value={entkGrund} placeholder={tt("Grund (Pflicht)")}
              onChange={(ev) => setEntkGrund(ev.target.value)} />
            <div className="rowbtns">
              <button className="btn-mini" disabled={!entkGrund.trim()} onClick={async () => {
                try {
                  await mgmt.entkoppeln(e, entkGrund, drole || null,
                    (data.stammdaten && data.stammdaten.schreibrechte) || null);
                  setEntkZiel(null); setEntkGrund("");
                } catch (err) { toast && toast(err.message, "err"); }
              }}>{tt("Entkoppeln")}</button>
              <button className="linkbtn" onClick={() => setEntkZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}

        {/* Panneau : Ablehnen (motif standardisé + note) */}
        {ablehnZiel === e.key &&
          <div className="ln-panel">
            <div className="ln-panel-t">✕ {tt("Ablehnungsgrund wählen")}</div>
            <JosanWahl className="inp" value={grundId} onChange={(ev) => setGrundId(ev.target.value)}>
              {ABLEHNUNG_GRUENDE.map((g) => <option key={g.id} value={g.id}>{tt(g.label)}</option>)}
            </JosanWahl>
            <textarea className="inp" rows={2} placeholder={tt("Notiz an die Person (was genau korrigieren?)")}
              value={note} onChange={(ev) => setNote(ev.target.value)} />
            <div className="rowbtns">
              <button className="btn-mini red" disabled={entschLaeuft === e.key} aria-busy={entschLaeuft === e.key} onClick={() => ablehnenSenden(e)}>{tt(entschLaeuft === e.key ? "Wird gesendet …" : "Ablehnen & benachrichtigen")}</button>
              <button className="linkbtn" onClick={() => setAblehnZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}

        {/* Panneau : Neu zuordnen */}
        {zuordZiel === e.key &&
          <div className="ln-panel">
            <div className="ln-panel-t">↔ {tt("An welche Baustelle gehört dieser LN?")}</div>
            {ziele.length
              ? <JosanWahl className="inp" value={zielKey} onChange={(ev) => setZielKey(ev.target.value)}>
                  {ziele.map((z) => <option key={z.key} value={z.key}>
                    {`${tt(DAYS_S[z.d])} ${z.dd ? dateLabel(z.dd) : ""} · ${z.title}${z.hatLn ? " ✓" : ""}`}
                  </option>)}
                </JosanWahl>
              : <div className="hint">{tt("Keine andere Baustelle in dieser Woche.")}</div>}
            <div className="rowbtns">
              {/* S38 — SOURCE UNIQUE : la phrase du `hint` qui remplace le
                  sélecteur quand il n'y a nulle part où déplacer. */}
              <button className="btn-mini" disabled={!ziele.length}
                title={ziele.length ? "" : tt("Keine andere Baustelle in dieser Woche.")}
                onClick={() => zuordnenSenden(e)}>{tt("Verschieben")}</button>
              <button className="linkbtn" onClick={() => setZuordZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}

        {/* Fil de clarification (Bloc 4.3) : question → réponse → décision, sur LA Schicht */}
        {(() => {
          const faeden = klaerungenFuer(alleKlaerungen, { weekTag: week.tag, bi: e.bi, tag: e.d });
          if (!faeden.length && klaerZiel !== e.key) return null;
          return (<div className="ln-panel">
            {faeden.map((k) => (
              <div key={k.id} className="fns" style={{ marginBottom: 6 }}>
                <div><b><LnIkon name="frage" />{k.von}:</b> {k.frage}</div>
                {k.antwort && <div><b><LnIkon name="chat" />{k.antwortVon}:</b> {k.antwort}</div>}
                {k.entscheidung && <div><b>✓ {k.entschiedenVon}:</b> {k.entscheidung}</div>}
                {/* 04.09.2026 — LE BOUTON QUI NE COÛTAIT AUCUNE PORTE (audit
                    ENTSCHEIDUNGEN §2) : `klaerungRepository.abschliessen` n'a
                    JAMAIS eu de garde de statut — elle réécrit la décision et
                    trace `vorher: "abgeschlossen"`. Seul l'écran enfermait le
                    fil : il n'offrait le bloc que sur « beantwortet ». Une
                    décision finale posée trop vite restait la vérité du dossier.
                    Le rôle habilité peut désormais la corriger, ici même. */}
                {(k.status === "beantwortet"
                  || (k.status === "abgeschlossen" && darfEntscheidungZurueck && korrKlaer === k.id)) &&
                  <div className="rowbtns no-print" style={{ marginTop: 4 }} data-anker="lnb-klaerung-reponse-cloture" data-id={k.id}>
                    <input className="inp w-text" placeholder={tt("Finale Entscheidung …")}
                      value={entschVon(k.id)} onChange={(ev) => setzeEntsch(k.id, ev.target.value)} />
                    <button className="btn-mini" disabled={!entschVon(k.id).trim()}
                      title={entschVon(k.id).trim() ? "" : tt("Finale Entscheidung …")}
                      onClick={async () => {
                      // n°159 — un fil se signe d'un NOM, pas d'une qualité. Le
                      // libellé de rôle passait dans `entschiedenVon` et dans
                      // la trace, et `tt()` l'aurait de plus traduit : sur un
                      // poste turc la décision aurait porté un mot turc. C'est
                      // la personne de la session (`akteur`) qui décide.
                      const txt = entschVon(k.id).trim();
                      if (!txt) return;
                      try { await klaerungRepository.abschliessen(k.id, txt, akteur); loescheEntsch(k.id); setKorrKlaer(null); toast(tt("Klärung abgeschlossen ✓")); }
                      catch (err) { toast(err.message, "err"); }
                    }}>{tt("Abschließen")}</button>
                    {korrKlaer === k.id &&
                      <button className="linkbtn" onClick={() => setKorrKlaer(null)}>{tt("Abbrechen")}</button>}
                  </div>}
                {k.status === "abgeschlossen" && darfEntscheidungZurueck && korrKlaer !== k.id &&
                  <button className="linkbtn no-print" onClick={() => { setKorrKlaer(k.id); setzeEntsch(k.id, k.entscheidung || ""); }}>
                    ↩ {tt("Korrigieren")}</button>}
                {k.status === "offen" && <span className="wchip amber">{tt("wartet auf die Einsatzleitung")}</span>}<KlaerungFristChip k={k} />{/* L3 v2 (C11) : ln:klaerung_frist_1130 */}
              </div>))}
            {klaerZiel === e.key &&
              <div className="rowbtns no-print">
                <textarea className="inp" rows={2} style={{ flex: 1 }}
                  placeholder={tt("Frage an die Einsatzleitung — z. B. „Laut LN 5 Mann, geplant 4 — wer war der Fünfte?“")}
                  value={klaerTxt} onChange={(ev) => setKlaerTxt(ev.target.value)} />
                <button className="btn-mini" onClick={() => setKlaerDcOffen(true)}>
                  <LnIkon name="anhang" />{tt("Datei anhängen")}{klaerDateien.length ? ` (${klaerDateien.length})` : ""}</button>
                <button className="btn-mini" onClick={async () => {
                  try {
                    await klaerungRepository.fragen({ ref: { weekTag: week.tag, bi: e.bi, tag: e.d },
                      baustelle: e.title, frage: klaerTxt, dateien: klaerDateien }, akteur);
                    setKlaerZiel(null); setKlaerDateien([]);
                    toast(tt("Frage gestellt — die Einsatzleitung ist benachrichtigt."));
                  } catch (err) { toast(err.message, "err"); }
                }}>{tt("Fragen")}</button>
                {/* BUGS-947 S154-7 : Abbrechen vide aussi la liste des pièces. */}
                <button className="linkbtn" onClick={() => { setKlaerZiel(null); setKlaerDateien([]); }}>{tt("Abbrechen")}</button>
              </div>}
          </div>);
        })()}

        {/* Panneau : Sakra anschreiben */}
        {schreibZiel === e.key &&
          <div className="ln-panel">
            <div className="ln-panel-t"><LnIkon name="senden" />{tt("Nachricht")} {empfLabel}</div>
            <textarea className="inp" rows={2} placeholder={tt("Standard: „LN fehlt — bitte hochladen.“ · oder eigenen Text")}
              value={schreibTxt} onChange={(ev) => setSchreibTxt(ev.target.value)} />
            <div className="rowbtns">
              <button className="btn-mini" onClick={() => schreibenSenden(e)}>{tt("Senden")}</button>
              <button className="linkbtn" onClick={() => setSchreibZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}
      </div>);
  }
