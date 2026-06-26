import { api, unwrap } from './client'

export const authApi = {
  login: (username: string, password: string) =>
    unwrap<{ token: string; refreshToken: string; user: any; expiresIn: string }>(
      api.post('/auth/login', { username, password }),
    ),
  me: () => unwrap<any>(api.get('/auth/me')),
}
