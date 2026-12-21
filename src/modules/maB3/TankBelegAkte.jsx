// 09.11 · APRÈS-A (audit de parité, point 3) — le Beleg envoyé, rouvrable, et l'historique « Prüfung wieder geöffnet ».
// L'ancien écran (kraftstoff/components/MeineAnfragen.jsx, Bloc 16 et 17.09.2026) : chaque fichier du Beleg s'ouvre d'un clic
// (useDateiAnsicht → DateiVorschau, un refus du magasin se DIT), et sous le Beleg, chaque réouverture du contrôle avec son
// montant, son motif et son auteur. Le détail palette (TankBlattDetail) n'en montrait rien. Mêmes données (a.beleg), même lecteur.
import { useDateiAnsicht } from "../../components/dateiAnsicht.js";
import DateiVorschau from "../../components/DateiVorschau.jsx";
import { euro, tsLabel } from "../../lib/format.js";
import { belegDifferenz, belegBasis } from "../kraftstoff/logic.js";
import { belegDateien } from "./belegDateien.js";
import { letzteAblehnung } from "../kraftstoff/belegAblehnen.js";   // M3 28.11 : le Beleg REFUSÉ (kraftstoff:beleg_ablehnen) — rien sans refus
import OffenOhneBeleg from "../kraftstoff/components/OffenOhneBeleg.jsx"; import { TeilbelegeMa } from "../kraftstoff/components/Teilbelege.jsx"; import { hatTeile } from "../kraftstoff/mehrereBelege.js";   // M9 (01.12) kraftstoff-mehrere-belege   // M3 28.11 : le reste sans Tankbeleg (kraftstoff:beleg_teilannahme_1128, AUS : rien)

/** « Tankbeleg abgelehnt: <Grund> » avec le commentaire du Kraftstoff-Manager, sur la case redevenue « fehlt ». */
function AblehnungBlock({ beleg: b }) {
  const l = letzteAblehnung(b);
  if (!l) return null;
  return (
    <div className="mx-sd-warn sm" role="note" data-anker="tank-beleg-abgelehnt" data-grund={l.grund}>
      <span>
        <b>{"Tankbeleg abgelehnt: " + l.grund}</b>
        {l.kommentar ? " — „" + l.kommentar + "“" : ""}
        {l.am ? " · " + tsLabel(l.am) : ""}
        {". Bitte neuen Beleg hochladen."}
      </span>
    </div>);
}

export default function TankBelegAkte({ anfrage: a, toast, onTeilHinzufuegen = null }) {
  const ansicht = useDateiAnsicht({ toast });
  const b = a && a.beleg;
  if (!b) return null;
  if (b.status === "fehlt") return <><AblehnungBlock beleg={b} /><OffenOhneBeleg anfrage={a} className="mx-sd-warn sm" /></>;   // sans refus : null, comme avant · M3 28.11 : AUS, OffenOhneBeleg = null
  const dateien = belegDateien(b);
  const diff = belegDifferenz(b.belegBetrag, belegBasis(b));
  return (
    <div className="mx-nk-sum mxb3-akte" data-anker="tank-beleg-akte" style={{ flexShrink: 0 }}>{/* M9 (02.12) css-hotfix P1 : enfant de .mx-sh-b (colonne flex qui défile) — ne s'écrase plus, défile avec la feuille */}
      <div>
        <small>{"Tankbeleg"}</small>
        <b>{b.belegBetrag != null ? euro(b.belegBetrag) : "eingereicht"}</b>
        {diff < 0 && <span>{"Differenz " + euro(diff)}</span>}
      </div>
      <OffenOhneBeleg anfrage={a} />{hatTeile(b) && <TeilbelegeMa anfrage={a} onTeilHinzufuegen={onTeilHinzufuegen} nurLesen={typeof onTeilHinzufuegen !== "function"} toast={toast} oeffnen={ansicht.oeffnen} />}{/* M9 (01.12) kraftstoff-mehrere-belege (hier : les Teilbelege, l'ouvert et le dépôt du suivant ; sans Teile : rien) */}
      {dateien.length > 0 && <div data-akte="dateien">
        {dateien.map((id, i) => (
          <button key={id} type="button" className="mx-btn line" data-a="tkDatei" disabled={ansicht.laedt === String(id)}
            onClick={() => ansicht.oeffnen(id, "Beleg " + (i + 1))}>
            {"Beleg " + (i + 1) + " ansehen"}
          </button>))}
      </div>}
      {(b.revisionen || []).map((r) => (
        <div key={r.id} data-akte="rev" data-anker="tank-beleg-revision">
          <small>{"Prüfung wieder geöffnet" + (r.ts ? " · " + tsLabel(r.ts) : "")}</small>
          <span>{(r.betragGeprueft != null ? euro(r.betragGeprueft) + " — " : "") + (r.grund || "") + (r.akteur ? " · " + r.akteur : "")}</span>
        </div>))}
      {ansicht.datei && <DateiVorschau file={ansicht.datei} name={ansicht.datei.name} onClose={ansicht.schliessen} />}
    </div>
  );
}
