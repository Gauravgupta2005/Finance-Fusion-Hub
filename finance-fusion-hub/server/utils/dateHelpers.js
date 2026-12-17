const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function getMonthBounds(month, year) {
  const m = Number(month);
  const y = Number(year);
  const start = new Date(Date.UTC(y, m - 1, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(y, m, 0, 23, 59, 59, 999));
  return { start, end };
}

function getRecentMonths(count = 6, referenceDate = new Date()) {
  const buckets = [];
  const baseYear = referenceDate.getUTCFullYear();
  const baseMonth = referenceDate.getUTCMonth();

  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(baseYear, baseMonth - i, 1));
    const year = d.getUTCFullYear();
    const month = d.getUTCMonth() + 1;
    buckets.push({
      year,
      month,
      key: `${year}-${String(month).padStart(2, '0')}`,
      label: `${SHORT_MONTHS[month - 1]} ${String(year).slice(-2)}`,
    });
  }
  return buckets;
}

function formatMonthLabel(year, month) {
  return `${SHORT_MONTHS[month - 1]} ${year}`;
}

function buildDateRangeFilter(startDate, endDate) {
  const filter = {};
  if (startDate) {
    const start = new Date(startDate);
    if (!Number.isNaN(start.getTime())) {
      start.setUTCHours(0, 0, 0, 0);
      filter.$gte = start;
    }
  }
  if (endDate) {
    const end = new Date(endDate);
    if (!Number.isNaN(end.getTime())) {
      end.setUTCHours(23, 59, 59, 999);
      filter.$lte = end;
    }
  }
  return Object.keys(filter).length ? filter : null;
}

module.exports = {
  getMonthBounds,
  getRecentMonths,
  formatMonthLabel,
  buildDateRangeFilter,
};
