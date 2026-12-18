import express from 'express';
import usersRoutes from './users.routes.js';
import productsRoutes from './products.routes.js';
import customersRoutes from './customers.routes.js';
import followUpsRoutes from './followUps.routes.js';
import invoicesRoutes from './invoices.routes.js';
import servicesRoutes from './services.routes.js';
import groupPurchasesRoutes from './groupPurchases.routes.js';
import purchaseHistoriesRoutes from './purchaseHistories.routes.js';
import videoTestimonialsRoutes from './videoTestimonials.routes.js';
import galleryRoutes from './gallery.routes.js';
import franchiseProductSalesRoutes from './franchiseProductSales.routes.js';
import dealerProductSalesRoutes from './dealerProductSales.routes.js';
import contactUsRoutes from './contactUs.routes.js';
import categoriesRoutes from './categories.routes.js';
import assignedProductsRoutes from './assignedProducts.routes.js';
import amcContractsRoutes from './amcContracts.routes.js';
import dashboardRoutes from './dashboard.routes.js';

const router = express.Router();

/**
 * Mount feature module routes here.
 * Example: router.use('/zones', zoneRoutes);
 */
router.use('/users', usersRoutes);
router.use('/products', productsRoutes);
router.use('/customers', customersRoutes);
router.use('/followups', followUpsRoutes);
router.use('/invoices', invoicesRoutes);
router.use('/services', servicesRoutes);
router.use('/group-purchases', groupPurchasesRoutes);
router.use('/purchases', purchaseHistoriesRoutes);
router.use('/testimonials', videoTestimonialsRoutes);
router.use('/gallery', galleryRoutes);
router.use('/franchise-purchases', franchiseProductSalesRoutes);
router.use('/dealer-purchases', dealerProductSalesRoutes);
router.use('/contact-us', contactUsRoutes);
router.use('/categories', categoriesRoutes);
router.use('/assigned-products', assignedProductsRoutes);
router.use('/amc', amcContractsRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
