// ============================================================
//  DokumentPrüfDialog — 04.09.2026, scénarios terrain · S68.
//
//  CE QUI MANQUAIT, MESURÉ À L'ÉCRAN (rendu S68) : « aucun bouton de statut ni
//  champ de note ». La moitié de ce constat était une erreur de lecture — le
//  cycle `neu → in_bearbeitung → bearbeitet → archiviert` EXISTE depuis
//  toujours dans la colonne « Stand » du Datencenter, sous la forme d'un
//  `<select>` (donc invisible sur une base sans aucun document, ce qu'était la
//  base ce soir-là). L'autre moitié était vraie, et elle est le cœur du récit :
//
//   ① LA NOTE. Le centre savait poser « in Bearbeitung », jamais dire
//     POURQUOI. Meike met le permis d'Ionuț en cours parce qu'elle a demandé
//     la prolongation ; sans ce mot, le collègue qui rouvre la pièce demain
//     voit un état orange sans raison et redemande la même chose à l'homme.
//   ② LA DEMANDE. Le centre CONSTATAIT l'échéance (§12.2 `abgelaufen`, Q28) et
//     n'avait aucun moyen de la DIRE au porteur de la pièce. Le contrôleur
//     constatait donc en silence — et le permis expirait pour de bon.
//
//  POURQUOI UNE BOÎTE ET PAS UNE COLONNE DE PLUS : le tableau du centre porte
//  déjà sept colonnes qui ne tiennent pas dans 390 px (ronde responsive du
//  04.09, `.tbl-karten`). Une note est un texte long et la demande est une
//  DÉCISION qui part chez quelqu'un : ni l'un ni l'autre ne se loge dans une
//  cellule. Le `<select>` de la colonne reste, pour le geste d'un clic ; la
//  boîte est là pour le geste qui s'explique.
//
//  CE QUE LA BOÎTE NE FAIT PAS : elle ne touche NI le fichier, NI sa source.
//  La date de validité (`gueltigBis`) est LUE, jamais écrite ici — elle
//  appartient à la Personalakte (`verwaltungRepository.dokument`, `ablaufAm`),
//  qui est la seule autorité sur ce qu'un Schein vaut. Le centre en montre la
//  conséquence, il n'en décide pas : deux écrans qui écrivent la même date
//  divergeraient le jour où l'un des deux se trompe.
// ============================================================
import { useRef, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
// S48 (05.09.2026) — une date de validité se lit en allemand, jamais en ISO.
import { berlinDatum } from "../../../lib/dates.js";
import { frage } from "../../../lib/frage.js";
// `traegerVon` vit dans `logic.js` : c'est une règle SUR LES DOCUMENTS (qui
// porte cette pièce), pas un morceau d'écran — et le banc doit pouvoir
// l'interroger sans monter React.
import { BEARB_STATUS, bearbMeta, katMeta, traegerVon } from "../logic.js"; import { dialogA11y } from "../../../lib/dialogFokus.js";
const FOND_OFFEN = "Nicht gespeichert — deine Eingabe bleibt stehen. Zum Verlassen „Abbrechen“ drücken.";
export default function DokumentPruefDialog({ dok, akteur = "", onStand, onAnfordern, onClose, toast }) {
  const [status, setStatus] = useState((dok && dok.bearbStatus) || "neu");
  const [notiz, setNotiz] = useState((dok && dok.bearbNotiz) || "");
  const [laeuft, setLaeuft] = useState(false); const [fondFehler, setFondFehler] = useState(""); const fondGeste = useRef(false);   // ABW-FUHRPARK-02 : les DEUX bouts du geste, l.111 et l.113
  if (!dok) return null;
  const traeger = traegerVon(dok);

  const speichern = async () => {
    setLaeuft(true);
    try {
      // La note part MÊME inchangée : c'est le geste de l'écran qui décide,
      // et la porte sait déjà ne rien journaliser quand rien ne change (Q20).
      // 16.10.2026 · BUGS-947 S103-3 et S103-4 (un seul et meme defaut, cite
      // deux fois) — CETTE BOITE DISAIT « GESPEICHERT » SUR UN REFUS. La porte
      // `statusSetzen` du module `dateien` rend `undefined` quand `darfDateien`
      // refuse, `bearbStatusSetzen` en fait `null`, et cette ligne jetait la
      // reponse : l'ecran annoncait un enregistrement, se fermait, et le statut
      // n'avait pas bouge. Le profil sans droit repartait en croyant avoir
      // ecrit. (Les noms des portes sont cites SANS leur fichier : le banc
      // `agenten-hundert-s68-die-pruefbox-ist-gebaut` verifie qu'aucun nom de
      // depot n'apparait ici, parce qu'une boite qui ecrirait seule echapperait
      // aux gardes de role du module. Elle n'ecrit toujours que par ses deux
      // crochets.)
      // Le geste voisin (`anfordern`, juste dessous) tient DEJA la regle et
      // l'ecrit dans son commentaire : « dire "envoye" quand rien n'est parti
      // est le pire des deux, on ne le fait pas ». La meme regle, ici, pour la
      // meme raison — et la boite RESTE OUVERTE sur un refus, pour que le mot
      // se lise a cote du geste qu'il refuse.
      const r = await onStand(dok.id, status, akteur, notiz);
      if (!r) { toast && toast(tt("Keine Berechtigung für dieses Dokument"), "warn"); return; }
      toast && toast(tt("Bearbeitungsstand gespeichert."));
      onClose && onClose();
    } catch (e) {
      toast && toast(tt((e && e.message) || "Speichern fehlgeschlagen"), "err");
    } finally { setLaeuft(false); }
  };

  // 04.09.2026, ronde des audits — « Bist du sicher ? » avant tout acte
  // important. Réclamer une pièce SORT de l'écran : une cloche part chez un
  // homme, avec le nom de celui qui la lui envoie. Ce n'est pas destructif —
  // donc pas de `gefahr`, pas de mot à taper — mais cela s'adresse à
  // quelqu'un, et cela se confirme.
  const anfordern = async () => {
    const a = await frage({
      titel: tt("Dokument beim Mitarbeiter anfordern?"),
      text: clean(dok.name),
      details: tt("Der Mitarbeiter erhält eine wichtige Meldung in SEINER Sprache mit dem Hinweis, das neue Dokument in seiner Personalakte hochzuladen. Die vorhandene Datei wird nicht verändert. Der Vorgang steht mit deinem Namen im Verlauf."),
      eingabe: { label: tt("Grund / Hinweis (optional)"), mehrzeilig: true,
        platzhalter: tt("z. B. Verlängerung angefordert") },
      okLabel: tt("Anforderung senden"),
    });
    if (!a || !a.ok) return;
    const grund = (a.text || "").trim() || notiz;
    setLaeuft(true);
    try {
      const r = await onAnfordern(dok, akteur, grund);
      // Un refus de la porte est SILENCIEUX côté magasin (n°250 ⑥) — il ne
      // doit pas l'être côté écran : dire « envoyé » quand rien n'est parti
      // est le pire des deux, on ne le fait pas.
      if (!r) { toast && toast(tt("Anforderung nicht gesendet — fehlende Berechtigung oder kein Mitarbeiter zu diesem Dokument."), "warn"); return; }
      if (grund) setNotiz(grund);
      toast && toast(tt("Anforderung gesendet — im Verlauf dokumentiert."));
    } catch (e) {
      toast && toast(tt((e && e.message) || "Anforderung fehlgeschlagen"), "err");
    } finally { setLaeuft(false); }
  };
  const fondVerlassen = () => { if (clean(notiz) !== clean((dok && dok.bearbNotiz) || "") || status !== ((dok && dok.bearbStatus) || "neu")) { setFondFehler(tt(FOND_OFFEN)); toast && toast(tt(FOND_OFFEN), "err"); return; } onClose && onClose(); };   // n°83 : l'écrit reste, le toast alerte
  return (
    <div className="modal-bg" onMouseDown={(e) => { fondGeste.current = e.target === e.currentTarget; }} onMouseUp={(e) => { fondGeste.current = fondGeste.current && e.target === e.currentTarget; }} onClick={(e) => { if (fondGeste.current && e.target === e.currentTarget) fondVerlassen(); }}>
      <div className="modal" {...dialogA11y(tt("Dokument prüfen"))}>
        <div className="modal-h">
          <span className="antrag-ic blau">🔍</span>
          <b>{tt("Dokument prüfen")}</b>
          <button className="m-x" aria-label={tt("Schließen")} onClick={() => onClose && onClose()}>{tt("×")}</button>
        </div>
        <div style={{ padding: "12px 18px 20px" }}>
          <div className="drow fns">
            <span className="w150">{katMeta(dok.kategorie).ic} {tt(katMeta(dok.kategorie).label)}</span>
            <b>{clean(dok.name)}</b>
          </div>
          {clean(dok.bezug) &&
            <div className="drow fns"><span className="w150">{tt("Zuordnung")}</span><span>{clean(dok.bezug)}</span></div>}
          {/* La validité est LUE — elle appartient à la Personalakte.
              05.09.2026 · S48 — ET ELLE SE LIT EN ALLEMAND. Elle sortait en
              ISO brut (« 2026-09-09 ») : c'est le défaut que le mesureur du
              04.09 a payé d'un faux rouge sur les Führerscheine, et que
              48.fix.json ② nommait comme restant ICI. `berlinDatum` est la
              même autorité que tout le dépôt (JJ.MM.AAAA, fuseau Berlin) —
              aucun second format ne naît de cette réparation. */}
          <div className="drow fns"><span className="w150">{tt("gültig bis")}</span>
            <span data-testid="pruef-gueltig">{dok.gueltigBis ? berlinDatum(dok.gueltigBis) : tt("ohne Ablaufdatum")}</span></div>
          <div className="drow fns"><span className="w150">{tt("Stand")}</span>
            <span className={"wchip " + bearbMeta(dok.bearbStatus || "neu").chip}>
              {bearbMeta(dok.bearbStatus || "neu").ic} {tt(bearbMeta(dok.bearbStatus || "neu").label)}</span></div>

          <label className="lbl">{tt("Bearbeitungsstand")}
            <JosanWahl className="inp" data-testid="pruef-status" value={status}
              onChange={(e) => setStatus(e.target.value)}>
              {BEARB_STATUS.map((st) =>
                <option key={st} value={st}>{bearbMeta(st).ic + " " + tt(bearbMeta(st).label)}</option>)}
            </JosanWahl></label>

          <label className="lbl">{tt("Notiz zur Prüfung")}
            <textarea className="inp ta" rows={3} data-testid="pruef-notiz" value={notiz}
              placeholder={tt("z. B. Verlängerung angefordert")}
              onChange={(e) => setNotiz(e.target.value)} /></label>

          <div className="hint" style={{ marginTop: 8 }}>
            {tt("Notiz und Stand gehören zusammen: sie sagen dem nächsten Kollegen, warum diese Datei noch offen ist. Die Datei selbst und ihre Akte bleiben unverändert.")}</div>
          {fondFehler && <div className="hint rot dz-form-fehler">✕ {fondFehler}</div>}
          <div className="m-actions">
            <button className="btn-ghost" onClick={() => onClose && onClose()}>{tt("Abbrechen")}</button>
            {/* Réclamer n'a de sens que pour une pièce qui appartient à
                quelqu'un : sans porteur, le bouton n'existe pas — plutôt que
                d'exister et de ne rien faire. */}
            {traeger &&
              /* 14.10.2026, ANC3 — `verwaltung-datencenter-anfordern` (7 cit.) :
                 le SEUL bouton nu de ce dialogue, dont les quatre autres
                 commandes sont ancrées (`pruef-gueltig`, `pruef-status`,
                 `pruef-notiz`, `pruef-speichern`). Il portait bien un
                 `data-testid`, mais CUIT (`"pruef-anfordern-" + dok.id`) : aucun
                 lecteur ne peut l'écrire d'avance. Le `data-testid` reste où il
                 est — l'existant gagne là où il est — et l'ancre stable s'ajoute
                 à côté, forme K16 : le nom ne bouge pas, l'identité voyage en
                 `data-id`. */
              <button className="btn-ghost" data-anker="verwaltung-datencenter-anfordern" data-id={dok.id} data-testid={"pruef-anfordern-" + dok.id}
                disabled={laeuft} onClick={anfordern}>
                📨 {tt("Dokument anfordern")}</button>}
            <button className="btn-prim" data-testid="pruef-speichern"
              disabled={laeuft} onClick={speichern}>{tt("Speichern")}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
