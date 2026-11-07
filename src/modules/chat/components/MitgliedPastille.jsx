// MA v22 · t-2 — la pastille du membre devant son message (mav(id) de la maquette).
// Initiales + couleur stable tirée du nom ; aucune donnée neuve, aucune écriture.
const PALETTE = ["#5b6bd6", "#00897b", "#9c4fb0", "#3d7a9c", "#8d6e63", "#1B324E", "#7b5cd6", "#a36a1f"];

export function pastilleInitialen(name) {
  const s = String(name || "").trim().split(/\s+/).filter(Boolean).map((x) => x[0]).slice(0, 2).join("").toUpperCase();
  return s || "?";
}

export function pastilleFarbe(name) {
  let h = 0;
  for (const ch of String(name || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

export default function MitgliedPastille({ name, size = 20 }) {
  return (
    <span aria-hidden className="csk-ini"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42), background: pastilleFarbe(name), borderColor: "transparent", color: "#fff" }}>
      {pastilleInitialen(name)}
    </span>
  );
}
