import { getActivityLogsService } from "../services/activityLog.services.js";

export const getActivityLogs = async (req, res) => {
  try {
    const { page, limit, entity, action, actorId, search } = req.query;

    const result = await getActivityLogsService({
      page,
      limit,
      entity,
      action,
      actorId,
      search,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch activity logs",
    });
  }
};
