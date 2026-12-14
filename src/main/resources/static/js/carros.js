const apiUrl = "/carro";
const vehicleList = document.querySelector("#vehicle-list");
const vehicleCount = document.querySelector("#vehicle-count");
const resultsLabel = document.querySelector("#results-label");
const searchInput = document.querySelector("#vehicle-search");
const form = document.querySelector("#vehicle-form");
const formMessage = document.querySelector("#form-message");
const submitButton = document.querySelector("#submit-button");
const submitLabel = document.querySelector("#submit-label");
const cancelEditButton = document.querySelector("#cancel-edit");
const plateInput = document.querySelector("#plate");
const modelInput = document.querySelector("#model");
const colorInput = document.querySelector("#color");

let vehicles = [];
let editingPlate = null;

function showMessage(message, isError = false) {
    formMessage.textContent = message;
    formMessage.classList.toggle("error", isError);
    formMessage.hidden = false;
}

function clearMessage() {
    formMessage.textContent = "";
    formMessage.classList.remove("error");
    formMessage.hidden = true;
}

async function errorMessage(response) {
    const body = await response.text();

    if (!body) {
        return `A solicitação falhou (${response.status}).`;
    }

    try {
        const error = JSON.parse(body);
        return error.detail || error.message || error.error || body;
    } catch {
        return body;
    }
}

function createIcon(path) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 20 20");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");

    const shape = document.createElementNS("http://www.w3.org/2000/svg", "path");
    shape.setAttribute("d", path);
    shape.setAttribute("stroke", "currentColor");
    shape.setAttribute("stroke-width", "1.5");
    shape.setAttribute("stroke-linecap", "round");
    shape.setAttribute("stroke-linejoin", "round");
    svg.append(shape);
    return svg;
}

function createVehicleRow(vehicle) {
    const row = document.createElement("tr");

    const modelCell = document.createElement("td");
    const vehicleName = document.createElement("div");
    vehicleName.className = "vehicle-cell";
    const avatar = document.createElement("span");
    avatar.className = "vehicle-avatar";
    avatar.append(createIcon("M2.5 11.5 4.3 6.8A2 2 0 0 1 6.2 5.5h7.6a2 2 0 0 1 1.9 1.3l1.8 4.7v4h-1.7v-1.6H4.2v1.6H2.5v-4Zm1.7-.2h11.6M5.5 13h.01m9 0h.01"));
    const model = document.createElement("span");
    model.textContent = vehicle.modelo || "Modelo não informado";
    vehicleName.append(avatar, model);
    modelCell.append(vehicleName);

    const plateCell = document.createElement("td");
    const plate = document.createElement("span");
    plate.className = "plate-badge";
    plate.textContent = vehicle.placa || "—";
    plateCell.append(plate);

    const colorCell = document.createElement("td");
    colorCell.textContent = vehicle.cor || "—";

    const actionsCell = document.createElement("td");
    const actions = document.createElement("div");
    actions.className = "row-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "icon-button";
    editButton.dataset.action = "edit";
    editButton.dataset.plate = vehicle.placa;
    editButton.setAttribute("aria-label", `Editar ${vehicle.modelo}, placa ${vehicle.placa}`);
    editButton.title = "Editar veículo";
    editButton.append(createIcon("M11.5 4.5 15.5 8.5M3.5 16.5l3.8-.8 8.9-8.9a1.4 1.4 0 0 0-2-2l-8.9 8.9-.8 2.8ZM11 16.5h5.5"));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "icon-button delete";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.plate = vehicle.placa;
    deleteButton.setAttribute("aria-label", `Excluir ${vehicle.modelo}, placa ${vehicle.placa}`);
    deleteButton.title = "Excluir veículo";
    deleteButton.append(createIcon("M4.5 6h11m-9.5 0 .6 10h7.8l.6-10M8 6V4.5h4V6m-3 3v4m2-4v4"));

    actions.append(editButton, deleteButton);
    actionsCell.append(actions);
    row.append(modelCell, plateCell, colorCell, actionsCell);

    return row;
}

function renderVehicles() {
    const query = searchInput.value.trim().toLocaleLowerCase("pt-BR");
    const filteredVehicles = vehicles.filter((vehicle) =>
        [vehicle.modelo, vehicle.placa, vehicle.cor]
            .some((value) => String(value || "").toLocaleLowerCase("pt-BR").includes(query))
    );

    vehicleCount.textContent = String(vehicles.length);
    resultsLabel.textContent = filteredVehicles.length === 1
        ? "1 veículo na lista"
        : `${filteredVehicles.length} veículos na lista`;
    vehicleList.replaceChildren();

    if (filteredVehicles.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 4;
        cell.className = "table-message";

        const emptyState = document.createElement("div");
        emptyState.className = "empty-state";
        const title = document.createElement("strong");
        const description = document.createElement("span");

        if (vehicles.length === 0) {
            title.textContent = "Sua frota ainda está vazia";
            description.textContent = "Cadastre o primeiro veículo usando o formulário.";
        } else {
            title.textContent = "Nenhum veículo encontrado";
            description.textContent = "Tente buscar por outro modelo, placa ou cor.";
        }

        emptyState.append(title, description);
        cell.append(emptyState);
        row.append(cell);
        vehicleList.append(row);
        return;
    }

    vehicleList.append(...filteredVehicles.map(createVehicleRow));
}

async function loadVehicles() {
    const refreshButton = document.querySelector("#refresh-button");
    refreshButton.disabled = true;
    resultsLabel.textContent = "Carregando lista...";

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(await errorMessage(response));
        }

        vehicles = await response.json();
        renderVehicles();
    } catch (error) {
        vehicleList.replaceChildren();
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 4;
        cell.className = "table-message";
        cell.textContent = `Não foi possível carregar os veículos: ${error.message}`;
        row.append(cell);
        vehicleList.append(row);
        vehicleCount.textContent = "—";
        resultsLabel.textContent = "Falha ao carregar";
    } finally {
        refreshButton.disabled = false;
    }
}

function resetForm() {
    form.reset();
    editingPlate = null;
    document.querySelector("#form-eyebrow").textContent = "NOVO REGISTRO";
    document.querySelector("#form-title").textContent = "Adicionar veículo";
    document.querySelector("#form-description").textContent =
        "Preencha os dados abaixo para incluir um veículo na frota.";
    submitLabel.textContent = "Cadastrar veículo";
    cancelEditButton.hidden = true;
    plateInput.readOnly = false;
    clearMessage();
}

function beginEdit(plate) {
    const vehicle = vehicles.find((item) => item.placa === plate);
    if (!vehicle) {
        showMessage("Esse veículo não está mais na lista. Atualize os dados e tente novamente.", true);
        return;
    }

    editingPlate = vehicle.placa;
    plateInput.value = vehicle.placa || "";
    modelInput.value = vehicle.modelo || "";
    colorInput.value = vehicle.cor || "";
    document.querySelector("#form-eyebrow").textContent = "EDITAR REGISTRO";
    document.querySelector("#form-title").textContent = "Editar veículo";
    document.querySelector("#form-description").textContent =
        "Atualize os dados do veículo e salve as alterações.";
    submitLabel.textContent = "Salvar alterações";
    cancelEditButton.hidden = false;
    plateInput.readOnly = false;
    clearMessage();
    modelInput.focus();
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const vehicle = {
        placa: plateInput.value.trim().toUpperCase(),
        modelo: modelInput.value.trim(),
        cor: colorInput.value.trim()
    };

    submitButton.disabled = true;
    submitLabel.textContent = editingPlate ? "Salvando..." : "Cadastrando...";

    try {
        const response = await fetch(
            editingPlate ? `${apiUrl}/${encodeURIComponent(editingPlate)}` : apiUrl,
            {
                method: editingPlate ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(vehicle)
            }
        );

        if (!response.ok) {
            throw new Error(await errorMessage(response));
        }

        const wasEditing = Boolean(editingPlate);
        resetForm();
        await loadVehicles();
        showMessage(wasEditing ? "Veículo atualizado com sucesso." : "Veículo cadastrado com sucesso.");
    } catch (error) {
        showMessage(error.message || "Não foi possível salvar o veículo.", true);
        submitLabel.textContent = editingPlate ? "Salvar alterações" : "Cadastrar veículo";
    } finally {
        submitButton.disabled = false;
    }
});

vehicleList.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) {
        return;
    }

    const { action, plate } = button.dataset;
    if (action === "edit") {
        beginEdit(plate);
        return;
    }

    const vehicle = vehicles.find((item) => item.placa === plate);
    const confirmed = window.confirm(
        `Excluir ${vehicle?.modelo || "este veículo"} (${plate})? Esta ação não pode ser desfeita.`
    );
    if (!confirmed) {
        return;
    }

    button.disabled = true;
    try {
        const response = await fetch(`${apiUrl}/${encodeURIComponent(plate)}`, {
            method: "DELETE"
        });
        if (!response.ok) {
            throw new Error(await errorMessage(response));
        }

        if (editingPlate === plate) {
            resetForm();
        }
        await loadVehicles();
        showMessage("Veículo excluído com sucesso.");
    } catch (error) {
        showMessage(error.message || "Não foi possível excluir o veículo.", true);
        button.disabled = false;
    }
});

searchInput.addEventListener("input", renderVehicles);
document.querySelector("#refresh-button").addEventListener("click", loadVehicles);
cancelEditButton.addEventListener("click", resetForm);

document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
        event.preventDefault();
        searchInput.focus();
    }

    if (event.key === "Escape" && editingPlate) {
        resetForm();
    }
});

loadVehicles();
