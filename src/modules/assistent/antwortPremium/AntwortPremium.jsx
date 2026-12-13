// ============================================================
//  D16 (Z1, 13.12.2026) — LES RÉPONSES DE JOSAN EN « CARTES À CHIFFRES ».
//  Clé `josan:antwort_premium_1213`, AUS par défaut (fiche
//  docs/schalter/josan-antwort-premium-1213.md).
//
//  AssistentFrage.jsx n'a reçu AUCUNE ligne : la ligne qui rendait la réponse
//  (`<Antwort eintrag={x} …`) appelle désormais `<AntwortPremium Standard={Antwort} …`.
//   · AUS, ou rien de sûr à sortir (zahlen.js rend null), ou une langue autre
//     que l'allemand, ou un refus / une précision : `Standard` tel quel —
//     l'écran d'hier au caractère près.
//   · AN : la MÊME carte de réponse (en-tête, « Verstanden », blocs, « Woher? »,
//     « Zu beachten », relais, gestes : tout est celui d'hier), mais sa phrase de
//     tête devient : le titre, puis les chiffres clés en tuiles `.kpi` (grille
//     pleine, jamais de trou), puis le reste de la phrase, mot pour mot.
//     La voix (« Vorlesen ») lit toujours la phrase entière : elle part de
//     l'entrée d'origine (AssistentFrage `lesen(x)`), que ce composant ne touche pas.
//  Classes et jetons existants seulement : .kpi .ka .kv (feuille
//  commune, clair et sombre), .ja-satz, .ja-karte-z, --st-gefahr, --st-ok, --akzent, --fs-*, --sp-*.
//  Pas .kpis : sous 420 px la feuille la force en une colonne (!important) ; la grille est posée ici,
//  1, 2 ou 3 tuiles sans trou (raster, zahlen.js).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { zahlenKarte, raster } from "./zahlen.js";
import AntwortBreit from "./AntwortBreit.jsx";   // J3 (13.12) : josan:antwort_breit_1213 — la carte sur la largeur du moniteur (AUS : <Standard … /> tel quel)

export const ANTWORT_PREMIUM_SCHALTER = "josan:antwort_premium_1213";

export function antwortPremiumAn() {
  try { return schalterAn(ANTWORT_PREMIUM_SCHALTER) === true; } catch { return false; }
}

const TON = Object.freeze({ gefahr: "var(--st-gefahr)", ok: "var(--st-ok)", neutral: "var(--akzent)" });

/** La phrase de tête telle que `gliedern` (lesart.js) la choisit. */
function kopfSatz(f) {
  const fakten = (f.saetze || []).filter((s) => s && !s.grenze);
  return fakten.find((s) => s.kopf) || fakten[0] || null;
}

/** La tête en carte à chiffres (éléments en ligne : elle vit dans le <p class="ja-kopf"> d'hier). */
export function ZahlenKopf({ karte }) {
  const { spalten, heldBreit } = raster(karte.zahlen.length);
  return (
    <>
      {karte.titel ? <span style={{ display: "block" }} data-anker="assistent.zahlen-titel">{karte.titel}</span> : null}
      <span data-anker="assistent.zahlen" role="list"
        style={{ display: "grid", gridTemplateColumns: `repeat(${spalten}, minmax(0, 1fr))`, gap: "var(--sp-2)", margin: "var(--sp-3) 0 0" }}>
        {karte.zahlen.map((z, i) => (
          <span key={i} className="kpi" role="listitem" data-anker="assistent.zahl" data-ton={z.ton}
            style={{ display: "block", ...(heldBreit && i === 0 ? { gridColumn: "1 / -1" } : {}) }}>
            <span className="ka" aria-hidden="true" style={{ background: TON[z.ton] }} />
            <span className="kv" style={{ display: "block", whiteSpace: "normal", overflowWrap: "anywhere", fontSize: (heldBreit && i === 0) || spalten === 1 ? "var(--fs-3xl)" : "var(--fs-2xl)" }}>{z.wert}</span>
            <span className="ja-karte-z" style={{ display: "block", marginTop: "var(--sp-1)", fontWeight: 600 }}>{z.wort}</span>
          </span>
        ))}
      </span>
      {karte.rest ? <span className="ja-satz" style={{ display: "block", marginTop: "var(--sp-3)", fontWeight: 400 }} data-anker="assistent.zahlen-rest">{karte.rest}</span> : null}
    </>
  );
}

/** L'entrée telle que `Standard` la rendra : la seule phrase de tête change de forme. Null = rien à changer. */
export function premiumEintrag(eintrag, sprache = "de") {
  const f = eintrag && eintrag.f;
  if (!f || f.art !== "antwort" || (sprache && sprache !== "de") || !Array.isArray(f.saetze)) return null;
  const kopf = kopfSatz(f);
  if (!kopf || typeof kopf.text !== "string") return null;
  const karte = zahlenKarte(kopf.text);
  if (!karte) return null;
  const neu = { ...kopf, text: <ZahlenKopf karte={karte} /> };
  return { ...eintrag, f: { ...f, saetze: f.saetze.map((s) => (s === kopf ? neu : s)) } };
}

export default function AntwortPremium({ Standard, ...p }) {
  const neu = antwortPremiumAn() ? premiumEintrag(p.eintrag, p.sprache) : null;
  if (!neu) return <AntwortBreit Standard={Standard} {...p} />;
  //  Les gestes repartent avec l'entrée D'ORIGINE : l'écran n'y voit aucune différence.
  const urspr = p.eintrag;
  return (
    <AntwortBreit Standard={Standard} {...p} eintrag={neu}
      onVorschlag={typeof p.onVorschlag === "function" ? (_e, v) => p.onVorschlag(urspr, v) : p.onVorschlag}
      onGeste={typeof p.onGeste === "function" ? (_e, x) => p.onGeste(urspr, x) : p.onGeste}
      onRelais={typeof p.onRelais === "function" ? (_e, r) => p.onRelais(urspr, r) : p.onRelais} />
  );
}
