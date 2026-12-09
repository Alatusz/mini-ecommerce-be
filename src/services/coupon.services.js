import prisma from "../config/prisma.js";
import {
  buildFieldDiff,
  createActivityLogService,
} from "./activityLog.services.js";

const parseCsvList = (val) =>
  Array.isArray(val)
    ? val
    : typeof val === "string"
      ? val
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean)
      : [];

export const getAllCouponsService = async ({
  page = 1,
  limit = 10,
  search = "",
  searchBy = "",
  type = "",
  status = "",
} = {}) => {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = parseInt(limit, 10) > 0 ? parseInt(limit, 10) : 10;
  const skip = (pageNum - 1) * limitNum;
  const where = {};

  const types = parseCsvList(type).filter((t) =>
    ["percent", "fixed"].includes(t),
  );
  if (types.length > 0) where.discountType = { in: types };

  const statuses = parseCsvList(status).filter((s) =>
    ["active", "scheduled", "expired", "disabled"].includes(s),
  );
  if (statuses.length > 0) where.status = { in: statuses };

  if (search && search.trim()) {
    const q = search.trim();
    const targets = parseCsvList(searchBy);
    if (targets.length === 1 && targets[0] === "code") {
      where.code = { contains: q, mode: "insensitive" };
    } else if (targets.length === 1 && targets[0] === "description") {
      where.description = { contains: q, mode: "insensitive" };
    } else {
      where.OR = [
        { code: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }
  }

  const [total, statusGroups, coupons] = await Promise.all([
    prisma.coupon.count({ where }),
    prisma.coupon.groupBy({
      by: ["status"],
      _count: { id: true },
      _sum: { usageCount: true },
    }),
    prisma.coupon.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const summaryByStatus = statusGroups.map((g) => ({
    status: g.status,
    count: g._count.id,
    redemptions: Number(g._sum.usageCount ?? 0),
  }));

  return { total, summaryByStatus, coupons };
};

export const getCouponByIdService = async (id) => {
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) throw new Error("Coupon not found");
  return coupon;
};

export const createCouponService = async (
  {
    code,
    description,
    discountType = "percent",
    discountValue,
    minSpend = 0,
    usageLimit = null,
    startDate,
    expiredDate,
    status = "active",
  },
  actorId,
) => {
  const normalizedCode = code.trim().toUpperCase();
  const existing = await prisma.coupon.findUnique({
    where: { code: normalizedCode },
  });
  if (existing) throw new Error("Coupon code already exists");

  const coupon = await prisma.coupon.create({
    data: {
      code: normalizedCode,
      description: description || null,
      discountType,
      discountValue: Number(discountValue),
      minSpend: Number(minSpend) || 0,
      usageLimit: usageLimit ? Number(usageLimit) : null,
      startDate: new Date(startDate),
      expiredDate: new Date(expiredDate),
      status,
    },
  });

  await createActivityLogService({
    actorId,
    action: "create",
    entity: "coupon",
    entityId: coupon.id,
    summary: `Created coupon "${coupon.code}"`,
  });

  return coupon;
};

export const updateCouponService = async (id, data, actorId) => {
  const existing = await prisma.coupon.findUnique({ where: { id } });
  if (!existing) throw new Error("Coupon not found");

  const updated = await prisma.coupon.update({
    where: { id },
    data: {
      ...(data.code !== undefined && { code: data.code.trim().toUpperCase() }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.discountType !== undefined && {
        discountType: data.discountType,
      }),
      ...(data.discountValue !== undefined && {
        discountValue: Number(data.discountValue),
      }),
      ...(data.minSpend !== undefined && { minSpend: Number(data.minSpend) }),
      ...(data.usageLimit !== undefined && {
        usageLimit: data.usageLimit ? Number(data.usageLimit) : null,
      }),
      ...(data.startDate !== undefined && {
        startDate: new Date(data.startDate),
      }),
      ...(data.expiredDate !== undefined && {
        expiredDate: new Date(data.expiredDate),
      }),
      ...(data.status !== undefined && { status: data.status }),
    },
  });

  const changes = buildFieldDiff(existing, updated, [
    "code",
    "description",
    "discountType",
    "discountValue",
    "minSpend",
    "usageLimit",
    "startDate",
    "expiredDate",
    "status",
  ]);
  await createActivityLogService({
    actorId,
    action: "update",
    entity: "coupon",
    entityId: updated.id,
    summary: `Updated coupon "${updated.code}"`,
    changes,
  });

  return updated;
};

export const patchCouponStatusService = async (id, status, actorId) => {
  if (!["active", "scheduled", "expired", "disabled"].includes(status)) {
    throw new Error("Invalid status");
  }
  const existing = await prisma.coupon.findUnique({ where: { id } });
  if (!existing) throw new Error("Coupon not found");

  const updated = await prisma.coupon.update({
    where: { id },
    data: { status },
  });

  const changes = buildFieldDiff(existing, updated, ["status"]);
  await createActivityLogService({
    actorId,
    action: "status_change",
    entity: "coupon",
    entityId: updated.id,
    summary: `Changed coupon "${updated.code}" status from ${existing.status} to ${updated.status}`,
    changes,
  });

  return updated;
};

export const deleteCouponService = async (id, actorId) => {
  const existing = await prisma.coupon.findUnique({ where: { id } });
  if (!existing) throw new Error("Coupon not found");
  await prisma.coupon.delete({ where: { id } });

  await createActivityLogService({
    actorId,
    action: "delete",
    entity: "coupon",
    entityId: existing.id,
    summary: `Deleted coupon "${existing.code}"`,
  });

  return { id };
};

export const validateCouponService = async ({ code, subtotal }) => {
  if (!code || !code?.trim()) {
    throw new Error("Coupon code is required");
  }

  const coupon = await prisma.coupon.findUnique({
    where: { code: code.trim().toUpperCase() },
  });

  if (!coupon) {
    throw new Error("Coupon code is required");
  }

  if (coupon.status !== "active") {
    throw new Error("Coupon is not active");
  }

  const now = new Date();

  if (now < coupon.startDate || now > coupon.expiredDate) {
    throw new Error("Coupon is expired or not yet active");
  }

  if (Number(subtotal) < coupon.minSpend) {
    throw new Error(`Minimum spend of ${coupon.minSpend} is required`);
  }

  if (coupon.usageLimit !== null && coupon.usageCount >= coupon.usageLimit) {
    throw new Error("Coupon usage limit reached");
  }

  const rawDiscount =
    coupon.discountType === "percent"
      ? Math.floor((Number(subtotal) * coupon.discountValue) / 100)
      : coupon.discountValue;

  const discountAmount = Math.min(rawDiscount, Number(subtotal));

  return {
    couponCode: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    discountAmount,
  };
};
