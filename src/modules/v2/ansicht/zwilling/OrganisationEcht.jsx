// ============================================================
//  V2 · concept §11 (l. 831, l. 859, l. 868) · OrganisationEcht.jsx — le mode « Organisation » du Digitaler Zwilling : le tableau des
//  quinze profils du bureau, rapproché des droits RÉELLEMENT configurés. Monté par V2Zwilling.jsx SEULEMENT sous
//  concept:v2_profile15_ecran_1220 (AUS : le mode d'hier, à l'octet) et concept:v2_echte_daten_1217 AN. Lecture seule : rien n'est
//  écrit, aucune permission n'est créée. Sources : la table des droits lue par l'app (lib/rechteSpeicher.js) ; comptes, personnes,
//  absences et plages de travail ne sont lus par aucune source de l'app → « nicht gelesen » / « nicht gemessen », jamais 0.
//  Données injectables (`daten`) : bancs. Aucun id technique, aucun montant, aucun motif d'absence, aucune ville à l'écran.
// ============================================================
import { useEffect, useState, useSyncExternalStore } from "react";   import { organisation1220An, bueroAntwortLesen, kontenAusBuero, zeilenMitKonten } from "./organisationKonten1220.js";   // P-INNEN-ORGANISATION (fix:planspiel_innen_organisation_1220, AUS : aucun appel)
import { tt } from "../../../../i18n.js";
import { verlaufAkteur } from "../../../../lib/akteurKarte.js";
import { rechteTabelle, rechteAbonnieren, rechteStand } from "../../../../lib/rechteSpeicher.js";
import { PROFIL_IDS } from "../../arbeit/profile15.js";
import { organisationBild, kapazitaetText, NICHT_GELESEN, NICHT_GEMESSEN } from "../../arbeit/organisation.js";

const zahl = (n, wort) => `${n} ${wort}`;

function Zeile({ z }) {
  const k = z.konten;
  const rechte = z.rechte.stand === "konfiguriert" ? zahl(z.rechte.ansichten, "Ansichten konfiguriert")
    : z.rechte.stand === "ohne Ansicht" ? "ohne Ansicht konfiguriert" : z.rechte.stand === "nicht gelesen" ? "Rechte nicht gelesen" : "kein Profil in der Rechtematrix";
  return (
    <article className="v2e-karte" data-profil={z.profil} data-org-zeile="">
      <h3>{z.name}</h3>
      <p>{tt(z.frage)}</p>
      <p className="v2e-leise">{tt("Erste Aktion")}: {tt(z.ersteAktion)}</p>
      <div className="v2z-feld" data-org-ergebnisse="">
        {z.ergebnisse.map((e) => (
          <div key={e.key} className="v2z-zeile"><span>{tt(e.label)} ({tt(e.einheit)})</span>
            <span className="v2e-leise">{e.wert == null ? tt(e.stand === "nicht gelesen" ? NICHT_GELESEN : NICHT_GEMESSEN) : e.wert}</span></div>
        ))}
      </div>
      <div className="v2z-feld" data-org-vier="">
        <div className="v2z-zeile"><span>{tt("Profil")}</span><span className="v2e-leise" data-org-rechte="">{tt(rechte)}</span></div>
        <div className="v2z-zeile"><span>{tt("Konten")}</span><span className="v2e-leise" data-org-konten="">{k.konten == null ? tt(NICHT_GELESEN) : k.konten}</span></div>
        <div className="v2z-zeile"><span>{tt("Personen")}</span><span className="v2e-leise" data-org-personen="">{k.personen == null ? tt(NICHT_GELESEN)
          : `${k.personen}${k.mehrfach ? ` · ${zahl(k.mehrfach, "mit mehreren Funktionen")}` : ""}`}</span></div>
        {k.besetzt != null ? <div className="v2z-zeile"><span>{tt("Funktion besetzt")}</span><span className="v2e-leise" data-org-besetzt="">{tt(k.besetzt ? "ja" : "nein")}</span></div> : null}
        <div className="v2z-zeile"><span>{tt("Kapazität aus Arbeitszeiten")}</span><span className="v2e-leise" data-org-kapazitaet="">{tt(kapazitaetText(z.kapazitaetMin))}</span></div>
      </div>
      {z.hinweis ? <p className="v2e-leise">{tt(z.hinweis)}</p> : null}
    </article>
  );
}

/** Le mode n'existe que pour les quinze profils du bureau (jamais pour un Mitarbeiter ni sans profil). */
export const organisationErlaubt = () => PROFIL_IDS.includes(String((verlaufAkteur() || {}).drole || ""));

export function OrganisationEcht({ daten = null }) {
  useSyncExternalStore(rechteAbonnieren, rechteStand, rechteStand);
  const [kj1220, setKj1220] = useState(null);   // P-INNEN-ORGANISATION : les comptes par profil (lecture de l'écran Büro) ; AUS ou `daten` (bancs) : jamais lu
  useEffect(() => { if (daten || !organisation1220An() || !organisationErlaubt()) return undefined; let lebt = true; bueroAntwortLesen().then((r) => { if (lebt) setKj1220(kontenAusBuero(r, PROFIL_IDS)); }); return () => { lebt = false; }; }, [daten]);
  if (!organisationErlaubt()) return <div className="v2e-karte" data-anker="v2.organisation"><p className="v2e-leise">{tt("Keine Berechtigung")}</p></div>;
  const d = daten || {};
  const b = organisationBild({ tabelle: d.tabelle !== undefined ? d.tabelle : rechteTabelle(), konten: d.konten ?? null, abwesend: d.abwesend ?? null, plagen: d.plagen ?? null, zeitraum: d.zeitraum ?? null });
  return (
    <div data-anker="v2.organisation">
      <div className="v2e-karte">
        <h3>{tt("Die fünfzehn Profile des Büros")}</h3>
        <p className="v2e-leise" data-org-text="">{tt(b.text)}</p>
        <p className="v2e-leise">{tt("Funktion, Profil, Konto und Person sind vier verschiedene Dinge: mehrere Konten können ein Profil tragen, eine Person kann mehrere Funktionen ausüben, und fällt ein Titular aus, bleibt die Funktion bestehen, solange ein anderes Konto sie trägt.")}</p>
        <p className="v2e-leise">{tt("Kapazität wird aus den Arbeitszeiten abgeleitet (höchstens 10 Std. pro Tag), nie aus der Zahl der Regeln. Ohne gelesene Arbeitszeiten: nicht gemessen.")}</p>
      </div>
      {zeilenMitKonten(b.zeilen, kj1220).map((z) => <Zeile key={z.profil} z={z} />)}
    </div>
  );
}
