// Doublure de lib/files.js pour la scène de banc : `prepFile` se commande depuis la page.
//  « kaputt* » : refusé (comme un type interdit) ; « langsam* » : attend window.__prepTor() ; le reste : prêt tout de suite.
export * from "../../../lib/files.js";
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEklEQVR4nGO4cuUKAwMDA5gGAEQnBkXgjYqMAAAAAElFTkSuQmCC";
export async function prepFile(f) {
  const name = String((f && f.name) || "datei.png");
  if (/^kaputt/.test(name)) throw new Error("Nur PDF oder Foto");
  if (/^langsam/.test(name)) await new Promise((ok) => { (window.__prepWarten = window.__prepWarten || []).push(ok); });
  return { name, type: "image/png", data: PNG };
}
export async function saveFile(id) { (window.__gespeichert = window.__gespeichert || []).push(id); return id; }
