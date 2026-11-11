// Feuille palette (Blatt.jsx) : Échap ferme, la feuille prend le focus (sauf si un champ de la feuille l'a déjà), elle porte
// le titre de son en-tête comme nom accessible, et le focus revient où il était à la fermeture. Sans React : `el` et `doc` passés.
export function blattEinrichten(el, doc, schliessen) {
  if (!el || !doc) return () => {};
  const vorher = doc.activeElement || null;
  const titel = el.querySelector ? el.querySelector(".mx-sh-h b") : null;
  const text = titel && String(titel.textContent || "").trim();
  if (text && el.setAttribute) el.setAttribute("aria-label", text);
  if (el.focus && !(el.contains && vorher && el.contains(vorher))) { try { el.focus({ preventScroll: true }); } catch { /* focus refusé : la feuille reste utilisable */ } }
  // rev-mab3 : une fenêtre modale ouverte AU-DESSUS (DateiVorschau, portée sur body, qui écoute Échap sur window sans preventDefault) garde son Échap.
  const oben = () => { const m = doc.querySelectorAll ? [...doc.querySelectorAll('[aria-modal="true"]')] : []; return !m.length || m[m.length - 1] === el; };
  const taste = (e) => { if (e.key === "Escape" && !e.defaultPrevented && oben()) { if (e.stopPropagation) e.stopPropagation(); schliessen(); } };
  doc.addEventListener("keydown", taste);
  return () => {
    doc.removeEventListener("keydown", taste);
    if (vorher && vorher !== el && vorher.focus && vorher.isConnected !== false) { try { vorher.focus({ preventScroll: true }); } catch { /* l'élément n'existe plus */ } }
  };
}
