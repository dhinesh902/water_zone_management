import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as videoTestimonialsService from '../services/videoTestimonials.service.js';

const resolveTestimonialId = (req) => {
  const testimonialId = req.params?.id || req.body?.testimonialId;
  if (!testimonialId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'testimonialId is required');
  }
  return testimonialId;
};

export const AddTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await videoTestimonialsService.addTestimonial(req.body);
  return res
    .status(HTTP_STATUS.CREATED)
    .json(
      new ApiResponse(HTTP_STATUS.CREATED, testimonial, 'Video testimonial added successfully')
    );
});

export const EditTestimonial = asyncHandler(async (req, res) => {
  const testimonialId = resolveTestimonialId(req);
  const { testimonialId: _ignored, ...payload } = req.body;
  const testimonial = await videoTestimonialsService.editTestimonial(testimonialId, payload);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, testimonial, 'Video testimonial updated successfully'));
});

export const DeleteTestimonial = asyncHandler(async (req, res) => {
  const testimonialId = resolveTestimonialId(req);
  await videoTestimonialsService.deleteTestimonial(testimonialId);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Video testimonial deleted successfully'));
});

export const GetAllTestimonials = asyncHandler(async (req, res) => {
  const testimonials = await videoTestimonialsService.getAllTestimonials(req.body);
  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(HTTP_STATUS.OK, testimonials, 'Video testimonials fetched successfully')
    );
});

export const GetAllWebsiteTestimonials = asyncHandler(async (req, res) => {
  const testimonials = await videoTestimonialsService.getAllWebsiteTestimonials();
  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(
        HTTP_STATUS.OK,
        testimonials,
        'Website video testimonials fetched successfully'
      )
    );
});
