import request from "supertest";
import { App } from "../../../app";
import { dataPool } from "../../../database/dataPool";

describe("AdminAuth Integration Tests", () => {
  let server: any;

  beforeAll(async () => {
    server = new App().app;
  });

  afterAll(async () => {
    await dataPool.end();
  });
  it("should successfully login as admin", async () => {
    const response = await request(server).post("/api/admin/login").send({
      email: "admin@saleplatform.com",
      password: "@dmin12345@",
    });
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("success", true);
    expect(response.body).toHaveProperty("data");
  });
});
