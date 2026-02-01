/// 激励机制智能合约
/// 实现基于数据使用量的代币/积分分配
module incentive::reward {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::string::{Self, String};
    use sui::event;
    use sui::table::{Self, Table};
    use sui::id::{Self, VersionedID};

    /// 激励池结构体
    struct RewardPool has key {
        id: UID,
        /// 总奖励池余额
        total_balance: u64,
        /// 数据提供者奖励表 (提供者地址 -> 奖励余额)
        provider_rewards: Table<address, u64>,
        /// 数据使用记录表 (数据ID -> 使用次数)
        data_usage: Table<address, u64>,
    }

    /// 奖励发放事件
    struct RewardIssued has copy, drop {
        provider: address,
        amount: u64,
        reason: String,
    }

    /// 数据使用事件
    struct DataUsed has copy, drop {
        data_id: address,
        user: address,
        provider: address,
    }

    /// 初始化奖励池
    /// @param ctx: 交易上下文
    public fun init_reward_pool(ctx: &mut TxContext): RewardPool {
        let reward_pool = RewardPool {
            id: object::new(ctx),
            total_balance: 1000000, // 初始奖励池余额
            provider_rewards: table::new(ctx),
            data_usage: table::new(ctx),
        };
        
        transfer::public_transfer(reward_pool, tx_context::sender(ctx));
        
        reward_pool
    }

    /// 记录数据使用
    /// @param reward_pool: 奖励池对象
    /// @param data_id: 数据ID
    /// @param provider: 数据提供者
    /// @param ctx: 交易上下文
    public fun record_data_usage(
        reward_pool: &mut RewardPool,
        data_id: address,
        provider: address,
        ctx: &mut TxContext
    ) {
        // 增加数据使用次数
        let usage_count = if (table::contains(&reward_pool.data_usage, data_id)) {
            *table::borrow(&reward_pool.data_usage, data_id) + 1
        } else {
            1
        };
        
        table::upsert(&mut reward_pool.data_usage, data_id, usage_count);
        
        // 计算奖励 (每使用一次奖励10个单位)
        let reward_amount = 10;
        
        // 增加提供者奖励余额
        let current_reward = if (table::contains(&reward_pool.provider_rewards, provider)) {
            *table::borrow(&reward_pool.provider_rewards, provider)
        } else {
            0
        };
        
        table::upsert(&mut reward_pool.provider_rewards, provider, current_reward + reward_amount);
        
        // 减少奖励池余额
        reward_pool.total_balance = reward_pool.total_balance - reward_amount;
        
        // 发射事件
        event::emit(DataUsed {
            data_id,
            user: tx_context::sender(ctx),
            provider,
        });
        
        event::emit(RewardIssued {
            provider,
            amount: reward_amount,
            reason: string::utf8(b"Data usage reward"),
        });
    }

    /// 领取奖励
    /// @param reward_pool: 奖励池对象
    /// @param provider: 数据提供者地址
    /// @param ctx: 交易上下文
    /// @return: 领取的奖励金额
    public fun claim_reward(
        reward_pool: &mut RewardPool,
        provider: address,
        ctx: &mut TxContext
    ): u64 {
        assert!(tx_context::sender(ctx) == provider, "Only provider can claim reward");
        
        let reward_amount = if (table::contains(&reward_pool.provider_rewards, provider)) {
            *table::borrow(&reward_pool.provider_rewards, provider)
        } else {
            0
        };
        
        if (reward_amount > 0) {
            // 清空提供者奖励余额
            table::remove(&mut reward_pool.provider_rewards, provider);
        }
        
        reward_amount
    }

    /// 获取提供者奖励余额
    /// @param reward_pool: 奖励池对象
    /// @param provider: 数据提供者地址
    /// @return: 奖励余额
    public fun get_provider_reward(
        reward_pool: &RewardPool,
        provider: address
    ): u64 {
        if (table::contains(&reward_pool.provider_rewards, provider)) {
            *table::borrow(&reward_pool.provider_rewards, provider)
        } else {
            0
        }
    }

    /// 获取数据使用次数
    /// @param reward_pool: 奖励池对象
    /// @param data_id: 数据ID
    /// @return: 使用次数
    public fun get_data_usage(
        reward_pool: &RewardPool,
        data_id: address
    ): u64 {
        if (table::contains(&reward_pool.data_usage, data_id)) {
            *table::borrow(&reward_pool.data_usage, data_id)
        } else {
            0
        }
    }
}
