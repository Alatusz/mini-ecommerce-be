import prisma from "../config/prisma.js";

export const createNotificationService = async ({
  title,
  message,
  type,
  link = null,
  userId = null,
  targetRole = "admin",
} = {}) => {
  if (!title) return null;
  if (!message) return null;
  if (!type) return null;

  try {
    const notification = await prisma.notification.create({
      data: {
        title,
        message,
        type,
        link,
        userId,
        targetRole,
      },
    });

    return notification;
  } catch (error) {
    console.error("createNotificationService error:", error);

    return null;
  }
};

export const getNotificationService = async (user, { limit = 10 } = {}) => {
  if (!user?.id) throw new Error("Unauthorized");

  const isAdmin = user.role === "admin" || user.role === "staff";

  const where = isAdmin ? { targetRole: "admin" } : { userId: user.id };

  const take = Math.min(Math.max(Number(limit) || 10, 1), 50);

  const [items, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
    }),
    prisma.notification.count({
      where: { ...where, isRead: false },
    }),
  ]);

  return { items, unreadCount };
};

export const readNotificationByIdService = async (id, user) => {
  if (!id) throw new Error("Notification ID is required");

  if (!user?.id) throw new Error("Unauthorized");

  const isAdmin = user.role === "admin" || user.role === "staff";

  const where = isAdmin ? { targetRole: "admin" } : { userId: user.id };

  const readed = await prisma.notification.findFirst({
    where: {
      id,
      ...where,
    },
  });

  if (!readed) {
    throw new Error("Notification not found");
  }

  return await prisma.notification.update({
    where: { id },
    data: { isRead: true },
  });
};

export const readAllNotificationService = async (user) => {
  if (!user?.id) throw new Error("Unauthorized");

  const isAdmin = user.role === "admin" || user.role === "staff";

  const where = isAdmin ? { targetRole: "admin" } : { userId: user.id };

  const result = await prisma.notification.updateMany({
    where: {
      ...where,
      isRead: false,
    },
    data: { isRead: true },
  });

  return { updateCount: result.count };
};
