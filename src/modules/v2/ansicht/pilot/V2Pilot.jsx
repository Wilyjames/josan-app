// ============================================================
//  V2 · ÉCRANS · pilot/V2Pilot.jsx (compte 2, fenêtre C2-PILOT) — « Pilot » pour la Geschäftsführung, EN LECTURE.
//  concept 17.3 (phases, clés par profil, motifs de suspension) et 17.4 (périmètre, déroulé jour par jour, différences,
//  décision de passage). Moteur : src/modules/v2/pilot/plan.js (pur). Rien n'est allumé, écrit ni envoyé ici.
//  Le stand des phases est LU dans la carte read_from déjà chargée ; ce qui n'a pas de source : « nicht gemessen ».
//  Profil : Geschäftsführung et Administrator (la Zwilling-Steuerung, REGLER_SICHT) ; tout autre profil : rien.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { appMeineProfile as meineProfile } from "../../kern/appTor.js";   /* A61 : par la porte (fixProfileSicht1216 → roles → paie) */
import { PHASEN, MOTIVE, UMFANG, PROFIL_NAME, phaseStand, anhaltenPruefen, uebergangPruefen, abweichungenZaehlen,
  schluesselJeProfil, pilotLuecken, tagesplan, heuteBerlin } from "../../pilot/plan.js";
import { pilotKarte } from "../../pilot/schalter.js"; import { nutzenDazu } from "../nutzen/V2Nutzen.jsx";   /* C2-ECRAN-NUTZEN */
import { ProfilPilotTor } from "../pilotprofil/ProfilPilot.jsx"; import { schalterLesbar } from "./schalterLesbar.js";   /* C2-MAQUETTE */   /* C2-PILOT-PROFIL (F10) : concept:v2_pilot_profil_1219 ; AUS : null */
// A31 (audit DOSSIER 17.3b/17.3g/17.4e-f) : sous concept:v2_vergleich_1219 (AUS : l'écran d'hier, à l'octet — même
// composant, mêmes props), la semaine RÉELLE déjà chargée (appStand, lecture seule) passe par `vergleichEcht` : le
// registre des différences (par motif), le critère « Kritische Fälle erklärt », la carte V1/V2 et `ProfilPilotTor`
// reçoivent la comparaison. Les compteurs de suspension n'ont AUCUNE source : « nicht gemessen », dit, jamais 0.
import { kopieWort } from "./kopieWort.js";   /* I148i : fix:pilot_kopie_wort_1219 (AUS = la chaîne d'hier) */ import { datumAnzeigeAn } from "../datumAnzeige.js"; import { anzeigeDatum } from "../../zeit/anzeigeDatum.js";   /* I163e : fix:datum_anzeige_1219 */
import { v2VergleichAn } from "../../vergleich/schalter.js";
import { pilotDaten, PILOT_RECHT } from "./pilotDaten.js";
import { useAppStand } from "../../anschluss/QuellenBand.jsx";
import { appHatRecht as hatRecht } from "../../kern/appTor.js";   /* A61 : par la porte (rechte.js tire la paie) */
import { PilotBrancheTor } from "../pilotbranche/PilotBranche.jsx"; import { losStandDazu } from "./losStand1222.jsx";   /* C2-PILOT-BRANCHE (F36) : concept:v2_pilot_1218 ; AUS : null */

export const PILOT_SICHT = Object.freeze(["chefin", "master"]);
/** C2-MAQUETTE (lot 29) : au téléphone, les deux tableaux deviennent des cartes empilées (maquette : jamais de tableau à
 *  défilement latéral) — même recette que table[data-tabelle=selbst] (stil.js), libellé de colonne par data-label. */
const PILOT_CSS = `@container v2e (max-width:40rem){.v2e table[data-tabelle^=pilot-] thead{display:none}.v2e table[data-tabelle^=pilot-] tr{display:block;padding:.625rem 0;border-top:1px solid var(--linie-weich)}.v2e table[data-tabelle^=pilot-] th,.v2e table[data-tabelle^=pilot-] td{display:block;border:0;padding:.125rem 0;white-space:normal}.v2e table[data-tabelle^=pilot-] td[data-label]::before{content:attr(data-label);display:block;font-size:var(--fs-xs);color:var(--tx-muted)}}`;
const NG = () => <span className="v2e-ng">{tt("nicht gemessen")}</span>;
const name = (p) => tt(PROFIL_NAME[p] || p);

/** Le modèle de l'écran (pur, testable) : `karte` et `heute` injectés. */
export function pilotModell({ karte = null, heute = null, befunde = undefined, uebergang = undefined, abweichungen = undefined } = {}) {
  return {
    stand: phaseStand(karte),
    anhalten: anhaltenPruefen(befunde),
    uebergang: uebergangPruefen(uebergang),
    motive: abweichungenZaehlen(abweichungen),
    profile: schluesselJeProfil(),
    luecken: pilotLuecken(),
    tage: tagesplan(heute, datumAnzeigeAn() === true ? anzeigeDatum : null),   // I163e : AUS → null, les jours « Mo 21.12. » comme avant
    karte,
  };
}

/** A31 : la carte « Vergleich V1 / V2 » — totaux seulement (aucun nom, aucun lieu) ; rien lu → « nicht gemessen » + raison. */
function VergleichKarte({ v }) {
  const su = v.summe, kr = v.kriterium;
  return (
    <div className="v2e-karte" data-pilot="vergleich">
      <h3>{tt("Vergleich V1 / V2 · gezeigte Woche")}</h3>
      {v.stand === "gemessen" ? (<>
        <p className="v2e-satz" data-vergleich-stand="gemessen">{`${su.verglichen} ${tt("Schichten verglichen")} · ${su.gleich} ${tt("gleich")} · ${su.abweichend} ${tt("abweichend")} (${su.wichtig} ${tt("wichtig")})`}</p>
        {v.population ? <p className="v2e-leise">{tt(v.population.text)}</p> : null}
        <p>{tt(kr.text)} · <b>{kr.erfuellt ? tt("ja") : `${tt("nein")} · ${tt("wichtig offen")}: ${kr.offen}`}</b></p>
      </>) : <p data-vergleich-stand="nicht-gemessen"><NG /> · <span className="v2e-leise">{tt(v.grund || "")}</span></p>}
    </div>
  );
}

export function V2Pilot(p = {}) { return nutzenDazu(v2VergleichAn() ? <V2PilotEcht {...p} /> : <V2PilotKern {...p} />, p.ich); }
/** A31 : clé concept:v2_vergleich_1219 AN — lit l'état déjà chargé (aucune lecture réseau) ; autre profil : rien calculé. */
function V2PilotEcht(p) {
  const stand = useAppStand();
  const profile = meineProfile(p.ich);
  const darf = profile.length > 0 && hatRecht(PILOT_RECHT, profile);
  const tag = p.heute === undefined ? heuteBerlin() : p.heute;
  const st = p.stand === undefined ? stand : p.stand;
  const daten = useMemo(() => (darf ? pilotDaten(st, tag) : null), [darf, st, tag]);
  return <V2PilotKern {...p} daten={daten} darfRecht={darf} />;
}
/* C2-ECRAN-NUTZEN : concept 18.6 + 14.5, concept:v2_ecran_nutzen_1219 (AUS ou autre profil : le même élément) */ function V2PilotKern({ ich = undefined, karte = undefined, heute = undefined, daten = undefined, darfRecht = undefined, losNurLesen = false } = {}) {
  const profile = meineProfile(ich);
  const darf = darfRecht !== undefined ? darfRecht : profile.some((p) => PILOT_SICHT.includes(p));   // A31 : clé AN → role_permissions ; AUS → la liste d'hier, à l'octet
  const k = karte === undefined ? pilotKarte() : karte, tag = heute === undefined ? heuteBerlin() : heute;   // C2-RELECTURE-ECRANS : relues à CHAQUE rendu (avant : figées au montage)
  const m = useMemo(() => pilotModell({ karte: k, heute: tag, ...(daten ? { befunde: daten.befunde, uebergang: daten.uebergang, abweichungen: daten.abweichungen } : {}) }), [k, tag, daten]);   // A31 : sans daten = l'appel d'hier
  if (!darf) return null;
  const { stand } = m;
  const aktuell = stand.aktuell ? PHASEN.find((p) => p.key === stand.aktuell) : null;
  return (
    <section className="v2e" aria-label={tt("V2-Pilot · Plan und Stand")} data-anker="v2.pilot">
      <V2Stil /><style>{PILOT_CSS}</style>
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Einführung der V2 · nur lesen")}</p>
        <h2>{tt("Pilot · Plan und Stand")}</h2>
        <p className="v2e-leise">{tt("Hier wird nichts eingeschaltet und niemand benachrichtigt. Der Stand wird aus den Schaltern gelesen.")}</p>
        <p className="v2e-satz" data-pilot-stand="">
          {!stand.gelesen ? tt("Schalter: nicht gelesen.")
            : aktuell ? `${tt("Erreicht")}: ${tt(aktuell.name)}${stand.naechste ? ` · ${tt("als Nächstes")}: ${tt(PHASEN.find((p) => p.key === stand.naechste).name)}` : ""}`
            : tt("Noch keine Phase vollständig eingeschaltet.")}
        </p>
        {stand.gelesen && stand.sprung.length ? <p className="v2e-leise" data-pilot-sprung="">{tt("Achtung: spätere Phase teilweise an, bevor die vorige vollständig ist")}: {stand.sprung.map((k) => tt(PHASEN.find((p) => p.key === k).name)).join(", ")}</p> : null}
      </div>

      <div className="v2e-karte" data-pilot="phasen">
        <h3>{tt("Fünf Phasen")}</h3>
        <div className="v2e-scroll"><table data-tabelle="pilot-phasen">
          <thead><tr><th scope="col">{tt("Phase")}</th><th scope="col">{tt("Wer · wie")}</th><th scope="col">{tt("Weiter, wenn")}</th><th scope="col">{tt("Schalter an")}</th></tr></thead>
          <tbody>{PHASEN.map((p, i) => { const s = stand.phasen[i]; return (
            <tr key={p.key} data-phase={p.key}>
              <th scope="row">{tt(p.name)}</th>
              <td data-label={tt("Wer · wie")}>{tt(p.wer)} · <span className="v2e-leise">{tt(kopieWort(p.modus))}</span></td>
              <td data-label={tt("Weiter, wenn")}>{tt(p.weiter)}</td>
              <td data-label={tt("Schalter an")}>{s.an == null ? <span className="v2e-ng">{tt("nicht gelesen")}</span> : <b>{`${s.an} ${tt("von")} ${s.von}`}</b>}</td>
            </tr>); })}</tbody>
        </table></div>
      </div>

      <div className="v2e-karte" data-pilot="anhalten">
        <h3>{tt("Sofort anhalten, wenn")}</h3>
        <ul>{m.anhalten.gruende.map((g) => <li key={g.key} data-grund={g.key}>{tt(g.text)} · {g.wert == null ? <NG /> : <b>{g.wert}</b>}</li>)}</ul>
        <p className="v2e-leise">{tt("Jeden Tag geprüft. Ein Treffer: Pilot anhalten, die Geschäftsführung wird sofort benachrichtigt. Die gewohnten Bildschirme laufen weiter.")}</p>
        {daten ? <p className="v2e-leise" data-pilot-zaehler="">{tt("Zähler: keine Quelle angeschlossen")} · <NG /></p> : null}
      </div>

      <div className="v2e-karte" data-pilot="umfang">
        <h3>{tt("Umfang des Piloten")}</h3>
        <p>{tt(UMFANG.satz)}</p>
        <p className="v2e-leise">{tt("Frage")}: {tt(UMFANG.frage)}</p>
        <ul>{UMFANG.kreis.map((k) => { const l = m.luecken.find((x) => x.rolle === k.rolle); return (
          <li key={k.rolle} data-rolle={k.rolle}>{tt(k.text)} · <b>{name(k.profil)}</b>{l && l.siehtNicht.length ? <span className="v2e-leise"> · {tt("sieht heute nicht")}: {l.siehtNicht.length} {tt("Schalter")}</span> : null}</li>); })}</ul>
      </div>

      <div className="v2e-karte" data-pilot="tage">
        <h3>{tt("Ablauf Tag für Tag")}</h3>
        <div className="v2e-scroll"><table data-tabelle="pilot-tage">
          <thead><tr><th scope="col">{tt("Tag")}</th><th scope="col">{tt("Wer")}</th><th scope="col">{tt("Was")}</th><th scope="col">{tt("Fertig, wenn")}</th></tr></thead>
          <tbody>{m.tage.map((t) => (
            <tr key={t.tag} data-tag={t.tag}>
              <th scope="row">{t.datum ? `${tt("Tag")} ${t.tag} · ${t.text}` : tt(t.text)}</th>
              <td data-label={tt("Wer")}>{t.wer.map(name).join(", ")}</td>
              <td data-label={tt("Was")}>{tt(kopieWort(t.was))}</td>
              <td data-label={tt("Fertig, wenn")}>{tt(t.fertig)}</td>
            </tr>))}</tbody>
        </table></div>
      </div>

      {daten ? <VergleichKarte v={daten.vergleich} /> : null}

      <div className="v2e-karte" data-pilot="abweichungen">
        <h3>{tt("Abweichungen je Motiv")}</h3>
        <ul>{MOTIVE.map((mo) => <li key={mo.key} data-motiv={mo.key}>{tt(mo.text)} · {m.motive[mo.key] == null ? <NG /> : <b>{m.motive[mo.key]}</b>}</li>)}</ul>
        {daten && daten.vergleich.stand === "gemessen" ? <p data-motiv-offen="">{tt("Ohne Motiv, vom Verantwortlichen einzuordnen")} · <b>{daten.vergleich.summe.motivOffen}</b></p> : null}
        <p className="v2e-leise">{tt("Je Abweichung: Vorschlag heute, Variante V2, gelesene Versionen und die begründete Entscheidung. Jede Korrektur wird mit ihrem Fall nachgespielt.")}</p>
      </div>

      <div className="v2e-karte" data-pilot="uebergang">
        <h3>{tt("Übergang in die Vorbereitung")}</h3>
        <ul>{m.uebergang.punkte.map((p) => <li key={p.key} data-punkt={p.key}>{tt(p.text)}{p.wer ? <span className="v2e-leise"> · {name(p.wer)}</span> : null} · {p.wert == null ? <NG /> : <b>{tt(p.wert ? "ja" : "nein")}</b>}</li>)}</ul>
        <p className="v2e-satz" data-pilot-entscheidung="">{tt(m.uebergang.entscheidung)}</p>
      </div>

      <div className="v2e-karte" data-pilot="profile">
        <h3>{tt("Schalter je Profil")}</h3>
        <p className="v2e-leise">{tt("Ein Schalter gilt für alle; wer ihn sieht, bestimmt das Recht des Bildschirms. Lohn und Projekte: manuell, auf Wunsch des Chefs.")}</p>
        {m.profile.map((p) => (
          <details key={p.profil} data-profil={p.profil}>
            <summary><b>{name(p.profil)}</b> · {p.erste ? `${tt("ab")} ${tt(PHASEN.find((x) => x.key === p.erste).name)}` : tt("kein V2-Bildschirm")}</summary>
            <ul>{PHASEN.filter((ph) => p.je[ph.key].length).map((ph) => <li key={ph.key}>{tt(ph.name)}: <span data-schluessel={p.je[ph.key].join(" ")}>{p.je[ph.key].map((k) => tt(schalterLesbar(k))).join(", ")}</span></li>)}</ul>
          </details>
        ))}
      </div>
      <ProfilPilotTor karte={m.karte} {...(daten ? { vergleich: daten.vergleich, v2: daten.v2 } : {})} />
      <PilotBrancheTor karte={m.karte} heute={tag} ich={ich} />{losStandDazu({ nurLesen: losNurLesen })}{/* C2 22.12 : Stand der Lose, planspiel:konzept_auftrag_daten_1222 (AUS : null) */}
    </section>
  );
}

