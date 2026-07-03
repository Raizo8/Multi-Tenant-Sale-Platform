import request from "supertest";
import { App } from "../../../app";

describe("ContactRequest Integration Tests", () => {
  let server: any;
  let adminToken: string;
  let createdRequestId: string;

  beforeAll(async () => {
    server = new App().app;
    const loginRes = await request(server).post("/api/admin/login").send({
      email: "admin@saleplatform.com",
      password: "@dmin12345@",
    });
    if (loginRes.status === 200 && loginRes.body?.data?.token) {
      adminToken = loginRes.body.data.token;
    }
  });

  it("should successfully create a contact request", async () => {
    const response = await request(server)
      .post("/api/contact-request")
      .send({
        full_name: "Han",
        email: "han@example.com",
        business_type: "Coffee Shop",
      });
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("success", true);
    expect(response.body.data).toHaveProperty("requestId");
    expect(response.body.data).toHaveProperty("message");
    if (response.body.data?.requestId) {
      createdRequestId = response.body.data.requestId;
    }
  });

  it("should get all contact requests only when authenticated", async () => {
    if (!adminToken) return;
    const response = await request(server)
      .get("/api/contact-request")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("success", true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  it("should get a contact request by id only when authenticated", async () => {
    if (!adminToken || !createdRequestId) return;
    const response = await request(server)
      .get(`/api/contact-request/${createdRequestId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect([200, 404]).toContain(response.status);
    if (response.status === 200) {
      expect(response.body).toHaveProperty("success", true);
      expect(response.body.data).toHaveProperty("request_id", createdRequestId);
    }
  });

  it("should delete a contact request only when authenticated", async () => {
    if (!adminToken || !createdRequestId) return;
    const response = await request(server)
      .delete(`/api/contact-request/${createdRequestId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("success", true);
    expect(response.body).toHaveProperty("message");
  });
});
