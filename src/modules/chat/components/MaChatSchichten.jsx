// ============================================================
//  MA · Chat par SCHICHT (mobile-first) — PLAN-V2 §7-P6, Wortlaut §4.
//
//  Remplace le regroupement par KALENDERWOCHE (« ne fait pas sens ») par un
//  regroupement par SCHICHT : l'onglet Chat liste les SCHICHTEN du Mitarbeiter ;
//  chaque Schicht ouvre un chat de GROUPE avec l'équipe planifiée sur CE Schicht,
//  et chaque coéquipier peut être écrit en PRIVÉ (« Nachricht »). Un Schicht
//  clôturé (passé) est archivé → lecture seule.
// ============================================================
import { useState, useCallback, useEffect, useRef, useMemo } from "react"; import { zeitOderLeer } from "../../../lib/zeitOderLeer.js";
import { useMaBaustellen, useMaSchichten, useKonversation, useSchichtUnread, useMeineAbteilungsFaeden } from "../hooks.js";
import { chatRepository } from "../repository.js";
// 03.09.2026 — R16, vague de rejeu : la clé d'envoi (garde morte de Q31) et
// la lecture du verdict rendu par le repository (Q30) vivent en PUR, l.264 sq.
import { partnerAus, neuerSendeSchluessel, sendeGelungen,
  // 04.09.2026 — R6 : la fenetre des 30 minutes que l ecran PROMET.
  darfBearbeiten,
  // 13.09.2026 — ce qui reste du brouillon quand l envoi aboutit (l.366).
  brouillonNachSenden, abteilungKonvId } from "../logic.js"; import { sendeFehlerText } from "../sendeFehler.js";
// 07.11.2026 · T2-a : « Einreichen » ouvre le fil d'Abteilung existant (einreichen.js).
import MaEinreichen, { EinreichenBlatt } from "./MaEinreichen.jsx";
import { einreichenZiel } from "../einreichen.js";
import { TEAM_DISPOSITION } from "../einreichenZiel.js";
import ContactActions from "../../../components/ContactActions.jsx";
// n°310 (famille (ii), Wortlaut 162) : une seule autorite pour le mot
// du verrou — roles.js l. 400-402.
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { prepFile, saveFile } from "../../../lib/files.js";
import ChatAnhang from "./ChatAnhang.jsx";
import { useTabbarHoehe, fadenEndeZeigen } from "../useTabbarHoehe.js";   // 08.11.2026 · MJ-T2 : la saisie au-dessus de la barre fixe
import MaFuerDich from "../../anforderungen/components/MaFuerDich.jsx";
import { MaTeamHeld, TeamSuche } from "./MaTeamHeld.jsx";
import { trifft } from "../teamHeld.js"; import { erstesZeichen } from "../zeichen.js";   // ma-v22-k6 : héros + recherche
import MaGesendet from "./MaGesendet.jsx";
import MitgliedPastille from "./MitgliedPastille.jsx";
import ReaktionenUnter from "./Reaktionen.jsx"; import { useReaktionen } from "../useReaktionen.js";   // 07.11.2026 · étape 4 : réactions (team_reaktionen)
// 07.11.2026 · B.ma2 t-1 : le statut personnel (ma_chat_status) — « Mein Status » en tête, la puce à côté du nom.
import MeinStatus, { StatusPuce } from "./ChatStatus.jsx"; import { useFadenStatus } from "../useFadenStatus.js";
// 07.11.2026 · B.ma2 t-2 : les Umfragen (ma_chat_umfragen) — la carte dans la bulle, le formulaire sous le fil.
// 07.11.2026 · B.ma2 t-3 : les Sprachnachrichten (ma_chat_sprachnachrichten) — 🎤 dans la rangée d'envoi, le lecteur dans la bulle.
import { namenDesFadens, useChatDiktat } from "../diktat/useChatDiktat.js"; import { ChatDiktatKnopf, ChatDiktatZeile } from "../diktat/ChatDiktat.jsx"; import SpracheAufnahme, { SpracheBlase } from "./ChatSprache.jsx"; import { spracheRepository } from "../sprache/repository.js";
import { spracheFehler, spracheText, welleNormieren, neueSpracheId, SPRACHE_MAX_MS, spracheAbgelaufen } from "../sprache/vertrag.js";
// 07.11.2026 · B.ma2 t-4 : le Termin (RSVP, ma_chat_termine) — 📎 › 📅 Termin, la carte dans la bulle.
import { TerminKarte, TerminErstellen } from "./ChatTermin.jsx"; import { useTermine } from "../useTermine.js"; import { neueTerminId, terminText } from "../termine.js";
import { UmfrageKarte, UmfrageErstellen } from "./ChatUmfrage.jsx"; import { useUmfragen } from "../useUmfragen.js"; import { neueUmfrageId, umfrageText } from "../umfragen.js"; import { mitFaden } from "../fadenZuerst.js";

import { activeLocale } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import MaTodoKarten from "../maKanaele/MaTodoKarten.jsx";   // ma-v22-k5 k5-3 : cartes à faire en tête du fil (préavis B.k6)
function Initialen({ name, size = 24 }) {
  const ini = String(name || "?").trim().split(/\s+/).map(erstesZeichen).slice(0, 2).join("").toUpperCase();
  return (
    /* 05.09.2026 — `--c-line` / `--c-ink` n'ont JAMAIS existé dans la feuille :
       la pastille tombait sur ses valeurs de secours, un gris froid (#E3E7EC)
       étranger à l'ivoire de la maison — et, de nuit, un disque clair sur du
       charbon, sans pendant sombre. Les couleurs passent par `.csk-ini`
       (styles.js, bloc kommunikation), qui les tire de la palette et porte sa
       version [data-theme=dark]. Seule la GÉOMÉTRIE reste en ligne : elle
       dépend de `size` (20 / 22 / 24 selon l'endroit). */
    <span aria-hidden className="csk-ini"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}>{ini || "?"}</span>
  );
}

//  `nurLesen` (n°303 · Wortlaut 162) — dans la vue empruntée, personne n'écrit
//  au nom du salarié : ni message de groupe, ni message privé, ni pièce jointe.
//  ⚠ ET UNE QUITTANCE DE PLUS, DE LA FAMILLE DU n°302 : ouvrir un fil appelait
//  `chatRepository.alsGelesen` — le n°302 n'avait désarmé que le segment
//  « Disposition », la cloche et le Schwarzes Brett. Ici la lecture était
//  signée par des yeux étrangers, un fil par clic. Même règle, même remède.
//  Ouvrir un fil PRIVÉ écrivait pire : `direktOeffnen` CRÉE la conversation.
function MaChatSchichtenInhalt({ data, name, me, tt = (s) => s, nurLesen = false, einreichen = null, toast = null }) {
  const schichten = useMaBaustellen(data, name);
  // ============================================================
  //  04.09.2026 — ronde ABC · `useMaSchichten` AVAIT UNE PORTE ET AUCUN
  //  APPELANT (liste B : « brancher ou retirer — décide et prouve »).
  //
  //  DÉCISION : ON LA BRANCHE. Le fil est groupé PAR BAUSTELLE depuis le
  //  19.07 (« un chat par Baustelle », toutes les journées ensemble) et la
  //  carte ne disait plus QUELS JOURS il couvre : « 07.09. – 11.09. · 3 Tage »
  //  laisse deviner lesquels des cinq — et c'est précisément la question d'un
  //  homme qui regarde son téléphone la veille. `maSchichten` rend exactement
  //  cette liste plate (un objet par semaine × block × jour, avec son
  //  Wochentag, son horaire et sa fonction) ; la retirer aurait coûté cette
  //  information, la brancher ne coûte rien — c'est un `useMemo` sur `data`,
  //  déjà calculé, et elle n'ouvre AUCUNE porte d'écriture.
  // ============================================================
  const alleSchichten = useMaSchichten(data, name);
  const tageJeFaden = useMemo(() => {
    const m = new Map();
    for (const s of alleSchichten) {
      const k = `${s.weekTag}|${s.block}`;
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(s);
    }
    return m;
  }, [alleSchichten]);
  const michId = (me && me.id) || null;
  const konvIds = useMemo(() => schichten.map((s) => s.id), [schichten]);
  const unread = useSchichtUnread(konvIds, michId);

  // Vue active : la liste, ou un fil (groupe de Schicht / privé / Abteilung).
  const [aktiv, setAktiv] = useState(null); // { art, konvId, schicht, partner?, archiviert }

  // ============================================================
  //  12.09.2026 — ÉCRIRE À UNE ABTEILUNG (ordre de Proprietaire).
  //  Un fil par Abteilung, toujours ouvert : l'homme n'a rien à créer, il
  //  choisit à qui il parle. Le fil vide se montre quand même — c'est
  //  l'adresse qui compte, pas l'historique.
  // ============================================================
  // `aktiv` sert de marque : en refermant un fil, la liste se relit (les non
  // lus viennent de tomber à zéro). Le chemin est celui de la maison, pas un
  // `setState` dans un effet.
  const abtFaeden = useMeineAbteilungsFaeden(name, michId, aktiv ? 1 : 0);

  // ============================================================
  //  04.09.2026 — R7 · LA PORTE MORTE `schichtKonvId` EST BRANCHÉE.
  //  (garde G8, ROUGE : chat/chatRepository.schichtKonvId — écriture d'un fil
  //  sans aucun appelant d'écran ; SZENARIEN l.65, l.73, l.172, l.180.)
  //
  //  DÉCISION : on la BRANCHE, on ne la retire pas — et ce n'est pas un choix
  //  de confort. L'écran ouvrait le fil sur `s.id`, l'id LOGIQUE du Schicht.
  //  C'est juste en mode KV (le backend rend exactement `schicht.id`, l.232),
  //  et c'est FAUX en mode équipe : là, la konversation est une ligne de table
  //  avec son propre uuid, créée par trigger, et `schichtKonvId` est la seule
  //  fonction qui sache la retrouver (`typ='schicht'`, `ref_id=dbId`, l.405).
  //  Le fil s'ouvrait donc sur une clé qui ne désigne aucune conversation :
  //  une équipe entière aurait écrit dans le vide, chacun dans le sien.
  //
  //  Même filet que `direktOeffnen` juste en dessous (R16, 03.09) : en mode
  //  tables c'est un appel réseau, il peut LEVER — un rejet non capturé
  //  laisserait le fil fermé sans un mot. Et un `null` (conversation
  //  introuvable) ne se rattrape PAS en repliant sur `s.id` : écrire dans un
  //  fil fantôme est pire que ne pas l'ouvrir.
  // ============================================================
  // ============================================================
  //  12.10.2026 · n°479 (constat VT2609 n°30) — LA PASTILLE N'OUVRAIT PAS
  //  TOUJOURS LE FIL, ET NE DISAIT RIEN.
  //
  //  Les deux gestes d'ouverture absorbent bien leur rejet (c'est la
  //  réparation du 03.09, sans elle le fil restait fermé sur une promesse non
  //  tenue), mais ils le confient au JOURNAL TECHNIQUE et rendent la main en
  //  silence : `console.warn` puis `return`. Personne ne lit la console d'un
  //  téléphone en chantier. L'homme appuie sur le nom de son collègue, rien
  //  ne bouge, il appuie encore — et il finit par croire que son téléphone est
  //  cassé, ou que le collègue l'a bloqué.
  //
  //  Le journal technique GARDE sa ligne (elle sert au dépannage) ; ce qui
  //  s'ajoute est la phrase à l'écran, là où le doigt vient d'appuyer. Elle
  //  s'effeace à l'essai suivant : un message d'erreur qui survit à sa cause
  //  devient un mensonge.
  // ============================================================
  const [oeffnenFehler, setOeffnenFehler] = useState("");
  const [suche, setSuche] = useState("");   // ma-v22-k6 : la recherche de la liste
  const [neuOffen, setNeuOffen] = useState(false);   // étape 3 : la feuille du bouton flottant « Neue Nachricht »
  // 07.11.2026 · T2-a — « Einreichen » : aucun chemin neuf, le fil
  // d'Abteilung de l'homme (toujours ouvert, 12.09) avec un début de message.
  const oeffneEinreichen = useCallback((eintrag) => {
    setOeffnenFehler("");
    // v20 : le vrai formulaire quand App.jsx le confie (jeton J4), sinon le fil.
    if (einreichen && eintrag && eintrag.formular) { einreichen(eintrag.formular); return; }
    const ziel = einreichenZiel(eintrag);
    // « disposition » n'est pas un fil d'Abteilung : sans App.jsx (J6), rien à ouvrir ici.
    const konvId = ziel && ziel.id !== TEAM_DISPOSITION ? abteilungKonvId(ziel.id, name) : null;
    if (!konvId) { setOeffnenFehler("Dieser Faden ist noch nicht angelegt"); return; }
    setAktiv({ art: "abteilung", konvId, abteilung: ziel, archiviert: false, vorlage: eintrag.vorlage || "" });
  }, [name, einreichen]);
  const oeffneGruppe = useCallback(async (s) => {
    setOeffnenFehler("");
    let konvId;
    try { konvId = await chatRepository.schichtKonvId(s); }
    catch (e) {
      console.warn("[chat] schichtKonvId", e);
      setOeffnenFehler((e && e.message) || "schichtKonvId");
      return;
    }
    if (!konvId) {
      console.warn("[chat] keine Konversation für Schicht", s && s.id);
      setOeffnenFehler("Dieser Faden ist noch nicht angelegt");
      return;
    }
    setAktiv({ art: "gruppe", konvId, schicht: s, archiviert: s.archiviert });
  }, []);
  const oeffneDirekt = useCallback(async (s, partnerName) => {
    if (nurLesen) return;
    setOeffnenFehler("");
    const partner = partnerAus(data, partnerName);
    // 03.09.2026 — R16 : en mode `tables`, `direktOeffnen` est un RPC serveur
    // qui LEVE (repository.js l.309-311). L'appel partait sans filet depuis un
    // onClick : hors ligne ou en 401, le rejet n'etait capture par personne et
    // le fil ne s'ouvrait pas, sans un mot. On absorbe et on le dit au journal
    // technique, comme l'effet de lecture voisin (l.139).
    let konvId;
    try {
      konvId = await chatRepository.direktOeffnen({
        schichtId: s.id, michName: name, partnerName,
        partnerProfilId: partner.id,
      });
    } catch (e) {
      console.warn("[chat] direktOeffnen", e);
      // n°479 : la même phrase que le fil de groupe, au même endroit.
      setOeffnenFehler((e && e.message) || "direktOeffnen");
      return;
    }
    if (!konvId) { setOeffnenFehler("Dieser Faden ist noch nicht angelegt"); return; }
    setAktiv({ art: "direkt", konvId, schicht: s, partner, archiviert: s.archiviert });
  }, [data, name, nurLesen]);

  if (aktiv) {
    return (
      <ChatFil
        key={aktiv.konvId}
        aktiv={aktiv}
        data={data}
        name={name}
        michId={michId}
        tt={tt}
        nurLesen={nurLesen}
        onZurueck={() => setAktiv(null)}
        onDirekt={oeffneDirekt}
        onEinreichen={oeffneEinreichen}
      />
    );
  }

  // ma-v22-k6 : la recherche ne filtre que l'AFFICHAGE (Baustelle, Kolleg:innen, Abteilung, dernier texte).
  const sichtSchichten = schichten.filter((x) => trifft(suche, x.baustelle, x.zeitraumLabel, ...(x.teamOhneMich || []).map((t) => t.name)));
  const sichtAbt = abtFaeden.filter((f) => trifft(suche, f.abteilung && f.abteilung.label, f.letzterText));
  const abtOffen = abtFaeden.filter((f) => f.anzahl > 0);
  // Un fil classé par le bureau se relit, replié. S'il y réécrit, il rouvre.
  const abtAktiv = sichtAbt.filter((f) => !f.archiviert);
  const abtArchiv = sichtAbt.filter((f) => f.archiviert);
  return (
    <div className="chatwrap">
      {/* n°479 : le geste qui n'a pas abouti le DIT, là où le doigt a appuyé.
          Le motif technique voyage dans le `title` — il sert au dépannage, il
          n'est pas une phrase pour un homme en chantier. */}
      {!!oeffnenFehler &&
        <div className="warnrow" data-anker="ma-chat-oeffnen-fehler" title={oeffnenFehler}>
          ⚠ {tt("Der Faden konnte nicht geöffnet werden — bitte erneut versuchen.")}</div>}
      {/* ma-v22-k6 : le héros « Heute » puis la recherche, en tête de la liste. */}
      <MaTeamHeld alleSchichten={alleSchichten} me={me} tt={tt} nurLesen={nurLesen} toast={toast}
        onChat={(h) => { const x = schichten.find((b) => b.weekTag === h.weekTag && (b.blocks || [b.block]).includes(h.block)); if (x) oeffneGruppe(x); }}
        onPunkte={einreichen ? () => einreichen({ seg: "fd" }) : null} />
      <TeamSuche wert={suche} onAendern={setSuche} tt={tt} />
      {/* MJ-A2 : « Meine Anträge » (liste, statut, Stellungnahmen) garde une entrée VISIBLE ; E4 : en tête de Team. */}
      <MeinStatus tt={tt} nurLesen={nurLesen} />
      <MaEinreichen tt={tt} nurLesen={nurLesen} plan={{ data, name, maId: michId || "" }} onWahl={oeffneEinreichen}
        onMeineAntraege={einreichen ? () => einreichen({ tab: "antr" }) : null} />
      {/* 07.11 · T2-a étape 3 (Proprietaire v29, B 7z9i a) : « Meine Baustellen » d'abord, les Abteilungen ensuite. */}
      {schichten.length === 0 ? (
        <div className="hint" style={{ marginTop: 12 }}>
          {tt("Du bist derzeit auf keinem Schicht eingeplant — sobald du im Plan stehst, öffnet sich hier automatisch der Chat deines Schichts.")}
        </div>
      ) : (
        <>
          <div className="hint" style={{ marginBottom: 8 }}>
            {tt("Ein Chat pro Baustelle — mit allen Kolleg:innen, die mit dir auf dieser Baustelle geplant sind (alle Tage zusammen).")}
          </div>
          <div className="chat-schichtliste">
            {sichtSchichten.map((s) => {
              const u = unread[s.id] || 0;
              return (
                <button key={s.id} data-anker={"ma-chat.fil." + s.id} className="chat-schicht-karte" onClick={() => oeffneGruppe(s)}>
                  <div className="csk-head">
                    <span className="csk-bst" title={s.baustelle}>{s.baustelle}</span>
                    {s.archiviert
                      ? <span className="csk-tag archiv">{tt("archiviert")}</span>
                      : <span className="csk-tag aktiv">{tt("aktiv")}</span>}
                    {u > 0 && <span className="csk-badge">{u}</span>}
                  </div>
                  <div className="csk-meta">
                    {s.zeitraumLabel}{s.anzahlTage > 1 ? " · " + s.anzahlTage + " " + tt("Tage") : ""}{s.uhrzeit ? " · " + s.uhrzeit : ""}
                  </div>
                  {/* 04.09.2026 — ronde ABC : QUELS jours, nommément
                      (`useMaSchichten`, branchée plus haut). */}
                  <div className="chat-tage-liste">
                    {/* R33 : le fil porte le block du PLUS PETIT Kasten (n°485) ;
                        les jours se lisent sous CHAQUE Kasten où l'homme est
                        planifié (`s.blocks`), pas sous le block du fil. */}
                    {(s.blocks || [s.block]).flatMap((b) => tageJeFaden.get(`${s.weekTag}|${b}`) || [])
                      .sort((a, b) => a.tag - b.tag).map((t) => (
                      <span key={t.id} className="wchip" title={t.funktion || ""}>
                        {t.wochentag}{t.uhrzeit ? " · " + t.uhrzeit : ""}
                      </span>
                    ))}
                  </div>
                  <div className="csk-team">
                    {s.teamOhneMich.length
                      ? s.teamOhneMich.map((mmb) => (
                          <span key={mmb.name} className="csk-pill"><Initialen name={mmb.name} size={20} />{mmb.name.split(" ")[0]}</span>
                        ))
                      : <span className="fns">{tt("Nur du auf dieser Baustelle.")}</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}
      {/* ⬇ 12.09.2026 — le courrier aux Abteilungen, en tête : c'est la porte
          qu'un homme cherche quand sa question ne regarde pas son chantier. */}
      <div className="chat-abt">
        <div className="chat-abt-h">
          <b>{tt("An eine Abteilung schreiben")}</b>
          <span className="fns">{tt("Deine Frage geht direkt an die zuständigen Kolleg:innen im Büro.")}</span>
        </div>
        <div className="chat-abt-gitter">
          {abtAktiv.map((f) => (
            <button key={f.konvId} data-anker={"ma-chat.fil." + f.konvId} className={"chat-abt-karte" + (f.ungelesen ? " neu" : "")}
              onClick={() => setAktiv({ art: "abteilung", konvId: f.konvId, abteilung: f.abteilung, archiviert: false })}>
              <span className="cak-ic" aria-hidden="true">{f.abteilung.ikone}</span>
              <span className="cak-txt">
                <b>{tt(f.abteilung.label)}</b>
                {/* Lot H3 (hoch474-ma-chat) : l aperçu s ellipse au téléphone ; son title le dit en entier. */}
                <small title={f.anzahl ? (f.vomBuero ? tt("Antwort") + " · " : "") + (f.letzterText || tt("Datei")) : tt("Noch keine Nachricht")}>{f.anzahl
                  ? (f.vomBuero ? tt("Antwort") + " · " : "") + (f.letzterText || tt("Datei"))
                  : tt("Noch keine Nachricht")}</small>
              </span>
              {f.ungelesen > 0 && <span className="csk-badge">{f.ungelesen}</span>}
            </button>
          ))}
        </div>
        {abtOffen.length === 0 &&
          <div className="fns" style={{ marginTop: 6 }}>{tt("Schreib einfach los — du musst nichts eröffnen.")}</div>}
        {abtArchiv.length > 0 && (
          <details className="chat-abt-archiv">
            <summary>🗃 {tt("Frühere Unterhaltungen")} <span className="fns">{abtArchiv.length}</span></summary>
            <div className="chat-abt-gitter">
              {abtArchiv.map((f) => (
                <button key={f.konvId} data-anker={"ma-chat.fil." + f.konvId} className="chat-abt-karte archiv"
                  onClick={() => setAktiv({ art: "abteilung", konvId: f.konvId, abteilung: f.abteilung, archiviert: false })}>
                  <span className="cak-ic" aria-hidden="true">{f.abteilung.ikone}</span>
                  <span className="cak-txt">
                    <b>{tt(f.abteilung.label)}</b>
                    <small title={f.letzterText || tt("Datei")}>{f.letzterText || tt("Datei")}</small>
                  </span>
                </button>
              ))}
            </div>
            <div className="fns">{tt("Schreibst du wieder, öffnet sich die Unterhaltung von selbst.")}</div>
          </details>
        )}
      </div>
      {/* 07.11 · T2-a étape 3 (Team v28, MA-App v10) : « Neue Nachricht » est un bouton flottant vert, 56 px,
          en bas à droite au-dessus de la barre. Il ouvre le choix : Meine Baustellen d'abord, puis les Abteilungen. */}
      {!nurLesen && <button type="button" className="chat-fab" data-anker="ma-team.neu" aria-label={tt("Neue Nachricht")}
        aria-expanded={neuOffen} onClick={() => setNeuOffen((o) => !o)}>✎</button>}
      {neuOffen && (
        <div className="chat-abt chat-neu" role="dialog" aria-label={tt("Neue Nachricht")} data-anker="ma-team.neu.blatt">
          <div className="chat-abt-h"><b>{tt("Meine Baustellen")}</b></div>
          <div className="chat-abt-gitter">
            {schichten.filter((x) => !x.archiviert).map((x) => (
              <button key={x.id} type="button" className="chat-abt-karte" data-anker={"ma-team.neu.bst." + x.id}
                onClick={() => { setNeuOffen(false); oeffneGruppe(x); }}>
                <span className="cak-ic" aria-hidden="true">🏗</span>
                <span className="cak-txt"><b>{x.baustelle}</b><small title={x.zeitraumLabel}>{x.zeitraumLabel}</small></span>
              </button>
            ))}
          </div>
          <div className="chat-abt-h"><b>{tt("Abteilungen")}</b></div>
          <div className="chat-abt-gitter">
            {abtAktiv.map((f) => (
              <button key={f.konvId} type="button" className="chat-abt-karte" data-anker={"ma-team.neu.abt." + f.abteilung.id}
                onClick={() => { setNeuOffen(false); setAktiv({ art: "abteilung", konvId: f.konvId, abteilung: f.abteilung, archiviert: false }); }}>
                <span className="cak-ic" aria-hidden="true">{f.abteilung.ikone}</span>
                <span className="cak-txt"><b>{tt(f.abteilung.label)}</b></span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------
//  Un fil ouvert (groupe de Schicht ou privé)
// ------------------------------------------------------------
// V-04 (rev-chat, 11.11) : à 390 px, le sous-titre d'une Abteilung prenait 5 lignes ; 2 au plus, le texte entier en title.
const KOPF_ZWEI_ZEILEN = { display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" };
export function ChatFil({ aktiv, data, name, michId, tt, onZurueck, onDirekt, onEinreichen = null, nurLesen = false }) {
  const { schicht, art, partner, archiviert, abteilung } = aktiv;
  const konv = useKonversation(aktiv.konvId, michId, { michName: name });
  const rk = useReaktionen(aktiv.konvId, { aus: !aktiv.konvId, stand: konv.list.length, ichName: name, nurLesen });   // MJ-V4   // étape 4
  const statusVon = useFadenStatus(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length });   // B.ma2 t-1 ; SRV1 (23.12) : un fil sans message n'existe pas encore au serveur (403) et n'a ni Status, ni Umfrage, ni Termin : rien n'est demandé
  // B.ma2 t-2 : les Umfragen du fil ; un refus du serveur se dit sous le fil.
  const [umfrageFehlerText, setUmfrageFehlerText] = useState("");
  const [objekte, setObjekte] = useState(0);   // A5 (23.12) : +1 après chaque objet posé — la carte se relit tout de suite, pas 30 s plus tard
  const um = useUmfragen(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length + objekte, ichName: name, nurLesen,   // MJ-V2
    onFehler: (e) => setUmfrageFehlerText(e && e.code === "42501" ? tt("Dafür fehlt die Berechtigung.") : tt("Das hat nicht geklappt — bitte erneut versuchen.")) });
  const [umfrageNeu, setUmfrageNeu] = useState(false);
  const umfrageIdRef = useRef(null);   // une rédaction, une Umfrage : le rejeu après coupure retombe sur la même
  // B.ma2 t-3 : pendant la prise, la saisie se cache ; une prise, un id (le rejeu retombe sur le même son).
  const [sprachPhase, setSprachPhase] = useState("bereit");
  const nimmtAuf = ["startet", "nimmt-auf", "stoppt", "fertig"].includes(sprachPhase);
  const spracheIdRef = useRef(null);
  // B.ma2 t-4 : les Termine du fil ; un refus du serveur se dit sous le fil (même ligne que les Umfragen).
  const ter = useTermine(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length + objekte, ichName: name, nurLesen,   // MJ-V3
    onFehler: (e) => setUmfrageFehlerText(e && e.code === "42501" ? tt("Dafür fehlt die Berechtigung.") : tt("Das hat nicht geklappt — bitte erneut versuchen.")) });
  const [terminNeu, setTerminNeu] = useState(false);
  const terminIdRef = useRef(null);   // une rédaction, un Termin : le rejeu après coupure retombe sur le même
  // 07.11.2026 · T2-a : un fil ouvert par « Einreichen » commence par son début de message.
  const [txt, setTxt] = useState(() => aktiv.vorlage || ""); const diktFeld = useRef(null); const dikt = useChatDiktat({ setText: setTxt, feld: () => diktFeld.current, faden: aktiv.konvId, mitarbeiter: true, namen: () => namenDesFadens(aktiv, name) });
  // 07.11.2026 · T2-a (v13-5) : le fil prend tout l'écran du téléphone, sans cadre.
  const [vollbild, setVollbild] = useState(false);
  // étape 3 (B 7z9i b) : depuis un fil d'Abteilung, la feuille « Anträge & Belege » commence par « Hier im Chat ».
  const [blatt, setBlatt] = useState(false);
  const [anhang, setAnhang] = useState(null);   // File en attente d'envoi
  const [busy, setBusy] = useState(false);
  const [vorschau, setVorschau] = useState(null); // pièce jointe ouverte (DateiVorschau)
  // 03.09.2026 — R16 ② : le motif d'un envoi refusé ('nurLesen' | 'archiviert'),
  // jamais une phrase : l'écran choisit le mot qu'il porte DÉJÀ pour ce motif.
  const [hinweis, setHinweis] = useState(null);
  // 04.09.2026 — R6 : la rédaction en cours de correction (id du message) et
  // son brouillon. Une seule bulle à la fois : deux champs ouverts feraient
  // deux vérités pour un même fil.
  const [bearbeite, setBearbeite] = useState(null);
  const [entwurf, setEntwurf] = useState("");
  // 03.09.2026 — R16 ① : la clé d'envoi de la rédaction en cours (voir senden).
  const schluesselRef = useRef(null);
  // 03.09.2026 — R16 ① (second bord) : la piece jointe deja enregistree pour
  // CETTE redaction — un rejeu ne la re-enregistre pas sous un id neuf.
  const anhangRef = useRef(null);
  const dateiRef = useRef(null);
  // E3 (maquette MA v6) : le trombone propose Dokument, Kamera, Galerie — le même champ fichier.
  const [anhMenu, setAnhMenu] = useState(false);
  const anhWaehlen = (art) => {
    const el = dateiRef.current; setAnhMenu(false);
    if (!el) return;
    el.accept = art === "dokument" ? "application/pdf" : "image/*";
    if (art === "kamera") el.setAttribute("capture", "environment"); else el.removeAttribute("capture");
    el.click();
  };
  const endRef = useRef(null);
  const eingabeEl = useRef(null); const tabbarRef = useTabbarHoehe();   // MJ-T2 : la saisie se montre au-dessus de la barre fixe
  const eingabeRef = useCallback((el) => { eingabeEl.current = el; tabbarRef(el); }, [tabbarRef]);
  const anzahl = konv.list.length;

  // Marquer lu à l'ouverture / à l'arrivée de nouveaux messages.
  // 02.09.2026 (agents) : `alsGelesen` en mode tables LÈVE désormais quand le
  // serveur refuse la quittance (hors ligne, 401) — cet effet n'attend rien,
  // il doit donc absorber le rejet plutôt que de le laisser filer.
  useEffect(() => { if (nurLesen) return; chatRepository.alsGelesen(aktiv.konvId, michId).catch((e) => console.warn("[chat] alsGelesen", e)); }, [aktiv.konvId, michId, anzahl, nurLesen]);
  // 08.11.2026 · B.ma2 · MJ-T2 (C.rel-dt rjyy/ycwf) : `endRef.scrollIntoView` défilait AUSSI la page,
  // jusqu'à poser la fin du fil au ras du bas de l'écran — la rangée 🎤 📎 ➤ tombait alors sous la barre
  // d'onglets fixe (1280×800) ou sous le bord. On défile la liste des bulles en elle-même, puis la page
  // juste assez pour que la saisie entière tienne AU-DESSUS de la barre (scroll-margin = sa hauteur).
  useEffect(() => { fadenEndeZeigen(endRef.current, eingabeEl.current); }, [anzahl, aktiv.konvId]);

  // 04.09.2026 — R6 · LES DEUX GESTES QUE LA PHRASE PROMETTAIT.
  // Le verdict du repository est LU (R16 ② : « ce retour n'était lu par
  // personne ») : un refus se DIT avec un mot que l'écran porte déjà, et le
  // brouillon reste. La confirmation du retrait passe par `frage` quand
  // l'écran en a une ; à défaut, la bulle retirée reste visible et se
  // ré-écrit — le geste n'est donc pas terminal, ce que la règle du 04.09
  // exige de toute décision.
  const sageRefus = useCallback((grund) => setHinweis(grund === "archiviert" ? "archiviert" : "nurLesen"), []);
  const speichereKorrektur = useCallback(async (nachrichtId) => {
    const t = String(entwurf || "").trim();
    if (!t) return;
    let r; try { r = await konv.bearbeiten(nachrichtId, t, { nurLesen }); } catch (e) { console.warn("[chat] bearbeiten", e); setUmfrageFehlerText(tt("Das hat nicht geklappt — bitte erneut versuchen.")); return; } // 11.11 : l'échec se dit, le brouillon reste
    if (r && r.verboten) { sageRefus(r.verboten); return; }
    setBearbeite(null); setEntwurf(""); setHinweis(null); setUmfrageFehlerText("");
  }, [entwurf, konv, nurLesen, tt, sageRefus]);   // rev-chat K3 : la porte est un useCallback (la relecture du fil ne la refait plus à chaque frappe)
  // 04.09.2026 — RÈGLE (1) DE PROPRIETAIRE (audit A1-29). Le 🗑 d'une bulle partait
  // sans un mot. Le geste est ATTÉNUÉ — le message reste visible, marqué
  // « Gelöscht », c'est le bon patron cité en §D de l'audit — donc pas de mot
  // d'irréversible ici : ce serait mentir dans l'autre sens. Mais un pouce
  // distrait sur un téléphone ne doit pas retirer la parole de quelqu'un.
  const zieheZurueck = useCallback(async (nachricht) => {
    const nachrichtId = nachricht && nachricht.id;
    // 23.09.2026 (Gate Sweep ⑤) — et le MOTIF, que la règle du 04.09 exige et
    // que la porte refuse désormais d'omettre. Avec `eingabe`, la boîte
    // répond `{ ok, text }`.
    const a = await frage({
      titel: tt("Nachricht zurückziehen?"),
      text: (nachricht && nachricht.text) || "",
      details: tt("Die Nachricht bleibt für alle sichtbar, aber nur noch als „Gelöscht“ — der Text ist dann weg."),
      okLabel: tt("Ja, zurückziehen"),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
    });
    if (!a || !a.ok) return;
    const r = await konv.zuruecknehmen(nachrichtId, a.text, { nurLesen }).catch((e) => { console.warn("[chat] zuruecknehmen", e); setUmfrageFehlerText(tt("Das hat nicht geklappt — bitte erneut versuchen.")); return { fehler: true }; }); // 11.11 : l'échec se dit
    if (r && (r.fehler || r.verboten)) { if (r.verboten) sageRefus(r.verboten); return; }
    // B.ma2 t-3 : une Sprachnachricht retirée vide aussi son son au serveur (la ligne reste, archivée).
    if (nachricht && nachricht.sprache && nachricht.sprache.id)
      spracheRepository.archivieren(nachricht.sprache.id).catch((e) => console.warn("[chat] sprache archivieren", e));
    setBearbeite(null); setHinweis(null);
  }, [konv, nurLesen, tt, sageRefus]);

  const senden = async () => {
    const t = txt.trim();
    if (nurLesen || (!t && !anhang) || archiviert || busy) return;
    setBusy(true);
    // 03.09.2026 — R16 ① : la clé d'envoi de Q31 était une GARDE MORTE, aucun
    // appelant n'en fabriquait. Elle naît ici, une fois par RÉDACTION, et elle
    // survit à l'échec : rappuyer après une coupure rejoue la MÊME clé, donc
    // retombe sur le message déjà posé au lieu d'en écrire un second.
    if (!schluesselRef.current) schluesselRef.current = neuerSendeSchluessel(aktiv.konvId, michId);
    try {
      let dateiId = null, dateiName = null;
      if (anhang) {
        // Photo d'accès, LN, défaut matériel … — même pipeline que le reste de l'app.
        // 03.09.2026 — R16 ① (second bord) : la pièce jointe était RE-ENREGISTRÉE
        // à chaque tentative, sous un id neuf. Un envoi rejoué après coupure
        // laissait donc autant de fichiers orphelins que d'appuis, sans un mot.
        // Elle suit désormais la clé d'envoi : une rédaction, un fichier.
        if (!anhangRef.current) {
          const pf = await prepFile(anhang, 1600);
          const neuId = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : "chat-" + Date.now();
          await saveFile(neuId, pf);
          anhangRef.current = { dateiId: neuId, dateiName: pf.name };
        }
        dateiId = anhangRef.current.dateiId;
        dateiName = anhangRef.current.dateiName;
      }
      // Q30 (02.09.2026, agents) : la même règle est portée par le repository ;
      // on la lui redit, pour que la vue empruntée reste refusée des deux côtés.
      // 04.09.2026 (20 h 05) — `baustelle` VOYAGE AVEC LE MESSAGE : c'est le
      // titre de la cloche qui part au bureau (« Neue Nachricht: <Baustelle> »).
      // Sans lui, le profil Dispo lirait « Neue Nachricht: Baustelle » et
      // devrait ouvrir pour savoir de quel chantier on lui parle. Le champ
      // n'entre PAS dans le message stocké (`baueChatNachricht` ne le connaît
      // pas) : le fil reste ce qu'il était.
      const r = await konv.senden({ text: t, dateiId, dateiName,
        // Un fil d'Abteilung n'a pas de chantier : le titre de la cloche porte
        // le nom de l'Abteilung, pour que le bureau sache de quoi on lui parle.
        baustelle: art === "abteilung" ? (abteilung && abteilung.label) || "" : schicht.baustelle,
        sendeSchluessel: schluesselRef.current }, { nurLesen });
      // 03.09.2026 — R16 ② : ce retour n'était lu par PERSONNE. Un envoi REFUSÉ
      // par le repository (`{ verboten }`) ou jugé vide effaçait quand même le
      // texte et la pièce jointe — la perte était silencieuse. Le brouillon ne
      // se vide plus que sur un envoi RÉELLEMENT posé, et un refus se DIT, avec
      // le mot que l'écran porte déjà pour ce motif.
      const verdikt = sendeGelungen(r);
      if (verdikt.gesendet) {
        // 13.09.2026 — CE VIDAGE EMPORTAIT CE QUE L'ON VENAIT D'ECRIRE.
        // Le champ n'est pas desactive pendant l'envoi, et c'est voulu : un
        // homme sur un chantier ne doit pas attendre que sa photo monte pour
        // taper la phrase suivante. Mais `setTxt("")` s'executait A LA
        // RESOLUTION de l'envoi, avec la valeur d'alors : tout ce qui avait ete
        // tape pendant le vol partait sans un mot. Le chemin avec piece jointe
        // est le seul assez long pour que cela arrive (prepFile puis saveFile
        // AVANT senden), et c'est exactement la qu'on l'a mesure.
        // On ne vide donc plus que ce que l'on a REELLEMENT envoye : la forme
        // fonctionnelle lit la valeur au moment ou React l'applique, et laisse
        // intact un brouillon qui a change entre-temps.
        setTxt((jetzt) => brouillonNachSenden(t, jetzt));
        setAnhang((jetzt) => (jetzt === anhang ? null : jetzt));
        setHinweis(null); setUmfrageFehlerText("");
        schluesselRef.current = null; anhangRef.current = null;
      } else {
        setHinweis(verdikt.grund === "archiviert" ? "archiviert" : "nurLesen");
        console.warn("[chat] senden abgelehnt", verdikt.grund);
      }
    } catch (e) { console.warn("[chat] senden", e); setUmfrageFehlerText(tt(sendeFehlerText(e))); }   // audit2 F3 : l'échec se dit sous le fil (même ligne que les refus du serveur), le brouillon reste
    setBusy(false);
  };

  // B.ma2 t-2 : poser l'Umfrage au serveur, puis la bulle qui la porte dans le fil (même clé d'envoi au rejeu).
  const umfrageSenden = async (wert) => {
    if (nurLesen || archiviert) { sageRefus(archiviert ? "archiviert" : "nurLesen"); return; }
    if (!umfrageIdRef.current) umfrageIdRef.current = neueUmfrageId();
    const id = umfrageIdRef.current;
    // A5 (23.12) : dans une conversation neuve, la bulle d'abord — le serveur refuse l'objet d'un fil qui n'existe pas (fadenZuerst.js).
    const r = await mitFaden(aktiv.konvId, { anlegen: () => um.anlegen(id, wert), senden: () => konv.senden({ text: umfrageText(wert.frage, wert.optionen), umfrageId: id,
      baustelle: art === "abteilung" ? (abteilung && abteilung.label) || "" : schicht.baustelle,
      sendeSchluessel: "umfrage:" + id }, { nurLesen }) });
    const verdikt = sendeGelungen(r);
    if (!verdikt.gesendet) { sageRefus(verdikt.grund); return; }
    umfrageIdRef.current = null; setUmfrageNeu(false); setUmfrageFehlerText(""); setObjekte((n) => n + 1);
  };

  // B.ma2 t-3 : le son au serveur (porte du fil), puis la bulle qui le porte. Un rejet reste affiché par SpracheAufnahme.
  const spracheSenden = async (e) => {
    if (nurLesen || archiviert) { sageRefus(archiviert ? "archiviert" : "nurLesen"); throw new Error(archiviert ? "Diese Baustelle ist abgeschlossen — der Chat ist archiviert (nur lesen)." : MA_ANSICHT_SPERRWORT); }
    const dauerMs = Math.min(SPRACHE_MAX_MS, Math.round(Number(e && e.dauerMs) || 0));
    const grund = spracheFehler({ mime: e && e.mime, dauerMs, groesse: e && e.blob && e.blob.size });
    if (grund) throw new Error(grund);
    if (!spracheIdRef.current) spracheIdRef.current = neueSpracheId();
    const id = spracheIdRef.current;
    const welle = welleNormieren(e.pegel);
    const ablegen = async () => { try { await spracheRepository.ablegen(aktiv.konvId, id, { blob: e.blob, mime: e.mime, dauerMs, welle }); }
    catch (err) {
      throw new Error(err && err.code === "42501" ? "Dafür fehlt die Berechtigung."
        : err && err.code === "54000" ? "Heute schon zu viele Sprachnachrichten — bitte morgen wieder."
          : "Das hat nicht geklappt — bitte erneut versuchen.", { cause: err });
    } };
    const r = await mitFaden(aktiv.konvId, { anlegen: ablegen, senden: () => konv.senden({ text: spracheText(dauerMs), sprache: { id, dauerMs, welle },
      baustelle: art === "abteilung" ? (abteilung && abteilung.label) || "" : schicht.baustelle,
      sendeSchluessel: "sprache:" + id }, { nurLesen }) });
    const verdikt = sendeGelungen(r);
    if (!verdikt.gesendet) { sageRefus(verdikt.grund); throw new Error("Das hat nicht geklappt — bitte erneut versuchen."); }
    spracheIdRef.current = null;
  };

  // B.ma2 t-4 : poser le Termin au serveur, puis la bulle qui le porte (même clé d'envoi au rejeu).
  const terminSenden = async (wert) => {
    if (nurLesen || archiviert) { sageRefus(archiviert ? "archiviert" : "nurLesen"); return; }
    if (!terminIdRef.current) terminIdRef.current = neueTerminId();
    const id = terminIdRef.current;
    const r = await mitFaden(aktiv.konvId, { anlegen: () => ter.anlegen(id, wert), senden: () => konv.senden({ text: terminText(wert.titel, wert.beginn), terminId: id,
      baustelle: art === "abteilung" ? (abteilung && abteilung.label) || "" : schicht.baustelle,
      sendeSchluessel: "termin:" + id }, { nurLesen }) });
    const verdikt = sendeGelungen(r);
    if (!verdikt.gesendet) { sageRefus(verdikt.grund); return; }
    terminIdRef.current = null; setTerminNeu(false); setUmfrageFehlerText(""); setObjekte((n) => n + 1);
  };

  const titel = art === "abteilung"
    ? `${(abteilung && abteilung.ikone) || "✉"} ${tt((abteilung && abteilung.label) || "Abteilung")}`
    : art === "direkt"
      ? (partner && partner.name) || tt("Privat")
      : schicht.baustelle;
  const untertitel = art === "abteilung"
    ? tt("Direkt an die Abteilung — nur sie und die Geschäftsführung lesen mit.")
    : art === "direkt"
      ? tt("Privatnachricht") + (schicht ? " · " + schicht.baustelle : "")
      : `${schicht.zeitraumLabel || ""}${schicht.anzahlTage > 1 ? " · " + schicht.anzahlTage + " " + tt("Tage") : ""}${schicht.uhrzeit ? " · " + schicht.uhrzeit : ""}`;

  // rev-chat L1 (11.11, lenteur) : la saisie vit dans ce composant ; chaque lettre refaisait les 300 bulles (≈ 25 ms par
  // frappe hors DOM, banc rev2-l1). La liste est gardée tant que rien de ce qu'une bulle lit n'a changé ; les gestes ✎/🗑/Speichern
  // sont stabilisés par useCallback et lus directement (l'état du moment, sans effet à attendre).
  const rkFest = useMemo(() => ({ von: rk.von, offen: rk.offen, setOffen: rk.setOffen, waehlen: rk.waehlen, gesten: rk.gesten, aus: rk.aus }),
    [rk.von, rk.offen, rk.setOffen, rk.waehlen, rk.gesten, rk.aus]);
  const { von: umVon, waehlen: umWaehlen, schliessen: umSchliessen } = um; const { von: terVon, zusagen: terZusagen, absagen: terAbsagen } = ter;
  const blasen = useMemo(() => (
        konv.list.length ? konv.list.map((m) => {
          // A13 (02.09.2026, agents) : `m.vonName === name` rendait TOUS les
          // messages « miens » quand les deux côtés étaient nuls/vides — le
          // repli par le nom n'a de sens que si le nom du lecteur existe.
          // BUGS-947 S099-4 — ET LE NOM N'EST UN REPLI QUE QUAND L'IDENTITE
          // MANQUE. Le `||` faisait des deux lectures des EGALES : un message
          // portant un `vonId` d'une AUTRE personne mais le meme nom (deux
          // homonymes, ce que la maison a deja paye au n°175 et au n°189)
          // etait dessine comme la bulle du lecteur. Quand le message NOMME
          // son auteur par son id, cet id tranche seul ; le nom ne sert que
          // s'il n'y a pas d'id a lire.
          const mine = m.vonId ? m.vonId === michId : (!!name && m.vonName === name);
          // 04.09.2026 — R6 : la promesse « 30 Minuten bearbeiten oder
          // löschen » (App.jsx l.11220) était FAUSSE ici — la bulle n'avait
          // ni ✎ ni 🗑, et le repository aucune porte. La règle pure décide,
          // pour que l'écran et le réseau refusent la même chose (Q30/A1).
          const korrigierbar = darfBearbeiten(m,
            { michId, archiviert, nurLesen }).ok && !m.umfrageId && !m.sprache && !m.terminId;   // B.ma2 t-2 : une Umfrage ne se réécrit pas
          return (
            <div key={m.id} data-anker={"ma-chat.nachricht." + m.id} className={"bub" + (mine ? " me" : "")} {...rkFest.gesten(m.id, nurLesen || archiviert || !!m.zurueckgezogen)}>
              {!mine && <div className="bub-n"><MitgliedPastille name={m.vonName} size={20} />{m.vonName}<StatusPuce status={statusVon(m.vonId)} tt={tt} /></div>}
              <div className="bub-t">
                {m.dateiId
                  ? <ChatAnhang dateiId={m.dateiId} name={m.dateiName} tt={tt} onOpen={setVorschau} />
                  : (m.dateiName && <span className="chat-datei">📎 {m.dateiName} </span>)}
                {/* Une bulle retirée ne DISPARAÎT pas : elle le dit. Sinon un
                    homme se souviendrait d'une consigne que plus personne ne
                    retrouve, et le doute retomberait sur lui. */}
                {m.zurueckgezogen ? <em className="chat-geloescht">{tt("Gelöscht")}</em>
                  : m.sprache && m.sprache.id
                    ? <SpracheBlase sprache={m.sprache} tt={tt} abgelaufen={spracheAbgelaufen(m.ts)} />
                  : m.terminId && terVon(m.terminId)
                    ? <TerminKarte termin={terVon(m.terminId)} tt={tt} gesperrt={nurLesen || archiviert}
                        onZusagen={terZusagen} onAbsagen={terAbsagen} />
                  : m.umfrageId && umVon(m.umfrageId)
                    ? <UmfrageKarte um={umVon(m.umfrageId)} tt={tt} gesperrt={nurLesen || archiviert}
                        onWaehlen={umWaehlen} onSchliessen={umSchliessen} />
                    : m.text}
              </div>
              <div className="bub-m">
                {fmtZeit(m.ts)}
                {m.bearbeitetAm && <span className="bub-korr"> · {tt("bearbeitet")}</span>}
                {korrigierbar && bearbeite !== m.id && (
                  <span className="bub-akt no-print">
                    <button aria-label={tt("Bearbeiten")} className="linkbtn" data-anker={"ma-chat.nachricht-bearbeiten." + m.id} title={tt("Bearbeiten")}
                      onClick={() => { setBearbeite(m.id); setEntwurf(m.text || ""); }}>✎</button>
                    <button aria-label={tt("Löschen")} className="linkbtn" data-anker={"ma-chat.nachricht-zurueckziehen." + m.id} title={tt("Löschen")}
                      onClick={() => zieheZurueck(m)}>🗑</button>
                  </span>
                )}
              </div>
              {korrigierbar && bearbeite === m.id && (
                <div className="bub-edit no-print">
                  {/* 04.09.2026 — AUDIT DES CHAMPS, faute (d). Le message
                      d'origine s'écrit sur trois lignes (`chat-ta`, rows=3) et
                      accepte les retours à la ligne ; sa CORRECTION tenait sur
                      une ligne d'`input`, où un message de trois lignes se lit
                      par la fenêtre. `.chat-ta-ed` (styles.js:1479) existe déjà
                      pour ce cas exact. Shift+Entrée garde le retour à la
                      ligne, comme dans le compose. */}
                  <textarea className="inp cell chat-ta-ed" rows={2} data-anker={"ma-chat.nachricht-text." + m.id} value={entwurf} autoFocus
                    aria-label={tt("Nachricht bearbeiten")}
                    onChange={(e) => setEntwurf(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); speichereKorrektur(m.id); } }} />
                  <button className="btn-ghost sm" data-anker={"ma-chat.nachricht-speichern." + m.id} onClick={() => speichereKorrektur(m.id)}>{tt("Speichern")}</button>
                  <button className="linkbtn" onClick={() => setBearbeite(null)}>{tt("Abbrechen")}</button>
                </div>
              )}
              <ReaktionenUnter rk={rkFest} id={m.id} tt={tt} gesperrt={nurLesen || archiviert || !!m.zurueckgezogen} />
            </div>
          );
        }) : (
          <div className="hint" style={{ marginTop: 12 }}>
            {konv.gefallen ? tt("Nachrichten nicht gelesen.") : art === "direkt"
              ? tt("Noch keine Privatnachrichten — schreib die erste! 👋")
              : art === "abteilung"
                ? tt("Noch keine Nachricht")
                : tt("Noch keine Nachrichten in diesem Baustellen-Team — schreib die erste! 👋")}
          </div>
        )),
  [konv.list, konv.gefallen, michId, name, art, archiviert, nurLesen, rkFest, statusVon, umVon, umWaehlen, umSchliessen, terVon, terZusagen, terAbsagen, bearbeite, entwurf, tt, zieheZurueck, speichereKorrektur]);

  return (
    /* 14.10.2026, ANC3 — LE FIL PORTE LE NOM QUE LE LECTEUR LIT. Les bulles
       portaient déjà `ma-chat.nachricht.<id>` : une ancre CUITE, que rien ne
       cite au Drehbuch et que le schéma K16 écarte. Elle reste où elle est
       (l'existant gagne là où il est, il ne s'étend pas) ; ce qui manquait
       est le nom du FIL, celui que 120 citations lisent — et il n'est pas
       le même selon l'art du fil : la Dispo (`abteilung`) et le Schicht
       (groupe ou privé) sont deux lectures distinctes du Drehbuch. Deux
       littéraux dans l'expression, la forme de `TutorialStart.jsx` : jamais
       une concaténation, donc jamais une ancre cuite. L'identité du fil
       voyage à côté, en `data-id`. */
    <div className={"chatwrap" + (vollbild ? " chat-vollbild" : "")} data-anker={art === "abteilung" ? "mitarbeiter-chat-dispo" : "mitarbeiter-chat-schicht"} data-id={aktiv.konvId}>
      <div className="chat-fil-head">
        <button className="linkbtn cfh-zurueck" aria-label={tt("Zurück")} onClick={onZurueck}>‹ <span className="cfh-zurueck-t">{tt("Zurück")}</span></button>{/* V-04 (rev-chat) : le mot se masque sous 480 px (feuille de A), le nom reste */}
        <div className="cfh-titel">
          <b title={titel}>{titel}</b>
          <span className="fns" title={untertitel} style={KOPF_ZWEI_ZEILEN}>{untertitel}</span>
        </div>
        {/* §16 : appel direct du destinataire d'une conversation privée. */}
        {art === "direkt" && partner && (partner.tel || partner.mail) && (
          <ContactActions name={partner.name} tel={partner.tel} mail={partner.mail} size="sm" showLabel={false}
            waMsg={tt("Hallo, kurze Frage zur Schicht:")} className="cfh-contact" />
        )}
        {archiviert && <span className="csk-tag archiv">{tt("archiviert")}</span>}
        {art === "abteilung" && onEinreichen && !nurLesen &&
          <button aria-label={tt("Anträge & Belege")} className="linkbtn no-print" data-anker="ma-chat.antraege" aria-expanded={blatt}
            title={tt("Anträge & Belege")} onClick={() => setBlatt((b) => !b)}>＋</button>}
        <button aria-label={vollbild ? tt("Vollbild verlassen") : tt("Vollbild")} className="linkbtn no-print" data-anker="ma-chat.vollbild" aria-pressed={vollbild}
          title={vollbild ? tt("Vollbild verlassen") : tt("Vollbild")} onClick={() => setVollbild((v) => !v)}>{vollbild ? "⤡" : "⤢"}</button>
        {/* 04.09.2026 — R6 (audit l.266) : l'ouverture du fil signe TOUS les
            messages (l.158, effet automatique). Ce bouton rend le fil non-lu
            pour CE lecteur, et pour lui seul — le badge repart. */}
        {!nurLesen && michId && (
          <button className="linkbtn no-print" data-anker="ma-chat.lesung-zuruecknehmen" title={tt("Zurücknehmen")}
            onClick={() => konv.alsUngelesen().catch((e) => { console.warn("[chat] alsUngelesen", e); setUmfrageFehlerText(tt("Das hat nicht geklappt — bitte erneut versuchen.")); })}>↩ {tt("gelesen")}</button>
        )}
      </div>

      {/* Équipe du Schicht — chaque coéquipier peut être écrit en PRIVÉ (§4)
          ou appelé directement (tel:/WhatsApp, §16). */}
      {art === "gruppe" && (
        <div className="chat-team-liste">
          {(schicht.teamOhneMich || []).length   /* LOT M (11.11) : une Schicht sans teamOhneMich ne plante plus l'écran (elle dit « Du bist allein … » / la liste vide) */
            ? schicht.teamOhneMich.map((mmb) => {
                const p = partnerAus(data, mmb.name);
                return (
                  <div key={mmb.name} className="chat-team-zeile">
                    {/* B1-r9 (règle viewAs de A) : en Nur-Ansicht « Privat schreiben » est ABSENT ; le collègue reste lisible. */}
                    {nurLesen
                      ? <span className="team-pill chat-team-pill" data-anker="ma-team.team-pill.lesen">
                          <Initialen name={mmb.name} size={22} /><em>{mmb.name.split(" ")[0]}</em>
                        </span>
                      : <button className="team-pill chat-team-pill" title={tt("Privat schreiben")}
                          onClick={() => onDirekt(schicht, mmb.name)}>
                          <Initialen name={mmb.name} size={22} /><em>{mmb.name.split(" ")[0]}</em>
                          <span className="ctp-msg">✉</span>
                        </button>}
                    <span className="chat-team-aktionen">{(p.tel || p.mail) && (
                      <ContactActions name={p.name} tel={p.tel} mail={p.mail} size="sm" showLabel={false}
                        waMsg={tt("Hallo, kurze Frage zur Schicht:")} />
                    )}</span>
                  </div>
                );
              })
            : <span className="fns">{tt("Auf dieser Baustelle bist nur du eingeplant.")}</span>}
        </div>
      )}

      {blatt && <EinreichenBlatt tt={tt} hierAbteilung={abteilung && abteilung.id}
        onWahl={(e) => { setBlatt(false); onEinreichen && onEinreichen(e); }} />}
      <div className="bubbles"><MaTodoKarten konvId={aktiv.konvId} abteilung={abteilung && abteilung.id} name={name} onZiel={(t) => onEinreichen && onEinreichen({ formular: { tab: t } })} onVorlage={nurLesen || archiviert ? null : (v) => setTxt(v)} nurLesen={nurLesen} />
        {blasen}
        <div ref={endRef} />
      </div>

      {archiviert ? (
        <div className="chat-note">{tt("Diese Baustelle ist abgeschlossen — der Chat ist archiviert (nur lesen).")}</div>
      ) : nurLesen ? (
        <div className="chat-note">{tt(MA_ANSICHT_SPERRWORT)}</div>
      ) : (
        <div className="chat-input big ma-chat-eingabe" ref={eingabeRef}>
          {/* 03.09.2026 — R16 ② : un envoi refusé se DIT, et le brouillon reste.
              Les deux mots existent déjà à l'écran (l.243, l.247) : aucun texte
              neuf n'entre ici, donc aucune phrase allemande sans ses cinq
              traductions. */}
          {hinweis && <div className="chat-note" role="alert">
            {hinweis === "archiviert"
              ? tt("Diese Baustelle ist abgeschlossen — der Chat ist archiviert (nur lesen).")
              : tt(MA_ANSICHT_SPERRWORT)}
          </div>}
          {umfrageNeu && <UmfrageErstellen tt={tt} onErstellen={umfrageSenden} onAbbrechen={() => { setUmfrageNeu(false); umfrageIdRef.current = null; }} />}
          {terminNeu && <TerminErstellen tt={tt} onErstellen={terminSenden} onAbbrechen={() => { setTerminNeu(false); terminIdRef.current = null; }} />}
          {umfrageFehlerText && <div className="chat-note" role="alert">{umfrageFehlerText}</div>}
          <ChatDiktatZeile d={dikt} text={txt} />{!nimmtAuf && <textarea ref={diktFeld} className="inp chat-ta" rows={3}
            placeholder={art === "direkt"
              ? tt("Privatnachricht schreiben …")
              : art === "abteilung"
                ? tt("Nachricht an die Abteilung …")
                : tt("Nachricht an dein Schicht-Team …")}
            value={txt} onChange={(e) => setTxt(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); senden(); } }} />}
          {anhang && <div className="chat-anhang-chip">
            📎 <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{anhang.name}</span>
            <button className="linkbtn" onClick={() => { setAnhang(null); anhangRef.current = null; }} aria-label={tt("Anhang entfernen")}>{tt("×")}</button>
          </div>}
          <div className="chat-send-row">
            {/* Photo d'accès, LN, défaut matériel … directement depuis le chantier. */}
            <input ref={dateiRef} type="file" accept="image/*,application/pdf" capture="environment" style={{ display: "none" }}
              onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (f) { setAnhang(f); anhangRef.current = null; schluesselRef.current = null; } }} />
            {/* 07.11.2026 · T2-a (v13-4) : dans un chat, le ＋ est un trombone « Anhängen » — fichiers seulement, jamais d'Antrag. */}
            <SpracheAufnahme tt={tt} onSenden={spracheSenden} onPhase={setSprachPhase} />
            {!nimmtAuf && <><ChatDiktatKnopf d={dikt} klasse="btn-ghost sm" zu={busy} />
            <button className="btn-ghost sm" data-anker="ma-chat.anhaengen" title={tt("Foto / Datei anhängen")} aria-label={tt("Anhängen")} aria-expanded={anhMenu} onClick={() => setAnhMenu((o) => !o)}>📎 <span className="chat-anh-txt">{tt("Anhängen")}</span></button>
            {/* étape 3 (B 7z9i c) : 📷 ouvre directement l'appareil photo (capture="environment") ; la galerie reste dans 📎. */}
            <button type="button" className="btn-ghost sm" data-anker="ma-chat.anhaengen.kamera" aria-label={tt("Kamera")} title={tt("Kamera")} onClick={() => anhWaehlen("kamera")}>📷</button>
            {anhMenu && <span className="chat-anh-menu" role="menu">
              <button type="button" role="menuitem" className="btn-ghost sm" data-anker="ma-chat.anhaengen.dokument" onClick={() => anhWaehlen("dokument")}>📄 {tt("Dokument")}</button>
              <button type="button" role="menuitem" className="btn-ghost sm" data-anker="ma-chat.anhaengen.galerie" onClick={() => anhWaehlen("galerie")}>🖼 {tt("Galerie")}</button>
              <button type="button" role="menuitem" className="btn-ghost sm" data-anker="ma-chat.anhaengen.umfrage" onClick={() => { setAnhMenu(false); setUmfrageNeu(true); }}>📊 {tt("Umfrage")}</button>
              <button type="button" role="menuitem" className="btn-ghost sm" data-anker="ma-chat.anhaengen.termin" onClick={() => { setAnhMenu(false); setTerminNeu(true); }}>📅 {tt("Termin")}</button>
            </span>}
            <span className="grow" />
            <button className="btn-prim sendbtn" aria-label={tt("Senden")} title={tt("Senden")} disabled={busy || (!txt.trim() && !anhang)} onClick={senden}>{busy ? "…" : "➤"}</button>
            </>}</div>
        </div>
      )}
      {vorschau && <DateiVorschau file={vorschau} name={vorschau.name} onClose={() => setVorschau(null)} />}
      <div className="hint">
        {/* R33 : un fil d'Abteilung n'est lu ni par l'équipe ni par le
            chantier — le dire autrement serait mentir sur QUI lit. */}
        {art === "direkt"
          ? tt("Privat — nur du und diese Person seht diese Nachrichten.")
          : art === "abteilung"
            ? tt("Direkt an die Abteilung — nur sie und die Geschäftsführung lesen mit.")
            : tt("Sichtbar für alle, die auf dieser Baustelle geplant sind. Nach Abschluss der Baustelle wird der Chat archiviert.")}
      </div>
    </div>
  );
}

function fmtZeit(ts) {
  return zeitOderLeer(ts, (d) => d.toLocaleString(activeLocale(), { weekday: "short", hour: "2-digit", minute: "2-digit" }));
}

// ma-v22-k4 k4-2 — le segment « Für dich » de Team MA. App.jsx (MaChat) ne gagne ni import ni ligne :
// il appelle cette même porte avec `fuerDich`. Les crochets de l'écran des Schichten ne sont jamais
// montés pour ce segment (un wrapper, pas un `if` dans le composant : l'ordre des hooks ne bouge pas).
export default function MaChatSchichten(props) {
  if (props.gesendet) return <MaGesendet name={props.name} tt={props.tt} />;
  if (props.fuerDich) {
    const { einreichen, toast, nurLesen } = props;
    return <MaFuerDich onZiel={(z) => einreichen && einreichen({ tab: z })} toast={toast} nurLesen={nurLesen} />;
  }
  return <MaChatSchichtenInhalt {...props} />;
}
