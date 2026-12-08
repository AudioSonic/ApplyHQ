let applicationSort = null;
let applicationFilter = null;
let applicationButton = null;

const uiState = {
    search: "",
    filter: ["all"],
    sort: "newest"
};


document.addEventListener("DOMContentLoaded", () => {
    bindNavigation();
    navigateToDashboard();
});

function bindNavigation() {
    document.querySelectorAll("[data-action]").forEach((navigationButton) => {
        navigationButton.addEventListener("click", handleNavigationClick);
    });
}

function handleNavigationClick(event) {
    const navigationButton = event.currentTarget;
    const action = navigationButton.dataset.action;

    event.preventDefault();
    setActiveNavigationButton(navigationButton);
    closeMobileSidebar();

    switch(action){
        case "loadDashboard":
        loadDashboard();
        break;
        case "loadSettings":
        loadSettings();
        break;
        case "loadProfile":
        loadProfile();
        break;
    }
}

function setActiveNavigationButton(activeButton) {
    document.querySelectorAll(".navbar-button").forEach((button) => {
        button.classList.toggle("is-active", button === activeButton);
    });
}

function closeMobileSidebar() {
    const sidebarToggle = document.getElementById("sidebar-toggle");

    if(sidebarToggle){
        sidebarToggle.checked = false;
    }
}

function bindApplicationControls() {
    applicationSort = document.getElementById("application-sort");
    applicationFilter = document.getElementById("application-filter");
    applicationButton = document.getElementById("open-application-modal-button");

    if(applicationButton){
        applicationButton.addEventListener("click", () => openApplicationModal());
    }

    if(applicationSort){
        applicationSort.value = uiState.sort;
        applicationSort.addEventListener("change", handleSortChange);
    }

    if(applicationFilter){
        setSelectedFilters(applicationFilter, uiState.filter);
        applicationFilter.addEventListener("change", handleFilterChange);
    }
}

function submitApplication(event) {
    event.preventDefault();

    const applicationForm = event.currentTarget;

    if(!validateApplicationForm(applicationForm)){
        return;
    }

    const applicationData = getApplicationFormData(applicationForm);
    addApplication(applicationData);
    closeModal(applicationForm.closest(".modal-container"));
}

function getApplicationFormData(applicationForm) {
    return {
        company: getFormValue(applicationForm, "#application-company"),
        position: getFormValue(applicationForm, "#application-position"),
        city: getFormValue(applicationForm, "#application-city"),
        state: getFormValue(applicationForm, "#application-state"),
        date: getFormValue(applicationForm, "#application-date"),
        status: getFormValue(applicationForm, "#application-status"),
        tag: getFormValue(applicationForm, "#application-tag"),
        url: getFormValue(applicationForm, "#application-url"),
        salutation: getFormValue(applicationForm, "#application-salutation"),
        contactName: getFormValue(applicationForm, "#application-contact-name"),
        contact: {
            salutation: getFormValue(applicationForm, "#application-salutation"),
            lastName: getFormValue(applicationForm, "#application-contact-name")
        },
        companyAddress: {
            street: getFormValue(applicationForm, "#application-company-address-street"),
            houseNumber: "",
            postalCode: getFormValue(applicationForm, "#application-company-address-postal-code"),
            city: getFormValue(applicationForm, "#application-company-address-city"),
            country: ""
        },
        description: getFormValue(applicationForm, "#application-description"),
        details: getFormValue(applicationForm, "#application-details"),
        notes: getFormValue(applicationForm, "#application-notes")
    };
}

function parseCompanyAddress(value) {
    const parts = String(value || "").split(";").map(part => part.trim()).filter(Boolean);
    if (parts.length >= 4) {
        return { street: [parts[0], parts[1]].filter(Boolean).join(" "), houseNumber: "", postalCode: parts[2], city: parts[3], country: "" };
    }
    return { street: parts[0] || "", houseNumber: "", postalCode: parts[1] || "", city: parts[2] || "", country: "" };
}

function getFormValue(applicationForm, selector) {
    const field = applicationForm.querySelector(selector);
    return field ? field.value.trim() : "";
}

function validateApplicationForm(applicationForm) {
    const applicationCompany = applicationForm.querySelector("#application-company");
    const applicationPosition = applicationForm.querySelector("#application-position");

    clearApplicationValidation(applicationForm);

    if(applicationCompany.value.trim().length < 2){
        applicationCompany.setCustomValidity("Bitte gib ein Unternehmen mit mindestens 2 Zeichen ein.");
    }

    if(applicationPosition.value.trim().length < 2){
        applicationPosition.setCustomValidity("Bitte gib eine Stellenbezeichnung mit mindestens 2 Zeichen ein.");
    }

    return applicationForm.reportValidity();
}

function clearApplicationValidation(eventOrForm) {
    const applicationForm = eventOrForm.currentTarget ? eventOrForm.currentTarget.form : eventOrForm;

    applicationForm.querySelector("#application-company").setCustomValidity("");
    applicationForm.querySelector("#application-position").setCustomValidity("");
}

function setDefaultApplicationDate(applicationDate) {
    const today = new Date().toISOString().split("T")[0];
    applicationDate.max = today;
    applicationDate.value = today;
}

function handleSortChange() {
    uiState.sort = applicationSort.value;
    renderApplications();
}

function handleFilterChange(event) {
    uiState.filter = normalizeFilterSelection(applicationFilter, event.target);
    renderApplications();
}

function getSelectedFilters(control) {
    return [...control.querySelectorAll("input[type=checkbox]:checked")].map(input => input.value);
}

function setSelectedFilters(control, values) {
    const selected = new Set(values);
    control.querySelectorAll("input[type=checkbox]").forEach(input => { input.checked = selected.has(input.value); });
}

function normalizeFilterSelection(control, changedInput) {
    if (changedInput?.value === "all" && changedInput.checked) { setSelectedFilters(control, ["all"]); return ["all"]; }
    if (changedInput?.value !== "all" && changedInput?.checked) control.querySelector('input[value="all"]').checked = false;
    const selected = getSelectedFilters(control);
    if (selected.includes("all") || !selected.length) { setSelectedFilters(control, ["all"]); return ["all"]; }
    return selected;
}

function openApplicationModal(application = null) {
    const modal = createModal();
    const content = createApplicationModal(application);
    modal.title.textContent = application ? "Bewerbung bearbeiten" : "Neue Bewerbung anlegen";
    modal.content.append(content);
}
