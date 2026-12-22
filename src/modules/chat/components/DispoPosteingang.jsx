// ============================================================
//  L'ÉCRAN DE RÉCEPTION DE LA DISPOSITION — le courrier des Mitarbeiter.
//
//  ORDRE DE PROPRIETAIRE (12.09.2026) : « le chat des Mitarbeiter doit pouvoir être
//  modernisé et écrire à toutes les Abteilungen, et il doit avoir un écran de
//  réception au niveau de la Disposition. »
//
//  CE QUE CET ÉCRAN MONTRE : les fils que les hommes ont adressés à MON
//  Abteilung — qui a écrit, quand, le dernier mot, et combien je n'ai pas lu.
//  La Geschäftsführung et l'Administrator voient les dix adresses ; un profil
//  de métier ne voit que la sienne, parce qu'un message adressé au Kraftstoff
//  ne regarde pas la Lohnbuchhaltung.
//
//  SIM5 (24.10.2026) — LE SECOND AXE : PAR MITARBEITER. « le Postfach général
//  doit devenir des sous-Postfächer PAR PROFIL et PAR MITARBEITER. » L'axe par
//  profil était là (la boîte est bornée au profil, et se filtre par Abteilung) ;
//  celui par HOMME manquait — qui avait écrit à trois Abteilungen faisait trois
//  lignes qu'aucune vue ne rassemblait. C'est une LECTURE de ce que chaque fil
//  porte déjà (`wer`, `maId`) : `posteingangNachMitarbeiter` (logic.js) groupe,
//  et rien d'autre ne bouge — aucune porte de données neuve, aucun droit élargi,
//  le fil s'ouvre par le même chemin qu'hier. Un `select` et non une rangée de
//  boutons : les hommes sont des centaines là où les Abteilungen sont dix
//  (même motif que `PostfachWahl`, 24.10).
//
//  CE QU'IL NE FAIT PAS : ouvrir une adresse vers quelqu'un qui n'a pas de
//  lien direct avec les hommes (correction de Proprietaire le même jour :
//  statistique, Teamleiter, Projektmanager n'y sont pas). La liste vit dans
//  `logic.js#CHAT_ABTEILUNGEN`, une seule autorité pour les deux bouts.
// ============================================================
import { useState, useMemo, useEffect } from "react"; import { jahrStelle } from "../../../lib/dates.js";   // fix:datum_jjjj_1222 (AUS : « 2-digit », hier)
import { tt, activeLocale } from "../../../i18n.js";
import { useAbteilungPosteingang } from "../hooks.js"; import { auditQuellen, leerText, dossierAudit3An, NICHT_GELESEN } from "../../../lib/dossierAudit3_1219.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { useQueryClient } from "@tanstack/react-query";   // fix:dossier_audit_3_1219
import { chatRepository } from "../repository.js";
import { chatAbteilungenFuer, posteingangNachMitarbeiter } from "../logic.js"; import { abteilungGesteVerboten, abteilungGesteGrund } from "../abteilungGesten.js";   // e19b 17.11 (AUS)
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { DispoFaden } from "./DispoChatFaeden.jsx";

function fmtWann(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "";
  const heute = new Date();
  const gleicherTag = d.toDateString() === heute.toDateString();
  return gleicherTag
    ? d.toLocaleTimeString(activeLocale(), { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString(activeLocale(), { day: "2-digit", month: "2-digit", year: jahrStelle() });
}

export default function DispoPosteingang({ data = null, drole = null, michId = null, michName = "", schreibRechte = null, toast = null, nurLesen = false, onFaden = null }) {
  const meine = useMemo(() => chatAbteilungenFuer(drole), [drole]);
  const [filter, setFilter] = useState("");
  const [maFilter, setMaFilter] = useState("");   // SIM5 — le sous-Postfach d'UN homme
  const [offen, setOffen] = useState(null);      // le fil ouvert
  const [marke, setMarke] = useState(0);         // relire après avoir fermé un fil
  const [zeigeArchiv, setZeigeArchiv] = useState(false);
  const faeden = useAbteilungPosteingang(drole, michId, marke); const qcAudit = useQueryClient(); const postGefallen = useLeseFehler(auditQuellen(["state:chatindex", "chat:konv:a_*"])) || (dossierAudit3An() && ((qcAudit.getQueryState(["chat-abt-buero", drole || "?", michId || "?", marke]) || {}).status === "error"));   // fix:dossier_audit_3_1219 : une lecture tombée n'est pas « keine Nachricht »
  // r363.8 (01.11.2026) — LE FIL OUVERT EST DIT À L'ÉCRAN VOISIN. `MsgsView`
  // (App.jsx) a sa propre zone d'écriture sous ce Posteingang ; elle visait
  // d'office le PREMIER homme du registre, pas celui du fil ouvert ici, et la
  // réponse partait chez un autre (Deploy WF5, Staging). Le fil se décrit par
  // ce qu'il PORTE — son `konvId` et la fiche `maId` de l'homme qui a écrit —,
  // jamais par un nom à rechercher. Fermer le fil (ou quitter l'écran) rend
  // `null` : l'écran voisin retrouve son comportement d'hier.
  const offenKonvId = offen ? offen.konvId : null;
  useEffect(() => {
    if (typeof onFaden !== "function") return undefined;
    onFaden(offen ? { konvId: offen.konvId, maId: offen.maId || null, wer: offen.wer || "", abteilungId: offen.abteilungId || null } : null);
    return () => onFaden(null);
  }, [offenKonvId, onFaden]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!meine.length) {
    return <div className="hint">{tt("Für dieses Profil ist kein Posteingang hinterlegt.")}</div>;
  }

  if (offen) {
    // Le fil de la Disposition, tel quel : un seul composant de conversation
    // pour le chantier et pour le courrier d'un homme — deux fils qui se
    // ressemblent ne doivent pas avoir deux codes qui divergent.
    return (
      <DispoFaden
        faden={{
          id: offen.konvId,
          baustelle: `${offen.abteilung.ikone} ${tt(offen.abteilung.label)} · ${offen.wer}`,
          team: offen.wer ? [{ name: offen.wer, id: offen.maId || null }] : [],   // r363.8 : la cloche suit la fiche du fil, pas un homonyme
          archiviert: !!offen.archiviert,
          abteilungId: offen.abteilungId,
        }}
        data={data}
        me={{ id: michId, name: michName }}
        tt={tt}
        toast={toast}
        drole={drole}
        schreibRechte={schreibRechte}
        nurLesen={nurLesen || abteilungGesteVerboten(drole, offen.konvId)}   // e19b : le fil d'une autre Abteilung se lit sans quittance « lu »
        onZurueck={() => { setOffen(null); setMarke((m) => m + 1); }}
      />
    );
  }

  // 12.09.2026 — L'ARCHIVE : une affaire classée sort de la boîte sans être
  // perdue. Elle se relit ici, et elle revient toute seule si l'homme réécrit.
  const nachFilter = filter ? faeden.filter((f) => f.abteilungId === filter) : faeden;
  // SIM5 — les hommes qui ont écrit DANS CETTE VUE, chacun avec ses non-lus.
  // Les options se calculent après le filtre d'Abteilung : on n'offre pas un
  // homme dont la vue ouverte ne montre rien. Un choix qui disparaît ainsi
  // retombe sur « tous » — jamais sur une boîte qui n'existe plus (n°302).
  const nachMa = posteingangNachMitarbeiter(nachFilter);
  const maGewaehlt = nachMa.some((g) => g.id === maFilter) ? maFilter : "";
  const nachBeiden = maGewaehlt
    ? nachFilter.filter((f) => (String(f.maId || "") || String(f.wer || "")) === maGewaehlt)
    : nachFilter;
  const sichtbar = nachBeiden.filter((f) => (zeigeArchiv ? f.archiviert : !f.archiviert));
  const archivN = nachBeiden.filter((f) => f.archiviert).length;
  const offeneN = faeden.filter((f) => !f.archiviert).reduce((s, f) => s + (f.ungelesen || 0), 0);
  const archiviere = async (f) => {
    try {
      await chatRepository.archivieren(f.konvId, { akteur: michName, drole });
      setMarke((m) => m + 1);
      if (toast) toast(tt("Unterhaltung archiviert"));
    } catch (e) { console.warn("[chat] archivieren", e); if (toast) toast(tt("Archivieren fehlgeschlagen"), "err"); }   // audit2 F4 : le geste raté se dit (même phrase que Team)
  };
  const hole = async (f) => {
    try {
      await chatRepository.reaktivieren(f.konvId, { akteur: michName, drole });
      setMarke((m) => m + 1);
      if (toast) toast(tt("Unterhaltung wieder geöffnet"));
    } catch (e) { console.warn("[chat] reaktivieren", e); if (toast) toast(tt("Das hat nicht geklappt — bitte erneut versuchen."), "err"); }
  };

  return (
    <div className="chatwrap rf-komm rf-komm-msgs">
      <div className="chat-abt-h">
        <b>{tt("Posteingang der Mitarbeiter")}</b>
        <span className="fns">
          {offeneN
            ? `${offeneN} ${tt("ungelesen")}`
            : tt("Alles gelesen.")}
        </span>
      </div>

      <div className="dok-nav-links" style={{ marginBottom: 8 }}>
        <button className={"btn-ghost sm" + (zeigeArchiv ? "" : " on")} data-anker="postfach.zeige-offen" onClick={() => setZeigeArchiv(false)}>
          📥 {tt("Posteingang")}
        </button>
        <button className={"btn-ghost sm" + (zeigeArchiv ? " on" : "")} data-anker="postfach.zeige-archiv" onClick={() => setZeigeArchiv(true)}>
          🗃 {tt("Archiv")}{archivN ? ` (${archivN})` : ""}
        </button>
      </div>

      {meine.length > 1 && (
        <div className="dok-nav-links" style={{ marginBottom: 8 }}>
          <button className={"btn-ghost sm" + (filter ? "" : " on")} onClick={() => setFilter("")}>
            {tt("Alle")}
          </button>
          {meine.map((a) => {
            const n = faeden.filter((f) => f.abteilungId === a.id).reduce((s, f) => s + (f.ungelesen || 0), 0);
            return (
              <button key={a.id} className={"btn-ghost sm" + (filter === a.id ? " on" : "")}
                onClick={() => setFilter(a.id)}>
                {a.ikone} {tt(a.label)}{n > 0 ? ` (${n})` : ""}
              </button>
            );
          })}
        </div>
      )}

      {nachMa.length > 1 && (
        <div className="nc-filter" style={{ marginBottom: 8 }}>
          <label className="lbl" htmlFor="pf-ma-wahl">{tt("Mitarbeiter")}</label>
          <JosanWahl id="pf-ma-wahl" value={maGewaehlt} aria-label={tt("Mitarbeiter")}
            data-anker="postfach.ma-wahl" onChange={(e) => setMaFilter(e.target.value)}>
            <option value="">{tt("Alle Mitarbeiter")}</option>
            {nachMa.map((g) => (
              <option key={g.id} value={g.id}>
                {g.wer || g.id}{g.ungelesen > 0 ? ` (${g.ungelesen})` : ""}
              </option>
            ))}
          </JosanWahl>
        </div>
      )}

      {sichtbar.length === 0 ? (
        <div className="hint">{zeigeArchiv
          ? tt("Keine archivierte Unterhaltung.")
          : (maGewaehlt ? tt(leerText(postGefallen, NICHT_GELESEN.nachrichten, "Von diesem Mitarbeiter liegt hier nichts Offenes."))
            : tt(leerText(postGefallen, NICHT_GELESEN.nachrichten, "Noch keine Nachricht von einem Mitarbeiter an deine Abteilung.")))}</div>
      ) : (
        <div className="chat-schichtliste">
          {sichtbar.map((f) => (
            <div key={f.konvId} data-anker={"postfach.fil." + f.konvId} className="chat-post-zeile">
            <button className={"chat-schicht-karte" + (f.ungelesen ? " neu" : "") + (f.archiviert ? " archiv" : "")}
              onClick={() => setOffen(f)}>
              <div className="csk-head">
                <span className="csk-bst" title={f.wer}>{f.wer}</span>
                <span className="csk-tag aktiv">{f.abteilung.ikone} {tt(f.abteilung.label)}</span>
                {f.ungelesen > 0 && <span className="csk-badge">{f.ungelesen}</span>}
              </div>
              <div className="csk-meta">
                {fmtWann(f.letzteTs)}
                {f.vomBuero ? " · " + tt("zuletzt geantwortet") : " · " + tt("wartet auf Antwort")}
                {" · "}{f.anzahl} {tt("Nachrichten")}
              </div>
              <div className="fns" style={{ marginTop: 4 }}>{f.letzterText || tt("Datei")}</div>
            </button>
            {!nurLesen && (f.archiviert
              ? <button className="btn-ghost sm" data-anker={"postfach.fil-reaktivieren." + f.konvId} disabled={abteilungGesteVerboten(drole, f.konvId)} title={abteilungGesteVerboten(drole, f.konvId) ? tt(abteilungGesteGrund(f.konvId)) : tt("Wieder in den Posteingang holen")}
                  onClick={() => hole(f)}>↩ {tt("Wieder öffnen")}</button>
              : <button className="btn-ghost sm" data-anker={"postfach.fil-archivieren." + f.konvId} disabled={abteilungGesteVerboten(drole, f.konvId)} title={abteilungGesteVerboten(drole, f.konvId) ? tt(abteilungGesteGrund(f.konvId)) : tt("Aus dem Posteingang nehmen — die Unterhaltung bleibt lesbar")}
                  onClick={() => archiviere(f)}>🗃 {tt("Archivieren")}</button>)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
