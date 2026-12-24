// ZWILLING NEU · Z1 — le branchement de la page du Mitarbeiter : la chaîne déjà bâtie par MeinStand, la liste de Heute, ses Schichten. Aucune lecture de plus.
import { useEffect, useMemo, useState } from "react";
import { naechsteSchichtenVon } from "../../../lib/homonymRestMaId.js";
import { isoDay } from "../../../lib/dates.js";
import { maLaedt } from "../../../lib/hotfixChiffresZwilling1215.js";
import { useBeiDirStand } from "../../zwillingMa/beiDir1222.js";
import { nachRueck } from "../../zwillingMa/EinStand1222.jsx";
import { geheZu } from "../../zwillingMa/geheZu.js";
import { NETZ_NICHT_LESBAR } from "../../zwillingMa/quellen.js";
import { maKetteOhneLohnwort } from "../../zwillingMa/maWortfilter.js";
import { tagWort } from "../kern/zeit.js";
import MaSeite from "./MaSeite.jsx"; import { useFreiUngewiss } from "../../ma-design/nichtGeladenStand.js";

/** Ses Schichten à venir, en mots ; plan pas lu : null. */
// eslint-disable-next-line react-refresh/only-export-components
export function schichtenVon(daten, name, meId, jetzt = new Date()) {
  if (!daten || !Array.isArray(daten.weeks)) return null;
  try { return naechsteSchichtenVon(daten, name, meId, jetzt).slice(0, 3).map((s) => ({ id: `${s.weekTag}|${s.block}|${s.tag}|${s.id}`, wann: [tagWort(isoDay(s.start)), s.uhrzeit].filter(Boolean).join(", "), wo: s.baustelle || "", offen: !!s.unbestaetigt })); } catch { return null; }
}
/** Ce que la page attend Heute avant de le dire. */
const WARTE_MS = 20000;
export default function MaSeiteTor({ kette, daten, meId, name, onZu = null, jetzt = null, weiteres = null }) {
  const { stand, person, aktiv } = useBeiDirStand(), r = stand && person === meId ? stand : null, sicht = useMemo(() => maKetteOhneLohnwort(kette, { an: true, sicht: "ma" }), [kette]);
  const gelesene = useMemo(() => schichtenVon(daten, name, meId, jetzt || new Date()), [daten, name, meId, jetzt]), ungewiss = useFreiUngewiss(daten && daten.weeks), schichten = ungewiss && gelesene && !gelesene.length ? null : gelesene;   // MA-1 24.12 : plan pas lu → jamais « keine Schicht geplant »
  const heute = () => { if (onZu) onZu(); geheZu({ tab: "heute" }); };
  const tun = (z) => { if (!aktiv || !z.tuer) { heute(); return; } if (onZu) onZu(); nachRueck(z.tuer); };   // la feuille rend d'abord son entrée d'historique (EinStand1222.jsx)
  const bereit = !!(r && r.bereit), [zuLange, setZuLange] = useState(false);
  useEffect(() => { if (bereit) return undefined; const t = setTimeout(() => setZuLange(true), WARTE_MS); return () => { clearTimeout(t); setZuLange(false); }; }, [bereit]);
  const laedt = maLaedt(kette) > 0, luecke = kette.bereiche.some((b) => !b.lesbar && b.grund !== NETZ_NICHT_LESBAR);   // les Abläufe ne se lisent jamais avec un compte MA : un refus voulu, pas une lecture manquée
  return <MaSeite stand={r} zuLange={zuLange && !bereit} bereiche={sicht.bereiche} laedt={laedt} luecke={luecke} schichten={schichten} onTun={tun} onHeute={heute} weiteres={weiteres} />;
}
