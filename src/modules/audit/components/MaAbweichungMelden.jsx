// ============================================================
//  QM4 · 01.10.2026 — LA PORTE DU MITARBEITER POUR SIGNALER UN ÉCART.
//
//  CE QUI MANQUAIT, ET QUI LE DISAIT. Le registre des écarts (R13) nomme sept
//  origines, et la deuxième est « Meldung einer Mitarbeiterin oder eines
//  Mitarbeiters ». Le droit existait déjà pour lui : la garde des portes se
//  TAIT devant `drole: "mitarbeiter"`, un mot qui ne figure dans aucun domaine
//  de la matrice (torwache.js). Un droit sans porte n'est pas un droit : il
//  n'avait aucun écran pour l'exercer. Celui-ci est cette porte, et rien
//  d'autre.
//
//  CE QU'IL VOIT ENSUITE, ET CE QU'IL NE VOIT PAS. `nkSichtbarFuer` borne la
//  liste à CE QU'IL A LUI-MÊME SIGNALÉ, par le même chemin que l'écran du
//  Qualitätsmanagement : la borne vit dans le module, jamais dans l'écran. Il
//  ne voit ni l'évaluation, ni les mesures, ni la clôture : ce sont des gestes
//  d'autres domaines, et les onze portes du registre les refusent déjà.
//
//  LA PHOTO EST FACULTATIVE, ET ELLE NE SE FABRIQUE PAS ICI. La porte de
//  saisie du registre ne porte aucun champ de pièce jointe ; l'inventer serait
//  une seconde table de données pour un même fait. L'hôte, qui tient déjà le
//  magasin des fichiers, passe `onFoto` : une fonction qui range l'image et
//  rend son identifiant. Sans cette fonction, LE CHAMP N'EST PAS RENDU — un
//  bouton qui ne mène nulle part est pire qu'un bouton absent. L'identifiant
//  rendu voyage dans `herkunftRef`, la référence d'origine que la porte porte
//  déjà pour un Kontrollbogen ou un Ereignis.
//
//  LE TÉLÉPHONE D'ABORD (étalon 311) : une colonne, cibles de 44 px, aucun
//  défilement horizontal, et le bouton d'envoi dit son motif quand il refuse.
//
//  AUCUN NOMBRE DANS UNE PHRASE : les comptes vivent dans leur pastille.
// ============================================================
import { wortOderWartet } from "../../../lib/ehrlicheRueckmeldung.js"; import { useCallback, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../data/backendFlag.js";

/** P104 (ORDRES-LOT-16 l.241-242) : en Nur-Ansicht, la porte d'écriture disparaît au lieu d'être grisée.
 *  read_from["ma:nur_ansicht_ohne_tuer"] = "an" (data/backendFlag.js#schalterAn). Absent = AUS = l'écran d'aujourd'hui. */
export const NUR_ANSICHT_OHNE_TUER = "ma:nur_ansicht_ohne_tuer";
import DatumFeld from "../../../components/DatumFeld.jsx"; import { uploadsVerbundenAn, abweichungFotoAblegen } from "../../zwillingZustand/uploadsVerbunden1214.js";   // ULTRA 14.12
import { isoDay, berlinTag } from "../../../lib/dates.js";
import { baustelleDesTages, baustellenListe } from "../maMeldung.js";
import {
  nichtkonformitaetenRepository as REGISTER, NK_QK, nkStatus, nkSichtbarFuer,
} from "../../../lib/audit/nichtkonformitaeten.js"; import { nkListeGelesen } from "../../../lib/audit/nkGelesen1226.js";

/** Le mot de chaque état, en allemand ; `tt` le dit dans les cinq autres.
 *  Il ne commande rien : le statut est DÉRIVÉ du dossier par le module. */
const STATUS_WORT = Object.freeze({
  erfasst: "Erfasst",
  bewertet: "Bewertet",
  massnahmen: "Maßnahmen festgelegt",
  korrektur_gemeldet: "Korrektur gemeldet",
  wirksamkeit_geprueft: "Wirksamkeit bestätigt",
  wirksamkeit_fehlgeschlagen: "Maßnahme nicht wirksam",
  geschlossen: "Geschlossen",
});

const txt = (v) => String(v == null ? "" : v).trim();

export default function MaAbweichungMelden({
  me = null, weeks = null, toast = null, nurLesen = false, onFoto = null, jetzt = null,
  // 08.11.2026 · MA-DESIGN (inventaire n°6 et n°34) : `palette` = monté dans la feuille « Abweichung melden » de l'app MA.
  // Cette feuille porte déjà le titre : le formulaire s'ouvre directement, sans répéter le titre ni le bouton d'ouverture,
  // avec les boutons de la palette (.mx-btn line / pri). Abbrechen, comme un envoi réussi, ferme la feuille (onZu).
  palette = false, onZu = null,
}) {
  const qc = useQueryClient();
  const name = txt(me && me.name);
  const maId = txt(me && me.id);   // AUDIT-FIX modB 08.12 (B11) : l'id avant le nom
  const heute = berlinTag(jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date()) || isoDay(new Date());   // AUDIT-FIX modB 08.12 (B12) : le jour de Berlin, pas celui de l'appareil

  const [offen, setOffen] = useState(!!palette);
  const [titel, setTitel] = useState("");
  // `null` = il n a pas touche au champ, et la proposition du jour tient ;
  // une CHAINE VIDE = il l a efface expres. Les confondre rendait le champ
  // inversable : on le vidait, et la proposition revenait aussitot.
  const [ort, setOrt] = useState(null);
  const [wann, setWann] = useState(heute);
  const [beschreibung, setBeschreibung] = useState("");
  const [foto, setFoto] = useState(null); const fotoAblage = typeof onFoto === "function" ? onFoto : (uploadsVerbundenAn() ? abweichungFotoAblegen : null);   // ULTRA 14.12 · zwilling:uploads_verbunden_1214 (AUS : null, comme hier)
  const [busy, setBusy] = useState(false);

  const frage = useQuery({ queryKey: NK_QK, queryFn: () => nkListeGelesen() });
  // LA BORNE EST CELLE DU MODULE. On passe son nom tel que l'hôte le tient ;
  // `nkSichtbarFuer` demande à `akteurPerson` qui c'est, exactement comme la
  // saisie l'a écrit. Sans nom, elle ne rend rien — et c'est le bon sens du
  // tort : on ne montre rien plutôt que tout.
  // 01.10.2026 — LES TROIS ÉTATS SE LISENT SUR LA DONNÉE, PAS SUR L'ÉTAT DE LA
  //  REQUÊTE. `isLoading` et `isError` disent où en est le chargement ; ils ne
  //  disent pas si la liste a été LUE. Un jour où la requête finirait sans
  //  rendre un tableau, l'écran aurait annoncé « tu n'as rien signalé » pour
  //  une liste que personne n'a lue — le quinzième faux vert de la maison.
  //  `gelesen` est donc le FAIT : un tableau est arrivé.
  const gelesen = Array.isArray(frage.data);
  const meine = useMemo(
    () => nkSichtbarFuer(gelesen ? frage.data : [], { drole: "mitarbeiter", person: name }),
    [gelesen, frage.data, name],
  );

  const vorschlag = useMemo(() => baustelleDesTages(weeks, name, heute, maId), [weeks, name, heute, maId]);
  const orte = useMemo(() => baustellenListe(weeks), [weeks]);
  const ortWert = ort === null ? vorschlag : ort;
  const kannSenden = !!txt(titel) && !!txt(ortWert) && !!txt(wann) && !nurLesen;
  const grund = nurLesen ? "Nur-Lese-Modus: nichts wird geschrieben."
    : !txt(titel) ? "Was ist passiert? Dieses Feld ist noch leer."
      : !txt(ortWert) ? "Die Baustelle fehlt." : "Das Datum fehlt.";

  const schliessen = useCallback(() => {
    setOffen(false); setTitel(""); setOrt(null); setWann(heute);
    setBeschreibung(""); setFoto(null);
    if (palette && typeof onZu === "function") onZu();
  }, [heute, palette, onZu]);

  const senden = useCallback(async () => {
    if (!kannSenden || busy) return;
    setBusy(true);
    try {
      // LA PHOTO D'ABORD, ET SON ÉCHEC NE PERD PAS LE SIGNALEMENT. Si l'hôte
      // ne peut pas la ranger, l'écart se signale quand même et le texte le
      // dit : un écart perdu est pire qu'une photo perdue.
      let ref = null;
      if (foto && typeof fotoAblage === "function") {
        try { ref = txt(await fotoAblage(foto)) || null; }
        catch { if (toast) toast(tt("Das Foto konnte nicht abgelegt werden; die Meldung geht trotzdem."), "warn"); }
      }
      const r = await REGISTER.erfassen({
        herkunft: "meldung",
        herkunftRef: ref,
        ziel: { art: "baustelle", id: txt(ortWert), bezeichnung: txt(ortWert) },
        titel: txt(titel),
        // LE JOUR DU FAIT VIT DANS LE TEXTE, parce que la porte ne porte pas de
        // champ pour lui : elle date la SAISIE, pas l'événement. L'écrire
        // ailleurs qu'ici fabriquerait un second champ de date pour un fait.
        beschreibung: [txt(beschreibung), `${tt("Vorfall am")} ${txt(wann)}`].filter(Boolean).join("\n"),
        von: name,
        drole: "mitarbeiter",
      });
      if (r && r.refus) {
        if (toast) toast(tt(r.refus.text || "Die Meldung wurde abgelehnt."), "warn");
        return;
      }
      qc.invalidateQueries({ queryKey: NK_QK });   // Z3 26.12 : gespeichert ist gespeichert ; im Funkloch hielt das Neuladen der Liste den Dialog 30 s offen
      // R3.3 (Inhaber, Etappe 2 point 5) : le meme fait etait deja signale —
      // la Meldung le complete, elle n est pas perdue.
      if (toast) toast(tt(wortOderWartet(r && r.art === "ergaenzt"
        ? "Diese Abweichung war schon gemeldet. Deine Angaben wurden ergänzt."
        : "Abweichung gemeldet. Die Qualitätsstelle sieht sie.", "state:nichtkonformitaeten")));
      schliessen();
    } catch (e) {
      // S093-3 (BUGS-947) : il y avait un `try/finally` SANS `catch`. Si
      //  `erfassen` levait (reseau tombe, magasin muet), le Mitarbeiter voyait
      //  son formulaire se rendre la main sans un mot : il croyait avoir
      //  signale, et la Qualitatsstelle n avait rien. Le panneau RESTE ouvert
      //  (on n appelle pas `schliessen`), pour que le texte tape ne soit pas
      //  perdu avec le message.
      //  Le libelle est celui que la maison emploie deja pour un envoi tombe
      //  (DispoChatFaeden, NotificationBell) : aucune cle neuve.
      console.warn("[ma.abweichung] erfassen", e);
      if (toast) toast(tt("Die Nachricht konnte nicht gesendet werden."), "err");
    } finally { setBusy(false); }
  }, [kannSenden, busy, foto, fotoAblage, toast, ortWert, titel, beschreibung, wann, name, qc, schliessen]);

  return (
    <div className="mam" data-anker="ma.abweichung">
      <div className="mam-kopf">
        <b className="mam-t">{palette ? tt("Gemeldet") : tt("Abweichung melden")}</b>
        <span className="mam-z" data-anker="ma.abweichung.zahl">{gelesen ? meine.length : "–"}</span>{/* AUDIT2-1113 A2-outils-10 : pas lu = pas de zéro inventé */}
      </div>
      <p className="mam-s">
        {tt("Etwas stimmt auf der Baustelle nicht? Melde es hier. Die Qualitätsstelle (QM) bewertet, du musst nichts entscheiden.")}
      </p>

      {/* P104 : sous AN, une action impossible est ABSENTE (règle déjà en prod pour les boutons de Heute) ;
          sous AUS, l'écran d'aujourd'hui, bouton grisé avec son motif. La liste des signalements déjà
          faits se lit dans les deux cas : seul le geste d'écriture disparaît. */}
      {!offen
        ? (nurLesen && schalterAn(NUR_ANSICHT_OHNE_TUER) ? null
          : <button type="button" className={palette ? "mx-btn pri" : "mam-btn mam-btn-stark"} data-anker="ma.abweichung.oeffnen"
            onClick={() => setOffen(true)} disabled={nurLesen}
            title={nurLesen ? tt("Nur-Lese-Modus: nichts wird geschrieben.") : ""}>
            {tt("Abweichung melden")}</button>)
        : (
          <div className="mam-panel" data-anker="ma.abweichung.panel">
            <label className="mam-feld" data-anker="ma.abweichung.was">
              <span className="mam-feld-l">{tt("Was ist passiert?")}</span>
              <input className="mam-inp" type="text" value={titel} maxLength={120}
                onChange={(e) => setTitel(e.target.value)} />
            </label>

            <label className="mam-feld" data-anker="ma.abweichung.wo">
              <span className="mam-feld-l">{tt("Wo?")}</span>
              <input className="mam-inp" type="text" list="mam-orte" value={ortWert}
                onChange={(e) => setOrt(e.target.value)} />
              <datalist id="mam-orte">
                {orte.map((o) => <option key={o} value={o} />)}
              </datalist>
              {/* LE CHANTIER DU JOUR EST UNE PROPOSITION, PAS UNE DÉCISION :
                  il vient de SA Schicht, et il le dit, pour qu'une erreur de
                  plan ne devienne pas une erreur de signalement. */}
              {vorschlag && ort === null
                ? <em className="mam-hint" data-anker="ma.abweichung.wo-quelle">
                  {tt("Aus deiner heutigen Schicht übernommen.")}</em>
                : null}
            </label>

            <label className="mam-feld" data-anker="ma.abweichung.wann">
              <span className="mam-feld-l">{tt("Wann?")}</span>
              <DatumFeld className="mam-inp" value={wann} onChange={(e) => setWann(e.target.value)} />
            </label>

            <label className="mam-feld" data-anker="ma.abweichung.text">
              <span className="mam-feld-l">{tt("Beschreibung")}</span>
              <textarea className="mam-inp" rows={3} value={beschreibung}
                onChange={(e) => setBeschreibung(e.target.value)} />
            </label>

            {typeof fotoAblage === "function"
              ? (
                <label className="mam-feld" data-anker="ma.abweichung.foto">
                  <span className="mam-feld-l">{tt("Foto (freiwillig)")}</span>
                  <button type="button" className={palette ? "mx-btn line" : "mam-btn"} onClick={(e) => e.currentTarget.nextElementSibling.click()}>📷 {tt(foto ? "Anderes Foto wählen" : "Foto hinzufügen")}</button>{/* 24.12 : le champ natif parlait la langue du navigateur */}<input hidden type="file" accept="image/*"
                    onChange={(e) => setFoto((e.target.files && e.target.files[0]) || null)} />
                  {foto ? <em className="mam-hint">{txt(foto.name)}</em> : null}
                </label>
              )
              : null}

            <div className="mam-akt">
              <button type="button" className={palette ? "mx-btn line" : "mam-btn"} data-anker="ma.abweichung.abbrechen"
                onClick={schliessen} disabled={busy}>{tt("Abbrechen")}</button>
              <button type="button" className={palette ? "mx-btn pri" : "mam-btn mam-btn-stark"} data-anker="ma.abweichung.senden"
                onClick={senden} disabled={busy || !kannSenden}
                title={kannSenden ? "" : tt(grund)}>{tt("Melden")}</button>
            </div>
          </div>
        )}

      {/* CE QU'IL A SIGNALÉ, ET RIEN D'AUTRE. Trois états, jamais un zéro
          inventé : non lu, lu et vide, lu. */}
      <div className="mam-liste" data-anker="ma.abweichung.meine">
        {!gelesen
          ? <p className="mam-leer" data-anker="ma.abweichung.ungelesen">{tt("nicht gemessen")}</p>
          : meine.length === 0
            ? <p className="mam-leer" data-anker="ma.abweichung.keine">
              {tt("Du hast noch nichts gemeldet.")}</p>
            : meine.map((n) => (
              <div key={n.id} className="mam-fall" data-anker="ma.abweichung.fall">
                <b className="mam-fall-t">{txt(n.titel)}</b>
                <span className="mam-fall-o">{txt(n.ziel && n.ziel.bezeichnung)}</span>
                <span className="mam-z mam-z-ruhig" data-anker="ma.abweichung.stand"
                  data-stand={nkStatus(n)}>{tt(STATUS_WORT[nkStatus(n)] || nkStatus(n))}</span>
              </div>
            ))}
      </div>
    </div>
  );
}
