// Shows the view count, adding one view per browser session.
async function updateCounter() {
    const counter = document.querySelector(".counter-number");
    try {
        const counted = sessionStorage.getItem("viewCounted");
        const response = await fetch("/api/views", { method: counted ? "GET" : "POST" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const { views } = await response.json();
        sessionStorage.setItem("viewCounted", "1");
        counter.textContent = `👀 Views: ${views.toLocaleString()}`;
    } catch (error) {
        console.error("View counter failed:", error);
        counter.hidden = true;
    }
}
updateCounter();
