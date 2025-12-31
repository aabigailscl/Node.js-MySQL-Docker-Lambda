import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import YAML from 'yamljs';
import swaggerUi from 'swagger-ui-express';

import { db } from './infrastructure/db/mysql.js';
import { HealthCheckUseCase } from './application/usecases/HealthCheckUseCase.js';
import { healthController } from './interfaces/http/controllers/health.controller.js';
import { healthRoutes } from './interfaces/http/routes/health.routes.js';

import { orderRoutes } from './interfaces/http/routes/order.routes.js';
import { CreateOrderUseCase } from './application/usecases/orders/CreateOrderUseCase.js';
import { GetOrderByIdUseCase } from './application/usecases/orders/GetOrderByIdUseCase.js';
import { SearchOrdersUseCase } from './application/usecases/orders/SearchOrdersUseCase.js';
import { ConfirmOrderUseCase } from './application/usecases/orders/ConfirmOrderUseCase.js';
import { CancelOrderUseCase } from './application/usecases/orders/CancelOrderUseCase.js';

import { OrderRepositoryMySQL } from './infrastructure/repositories/OrderRepositoryMySQL.js';
import { ProductRepositoryMySQL } from './infrastructure/repositories/ProductRepositoryMySQL.js';
import { IdempotencyRepositoryMySQL } from './infrastructure/repositories/IdempotencyRepositoryMySQL.js';

import {
  createOrderController,
  getOrderByIdController,
  searchOrdersController,
  confirmOrderController,
  cancelOrderController
} from './interfaces/http/controllers/orders.controller.js';

import { productRoutes } from './interfaces/http/routes/product.routes.js';
import { CreateProductUseCase } from './application/usecases/products/CreateProductUseCase.js';
import { UpdateProductUseCase } from './application/usecases/products/UpdateProductUseCase.js';
import { GetProductByIdUseCase } from './application/usecases/products/GetProductByIdUseCase.js';
import { SearchProductsUseCase } from './application/usecases/products/SearchProductsUseCase.js';

import {
  createProductController,
  updateProductController,
  getProductByIdController,
  searchProductsController
} from './interfaces/http/controllers/product.controller.js';

import { CustomerService } from './infrastructure/services/CustomerService.js';

const app = express();
app.use(express.json());

const healthUseCase = new HealthCheckUseCase({ db });
const productRepo = new ProductRepositoryMySQL({ db });
const orderRepo = new OrderRepositoryMySQL({ db, productRepo });
const idempotencyRepo = new IdempotencyRepositoryMySQL();

const getOrderUC = new GetOrderByIdUseCase({ orderRepo });
const searchOrdersUC = new SearchOrdersUseCase({ orderRepo });
const confirmOrderUC = new ConfirmOrderUseCase({
  orderRepo,
  productRepo,
  idempotencyRepo,
  db 
});
const cancelOrderUC = new CancelOrderUseCase({
  orderRepo,
  productRepo
});

const createProductUC = new CreateProductUseCase({ productRepo, db });
const updateProductUC = new UpdateProductUseCase({ productRepo });
const getProductByIdUC = new GetProductByIdUseCase({ productRepo });
const searchProductsUC = new SearchProductsUseCase({ productRepo });

const customerService = new CustomerService();

const createOrderUC = new CreateOrderUseCase({
  orderRepo,
  productRepo,
  customerService,
  db
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const swaggerSpec = YAML.load(
  path.join(__dirname, '../openapi/orders-api.yaml')
);

app.use(express.json());

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(
  healthRoutes(
    healthController(healthUseCase)
  )
);

app.use(
  orderRoutes({
    createOrderController: createOrderController(createOrderUC),
    getOrderByIdController: getOrderByIdController(getOrderUC),
    searchOrdersController: searchOrdersController(searchOrdersUC),
    confirmOrderController: confirmOrderController(confirmOrderUC),
    cancelOrderController: cancelOrderController(cancelOrderUC)
  })
);

app.use(
  productRoutes({
    create: createProductController(createProductUC),
    update: updateProductController(updateProductUC),
    getById: getProductByIdController(getProductByIdUC),
    search: searchProductsController(searchProductsUC)
  })
);

export default app;
