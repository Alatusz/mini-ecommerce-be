import {
  getNotificationService,
  readAllNotificationService,
  readNotificationByIdService,
} from "../services/notification.services.js";

export const getNotification = async (req, res) => {
  try {
    const user = req.user;

    const { limit } = req.query;

    const result = await getNotificationService(user, { limit });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch notification",
    });
  }
};

export const readNotification = async (req, res) => {
  try {
    const { id } = req.params;

    const user = req.user;

    const result = await readNotificationByIdService(id, user);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch notification",
    });
  }
};

export const readAllNotification = async (req, res) => {
  try {
    const user = req.user;

    const result = await readAllNotificationService(user);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch notification",
    });
  }
};
