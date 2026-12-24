// ============================================================
//  P1 P37 (train 41, couloir LU, 14.11.2026) — source K1-URLAUB-JAHR du 30.10.2026
//  (Audit 18-H4, Frist 01.01.2027), sous urlaub:jahreswechsel_18h (AUS = rien). LE
//  JAHRESLAUF POUR TOUS, DANS L'ONGLET « URLAUB ».
//
//  Mesuré : seule l'ouverture d'UNE fiche faisait passer UN compte à l'année
//  nouvelle, et seulement s'il avait une poche `genommenJahre`. Tous les
//  autres restaient sur l'an passé : le Mitarbeiter lisait « Urlaubsanspruch
//  2026 · Rest 14 » en février 2027, et le droit de 2027 n'apparaissait jamais.
//
//  Ce bandeau nomme les comptes restés en arrière et offre UN geste humain,
//  avec aperçu (compte par compte : report calculé, jours déjà pris dans
//  l'année nouvelle). DELTA ROT 6525456155 ① : le geste passe par la porte
//  qui existe déjà, `urlaubJahrUebernehmen`, compte après compte — aucune
//  porte d'écriture nouvelle. Chaque appel écrit et trace une fois ; rejoué,
//  le lot ne trouve plus rien à faire. ② : sans les faits lus (lecture
//  échouée comprise), pas de bouton actif.
//  Fichier NEUF : `VerwaltungBereich.jsx` est cité ligne par ligne (1:1).
// ============================================================
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { urlaubKontoAnzeige } from "../logic.js";
import { luAn, LU_SCHALTER } from "../../abwesenheit/luSchalter.js";
import { zuVielGenommen, zuVielSatz } from "../urlaubZuViel1224.js"; import { zahl } from "../urlaubVoraus1223.js"; import { verwaltungRepository } from "../repository.js";   // P1 P37 : la porte existante, appelée avec son 4e argument `opts` (le passe-plat de hooks.js reste celui de Q22)

/** Les Mitarbeiter dont le compte est écrit sur une année ANTÉRIEURE à `jahr`. */
function kontenImVorjahr(mitarbeiter, urlaubKonto, jahr) {
  return (mitarbeiter || []).filter((m) => {
    const k = (urlaubKonto || {})[m.id];
    return !!k && +k.jahr > 0 && +k.jahr < jahr;
  });
}

/** L'aperçu, une ligne par compte — calculé par la MÊME fonction que l'écriture. */
function jahreswechselVorschau(liste, urlaubKonto, jahr, kontoOpts) {
  return liste.map((m) => {
    const a = urlaubKontoAnzeige(urlaubKonto[m.id], new Date(`${jahr}-01-02T12:00:00`), kontoOpts(m.id));
    return `${m.name}: ${a.vonJahr === jahr - 1 ? "" : `${a.vonJahr} → ${jahr} · `}${tt("Übertrag")} ${zahl(+a.konto.uebertrag || 0)}`
      + (+a.konto.genommen ? ` · ${tt("bereits genommen")} ${zahl(+a.konto.genommen)}` : "");
  });
}

export default function UrlaubJahreswechselKnopf({ vw = {}, mitarbeiter = [], now = new Date(), kontoOpts = () => ({}), faktenDa = false, faktenFehler = false, wacheFehler = null, toast, akteur }) {
  // Rendu sans props (banc audit-schirm-rendu) : rien à nommer, rien ne tombe.
  const jahr = (now instanceof Date && !isNaN(now) ? now : new Date()).getFullYear();
  const liste = kontenImVorjahr(mitarbeiter, vw.urlaubKonto, jahr);
  if (!luAn(LU_SCHALTER.JAHRESWECHSEL) || !liste.length || !vw.urlaubJahrUebernehmen) return null;
  const buchen = async () => {
    const zeilen = jahreswechselVorschau(liste, vw.urlaubKonto, jahr, kontoOpts);
    const viel = zuVielGenommen({ mitarbeiter: liste, urlaubKonto: vw.urlaubKonto, now, kontoOpts });
    const ja = await frage({ titel: tt("Jahreswechsel für alle Urlaubskonten buchen?"),
      text: `${liste.length} ${tt("Konten")} → ${jahr}`,
      details: zeilen.slice(0, 15).join("\n") + (zeilen.length > 15 ? `\n… +${zeilen.length - 15}` : "")
        + (viel.length ? `\n\n${zuVielSatz(viel.length, jahr - 1, tt)} ${viel.map((z) => `${z.ma.name}: ${zahl(z.tage)} ${tt(z.tage === 1 ? "Tag" : "Tage")}`).join(", ")}. ${tt("Diese Tage werden nicht von selbst abgezogen. Danach kannst du sie je Person abziehen.")}` : "")
        + "\n\n" + tt("Der Rest des Vorjahres wird vollständig als Übertrag gebucht. Er wird zuerst verbraucht und verfällt nach dem 31.03. (soweit nicht verbraucht), wenn der Mitarbeiter vorher darauf hingewiesen wurde (Hinweis im Konto). Die Tage und der alte Übertrag des Vorjahres bleiben im Konto abgelegt; jeder Wechsel steht im Verlauf."),
      okLabel: tt("Jahreswechsel buchen"), gefahr: false });
    if (!ja) return;
    const wer = (verlaufAkteur() && verlaufAkteur().name) || akteur || "Verwaltung";
    let gebucht = 0;
    try {
      for (const m of liste) {
        const r = await verwaltungRepository.urlaubJahrUebernehmen(m.id, jahr, wer, kontoOpts(m.id));
        if (r && r.gewechselt) gebucht++;
      }
      toast && toast("✓ " + tt("Jahreswechsel gebucht") + ": " + gebucht + " " + tt("Konten"));
    } catch (e) { toast && toast(tt(e.message) + (gebucht ? ` (${gebucht} ${tt("Konten")} ${tt("gebucht")})` : ""), "err"); }
  };
  return (
    <div className="hint orange no-print" role="status" style={{ marginTop: 10 }} data-testid="verwaltung-urlaub-im-vorjahr">
      ⚠ {liste.length} {tt(liste.length === 1 ? "Urlaubskonto steht noch im Vorjahr. Die Liste zeigt es schon im neuen Jahr; gebucht ist der Wechsel noch nicht." : "Urlaubskonten stehen noch im Vorjahr. Die Liste zeigt sie schon im neuen Jahr; gebucht ist der Wechsel noch nicht.")}{" "}
      {!wacheFehler && <button className="btn-ghost sm" data-testid="verwaltung-urlaub-jahreswechsel-alle"
        disabled={!faktenDa} title={faktenDa ? "" : faktenFehler ? tt("Anträge konnten nicht gelesen werden — kein Jahreswechsel ohne die genommenen Tage.") : tt("Anträge werden noch geladen …")}
        onClick={buchen}>↻ {tt("Jahreswechsel")} {jahr} {tt("für alle buchen")}</button>}
    </div>
  );
}
