// ============================================================
//  08.11.2026 · LAUF 4 · B2 — LES SOUS-ÉCRANS TEAM DU MA, montés dans le conteneur de B1-r
//  (MONTAGE-SOUS-ECRANS.md) : `art` = "gruppe" (fil + fiche Info) | "sakra" (Sakra-Kanal)
//  | "brett" (Schwarzes Brett). Composants de la palette MA, jetons MA seuls (M1/M2 de C.rel-k4).
//  viewAs (`nurLesen`) : ni confirmation, ni envoi, ni « lu » ; le geste dit pourquoi.
// ============================================================
import { klartextBreit } from "../../lib/klartextBreit.js"; import { useEffect, useMemo, useRef, useState } from "react";
// HOTFIX 13.11 : team-b2.css (palette MA + ce qu'elle ne dit pas) est importée par les CONTENEURS (TeamMaB1, harnais __vorschau__) — le Team bureau (KommTeam) monte ce sous-écran sans créer de feuille partagée de plus (MAX_ASSETS 140)
import TeamGruppe from "./TeamGruppe.jsx"; import { chatFensterDa, chatFrageStellen } from "../wilyChat1225/post.js";
import { TeamB2Icon } from "./teamB2Icons.jsx";
import { useGruppenUmfragen } from "./gruppeUmfragen1226.js"; import { useMaGruppe, NICHT_IN_ANSICHT } from "./useMaGruppe.js";
import { teamNamen, nameFuer } from "../dispoteam/komm/teamNamen.js";   // HOTFIX 10.11 (Proprietaire : « chez les Mitarbeiter, ça prend toujours l'e-mail ») : noms complets (112400/112500)
import TeamSakra, { NUR_LESEN_SENDEN } from "./TeamSakra.jsx";
import { maSakraAnsicht } from "./maSakraAnsicht.js";
import { useSakraKanal } from "../ln/hooks.js"; import { FADEN_SAKRA, anhangFehlerText, fadenAnhangAblegen, textFuerDatei } from "../chat/teamAnhang1225.js";
import TeamBrett from "./TeamBrett.jsx"; import { NUR_MITLESEN, rufMerker, sakraZahl } from "../ln/sakraTuer1226.js"; import { sakraWarten } from "../ln/sakraWarten1226.js"; import { useWartende } from "../../lib/wartelisteHook.js";
import { maBrettAnsicht } from "./maBrettAnsicht.js";
import { useAnschlaege } from "../anschlaege/hooks.js";
import { frage } from "../../lib/frage.js";
import { neueGruppenNachrichtId } from "../chat/gruppen.js"; import { brouillonNachSenden } from "../chat/logic.js";   // t-mateam PR-ma-c-07
import { useTeamEntwurf } from "../maTeamB1/teamEntwurf.js";   // t-mateam PR-ma-c-06
import { einmalSenden } from "./sendeSperre.js";

export const LADEFEHLER = "Die Gruppe konnte nicht geladen werden."; const LAEDT = "Gruppe wird geladen …";

export function NichtInAnsicht({ onZurueck, titel = "Gruppe" }) {
  return (
    <div className="mx-chat mx-team mx-team-gruppe" data-anker="team.ma.gruppe.ansicht">
      <div className="mx-ch-h">
        <button type="button" className="mx-ib0" aria-label="Zurück" onClick={onZurueck}><TeamB2Icon id="zurueck" /></button>
        <span className="mx-tx"><b>{titel}</b><small>{NICHT_IN_ANSICHT}</small></span>
      </div>
      <div className="mx-msgs"><div className="mx-sysm" role="note"><TeamB2Icon id="schloss" />{NICHT_IN_ANSICHT}</div></div>
    </div>
  );
}

function GruppeSchirm({ id, nurLesen, server, jetzt, onZurueck, onWily = null }) {
  const [uhr] = useState(() => jetzt || new Date().toISOString());
  const { ansicht: ansicht0, fehler, bestaetigen, verlassen: verlassenGeste, senden, wartend } = useMaGruppe(id, { server, nurLesen, jetzt: uhr });
  const [volle, setVolle] = useState(null); const [umFehler, setUmFehler] = useState(null);
  const zahl = ansicht0 && Array.isArray(ansicht0.nachrichten) ? ansicht0.nachrichten.length : 0;
  useEffect(() => { if (nurLesen || !id || !zahl) return undefined; let aus = false; teamNamen.lesen("gruppe", id).then((r) => { if (!aus && r) setVolle(r.nachrichten); }); return () => { aus = true; }; }, [id, zahl, nurLesen]);
  const umfragen = useGruppenUmfragen(id, { nurLesen, stand: zahl, onFehler: () => setUmFehler("Stimme nicht gespeichert. Bitte erneut versuchen.") });   // 26.12 (echtzeit:tabellen_1226) : les sondages du groupe
  const ansicht = useMemo(() => (ansicht0 && volle ? { ...ansicht0, nachrichten: ansicht0.nachrichten.map((n) => (n.wer === "Du" || !volle[n.id] ? n : { ...n, wer: nameFuer(volle, n.id, n.wer), name: nameFuer(volle, n.id, n.name) })) } : ansicht0), [ansicht0, volle]);
  // FIX-TEAM 09.11 (audit B2) : la saisie du groupe — un brouillon, un id d'envoi gardé jusqu'au succès (pas de doublon au réessai)
  const [txt, setTxt] = useTeamEntwurf(nurLesen || !id ? null : "gruppe:" + id); const [zitat, setZitat] = useState(null);   // t-mateam PR-ma-c-06   // 09.11 KOMM-12 · lot ② : la réponse en cours
  const [sendet, setSendet] = useState(false);
  const entwurf = useRef(null);
  const [info, setInfo] = useState(false);
  const [laeuft, setLaeuft] = useState(null);
  const [grund, setGrund] = useState(null);
  const [verlassen, setVerlassen] = useState(null);
  // m2 (C.rel-k4) : la voie d'erreur sur la palette (.mx-chat + .mx-sysm), comme les autres états.
  if (fehler || !ansicht) {   // mod-mateam 5 : pendant la lecture aussi, l'en-tête et « Zurück » (avant : écran blanc)
    return (
      <div className="mx-chat mx-team mx-team-gruppe" data-anker={fehler ? "team.ma.gruppe.fehler" : "team.ma.gruppe.laedt"}>
        <div className="mx-ch-h">
          <button type="button" className="mx-ib0" aria-label="Zurück" onClick={onZurueck}><TeamB2Icon id="zurueck" /></button>
          <span className="mx-tx"><b>{"Gruppe"}</b></span>
        </div>
        <div className="mx-msgs"><div className="mx-sysm" role={fehler ? "alert" : "status"}><TeamB2Icon id="info" />{fehler ? LADEFEHLER : LAEDT}</div></div>
      </div>
    );
  }
  const onBestaetigen = async (nid) => {
    setLaeuft(nid);
    try {
      const r = await bestaetigen(nid);
      setGrund(r.ok ? (r.grund || null) : r.grund);   // FAUTE-A2-modules-10 : « Bestätigt — Ansicht nicht aktualisiert » quand la relecture manque
    } catch {
      setGrund("Bestätigung fehlgeschlagen. Bitte erneut versuchen.");
    } finally { setLaeuft(null); }
  };
  const onSenden = async () => {
    if (sendet || nurLesen || !txt.trim()) return;
    if (!entwurf.current) entwurf.current = neueGruppenNachrichtId();
    setSendet(true);
    const gesendet = txt;   // t-mateam PR-ma-c-07 : ce qui est tapé PENDANT l'envoi reste (règle de TeamFil)
    try {
      const r = await senden(entwurf.current, gesendet, zitat && zitat.id ? zitat.id : null);
      if (r.ok) { entwurf.current = null; setTxt((jetzt) => brouillonNachSenden(gesendet, jetzt)); setZitat(null); setGrund(r.grund || null); } else if (r.grund) setGrund(r.grund);
    } catch { setGrund("Senden fehlgeschlagen. Bitte erneut versuchen."); } finally { setSendet(false); }
  };
  // 25.12 (ZWILLING-SMART-4, team:wily_aus_chat_1225) : das Ergebnis geht als Antwort auf diese Nachricht in dieselbe Gruppe ; ein Entwurf, der dasteht, bleibt
  const wily = !onWily || nurLesen ? null : (n) => { const l = ansicht.nachrichten, i = l.indexOf(n), kennung = neueGruppenNachrichtId(); onWily({ text: n.text, von: n.name || n.wer, am: n.am || null, vorher: l.slice(Math.max(0, i - 12), Math.max(0, i)).map((x) => ({ text: x.text, von: x.name || "", am: x.am || null })), chat: ansicht.name, mitarbeiter: "", an: ansicht.an, warumNicht: ansicht.schreiben ? null : "Nur lesen. In dieser Gruppe schreibt die Gruppenverwaltung.", senden: ansicht.schreiben ? async (t) => (await senden(kennung, t, n.id)).ok === true : null }); };
  return (
    <TeamGruppe ansicht={ansicht} wartend={wartend} nurLesen={nurLesen} infoOffen={info} laeuft={laeuft} hinweis={grund || umFehler} umfragen={umfragen.karte} onWaehlen={(uid, i) => { setUmFehler(null); return umfragen.waehlen(uid, i); }}
      text={txt} onText={setTxt} onSenden={onSenden} sendet={sendet} onWily={wily} zitat={zitat} onZitat={nurLesen ? null : setZitat}
      onZurueck={onZurueck} onInfo={() => setInfo(true)} onInfoZu={() => { setInfo(false); setVerlassen(null); }} onBestaetigen={onBestaetigen}
      verlassenHinweis={verlassen} onVerlassen={async () => {
        if (!ansicht) return;
        if (!ansicht.verlassen.aktiv) { setVerlassen(ansicht.verlassen.grund); return; }
        const r = await frage({ titel: "Gruppe verlassen?", text: ansicht.name, gefahr: true, okLabel: "Ja, verlassen" });
        if (!r || !r.ok) return;
        const v = await verlassenGeste();
        if (v.ok) { if (onZurueck) onZurueck(); } else setVerlassen(v.grund);
      }} />
  );
}

function SakraSchirm({ me, buero = null, nurLesen, baustelle, jetzt, onZurueck, onWily = null }) {
  const [uhr] = useState(() => jetzt || new Date().toISOString());
  const drole = (buero && buero.drole) || ""; const name = (drole ? buero.name : me && me.name) || ""; const meId = drole ? "drole:" + drole : (me && me.id) || null;
  const mich = useMemo(() => (drole ? { name, drole } : { name, id: meId, istSakra: true }), [name, meId, drole]);   // HOTFIX 13.11 : `buero` = { name, drole } — le Team du bureau (KommTeam) lit et écrit le canal comme LN-Management ; sans lui, le MA Sakra comme avant
  const k = useSakraKanal(null, mich);
  const ansicht = useMemo(() => maSakraAnsicht({ messages: k.nachrichten }, { michId: k.michId, michName: name, baustelle, jetzt: uhr }),
    [k.nachrichten, k.michId, name, baustelle, uhr]);
  const [text, setText] = useTeamEntwurf(nurLesen || !meId ? null : "sakra:" + meId);   // t-mateam PR-ma-c-06
  const [laeuft, setLaeuft] = useState(false);
  const [hinweis, setHinweis] = useState(null); const [datei, setDatei] = useState(null);
  const ungelesen = k.bilanz ? k.bilanz.ungelesen : 0; const wartend = useWartende(sakraWarten, k.neuLesen);   // Z3 26.12 : was noch auf dem Telefon liegt
  const { alsGelesen } = k;
  // Ouvrir le canal le marque lu — c'est une écriture : jamais en viewAs.
  const gefragt = useRef(false), [ruf] = useState(rufMerker), [fuerWily] = useState(rufMerker), nurMitlesen = !!k.nurMitlesen;   // 26.12 (ln:sakra_schreibt_1226) : un appel à l'ouverture dit aussi si ce compte peut écrire ; la clé de l'envoi survit à une panne
  useEffect(() => { if (!nurLesen && (ungelesen > 0 || (k.tuer && !gefragt.current))) { gefragt.current = true; alsGelesen().catch(() => {}); } }, [nurLesen, ungelesen, alsGelesen, k.tuer]);
  const sendetRef = useRef(false);   // t-mateam revue : verrou synchrone — deux Entrée rapides n'envoient qu'une fois (pas de clé d'idempotence côté canal)
  const onSenden = async (t) => {
    if (nurLesen) { setHinweis(NUR_LESEN_SENDEN); return; }
    try {
      await einmalSenden(sendetRef, async () => {
        setLaeuft(true);
        try { const d = datei ? await fadenAnhangAblegen(FADEN_SAKRA, datei) : null; await k.senden(t.trim() || (datei ? textFuerDatei(datei) : ""), { ...(d ? { dateien: [d] } : {}), ...(k.tuer ? { clientRequestId: ruf.fuer(t, datei) } : {}) }); ruf.fertig(); setText((jetzt) => brouillonNachSenden(t, jetzt)); setDatei(null); setHinweis(null); }   /* t-mateam PR-ma-c-07 */
        finally { setLaeuft(false); }
      });
    } catch (e) { setHinweis((datei && anhangFehlerText(e)) || "Senden fehlgeschlagen. Bitte erneut versuchen."); }
  };
  // 25.12 (ZWILLING-SMART-4, team:wily_aus_chat_1225) : im Büro das Fenster « Wily », in der App « Frag Wily » ; Sakras lesen mit, also ohne Namen anderer. 26.12 : vor dem Ja steht da, an wie viele es geht
  const fragen = drole ? (chatFensterDa() ? chatFrageStellen : null) : onWily;
  const wily = !fragen || nurLesen ? null : (n) => { const l = ansicht.nachrichten, i = l.indexOf(n); fragen({ text: n.text, von: n.wer || "", am: n.am, vorher: l.slice(Math.max(0, i - 12), Math.max(0, i)).filter((x) => x.text).map((x) => ({ text: x.text, von: x.wer || "", am: x.am })), chat: ansicht.name, mitarbeiter: "", an: { laden: sakraZahl }, warumNicht: drole || (k.tuer && !nurMitlesen) ? null : NUR_MITLESEN, senden: drole || (k.tuer && !nurMitlesen) ? async (t) => { await k.senden(t, k.tuer ? { clientRequestId: fuerWily.fuer(`${n.id}|${t}`) } : {}); fuerWily.fertig(); return true; } : null }); };
  return <TeamSakra wartend={drole ? [] : wartend} onWily={wily} datei={datei} onDatei={setDatei} ansicht={ansicht} text={text} laeuft={laeuft} hinweis={nurMitlesen ? null : hinweis} nurLesen={nurLesen} nurMitlesen={nurMitlesen ? NUR_MITLESEN : null}
    onText={setText} onSenden={onSenden} onZurueck={onZurueck} />;
}

function BrettSchirm({ me, istSakra, nurLesen, jetzt, onZurueck }) {
  const [uhr] = useState(() => jetzt || new Date().toISOString());
  const name = (me && me.name) || ""; const meId = (me && me.id) || null;
  const leser = useMemo(() => ({ istDispo: false, istSakra: !!istSakra, id: meId, name }), [istSakra, meId, name]);
  const an = useAnschlaege(leser);
  const ansicht = useMemo(() => maBrettAnsicht(an.liste, { lesungen: an.lesungen, leserId: an.leserId, jetzt: uhr }),
    [an.liste, an.lesungen, an.leserId, uhr]);
  const [laeuft, setLaeuft] = useState(null);
  const [hinweis, setHinweis] = useState(null);
  const mitLauf = async (aid, f) => {
    setLaeuft(aid);
    try { await f(); setHinweis(null); } catch (e) { setHinweis(klartextBreit((e && e.message) || "Speichern fehlgeschlagen.")); } finally { setLaeuft(null); }
  };
  // n°302 : en viewAs aucun bouton ne se monte ; la garde est redoublée ici.
  const onBestaetigen = (aid) => (nurLesen ? undefined : mitLauf(aid, () => an.alsGelesen(aid)));
  const onZuruecknehmen = async (aid, titel) => {
    if (nurLesen) return;
    const r = await frage({ titel: "Lesebestätigung zurücknehmen?", text: titel,
      details: "Die Unterschrift „gelesen & verstanden“ wird entfernt. Sie entsteht nur durch ein erneutes Bestätigen wieder, mit dem heutigen Datum.",
      gefahr: true, eingabe: { label: "Grund (Pflicht)", pflicht: true }, okLabel: "Ja, Bestätigung zurücknehmen" });
    if (!r || !r.ok) return;
    await mitLauf(aid, () => an.lesungZuruecknehmen(aid, null, r.text));
  };
  return <TeamBrett ansicht={ansicht} laeuft={laeuft} hinweis={hinweis} nurLesen={nurLesen}
    onBestaetigen={onBestaetigen} onZuruecknehmen={onZuruecknehmen} onZurueck={onZurueck} />;
}

export default function MaTeamUnterSchirm({ art, id, me = null, buero = null, istSakra = false, baustelle = null, nurLesen = false, onZurueck, server = undefined, jetzt = null, onWily = null }) {
  // viewAs : le groupe ne s'ouvre pas (lecture sur auth.uid = le compte réel) ; le motif à la place.
  if (art === "gruppe" && nurLesen) return <NichtInAnsicht onZurueck={onZurueck} />;
  if (art === "gruppe") return <GruppeSchirm id={id} nurLesen={nurLesen} server={server} jetzt={jetzt} onZurueck={onZurueck} onWily={onWily} />;
  if (art === "brett") return <BrettSchirm me={me} istSakra={istSakra} nurLesen={nurLesen} jetzt={jetzt} onZurueck={onZurueck} />;
  // viewAs : le canal Sakra ne se lit pas non plus (le hook ne monte jamais) ; le motif à la place.
  if (art === "sakra" && nurLesen) return <NichtInAnsicht onZurueck={onZurueck} titel="Sakra-Kanal" />;
  if (art === "sakra") return <SakraSchirm me={me} buero={buero} nurLesen={nurLesen} baustelle={baustelle} jetzt={jetzt} onZurueck={onZurueck} onWily={onWily} />;
  return null;
}
