import axios, { AxiosInstance, AxiosError } from 'axios';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import { ERROR_CODES } from '../config/constants';
import { AppError } from '../middleware/error';

export interface AgentCallResult<T = unknown> {
  ok: boolean;
  data: T | null;
  latencyMs: number;
  message: string;
  errorCode?: number;
}

export interface HealthSnapshot {
  online: boolean;
  latencyMs: number;
  message: string;
  status: 'up' | 'down' | 'degraded';
  checkedAt: string;
}

export abstract class BaseAgent {
  abstract readonly id: string;
  abstract readonly displayName: string;
  protected readonly axios: AxiosInstance;
  protected readonly baseUrl: string;
  protected readonly timeoutMs: number;

  constructor(baseUrl: string, agentId: string) {
    this.baseUrl = baseUrl;
    this.axios = axios.create({
      baseURL: baseUrl,
      timeout: env.AGENT_TIMEOUT_MS,
      headers: { 'Content-Type': 'application/json', 'User-Agent': 'AIpDOOH-BFF/0.1' },
    });
    this.timeoutMs = env.AGENT_TIMEOUT_MS;
    logger.info({ agentId, baseUrl }, 'agent.initialized');
  }

  /**
   * 子类必须实现的 health endpoint
   */
  protected abstract healthEndpoint(): string;
  protected abstract healthMethod(): 'GET' | 'POST';

  /**
   * 健康检查
   */
  async health(): Promise<HealthSnapshot> {
    const start = Date.now();
    const checkedAt = new Date().toISOString();
    try {
      const resp =
        this.healthMethod() === 'GET'
          ? await this.axios.get(this.healthEndpoint(), { timeout: this.timeoutMs })
          : await this.axios.post(this.healthEndpoint(), {}, { timeout: this.timeoutMs });
      const latencyMs = Date.now() - start;
      return {
        online: resp.status >= 200 && resp.status < 300,
        latencyMs,
        message: typeof resp.data === 'object' ? JSON.stringify(resp.data).slice(0, 200) : String(resp.data).slice(0, 200),
        status: 'up',
        checkedAt,
      };
    } catch (err) {
      const latencyMs = Date.now() - start;
      const axErr = err as AxiosError;
      const code = axErr.code === 'ECONNABORTED' ? ERROR_CODES.AGENT_TIMEOUT : ERROR_CODES.AGENT_NETWORK;
      return {
        online: false,
        latencyMs,
        message: axErr.message,
        status: 'down',
        checkedAt,
      };
    }
  }

  /**
   * 通用 GET 调用
   */
  protected async get<T = unknown>(path: string, params?: Record<string, unknown>): Promise<T> {
    try {
      const resp = await this.axios.get<T>(path, { params });
      return resp.data;
    } catch (err) {
      this.handleError(err as AxiosError, path);
    }
  }

  /**
   * 通用 POST 调用
   */
  protected async post<T = unknown>(path: string, body?: unknown): Promise<T> {
    try {
      const resp = await this.axios.post<T>(path, body);
      return resp.data;
    } catch (err) {
      this.handleError(err as AxiosError, path);
    }
  }

  /**
   * 重启占位（MVP：返回已发送指令）
   */
  async restart(): Promise<{ ok: boolean; message: string }> {
    logger.info({ agentId: this.id }, 'agent.restart.requested');
    return { ok: true, message: `重启指令已发送（占位 - 需部署侧实现 SSH/systemctl 调用）` };
  }

  private handleError(err: AxiosError, path: string): never {
    if (err.code === 'ECONNABORTED') {
      throw new AppError(ERROR_CODES.AGENT_TIMEOUT, `Agent 调用超时：${path}`, 504);
    }
    if (err.response) {
      throw new AppError(
        ERROR_CODES.AGENT_BAD_RESPONSE,
        `Agent 返回错误 ${err.response.status}：${String(err.response.data).slice(0, 200)}`,
        502,
      );
    }
    throw new AppError(ERROR_CODES.AGENT_NETWORK, `Agent 网络错误：${err.message}`, 502);
  }
}
