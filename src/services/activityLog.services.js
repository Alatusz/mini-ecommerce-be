import prisma from "../config/prisma.js";

const VALID_ACTIONS = ["create", "update", "delete", "status_change"];
const VALID_ENTITIES = [
  "order",
  "product",
  "category",
  "coupon",
  "user",
  "cms",
  "shipping_rate",
];

const normalizeValue = (val) => {
  if (val === undefined || val === null) return null;
  if (val instanceof Date) return val.toISOString();
  return val;
};

export const buildFieldDiff = (beforeObj, afterObj, fields = []) => {
  if (!Array.isArray(fields) || fields.length === 0) return null;

  const before = {};
  const after = {};

  for (const field of fields) {
    const prevVal = normalizeValue(beforeObj?.[field]);
    const nextVal = normalizeValue(afterObj?.[field]);

    if (JSON.stringify(prevVal) !== JSON.stringify(nextVal)) {
      before[field] = prevVal;
      after[field] = nextVal;
    }
  }

  if (Object.keys(before).length === 0) {
    return null;
  }

  return { before, after };
};

export const createActivityLogService = async ({
  actorId,
  action,
  entity,
  entityId,
  summary,
  changes = null,
} = {}) => {
  if (!actorId || !action || !entity || !entityId || !summary) {
    return null;
  }

  try {
    const log = await prisma.activityLog.create({
      data: {
        actorId,
        action,
        entity,
        entityId: String(entityId),
        summary,
        ...(changes ? { changes } : {}),
      },
    });

    return log;
  } catch (error) {
    console.error("createActivityLogService error:", error);
    return null;
  }
};

export const getActivityLogsService = async ({
  page = 1,
  limit = 20,
  entity,
  action,
  actorId,
  search,
} = {}) => {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 50);
  const skip = (pageNum - 1) * limitNum;

  const where = {};

  if (entity && VALID_ENTITIES.includes(String(entity).trim())) {
    where.entity = String(entity).trim();
  }

  if (action && VALID_ACTIONS.includes(String(action).trim())) {
    where.action = String(action).trim();
  }

  if (actorId && String(actorId).trim()) {
    where.actorId = String(actorId).trim();
  }

  if (search && String(search).trim()) {
    const q = String(search).trim();
    where.OR = [
      { summary: { contains: q, mode: "insensitive" } },
      { entityId: { contains: q, mode: "insensitive" } },
      { actor: { email: { contains: q, mode: "insensitive" } } },
      { actor: { firstName: { contains: q, mode: "insensitive" } } },
      { actor: { lastName: { contains: q, mode: "insensitive" } } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.activityLog.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: "desc" },
      include: {
        actor: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    }),
    prisma.activityLog.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limitNum);

  return {
    items,
    total,
    page: pageNum,
    limit: limitNum,
    totalPages,
  };
};
