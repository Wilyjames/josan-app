// FONCTIONS-1 · 25.12.2026 (COORD, 12:47) — dans la cloche ouverte : ce que le Zwilling fera seul, avec « Einspruch » en un appui.
// La même pièce que dans la Lage (zwillingNeu/mein/Angekuendigt1225.jsx), la même clé : zwilling:angekuendigt_1225. Éteinte ou rien d'annoncé : rien ne se montre.
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { faul } from "../../../components/FaulerBildschirm.jsx";

const Angekuendigt = faul(() => import("../../zwillingNeu/mein/Angekuendigt1225.jsx"), { still: true });
const an = () => { try { return schalterAn("zwilling:angekuendigt_1225") === true; } catch { return false; } };
const huelle = (x) => <section className="zan-glocke" data-anker="glocke.angekuendigt" aria-label={tt("Angekündigt")}><h3>{tt("Angekündigt")}</h3>{x}</section>;
export default function GlockeAngekuendigt({ profil }) { return an() && profil ? <Angekuendigt key={profil} profil={profil} huelle={huelle} vorn={2} /> : null; }
