import { getDB } from "../config/db";
import { ObjectId } from "mongodb";
import { logger } from "../utils/logger";

const COLLECTION = "leases";

export class LeaseModel {
  // GET COMPLETE LEASE VIEW
  static async getByIdFull(lease_id: string, user: { organization_id?: string, user_id?: string }) {
    const normalizeId = (value?: string) => {
      const trimmed = value?.trim();
      if (!trimmed) return undefined;
      const lowered = trimmed.toLowerCase();
      if (lowered === "null" || lowered === "undefined") return undefined;
      return trimmed;
    };

    const normalizedLeaseId = normalizeId(lease_id);
    const normalizedOrgId = normalizeId(user.organization_id);
    const normalizedUserId = normalizeId(user.user_id);

    if (!normalizedLeaseId || !ObjectId.isValid(normalizedLeaseId)) {
      logger.error(`Invalid lease_id: ${lease_id}`);
      return null;
    }
    if (normalizedOrgId && !ObjectId.isValid(normalizedOrgId)) {
      logger.error(`Invalid organization_id: ${user.organization_id}`);
      return null;
    }
    if (!normalizedOrgId) {
      if (!normalizedUserId || !ObjectId.isValid(normalizedUserId)) {
        logger.error(`Invalid user_id: ${user.user_id}`);
        return null;
      }
    }

    const matchQuery: { _id: ObjectId; organization_id?: ObjectId; user_id?: ObjectId } = {
      _id: new ObjectId(normalizedLeaseId),
    };

    if (normalizedOrgId) {
      matchQuery.organization_id = new ObjectId(normalizedOrgId);
    } else if (normalizedUserId) {
      matchQuery.user_id = new ObjectId(normalizedUserId);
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
