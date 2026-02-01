/// 数据存证智能合约
/// 实现数据哈希和元数据上链，生成唯一存证ID
module data_certification::certificate {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::string::{Self, String};
    use sui::event;
    use sui::clock::{Self, Clock};

    /// 数据存证结构体
    struct Certificate has key, store {
        id: UID,
        /// 数据哈希
        data_hash: String,
        /// 数据元信息（JSON格式）
        metadata: String,
        /// 创建时间戳
        created_at: u64,
        /// 所有者地址
        owner: address,
    }

    /// 存证创建事件
    struct CertificateCreated has copy, drop {
        certificate_id: address,
        data_hash: String,
        owner: address,
    }

    /// 创建数据存证
    /// @param data_hash: 数据的哈希值
    /// @param metadata: 数据的元信息
    /// @param ctx: 交易上下文
    public fun create_certificate(
        data_hash: String,
        metadata: String,
        ctx: &mut TxContext
    ): Certificate {
        // 获取当前时间戳
        let clock = clock::borrow_clock(ctx);
        let now = clock::timestamp_ms(clock);
        
        // 创建存证对象
        let certificate = Certificate {
            id: object::new(ctx),
            data_hash,
            metadata,
            created_at: now,
            owner: tx_context::sender(ctx),
        };
        
        // 发射创建事件
        event::emit(CertificateCreated {
            certificate_id: object::id(&certificate).to_address(),
            data_hash: certificate.data_hash,
            owner: certificate.owner,
        });
        
        certificate
    }

    /// 发布存证对象到所有者
    /// @param certificate: 存证对象
    public fun publish_certificate(certificate: Certificate) {
        transfer::public_transfer(certificate, certificate.owner);
    }

    /// 获取存证信息
    /// @param certificate: 存证对象
    /// @return: (数据哈希, 元信息, 创建时间戳, 所有者)
    public fun get_certificate_info(
        certificate: &Certificate
    ): (String, String, u64, address) {
        (
            certificate.data_hash,
            certificate.metadata,
            certificate.created_at,
            certificate.owner
        )
    }
}
