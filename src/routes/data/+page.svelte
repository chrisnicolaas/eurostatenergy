<script lang="ts">
    import { datasets } from "$lib/datasets";
    import type { Dataset } from "$lib/types";
    import { ExternalLink, X, ArrowRight } from "lucide-svelte";

    let selected = $state<Dataset | null>(null);

    const eurostatBase = "https://ec.europa.eu/eurostat/databrowser/view";

    function eurostatUrl(id: string): string {
        return `${eurostatBase}/${id}/default/table`;
    }

    // Descriptive paragraphs per dataset (richer than the short description)
    const details: Record<
        string,
        { about: string; methodology: string; frequency: string }
    > = {
        nrg_ind_ren: {
            about: "Tracks the share of energy from renewable sources (wind, solar, hydro, biomass, geothermal, ocean) in gross final energy consumption across EU member states. Used as a primary indicator for the EU Renewable Energy Directive (RED II/III) progress monitoring.",
            methodology:
                "Calculated as renewable energy consumption divided by gross final energy consumption × 100. Data are collected from national statistical offices via the SHARES (Short Assessment of Renewable Energy Sources) tool.",
            frequency: "Annual — typically published with a 2-year lag.",
        },
        nrg_pc_204: {
            about: "Detailed electricity price statistics for household consumers, broken down by consumption band, tax category, and grid zone. The prices include network charges, energy component, taxes, and levies.",
            methodology:
                "Prices are collected twice a year (January 1 and July 1 reference dates) from national regulators and energy companies. All values are expressed in € per kWh including VAT and other recoverable taxes.",
            frequency: "Semi-annual (bi-yearly reference dates).",
        },
        nrg_inf_epc: {
            about: "Reports maximum net generating capacity of electrical plants, disaggregated by energy source including nuclear, hydro, wind onshore/offshore, solar photovoltaic, biomass, and more. Critical for grid planning and renewable deployment tracking.",
            methodology:
                "Capacity is expressed in MW and reported as the maximum net output a power plant can deliver continuously. Data are aggregated from national transmission system operators (TSOs).",
            frequency: "Annual — reference date is December 31 of each year.",
        },
        nrg_bal_s: {
            about: "A comprehensive snapshot of the energy system covering production, imports, exports, bunkers, gross inland consumption, transformation, and final energy use by sector. Used at EU and national level for long-term energy planning.",
            methodology:
                "Energy flows are expressed in thousand tonnes of oil equivalent (ktoe) and follow the IEA/Eurostat joint energy statistics methodology. Balance entries are cross-validated for internal consistency.",
            frequency: "Annual (preliminary estimates + final data).",
        },
        ten00124: {
            about: "Reports final energy consumption broken into three broad sectors: industry, transport, and households/services. Essential for identifying demand-side efficiency potential and policy targeting.",
            methodology:
                "Sectoral splits are derived from the energy balance statistics. Values are in Mtoe and may include agriculture, services, and non-energy uses depending on the aggregation level selected.",
            frequency: "Annual.",
        },
        sdg_13_10: {
            about: "Greenhouse gas emissions indicator from the EU Sustainable Development Goals framework. Covers CO₂, CH₄, N₂O, HFCs, PFCs, SF₆, and NF₃ expressed in CO₂ equivalents, tracking progress against EU 2030 and 2050 climate targets.",
            methodology:
                "Based on national GHG inventories submitted to the UNFCCC. Emissions are allocated by source sector: energy, industrial processes, agriculture, LULUCF, and waste. Reported in million tonnes of CO₂ equivalent.",
            frequency: "Annual — submitted to UNFCCC by April 15 each year.",
        },
        sdg_07_50: {
            about: "Measures the degree to which a country depends on energy imports, calculated as the ratio of net energy imports to gross inland consumption plus marine bunkers. High dependency indicates vulnerability to supply disruptions and price shocks.",
            methodology:
                "Net imports = imports − exports. The rate is expressed as a percentage and can exceed 100% if energy is exported after prior import. Values near 0 indicate near energy self-sufficiency.",
            frequency: "Annual.",
        },
        nama_10_gdp: {
            about: "Main GDP and expenditure aggregates from the National Accounts framework. Used in the dashboard to compute energy intensity (energy use per unit of GDP) and cross-reference economic drivers of energy demand.",
            methodology:
                "Based on ESA 2010 National Accounts standards. GDP is reported in both current prices and chain-linked volumes. Values in Million EUR (current prices) unless otherwise indicated.",
            frequency: "Quarterly (annual revisions in autumn).",
        },
        sdg_07_20: {
            about: "Measures how efficiently an economy uses its energy relative to its GDP output. A declining trend indicates that the economy is using less energy to produce one unit of economic value — a key sustainability metric.",
            methodology:
                "Calculated as gross inland consumption of energy (in kgoe) divided by GDP (in thousands of euros at 2015 chain-linked prices). Published as part of the SDG 7 monitoring framework.",
            frequency: "Annual.",
        },
        prc_hicp_midx: {
            about: "Harmonised Index of Consumer Prices (HICP) sub-index specifically for energy products including electricity, gas, liquid fuels, and solid fuels. Reflects the inflation experience of households for energy bills.",
            methodology:
                "Calculated using a Laspeyres chain-linked index with a base index of 100 set to 2015. Price data are collected from retailers across all EU member states. Used for inflation targeting and cost-of-living analysis.",
            frequency: "Monthly.",
        },
    };

    function select(ds: Dataset) {
        selected = selected?.id === ds.id ? null : ds;
    }
</script>

<svelte:head>
    <title>Datasets — Eurostat Energy</title>
    <meta
        name="description"
        content="Browse the 10 core Eurostat energy datasets used in this dashboard."
    />
</svelte:head>

<div class="page animate-fade-in">
    <div class="page-header">
        <div>
            <h1 class="gradient-text">Core Datasets</h1>
            <p class="subtitle text-secondary">
                10 Eurostat indicators powering the Energy Intelligence
                Dashboard
            </p>
        </div>
    </div>

    <div class="layout">
        <!-- Card Grid -->
        <div class="card-grid">
            {#each datasets as ds}
                {@const isActive = selected?.id === ds.id}
                <button
                    class="ds-card glass-panel {isActive ? 'active' : ''}"
                    onclick={() => select(ds as Dataset)}
                    style="--ds-color: {ds.color}"
                >
                    <div class="card-top">
                        <div
                            class="card-icon"
                            style="background: {ds.color}18; color: {ds.color}"
                        >
                            <ds.icon size={22} />
                        </div>
                        <span
                            class="impact-pill"
                            style="color: {ds.color}; border-color: {ds.color}40"
                        >
                            {ds.impact}
                        </span>
                    </div>
                    <div class="card-body">
                        <code class="ds-code">{ds.id}</code>
                        <h3>{ds.name}</h3>
                        <p class="ds-desc text-secondary">{ds.description}</p>
                    </div>
                    <div class="card-footer">
                        <span class="unit-badge">{ds.unit}</span>
                        <ArrowRight
                            size={14}
                            class="arrow {isActive ? 'rotated' : ''}"
                        />
                    </div>
                </button>
            {/each}
        </div>

        <!-- Detail Panel -->
        {#if selected}
            {@const detail = details[selected.id]}
            <aside
                class="detail-panel glass-panel animate-fade-in"
                style="--ds-color: {selected.color}"
            >
                <div class="detail-header">
                    <div
                        class="detail-icon"
                        style="background: {selected.color}18; color: {selected.color}"
                    >
                        <selected.icon size={28} />
                    </div>
                    <div>
                        <code class="ds-code">{selected.id}</code>
                        <h2>{selected.name}</h2>
                    </div>
                    <button
                        class="close-btn"
                        onclick={() => (selected = null)}
                        aria-label="Close"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div class="detail-meta">
                    <div class="meta-item">
                        <span class="meta-label">Unit</span>
                        <span class="meta-value">{selected.unit}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Impact</span>
                        <span class="meta-value" style="color: {selected.color}"
                            >{selected.impact}</span
                        >
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Benchmark</span>
                        <span class="meta-value">{selected.benchmarks}</span>
                    </div>
                    {#if detail}
                        <div class="meta-item">
                            <span class="meta-label">Frequency</span>
                            <span class="meta-value">{detail.frequency}</span>
                        </div>
                    {/if}
                </div>

                {#if detail}
                    <div class="detail-sections">
                        <div class="detail-section">
                            <h4>About this Dataset</h4>
                            <p>{detail.about}</p>
                        </div>
                        <div class="detail-section">
                            <h4>Methodology</h4>
                            <p>{detail.methodology}</p>
                        </div>
                    </div>
                {/if}

                <a
                    href={eurostatUrl(selected.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="source-link"
                >
                    <ExternalLink size={15} />
                    View on Eurostat Databrowser
                </a>
            </aside>
        {/if}
    </div>
</div>

<style>
    .page {
        display: flex;
        flex-direction: column;
        gap: 2rem;
    }

    .page-header {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 1rem;
    }

    .page-header h1 {
        font-size: 2.25rem;
        margin-bottom: 0.35rem;
    }

    .subtitle {
        font-size: 1rem;
    }

    /* ─── Layout: grid + side panel ──────────────────── */

    .layout {
        display: grid;
        grid-template-columns: 1fr;
        gap: 1.5rem;
        align-items: start;
        transition: grid-template-columns 0.3s ease;
    }

    .layout:has(.detail-panel) {
        grid-template-columns: 1fr 380px;
    }

    /* ─── Card grid ───────────────────────────────────── */

    .card-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
        gap: 1rem;
    }

    .ds-card {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        padding: 1.25rem;
        border-radius: 16px;
        cursor: pointer;
        text-align: left;
        background: var(--bg-secondary);
        border: 1px solid var(--glass-border);
        transition: all 0.2s ease;
        color: inherit;
        font-family: inherit;
        position: relative;
        overflow: hidden;
    }

    .ds-card::before {
        content: "";
        position: absolute;
        inset: 0;
        background: var(--ds-color);
        opacity: 0;
        transition: opacity 0.2s ease;
    }

    .ds-card:hover::before {
        opacity: 0.03;
    }

    .ds-card:hover {
        border-color: color-mix(in srgb, var(--ds-color) 40%, transparent);
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    }

    .ds-card.active {
        border-color: color-mix(in srgb, var(--ds-color) 60%, transparent);
        box-shadow:
            0 0 0 1px color-mix(in srgb, var(--ds-color) 30%, transparent),
            0 8px 24px rgba(0, 0, 0, 0.2);
    }

    .ds-card.active::before {
        opacity: 0.05;
    }

    .card-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    .card-icon {
        width: 42px;
        height: 42px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }

    .impact-pill {
        font-size: 0.7rem;
        font-weight: 700;
        border: 1px solid;
        border-radius: 99px;
        padding: 0.15rem 0.55rem;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .card-body {
        display: flex;
        flex-direction: column;
        gap: 0.3rem;
        flex: 1;
    }

    .ds-code {
        font-size: 0.7rem;
        color: var(--text-muted);
        font-family: "Courier New", monospace;
    }

    .card-body h3 {
        font-size: 0.95rem;
        font-weight: 700;
        line-height: 1.3;
    }

    .ds-desc {
        font-size: 0.8rem;
        line-height: 1.5;
        margin-top: 0.2rem;
    }

    .card-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: 0.75rem;
        border-top: 1px solid var(--glass-border);
    }

    .unit-badge {
        font-size: 0.75rem;
        font-weight: 600;
        background: var(--bg-accent);
        padding: 0.2rem 0.6rem;
        border-radius: 6px;
        color: var(--text-secondary);
        font-family: "Courier New", monospace;
    }

    :global(.arrow) {
        color: var(--text-muted);
        transition:
            transform 0.25s ease,
            color 0.2s;
    }

    :global(.arrow.rotated) {
        transform: rotate(90deg);
        color: var(--ds-color, var(--text-primary));
    }

    /* ─── Detail panel ────────────────────────────────── */

    .detail-panel {
        position: sticky;
        top: 1.5rem;
        padding: 1.75rem;
        border-radius: 18px;
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
        border-left: 2px solid
            color-mix(in srgb, var(--ds-color) 40%, transparent);
    }

    .detail-header {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
    }

    .detail-icon {
        width: 52px;
        height: 52px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }

    .detail-header h2 {
        font-size: 1.25rem;
        line-height: 1.3;
    }

    .close-btn {
        margin-left: auto;
        background: var(--bg-accent);
        border: 1px solid var(--glass-border);
        color: var(--text-muted);
        border-radius: 8px;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        transition:
            color 0.15s,
            background 0.15s;
    }

    .close-btn:hover {
        color: var(--text-primary);
        background: rgba(255, 255, 255, 0.08);
    }

    /* ─── Meta grid ───────────────────────────────────── */

    .detail-meta {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
        background: var(--bg-accent);
        border-radius: 12px;
        padding: 1rem;
    }

    .meta-item {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
    }

    .meta-label {
        font-size: 0.68rem;
        text-transform: uppercase;
        letter-spacing: 0.8px;
        color: var(--text-muted);
        font-weight: 700;
    }

    .meta-value {
        font-size: 0.85rem;
        font-weight: 600;
        color: var(--text-primary);
    }

    /* ─── Detail sections ─────────────────────────────── */

    .detail-sections {
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
    }

    .detail-section h4 {
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.8px;
        color: var(--text-muted);
        margin-bottom: 0.5rem;
    }

    .detail-section p {
        font-size: 0.875rem;
        color: var(--text-secondary);
        line-height: 1.7;
    }

    /* ─── Source link ─────────────────────────────────── */

    .source-link {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.8rem;
        font-weight: 600;
        color: var(--ds-color);
        text-decoration: none;
        padding: 0.6rem 1rem;
        border: 1px solid color-mix(in srgb, var(--ds-color) 30%, transparent);
        border-radius: 8px;
        background: color-mix(in srgb, var(--ds-color) 8%, transparent);
        transition:
            background 0.2s,
            border-color 0.2s;
        align-self: flex-start;
    }

    .source-link:hover {
        background: color-mix(in srgb, var(--ds-color) 16%, transparent);
        border-color: color-mix(in srgb, var(--ds-color) 50%, transparent);
    }

    /* ─── Responsive ──────────────────────────────────── */

    @media (max-width: 900px) {
        .layout:has(.detail-panel) {
            grid-template-columns: 1fr;
        }

        .detail-panel {
            position: static;
        }

        .card-grid {
            grid-template-columns: 1fr 1fr;
        }
    }

    @media (max-width: 600px) {
        .card-grid {
            grid-template-columns: 1fr;
        }
    }
</style>
