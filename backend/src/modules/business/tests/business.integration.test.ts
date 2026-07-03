import request from "supertest";
import { App } from "../../../app";
import { dataPool } from "../../../database/dataPool";

describe("Business Integration Tests", () => {
  let server: any;

  beforeAll(() => {
    server = new App().app;
  });

  afterAll(async () => {
    await dataPool.end();
  });

  it("should register a new business successfully", async () => {
    const uniqueId = Date.now().toString().slice(-6);
    const businessData = {
      businessName: "Coffee Shop",
      urlSlug: `coffee-${uniqueId}`,
      businessType: "Retail",
      logoUrl: "https://example.com/logo.png",
      description: "Integration test business",
    };

    const response = await request(server)
      .post("/api/business/register")
      .send(businessData);

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("success", true);
    expect(response.body.data).toHaveProperty("businessId");
    expect(response.body.data).toHaveProperty(
      "businessName",
      businessData.businessName
    );
    expect(response.body.data).toHaveProperty("urlSlug", businessData.urlSlug);
    expect(response.body.data).toHaveProperty("schemaName");
  });

  it("should return list of all businesses", async () => {
    const response = await request(server).get("/api/business").expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    if (response.body.length > 0) {
      expect(response.body[0]).toHaveProperty("business_id");
      expect(response.body[0]).toHaveProperty("business_name");
      expect(response.body[0]).toHaveProperty("url_slug");
    }
  });

  it("should return business by ID", async () => {
    const uniqueId = Date.now().toString().slice(-6);
    const businessData = {
      businessName: "Coffee Shop",
      urlSlug: `coffee-${uniqueId}`,
      businessType: "Retail",
    };

    const registerResponse = await request(server)
      .post("/api/business/register")
      .send(businessData);

    expect(registerResponse.status).toBe(201);
    expect(registerResponse.body).toHaveProperty("success", true);
    expect(registerResponse.body.data).toHaveProperty("businessId");

    const businessId = registerResponse.body.data.businessId;

    const response = await request(server)
      .get(`/api/business/id/${businessId}`)
      .expect(200);

    expect(response.body).toHaveProperty("success", true);
    expect(response.body.data).toHaveProperty("business_id", businessId);
    expect(response.body.data).toHaveProperty(
      "business_name",
      businessData.businessName
    );
    expect(response.body.data).toHaveProperty("url_slug", businessData.urlSlug);
  });

  it("should return 500 if business not found", async () => {
    const invalidId = "123e4567-e89b-12d3-a456-426614174000";

    const response = await request(server)
      .get(`/api/business/id/${invalidId}`)
      .expect(500);

    expect(response.body).toHaveProperty("success", false);
    expect(response.body.error).toContain("not found");
  });

  it("should delete business successfully", async () => {
    const uniqueId = Date.now().toString().slice(-6);
    const businessData = {
      businessName: "Coffee Shop",
      urlSlug: `coffee-${uniqueId}`,
      businessType: "Retail",
    };

    const registerResponse = await request(server)
      .post("/api/business/register")
      .send(businessData);

    expect(registerResponse.status).toBe(201);
    expect(registerResponse.body).toHaveProperty("success", true);
    expect(registerResponse.body.data).toHaveProperty("businessId");

    const businessId = registerResponse.body.data.businessId;

    const response = await request(server)
      .delete(`/api/business/${businessId}`)
      .expect(200);

    expect(response.body).toHaveProperty("success", true);
    expect(response.body.message).toContain("deleted successfully");

    await request(server).get(`/api/business/id/${businessId}`).expect(500);
  });
});
