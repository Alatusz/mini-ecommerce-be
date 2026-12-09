import {
  createCategoryService,
  getAllCategoriesService,
  getCategoryByIdService,
  updateCategoryService,
  deleteCategoryService,
  patchCategoryStatusService,
  getCategoryOptionsService,
} from "../services/category.service.js";

/**
 * 1. POST /api/categories - สร้างหมวดหมู่
 */
export const createCategory = async (req, res) => {
  try {
    const { name, slug, image, status } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    const category = await createCategoryService(
      {
        name,
        slug,
        image,
        status,
      },
      req.user?.id,
    );

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create category",
    });
  }
};

/**
 * 2. GET /api/categories - ดึงหมวดหมู่ทั้งหมด (รองรับ Filter, Search, Pagination)
 */
export const getAllCategories = async (req, res) => {
  try {
    // รับ query parameters จาก URL
    const { status, search, page, limit } = req.query;
    const resolvedStatus = status || req.query["status[]"];

    const result = await getAllCategoriesService({
      status: resolvedStatus,
      search,
      page,
      limit,
    });

    return res.status(200).json({
      success: true,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
      data: result.categories,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch categories",
    });
  }
};

/**
 * 3. GET /api/categories/:id - ดึงหมวดหมู่ตาม ID หรือ Slug
 */
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await getCategoryByIdService(id);

    return res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    const statusCode = error.message === "Category not found" ? 404 : 400;
    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to fetch category",
    });
  }
};

/**
 * 4. PUT /api/categories/:id - แก้ไขหมวดหมู่
 */
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, image, status } = req.body;

    const updated = await updateCategoryService(
      id,
      {
        name,
        slug,
        image,
        status,
      },
      req.user?.id,
    );

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: updated,
    });
  } catch (error) {
    const statusCode = error.message === "Category not found" ? 404 : 400;
    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to update category",
    });
  }
};

/**
 * 5. DELETE /api/categories/:id - ลบหมวดหมู่
 */
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await deleteCategoryService(id, req.user?.id);

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    const statusCode = error.message === "Category not found" ? 404 : 400;
    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to delete category",
    });
  }
};

/**
 * 6. PATCH /api/categories/:id/status - Toggle หรือแก้ไขสถานะของหมวดหมู่
 */
export const patchCategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required",
      });
    }

    const updated = await patchCategoryStatusService(id, status, req.user?.id);

    return res.status(200).json({
      success: true,
      message: `Category status updated to ${status}`,
      data: updated,
    });
  } catch (error) {
    const statusCode = error.message === "Category not found" ? 404 : 400;
    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to update category status",
    });
  }
};

/**
 * 7. GET /api/categories/options - ดึงเฉพาะ id, name สำหรับใส่ Dropdown ({feature}Options)
 */
export const getCategoryOptions = async (req, res) => {
  try {
    const { limit } = req.query;
    const categories = await getCategoryOptionsService({ limit });

    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch category options",
    });
  }
};
