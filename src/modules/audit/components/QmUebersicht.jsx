// ============================================================
//  QM3 · 01.10.2026 — L'ÜBERSICHT DU QUALITÄTSMANAGEMENT.
//
//  CE QUE WILFRID A DEMANDÉ, ses mots : « Il manque un module dans ce profil
//  qui guide le Qualitätsmanager à avoir un Übersicht general de tt ce qu il a
//  a faire… il doit avoir en quelque sorte un QM assistant qui le guide dans
//  son analyse. »
//
//  CE QUI MANQUAIT VRAIMENT, mesuré avant d'écrire : le profil ouvrait l'app
//  sur le Baustellen-Postfach, qui montre des documents de LN ; la file de
//  décision produisait SEIZE faits pour lui et il n'avait aucune porte pour en
//  voir un seul ; et il était le seul profil chargé de faits sans Kompass.
//
//  L'ÉCRAN NE CALCULE RIEN. Les six espaces rangent ce que la file unique dit
//  déjà, par `qmLage`, qui ne juge rien non plus.
//
//  ET IL NE REND PAS SON PROPRE KOMPASS. La coque en pose un en tête de
//  l'écran que chaque profil OUVRE (`KOMPASS_HEIMAT`), et cet écran est
//  désormais celui-ci : ce qui l'attend se lit donc au-dessus, dans le
//  composant que toute la maison emploie, et les six espaces dessous. Un
//  second Kompass ici montrerait deux fois les mêmes tâches.
//
//  LE GUIDE DE L'ANALYSE, c'est l'ORDRE. Les six espaces sont ceux du §8 du
//  concept, dans son ordre, et chacun porte les Aufgaben du §2 qu'il sert. Le
//  Qualitätsmanager lit de haut en bas : ce qui l'attend, puis où il en est
//  dans chacun de ses six domaines, puis ce que personne n'a encore mesuré.
//
//  TROIS CHOSES QUE CET ÉCRAN REFUSE DE TAIRE, et ce sont les plus utiles :
//  les sources qui n'ont pas répondu, les faits que la file lui montre sans
//  qu'ils appartiennent à l'un de ses six espaces, et les règles qu'aucun
//  espace ne range. Un rangement qui cache son reste est un rangement qui ment.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { regelVon } from "../../../lib/entscheidungen.js";
import { qmLage } from "../qmLage.js";

/** Une ligne de fait, sous un espace. Elle NOMME, elle ne juge pas : la
 *  sévérité et la phrase viennent de la règle, comme partout ailleurs. */
function Fakt({ e, onGehZu }) {
  return (
    <li className={`qmu-f qmu-${e.schwere || "info"}`} data-anker="qm.fakt"
      data-regel={e.regel} data-entscheidung={e.id}>
      <span className="qmu-f-ic" aria-hidden="true">{e.ic}</span>
      <span className="qmu-f-t">{tt(e.text)}</span>
      {e.anzahl != null && e.anzahl > 1
        ? <span className="qmu-z" data-anker="qm.fakt.anzahl">{e.anzahl}</span>
        : null}
      {/* LES NOMS VOYAGENT HORS DU TEXTE : un chantier ne se traduit pas. */}
      {e.baustelle || e.person
        ? <span className="qmu-f-n">{[e.baustelle, e.person].filter(Boolean).join(" · ")}</span>
        : null}
      {typeof onGehZu === "function"
        ? <button type="button" className="qmu-btn" data-anker="qm.fakt.oeffnen"
          data-entscheidung={e.id} onClick={() => onGehZu(e.ziel, e)}>
          {tt("Öffnen")}</button>
        : null}
    </li>
  );
}

export default function QmUebersicht({ welt = null, profil = "qm", onGehZu = null }) {
  const lage = useMemo(() => qmLage(welt, { profil }), [welt, profil]);

  return (
    <div className="qmu" data-anker="qm.schirm">
      <header className="qmu-kopf" data-anker="qm.kopf">
        <h3 className="qmu-h3">
          {tt("QM-Übersicht")}
          <span className="qmu-info" tabIndex={0} role="note"
            title={tt("Von oben nach unten: was ansteht, wo du in deinen sechs Räumen stehst, und was noch niemand gemessen hat. Dieser Schirm rechnet nichts aus — er ordnet, was die eine Warteschlange schon sagt.")}>
            ⓘ
          </span>
        </h3>
        {lage
          ? <div className="qmu-summe" data-anker="qm.summe">
            <span className="qmu-z" data-anker="qm.summe.offen">{lage.offen}</span>
            <span>{tt("offen")}</span>
            <span className="qmu-z qmu-z-stumm" data-anker="qm.summe.stumm">{lage.stumm}</span>
            <span>{tt("nicht gemessen")}</span>
          </div>
          : null}
      </header>

      {!lage
        ? <div className="qmu-stumm" data-anker="qm.ungelesen">
          <span className="qmu-stumm-t">{tt("QM-Übersicht")}</span>
          <em className="qmu-stumm-w">{tt("nicht gemessen")}</em>
        </div>
        : (
          <>
            {/* ============================================================
                07.10.2026 · Q3 — LES TROIS PHASES DU CHANTIER, EN TÊTE.

                ORDRE DE WILFRID : « son profil devrait etre orienté en trois
                phase...preparation avant le baustelle ..le travail fait
                pendant le baustelle et ce qui vient apres le baustelle » et
                « le QM übersicht doit etre mieux optimiser ».

                POURQUOI EN TÊTE, ET AU-DESSUS DES SIX ESPACES. Les six
                espaces répondent à « de quoi s'agit-il » ; le
                Qualitätsmanager, lui, travaille en répondant à « où en
                est-on ». Le temps du chantier est la seule ossature qui dise
                d'un fait s'il est encore évitable, s'il se constate
                maintenant, ou s'il faut désormais le prouver. Les six
                espaces restent dessous, entiers : la phase est une seconde
                LECTURE des mêmes faits, jamais un second comptage, et le
                banc Q2 vérifie que les deux sommes sont égales.

                CHAQUE COLONNE MONTRE QUOI, PAS SEULEMENT COMBIEN. Un compte
                seul oblige à chercher ; la colonne porte donc son fait le
                plus grave, nommé, avec sa porte. Le reste se lit dessous.
                ============================================================ */}
            <ol className="qmu-phasen" data-anker="qm.phasen">
              {lage.phasen.map((p, i) => (
                <li key={p.code} className={`qmu-phase qmu-phase-${p.code}`}
                  data-anker="qm.phase" data-phase={p.code}>
                  <div className="qmu-phase-kopf">
                    <span className="qmu-phase-n" aria-hidden="true">{i + 1}</span>
                    <b className="qmu-phase-t">{tt(p.wort)}</b>
                    <span className="qmu-z" data-anker="qm.phase.offen">{p.offen}</span>
                  </div>
                  <p className="qmu-phase-s">{tt(p.satz)}</p>
                  {p.dringend
                    ? <ul className="qmu-liste qmu-phase-top">
                      <Fakt e={p.dringend} onGehZu={onGehZu} />
                    </ul>
                    : <p className="qmu-leer" data-anker="qm.phase.leer">
                      {tt("Gelesen: in dieser Phase steht nichts offen.")}</p>}
                  {p.raeume.length
                    ? <div className="qmu-phase-raeume" data-anker="qm.phase.raeume">
                      {p.raeume.map((r) => (
                        <span key={r.code} className="qmu-phase-raum" data-raum={r.code}>
                          {tt(r.wort)}
                          <span className="qmu-z qmu-z-ruhig">{r.fakten.length}</span>
                        </span>
                      ))}
                    </div>
                    : null}
                </li>
              ))}
            </ol>

            {/* UN FAIT DONT LA RÈGLE NE NOMME AUCUNE COUCHE. Vide aujourd'hui.
                Le montrer plutôt que de le ranger par défaut dans « avant » :
                une règle neuve doit dire à quel moment du chantier elle vit. */}
            {lage.ohnePhase.length
              ? <section className="qmu-rest" data-anker="qm.ohne-phase">
                <b className="qmu-rest-t">{tt("Fakten, deren Regel keine Phase nennt")}</b>
                <ul className="qmu-liste">
                  {lage.ohnePhase.map((e) => <Fakt key={e.id} e={e} onGehZu={onGehZu} />)}
                </ul>
              </section>
              : null}

            {/* ② LES SIX ESPACES DU CONCEPT, DANS SON ORDRE. */}
            <ul className="qmu-raeume" data-anker="qm.raeume">
              {lage.raeume.map((r) => (
                <li key={r.code} className="qmu-raum" data-anker="qm.raum" data-raum={r.code}>
                  <div className="qmu-raum-kopf">
                    <b className="qmu-raum-t">{tt(r.wort)}</b>
                    <span className="qmu-z" data-anker="qm.raum.offen">{r.offen}</span>
                    {/* 01.10.2026 · QM3 — LA PASTILLE POINTILLÉE EST CELLE DE
                        L'ESPACE. Elle portait la silence de la maison entière
                        (et donc zéro partout sauf dans un espace) ; elle porte
                        maintenant les sources de CET espace qui n'ont pas
                        répondu, pour que son zéro ne passe pas pour un calme. */}
                    {(r.nimmtStumme ? r.ungemessen : r.eigeneStumme.length)
                      ? <span className="qmu-z qmu-z-stumm" data-anker="qm.raum.stumm">
                        {r.nimmtStumme ? r.ungemessen : r.eigeneStumme.length}</span>
                      : null}
                  </div>
                  <p className="qmu-raum-s">{tt(r.satz)}</p>
                  {/* Les Aufgaben du §2 que cet espace sert. Le NOMBRE vit
                      dans sa pastille : une phrase qui porte un nombre n'est
                      pas une clé de dictionnaire. */}
                  <div className="qmu-aufg" data-anker="qm.raum.aufgaben">
                    <span>{tt("Aufgabe")}</span>
                    {r.aufgaben.map((n) => (
                      <span key={n} className="qmu-z qmu-z-ruhig">{n}</span>
                    ))}
                  </div>
                  {r.fakten.length
                    ? <ul className="qmu-liste">
                      {r.fakten.map((e) => <Fakt key={e.id} e={e} onGehZu={onGehZu} />)}
                    </ul>
                    /* UN ZÉRO ET UN INCONNU NE SE DISENT PAS AVEC LA MÊME
                       PHRASE. Si les sources de l'espace se sont tues, l'écran
                       le dit ; il ne déclare pas une lecture qu'il n'a pas
                       faite. Mesuré le 01.10 sur « Baustellenkontrollen ». */
                    : r.ohneQuelle
                      /* NI UN ZÉRO NI UN INCONNU : UN ESPACE HORS DE PORTÉE.
                         Aucune règle de cet espace n'arrive sur une vue de ce
                         profil. Le dire est la seule forme honnête ; l'ouvrir
                         serait une décision de droit, et elle est à Wilfrid. */
                      ? <p className="qmu-leer" data-anker="qm.raum.ohne-quelle">
                        {tt("Keine Quelle für dieses Profil: dieser Raum wird von keiner sichtbaren Regel gespeist.")}</p>
                      : r.eigeneStumme.length
                        ? <p className="qmu-leer" data-anker="qm.raum.ungelesen">
                          {tt("Nicht gelesen: die Quellen dieses Raums haben nicht geantwortet.")}</p>
                        : <p className="qmu-leer" data-anker="qm.raum.leer">
                          {tt("Gelesen: in diesem Raum steht nichts offen.")}</p>}
                  {(r.nimmtStumme ? r.stumm : r.eigeneStumme).length
                    ? <div className="qmu-stumm" data-anker="qm.raum.stumm-liste">
                      <span className="qmu-stumm-t">{tt("Quellen ohne Antwort")}</span>
                      {(r.nimmtStumme ? r.stumm : r.eigeneStumme).map((e) => (
                        <span key={e.id} className="qmu-stumm-p" data-anker="qm.stumm.punkt"
                          data-regel={e.regel}>{tt(e.text)}</span>
                      ))}
                    </div>
                    : null}
                </li>
              ))}
            </ul>

            {/* ③ CE QUE LA FILE LUI MONTRE HORS DE SES SIX ESPACES. Ce n'est
                pas du bruit : ou bien la clef de rangement est incomplète, ou
                bien sa liste de vues est plus large que sa mission. Les deux
                méritent d'être vues. */}
            {lage.ausserhalb.length
              ? <section className="qmu-rest" data-anker="qm.ausserhalb">
                <b className="qmu-rest-t">{tt("Zeigt die Warteschlange, gehört aber in keinen der sechs Räume")}</b>
                <ul className="qmu-liste">
                  {lage.ausserhalb.map((e) => <Fakt key={e.id} e={e} onGehZu={onGehZu} />)}
                </ul>
              </section>
              : null}

            {/* ④ LES RÈGLES QU'AUCUN ESPACE NE RANGE. Une règle neuve y paraît
                le jour où elle naît, au lieu de disparaître dans un total. */}
            {lage.ungeordnet.length
              ? <section className="qmu-rest" data-anker="qm.ungeordnet">
                <b className="qmu-rest-t">{tt("Regeln, die noch keinem Raum zugeordnet sind")}</b>
                <div className="qmu-stumm">
                  {lage.ungeordnet.map((code) => {
                    const r = regelVon(code);
                    return (
                      <span key={code} className="qmu-stumm-p" data-anker="qm.ungeordnet.punkt"
                        data-regel={code}>{r ? tt(r.text) : code}</span>
                    );
                  })}
                </div>
              </section>
              : null}
          </>
        )}
    </div>
  );
}
