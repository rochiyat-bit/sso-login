export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  google_id: string;
  created_at: Date;
  updated_at: Date;
  last_login: Date;
}

export interface Repository {
  id: string;
  user_id: string;
  name: string;
  url: string;
  description?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Session {
  id: string;
  user_id: string;
  token: string;
  expires_at: Date;
  created_at: Date;
}

export interface AuthRequest extends Express.Request {
  user?: User;
  session: any;
}

declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
      name: string;
      avatar?: string;
      google_id: string;
    }
  }
}
