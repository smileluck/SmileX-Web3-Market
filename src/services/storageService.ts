/**
 * 存储服务
 * 用于模拟Walrus SDK的文件存储功能
 * 使用浏览器的LocalStorage来存储文件数据
 */

import { calculateFileHash } from '../utils/hashUtils';

/**
 * 文件存储项
 */
interface StorageItem {
  id: string;
  name: string;
  size: number;
  type: string;
  hash: string;
  metadata: Record<string, any>;
  data: string; // Base64编码的文件数据
  createdAt: string;
}

/**
 * 存储服务类
 */
export class StorageService {
  private readonly STORAGE_KEY = 'smilex_data_storage';

  /**
   * 初始化存储服务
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
  }

  /**
   * 获取所有存储的文件
   * @returns StorageItem[] 存储的文件列表
   */
  private getStorage(): StorageItem[] {
    const storage = localStorage.getItem(this.STORAGE_KEY);
    return storage ? JSON.parse(storage) : [];
  }

  /**
   * 保存存储数据
   * @param items 要保存的文件列表
   */
  private saveStorage(items: StorageItem[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
  }

  /**
   * 上传文件
   * @param file 要上传的文件
   * @param metadata 文件的元数据
   * @returns Promise<StorageItem> 上传后的文件信息
   */
  async uploadFile(file: File, metadata: Record<string, any>): Promise<StorageItem> {
    return new Promise((resolve, reject) => {
      try {
        const reader = new FileReader();

        reader.onload = async (e) => {
          try {
            const dataUrl = e.target?.result as string;
            const base64Data = dataUrl.split(',')[1];
            const hash = await calculateFileHash(file);

            const storageItem: StorageItem = {
              id: crypto.randomUUID(),
              name: file.name,
              size: file.size,
              type: file.type,
              hash,
              metadata,
              data: base64Data,
              createdAt: new Date().toISOString(),
            };

            const storage = this.getStorage();
            storage.push(storageItem);
            this.saveStorage(storage);

            resolve(storageItem);
          } catch (error) {
            reject(error);
          }
        };

        reader.onerror = (error) => {
          reject(error);
        };

        reader.readAsDataURL(file);
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * 根据ID获取文件
   * @param id 文件ID
   * @returns StorageItem | undefined 文件信息
   */
  getFileById(id: string): StorageItem | undefined {
    const storage = this.getStorage();
    return storage.find(item => item.id === id);
  }

  /**
   * 根据哈希获取文件
   * @param hash 文件哈希
   * @returns StorageItem | undefined 文件信息
   */
  getFileByHash(hash: string): StorageItem | undefined {
    const storage = this.getStorage();
    return storage.find(item => item.hash === hash);
  }

  /**
   * 获取所有文件
   * @returns StorageItem[] 文件列表
   */
  getAllFiles(): StorageItem[] {
    return this.getStorage();
  }

  /**
   * 删除文件
   * @param id 文件ID
   * @returns boolean 是否删除成功
   */
  deleteFile(id: string): boolean {
    const storage = this.getStorage();
    const newStorage = storage.filter(item => item.id !== id);
    
    if (newStorage.length !== storage.length) {
      this.saveStorage(newStorage);
      return true;
    }
    
    return false;
  }

  /**
   * 生成文件访问URL
   * @param id 文件ID
   * @returns string 文件访问URL
   */
  getFileUrl(id: string): string {
    const file = this.getFileById(id);
    if (!file) {
      throw new Error('File not found');
    }

    return `data:${file.type};base64,${file.data}`;
  }

  /**
   * 清空存储
   */
  clearStorage(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.initStorage();
  }
}

/**
 * 存储服务实例
 */
export const storageService = new StorageService();
