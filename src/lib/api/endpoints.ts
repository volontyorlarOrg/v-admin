export const CONTRACT_STATUSES = ["published", "announced", "requested"] as const;

export type ContractStatus = (typeof CONTRACT_STATUSES)[number];

export type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export type Endpoint = {
  readonly method: HttpMethod;
  readonly path: string;
  readonly contract: ContractStatus;
};

export const endpoints = {
  certificateBatches: {
    method: "GET",
    path: "/admin/certificate-batches",
    contract: "published",
  },
  certificateBatch: {
    method: "GET",
    path: "/admin/certificate-batches/{id}",
    contract: "published",
  },
  decideCertificateBatch: {
    method: "POST",
    path: "/admin/certificate-batches/{id}/decide",
    contract: "published",
  },
  approveCertificate: {
    method: "POST",
    path: "/admin/certificates/{id}/approve",
    contract: "published",
  },
  rejectCertificate: {
    method: "POST",
    path: "/admin/certificates/{id}/reject",
    contract: "published",
  },
  revokeCertificate: {
    method: "POST",
    path: "/admin/certificates/{id}/revoke",
    contract: "published",
  },
  certificatePraise: {
    method: "PUT",
    path: "/admin/certificates/{id}/praise",
    contract: "published",
  },
  volunteerExportOptions: {
    method: "GET",
    path: "/admin/volunteer-exports/options",
    contract: "published",
  },
  exportVolunteers: {
    method: "POST",
    path: "/admin/opportunities/{id}/volunteer-exports",
    contract: "published",
  },
  authorizeGoogleSheetsExport: {
    method: "POST",
    path: "/admin/opportunities/{id}/volunteer-exports/google/authorization",
    contract: "published",
  },
  createGoogleSheetsExport: {
    method: "POST",
    path: "/admin/volunteer-exports/google",
    contract: "published",
  },

  logIn: { method: "POST", path: "/auth/admin/login", contract: "published" },
  refresh: { method: "POST", path: "/auth/refresh", contract: "published" },
  logOut: { method: "POST", path: "/auth/logout", contract: "published" },
  changePassword: {
    method: "POST",
    path: "/auth/password/change",
    contract: "published",
  },
  currentUser: { method: "GET", path: "/me", contract: "published" },
  verification: {
    method: "GET",
    path: "/admin/verification/{id}",
    contract: "published",
  },
  updateVerification: {
    method: "PUT",
    path: "/admin/verification/{id}",
    contract: "published",
  },
  uploadVerificationBadge: {
    method: "PUT",
    path: "/admin/verification/{id}/badge",
    contract: "published",
  },
  removeVerificationBadge: {
    method: "DELETE",
    path: "/admin/verification/{id}/badge",
    contract: "published",
  },
  reports: { method: "GET", path: "/admin/reports", contract: "published" },
  report: { method: "GET", path: "/admin/reports/{id}", contract: "published" },
  updateReportStatus: {
    method: "PATCH",
    path: "/admin/reports/{id}/status",
    contract: "published",
  },
  legalRequests: {
    method: "GET",
    path: "/admin/legal/requests",
    contract: "published",
  },
  resolveLegalRequest: {
    method: "PUT",
    path: "/admin/legal/requests/{id}",
    contract: "published",
  },

  statistics: { method: "GET", path: "/admin/statistics", contract: "published" },
  signupTrend: {
    method: "GET",
    path: "/admin/analytics/signups",
    contract: "published",
  },
  analytics: { method: "GET", path: "/admin/analytics", contract: "published" },
  audit: { method: "GET", path: "/admin/audit", contract: "published" },
  blogPosts: { method: "GET", path: "/admin/blog", contract: "published" },
  createBlogPost: { method: "POST", path: "/admin/blog", contract: "published" },
  blogPost: { method: "GET", path: "/admin/blog/{id}", contract: "published" },
  blogRevision: {
    method: "GET",
    path: "/admin/blog/{id}/revisions/{revisionId}",
    contract: "published",
  },
  updateBlogPost: { method: "PATCH", path: "/admin/blog/{id}", contract: "published" },
  saveBlogTranslation: {
    method: "PUT",
    path: "/admin/blog/{id}/translations/{locale}",
    contract: "published",
  },
  publishBlogTranslation: {
    method: "POST",
    path: "/admin/blog/{id}/translations/{locale}/publish",
    contract: "published",
  },
  unpublishBlogTranslation: {
    method: "POST",
    path: "/admin/blog/{id}/translations/{locale}/unpublish",
    contract: "published",
  },
  restoreBlogRevision: {
    method: "POST",
    path: "/admin/blog/{id}/translations/{locale}/restore",
    contract: "published",
  },
  blogPreviewSession: {
    method: "POST",
    path: "/admin/blog/{id}/translations/{locale}/preview-session",
    contract: "published",
  },
  archiveBlogPost: {
    method: "POST",
    path: "/admin/blog/{id}/archive",
    contract: "published",
  },
  uploadBlogMedia: {
    method: "POST",
    path: "/admin/blog/{id}/media",
    contract: "published",
  },

  vacancies: { method: "GET", path: "/admin/opportunities", contract: "published" },
  vacancy: {
    method: "GET",
    path: "/admin/opportunities/{id}",
    contract: "published",
  },
  createVacancy: {
    method: "POST",
    path: "/admin/opportunities",
    contract: "published",
  },
  updateVacancy: {
    method: "PATCH",
    path: "/admin/opportunities/{id}",
    contract: "published",
  },
  uploadVacancyImage: {
    method: "PUT",
    path: "/admin/opportunities/{id}/image",
    contract: "published",
  },
  removeVacancyImage: {
    method: "DELETE",
    path: "/admin/opportunities/{id}/image",
    contract: "published",
  },
  submitVacancyForApproval: {
    method: "POST",
    path: "/admin/opportunities/{id}/submit-for-approval",
    contract: "published",
  },
  publishVacancy: {
    method: "POST",
    path: "/admin/opportunities/{id}/publish",
    contract: "published",
  },
  approveVacancy: {
    method: "POST",
    path: "/admin/opportunities/{id}/approve",
    contract: "published",
  },
  requestVacancyChanges: {
    method: "POST",
    path: "/admin/opportunities/{id}/request-changes",
    contract: "published",
  },
  rejectVacancy: {
    method: "POST",
    path: "/admin/opportunities/{id}/reject",
    contract: "published",
  },
  archiveVacancy: {
    method: "POST",
    path: "/admin/opportunities/{id}/archive",
    contract: "published",
  },

  applications: { method: "GET", path: "/admin/applications", contract: "published" },
  application: {
    method: "GET",
    path: "/admin/applications/{id}",
    contract: "published",
  },
  reviewApplication: {
    method: "PATCH",
    path: "/admin/applications/{id}/review",
    contract: "published",
  },

  stageDecisions: {
    method: "PUT",
    path: "/admin/opportunities/{id}/decisions",
    contract: "published",
  },
  sendDecisions: {
    method: "POST",
    path: "/admin/opportunities/{id}/decisions/send",
    contract: "published",
  },
  instructions: {
    method: "GET",
    path: "/admin/opportunities/{id}/instructions",
    contract: "published",
  },
  sendInstructions: {
    method: "POST",
    path: "/admin/opportunities/{id}/instructions",
    contract: "published",
  },
  retryInstructions: {
    method: "POST",
    path: "/admin/opportunities/{id}/instructions/retry",
    contract: "published",
  },

  attendanceSheets: {
    method: "GET",
    path: "/admin/attendance-sheets",
    contract: "published",
  },
  attendanceSheet: {
    method: "GET",
    path: "/admin/opportunities/{id}/attendance-sheet",
    contract: "published",
  },
  saveAttendanceDraft: {
    method: "PUT",
    path: "/admin/opportunities/{id}/attendance-sheet",
    contract: "published",
  },
  discardAttendanceDraft: {
    method: "DELETE",
    path: "/admin/opportunities/{id}/attendance-sheet/draft",
    contract: "published",
  },
  verifyAttendance: {
    method: "POST",
    path: "/admin/opportunities/{id}/attendance-sheet/verify",
    contract: "published",
  },
  requestAttendanceChanges: {
    method: "POST",
    path: "/admin/opportunities/{id}/attendance-sheet/request-changes",
    contract: "published",
  },
  resolveAttendance: {
    method: "PUT",
    path: "/admin/attendance/{applicationId}",
    contract: "published",
  },
  resolveVacancyAttendance: {
    method: "PUT",
    path: "/staff/opportunities/{id}/attendance",
    contract: "published",
  },
  users: { method: "GET", path: "/admin/users", contract: "published" },
  user: { method: "GET", path: "/admin/users/{id}", contract: "published" },
  replaceUserPassword: {
    method: "PUT",
    path: "/admin/users/{id}/password",
    contract: "published",
  },
  adjustUserProgress: {
    method: "POST",
    path: "/admin/users/{id}/progress-adjustments",
    contract: "published",
  },
  bulkAwards: { method: "GET", path: "/admin/bulk-awards", contract: "published" },
  createBulkAward: {
    method: "POST",
    path: "/admin/bulk-awards",
    contract: "published",
  },
  bulkAwardVolunteers: {
    method: "GET",
    path: "/admin/bulk-awards/volunteers",
    contract: "published",
  },
  bulkAwardEligibleIds: {
    method: "GET",
    path: "/admin/bulk-awards/volunteers/ids",
    contract: "published",
  },
  bulkAward: { method: "GET", path: "/admin/bulk-awards/{id}", contract: "published" },
  bulkAwardRecipients: {
    method: "GET",
    path: "/admin/bulk-awards/{id}/recipients",
    contract: "published",
  },
  revokeBulkAward: {
    method: "POST",
    path: "/admin/bulk-awards/{id}/revoke",
    contract: "published",
  },
  createPastEvent: {
    method: "POST",
    path: "/admin/users/{id}/past-events",
    contract: "published",
  },
  updatePastEvent: {
    method: "PUT",
    path: "/admin/users/{id}/past-events/{eventId}",
    contract: "published",
  },
  removePastEvent: {
    method: "DELETE",
    path: "/admin/users/{id}/past-events/{eventId}",
    contract: "published",
  },
  pastEvents: {
    method: "GET",
    path: "/admin/past-events",
    contract: "published",
  },
  pastEvent: {
    method: "GET",
    path: "/admin/past-events/{id}",
    contract: "published",
  },
  approvePastEvent: {
    method: "POST",
    path: "/admin/past-events/{id}/approve",
    contract: "published",
  },
  rejectPastEvent: {
    method: "POST",
    path: "/admin/past-events/{id}/reject",
    contract: "published",
  },
  pastEventRequests: {
    method: "GET",
    path: "/admin/past-event-requests",
    contract: "published",
  },
  approvePastEventRequest: {
    method: "POST",
    path: "/admin/past-event-requests/{id}/approve",
    contract: "published",
  },
  rejectPastEventRequest: {
    method: "POST",
    path: "/admin/past-event-requests/{id}/reject",
    contract: "published",
  },

  coordinators: { method: "GET", path: "/admin/coordinators", contract: "published" },
  createCoordinator: {
    method: "POST",
    path: "/admin/coordinators",
    contract: "published",
  },
  coordinator: {
    method: "GET",
    path: "/admin/coordinators/{id}",
    contract: "published",
  },
  blockCoordinator: {
    method: "POST",
    path: "/admin/coordinators/{id}/block",
    contract: "published",
  },
  unblockCoordinator: {
    method: "POST",
    path: "/admin/coordinators/{id}/unblock",
    contract: "published",
  },
  removeCoordinator: {
    method: "POST",
    path: "/admin/coordinators/{id}/remove",
    contract: "published",
  },
  replaceCoordinatorPassword: {
    method: "PUT",
    path: "/admin/coordinators/{id}/password",
    contract: "published",
  },

  organizations: { method: "GET", path: "/organizations", contract: "published" },
  createOrganization: {
    method: "POST",
    path: "/organizations",
    contract: "published",
  },
  updateOrganization: {
    method: "PATCH",
    path: "/organizations/{id}",
    contract: "published",
  },
  organizationAccounts: {
    method: "GET",
    path: "/admin/organizations/accounts",
    contract: "published",
  },
  createOrganizationAccount: {
    method: "POST",
    path: "/admin/organizations/{id}/account",
    contract: "published",
  },
  replaceOrganizationAccountPassword: {
    method: "PUT",
    path: "/admin/organizations/{id}/account/password",
    contract: "published",
  },
  blockOrganizationAccount: {
    method: "POST",
    path: "/admin/organizations/{id}/account/block",
    contract: "published",
  },
  unblockOrganizationAccount: {
    method: "POST",
    path: "/admin/organizations/{id}/account/unblock",
    contract: "published",
  },
} as const satisfies Record<string, Endpoint>;

export type EndpointName = keyof typeof endpoints;

export function pathFor(
  name: EndpointName,
  params: Record<string, string> = {},
): string {
  return endpoints[name].path.replace(/\{(\w+)\}/g, (_match, key: string) => {
    const value = params[key];
    if (!value) throw new Error(`Missing "${key}" for endpoint ${name}`);
    return encodeURIComponent(value);
  });
}

export function isPublished(name: EndpointName): boolean {
  return endpoints[name].contract === "published";
}
