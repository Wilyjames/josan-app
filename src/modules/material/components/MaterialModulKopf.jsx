// ============================================================
//  03.11.2026 · Der Kopf des Moduls Material und seine vier Bereiche
//  (matBereiche.js). Liest nur, was MaterialView schon gerechnet hat.
// ============================================================
import { tt } from "../../../i18n.js"; import MaterialZwillingPanel from "../../zwillingRegler/verhalten/MaterialZwilling.jsx"; /* Z1 F5b (13.12) : zwilling:modul_verhalten_1213 */ import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; import { MATERIAL_KEY } from "../repository.js";   // Z1 audit-fix 13.12 : inventaire non lu → ni « 0 Artikel » ni silence
import ModulKopf from "../../gemeinsam/ModulKopf.jsx"; import FallEinheiten from "./FallEinheiten.jsx";   // audit 10.4 E-7 : concept:v2_audit_10_4_1219 (AUS : rien)
import ModulBereiche from "../../gemeinsam/ModulBereiche.jsx";
import { bereichVonSeg } from "../../gemeinsam/modulBereiche.js";
import { enteteVueAn, useModulBandMelden } from "../../gemeinsam/enteteModell.js";   // n°1058-a · ui:entete_alle_1123 : sous AN, les Bereiche passent dans la bande du Ressort (modèle Personal)
import { MAT_BEREICHE, MAT_REITER_LABEL, rueckgabenInPruefung, artikelUnterMindest } from "../matBereiche.js";
import { useEffect, useMemo } from "react";
import { matZielHoeren, matZielNehmen } from "../matZiel.js";   // 05.12 · M12 lot 3 D9 : la cloche Mietmaterial ouvre l'onglet (clé fuhrpark:glocke_lot3_1205 ; AUS : rien n'est déposé)
import { useProjekteFuerEnde } from "../useProjekteFuerEnde.js";   // 14.11 · train 42 : la clôture du projet termine la Baustelle (interrupteur AUS)
import { DAYS_S } from "../../../lib/dates.js";
// 09.11.2026 · SUCHE-MODULE L2b : la recherche du module, sous ses Bereiche (positions de la semaine, Artikel).
import SucheKopf from "../../suche/SucheKopf.jsx";
import MaterialWocheRecap from "./MaterialWocheRecap.jsx";   // 11.11 HOTFIX-FLOTTE point 4
import MaterialPostfach from "./MaterialPostfach.jsx"; import KopfWocheMaterial from "./KopfWocheMaterial.jsx";   // BA-05 E-02
import { zuSchirm } from "../../suche/ziel.js";
import { materialSuchQuellen } from "../sucheQuellen.js";
import { mieteHeute } from "../miete.js";
import { mieteEndeLeser, mieteKennzahlenVoll } from "../mieteEnde.js";   // 11.11 · décision Mietmaterial (ii)/(iii) : le même leser que l'onglet
// Das Mietmaterial-Schirm reist im Stück dieses Kopfs (App.jsx lädt ihn von hier) : kein eigenes Asset, die Grenze MAX_ASSETS (public/sw.js) bleibt.
export { default as MaterialMiete } from "./MaterialMiete.jsx";   // 10.11.2026 · Mietmaterial : les retours dus comptent sur la carte du Bereich

export default function MaterialModulKopf({ seg, setSeg, mat = {}, engpass = [], total = 0, wocheText = "", week = null, weeks = [], stammdaten = null, drole = "" }) {
  const suchQuellen = useMemo(() => materialSuchQuellen({ week, inventar: mat.inventar, label: { tag: (i) => tt(DAYS_S[i] || "") },
    oeffnen: (ziel, k) => { setSeg(ziel); zuSchirm("material", k, { aktuelleView: "material" }); } }), [week, mat.inventar, setSeg]);
  useEffect(() => { const nimm = () => { const z = matZielNehmen(); if (z) setSeg(z); }; nimm(); return matZielHoeren(nimm); }, [setSeg]);   // D9 lot 3
  const pruef = rueckgabenInPruefung(mat.rueckgaben);
  const knapp = (engpass || []).length;
  const unterMindest = artikelUnterMindest(mat.inventar, mat.bewegungen);   // BA-05 · C4 : le disponible, comme le tableau (lagerInventar(…, { bewegungen }))
  const artikel = (mat.inventar || []).length; const lf = useLeseFehler(MATERIAL_KEY); const nichtGelesen = !!mat.fehler || (!!lf && !artikel);   // Z1 audit-fix 13.12
  // relecture C7 : le même juge que l'onglet (MaterialMiete) — « Baustelle beendet » compte aussi dans l'en-tête.
  const mieteHeuteTag = mieteHeute();
  const projekte = useProjekteFuerEnde();   // 14.11 · train 42 : AUS → null, rien n'est lu
  const mieteEnde = useMemo(() => mieteEndeLeser(weeks, stammdaten, mieteHeuteTag, projekte), [weeks, stammdaten, mieteHeuteTag, projekte]);
  const mieteFaellig = mieteKennzahlenVoll(mat.miete || [], mieteHeuteTag, mieteEnde).faellig;
  const satz = [`${total} ${tt("Positionen")}`, knapp ? `${knapp} ${tt("Engpässe")}` : "", pruef ? `${pruef} ${tt(pruef === 1 ? "Rückgabe zu prüfen" : "Rückgaben zu prüfen")}` : "",
    nichtGelesen ? tt("Inventar nicht gelesen") : `${artikel} ${tt("Artikel im Inventar")}`].filter(Boolean).join(" · ");
  const modell = enteteVueAn("material");   // n°1058-a : AN → ni scène ni ModulBereiche ; la bande porte les 5 Bereiche (cibles des gros boutons : ar/woche → Planung, miete → Mietmaterial, verfolgung → QR)
  useModulBandMelden("material", modell ? { bereiche: MAT_BEREICHE, aktiv: bereichVonSeg(MAT_BEREICHE, seg, "planung"), onWahl: setSeg, zahlReiter: { planung: [{ seg: "woche", n: knapp }, { seg: "ar", n: pruef }], lager: [{ seg: "bestand", n: unterMindest }], miete: [{ seg: "miete", n: mieteFaellig }] } } : null);
  return (<><MaterialZwillingPanel mat={mat} weeks={weeks} zuSeg={setSeg} seg={seg} /><FallEinheiten weeks={weeks} mat={mat} zuSeg={setSeg} />
    {modell ? null : <><ModulKopf anker="material" ueber={`${tt("Material")}${wocheText ? ` · ${wocheText}` : ""}`} titel="Material" satz={satz}
      kennzahl={{ wert: total, label: "Positionen" }}
      aktionen={[
        pruef > 0 && { text: `${pruef} ${tt(pruef === 1 ? "Rückgabe prüfen" : "Rückgaben prüfen")} →`, onClick: () => setSeg("ar"), anker: "material.kopf-rueckgaben" },
        knapp > 0 && { text: `${knapp} ${tt("Engpässe ansehen")}`, onClick: () => setSeg("woche"), art: pruef > 0 ? "ghost" : "dark", anker: "material.kopf-engpass" },
        mieteFaellig > 0 && { text: `${mieteFaellig} ${tt(mieteFaellig === 1 ? "Mietrückgabe fällig" : "Mietrückgaben fällig")} →`, onClick: () => setSeg("miete"), art: "ghost", anker: "material.kopf-miete" },
        { text: tt("QR-Verfolgung"), onClick: () => setSeg("verfolgung"), art: "ghost", anker: "material.kopf-qr" },
      ]} />
    <ModulBereiche anker="material" bereiche={MAT_BEREICHE} aktiv={bereichVonSeg(MAT_BEREICHE, seg, "planung")} onWahl={setSeg}
      reiterLabel={MAT_REITER_LABEL} zahlen={{ planung: knapp + pruef, lager: unterMindest, miete: mieteFaellig }}
      /* G4 (P100, décision M4 du 14.11) : la pastille dit la SOMME des n, et le clic ouvre le premier seg qui a n > 0.
         « planung » additionne deux onglets — les Engpässe sont sur `woche`, les Rückgaben à prüfen sur `ar` — d'où la liste ORDONNÉE.
         Sous la clé AUS (`ui:bereich_pastille_ziel`, portée par ModulBereiche), cette prop n'est pas lue : `zahlen` reste le compte d'aujourd'hui. */
      zahlReiter={{ planung: [{ seg: "woche", n: knapp }, { seg: "ar", n: pruef }], lager: [{ seg: "bestand", n: unterMindest }], miete: [{ seg: "miete", n: mieteFaellig }] }} /></>}
    {nichtGelesen && <LeseFehlerHinweis fehler onErneut={mat.refresh} quelle={MATERIAL_KEY} />}<SucheKopf modulId="material" quellen={suchQuellen} views={["material"]} view="material" label={tt("Material durchsuchen")}
      platzhalter={tt("Material, Baustelle, Standort oder Artikel suchen")} kurz={tt("Material durchsuchen")} />
    {/* 11.11.2026 · HOTFIX-FLOTTE point 4 — LE RÉCAPITULATIF DE LA SEMAINE.
        OU IL VIT, ET POURQUOI LÀ. Il mériterait son propre Reiter, mais un
        Reiter neuf demande DEUX lignes hors de mes jetons : le bouton du
        bandeau dans `src/legacy/App.jsx` (tenu par A.hotfix-bureau) et la
        règle de masque `.mat-mod[data-mat-seg="…"]` de la feuille — le banc
        `material-bereiche.test.js` exige les deux. Les lignes exactes sont
        parties en FAUTE à A ; dès qu'elles sont posées, ce bloc se déplace
        sous `seg === "wochenrecap"` et perd son pli.
        En attendant il s'ouvre sur « Lage & Analyse » — le Bereich qui dit
        déjà « was es kostet » —, REPLIÉ par défaut : l'écran existant garde
        sa première impression, et personne n'attend le hotfix pour lire la
        semaine. Ce composant est monté sur chaque page du module et porte
        déjà `mat`, `weeks` et `week` : aucune ligne d'App.jsx n'est requise.
        Lecture seule, montants derrière `mieteGeldSicht`. */}
    {/* BA-05 E-02 (11.11.2026) — le Material-Postfach (Wortlaut 525), replié, sur chaque page du module : même voie que le Wochenrückblick, aucune ligne d'App.jsx. */}
    <MaterialPostfach mat={mat} engpass={engpass} weeks={weeks} stammdaten={stammdaten} drole={drole} onOeffnen={setSeg} />
    <KopfWocheMaterial seg={seg} week={week} />{seg === "lage" && <MaterialWocheRecap mat={mat} weeks={weeks} week={week} drole={drole} klappbar />}
  </>);
}
