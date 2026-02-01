# Sui Mainnet网络配置指南

## 1. Mainnet网络接入方式

### 1.1 安装Sui CLI

```bash
# 使用cargo安装Sui CLI
cargo install --locked --git https://github.com/MystenLabs/sui.git --branch mainnet-v1.2.0 sui sui-node sui-faucet

# 验证安装
sui --version
```

### 1.2 配置Sui客户端连接Mainnet

```bash
# 初始化客户端，连接到Mainnet
sui client new --rpc https://fullnode.mainnet.sui.io --alias mainnet

# 验证客户端连接
sui client active-env

# 获取地址
sui client addresses
```

## 2. 项目环境配置

### 2.1 创建环境变量文件

```bash
# 复制环境变量模板
cp .env.example .env.mainnet
```

### 2.2 编辑环境变量配置

```env
# Sui网络配置
VITE_SUI_NETWORK=MAINNET

# 智能合约地址
VITE_CERTIFICATE_CONTRACT=0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
VITE_INCENTIVE_CONTRACT=0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890
VITE_RATING_CONTRACT=0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321
```

## 3. 构建和运行项目

```bash
# 使用Mainnet配置构建项目
VITE_SUI_NETWORK=MAINNET npm run build

# 运行开发服务器
VITE_SUI_NETWORK=MAINNET npm run dev
```

## 4. 智能合约部署

### 4.1 准备主网代币

在部署合约到Mainnet之前，确保您的地址有足够的SUI代币支付gas费用。

### 4.2 部署合约到Mainnet

```bash
# 进入合约目录
cd contracts/data_certification

# 部署合约到Mainnet
sui client publish --gas-budget 1000000000 --network mainnet
```

### 4.3 更新合约地址

部署成功后，将返回的合约地址更新到 `.env.mainnet` 文件中。

## 5. Mainnet网络信息

### 5.1 网络端点

- **RPC服务**: `https://fullnode.mainnet.sui.io`
- **浏览器**: `https://suiexplorer.com/?network=mainnet`

### 5.2 网络特性

- Mainnet是Sui的生产网络，用于正式部署
- 网络稳定，数据不会被重置
- 需要真实的SUI代币支付gas费用
- 适合部署正式的生产应用

## 6. 常见问题与解决方案

### 6.1 网络连接问题

如果遇到网络连接问题：

```bash
# 检查网络连接
ping fullnode.mainnet.sui.io

# 检查RPC服务状态
curl https://fullnode.mainnet.sui.io/status
```

### 6.2 合约部署失败

如果合约部署失败：

- 检查gas预算是否足够
- 确保钱包中有足够的SUI代币
- 确保合约代码符合Move 2024规范
- 检查网络状态是否正常

### 6.3 交易确认问题

在Mainnet上，交易可能需要一定时间才能确认。可以通过以下方式查询交易状态：

```bash
# 查询交易状态
sui client tx-status --tx <transaction-hash>
```

## 7. 验证Mainnet网络功能

启动前端项目后，打开浏览器访问 `http://localhost:5173`，尝试以下操作：

1. 上传数据并进行存证
2. 查看数据管理页面
3. 验证存证状态
4. 使用Sui Explorer查看交易详情
5. 测试数据共享和访问控制功能

如果所有操作都能成功完成，说明Mainnet网络配置正确且功能正常。

## 8. Mainnet网络最佳实践

### 8.1 安全考虑

- 保护好您的私钥和助记词
- 使用硬件钱包管理Mainnet资产
- 定期备份钱包

### 8.2 成本优化

- 合理设置gas预算，避免过度支付
- 批量处理交易，减少交易次数
- 监控gas价格，选择合适的时机部署合约

### 8.3 监控和维护

- 定期检查合约状态
- 监控交易和事件
- 及时更新到最新版本的Sui CLI和SDK