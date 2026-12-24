// 24.12.2026 · DIE PLATTFORM « SMART + WILY » — LA MARQUE « W » : deux rubans, l'or et l'encre. L'encre suit le thème (currentColor : bleu nuit
// en clair, ivoire en sombre), l'or ne bouge pas. Dessin de l'ébauche du Chef, sans changement.
import { useId } from "react";

export default function Marke() {
  const id = "wpl-w-" + useId().replace(/[^\w-]/g, "");
  return (
    <svg className="wpl-w" viewBox="0 0 48 40" width="30" height="25" aria-hidden="true" focusable="false">
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f8e2a2" /><stop offset=".46" stopColor="#cfad61" /><stop offset=".9" stopColor="#a07730" /></linearGradient></defs>
      <path fill={`url(#${id})`} d="M1 7Q5 3 10 8L18 26 15 34Q12 34 10 29ZM20 9Q22 4 27 5L37 27 33 34Q30 34 28 29Z" />
      <path fill="currentColor" d="M14 34C17 29 18 2 27 5C24 7 22 35 14 34ZM32 34C36 27 36 2 46 5L39 26Q37 34 32 34Z" />
    </svg>
  );
}
