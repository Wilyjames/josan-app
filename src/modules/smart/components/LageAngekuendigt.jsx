// FONCTIONS-1 · 25.12.2026 (COORD, 12:47) — zwilling:angekuendigt_1225 : dans la Lage, sous « Bei dir », ce que le Zwilling fera seul, « Einspruch » en un appui.
// Avant : la même carte se trouvait tout en bas de la page (10 000 px). Rien d'annoncé ou clé éteinte : rien ne se montre.
import { tt } from "../../../i18n.js";
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { ZnAbschnitt } from "../../zwillingNeu/kern/Karten.jsx";
import { angekuendigtAn } from "../../zwillingNeu/mein/angekuendigt1225.js";

const Angekuendigt = faul(() => import("../../zwillingNeu/mein/Angekuendigt1225.jsx"), { still: true });
const huelle = (x) => <ZnAbschnitt data-anker="lage.angekuendigt" titel={tt("Angekündigt")}>{x}</ZnAbschnitt>;
export default function LageAngekuendigt({ profil }) { return angekuendigtAn() && profil ? <Angekuendigt key={profil} profil={profil} huelle={huelle} /> : null; }
