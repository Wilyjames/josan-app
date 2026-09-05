// ============================================================
//  S88 — LE BANDEAU « NEUE VERSION VERFÜGBAR ».
//
//  L'écran qui manquait. Avant lui, un déploiement était un fait SUBI :
//  le Service Worker prenait la main (`skipWaiting` dans `install`), un
//  chunk disparu faisait tomber l'écran, la page se rechargeait, et la
//  saisie en cours partait avec. Personne n'avait rien vu venir, personne
//  n'avait rien dit — pas même une ligne à l'écran.
//
//  Ici, trois états et rien d'autre (`neue-version.js`, `bannerZustand`) :
//   · "angeboten"  — la version neuve attend, un bouton la fait entrer ;
//   · "vorgemerkt" — acceptée PENDANT une saisie : elle attend la fin, et
//                    le bandeau le dit (sinon le clic paraît perdu) ;
//   · "uebernimmt" — le mot part au Service Worker, la page recharge une
//                    fois qu'il a réellement pris la main.
//
//  Il ne se ferme pas tout seul et ne bloque rien : c'est un bandeau, pas
//  une porte. « Später » le retire jusqu'au prochain chargement.
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import {
  bannerZustand,
  beobachteEingaben,
  beobachteNeueVersion,
  saisieLaeuftIrgendwo,
  uebernahmeAusloesen,
} from "../neue-version.js";

export default function NeueVersionBanner({ nav = null, fenster = null }) {
  const [reg, setReg] = useState(null);
  const [angenommen, setAngenommen] = useState(false);
  const [verworfen, setVerworfen] = useState(false);
  const [eingabe, setEingabe] = useState(false);

  // ---- la version qui attend en coulisse ----
  useEffect(() => beobachteNeueVersion({ nav, aufWartend: (r) => setReg(r) }), [nav]);

  // ---- « une saisie est-elle en cours ? » ----
  //  Deux sources : les écrans qui le déclarent, et le DOM (un champ au
  //  focus qui porte du texte). La seconde se relit sur les événements de
  //  frappe — pas de minuterie : un bandeau ne réveille pas le téléphone.
  useEffect(() => {
    const relire = () => setEingabe(saisieLaeuftIrgendwo());
    relire();
    const ab = beobachteEingaben(relire);
    const d = typeof document === "undefined" ? null : document;
    if (d) {
      d.addEventListener("input", relire, true);
      d.addEventListener("focusin", relire, true);
      d.addEventListener("focusout", relire, true);
    }
    return () => {
      ab();
      if (d) {
        d.removeEventListener("input", relire, true);
        d.removeEventListener("focusin", relire, true);
        d.removeEventListener("focusout", relire, true);
      }
    };
  }, []);

  const zustand = bannerZustand({ wartend: !!reg, angenommen, eingabe, verworfen });

  // ---- l'acte : il ne part QUE dans l'état "uebernimmt" ----
  useEffect(() => {
    if (zustand !== "uebernimmt") return;
    uebernahmeAusloesen({ registrierung: reg, nav, fenster });
  }, [zustand, reg, nav, fenster]);

  const annehmen = useCallback(async () => {
    // Décision : elle se pose, avec son motif (la maison ne bascule pas un
    // build sur un clic distrait — S88 : « rien ne se recharge sous ses doigts »).
    const laeuft = saisieLaeuftIrgendwo();
    const ok = await frage({
      titel: tt("Neue Version übernehmen?"),
      text: laeuft
        ? tt("Eine Eingabe läuft noch. Die Aktualisierung wartet, bis du fertig bist — nichts geht verloren.")
        : tt("Die App lädt einmal neu. Deine Sitzung bleibt bestehen."),
      okLabel: laeuft ? tt("Nach der Eingabe aktualisieren") : tt("Jetzt aktualisieren"),
      abbrechenLabel: tt("Später"),
    });
    if (!ok) return;
    setAngenommen(true);
  }, []);

  if (!zustand) return null;

  const vorgemerkt = zustand === "vorgemerkt";
  // 05.09.2026, coquille premium — LA FORME, PAS LE MOT. (1) Le raccourci
  // `font:` posait une PILE DE POLICES A LA MAIN et une taille hors echelle
  // (13px system-ui) : ce bandeau ne parlait pas la langue de la maison, et il
  // echappait au banc parce que le raccourci n'est pas `font-family`.
  // (2) Il flotte : il lui faut les DEUX couches de l'ombre haute, pas une
  // seule (langue §3). (3) Colle a `bottom:12`, il passait sous la barre
  // d'accueil d'un iPhone — le safe-area le remonte. (4) « Später » mesurait
  // 30 px de haut : la loi du pouce demande 44.
  return (
    <div
      className="hint nv-banner"
      role="status"
      data-nv={zustand}
      style={{
        position: "fixed", left: 12, right: 12, zIndex: 2147483000,
        bottom: "calc(12px + env(safe-area-inset-bottom))",
        display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap",
        padding: "10px 14px", borderRadius: 14,
        background: "#0E2436", color: "#fff",
        boxShadow: "0 2px 6px rgba(0,0,0,.30), 0 24px 56px rgba(0,0,0,.38)",
        fontFamily: "inherit", fontSize: "var(--fs-md)", fontWeight: 600, lineHeight: 1.45,
      }}
    >
      <span style={{ fontSize: "var(--fs-xl)" }} aria-hidden="true">⬆</span>
      <span style={{ flex: "1 1 220px" }}>
        {tt("Neue Version verfügbar")}
        <span style={{ display: "block", fontWeight: 400, opacity: 0.8 }}>
          {vorgemerkt
            ? tt("Wird übernommen, sobald deine Eingabe fertig ist.")
            : tt("Deine Eingabe bleibt erhalten — die App wechselt erst, wenn du es sagst.")}
        </span>
      </span>
      {!vorgemerkt && (
        <>
          <button type="button" className="btn-prim" onClick={annehmen}>
            {tt("Jetzt aktualisieren")}
          </button>
          <button
            type="button"
            onClick={() => setVerworfen(true)}
            style={{ background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,.35)", borderRadius: 10, padding: "6px 14px", minHeight: 44, cursor: "pointer", fontFamily: "inherit", fontSize: "var(--fs-md)", fontWeight: 700 }}
          >
            {tt("Später")}
          </button>
        </>
      )}
    </div>
  );
}
