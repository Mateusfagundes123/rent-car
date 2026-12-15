const reservationApiUrl = "/Reserva";
const reservationsList = document.querySelector("#reservation-list");
const reservationCount = document.querySelector("#reservation-count");
const resultsLabel = document.querySelector("#results-label");
const searchInput = document.querySelector("#reservation-search");
const form = document.querySelector("#reservation-form");
const formMessage = document.querySelector("#form-message");
const submitButton = document.querySelector("#submit-button");
const submitLabel = document.querySelector("#submit-label");
const cancelEditButton = document.querySelector("#cancel-edit");
const clientSelect = document.querySelector("#reservation-client");
const carSelect = document.querySelector("#reservation-car");
const startDateInput = document.querySelector("#start-date");
const endDateInput = document.querySelector("#end-date");

let reservations = [];
let clients = [];
let cars = [];
let editingId = null;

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

function appendOption(select, value, label) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    select.append(option);
}

function populateSelects() {
    const selectedCpf = clientSelect.value;
    const selectedPlate = carSelect.value;

    clientSelect.replaceChildren();
    appendOption(clientSelect, "", clients.length ? "Selecione um cliente" : "Cadastre um cliente primeiro");
    for (const client of clients) {
        appendOption(clientSelect, client.cpf, `${client.nome} · CPF ${client.cpf}`);
    }

    carSelect.replaceChildren();
    appendOption(carSelect, "", cars.length ? "Selecione um carro" : "Cadastre um carro primeiro");
    for (const car of cars) {
        appendOption(carSelect, car.placa, `${car.modelo} · ${car.placa}`);
    }

    if (clients.some((client) => client.cpf === selectedCpf)) {
        clientSelect.value = selectedCpf;
    }
    if (cars.some((car) => car.placa === selectedPlate)) {
        carSelect.value = selectedPlate;
    }
}

function formatDate(value) {
    if (!value) {
        return "—";
    }

    const parts = String(value).split("-");
    if (parts.length !== 3) {
        return value;
    }
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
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

function createReservationRow(reservation) {
    const row = document.createElement("tr");

    const idCell = document.createElement("td");
    const idLabel = document.createElement("span");
    idLabel.className = "reservation-id";
    const mark = document.createElement("span");
    mark.className = "reservation-mark";
    mark.append(createIcon("M5 3.5v3m10-3v3M3.5 8h13M5 5h10a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 15 17H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 5Z"));
    const idText = document.createElement("span");
    idText.textContent = `#${reservation.id}`;
    idLabel.append(mark, idText);
    idCell.append(idLabel);

    const clientCell = document.createElement("td");
    const clientInfo = document.createElement("div");
    clientInfo.className = "reservation-person";
    const clientName = document.createElement("strong");
    clientName.textContent = reservation.cliente?.nome || "Cliente não disponível";
    const clientCpf = document.createElement("span");
    clientCpf.textContent = reservation.cliente?.cpf ? `CPF ${reservation.cliente.cpf}` : "—";
    clientInfo.append(clientName, clientCpf);
    clientCell.append(clientInfo);

    const carCell = document.createElement("td");
    const carInfo = document.createElement("div");
    carInfo.className = "reservation-vehicle";
    const carModel = document.createElement("strong");
    carModel.textContent = reservation.carro?.modelo || "Carro não disponível";
    const carPlate = document.createElement("span");
    carPlate.textContent = reservation.carro?.placa || "—";
    carInfo.append(carModel, carPlate);
    carCell.append(carInfo);

    const periodCell = document.createElement("td");
    const period = document.createElement("div");
    period.className = "reservation-period";
    const start = document.createElement("span");
    const startDot = document.createElement("i");
    startDot.className = "period-dot";
    startDot.setAttribute("aria-hidden", "true");
    start.append(startDot, document.createTextNode(`Retirada ${formatDate(reservation.inicioLocacao)}`));
    const end = document.createElement("span");
    const endDot = document.createElement("i");
    endDot.className = "period-dot end";
    endDot.setAttribute("aria-hidden", "true");
    end.append(endDot, document.createTextNode(`Devolução ${formatDate(reservation.fimLocacao)}`));
    period.append(start, end);
    periodCell.append(period);

    const actionsCell = document.createElement("td");
    const actions = document.createElement("div");
    actions.className = "row-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "icon-button";
    editButton.dataset.action = "edit";
    editButton.dataset.id = reservation.id;
    editButton.setAttribute("aria-label", `Editar reserva ${reservation.id}`);
    editButton.title = "Editar reserva";
    editButton.append(createIcon("M11.5 4.5 15.5 8.5M3.5 16.5l3.8-.8 8.9-8.9a1.4 1.4 0 0 0-2-2l-8.9 8.9-.8 2.8ZM11 16.5h5.5"));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "icon-button delete";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = reservation.id;
    deleteButton.setAttribute("aria-label", `Excluir reserva ${reservation.id}`);
    deleteButton.title = "Excluir reserva";
    deleteButton.append(createIcon("M4.5 6h11m-9.5 0 .6 10h7.8l.6-10M8 6V4.5h4V6m-3 3v4m2-4v4"));

    actions.append(editButton, deleteButton);
    actionsCell.append(actions);
    row.append(idCell, clientCell, carCell, periodCell, actionsCell);
    return row;
}

function renderReservations() {
    const query = searchInput.value.trim().toLocaleLowerCase("pt-BR");
    const filteredReservations = reservations.filter((reservation) => {
        const searchable = [
            reservation.id,
            reservation.cliente?.nome,
            reservation.cliente?.cpf,
            reservation.carro?.modelo,
            reservation.carro?.placa,
            reservation.inicioLocacao,
            reservation.fimLocacao
        ];
        return searchable.some((value) =>
            String(value || "").toLocaleLowerCase("pt-BR").includes(query)
        );
    });

    reservationCount.textContent = String(reservations.length);
    resultsLabel.textContent = filteredReservations.length === 1
        ? "1 reserva na lista"
        : `${filteredReservations.length} reservas na lista`;
    reservationsList.replaceChildren();

    if (filteredReservations.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 5;
        cell.className = "table-message";
        const emptyState = document.createElement("div");
        emptyState.className = "empty-state";
        const title = document.createElement("strong");
        const description = document.createElement("span");

        if (reservations.length === 0) {
            title.textContent = "Nenhuma reserva cadastrada";
            description.textContent = "Crie uma reserva usando o formulário ao lado.";
        } else {
            title.textContent = "Nenhuma reserva encontrada";
            description.textContent = "Tente buscar por outro cliente, carro ou período.";
        }

        emptyState.append(title, description);
        cell.append(emptyState);
        row.append(cell);
        reservationsList.append(row);
        return;
    }

    reservationsList.append(...filteredReservations.map(createReservationRow));
}

async function loadData() {
    const refreshButton = document.querySelector("#refresh-button");
    refreshButton.disabled = true;
    resultsLabel.textContent = "Carregando lista...";

    try {
        const [reservationResponse, clientResponse, carResponse] = await Promise.all([
            fetch(reservationApiUrl),
            fetch("/cliente"),
            fetch("/carro")
        ]);

        for (const response of [reservationResponse, clientResponse, carResponse]) {
            if (!response.ok) {
                throw new Error(await errorMessage(response));
            }
        }

        [reservations, clients, cars] = await Promise.all([
            reservationResponse.json(),
            clientResponse.json(),
            carResponse.json()
        ]);

        populateSelects();
        renderReservations();
    } catch (error) {
        reservationsList.replaceChildren();
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 5;
        cell.className = "table-message";
        cell.textContent = `Não foi possível carregar os dados: ${error.message}`;
        row.append(cell);
        reservationsList.append(row);
        reservationCount.textContent = "—";
        resultsLabel.textContent = "Falha ao carregar";
        showMessage(error.message || "Não foi possível carregar clientes, carros e reservas.", true);
    } finally {
        refreshButton.disabled = false;
    }
}

function resetForm() {
    form.reset();
    editingId = null;
    document.querySelector("#form-eyebrow").textContent = "NOVO AGENDAMENTO";
    document.querySelector("#form-title").textContent = "Criar reserva";
    document.querySelector("#form-description").textContent =
        "Associe um cliente a um carro e informe o período da locação.";
    submitLabel.textContent = "Criar reserva";
    cancelEditButton.hidden = true;
    clearMessage();
}

function beginEdit(id) {
    const reservation = reservations.find((item) => String(item.id) === String(id));
    if (!reservation) {
        showMessage("Essa reserva não está mais na lista. Atualize os dados e tente novamente.", true);
        return;
    }

    editingId = reservation.id;
    clientSelect.value = reservation.cliente?.cpf || "";
    carSelect.value = reservation.carro?.placa || "";
    startDateInput.value = reservation.inicioLocacao || "";
    endDateInput.value = reservation.fimLocacao || "";
    document.querySelector("#form-eyebrow").textContent = "EDITAR AGENDAMENTO";
    document.querySelector("#form-title").textContent = `Editar reserva #${reservation.id}`;
    document.querySelector("#form-description").textContent =
        "Atualize o cliente, o carro ou o período desta reserva.";
    submitLabel.textContent = "Salvar alterações";
    cancelEditButton.hidden = false;
    clearMessage();
    clientSelect.focus();
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const dados = {
        cpf: clientSelect.value,
        placa: carSelect.value,
        inicioLocacao: startDateInput.value,
        fimLocacao: endDateInput.value
    };

    if (dados.fimLocacao <= dados.inicioLocacao) {
        showMessage("A data de devolução deve ser posterior à data de retirada.", true);
        endDateInput.focus();
        return;
    }

    submitButton.disabled = true;
    submitLabel.textContent = editingId ? "Salvando..." : "Criando...";

    try {
        const response = await fetch(
            editingId ? `${reservationApiUrl}/${encodeURIComponent(editingId)}` : reservationApiUrl,
            {
                method: editingId ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dados)
            }
        );
        if (!response.ok) {
            throw new Error(await errorMessage(response));
        }

        const wasEditing = editingId !== null;
        resetForm();
        await loadData();
        showMessage(wasEditing ? "Reserva atualizada com sucesso." : "Reserva criada com sucesso.");
    } catch (error) {
        showMessage(error.message || "Não foi possível salvar a reserva.", true);
        submitLabel.textContent = editingId ? "Salvar alterações" : "Criar reserva";
    } finally {
        submitButton.disabled = false;
    }
});

reservationsList.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) {
        return;
    }

    const { action, id } = button.dataset;
    if (action === "edit") {
        beginEdit(id);
        return;
    }

    const confirmed = window.confirm(`Excluir a reserva #${id}? Esta ação não pode ser desfeita.`);
    if (!confirmed) {
        return;
    }

    button.disabled = true;
    try {
        const response = await fetch(`${reservationApiUrl}/${encodeURIComponent(id)}`, {
            method: "DELETE"
        });
        if (!response.ok) {
            throw new Error(await errorMessage(response));
        }

        if (String(editingId) === String(id)) {
            resetForm();
        }
        await loadData();
        showMessage(`Reserva #${id} excluída com sucesso.`);
    } catch (error) {
        showMessage(error.message || "Não foi possível excluir a reserva.", true);
        button.disabled = false;
    }
});

searchInput.addEventListener("input", renderReservations);
document.querySelector("#refresh-button").addEventListener("click", loadData);
cancelEditButton.addEventListener("click", resetForm);

document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
        event.preventDefault();
        searchInput.focus();
    }
    if (event.key === "Escape" && editingId !== null) {
        resetForm();
    }
});

loadData();
