/**
 * 加密服务
 * 用于模拟Seal SDK的功能，实现内容加密和访问控制
 * 使用浏览器的Web Crypto API来实现加密功能
 */

/**
 * 加密文件信息
 */
interface EncryptedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  encryptedData: string; // Base64编码的加密数据
  iv: string; // 初始化向量
  authTag: string; // 认证标签
  metadata: Record<string, any>;
  accessControl: {
    owner: string;
    authorizedUsers: string[];
    isPublic: boolean;
  };
  createdAt: string;
  transactionId?: string; // 交易ID
  shareLinks?: ShareLink[]; // 分享链接
}

/**
 * 交易信息
 */
interface Transaction {
  id: string;
  fileId: string;
  buyer: string;
  seller: string;
  price: number;
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: string;
  completedAt?: string;
}

/**
 * 分享链接信息
 */
interface ShareLink {
  id: string;
  fileId: string;
  token: string; // 分享令牌
  expiresAt: string; // 过期时间
  createdAt: string;
  accessedBy: string[]; // 访问者列表
  permissions: {
    canView: boolean;
    canDownload: boolean;
    canShare: boolean;
  };
}

/**
 * 加密服务类
 */
export class EncryptionService {
  private readonly STORAGE_KEY = 'smilex_encrypted_files';
  private readonly KEY_STORAGE_KEY = 'smilex_encryption_keys';
  private readonly TRANSACTION_STORAGE_KEY = 'smilex_transactions';
  private readonly SHARE_LINK_STORAGE_KEY = 'smilex_share_links';

  /**
   * 初始化加密服务
   */
  constructor() {
    this.initStorage();
  }

  /**
   * 初始化存储
   */
  private initStorage(): void {
    if (!localStorage.getItem(this.STORAGE_KEY)) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify([]));
    }
    if (!localStorage.getItem(this.KEY_STORAGE_KEY)) {
      localStorage.setItem(this.KEY_STORAGE_KEY, JSON.stringify({}));
    }
    if (!localStorage.getItem(this.TRANSACTION_STORAGE_KEY)) {
      localStorage.setItem(this.TRANSACTION_STORAGE_KEY, JSON.stringify([]));
    }
    if (!localStorage.getItem(this.SHARE_LINK_STORAGE_KEY)) {
      localStorage.setItem(this.SHARE_LINK_STORAGE_KEY, JSON.stringify([]));
    }
  }

  /**
   * 获取所有加密文件
   * @returns EncryptedFile[] 加密文件列表
   */
  private getEncryptedFiles(): EncryptedFile[] {
    const storage = localStorage.getItem(this.STORAGE_KEY);
    return storage ? JSON.parse(storage) : [];
  }

  /**
   * 保存加密文件
   * @param files 加密文件列表
   */
  private saveEncryptedFiles(files: EncryptedFile[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(files));
  }

  /**
   * 获取加密密钥
   * @returns Record<string, string> 密钥映射
   */
  private getEncryptionKeys(): Record<string, string> {
    const storage = localStorage.getItem(this.KEY_STORAGE_KEY);
    return storage ? JSON.parse(storage) : {};
  }

  /**
   * 保存加密密钥
   * @param keys 密钥映射
   */
  private saveEncryptionKeys(keys: Record<string, string>): void {
    localStorage.setItem(this.KEY_STORAGE_KEY, JSON.stringify(keys));
  }

  /**
   * 获取所有交易
   * @returns Transaction[] 交易列表
   */
  private getTransactions(): Transaction[] {
    const storage = localStorage.getItem(this.TRANSACTION_STORAGE_KEY);
    return storage ? JSON.parse(storage) : [];
  }

  /**
   * 保存交易
   * @param transactions 交易列表
   */
  private saveTransactions(transactions: Transaction[]): void {
    localStorage.setItem(this.TRANSACTION_STORAGE_KEY, JSON.stringify(transactions));
  }

  /**
   * 获取所有分享链接
   * @returns ShareLink[] 分享链接列表
   */
  private getShareLinks(): ShareLink[] {
    const storage = localStorage.getItem(this.SHARE_LINK_STORAGE_KEY);
    return storage ? JSON.parse(storage) : [];
  }

  /**
   * 保存分享链接
   * @param shareLinks 分享链接列表
   */
  private saveShareLinks(shareLinks: ShareLink[]): void {
    localStorage.setItem(this.SHARE_LINK_STORAGE_KEY, JSON.stringify(shareLinks));
  }

  /**
   * 生成加密密钥
   * @returns Promise<CryptoKey> 加密密钥
   */
  private async generateKey(): Promise<CryptoKey> {
    return await crypto.subtle.generateKey(
      {
        name: 'AES-GCM',
        length: 256,
      },
      true,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * 导出密钥为Base64
   * @param key 加密密钥
   * @returns Promise<string> Base64编码的密钥
   */
  private async exportKey(key: CryptoKey): Promise<string> {
    const exported = await crypto.subtle.exportKey('raw', key);
    return btoa(String.fromCharCode(...new Uint8Array(exported)));
  }

  /**
   * 导入Base64编码的密钥
   * @param keyData Base64编码的密钥
   * @returns Promise<CryptoKey> 加密密钥
   */
  private async importKey(keyData: string): Promise<CryptoKey> {
    const binaryKey = Uint8Array.from(atob(keyData), c => c.charCodeAt(0));
    return await crypto.subtle.importKey(
      'raw',
      binaryKey,
      { name: 'AES-GCM' },
      true,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * 加密文件
   * @param file 要加密的文件
   * @param metadata 文件元数据
   * @param owner 所有者地址
   * @param isPublic 是否公开
   * @returns Promise<EncryptedFile> 加密后的文件信息
   */
  async encryptFile(
    file: File,
    metadata: Record<string, any>,
    owner: string = '0x1234567890abcdef',
    isPublic: boolean = false
  ): Promise<EncryptedFile> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          const key = await this.generateKey();
          const iv = crypto.getRandomValues(new Uint8Array(12));

          // 加密数据
          const encryptedData = await crypto.subtle.encrypt(
            {
              name: 'AES-GCM',
              iv: iv,
            },
            key,
            arrayBuffer
          );

          // 转换为Base64
          const encryptedDataBase64 = btoa(String.fromCharCode(...new Uint8Array(encryptedData)));
          const ivBase64 = btoa(String.fromCharCode(...iv));
          const authTagBase64 = btoa(String.fromCharCode(...new Uint8Array(encryptedData.slice(-16))));
          const keyBase64 = await this.exportKey(key);

          // 创建加密文件信息
          const encryptedFile: EncryptedFile = {
            id: crypto.randomUUID(),
            name: file.name,
            size: file.size,
            type: file.type,
            encryptedData: encryptedDataBase64,
            iv: ivBase64,
            authTag: authTagBase64,
            metadata,
            accessControl: {
              owner,
              authorizedUsers: [],
              isPublic,
            },
            createdAt: new Date().toISOString(),
            shareLinks: [],
          };

          // 保存加密文件
          const files = this.getEncryptedFiles();
          files.push(encryptedFile);
          this.saveEncryptedFiles(files);

          // 保存密钥
          const keys = this.getEncryptionKeys();
          keys[encryptedFile.id] = keyBase64;
          this.saveEncryptionKeys(keys);

          resolve(encryptedFile);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = (error) => {
        reject(error);
      };

      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * 解密文件
   * @param fileId 加密文件ID
   * @param user 用户地址
   * @returns Promise<Blob> 解密后的文件
   */
  async decryptFile(fileId: string, user: string = '0x1234567890abcdef'): Promise<Blob> {
    const files = this.getEncryptedFiles();
    const encryptedFile = files.find(file => file.id === fileId);

    if (!encryptedFile) {
      throw new Error('File not found');
    }

    // 检查访问权限
    const hasAccess = this.checkAccess(encryptedFile, user);
    if (!hasAccess) {
      throw new Error('Access denied');
    }

    // 获取密钥
    const keys = this.getEncryptionKeys();
    const keyBase64 = keys[fileId];
    if (!keyBase64) {
      throw new Error('Encryption key not found');
    }

    // 导入密钥
    const key = await this.importKey(keyBase64);

    // 转换数据
    const encryptedData = Uint8Array.from(atob(encryptedFile.encryptedData), c => c.charCodeAt(0));
    const iv = Uint8Array.from(atob(encryptedFile.iv), c => c.charCodeAt(0));

    // 解密数据
    const decryptedData = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv,
      },
      key,
      encryptedData
    );

    // 创建Blob对象
    return new Blob([decryptedData], { type: encryptedFile.type });
  }

  /**
   * 检查访问权限
   * @param encryptedFile 加密文件
   * @param user 用户地址
   * @returns boolean 是否有权限
   */
  private checkAccess(encryptedFile: EncryptedFile, user: string): boolean {
    if (encryptedFile.accessControl.isPublic) {
      return true;
    }
    if (encryptedFile.accessControl.owner === user) {
      return true;
    }
    return encryptedFile.accessControl.authorizedUsers.includes(user);
  }

  /**
   * 授权用户访问
   * @param fileId 加密文件ID
   * @param user 用户地址
   * @returns boolean 是否授权成功
   */
  authorizeUser(fileId: string, user: string): boolean {
    const files = this.getEncryptedFiles();
    const fileIndex = files.findIndex(file => file.id === fileId);

    if (fileIndex === -1) {
      return false;
    }

    if (!files[fileIndex].accessControl.authorizedUsers.includes(user)) {
      files[fileIndex].accessControl.authorizedUsers.push(user);
      this.saveEncryptedFiles(files);
    }

    return true;
  }

  /**
   * 撤销用户访问权限
   * @param fileId 加密文件ID
   * @param user 用户地址
   * @returns boolean 是否撤销成功
   */
  revokeUser(fileId: string, user: string): boolean {
    const files = this.getEncryptedFiles();
    const fileIndex = files.findIndex(file => file.id === fileId);

    if (fileIndex === -1) {
      return false;
    }

    const authorizedUsers = files[fileIndex].accessControl.authorizedUsers;
    const userIndex = authorizedUsers.indexOf(user);

    if (userIndex !== -1) {
      authorizedUsers.splice(userIndex, 1);
      this.saveEncryptedFiles(files);
    }

    return true;
  }

  /**
   * 创建交易
   * @param fileId 文件ID
   * @param buyer 购买者地址
   * @param seller 销售者地址
   * @param price 价格
   * @returns Promise<Transaction> 交易信息
   */
  async createTransaction(
    fileId: string,
    buyer: string,
    seller: string,
    price: number
  ): Promise<Transaction> {
    const transaction: Transaction = {
      id: crypto.randomUUID(),
      fileId,
      buyer,
      seller,
      price,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    // 保存交易
    const transactions = this.getTransactions();
    transactions.push(transaction);
    this.saveTransactions(transactions);

    return transaction;
  }

  /**
   * 完成交易
   * @param transactionId 交易ID
   * @returns Promise<Transaction> 完成的交易信息
   */
  async completeTransaction(transactionId: string): Promise<Transaction> {
    const transactions = this.getTransactions();
    const transactionIndex = transactions.findIndex(tx => tx.id === transactionId);

    if (transactionIndex === -1) {
      throw new Error('Transaction not found');
    }

    // 更新交易状态
    transactions[transactionIndex].status = 'completed';
    transactions[transactionIndex].completedAt = new Date().toISOString();
    this.saveTransactions(transactions);

    // 授权购买者访问文件
    const transaction = transactions[transactionIndex];
    this.authorizeUser(transaction.fileId, transaction.buyer);

    return transaction;
  }

  /**
   * 取消交易
   * @param transactionId 交易ID
   * @returns Promise<Transaction> 取消的交易信息
   */
  async cancelTransaction(transactionId: string): Promise<Transaction> {
    const transactions = this.getTransactions();
    const transactionIndex = transactions.findIndex(tx => tx.id === transactionId);

    if (transactionIndex === -1) {
      throw new Error('Transaction not found');
    }

    // 更新交易状态
    transactions[transactionIndex].status = 'cancelled';
    this.saveTransactions(transactions);

    return transactions[transactionIndex];
  }

  /**
   * 生成分享链接
   * @param fileId 文件ID
   * @param expiresIn 过期时间（分钟）
   * @param permissions 权限设置
   * @returns Promise<{ shareLink: string; token: string }> 分享链接和令牌
   */
  async generateShareLink(
    fileId: string,
    expiresIn: number = 60,
    permissions: {
      canView: boolean;
      canDownload: boolean;
      canShare: boolean;
    } = {
      canView: true,
      canDownload: true,
      canShare: false,
    }
  ): Promise<{ shareLink: string; token: string }> {
    const files = this.getEncryptedFiles();
    const fileIndex = files.findIndex(file => file.id === fileId);

    if (fileIndex === -1) {
      throw new Error('File not found');
    }

    // 生成分享令牌
    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + expiresIn * 60 * 1000).toISOString();

    // 创建分享链接信息
    const shareLink: ShareLink = {
      id: crypto.randomUUID(),
      fileId,
      token,
      expiresAt,
      createdAt: new Date().toISOString(),
      accessedBy: [],
      permissions,
    };

    // 保存分享链接
    const shareLinks = this.getShareLinks();
    shareLinks.push(shareLink);
    this.saveShareLinks(shareLinks);

    // 更新文件的分享链接列表
    if (!files[fileIndex].shareLinks) {
      files[fileIndex].shareLinks = [];
    }
    files[fileIndex].shareLinks.push(shareLink);
    this.saveEncryptedFiles(files);

    // 生成分享链接URL
    const shareLinkUrl = `https://smilex-datamarket.com/share/${token}`;

    console.log(`Generated share link for file ${fileId} with token ${token}`);
    return { shareLink: shareLinkUrl, token };
  }

  /**
   * 验证分享链接
   * @param token 分享令牌
   * @returns Promise<{ fileId: string; permissions: any } | null> 文件ID和权限，验证失败返回null
   */
  async verifyShareLink(token: string): Promise<{ fileId: string; permissions: any } | null> {
    const shareLinks = this.getShareLinks();
    const shareLink = shareLinks.find(link => link.token === token);

    if (!shareLink) {
      return null;
    }

    // 检查是否过期
    if (new Date(shareLink.expiresAt) < new Date()) {
      return null;
    }

    return { fileId: shareLink.fileId, permissions: shareLink.permissions };
  }

  /**
   * 记录分享链接访问
   * @param token 分享令牌
   * @param user 用户地址
   * @returns Promise<boolean> 是否记录成功
   */
  async recordShareLinkAccess(token: string, user: string): Promise<boolean> {
    const shareLinks = this.getShareLinks();
    const shareLinkIndex = shareLinks.findIndex(link => link.token === token);

    if (shareLinkIndex === -1) {
      return false;
    }

    // 检查是否过期
    if (new Date(shareLinks[shareLinkIndex].expiresAt) < new Date()) {
      return false;
    }

    // 记录访问者
    if (!shareLinks[shareLinkIndex].accessedBy.includes(user)) {
      shareLinks[shareLinkIndex].accessedBy.push(user);
      this.saveShareLinks(shareLinks);
    }

    return true;
  }

  /**
   * 撤销分享链接
   * @param token 分享令牌
   * @returns Promise<boolean> 是否撤销成功
   */
  async revokeShareLink(token: string): Promise<boolean> {
    const shareLinks = this.getShareLinks();
    const newShareLinks = shareLinks.filter(link => link.token !== token);

    if (newShareLinks.length === shareLinks.length) {
      return false;
    }

    this.saveShareLinks(newShareLinks);

    // 从文件的分享链接列表中移除
    const files = this.getEncryptedFiles();
    const updatedFiles = files.map(file => {
      if (file.shareLinks) {
        file.shareLinks = file.shareLinks.filter(link => link.token !== token);
      }
      return file;
    });
    this.saveEncryptedFiles(updatedFiles);

    console.log(`Revoked share link with token ${token}`);
    return true;
  }

  /**
   * 获取文件的分享链接
   * @param fileId 文件ID
   * @returns ShareLink[] 分享链接列表
   */
  getFileShareLinks(fileId: string): ShareLink[] {
    const files = this.getEncryptedFiles();
    const file = files.find(f => f.id === fileId);
    return file?.shareLinks || [];
  }

  /**
   * 获取交易
   * @param transactionId 交易ID
   * @returns Transaction | undefined 交易信息
   */
  getTransaction(transactionId: string): Transaction | undefined {
    const transactions = this.getTransactions();
    return transactions.find(tx => tx.id === transactionId);
  }

  /**
   * 获取用户的交易
   * @param userId 用户地址
   * @returns Transaction[] 交易列表
   */
  getUserTransactions(userId: string): Transaction[] {
    const transactions = this.getTransactions();
    return transactions.filter(tx => tx.buyer === userId || tx.seller === userId);
  }

  /**
   * 获取加密文件信息
   * @param fileId 加密文件ID
   * @returns EncryptedFile | undefined 加密文件信息
   */
  getEncryptedFile(fileId: string): EncryptedFile | undefined {
    const files = this.getEncryptedFiles();
    return files.find(file => file.id === fileId);
  }

  /**
   * 获取所有加密文件
   * @returns EncryptedFile[] 加密文件列表
   */
  getAllEncryptedFiles(): EncryptedFile[] {
    return this.getEncryptedFiles();
  }

  /**
   * 删除加密文件
   * @param fileId 加密文件ID
   * @returns boolean 是否删除成功
   */
  deleteEncryptedFile(fileId: string): boolean {
    const files = this.getEncryptedFiles();
    const newFiles = files.filter(file => file.id !== fileId);

    if (newFiles.length !== files.length) {
      this.saveEncryptedFiles(newFiles);

      // 删除密钥
      const keys = this.getEncryptionKeys();
      delete keys[fileId];
      this.saveEncryptionKeys(keys);

      // 删除相关的分享链接
      const shareLinks = this.getShareLinks();
      const newShareLinks = shareLinks.filter(link => link.fileId !== fileId);
      if (newShareLinks.length !== shareLinks.length) {
        this.saveShareLinks(newShareLinks);
      }

      return true;
    }

    return false;
  }
}

/**
 * 加密服务实例
 */
export const encryptionService = new EncryptionService();
