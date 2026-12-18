import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import {
  AddInvoice,
  EditInvoice,
  DeleteInvoice,
  InvoiceDetails,
  GetAllInvoices,
  SearchInvoice,
} from '../controllers/invoices.controller.js';
import {
  optionalInvoiceIdParamSchema,
  addInvoiceSchema,
  editInvoiceSchema,
  invoiceIdBodySchema,
  getAllInvoicesSchema,
  searchInvoiceSchema,
} from '../validations/invoices.validation.js';

const router = express.Router();

// All invoice routes require Bearer token; userId is read from token
router.use(ValidateToken);

router.post('/add', validate(addInvoiceSchema), AddInvoice);
router.post(
  '/update/:id?',
  validate(optionalInvoiceIdParamSchema, 'params'),
  validate(editInvoiceSchema),
  EditInvoice
);
router.post(
  '/delete/:id?',
  validate(optionalInvoiceIdParamSchema, 'params'),
  validate(invoiceIdBodySchema),
  DeleteInvoice
);
router.post(
  '/details/:id?',
  validate(optionalInvoiceIdParamSchema, 'params'),
  validate(invoiceIdBodySchema),
  InvoiceDetails
);
router.post('/list', validate(getAllInvoicesSchema), GetAllInvoices);
router.post('/search', validate(searchInvoiceSchema), SearchInvoice);

export default router;
