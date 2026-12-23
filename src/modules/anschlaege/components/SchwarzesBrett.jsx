// ============================================================
//  SchwarzesBrett — annonces (Anschläge) : création (direction) + liste avec
//  accusés de lecture. Wortlaut §7-P6 (« le centre des messages doit être
//  refondé »). Zielgruppe = tous / rôles ; validité (gueltigBis) ; pièce jointe.
//
//  `darfVerwalten` : la personne peut créer/supprimer (direction) ; sinon vue
//  lecture + accusé « gelesen ».
// ============================================================
import { autorAnzeige } from "../autorAnzeige.js";   // AUD-D07-G2-008 : jamais l'adresse comme auteur
import { useEffect, useMemo, useRef, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt, activeLocale } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { prepFile, saveFile, getFile } from "../../../lib/files.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { uid } from "../../../lib/format.js"; import { BERLIN_TZ } from "../../../lib/dates.js";   // audit modA 08.12 : le jour de publication est celui de Berlin
import { useAnschlaege } from "../hooks.js";
import { q2An } from "../../zwillingRegler/q2/schalter.js"; import { schichtenInGefahr, risikoFenster, tagKurz, planFuerAushang } from "../../zwillingRegler/q2/aushangRisiko.js"; import { berlinTag } from "../../../lib/dates.js";   // Z1 · Q2 (13.12) : Schichten en risque d'un Aushang non signé, clé zwilling:q2_konzept_1213
import { ZIELGRUPPEN, anschlagEmpfaenger, leserTokens, sichtbarFuer, istGueltig, gueltigBisVorbei, gueltigBisTag, tagLokal } from "../logic.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { ANSCHLAEGE_KEY } from "../repository.js"; import { schalterAn } from "../../../data/backendFlag.js"; import { NUR_BESETZTE_ROLLEN_SCHALTER } from "../logic.js"; import { aushangAnforderungAn, aushangAnforderungBezug } from "../anforderungAusAushang.js";   // F3 C48 (30.11) : l'Anforderung part d'un Aushang · AUDIT2-1113 A2-gestes-10 ; T28 (12.11) : la panne n'est pas « rien »

function zielgruppeLabel(z) {
  if (!z || z === "alle") return tt("Alle");
  const liste = Array.isArray(z) ? z : [z];
  return liste.map((id) => { const o = ZIELGRUPPEN.find((x) => x.id === id); return tt(o ? o.label : id); }).join(", ");
}
function revDatum(iso) {
  const [y, m, d] = String(iso || "").split("-");
  return d && m ? `${d}.${m}.${y}` : iso;
}

export default function SchwarzesBrett({ leser = {}, darfVerwalten = false, gesamtMitarbeiter = 0, toast,
  empfaengerQuellen: empfaengerQuellenRoh = null, onAnforderung = null, risikoPlanStart = null }) { const anfAusAushang = darfVerwalten && typeof onAnforderung === "function" && aushangAnforderungAn();   // F3 C48 : KommTeam passe onAnforderung (hors lecture seule) ; clé anschlaege:anforderung_aus_aushang_1130, AUS = aucun bouton
  const empfaengerQuellen = empfaengerQuellenRoh && (() => { try { return schalterAn(NUR_BESETZTE_ROLLEN_SCHALTER); } catch { return false; } })() ? { ...empfaengerQuellenRoh, nurBesetzteRollen: true } : empfaengerQuellenRoh;   // AUDIT2-1113 A2-gestes-10 (AUS = l'objet reçu, tel quel)
  // n°52 : l'écran qui publie fournit QUI existe (Mitarbeiter, profils de
  // bureau) — la règle du « qui est visé » reste, elle, dans la logique pure.
  const an = useAnschlaege(leser, { verwalten: darfVerwalten, empfaengerQuellen });
  // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CE RETRAIT, UNE PAR
  // ANNONCE. Frappée au premier clic et gardée tant que le retrait n'a pas
  // abouti. Ce qui doublait ici n'était pas la cible mais l'ENVOI : le geste
  // nomme « le premier du Brett », donc un second envoi résolvait une AUTRE
  // annonce et en retirait une que personne n'avait demandé de retirer. La
  // clef porte sur l'envoi, donc le second est ignoré quelle que soit la cible.
  const delRufRef = useRef({});
  const delRuf = (id) => (delRufRef.current[id] = delRufRef.current[id]
    || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));
  // 15.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE LA PUBLICATION, porte
  // sœur de celle du retrait juste au-dessus. Frappee au premier clic sur
  // « Veroffentlichen » et GARDEE tant que la publication n'a pas abouti —
  // c'est le bon choix ici parce que cet ecran GARDE LA SAISIE apres un echec
  // (voir `erstellen` plus bas) : le geste est a reprendre, et le reprendre
  // c'est le MEME envoi. Elle retombe avec la saisie, au succes : la
  // publication suivante est une annonce neuve.
  const neuRufRef = useRef(null);
  const neuRuf = () => (neuRufRef.current = neuRufRef.current
    || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));
  const [titel, setTitel] = useState("");
  const [text, setText] = useState("");
  const [zielgruppe, setZielgruppe] = useState("alle");
  const [gueltigBis, setGueltigBis] = useState("");
  const [dateiName, setDateiName] = useState("");
  const dateiRef = useRef(null);
  const dateiIdRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [vorschau, setVorschau] = useState(null);

  // ============================================================
  //  05.09.2026, S62 — « 0 / 14 DISPOSITION » QUE PERSONNE NE POUVAIT FAIRE
  //  BOUGER.
  //
  //  Mesuré à l'écran (rendu S62 du 05.09, rouge ①) : l'accusé de lecture
  //  personnel n'était monté que dans la branche `: (…)` du ternaire —
  //  c'est-à-dire pour les SEULS comptes sans droit de gestion. Or un Aushang
  //  `zielgruppe: alle` (ou `dispo`) VISE aussi les profils de bureau :
  //  `anschlagEmpfaenger` leur envoie la cloche, le dénominateur les compte
  //  (« … · 0/14 Disposition ») et `lesungenBilanz` tient leur colonne à part
  //  depuis le n°54. On leur réclamait donc une Lesebestätigung qu'aucun
  //  bouton ne leur permettait de donner : le compteur de la Disposition ne
  //  pouvait QUE rester à zéro, sur toutes les annonces, pour toujours. Un
  //  accusé qu'on ne peut pas donner ne prouve rien — même famille que le
  //  n°61 (« un dénominateur nul fait disparaître le rapport »).
  //
  //  LA RÈGLE DU « QUI EST VISÉ » NE SE RÉÉCRIT PAS ICI : c'est celle qui
  //  filtre déjà la vue lecteur (`sichtbarFuer` + `leserTokens`, hooks.js
  //  l.30-38) et qui décide de la cloche. Une seule règle, deux écrans. Le
  //  gestionnaire garde son bilan — il ne le REMPLACE plus par sa propre
  //  signature, il porte les deux : il publie ET il est visé.
  // ============================================================
  const meineTokens = useMemo(
    () => leserTokens({ istDispo: !!leser.istDispo, drole: leser.drole, istSakra: !!leser.istSakra }),
    [leser.istDispo, leser.drole, leser.istSakra]
  );
  const angesprochenVon = (a) => !!an.leserId && istGueltig(a) && sichtbarFuer(a, meineTokens);
  //  Le badge « N neu » suivait `alleAnschlaege` en vue gestion : il comptait
  //  les avis visant les seuls Sakras et les avis PÉRIMÉS — des chiffres que
  //  ce lecteur ne pouvait pas ramener à zéro. Il ne compte plus que ce qui
  //  le regarde, lui, aujourd'hui.
  const meineOffenen = (an.liste || []).filter((a) => a && angesprochenVon(a) && !an.hatGelesen(a.id)).length;

  //  04.09.2026 — R7 · une signature posée par erreur se retire (même geste,
  //  même mot et même motif obligatoire que côté Mitarbeiter,
  //  MaAnschlaege.jsx l.39). Elle n'existait que sur le téléphone.
  // R3.3 — die Bestätigung, die die Porte ablehnt (Recht aus der Matrix
  // genommen, Kollision erschöpft), sagt es : vorher lief der Fehler
  // ungefangen ins Leere und der Knopf tat schlicht nichts.
  const lesen = async (a) => {
    try { await an.alsGelesen(a.id); }
    catch (e) { toast && toast(tt((e && e.message) || "Speichern fehlgeschlagen"), "err"); }
  };
  const zurueckziehen = async (a) => {
    const r = await frage({
      titel: tt("Lesebestätigung zurücknehmen?"), text: a && a.titel,
      details: tt("Die bereits gegebene Unterschrift „gelesen & verstanden“ wird endgültig entfernt. Sie kann nur durch ein erneutes Bestätigen wieder entstehen — mit dem heutigen Datum, nicht mit dem alten."),
      gefahr: true,
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
      okLabel: tt("Ja, Bestätigung zurücknehmen"),
    });
    if (!r || !r.ok) return;
    try {
      await an.lesungZuruecknehmen(a.id, null, r.text);
      toast && toast("↩ " + tt("Lesebestätigung zurückgenommen"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  const dateiWaehlen = async (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!f) return;
    try {
      const pf = await prepFile(f, 1600);
      const fid = uid();
      await saveFile(fid, pf);
      dateiIdRef.current = fid;
      setDateiName(pf.name);
    } catch (e) { toast && toast(e.message, "err"); }
  };

  //  17.09.2026 — POURQUOI CE try/catch/finally. La porte REFUSE (`rollenSperre`,
  //  repository.js) dès que la Geschäftsführung retire le domaine `anschlaege`
  //  à ce profil, et le document nomme ce refus comme un BORD de la fonction
  //  (« Diese Rolle darf keine Aushänge verwalten »). Sans garde, le rejet
  //  emportait aussi le `setBusy(false)` qui le suivait : le bouton restait
  //  désactivé jusqu'au rechargement de la page et rien ne disait pourquoi —
  //  un refus muet doublé d'une main liée (n°124).
  //  La saisie n'est vidée que sur un SUCCÈS : la jeter après un échec de
  //  réseau obligerait à tout retaper, alors que le geste est à reprendre.
  const erstellen = async () => {
    if (!titel.trim() && !text.trim()) { toast && toast(tt("Bitte Titel oder Text eingeben"), "warn"); return; }
    // R3.3 (Koordinator-Entscheid) — ein « Gültig bis » in der Vergangenheit
    // beim ANLEGEN : der Aushang ginge an alle hinaus und wäre sofort für alle
    // Leser unsichtbar. Warnen und bestätigen lassen (Bearbeiten : wie bisher).
    if (gueltigBisVorbei(gueltigBis) && !await frage({ gefahr: true,
      titel: tt("„Gültig bis“ liegt in der Vergangenheit"), text: gueltigBis,
      details: tt("Der Aushang wäre sofort für alle Leser unsichtbar. Trotzdem veröffentlichen?"),
      okLabel: tt("Trotzdem veröffentlichen") })) return;
    setBusy(true);
    try {
      await an.erstellen({
        titel, text, zielgruppe,
        gueltigBis: gueltigBis || null,
        dateiName: dateiName || null, dateiId: dateiIdRef.current || null,
        clientRequestId: neuRuf(),
      });
      setTitel(""); setText(""); setZielgruppe("alle"); setGueltigBis("");
      setDateiName(""); dateiIdRef.current = null; neuRufRef.current = null;
      toast && toast(tt("Anschlag am Schwarzen Brett veröffentlicht"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
    finally { setBusy(false); }
  };

  const oeffnenDatei = async (a) => {
    if (!a.dateiId) return;
    const f = await getFile(a.dateiId).catch(() => null);   // 11.11 : hors ligne → le mot, pas une promesse rejetée
    if (!f) return toast && toast(tt("Datei nicht gefunden"), "err");
    setVorschau({ ...f, name: f.name || a.dateiName || "Anhang" });
  };

  // ============================================================
  //  04.09.2026 — RÈGLE (1) DE PROPRIETAIRE · EFFACER UN AUSHANG.
  //  (audit A2-35 : « ni phrase, ni motif ».) La question existait mais
  //  réduite au titre : elle ne disait pas que l'annonce ne revient pas.
  //
  //  UN POINT DE L'AUDIT EST REFUSÉ ICI, PIÈCE EN MAIN. Il écrit « l'annonce
  //  et ses Lesebestätigungen partent ». Le dépôt dit l'inverse depuis la
  //  décision de Proprietaire du 02.09 (les 245), et le code l'applique :
  //  `anschlaegeRepository.loeschen` GARDE `state:anschlag_lesungen` et
  //  compte les signatures laissées debout dans son entrée de Verlauf
  //  (`signaturenBehalten: true`). Écrire dans la boîte que les signatures
  //  partent aurait été un MENSONGE — exactement la faute que le n°145
  //  poursuit. On dit donc ce qui part (l'annonce, définitivement) ET ce qui
  //  reste (les preuves de lecture, qui datent un fait).
  // ============================================================
  const loeschen = async (a) => {
    const r = await frage({
      titel: tt("Diesen Anschlag löschen?"),
      text: a && a.titel,
      details: tt("Der Anschlag verschwindet endgültig vom Brett. Die bereits gegebenen Lesebestätigungen bleiben erhalten — sie datieren eine Tatsache. Zum Korrigieren gibt es ✎ Ändern."),
      gefahr: true,
      okLabel: tt("OK, löschen"),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
    });
    if (!r.ok) return;
    //  17.09.2026 — même porte, même bord que `erstellen` : `rollenSperre`
    //  refuse aussi le retrait. Sans garde, la boîte se fermait, l'annonce
    //  restait au Brett et AUCUN mot ne l'expliquait — le pire des silences,
    //  celui qui suit une confirmation donnée.
    try {
      await an.loeschen(a.id, r.text, delRuf(a.id));
      delete delRufRef.current[a.id];
      toast && toast(tt("Anschlag gelöscht"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  // ============================================================
  //  04.09.2026 — R7 · ✎ CORRIGER UN AUSHANG, SANS PERDRE LES SIGNATURES.
  //
  //  (audit l.246 : « le champ saisi non corrigeable le plus net du dépôt ».)
  //  Le seul remède était : ✕ puis republier — c'est-à-dire abandonner les
  //  accusés de lecture déjà donnés et les redemander à toute la maison pour
  //  une faute de date. La porte garde l'id, donc les signatures, et marque
  //  l'annonce `geaendertAm` : personne ne croira avoir signé le texte
  //  d'après. Le motif est Pflicht — même verrou que partout depuis le 04.09.
  // ============================================================
  //  04.09.2026 — ronde ABC · ✎ CHANGE AUSSI LA ZIELGRUPPE (liste B).
  //  Le panneau corrigeait le titre, le texte et la date, et laissait la
  //  CIBLE gravée : un avis parti à « alle » au lieu de « sakra » ne pouvait
  //  se restreindre que par ✕ + republication — c'est-à-dire en jetant les
  //  accusés de lecture déjà donnés, exactement le tort que ✎ répare.
  //  LES SIGNATURES DE CEUX QUI SORTENT DE LA CIBLE SONT GARDÉES : la porte
  //  ne touche pas d'un octet à `state:anschlag_lesungen` (repository.js), et
  //  la marque `geaendertAm` dit à tous que le texte a bougé. Une signature
  //  DATE UN FAIT — cet homme a lu cet avis ce jour-là ; le retirer parce que
  //  la cible a changé effacerait une preuve vraie.
  const [bearb, setBearb] = useState(null);   // { id, titel, text, zielgruppe, gueltigBis, grund }
  const bearbeitenStarten = (a) => setBearb({ id: a.id, titel: a.titel || "", text: a.text || "",
    zielgruppe: Array.isArray(a.zielgruppe) ? (a.zielgruppe[0] || "alle") : (a.zielgruppe || "alle"), zielMehrfach: Array.isArray(a.zielgruppe) && a.zielgruppe.length > 1 ? a.zielgruppe[0] : null,   // D2 : plusieurs cibles → le <select> n'en montre qu'une ; non touché, la cible reste ENTIÈRE
    gueltigBis: gueltigBisTag(a.gueltigBis) || a.gueltigBis || "", grund: "",   // un horodatage complet (restauration) → le JOUR que le champ date sait lire
    // S72 — « Hanna y ajoute le plan des lits » : l'annexe se joint après coup.
    dateiName: a.dateiName || "", dateiId: a.dateiId || null });
  //  05.09.2026, S72 — joindre une pièce à un avis DÉJÀ publié. Même chemin
  //  que la création (`prepFile` → `saveFile`), même bouton, même mot.
  const bearbDateiRef = useRef(null); const bearbLaeuft = useRef(false);   // 11.11 : un double tap n'écrit pas deux corrections
  const bearbDateiWaehlen = async (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!f || !bearb) return;
    try {
      const pf = await prepFile(f, 1600);
      const fid = uid();
      await saveFile(fid, pf);
      setBearb((b) => (b ? { ...b, dateiId: fid, dateiName: pf.name } : b));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const bearbeitenSpeichern = async () => {
    if (!bearb || !bearb.grund.trim()) { toast && toast(tt("Grund ist Pflicht"), "warn"); return; }
    if (bearbLaeuft.current) return; bearbLaeuft.current = true; try {
      const r = await an.aendern(bearb.id,
        { titel: bearb.titel, text: bearb.text, zielgruppe: bearb.zielMehrfach && bearb.zielgruppe === bearb.zielMehrfach ? undefined : bearb.zielgruppe,
          gueltigBis: bearb.gueltigBis || null,
          dateiName: bearb.dateiName || null, dateiId: bearb.dateiId || null },
        bearb.grund);
      setBearb(null);
      toast && toast(r && r.inhaltGeaendert && r.entwertet > 0 ? "✎ " + tt("Anschlag geändert") + " — " + r.entwertet + " · " + tt("Bitte erneut lesen") : "✎ " + tt("Anschlag geändert — Unterschriften bleiben"));   // D1 : fond changé → combien doivent relire
    } catch (e) { toast && toast(tt(e.message), "err"); } finally { bearbLaeuft.current = false; }
  };

  //  S62 — « 2/6 » ne dit pas QUI manque. On nomme, et on peut rappeler.
  const [offenFuer, setOffenFuer] = useState(null);
  // Z1 · Q2 (13.12, concept ch. 6 « Anschläge : quelles Schichten sont en risque ») — clé zwilling:q2_konzept_1213 (AUS : rien n'est lu, rien ne change)
  const risikoAn = darfVerwalten && q2An(); const [risikoPlan, setRisikoPlan] = useState(risikoPlanStart); const heuteBerlin = berlinTag(new Date());
  useEffect(() => { if (!risikoAn || risikoPlanStart) return undefined; let lebt = true; planFuerAushang(heuteBerlin).then((w) => { if (lebt) setRisikoPlan(Array.isArray(w) ? w : null); }, () => { if (lebt) setRisikoPlan(null); }); return () => { lebt = false; }; }, [risikoAn, heuteBerlin, risikoPlanStart]);
  const erinnern = async (a) => {
    try {
      const r = await an.erinnern(a.id);
      toast && toast(r && r.erinnert
        ? "🔔 " + r.erinnert + " " + tt("Erinnerung gesendet")
        : tt("Alle haben bereits bestätigt"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  const formular = (
      <div className="an-form no-print">
        <input className="inp" placeholder={tt("Titel des Anschlags")} value={titel} onChange={(e) => setTitel(e.target.value)} />
        <textarea className="inp" rows={3} placeholder={tt("Text der Ankündigung …")} value={text} onChange={(e) => setText(e.target.value)} />
        <div className="an-form-row">
          <label className="an-lbl">{tt("Zielgruppe")}
            <JosanWahl className="inp" value={Array.isArray(zielgruppe) ? zielgruppe[0] : zielgruppe} onChange={(e) => setZielgruppe(e.target.value)}>
              {ZIELGRUPPEN.map((z) => <option key={z.id} value={z.id}>{tt(z.label)}</option>)}
            </JosanWahl>
          </label>
          <label className="an-lbl">{tt("Gültig bis")}
            <DatumFeld className="inp" value={gueltigBis} onChange={(e) => setGueltigBis(e.target.value)} />
          </label>
          <button className="btn-ghost sm" onClick={() => dateiRef.current && dateiRef.current.click()}>
            📎 {dateiName ? dateiName : tt("Datei anhängen")}
          </button>
          <input ref={dateiRef} type="file" accept="image/*,application/pdf" style={{ display: "none" }} onChange={dateiWaehlen} />
          <span className="grow" />
          <button className="btn-prim" data-anker="pm-aushang-veroeffentlichen" disabled={busy} onClick={erstellen}>{tt("Veröffentlichen")}</button>
        </div>
      </div>
  );
  //  04.11.2026 · Inhaber 04.11 (Profil LN, Mitteilungen) — « ce n'est pas
  //  beau du tout cette fenêtre ». Ein LEERES Brett nahm eine ganze Karte ein
  //  (Kopf, Untertitel, offenes Formular, « Noch keine Anschläge. »). Leer
  //  wird es EINE Zeile ; wer veröffentlichen darf (`darfVerwalten`, die
  //  Matrix — unverändert), klappt das Formular mit « + Aushang erstellen »
  //  auf. Das Formular bleibt im DOM (details), nur eingeklappt.
  if (an.liste.length === 0) {
    const zeile = (
      <>
        <span className="an-kompakt-ic" aria-hidden="true">📌</span>
        <b className="an-kompakt-t">{tt("Schwarzes Brett")}</b>
        <span className="an-kompakt-s">{tt("Noch keine Anschläge.")}</span>
      </>
    );
    return (
      <section className="sec anschlaege an-kompakt">
        {darfVerwalten ? (
          <details className="an-kompakt-d">
            <summary className="an-kompakt-z">{zeile}<span className="an-kompakt-knopf no-print">＋ {tt("Aushang erstellen")}</span></summary>
            <div className="an-kompakt-form">{formular}</div>
          </details>
        ) : <div className="an-kompakt-z">{zeile}</div>}
      </section>
    );
  }
  return (
    <section className="sec anschlaege">
      {vorschau && <DateiVorschau file={vorschau} onClose={() => setVorschau(null)} />}
      <div className="sec-h"><span className="sec-n">{secIkone("📌")}</span><span className="sec-t">{tt("SCHWARZES BRETT")}</span>
        {meineOffenen > 0 && <span className="sec-act"><span className="wchip red">{meineOffenen} {tt("neu")}</span></span>}</div>
      <div className="sec-sub">{tt("Aushänge & Ankündigungen für alle oder gezielte Gruppen — mit Lesebestätigung.")}</div>
      <div className="sec-b">

        {darfVerwalten && formular}

        <div className="an-liste">
          {an.liste.length === 0
            ? <LeerOderFehlerSchalter quelle={ANSCHLAEGE_KEY}><div className="empty">{tt("Noch keine Anschläge.")}</div></LeerOderFehlerSchalter>
            : an.liste.map((a) => {
                const gelesen = an.hatGelesen(a.id);
                //  S62 — cet avis me vise-t-il, MOI, aujourd'hui ? (même règle
                //  que la vue lecteur et que la cloche : `sichtbarFuer`.)
                const angesprochen = angesprochenVon(a);
                // Test final 11.08 · DÉFAUT n°61 — L'ACCUSÉ DE LECTURE NE
                // POUVAIT PAS DIRE « SUR COMBIEN ».
                //
                // Proprietaire : « le Lesebestätigung est obsolète ». Il l'était.
                // L'ancien calcul lisait `zielgruppe.includes("mitarbeiter")`
                // — un test de TABLEAU — alors que le sélecteur produit une
                // CHAÎNE. « Alle Mitarbeiter », le cas le plus courant,
                // tombait donc sur `0`, comme « Sakras » et « Disposition ».
                // Et « Alle » ne comptait que les ouvriers, en oubliant les
                // quatorze profils de bureau.
                //
                // L'affichage étant `{gelesen}{gesamt ? "/"+gesamt : ""}`, un
                // dénominateur nul le fait DISPARAÎTRE : « 3 gelesen », sans
                // jamais dire sur combien. Un accusé qui ne se rapporte à rien
                // ne prouve rien.
                //
                // Le dénominateur, c'est la liste des DESTINATAIRES — la même
                // que celle qui fait sonner la cloche (n°52). Une seule règle
                // pour « qui doit lire » et « qui a été prévenu » : elles ne
                // peuvent plus diverger.
                //
                // Et il respecte la séparation du n°54 : `b.gelesen` ne compte
                // que les Mitarbeiter, donc son total ne compte que les
                // Mitarbeiter VISÉS. Les profils de bureau ont le leur, à part.
                const cibles = empfaengerQuellen ? anschlagEmpfaenger(a, empfaengerQuellen) : null;
                const gesamt = cibles
                  ? cibles.filter((x) => x.startsWith("ma:")).length
                  : gesamtMitarbeiter;
                const gesamtDispo = cibles
                  ? cibles.filter((x) => x.startsWith("dispo:")).length
                  : 0;
                const b = an.bilanz(a.id, gesamt);
                // S62 — les NOMS, pas le ratio. Calculé seulement en vue
                // gestion : c'est là que la relance se décide.
                const offene = darfVerwalten ? an.offeneLeser(a.id) : [];
                const risiko = risikoAn && risikoPlan && offene.length ? schichtenInGefahr(offene, risikoPlan, risikoFenster(heuteBerlin, gueltigBisTag(a.gueltigBis) || "")) : null;   // Q2 : les Schichten à venir de ceux qui n'ont pas signé
                return (
                  <div data-anker="teamleiter-schwarzes-brett" key={a.id} className={"an-item" + (gelesen ? "" : " ungelesen")}>
                    <div className="an-item-h">
                      <span className="an-item-titel">📌 {a.titel}</span>
                      <span className="wchip" title={tt("Zielgruppe")}>{zielgruppeLabel(a.zielgruppe)}</span>
                      {a.gueltigBis && <span className="fns">{tt("bis")} {revDatum(gueltigBisTag(a.gueltigBis) || a.gueltigBis)}</span>}
                      <span className="grow" />
                      {anfAusAushang && aushangAnforderungBezug(a.id) && <button data-anker="pm-aushang-anforderung" className="btn-ghost sm no-print"
                        title={tt("Anforderung an Mitarbeiter")} onClick={() => onAnforderung(aushangAnforderungBezug(a.id))}>{tt("Anforderung an Mitarbeiter")}</button>}
                      {darfVerwalten && <button aria-label={tt("Bearbeiten")} data-anker="pm-aushang-suivi" className="btn-ghost sm" title={tt("Bearbeiten")}
                        onClick={() => bearbeitenStarten(a)}>✎</button>}
                      {darfVerwalten && <button aria-label={tt("Löschen")} className="edp-del" title={tt("Löschen")} onClick={() => loeschen(a)}>{tt("×")}</button>}
                    </div>
                    {/* Ce qui a été signé N'EST PAS ce qui est affiché : on le
                        dit, à côté du texte, et pas seulement au Verlauf. */}
                    {a.geaendertAm && (
                      <div className="fns an-geaendert">✎ {tt("Geändert am")} {revDatum(tagLokal(a.geaendertAm))}
                        {a.geaendertVon ? " · " + autorAnzeige(a.geaendertVon, a.geaendertVonRolle || a.vonRolle) : ""}
                        {a.geaendertGrund ? " · " + a.geaendertGrund : ""}
                        {/* ============================================================
                            05.09.2026, S72 — « GEÄNDERT AM … — BITTE ERNEUT LESEN ».
                            Le FOND a bougé : les signatures d'AVANT ne portent plus sur
                            ce texte. Elles restent (elles datent un fait, doctrine du
                            02.09) et sortent du RATIO — qui retombe donc de « 1/6 » à
                            « 0/6 » à l'instant de la correction, comme S72 l'exige.
                            On dit COMBIEN sortent : un chiffre écarté reste un chiffre.
                            ============================================================ */}
                        {b.veraltet > 0 && (
                          <span className="wchip red">{b.veraltet} · {tt("Bitte erneut lesen")}</span>
                        )}</div>
                    )}
                    {bearb && bearb.id === a.id && (
                      <div className="an-form no-print an-bearb">
                        <input className="inp" value={bearb.titel} placeholder={tt("Titel des Anschlags")}
                          onChange={(e) => setBearb({ ...bearb, titel: e.target.value })} />
                        <textarea className="inp" rows={3} value={bearb.text} placeholder={tt("Text der Ankündigung …")}
                          onChange={(e) => setBearb({ ...bearb, text: e.target.value })} />
                        <div className="an-form-row">
                          {/* Le MÊME <select> que la création (l.97) : une
                              seule liste de Zielgruppen, jamais deux. */}
                          <label className="an-lbl">{tt("Zielgruppe")}
                            <JosanWahl className="inp" value={bearb.zielgruppe}
                              onChange={(e) => setBearb({ ...bearb, zielgruppe: e.target.value })}>
                              {ZIELGRUPPEN.map((z) => <option key={z.id} value={z.id}>{tt(z.label)}</option>)}
                            </JosanWahl>
                          </label>
                          <label className="an-lbl">{tt("Gültig bis")}
                            <DatumFeld className="inp" value={bearb.gueltigBis || ""}
                              onChange={(e) => setBearb({ ...bearb, gueltigBis: e.target.value })} />
                          </label>
                          {/* 04.09.2026, ronde RESPONSIVE — 160 px en dur dans
                              une rangée qui replie : la largeur se nomme
                              (`.an-grund`, à côté de `.inp`) et devient une
                              ligne entière sous 560 px. */}
                          {/* S72 — l'annexe se joint après coup (Hanna ajoute
                              le plan des lits). Ce n'est pas un changement de
                              fond : aucune signature n'en tombe. */}
                          <button className="btn-ghost sm" onClick={() => bearbDateiRef.current && bearbDateiRef.current.click()}>
                            📎 {bearb.dateiName ? bearb.dateiName : tt("Datei anhängen")}
                          </button>
                          <input ref={bearbDateiRef} type="file" accept="image/*,application/pdf"
                            style={{ display: "none" }} onChange={bearbDateiWaehlen} />
                          <input className="inp an-grund" placeholder={tt("Grund (Pflicht)")}
                            value={bearb.grund} onChange={(e) => setBearb({ ...bearb, grund: e.target.value })} />
                          <span className="grow" />
                          <button className="btn-ghost sm" onClick={() => setBearb(null)}>{tt("Abbrechen")}</button>
                          <button className="btn-prim" disabled={!bearb.grund.trim()}
                            title={bearb.grund.trim() ? "" : tt("Grund ist Pflicht")}
                            onClick={bearbeitenSpeichern}>{tt("Änderung speichern")}</button>
                        </div>
                        {/* Le mot existe DÉJÀ à l'écran et il couvre exactement
                            le cas neuf : changer la Zielgruppe ne retire aucune
                            signature — une signature date un fait. Aucune phrase
                            allemande neuve n'entre ici (elle serait sans ses cinq
                            traductions ; banc A8). */}
                        <div className="fns">{tt("Die Lesebestätigungen bleiben erhalten.")}</div>
                      </div>
                    )}
                    <div className="an-item-text">{a.text}</div>
                    {a.dateiName && (
                      <button className="linkbtn" onClick={() => oeffnenDatei(a)}>📎 {a.dateiName}</button>
                    )}
                    <div className="an-item-f">
                      <span className="fns">{autorAnzeige(a.von, a.vonRolle)}{a.ts ? " · " + new Date(a.ts).toLocaleDateString(activeLocale(), { day: "2-digit", month: "2-digit", timeZone: BERLIN_TZ }) : ""}</span>
                      <span className="grow" />
                      {/* n°54 : le ratio ne compte QUE les Mitarbeiter, comme
                          son total. Les lectures de la Disposition existent
                          toujours — elles s'affichent à part au lieu de
                          gonfler un rapport qui ne les mesurait pas. */}
                      {darfVerwalten && (
                        <span className="fns">
                            {/* Suite du n°61, vue à la mesure : « 0 gelesen »
                                s'affichait sur un avis qui ne vise AUCUN
                                ouvrier. Un compteur qui ne se rapporte à
                                personne est du bruit — chaque public ne paraît
                                que s'il est visé. Un avis sans destinataire du
                                tout le dit en clair, au lieu d'un « 0 » muet. */}
                            {gesamt ? `${cibles && an.maGelesen ? an.maGelesen(a.id) : b.gelesen}/${gesamt} ${tt("gelesen")}` : ""}
                            {gesamtDispo ? `${gesamt ? " · " : ""}${an.dispoGelesen ? an.dispoGelesen(a.id) : b.dispo}/${gesamtDispo} ${tt("Disposition")}` : ""}
                            {!gesamt && !gesamtDispo ? tt("Niemand angesprochen") : ""}</span>
                      )}
                      {/* S62 — ET SA PROPRE SIGNATURE, s'il est visé. Le bilan
                          n'est plus une ALTERNATIVE à l'accusé : publier un
                          avis à toute la maison n'a jamais dispensé son auteur
                          de le lire, et la colonne « Disposition » du bilan ne
                          peut monter que si ces lecteurs-là ont un bouton. */}
                      {angesprochen && (gelesen
                            /* 04.09.2026 — `.wchip.green` de la maison, avec son
                               pendant en thème sombre (couleur en dur retirée). */
                            ? <>
                                <span className="wchip green">{tt("gelesen ✓")}</span>
                                <button aria-label={tt("Lesebestätigung zurücknehmen")} className="linkbtn" title={tt("Lesebestätigung zurücknehmen")}
                                  onClick={() => zurueckziehen(a)}>↩</button>
                              </>
                            : <button className="linkbtn" onClick={() => lesen(a)}>{tt("gelesen & verstanden ✓")}</button>)}
                    </div>
                    {/* ============================================================
                        04.09.2026 — R7 · ON NOMME CEUX QUI N'ONT PAS SIGNÉ.
                        (SZENARIEN S62 / l.113.) « 2/6 gelesen » est un constat
                        sur lequel personne ne peut agir ; quatre noms sont un
                        plan de travail. Et le rappel part de LÀ — d'un clic, à
                        ceux-là seulement, jamais à toute la maison. */}
                    {darfVerwalten && offene.length > 0 && (
                      <div className="an-offene no-print">
                        <button className="linkbtn" onClick={() => setOffenFuer(offenFuer === a.id ? null : a.id)}>
                          {offenFuer === a.id ? "▾" : "▸"} {offene.length} {tt("ohne Lesebestätigung")}
                        </button>
                        <button className="btn-ghost sm" onClick={() => erinnern(a)}>
                          🔔 {tt("Erinnern")}</button>
                        {risiko && risiko.schichten > 0 ? <span className="wchip red" data-anker="aushang.schichten.gefahr" title={tt("Geplante Schichten von Personen ohne Lesebestätigung")}>⚠ {risiko.schichten} {tt(risiko.schichten === 1 ? "Schicht in Gefahr" : "Schichten in Gefahr")} · {tt("ab")} {tagKurz(risiko.erste)}</span> : null}
                        {/* 05.09.2026, S62 — LES DEUX POPULATIONS SONT NOMMÉES.
                            Un ouvrier porte son nom propre ; un profil de bureau
                            porte le libellé ALLEMAND de son métier (logic.js,
                            `leserAdresse`), traduit ici chez le lecteur — comme
                            partout ailleurs dans la maison. Aucun mot neuf
                            n'entre à l'écran : ces libellés sont déjà au
                            dictionnaire des six langues. */}
                        {offenFuer === a.id && (
                          <div className="fns an-offene-namen">
                            {risiko && risiko.personen.length ? <div data-anker="aushang.schichten.liste">{risiko.personen.map((p) => <div key={p.id || p.name}><b>{p.name}</b> — {p.schichten.map((s) => `${tagKurz(s.iso)} ${s.baustelle}`).join(" · ")}</div>)}</div> : null}
                            {offene.filter((p) => !(risiko && risiko.personen.some((r) => (r.id && r.id === p.id) || r.name === p.name))).map((p) => (p.art === "dispo" ? tt(p.name) : p.name)).join(" · ")}</div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
        </div>
      </div>
    </section>
  );
}
