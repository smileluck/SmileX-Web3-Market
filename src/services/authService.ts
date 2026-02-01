/**
 * 认证服务
 * 用于实现ZK-Login功能，允许用户使用邮箱或社交账号登录
 */

/**
 * 用户信息
 */
interface User {
  id: string;
  email?: string;
  socialId?: string;
  walletAddress: string;
  name?: string;
  avatar?: string;
  createdAt: string;
  lastLogin: string;
  isVerified: boolean;
}

/**
 * 认证状态
 */
interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

/**
 * 认证服务类
 */
export class AuthService {
  private readonly STORAGE_KEY = 'smilex_auth';
  private readonly USER_STORAGE_KEY = 'smilex_users';
  private state: AuthState;

  /**
   * 初始化认证服务
   */
  constructor() {
    this.initStorage();
    this.state = this.loadState();
  }

  /**
   * 初始化存储
   */
  private initStorage(): void {
    if (!localStorage.getItem(this.STORAGE_KEY)) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify({
        isAuthenticated: false,
        user: null,
        token: null,
        loading: false,
        error: null,
      }));
    }
    if (!localStorage.getItem(this.USER_STORAGE_KEY)) {
      localStorage.setItem(this.USER_STORAGE_KEY, JSON.stringify({}));
    }
  }

  /**
   * 加载认证状态
   * @returns AuthState 认证状态
   */
  private loadState(): AuthState {
    const storage = localStorage.getItem(this.STORAGE_KEY);
    return storage ? JSON.parse(storage) : {
      isAuthenticated: false,
      user: null,
      token: null,
      loading: false,
      error: null,
    };
  }

  /**
   * 保存认证状态
   * @param state 认证状态
   */
  private saveState(state: AuthState): void {
    this.state = state;
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
  }

  /**
   * 获取所有用户
   * @returns Record<string, User> 用户映射
   */
  private getUsers(): Record<string, User> {
    const storage = localStorage.getItem(this.USER_STORAGE_KEY);
    return storage ? JSON.parse(storage) : {};
  }

  /**
   * 保存用户
   * @param users 用户映射
   */
  private saveUsers(users: Record<string, User>): void {
    localStorage.setItem(this.USER_STORAGE_KEY, JSON.stringify(users));
  }

  /**
   * 获取认证状态
   * @returns AuthState 认证状态
   */
  getState(): AuthState {
    return this.state;
  }

  /**
   * 使用邮箱登录
   * @param email 邮箱地址
   * @param password 密码
   * @returns 认证状态
   */
  async loginWithEmail(email: string, _password: string): Promise<AuthState> {
    this.saveState({
      ...this.state,
      loading: true,
      error: null,
    });

    try {
      // 模拟网络请求延迟
      await new Promise(resolve => setTimeout(resolve, 1000));

      const users = this.getUsers();
      const userKey = `email_${email}`;

      let user: User;

      if (users[userKey]) {
        // 现有用户
        user = users[userKey];
      } else {
        // 新用户，生成钱包地址
        const walletAddress = this.generateWalletAddress();
        user = {
          id: crypto.randomUUID(),
          email,
          walletAddress,
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
          isVerified: false,
        };
        users[userKey] = user;
        this.saveUsers(users);
      }

      // 更新最后登录时间
      user.lastLogin = new Date().toISOString();
      users[userKey] = user;
      this.saveUsers(users);

      // 生成认证令牌
      const token = this.generateToken();

      const newState: AuthState = {
        isAuthenticated: true,
        user,
        token,
        loading: false,
        error: null,
      };

      this.saveState(newState);
      console.log(`User ${email} logged in with wallet address ${user.walletAddress}`);
      return newState;
    } catch (error) {
      const newState: AuthState = {
        ...this.state,
        loading: false,
        error: error instanceof Error ? error.message : '登录失败',
      };
      this.saveState(newState);
      return newState;
    }
  }

  /**
   * 使用社交账号登录（模拟ZK-Login）
   * @param provider 社交平台（google, facebook, twitter）
   * @param socialId 社交账号ID
   * @param name 用户名
   * @param avatar 头像URL
   * @returns Promise<AuthState> 更新后的认证状态
   */
  async loginWithSocial(
    provider: 'google' | 'facebook' | 'twitter',
    socialId: string,
    name: string,
    avatar?: string
  ): Promise<AuthState> {
    this.saveState({
      ...this.state,
      loading: true,
      error: null,
    });

    try {
      // 模拟网络请求延迟
      await new Promise(resolve => setTimeout(resolve, 800));

      const users = this.getUsers();
      const userKey = `social_${provider}_${socialId}`;

      let user: User;

      if (users[userKey]) {
        // 现有用户
        user = users[userKey];
      } else {
        // 新用户，生成钱包地址
        const walletAddress = this.generateWalletAddress();
        user = {
          id: crypto.randomUUID(),
          socialId,
          walletAddress,
          name,
          avatar,
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
          isVerified: true, // 社交账号默认已验证
        };
        users[userKey] = user;
        this.saveUsers(users);
      }

      // 更新最后登录时间
      user.lastLogin = new Date().toISOString();
      users[userKey] = user;
      this.saveUsers(users);

      // 生成认证令牌
      const token = this.generateToken();

      const newState: AuthState = {
        isAuthenticated: true,
        user,
        token,
        loading: false,
        error: null,
      };

      this.saveState(newState);
      console.log(`User ${name} logged in with ${provider} and wallet address ${user.walletAddress}`);
      return newState;
    } catch (error) {
      const newState: AuthState = {
        ...this.state,
        loading: false,
        error: error instanceof Error ? error.message : '登录失败',
      };
      this.saveState(newState);
      return newState;
    }
  }

  /**
   * 登出
   * @returns Promise<AuthState> 更新后的认证状态
   */
  async logout(): Promise<AuthState> {
    const newState: AuthState = {
      isAuthenticated: false,
      user: null,
      token: null,
      loading: false,
      error: null,
    };

    this.saveState(newState);
    console.log('User logged out');
    return newState;
  }

  /**
   * 刷新认证状态
   * @returns Promise<AuthState> 更新后的认证状态
   */
  async refreshAuth(): Promise<AuthState> {
    if (!this.state.token) {
      return this.state;
    }

    this.saveState({
      ...this.state,
      loading: true,
    });

    try {
      // 模拟网络请求延迟
      await new Promise(resolve => setTimeout(resolve, 500));

      // 验证令牌有效性
      const isValid = this.validateToken(this.state.token);

      if (!isValid) {
        return this.logout();
      }

      const newState: AuthState = {
        ...this.state,
        loading: false,
        error: null,
      };

      this.saveState(newState);
      return newState;
    } catch (error) {
      return this.logout();
    }
  }

  /**
   * 生成钱包地址
   * @returns string 钱包地址
   */
  private generateWalletAddress(): string {
    // 生成一个模拟的Sui钱包地址
    const prefix = '0x';
    const randomHex = Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    return prefix + randomHex;
  }

  /**
   * 生成认证令牌
   * @returns string 认证令牌
   */
  private generateToken(): string {
    // 生成一个模拟的JWT令牌
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
      sub: crypto.randomUUID(),
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24 * 7), // 7天过期
    }));
    const signature = btoa(crypto.randomUUID());
    return `${header}.${payload}.${signature}`;
  }

  /**
   * 验证令牌有效性
   * @param token 认证令牌
   * @returns boolean 是否有效
   */
  private validateToken(token: string): boolean {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return false;
      }

      const payload = JSON.parse(atob(parts[1]));
      const exp = payload.exp;
      return exp && exp > Math.floor(Date.now() / 1000);
    } catch {
      return false;
    }
  }

  /**
   * 获取当前用户
   * @returns User | null 当前用户
   */
  getCurrentUser(): User | null {
    return this.state.user;
  }

  /**
   * 检查是否已认证
   * @returns boolean 是否已认证
   */
  isAuthenticated(): boolean {
    return this.state.isAuthenticated;
  }

  /**
   * 获取认证令牌
   * @returns string | null 认证令牌
   */
  getToken(): string | null {
    return this.state.token;
  }

  /**
   * 更新用户信息
   * @param updates 用户信息更新
   * @returns Promise<User> 更新后的用户信息
   */
  async updateUser(updates: Partial<User>): Promise<User> {
    if (!this.state.user) {
      throw new Error('No user logged in');
    }

    const users = this.getUsers();
    const userKey = this.state.user.email 
      ? `email_${this.state.user.email}`
      : `social_${this.state.user.socialId}`;

    const updatedUser = {
      ...this.state.user,
      ...updates,
    };

    users[userKey] = updatedUser;
    this.saveUsers(users);

    const newState: AuthState = {
      ...this.state,
      user: updatedUser,
    };

    this.saveState(newState);
    return updatedUser;
  }

  /**
   * 验证用户邮箱
   * @returns Promise<boolean> 是否验证成功
   */
  async verifyEmail(): Promise<boolean> {
    if (!this.state.user || !this.state.user.email) {
      throw new Error('No email to verify');
    }

    // 模拟邮箱验证流程
    await new Promise(resolve => setTimeout(resolve, 1000));

    return this.updateUser({ isVerified: true }).then(() => true);
  }
}

/**
 * 认证服务实例
 */
export const authService = new AuthService();
