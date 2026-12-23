// K2 · 23.12.2026 : la mémoire du moteur pour UN passage (simkern/lesen.js, merkNeu) : la semaine lue par « eingang » sert aussi aux Fälle, aux scènes, à la crise et à la
// prochaine Schicht. Elle naît et disparaît avec le contexte du passage (K.einmal) ; rien ne passe au suivant. Sans contexte (essais) : null, tout est recalculé.
export const kernMerk = async (K) => (typeof K.einmal === 'function' ? K.einmal('simkern:merk', async () => (await import('../../../planspiel1215/host/plan1222/simkern/lesen.js')).merkNeu()) : null)
