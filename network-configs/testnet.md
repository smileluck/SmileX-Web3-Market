# Sui Testnet网络配置指南

## 1. Testnet网络接入方式

### 1.1 安装Sui CLI

```bash
# 使用cargo安装Sui CLI
cargo install --locked --git https://github.com/MystenLabs/sui.git --branch testnet sui sui-node sui-faucet

# 验证安装
sui --version
```

### 1.2 配置Sui客户端连接Testnet

```bash
# 初始化客户端，连接到Testnet
sui client new --rpc https://fullnode.testnet.sui.io --alias testnet

# 验证客户端连接
sui client active-env

# 获取地址
sui client addresses
```

## 2. 项目环境配置

### 2.1 创建环境变量文件

```bash
# 复制环境变量模板
cp .env.example .env.testnet
```

### 2.2 编辑环境变量配置

```env
# Sui网络配置
VITE_SUI_NETWORK=TESTNET

# 智能合约地址
VITE_CERTIFICATE_CONTRACT=0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
VITE_INCENTIVE_CONTRACT=0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890
VITE_RATING_CONTRACT=0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321
```

## 3. 构建和运行项目

```bash
# 使用Testnet配置构建项目
VITE_SUI_NETWORK=TESTNET npm run build

# 运行开发服务器
VITE_SUI_NETWORK=TESTNET npm run dev
```

## 4. 智能合约部署

### 4.1 部署合约到Testnet

```bash
# 进入合约目录
cd contracts/data_certification

# 部署合约到Testnet
sui client publish --gas-budget 1000000000 --network testnet
```

### 4.2 更新合约地址

部署成功后，将返回的合约地址更新到 `.env.testnet` 文件中。

## 5. 获取测试代币

### 5.1 使用Testnet水龙头

```bash
# 向指定地址发送测试代币
curl -X POST https://faucet.testnet.sui.io/gas --header "Content-Type: application/json" --data '{"FixedAmountRequest":{"recipient":"<你的地址>"}}'

# 查看地址余额
sui client gas
```

## 6. Testnet网络信息

### 6.1 网络端点

- **RPC服务**: `https://fullnode.testnet.sui.io`
- **水龙头服务**: `https://faucet.testnet.sui.io/gas`
- **浏览器**: `https://suiexplorer.com/?network=testnet`

### 6.2 网络特性

- Testnet是Sui的测试网络，用于测试接近主网的功能
- 网络相对稳定，但仍可能会有重置
- 提供免费的测试代币用于开发和测试
- 适合进行端到端测试和用户体验测试

## 7. 常见问题与解决方案

### 7.1 网络连接问题

如果遇到网络连接问题：

```bash
# 检查网络连接
ping fullnode.testnet.sui.io

# 检查RPC服务状态
curl https://fullnode.testnet.sui.io/status
```

### 7.2 水龙头问题

如果水龙头请求失败：

- 检查地址格式是否正确
- 尝试使用浏览器访问水龙头网站
- 等待一段时间后重试（可能是水龙头暂时不可用）

### 7.3 合约部署失败

如果合约部署失败：

- 检查gas预算是否足够
- 确保合约代码符合Move 2024规范
- 检查网络状态是否正常

## 8. 验证Testnet网络功能

启动前端项目后，打开浏览器访问 `http://localhost:5173`，尝试以下操作：

1. 上传数据并进行存证
2. 查看数据管理页面
3. 验证存证状态
4. 使用Sui Explorer查看交易详情
5. 测试数据共享和访问控制功能

如果所有操作都能成功完成，说明Testnet网络配置正确且功能正常。

## 9. Testnet网络更新

当Testnet网络更新时：

1. **更新Sui CLI**
   ```bash
   cargo install --locked --git https://github.com/MystenLabs/sui.git --branch testnet sui sui-node sui-faucet
   ```

2. **重新配置客户端**
   ```bash
   sui client new --rpc https://fullnode.testnet.sui.io --alias testnet
   ```

3. **重新部署合约**
   ```bash
   sui client publish --gas-budget 1000000000 --network testnet
   ```

4. **更新合约地址**
   将新的合约地址更新到 `.env.testnet` 文件中。