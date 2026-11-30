import { getCmsService, updateCmsService } from "../services/cms.service.js";

export const getCms = async (req, res) => {
  try {
    const data = await getCmsService();

    return res.status(200).json({
      success: true,
      data: data,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch cms",
    });
  }
};

export const updateCms = async (req, res) => {
  try {
    const items = Array.isArray(req.body) ? req.body : req.body?.items;
    const data = await updateCmsService(items);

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
