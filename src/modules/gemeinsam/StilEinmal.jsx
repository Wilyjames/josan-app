// 24.12.2026 — LA FEUILLE D'UNE CARTE, UNE SEULE FOIS, combien de cartes qu'il y ait. Chaque carte posait sa propre balise <style> : 70 demandes, 171 balises,
// et à chacune le navigateur recalculait toute la page (Anträge figée, 14 s de styles au téléphone ralenti).
// Posée à la fin de <body> : après toutes les autres, donc le même rang qu'une balise dans la carte. Elle reste, elle ne porte que ses propres classes.
import { useInsertionEffect } from "react";

export default function StilEinmal({ id, css }) {
  useInsertionEffect(() => {
    if (document.getElementById(id)) return;
    const s = document.createElement("style"); s.id = id; s.textContent = css; document.body.appendChild(s);
  }, [id, css]);
  return typeof document === "undefined" ? <style>{css}</style> : null;   // rendu sans navigateur (bancs) : en ligne, comme avant
}
