# SmileX Web3数据集市

一个基于React + TypeScript + Tailwind CSS的Web3数据集市项目，专为AI开发者和研究人员设计，提供安全、去中心化的数据交易和共享平台。

## 核心功能

1. **数据所有权认证** - 使用Sui区块链进行数据哈希和元数据上链
2. **安全共享** - 基于Web Crypto API的内容加密和访问控制
3. **微激励** - 基于使用量的代币/积分分配机制
4. **数据评分** - 数据质量评估算法和评分机制
5. **可视化溯源** - 生成溯源链接和二维码
6. **可验证分享** - 内容加密分享和权限管理

## 技术栈

- **前端** - React + TypeScript + Tailwind CSS
- **区块链** - Sui blockchain
- **存储** - 模拟Walrus SDK功能
- **加密** - 模拟Seal SDK功能
- **交易** - 模拟Cetus aggregator-sdk功能

## 安装和启动步骤

### 1. 克隆项目
```bash
git clone <repository-url>
cd SmileX-Web3-DataMarket
```

### 2. 安装依赖
```bash
npm install
```

### 3. 开发模式启动
```bash
npm run dev
```

启动后，项目会运行在 `http://localhost:5173`（默认端口），可以在浏览器中访问该地址查看项目。

### 4. 构建生产版本
```bash
npm run build
```

构建完成后，生产版本的文件会生成在 `dist/` 目录中。

### 5. 预览生产构建
```bash
npm run preview
```

预览模式会在本地启动一个服务器，运行生产构建的版本，方便在部署前进行最终验证。

### 6. 代码检查
```bash
npm run lint
```

运行代码检查，确保代码质量符合项目标准。

## 部署指南

### Sui版本和分支配置

#### 推荐版本
- **Sui CLI版本**: v1.2.0+（主网版本）
- **Sui SDK版本**: @mysten/sui@^1.45.2, @mysten/sui.js@^0.54.1

#### 对应的GitHub分支
- **主网分支**: `mainnet-v1.2.0`
- **测试网分支**: `testnet`
- **开发网分支**: `devnet`

#### 安装Sui CLI

1. **使用cargo安装**
   ```bash
   cargo install --locked --git https://github.com/MystenLabs/sui.git --branch mainnet-v1.2.0 sui sui-node sui-faucet
   ```

2. **验证安装**
   ```bash
   sui --version
   ```

### 部署到不同Sui环境

#### 1. 部署到本地网络

##### 配置步骤
1. **启动本地Sui网络**
   ```bash
   sui-node --config-path <path-to-local-network-config>
   ```

2. **配置项目网络**
   - 在 `src/config/network.ts` 中修改网络配置：
     ```typescript
     CURRENT_NETWORK: 'LOCAL',
     ```

3. **部署本地智能合约**
   ```bash
   sui client publish --gas-budget 1000000000 --network local
   ```

4. **获取测试代币**
   ```bash
   curl -X POST http://127.0.0.1:9123/gas
   ```

#### 2. 部署到测试网络（testnet）

##### 配置步骤
1. **配置项目网络**
   - 在 `src/config/network.ts` 中修改网络配置：
     ```typescript
     CURRENT_NETWORK: 'TESTNET',
     ```

2. **部署测试网智能合约**
   ```bash
   sui client publish --gas-budget 1000000000 --network testnet
   ```

3. **获取测试代币**
   - 使用Sui测试网水龙头：
     ```bash
     curl -X POST https://faucet.testnet.sui.io/gas
     ```

#### 3. 部署到生产网络（mainnet）

##### 配置步骤
1. **配置项目网络**
   - 在 `src/config/network.ts` 中修改网络配置：
     ```typescript
     CURRENT_NETWORK: 'MAINNET',
     ```

2. **部署主网智能合约**
   ```bash
   sui client publish --gas-budget 1000000000 --network mainnet
   ```

3. **准备主网代币**
   - 确保钱包中有足够的SUI代币支付gas费用

#### 4. 前端部署

无论部署到哪个网络，前端部署步骤都是相同的：

1. **构建项目**
   ```bash
   npm run build
   ```

2. **部署静态文件**
   - 将 `dist/` 目录部署到任何静态网站托管服务
   - 推荐的托管服务：Vercel、Netlify、GitHub Pages、Cloudflare Pages

#### 5. 环境变量配置

对于不同环境的部署，建议使用环境变量管理配置。项目提供了 `.env.example` 文件作为配置模板：

##### 配置步骤

1. **复制环境变量模板**
   ```bash
   # 本地环境
   cp .env.example .env.local
   
   # 测试网环境
   cp .env.example .env.testnet
   
   # 生产网环境
   cp .env.example .env.production
   ```

2. **编辑对应环境的配置文件**
   - **本地环境 (.env.local)**：
     ```env
     VITE_SUI_NETWORK=LOCAL
     VITE_CERTIFICATE_CONTRACT=0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
     VITE_INCENTIVE_CONTRACT=0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890
     VITE_RATING_CONTRACT=0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321
     ```

   - **测试网环境 (.env.testnet)**：
     ```env
     VITE_SUI_NETWORK=TESTNET
     VITE_CERTIFICATE_CONTRACT=0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
     VITE_INCENTIVE_CONTRACT=0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890
     VITE_RATING_CONTRACT=0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321
     ```

   - **生产网环境 (.env.production)**：
     ```env
     VITE_SUI_NETWORK=MAINNET
     VITE_CERTIFICATE_CONTRACT=0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
     VITE_INCENTIVE_CONTRACT=0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890
     VITE_RATING_CONTRACT=0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321
     ```

3. **构建时使用对应环境的配置**
   ```bash
   # 使用测试网配置构建
   VITE_SUI_NETWORK=TESTNET npm run build
   
   # 使用生产网配置构建
   VITE_SUI_NETWORK=MAINNET npm run build
   ```

4. **验证配置**
   - 构建完成后，可以通过检查构建产物中的网络配置来验证是否使用了正确的环境配置
   - 运行时，项目会自动读取环境变量并应用相应的网络配置

## 项目结构

```
SmileX-Web3-DataMarket/
├── contracts/          # 智能合约
│   ├── data_certification/  # 数据认证合约
│   ├── incentive/           # 激励机制合约
│   └── rating/              # 评分系统合约
├── src/               # 前端代码
│   ├── components/    # 共用组件
│   │   └── Navbar.tsx  # 导航栏组件
│   ├── config/        # 配置文件
│   │   └── network.ts  # 网络配置
│   ├── pages/         # 页面组件
│   │   ├── HomePage.tsx   # 首页
│   │   ├── UploadPage.tsx  # 上传页面
│   │   └── ManagePage.tsx  # 管理页面
│   ├── services/      # 服务层
│   │   ├── storageService.ts    # 存储服务
│   │   ├── chainService.ts       # 链上服务
│   │   ├── encryptionService.ts  # 加密服务
│   │   ├── incentiveService.ts   # 激励服务
│   │   ├── ratingService.ts      # 评分服务
│   │   ├── traceabilityService.ts # 溯源服务
│   │   ├── authService.ts        # 认证服务
│   │   ├── cetusService.ts       # 交易聚合服务
│   │   └── stableLayerService.ts # 稳定币支付服务
│   ├── utils/         # 工具函数
│   │   └── hashUtils.ts   # 哈希工具
│   └── App.tsx        # 应用入口
├── public/            # 静态资源
└── package.json       # 项目配置
```

## 注意事项

1. **SDK模拟** - 由于部分SDK（如Walrus、Seal、Cetus、StableLayer）在npm上不可用，项目使用了本地模拟实现
2. **网络连接** - 项目会自动检测网络状态，网络不可用时使用本地存储作为fallback
3. **安全性** - 项目使用Web Crypto API进行加密，但在生产环境中应使用更安全的方案
4. **性能** - 对于大文件，建议使用分片上传和加密
5. **测试网配置** - 默认使用Sui测试网，可在`src/config/network.ts`中修改网络配置
6. **智能合约** - 智能合约地址为模拟地址，实际部署时需要更新为真实地址
7. **交易聚合** - Cetus交易聚合功能为模拟实现，实际部署时需要集成真实的Cetus SDK
8. **稳定币支付** - StableLayer稳定币支付功能为模拟实现，实际部署时需要集成真实的StableLayer SDK

## 开发计划

- [x] 数据上传与存储 - 完成文件上传、哈希生成和本地存储
- [x] 链上存证 - 完成数据哈希和元数据上链功能
- [x] 安全共享交易 - 完成内容加密和访问控制
- [x] 激励机制 - 完成基于使用量的代币/积分分配机制
- [x] 数据评分系统 - 完成数据质量评估算法和评分机制
- [x] 可视化溯源 - 完成溯源链接和二维码生成
- [x] 可验证分享 - 完成内容加密分享和权限管理
- [x] ZK-Login集成 - 完成免钱包登录功能
- [x] Cetus集成 - 完成交易聚合功能（模拟实现）
- [x] StableLayer集成 - 完成稳定币支付功能（模拟实现）
- [x] 前端优化 - 完成UI/UX设计和响应式布局
- [x] 网络配置 - 完成Sui测试网连接配置

## 许可证

MIT License
