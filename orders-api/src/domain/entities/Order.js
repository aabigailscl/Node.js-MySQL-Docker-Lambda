export class Order {
  constructor({ id, customerId, status, totalCents, createdAt }) {
    this.id = id;
    this.customerId = customerId;
    this.status = status;
    this.totalCents = totalCents;
    this.createdAt = createdAt;
  }
}
