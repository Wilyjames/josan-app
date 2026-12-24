// Z4-ABLAEUFE : l'écran « Abläufe » dans « Tagesberichte · Team » (onglet de la Leitung, mêmes droits qu'hier). Qui est là : comme « Meine Ablauf-Schritte ».
//  AblaufEinzelnHost : le même détail pour les autres écrans du Zwilling (« Mein digitaler Zwilling ») : étapes, blocage, « Erledigt melden » si l'étape est à cette personne.
import { useEffect, useMemo, useRef, useState } from "react";
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { kontoAktuell } from "../../../lib/storage.js";
import { ablaufSichtAn, sitzungsIch } from "../../tagesbericht/ablaufSicht.js";
import { handRecht } from "./handRecht.js";
import Ablaeufe from "./Ablaeufe.jsx";
import { altWegAn } from "../../../lib/altWeg1217.js";
const AblaufVerwaltung = faul(() => import("../../tagesbericht/components/AblaufVerwaltung.jsx"));
const NeuStart = faul(() => import("./NeuStart.jsx"));
const sicher = (f) => { try { return f(); } catch { return null; } };
const useIch = () => useState(() => { const a = sicher(verlaufAkteur), kontoId = sicher(kontoAktuell) || ""; return sicher(() => (ablaufSichtAn() ? sitzungsIch(kontoId, a) : null)) || { kontoId, name: (a && a.name) || "", drole: (a && a.drole) || "" }; })[0];

const useHand = (ich) => useMemo(() => sicher(() => handRecht(ich.drole)), [ich.drole]);

/** Le formulaire d'aujourd'hui, ouvert vide ; propositions, Cockpit et réglages restent sous « Vorschläge ». */
const LEER = { form: { id: "", name: "", version: null, archiviert: false, schritte: [{ funktion_id: "", titel: "", frist_werktage: 2 }], neu: true } };
function EigenerAblauf({ heute, onGeste = null }) {
  const el = useRef(null);
  useEffect(() => { let n = 0; const t = setInterval(() => { const f = el.current && el.current.querySelector('[data-anker="tagesbericht.ablauf.form"] input'); if (f || (n += 1) > 40) clearInterval(t); if (f) f.focus(); }, 50); return () => clearInterval(t); }, []);
  return <div ref={el} className="abn-neu"><AblaufVerwaltung heute={heute} start={LEER} cockpit={false} netz={false} leitstand={false} qe={false} onGeste={onGeste} /></div>;
}
/** JUMEAU-2 24.12 : d'abord ce qui peut partir (catalogue et modèles à soi) ; le formulaire d'un modèle neuf est à un clic. Clé hotfix:alt_weg_1217 AUS : le formulaire seul, comme avant. */
function NeuerAblauf({ heute, ich, onGeste, onGestartet }) {
  const [eigen, setEigen] = useState(() => !altWegAn());
  return eigen ? <EigenerAblauf heute={heute} onGeste={onGeste} /> : <NeuStart ich={ich} onGestartet={onGestartet} onEigen={() => setEigen(true)} />;
}
export default function AblaeufeHost({ heute = null, weiteres = null, onVertretung = null }) {
  const ich = useIch(), hand = useHand(ich);
  return <Ablaeufe heute={heute} hand={hand} profil={ich.drole || null} ich={ich} darf weiteres={weiteres} onVertretung={onVertretung} neuer={(nachlesen, onGestartet) => <NeuerAblauf heute={heute} ich={ich} onGeste={nachlesen} onGestartet={onGestartet} />} />;
}
/** @param id l'id du dossier (kette.id, « funktion_folge:… » ou une chaîne) ; aucun droit de plus : ni « Weitergeben » de la Leitung, ni « Abbrechen ». */
export function AblaufEinzelnHost({ id, heute = null, onSchliessen = null, nachGeste = null }) {
  const ich = useIch(), hand = useHand(ich);
  return <Ablaeufe key={id} hand={hand} einzeln={id} heute={heute} profil={ich.drole || null} ich={ich} onSchliessen={onSchliessen} nachGeste={nachGeste} />;
}
