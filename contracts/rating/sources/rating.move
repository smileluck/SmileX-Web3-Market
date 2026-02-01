/// 数据评分系统智能合约
/// 实现数据质量评估和评分机制
module rating::score {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::string::{Self, String};
    use sui::event;
    use sui::table::{Self, Table};

    /// 评分系统结构体
    struct RatingSystem has key {
        id: UID,
        /// 数据评分表 (数据ID -> 评分信息)
        data_ratings: Table<address, RatingInfo>,
        /// 用户评分记录表 (用户地址 -> 已评分数据ID集合)
        user_ratings: Table<address, Table<address, bool>>,
    }

    /// 评分信息结构体
    struct RatingInfo has store {
        /// 总评分
        total_score: u64,
        /// 评分次数
        rating_count: u64,
        /// 平均评分
        average_score: u64,
        /// 数据提供者
        provider: address,
    }

    /// 评分提交事件
    struct RatingSubmitted has copy, drop {
        data_id: address,
        user: address,
        score: u64,
        average_score: u64,
    }

    /// 初始化评分系统
    /// @param ctx: 交易上下文
    public fun init_rating_system(ctx: &mut TxContext): RatingSystem {
        let rating_system = RatingSystem {
            id: object::new(ctx),
            data_ratings: table::new(ctx),
            user_ratings: table::new(ctx),
        };
        
        transfer::public_transfer(rating_system, tx_context::sender(ctx));
        
        rating_system
    }

    /// 提交评分
    /// @param rating_system: 评分系统对象
    /// @param data_id: 数据ID
    /// @param score: 评分 (1-5)
    /// @param provider: 数据提供者
    /// @param ctx: 交易上下文
    public fun submit_rating(
        rating_system: &mut RatingSystem,
        data_id: address,
        score: u64,
        provider: address,
        ctx: &mut TxContext
    ) {
        // 验证评分范围
        assert!(score >= 1 && score <= 5, "Score must be between 1 and 5");
        
        let user = tx_context::sender(ctx);
        
        // 检查用户是否已评分
        if (!table::contains(&rating_system.user_ratings, user)) {
            // 创建用户评分记录
            let user_rating_table = table::new(ctx);
            table::insert(&mut rating_system.user_ratings, user, user_rating_table);
        }
        
        let user_rating_table = table::borrow_mut(&mut rating_system.user_ratings, user);
        assert!(!table::contains(user_rating_table, data_id), "User has already rated this data");
        
        // 记录用户评分
        table::insert(user_rating_table, data_id, true);
        
        // 更新评分信息
        let rating_info = if (table::contains(&rating_system.data_ratings, data_id)) {
            let mut info = *table::borrow(&rating_system.data_ratings, data_id);
            info.total_score = info.total_score + score;
            info.rating_count = info.rating_count + 1;
            info.average_score = info.total_score / info.rating_count;
            info
        } else {
            RatingInfo {
                total_score: score,
                rating_count: 1,
                average_score: score,
                provider,
            }
        };
        
        table::upsert(&mut rating_system.data_ratings, data_id, rating_info);
        
        // 发射评分事件
        event::emit(RatingSubmitted {
            data_id,
            user,
            score,
            average_score: rating_info.average_score,
        });
    }

    /// 获取数据评分信息
    /// @param rating_system: 评分系统对象
    /// @param data_id: 数据ID
    /// @return: 评分信息
    public fun get_rating_info(
        rating_system: &RatingSystem,
        data_id: address
    ): Option<RatingInfo> {
        if (table::contains(&rating_system.data_ratings, data_id)) {
            Some(*table::borrow(&rating_system.data_ratings, data_id))
        } else {
            None
        }
    }

    /// 检查用户是否已评分
    /// @param rating_system: 评分系统对象
    /// @param user: 用户地址
    /// @param data_id: 数据ID
    /// @return: 是否已评分
    public fun has_user_rated(
        rating_system: &RatingSystem,
        user: address,
        data_id: address
    ): bool {
        if (table::contains(&rating_system.user_ratings, user)) {
            let user_rating_table = table::borrow(&rating_system.user_ratings, user);
            table::contains(user_rating_table, data_id)
        } else {
            false
        }
    }

    /// 计算提供者的平均评分
    /// @param rating_system: 评分系统对象
    /// @param provider: 数据提供者
    /// @return: (总评分, 评分次数, 平均评分)
    public fun calculate_provider_average(
        rating_system: &RatingSystem,
        provider: address
    ): (u64, u64, u64) {
        // 注意：在实际实现中，需要遍历所有数据评分来计算提供者的平均评分
        // 这里为了简化，返回默认值
        (0, 0, 0)
    }
}
