// ============================================================
//  Z1 · LOT N3 · reste Q2 (13.12.2026), 6.P1 — LES CONSÉQUENCES SUR LIT, EINWEISUNG ET MATÉRIEL, DANS LE VOLET D'IMPACT.
//  Clé `n3:q2_reste_1213` (lue par l'appelant, ImpaktVorschau) ; AUS : jamais monté. Lecture seule : chaque phrase dit ce
//  qui suit la personne et son ton ; rien n'est écrit.
//  Habit premium (pièces zp- de D1) ; l'habit ziv- d'hier se rend dans ImpaktVorschau.jsx (`ZivFolgen`), là où vit sa feuille.
//  Jetons de l'app, clair et sombre.
// ============================================================
import { tt } from "../../../i18n.js";
import { ZpAbschnitt, ZpListe, ZpZeile, ZpStatus } from "../premium/Teile.jsx";
import { folgenZeilen, FOLGE_ART, FOLGE_WORT, FOLGE_TITEL } from "./impaktFolgen.js";

export default function ImpaktFolgen({ f }) {
  const zeilen = folgenZeilen(f);
  if (!zeilen.length) return null;
  const titel = tt(FOLGE_TITEL[f.modus] || FOLGE_TITEL.tausch);
  return (
    <ZpAbschnitt titel={titel} anker="zwilling.impakt.folgen">
      <ZpListe>
        {zeilen.map((z, i) => <ZpZeile key={i} data-art={z.art || "stand"} data-ton={z.ton} titel={tt(z.text)} meta={z.art ? tt(FOLGE_ART[z.art]) : ""}
          rechts={<ZpStatus stand={z.ton}>{tt(FOLGE_WORT[z.ton] || "Hinweis")}</ZpStatus>} />)}
      </ZpListe>
    </ZpAbschnitt>
  );
}
