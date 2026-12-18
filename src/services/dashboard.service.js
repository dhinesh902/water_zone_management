import { Op } from 'sequelize';
import db from '../database/index.js';

const {
  UsersModel,
  ProductModel,
  CustomerModel,
  InvoiceModel,
  AMCContractModel,
  GroupPurchaseModel,
} = db.models;

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const resolveYearBounds = (yearInput) => {
  const year = yearInput ? Number(yearInput) : new Date().getFullYear();
  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;
  const startTimestamp = new Date(year, 0, 1, 0, 0, 0, 0);
  const endTimestamp = new Date(year, 11, 31, 23, 59, 59, 999);

  return { year, startDate, endDate, startTimestamp, endTimestamp };
};

const getUserScopeFilter = (authUser, field = 'userId') => {
  if (authUser?.userType === 'admin') {
    return {};
  }
  return { [field]: authUser.userId };
};

export const getDashboardData = async ({ year: yearInput } = {}, authUser) => {
  const { year, startDate, endDate, startTimestamp, endTimestamp } = resolveYearBounds(yearInput);
  const createdAtRange = { [Op.between]: [startTimestamp, endTimestamp] };
  const userFilter = getUserScopeFilter(authUser, 'userId');
  const amcFilter = getUserScopeFilter(authUser, 'createdBy');

  const [
    totalcustomers,
    totalproducts,
    totaldealers,
    totalfranchise,
    rawTotalSales,
    totalrenews,
    rawGroupPurchaseAmount,
  ] = await Promise.all([
    CustomerModel.count({
      where: { ...userFilter, createdAt: createdAtRange },
    }),
    ProductModel.count({
      where: { createdAt: createdAtRange },
    }),
    UsersModel.count({
      where: { userType: 'dealer', createdAt: createdAtRange },
    }),
    UsersModel.count({
      where: { userType: 'franchise', createdAt: createdAtRange },
    }),
    InvoiceModel.sum('totalAmount', {
      where: {
        ...userFilter,
        invoiceDate: { [Op.between]: [startDate, endDate] },
      },
    }),
    AMCContractModel.count({
      where: {
        ...amcFilter,
        renewalStatus: 'renewed',
        createdAt: createdAtRange,
      },
    }),
    GroupPurchaseModel.sum('finalAmount', {
      where: {
        ...userFilter,
        groupDate: { [Op.between]: [startDate, endDate] },
      },
    }),
  ]);

  return {
    year,
    totalcustomers,
    totalproducts,
    totaldealers,
    totalfranchise,
    totalsales: Number(Number(rawTotalSales || 0).toFixed(2)),
    totalrenews,
    totalGroupPurchaseAmount: Number(Number(rawGroupPurchaseAmount || 0).toFixed(2)),
  };
};

export const getDashboardMonthlySales = async ({ year: yearInput } = {}, authUser) => {
  const { year, startDate, endDate } = resolveYearBounds(yearInput);
  const userFilter = getUserScopeFilter(authUser, 'userId');

  const invoices = await InvoiceModel.findAll({
    where: {
      ...userFilter,
      invoiceDate: { [Op.between]: [startDate, endDate] },
    },
    attributes: ['invoiceDate', 'totalAmount'],
    raw: true,
  });

  const monthlyTotals = new Array(12).fill(0);
  for (const inv of invoices) {
    if (!inv.invoiceDate) continue;
    const monthIndex = Number(String(inv.invoiceDate).split('-')[1]) - 1;
    if (monthIndex >= 0 && monthIndex < 12) {
      monthlyTotals[monthIndex] += Number(inv.totalAmount || 0);
    }
  }

  const monthlySales = MONTH_NAMES.map((monthName, idx) => ({
    month: idx + 1,
    monthName,
    totalsales: Number(monthlyTotals[idx].toFixed(2)),
  }));

  return {
    year,
    monthlySales,
  };
};
