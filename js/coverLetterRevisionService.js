async function reviseCoverLetter(application, profile, userRevisionInstruction = "", fetcher = fetch) {
    if (!application?.coverLetter) throw new Error("Zuerst muss ein Anschreiben erstellt werden.");
    const coverLetterReview = application?.coverLetterReview || (typeof createEmptyCoverLetterReview === "function" ? createEmptyCoverLetterReview() : { version: 1, issues: [], strengths: [], recommendations: [] });
    if (!application?.jobAnalysis || !application?.jobMatching) throw new Error("Stellenanalyse und Matching sind erforderlich.");
    if (!profile) throw new Error("Ein Bewerberprofil ist erforderlich.");
    const apiUrl = typeof window !== "undefined" ? window.APPLYHQ_JOB_SEARCH_API_URL || "" : "";
    const contact = application.contact || {};
    const aiSettings = typeof getAiSettings === "function" ? getAiSettings() : {};
    const response = await fetcher(`${apiUrl}/api/ai/cover-letter-revision`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ coverLetter: application.coverLetter, coverLetterReview, jobAnalysis: application.jobAnalysis, jobMatching: application.jobMatching, aiSettings: { generalPrompt: aiSettings.generalPrompt || "", additionalInformation: aiSettings.additionalInformation || "" }, profile: buildCoverLetterProfile(profile), company: { name: application.company || "" }, position: application.position || "", contact: { salutation: contact.salutation || "", firstName: contact.firstName || "", lastName: contact.lastName || "" }, userRevisionInstruction: String(userRevisionInstruction || "").trim() }) });
    let payload = {}; try { payload = await response.json(); } catch { /* handled below */ }
    if (!response.ok) throw new Error(payload.error || `Überarbeitungs-Service antwortete mit HTTP ${response.status}.`);
    if (!payload.success || !payload.coverLetter || !Array.isArray(payload.changes)) throw new Error("Der Überarbeitungs-Service lieferte kein gültiges Ergebnis.");
    assertValidCoverLetter(payload.coverLetter);
    payload.coverLetter.subject = `Bewerbung als ${String(application.position || "").trim()}`;
    return payload;
}
