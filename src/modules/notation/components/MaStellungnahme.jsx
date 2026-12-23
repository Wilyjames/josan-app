// ============================================================
//  MaStellungnahme — L'ÉCRAN DU TÉLÉPHONE : il répond lui-même.
//  05.09.2026 (ÉCART ABBILDUNG), n°32 / n°205 / S65.
//
//  CE QUI MANQUAIT, ET CE QUE CELA COÛTAIT. La maison réclamait sa version
//  des faits (`bitteUmStellungnahme`, cloche « Stellungnahme erbeten ») et
//  n'avait, pour la recevoir, qu'un seul écran : `StellungnahmeBereich`,
//  celui de la DISPOSITION. L'homme dictait donc sa défense à celui-là même
//  qui allait le noter — quand il la dictait ; le reste du temps, elle
//  repartait en Antrag libre, détachée du dossier. La case du tableau S65
//  « Stellungnahme : statut offen → erledigt, réponse en pl » se lit
//  « côté Mitarbeiter » : elle n'était pas mesurable, elle était ABSENTE.
//
//  CE QUE CET ÉCRAN NE CHARGE PAS, ET C'EST SA RAISON D'ÊTRE. Il n'emprunte
//  PAS `useNotation()` — qui rapporte les points de note de la maison
//  entière, les Schuldfragen et le barème. Le Wortlaut n°32 les lui interdit,
//  et « l'écran n'en affichera qu'une part » n'est pas une réponse : ce qui
//  arrive dans le navigateur d'un homme est ce qu'il possède. Il passe par
//  `useMeineStellungnahmen`, une lecture ÉTROITE (repository l.665) qui ne
//  rend que l'affaire où IL est nommé — sans les autres noms, sans la
//  Schuldfrage, sans un seul delta.
//
//  IL NE VOIT PAS SA NOTE, ET IL NE LA VERRA PAS ICI. Ce qu'il apprend est
//  ce que le n°32 lui accorde : qu'une affaire le concerne, son objet, son
//  chantier, sa date — et qu'on attend sa version.
//
//  SA LANGUE EST GARDÉE TELLE QUELLE. On ne traduit pas la déposition de
//  quelqu'un : le texte part avec la langue active, la Disposition la lit
//  écrite à côté du texte (`SchuldZeile`), et personne ne réécrit ses mots.
// ============================================================
import { useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
// `LANG` est une liaison VIVE du module i18n (réassignée par `setActiveLang`,
// n°348) : la lire au moment de l'envoi donne la langue dans laquelle il vient
// d'écrire, pas celle du chargement de l'écran.
import { tt, LANG } from "../../../i18n.js";
import { dateLabel } from "../../../lib/dates.js";
import { clean } from "../../../lib/format.js";
import { useMeineStellungnahmen } from "../hooks.js";

const tagLbl = (iso) => (iso ? dateLabel(new Date(iso)) : "—");

function Karte({ s, onAntwort, nurLesen }) {
  const [text, setText] = useState(""); const bewertet = !s.beantwortet && s.bewertet === true; const zu = !s.beantwortet && !bewertet && s.status === "erledigt";   /* AUDIT2-1113 A2-gestes-13 : `bewertet` n'arrive que sous l'interrupteur notation:bewertet_schliesst */   // mod-notation 1111 ⑧ : affaire close sans réponse — la carte ne réclame plus, le champ reste
  return (
    <div className={"kf-item " + (s.beantwortet ? "gruen" : (zu || bewertet) ? "grau" : "orange")}>
      <div className="kf-item-h">
        <b className="kf-item-t">{s.betreff}</b>
        <span className="grow" />
        <span className={"kf-chip " + (s.beantwortet ? "gruen" : (zu || bewertet) ? "grau" : "orange")}>
          {s.beantwortet ? "💬 " + tt("beantwortet") : bewertet ? "✓ " + tt("bewertet") : zu ? "✓ " + tt("erledigt") : "💬 " + tt("Antwort steht aus")}</span>
      </div>
      <div className="kf-item-z">
        {s.baustelle && <span className="kf-chip grau">{s.baustelle}</span>}
        <span className="fns">{tagLbl(s.angefragtAm)}</span>
      </div>
      {/* SA réponse, telle qu'il l'a écrite — jamais retraduite. */}
      {s.antwort && <div className="kf-item-g">
        <span className="fns">💬 {tagLbl(s.antwort.beantwortetAm)}
          {s.antwort.sprache ? " · " + String(s.antwort.sprache).toUpperCase() : ""}</span>
        <div>{s.antwort.text}</div>
      </div>}
      {!s.beantwortet && !bewertet && <div className="kf-item-g no-print">
        <textarea className="inp ta" rows={3} value={text}
          aria-label={tt("Antwort")} placeholder={tt("Antwort")}
          disabled={nurLesen}
          onChange={(e) => setText(e.target.value)} />
        <div className="kf-lt-akt">
          {/* Le bouton reste inactif tant que rien n'est écrit : une réponse
              vide clôrait la demande sans rien apporter au dossier — la même
              garde que la porte (`stellungnahmeAntwortFehler`), l'écran n'en
              étant que la politesse. */}
          {/* BUGS-947 · S179-1 — LE CHAMP SE VIDAIT AVANT DE SAVOIR.
              `onAntwort` n'était pas attendu : l'enregistrement pouvait
              échouer (réseau, porte qui refuse) et le texte tapé par l'homme
              était DÉJÀ parti, pendant qu'un toast rouge lui annonçait
              l'échec. On attend la réponse, et on ne vide que sur un vrai
              succès — l'homme retrouve ses mots et peut réessayer. */}
          <button className="btn-ghost sm" disabled={nurLesen || !clean(text)}
            title={clean(text) ? "" : tt("Antworttext ist Pflicht")}
            onClick={async () => { if (await onAntwort(s.id, text)) setText(""); }}>
            ✓ {tt("Antwort speichern")}</button>
        </div>
      </div>}
    </div>
  );
}

export default function MaStellungnahme({ me, toast, nurLesen = false }) {
  const st = useMeineStellungnahmen(me && me.id);
  // Rien à dire ⇒ rien à l'écran. Un panneau vide sur le téléphone d'un homme
  // qui n'a aucune affaire lui apprendrait seulement que la maison en tient.
  if (st.laedt || !st.liste.length) return null;
  // S179-1 : la carte attend le verdict. `true` = écrit, le champ peut se
  // vider ; `false` = rien n'est parti, le texte reste.
  const antworten = async (id, text) => {
    try {
      await st.antworten({ id, mitarbeiterId: me.id, text, sprache: LANG,
        wer: me.id });
      toast && toast("✓ " + tt("Stellungnahme beantwortet"));
      return true;
    } catch (e) { toast && toast(tt(e.message), "err"); return false; }
  };
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("✍")}</span>
        <span className="sec-t">{st.offen.length ? tt("Stellungnahme erbeten") + " (" + st.offen.length + ")" : tt("Deine Stellungnahme")}</span></div>
      <div className="sec-b">
        <div className="kf-liste">
          {st.liste.map((s) => (
            <Karte key={s.id} s={s} nurLesen={nurLesen} onAntwort={antworten} />
          ))}
        </div>
      </div>
    </section>
  );
}
