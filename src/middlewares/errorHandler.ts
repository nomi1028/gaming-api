import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  statusCode: number;
  status: string;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: err.status,
      error: err.message
    });
  }

  // Prisma error handling
  if (err.name === 'PrismaClientKnownRequestError') {
    // Handle unique constraint violations
    if ((err as any).code === 'P2002') {
      return res.status(400).json({
        status: 'fail',
        error: 'A record with this value already exists'
      });
    }

    // Handle foreign key constraint violations
    if ((err as any).code === 'P2003') {
      return res.status(400).json({
        status: 'fail',
        error: 'Related record not found'
      });
    }

    // Handle record not found
    if ((err as any).code === 'P2025') {
      return res.status(404).json({
        status: 'fail',
        error: 'Record not found'
      });
    }
  }

  // JWT error handling
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      status: 'fail',
      error: 'Invalid token'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      status: 'fail',
      error: 'Token expired'
    });
  }

  // Default error
  console.error('Error:', err);
  res.status(500).json({
    status: 'error',
    error: 'Internal server error'
  });
}; 