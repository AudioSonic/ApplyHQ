/* Verarbeitung der Daten */
let applications = [];
let applicationId = 0;

function addApplication(applicationData){
    const application = migrateApplication({
        id: applicationId,
        company: applicationData.company,
        position: applicationData.position,
        city: applicationData.city,
        state: applicationData.state,
        date: applicationData.date,
        status: applicationData.status,
        tag: applicationData.tag,
        url: applicationData.url,
        salutation: applicationData.salutation,
        contactName: applicationData.contactName,
        description: applicationData.description,
        details: applicationData.details,
        notes: applicationData.notes,
        externalId: applicationData.externalId || "",
        source: applicationData.source || "",
        publishedAt: applicationData.publishedAt || "",
        favorite: Boolean(applicationData.favorite),
        logo: null,
        companyAddress: applicationData.companyAddress,
        contact: applicationData.contact,
        jobPosting: applicationData.jobPosting
    });

    applications.push(application);

    applicationId++;
    saveApplications();
    renderApplications();

    return application;
}

function deleteApplication(id){
    applications = applications.filter(application => application.id !== id);
    saveApplications();
    renderApplications();
}

function sortApplications(applicationList, order){
    if (order === "matching") {
        return [...applicationList].sort((firstApplication, secondApplication) => {
            const firstScore = Number(firstApplication.jobMatching?.score);
            const secondScore = Number(secondApplication.jobMatching?.score);
            const normalizedFirstScore = Number.isFinite(firstScore) ? firstScore : -Infinity;
            const normalizedSecondScore = Number.isFinite(secondScore) ? secondScore : -Infinity;
            return normalizedSecondScore - normalizedFirstScore;
        });
    }

    if (order === "alphabetical") {
        return [...applicationList].sort((firstApplication, secondApplication) => {
            const companyOrder = String(firstApplication.company || "").localeCompare(
                String(secondApplication.company || ""),
                "de-DE",
                { sensitivity: "base" }
            );
            if (companyOrder !== 0) return companyOrder;
            return String(firstApplication.position || "").localeCompare(
                String(secondApplication.position || ""),
                "de-DE",
                { sensitivity: "base" }
            );
        });
    }

    if (order === "city" || order === "state") {
        const field = order === "city" ? "city" : "state";
        return [...applicationList].sort((firstApplication, secondApplication) => {
            const firstValue = String(firstApplication[field] || "").trim();
            const secondValue = String(secondApplication[field] || "").trim();
            if (!firstValue && secondValue) return 1;
            if (firstValue && !secondValue) return -1;
            const locationOrder = firstValue.localeCompare(secondValue, "de-DE", { sensitivity: "base" });
            if (locationOrder !== 0) return locationOrder;
            return String(firstApplication.company || "").localeCompare(
                String(secondApplication.company || ""),
                "de-DE",
                { sensitivity: "base" }
            );
        });
    }

    return [...applicationList].sort((firstApplication, secondApplication) => {
        const firstDate = new Date(firstApplication.date).getTime();
        const secondDate = new Date(secondApplication.date).getTime();
        return order === "oldest" ? firstDate - secondDate : secondDate - firstDate;
    });
}

function getApplicationById(id){
    return applications.find(application => application.id === id);
}

function updateApplication(application, data) {
    const applicationId = application?.id;
    const current = applications.find(item => String(item.id) === String(applicationId)) || application;
    Object.assign(current, migrateApplication({ ...current, ...data }));
    saveApplications();
    renderApplications();
    const persisted = applications.find(item => String(item.id) === String(applicationId)) || current;
    if (application && persisted !== application) Object.assign(application, persisted);
    return application || persisted;
}

