// ============================================================
//  08.11.2026 · LAUF 4 · B2 — LES SOUS-ÉCRANS TEAM DU MA, montés dans le conteneur de B1-r
//  (MONTAGE-SOUS-ECRANS.md) : `art` = "gruppe" (fil + fiche Info). Sakra-Kanal et Schwarzes
//  Brett suivent dans ce même fichier. Feuilles de B1-r importées sans modification.
//  viewAs (`nurLesen`) : le geste « Gelesen & verstanden » n'écrit rien et le dit.
// ============================================================
import { useState } from "react";
import "../maTeamB1/team-tokens.css";
import "../maTeamB1/team-maquette.css";
import "../maTeamB1/team-abteilungen.css";
import "../maTeamB1/team-app-schutz.css";
import "./team-b2-tokens.css";
import TeamGruppe from "./TeamGruppe.jsx";
import { useMaGruppe } from "./useMaGruppe.js";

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

export default function MaTeamUnterSchirm({ art, id, nurLesen = false, onZurueck, server = undefined, jetzt = null }) {
  if (art === "gruppe") return <GruppeSchirm id={id} nurLesen={nurLesen} server={server} jetzt={jetzt} onZurueck={onZurueck} />;
  return null;
}
