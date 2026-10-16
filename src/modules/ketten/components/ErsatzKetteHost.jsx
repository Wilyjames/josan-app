// ============================================================
//  02.10.2026 · CONCEPT SMART v1, §6 (Wortlaut 368 ; 268, 290, 340) — L HÔTE DE
//  « ERSATZ VORBEREITEN ».
//
//  LE CONSTAT. La mission S3 a livré la chaîne et son écran le 01.10, sans
//  droit de toucher App.jsx : « les lignes que App.jsx doit recevoir sont dans
//  le rapport ». Personne ne les a posées. L écran existait, aucun utilisateur
//  ne pouvait l ouvrir : la sixième dimension du concept n avait pas d écran.
//
//  CE CONTENEUR NE DÉCIDE RIEN. Il relie l écran (`ErsatzVorbereiten`) à la
//  porte (`kettenRepository`) : chaque geste de l écran est un appel, chaque
//  réponse remplace l état, et le dossier se relit après chaque geste. Les
//  candidats viennent de l appelant (le Planungsassistent du Wochenplan), la
//  planifiabilité aussi (la porte `tuer` du Kasten) : rien n est recalculé ici.
//
//  UN REFUS SE MONTRE. Une réponse qui porte `refus` est dite par son texte ;
//  elle ne ferme pas la fenêtre et ne passe jamais pour un succès.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import ErsatzVorbereiten from "./ErsatzVorbereiten.jsx";
import { kettenRepository, ketteId } from "../../../lib/ketten/repository.js";
import { KETTE_ABWESENHEIT, kandidatenLage } from "../../../lib/ketten/abwesenheit.js";

const refusText = (r) => (r && r.refus && (r.refus.text || r.refus.code)) || "";

export default function ErsatzKetteHost({
  kontext, woche = null, befund = null, drole = null, von = null,
  // 02.10.2026 · la MÊME porte sert la fin de chantier : seul le code change.
  ketteCode = KETTE_ABWESENHEIT, titel = null,
  // 07.10.2026 · clause 385 : le geste qui ouvre le dossier d une chaîne à
  // tâches se nomme selon la chaîne (« Aufnahme starten »…). Défaut : celui
  // de la fin de chantier, inchangé.
  oeffnenLabel = "Abschluss vorbereiten",
  darfEingeplant = null, onWoche = null, onSchliessen = null, toast = null,
}) {
  const [vorschau, setVorschau] = useState(null);
  const [kette, setKette] = useState(null);
  const [dossier, setDossier] = useState(null);
  const [fehler, setFehler] = useState("");
  // Les candidats sont ceux du Planungsassistent (`kandidatenBefund`), mis en
  // forme par la chaîne : `null` reste « nicht bewertet », jamais « personne ».
  // La disponibilité déclarée n est pas lue ici : elle se dit non évaluée.
  const ende = ketteCode !== KETTE_ABWESENHEIT;
  // La fin de chantier n a pas de candidat : elle n en cherche aucun.
  const kandidaten = useMemo(() => (ende ? null : kandidatenLage(befund)), [ende, befund]);

  const sag = useCallback((r) => {
    const t = refusText(r);
    setFehler(t);
    if (t && typeof toast === "function") toast(tt(t), "warn");
    return !t;
  }, [toast]);

  const dossierLesen = useCallback(async (id) => {
    if (!id) { setDossier(null); return; }
    const d = await kettenRepository.dossierStand({ ketteId: id });
    setDossier(d && !d.refus ? d : null);
  }, []);

  // Le contexte arrive comme un objet NEUF à chaque rendu de l hôte : l effet
  // dépend de sa forme, sinon il relirait la porte sans fin.
  const kontextSchluessel = JSON.stringify(kontext || {});
  // ------------------------------------------------------------
  //  S139-2 (BUGS-947) — LE DOSSIER DE LA SCHICHT D AVANT RESTAIT A L ECRAN,
  //  ET SON IDENTIFIANT PILOTAIT LES GESTES DE LA NOUVELLE.
  //
  //  L effet d ouverture n appelait `setKette` QUE lorsque `holen` trouvait une
  //  chaine. Pour un contexte neuf qui n en a pas, l ancienne `kette` et son
  //  `dossier` restaient affiches — et c est `kette.id` qui part dans `onJa`,
  //  `onSchrittAusfuehren` et `onSchrittZurueckziehen`. Un oui donne devant
  //  l ecran d une Schicht partait sur le dossier d une AUTRE.
  //
  //  LA REMISE A ZERO SE FAIT AU RENDU, et non dans l effet : dans l effet, elle
  //  n arriverait qu apres la lecture de la porte, et un clic dans cette fenetre
  //  irait encore au mauvais dossier. Au rendu, l ecran ne montre jamais le
  //  dossier d un autre contexte, pas meme un instant. (C est aussi la forme que
  //  la regle `react-hooks/set-state-in-effect` de la maison impose.)
  // ------------------------------------------------------------
  const [lageGesehen, setLageGesehen] = useState(`${ketteCode}|${kontextSchluessel}`);
  if (`${ketteCode}|${kontextSchluessel}` !== lageGesehen) {
    setLageGesehen(`${ketteCode}|${kontextSchluessel}`);
    setKette(null); setDossier(null); setFehler("");
  }
  // À l ouverture : la prévisualisation (le §10 en fait la condition du oui),
  // et le dossier déjà ouvert pour CETTE Schicht et CETTE personne absente.
  useEffect(() => {
    let lebt = true;
    (async () => {
      const v = await kettenRepository.vorschau({ kette: ketteCode, drole });
      if (lebt) setVorschau(v && !v.refus ? v : null);
      const id = ketteId(ketteCode, JSON.parse(kontextSchluessel));
      const da = await kettenRepository.holen(id);
      if (!lebt) return;
      if (da && !da.refus) { setKette(da); await dossierLesen(da.id); }
      else { setKette(null); setDossier(null); }   // S139-2 : rien ici, rien a l ecran
    })().catch((e) => console.warn("[kette] Hôte", e));
    return () => { lebt = false; };
  }, [kontextSchluessel, ketteCode, drole, dossierLesen]);

  // S139-3 (BUGS-947) : les gestes n avaient aucun verrou. Un double clic
  //  envoyait DEUX appels a la porte — le magasin en refuse ou en ignore le
  //  second (les clefs d execution sont idempotentes), mais l ecran ne le
  //  retenait pas, et l utilisateur voyait passer un refus pour un geste qu il
  //  croyait unique. Un seul geste a la fois, et le bouton le dit par `busy`.
  const [laeuft, setLaeuft] = useState(false);
  const mitVerrou = (fn) => (fn ? async (...a) => {
    if (laeuft) return;
    setLaeuft(true);
    try { await fn(...a); } finally { setLaeuft(false); }
  } : null);

  const nachGeste = async (r) => {
    if (!sag(r)) { if (r && r.kette) setKette(r.kette); return; }
    if (r && r.kette) { setKette(r.kette); await dossierLesen(r.kette.id); }
    if (r && r.woche && typeof onWoche === "function") onWoche(r.woche);
  };

  const id = kette ? kette.id : null;
  return (
    <div className="kf-host" data-anker="kette.host">
      <div className="kf-item-h">
        <b className="kf-item-t">{tt(titel || "Ersatz vorbereiten")}</b>
        {typeof onSchliessen === "function" && (
          <button type="button" className="btn-ghost sm" data-anker="kette.host-schliessen"
            aria-label={tt("Schließen")} title={tt("Schließen")} onClick={onSchliessen}>✕</button>)}
      </div>
      {!!fehler && <div className="kf-item rot" data-anker="kette.host-refus"><div className="kf-item-g">{tt(fehler)}</div></div>}
      {/* La fin de chantier s ouvre par un geste nommé : poser le dossier ne
          fait encore rien, chaque étape attend SON oui. */}
      {ende && !kette && (
        <div className="kf-item" data-anker="kette.dossier-oeffnen">
          <button type="button" className="btn-prim" disabled={laeuft}
            onClick={mitVerrou(async () => nachGeste(await kettenRepository.vorbereiten({
              kette: ketteCode, kontext, von, drole })))}>{tt(oeffnenLabel)}</button>
        </div>)}
      <ErsatzVorbereiten titel={titel}
        kontext={kette ? kette.kontext : kontext} vorschau={vorschau} kandidaten={kandidaten}
        kette={kette} dossier={dossier}
        onErsatzWaehlen={ende ? null : mitVerrou(async (name) => nachGeste(await kettenRepository.vorbereiten({
          kette: KETTE_ABWESENHEIT, kontext: { ...kontext, ersatz: name }, von, drole })))}
        onStart={id && !ende ? mitVerrou(async () => nachGeste(await kettenRepository.starten({ ketteId: id, von, drole }))) : null}
        onJa={id ? mitVerrou(async (code) => nachGeste(await kettenRepository.freigeben({ ketteId: id, schritte: [code], von, drole }))) : null}
        onSchrittAusfuehren={id ? mitVerrou(async (code) => nachGeste(await kettenRepository.schrittAusfuehren({
          ketteId: id, schritt: code, von, drole, woche, darfEingeplant }))) : null}
        onSchrittZurueckziehen={id ? mitVerrou(async (code) => nachGeste(await kettenRepository.schrittZurueckziehen({
          ketteId: id, schritt: code, grund: tt("Zurückgezogen"), von, drole, woche }))) : null}
      />
    </div>
  );
}
