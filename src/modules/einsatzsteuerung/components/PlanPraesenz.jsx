// ============================================================
//  PlanPraesenz — « WER PLANT GERADE ».
//
//  W2 · 29.09.2026, clause 241 ② du Wortlaut. La fusion empêche la perte ;
//  la présence empêche la SURPRISE. Une pastille discrète sur le Kasten
//  suffit : « Kollege X bearbeitet diesen Kasten ».
//
//  BEST-EFFORT, ET IL LE DIT. La présence expire au bout de 90 s sans
//  battement (PRAESENZ_TTL_MS). Un onglet fermé brutalement laisse donc une
//  pastille jusqu'à une minute et demie — l'écran n'affirme pas « X est là »,
//  il affirme « X a travaillé ici à telle heure », ce qui est vrai dans les
//  deux cas. Une présence absente n'est JAMAIS rendue comme « personne » :
//  sans liste mesurée, le composant ne montre rien du tout.
//
//  AUCUNE DONNÉE HORS APP : le nom vient du profil de session. Le composant
//  n'importe aucun repository et n'écrit rien.
//
//  ANCRES (registre F7) : plan-praesenz, plan-praesenz-<n>,
//  plan-praesenz-mehr.
// ============================================================
import { tt } from "../../../i18n.js";

const uhr = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
};

/** `eintraege` : ce que `praesenzLesen(tag)` a rendu (moi déjà exclu).
 *  `kasten`    : le nom du Kasten à filtrer ; absent = toute la semaine.
 *  `max`       : au-delà, on compte au lieu d'empiler les pastilles. */
export default function PlanPraesenz({ eintraege, kasten, max = 3 }) {
  // `null` n'est pas `[]` : tant que rien n'a été mesuré, on ne dit rien.
  if (!Array.isArray(eintraege)) return null;
  const hier = kasten
    ? eintraege.filter((e) => e && String(e.kasten || "") === String(kasten))
    : eintraege.filter(Boolean);
  if (!hier.length) return null;
  const zeigen = hier.slice(0, max);
  const rest = hier.length - zeigen.length;
  // 16.10.2026 · BUGS-947 S125-4 — SANS FILTRE, LA PASTILLE NE DIT PLUS
  // « DIESEN KASTEN ». `kasten` absent veut dire « toute la semaine » (l.30-32)
  // : la bulle affirmait alors « bearbeitet diesen Kasten » a cote d'une liste
  // qui vient de TOUS les Kasten, donc d'un Kasten que le lecteur ne voit pas.
  // Quand on ne filtre pas, on NOMME le Kasten de l'entree ; s'il manque aussi,
  // on dit seulement ce qu'on sait : quelqu'un planifie.
  const wo = (e) => {
    if (kasten) return tt("bearbeitet diesen Kasten");
    const k = String((e && e.kasten) || "").trim();
    return k ? tt("plant gerade") + " " + k : tt("plant gerade");
  };
  return (
    <span className="pp-wrap" data-anker="plan-praesenz"
      aria-label={tt("Wer plant gerade")}>
      {zeigen.map((e, i) => {
        const name = String(e.name || "").trim();
        const seit = uhr(e.seit);
        return (
          <span key={e.sitzung || i} className="wchip blue pp-chip" data-anker={`plan-praesenz-${i}`}
            title={name
              ? `${name} ${wo(e)}${seit ? " · " + tt("seit") + " " + seit : ""}`
              : (kasten
                ? tt("Eine andere Sitzung bearbeitet diesen Kasten")
                : `${tt("Andere Sitzung")} ${wo(e)}`)}>
            <span aria-hidden="true" className="pp-punkt" />
            <span className="pp-name">{name || tt("Andere Sitzung")}</span>
          </span>
        );
      })}
      {rest > 0 ? (
        <span className="wchip slate pp-chip" data-anker="plan-praesenz-mehr"
          title={kasten
            ? tt("Weitere Sitzungen bearbeiten diesen Kasten")
            : tt("Weitere Sitzungen planen gerade")}>+{rest}</span>
      ) : null}
    </span>
  );
}
