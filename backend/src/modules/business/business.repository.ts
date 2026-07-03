import { queryHelper } from "../../database/dataPool";
import { Business, RegisterBusinessRequest } from "./business.types";

export class BusinessRepository {
  async registerBusiness(data: RegisterBusinessRequest): Promise<Business> {
    const result = await queryHelper(
      `SELECT * FROM register_business($1, $2, $3, $4, $5)`,
      [
        data.businessName,
        data.urlSlug,
        data.businessType,
        data.logoUrl || null,
        data.description || null,
      ],
    );
    return result.rows[0];
  }

  async getBusinessByUrlSlug(urlSlug: string): Promise<Business | null> {
    const result = await queryHelper(
      `SELECT * FROM public.businesses WHERE url_slug = $1`,
      [urlSlug],
    );
    return result.rows[0] || null;
  }

  async getAllBusinesses(): Promise<Business[]> {
    const result = await queryHelper(
      `SELECT * FROM public.businesses ORDER BY created_at DESC`,
    );
    return result.rows;
  }

  async getBusinessById(businessId: string): Promise<Business | null> {
    const result = await queryHelper(
      `SELECT * FROM public.businesses WHERE business_id = $1`,
      [businessId],
    );
    return result.rows[0] || null;
  }

  async urlSlugExists(urlSlug: string): Promise<boolean> {
    const result = await queryHelper(
      `SELECT EXISTS(SELECT 1 FROM public.businesses WHERE url_slug = $1)`,
      [urlSlug],
    );
    return result.rows[0].exists;
  }

  async deleteBusiness(businessId: string): Promise<boolean> {
    try {
      const business = await this.getBusinessById(businessId);

      if (!business) {
        throw new Error("Business not found");
      }
      const schemaName = business.schema_name;
      await queryHelper(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
      const result = await queryHelper(
        `DELETE FROM public.businesses WHERE business_id = $1`,
        [businessId],
      );
      return result.rowCount ? result.rowCount > 0 : false;
    } catch (error) {
      throw error;
    }
  }
}
