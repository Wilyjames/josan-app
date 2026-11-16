// Un texte marqué role="button" répond aussi au clavier : Entrée et Espace déclenchent le même geste que le clic.
// Une touche frappée sur un vrai bouton à l'intérieur (« Senden ») reste à ce bouton.
export const tasteKlick = (fn) => (e) => {
  if (e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
  e.preventDefault();
  fn(e);
};
