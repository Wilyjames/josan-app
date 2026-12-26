// ============================================================
//  Z1 · F5b (13.12.2026) — QUALITÄT & KOORDINATION à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu,
//  rien calculé, RIEN LU). Règles : qmZwilling.js. Chaque panneau lit ce que son écran a déjà lu ; seul le panneau du
//  QM-Cockpit lit le registre des écarts lui-même (la même requête NK_QK que le registre), et seulement allumé.
// ============================================================
import { useMemo, useState, useSyncExternalStore } from "react"; import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js"; import { darfKontrolle, kontrolleOeffnen } from "../../audit/kontrollSchicht1225.js";
import { useQuery } from "@tanstack/react-query";
import { NK_QK } from "../../../lib/audit/nichtkonformitaeten.js"; import { nkListeGelesen } from "../../../lib/audit/nkGelesen1226.js";
import { entscheidungenFuer, entscheidungAbgleich } from "../../../lib/entscheidungen.js";
import { modulVerhaltenAn } from "./schalter.js"; import { zustandAbonnieren, zustandVersionMenue } from "../../zwillingZustand/zustand.js";
import { wirksamkeitBefund, mappeUrsacheBefund, kontrollRisikoBefund, koordAufgabenBefund, aufgabenReiheBefund } from "./qmZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

/** La file vient de l'état commun : le panneau se recompte quand il arrive, comme la pastille du menu (24.12.). */
const useStand = () => useSyncExternalStore(zustandAbonnieren, zustandVersionMenue, zustandVersionMenue);
/** Le bouton « Kontrolle vorbereiten » de chaque ligne, ou null sans le droit (Z3, 25.12.). Ce qui n'a pas pu s'ouvrir se dit à côté du bouton. */
function useKontrolle(profil, da = true) {
  const [sagt, setSagt] = useState(null), darf = da && darfKontrolle(profil);
  return useMemo(() => (darf ? { sagt, los: (name) => { setSagt(null); kontrolleOeffnen(name).then((text) => { if (text) setSagt({ name, text }); }); } } : null), [darf, sagt]);
}
const ein = (an) => (an === undefined ? modulVerhaltenAn() : !!an);

/** abweichungen (NkRegister) : `nks` = la liste visible de l'écran, null tant qu'elle n'est pas lue. */
export function NkWirksamkeitPanel({ nks, an = undefined, massnahme = null }) {
  const da = ein(an), offene = da && zwillingEinsAn();
  const daten = useMemo(() => (da ? { nks: Array.isArray(nks) ? nks : null, offene, massnahme } : null), [da, nks, offene, massnahme]);
  if (!daten) return null;
  return <ZwillingBefund an rechne={wirksamkeitBefund} daten={daten} ueber={offene ? "Zwilling · Maßnahmen und Wirksamkeit" : "Zwilling · Wirksamkeit"} anker="zwilling.nk-wirksamkeit" />;
}

/** auditmappe : les chaînes de la Mappe et le registre que ses sources ont lu (`quellen.nks`). */
export function MappeUrsachePanel({ ketten, nks, an = undefined }) {
  const da = ein(an);
  const daten = useMemo(() => (da ? { ketten: Array.isArray(ketten) ? ketten : [], nks: Array.isArray(nks) ? nks : null } : null), [da, ketten, nks]);
  if (!daten) return null;
  return <ZwillingBefund an rechne={mappeUrsacheBefund} daten={daten} ueber="Zwilling · Ursache in der Kette" anker="zwilling.mappe-ursache" />;
}

function faelleAus(profil, welt) {
  if (!welt || typeof welt !== "object") return null;
  try { return entscheidungenFuer(profil, welt); } catch { return null; }
}

function QmRisikoInnen({ welt, profil, oeffnen }) {
  const q = useQuery({ queryKey: NK_QK, queryFn: () => nkListeGelesen() });
  const nks = q.data !== undefined && !q.isError && Array.isArray(q.data) ? q.data : null;
  const kontrolle = useKontrolle(profil), stand = useStand(), daten = useMemo(() => { void stand; return { faelle: faelleAus(profil, welt), nks, oeffnen, kontrolle }; }, [profil, welt, nks, oeffnen, stand, kontrolle]);
  return <ZwillingBefund an rechne={kontrollRisikoBefund} daten={daten} ueber="Zwilling · Kontrollen nach Risiko" anker="zwilling.qm-risiko" />;
}
/** qmcockpit (QmUebersicht, écran sans requête : la lecture n'existe que dans le composant interne, allumé). */
export function QmRisikoPanel({ welt = null, profil = "qm", oeffnen = null, an = undefined }) {
  if (!ein(an)) return null;
  return <QmRisikoInnen welt={welt} profil={profil} oeffnen={oeffnen} />;
}

/** koord · todosall · ueberwachung (TeamleiterBereich) : la Koordination lue (`ko`), le monde de l'écran, le registre lu. */
export function KoordZwillingPanel({ view, ko, welt = null, profil = "teamleiter", nks = undefined, goto = null, istErreichbar = null, an = undefined }) {
  const da = ein(an) && ["koord", "todosall", "ueberwachung"].includes(view || "koord");
  const kontrolle = useKontrolle(profil, da && view === "ueberwachung"), stand = useStand(), daten = useMemo(() => {
    void stand; if (!da) return null;
    const faelle = faelleAus(profil, welt);
    const todos = ko && ko.gelesen !== false && Array.isArray(ko.todos) ? ko.todos : null;
    if (view === "todosall") return { faelle, todos };
    if (view === "ueberwachung") {
      const darf = typeof goto === "function" && typeof istErreichbar === "function" && istErreichbar("abweichungen");
      return { faelle, nks: Array.isArray(nks) ? nks : null, oeffnen: darf ? () => goto("abweichungen") : null, kontrolle };
    }
    let abgleich;
    try { abgleich = todos && welt ? entscheidungAbgleich(todos.map((t) => t && t.refId).filter(Boolean), welt) : null; } catch { abgleich = null; }
    return { faelle, todos, abgleich };
  }, [da, view, ko, welt, profil, nks, goto, istErreichbar, stand, kontrolle]);
  if (!daten) return null;
  if (view === "todosall") return <ZwillingBefund an rechne={aufgabenReiheBefund} daten={daten} ueber="Zwilling · Aufgaben nach Wirkung" anker="zwilling.aufgaben-reihe" />;
  if (view === "ueberwachung") return <ZwillingBefund an rechne={kontrollRisikoBefund} daten={daten} ueber="Zwilling · Kontrollen nach Risiko" anker="zwilling.ueberwachung-risiko" />;
  return <ZwillingBefund an rechne={koordAufgabenBefund} daten={daten} ueber="Zwilling · Aufgaben aus Abweichungen" anker="zwilling.koord-aufgaben" />;
}
