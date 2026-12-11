/**
 * Defaults used only to seed the settings table. Runtime code must read rates
 * from settings and pass them into the formulas.
 */
export const DEFAULT_SETTINGS = {
  /**
   * VAT rate on wage + seller profit. 10% is a placeholder that MUST be
   * confirmed with the shop's accountant / the tax authority for the current year.
   */
  vatRate: "0.10",
  /** Default seller profit as a fraction of (gold value + wage). */
  profitRate: "0.07",
  /** Rounding step for final rial totals. */
  rialRoundingStep: 1000,
  /** Base purity the local melted-gold (آبشده) mesghal price is quoted on. */
  meltMesghalBase: 705,
} as const;
