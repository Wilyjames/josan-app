// C2 I150r (compte 2, 19.12.2026) — sous paie-garde.wache.mjs, un banc qui importe styles.js s'arrête à styles/refonte/lohn.js
// (CSS de l'écran de paie : fichier de paie par son nom, jamais ouvert). Remplacé ici par sa seule constante, vide : la feuille du
// banc perd uniquement le CSS de l'écran de paie, qu'aucun écran V2 n'utilise. Même voie que prod-r0 (I150p, a32219d730).
import { vi } from "vitest";
vi.mock("../../styles/refonte/lohn.js", () => ({ REFONTE_LOHN_CSS: "" }));
