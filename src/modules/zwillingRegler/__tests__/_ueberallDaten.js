// Données INVENTÉES du banc katalog-ueberall-1213 (écran Verteilung) : 15 profils, deux Vertretungen réglées, deux
// profils absents ; trois lignes du catalogue réel. Aucune personne, aucun montant.
import KATALOG from "../../../../docs/ZWILLING-1213/KATALOG-1213.json";

export const PROFILE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn",
  "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
export const LISTE = PROFILE.map((p, i) => ({ profil: p, vertretung: p === "fuhrpark" ? "einsatzleiter" : p === "lohn" ? "verwaltung" : null,
  abwesend: p === "fuhrpark" || p === "qm", konten: i === 1 ? 1 : (i % 3) + 1 }));
const ZEILEN = KATALOG.filter((z) => ["75626bf8d8", "9daa4470ca", "c69d08f18e"].includes(z.id))
  .map((z) => ({ id: z.id, d: z.d, m: z.m, b: z.b, e: z.e, fr: z.fr, a: z.a, h: z.h, art: z.art, v: z.v, vorschlag: z.v, herkunft: z.eig ? "inhaberin" : "vorschlag", geaendert_am: null }));
export const START = { zeilen: ZEILEN, vertretungen: LISTE, anker: [], verlauf: [], darf_regeln: true, ich: ["chefin"], tag: "2026-12-13" };
