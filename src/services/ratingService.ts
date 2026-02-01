/**
 * 评分服务
 * 用于实现数据质量评估算法和评分机制
 */

/**
 * 数据评分信息
 */
interface DataRating {
  fileId: string;
  overallScore: number;
  ratings: UserRating[];
  metrics: {
    accuracy: number;
    completeness: number;
    relevance: number;
    timeliness: number;
    consistency: number;
  };
  lastUpdated: string;
}

/**
 * 用户评分
 */
interface UserRating {
  userId: string;
  score: number;
  comment?: string;
  timestamp: string;
  metrics?: {
    accuracy: number;
    completeness: number;
    relevance: number;
    timeliness: number;
    consistency: number;
  };
}

/**
 * 评分服务类
 */
export class RatingService {
  private readonly STORAGE_KEY = 'smilex_data_ratings';
  private readonly DEFAULT_SCORE = 3.0; // 默认评分（满分5分）

  /**
   * 初始化评分服务
   */
  constructor() {
    this.initStorage();
  }

  /**
   * 初始化存储
   */
  private initStorage(): void {
    if (!localStorage.getItem(this.STORAGE_KEY)) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify({}));
    }
  }

  /**
   * 获取所有数据评分
   * @returns Record<string, DataRating> 数据评分映射
   */
  private getRatings(): Record<string, DataRating> {
    const storage = localStorage.getItem(this.STORAGE_KEY);
    return storage ? JSON.parse(storage) : {};
  }

  /**
   * 保存数据评分
   * @param ratings 数据评分映射
   */
  private saveRatings(ratings: Record<string, DataRating>): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(ratings));
  }

  /**
   * 获取数据评分
   * @param fileId 文件ID
   * @returns DataRating 数据评分信息
   */
  getDataRating(fileId: string): DataRating {
    const ratings = this.getRatings();
    if (!ratings[fileId]) {
      // 创建新的数据评分信息
      ratings[fileId] = {
        fileId,
        overallScore: this.DEFAULT_SCORE,
        ratings: [],
        metrics: {
          accuracy: this.DEFAULT_SCORE,
          completeness: this.DEFAULT_SCORE,
          relevance: this.DEFAULT_SCORE,
          timeliness: this.DEFAULT_SCORE,
          consistency: this.DEFAULT_SCORE,
        },
        lastUpdated: new Date().toISOString(),
      };
      this.saveRatings(ratings);
    }
    return ratings[fileId];
  }

  /**
   * 提交用户评分
   * @param fileId 文件ID
   * @param userId 用户ID
   * @param score 评分（1-5）
   * @param comment 评论
   * @param metrics 详细指标评分
   * @returns Promise<DataRating> 更新后的数据评分信息
   */
  async submitRating(
    fileId: string,
    userId: string,
    score: number,
    comment?: string,
    metrics?: {
      accuracy: number;
      completeness: number;
      relevance: number;
      timeliness: number;
      consistency: number;
    }
  ): Promise<DataRating> {
    // 验证评分范围
    if (score < 1 || score > 5) {
      throw new Error('Score must be between 1 and 5');
    }

    // 验证指标评分范围
    if (metrics) {
      Object.values(metrics).forEach(value => {
        if (value < 1 || value > 5) {
          throw new Error('Metric scores must be between 1 and 5');
        }
      });
    }

    const ratings = this.getRatings();
    let dataRating = this.getDataRating(fileId);

    // 检查用户是否已经评过分
    const existingRatingIndex = dataRating.ratings.findIndex(r => r.userId === userId);

    // 创建新的用户评分
    const userRating: UserRating = {
      userId,
      score,
      comment,
      timestamp: new Date().toISOString(),
      metrics,
    };

    if (existingRatingIndex >= 0) {
      // 更新现有评分
      dataRating.ratings[existingRatingIndex] = userRating;
    } else {
      // 添加新评分
      dataRating.ratings.push(userRating);
    }

    // 重新计算总体评分和指标
    dataRating = this.calculateOverallMetrics(dataRating);
    dataRating.lastUpdated = new Date().toISOString();

    ratings[fileId] = dataRating;
    this.saveRatings(ratings);

    console.log(`User ${userId} rated file ${fileId} with score ${score}`);
    return dataRating;
  }

  /**
   * 计算总体评分和指标
   * @param dataRating 数据评分信息
   * @returns DataRating 更新后的数据评分信息
   */
  private calculateOverallMetrics(dataRating: DataRating): DataRating {
    const { ratings } = dataRating;

    if (ratings.length === 0) {
      return dataRating;
    }

    // 计算总体评分（加权平均）
    const totalScore = ratings.reduce((sum, rating) => sum + rating.score, 0);
    const overallScore = totalScore / ratings.length;

    // 计算详细指标评分
    const metricsSum = ratings.reduce(
      (sum, rating) => {
        if (rating.metrics) {
          sum.accuracy += rating.metrics.accuracy;
          sum.completeness += rating.metrics.completeness;
          sum.relevance += rating.metrics.relevance;
          sum.timeliness += rating.metrics.timeliness;
          sum.consistency += rating.metrics.consistency;
        } else {
          // 如果没有详细指标，使用总体评分
          sum.accuracy += rating.score;
          sum.completeness += rating.score;
          sum.relevance += rating.score;
          sum.timeliness += rating.score;
          sum.consistency += rating.score;
        }
        return sum;
      },
      {
        accuracy: 0,
        completeness: 0,
        relevance: 0,
        timeliness: 0,
        consistency: 0,
      }
    );

    const metrics = {
      accuracy: metricsSum.accuracy / ratings.length,
      completeness: metricsSum.completeness / ratings.length,
      relevance: metricsSum.relevance / ratings.length,
      timeliness: metricsSum.timeliness / ratings.length,
      consistency: metricsSum.consistency / ratings.length,
    };

    return {
      ...dataRating,
      overallScore,
      metrics,
    };
  }

  /**
   * 获取用户评分
   * @param fileId 文件ID
   * @param userId 用户ID
   * @returns UserRating | undefined 用户评分
   */
  getUserRating(fileId: string, userId: string): UserRating | undefined {
    const dataRating = this.getDataRating(fileId);
    return dataRating.ratings.find(rating => rating.userId === userId);
  }

  /**
   * 删除用户评分
   * @param fileId 文件ID
   * @param userId 用户ID
   * @returns Promise<DataRating> 更新后的数据评分信息
   */
  async deleteUserRating(fileId: string, userId: string): Promise<DataRating> {
    const ratings = this.getRatings();
    const dataRating = this.getDataRating(fileId);

    // 过滤掉用户的评分
    dataRating.ratings = dataRating.ratings.filter(rating => rating.userId !== userId);

    // 重新计算总体评分和指标
    const updatedRating = this.calculateOverallMetrics(dataRating);
    updatedRating.lastUpdated = new Date().toISOString();

    ratings[fileId] = updatedRating;
    this.saveRatings(ratings);

    console.log(`Deleted rating for file ${fileId} by user ${userId}`);
    return updatedRating;
  }

  /**
   * 批量获取数据评分
   * @param fileIds 文件ID列表
   * @returns Record<string, DataRating> 数据评分映射
   */
  getBatchRatings(fileIds: string[]): Record<string, DataRating> {
    const result: Record<string, DataRating> = {};

    fileIds.forEach(fileId => {
      result[fileId] = this.getDataRating(fileId);
    });

    return result;
  }

  /**
   * 根据评分排序文件
   * @param fileIds 文件ID列表
   * @param sortOrder 排序顺序 ('asc' | 'desc')
   * @returns string[] 排序后的文件ID列表
   */
  sortFilesByRating(fileIds: string[], sortOrder: 'asc' | 'desc' = 'desc'): string[] {
    const ratings = this.getBatchRatings(fileIds);

    return fileIds.sort((a, b) => {
      const scoreA = ratings[a].overallScore;
      const scoreB = ratings[b].overallScore;

      if (sortOrder === 'asc') {
        return scoreA - scoreB;
      } else {
        return scoreB - scoreA;
      }
    });
  }

  /**
   * 生成数据质量报告
   * @param fileId 文件ID
   * @returns object 数据质量报告
   */
  generateQualityReport(fileId: string): object {
    const dataRating = this.getDataRating(fileId);

    // 计算质量等级
    let qualityLevel = 'Average';
    if (dataRating.overallScore >= 4.5) {
      qualityLevel = 'Excellent';
    } else if (dataRating.overallScore >= 3.5) {
      qualityLevel = 'Good';
    } else if (dataRating.overallScore >= 2.5) {
      qualityLevel = 'Average';
    } else if (dataRating.overallScore >= 1.5) {
      qualityLevel = 'Poor';
    } else {
      qualityLevel = 'Very Poor';
    }

    // 生成改进建议
    const improvementSuggestions = [];
    if (dataRating.metrics.accuracy < 3.0) {
      improvementSuggestions.push('提高数据准确性');
    }
    if (dataRating.metrics.completeness < 3.0) {
      improvementSuggestions.push('补充缺失数据');
    }
    if (dataRating.metrics.relevance < 3.0) {
      improvementSuggestions.push('增强数据相关性');
    }
    if (dataRating.metrics.timeliness < 3.0) {
      improvementSuggestions.push('更新数据时效性');
    }
    if (dataRating.metrics.consistency < 3.0) {
      improvementSuggestions.push('提高数据一致性');
    }

    return {
      fileId,
      overallScore: dataRating.overallScore,
      qualityLevel,
      metrics: dataRating.metrics,
      ratingCount: dataRating.ratings.length,
      improvementSuggestions,
      lastUpdated: dataRating.lastUpdated,
    };
  }

  /**
   * 清空数据评分
   * @param fileId 文件ID
   */
  clearRating(fileId: string): void {
    const ratings = this.getRatings();
    delete ratings[fileId];
    this.saveRatings(ratings);
  }

  /**
   * 清空所有数据评分
   */
  clearAllRatings(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.initStorage();
  }
}

/**
 * 评分服务实例
 */
export const ratingService = new RatingService();
