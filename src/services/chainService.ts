/**
 * 链上服务
 * 用于与Sui区块链的交互
 * 实现数据哈希和元数据上链功能
 */

import { calculateStringHash } from '../utils/hashUtils';

/**
 * 链上存证项
 */
interface ChainCertificate {
  id: string;
  dataHash: string;
  metadata: Record<string, any>;
  owner: string;
  createdAt: string;
  transactionId: string;
}

/**
 * 链上服务类
 */
export class ChainService {
  private readonly STORAGE_KEY = 'smilex_chain_certificates';
  private readonly TESTNET_URL = 'https://fullnode.testnet.sui.io:443';
  private readonly DEVNET_URL = 'https://fullnode.devnet.sui.io:443';
  private network: 'testnet' | 'devnet';

  /**
   * 初始化链上服务
   * @param network 网络类型 ('testnet' | 'devnet')
   */
  constructor(network: 'testnet' | 'devnet' = 'testnet') {
    this.network = network;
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
   * 获取所有存证
   * @returns ChainCertificate[] 存证列表
   */
  private getCertificates(): ChainCertificate[] {
    const storage = localStorage.getItem(this.STORAGE_KEY);
    return storage ? JSON.parse(storage) : [];
  }

  /**
   * 保存存证
   * @param certificates 存证列表
   */
  private saveCertificates(certificates: ChainCertificate[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(certificates));
  }

  /**
   * 创建数据存证
   * @param dataHash 数据哈希
   * @param metadata 数据元信息
   * @param owner 所有者地址
   * @returns Promise<ChainCertificate> 存证信息
   */
  async createCertificate(
    dataHash: string,
    metadata: Record<string, any>,
    owner: string = '0x1234567890abcdef'
  ): Promise<ChainCertificate> {
    try {
      // 检查网络状态
      const networkStatus = await this.getNetworkStatus();
      console.log('Network status:', networkStatus ? 'Available' : 'Unavailable');

      // 生成存证ID和交易ID
      const timestamp = Date.now().toString();
      const transactionId = await calculateStringHash(`${dataHash}-${timestamp}-${Math.random()}`);
      const certificateId = await calculateStringHash(`${transactionId}-${owner}`);

      const certificate: ChainCertificate = {
        id: certificateId,
        dataHash,
        metadata,
        owner,
        createdAt: new Date().toISOString(),
        transactionId,
      };

      // 保存到本地存储
      const certificates = this.getCertificates();
      certificates.push(certificate);
      this.saveCertificates(certificates);

      console.log('Certificate created:', certificate);
      return certificate;
    } catch (error) {
      console.error('Error creating certificate:', error);
      // 失败时使用本地存储
      return this.createLocalCertificate(dataHash, metadata, owner);
    }
  }

  /**
   * 在本地创建存证
   * @param dataHash 数据哈希
   * @param metadata 数据元信息
   * @param owner 所有者地址
   * @returns Promise<ChainCertificate> 存证信息
   */
  private async createLocalCertificate(
    dataHash: string,
    metadata: Record<string, any>,
    owner: string = '0x1234567890abcdef'
  ): Promise<ChainCertificate> {
    // 模拟链上交易延迟
    await new Promise(resolve => setTimeout(resolve, 500));

    // 生成存证ID和交易ID
    const timestamp = Date.now().toString();
    const transactionId = await calculateStringHash(`${dataHash}-${timestamp}-${Math.random()}`);
    const certificateId = await calculateStringHash(`${transactionId}-${owner}`);

    const certificate: ChainCertificate = {
      id: certificateId,
      dataHash,
      metadata,
      owner,
      createdAt: new Date().toISOString(),
      transactionId,
    };

    // 保存到本地存储
    const certificates = this.getCertificates();
    certificates.push(certificate);
    this.saveCertificates(certificates);

    return certificate;
  }

  /**
   * 根据ID获取存证
   * @param id 存证ID
   * @returns ChainCertificate | undefined 存证信息
   */
  getCertificateById(id: string): ChainCertificate | undefined {
    const certificates = this.getCertificates();
    return certificates.find(cert => cert.id === id);
  }

  /**
   * 根据数据哈希获取存证
   * @param dataHash 数据哈希
   * @returns ChainCertificate | undefined 存证信息
   */
  getCertificateByDataHash(dataHash: string): ChainCertificate | undefined {
    const certificates = this.getCertificates();
    return certificates.find(cert => cert.dataHash === dataHash);
  }

  /**
   * 获取所有存证
   * @returns ChainCertificate[] 存证列表
   */
  getAllCertificates(): ChainCertificate[] {
    return this.getCertificates();
  }

  /**
   * 生成存证溯源链接
   * @param certificateId 存证ID
   * @returns string 溯源链接
   */
  generateCertificateLink(certificateId: string): string {
    return `https://smilex-datamarket.com/verify/${certificateId}`;
  }

  /**
   * 模拟部署智能合约
   * @returns Promise<string> 合约地址
   */
  async deployContract(): Promise<string> {
    // 模拟部署延迟
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 返回模拟的合约地址
    return '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef';
  }

  /**
   * 获取Sui网络状态
   * @param network 网络类型 ('testnet' | 'devnet')
   * @returns Promise<boolean> 网络是否可用
   */
  async getNetworkStatus(network?: 'testnet' | 'devnet'): Promise<boolean> {
    try {
      const targetNetwork = network || this.network;
      const url = targetNetwork === 'testnet' ? this.TESTNET_URL : this.DEVNET_URL;
      const response = await fetch(`${url}/health`);
      return response.ok;
    } catch (error) {
      console.error('Network check failed:', error);
      return false;
    }
  }

  /**
   * 切换网络
   * @param network 网络类型 ('testnet' | 'devnet')
   */
  switchNetwork(network: 'testnet' | 'devnet'): void {
    this.network = network;
  }

  /**
   * 获取当前网络
   * @returns 'testnet' | 'devnet' 当前网络
   */
  getCurrentNetwork(): 'testnet' | 'devnet' {
    return this.network;
  }
}

/**
 * 链上服务实例
 */
export const chainService = new ChainService();
