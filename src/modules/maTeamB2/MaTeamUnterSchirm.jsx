// ============================================================
//  08.11.2026 · LAUF 4 · B2 — LES SOUS-ÉCRANS TEAM DU MA, montés dans le conteneur de B1-r
//  (MONTAGE-SOUS-ECRANS.md) : `art` = "gruppe" (fil + fiche Info) | "sakra" (Sakra-Kanal).
//  Le Schwarzes Brett suit dans ce même fichier. Feuilles de B1-r importées sans modification.
//  viewAs (`nurLesen`) : ni confirmation, ni envoi, ni « lu » ; le geste dit pourquoi.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import "../maTeamB1/team-tokens.css";
import "../maTeamB1/team-maquette.css";
import "../maTeamB1/team-abteilungen.css";
import "../maTeamB1/team-app-schutz.css";
import "./team-b2-tokens.css";
import TeamGruppe from "./TeamGruppe.jsx";
import { useMaGruppe } from "./useMaGruppe.js";
import TeamSakra, { NUR_LESEN_SENDEN } from "./TeamSakra.jsx";
import { maSakraAnsicht } from "./maSakraAnsicht.js";
import { useSakraKanal } from "../ln/hooks.js";

export const LADEFEHLER = "Die Gruppe konnte nicht geladen werden.";

function GruppeSchirm({ id, nurLesen, server, jetzt, onZurueck }) {
  const [uhr] = useState(() => jetzt || new Date().toISOString());
  const { ansicht, fehler, bestaetigen } = useMaGruppe(id, { server, nurLesen, jetzt: uhr });
  const [info, setInfo] = useState(false);
  const [laeuft, setLaeuft] = useState(null);
  const [grund, setGrund] = useState(null);
  const [verlassen, setVerlassen] = useState(null);
  if (fehler) return <div className="mx-team mx-team-embed"><p className="mx-team-sys" role="alert">{LADEFEHLER}</p></div>;
  const onBestaetigen = async (nid) => {
    setLaeuft(nid);
    try {
      const r = await bestaetigen(nid);
      setGrund(r.ok ? null : r.grund);
    } catch {
      setGrund("Bestätigung fehlgeschlagen. Bitte erneut versuchen.");
    } finally { setLaeuft(null); }
  };
  return (
    <TeamGruppe ansicht={ansicht} infoOffen={info} laeuft={laeuft} hinweis={grund}
      onZurueck={onZurueck} onInfo={() => setInfo(true)} onInfoZu={() => { setInfo(false); setVerlassen(null); }} onBestaetigen={onBestaetigen}
      verlassenHinweis={verlassen} onVerlassen={() => ansicht && !ansicht.verlassen.aktiv && setVerlassen(ansicht.verlassen.grund)} />
  );
}

function SakraSchirm({ me, nurLesen, baustelle, jetzt, onZurueck }) {
  const [uhr] = useState(() => jetzt || new Date().toISOString());
  const name = (me && me.name) || ""; const meId = (me && me.id) || null;
  const mich = useMemo(() => ({ name, id: meId, istSakra: true }), [name, meId]);
  const k = useSakraKanal(null, mich);
  const ansicht = useMemo(() => maSakraAnsicht({ messages: k.nachrichten }, { michId: k.michId, michName: name, baustelle, jetzt: uhr }),
    [k.nachrichten, k.michId, name, baustelle, uhr]);
  const [text, setText] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [hinweis, setHinweis] = useState(null);
  const ungelesen = k.bilanz ? k.bilanz.ungelesen : 0;
  const { alsGelesen } = k;
  // Ouvrir le canal le marque lu — c'est une écriture : jamais en viewAs.
  useEffect(() => { if (!nurLesen && ungelesen > 0) alsGelesen().catch(() => {}); }, [nurLesen, ungelesen, alsGelesen]);
  const onSenden = async (t) => {
    if (nurLesen) { setHinweis(NUR_LESEN_SENDEN); return; }
    setLaeuft(true);
    try { await k.senden(t.trim()); setText(""); setHinweis(null); } catch { setHinweis("Senden fehlgeschlagen. Bitte erneut versuchen."); } finally { setLaeuft(false); }
  };
  return <TeamSakra ansicht={ansicht} text={text} laeuft={laeuft} hinweis={hinweis} nurLesen={nurLesen}
    onText={setText} onSenden={onSenden} onZurueck={onZurueck} />;
}

export default function MaTeamUnterSchirm({ art, id, me = null, baustelle = null, nurLesen = false, onZurueck, server = undefined, jetzt = null }) {
  if (art === "gruppe") return <GruppeSchirm id={id} nurLesen={nurLesen} server={server} jetzt={jetzt} onZurueck={onZurueck} />;
  if (art === "sakra") return <SakraSchirm me={me} nurLesen={nurLesen} baustelle={baustelle} jetzt={jetzt} onZurueck={onZurueck} />;
  return null;
}
