import { getDB } from "../config/db";
import { ObjectId } from "mongodb";

const COLLECTION = "leases";

export class LeaseModel {
  

  // GET COMPLETE LEASE VIEW
  static async getByIdFull(lease_id: string, user: { organization_id?: string, user_id?: string }) {
    const matchQuery: { _id: string, organization_id?: ObjectId, user_id?: ObjectId } = { _id: lease_id };

    if (user.organization_id) {
      matchQuery.organization_id = new ObjectId(user.organization_id);
    } else {
      matchQuery.user_id = new ObjectId(user.user_id);
    }

    const pipeline = [
      { $match: matchQuery },
      {
        $lookup: {
          from: "tenants",
          localField: "tenant_id",
          foreignField: "_id",
          as: "tenant",
        },
      },
      { $unwind: "$tenant" },
      {
        $lookup: {
          from: "units",
          localField: "unit_id",
          foreignField: "_id",
          as: "unit",
        },
      },
      { $unwind: "$unit" },
      {
        $lookup: {
          from: "properties",
          localField: "unit.property_id",
          foreignField: "_id",
          as: "property",
        },
      },
      { $unwind: "$property" },
      {
        $lookup: {
          from: "lease_documents",
          localField: "_id",
          foreignField: "lease_id",
          as: "documents",
        },
      },
      {
        $lookup: {
          from: "lease_details",
          localField: "_id",
          foreignField: "lease_id",
          as: "lease_details",
        },
      },
      {
        $addFields: {
          lease_details: { $arrayElemAt: ["$lease_details", 0] },
        },
      },
    ];

    const db = await getDB();
    const result = await db
      .collection(COLLECTION)
      .aggregate(pipeline)
      .toArray();

    return result[0] || null;
  }
}
