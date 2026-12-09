import { getCmsService, patchCmsService } from "../services/cms.service.js";

export const getCms = async (req, res) => {
  try {
    const { groupKey } = req.query;
    const data = await getCmsService(groupKey);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch cms",
    });
  }
};

export const patchCms = async (req, res) => {
  try {
    const { key } = req.params;
    const data = await patchCmsService(key, req.body, req.user?.id);

    return res.status(200).json({
      success: true,
      message: "Updated CMS successfully",
      data,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to update cms",
    });
  }
};
