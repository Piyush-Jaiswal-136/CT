import mongoose from 'mongoose';
import httpStatus from 'http-status';
import config from '../config/config.js';
import logger from '../config/logger.js';
import ApiError from '../utils/ApiError.js';
import { ApiErrorResponse } from '../types/response.types.js';

const errorConverter = (err, req, res, next) => {
  let error = err;

  if (err instanceof mongoose.Error.ValidationError) {
    const messages = Object.values(err.errors).map((error) => error.message);
    const message = messages.join(', ');
    error = new ApiError(httpStatus.BAD_REQUEST, message);
  } else if (!(error instanceof ApiError)) {
    const statusCode =
      error.statusCode || error instanceof mongoose.Error ? httpStatus.BAD_REQUEST : httpStatus.INTERNAL_SERVER_ERROR;
    const message = error.message || httpStatus[statusCode];
    error = new ApiError(statusCode, message, false, err.stack);
  }
  next(error);
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let { statusCode, message } = err;
  if (config.env === 'production' && !err.isOperational) {
    statusCode = httpStatus.INTERNAL_SERVER_ERROR;
    message = httpStatus[httpStatus.INTERNAL_SERVER_ERROR];
  }

  res.locals.errorMessage = err.message;

  // Use standardized error response format
  const response = ApiErrorResponse.create(message, statusCode);

  // Add stack trace in development
  if (config.env === 'development') {
    response.stack = err.stack;
    logger.error(err);
  }

  res.status(statusCode).json(response);
};

export { errorConverter, errorHandler };
