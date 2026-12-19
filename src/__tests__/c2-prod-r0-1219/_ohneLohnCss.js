// C2 I150p (compte 2, 19.12.2026) — sous paie-garde.wache.mjs, le banc s'arrêtait à l'import de styles.js → styles/refonte/lohn.js
// (CSS de l'écran de paie : fichier de paie par son nom, jamais ouvert). Ici il est remplacé par un module dont chaque export
// est une chaîne vide : la feuille du banc perd seulement le CSS de l'écran de paie, qu'aucun écran V2 de ce banc n'utilise.
import { vi } from "vitest";
vi.mock("../../styles/refonte/lohn.js", () => new Proxy({ __esModule: true }, {
  get: (t, k) => (k === "__esModule" ? true : (typeof k === "string" && k !== "then" ? "" : undefined)),
  has: (t, k) => typeof k === "string" && k !== "then",
}));
