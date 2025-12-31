# README

## Proyecto: API de Customers, Orders y Products

Este proyecto contiene tres servicios principales y una Lambda que orquesta órdenes:

1. **MySQL** → Base de datos con datos de `customers` y `orders`.
2. **Customers API** → Servicio Node.js/Express en el puerto 3001.
3. **Orders API** → Servicio Node.js/Express en el puerto 3002.
4. **Products API** → Servicio Node.js/Express en el puerto 3002.
5. **Lambda / Handlers** → Función `createAndConfirmOrder` que orquesta la creación y confirmación de órdenes.

---

## 🔧 Requisitos previos

* Docker & Docker Compose
* Node.js (ver instalación más abajo)
* Postman (opcional, para probar las colecciones)
* Yarn o npm (gestor de paquetes)
* Serverless Framework (opcional, para lambdas)

```bash
npm install -g serverless
```

---

## 📂 Configuración de `.env`

Cada servicio tiene sus variables de entorno.

### Customers API (`./customers-api/.env`)

```env
PORT=3001
DB_HOST=mysql
DB_USER=app_user
DB_PASSWORD=app_password
DB_NAME=customers_db
SERVICE_TOKEN=super-secret-token
```

### Orders API (`./orders-api/.env`)

```env
PORT=3002
DB_HOST=mysql
DB_USER=app_user
DB_PASSWORD=app_password
DB_NAME=orders_db
CUSTOMERS_API_BASE=http://customers-api:3001
CUSTOMERS_SERVICE_TOKEN=super-secret-token
```

---

## 🐳 Levantar el proyecto con Docker Compose

Desde la raíz donde está `docker-compose.yml`:

```bash
docker-compose up --build
```

* Contenedores:

  * `mysql`
  * `customers-api` → puerto 3001
  * `orders-api` → puerto 3002
  * `products-api` → puerto 3003 (opcional)

Ver logs en tiempo real:

```bash
docker-compose logs -f
```

Detener:

```bash
docker-compose down
```

---

## 🧪 Uso de las APIs

### Customers API

* `POST /customers` → Crear cliente
* `GET /customers/:id` → Obtener cliente por ID
* `GET /customers` → Buscar clientes
* `GET /internal/customers/:id` → Obtener cliente interno (requiere auth)

### Orders API

* `POST /orders` → Crear orden
* `GET /orders/:id` → Obtener orden por ID
* `GET /orders` → Listar / buscar órdenes
* `POST /orders/:id/confirm` → Confirmar orden
* `POST /orders/:id/cancel` → Cancelar orden

### Products API (opcional)

* `POST /products` → Crear producto
* `PATCH /products/:id` → Actualizar producto
* `GET /products/:id` → Obtener producto por ID
* `GET /products` → Buscar productos

---

## ⚡ Lambda / Handlers (`createAndConfirmOrder`)

La Lambda permite crear una orden y confirmarla en un solo flujo. Se ejecuta con **Serverless Offline**.

### Ejecutar localmente

1. Instala dependencias:

```bash
cd orchestrator
npm install
```

2. Levantar la Lambda localmente con Serverless Offline:

```bash
npx serverless offline
```

* Esto levantará un servidor HTTP simulando API Gateway.
* Por defecto, se expondrá en `http://localhost:3000` (puedes cambiar el puerto en `serverless.yml`).

3. Probar el endpoint:

```http
POST http://localhost:3000/createAndConfirmOrder
Content-Type: application/json

{
  "customer_id": 1,
  "items": [
    { "product_id": 101, "qty": 2 },
    { "product_id": 102, "qty": 1 }
  ],
  "idempotency_key": "test-123"
}
```

* Asegúrate que `orders-api` y `customers-api` estén corriendo para que la Lambda pueda comunicarse con ellos.

---

## 📋 Colecciones Postman

Importa las siguientes colecciones:

* `collections/customers.postman_collection.json`
* `collections/orders.postman_collection.json`
* `collections/products.postman_collection.json` (opcional)

Puedes usar **Postman Runner** para pruebas automatizadas.

---

## 📖 OpenAPI / Swagger

Cada API expone su documentación:

* Customers → `http://localhost:3001/docs`
* Orders/Products → `http://localhost:3002/docs

---

## 💻 Instalación de Node.js

### Windows

1. Descargar desde [Node.js official](https://nodejs.org/)
2. Ejecutar instalador
3. Verificar:

```bash
node -v
npm -v
```

### macOS

```bash
brew install node
node -v
npm -v
```

### Linux (Ubuntu/Debian)

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v
npm -v
```