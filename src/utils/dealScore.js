// Deal Score algorithm (0–100) for PE attractiveness ranking
// Weights: Revenue Growth 25%, EBITDA Margin 25%, Leverage 20%, FCF Conversion 15%, Revenue Size Fit 15%

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val))
}

function scoreRevenueGrowth(growthRate) {
  // >25% = 100, 15–25% = 80, 5–15% = 60, 0–5% = 30, <0% = 0
  if (growthRate == null || isNaN(growthRate)) return 40
  if (growthRate >= 25) return 100
  if (growthRate >= 15) return 80
  if (growthRate >= 5) return 60
  if (growthRate >= 0) return 30
  return 0
}

function scoreEbitdaMargin(margin) {
  // >30% = 100, 20–30% = 80, 10–20% = 60, 5–10% = 40, <5% = 10
  if (margin == null || isNaN(margin)) return 30
  if (margin >= 30) return 100
  if (margin >= 20) return 80
  if (margin >= 10) return 60
  if (margin >= 5) return 40
  return 10
}

function scoreLeverage(leverage) {
  // Lower leverage = better for PE entry. <2x = 100, 2–3x = 80, 3–4x = 55, 4–5x = 30, >5x = 10
  if (leverage == null || isNaN(leverage)) return 50
  if (leverage < 0) return 90 // net cash is great
  if (leverage <= 2) return 100
  if (leverage <= 3) return 80
  if (leverage <= 4) return 55
  if (leverage <= 5) return 30
  return 10
}

function scoreFcfConversion(fcfConversion) {
  // FCF / Net Income or FCF / EBITDA. >80% = 100, 60–80% = 75, 40–60% = 50, <40% = 20
  if (fcfConversion == null || isNaN(fcfConversion)) return 50
  if (fcfConversion >= 80) return 100
  if (fcfConversion >= 60) return 75
  if (fcfConversion >= 40) return 50
  if (fcfConversion >= 20) return 30
  return 10
}

function scoreRevenueSizeFit(revenueM) {
  // Sweet spot: $50M–$500M
  if (revenueM == null || isNaN(revenueM)) return 30
  if (revenueM >= 50 && revenueM <= 500) return 100
  if (revenueM >= 30 && revenueM < 50) return 70
  if (revenueM > 500 && revenueM <= 1000) return 70
  if (revenueM >= 10 && revenueM < 30) return 40
  if (revenueM > 1000 && revenueM <= 2000) return 50
  return 20
}

export function calculateDealScore(company) {
  const {
    revenueGrowth,    // % YoY
    ebitdaMargin,     // %
    leverage,         // Net Debt / EBITDA
    fcfConversion,    // FCF / EBITDA %
    revenueM,         // Revenue in $M
  } = company

  const growthScore = scoreRevenueGrowth(revenueGrowth)
  const marginScore = scoreEbitdaMargin(ebitdaMargin)
  const leverageScore = scoreLeverage(leverage)
  const fcfScore = scoreFcfConversion(fcfConversion)
  const sizeScore = scoreRevenueSizeFit(revenueM)

  const weighted =
    growthScore * 0.25 +
    marginScore * 0.25 +
    leverageScore * 0.20 +
    fcfScore * 0.15 +
    sizeScore * 0.15

  return Math.round(clamp(weighted, 0, 100))
}
