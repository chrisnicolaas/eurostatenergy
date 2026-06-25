<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { Chart, registerables } from "chart.js";
    import type { MultiSeriesChartData } from "$lib/types";
    Chart.register(...registerables);

    let {
        datasetData,
        name,
        unit,
    }: {
        datasetData: MultiSeriesChartData;
        name: string;
        unit: string;
    } = $props();

    let canvas: HTMLCanvasElement | undefined = $state();
    let chartInstance: Chart | null = null;

    function initChart() {
        if (!canvas) return;

        if (chartInstance) {
            chartInstance.destroy();
            chartInstance = null;
        }

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const snapshot = $state.snapshot(datasetData);

        try {
            chartInstance = new Chart(ctx, {
                type: "line",
                data: {
                    labels: snapshot.labels,
                    datasets: snapshot.series.map((s) => ({
                        label: s.label,
                        data: s.values,
                        borderColor: s.color,
                        backgroundColor: `${s.color}18`,
                        fill: snapshot.series.length === 1,
                        tension: 0.4,
                        borderWidth: 2.5,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        pointBackgroundColor: s.color,
                        pointBorderColor: "transparent",
                    })),
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    animation: {
                        duration: 500,
                        easing: "easeOutQuart",
                    },
                    interaction: {
                        mode: "index",
                        intersect: false,
                    },
                    plugins: {
                        legend: {
                            display: true,
                            position: "top",
                            labels: {
                                color: "#94a3b8",
                                font: { family: "Outfit", size: 12 },
                                boxWidth: 12,
                                boxHeight: 12,
                                padding: 16,
                                usePointStyle: true,
                                pointStyle: "circle",
                            },
                        },
                        tooltip: {
                            backgroundColor: "rgba(15, 18, 24, 0.95)",
                            padding: 12,
                            titleFont: { size: 13, weight: "bold" },
                            bodyFont: { size: 12, family: "Outfit" },
                            borderColor: "rgba(255, 255, 255, 0.1)",
                            borderWidth: 1,
                            callbacks: {
                                label: (ctx) =>
                                    ` ${ctx.dataset.label}: ${ctx.parsed.y} ${unit}`,
                            },
                        },
                    },
                    scales: {
                        y: {
                            grid: { color: "rgba(255, 255, 255, 0.05)" },
                            ticks: {
                                color: "#64748b",
                                font: { family: "Outfit", size: 11 },
                            },
                            title: {
                                display: true,
                                text: unit,
                                color: "#475569",
                                font: { size: 11 },
                            },
                        },
                        x: {
                            grid: { color: "transparent" },
                            ticks: {
                                color: "#64748b",
                                font: { family: "Outfit", size: 11 },
                            },
                        },
                    },
                },
            });
        } catch (error) {
            console.error("EnergyChart: Failed to init chart", error);
        }
    }

    onMount(() => {
        const timer = setTimeout(initChart, 50);
        return () => clearTimeout(timer);
    });

    onDestroy(() => {
        if (chartInstance) chartInstance.destroy();
    });
</script>

<div class="chart-wrapper">
    <canvas bind:this={canvas}></canvas>
</div>

<style>
    .chart-wrapper {
        width: 100%;
        height: 100%;
        min-height: 400px;
        position: relative;
    }
</style>
