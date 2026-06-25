/**
 * EurostatService.ts
 * Handles fetching and parsing of Eurostat JSON-stat data for the Energy Intelligence Dashboard.
 */

import type { ChartData, EurostatJsonStat, CountrySeries, MultiSeriesChartData } from '../types';

const BASE_URL = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data';

/** Distinct colors for up to 10 simultaneously-selected countries */
const SERIES_COLORS: string[] = [
    '#10b981', // emerald
    '#3b82f6', // blue
    '#f59e0b', // amber
    '#ec4899', // pink
    '#8b5cf6', // violet
    '#06b6d4', // cyan
    '#ef4444', // red
    '#f97316', // orange
    '#14b8a6', // teal
    '#6366f1', // indigo
];

interface EurostatOptions {
    geo?: string | null;
    unit?: string;
    lastTimePeriod?: number | null;
    isComparison?: boolean;
}

/**
 * Fetches data from Eurostat and parses it into a format suitable for Chart.js
 */
export async function fetchEurostatData(datasetCode: string, options: EurostatOptions = {}): Promise<ChartData> {
    const geo = options.geo || 'EU27_2020';
    const lastTimePeriod = options.lastTimePeriod || null;

    let url = `${BASE_URL}/${datasetCode}?format=JSON&lang=en`;
    if (geo) url += `&geo=${geo}`;
    if (lastTimePeriod) url += `&lastTimePeriod=${lastTimePeriod}`;

    console.log(`EurostatService: Fetching ${url}`);

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const data: EurostatJsonStat = await response.json();
        return parseJsonStat(data, options.isComparison);
    } catch (error) {
        console.error(`EurostatService: Failed to fetch ${datasetCode}`, error);
        throw error;
    }
}

function parseJsonStat(data: EurostatJsonStat, isComparison = false): ChartData {
    if (!data || !data.dimension || !data.value) {
        throw new Error('Invalid JSON-stat format received from Eurostat');
    }

    const dimKeys = Object.keys(data.dimension);

    if (isComparison) {
        const geoDimKey = dimKeys.find(k => k.toLowerCase().includes('geo'));
        if (!geoDimKey) throw new Error('Could not identify geo dimension');

        const geoDim = data.dimension[geoDimKey];
        const labels = Object.values(geoDim.category.label) as string[];
        const values = labels.map((_, index) => data.value[index] ?? 0);
        return { labels, values };
    } else {
        const timeDimKey = dimKeys.find(k => k.toLowerCase().includes('time'));
        if (!timeDimKey) throw new Error('Could not identify time dimension');

        const timeDim = data.dimension[timeDimKey];
        const labels = Object.values(timeDim.category.label) as string[];
        const rawValues = Object.values(data.value) as number[];
        const values = labels.map((_, index) => rawValues[index] || 0);
        return { labels, values };
    }
}

export async function getCoreDataset(datasetCode: string, geo: string | null = null): Promise<ChartData> {
    const config: Record<string, { unit: string; geo: string }> = {
        'nrg_ind_ren': { unit: 'PC', geo: 'EU27_2020' },
        'nrg_pc_204': { unit: 'KWH', geo: 'EU27_2020' },
        'nrg_inf_epc': { unit: 'MW', geo: 'EU27_2020' },
        'nrg_bal_s': { unit: 'MTOE', geo: 'EU27_2020' },
        'ten00124': { unit: 'MTOE', geo: 'EU27_2020' },
        'sdg_13_10': { unit: 'T_CO2E', geo: 'EU27_2020' },
        'sdg_07_50': { unit: 'NR', geo: 'EU27_2020' },
        'nama_10_gdp': { unit: 'CP_MEUR', geo: 'EU27_2020' },
        'sdg_07_20': { unit: 'KGOE_MEUR', geo: 'EU27_2020' },
        'prc_hicp_midx': { unit: 'I15', geo: 'EU27_2020' }
    };

    const options = {
        ...(config[datasetCode] || {}),
        geo: geo || (config[datasetCode]?.geo || 'EU27_2020')
    };
    return fetchEurostatData(datasetCode, options);
}

export async function getRegionalComparison(datasetCode: string): Promise<ChartData> {
    const config: Record<string, { unit: string }> = {
        'nrg_ind_ren': { unit: 'PC' },
        'nrg_pc_204': { unit: 'KWH' },
        'nrg_inf_epc': { unit: 'MW' },
        'nrg_bal_s': { unit: 'MTOE' },
        'ten00124': { unit: 'MTOE' },
        'sdg_13_10': { unit: 'T_CO2E' },
        'sdg_07_50': { unit: 'NR' },
        'nama_10_gdp': { unit: 'CP_MEUR' },
        'sdg_07_20': { unit: 'KGOE_MEUR' },
        'prc_hicp_midx': { unit: 'I15' }
    };

    const options = {
        ...(config[datasetCode] || {}),
        geo: null,
        lastTimePeriod: 1,
        isComparison: true
    };

    return fetchEurostatData(datasetCode, options);
}

/**
 * Fetches time-series data for multiple countries in parallel and returns
 * a MultiSeriesChartData suitable for a multi-line Chart.js chart.
 * Uses Promise.allSettled so a single failing geo never blocks the others.
 */
export async function fetchMultiCountryTrend(
    datasetCode: string,
    geoCodes: string[],
    geoLabels: Record<string, string>
): Promise<MultiSeriesChartData> {
    const results = await Promise.allSettled(
        geoCodes.map(code => getCoreDataset(datasetCode, code))
    );

    const series: CountrySeries[] = [];
    let sharedLabels: string[] = [];

    results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
            if (sharedLabels.length === 0) sharedLabels = result.value.labels;
            series.push({
                geoCode: geoCodes[index],
                label: geoLabels[geoCodes[index]] ?? geoCodes[index],
                color: SERIES_COLORS[index % SERIES_COLORS.length],
                values: result.value.values,
            });
        } else {
            console.warn(`fetchMultiCountryTrend: skipped ${geoCodes[index]}`, result.reason);
        }
    });

    return { labels: sharedLabels, series };
}
