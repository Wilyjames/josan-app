// ============================================================
//  TAGESBERICHT · PERSONLESER (lot A7, Stufe A, 24.11.2026).
//  La Geschäftsführung lit le rapport d'une personne : d'abord le choix
//  (une carte par personne), puis le rapport de la personne choisie, monté
//  par <MeinTagesbericht nurLesen> (A5) — jamais en écriture.
//  `datum` / `ansicht` disent où ouvrir (le jour cliqué au calendrier, le
//  mois ouvert depuis le cockpit) ; la clé React remonte la vue à chaque
//  ouverture neuve.
//  bandMelden={false} : la vue lue ne ré-annonce pas la bande du Ressort
//  (TagesberichteTeam l'a déjà annoncée).
//  TB.2 (24.11) : le lecteur ne pose PAS d'en-tête à lui (nom, monogramme, « Nur lesen ») :
//  MeinTagesbericht nurLesen porte déjà le nom (nameAnzeige) et « Nur lesen » dans son tb-kopf,
//  avec les onglets de vue. Il ne garde que « ‹ Andere Person ».
//  Contrôlé par le parent (profil + onWahl) ; seul, il garde son choix.
//  A+2 (fiche TB.2 FICHE 2, Art. 17) : sous la clé `tagesbericht:datenschutz`, la vue lue reçoit `onSchwaerzen`
//  (useSchwaerzen, le profil lu) — la leitung schwärzt un texte d'autrui ; le serveur juge le droit (42501 sinon).
//  Aucun droit neuf : ce lecteur n'est monté que pour la leitung (TagesberichteTeam). Clé AUS : le rendu d'hier.
// ============================================================
import { useEffect, useId, useState } from "react";
import { tt } from "../../../i18n.js";
import MeinTagesbericht from "./MeinTagesbericht.jsx";
import SchriftWahl from "./SchriftWahl.jsx";
import { nameAusEmail, nameSauber } from "../../../lib/roles.js";
import { REGISTERFARBEN } from "../konstanten.js";
import { farbeFuer } from "../farben.js";
import { tagesberichtDatenschutzAn, tagesberichtDesignAn, tagesberichtDialogAn } from "../schalter.js";
// M40-NZ (05.12, demande M3) : l'état vide de « Berichte » dit la vérité à TOUS les rôles — le rapport d'autrui ne s'écrit pas ici,
// les Rückmeldungen (clé tagesbericht:dialog, déjà lue par le client ; aucune requête) sont SOUS le rapport, sans promettre le droit
// d'y répondre (le bouton n'apparaît que pour qui l'a, selon la réponse du serveur). Hier : « … erscheint hier, nur zum Lesen. »
const dialogAn = () => { try { return tagesberichtDialogAn() === true; } catch { return false; } };
const LEER_TEXT = Object.freeze({
  grund: "Links eine Person wählen — ihr Bericht erscheint hier. Schreiben kann ihn nur die Person selbst.",
  mitDialog: "Links eine Person wählen — ihr Bericht erscheint hier. Schreiben kann ihn nur die Person selbst; Rückmeldungen stehen unter dem Bericht.",
});
import { useSchwaerzen } from "../hooks.js";

// Les mêmes règles d'affichage que TeamKalender.jsx (un fichier .jsx n'exporte que son composant).
// Design TB.2 n° 11 (clé tagesbericht:design) : la direction est impersonnelle, sans « Sie ». AUS : la phrase d'hier.
const wahlFrage = () => { try { return tagesberichtDesignAn() === true ? "Wessen Bericht lesen?" : "Wessen Tagesbericht möchten Sie lesen?"; } catch { return "Wessen Tagesbericht möchten Sie lesen?"; } };
const FARBEN = new Set(REGISTERFARBEN.map((f) => f.key));
const designAn = () => { try { return tagesberichtDesignAn() === true; } catch { return false; } };
const personAnzeige = (p, namen) => nameSauber((namen || {})[p && p.profil_id])
  || nameAusEmail(String((p && p.email) || "").trim()) || String((p && p.email) || "").trim() || tt("Person");
const monogramm = (name) => { const w = String(name || "").trim().split(/[\s.-]+/).filter(Boolean);
  return w.length ? (w.length === 1 ? w[0].slice(0, 2) : w[0][0] + w[w.length - 1][0]).toUpperCase() : "?"; };
/** Clé `tagesbericht:design` AN : la couleur du Cockpit (farbeFuer, rotation stable sur l'id), même sans `person.farbe` ;
 *  AUS : l'écran d'hier (une classe seulement si la couleur posée est du registre). */
const farbKlasse = (p) => { const f = p && p.person && p.person.farbe; if (designAn()) return `tb-farbe-${farbeFuer(p && p.profil_id, f)}`; return FARBEN.has(f) ? `tb-farbe-${f}` : ""; };

/** A+2 : la vue lue, avec « Schwärzen » pour le profil lu (sous la clé seulement — le hook ne vit qu'ici). */
function LeserMitSchwaerzen({ profil, ...rest }) {
  const { schwaerzen } = useSchwaerzen();
  return <MeinTagesbericht {...rest} profil={profil}
    onSchwaerzen={({ datum, thema_id, feld, version }) => schwaerzen({ profil, datum, thema_id, feld, version })} />;
}

/**
 * @param {{ profil?: string|null, personen?: Array<{profil_id:string, email?:string, person?:object}>,
 *           namen?: Object<string,string>, onWahl?: (profil_id: string|null) => void,
 *           datum?: string|null, ansicht?: string|null, laden?: boolean }} props
 */
// ---- M3 train10 (clé design seule) : au téléphone, « Schrift » et « Größe » dans un menu compact « Aa » --------------
/** La barre Schrift / Größe faisait une rangée seule au-dessus du rapport (≤ 640). Au téléphone, et sous la clé design
 *  seulement, un bouton « Aa » se pose sur la ligne de « ‹ Andere Person » et ouvre la même paire (SchriftWahl) juste
 *  dessous ; la barre du panneau se tait au téléphone (feuille). Sans matchMedia (rendu serveur, bancs) : faux, rien ne
 *  change. Clé AUS : jamais lu, jamais abonné. */
const TELEFON = "(max-width: 640px)";
const telefonJetzt = () => { try { return typeof window !== "undefined" && typeof window.matchMedia === "function" && !!window.matchMedia(TELEFON).matches; } catch { return false; } };
function useTelefon(an) {
  const [t, setT] = useState(() => (an ? telefonJetzt() : false));
  useEffect(() => {
    if (!an) return undefined;
    let mq = null;
    try { mq = typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(TELEFON) : null; } catch { mq = null; }
    if (!mq) return undefined;
    const neu = () => setT(!!mq.matches);
    neu();
    if (typeof mq.addEventListener === "function") { mq.addEventListener("change", neu); return () => mq.removeEventListener("change", neu); }
    return undefined;
  }, [an]);
  return an && t;
}

/** Le bouton « Aa » et son volet (rendu seulement ouvert) : deux enfants de la ligne « ‹ Andere Person ». */
function AaMenue() {
  const [offen, setOffen] = useState(false);
  const id = useId();
  return (
    <>
      <button type="button" className="tb-knopf tb-knopf--leise tb-lz-aa" data-anker="tagesbericht.leser.aa" aria-expanded={offen} aria-controls={id}
        aria-label={tt("Schrift und Größe")} onClick={() => setOffen((o) => !o)} onKeyDown={(e) => { if (e.key === "Escape") setOffen(false); }}>
        <span aria-hidden="true">Aa</span>
      </button>
      {offen ? <div className="tb-lz-aa-feld" id={id}><SchriftWahl /></div> : null}
    </>
  );
}

export default function PersonLeser({ profil, personen = [], namen = {}, onWahl, datum = null, ansicht = null, laden = false, fehler = null, weiter = null, onAufgaben = null }) {
  const [eigen, setEigen] = useState(null);
  const telefon = useTelefon(designAn());
  const gesteuert = profil !== undefined;
  const aktiv = gesteuert ? profil : eigen;
  const waehlen = (id) => { if (!gesteuert) setEigen(id); if (onWahl) onWahl(id); };

  // Une carte ouvre un profil : une entrée sans `profil_id` n'en est pas une (ni clé, ni cible).
  const liste = (Array.isArray(personen) ? personen : []).filter((p) => p && p.profil_id != null && p.profil_id !== "");
  const gewaehlt = aktiv ? liste.find((p) => p && p.profil_id === aktiv) || { profil_id: aktiv } : null;

  // M8 design3c (clé tagesbericht:design ; AUS : les deux rendus d'hier, au même octet) : DEUX PANNEAUX — la liste des
  //  personnes à gauche (la personne active nette, aria-current), le rapport à droite en typographie de lecture ; sans
  //  personne choisie, un état vide calme à droite. Au téléphone : la liste, puis le rapport seul avec « ‹ Andere Person ».
  if (designAn()) {
    const name = gewaehlt ? personAnzeige(gewaehlt, namen) : "";
    const vueKey = `${aktiv}|${datum || ""}|${ansicht || ""}`;
    return (
      <section className="tb-lz" data-gewaehlt={gewaehlt ? "ja" : undefined}
        aria-label={gewaehlt ? tt("Tagesbericht lesen") : tt("Person wählen")} data-anker={gewaehlt ? "tagesbericht.leser" : "tagesbericht.leser.wahl"}>
        <nav className="tb-lz-liste" aria-label={tt("Person wählen")}>
          <p className="tb-lz-frage">{laden ? tt("Personen werden geladen …") : liste.length ? tt(wahlFrage()) : fehler ? String(fehler) : tt("Keine Personen mit Tagesbericht in diesem Zeitraum.")}</p>
          {liste.length ? (
            <ul className="tb-lz-personen">
              {liste.map((p) => {
                const n = personAnzeige(p, namen);
                const an = !!gewaehlt && p.profil_id === aktiv;
                const nf = Array.isArray(p.funktionen) ? p.funktionen.length : 0;
                return (
                  <li key={p.profil_id}>
                    <button type="button" className={`tb-person-karte tb-lz-person ${farbKlasse(p)}`.trim()} data-profil={p.profil_id}
                      aria-current={an ? "true" : undefined} onClick={() => waehlen(p.profil_id)}>
                      <span className={`tb-monogramm tb-lz-mono ${farbKlasse(p)}`.trim()} aria-hidden="true">{monogramm(n)}</span>
                      <span className="tb-lz-person-text">
                        <span className="tb-person-name">{n}</span>
                        {nf ? <span className="tb-lz-person-unter">{nf} {nf === 1 ? tt("Funktion") : tt("Funktionen")}</span> : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </nav>
        <div className="tb-lz-bericht">
          {gewaehlt ? (
            <>
              <div className="tb-werkzeug tb-lz-zurueck">
                <button type="button" className="tb-knopf tb-knopf--leise" data-anker="tagesbericht.leser.andere" onClick={() => waehlen(null)}>{tt("‹ Andere Person")}</button>
                {/* M8 heute (clé design, posé par TagesberichteTeam pour le Bericht du jour) : « Weiter » ouvre le Bericht du
                    jour suivant sans revenir au choix ; au bout, une ligne. Absent : la barre d'hier. */}
                {weiter && weiter.onWeiter ? (
                  <button type="button" className="tb-knopf tb-knopf-prim tb-heute-weiter" data-anker="tagesbericht.leser.weiter" onClick={weiter.onWeiter}>
                    {tt("Weiter")}: {weiter.name} <span aria-hidden="true">›</span>
                  </button>
                ) : weiter && weiter.ende ? (
                  <span className="tb-heute-ende" data-anker="tagesbericht.leser.weiter-ende">{tt("Alle Berichte von heute durchgesehen")}</span>
                ) : null}
                {/* HOTFIX 27.11 (clé design ; posé par TagesberichteTeam, leitung) : « Aufgaben bearbeiten » ouvre le Stamm sur les
                    Funktionen de la personne lue. Absent : la barre d'hier. */}
                {onAufgaben ? (
                  <button type="button" className="tb-knopf tb-lz-aufgaben" data-anker="tagesbericht.leser.aufgaben" onClick={() => onAufgaben(aktiv)}>
                    {tt("Aufgaben bearbeiten")}
                  </button>
                ) : null}
                {telefon ? <AaMenue /> : null}
              </div>
              {tagesberichtDatenschutzAn() ? (
                <LeserMitSchwaerzen key={vueKey} profil={aktiv} nurLesen nameAnzeige={name} bandMelden={false} datum={datum || undefined} ansicht={ansicht || undefined} />
              ) : (
                <MeinTagesbericht key={vueKey} profil={aktiv} nurLesen nameAnzeige={name} bandMelden={false} datum={datum || undefined} ansicht={ansicht || undefined} />
              )}
            </>
          ) : (
            <div className="tb-lz-leer">
              <span className="tb-lz-leer-zeichen" aria-hidden="true">¶</span>
              <p className="tb-lz-leer-titel">{tt(wahlFrage())}</p>
              <p className="tb-lz-leer-text">{tt(dialogAn() ? LEER_TEXT.mitDialog : LEER_TEXT.grund)}</p>
            </div>
          )}
        </div>
      </section>
    );
  }

  if (gewaehlt) {
    const name = personAnzeige(gewaehlt, namen);
    return (
      <section className="tb-tag" aria-label={tt("Tagesbericht lesen")} data-anker="tagesbericht.leser">
        {/* TB.2 : UN seul en-tête — celui de MeinTagesbericht (nameAnzeige + « Nur lesen » + Jahr/Monat/KW/Tag).
            Ici, seulement le retour au choix, que la vue lue n'offre pas. */}
        <div className="tb-werkzeug">
          <button type="button" className="tb-knopf" data-anker="tagesbericht.leser.andere" onClick={() => waehlen(null)}>{tt("‹ Andere Person")}</button>
        </div>
        {tagesberichtDatenschutzAn() ? (
          <LeserMitSchwaerzen key={`${aktiv}|${datum || ""}|${ansicht || ""}`} profil={aktiv} nurLesen
            nameAnzeige={name} bandMelden={false} datum={datum || undefined} ansicht={ansicht || undefined} />
        ) : (
          <MeinTagesbericht key={`${aktiv}|${datum || ""}|${ansicht || ""}`} profil={aktiv} nurLesen
            nameAnzeige={name} bandMelden={false} datum={datum || undefined} ansicht={ansicht || undefined} />
        )}
      </section>
    );
  }

  return (
    <section className="tb-personen" aria-label={tt("Person wählen")} data-anker="tagesbericht.leser.wahl">
      <p className="tb-hinweis">{laden ? tt("Personen werden geladen …") : liste.length ? tt(wahlFrage()) : fehler ? String(fehler) : tt("Keine Personen mit Tagesbericht in diesem Zeitraum.")}</p>
      {liste.map((p) => {
        const name = personAnzeige(p, namen);
        return (
          <button key={p.profil_id} type="button" className={`tb-person-karte ${farbKlasse(p)}`.trim()}
            data-profil={p.profil_id} onClick={() => waehlen(p.profil_id)}>
            <span className={`tb-monogramm ${farbKlasse(p)}`.trim()} aria-hidden="true">{monogramm(name)}</span>
            <span className="tb-person-name">{name}</span>
          </button>
        );
      })}
    </section>
  );
}
