import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import {
  AddUser,
  EditUser,
  UserDetails,
  DeleteUser,
  GetAllUsers,
  SearchCustomer,
} from '../controllers/customers.controller.js';
import {
  optionalCustomerIdParamSchema,
  addCustomerSchema,
  editCustomerSchema,
  customerIdBodySchema,
  getAllCustomersSchema,
  searchCustomerSchema,
} from '../validations/customers.validation.js';

const router = express.Router();

// All customer routes require Bearer token
router.use(ValidateToken);

router.post('/add', validate(addCustomerSchema), AddUser);
router.post(
  '/update/:id?',
  validate(optionalCustomerIdParamSchema, 'params'),
  validate(editCustomerSchema),
  EditUser
);
router.post(
  '/details/:id?',
  validate(optionalCustomerIdParamSchema, 'params'),
  validate(customerIdBodySchema),
  UserDetails
);
router.post(
  '/delete/:id?',
  validate(optionalCustomerIdParamSchema, 'params'),
  validate(customerIdBodySchema),
  DeleteUser
);
router.post('/list', validate(getAllCustomersSchema), GetAllUsers);
router.post('/search', validate(searchCustomerSchema), SearchCustomer);

export default router;
