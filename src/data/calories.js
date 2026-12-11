// A rough, weight-free estimate: skipping at a moderate pace burns about
// 0.1 kcal per jump for an adult around 70 kg. Good enough to motivate,
// not to diet by.
export const KCAL_PER_JUMP = 0.1

export const kcalForJumps = (jumps) => Math.max(0, jumps) * KCAL_PER_JUMP

export const formatKcal = (kcal) => Math.round(kcal).toLocaleString()
