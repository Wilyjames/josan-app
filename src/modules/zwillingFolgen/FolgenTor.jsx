// ============================================================
//  24.12.2026 · T2 — DIE FOLGEN VOR JEDER GESTE · LA PORTE POUR UN ÉCRAN : une ligne d'import et un élément à côté du bouton du geste.
//  Clé zwilling:folgen_vor_geste_1224 éteinte : null, rien n'est chargé (ni la pièce, ni le moteur). Allumée : la pièce, chargée à la demande.
//    <FolgenTor geste="fahrzeug_aus" daten={{ fahrzeugId, kennzeichen }} />
//    <FolgenTor geste="material_ausgabe" daten={{ artikelId, menge, baustelle, datum }} />
//  `frage` : le geste part dès le choix (une liste, pas de bouton « Speichern ») : la ligne attend derrière une question discrète,
//  rien n'est calculé avant le clic.
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { faul } from "../../components/FaulerBildschirm.jsx";
import "./reihen1224.css";
import { tt } from "../../i18n.js";
import { folgenVorGesteAn, loestAllesAn } from "./schalter.js"; import { berlinTag } from "../../lib/dates.js";
import { zweiOrteKommend } from "../../lib/planung/zweiOrte1224.js";
import { ausPlanAenderung, kopierteZellen } from "./ereignis.js"; import { beiGetan, getanArt } from "./getan.js";

const FolgenVorGeste = faul(() => import("./FolgenVorGeste.jsx"), { warte: (p) => p.mehr || null });
const FolgenMaterial = faul(() => import("./FolgenMaterial.jsx"), { still: true });
const FolgenKopie = faul(() => import("./FolgenKopie.jsx"), { still: true });
const FolgenHaus = faul(() => import("./FolgenHaus.jsx"), { still: true });   // A4 25.12 : Fuhrpark, Kraftstoff, Material (folge.js)
export default function FolgenTor(props) {
  if (!folgenVorGesteAn()) return null;
  return props.frage ? <Gefragt {...props} /> : <Offen {...props} />;
}
function Gefragt({ frage, ...rest }) {
  const [auf, setAuf] = useState(false);
  if (!auf) return <button type="button" className="btn-ghost no-print" data-geste="folgen-fragen" data-anker="zwilling.folgen.frage" onClick={() => setAuf(true)}>{tt(frage)}</button>;
  return <Offen {...rest} />;
}
function Offen(props) {
  if (props.geste === "material_ausgabe") return <FolgenMaterial {...props} />;   // pas un événement : l'état du stock suffit (material.js)
  if (props.geste === "haus") return props.folge ? <FolgenHaus {...props} /> : null;
  return <FolgenVorGeste {...props} />;
}

/** « Zu tun » (Planungsassistent) : la solution d'une personne inscrite sur deux Baustellen à la même heure (wochenplan:zwei_orte_1224). Une des deux clés éteinte, ou aucun cas : rien, rien de chargé. */
const ZweiOrte = faul(() => import("./FolgenKopie.jsx").then((m) => ({ default: m.FolgenZweiOrte })), { still: true });
export const FolgenZweiOrte = (p) => (folgenVorGesteAn() && zweiOrteKommend(p).length ? <ZweiOrte {...p} /> : null);

/** « Schichttausch genehmigen » (Anträge) : `mehr`, l'aperçu d'hier, reste là tant que rien n'est lu. */
const FolgenTausch = faul(() => import("./FolgenKopie.jsx").then((m) => ({ default: m.FolgenTausch })), { warte: (p) => p.mehr || null });
export const FolgenTauschTor = ({ antrag, mehr = null }) => <FolgenTausch antrag={antrag} mehr={mehr} />;
/** Au-dessus des Tauschanträge : ce que « … einsetzen » a fait, avec « Rückgängig ». Rien de fait : rien de chargé. */
const TauschGetan = faul(() => import("./FolgenKopie.jsx").then((m) => ({ default: m.TauschGetan })), { still: true });
export function TauschGetanTor() {
  const [, neu] = useState(0); useEffect(() => beiGetan(() => neu((n) => n + 1)), []);
  const liste = getanArt("tausch"); return liste.length ? <TauschGetan liste={liste} /> : null;
}

/**
 * Dans le bandeau « Wirkung dieser Änderung » du Wochenplan (einsatzsteuerung/planWirkung) : le geste vient d'être fait, le bandeau porte déjà
 * « Rückgängig ». Si le changement a une suite pour le moteur (une Schicht s'ouvre, un lit, un trajet, un remplaçant), sa phrase s'y ajoute,
 * dans la même boîte. Pas de suite, geste que le moteur ne rejoue pas, clé éteinte : rien, le bandeau d'hier.
 */
export function FolgenImBand({ stand }) {
  if (!folgenVorGesteAn()) return null;
  return <ImBand stand={stand} />;
}
function ImBand({ stand }) {
  const kopie = useMemo(() => kopierteZellen(stand), [stand]), g = useMemo(() => (kopie.length ? null : ausPlanAenderung(stand)), [stand, kopie]);
  if (kopie.length) return <FolgenKopie stand={stand} zellen={kopie} />;
  return g ? <Offen still geste={g.geste} daten={g.daten} /> : null;
}

/** « Einsatz freigeben » (Abwesenheiten) : qui prend les Schichten que la décision vide, et le bouton. Les deux clés allumées, demande ouverte ou freigegeben, pas encore passée ; sinon rien, rien de chargé. */
const FolgenFreigabe = faul(() => import("./FolgenFreigabe.jsx"), { still: true });
const freigabeBetrifft = (f, heute) => !!f && !!f.maId && (f.status === "offen" || f.status === "freigegeben") && String(f.bis || f.von || "").slice(0, 10) >= heute;
export const FolgenFreigabeTor = (p) => (folgenVorGesteAn() && loestAllesAn() && freigabeBetrifft(p.f, berlinTag(new Date())) ? <FolgenFreigabe {...p} /> : null);

/** Personalakte und Schulungen : was ein Nachweis, eine Funktion, ein Dokumenttyp oder eine Schulung im Plan auslöst (buero.js). In einer Rückfrage unter `details`, sonst neben dem Knopf. */
const FolgenBuero = faul(() => import("./FolgenBuero.jsx"), { still: true });
export const FolgenBueroTor = (p) => (folgenVorGesteAn() ? <FolgenBuero {...p} /> : null);
/** Lohn : was die Geste mit der Auszahlung, dem Monat oder der DATEV-Datei macht (lohn.js). */
const FolgenLohn = faul(() => import("./FolgenLohn.jsx"), { still: true });
export const FolgenLohnTor = (p) => (folgenVorGesteAn() ? <FolgenLohn {...p} /> : null);
