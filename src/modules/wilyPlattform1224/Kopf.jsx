// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LA TÊTE : la barre « Wily » (Leiste.jsx) et, sur « Start », la scène de nuit (Buehne.jsx).
//  Les props sont le contrat `ctx` (ctx.js#ctxBauen) ; les nombres, les épingles, l'heure et les portes : `useKopfDaten`
//  (daten/index.js). Rien n'est compté ici. Sur les autres onglets : la barre seule, l'écran est à la conversation et aux listes.
//  L'interrupteur « Assistent KI » vit dans la barre (`AssistentFrage` ne le montre plus : ohneKi).
//  « Verlauf » et « Favoriten » n'ont pas de phrase en tête dans l'écran de Wily : elle est dite ici, à la place où les autres onglets ont la leur.
//  Des marques sur l'écran de l'hôte, retirées en partant (stil/unten.css) : `data-wpl-da` sur la coque (au bureau le rond « W » se tait) ; sur
//  l'écran, `data-wpl-auf` (la plateforme est là), `data-wpl-fragt` (Start,
//  Unterhaltung : le catalogue et le dictionnaire, posés par l'hôte dessous, se montrent), `data-wpl-schmal` (Unterhaltung : une colonne ; `data-wpl-ruhig` : 720 px, comme ses réponses), `data-wpl-eben`
//  (l'Unterhaltung et les listes : un fond uni).
//  Sur l'Unterhaltung, la dernière entrée qui s'allonge après un clic reste au-dessus du champ (karteFolgt.js).
// ============================================================
import { useKopfDaten } from "./daten/index.js";
import { useWurzelMarke } from "../gemeinsam/wurzelMarke.js";
import { GESPRAECH, START } from "./reiter.js";
import { karteFolgt } from "./karteFolgt.js";
import Leiste from "./Leiste.jsx";
import Buehne from "./Buehne.jsx";
import "./schrift/newsreader.css";
import { ruhigFuer } from "../assistent/antwortRuhig/schalter.js";
import "./stil/grund.css";
import "./stil/leiste.css";
import "./stil/buehne.css";
import "./stil/feld.css";
import "./stil/eingabe.css";
import "./stil/gespraech.css";
import "./stil/listen.css";
import "./stil/unten.css";

const SATZ = { verlauf: "Deine letzten Fragen", favoriten: "Deine gemerkten Fragen" };

export default function Kopf(ctx) {
  const { reiter, setReiter, tt, gruss, name, kontext } = ctx, { zahlen, ...buehne } = useKopfDaten(ctx);
  const da = useWurzelMarke("data-wpl-da", null, ".shell"), auf = useWurzelMarke("data-wpl-auf", null, ".content"), fragt = useWurzelMarke("data-wpl-fragt", null, ".content"), schmal = useWurzelMarke("data-wpl-schmal", null, ".content"), eben = useWurzelMarke("data-wpl-eben", null, ".content"), ruhig = useWurzelMarke("data-wpl-ruhig", null, ".content");
  return (
    <header className="wpl-kopf" ref={auf}>
      <Leiste reiter={reiter} setReiter={setReiter} tt={tt} zahlen={zahlen} drole={kontext && kontext.drole} marke={reiter === START || reiter === GESPRAECH ? fragt : undefined} />
      {reiter === START ? <Buehne tt={tt} gruss={gruss} name={name} {...buehne} /> : null}
      {SATZ[reiter] ? <h2 className="wpl-satz">{tt(SATZ[reiter])}</h2> : null}
      {reiter === GESPRAECH ? <><span hidden ref={schmal} /><span hidden ref={karteFolgt} />{ruhigFuer(kontext) ? <span hidden ref={ruhig} /> : null}</> : null}
      {reiter !== START && reiter !== "smart" ? <span hidden ref={eben} /> : null}
      <span hidden ref={da} />
    </header>
  );
}
