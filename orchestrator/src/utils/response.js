export function success(statusCode, body) {
  return {
    statusCode,
    body: JSON.stringify(body)
  };
}

export function error(statusCode, message, correlationId) {
  return {
    statusCode,
    body: JSON.stringify({
      success: false,
      correlationId,
      error: message
    })
  };
}
