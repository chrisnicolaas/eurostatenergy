import { Zap, Leaf, Factory, Globe, TrendingUp, BarChart3, LineChart, PieChart, Activity, DollarSign } from 'lucide-svelte';

import type { Dataset } from './types';

export const datasets: Dataset[] = [
    {
        id: 'nrg_ind_ren',
        name: 'Renewable Energy Share',
        description: 'Percentage of renewable energy in gross final energy consumption.',
        icon: Leaf,
        unit: '%',
        color: '#10b981',
        impact: 'High',
        benchmarks: 'EEA Standard',
        dummyData: {
            labels: ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'],
            values: [17.5, 18.2, 18.9, 19.8, 20.4, 22.1, 23.0, 23.4, 24.1]
        }
    },
    {
        id: 'nrg_pc_204',
        name: 'Electricity Prices',
        description: 'Detailed electricity prices for households including taxes and levies.',
        icon: DollarSign,
        unit: '€/kWh',
        color: '#f59e0b',
        impact: 'Economic',
        benchmarks: 'EU average: 0.28 €/kWh',
        dummyData: {
            labels: ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'],
            values: [0.21, 0.21, 0.22, 0.23, 0.24, 0.21, 0.25, 0.32, 0.35]
        }
    },
    {
        id: 'nrg_inf_epc',
        name: 'Electrical Capacity',
        description: 'Maximum net generating capacity for renewables (Solar, Wind, Hydro).',
        icon: Zap,
        unit: 'GW',
        color: '#3b82f6',
        impact: 'Infrastructural',
        benchmarks: 'Top layer: Germany/Spain',
        dummyData: {
            labels: ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'],
            values: [450, 480, 520, 560, 610, 680, 750, 840, 950]
        }
    },
    {
        id: 'nrg_bal_s',
        name: 'Energy Balances',
        description: 'Tracks energy flow from production and imports to final use.',
        icon: Activity,
        unit: 'Mtoe',
        color: '#8b5cf6',
        impact: 'Strategic',
        benchmarks: 'Efficiency focus',
        dummyData: {
            labels: ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'],
            values: [1620, 1610, 1630, 1605, 1580, 1450, 1510, 1480, 1440]
        }
    },
    {
        id: 'ten00124',
        name: 'Consumption by Sector',
        description: 'Final energy use broken down by Industry, Transport, and Households.',
        icon: Factory,
        unit: 'Mtoe',
        color: '#ec4899',
        impact: 'Targeted',
        benchmarks: 'Multi-sectoral',
        dummyData: {
            labels: ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'],
            values: [1050, 1060, 1075, 1065, 1055, 980, 1020, 1010, 995]
        }
    },
    {
        id: 'sdg_13_10',
        name: 'GHG Emissions',
        description: 'Total greenhouse gas emissions from energy, industry, and transport.',
        icon: Globe,
        unit: 'Mt CO2 eq',
        color: '#ef4444',
        impact: 'Environmental',
        benchmarks: '2030 Goals',
        dummyData: {
            labels: ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'],
            values: [4200, 4150, 4100, 4000, 3850, 3500, 3700, 3600, 3450]
        }
    },
    {
        id: 'sdg_07_50',
        name: 'Import Dependency',
        description: 'Relies on energy imports from outside borders.',
        icon: TrendingUp,
        unit: '%',
        color: '#06b6d4',
        impact: 'Resilience',
        benchmarks: 'Independence goals',
        dummyData: {
            labels: ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'],
            values: [54, 55, 56, 57, 60, 58, 59, 61, 57]
        }
    },
    {
        id: 'nama_10_gdp',
        name: 'GDP Components',
        description: 'Macroeconomic data for calculating energy intensity.',
        icon: BarChart3,
        unit: 'Billion €',
        color: '#14b8a6',
        impact: 'Economic',
        benchmarks: 'Growth metrics',
        dummyData: {
            labels: ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'],
            values: [12500, 12800, 13200, 13600, 13900, 13100, 14200, 14800, 15200]
        }
    },
    {
        id: 'sdg_07_20',
        name: 'Energy Intensity',
        description: 'A ratio of energy consumption to GDP (Efficiency metric).',
        icon: LineChart,
        unit: 'koe/1000€',
        color: '#f97316',
        impact: 'Efficiency',
        benchmarks: 'Intensity target',
        dummyData: {
            labels: ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'],
            values: [125, 122, 119, 116, 113, 110, 107, 104, 101]
        }
    },
    {
        id: 'prc_hicp_midx',
        name: 'HICP - Energy Prices',
        description: 'Inflation index specifically for energy products.',
        icon: PieChart,
        unit: 'Index',
        color: '#6366f1',
        impact: 'Consumer',
        benchmarks: 'Inflation factor',
        dummyData: {
            labels: ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'],
            values: [100, 98, 102, 108, 112, 105, 125, 160, 155]
        }
    }
];
