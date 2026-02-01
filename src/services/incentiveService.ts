/**
 * 激励服务
 * 用于实现基于使用量的代币/积分分配机制
 */

/**
 * 用户激励信息
 */
interface UserIncentive {
  userId: string;
  balance: number;
  earned: number;
  spent: number;
  transactions: IncentiveTransaction[];
  lastUpdated: string;
}

/**
 * 激励交易
 */
interface IncentiveTransaction {
  id: string;
  type: 'earn' | 'spend';
  amount: number;
  reason: string;
  timestamp: string;
  relatedFileId?: string;
}

/**
 * 激励服务类
 */
export class IncentiveService {
  private readonly STORAGE_KEY = 'smilex_incentives';
  private readonly DEFAULT_BALANCE = 100; // 新用户默认积分

  /**
   * 初始化激励服务
   */
  constructor() {
    this.initStorage();
  }

  /**
   * 初始化存储
   */
  private initStorage(): void {
    if (!localStorage.getItem(this.STORAGE_KEY)) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify({}));
    }
  }

  /**
   * 获取所有用户激励信息
   * @returns Record<string, UserIncentive> 用户激励信息映射
   */
  private getIncentives(): Record<string, UserIncentive> {
    const storage = localStorage.getItem(this.STORAGE_KEY);
    return storage ? JSON.parse(storage) : {};
  }

  /**
   * 保存用户激励信息
   * @param incentives 用户激励信息映射
   */
  private saveIncentives(incentives: Record<string, UserIncentive>): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(incentives));
  }

  /**
   * 获取用户激励信息
   * @param userId 用户ID
   * @returns UserIncentive 用户激励信息
   */
  getUserIncentive(userId: string): UserIncentive {
    const incentives = this.getIncentives();
    if (!incentives[userId]) {
      // 创建新用户激励信息
      incentives[userId] = {
        userId,
        balance: this.DEFAULT_BALANCE,
        earned: 0,
        spent: 0,
        transactions: [],
        lastUpdated: new Date().toISOString(),
      };
      this.saveIncentives(incentives);
    }
    return incentives[userId];
  }

  /**
   * 为用户增加积分
   * @param userId 用户ID
   * @param amount 增加的积分数量
   * @param reason 增加原因
   * @param relatedFileId 相关文件ID
   * @returns Promise<UserIncentive> 更新后的用户激励信息
   */
  async earnPoints(
    userId: string,
    amount: number,
    reason: string,
    relatedFileId?: string
  ): Promise<UserIncentive> {
    const incentives = this.getIncentives();
    const userIncentive = this.getUserIncentive(userId);

    // 创建交易记录
    const transaction: IncentiveTransaction = {
      id: crypto.randomUUID(),
      type: 'earn',
      amount,
      reason,
      timestamp: new Date().toISOString(),
      relatedFileId,
    };

    // 更新用户激励信息
    userIncentive.balance += amount;
    userIncentive.earned += amount;
    userIncentive.transactions.push(transaction);
    userIncentive.lastUpdated = new Date().toISOString();

    incentives[userId] = userIncentive;
    this.saveIncentives(incentives);

    console.log(`User ${userId} earned ${amount} points: ${reason}`);
    return userIncentive;
  }

  /**
   * 从用户扣除积分
   * @param userId 用户ID
   * @param amount 扣除的积分数量
   * @param reason 扣除原因
   * @param relatedFileId 相关文件ID
   * @returns Promise<UserIncentive> 更新后的用户激励信息
   * @throws Error 积分不足时抛出错误
   */
  async spendPoints(
    userId: string,
    amount: number,
    reason: string,
    relatedFileId?: string
  ): Promise<UserIncentive> {
    const incentives = this.getIncentives();
    const userIncentive = this.getUserIncentive(userId);

    // 检查积分是否足够
    if (userIncentive.balance < amount) {
      throw new Error('Insufficient points balance');
    }

    // 创建交易记录
    const transaction: IncentiveTransaction = {
      id: crypto.randomUUID(),
      type: 'spend',
      amount,
      reason,
      timestamp: new Date().toISOString(),
      relatedFileId,
    };

    // 更新用户激励信息
    userIncentive.balance -= amount;
    userIncentive.spent += amount;
    userIncentive.transactions.push(transaction);
    userIncentive.lastUpdated = new Date().toISOString();

    incentives[userId] = userIncentive;
    this.saveIncentives(incentives);

    console.log(`User ${userId} spent ${amount} points: ${reason}`);
    return userIncentive;
  }

  /**
   * 记录数据使用并分配激励
   * @param userId 用户ID
   * @param fileId 文件ID
   * @param usageType 使用类型
   * @param usageAmount 使用量
   * @returns Promise<UserIncentive> 更新后的用户激励信息
   */
  async recordUsage(
    userId: string,
    fileId: string,
    usageType: 'download' | 'view' | 'process',
    usageAmount: number = 1
  ): Promise<UserIncentive> {
    // 根据使用类型和使用量计算激励积分
    let incentiveAmount = 0;
    let reason = '';

    switch (usageType) {
      case 'download':
        incentiveAmount = usageAmount * 10;
        reason = `Downloaded data file`;
        break;
      case 'view':
        incentiveAmount = usageAmount * 1;
        reason = `Viewed data file`;
        break;
      case 'process':
        incentiveAmount = usageAmount * 5;
        reason = `Processed data file`;
        break;
      default:
        incentiveAmount = usageAmount * 2;
        reason = `Used data file`;
    }

    // 为用户增加积分
    return this.earnPoints(userId, incentiveAmount, reason, fileId);
  }

  /**
   * 获取用户交易历史
   * @param userId 用户ID
   * @param limit 限制数量
   * @returns IncentiveTransaction[] 交易历史
   */
  getUserTransactions(userId: string, limit: number = 50): IncentiveTransaction[] {
    const userIncentive = this.getUserIncentive(userId);
    return userIncentive.transactions
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }

  /**
   * 检查用户是否有足够的积分
   * @param userId 用户ID
   * @param amount 需要的积分数量
   * @returns boolean 是否有足够的积分
   */
  hasSufficientBalance(userId: string, amount: number): boolean {
    const userIncentive = this.getUserIncentive(userId);
    return userIncentive.balance >= amount;
  }

  /**
   * 转账积分给其他用户
   * @param fromUserId 发送用户ID
   * @param toUserId 接收用户ID
   * @param amount 转账数量
   * @param reason 转账原因
   * @returns Promise<{ from: UserIncentive, to: UserIncentive }> 转账后的用户激励信息
   * @throws Error 积分不足时抛出错误
   */
  async transferPoints(
    fromUserId: string,
    toUserId: string,
    amount: number,
    reason: string
  ): Promise<{ from: UserIncentive; to: UserIncentive }> {
    // 检查发送方积分是否足够
    if (!this.hasSufficientBalance(fromUserId, amount)) {
      throw new Error('Insufficient points balance');
    }

    // 从发送方扣除积分
    const fromUser = await this.spendPoints(
      fromUserId,
      amount,
      `Transferred to ${toUserId}: ${reason}`
    );

    // 给接收方增加积分
    const toUser = await this.earnPoints(
      toUserId,
      amount,
      `Received from ${fromUserId}: ${reason}`
    );

    return { from: fromUser, to: toUser };
  }

  /**
   * 清空用户激励信息
   * @param userId 用户ID
   */
  clearUserIncentive(userId: string): void {
    const incentives = this.getIncentives();
    delete incentives[userId];
    this.saveIncentives(incentives);
  }

  /**
   * 清空所有激励信息
   */
  clearAllIncentives(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.initStorage();
  }
}

/**
 * 激励服务实例
 */
export const incentiveService = new IncentiveService();
