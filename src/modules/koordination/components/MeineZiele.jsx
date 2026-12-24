/* eslint-disable react-refresh/only-export-components -- 04.09.2026, MeineZiele : `zieleMeinerAbteilung` (« lesquels sont les miens »), `zielLesenText` (ce que la boîte montre) et `zielLesen` (la boîte elle-même) vivent ici parce qu'ils appartiennent à CE bloc-ci, et ils sont exportés pour que le banc puisse les mettre à l'épreuve — vérifier qu'un profil ne voit pas les Ziele d'un autre, et que chaque boîte porte son `okLabel` et son `gefahr: false` — sans monter la file de requêtes. Même précédent, mot pour mot, que `aufgabeLoeschenMitFrage` en tête de todo/components/TodoEcke.jsx. */
// ============================================================
//  MeineZiele — L'ÉCRAN OÙ UNE ABTEILUNG LIT LES ZIELE QU'ON LUI A FIXÉS.
//
//  04.09.2026, 16 h 35 · PROPRIETAIRE : « les Ziele fixés doivent être REÇUS par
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
//  UN SEUL GESTE D'ÉCRITURE, ET C'EST UNE DÉCISION — 04.09.2026, 19 h 55 ·
//  PROPRIETAIRE : « quand le Tagesziel est fixé, celui chez qui c'est fixé doit
//  pouvoir faire une Rückmeldung comme quoi le Ziel est erledigt ; ensuite
//  celui qui a fixé le Ziel doit pouvoir prüfen et complètement abschließen,
//  ou dire que c'est insuffisant, avec les choses à compléter ».
//
//  Ce bloc était en LECTURE SEULE depuis 16 h 35, et l'en-tête d'alors disait
//  pourquoi : « une Abteilung qui déclarerait elle-même ses objectifs atteints
//  ne serait plus jugée par personne ». Cette phrase reste VRAIE, et rien ici
//  ne la contredit : le service ne se juge toujours pas. Il SIGNALE — « c'est
//  fait, viens voir » — et le verdict (erreicht / verfehlt / à compléter)
//  reste entier chez celui qui a posé l'objectif. Ce qui manquait n'était pas
//  un pouvoir, c'était la parole : le service travaillait, terminait, et
//  devait espérer qu'on le remarque.
//
//  La Rückmeldung passe par sa PROPRE porte (`zielRueckmelden`), qui refuse
//  un service tiers, refuse un objectif déjà jugé, date le geste et prévient
//  le poseur. L'écran ne connaît donc aucun statut qu'il pourrait poser
//  lui-même — il ne sait dire qu'une chose, et la porte la vérifie.
//
//  LA TUILE ENTIÈRE EST LA PORTE (04.09, 14 h 30 : « ouvrable et
//  cliquable ») : `klickbar()` — la fonction écrite UNE fois dans la logic
//  parce que trois écrans la portent — donne `role="button"`, `tabIndex={0}`,
//  Enter ET Espace. La lecture passe par la boîte de la maison
//  (`lib/frage.js`), sans danger déclaré (`gefahr: false` : lire n'efface
//  rien) et avec son `okLabel` — banc n°145 : une boîte sans libellé de
//  bouton laisse l'utilisateur devant un « OK » qui ne dit pas ce qu'il fait.
// ============================================================
import { zahlOderStrich, QUELLE } from "../../../lib/planUngelesen.js"; import { tt } from "../../../i18n.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { frage } from "../../../lib/frage.js";
import { dateLabel } from "../../../lib/dates.js"; import { DROLE_LABEL } from "../../../lib/roles.js";
import { useKoordination } from "../hooks.js"; import { KOORD_KEY } from "../repository.js"; import GeleseneZahl from "../../gemeinsam/GeleseneZahl.jsx"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx";   // T28 (12.11) : la panne n'est pas « rien »
import {
  zieleDerPeriode, zielFortschritt, zielStatusInfo, klickbar, zieleAusserhalbDerPeriode,
  // 04.09.2026 (19 h 55) — la règle PURE du droit de melden : l'écran refuse
  // ce que la porte refuse, et il ne le réécrit pas à sa façon (A1).
  darfZielMelden, ZIEL_MELDBAR,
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
  return zieleDerPeriode(ziele, periode, anker).filter((z) => z && (z.rolle === drole || z.an === "dispo"));   // HOTFIX Nr. 3 : « Gesamtes Dispo-Personal » (an: "dispo") vise chaque profil Dispo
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
  if (wer) zeilen.push(`${tt("Gesetzt von")}: ${tt(DROLE_LABEL[wer] || wer)}`);   // 11.11.2026 (mod-koordination 05) : `gesetztVon` est un PROFIL — son libellé, pas la clé « chefin »
  // 04.09.2026 (19 h 55) — LE CYCLE SE LIT DANS LA BOÎTE, pas seulement sur la
  // tuile : ce qu'on a signalé, et ce qu'on nous demande de compléter. Une
  // consigne de nachbesserung tronquée serait une consigne perdue — rien
  // n'est coupé ici, comme pour les Berichte.
  // Le jour se lit par `tagLbl` (la maison des dates), jamais en tranchant la
  // chaîne : rien n'est coupé dans ce fichier, et le banc le vérifie.
  if (x.gemeldetAm)
    zeilen.push(`${tt("Erledigt gemeldet")}: ${tagLbl(x.gemeldetAm)}`
      + (x.gemeldetNotiz ? ` — ${x.gemeldetNotiz}` : ""));
  // 05.09.2026 · S74 — LE JOUR DE L'ATTEINTE, du côté du service aussi. La
  // boîte disait « Stand: erreicht » sans jamais dire QUAND ; et le jour où
  // le poseur rouvre l'objectif, l'Abteilung perdait toute trace de ce
  // qu'elle avait pourtant atteint. `erreichtAm` s'écrit une fois et ne se
  // réécrit pas — la ligne reste donc, quel que soit le statut du moment.
  if (x.erreichtAm) zeilen.push(`${tt("erreicht am")}: ${tagLbl(x.erreichtAm)}`);
  if (x.status === "unzureichend" && x.nachbesserung)
    zeilen.push(`${tt("Nachzubessern")}: ${x.nachbesserung}`);
  return zeilen.join("\n");
}

/** La boîte qui DEMANDE la Rückmeldung. La note est facultative — on
 *  n'invente pas une obligation là où l'ordre n'en pose pas — et la réponse
 *  est donc `{ ok, text }` (contrat de `frage` avec `eingabe`). */
export function zielMeldenFrage(z) {
  return frage({
    titel: tt("Ziel als erledigt melden?"),
    text: (z && z.titel) || "",
    details: tt("Die Leitung wird benachrichtigt und prüft das Ziel. Bis zur Prüfung bleibt es offen."),
    eingabe: { label: tt("Notiz (optional)"), mehrzeilig: true,
      platzhalter: tt("Was wurde erreicht?") },
    gefahr: false,
    okLabel: tt("Ja, melden"),
  });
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
function ZielBlock({ titel, ziele, drole, melden }) {
  const p = zielFortschritt(ziele);
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("🎯")}</span>
        <span className="sec-t">{tt(titel)} (<GeleseneZahl n={zahlOderStrich(ziele.length, QUELLE.aufgaben)} quelle={KOORD_KEY} />)</span>
        <span className="grow" />
        {p.quote != null &&
          <span className={"kf-chip " + (p.quote >= 100 ? "gruen" : p.quote >= 50 ? "orange" : "rot")}>
            {p.erreicht}/{p.gesamt} · {p.quote}%</span>}
      </div>
      <div className="sec-b">
        {/* 05.09.2026 — L'ÉTAT VIDE A UNE FORME (langue de design premium,
            §7) : bord tireté, icône estompée, texte centré. Le mot ne change
            pas d'une lettre — c'est la surface qui dit « rien ici ». */}
        {!ziele.length && <LeerOderFehlerSchalter quelle={KOORD_KEY}>
          <div className="empty">
            <span className="empty-ic" aria-hidden="true">🎯</span>
            {tt("Keine Ziele für deine Abteilung in diesem Zeitraum.")}
          </div></LeerOderFehlerSchalter>}
        <div className="kf-liste">
          {ziele.map((z) => {
            const si = zielStatusInfo(z.status);
            // La MÊME règle que la porte : la rolle visée (ou plus haut), et
            // seulement depuis un état encore ouvert. L'écran ne propose donc
            // jamais un geste que le réseau refuserait (A1).
            const meldbar = darfZielMelden(z, drole) && ZIEL_MELDBAR.includes(z.status || "offen");
            return (
              <div key={z.id} className="kf-item klickbar" {...klickbar(() => zielLesen(z))}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{si.ic} {z.titel}</b>
                  <span className="grow" />
                  <span className="kf-chip blau">{tt(zielPeriodeLabel(z.periode))}</span>
                  <span className={"kf-chip " + si.farbe}>{tt(si.label)}</span>
                  {/* Le service qui a rendu compte doit VOIR qu'il attend
                      quelqu'un — sinon il remelde, ou croit qu'on l'ignore. */}
                  {z.status === "gemeldet" &&
                    <span className="kf-chip blau">{tt("wartet auf Prüfung")}</span>}
                </div>
                {z.beschreibung && <div className="kf-item-g td-detail-text">{z.beschreibung}</div>}
                {/* 04.09.2026 (19 h 55) — CE QUI RESTE À FAIRE, sur la tuile et
                    pas seulement dans la boîte : un objectif rendu sans sa
                    consigne renvoie le service à la devinette. */}
                {z.status === "unzureichend" && z.nachbesserung &&
                  <div className="hint orange">↩ {tt("Nachzubessern")}: {z.nachbesserung}</div>}
                <div className="kf-item-z"><span>📅 {tagLbl(z.datum)}</span></div>
                <div className="kf-lt-akt no-print">
                  <button className="linkbtn"
                    onClick={(e) => { e.stopPropagation(); zielLesen(z); }}>📖 {tt("Lesen")}</button>
                  {/* Le SEUL geste d'écriture de cet écran : « c'est fait ».
                      Le verdict reste chez celui qui a posé l'objectif. */}
                  {meldbar &&
                    <button className="btn-ghost sm"
                      onClick={(e) => { e.stopPropagation(); melden(z); }}>
                      ✓ {tt("Erledigt melden")}</button>}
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
export function MeineZieleTafel({ drole, ziele, anker = null, melden = null }) {
  const heute = anker || new Date().toISOString();
  const tagZiele = zieleMeinerAbteilung(ziele, "tag", drole, heute);
  const wochenZiele = zieleMeinerAbteilung(ziele, "woche", drole, heute);
  // R3.3 — un objectif rendu `unzureichend` hier, ou posé pour demain, reste
  // lisible (et remeldable) au lieu de disparaître : voir logic.js.
  const weitereZiele = drole
    ? zieleAusserhalbDerPeriode(ziele, heute).filter((z) => z.rolle === drole || z.an === "dispo") : [];   // HOTFIX Nr. 3 : comme l.77
  const nichts = () => {};
  return (
    <>
      <section className="sec" data-anker="todos.meine-ziele">
        <div className="sec-h"><span className="sec-n">{secIkone("🎯")}</span>
          <span className="sec-t">{tt("MEINE ZIELE")}</span>
        </div>
        <div className="sec-b">
          <div className="hint">
            {tt("Die Ziele, die dir die Leitung für Tag und Woche gesetzt hat. Zum Lesen antippen; wenn ein Ziel erreicht ist, als erledigt melden — geprüft und abgeschlossen wird es von der Leitung.")}
          </div>
        </div>
      </section>
      <ZielBlock titel="TAGESZIELE HEUTE" ziele={tagZiele} drole={drole} melden={melden || nichts} />
      <ZielBlock titel="WOCHENZIELE" ziele={wochenZiele} drole={drole} melden={melden || nichts} />
      {weitereZiele.length > 0 &&
        <ZielBlock titel="WEITERE OFFENE ZIELE (ANDERER ZEITRAUM)" ziele={weitereZiele} drole={drole} melden={melden || nichts} />}
    </>
  );
}

/** Le montage : le profil courant, ses Ziele du jour et de la semaine, et le
 *  seul geste qu'il porte — « c'est fait, viens voir ». La note est
 *  facultative ; sans OUI, la porte n'est jamais appelée (banc n°145). */
export default function MeineZiele({ drole, toast }) {
  const ko = useKoordination();
  const melden = async (z) => {
    const antwort = await zielMeldenFrage(z);
    if (!antwort || !antwort.ok) return;
    try {
      await ko.zielRueckmelden({ id: z.id, wer: drole, notiz: antwort.text });
      toast && toast("✓ " + tt("Rückmeldung gesendet — die Leitung prüft das Ziel"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  return <MeineZieleTafel drole={drole} ziele={ko.ziele} melden={melden} />;
}
