// Mock company data for development and fallback
// Used when API is unavailable or for demo purposes

export const MOCK_COMPANIES = [
  {
    symbol: 'VEEV', name: 'Veeva Systems', sector: 'Technology', industry: 'Health Information Services',
    revenueM: 2358, ebitdaM: 825, ebitdaMargin: 35.0, revenueGrowth: 10.2, leverage: 0.0,
    fcfConversion: 88, marketCapM: 34200, freeCashFlowM: 726, netDebtM: -1200, grossMargin: 72.3,
    revenueHistory: [{ year: '2021', revenue: 1850 }, { year: '2022', revenue: 2160 }, { year: '2023', revenue: 2358 }],
  },
  {
    symbol: 'FIVN', name: 'Five9 Inc', sector: 'Technology', industry: 'Software',
    revenueM: 730, ebitdaM: 88, ebitdaMargin: 12.1, revenueGrowth: 14.5, leverage: 2.1,
    fcfConversion: 72, marketCapM: 2900, freeCashFlowM: 63, netDebtM: 185, grossMargin: 55.4,
    revenueHistory: [{ year: '2021', revenue: 508 }, { year: '2022', revenue: 637 }, { year: '2023', revenue: 730 }],
  },
  {
    symbol: 'AMCR', name: 'Amcor PLC', sector: 'Industrials', industry: 'Packaging',
    revenueM: 14544, ebitdaM: 2182, ebitdaMargin: 15.0, revenueGrowth: -5.1, leverage: 3.1,
    fcfConversion: 65, marketCapM: 13200, freeCashFlowM: 1418, netDebtM: 6800, grossMargin: 19.2,
    revenueHistory: [{ year: '2021', revenue: 12860 }, { year: '2022', revenue: 15443 }, { year: '2023', revenue: 14544 }],
  },
  {
    symbol: 'XPOF', name: 'Xponential Fitness', sector: 'Consumer', industry: 'Leisure',
    revenueM: 310, ebitdaM: 68, ebitdaMargin: 21.9, revenueGrowth: 22.3, leverage: 4.2,
    fcfConversion: 55, marketCapM: 580, freeCashFlowM: 37, netDebtM: 285, grossMargin: 68.1,
    revenueHistory: [{ year: '2021', revenue: 152 }, { year: '2022', revenue: 254 }, { year: '2023', revenue: 310 }],
  },
  {
    symbol: 'PRFT', name: 'Perficient Inc', sector: 'Technology', industry: 'IT Services',
    revenueM: 924, ebitdaM: 194, ebitdaMargin: 21.0, revenueGrowth: 8.8, leverage: 1.8,
    fcfConversion: 78, marketCapM: 2800, freeCashFlowM: 151, netDebtM: 349, grossMargin: 35.7,
    revenueHistory: [{ year: '2021', revenue: 717 }, { year: '2022', revenue: 849 }, { year: '2023', revenue: 924 }],
  },
  {
    symbol: 'AMSF', name: 'AMERITAS Life Partners', sector: 'Financial Services', industry: 'Insurance',
    revenueM: 1350, ebitdaM: 189, ebitdaMargin: 14.0, revenueGrowth: 5.5, leverage: 1.4,
    fcfConversion: 81, marketCapM: 1100, freeCashFlowM: 153, netDebtM: 264, grossMargin: 28.6,
    revenueHistory: [{ year: '2021', revenue: 1200 }, { year: '2022', revenue: 1280 }, { year: '2023', revenue: 1350 }],
  },
  {
    symbol: 'NEOG', name: 'Neogen Corporation', sector: 'Healthcare', industry: 'Medical Devices',
    revenueM: 892, ebitdaM: 134, ebitdaMargin: 15.0, revenueGrowth: 6.2, leverage: 2.3,
    fcfConversion: 60, marketCapM: 2200, freeCashFlowM: 80, netDebtM: 308, grossMargin: 49.5,
    revenueHistory: [{ year: '2021', revenue: 514 }, { year: '2022', revenue: 839 }, { year: '2023', revenue: 892 }],
  },
  {
    symbol: 'CALX', name: 'Calix Inc', sector: 'Technology', industry: 'Networking',
    revenueM: 633, ebitdaM: 63, ebitdaMargin: 9.9, revenueGrowth: 9.3, leverage: -0.8,
    fcfConversion: 90, marketCapM: 2100, freeCashFlowM: 57, netDebtM: -50, grossMargin: 54.8,
    revenueHistory: [{ year: '2021', revenue: 457 }, { year: '2022', revenue: 579 }, { year: '2023', revenue: 633 }],
  },
]

export const SECTOR_AVERAGES = {
  Technology: { ebitdaMargin: 22, revenueGrowth: 12, leverage: 1.2, grossMargin: 68 },
  Healthcare: { ebitdaMargin: 18, revenueGrowth: 8, leverage: 2.0, grossMargin: 55 },
  Industrials: { ebitdaMargin: 14, revenueGrowth: 5, leverage: 2.5, grossMargin: 30 },
  Consumer: { ebitdaMargin: 15, revenueGrowth: 7, leverage: 2.2, grossMargin: 45 },
  'Financial Services': { ebitdaMargin: 28, revenueGrowth: 6, leverage: 1.5, grossMargin: 60 },
  Energy: { ebitdaMargin: 20, revenueGrowth: 4, leverage: 1.8, grossMargin: 35 },
}
