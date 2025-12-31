import { Router } from 'express';
import { db } from '../../../infrastructure/db/mysql.js';
import { MySQLCustomerRepository } from '../../../infrastructure/repositories/MySQLCustomerRepository.js';
import { CreateCustomer } from '../../../application/usecases/CreateCustomer.js';
import { GetCustomerById } from '../../../application/usecases/GetCustomerById.js';
import { SearchCustomers } from '../../../application/usecases/SearchCustomers.js';
import * as controller from '../controllers/customer.controller.js';
import { internalAuth } from '../middlewares/internalAuth.js';

const router = Router();
const repo = new MySQLCustomerRepository(db);

router.post('/customers', controller.createCustomer(new CreateCustomer(repo)));
router.get('/customers/:id', controller.getCustomer(new GetCustomerById(repo)));
router.get('/customers', controller.searchCustomers(new SearchCustomers(repo)));

router.get(
  '/internal/customers/:id',
  internalAuth,
  controller.getCustomer(new GetCustomerById(repo))
);

export default router;
