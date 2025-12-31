export class Customer {
  constructor({ id, name, email, phone, createdAt, deletedAt }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.phone = phone;
    this.createdAt = createdAt;
    this.deletedAt = deletedAt;
  }
}
