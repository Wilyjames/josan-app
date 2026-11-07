// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — « FÜR DICH » DANS HEUTE.
//
//  Le composant est celui de B.k4 (MaFuerDich, k4-1 eb5f134e9 : lit
//  team_fuer_dich_lesen, seulement les Anforderungen avec Frist ; sans session
//  il ne s'affiche pas). Ici, on le monte sous la liste à faire ; `onZiel`
//  reçoit l'onglet du flux (plan, tank, profil, heute) et l'hôte l'ouvre.
// ============================================================
import MaFuerDich from "../../anforderungen/components/MaFuerDich.jsx";

export default function FuerDichPlatz({ onZiel, toast, nurLesen = false }) {
  return <MaFuerDich onZiel={(ziel) => { if (ziel && onZiel) onZiel(ziel); }} toast={toast} nurLesen={nurLesen} />;
}
