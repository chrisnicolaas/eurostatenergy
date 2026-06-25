<script>
    import "../app.css";
    import { onMount } from "svelte";

    let { children } = $props();
</script>

<div class="app-container">
    <nav class="glass-panel main-nav animate-fade-in">
        <div class="nav-content">
            <div class="logo">
                <span class="gradient-text">EUROSTAT</span> ENERGY
            </div>
            <div class="nav-links">
                <a href="/">Dashboard</a>
                <a href="/analysis">Analysis</a>
                <a href="/data">Datasets</a>
            </div>
        </div>
    </nav>

    <main>
        {@render children()}
    </main>

    <footer class="glass-panel animate-fade-in">
        <div class="footer-content">
            <p>
                &copy; 2026 Eurostat Energy Intelligence platform. Powered by
                Svelte 5 and Chart.js.
            </p>
        </div>
    </footer>
</div>

<style>
    .app-container {
        display: flex;
        flex-direction: column;
        min-height: 100vh;
        padding: 1rem;
        gap: 1.5rem;
    }

    .main-nav {
        padding: 1rem 2rem;
        position: sticky;
        top: 1rem;
        z-index: 100;
    }

    .nav-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        max-width: 1400px;
        margin: 0 auto;
        width: 100%;
    }

    .logo {
        font-family: "Outfit", sans-serif;
        font-weight: 700;
        font-size: 1.5rem;
        letter-spacing: -0.5px;
    }

    .nav-links {
        display: flex;
        gap: 2rem;
    }

    .nav-links a {
        color: var(--text-secondary);
        text-decoration: none;
        font-weight: 500;
        transition: color 0.2s ease;
    }

    .nav-links a:hover {
        color: var(--text-primary);
    }

    main {
        flex: 1;
        max-width: 1400px;
        margin: 0 auto;
        width: 100%;
    }

    footer {
        padding: 2rem;
        text-align: center;
        color: var(--text-muted);
        font-size: 0.875rem;
    }

    .footer-content {
        max-width: 1400px;
        margin: 0 auto;
    }
</style>
