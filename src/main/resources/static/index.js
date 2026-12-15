async function loadModuleCount(element) {
    try {
        const response = await fetch(element.dataset.countUrl);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const records = await response.json();
        if (!Array.isArray(records)) {
            throw new Error("A API não retornou uma lista.");
        }

        element.textContent = String(records.length);
    } catch (error) {
        element.textContent = "—";
        element.title = `Não foi possível carregar a quantidade: ${error.message}`;
        element.setAttribute("aria-label", element.title);
    }
}

document.querySelectorAll("[data-count-url]").forEach(loadModuleCount);
