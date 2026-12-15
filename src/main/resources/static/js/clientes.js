const apiUrl = "/cliente";
const clientList = document.querySelector("#client-list");
const clientCount = document.querySelector("#client-count");
const resultsLabel = document.querySelector("#results-label");
const searchInput = document.querySelector("#client-search");
const form = document.querySelector("#client-form");
const formMessage = document.querySelector("#form-message");
const submitButton = document.querySelector("#submit-button");
const submitLabel = document.querySelector("#submit-label");
const cancelEditButton = document.querySelector("#cancel-edit");
const nameInput = document.querySelector("#client-name");
const cpfInput = document.querySelector("#client-cpf");
const emailInput = document.querySelector("#client-email");
const ageInput = document.querySelector("#client-age");

let clients = [];
let editingCpf = null;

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

function formatCpf(cpf) {
    const digits = String(cpf || "").replace(/\D/g, "");
    if (digits.length !== 11) {
        return cpf || "—";
    }
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

function initials(name) {
    return String(name || "?")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join("")
        .toLocaleUpperCase("pt-BR");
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

function createClientRow(client) {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    const clientName = document.createElement("div");
    clientName.className = "client-cell";
    const avatar = document.createElement("span");
    avatar.className = "client-avatar";
    avatar.textContent = initials(client.nome);
    const name = document.createElement("span");
    name.textContent = client.nome || "Nome não informado";
    clientName.append(avatar, name);
    nameCell.append(clientName);

    const cpfCell = document.createElement("td");
    const cpf = document.createElement("span");
    cpf.className = "cpf-badge";
    cpf.textContent = formatCpf(client.cpf);
    cpfCell.append(cpf);

    const emailCell = document.createElement("td");
    emailCell.className = "email-cell";
    emailCell.textContent = client.email || "—";
    if (client.email) {
        emailCell.title = client.email;
    }

    const ageCell = document.createElement("td");
    ageCell.className = "age-cell";
    ageCell.textContent = client.idade ? `${client.idade} anos` : "—";

    const actionsCell = document.createElement("td");
    const actions = document.createElement("div");
    actions.className = "row-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "icon-button";
    editButton.dataset.action = "edit";
    editButton.dataset.cpf = client.cpf;
    editButton.setAttribute("aria-label", `Editar cliente ${client.nome}`);
    editButton.title = "Editar cliente";
    editButton.append(createIcon("M11.5 4.5 15.5 8.5M3.5 16.5l3.8-.8 8.9-8.9a1.4 1.4 0 0 0-2-2l-8.9 8.9-.8 2.8ZM11 16.5h5.5"));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "icon-button delete";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.cpf = client.cpf;
    deleteButton.setAttribute("aria-label", `Excluir cliente ${client.nome}`);
    deleteButton.title = "Excluir cliente";
    deleteButton.append(createIcon("M4.5 6h11m-9.5 0 .6 10h7.8l.6-10M8 6V4.5h4V6m-3 3v4m2-4v4"));

    actions.append(editButton, deleteButton);
    actionsCell.append(actions);
    row.append(nameCell, cpfCell, emailCell, ageCell, actionsCell);
    return row;
}

function renderClients() {
    const query = searchInput.value.trim().toLocaleLowerCase("pt-BR");
    const filteredClients = clients.filter((client) =>
        [client.nome, client.cpf, client.email]
            .some((value) => String(value || "").toLocaleLowerCase("pt-BR").includes(query))
    );

    clientCount.textContent = String(clients.length);
    resultsLabel.textContent = filteredClients.length === 1
        ? "1 cliente na lista"
        : `${filteredClients.length} clientes na lista`;
    clientList.replaceChildren();

    if (filteredClients.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 5;
        cell.className = "table-message";
        const emptyState = document.createElement("div");
        emptyState.className = "empty-state";
        const title = document.createElement("strong");
        const description = document.createElement("span");

        if (clients.length === 0) {
            title.textContent = "Nenhum cliente cadastrado";
            description.textContent = "Cadastre o primeiro cliente usando o formulário.";
        } else {
            title.textContent = "Nenhum cliente encontrado";
            description.textContent = "Tente buscar por outro nome, CPF ou e-mail.";
        }

        emptyState.append(title, description);
        cell.append(emptyState);
        row.append(cell);
        clientList.append(row);
        return;
    }

    clientList.append(...filteredClients.map(createClientRow));
}

async function loadClients() {
    const refreshButton = document.querySelector("#refresh-button");
    refreshButton.disabled = true;
    resultsLabel.textContent = "Carregando lista...";

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(await errorMessage(response));
        }

        clients = await response.json();
        renderClients();
    } catch (error) {
        clientList.replaceChildren();
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 5;
        cell.className = "table-message";
        cell.textContent = `Não foi possível carregar os clientes: ${error.message}`;
        row.append(cell);
        clientList.append(row);
        clientCount.textContent = "—";
        resultsLabel.textContent = "Falha ao carregar";
    } finally {
        refreshButton.disabled = false;
    }
}

function resetForm() {
    form.reset();
    editingCpf = null;
    document.querySelector("#form-eyebrow").textContent = "NOVO CADASTRO";
    document.querySelector("#form-title").textContent = "Adicionar cliente";
    document.querySelector("#form-description").textContent =
        "Preencha os dados abaixo para incluir um cliente.";
    submitLabel.textContent = "Cadastrar cliente";
    cancelEditButton.hidden = true;
    cpfInput.readOnly = false;
    clearMessage();
}

function beginEdit(cpf) {
    const client = clients.find((item) => item.cpf === cpf);
    if (!client) {
        showMessage("Esse cliente não está mais na lista. Atualize os dados e tente novamente.", true);
        return;
    }

    editingCpf = client.cpf;
    nameInput.value = client.nome || "";
    cpfInput.value = client.cpf || "";
    emailInput.value = client.email || "";
    ageInput.value = client.idade ?? "";
    document.querySelector("#form-eyebrow").textContent = "EDITAR CADASTRO";
    document.querySelector("#form-title").textContent = "Editar cliente";
    document.querySelector("#form-description").textContent =
        "Atualize os dados do cliente e salve as alterações.";
    submitLabel.textContent = "Salvar alterações";
    cancelEditButton.hidden = false;
    cpfInput.readOnly = true;
    clearMessage();
    nameInput.focus();
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const client = {
        nome: nameInput.value.trim(),
        cpf: cpfInput.value.trim().replace(/\D/g, ""),
        email: emailInput.value.trim(),
        idade: Number(ageInput.value)
    };

    if (!/^\d{11}$/.test(client.cpf)) {
        showMessage("Informe um CPF com 11 números.", true);
        cpfInput.focus();
        return;
    }

    submitButton.disabled = true;
    submitLabel.textContent = editingCpf ? "Salvando..." : "Cadastrando...";

    try {
        const response = await fetch(
            editingCpf ? `${apiUrl}/${encodeURIComponent(editingCpf)}` : apiUrl,
            {
                method: editingCpf ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(client)
            }
        );

        if (!response.ok) {
            throw new Error(await errorMessage(response));
        }

        const wasEditing = Boolean(editingCpf);
        resetForm();
        await loadClients();
        showMessage(wasEditing ? "Cliente atualizado com sucesso." : "Cliente cadastrado com sucesso.");
    } catch (error) {
        showMessage(error.message || "Não foi possível salvar o cliente.", true);
        submitLabel.textContent = editingCpf ? "Salvar alterações" : "Cadastrar cliente";
    } finally {
        submitButton.disabled = false;
    }
});

clientList.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) {
        return;
    }

    const { action, cpf } = button.dataset;
    if (action === "edit") {
        beginEdit(cpf);
        return;
    }

    const client = clients.find((item) => item.cpf === cpf);
    const confirmed = window.confirm(
        `Excluir ${client?.nome || "este cliente"} (CPF ${formatCpf(cpf)})? Esta ação não pode ser desfeita.`
    );
    if (!confirmed) {
        return;
    }

    button.disabled = true;
    try {
        const response = await fetch(`${apiUrl}/${encodeURIComponent(cpf)}`, {
            method: "DELETE"
        });
        if (!response.ok) {
            throw new Error(await errorMessage(response));
        }

        if (editingCpf === cpf) {
            resetForm();
        }
        await loadClients();
        showMessage("Cliente excluído com sucesso.");
    } catch (error) {
        showMessage(error.message || "Não foi possível excluir o cliente.", true);
        button.disabled = false;
    }
});

searchInput.addEventListener("input", renderClients);
document.querySelector("#refresh-button").addEventListener("click", loadClients);
cancelEditButton.addEventListener("click", resetForm);

document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
        event.preventDefault();
        searchInput.focus();
    }

    if (event.key === "Escape" && editingCpf) {
        resetForm();
    }
});

loadClients();
