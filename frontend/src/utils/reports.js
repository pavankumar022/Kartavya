// Report management utilities

export const getReports = () => {
  const issues = localStorage.getItem('reportedIssues');
  return issues ? JSON.parse(issues) : [];
};

export const getReportsByUser = (userId) => {
  return getReports().filter(r => r.reportedBy === userId);
};

export const addReport = (reportData) => {
  const reports = getReports();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const newReport = {
    id: Date.now(),
    ...reportData,
    reportedBy: user.id,
    reporterName: user.name,
    reporterEmail: user.email,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'open',
    upvotes: 0,
    socialMetrics: { likes: 0, comments: 0, shares: 0 }
  };
  reports.unshift(newReport);
  localStorage.setItem('reportedIssues', JSON.stringify(reports));
  return newReport;
};

export const updateReportStatus = (reportId, status) => {
  const reports = getReports();
  const idx = reports.findIndex(r => r.id === reportId);
  if (idx !== -1) {
    reports[idx].status = status;
    reports[idx].updatedAt = new Date().toISOString();
    localStorage.setItem('reportedIssues', JSON.stringify(reports));
    return reports[idx];
  }
  return null;
};

export const upvoteReport = (reportId) => {
  const reports = getReports();
  const idx = reports.findIndex(r => r.id === reportId);
  if (idx !== -1) {
    reports[idx].upvotes = (reports[idx].upvotes || 0) + 1;
    localStorage.setItem('reportedIssues', JSON.stringify(reports));
    return reports[idx];
  }
  return null;
};
