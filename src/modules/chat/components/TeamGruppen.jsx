// ============================================================
//  07.11.2026 · TEAM-CHAT · ÉTAPE 5 — LES GROUPES À L'ÉCRAN (onglet Team).
//  Une bande « Gruppen » au-dessus de la messagerie : une puce par groupe
//  (image ou initiales, nom en entier, type, « N zu bestätigen »), et
//  « Neue Gruppe » pour qui porte schreiben.chat_gruppen. Le fil s'ouvre
//  dans la fenêtre de la maison (.modal-bg, z 50) : rien de flottant au-dessus.
//  L'écran ne décide aucun droit : il cache ce que le serveur refuserait
//  (darf_anlegen, verwalter) et montre le refus du serveur s'il arrive.
//  nurLesen (Nur-Ansicht) : on lit, on n'écrit, ne confirme ni ne verwaltet rien.
// ============================================================
import { useTeamAnhaenge, ohneDateiname } from "../teamAnhang1225.js"; import { zeitOderLeer } from "../../../lib/zeitOderLeer.js"; import TeamAnhang from "./TeamAnhang.jsx";
import { useCallback, useEffect, useRef, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js";
import { useChatDiktat } from "../diktat/useChatDiktat.js"; import { ChatDiktatKnopf, ChatDiktatZeile } from "../diktat/ChatDiktat.jsx"; import BildZuschnitt from "../../gemeinsam/BildZuschnitt.jsx";   // KOMM-12 : recadrer, fond blanc
import { GRUPPEN_TYPEN, gruppenTypLabel, gruppenName, gruppenText, gruppenKuerzel, neueGruppenNachrichtId,
  bestaetigungZustand, darfBestaetigungVerlangen, bildGueltig, gruppenServer } from "../gruppen.js";
import { useWiederLesen, nurNeueste } from "../wiederLesen.js";   // rev-chat K3 : le fil ouvert se relit (30 s, retour sur l'onglet)
import { brouillonNachSenden } from "../logic.js";   // rev-chat K1 : ce qui est tapé pendant l'envoi reste

const fehlerText = (e, tt) => (e && e.code === "42501" ? tt("Dafür fehlt die Berechtigung.") : tt("Das hat nicht geklappt — bitte erneut versuchen."));
const zeit = (iso) => zeitOderLeer(iso, (d) => d.toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }));

export function GruppenBild({ g, groesse = 40 }) {
  return g && g.bild
    ? <img className="tg-bild" src={g.bild} alt="" width={groesse} height={groesse} style={{ width: groesse, height: groesse }} />
    : <span className={"tg-bild tg-bild-" + ((g && g.typ) || "allgemein")} aria-hidden="true" style={{ width: groesse, height: groesse }}>{gruppenKuerzel(g && g.name)}</span>;
}

/** Die Bande : meine Gruppen, « Neue Gruppe ». */
export default function TeamGruppen({ server = gruppenServer, tt = (s) => s, toast = null, nurLesen = false, anfang = null }) {
  const [stand, setStand] = useState(anfang);
  const [offen, setOffen] = useState(null);     // id der geöffneten Gruppe
  const [neu, setNeu] = useState(false);
  const laden = useCallback(() => server.meine().then(setStand, () => { /* 11.11 : relecture ratée (rejet) — la bande déjà lue reste ; rev-chat : un null du serveur (plus de droit) la retire, comme au premier montage */ }), [server]); useTabellenRuf(/^team_gruppen/, laden);
  useEffect(() => {
    let aus = false;
    server.meine().then((r) => { if (!aus) setStand(r); }, () => { if (!aus) setStand(null); });
    return () => { aus = true; };
  }, [server]);
  if (!stand) return null;                       // pas d'accès (ou serveur muet) : l'écran ne devine pas
  const gruppen = Array.isArray(stand.gruppen) ? stand.gruppen : [];
  const darfAnlegen = !!stand.darf_anlegen && !nurLesen;
  if (!gruppen.length && !darfAnlegen) return null;
  return (
    <section className="tg-band" aria-label={tt("Gruppen")} data-anker="team.gruppen">
      <div className="tg-band-kopf"><b>{tt("Gruppen")}</b>
        {darfAnlegen && <button type="button" className="tg-neu" onClick={() => setNeu(true)} data-anker="team.gruppen.neu">+ {tt("Neue Gruppe")}</button>}</div>
      <div className="tg-reihe" role="list">
        {gruppen.map((g) => (
          <button key={g.id} type="button" role="listitem" className="tg-chip" onClick={() => setOffen(g.id)} data-anker="team.gruppe" data-id={g.id}>
            <GruppenBild g={g} groesse={36} />
            <span className="tg-chip-t"><b>{g.name}</b>
              <span className="tg-chip-u">{tt(gruppenTypLabel(g.typ))} · {g.mitglieder} {tt("Mitglieder")}</span></span>
            {g.offen > 0 && <span className="tg-offen" data-anker="team.gruppe.offen">{g.offen} {tt("zu bestätigen")}</span>}
          </button>))}
        {!gruppen.length && <span className="tg-leer">{tt("Noch keine Gruppe — lege die erste an.")}</span>}
      </div>
      {offen && <GruppeFenster id={offen} server={server} tt={tt} toast={toast} nurLesen={nurLesen}
        onZu={() => { setOffen(null); laden(); }} />}
      {neu && <GruppeBearbeiten server={server} tt={tt} toast={toast}
        onZu={(id) => { setNeu(false); laden(); if (id) setOffen(id); }} />}
    </section>
  );
}

/** Die Fenster-Hülle der Maison : .modal-bg (z 50) > .modal. */
function Fenster({ titel, onZu, children, anker, klasse = "" }) {
  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onZu()}>
      <div className={"modal tg-fenster " + klasse} role="dialog" aria-modal="true" aria-label={typeof titel === "string" ? titel : undefined} data-anker={anker}>
        <div className="modal-h"><b className="tg-fenster-t">{titel}</b>
          <button type="button" className="m-x" aria-label="Schließen" onClick={() => onZu()}>×</button></div>
        {children}
      </div>
    </div>
  );
}

function GruppeFenster({ id, server, tt, toast, nurLesen, onZu }) {
  const [g, setG] = useState(null);
  const [txt, setTxt] = useState(""); const diktFeld = useRef(null); const dikt = useChatDiktat({ setText: setTxt, feld: () => diktFeld.current, faden: id });
  const [mitBest, setMitBest] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const [verwalten, setVerwalten] = useState(false);
  const entwurf = useRef(null);
  const [reihe] = useState(nurNeueste);   // rev-chat K3 : seule la dernière lecture lancée s'applique
  const entwurfFassung = useRef(null);   // rev-chat K2 : la rédaction (texte + Bestätigung) à laquelle appartient l'id d'envoi
  const laden = useCallback(() => { const n = reihe.start(); return server.lesen(id).then((r) => { if (reihe.gilt(n)) setG(r); }, (e) => { if (e && e.code === "42501") { if (toast) toast(fehlerText(e, tt), "err"); onZu(); } else console.warn("[gruppe] neu lesen", e); }); }, [server, id, toast, tt, onZu, reihe]);   // rev-chat : après un envoi RÉUSSI, une relecture ratée ne dit plus « échec » et ne ferme plus le fil ; seul « plus le droit » (42501) le ferme
  useEffect(() => {
    let aus = false;
    server.lesen(id).then((r) => { if (!aus) setG(r); }, () => { if (!aus) setG(false); });
    return () => { aus = true; };
  }, [server, id]);
  useWiederLesen(laden, !!g);   // rev-chat K3 (11.11) : le message d'un collègue arrive sans fermer ni rouvrir la fenêtre ; une panne ne dit rien
  const anhaenge = useTeamAnhaenge(g && !nurLesen ? "gruppe:" + id : "", g ? g.nachrichten.length : 0);
  if (g === false) return <Fenster titel={tt("Gruppe")} onZu={onZu} anker="team.gruppe.fenster"><p className="tg-hinweis">{tt("Diese Gruppe ist für dich nicht sichtbar.")}</p></Fenster>;
  if (!g) return null;
  const senden = async () => {
    const t = gruppenText(txt);
    if (!t || laeuft || nurLesen) return;
    const fassung = (mitBest && darfBestaetigungVerlangen(g) ? "B|" : "-|") + t;
    if (!entwurf.current || entwurfFassung.current !== fassung) { entwurf.current = neueGruppenNachrichtId(); entwurfFassung.current = fassung; }   // rev-chat K2 : un texte corrigé = un nouvel id (le serveur est idempotent par id)
    setLaeuft(true);
    try {
      await server.senden(id, entwurf.current, t, mitBest && darfBestaetigungVerlangen(g));
      entwurf.current = null; setTxt((jetzt) => brouillonNachSenden(t, jetzt)); setMitBest(false); await laden();
    } catch (e) { if (toast) toast(fehlerText(e, tt), "err"); } finally { setLaeuft(false); }
  };
  const tun = async (fn) => { try { await fn(); await laden(); } catch (e) { if (toast) toast(fehlerText(e, tt), "err"); } };
  return (
    <Fenster onZu={onZu} anker="team.gruppe.fenster"
      titel={<span className="tg-kopf"><GruppenBild g={g} groesse={32} /><span className="tg-kopf-t"><span>{g.name}</span>
        <span className="tg-chip-u">{tt(gruppenTypLabel(g.typ))} · {g.mitglieder.length} {tt("Mitglieder")}</span></span></span>}>
      {g.verwalter && !nurLesen && <div className="tg-aktionen"><button type="button" className="tg-knopf" onClick={() => setVerwalten(true)} data-anker="team.gruppe.verwalten">{tt("Gruppe verwalten")}</button></div>}
      <div className="tg-faden" data-anker="team.gruppe.faden">
        {!g.nachrichten.length && <p className="tg-hinweis">{tt("Noch keine Nachricht in dieser Gruppe.")}</p>}
        {g.nachrichten.map((n) => {
          const b = bestaetigungZustand(n);
          return (
            <div key={n.id} className={"tg-msg" + (n.mein ? " tg-mein" : "") + (n.bestaetigung ? " tg-pflicht" : "")} data-anker="team.gruppe.nachricht" data-id={n.id}>
              <div className="tg-msg-k"><b>{n.wer}</b><span>{zeit(n.am)}</span>
                {n.bestaetigung && <span className="tg-marke">{tt("Lesebestätigung")}</span>}</div>
              <div className="tg-msg-t">{n.zurueckgezogen ? <i>{tt("Nachricht zurückgezogen")}</i> : <>{anhaenge[n.id] && <TeamAnhang ort={"gruppe:" + id} id={n.id} a={anhaenge[n.id]} toast={toast} />}{ohneDateiname(n.text, anhaenge[n.id])}</>}</div>
              {b && b.art === "offen" && !nurLesen &&
                <button type="button" className="tg-bestaetigen" onClick={() => tun(() => server.bestaetigen(n.id))} data-anker="team.gruppe.bestaetigen">{tt("Gelesen und verstanden — bestätigen")}</button>}
              {b && b.art === "erledigt" && <span className="tg-ok" data-anker="team.gruppe.bestaetigt">✓ {tt("Von dir bestätigt — im Profil als Nachweis")}</span>}
              {b && b.namen && <span className="tg-wer-best">{b.zahl} {tt("bestätigt")}{b.namen.length ? ": " + b.namen.join(", ") : ""}</span>}
              {n.mein && !n.zurueckgezogen && !nurLesen &&
                <button type="button" className="linkbtn tg-zurueck" onClick={() => tun(() => server.zurueckziehen(n.id))}>{tt("zurückziehen")}</button>}
            </div>);
        })}
      </div>
      {!nurLesen && <div className="tg-eingabe">
        <ChatDiktatZeile d={dikt} text={txt} /><textarea ref={diktFeld} className="inp tg-ta" rows={2} value={txt} maxLength={4000} data-anker="team.gruppe.text"
          placeholder={tt("Nachricht an die Gruppe …")} onChange={(e) => setTxt(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); senden(); } }} />
        <div className="tg-eingabe-z"><ChatDiktatKnopf d={dikt} klasse="btn-ghost sm" zu={laeuft} />
          {darfBestaetigungVerlangen(g) && <label className="tg-check"><input type="checkbox" checked={mitBest} onChange={(e) => setMitBest(e.target.checked)} data-anker="team.gruppe.mitbest" />{tt("Mit Lesebestätigung")}</label>}
          <button type="button" className="btn-prim tg-senden" disabled={!gruppenText(txt) || laeuft} title={!gruppenText(txt) ? tt("Zuerst einen Text schreiben") : undefined} onClick={senden} data-anker="team.gruppe.senden">{tt("Senden")}</button>
        </div>
      </div>}
      {verwalten && <GruppeBearbeiten server={server} tt={tt} toast={toast} gruppe={g} onZu={() => { setVerwalten(false); laden(); }} />}
    </Fenster>
  );
}

/** Anlegen (ohne `gruppe`) oder verwalten : Name, Typ (nur beim Anlegen), Bild, Mitglieder, Verwalter. */
export function GruppeBearbeiten({ server, tt, toast, gruppe = null, onZu }) {
  const [name, setName] = useState(gruppe ? gruppe.name : "");
  const [typ, setTyp] = useState(gruppe ? gruppe.typ : "allgemein");
  const [kandidaten, setKandidaten] = useState([]);
  const [hinzu, setHinzu] = useState([]);
  const [weg, setWeg] = useState([]);
  const [vw, setVw] = useState(gruppe ? gruppe.mitglieder.filter((m) => m.verwalter).map((m) => m.id) : []);
  const [laeuft, setLaeuft] = useState(false);
  useEffect(() => {
    let aus = false;
    server.kandidaten(gruppe ? gruppe.id : null).then((r) => { if (!aus) setKandidaten(Array.isArray(r) ? r : []); }, () => {});
    return () => { aus = true; };
  }, [server, gruppe]);
  const umschalten = (liste, setze, pid) => setze(liste.includes(pid) ? liste.filter((x) => x !== pid) : [...liste, pid]);
  const n = gruppenName(name);
  const speichern = async () => {
    if (!n || laeuft) return;
    setLaeuft(true);
    try {
      if (!gruppe) { const id = await server.anlegen(n, typ, hinzu); onZu(id); return; }
      if (n !== gruppe.name) await server.umbenennen(gruppe.id, n);
      const vorher = gruppe.mitglieder.filter((m) => m.verwalter).map((m) => m.id).sort().join();
      const vwNeu = vw.filter((x) => !weg.includes(x));
      if (hinzu.length || weg.length || vwNeu.slice().sort().join() !== vorher) await server.mitgliederSetzen(gruppe.id, hinzu, weg, vwNeu);
      onZu();
    } catch (e) { if (toast) toast(e && e.code === "22023" ? tt(e.message || "Eingabe prüfen") : fehlerText(e, tt), "err"); } finally { setLaeuft(false); }
  };
  // KOMM-12 (Proprietaire, 09.11 : « bien cropper la photo avant de la mettre… pourquoi ça la noircit ? ») : le fichier
  // choisi passe d'abord par le recadrage (gemeinsam/BildZuschnitt), qui rend un JPEG 256 px sur FOND BLANC.
  const [zuschnitt, setZuschnitt] = useState(null);
  const bild = (f) => { if (f && gruppe) setZuschnitt(f); };
  const zugeschnitten = async (d) => {
    setZuschnitt(null);
    try {
      if (!bildGueltig(d)) { if (toast) toast(tt("Bitte ein Foto (PNG, JPEG oder WebP) wählen."), "warn"); return; }
      await server.bildSetzen(gruppe.id, d); onZu();
    } catch (e) { if (toast) toast(fehlerText(e, tt), "err"); }
  };
  return (
    <Fenster titel={gruppe ? tt("Gruppe verwalten") : tt("Neue Gruppe")} onZu={() => onZu()} anker="team.gruppe.bearbeiten" klasse="tg-form">
      <label className="lbl" htmlFor="tg-name">{tt("Name")}</label>
      <input id="tg-name" className="inp" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} data-anker="team.gruppe.name" />
      <span className="lbl">{tt("Art der Gruppe")}</span>
      <div className="tg-typen" role="radiogroup" aria-label={tt("Art der Gruppe")}>
        {GRUPPEN_TYPEN.map((t) => (
          <button key={t.id} type="button" role="radio" aria-checked={typ === t.id} disabled={!!gruppe && typ !== t.id} title={!!gruppe && typ !== t.id ? tt("Der Typ einer bestehenden Gruppe lässt sich nicht ändern") : undefined}
            className={"tg-typ" + (typ === t.id ? " an" : "")} onClick={() => !gruppe && setTyp(t.id)} data-anker={"team.gruppe.typ." + t.id}>
            <b>{tt(t.label)}</b><span>{tt(t.hinweis)}</span></button>))}
      </div>
      {gruppe && <div className="tg-bild-zeile"><GruppenBild g={gruppe} groesse={48} />
        <label className="tg-knopf tg-datei">{tt("Gruppenbild wählen")}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => { bild(e.target.files && e.target.files[0]); e.target.value = ""; }} /></label>
        {zuschnitt && <BildZuschnitt datei={zuschnitt} tt={tt} onFertig={zugeschnitten} onAbbrechen={(m) => { setZuschnitt(null); if (m && toast) toast(m, "err"); }} />}
        {gruppe.bild && <button type="button" className="linkbtn" onClick={async () => { try { await server.bildSetzen(gruppe.id, null); onZu(); } catch (e) { if (toast) toast(fehlerText(e, tt), "err"); } }}>{tt("Bild entfernen")}</button>}</div>}
      {gruppe && <><span className="lbl">{tt("Mitglieder")}</span>
        <ul className="tg-leute" data-anker="team.gruppe.mitglieder">{gruppe.mitglieder.map((m) => (
          <li key={m.id} className={weg.includes(m.id) ? "tg-weg" : ""}><span className="tg-leute-n">{m.name}{m.ich ? " (" + tt("du") + ")" : ""}</span>
            <label className="tg-check"><input type="checkbox" checked={vw.includes(m.id) && !weg.includes(m.id)} disabled={weg.includes(m.id)} onChange={() => umschalten(vw, setVw, m.id)} />{tt("Verwalter")}</label>
            {!m.ich && <button type="button" className="linkbtn" onClick={() => umschalten(weg, setWeg, m.id)}>{weg.includes(m.id) ? tt("behalten") : tt("entfernen")}</button>}
          </li>))}</ul></>}
      <span className="lbl">{gruppe ? tt("Hinzufügen") : tt("Mitglieder")}</span>
      <ul className="tg-leute" data-anker="team.gruppe.kandidaten">{kandidaten.map((k) => (
        <li key={k.id}><label className="tg-check tg-leute-n"><input type="checkbox" checked={hinzu.includes(k.id)} onChange={() => umschalten(hinzu, setHinzu, k.id)} />{k.name}</label>
          <span className="tg-seite">{k.seite === "dispo" ? tt("Dispo") : tt("Baustelle")}</span></li>))}
        {!kandidaten.length && <li className="tg-hinweis">{tt("Niemand weiter zum Hinzufügen.")}</li>}</ul>
      <div className="m-actions"><button type="button" className="btn-ghost" onClick={() => onZu()}>{tt("Abbrechen")}</button>
        <button type="button" className="btn-prim" disabled={!n || laeuft} title={!n ? tt("Zuerst einen Gruppennamen eingeben") : undefined} onClick={speichern} data-anker="team.gruppe.speichern">{gruppe ? tt("Speichern") : tt("Gruppe anlegen")}</button></div>
    </Fenster>
  );
}

/** Profil : meine Lesebestätigungen als Nachweis (Montage im Profil : Jeton App.jsx demandé, ghbb). */
export function GruppenNachweise({ server = gruppenServer, tt = (s) => s, anfang = null }) {
  const [liste, setListe] = useState(anfang);
  useEffect(() => {
    let aus = false;
    server.nachweise().then((r) => { if (!aus) setListe(Array.isArray(r) ? r : []); }, () => { if (!aus) setListe(null); });
    return () => { aus = true; };
  }, [server]);
  if (!liste || !liste.length) return null;
  return (
    <div className="tg-nachweise" data-anker="profil.gruppen-nachweise">
      <b>{tt("Unterweisungen im Team-Chat (Lesebestätigung)")}</b>
      <ul>{liste.map((n) => (
        <li key={n.nachricht_id}><span className="tg-leute-n">{n.gruppe}</span><span className="tg-nw-t">{n.text}</span>
          <span className="tg-chip-u">{tt("bestätigt am")} {zeit(n.bestaetigt)}</span></li>))}</ul>
    </div>
  );
}
