// ZWILLING NEU — la couleur d'une chose : rouge = pressé ou bloqué, jaune = à faire, calme = pour information.
export const tonVon = (e) => (e.schwere === "rot" || e.dringend ? "rot" : e.schwere === "orange" ? "gelb" : "ruhig");
