// ============================================================
//  MaSonstigeAntraege — écran Mitarbeiter (P5) : Check-in « ich bin vor Ort »
//  + demander un Tausch / Vorschuss. Le check-in alimente la Pünktlichkeit
//  (note objective) ; les Anträge partent en 'beantragt' vers la Dispo.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { prepFile, anhangOderOhneNetz } from "../../../lib/files.js";
import { wartetInSchlange, WARTET_TEXT } from "../../../lib/ehrlicheRueckmeldung.js"; import { SONSTIGE_KEY } from "../repository.js"; import WartetAufNetz from "../../../components/WartetAufNetz.jsx"; import RueckfrageAntworten from "./RueckfrageAntworten.jsx"; import { RUECKFRAGE_AN_DICH } from "../sonstigeKurz.js";
// TERRAIN Tausch (M1.ba-04, 12.11.2026) — SANS RÉSEAU, L'ÉCRAN DIT CE QUI S'EST PASSÉ. Le dépôt et le « ja » du collègue partent en
// file (storage n°404) : l'écran disait « gesendet ». Et un document joint sans réseau faisait jeter `saveFile` (n°416) : message
// brut, demande NON déposée. Règle K1-OFFLINE : la demande part sans le document, et l'écran le dit.
// Banc : src/modules/antraege/__tests__/ba04-tausch-ohne-netz-ehrlich.test.js
const ANTRAG_DOKUMENT_OHNE_NETZ_TEXT = "Das Dokument konnte ohne Netz nicht hochgeladen werden — der Antrag geht ohne Dokument. Bitte das Dokument mit Netz nachreichen.";
import { uid, euro } from "../../../lib/format.js"; import { istMeineZelle } from "../../../lib/sakraMaIdRein.js";
import { frage } from "../../../lib/frage.js";
import { DAYS, dayDate, dateLabel, isoDay, berlinZeit } from "../../../lib/dates.js";
import { weekEinsaetze } from "../../../lib/woche.js";
// n°310 (famille (ii), Wortlaut 162) : le mot du verrou vient de son
// autorite unique — roles.js l. 400-402.
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js"; import { baustellenPersonal } from "../../../lib/einsatzbereich.js";
import { useSonstigeAntraege } from "../hooks.js"; import { tauschSchichten } from "../tauschSchichten.js"; import { antragWorum } from "../sonstigeKurz.js"; import { heuteIso } from "../../../lib/dates.js"; import { auditFix1208An } from "../../ma/auditFix1208.js";   // ma-audit-fix-1208 : B2 (N, N+1, N+2, dès aujourd'hui), CONFORT 6 (clé)
import {
  ANTRAG_TYP, typInfo, statusInfo, antragFehler, antraegeVon,
  schichtStartIso, puenktlichkeitInfo, dauerWort, schonEingecheckt, schichtFindetStatt, checkinTagFehler, checkinRef, vorschussAbzugText,
} from "../logic.js";
import { tagesStand, anwesenDerSchicht } from "../../maHeute/tagesStand.js"; import { useAnwesen } from "../../maHeute/useAnwesen.js"; import { vorOrtZuFrueh } from "../../maHeute/vorOrtAb.js"; import { CHECKIN_STATUS, checkinStatusStufe, aktuellerStatus, statusMelden, wartetText, eigeneStatusLesen } from "../checkinStatus.js"; import { statusVorlegen } from "../statusVorlegen1226.js"; import { tauschPruefungAn } from "../tauschPruefung1213.js"; import { MaTauschZusage } from "./TauschPruefung1213.jsx";   // N3 Q2 (13.12)   // 07.11. ma-checkin-ns (c)

const tagLbl = (iso) => (iso ? dateLabel(new Date(iso)) : "—");

// ---------- Check-in : les Schichten du MA cette semaine ----------
function CheckinBlock({ me, week, sa, toast, nurLesen = false }) {
  const schichten = useMemo(() => {
    if (!week || !me) return [];
    return weekEinsaetze(week)
      // n°244 : une Schicht qui n'a pas lieu n'a pas de « vor Ort ».
      // n°321 : `me.name` vient des Stammdaten, `e.name` de la cellule du plan.
      .filter((e) => istMeineZelle(e, me.id, me.name) && schichtFindetStatt(e))
      .map((e) => {
        const dd = dayDate(week.monday, e.tag);
        return {
          ref: checkinRef(week, e, me.id),
          tag: e.tag, block: e.block, baustelle: e.baustelle, uhrzeit: e.von,
          dd, startIso: schichtStartIso(dd, e.von), bis: e.bis,
        };
      })
      .sort((a, b) => a.tag - b.tag);
  }, [week, me]);
  // 07.11.2026 · ma-checkin-ns (c) — « Dein Status » : la ligne serveur de
  // chaque Schicht (ma_checkin_status, la sienne seule). « vor Ort » écrit
  // D'ABORD le check-in (checkinBuchen et ses gardes), puis le statut.
  const [status, setStatus] = useState({});
  const refsKey = schichten.map((s) => s.ref).join("|");
  useEffect(() => {
    let lebt = true;
    eigeneStatusLesen(refsKey ? refsKey.split("|") : []).then((m) => { if (lebt) setStatus(m || {}); }, () => {});
    return () => { lebt = false; };
  }, [refsKey]);
  const melden = async (s, key) => {
    const r = await statusMelden({ ref: s.ref, status: key, startIso: s.startIso, baustelle: s.baustelle });
    if (r.ok && r.zeile) setStatus((alt) => ({ ...alt, [s.ref]: r.zeile }));
    if (r.wartet) setStatus((alt) => ({ ...alt, [s.ref]: { ...(alt[s.ref] || {}), [{ unterwegs: "unterwegsAm", vorort: "vorOrtAm", feierabend: "feierabendAm" }[key]]: new Date().toISOString() } }));   // MA-TELEFON 23.12 : sans réseau, le geste se voit tout de suite
    return r;
  };
  // ma-audit-fix-1208 CONFORT 6 (clé) : double appui — tant qu'un « vor Ort » court pour CETTE Schicht, le second ne part pas
  // (même règle que Heute, maHeute/checkin.js `UNTERWEGS`) ; AUS : comme avant.
  const unterwegs = useRef(new Set());
  const check = async (s) => {
    if (!auditFix1208An()) return checkRoh(s);
    if (unterwegs.current.has(s.ref)) return false;
    unterwegs.current.add(s.ref);
    try { return await checkRoh(s); } finally { unterwegs.current.delete(s.ref); }
  };
  const checkRoh = async (s) => { const zurueck = await statusVorlegen({ ref: s.ref, status: "vorort" });   // Z3 26.12 : wie maHeute/checkin.js
    try {
      await sa.checkinBuchen({ zuweisungRef: s.ref, mitarbeiterId: me.id, startIso: s.startIso, baustelle: s.baustelle, mitarbeiterName: me.name });
      toast && toast("✓ " + tt("Check-in gespeichert — du bist vor Ort"));
    } catch (e) { zurueck(); toast && toast(tt(e.message), "err"); return false; }
    await melden(s, "vorort");
    return true;
  };
  const statusGeste = async (s, key) => {
    if (key === "vorort") { await check(s); return; }   // check dit déjà « Check-in gespeichert »
    const r = await melden(s, key);
    const st = CHECKIN_STATUS.find((x) => x.key === key);
    if (r.wartet) toast && toast(tt(wartetText(r)));
    else if (r.ok) toast && toast(tt(st.toast));
    else toast && toast(tt(r.fehler || "Status nicht gespeichert"), "warn");
  };
  const anwesen = useAnwesen(me.id);   // MA-3 (23.12) : « Vor Ort » dit au Plan ou à Heute vaut ici aussi (même lecture que Heute, MA-1)
  if (!schichten.length) return <div className="hint">{tt("Diese Woche keine eingeplanten Schichten.")}</div>;
  const andererTag = !nurLesen && schichten.some((s) => checkinTagFehler(s.dd, new Date(), { von: s.uhrzeit, bis: s.bis }));
  return (
    <div className="kf-liste">
      {andererTag && <div className="hint" data-anker="mitarbeiter-checkin-tag">{tt("Du kannst dich nur am Tag der Schicht melden.")}</div>}
      {schichten.map((s) => {
        const ci = (sa.checkins || []).find((c) => c.zuweisungRef === s.ref);
        const plan = ci ? null : tagesStand({ anw: anwesenDerSchicht(anwesen, { weekTag: week.tag, block: s.block, tag: s.tag, name: me.name }) });
        const planOrt = plan && plan.st !== "unterwegs" ? plan : null;
        const done = schonEingecheckt(sa.checkins, s.ref) || !!planOrt;
        const tagFehler = checkinTagFehler(s.dd, new Date(), { von: s.uhrzeit, bis: s.bis }); const frueh = tagFehler || done ? null : vorOrtZuFrueh(s.startIso);   // R3.3 : seulement le jour de la Schicht — X3 : ou la nuit de la veille encore en cours
        return (
          <div key={s.ref} className="kf-item" data-anker="mitarbeiter-checkin" data-id={s.ref}>
            <div className="kf-item-h"><b className="kf-item-t">{tt(DAYS[s.tag])} · {s.baustelle || "—"}</b>
              <span className="grow" /><span className="kf-chip grau">{s.uhrzeit || "—"}</span></div>
            {planOrt && <div className="checkin-ok">{tt(planOrt.st === "feierabend" ? "Feierabend gemeldet" : "Vor Ort gemeldet")}{planOrt.ts ? " · " + berlinZeit(planOrt.ts) : ""}</div>}
            {ci && done && <div className="checkin-ok">{puenktlichkeitInfo(ci.stufe).ic} {tt("Vor Ort gemeldet")} · {berlinZeit(ci.am)}{ci.minuten > 0 ? ` · ${dauerWort(ci.minuten)} ${tt("zu spät")}` : ""}</div>}
            {(() => {
              // 07.11.2026 · ma-checkin-ns (c) — « Dein Status ». Règle de mise en page
              // (maquette v22, responsive) : le bouton principal « 📍 Ich bin vor Ort »
              // tient sur UNE ligne (flex 1 1 150px, nowrap) ; les autres passent
              // en dessous quand la place manque (320×568, 360×740, 568×320).
              const z = status[s.ref];
              const akt = aktuellerStatus(z) || (planOrt ? planOrt.st : done ? "vorort" : null);
              const minuten = z && z.minuten != null ? z.minuten : (ci ? ci.minuten : null);
              const zeigeStatus = !nurLesen && !tagFehler;
              const neben = CHECKIN_STATUS.filter((st) => done || st.key !== "vorort");
              return (
                <div className="no-print" data-anker="mitarbeiter-checkin-status" data-id={s.ref}>
                  <div role="group" aria-label={tt("Dein Status")}
                    style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", alignItems: "stretch" }}>
                    {!done && frueh && <button className="checkin-btn no-print" disabled style={{ flex: "1 1 150px", width: "auto", minWidth: 0 }} title={tt(frueh.text)}>{tt(frueh.text)}</button>}
                    {!done && !frueh && <button className="checkin-btn no-print" disabled={nurLesen || !!tagFehler}
                      style={{ flex: "1 1 150px", whiteSpace: "nowrap", width: "auto", minWidth: 0 }}
                      title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : (tagFehler ? tt(tagFehler) : undefined)}
                      onClick={() => { if (nurLesen || tagFehler) return; check(s); }}>📍 {tt("Ich bin vor Ort")}</button>}
                    {zeigeStatus && neben.map((st) => (
                      <button key={st.key} type="button" className={akt === st.key ? "btn-prim sm" : "btn-ghost sm"}
                        aria-pressed={akt === st.key} disabled={st.key === "unterwegs" && (akt === "vorort" || akt === "feierabend")} title={st.key === "unterwegs" && (akt === "vorort" || akt === "feierabend") ? tt("Du bist für heute schon vor Ort gemeldet.") : undefined} style={{ width: "auto", flex: "0 0 auto", whiteSpace: "nowrap" }}
                        onClick={() => statusGeste(s, st.key)}>{tt(st.label)}</button>
                    ))}
                  </div>
                  {zeigeStatus && akt && minuten != null && (akt === "vorort" || akt === "feierabend")
                    && <div className="hint">{tt("Check-in")}: {tt(checkinStatusStufe(minuten).label)}</div>}
                </div>
              );
            })()}
          </div>
        );
      })}
    </div>
  );
}

// ---------- Antrag : Tausch / Vorschuss ----------
const LEER = { typ: "tausch", betrag: "", grund: "", zielMitarbeiterId: "", schichtKey: "" };
// fixTyp : rend le formulaire pour UN seul type (Tausch OU Vorschuss) — les deux
// sont désormais découplés en sections distinctes (Wortlaut 19.07 : « chez les MA
// Tausch et Vorschuss doivent être décollés »).
function AntragBlock({ me, mitarbeiter, sa, toast, fixTyp, week, weeks = null, nurLesen = false }) {   // B2 : `weeks` = les semaines du MA (N, N+1, N+2 en sont tirées) ; sans elles, la semaine `week` comme avant
  const [f, setF] = useState({ ...LEER, typ: fixTyp || "tausch" });
  const [datei, setDatei] = useState(null);
  const fRef = useRef();
  // ============================================================
  //  05.09.2026 · S10 — LE DOUBLE CLIC QUI FAISAIT DEUX DEMANDES.
  //
  //  Mesuré à l'écran : Hasan dépose 300,00 € « Miete », l'écran tourne, il
  //  reclique — son portail montre UNE ligne, `Lohn > Abzüge` en montre
  //  DEUX. Le bouton restait cliquable pendant tout l'aller-retour du
  //  magasin, et `antragStellen` était appelé SANS `id` : la garde du rejeu
  //  (R18/A6) n'avait rien à reconnaître, et `uid()` fabriquait une seconde
  //  identité à chaque clic.
  //
  //  Deux serrures, pas une : l'écran cesse d'émettre pendant l'envoi
  //  (`sendet`), et le brouillon porte son PROPRE identifiant, stable tant
  //  qu'il n'est pas parti. Un retry réseau, une file hors-ligne qui repart
  //  ou un second clic passé entre les mailles rejouent alors le MÊME id —
  //  le magasin rend la demande déjà déposée au lieu d'en écrire une
  //  seconde. L'identité neuve ne naît qu'avec le brouillon suivant.
  // ============================================================
  const entwurfRef = useRef(uid());
  // Le verrou est un REF, pas seulement un état : deux clics dans le même
  // tick lisent le même `sendet` (React n'a pas encore rendu) et passeraient
  // tous les deux. L'état ne sert qu'à le DIRE à l'écran.
  const sendetRef = useRef(false);
  const [sendet, setSendet] = useState(false);
  // ============================================================
  //  05.09.2026 (soir) · S10, CONFIRMATION À L'ÉCRAN — LE REFUS QUI PASSAIT
  //  TROP VITE POUR ÊTRE LU.
  //
  //  MESURÉ (S10.confirm.json, repariert[0]) : un Vorschuss déposé depuis cet
  //  écran, le verrou d'envoi confirmé actif — et ZÉRO ligne des deux côtés,
  //  ni chez l'homme ni chez la gestion. La porte avait raison : la décision 9
  //  de Proprietaire (« un Vorschuss par homme et par jour ») refusait le dépôt,
  //  parce qu'un premier Vorschuss du même homme, du même jour, attendait
  //  encore une décision. Le refus est NOMMÉ (montant, heure de Berlin) — mais
  //  il ne vivait que dans un toast qui s'efface tout seul.
  //
  //  Un « non » qu'on ne peut plus relire est, pour celui qui est devant
  //  l'écran, exactement un « non » qui n'a pas été dit : le formulaire reste
  //  rempli, le bouton redevient offert, et rien n'explique pourquoi son
  //  argent n'est nulle part. C'est ce qui a fait chercher un défaut là où il
  //  n'y en avait pas.
  //
  //  LE REFUS RESTE DONC AFFICHÉ, sous le bouton, jusqu'à ce que la personne
  //  change quelque chose ou renvoie. Aucun mot neuf : c'est la phrase du
  //  magasin, celle-là même que le toast portait.
  // ============================================================
  const [absage, setAbsage] = useState("");
  const patch = (p) => { setAbsage(""); setF((x) => ({ ...x, ...p })); };
  const kollegen = baustellenPersonal(mitarbeiter || []).filter((m) => m.id !== me.id);   // EXT-15 : Schichttausch nur mit Baustellen-Personal

  // 11.08 — LA SCHICHT QU'ON VEUT ÉCHANGER, ENFIN NOMMÉE.
  //
  // `schichtRef` existait dans le modèle et la validation s'en passait — mais
  // aucun écran ne le remplissait : le Mitarbeiter décrivait son souhait en
  // prose, et l'accord ne pouvait produire aucun échange exécutable. On ne
  // sait pas quelle case toucher. Depuis la décision 37, il est exigé.
  //
  // On réutilise le même relevé que le Check-in (`weekEinsaetze` filtré sur
  // son nom) : une seule façon de lire « mes Schichten de la semaine ».
  const heute = heuteIso();
  const meineSchichten = useMemo(() => {
    if (weeks) return tauschSchichten({ weeks, me, heute });   // B2
    if (!week || !me) return [];
    return weekEinsaetze(week)
      // n°244 : on n'échange pas un jour qui n'a lieu pour personne — même
      // règle et même autorité que le Check-in ci-dessus — n°321 compris.
      .filter((e) => istMeineZelle(e, me.id, me.name) && schichtFindetStatt(e))
      .map((e) => {
        const dd = dayDate(week.monday, e.tag);
        return {
          key: `${e.block}:${e.tag}:${e.pi}`,
          weekTag: week.tag, block: e.block, tag: e.tag, pi: e.pi,
          datum: dd ? isoDay(dd) : null,
          baustelle: e.baustelle || "",
          uhrzeit: e.uhrzeit || (e.von ? `${e.von}${e.bis ? "-" + e.bis : ""}` : ""),
          label: `${tagLbl(dd)} · ${e.baustelle || "—"}${e.von ? ` · ${e.von}` : ""}`,
        };
      })
      .sort((a, b) => a.tag - b.tag);
  }, [week, weeks, me, heute]);
  const gewaehlt = meineSchichten.find((s) => s.key === f.schichtKey) || null;   // B2 : la liste ne porte que des Schichten d'aujourd'hui ou après — une Schicht passée (minuit franchi) n'est plus choisie ; la règle de forme `antragFehler(…, { heute })` le dit aussi
  const stellen = async () => {
    // S10 — la première serrure : tant que l'envoi n'est pas revenu, l'écran
    // n'émet plus. Un second clic ne fabrique rien du tout.
    if (sendetRef.current) return;
    sendetRef.current = true;
    setSendet(true);
    // Le refus d'AVANT ne commente pas l'envoi d'APRÈS.
    setAbsage("");
    try {
      let dateiId = null, fname = null, ohneDokument = false;
      if (datei) { const id = uid(); const an = await anhangOderOhneNetz(id, datei); if (an.gespeichert) { dateiId = id; fname = datei.name; } else ohneDokument = true; }
      // `schichtKey` ne sert qu'au <select> ; ce qui part au magasin est la
      // référence complète — c'est elle qui permettra d'écrire le plan.
      const rest = { ...f };
      delete rest.schichtKey;
      // S10 — la seconde serrure : l'identité du BROUILLON, pas celle du
      // clic. Deux envois du même brouillon portent le même `id`, et le
      // magasin les reconnaît comme un seul dépôt.
      await sa.antragStellen({ ...rest, id: entwurfRef.current, dateiId, fname,
        mitarbeiterId: me.id, name: me.name,
        schichtRef: gewaehlt ? { ...gewaehlt } : null });
      if (ohneDokument) toast && toast(tt(ANTRAG_DOKUMENT_OHNE_NETZ_TEXT), "warn");
      if (wartetInSchlange(SONSTIGE_KEY)) toast && toast(tt(WARTET_TEXT), "warn");
      else toast && toast("✓ " + tt("Antrag gesendet"));
      // Le brouillon est parti : le suivant est quelqu'un d'autre.
      entwurfRef.current = uid();
      setF({ ...LEER, typ: fixTyp || "tausch" }); setDatei(null);
    } catch (e) {
      // S10 (soir) : le refus est DIT deux fois — une qui passe (le toast) et
      // une qui reste (sous le bouton). C'est celle qui reste qu'on peut lire.
      const satz = tt(e.message);
      setAbsage(satz);
      toast && toast(satz, "err");
    }
    finally { sendetRef.current = false; setSendet(false); }
  };
  // n°244, balayage de famille — MÊME DÉFAUT (ii), MÊME ÉCRAN : la règle lit
  // `schichtRef` ; l'écran ne lui passait que `f`, qui ne porte que
  // `schichtKey` (la valeur du <select>). `schichtRef` n'était construit que
  // dans `stellen()`, trop tard pour le bouton. Choisir sa Schicht ne levait
  // donc JAMAIS le verrou. Le magasin, lui, l'acceptait déjà —
  // `antragStellen` appelle la même règle AVEC `schichtRef` : l'écran était
  // plus strict que lui. Depuis la décision 37, les deux exigent la Schicht,
  // et cette ligne reste ce qui les fait dire la même chose au même instant.
  const fehler = antragFehler({ ...f, mitarbeiterId: me.id, schichtRef: gewaehlt }, { heute: heuteIso() });   // revue (réserve 1) : la garde des dates passées (B2) aussi au bouton
  return (
    <div>
      {!fixTyp &&
        <div className="sa-typ no-print">
          {ANTRAG_TYP.map((tp) => (
            <button key={tp} className={f.typ === tp ? "on" : ""} onClick={() => patch({ typ: tp })}>
              {typInfo(tp).ic} {tt(typInfo(tp).label)}</button>
          ))}
        </div>}
      <div className="fp-form">
        {f.typ === "vorschuss" &&
          <label className="lbl">{tt("Betrag")} *
            <input className="inp" inputMode="decimal" value={f.betrag} onChange={(e) => patch({ betrag: e.target.value })} placeholder="z. B. 300" /></label>}
        {/* 06.09.2026 · DÉCISION 37 (S29) — LES DEUX <select> N'OFFRENT PLUS
            LE VIDE. Leurs deux premières lignes étaient des réponses : on
            pouvait déposer un échange sans dire quel jour ni avec qui, et
            l'accord ne pouvait ensuite rien écrire dans le plan
            (`tauschUmsetzbarFehler`). Ce sont désormais des INVITES —
            `disabled`, donc impossibles à choisir — et la règle du dépôt
            (`antragFehler`) demande les mêmes champs que l'exécution. La
            clef « — Schicht wählen — » existe déjà dans les six langues. */}
        {f.typ === "tausch" &&
          <label className="lbl">{tt("Welche Schicht")} *
            <JosanWahl className="inp" value={f.schichtKey} onChange={(e) => patch({ schichtKey: e.target.value })}>
              <option value="" disabled>{tt("— Schicht wählen —")}</option>
              {meineSchichten.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </JosanWahl>
            {!meineSchichten.length &&
              <span className="fns">{tt(weeks ? "Keine kommenden Schichten in den nächsten drei Wochen." : "Diese Woche keine eingeplanten Schichten.")}</span>}
          </label>}
        {f.typ === "tausch" &&
          <label className="lbl">{tt("Tausch mit")} *
            <JosanWahl className="inp" value={f.zielMitarbeiterId} onChange={(e) => patch({ zielMitarbeiterId: e.target.value })}>
              <option value="" disabled>{tt("— Kollegen wählen —")}</option>
              {kollegen.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </JosanWahl></label>}
        {/* 04.09.2026, ronde RESPONSIVE — l'écran du Mitarbeiter est un écran
            de TÉLÉPHONE : le motif et le document prennent la ligne entière.
            La colonne se nomme (`.fbreit`, à côté de `.lbl` qui la met déjà en
            forme), elle ne s'écrit plus en dur dans le JSX. */}
        {/* Décision 37 : pour un Tausch, le motif est PFLICHT — c'est lui que
            le collègue lit pour dire oui, et l'Einsatzleitung pour trancher.
            Pour un Vorschuss il reste facultatif : rien ne change là. */}
        <label className="lbl fbreit">{tt("Grund / Wunsch")}{f.typ === "tausch" ? " *" : ""}
          <textarea className="inp ta" rows={2} value={f.grund} onChange={(e) => patch({ grund: e.target.value })} /></label>
        <label className="lbl fbreit">{tt("Dokument (optional)")}
          {/* MA-3 (23.12) : le champ natif parlait la langue du navigateur (« Choose File ») ; le bouton de la maison, comme Urlaub. */}
          <button type="button" className="btn-ghost sm" disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => { if (fRef.current) fRef.current.click(); }}>{tt(datei ? "Andere Datei wählen" : "Foto / PDF auswählen")}</button>
          <input ref={fRef} type="file" accept="image/*,application/pdf" hidden
            onChange={async (e) => { const x = e.target.files && e.target.files[0]; if (!x) return;
              try { setDatei(await prepFile(x, 1400)); } catch (err) { toast && toast(tt(err.message), "err"); } }} />
          {datei && <span className="fns">📎 {datei.name}</span>}</label>
      </div>
      <div className="kf-lt-akt" style={{ marginTop: "var(--sp-2)" }}>
        {/* S10 — le bouton se ferme PENDANT l'envoi et le dit : « Wird
            gesendet … ». Un écran qui reste offert alors qu'il travaille
            invite au second clic ; c'est ce clic-là qui a fait deux
            Vorschüsse de 300,00 € pour un seul loyer. */}
        <button data-anker="mitarbeiter-vorschuss" className="btn-prim fp-einst-btn" disabled={!!fehler || nurLesen || sendet}
          data-testid="antrag-senden"
          title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}
          onClick={() => { if (nurLesen) return; stellen(); }}>
          {sendet ? tt("Wird gesendet …") : tt("Antrag senden")}</button>
        {/* `.neg` est le rouge de la maison (styles.js) — la couleur ne
            s'écrit plus en dur dans le JSX, et elle suit le thème sombre. */}
        {fehler && <span className="fns neg">{tt(fehler)}</span>}
      </div>
      {/* S10 (soir) — LE REFUS QUI RESTE. `fehler` ci-dessus est la règle de
          FORME, jugée avant le clic ; celui-ci est le « non » du MAGASIN,
          rendu après l'aller-retour (décision 9 : un Vorschuss par jour ;
          une Schicht qui porte déjà un échange ; un jour qui n'a pas lieu).
          Deux natures, deux places — et celle-ci survit au toast. */}
      {absage && <div className="fns neg" data-testid="antrag-absage" role="alert"
        style={{ marginTop: "var(--sp-1)" }}>{absage}</div>}
    </div>
  );
}

//  `nurLesen` (n°303 · Wortlaut 162) — « pas d'Antrag (Vorschuss…) », et pas
//  de Check-in : le Check-in dit « je suis SUR PLACE », un fait de présence
//  que seule sa présence peut créer. Ses demandes déjà déposées, elles,
//  restent listées et lues.
export default function MaSonstigeAntraege({ me, mitarbeiter = [], week, weeks = null, toast, onZurueck, ansicht = "checkin", nurLesen = false, onAntworten = null }) {
  const sa = useSonstigeAntraege();
  const meine = useMemo(() => antraegeVon(sa.antraege, me && me.id)
    .filter((a) => ansicht === "tausch" || ansicht === "vorschuss" ? a.typ === ansicht : false), [sa.antraege, me, ansicht]);
  // 11.08 — les échanges qu'on me DEMANDE, et qui attendent ma réponse.
  const anMich = useMemo(() => (sa.antraege || []).filter((a) =>
    a.typ === "tausch" && a.status === "kollege" && a.zielMitarbeiterId === (me && me.id)),
  [sa.antraege, me]);
  // ============================================================
  //  16.10.2026 · BUGS-947 (S091-1) — LES DEUX BOUTONS DE LA RÉPONSE SE
  //  FERMENT PENDANT L'ALLER-RETOUR.
  //
  //  Rien ne les tenait. Le magasin, lui, garde bien la porte
  //  (`status === "kollege"`), donc un SECOND clic séquentiel ne faisait
  //  qu'un toast d'erreur — c'est le cas bénin. Les deux qui coûtent :
  //
  //    · « oui » puis « non » en deux tapes rapides. `sGet`/`sSet` n'est pas
  //      atomique : les deux écritures lisent le même état « kollege »,
  //      passent la porte toutes les deux, et la DERNIÈRE écrit. Le collègue
  //      a dit oui, le plan lit non — ou l'inverse, et il se retrouve inscrit
  //      sur une Schicht qu'il a refusée.
  //    · le doigt ganté sur un téléphone de chantier, que le commentaire de
  //      la rangée d'actions juste en dessous nomme déjà : « pour qu'un doigt
  //      ganté ne dise jamais oui à la place de non ». La largeur ne suffit
  //      pas si le premier clic laisse le second partir.
  //
  //  `antwortet` porte l'id de la demande en cours, pas un booléen : deux
  //  demandes différentes se répondent toujours en parallèle, c'est la MÊME
  //  qui se verrouille. Le `finally` rend la main même sur un refus du
  //  magasin — sinon un échec réseau condamnerait la ligne pour de bon.
  // ============================================================
  const [antwortet, setAntwortet] = useState(null);

  // Un refus exige son motif (décision du 09.08) : la boîte maison le
  // réclame, et le magasin refuse sans lui — les deux disent la même chose.
  const kollegeAntwort = async (a, antwort) => {
    if (antwortet) return;
    let grund = null;
    if (antwort === "nein") {
      const r = await frage({ titel: tt("Warum geht es nicht?"),
        text: tt("Dein Kollege muss wissen, was er suchen soll."),
        // n°220 : la boîte disait « Bemerkung (optional) » et laissait envoyer
        // à vide — le magasin refusait (« Eine Absage braucht einen Grund »)
        // et l'écran avalait l'erreur : clic, rien, pas un mot. `pflicht`
        // verrouille le bouton (leçon n°19 : un motif que l'on peut sauter
        // n'est pas un motif) et l'étiquette dit enfin la vérité.
        eingabe: { label: "Grund", pflicht: true,
          platzhalter: tt("z. B. Ich bin an dem Tag selbst eingeplant") },
        // n°145 : la clé s'appelle `okLabel`. Écrit `ok`, le libellé n'était
        // JAMAIS lu (FrageHost ne transmet que `okLabel`) et le collègue voyait
        // « OK, löschen » pour envoyer une simple absage.
        gefahr: false, okLabel: tt("Absage senden") });
      if (!r || !r.ok || !String(r.text || "").trim()) return;
      grund = r.text;
    }
    // La boîte du motif rend la main au doigt : le verrou se pose APRÈS elle,
    // juste devant l'écriture, sinon un « Abbrechen » laisserait la ligne
    // fermée.
    if (antwortet) return;
    setAntwortet(a.id);
    try {
      await sa.tauschKollegeAntwort({ id: a.id, mitarbeiterId: me.id, antwort, grund });
      if (wartetInSchlange(SONSTIGE_KEY)) { toast && toast(tt(WARTET_TEXT), "warn"); return; }
      toast && toast(antwort === "ja"
        ? "✓ " + tt("Zusage gesendet — die Einsatzleitung entscheidet jetzt")
        : tt("Absage gesendet"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
    finally { setAntwortet(null); }
  };
  // ============================================================
  //  24.09.2026 — ORDRE DE PROPRIETAIRE (100 % Seitenabdeckung) : LE DEMANDEUR
  //  RETIRE SA PROPRE DEMANDE, AVANT TOUTE DÉCISION.
  //
  //  « MEINE TAUSCHANTRÄGE » (plus bas) n'affichait la carte que pour la
  //  LIRE : ni au statut « kollege » (elle bloquait la case chez le
  //  collègue nommé), ni au statut « beantragt » (avant l'examen de la
  //  Disposition), le demandeur n'avait un seul geste. La porte
  //  `tauschZurueckziehen` (repository.js) exige un motif — la boîte de la
  //  maison le capture, comme `kollegeAntwort` (nein) juste au-dessus.
  // ============================================================
  const tauschZurueckziehen = async (a) => {
    const r = await frage({
      titel: tt("Schichttausch-Antrag zurückziehen?"),
      text: (a.schichtRef && a.schichtRef.label) || a.grund || "",
      details: tt("Der Antrag wird geschlossen. Dein Kollege und die Einsatzleitung werden benachrichtigt."),
      gefahr: true,
      okLabel: tt("Antrag zurückziehen"),
      eingabe: { label: tt("Grund"), pflicht: true },
    });
    if (!r || !r.ok) return;
    try {
      await sa.tauschZurueckziehen({ id: a.id, akteur: me.id, grund: String(r.text || "").trim() });
      toast && toast("↩ " + tt("Antrag zurückgezogen"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  if (!me) return <div className="hint">{tt("Kein Mitarbeiter.")}</div>;
  return (
    <div className="kf-lt">
      {ansicht === "checkin" && <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("📍")}</span>
          <span className="sec-t">{tt("CHECK-IN — ICH BIN VOR ORT")}</span>
          {onZurueck && <span className="sec-act no-print"><button className="btn-ghost sm" onClick={onZurueck}>← {tt("Zurück")}</button></span>}
        </div>
        <div className="sec-b"><CheckinBlock me={me} week={week} sa={sa} toast={toast} nurLesen={nurLesen} /></div>
      </section>}

      {ansicht === "tausch" && <section className="sec antrag-einzeln tausch">
        <div className="sec-h"><span className="sec-n">{secIkone("🔄")}</span>
          <span className="sec-t">{tt("SCHICHT-TAUSCH BEANTRAGEN")}</span>
          {onZurueck && <span className="sec-act no-print"><button className="btn-ghost sm" onClick={onZurueck}>← {tt("Zurück")}</button></span>}
        </div>
        <div className="sec-b"><div className="hint antrag-einzeln-hint">{tt("Nur Schicht-Tausch: Zuerst sagt dein Kollege zu, dann entscheidet die Einsatzleitung.")}</div>
          <AntragBlock me={me} mitarbeiter={mitarbeiter} sa={sa} toast={toast} fixTyp="tausch" week={week} weeks={weeks} nurLesen={nurLesen} /></div>
      </section>}

      {/* 11.08 — CE QU'ON DEMANDE À *MOI*. `antraegeVon` ne liste que mes
          PROPRES demandes : celui qu'on voulait faire travailler à la place
          d'un autre ne voyait donc rien, et son nom servait seulement à
          décorer l'écran de la Disposition. Proprietaire : « il doit accepter
          d'abord ». Sans cette section, il n'a nulle part où le faire. */}
      {ansicht === "tausch" && anMich.length > 0 &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("🙋")}</span>
            <span className="sec-t">{tt("TAUSCH-ANFRAGEN AN MICH")} ({anMich.length})</span></div>
          <div className="sec-b"><div className="hint">{tt("Es ist deine Schicht, die sich ändern würde — ohne deine Zusage passiert nichts.")}</div>
            <div className="kf-liste">
              {anMich.map((a) => (
                <div key={a.id} className="kf-item orange" data-anker="mitarbeiter-tausch-antwort" data-id={a.id}>
                  <div className="kf-item-h">
                    <b className="kf-item-t">🔄 {a.name || tt("Ein Kollege")}</b>
                    <span className="grow" />
                    {a.schichtRef && a.schichtRef.label &&
                      <span className="kf-chip grau">{a.schichtRef.label}</span>}
                  </div>
                  {a.grund && <div className="kf-item-z"><span>{a.grund}</span></div>}
                  {/* 04.09.2026, ronde RESPONSIVE — deux réponses OPPOSÉES au
                      pouce : elles quittent `.kf-item-z` (une ligne de méta,
                      resserrée à 8 px en dur) pour `.kf-lt-akt`, la rangée
                      d'actions de la maison — 44 px, repli, et pleine largeur
                      chacune sous 390 px, pour qu'un doigt ganté ne dise
                      jamais oui à la place de non. */}
                  {(() => { const knoepfe = (q2Gesperrt) => (<div className="kf-lt-akt">
                    <button className="bst-ok" disabled={nurLesen || antwortet === a.id} {...(q2Gesperrt ? { disabled: true } : {})} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => kollegeAntwort(a, "ja")}>
                      ✓ {tt("Ich tausche mit dir")}</button>
                    <button className="bst-nein solid" disabled={nurLesen || antwortet === a.id} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => kollegeAntwort(a, "nein")}>
                      ✕ {tt("Geht bei mir nicht")}</button>
                  </div>);
                  return tauschPruefungAn() ? <MaTauschZusage a={a}>{knoepfe}</MaTauschZusage> : knoepfe(false); })()}{/* N3 Q2 (13.12) · clé n3:q2_reste_1213 : la Zusage vérifiée (fonction, Nachweis) — AUS : les boutons d'hier */}
                </div>))}
            </div></div>
        </section>}

      {ansicht === "vorschuss" && <section className="sec antrag-einzeln vorschuss">
        <div className="sec-h"><span className="sec-n">{secIkone("💶")}</span>
          <span className="sec-t">{tt("VORSCHUSS BEANTRAGEN")}</span>
          {onZurueck && <span className="sec-act no-print"><button className="btn-ghost sm" onClick={onZurueck}>← {tt("Zurück")}</button></span>}
        </div>
        <div className="sec-b"><div className="hint antrag-einzeln-hint">{tt("Nur Vorschuss: Diese Anfrage geht an Lohnbuchhaltung und Geschäftsführung.")}</div>
          <AntragBlock me={me} mitarbeiter={mitarbeiter} sa={sa} toast={toast} fixTyp="vorschuss" nurLesen={nurLesen} /></div>
      </section>}

      {meine.length > 0 &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("≣")}</span>
            <span className="sec-t">{tt(ansicht === "tausch" ? "MEINE TAUSCHANTRÄGE" : "MEINE VORSCHÜSSE")} ({meine.length})</span></div>
          <div className="sec-b"><div className="kf-liste">
            {meine.map((a) => {
              const ti = typInfo(a.typ), st = statusInfo(a.status);
              return (
                <div key={a.id} className={"kf-item " + st.farbe}>
                  <div className="kf-item-h"><b className="kf-item-t">{ti.ic} {tt(ti.label)}</b>
                    <span className="grow" />
                    {/* 11.09.2026 (campagne VT2609) — LE MÊME EURO, DEUX FORMES.
                        Ici le montant sortait brut (« 300 € », « 249.5 € ») alors
                        que la décision de la GF et le Lohn le rendent formaté
                        (« 300,00 € »). Le Mitarbeiter lisait son avance autrement
                        que celui qui la décide. Un montant s'écrit d'une seule
                        façon dans la maison. */}
                    {a.betrag != null && <span className="kf-chip grau">{euro(a.betrag)}</span>}
                    {/* 24.09.2026 — la CLASSE (st.farbe) ne distingue pas
                        kollege/beantragt/rueckfrage (les trois rendaient
                        « orange ») : une recette qui la lisait ne pouvait pas
                        les séparer. `data-status` porte la clé, jamais le mot
                        traduit — aucun changement visuel. */}
                    <WartetAufNetz schluessel={SONSTIGE_KEY} liste="antraege" id={a.id} klasse="kf-chip orange"><span className={"kf-chip " + st.farbe} data-status={st.key}>{tt(st.key === "rueckfrage" ? RUECKFRAGE_AN_DICH : st.label)}</span></WartetAufNetz></div>
                  {antragWorum(a, mitarbeiter) && <div className="kf-item-z" data-testid="antrag-worum"><span>{antragWorum(a, mitarbeiter)}</span></div>}{/* MA-3 (23.12) : quelle Schicht, avec qui, demandé quand */}
                  {a.grund && <div className="kf-item-g">{a.grund}</div>}{a.typ === "vorschuss" && vorschussAbzugText(a) && <div className="kf-item-g" data-testid="ma-vorschuss-abzug">✂ {vorschussAbzugText(a, new Date(), tt)}</div>}{/* M1.ba-01 (12.11) : ce qui est retenu, et quand le reste est dû (antraege/logic.js vorschussAbzugText) */}
                  {a.bearbeitungNotiz && <div className="kf-item-g">{a.status === "rueckfrage" ? <b>{tt("Rückfrage")}: </b> : "📝 "}{a.bearbeitungNotiz}</div>}<RueckfrageAntworten antrag={a} onAntworten={onAntworten} nurLesen={nurLesen} />
                  {/* 03.09.2026 — « entfallen » SANS SON MOTIF ne dirait rien :
                      le Mitarbeiter lirait une fin sans savoir si on l'a
                      refusé. Le motif vient du magasin (donc traduit par
                      tt(), comme les messages d'erreur du formulaire). */}
                  {a.entfallenGrund && <div className="kf-item-g">⚠️ {tt(a.entfallenGrund)}</div>}
                  {/* 24.09.2026 — le seul geste que ce demandeur n'avait pas :
                      retirer sa propre demande avant toute décision. */}
                  {a.typ === "tausch" && ["kollege", "beantragt"].includes(a.status) &&
                    <div className="kf-lt-akt no-print">
                      <button className="btn-ghost sm" disabled={nurLesen}
                        title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}
                        onClick={() => { if (nurLesen) return; tauschZurueckziehen(a); }}>
                        ↩ {tt("Zurückziehen")}</button>
                    </div>}
                </div>
              );
            })}
          </div></div>
        </section>}
    </div>
  );
}
