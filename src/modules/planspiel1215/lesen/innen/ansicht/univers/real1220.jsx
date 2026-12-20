// ============================================================
//  K-INNEN-REAL · 20.12.2026 (ordre n°136) — les blocs texte de l'intérieur d'un profil, clé fix:innen_real_1220 AN seulement
//  (modell.real, posé par universModell.js quand l'hôte a mis `real1220`). AUS : jamais monté.
//  · RealOben : « Kraftstoff in dieser Woche » (comptes lus : Tankanfragen, Tankbelege, Fahrzeuge ; Tankkarten : nicht gelesen) ;
//  · RealUnten : « Zusammenarbeit laut Ablauf » — texte simple, SANS ✓ ni couleur d'état (le catalogue n'est pas une vérification).
//  Aucune lecture, aucune écriture, aucun nom de personne, aucun montant.
// ============================================================
import React from "react";

export const REAL_CSS = `
.pu-real{margin:0 0 .75rem;padding:.75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:1rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC)}
.pu-real h2{margin:0 0 .375rem;font-size:var(--fs-lg,.9375rem);font-weight:650;color:var(--tinte,#F2F7FA)}
.pu-real p{margin:0 0 .375rem;font-size:var(--fs-sm,.8125rem)}
.pu-real ul{margin:0;padding:0 0 0 1rem;font-size:var(--fs-md,.875rem);line-height:1.45}
.pu-real li{margin:0 0 .25rem}
`;

export function RealOben({ real }) {
  if (!real) return null;
  const K = real.kraftstoff;
  if (!K && !real.vorgaenge) return null;
  return (
    <>
      {K && (
        <section className="pu-real" aria-label={K.titel} data-real="kraftstoff">
          <h2>{K.titel}</h2>
          <ul>{K.zeilen.map((z) => <li key={z}>{z}</li>)}</ul>
          {K.nichtGelesen.length > 0 && <p>{K.nichtGelesen.join(" ")}</p>}
        </section>
      )}
      {real.vorgaenge && <p className="pu-real" data-real="vorgaenge">{real.vorgaenge}</p>}
    </>
  );
}

export function RealUnten({ real }) {
  if (!real || !real.zusammenarbeit) return null;
  const Z = real.zusammenarbeit;
  return (
    <section className="pu-real" aria-label={Z.titel} data-real="zusammenarbeit">
      <h2>{Z.titel}</h2>
      <p>{Z.hinweis}</p>
      {!Array.isArray(Z.zeilen) ? <p>nicht gelesen</p> : Z.zeilen.length === 0 ? <p>{Z.leer}</p>
        : <ul>{Z.zeilen.map((z) => <li key={z}>{z}</li>)}</ul>}
    </section>
  );
}
