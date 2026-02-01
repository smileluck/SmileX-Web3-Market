# Sui本地网络配置指南

## 1. 本地网络启动方式

### 1.1 安装Sui CLI

```bash
# 使用cargo安装Sui CLI
cargo install --locked --git https://github.com/MystenLabs/sui.git --branch mainnet-v1.2.0 sui sui-node sui-faucet

# 验证安装
sui --version
```

### 1.2 初始化本地网络配置

```bash
# 创建本地网络配置目录
mkdir -p sui-local-network

# 生成网络配置
sui genesis --force --working-dir sui-local-network
```

### 1.3 启动本地节点

```bash
# 使用生成的配置启动本地节点
sui-node --config-path sui-local-network/fullnode.yaml
```

默认端口配置：
- RPC服务：`http://127.0.0.1:9000`
- 水龙头服务：`http://127.0.0.1:9123`

### 1.4 验证节点状态

```bash
# 检查节点状态
curl http://127.0.0.1:9000/status
```

## 2. 本地网络接入方式

### 2.1 配置Sui客户端

```bash
# 初始化客户端，连接到本地网络
sui client new --rpc http://127.0.0.1:9000 --keypair sui-local-network/validator-keys/sui.keystore --alias local-network

# 验证客户端连接
sui client active-env
```

### 2.2 项目环境配置

#### 2.2.1 创建环境变量文件

```bash
# 复制环境变量模板
cp .env.example .env.local
```

#### 2.2.2 编辑环境变量配置

```env
# Sui网络配置
VITE_SUI_NETWORK=LOCAL

# 智能合约地址
VITE_CERTIFICATE_CONTRACT=0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
VITE_INCENTIVE_CONTRACT=0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890
VITE_RATING_CONTRACT=0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321
```

### 2.3 构建和运行项目

```bash
# 使用本地网络配置构建项目
VITE_SUI_NETWORK=LOCAL npm run build

# 运行开发服务器
VITE_SUI_NETWORK=LOCAL npm run dev
```

## 3. 智能合约部署

### 3.1 部署合约到本地网络

```bash
# 进入合约目录
cd contracts/data_certification

# 部署合约
sui client publish --gas-budget 1000000000 --network local
```

### 3.2 更新合约地址

部署成功后，将返回的合约地址更新到 `.env.local` 文件中。

## 4. 获取测试代币

### 4.1 使用本地水龙头

```bash
# 向指定地址发送测试代币
curl -X POST http://127.0.0.1:9123/gas --header "Content-Type: application/json" --data '{"FixedAmountRequest":{"recipient":"<你的地址>"}}'

# 查看地址余额
sui client gas
```

## 5. 网络配置文件说明

本地网络配置文件位于 `sui-local-network` 目录，主要包括：

- `genesis.blob` - 创世区块文件
- `network.conf` - 网络配置文件
- `fullnode.yaml` - 全节点配置文件
- `validator-keys/` - 验证者密钥目录

## 6. 常见问题与解决方案

### 6.1 端口冲突

如果遇到端口冲突，修改 `fullnode.yaml` 配置文件中的端口：

```yaml
# rpc:
#   enabled: true
#   address: "0.0.0.0:9000"
# faucet:
#   enabled: true
#   address: "0.0.0.0:9123"
```

### 6.2 节点启动失败

检查日志中的错误信息：

```bash
sui-node --config-path sui-local-network/fullnode.yaml 2>&1 | tee sui-node.log
```

### 6.3 重置本地网络

如果需要重置本地网络状态：

```bash
# 停止节点
# 删除网络数据目录
rm -rf sui-local-network

# 重新初始化网络
sui genesis --force --working-dir sui-local-network
```

## 7. 验证本地网络功能

启动前端项目后，打开浏览器访问 `http://localhost:5173`，尝试以下操作：

1. 上传数据并进行存证
2. 查看数据管理页面
3. 验证存证状态

如果所有操作都能成功完成，说明本地网络配置正确且功能正常。