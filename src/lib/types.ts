import type { Component } from 'svelte';

export interface Dataset {
    id: string;
    name: string;
    description: string;
    icon: Component<any>;
    unit: string;
    color: string;
    impact: string;
    benchmarks: string;
    dummyData: {
        labels: string[];
        values: number[];
    };
}

export interface Region {
    code: string;
    label: string;
}

export interface ChartData {
    labels: string[];
    values: number[];
}

// ─── Multi-country / multi-series ────────────────────────────────────────────

export interface CountrySeries {
    geoCode: string;
    label: string;
    color: string;
    values: number[];
}

export interface MultiSeriesChartData {
    labels: string[];   // shared time axis (years)
    series: CountrySeries[];
}

// ─── Eurostat JSON-stat API Response ─────────────────────────────────────────

export interface EurostatCategory {
    /** Maps code → positional index  e.g. { "2015": 0, "2016": 1 } */
    index: Record<string, number>;
    /** Maps code → human label  e.g. { "DE": "Germany" } */
    label: Record<string, string>;
}

export interface EurostatDimension {
    label: string;
    category: EurostatCategory;
}

/**
 * Shape of the raw response from:
 * https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/{code}?format=JSON
 */
export interface EurostatJsonStat {
    version: string;
    class: string;
    label: string;
    source: string;
    updated: string;
    /** Ordered list of dimension keys e.g. ["unit", "geo", "TIME_PERIOD"] */
    id: string[];
    /** Size of each dimension e.g. [1, 1, 9] */
    size: number[];
    dimension: Record<string, EurostatDimension>;
    /** Flat value array keyed by positional string index; null = missing observation */
    value: Record<string, number | null>;
    extension?: Record<string, unknown>;
}
