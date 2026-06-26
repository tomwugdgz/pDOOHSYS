// Augment Express Request with custom fields
declare global {
  namespace Express {
    interface Request {
      requestId: string;
      user?: {
        id: number;
        username: string;
        role: string;
        displayName: string;
      };
    }
  }
}

export {};
