// Z3 · 25.12.2026 — « Maßnahme festlegen » (Liste « ohne Maßnahme », oben im Register) : der Schirm geht zum Fall, dessen Blatt sich gerade öffnet. Nur Blättern, nichts wird geschrieben.
export function nkHinzeigen(id) {
  setTimeout(() => {
    const d = [...document.querySelectorAll('[data-anker="nk.dossier"]')].find((x) => x.dataset.nk === id), z = d && (d.querySelector('[data-anker="nk.panel.massnahme"]') || d);
    if (z) z.scrollIntoView({ block: "center" });
  }, 60);
}
