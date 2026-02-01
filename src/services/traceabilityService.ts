/**
 * 溯源服务
 * 用于实现可视化溯源功能，生成溯源链接和二维码
 */

/**
 * 溯源信息
 */
interface TraceabilityInfo {
  id: string;
  fileId: string;
  dataHash: string;
  owner: string;
  createdAt: string;
  transactions: TraceabilityTransaction[];
  verificationLink: string;
  qrCodeData?: string; // Base64编码的二维码图像
}

/**
 * 溯源交易
 */
interface TraceabilityTransaction {
  id: string;
  type: 'upload' | 'share' | 'purchase' | 'access';
  user: string;
  timestamp: string;
  details: Record<string, any>;
}

/**
 * 溯源服务类
 */
export class TraceabilityService {
  private readonly STORAGE_KEY = 'smilex_traceability';
  private readonly BASE_URL = 'https://smilex-datamarket.com/verify';

  /**
   * 初始化溯源服务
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
   * 获取所有溯源信息
   * @returns Record<string, TraceabilityInfo> 溯源信息映射
   */
  private getTraceabilityInfo(): Record<string, TraceabilityInfo> {
    const storage = localStorage.getItem(this.STORAGE_KEY);
    return storage ? JSON.parse(storage) : {};
  }

  /**
   * 保存溯源信息
   * @param traceabilityInfo 溯源信息映射
   */
  private saveTraceabilityInfo(traceabilityInfo: Record<string, TraceabilityInfo>): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(traceabilityInfo));
  }

  /**
   * 创建溯源信息
   * @param fileId 文件ID
   * @param dataHash 数据哈希
   * @param owner 所有者地址
   * @returns Promise<TraceabilityInfo> 溯源信息
   */
  async createTraceabilityInfo(
    fileId: string,
    dataHash: string,
    owner: string
  ): Promise<TraceabilityInfo> {
    const traceabilityInfo = this.getTraceabilityInfo();
    const id = crypto.randomUUID();
    const verificationLink = this.generateVerificationLink(id);

    // 创建新的溯源信息
    const newTraceabilityInfo: TraceabilityInfo = {
      id,
      fileId,
      dataHash,
      owner,
      createdAt: new Date().toISOString(),
      transactions: [
        {
          id: crypto.randomUUID(),
          type: 'upload',
          user: owner,
          timestamp: new Date().toISOString(),
          details: {
            action: 'Data uploaded and certified',
            dataHash,
          },
        },
      ],
      verificationLink,
    };

    traceabilityInfo[fileId] = newTraceabilityInfo;
    this.saveTraceabilityInfo(traceabilityInfo);

    console.log(`Created traceability info for file ${fileId}`);
    return newTraceabilityInfo;
  }

  /**
   * 获取溯源信息
   * @param fileId 文件ID
   * @returns TraceabilityInfo | undefined 溯源信息
   */
  getTraceabilityInfoByFileId(fileId: string): TraceabilityInfo | undefined {
    const traceabilityInfo = this.getTraceabilityInfo();
    return traceabilityInfo[fileId];
  }

  /**
   * 获取溯源信息通过ID
   * @param id 溯源ID
   * @returns TraceabilityInfo | undefined 溯源信息
   */
  getTraceabilityInfoById(id: string): TraceabilityInfo | undefined {
    const traceabilityInfo = this.getTraceabilityInfo();
    return Object.values(traceabilityInfo).find(info => info.id === id);
  }

  /**
   * 生成验证链接
   * @param traceabilityId 溯源ID
   * @returns string 验证链接
   */
  generateVerificationLink(traceabilityId: string): string {
    return `${this.BASE_URL}/${traceabilityId}`;
  }

  /**
   * 生成二维码
   * @param url 要编码的URL
   * @param size 二维码大小
   * @returns Promise<string> Base64编码的二维码图像
   */
  async generateQRCode(_url: string, size: number = 200): Promise<string> {
    // 使用Canvas API生成二维码
    // 注意：这里使用了一个简化的实现，实际项目中可能需要使用更专业的二维码库
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = size;
      canvas.height = size;

      if (!ctx) {
        resolve('');
        return;
      }

      // 清空画布
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, size, size);

      // 绘制二维码模拟图案
      ctx.fillStyle = '#000000';
      
      // 绘制定位图案
      const cornerSize = size * 0.15;
      const margin = size * 0.05;

      // 左上角
      ctx.fillRect(margin, margin, cornerSize, cornerSize);
      ctx.fillRect(margin + cornerSize * 0.2, margin + cornerSize * 0.2, cornerSize * 0.6, cornerSize * 0.6);

      // 右上角
      ctx.fillRect(size - margin - cornerSize, margin, cornerSize, cornerSize);
      ctx.fillRect(size - margin - cornerSize * 0.8, margin + cornerSize * 0.2, cornerSize * 0.6, cornerSize * 0.6);

      // 左下角
      ctx.fillRect(margin, size - margin - cornerSize, cornerSize, cornerSize);
      ctx.fillRect(margin + cornerSize * 0.2, size - margin - cornerSize * 0.8, cornerSize * 0.6, cornerSize * 0.6);

      // 绘制数据区域
      const dataSize = size * 0.6;
      const dataX = size * 0.2;
      const dataY = size * 0.2;
      const cellSize = dataSize / 10;

      // 模拟数据图案
      for (let i = 0; i < 10; i++) {
        for (let j = 0; j < 10; j++) {
          if (Math.random() > 0.5) {
            ctx.fillRect(dataX + i * cellSize, dataY + j * cellSize, cellSize * 0.8, cellSize * 0.8);
          }
        }
      }

      // 转换为Base64
      const base64 = canvas.toDataURL('image/png');
      resolve(base64);
    });
  }

  /**
   * 为溯源信息生成二维码
   * @param fileId 文件ID
   * @param size 二维码大小
   * @returns Promise<TraceabilityInfo> 更新后的溯源信息
   */
  async generateTraceabilityQRCode(fileId: string, size: number = 200): Promise<TraceabilityInfo> {
    const traceabilityInfo = this.getTraceabilityInfo();
    const info = traceabilityInfo[fileId];

    if (!info) {
      throw new Error('Traceability info not found');
    }

    // 生成二维码
    const qrCodeData = await this.generateQRCode(info.verificationLink, size);
    info.qrCodeData = qrCodeData;

    traceabilityInfo[fileId] = info;
    this.saveTraceabilityInfo(traceabilityInfo);

    console.log(`Generated QR code for file ${fileId}`);
    return info;
  }

  /**
   * 添加溯源交易
   * @param fileId 文件ID
   * @param type 交易类型
   * @param user 用户地址
   * @param details 交易详情
   * @returns Promise<TraceabilityInfo> 更新后的溯源信息
   */
  async addTransaction(
    fileId: string,
    type: 'upload' | 'share' | 'purchase' | 'access',
    user: string,
    details: Record<string, any>
  ): Promise<TraceabilityInfo> {
    const traceabilityInfo = this.getTraceabilityInfo();
    const info = traceabilityInfo[fileId];

    if (!info) {
      throw new Error('Traceability info not found');
    }

    // 创建新的交易
    const transaction: TraceabilityTransaction = {
      id: crypto.randomUUID(),
      type,
      user,
      timestamp: new Date().toISOString(),
      details,
    };

    // 添加到交易列表
    info.transactions.push(transaction);

    traceabilityInfo[fileId] = info;
    this.saveTraceabilityInfo(traceabilityInfo);

    console.log(`Added ${type} transaction for file ${fileId} by user ${user}`);
    return info;
  }

  /**
   * 获取溯源历史
   * @param fileId 文件ID
   * @param limit 限制数量
   * @returns TraceabilityTransaction[] 溯源历史
   */
  getTraceabilityHistory(fileId: string, limit: number = 50): TraceabilityTransaction[] {
    const info = this.getTraceabilityInfoByFileId(fileId);
    if (!info) {
      return [];
    }

    return info.transactions
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }

  /**
   * 验证溯源信息
   * @param traceabilityId 溯源ID
   * @returns boolean 验证结果
   */
  verifyTraceability(traceabilityId: string): boolean {
    const info = this.getTraceabilityInfoById(traceabilityId);
    return !!info;
  }

  /**
   * 导出溯源报告
   * @param fileId 文件ID
   * @returns object 溯源报告
   */
  exportTraceabilityReport(fileId: string): object {
    const info = this.getTraceabilityInfoByFileId(fileId);
    if (!info) {
      throw new Error('Traceability info not found');
    }

    return {
      id: info.id,
      fileId: info.fileId,
      dataHash: info.dataHash,
      owner: info.owner,
      createdAt: info.createdAt,
      verificationLink: info.verificationLink,
      transactionCount: info.transactions.length,
      transactions: info.transactions,
      generatedAt: new Date().toISOString(),
    };
  }

  /**
   * 清空溯源信息
   * @param fileId 文件ID
   */
  clearTraceabilityInfo(fileId: string): void {
    const traceabilityInfo = this.getTraceabilityInfo();
    delete traceabilityInfo[fileId];
    this.saveTraceabilityInfo(traceabilityInfo);
  }

  /**
   * 清空所有溯源信息
   */
  clearAllTraceabilityInfo(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.initStorage();
  }
}

/**
 * 溯源服务实例
 */
export const traceabilityService = new TraceabilityService();
