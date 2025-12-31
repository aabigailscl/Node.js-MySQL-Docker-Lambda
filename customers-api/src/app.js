import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import YAML from 'yamljs';
import swaggerUi from 'swagger-ui-express';

import customerRoutes from './interfaces/http/routes/customer.routes.js';

import { db } from './infrastructure/db/mysql.js';
import { HealthCheckUseCase } from './application/usecases/HealthCheckUseCase.js';
import { healthController } from './interfaces/http/controllers/health.controller.js';
import { healthRoutes } from './interfaces/http/routes/health.routes.js';

const app = express();
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const swaggerSpec = YAML.load(
  path.join(__dirname, '../openapi/customers-api.yaml')
);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const healthUC = new HealthCheckUseCase({ db });
app.use('/health', healthRoutes(healthController(healthUC)));

app.use(customerRoutes);

export default app;
