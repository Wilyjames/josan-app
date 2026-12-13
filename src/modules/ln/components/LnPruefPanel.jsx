// ============================================================
//  §8.1 — LE LN-PRÜFSCORE À L'ÉCRAN.
//  « Traiter les écarts, pas tout relire. » Deux choses seulement :
//    · la PRIORITÉ — ce qui bloque le plus d'argent, le plus longtemps
//    · le MEHRERLÖSPOTENZIAL — ce qui a été fait et qu'aucun LN ne couvre
//
//  Le score par LN vit sur la carte du LN concerné (là où on le regarde) ;
//  ce panneau répond à la question d'avant : par lequel commencer ?
// ============================================================
import { useMemo } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { euro, clean } from "../../../lib/format.js";
// n°251 — `e.dd` est une Date LOCALE à minuit (elle vient de `dayDate`).
// `toISOString()` la bascule en UTC et retombe sur la VEILLE : le score et le
// Mehrerlöspotenzial comparaient donc des jours décalés d'un cran.
import { isoDay } from "../../../lib/dates.js";
import { lnPriorisieren, mehrerloesPotenzial, lnPruefscore, LN_STUFE_WORT, potenzialEingaben } from "../pruefscore.js";
// 04.09.2026 — RÈGLE (2) DE PROPRIETAIRE : la forme UNIQUE d'une tuile ouvrable de
// la maison (role="button" + tabIndex + Enter/Espace). Une seule définition,
// pour que le clavier ne soit jamais oublié dans un coin de l'app.
import { klickbar } from "../../koordination/logic.js";
// 04.09.2026 — audit C-4 : la tuile « Mehrerlöspotenzial » résume un CALCUL,
// pas un objet ; elle n'a donc aucune cible LN où aller. Sa porte est une
// boîte de LECTURE (`gefahr: false`, un seul bouton « Schließen ») qui montre
// les chiffres qui composent l'estimation.
import { frage } from "../../../lib/frage.js";
import { LnZwillingPanel } from "../../zwillingRegler/verhalten/LnZwilling.jsx"; /* Z1 F5b (13.12) : LN vorbereitet, geprüft, Rücklauf (AUS : rien) */ import { useAssistentMelden, useEreignisseMelden, lnPruefscoreKonstate, lnAbgelehntEreignisse } from "../../zwillingZustand/assistenten.js";   // Z1 étape 2b (zwilling:ein_zustand_1213, AUS : rien ne part)

const STUFE_FARBE = { sauber: "gruen", kleine_abweichung: "grau",
  pruefen: "orange", kritisch: "rot", ungeprueft: "grau" };

/**
 * `liste`      : lnManagementListe de la semaine
 * `alleWochen` : toutes les Schichten connues (pour le Mehrerlös)
 * `stundensatz`: taux horaire moyen — sans lui, on donne les heures, pas un
 *                montant inventé.
 */
export default function LnPruefPanel({ liste = [], alleWochen = [], stundensatz = 0, onOeffnen }) {
  // ---- la priorité : par quoi commencer ----
  const prioritaet = useMemo(() => {
    const faelle = (liste || [])
      .filter((e) => e.nachweisPflichtig && e.needsLn)
      .map((e) => ({
        lnId: e.key, baustelle: e.title,
        zeitraumBis: e.dd ? isoDay(new Date(e.dd)) : "",
        abgelehntZaehler: e.anzahlAblehnungen || 0,
        // « partiellement facturé » : le LN manque mais la RE est posée.
        teilFakturiert: !!e.reFlag,
        e,
      }));
    return lnPriorisieren(faelle).filter((f) => f.punkte > 0).slice(0, 8);
  }, [liste]);

  // ---- le Mehrerlöspotenzial : fait, non couvert ----
  const potenzial = useMemo(() => {
    // R3.3 — Stunden aus der Planzeit, nur « Erfolgreich », und ein LN in
    // Prüfung deckt mit seinem Zeitraum (pruefscore.js, potenzialEingaben).
    const { schichten, lns } = potenzialEingaben(alleWochen, isoDay);
    return mehrerloesPotenzial(schichten, lns, { stundensatz }).slice(0, 6);
  }, [alleWochen, stundensatz]);

  // ---- le score des LN reçus : les différences, pas la relecture ----
  const scores = useMemo(() => (liste || [])
    .filter((e) => e.lnStatus === "eingereicht" && e.rec)
    .map((e) => ({ e, s: lnPruefscore(
      { id: e.key, zeitraumVon: e.dd ? isoDay(new Date(e.dd)) : "",
        baustelle: (e.rec && e.rec.baustelle) || e.title,
        anr: (e.rec && e.rec.anr) || e.anr,
        personen: (e.rec && e.rec.personen) || [],
        stunden: (e.rec && e.rec.stunden) || 0,
        unterschrift: (e.rec && e.rec.unterschrift) || "", dateiId: e.fileId },
      { baustelle: e.title, anr: e.anr, personen: e.team, stunden: e.stunden || 0 }) }))
    .filter((x) => x.s.unterschiede.length), [liste]);
  // Z1 · étape 2b : le score part dans la file du Zwilling (une liste encore vide n'est pas une mesure) ; un LN abgelehnt est un événement.
  useAssistentMelden("ln_pruefscore", lnPruefscoreKonstate, (liste || []).length ? scores : null);
  useEreignisseMelden(lnAbgelehntEreignisse, liste);

  // ============================================================
  //  04.09.2026 — RÈGLE (2) DE PROPRIETAIRE · audit C-4.
  //
  //  CE QUI ÉTAIT MESURÉ : « ≈ 3 480 € » sur une carte de Baustelle, et rien
  //  derrière. Le chiffre est une ESTIMATION composée (heures travaillées ×
  //  taux horaire, plus les heures faites au-delà du plan) : sans les nombres
  //  qui la composent, personne ne peut décider s'il vaut la peine d'aller
  //  relancer le client. Une tuile muette qui annonce de l'argent est pire
  //  qu'une tuile absente.
  //
  //  POURQUOI UNE BOÎTE DE LECTURE ET PAS UN `goto` : contrairement aux deux
  //  autres blocs de ce panneau, l'objet résumé N'EST PAS un LN — il n'y en a
  //  justement aucun. `mehrerloesPotenzial()` agrège des Schichten par
  //  Baustelle ; il n'existe aucun écran où « ce potentiel » vit. La porte est
  //  donc le CALCUL lui-même, en lecture seule : `gefahr: false` (n°42 de
  //  l'audit : sans cette clé explicite, `FrageHost` peint la boîte en ROUGE)
  //  et `okLabel: tt("Schließen")` — un seul bouton, rien à confirmer.
  // ============================================================
  const potenzialLesen = (p) => frage({
    titel: tt("Gearbeitet, aber von keinem LN gedeckt"),
    text: p.baustelle,
    details: [
      // Les raisons telles que le calcul les a nommées (`gruende`).
      ...(p.gruende || []).map((g) => "• " + tt(g)),
      `${tt("Stunden")}: ${p.stunden} h`
        + (p.anzahl ? ` · ${p.anzahl} × ${tt("Schicht")}` : ""),
      // Le produit est ÉCRIT, pas seulement son résultat : heures × taux.
      // Sans taux horaire (`stundensatz` 0), la ligne n'existe pas : on donne
      // les heures, jamais un montant inventé (règle du bloc, l.29).
      ...(p.betrag != null
        ? [`${tt("Betrag")}: ${p.stunden} h × ${euro(stundensatz)} = ${euro(p.betrag)}`]
        : []),
      "",
      tt("Eine Schätzung aus den geleisteten Stunden — nie ein gesicherter Erlös. Sie sagt, wo nachzuhaken sich lohnt."),
    ].join("\n"),
    gefahr: false,
    okLabel: tt("Schließen"),
  });

  if (!prioritaet.length && !potenzial.length && !scores.length) return <LnZwillingPanel mgmt={{ liste, alleWochenListe: alleWochen }} />;   /* Z1 F5b (13.12) : clé zwilling:modul_verhalten_1213 éteinte → null, comme hier */

  return (
    <><LnZwillingPanel mgmt={{ liste, alleWochenListe: alleWochen }} /><details className="sec ln-zuerst" data-anker="ln.womit-anfangen">{/* 03.11.2026 : repliable — le contenu reste rendu, la page s'ouvre sur la navigation */}
      <summary className="sec-h"><span className="sec-n">{secIkone("🎯")}</span>
        <span className="sec-t">{tt("WOMIT ANFANGEN")}</span><span className="wchip amber ln-zuerst-zahl">{prioritaet.length + scores.length + potenzial.length}</span></summary>
      <div className="sec-b">
        <div className="hint">{tt("Nicht alles gleich dringend: was am meisten Geld blockiert, am längsten liegt oder schon abgelehnt wurde, steht oben. Die Reihenfolge nennt ihre Gründe.")}</div>

        {prioritaet.length > 0 &&
          <div className="kf-liste" style={{ marginTop: 10 }}>
            {/* 04.09 — RÈGLE (2) : la tuile ENTIÈRE s'ouvre, pas seulement son
                petit lien. Le bouton interne reste (il NOMME le geste) et coupe
                la propagation, comme l'exige la règle. */}
            {prioritaet.map((f, i) => (
              <div key={f.lnId}
                className={"kf-item " + (i === 0 ? "rot" : "orange") + (onOeffnen ? " klickbar" : "")}
                title={onOeffnen ? tt("Leistungsnachweis öffnen") : undefined}
                {...(onOeffnen ? klickbar(() => onOeffnen(f.e)) : {})}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{i === 0 ? "① " : `${i + 1}. `}{clean(f.baustelle)}</b>
                  <span className="grow" />
                  {onOeffnen && <button className="linkbtn no-print"
                    onClick={(ev) => { ev.stopPropagation(); onOeffnen(f.e); }}>{tt("öffnen")}</button>}
                </div>
                <div className="kf-item-z"><span className="fns">{f.gruende.join(" · ")}</span></div>
              </div>))}
          </div>}

        {/* §8.1 — le score des LN REÇUS : uniquement les différences. */}
        {scores.length > 0 && <>
          <div className="lbl" style={{ marginTop: 12 }}>{tt("Eingereichte LN — nur die Unterschiede")}</div>
          <div className="kf-liste">
            {/* ============================================================
                04.09.2026 — RÈGLE (2) DE PROPRIETAIRE : « si c'est cliquable,
                ouvrable » (audit-kacheln C-3). Ces cartes résument un LN DÉPOSÉ
                et ses différences, et n'avaient AUCUNE porte : il fallait
                retrouver de mémoire la ligne correspondante dans le
                LN-Management. Le geste d'ouverture existait déjà dans ce
                fichier, vingt lignes plus haut, sur le bloc « prioritaet » —
                c'est le même `onOeffnen`, recopié sur la tuile.

                `klickbar()` (koordination/logic.js) est la forme unique de la
                maison : role="button", tabIndex, Enter ET Espace. Une tuile qui
                ne s'ouvre qu'à la souris n'est ouverte que pour la moitié des
                gens.
                ============================================================ */}
            {scores.map(({ e, s }) => (
              <div key={e.key}
                className={"kf-item " + (STUFE_FARBE[s.stufe] || "grau") + (onOeffnen ? " klickbar" : "")}
                title={onOeffnen ? tt("Leistungsnachweis öffnen") : undefined}
                {...(onOeffnen ? klickbar(() => onOeffnen(e)) : {})}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{clean(e.title)}</b>
                  <span className="grow" />
                  <span className={"kf-chip " + (STUFE_FARBE[s.stufe] || "grau")}>
                    {tt(LN_STUFE_WORT[s.stufe])}{s.vergleichbar ? ` · ${tt("Prüfscore")} ${s.score} %` : ""}</span>
                </div>
                {s.unterschiede.map((u, k) => (
                  <div key={k} className="kf-item-z"><span>• {tt(u.text)}</span></div>))}
              </div>))}
          </div>
        </>}

        {/* §8.1 — MEHRERLÖSPOTENZIAL : fait, jamais facturé. Une ESTIMATION. */}
        {potenzial.length > 0 && <>
          <div className="lbl" style={{ marginTop: 12 }}>{tt("Gearbeitet, aber von keinem LN gedeckt")}</div>
          <div className="hint">{tt("Eine Schätzung aus den geleisteten Stunden — nie ein gesicherter Erlös. Sie sagt, wo nachzuhaken sich lohnt.")}</div>
          <div className="kf-liste">
            {/* 04.09 — audit C-4 : la tuile ENTIÈRE ouvre le calcul. `klickbar()`
                (koordination/logic.js) est la forme unique de la maison :
                role="button", tabIndex, Enter ET Espace — une tuile qui ne
                s'ouvre qu'à la souris n'est ouverte que pour la moitié des
                gens. La classe `klickbar` porte le curseur et le focus visible
                (styles.js `.kf-item.klickbar`). */}
            {potenzial.map((p) => (
              <div key={p.baustelle} className="kf-item orange klickbar"
                title={tt("Details")}
                {...klickbar(() => potenzialLesen(p))}>
                <div className="kf-item-h">
                  <b className="kf-item-t">🚧 {p.baustelle}</b>
                  <span className="grow" />
                  {p.betrag != null
                    ? <span className="kf-chip orange">≈ {euro(p.betrag)}</span>
                    : <span className="kf-chip grau">{p.stunden} h</span>}
                </div>
                <div className="kf-item-z"><span className="fns">{tt(p.text)}</span></div>
              </div>))}
          </div>
        </>}
      </div>
    </details></>
  );
}
