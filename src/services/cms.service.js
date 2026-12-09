import prisma from "../config/prisma.js";
import {
  buildFieldDiff,
  createActivityLogService,
} from "./activityLog.services.js";

const VALID_TYPES = ["text", "link", "img"];

const CMS_SELECT = {
  id: true,
  groupKey: true,
  key: true,
  labelTh: true,
  labelEn: true,
  type: true,
  url: true,
  image: true,
  updatedAt: true,
};

export const getCmsService = async (groupKey) => {
  return await prisma.cms.findMany({
    where: groupKey ? { groupKey: groupKey.trim() } : undefined,
    orderBy: { key: "asc" },
    select: CMS_SELECT,
  });
};

export const patchCmsService = async (key, body = {}, actorId) => {
  const cleanKey = key?.trim().toUpperCase();

  if (!cleanKey) {
    throw new Error("key is required");
  }

  const existing = await prisma.cms.findUnique({
    where: { key: cleanKey },
  });

  const nextType = body.type ?? existing?.type ?? "text";

  if (!VALID_TYPES.includes(nextType)) {
    throw new Error(`Invalid type. Must be one of: ${VALID_TYPES.join(", ")}`);
  }

  const nextGroupKey =
    body.groupKey?.trim() || existing?.groupKey || "general";

  const nextLabelTh =
    body.labelTh !== undefined
      ? String(body.labelTh).trim()
      : (existing?.labelTh ?? "");
  const nextLabelEn =
    body.labelEn !== undefined
      ? String(body.labelEn).trim()
      : (existing?.labelEn ?? "");

  let nextUrl = null;
  let nextImage = null;

  if (nextType === "link") {
    const rawUrl = body.url !== undefined ? body.url : existing?.url;
    nextUrl = rawUrl?.trim() || null;

    if (!nextUrl) {
      throw new Error('url is required when type is "link"');
    }

    if (/^javascript:/i.test(nextUrl)) {
      throw new Error("Invalid url protocol");
    }
  } else if (nextType === "img") {
    const rawImage = body.image !== undefined ? body.image : existing?.image;
    nextImage = rawImage?.trim() || null;

    if (!nextImage) {
      throw new Error('image is required when type is "img"');
    }
  }

  const payload = {
    groupKey: nextGroupKey,
    labelTh: nextLabelTh,
    labelEn: nextLabelEn,
    type: nextType,
    url: nextUrl,
    image: nextImage,
  };

  const updated = await prisma.cms.upsert({
    where: { key: cleanKey },
    update: payload,
    create: { key: cleanKey, ...payload },
    select: CMS_SELECT,
  });

  const changes = existing
    ? buildFieldDiff(existing, updated, [
        "groupKey",
        "labelTh",
        "labelEn",
        "type",
        "url",
        "image",
      ])
    : null;

  await createActivityLogService({
    actorId,
    action: existing ? "update" : "create",
    entity: "cms",
    entityId: updated.id,
    summary: existing
      ? `Updated CMS "${updated.key}"`
      : `Created CMS "${updated.key}"`,
    changes,
  });

  return updated;
};
