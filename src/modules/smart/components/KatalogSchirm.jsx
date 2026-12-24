// ============================================================
//  « Was kann ich dich fragen ? » — L'ÉCRAN DU CATALOGUE (SMART lot C).
//
//  07.10.2026, concept V2 §4.1 : le catalogue n'est pas seulement dans un
//  document, il est un ÉCRAN, ouvert depuis le tiroir et depuis la Lage, qui
//  montre pour le profil connecté toutes ses phrases, groupées par domaine,
//  chacune cliquable, chacune marquée « Frage » ou « Auftrag ».
//
//  CE QU'IL NE FAIT PAS, ET POURQUOI.
//   · Il n'invente aucune phrase : tout vient de `lib/smart/katalog.js`, qui
//     est la source unique. Un écran qui écrirait ses propres phrases dirait
//     un jour autre chose que le code (« un verdict ne parle pas au nom de
//     l'app »).
//   · Il ne juge aucun droit lui-même : `katalogFuer(profil)` le fait, sur
//     `roles.js`. Ici on AFFICHE le jugement, on ne le refait pas.
//   · Il ne cache pas ce qui est interdit : une phrase hors droit reste
//     visible, grisée, AVEC le ou les profils qui la peuvent, parce que
//     « savoir tout ce qu'on peut demander » vaut aussi pour ce qu'un autre
//     peut demander à votre place.
//   · Il ne promet rien : une phrase que le code ne sait pas encore lire porte
//     « noch nicht lesbar ». Le catalogue est complet, la lecture ne l'est pas,
//     et l'écran dit lequel des deux il montre.
//
//  M13 · 05.12.2026 · V9 (audit, décision M3 08:20Z) : la page du Josan-Assistent mesurait 29 531 px à 390
//  (17 009 à 1280), dont 14 879 pour ce catalogue, ses 19 domaines tous dépliés. Le cadre borné est exclu
//  (Inhaber 03.11 : « la page doit défiler directement », scrollFein.js l.86-95). Chaque domaine est donc
//  un <details> fermé, titre + nombre de phrases ; une recherche les ouvre tous. Aucune phrase ne quitte
//  le DOM : le catalogue reste complet, et les droits restent dits phrase par phrase.
//
//  SANS `onFrage`, AUCUN BOUTON. L'hôte décide si une phrase est cliquable ;
//  tant qu'il ne donne pas la porte, le catalogue est une LISTE et le dit par
//  sa forme, jamais un bouton qui ne ferait rien.
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { startFrageNehmen } from "../../assistent/startFrage.js";   // T9 (planspiel:karte_josan_frage_1222) : la phrase qu'un autre écran a déposée
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { SMART_DOMAENEN, ART, STAND, MA_PROFIL, katalogFuer, profileFuerSatz } from "../../../lib/smart/katalog.js";
import { FRAGEN_NEU } from "../../../lib/smart/katalogNeu1223.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { katalogLesbar as lesbarGestern, OHNE_LESER } from "../../../lib/smart/katalogZiel1214.js"; import { fragenAn } from "../../../lib/assistent/wissen/fragen/schalter.js"; import { frageHatLeser } from "../../../lib/assistent/wissen/fragen/tuer.js";   // Z1 14.12 ; S1-FRAGEN

/** Le nom lisible d'un profil. Le Mitarbeiter n'est pas dans `DROLE_LABEL`
 *  (il n'est pas un profil de bureau) : il a son mot à lui. */
const profilWort = (p) => (p === MA_PROFIL ? tt("Mitarbeiter") : (DROLE_LABEL[p] || p));

/** Une question est « lesbar » quand elle a son lecteur (S1-FRAGEN, clé josan:zwilling_eins_1223) ; AUS : la règle d'hier. */
const katalogLesbar = (e) => lesbarGestern(e) || (fragenAn() && (e.art === ART.AUFTRAG || frageHatLeser(e.id)));   // 24.12 : les 90 ordres du catalogue ont chacun leur carte (posés un à un dans l'app)

/** La comparaison d'une phrase à ce qui est tapé : sans casse, sans accent,
 *  pour qu'on retrouve « Ruhezeit » en tapant « ruhe ». */
const passt = (satz, suche) => {
  if (!suche) return true;
  const n = (s) => String(s || "").toLocaleLowerCase("de").normalize("NFD").replace(/[̀-ͯ]/g, "");
  return n(satz).includes(n(suche));
};

export default function KatalogSchirm({ profil, onFrage, onOeffnen = null }) {
  const [suche, setSuche] = useState("");
  const [zeigeGesperrt, setZeigeGesperrt] = useState(true);
  // Une phrase déposée par la carte du Planspiel passe par la même porte qu'une phrase touchée ici ; rien de déposé : rien.
  useEffect(() => { const t = typeof onFrage === "function" ? startFrageNehmen() : ""; if (t) onFrage(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  // S1 24.12 : le droit de chaque phrase est celui que Wily applique (katalogWahr1224.js) ; jusqu'à ce qu'il soit chargé, ou s'il ne se charge pas, le menu juge comme hier.
  const [wahr, setWahr] = useState(null);
  useEffect(() => { let da = true; if (fragenAn() && profil && profil !== MA_PROFIL) import("../katalogWahr1224.js").then((m) => m.katalogWahrLaden()).then((w) => { if (da) setWahr(w); }, () => {}); return () => { da = false; }; }, [profil]);
  const { erlaubt, gesperrt } = useMemo(() => {
    const k = katalogFuer(profil, fragenAn() ? FRAGEN_NEU : []); if (!wahr) return k;
    const ja = [], nein = []; for (const [e, menu] of [...k.erlaubt.map((x) => [x, true]), ...k.gesperrt.map((x) => [x, false])]) (wahr.darf(e, profil, menu) ? ja.push(e) : nein.push({ ...e, profile: wahr.profile(e, e.profile || profileFuerSatz(e)) }));
    return { erlaubt: ja, gesperrt: nein };
  }, [profil, wahr]);

  /** Une seule liste, chaque phrase portant son droit, pour que l'ordre du
   *  concept (domaine par domaine, questions puis ordres) reste visible et que
   *  l'interdit ne soit pas rejeté en bas de l'écran. */
  const zeilen = useMemo(() => {
    const alles = [
      ...erlaubt.map((e) => ({ ...e, darf: true })),
      ...gesperrt.map((e) => ({ ...e, darf: false })),
    ];
    return alles.filter((e) => (e.darf || zeigeGesperrt) && passt(e.satz, suche));
  }, [erlaubt, gesperrt, zeigeGesperrt, suche]);

  const gruppen = useMemo(() => SMART_DOMAENEN
    .map((d) => ({ ...d, saetze: zeilen.filter((e) => e.domaene === d.id) }))
    .filter((g) => g.saetze.length > 0), [zeilen]);

  const zahlErlaubt = erlaubt.length;
  const zahlLesbar = erlaubt.filter((e) => katalogLesbar(e)).length;   // Z1 14.12 josan:katalog_ziel_1214 : AUS, la règle d'hier (stand) ; AN, + le lecteur d'aiguillage

  /** Josan ne la lit pas encore, et aucun écran ne la montre à sa place. */
  const spaeter = (e) => !katalogLesbar(e) && !(e.zeigt && e.zeigt.anker);
  const zeile = (e) => {
    const klickbar = e.darf && typeof onFrage === "function";
    const klassen = ["kat-zeile", e.darf ? "" : "kat-gesperrt",
      !katalogLesbar(e) ? "kat-geplant" : ""].filter(Boolean).join(" ");
    const marke = e.art === ART.AUFTRAG ? tt("Auftrag") : tt("Frage");
    return (
      <li className={klassen} key={e.id} data-anker={`katalog-satz-${e.id}`}>
        <span className={`kat-marke kat-marke-${e.art}`}>{marke}</span>
        {klickbar
          ? <button type="button" className="kat-satz kat-klick" onClick={() => onFrage(e.satz)}>{tt(e.satz)}</button>
          : <span className="kat-satz">{tt(e.satz)}</span>}
        {/* Wortlaut 455, lot C : une phrase qu'un écran répond l'ouvre. */}
        {e.darf && e.zeigt && e.zeigt.anker && typeof onOeffnen === "function" ? (
          <button type="button" className="jd-g kat-oeffnen" data-anker="katalog-oeffnen"
            onClick={() => onOeffnen({ view: e.ansicht, anker: e.zeigt.anker })}>{tt("Öffnen")}</button>
        ) : null}
        {spaeter(e) && (
          <span className="kat-hinweis" title={tt("Der Satz steht im Katalog, Wily kann ihn noch nicht lesen.")}>
            {tt(OHNE_LESER[e.id] || "noch nicht lesbar")}
          </span>
        )}
        {!e.darf && (
          <span className="kat-traeger">
            {tt("Das kann:")} {(e.profile || []).map(profilWort).join(", ") || tt("niemand")}
          </span>
        )}
      </li>
    );
  };

  return (
    <section className="kat-wrap" data-anker="katalog">
      <header className="kat-kopf">
        <h2 className="kat-titel">{tt("Was kann ich dich fragen?")}</h2>
        <p className="kat-sub">
          {zahlErlaubt} {tt("Sätze für dein Profil")}{zahlLesbar < zahlErlaubt ? <> · {zahlLesbar} {tt("davon schon lesbar")}</> : null}
        </p>
      </header>

      <div className="kat-leiste">
        <input
          className="kat-suche"
          type="search"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder={tt("Suchen …")}
          aria-label={tt("Im Katalog suchen")}
          data-anker="katalog-suche"
        />
        <label className="kat-schalter" data-anker="katalog-gesperrt">
          <input
            type="checkbox"
            checked={zeigeGesperrt}
            onChange={(e) => setZeigeGesperrt(e.target.checked)}
          />
          <span>{tt("Auch zeigen, was mein Profil nicht darf")}</span>
        </label>
      </div>

      {gruppen.length === 0 && (
        <p className="kat-leer" data-anker="katalog-leer">{tt("Kein Satz passt zu dieser Suche.")}</p>
      )}

      {gruppen.map((g) => (
        <details className="kat-gruppe" key={g.id} data-anker={`katalog-domaene-${g.id}`} open={suche.trim() !== ""}>
          <summary><h3 className="kat-gruppe-titel">{tt(g.titel)}</h3><span className="kat-gruppe-n">{g.saetze.length}</span><LinienIcon name="chevron" size={16} /></summary>
          <ul className="kat-liste">{g.saetze.filter((e) => !spaeter(e)).map(zeile)}</ul>
          {/* 23.12. : ce que Josan ne sait pas encore lire reste nommé, mais replié : plus une ligne « noch nicht lesbar »
              par phrase dans la liste où l'on cherche quoi demander. Une recherche ouvre le pli. */}
          {g.saetze.some(spaeter) ? (
            <details data-anker={`katalog-spaeter-${g.id}`} open={suche.trim() !== ""}>
              <summary className="kat-sub" style={{ padding: "0.75rem 1.25rem", cursor: "pointer" }}>{g.saetze.filter(spaeter).length} {tt("noch nicht lesbar")}</summary>
              <ul className="kat-liste">{g.saetze.filter(spaeter).map(zeile)}</ul>
            </details>
          ) : null}
        </details>
      ))}
    </section>
  );
}
