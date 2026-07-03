import request from "supertest";
import { App } from "../../../app";

describe("Sales Integration Tests", () => {
  let server: any;
  let authToken: string;
  let createdSaleId: string;
  let existingProductId: string;

  beforeAll(async () => {
    server = new App().app;
    const loginRes = await request(server).post("/api/auth/login").send({
      businessSlug: "product-test-111",
      email: "owner@gmail.com",
      password: "password123",
    });
    if (loginRes.status === 200 && loginRes.body?.data?.token) {
      authToken = loginRes.body.data.token;
      const productResponse = await request(server)
        .post("/api/products")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          name: "Cappuccino",
          category: "Coffee",
          price: 100,
          stock: 100,
          sku: "SALE-TEST-001",
          status: "active",
        });
      if (productResponse.status === 201 && productResponse.body?.data?.product_id) {
        existingProductId = productResponse.body.data.product_id;
      }
    }
  });

  afterAll(async () => {
    if (existingProductId && authToken) {
      await request(server)
        .delete(`/api/products/${existingProductId}`)
        .set("Authorization", `Bearer ${authToken}`);
    }
  });

  it("should successfully create a sale", async () => {
    if (!authToken || !existingProductId) return;
    const response = await request(server)
      .post("/api/sales")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        customer_name: "John Doe",
        products: [
          {
            product_id: existingProductId,
            quantity: 2,
            price: 100,
          },
        ],
        amount_paid: 200,
      });
    createdSaleId = response.body.data.sale_id;
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("success", true);
    expect(response.body.message).toBe("Sale created successfully");
  });

  it("should successfully get all sales", async () => {
    if (!authToken) return;
    const response = await request(server)
      .get("/api/sales")
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("success", true);
  });

  it("should successfully get a sale by id", async () => {
    if (!authToken || !createdSaleId) return;
    const response = await request(server)
      .get(`/api/sales/${createdSaleId}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("success", true);
  });

  it("should successfully make a payment", async () => {
    if (!authToken || !existingProductId) return;
    const saleResponse = await request(server)
      .post("/api/sales")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        customer_name: "Jane Doe",
        products: [
          {
            product_id: existingProductId,
            quantity: 1,
            price: 100,
          },
        ],
        amount_paid: 50,
      });

    expect(saleResponse.status).toBe(201);
    const debtSaleId = saleResponse.body.data.sale_id;

    const response = await request(server)
      .post(`/api/sales/${debtSaleId}/payment`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({ amount: 50 });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("success", true);
    expect(response.body.message).toBe("Payment made successfully");

    await request(server)
      .delete(`/api/sales/${debtSaleId}`)
      .set("Authorization", `Bearer ${authToken}`);
  });

  it("should successfully delete a sale", async () => {
    if (!authToken || !createdSaleId) return;
    const response = await request(server)
      .delete(`/api/sales/${createdSaleId}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("success", true);
    expect(response.body.message).toBe("Sale deleted successfully");
  });
});
