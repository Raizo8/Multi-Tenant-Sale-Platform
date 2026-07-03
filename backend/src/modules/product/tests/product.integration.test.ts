import request from "supertest";
import { App } from "../../../app";

describe("Product Integration Tests", () => {
  let server: any;
  let authToken: string;
  let createdProductId: string;

  beforeAll(async () => {
    server = new App().app;
    const loginRes = await request(server).post("/api/auth/login").send({
      businessSlug: "product-test-111",
      email: "owner@gmail.com",
      password: "password123",
    });
    if (loginRes.status === 200 && loginRes.body?.data?.token) {
      authToken = loginRes.body.data.token;
    }
  });

  it("should successfully create a product", async () => {
    if (!authToken) return;
    const response = await request(server)
      .post("/api/products")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        name: "Cappuccino",
        category: "Coffee",
        price: 3.0,
        stock: 100,
        sku: `C-025`,
        status: "active",
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("success", true);
    expect(response.body.data).toHaveProperty("product_id");

    createdProductId = response.body.data.product_id;
  });

  it("should successfully update a product", async () => {
    if (!authToken || !createdProductId) return;
    const response = await request(server)
      .put(`/api/products/${createdProductId}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        name: "Cappuccino Updated",
        price: 5.0,
        stock: 60,
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("success", true);
    expect(response.body.data).toHaveProperty("name", "Cappuccino Updated");
    expect(Number(response.body.data.price)).toBe(5.0);
    expect(response.body.data).toHaveProperty("stock", 60);
  });

  it("should successfully get categories", async () => {
    if (!authToken) return;
    const response = await request(server)
      .get("/api/products/categories")
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("success", true);
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(response.body.data).toContain("Coffee");
  });

  it("should successfully delete a product", async () => {
    if (!authToken || !createdProductId) return;
    const response = await request(server)
      .delete(`/api/products/${createdProductId}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("success", true);
    expect(response.body.message).toContain("deleted successfully");
  });
});
