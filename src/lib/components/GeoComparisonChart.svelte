<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { Chart, registerables } from "chart.js";
    import type { ChartData } from "$lib/types";
    Chart.register(...registerables);

    let { datasetData, color, name, unit }: {
        datasetData: ChartData;
        color: string;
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

        const data = $state.snapshot(datasetData);

        const combined = data.labels
            .map((l, i) => ({ label: l, value: data.values[i] }))
            .filter((item) => item.value > 0)
            .sort((a, b) => b.value - a.value);

        const labels = combined.map((i) => i.label);
        const values = combined.map((i) => i.value);

        try {
            chartInstance = new Chart(ctx, {
                type: "bar",
                data: {
                    labels: labels,
                    datasets: [
                        {
                            label: `${name} (${unit})`,
                            data: values,
                            backgroundColor: `${color}80`,
                            borderColor: color,
                            borderWidth: 1,
                            borderRadius: 4,
                        },
                    ],
                },
                options: {
                    indexAxis: "y",
                    responsive: true,
                    maintainAspectRatio: false,
                    animation: {
                        duration: 800,
                        easing: "easeOutQuart",
                    },
                    plugins: {
                        legend: {
                            display: false,
                        },
                        tooltip: {
                            backgroundColor: "rgba(15, 18, 24, 0.9)",
                            padding: 12,
                            titleFont: { size: 14, weight: "bold" },
                            bodyFont: { size: 13 },
                            borderColor: "rgba(255, 255, 255, 0.1)",
                            borderWidth: 1,
                        },
                    },
                    scales: {
                        x: {
                            grid: { color: "rgba(255, 255, 255, 0.05)" },
                            ticks: { color: "#64748b" },
                        },
                        y: {
                            grid: { display: false },
                            ticks: {
                                color: "#94a3b8",
                                font: { family: "Outfit", size: 11 },
                            },
                        },
                    },
                },
            });
        } catch (error) {
            console.error("GeoComparisonChart: Failed to init chart", error);
        }
    }

    onMount(() => {
        const timer = setTimeout(initChart, 50);
        return () => clearTimeout(timer);
    });

    onDestroy(() => {
        if (chartInstance) {
            chartInstance.destroy();
        }
    });
</script>

<div class="chart-wrapper">
    <canvas bind:this={canvas}></canvas>
</div>

<style>
    .chart-wrapper {
        width: 100%;
        height: 600px;
        min-height: 400px;
        position: relative;
    }
</style>
