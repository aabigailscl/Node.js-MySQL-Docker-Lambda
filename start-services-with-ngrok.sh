#!/bin/bash
# File: start-services-with-ngrok.sh

set -e

# -----------------------------------
# Configuración de puertos locales
# -----------------------------------
CUSTOMERS_PORT=3001
ORDERS_PORT=3002

# -----------------------------------
# Función para iniciar ngrok
# -----------------------------------
start_ngrok() {
  local port=$1
  local name=$2
  echo "Iniciando ngrok para $name en puerto $port..."
  ngrok http $port > /dev/null &
  sleep 2
  # Obtener URL pública desde ngrok API local
  local url=$(curl --silent http://127.0.0.1:4040/api/tunnels | jq -r ".tunnels[] | select(.name==\"http\") | .public_url")
  echo "$name disponible en: $url"
  echo $url
}

# -----------------------------------
# Levantar servicios con docker-compose (sin MySQL)
# -----------------------------------
echo "Levantando APIs con docker-compose..."
sudo docker-compose up -d customers-api orders-api

# Esperar un par de segundos para que los servicios estén listos
echo "Esperando 5 segundos para inicialización de APIs..."
sleep 5

# -----------------------------------
# Iniciar ngrok para cada servicio
# -----------------------------------
CUSTOMERS_URL=$(start_ngrok $CUSTOMERS_PORT "customers-api")
ORDERS_URL=$(start_ngrok $ORDERS_PORT "orders-api")

# -----------------------------------
# Mostrar URLs públicas
# -----------------------------------
echo "-------------------------------------------"
echo "APIs accesibles públicamente via ngrok:"
echo "Customers API: $CUSTOMERS_URL"
echo "Orders API:    $ORDERS_URL"
echo "-------------------------------------------"
