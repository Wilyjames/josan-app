// ============================================================
//  SakraLnBereich — Bereich « Leistungsnachweise » du Konto Sakra
//  (P4, cahier §12). Mobile-first. Chaque Schicht du Sakra affiche
//  son statut LN (angefordert / eingereicht / abgelehnt+Motiv /
//  akzeptiert) ; upload photo/PDF → einreichen ; après un rejet, un
//  bandeau rouge (motif + note du LN-Managers) et « Korrigieren &
//  neu hochladen ». Notification récapitulative à l'ouverture.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { dateLabel, DAYS_S } from "../../../lib/dates.js";
// 23.10.2026 · Wortlaut de Proprietaire — « tout ce qui est upload dans l app doit
// pouvoir etre visible etreouvrable..lorsquon clik dessus ». Le clic sur un
// Nachweis deja depose TELECHARGEAIT en silence : le Sakra ne revoyait jamais
// la piece qu il avait envoyee. Le geste est celui de la maison, une fois.
import { useDateiAnsicht } from "../../../components/dateiAnsicht.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
// 23.10.2026 · Wortlaut de Proprietaire — « uniquement et exclusivement en pdf ».
// L'autorite du format est unique ; cet ecran ne recopie pas la regle.
import { PDF_ACCEPT, nurPdfPruefen } from "../../../lib/dokument/nurPdf.js"; import { lnFotosAlsPdf, lnFotoPdfAn, LN_FOTO_ACCEPT } from "../../../lib/lnPapier.js";   /* P75 · QCM D9 (ln:foto_pdf) */
// n°310 (famille (ii), Wortlaut 162) : le mot du verrou vient de son
// autorite unique — roles.js l. 400-402.
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";
// 04.09.2026 — « entfernen » retirait un justificatif de paie au premier clic.
import { frage } from "../../../lib/frage.js";
// S88 — un dépôt de Leistungsnachweis en cours interdit la bascule de build.
import { eingabeBeginnt } from "../../pwa/neue-version.js";
import { LN_STATUS_META, sakraZeitraum, LN_EINHEIT_REGEL } from "../logic.js";
import { useSakraLn } from "../hooks.js"; import { lnLohnWirkungText } from "../lnMonatSperre.js"; import { anzeigeTag } from "../../../lib/dates.js";   // n°211
import { sakraLnGruppen, sakraLnGruppenTitel } from "../sakraLnGruppen.js"; import SakraLnSuivi from "./SakraLnSuivi.jsx"; import { lnSuiviV2An, suiviZeitraum } from "../sakraLnSuivi.js";   // AUD-D08-418 (05.11.2026) : les cartes se rangent par période
import DatumFeld from "../../../components/DatumFeld.jsx"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { LN_KEY } from "../repository.js"; import { wortOderWartet, wartetInSchlange } from "../../../lib/ehrlicheRueckmeldung.js";   // T28 (12.11) : la panne n'est pas « rien »

// MA-TELEFON 23.12 : ohne Netz sagt der Schirm, dass der Nachweis auf dem Telefon liegt — nicht « hochgeladen — danke! ».
const LN_WARTET = "Kein Netz — dein Leistungsnachweis liegt auf dem Telefon und geht von allein raus.";

//  `nurLesen` (n°303 · Wortlaut 162) — le bilan, les réclamations et les
//  Nachweise déjà déposés restent LUS et ouvrables ; déposer, remplacer ou
//  retirer un Leistungsnachweis au nom du salarié ne se fait pas ici.
export default function SakraLnBereich({ data, name, toast, onSync, onZurueck, nurLesen = false, antraege = null }) {
  const { laedt, eintraege, nichtMoeglich = [], bilanz, einreichen, entfernen } = useSakraLn(data, name, { onSync, antraege });   // E5 4b : les Anträge du salarié, comme « Heute »
  const fileRef = useRef();
  const [ziel, setZiel] = useState(null);   // eintrag ciblé par le sélecteur de fichier
  const [busy, setBusy] = useState("");      // key en cours d'upload

  // ---- S88 : tant qu'un Nachweis est en cours de dépôt, le sol ne bouge
  //      pas. La bascule d'un nouveau build (Service Worker) et le
  //      rechargement automatique d'un chunk périmé attendent tous deux
  //      cette déclaration — voir `modules/pwa/neue-version.js`.
  useEffect(() => {
    if (!ziel && !busy) return undefined;
    return eingabeBeginnt("ln:sakra:" + (name || "?"));
  }, [ziel, busy, name]);

  // ---- Notification récapitulative à l'ouverture (une fois) ----
  const gemeldet = useRef(false);
  useEffect(() => {
    if (gemeldet.current || laedt) return;
    gemeldet.current = true;
    if (!toast) return;
    if (bilanz.abgelehnt > 0)
      toast(`❗ ${bilanz.abgelehnt} ${tt("Leistungsnachweis(e) abgelehnt — bitte korrigieren")}`, "warn");
    else if (bilanz.angefordert > 0)
      toast(`📄 ${bilanz.angefordert} ${tt("Leistungsnachweis(e) angefordert — bitte hochladen")}`);
  }, [laedt]); // eslint-disable-line react-hooks/exhaustive-deps

  // Wortlaut 57 (04.08) : « le sakra doit pouvoir upload plusieus pdf pour un
  // leistungsnachweise » — tous les fichiers choisis partent sur le MÊME rec.
  // n°61 (04.08) : « le sakra upload un LN met le zeitraum » — la période
  // couverte par le Nachweis, par défaut le jour de la Schicht. À
  // l'acceptation, le LN-Management pose le haken sur TOUT ce Zeitraum.
  const [zr, setZr] = useState({}); // { key: { von, bis } } — MOD-LN 1111 · 1 : rangée DÉJÀ retournée (sakraZeitraum), les champs montrent ce qui part
  const zeitraumVon = (e) => sakraZeitraum(e, zr[e.key]);

  const dateiWaehlen = async (ev) => {
    const fs = Array.from(ev.target.files || []);
    ev.target.value = "";
    if (!fs.length || !ziel) { setZiel(null); return; }
    setBusy(ziel.key);
    try {
      // 23.10.2026 — LE FORMAT SE JUGE AVANT QUE QUOI QUE CE SOIT PARTE.
      // L'attribut `accept` ci-dessous n'est pas une garde : le
      // glisser-deposer et un sélecteur de téléphone passent à côté de lui.
      // Et le nom ne juge rien — un `.jpg` renommé `.pdf` arrive ici AVEC le
      // type MIME d'un PDF (voir l'en-tête de `lib/dokument/nurPdf.js`).
      const pdfs = await lnFotosAlsPdf(fs); await nurPdfPruefen(pdfs);   // P75 · QCM D9 : sous AN ln:foto_pdf, une photo devient PDF avant ; AUS : fs tel quel
      const ein = await einreichen(ziel, pdfs, zeitraumVon(ziel)); const zu = ein && ein.lohnMonatZu ? lnLohnWirkungText(ein.lohnMonatZu) : ""; // R3.5.1 L-B1 (Inhaber-Entscheid 28.10 11:40Z) : Lohnmonat clos → le DIRE, pas de « danke! » sans effet
      toast && toast(zu ? `${tt("Leistungsnachweis hochgeladen")} · ${tt(zu)}` : fs.length > 1 && !wartetInSchlange("state:ln")
        ? `${fs.length} ${tt("Dateien hochgeladen — ein Leistungsnachweis")}`
        : tt(wortOderWartet("Leistungsnachweis hochgeladen — danke!", "state:ln", LN_WARTET)));
    } catch (err) {
      // Le refus se NOMME, et dans la langue du lecteur : la phrase est une
      // clef, le nom du fichier se dit à côté d'elle.
      toast && toast(tt(err.message) + (err.datei ? ` · ${err.datei}` : ""), "err");
    }
    setBusy(""); setZiel(null);
  };

  const hochladen = (eintrag) => {
    if (nurLesen) return toast && toast(tt(MA_ANSICHT_SPERRWORT), "warn");
    setZiel(eintrag);
    setTimeout(() => fileRef.current && fileRef.current.click(), 0);
  };

  //  LA PIECE SE REGARDE, elle ne tombe plus dans le dossier des
  //  telechargements : `DateiVorschau` montre les PDF dans un cadre et nomme
  //  ce qu elle ne peut pas montrer. Le refus de lecture se dit (hook).
  const ansicht = useDateiAnsicht({ toast });
  const oeffnen = (eintrag) => ansicht.oeffnen(eintrag.fileId, eintrag.fname || tt("Leistungsnachweis"));

  // ============================================================
  //  04.09.2026 — CE QUI PART EST UNE PIÈCE DE PAIE.
  //  `lnRepository.entfernen` fait `delete neu[key]` puis `sSet` (repository.js
  //  l. 162-164) : le Nachweis ne tombe dans AUCUNE corbeille. Ce n'est pas le
  //  🗑 du LN-Management, qui met le fichier au Papierkorb et le rend — ici,
  //  la preuve d'une journée de travail disparaît. Le mot d'irréversibilité
  //  est donc DÛ, et le mot à taper avec lui : taper « LÖSCHEN » est un acte
  //  volontaire, un doigt distrait sur un téléphone ne l'est pas.
  // ============================================================
  const zuruecknehmen = async (eintrag) => {
    if (nurLesen) return toast && toast(tt(MA_ANSICHT_SPERRWORT), "warn");
    const namen = (eintrag.dateien || []).map((d) => d.fname).filter(Boolean);
    const zeit = eintrag.rec && eintrag.rec.zeitraum;
    // La boîte rend `{ ok, text }` dès qu'elle capture un texte : c'est le
    // contrat de `frage()` (lib/frage.js), et un objet est toujours vrai — le
    // tester comme un booléen laisserait passer une ANNULATION.
    const antwort = await frage({
      gefahr: true,
      titel: tt("Nachweis-Datei wirklich entfernen?"),
      text: [
        eintrag.baustelle || tt("Schicht"),
        namen.length ? namen.join(" · ") : (eintrag.fname || tt("Datei")),
        zeit && zeit.von
          ? `${tt("Zeitraum")}: ${suiviZeitraum(zeit)}`
          : (eintrag.dd ? `${tt(DAYS_S[eintrag.d])} ${dateLabel(eintrag.dd)}` : ""),
      ].filter(Boolean).join(" · "),
      details: tt("Dieser Schritt ist unwiderruflich."),
      wort: tt("LÖSCHEN"),
      okLabel: tt("Ja, entfernen"),
      // 17.09.2026 (Gate Sweep ⑤) — LE MOTIF PART AVEC LA PIÈCE. Ce qui
      // disparaît ici est la preuve d'une journée de travail : le journal dit
      // déjà QUOI et QUI, il lui manquait POURQUOI — la seule chose qu'un
      // lecteur ne peut pas reconstituer six mois plus tard.
      eingabe: { label: tt("Grund"), pflicht: true, platzhalter: tt("z. B. falsche Datei hochgeladen") },
    });
    if (!antwort || !antwort.ok) return;
    let r; try { r = await entfernen(eintrag, String(antwort.text || "").trim()); } catch (err) { return toast && toast(tt((err && err.message) || "Aktion fehlgeschlagen"), "err"); }   // MOD-LN 1111 · 2 : la porte JETTE son refus — il se dit, la boîte ne se ferme plus sur un silence
    if (r && r.verweigert) toast && toast(tt("Bereits geprüft — kann nicht entfernt werden"), "warn");
    else toast && toast(tt("Upload entfernt"));
  };

  return lnSuiviV2An() ? <SakraLnSuivi laedt={laedt} eintraege={eintraege} nichtMoeglich={nichtMoeglich} busy={busy} nurLesen={nurLesen} zr={zr} setZr={setZr} zeitraumVon={zeitraumVon} hochladen={hochladen} zuruecknehmen={zuruecknehmen} oeffnen={oeffnen} onZurueck={onZurueck} regel={LN_EINHEIT_REGEL} hinweis={lnFotoPdfAn() ? tt("Zu jeder Schicht, in der du Sakra bist, wird dein Leistungsnachweis angefordert. Lade ihn als PDF-Datei oder als Foto hoch — ein Foto wird auf dem Gerät in ein PDF umgewandelt; das LN-Management prüft und hakt den LN auf der Baustelle ab.") : tt("Zu jeder Schicht, in der du Sakra bist, wird dein Leistungsnachweis angefordert. Lade ihn als PDF-Datei hoch — nur PDF wird angenommen; das LN-Management prüft und hakt den LN auf der Baustelle ab.")} leer={<LeerOderFehlerSchalter quelle={LN_KEY}><div className="empty">{tt("Für dich als Sakra sind aktuell keine Schichten mit Leistungsnachweis geplant.")}</div></LeerOderFehlerSchalter>} datei={<input ref={fileRef} type="file" accept={lnFotoPdfAn() ? LN_FOTO_ACCEPT : PDF_ACCEPT} multiple style={{ display: "none" }} onChange={dateiWaehlen} />} vorschau={ansicht.datei && <DateiVorschau file={ansicht.datei} name={ansicht.datei.name} onClose={ansicht.schliessen} />} /> : (   /* HF21 (17.11.2026) : le suivi v2 sous ui:ma_ln_suivi_v2 — mêmes données, mêmes gestes ; éteinte, l'écran ci-dessous, mot pour mot */
    <div className="kf-bereich">
      <div className="kf-head no-print">
        {onZurueck && <button className="linkbtn" onClick={onZurueck}>‹ {tt("Zurück zu den Anträgen")}</button>}
      </div>

      {/* ---- Récapitulatif ---- */}
      <div className={"kf-saldo" + (bilanz.offen > 0 ? " neg" : "")}>
        <div className="kf-saldo-l">
          <span className="lbl" style={{ margin: 0 }}>⭐ {tt("Leistungsnachweise")}</span>
          <b className="kf-saldo-v">{bilanz.offen > 0 ? bilanz.offen : "✓"}</b>
          <span className="kf-saldo-h">
            {bilanz.offen > 0
              ? tt("offene Nachweise — bitte hochladen bzw. korrigieren")
              : tt("Alles erledigt — keine offenen Leistungsnachweise.")}
          </span>
        </div>
        {/* 04.11.2026 · AUD-D08-422 : la règle d'unité, dite comme au LN-Management — un Nachweis peut couvrir
            plusieurs Schichten (son Zeitraum ci-dessous) ; seules les Schichten passées ou du jour sont demandées. */}
        <p className="kf-saldo-h" data-anker="ln-sakra.einheit">{tt(LN_EINHEIT_REGEL)}</p>
      </div>

      <div className="kf-liste">
        {laedt && <div className="hint">{tt("Wird geladen …")}</div>}
        {!laedt && !eintraege.length &&
          <LeerOderFehlerSchalter quelle={LN_KEY}><div className="empty">{tt("Für dich als Sakra sind aktuell keine Schichten mit Leistungsnachweis geplant.")}</div></LeerOderFehlerSchalter>}

        {sakraLnGruppen(eintraege).map((g) => <section key={g.key} className="kf-gruppe" data-anker="ln-sakra.periode"><div className="kf-gruppe-h fns"><b>🛠 {g.baustelle || tt("Schicht")}</b> · {sakraLnGruppenTitel(g)} · {g.eintraege.length} {tt(g.eintraege.length === 1 ? "Schicht" : "Schichten")}{g.offen ? ` · ${g.offen} ${tt("offen")}` : ""}</div>{g.eintraege.map((e) => {   // AUD-D08-418 (05.11.2026) : un Nachweis je Baustelle und Zeitraum — le groupe dit la période, chaque carte garde son geste
          const meta = LN_STATUS_META[e.status] || LN_STATUS_META.angefordert;
          const laueft = busy === e.key;
          return (
            <div key={e.key} className={"kf-item " + meta.farbe}>
              <div className="kf-item-h">
                <b className="kf-item-t">🛠 {e.baustelle || tt("Schicht")}</b>
                <span className={"kf-chip " + meta.farbe}>{meta.ic} {tt(meta.label)}</span>
                <span className="kf-item-d">{e.dd ? `${tt(DAYS_S[e.d])} ${dateLabel(e.dd)}` : ""}</span>
              </div>
              <div className="kf-item-g">
                {e.uhrzeit || ""}{e.funktion ? ` · ${e.funktion}` : ""}{e.kunde ? ` · ${e.kunde}` : ""}
              </div>

              {/* Bandeau de rejet — motif + note du LN-Managers */}
              {e.status === "abgelehnt" &&
                <div className="kf-abl">
                  ✕ {tt("Abgelehnt")}{e.motiv ? `: ${e.motiv}` : ""}
                  {e.note && <div style={{ fontWeight: 600, marginTop: 3 }}>„{e.note}“</div>}
                </div>}

              {/* Fichiers déposés (Wortlaut 57 : un LN peut porter PLUSIEURS PDF) */}
              {(e.dateien || []).length > 0 &&
                <div className="kf-item-z">
                  {(e.dateien || []).map((d, i) =>
                    <button key={d.fileId || i} className="linkbtn"
                      onClick={() => oeffnen(d)}>📎 {d.fname || `${tt("Nachweis")} ${i + 1}`}</button>)}
                </div>}

              {/* n°61 : le Zeitraum du Nachweis — saisi par le Sakra. */}
              {["angefordert", "abgelehnt", "eingereicht"].includes(e.status) &&
                <div className="kf-item-z no-print">
                  <span className="fns">{tt("Zeitraum des Nachweises")}:</span>
                  <DatumFeld className="inp mini" readOnly={nurLesen} disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}
                    value={(zr[e.key] && zr[e.key].von) || (zeitraumVon(e) || {}).von || ""}
                    onChange={(ev) => setZr((s2) => ({ ...s2, [e.key]: sakraZeitraum(e, { ...(s2[e.key] || {}), von: ev.target.value }) || {} }))}/>
                  <span className="fns">→</span>
                  <DatumFeld className="inp mini" readOnly={nurLesen} disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}
                    value={(zr[e.key] && zr[e.key].bis) || (zeitraumVon(e) || {}).bis || ""}
                    onChange={(ev) => setZr((s2) => ({ ...s2, [e.key]: sakraZeitraum(e, { ...(s2[e.key] || {}), bis: ev.target.value }) || {} }))}/>
                  {e.rec && e.rec.zeitraum && <span className="fns">({tt("eingereicht")}: {suiviZeitraum(e.rec.zeitraum)})</span>}
                </div>}

              {/* n°207 : une journée éteinte SANS qu'il y ait touché doit dire
                  par quoi. Sinon il croit à un oubli de l'app — ou redépose. */}
              {e.gedecktVon && e.rec && e.rec.zeitraum &&
                <div className="fns">✓ {tt("Durch den Nachweis dieser Baustelle abgedeckt")} ({suiviZeitraum(e.rec.zeitraum)})</div>}

              {/* Actions selon statut */}
              <div className="kf-item-z no-print">
                {e.status === "angefordert" &&
                  <button className="btn-prim" disabled={laueft || nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => hochladen(e)}>
                    {laueft ? tt("Wird hochgeladen …") : `📤 ${tt("Leistungsnachweis hochladen")}`}
                  </button>}

                {e.status === "abgelehnt" &&
                  <button className="btn-prim" disabled={laueft || nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => hochladen(e)}>
                    {laueft ? tt("Wird hochgeladen …") : `🔄 ${tt("Korrigieren & neu hochladen")}`}
                  </button>}

                {e.status === "eingereicht" && <>
                  <span className="kf-vh">⏳ {tt("Wird vom LN-Management geprüft")}</span>
                  <button className="linkbtn" disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => hochladen(e)}>{tt("neu hochladen")}</button>
                  <button className="linkbtn warn" disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => zuruecknehmen(e)}>{tt("entfernen")}</button>
                </>}

                {e.status === "akzeptiert" &&
                  <span className="ln-ok">✓ {tt("Akzeptiert — LN auf der Baustelle gesetzt")}</span>}
              </div>
            </div>
          );
        })}</section>)}
      </div>

      {/* 07.11 « ln-nur-bestaetigt » (Proprietaire, Team v27 / MA-App v9) : un LN seulement pour une Schicht gearbeitet
          ET bestätigt. Les autres se DISENT, avec leur raison — jamais un bouton qui échoue. */}
      {!laedt && nichtMoeglich.length > 0 &&
        <section className="kf-gruppe" data-anker="ln-sakra.nicht-moeglich">
          <div className="kf-gruppe-h fns"><b>⛔ {tt("Nicht möglich")}</b> · {nichtMoeglich.length} {tt(nichtMoeglich.length === 1 ? "Schicht" : "Schichten")}</div>
          {nichtMoeglich.map((n) => (
            <div key={n.key} className="kf-item grau" data-anker={"ln-sakra.nicht-moeglich." + n.grund}>
              <div className="kf-item-h"><b>{n.baustelle || tt("Schicht")}</b> <span className="fns">{anzeigeTag(n.datum)}{n.uhrzeit ? " · " + n.uhrzeit : ""}</span></div>
              <div className="fns">{tt(n.text)}</div>
            </div>
          ))}
        </section>}

      {/* Wortlaut 57 : `multiple` — plusieurs PDF pour UN Leistungsnachweis.
          23.10.2026 — et PLUS DE PHOTO : « uniquement et exclusivement en
          pdf ». L'`accept` vient de l'autorité du format, il ne se réécrit
          pas ici ; il ne garde rien non plus (`dateiWaehlen` garde). */}
      <input ref={fileRef} type="file" accept={lnFotoPdfAn() ? LN_FOTO_ACCEPT : PDF_ACCEPT} multiple
        style={{ display: "none" }} onChange={dateiWaehlen} />

      <div className="hint">
        {lnFotoPdfAn() ? tt("Zu jeder Schicht, in der du Sakra bist, wird dein Leistungsnachweis angefordert. Lade ihn als PDF-Datei oder als Foto hoch — ein Foto wird auf dem Gerät in ein PDF umgewandelt; das LN-Management prüft und hakt den LN auf der Baustelle ab.") : tt("Zu jeder Schicht, in der du Sakra bist, wird dein Leistungsnachweis angefordert. Lade ihn als PDF-Datei hoch — nur PDF wird angenommen; das LN-Management prüft und hakt den LN auf der Baustelle ab.")}
      </div>

      {/* 18.11.2026 (propriétaire) : « l'ancien Sakra-Kanal ici doit être complètement effacé — celui qui
          doit être fonctionnel, c'est celui de Team ». Le canal vit dans Team › Chats ; aucune donnée touchée. */}


      {ansicht.datei &&
        <DateiVorschau file={ansicht.datei} name={ansicht.datei.name} onClose={ansicht.schliessen} />}
    </div>
  );
}
