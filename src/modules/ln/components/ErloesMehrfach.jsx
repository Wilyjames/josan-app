// ============================================================
//  HOTFIX 13.11.2026 (propriétaire) · ERLÖS JE SCHICHT, PLUSIEURS FACTURES.
//
//  Sous l'interrupteur `rechnung.register_v5` (EIN), à la place du sélecteur
//  unique « Rechnung (Schicht) » d'ErloesSchirm :
//    · chaque Schicht porte une LISTE de numéros (puces, chacune retirable
//      avec une Begründung) ;
//    · on TAPE ou choisit le numéro : l'app affiche toute la ligne du
//      Rechnungsausgang (Datum, Objekt, Leistungszeitraum, Netto, Brutto,
//      Eingegangen, Offen, Kunde, Baustelle, Bestellnummer, Fälligkeit,
//      Status) avant de poser ;
//    · les numéros dont l'Objekt porte l'A-Nr. de la Schicht sont proposés ;
//    · une facture peut se poser sur TOUTES les Schichten d'une Baustelle.
//  Le Geldeingang par Baustelle reste celui d'ErloesSchirm (`buildGeld`) :
//  chaque facture y compte une fois.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { clean, euroOderStrich } from "../../../lib/format.js";
import { DAYS_S, isoTageLesbar } from "../../../lib/dates.js";
import { rechnungBetragText } from "../rechnung.js";
import { isRegStorno } from "../../../lib/geld.js";
import { schichtNummern } from "../erloesSchicht.js";
import { rechnungZuNr, rechnungFelder, vorschlaegeFuerSchicht } from "../registerV5.js";
// n°6 (nav37b …yxn4, M4 …im6w) : à 390 px, la règle commune « liste de cartes bornée à 62vh » (refonte/basis.js l.103)
// coupait les cartes par jour dans une boîte à défilement interne. Ce bloc montre la liste ENTIÈRE (style en ligne, aucun CSS global).
/** Jusqu'à quatre lignes, le tableau garde sa hauteur ; au-delà, au téléphone, il défile dans sa boîte (ordre du Chef, 24.12. ; au bureau il est entier, .ganz-buero ; styles/listenBox1224.js). */
const GANZ = { maxHeight: "none", overflow: "visible" };

const eur = euroOderStrich;

/** La fiche d'un numéro : toute la ligne du Rechnungsausgang. */
export function RechnungFiche({ row }) {
  if (!row) return null;
  return <div className="hint" data-anker={"rechnung-fiche-" + clean(row.nr)}>
    <b>{`Nr. ${clean(row.nr)}`}</b>{" · "}
    {rechnungFelder(row, eur).filter(([, w]) => w).map(([k, w]) => `${tt(k)}: ${w}`).join(" · ")}
  </div>;
}

/** Le champ « Nummer » : saisie libre + liste du registre ; la fiche
 *  s'affiche dès que le numéro existe. */
function NummerFeld({ id, rechnreg, ausgang = [], busy, vorschlaege = [], onSetzen, label }) {
  const [wert, setWert] = useState("");
  const row = rechnungZuNr(rechnreg, wert);
  const listId = "erloes-nr-" + id;
  const setzen = async (nr) => { if (await onSetzen(nr)) setWert(""); };
  return <div>
    <input className="inp" list={listId} value={wert} disabled={busy} placeholder={tt("Rechnungsnummer")}
      aria-label={label} onChange={(ev) => setWert(ev.target.value)} />
    <datalist id={listId}>
      {ausgang.map((r) => <option key={r.nr} value={clean(r.nr)}>{`${rechnungBetragText(r)}${r.baustelle ? " · " + r.baustelle : ""}`}</option>)}
    </datalist>
    <button type="button" className="btn" disabled={busy || !clean(wert)} onClick={() => setzen(wert)}>{tt("Zuordnen")}</button>
    {clean(wert) && !row && <div className="hint">{tt("Diese Nummer steht nicht im Rechnungsausgang.")}</div>}
    {row && <RechnungFiche row={row} />}
    {vorschlaege.length > 0 && <div className="hint">{tt("Vorschläge (gleiche A-Nr.)")}{": "}
      {vorschlaege.slice(0, 6).map((r) => <button key={r.nr} type="button" className="btn" disabled={busy}
        title={rechnungFelder(r, eur).filter(([, w]) => w).map(([k, w]) => `${k}: ${w}`).join("\n")}
        onClick={() => setzen(clean(r.nr))}>{`Nr. ${r.nr} · ${rechnungBetragText(r)}`}</button>)}
    </div>}
  </div>;
}

export default function ErloesMehrfach({ schichten = [], zuordnung = {}, rechnreg = null, ausgang = [], darf = false, busy = false, onZuordnen = async () => false, onEntfernen = () => {} }) {
  const [offen, setOffen] = useState("");
  const baustellen = useMemo(() => {
    const m = new Map();
    schichten.forEach((s) => { const n = s.baustelle || "—"; if (!m.has(n)) m.set(n, []); m.get(n).push(s); });
    return [...m.entries()];
  }, [schichten]);
  const chip = (s, nr) => {
    const row = rechnungZuNr(rechnreg, nr);
    const storno = row && isRegStorno(row.status);
    return <span key={nr} className="chip" data-anker={"erloes-nr-" + s.key + "-" + nr}
      title={row ? rechnungFelder(row, eur).filter(([, w]) => w).map(([k, w]) => `${k}: ${w}`).join("\n") : tt("nicht im Rechnungsausgang")}>
      {`Nr. ${nr}${row ? " · " + rechnungBetragText(row) : ""}${storno ? " · " + tt("storniert") : ""}`}
      {darf && <button type="button" className="btn" disabled={busy} aria-label={tt("Entfernen")} onClick={() => onEntfernen(s, nr)}>×</button>}
    </span>;
  };
  return <div data-anker="erloes-mehrfach">
    {schichten.length > 4 && <div className="fns" data-anker="erloes-mehrfach.anzahl"><b>{schichten.length}</b> {tt("Schichten")}</div>}
    <div className="table-scroll ts-karten ganz-buero" style={schichten.length > 4 ? undefined : GANZ}><table className="tbl tbl-karten">
      <thead><tr>
        <th>{tt("Tag")}</th><th>{tt("Baustelle")}</th><th>{tt("A-Nr.")}</th>
        <th>{tt("Rechnung (Kasten)")}</th><th>{tt("Rechnungen (Schicht)")}</th>
      </tr></thead>
      <tbody>
        {schichten.map((s) => {
          const nrs = schichtNummern(zuordnung[s.key]);
          return <tr key={s.key} data-anker={"erloes-schicht-" + s.key}>
            <td data-lbl={tt("Tag")}>{`${DAYS_S[s.d] || ""} ${isoTageLesbar(String(s.datum || ""))}`}</td>
            <td data-lbl={tt("Baustelle")}>{s.baustelle || "—"}</td>
            <td data-lbl={tt("A-Nr.")}>{s.anr || "—"}</td>
            <td data-lbl={tt("Rechnung (Kasten)")}>{s.kastenNr || "—"}</td>
            <td data-lbl={tt("Rechnungen (Schicht)")}>
              {nrs.length ? nrs.map((nr) => chip(s, nr)) : <span>—</span>}
              {darf && (offen === s.key
                ? <NummerFeld id={s.key} rechnreg={rechnreg} ausgang={ausgang} busy={busy} label={tt("Rechnungsnummer")}
                    vorschlaege={vorschlaegeFuerSchicht(rechnreg, s.anr, nrs)}
                    onSetzen={(nr) => onZuordnen([s.key], nr, s.baustelle)} />
                : <button type="button" className="btn" disabled={busy} onClick={() => setOffen(s.key)}>{tt("Rechnung zuordnen …")}</button>)}
            </td>
          </tr>;
        })}
      </tbody>
    </table></div>
    {darf && baustellen.length > 0 && <div className="table-scroll ts-karten ganz-buero" style={baustellen.length > 4 ? undefined : GANZ}><table className="tbl tbl-karten" data-anker="erloes-baustelle-zuordnen">
      <thead><tr><th>{tt("Baustelle")}</th><th>{tt("Rechnung für alle Schichten der Baustelle")}</th></tr></thead>
      <tbody>
        {baustellen.map(([name, ss]) => <tr key={name}>
          <td data-lbl={tt("Baustelle")}>{`${name} (${ss.length})`}</td>
          <td data-lbl={tt("Rechnung für alle Schichten der Baustelle")}>{offen === "bst:" + name
            ? <NummerFeld id={"bst-" + name} rechnreg={rechnreg} ausgang={ausgang} busy={busy} label={tt("Rechnungsnummer")}
                vorschlaege={vorschlaegeFuerSchicht(rechnreg, ss.map((s) => s.anr).filter(Boolean).join(","), [])}
                onSetzen={(nr) => onZuordnen(ss.map((s) => s.key), nr, name)} />
            : <button type="button" className="btn" disabled={busy} onClick={() => setOffen("bst:" + name)}>{tt("Rechnung zuordnen …")}</button>}</td>
        </tr>)}
      </tbody>
    </table></div>}
  </div>;
}
