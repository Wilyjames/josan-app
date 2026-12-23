// MA-1 (23.12.2026) : MaPlan prend `msgs` (que l'app lui donnait déjà) et le passe au Plan, pour que « Kann nicht » laisse
// une trace. Paires exactes { neu, alt } ; la fixture maplan-e1.json n'est pas régénérée.
export const MA1_MAPLAN_TEXT = Object.freeze([
  { neu: "abs,toast,msgs=null,setMsgs,lnState", alt: "abs,toast,setMsgs,lnState", anzahl: 1 },
  { neu: "sendProblem,msgs,setMsgs,lnZeile", alt: "sendProblem,setMsgs,lnZeile", anzahl: 1 },
]);
