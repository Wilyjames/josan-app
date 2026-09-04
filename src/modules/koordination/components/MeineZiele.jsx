/* eslint-disable react-refresh/only-export-components -- 04.09.2026, MeineZiele : `zieleMeinerAbteilung` (« lesquels sont les miens »), `zielLesenText` (ce que la boîte montre) et `zielLesen` (la boîte elle-même) vivent ici parce qu'ils appartiennent à CE bloc-ci, et ils sont exportés pour que le banc puisse les mettre à l'épreuve — vérifier qu'un profil ne voit pas les Ziele d'un autre, et que chaque boîte porte son `okLabel` et son `gefahr: false` — sans monter la file de requêtes. Même précédent, mot pour mot, que `aufgabeLoeschenMitFrage` en tête de todo/components/TodoEcke.jsx. */
// ============================================================
//  MeineZiele — L'ÉCRAN OÙ UNE ABTEILUNG LIT LES ZIELE QU'ON LUI A FIXÉS.
//
//  04.09.2026, 16 h 35 · WILFRID : « les Ziele fixés doivent être REÇUS par
//  les différentes Abteilungen ».
//
//  CE QUI MANQUAIT, ET IL MANQUAIT ENTIÈREMENT. Le Teamleiter pose un Ziel
//  (TeamleiterBereich › ZieleTab), il choisit l'Abteilung visée (`z.rolle`),
//  le repository l'écrit et le Verlauf le date. Puis plus rien : l'écran
//  `ziele` n'est dans `DISPO_ALLOW` que pour master, chefin et teamleiter
//  (roles.js), si bien que les huit Abteilungen de `KOORD_ROLLEN` —
//  einsatzleiter, statistiker, lohn, kraftstoff, fuhrpark, verwaltung,
//  material, lnb — n'avaient AUCUN endroit où lire leur propre objectif. On
//  leur fixait une cible, on la jugeait « erreicht / verfehlt » au trimestre,
//  et elles ne l'avaient jamais vue.
//
//  OÙ CE BLOC VIT. Dans le coin todo (`todo/components/TodoEcke.jsx`, vue
//  « todos »), à côté du formulaire « BERICHT AN DIE LEITUNG ». C'est le
//  chemin exact qu'a pris le Bericht le 04.09 à 14 h 20, et pour la même
//  raison : « todos » est la SEULE vue que les quatorze profils de la
//  matrice possèdent tous. Un bloc monté ailleurs serait un bloc que la
//  moitié des Abteilungen n'atteindrait jamais (`go()` filtre sur `allow` et
//  ignore en silence ce qui n'y est pas) — et la cloche `ziel_zugewiesen`
//  pointe sur cette même vue (`ZIEL_VIEW`, notifications/ereignisse.js).
//
//  LECTURE SEULE, ET C'EST UNE DÉCISION. Aucun bouton d'écriture ici : le
//  statut d'un Ziel (erreicht / verfehlt) reste au Teamleiter, qui l'a posé.
//  Une Abteilung qui déclarerait elle-même ses objectifs atteints ne serait
//  plus jugée par personne. Elle LIT — c'est tout ce que le tort demandait.
//
//  LA TUILE ENTIÈRE EST LA PORTE (04.09, 14 h 30 : « ouvrable et
//  cliquable ») : `klickbar()` — la fonction écrite UNE fois dans la logic
//  parce que trois écrans la portent — donne `role="button"`, `tabIndex={0}`,
//  Enter ET Espace. La lecture passe par la boîte de la maison
//  (`lib/frage.js`), sans danger déclaré (`gefahr: false` : lire n'efface
//  rien) et avec son `okLabel` — banc n°145 : une boîte sans libellé de
//  bouton laisse l'utilisateur devant un « OK » qui ne dit pas ce qu'il fait.
// ============================================================
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { dateLabel } from "../../../lib/dates.js";
import { useKoordination } from "../hooks.js";
import {
  zieleDerPeriode, zielFortschritt, zielStatusInfo, klickbar,
} from "../logic.js";
// Le libellé de la période est écrit UNE fois, là où la cloche l'écrit déjà :
// la tuile et la notification doivent nommer « Tagesziel » / « Wochenziel »
// de la même façon, sinon l'avis et l'écran qu'il ouvre se contrediraient.
import { zielPeriodeLabel } from "../../notifications/ereignisse.js";

const tagLbl = (iso) => (iso ? dateLabel(new Date(iso)) : "—");

/** Les Ziele d'une période qui visent CE profil — et personne d'autre.
 *  `z.rolle` vide (« — alle — » du formulaire) ne vise aucune Abteilung en
 *  propre : on ne l'affiche pas comme SON objectif. */
export function zieleMeinerAbteilung(ziele, periode, drole, anker) {
  if (!drole) return [];
  return zieleDerPeriode(ziele, periode, anker).filter((z) => z && z.rolle === drole);
}

/** Le texte de la boîte de lecture — tout ce qu'un Ziel porte, sans troncature.
 *  L'AUTEUR n'apparaît que s'il est connu : `zielSpeichern` n'écrit aujourd'hui
 *  aucun champ d'auteur sur le Ziel (le Verlauf, lui, le sait). On n'invente
 *  personne — on lit ce qui est là, et rien de plus. */
export function zielLesenText(z) {
  const x = z || {};
  const zeilen = [
    x.beschreibung
      ? String(x.beschreibung)
      : tt("Dieses Ziel hat keine Beschreibung — nur Titel, Zeitraum und Stand."),
    "",
    `${tt("Zeitraum")}: ${tt(zielPeriodeLabel(x.periode))}`,
    `${tt("Datum")}: ${tagLbl(x.datum)}`,
    `${tt("Stand")}: ${tt(zielStatusInfo(x.status).label)}`,
  ];
  const wer = x.gesetztVon || x.autor || x.erstelltVon || null;
  if (wer) zeilen.push(`${tt("Gesetzt von")}: ${wer}`);
  return zeilen.join("\n");
}

/** La boîte de LECTURE d'un Ziel. `gefahr: false` explicite — rien n'est
 *  effacé ici — et `okLabel` toujours posé (banc n°145). */
export function zielLesen(z) {
  return frage({
    titel: (z && z.titel) || tt("Ziel"),
    text: `${tt(zielPeriodeLabel(z && z.periode))} · ${tagLbl(z && z.datum)}`,
    details: zielLesenText(z),
    gefahr: false,
    okLabel: tt("Schließen"),
  });
}

/** Un bloc (Tag ou Woche) — la liste, son compteur d'atteinte, et le mot
 *  qu'on lit quand il n'y a rien. */
function ZielBlock({ titel, ziele }) {
  const p = zielFortschritt(ziele);
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🎯</span>
        <span className="sec-t">{tt(titel)} ({ziele.length})</span>
        <span className="grow" />
        {p.quote != null &&
          <span className={"kf-chip " + (p.quote >= 100 ? "gruen" : p.quote >= 50 ? "orange" : "rot")}>
            {p.erreicht}/{p.gesamt} · {p.quote}%</span>}
      </div>
      <div className="sec-b">
        {!ziele.length &&
          <div className="hint">{tt("Keine Ziele für deine Abteilung in diesem Zeitraum.")}</div>}
        <div className="kf-liste">
          {ziele.map((z) => {
            const si = zielStatusInfo(z.status);
            return (
              <div key={z.id} className="kf-item klickbar" {...klickbar(() => zielLesen(z))}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{si.ic} {z.titel}</b>
                  <span className="grow" />
                  <span className="kf-chip blau">{tt(zielPeriodeLabel(z.periode))}</span>
                  <span className={"kf-chip " + si.farbe}>{tt(si.label)}</span>
                </div>
                {z.beschreibung && <div className="kf-item-g">{z.beschreibung}</div>}
                <div className="kf-item-z"><span>📅 {tagLbl(z.datum)}</span></div>
                {/* Aucun bouton d'écriture : le verdict reste au Teamleiter. */}
                <div className="kf-lt-akt no-print">
                  <button className="linkbtn"
                    onClick={(e) => { e.stopPropagation(); zielLesen(z); }}>📖 {tt("Lesen")}</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** Le corps PUR — il reçoit les Ziele au lieu de les chercher, pour qu'un
 *  banc puisse le rendre sans monter la file de requêtes (même patron que
 *  `OrganisationRuecknahme`, TeamleiterBereich.jsx). */
export function MeineZieleTafel({ drole, ziele, anker = null }) {
  const heute = anker || new Date().toISOString();
  const tagZiele = zieleMeinerAbteilung(ziele, "tag", drole, heute);
  const wochenZiele = zieleMeinerAbteilung(ziele, "woche", drole, heute);
  return (
    <>
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🎯</span>
          <span className="sec-t">{tt("MEINE ZIELE")}</span>
        </div>
        <div className="sec-b">
          <div className="hint">
            {tt("Die Ziele, die dir die Leitung für Tag und Woche gesetzt hat. Zum Lesen antippen — bewertet werden sie von der Teamleitung.")}
          </div>
        </div>
      </section>
      <ZielBlock titel="TAGESZIELE HEUTE" ziele={tagZiele} />
      <ZielBlock titel="WOCHENZIELE" ziele={wochenZiele} />
    </>
  );
}

/** Le montage : le profil courant, ses Ziele du jour et de la semaine. */
export default function MeineZiele({ drole }) {
  const ko = useKoordination();
  return <MeineZieleTafel drole={drole} ziele={ko.ziele} />;
}
