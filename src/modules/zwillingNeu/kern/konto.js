// ZWILLING NEU — à qui appartient ce qui est gardé : le compte de l'app et le profil. Rien d'un autre n'est montré.
export const konto = () => { try { return window.storage.kontoId() || ""; } catch { return ""; } };
export const werVon = (profil) => `${konto()}|${profil}`;
