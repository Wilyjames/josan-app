// 23.12 : un accent grave dans un commentaire CSS fermait le texte JavaScript ; l'app s'arrêtait au démarrage, page blanche, sans que la construction le dise.
import { it, expect } from "vitest";
it("chaque feuille de refonte se charge : aucune ne s'arrête sur un accent grave", async () => {
  const feuilles = import.meta.glob("../*.js"); expect(Object.keys(feuilles).length).toBeGreaterThan(5);
  for (const [name, laden] of Object.entries(feuilles)) await expect(laden(), name).resolves.toBeTruthy();
});
