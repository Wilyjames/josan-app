// Z1 · Q2 6.L4 (clé zwilling:q2_konzept_1213) — le bloc « Was den Abschluss aufhält » du Monatsabschluss : les points
// ouverts de la Prüfung déjà calculée, rangés par titulaire (profils de la matrice des droits), et la date de clôture
// que l'app connaît (la règle du mois calendaire). Classes existantes (cartes du §26 de styles/tagesbericht.js, globales) :
// aucune règle CSS ajoutée. Aucun montant, aucun nom de personne.
import { tt } from "../../../i18n.js";
import { berlinDatum } from "../../../lib/dates.js";
import { abschlussHindernisse } from "./abschlussHindernisse.js";

const offenText = (n) => `${n} ${tt("offen")}`;

/** @param {{ pruefung:object|null, monat:string, heute:string, ziel:object, goto?:Function }} p */
export default function AbschlussHindernisse({ pruefung = null, monat = "", heute = "", ziel = {}, goto = null }) {
  const h = abschlussHindernisse({ pruefung, monat, heute, ziel });
  if (!h) return null;
  const datum = h.ab ? berlinDatum(h.ab) : "";
  return (
    <section className="tb-auftrag" aria-label={tt("Was den Abschluss aufhält")} data-anker="abschluss.hindernisse" data-offen={h.offenGesamt} style={{ marginTop: "var(--sp-3)" }}>
      <header className="tb-auftrag-kopf">
        <h3>{h.offenGesamt ? tt("Was den Abschluss aufhält") : tt("Nichts hält den Abschluss auf")}</h3>
        <span>{tt("nach Zuständigen")}</span>
      </header>
      <p className="tb-auftrag-meta" data-anker="abschluss.hindernisse.datum">
        {datum
          ? <span className={h.laeuftNoch ? "tb-auftrag-zustand" : (h.offenGesamt ? "tb-auftrag-zustand tb-auftrag-zustand--ueberfaellig" : "tb-auftrag-zustand tb-auftrag-zustand--uebernommen")}>
            {h.laeuftNoch ? `${tt("Abschluss geplant ab")} ${datum}` : `${tt("Abschluss möglich seit")} ${datum}`}</span>
          : null}
        <span>{tt("Ein eigenes Zieldatum ist in der App nicht hinterlegt — es gilt der erste Tag nach dem Monatsende.")}</span>
      </p>
      {h.gruppen.length ? (
        <ul className="tb-auftrag-uebersicht" data-teil="zustaendige">
          {h.gruppen.map((g) => (
            <li key={g.drole} data-zustaendig={g.drole}>
              <strong>{tt(g.label)}</strong>
              <span className="tb-auftrag-zustand tb-auftrag-zustand--ohne-quittung">{offenText(g.offen)}</span>
              <span>{g.punkte.map((p, i) => (
                <span key={p.id} data-punkt={p.id}>{i ? " · " : ""}{ziel[p.id] && ziel[p.id].view && typeof goto === "function"
                  ? <button type="button" className="linkbtn" onClick={() => goto(ziel[p.id].view)}>{`${tt(p.label)} (${p.offen})`}</button>
                  : `${tt(p.label)} (${p.offen})`}</span>))}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {h.ohneTitular.length ? (
        <p className="tb-fehler" role="status" data-teil="ohne-zustaendige">
          {tt("Ohne zuständiges Profil in der Rechte-Matrix")}: {h.ohneTitular.map((p) => `${tt(p.label)} (${offenText(p.offen)})`).join(" · ")}
        </p>
      ) : null}
    </section>
  );
}
