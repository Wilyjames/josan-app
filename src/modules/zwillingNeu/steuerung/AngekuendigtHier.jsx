// FONCTIONS-1 · 25.12.2026 (COORD, 12:47) — zwilling:angekuendigt_1225 : ce qui part seul, « Einspruch » en un appui, dès la première page de « Mein digitaler Zwilling ».
import { tt } from "../../../i18n.js";
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { Zn } from "../kern/Karten.jsx";
import { angekuendigtAn } from "../mein/angekuendigt1225.js";

const Angekuendigt = faul(() => import("../mein/Angekuendigt1225.jsx"), { still: true });
const huelle = (x) => <Zn className="zn zst"><section className="zst-teil" data-anker="zst.angekuendigt"><h2>{tt("Angekündigt")}</h2>{x}</section></Zn>;
export default function AngekuendigtHier({ profil, onEinspruch }) { return angekuendigtAn() && profil ? <Angekuendigt key={profil} profil={profil} huelle={huelle} onEinspruch={onEinspruch} /> : null; }
