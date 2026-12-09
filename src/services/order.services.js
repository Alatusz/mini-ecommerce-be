import crypto from "crypto";
import prisma from "../config/prisma.js";
import { buildUtcDateRange } from "../utils/dateRange.js";
import { createNotificationService } from "./notification.services.js";
import {
  buildFieldDiff,
  createActivityLogService,
} from "./activityLog.services.js";

const VALID_PAYMENT_METHODS = ["cod", "credit_card", "promptpay"];
const VALID_ORDER_STATUSES = [
  "pending",
  "paid",
  "shipped",
  "delivered",
  "cancelled",
];

const PREPAID_TRANSITIONS = {
  pending: ["paid", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

const COD_TRANSITIONS = {
  pending: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

function getAllowedNextStatuses(currentStatus, paymentMethod) {
  const table = paymentMethod === "cod" ? COD_TRANSITIONS : PREPAID_TRANSITIONS;
  return table[currentStatus] || [];
}

function resolveSyncedPaymentStatus(
  nextStatus,
  currentPaymentStatus,
  paymentMethod,
) {
  if (nextStatus === "paid") return "completed";
  if (nextStatus === "delivered" && paymentMethod === "cod") return "completed";
  if (nextStatus === "cancelled") {
    return currentPaymentStatus === "completed" ? "refund" : "failed";
  }
  return currentPaymentStatus;
}

/**
 * 1. สร้าง Order จากตะกร้าสินค้า
 */
export const createOrderService = async (
  userId,
  { addressId, paymentMethod = "cod", shippingRateId, couponCode },
) => {
  if (!addressId) {
    throw new Error("Address ID is required");
  }

  if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
    throw new Error(
      `Invalid payment method. Must be one of: ${VALID_PAYMENT_METHODS.join(", ")}`,
    );
  }

  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });

  if (!address) {
    throw new Error("Address not found");
  }

  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    throw new Error("Cart is empty");
  }

  for (const item of cart.items) {
    if (item.product.status !== "published") {
      throw new Error(`Product "${item.product.name}" is no longer available`);
    }
    if (item.product.stock < item.quantity) {
      throw new Error(
        `Product "${item.product.name}" does not have enough stock (Available: ${item.product.stock})`,
      );
    }
  }

  // คำนวณราคารวมและเตรียมข้อมูล Order Items
  let totalAmount = 0;

  const orderItemsData = cart.items.map((item) => {
    const itemPrice = item.product.sellPrice ?? 0;

    totalAmount += itemPrice * item.quantity;

    return {
      id: `orditem-${crypto.randomUUID().slice(0, 8)}`,
      productId: item.productId,
      price: itemPrice,
      quantity: item.quantity,
    };
  });

  const stockAlerts = [];

  // ทำงานใน Transaction เพื่อความปลอดภัยของข้อมูลและป้องกัน Race Condition
  const newOrder = await prisma.$transaction(async (tx) => {
    for (const item of cart.items) {
      // ดึงข้อมูลสินค้าล่าสุดพร้อมตรวจสอบใน transaction
      const currentProduct = await tx.product.findUnique({
        where: { id: item.productId },
      });

      if (!currentProduct || currentProduct.status !== "published") {
        throw new Error(
          `Product "${item.product.name}" is no longer available`,
        );
      }

      if (currentProduct.stock < item.quantity) {
        throw new Error(
          `Product "${currentProduct.name}" does not have enough stock (Available: ${currentProduct.stock})`,
        );
      }

      // สั่งตัดสต็อกสินค้า
      const updatedProduct = await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: {
            decrement: item.quantity,
          },
        },
        select: { id: true, name: true, stock: true },
      });

      if (updatedProduct.stock <= 5) {
        stockAlerts.push(updatedProduct);
      }
    }

    let shippingSnapshot = {
      shippingRateId: null,
      shippingMethodName: "Standard Delivery",
      shippingCost: 0,
    };

    if (shippingRateId) {
      const rate = await tx.shippingRate.findUnique({
        where: { id: shippingRateId },
      });

      if (!rate || !rate.isActive) {
        throw new Error("Selected shipping method is not available");
      }

      const isFree =
        rate.freeMinSpend !== null && totalAmount >= rate.freeMinSpend;

      shippingSnapshot = {
        shippingRateId: rate.id,
        shippingMethodName: rate.name,
        shippingCost: isFree ? 0 : rate.price,
      };
    }

    let couponCodeSnapshot = {
      couponCode: null,
      discountAmount: 0,
    };

    if (couponCode && couponCode.trim()) {
      const coupon = await tx.coupon.findUnique({
        where: { code: couponCode.trim().toUpperCase() },
      });

      if (!coupon) {
        throw new Error("Coupon Not Found");
      }

      if (coupon.status !== "active") {
        throw new Error("Coupon is not active");
      }

      const now = new Date();

      if (now < coupon.startDate || now > coupon.expiredDate) {
        throw new Error("Invalid Coupon");
      }

      if (totalAmount < coupon.minSpend) {
        throw new Error(`Minimum spend of ${coupon.minSpend} is required`);
      }

      if (
        coupon.usageLimit !== null &&
        coupon.usageCount >= coupon.usageLimit
      ) {
        throw new Error("Coupon usage limit reached");
      }

      const rawDiscount =
        coupon.discountType === "percent"
          ? Math.floor((totalAmount * coupon.discountValue) / 100)
          : coupon.discountValue;

      const discountAmount = Math.min(rawDiscount, totalAmount);

      couponCodeSnapshot = {
        couponCode: coupon.code,
        discountAmount,
      };

      await tx.coupon.update({
        where: { id: coupon.id },
        data: { usageCount: { increment: 1 } },
      });
    }

    const finalTotalAmount =
      totalAmount -
      couponCodeSnapshot.discountAmount +
      shippingSnapshot.shippingCost;

    // สร้าง Order พร้อม Order Items (Nested Create)
    const orderId = `order-${crypto.randomUUID().slice(0, 8)}`;
    const createdOrder = await tx.order.create({
      data: {
        id: orderId,
        userId,
        totalAmount: finalTotalAmount,
        ...couponCodeSnapshot,
        ...shippingSnapshot,
        status: "pending",
        paymentMethod,
        paymentStatus: "pending",
        shippingAddress: address.address,
        shippingPhone: address.phone,
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                images: true,
              },
            },
          },
        },
      },
    });

    // เคลียร์สินค้าออกจากตะกร้า
    await tx.cartItem.deleteMany({
      where: { cartId: cart.id },
    });

    return createdOrder;
  });

  await createNotificationService({
    type: "new_order",
    title: "New order received",
    message: `Order #${newOrder.id} · ฿${newOrder.totalAmount}`,
    link: `/dashboard/order/edit/${newOrder.id}`,
    targetRole: "admin",
  });

  for (const prod of stockAlerts) {
    const isOut = prod.stock <= 0;
    await createNotificationService({
      type: isOut ? "out_of_stock" : "low_stock",
      title: isOut ? "Out of stock" : "Low stock alert",
      message: isOut
        ? `${prod.name} is now out of stock`
        : `${prod.name} has only ${prod.stock} left`,
      link: `/dashboard/product/edit/${prod.id}`,
      targetRole: "admin",
    });
  }

  return newOrder;
};

/**
 * 2. ดูประวัติคำสั่งซื้อของผู้ใช้ปัจจุบัน (5 รายการล่าสุด)
 */
export const getMyOrdersService = async (userId) => {
  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 5,
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              images: true,
              sellPrice: true,
            },
          },
        },
      },
    },
  });

  return orders;
};

/**
 * 3. ดูรายละเอียดคำสั่งซื้อเดี่ยวตาม ID (ตรวจสอบสิทธิ์ User / Admin)
 */
export const getOrderByIdService = async (userId, orderId, userRole) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
        },
      },
      items: {
        include: {
          product: true,
        },
      },
    },
  });

  if (!order) {
    throw new Error("Order not found");
  }

  // หากไม่ใช่ Admin หรือ Staff จะดูได้เฉพาะ Order ของตนเองเท่านั้น
  if (userRole !== "admin" && userRole !== "staff" && order.userId !== userId) {
    throw new Error("Unauthorized to access this order");
  }

  return order;
};

/**
 * 4. ลูกค้ายกเลิกคำสั่งซื้อ (คืนสต็อกสินค้าอัตโนมัติ)
 */
export const cancelOrderService = async (userId, orderId) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order) {
    throw new Error("Order not found");
  }

  if (order.userId !== userId) {
    throw new Error("Unauthorized to cancel this order");
  }

  // ยกเลิกได้เฉพาะ Order ที่ยังคงสถานะ pending เท่านั้น
  if (order.status !== "pending") {
    throw new Error(`Cannot cancel order in "${order.status}" status`);
  }

  const cancelledOrder = await prisma.$transaction(async (tx) => {
    // 1. คืนสต็อกสินค้ากลับเข้าสู่คลัง
    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: {
            increment: item.quantity,
          },
        },
      });
    }

    const nextPaymentStatus = resolveSyncedPaymentStatus(
      "cancelled",
      order.paymentStatus,
      order.paymentMethod,
    );

    // 2. อัปเดตสถานะคำสั่งซื้อเป็น cancelled
    return await tx.order.update({
      where: { id: orderId },
      data: {
        status: "cancelled",
        paymentStatus: nextPaymentStatus,
      },
      include: {
        items: true,
      },
    });
  });

  await createNotificationService({
    type: "cancelled_order",
    title: "Order cancelled",
    message: `Order #${cancelledOrder.id} was cancelled by customer`,
    link: `/dashboard/order/edit/${cancelledOrder.id}`,
    targetRole: "admin",
  });

  return cancelledOrder;
};

/**
 * 5. ADMIN: ดึงรายการคำสั่งซื้อทั้งหมดในระบบ
 */
const parseCsvList = (val) =>
  Array.isArray(val)
    ? val
    : typeof val === "string"
      ? val
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean)
      : [];

export const getAllOrdersService = async ({
  search = "",
  searchBy = "",
  page = 1,
  limit = 10,
  paymentStatus,
  paymentMethod,
  status,
  startDate,
  endDate,
  tz = "UTC",
} = {}) => {
  const where = {};

  if (startDate && endDate) {
    const { start, end } = buildUtcDateRange(startDate, endDate, tz);
    where.createdAt = { gte: start, lte: end };
  }

  const statuses = parseCsvList(status);
  if (statuses.length > 0) where.status = { in: statuses };

  const paymentStatuses = parseCsvList(paymentStatus);
  if (paymentStatuses.length > 0) where.paymentStatus = { in: paymentStatuses };

  const paymentMethods = parseCsvList(paymentMethod);
  if (paymentMethods.length > 0) where.paymentMethod = { in: paymentMethods };

  if (search && search.trim()) {
    const q = search.trim();
    const targets = parseCsvList(searchBy);
    if (targets.length === 1 && targets[0] === "id") {
      where.id = { contains: q, mode: "insensitive" };
    } else if (targets.length === 1 && targets[0] === "customer") {
      where.OR = [
        { user: { firstName: { contains: q, mode: "insensitive" } } },
        { user: { lastName: { contains: q, mode: "insensitive" } } },
        { user: { email: { contains: q, mode: "insensitive" } } },
      ];
    } else {
      where.OR = [
        { id: { contains: q, mode: "insensitive" } },
        { user: { email: { contains: q, mode: "insensitive" } } },
        { user: { firstName: { contains: q, mode: "insensitive" } } },
        { user: { lastName: { contains: q, mode: "insensitive" } } },
      ];
    }
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = parseInt(limit, 10) > 0 ? parseInt(limit, 10) : 10;
  const skip = (pageNum - 1) * limitNum;

  const total = await prisma.order.count({ where });

  const kpisByStatuses = await prisma.order.groupBy({
    by: ["status"],
    where,
    _count: { id: true },
    _sum: { totalAmount: true },
  });

  const summaryByStatus = kpisByStatuses.map((g) => ({
    status: g.status,
    count: g._count.id,
    total: Number(g._sum.totalAmount ?? 0),
  }));

  const orders = await prisma.order.findMany({
    where,
    take: limitNum,
    skip,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      totalAmount: true,
      status: true,
      paymentMethod: true,
      paymentStatus: true,
      createdAt: true,
      updatedAt: true,
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      },
      _count: { select: { items: true } },
    },
  });

  return { total, summaryByStatus, orders };
};

/**
 * 6. ADMIN: อัปเดตสถานะคำสั่งซื้อ (คำนวณ paymentStatus ให้สอดคล้องอัตโนมัติ)
 */
export const updateOrderStatusService = async (
  orderId,
  { status },
  actorId,
) => {
  if (!status) {
    throw new Error("Order status is required");
  }

  if (!VALID_ORDER_STATUSES.includes(status)) {
    throw new Error(
      `Invalid status. Must be one of: ${VALID_ORDER_STATUSES.join(", ")}`,
    );
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order) {
    throw new Error("Order not found");
  }

  if (status === order.status) {
    return order;
  }

  const allowed = getAllowedNextStatuses(order.status, order.paymentMethod);

  if (!allowed.includes(status)) {
    throw new Error(
      `Cannot change status from "${order.status}" to "${status}" for ${order.paymentMethod}`,
    );
  }

  const nextPaymentStatus = resolveSyncedPaymentStatus(
    status,
    order.paymentStatus,
    order.paymentMethod,
  );

  // หากเปลี่ยนสถานะเป็น cancelled ให้คืนสต็อกสินค้ากลับเข้าคลังด้วย
  const updatedOrder =
    status === "cancelled"
      ? await prisma.$transaction(async (tx) => {
          for (const item of order.items) {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          }

          return await tx.order.update({
            where: { id: orderId },
            data: {
              status,
              paymentStatus: nextPaymentStatus,
            },
            include: {
              items: true,
            },
          });
        })
      : await prisma.order.update({
          where: { id: orderId },
          data: {
            status,
            paymentStatus: nextPaymentStatus,
          },
          include: {
            items: true,
          },
        });

  await createNotificationService({
    type: "order_status",
    title: `Order ${status}`,
    message: `Your order #${updatedOrder.id} is now ${status}`,
    link: "/my-orders",
    userId: updatedOrder.userId,
    targetRole: "customer",
  });

  const changes = buildFieldDiff(order, updatedOrder, [
    "status",
    "paymentStatus",
  ]);
  await createActivityLogService({
    actorId,
    action: "status_change",
    entity: "order",
    entityId: updatedOrder.id,
    summary: `Changed order #${updatedOrder.id} status from ${order.status} to ${updatedOrder.status}`,
    changes,
  });

  return updatedOrder;
};

export const rateOrderItemService = async (
  userId,
  { itemId, rating, review },
) => {
  const parsedRating = Number(rating);

  const cleanReview = typeof review === "string" ? review.trim() || null : null;

  if (cleanReview && cleanReview.length > 500) {
    throw new Error("Review must not exceed 500 characters");
  }

  if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    throw new Error("Rating must be an integer between 1 and 5");
  }

  return prisma.$transaction(async (tx) => {
    const item = await tx.orderItem.findUnique({
      where: { id: itemId },
      include: { order: true, product: true },
    });

    if (!item) {
      throw new Error("Order item not found");
    }

    if (item.order.userId !== userId) {
      throw new Error("Unauthorized to rate this order");
    }

    if (item.order.status !== "delivered") {
      throw new Error("You can only rate delivered orders");
    }

    if (item.rating > 0) {
      throw new Error("You have already rated this item");
    }

    const ratedAt = new Date();

    await tx.orderItem.update({
      where: { id: itemId },
      data: {
        rating: parsedRating,
        review: cleanReview,
        ratedAt,
      },
    });

    const newCount = item.product.ratingCount + 1;

    const newAvg = Number(
      (
        (item.product.ratingAvg * item.product.ratingCount + parsedRating) /
        newCount
      ).toFixed(2),
    );

    await tx.product.update({
      where: { id: item.productId },
      data: {
        ratingCount: newCount,
        ratingAvg: newAvg,
      },
    });

    return {
      itemId,
      productId: item.productId,
      rating: parsedRating,
      ratingAvg: newAvg,
      ratingCount: newCount,
      review: cleanReview,
      ratedAt,
    };
  });
};
