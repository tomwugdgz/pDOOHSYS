import { Response } from 'express';
import { ERROR_CODES } from '../config/constants';

export interface ApiResponse<T = unknown> {
  code: number;
  data: T | null;
  message: string;
  requestId: string;
  timestamp: string;
}

export function ok<T>(res: Response, data: T, message = 'ok'): Response {
  const body: ApiResponse<T> = {
    code: ERROR_CODES.OK,
    data,
    message,
    requestId: res.req.requestId ?? '',
    timestamp: new Date().toISOString(),
  };
  return res.status(200).json(body);
}

export function fail(res: Response, code: number, message: string, status = 200): Response {
  const body: ApiResponse<null> = {
    code,
    data: null,
    message,
    requestId: res.req.requestId ?? '',
    timestamp: new Date().toISOString(),
  };
  return res.status(status).json(body);
}
