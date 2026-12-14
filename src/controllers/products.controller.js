import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as productsService from '../services/products.service.js';

const requireAdmin = (req) => {
  if (req.user?.userType !== 'admin') {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Access denied: admin only');
  }
  return req.user;
};

const resolveProductId = (req) => {
  const productId = req.params?.id || req.body?.productId;
  if (!productId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'productId is required');
  }
  return productId;
};

export const AddProduct = asyncHandler(async (req, res) => {
  requireAdmin(req);
  const product = await productsService.addProduct(req.body);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, null, 'Product added successfully'));
});

export const EditProduct = asyncHandler(async (req, res) => {
  requireAdmin(req);
  const productId = resolveProductId(req);
  const { productId: _ignored, ...payload } = req.body;
  const product = await productsService.editProduct(productId, payload);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Product updated successfully'));
});

export const DeleteProduct = asyncHandler(async (req, res) => {
  requireAdmin(req);
  const productId = resolveProductId(req);
  await productsService.deleteProduct(productId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Product deleted successfully'));
});

export const ProductDetails = asyncHandler(async (req, res) => {
  const productId = resolveProductId(req);
  const product = await productsService.getProductDetails(productId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, product, 'Product details fetched successfully'));
});

export const GetAllProducts = asyncHandler(async (req, res) => {
  const products = await productsService.getAllProducts(req.body);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, products, 'Products fetched successfully'));
});

export const UploadProductThumbnailImage = asyncHandler(async (req, res) => {
  requireAdmin(req);
  return res.status(HTTP_STATUS.OK).json(
    new ApiResponse(
      HTTP_STATUS.OK,
      {
        thumbnailImage: req.file.url,
      },
      'Product thumbnail image uploaded successfully'
    )
  );
});

export const UploadProductImages = asyncHandler(async (req, res) => {
  requireAdmin(req);
  return res.status(HTTP_STATUS.OK).json(
    new ApiResponse(
      HTTP_STATUS.OK,
      {
        productImages: req.files.map((file) => file.url),
      },
      'Product images uploaded successfully'
    )
  );
});
