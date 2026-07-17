export const en = {
  app: {
    name: "LexTime",
    tagline: "Law Firm Time Tracker",
    metaTitle: "LexTime — Law Firm Time Tracker",
    metaDescription: "Track billable and non-billable hours by client and matter.",
  },

  page: {
    timeEntriesHeading: "Time Entries",
  },

  dashboard: {
    totalLogged: "Total logged",
    billable: "Billable",
    nonBillable: "Non-billable",
    byClient: "By client",
    billableSuffix: "billable",
    noData: "No entries yet. Start logging time.",
    emDash: "—",
  },

  timeEntryList: {
    empty: "No time entries yet",
    emptyHint: 'Click "Log Time" to add your first entry',
    editTitle: "Edit entry",
    badgeBillable: "Billable",
    badgeNonBillable: "Non-billable",
    editLabel: "Edit",
    deleteLabel: "Delete",
    deletingLabel: "…",
    cancelLabel: "Cancel",
  },

  timeEntryForm: {
    labelDate: "Date",
    labelStart: "Start",
    labelEnd: "End",
    labelClient: "Client",
    labelMatter: "Matter / Project",
    labelNotes: "Notes",
    placeholderClient: "Client name",
    placeholderMatter: "e.g. Contract Review, Litigation #42",
    placeholderNotes: "Brief description of work done…",
    selectClientOption: "Select client…",
    newClientLabel: "+ New",
    toggleBillable: "Billable",
    toggleNonBillable: "Non-billable",
    cancelLabel: "Cancel",
    savingLabel: "Saving…",
    submitCreate: "Log Time",
    submitEdit: "Update Entry",
    errorClient: "Select or enter a client.",
    errorTime: "Start and end time are required.",
    errorGeneric: "Something went wrong.",
  },

  filterBar: {
    allClients: "All clients",
    allTypes: "All types",
    billable: "Billable",
    nonBillable: "Non-billable",
    fromPlaceholder: "From",
    toPlaceholder: "To",
    rangeSeparator: "–",
    clearFilters: "Clear filters",
  },

  datePicker: {
    defaultPlaceholder: "Pick a date",
    todayLabel: "Today",
    months: [
      "January", "February", "March", "April",
      "May", "June", "July", "August",
      "September", "October", "November", "December",
    ] as const,
    days: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const,
  },

  timePicker: {
    hourPlaceholder: "HH",
    minutePlaceholder: "MM",
  },

  logTimeButton: {
    buttonLabel: "Log Time",
    modalTitle: "New Time Entry",
  },

  exportButton: {
    buttonLabel: "Export CSV",
    csvHeader: "Date,Start,End,Duration (h),Client,Matter,Billable,Notes",
    csvYes: "Yes",
    csvNo: "No",
  },

  toasts: {
    created: "Time entry logged",
    updated: "Entry updated",
    deleted: "Entry deleted",
    errorGeneric: "Something went wrong",
  },

  timer: {
    startLabel: "Start Timer",
    stopLabel: "Stop & Log",
    recording: "Recording",
    startedAt: "Started at",
    modalTitle: "Log Timed Entry",
  },
};
