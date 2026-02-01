/**
 * 首页组件
 * 实现平台介绍和功能入口
 */

import React from 'react';
import type { NavigationProps } from '../App';
import Navbar from '../components/Navbar';

const HomePage: React.FC<NavigationProps> = ({ currentPage, setCurrentPage }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <div className="pt-16">

      {/* 英雄区 */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-4">为AI开发者打造的去中心化数据集市</h2>
          <p className="text-xl mb-8 max-w-3xl mx-auto">
            聚焦细分垂类数据，实现数据确权存证、安全共享交易、微激励机制和可视化溯源
          </p>
          <div className="flex justify-center space-x-4">
            <button 
              onClick={() => setCurrentPage('upload')}
              className="px-6 py-3 bg-white text-blue-600 font-medium rounded-md hover:bg-gray-100 transition-colors"
            >
              开始上传
            </button>
            <button className="px-6 py-3 border border-white text-white font-medium rounded-md hover:bg-white hover:text-blue-600 transition-colors">
              了解更多
            </button>
          </div>
        </div>
      </section>

      {/* 功能介绍 */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-center mb-12">核心功能</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* 功能卡片1 */}
            <div className="bg-gray-50 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h4 className="text-xl font-semibold mb-2">数据确权存证</h4>
              <p className="text-gray-600">
                数据提供者上传数据后，将数据哈希 + 元信息上链（Sui轻链），生成唯一可验证存证 ID，确认数据所有权
              </p>
            </div>

            {/* 功能卡片2 */}
            <div className="bg-gray-50 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h4 className="text-xl font-semibold mb-2">安全共享交易</h4>
              <p className="text-gray-600">
                支持数据密文共享 + 按需授权，通过Seal 访问控制做密钥管理，买家无需下载原始数据，可在线 "按需调用数据片段"
              </p>
            </div>

            {/* 功能卡片3 */}
            <div className="bg-gray-50 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h4 className="text-xl font-semibold mb-2">微激励机制</h4>
              <p className="text-gray-600">
                数据提供者按数据调用次数获得代币 / 积分激励（黑客松可做测试代币，无需上主网），买家按使用量付费
              </p>
            </div>

            {/* 功能卡片4 */}
            <div className="bg-gray-50 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h4 className="text-xl font-semibold mb-2">数据评分激励</h4>
              <p className="text-gray-600">
                按照数据提供者所提供的数据质量，对数据集进行评分，根据评分结果可以获得代币 / 积分激励
              </p>
            </div>

            {/* 功能卡片5 */}
            <div className="bg-gray-50 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <h4 className="text-xl font-semibold mb-2">可视化溯源</h4>
              <p className="text-gray-600">
                生成专属存证溯源链接 / 二维码，任何人可通过链接验证内容的创作时间、所有权、原始文件
              </p>
            </div>

            {/* 功能卡片6 */}
            <div className="bg-gray-50 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h4 className="text-xl font-semibold mb-2">可验证分享</h4>
              <p className="text-gray-600">
                支持内容加密分享，通过 Seal SDK 做权限管理，创作者可指定 "仅授权用户可验证 / 查看原文件"
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 技术栈 */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-center mb-12">技术栈</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="font-medium">React</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="font-medium">TypeScript</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="font-medium">Tailwind CSS</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="font-medium">Sui</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="font-medium">Walrus SDK</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="font-medium">Seal SDK</p>
            </div>
          </div>
        </div>
      </section>

      {/* 底部 */}
      <footer className="bg-gray-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h4 className="text-xl font-semibold mb-4">SmileX</h4>
              <p className="text-gray-400">
                为AI开发者打造的去中心化数据集市
              </p>
            </div>
            <div>
              <h5 className="font-medium mb-4">功能</h5>
              <ul className="space-y-2 text-gray-400">
                <li><button onClick={() => setCurrentPage('upload')} className="hover:text-white transition-colors">数据上传</button></li>
                <li><a href="#" className="hover:text-white transition-colors">数据浏览</a></li>
                <li><button onClick={() => setCurrentPage('manage')} className="hover:text-white transition-colors">数据管理</button></li>
                <li><a href="#" className="hover:text-white transition-colors">激励机制</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-medium mb-4">资源</h5>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">文档</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API</a></li>
                <li><a href="#" className="hover:text-white transition-colors">教程</a></li>
                <li><a href="#" className="hover:text-white transition-colors">GitHub</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-medium mb-4">联系我们</h5>
              <ul className="space-y-2 text-gray-400">
                <li>Email: info@smilex.io</li>
                <li>Twitter: @SmileXData</li>
                <li>Discord: SmileX Community</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
            <p>© 2026 SmileX. All rights reserved.</p>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
};

export default HomePage;