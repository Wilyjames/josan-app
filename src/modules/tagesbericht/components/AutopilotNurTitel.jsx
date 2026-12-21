// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — « Mein digitaler Zwilling » : les étapes paie/geld servies à mon profil, en TITRE SEUL.
//  Le serveur ne rend `schritte_nur_titel` que sous zwilling:autopilot_1214 (migration 20261214120300) ; AUS : jamais monté.
//  Aucun geste, aucune Frist, aucune donnée de paie : l'étape reste humaine et se traite dans son écran.
//  Langage premium commun (Zp*, jetons de l'app, échelle --fs-*) ; textes allemands ; aucun nom, aucun id.
// ============================================================
import { tt } from "../../../i18n.js";
import { ZpStil, ZpKarte, ZpKopf, ZpListe, ZpZeile } from "../../zwillingRegler/premium/Teile.jsx"; import { schritteLabel } from "../../../lib/hotfixChiffresZwilling1215.js";   // REPRISE 15.12 hotfix:chiffres_zwilling_1215 (Z-05)

export const NUR_TITEL_TEXT = Object.freeze({
  marke: "Bleibt bei dir",
  titel: "Schritte, die eine Person entscheidet",
  satz: "Lohn und Geld laufen nicht automatisch. Bearbeite sie in ihrem Bereich.",
  lohn: "Lohn",
  geld: "Geld",
});

export default function AutopilotNurTitel({ schritte = null }) {
  const liste = Array.isArray(schritte) ? schritte.filter((x) => x && typeof x === "object") : [];
  if (!liste.length) return null;
  const T = NUR_TITEL_TEXT;
  return (
    <div className="zp" data-anker="mein-zwilling.nur-titel">
      <ZpStil />
      <ZpKarte ton="akzent" label={tt(T.titel)}>
        <ZpKopf marke={tt(T.marke)} titel={tt(T.titel)} satz={tt(T.satz)} klein zahl={{ wert: liste.length, label: tt(schritteLabel("Schritte", liste.length)) }} />
        <ZpListe label={tt(T.titel)}>
          {liste.map((x) => (
            <ZpZeile key={String(x.schluessel || `${x.name}#${x.nr}`)} titel={String(x.titel || x.name || "")}
              meta={`${String(x.name || "")} · ${tt("Schritt")} ${x.nr} ${tt("von")} ${x.anzahl}`}
              rechts={<span className="zp-chip" data-ton={x.klasse === "paie" ? "warn" : "akzent"}>{tt(x.klasse === "paie" ? T.lohn : T.geld)}</span>}
              data-klasse={x.klasse === "paie" ? "lohn" : "geld"} />
          ))}
        </ZpListe>
      </ZpKarte>
    </div>
  );
}
