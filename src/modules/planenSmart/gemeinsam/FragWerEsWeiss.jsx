// JUMEAU-2 (24.12.2026, ordre de COORD) — « Nur für Einsatzleitung und Verwaltung » : la phrase dit qui le sait, ce bouton le lui demande en un geste.
// Rien de neuf : la question part par le relais de la maison (RelaisKnopf), après lecture ; la réponse revient à la personne. Les droits ne changent pas.
import RelaisKnopf from "./RelaisKnopf.jsx";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { FRAGE_DECKUNG, wissenDe } from "./wissenDe.js";

export default function FragWerEsWeiss({ grund, frage = FRAGE_DECKUNG, akteur = verlaufAkteur() }) {
  const profil = akteur && akteur.drole; if (grund !== "gesperrt" || !profil) return null;
  return <RelaisKnopf an={wissenDe(profil)} wort="Fragen:" relais={{ profil, kontoId: akteur.kontoId || null, akteur: { name: akteur.name || akteur.rolle || "", rolle: profil } }} frage={frage} klasse="btn-ghost" />;
}
