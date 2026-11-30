import prisma from "../config/prisma.js";

const CMS_SELECT = {
  id: true,
  labelTh: true,
  labelEn: true,
  type: true,
  url: true,
  sortOrder: true,
  updatedAt: true,
};

export const getCmsService = async () => {
  return await prisma.cms.findMany({
    orderBy: { sortOrder: "asc" },
    select: CMS_SELECT,
  });
};

export const updateCmsService = async (items) => {
  if (!Array.isArray(items)) {
    throw new Error("items must be an array");
  }

  const cleanItems = items.map((item, index) => {
    const { labelTh, labelEn, type, url, sortOrder } = item || {};

    if (type !== "text" && type !== "link") {
      throw new Error(
        `Item #${index + 1}: Invalid type. Must be "text" or "link"`,
      );
    }

    const cleanUrl = type === "link" ? url?.trim() || null : null;

    if (type === "link" && !cleanUrl) {
      throw new Error(
        `Item #${index + 1}: URL is required when type is "link"`,
      );
    }

    return {
      labelTh: labelTh?.trim() ?? "",
      labelEn: labelEn?.trim() ?? "",
      type,
      url: cleanUrl,
      sortOrder: typeof sortOrder === "number" ? sortOrder : index,
    };
  });

  return await prisma.$transaction(async (tx) => {
    await tx.cms.deleteMany();

    if (cleanItems.length > 0) {
      await tx.cms.createMany({ data: cleanItems });
    }

    return await tx.cms.findMany({
      orderBy: { sortOrder: "asc" },
      select: CMS_SELECT,
    });
  });
};
