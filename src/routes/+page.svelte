<script lang="ts">
    import { onMount } from "svelte";
    import { datasets } from "$lib/datasets";
    import { geoData } from "$lib/geoData";
    import {
        getRegionalComparison,
        fetchMultiCountryTrend,
    } from "$lib/services/EurostatService";
    import EnergyChart from "$lib/components/EnergyChart.svelte";
    import GeoComparisonChart from "$lib/components/GeoComparisonChart.svelte";
    import type {
        Dataset,
        Region,
        ChartData,
        MultiSeriesChartData,
    } from "$lib/types";
    import {
        ArrowRight,
        Loader2,
        AlertCircle,
        BarChart3,
        LineChart,
        Search,
    } from "lucide-svelte";

    let selectedDataset = $state<Dataset>(datasets[0] as Dataset);
    let selectedGeos = $state<string[]>(["EU27_2020"]);
    let multiSeriesData = $state<MultiSeriesChartData | null>(null);
    let comparisonData = $state<ChartData | null>(null);
    let viewMode = $state<"trend" | "comparison">("trend");
    let isLoading = $state<boolean>(false);
    let error = $state<string | null>(null);
    let countrySearch = $state<string>("");

    const regions = $derived<Region[]>(
        (geoData as Record<string, Region[]>)[selectedDataset.id] || [],
    );

    const geoLabels = $derived<Record<string, string>>(
        Object.fromEntries(regions.map((r) => [r.code, r.label])),
    );

    const filteredRegions = $derived<Region[]>(
        countrySearch.trim()
            ? regions.filter((r) =>
                  r.label.toLowerCase().includes(countrySearch.toLowerCase()),
              )
            : regions,
    );

    /** Use the 2-letter code for long EU aggregate labels, full label for countries */
    function shortLabel(code: string, label: string): string {
        return /\d/.test(code) ? code : label;
    }

    async function fetchData(
        ds: Dataset,
        geos: string[],
        labels: Record<string, string>,
    ) {
        if (geos.length === 0) return;
        isLoading = true;
        error = null;
        multiSeriesData = null;
        comparisonData = null;
        try {
            const [msData, compData] = await Promise.all([
                fetchMultiCountryTrend(ds.id, geos, labels),
                getRegionalComparison(ds.id),
            ]);
            multiSeriesData = msData;
            comparisonData = compData;
        } catch (e) {
            console.error("Failed to fetch live data", e);
            error =
                "Eurostat API is currently unavailable. Displaying cached/mock data instead.";
            multiSeriesData = {
                labels: ds.dummyData.labels,
                series: [
                    {
                        geoCode: "EU27_2020",
                        label: "EU27 (cached)",
                        color: ds.color,
                        values: ds.dummyData.values,
                    },
                ],
            };
            comparisonData = {
                labels: ["EU27", "Germany", "France"],
                values: [24, 21, 19],
            };
        } finally {
            isLoading = false;
        }
    }

    function selectDataset(ds: Dataset) {
        selectedDataset = ds;
        selectedGeos = ["EU27_2020"];
        const newRegions = (geoData as Record<string, Region[]>)[ds.id] || [];
        const labels = Object.fromEntries(
            newRegions.map((r) => [r.code, r.label]),
        );
        fetchData(ds, ["EU27_2020"], labels);
    }

    function toggleGeo(code: string) {
        if (selectedGeos.includes(code)) {
            if (selectedGeos.length === 1) return; // always keep at least one
            selectedGeos = selectedGeos.filter((g) => g !== code);
        } else {
            if (selectedGeos.length >= 8) return; // cap for chart readability
            selectedGeos = [...selectedGeos, code];
        }
        fetchData(selectedDataset, selectedGeos, geoLabels);
    }

    onMount(() => {
        fetchData(selectedDataset, selectedGeos, geoLabels);
    });
</script>

<div class="dataset-dashboard animate-fade-in">
    <aside class="dataset-sidebar glass-panel">
        <div class="sidebar-header">
            <h3 class="gradient-text">Core Datasets</h3>
            <p class="text-muted">Eurostat Energy Framework</p>
        </div>

        <nav class="dataset-nav">
            {#each datasets as ds}
                <button
                    class="nav-item {selectedDataset.id === ds.id
                        ? 'active'
                        : ''}"
                    onclick={() => selectDataset(ds as Dataset)}
                >
                    <div class="nav-icon" style="color: {ds.color}">
                        <ds.icon size={20} />
                    </div>
                    <span class="nav-label">{ds.name}</span>
                    {#if selectedDataset.id === ds.id}
                        <ArrowRight size={14} class="active-indicator" />
                    {/if}
                </button>
            {/each}
        </nav>
    </aside>

    <main class="dashboard-content">
        <header class="content-header glass-panel animate-fade-in">
            <div class="header-main">
                <div class="header-title">
                    <div class="title-with-icon">
                        <div
                            class="large-icon"
                            style="background: {selectedDataset.color}15; color: {selectedDataset.color}"
                        >
                            <selectedDataset.icon size={32} />
                        </div>
                        <div>
                            <span
                                class="badge"
                                style="border-color: {selectedDataset.color}40; color: {selectedDataset.color}"
                            >
                                {selectedDataset.id}
                            </span>
                            <h1 class="gradient-text">
                                {selectedDataset.name}
                            </h1>
                        </div>
                    </div>
                    <p class="description text-secondary">
                        {selectedDataset.description}
                    </p>
                </div>
            </div>

            {#if error}
                <div class="error-banner animate-fade-in">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </div>
            {/if}

            <div class="quick-stats">
                <div class="q-stat">
                    <span class="q-label">Current Value</span>
                    <span class="q-value">
                        {selectedDataset.dummyData.values[
                            selectedDataset.dummyData.values.length - 1
                        ]}
                        {selectedDataset.unit}
                    </span>
                </div>
                <div class="q-stat">
                    <span class="q-label">Yearly Trend</span>
                    <span class="q-value positive">+2.4%</span>
                </div>
                <div class="q-stat">
                    <span class="q-label">Impact Level</span>
                    <span
                        class="q-value"
                        style="color: {selectedDataset.color}"
                    >
                        {selectedDataset.impact}
                    </span>
                </div>
                <div class="q-stat">
                    <span class="q-label">Benchmark</span>
                    <span class="q-value text-muted"
                        >{selectedDataset.benchmarks}</span
                    >
                </div>
            </div>
        </header>

        {#if viewMode === "trend"}
            <div class="country-picker glass-panel animate-fade-in">
                <div class="picker-top">
                    <div class="picker-meta">
                        <span class="picker-label">Select Countries</span>
                        <span class="filter-badge"
                            >{selectedGeos.length} / 8 selected</span
                        >
                    </div>
                    <div class="filter-search-wrap">
                        <Search size={13} class="search-icon" />
                        <input
                            type="text"
                            placeholder="Search countries..."
                            bind:value={countrySearch}
                            class="search-input"
                        />
                    </div>
                </div>
                <div class="picker-grid">
                    {#each filteredRegions as region}
                        {@const isChecked = selectedGeos.includes(region.code)}
                        {@const isDisabled =
                            !isChecked && selectedGeos.length >= 8}
                        <label
                            class="country-checkbox {isDisabled
                                ? 'disabled'
                                : ''} {isChecked ? 'checked' : ''}"
                        >
                            <input
                                type="checkbox"
                                checked={isChecked}
                                disabled={isDisabled}
                                onchange={() => toggleGeo(region.code)}
                            />
                            <span class="country-name">{region.label}</span>
                        </label>
                    {/each}
                </div>
            </div>
        {/if}

        <div class="data-grids animate-fade-in">
            <section class="card chart-container glass-panel">
                <div class="chart-header">
                    <div class="header-left">
                        <h3>
                            {viewMode === "trend"
                                ? "Trend Analysis"
                                : "Regional Comparison"}
                        </h3>
                    </div>
                    <div class="chart-filters">
                        <button
                            class="filter-btn {viewMode === 'trend'
                                ? 'active'
                                : ''}"
                            onclick={() => (viewMode = "trend")}
                        >
                            <LineChart size={14} /> Trend
                        </button>
                        <button
                            class="filter-btn {viewMode === 'comparison'
                                ? 'active'
                                : ''}"
                            onclick={() => (viewMode = "comparison")}
                        >
                            <BarChart3 size={14} /> Comparison
                        </button>
                    </div>
                </div>
                <div class="chart-content">
                    {#if isLoading}
                        <div class="loading-overlay">
                            <Loader2 class="spin" size={48} />
                            <p>Fetching Eurostat Live Data...</p>
                        </div>
                    {:else if viewMode === "trend" && multiSeriesData}
                        {#key selectedDataset.id + selectedGeos.join(",")}
                            <EnergyChart
                                datasetData={multiSeriesData}
                                name={selectedDataset.name}
                                unit={selectedDataset.unit}
                            />
                        {/key}
                    {:else if viewMode === "comparison" && comparisonData}
                        {#key selectedDataset.id}
                            <GeoComparisonChart
                                datasetData={comparisonData}
                                color={selectedDataset.color}
                                name={selectedDataset.name}
                                unit={selectedDataset.unit}
                            />
                        {/key}
                    {/if}
                </div>
            </section>

            <section class="card insights-panel glass-panel">
                <h3>Strategic Insights</h3>
                <div class="insight-list">
                    <div class="insight-item">
                        <div
                            class="insight-dot"
                            style="background: {selectedDataset.color}"
                        ></div>
                        <p>
                            Current trajectory suggests {selectedDataset.name} will
                            reach target levels by 2030 at current growth rates.
                        </p>
                    </div>
                    <div class="insight-item">
                        <div
                            class="insight-dot"
                            style="background: {selectedDataset.color}"
                        ></div>
                        <p>
                            Strong correlation observed between {selectedDataset.name}
                            and regional economic resilience metrics.
                        </p>
                    </div>
                    <div class="insight-item">
                        <div
                            class="insight-dot"
                            style="background: {selectedDataset.color}"
                        ></div>
                        <p>
                            Recommended focus: Accelerate deployment in
                            high-intensity sectors to optimize {selectedDataset.unit}
                            output.
                        </p>
                    </div>
                </div>
                <div class="sector-preview">
                    <h4>Regional Performance</h4>
                    <div class="bars">
                        {#each ["North", "South", "East", "West", "Central"] as region}
                            <div class="region-bar">
                                <div class="region-label">
                                    <span>{region}</span>
                                    <span
                                        >{Math.floor(
                                            Math.random() * 40 + 60,
                                        )}%</span
                                    >
                                </div>
                                <div class="bar-bg">
                                    <div
                                        class="bar-fill"
                                        style="width: {Math.random() * 40 +
                                            60}%; background: {selectedDataset.color}"
                                    ></div>
                                </div>
                            </div>
                        {/each}
                    </div>
                </div>
            </section>
        </div>
    </main>
</div>

<style>
    .dataset-dashboard {
        display: grid;
        grid-template-columns: 280px 1fr;
        gap: 1.5rem;
        height: calc(100vh - 12rem);
        min-height: 800px;
    }

    .dataset-sidebar {
        padding: 1.5rem;
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
        overflow-y: auto;
    }

    .sidebar-header h3 {
        font-size: 1.25rem;
        margin-bottom: 0.25rem;
    }

    .sidebar-header p {
        font-size: 0.75rem;
        text-transform: uppercase;
        letter-spacing: 1px;
    }

    .dataset-nav {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .nav-item {
        background: transparent;
        border: none;
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 0.75rem 1rem;
        border-radius: 12px;
        color: var(--text-secondary);
        text-align: left;
        font-size: 0.875rem;
        font-weight: 500;
        transition: all 0.2s ease;
        position: relative;
        cursor: pointer;
    }

    .nav-item:hover {
        background: var(--bg-accent);
        color: var(--text-primary);
    }

    .nav-item.active {
        background: rgba(255, 255, 255, 0.05);
        color: var(--text-primary);
        box-shadow: inset 0 0 0 1px var(--glass-border);
    }

    .nav-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 24px;
    }

    :global(.active-indicator) {
        margin-left: auto;
    }

    /* ─── Country Picker Panel (above chart) ─────────── */

    .country-picker {
        padding: 1rem 1.5rem;
        display: flex;
        flex-direction: column;
        gap: 0.85rem;
    }

    .picker-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        flex-wrap: wrap;
    }

    .picker-meta {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .picker-label {
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1px;
        color: var(--text-muted);
    }

    .picker-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 0.3rem;
    }

    .country-checkbox {
        display: flex;
        align-items: center;
        gap: 0.45rem;
        padding: 0.3rem 0.65rem;
        border-radius: 6px;
        border: 1px solid transparent;
        cursor: pointer;
        transition:
            background 0.15s,
            border-color 0.15s;
        user-select: none;
        white-space: nowrap;
    }

    .country-checkbox:hover:not(.disabled) {
        background: rgba(255, 255, 255, 0.06);
        border-color: var(--glass-border);
    }

    .country-checkbox.checked {
        background: rgba(255, 255, 255, 0.07);
        border-color: rgba(255, 255, 255, 0.15);
    }

    .country-checkbox.disabled {
        opacity: 0.35;
        cursor: not-allowed;
    }

    .country-checkbox input[type="checkbox"] {
        accent-color: #10b981;
        width: 13px;
        height: 13px;
        cursor: pointer;
        flex-shrink: 0;
    }

    .country-name {
        font-size: 0.76rem;
        color: var(--text-secondary);
        line-height: 1.2;
    }

    .country-checkbox.checked .country-name {
        color: var(--text-primary);
    }

    /* ─── Dashboard layout ────────────────────────────── */

    .dashboard-content {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
        overflow-y: auto;
    }

    .content-header {
        padding: 2rem;
        display: flex;
        flex-direction: column;
        gap: 2rem;
    }

    .header-main {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
    }

    .title-with-icon {
        display: flex;
        align-items: center;
        gap: 1.5rem;
        margin-bottom: 1rem;
    }

    .large-icon {
        width: 64px;
        height: 64px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .badge {
        font-size: 0.75rem;
        font-weight: 700;
        padding: 0.125rem 0.5rem;
        border: 1px solid;
        border-radius: 99px;
        margin-bottom: 0.5rem;
        display: inline-block;
        text-transform: uppercase;
    }

    .header-title h1 {
        font-size: 2.5rem;
        line-height: 1.1;
    }

    .description {
        font-size: 1.125rem;
        max-width: 600px;
    }

    .quick-stats {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 2rem;
        padding-top: 2rem;
        border-top: 1px solid var(--glass-border);
    }

    .q-stat {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .q-label {
        font-size: 0.75rem;
        color: var(--text-muted);
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .q-value {
        font-size: 1.25rem;
        font-weight: 600;
        font-family: "Outfit", sans-serif;
    }

    .q-value.positive {
        color: var(--color-secondary);
    }

    .data-grids {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 1.5rem;
    }

    .chart-container {
        padding: 1.5rem;
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
        min-height: 500px;
    }

    .chart-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        flex-wrap: wrap;
        gap: 1rem;
    }

    .header-left {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }

    /* ─── Chart filters ───────────────────────────────── */

    .chart-filters {
        display: flex;
        background: var(--bg-accent);
        padding: 0.25rem;
        border-radius: 8px;
        gap: 0.5rem;
    }

    .filter-btn {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: var(--text-secondary);
        font-size: 0.85rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .filter-btn:hover {
        background: rgba(255, 255, 255, 0.1);
        color: var(--text-primary);
    }

    .filter-btn.active {
        background: var(--accent-gradient);
        border-color: transparent;
        color: white;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    }

    .chart-content {
        flex: 1;
    }

    /* ─── Insights panel ──────────────────────────────── */

    .insights-panel {
        padding: 1.5rem;
        display: flex;
        flex-direction: column;
        gap: 2rem;
    }

    .insight-list {
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
    }

    .insight-item {
        display: flex;
        gap: 1rem;
        align-items: flex-start;
    }

    .insight-dot {
        width: 8px;
        height: 8px;
        border-radius: 2px;
        margin-top: 0.4rem;
        flex-shrink: 0;
    }

    .insight-item p {
        font-size: 0.875rem;
        color: var(--text-secondary);
        line-height: 1.4;
    }

    .sector-preview h4 {
        margin-bottom: 1rem;
        font-size: 0.9rem;
        color: var(--text-muted);
        text-transform: uppercase;
    }

    .bars {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .region-bar {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
    }

    .region-label {
        display: flex;
        justify-content: space-between;
        font-size: 0.75rem;
        font-weight: 500;
    }

    .bar-bg {
        height: 6px;
        background: var(--bg-accent);
        border-radius: 3px;
    }

    .bar-fill {
        height: 100%;
        border-radius: 3px;
        opacity: 0.8;
    }

    /* ─── Loading / error ─────────────────────────────── */

    .loading-overlay {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        gap: 1rem;
        color: var(--text-secondary);
    }

    :global(.spin) {
        animation: spin 1s linear infinite;
    }

    @keyframes spin {
        from {
            transform: rotate(0deg);
        }
        to {
            transform: rotate(360deg);
        }
    }

    .error-banner {
        background: rgba(239, 68, 68, 0.1);
        border: 1px solid rgba(239, 68, 68, 0.2);
        color: #ef4444;
        padding: 0.75rem 1.25rem;
        border-radius: 10px;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        font-size: 0.875rem;
        margin-bottom: 1.5rem;
    }

    /* ─── Responsive ──────────────────────────────────── */

    @media (max-width: 1200px) {
        .data-grids {
            grid-template-columns: 1fr;
        }
    }

    @media (max-width: 900px) {
        .dataset-dashboard {
            grid-template-columns: 1fr;
        }
        .dataset-sidebar {
            display: none;
        }
        .quick-stats {
            grid-template-columns: 1fr 1fr;
        }
    }
</style>
