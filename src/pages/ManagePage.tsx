/**
 * 数据管理页组件
 * 实现用户上传的数据列表、数据详情查看、数据编辑和删除等功能
 */

import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { chainService } from '../services/chainService';
import { encryptionService } from '../services/encryptionService';
import type { NavigationProps } from '../App';
import Navbar from '../components/Navbar';

const ManagePage: React.FC<NavigationProps> = ({ currentPage, setCurrentPage }) => {
  // 状态管理
  const [dataList, setDataList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedData, setSelectedData] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [error, setError] = useState('');

  // 加载数据列表
  useEffect(() => {
    loadDataList();
  }, []);

  // 加载数据列表
  const loadDataList = async () => {
    try {
      setLoading(true);
      
      // 获取存储的文件
      const storageFiles = storageService.getAllFiles();
      
      // 获取加密的文件
      const encryptedFiles = encryptionService.getAllEncryptedFiles();
      
      // 获取链上存证
      const certificates = chainService.getAllCertificates();
      
      // 整合数据
      const combinedData = storageFiles.map(storageFile => {
        // 找到对应的加密文件
        const encryptedFile = encryptedFiles.find(ef => ef.name === storageFile.name);
        
        // 找到对应的链上存证
        const certificate = certificates.find(cert => cert.dataHash === storageFile.hash);
        
        return {
          id: storageFile.id,
          name: storageFile.name,
          size: storageFile.size,
          type: storageFile.type,
          hash: storageFile.hash,
          metadata: storageFile.metadata,
          createdAt: storageFile.createdAt,
          encrypted: encryptedFile,
          certificate,
          verificationLink: certificate ? chainService.generateCertificateLink(certificate.id) : null,
        };
      });
      
      setDataList(combinedData);
    } catch (err) {
      console.error('Load data list error:', err);
      setError('加载数据失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 查看数据详情
  const viewDataDetail = (data: any) => {
    setSelectedData(data);
    setShowDetailModal(true);
  };

  // 删除数据
  const deleteData = async (id: string) => {
    if (window.confirm('确定要删除这条数据吗？')) {
      try {
        // 删除存储的文件
        storageService.deleteFile(id);
        
        // 重新加载数据列表
        await loadDataList();
      } catch (err) {
        console.error('Delete data error:', err);
        setError('删除数据失败，请重试');
      }
    }
  };

  // 关闭详情模态框
  const closeDetailModal = () => {
    setShowDetailModal(false);
    setSelectedData(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <div className="pt-16">

      {/* 主要内容 */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold mb-6">我的数据</h2>

        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-md mb-6">
            {error}
          </div>
        )}

        {/* 数据列表 */}
        <div className="bg-white shadow-sm rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg font-medium text-gray-900">数据列表</h3>
          </div>
          <div className="border-t border-gray-200">
            {loading ? (
              <div className="px-4 py-8 text-center">
                <p className="text-gray-600">加载中...</p>
              </div>
            ) : dataList.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-gray-600">暂无数据，请先上传数据</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        文件名
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        大小
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        类型
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        上传时间
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        存证状态
                      </th>
                      <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {dataList.map((data) => (
                      <tr key={data.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {data.name}
                          </div>
                          {data.metadata.title && (
                            <div className="text-sm text-gray-500">
                              {data.metadata.title}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {Math.round(data.size / 1024)} KB
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {data.type || '未知'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {new Date(data.createdAt).toLocaleString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${data.certificate ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {data.certificate ? '已存证' : '未存证'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => viewDataDetail(data)}
                            className="text-blue-600 hover:text-blue-900 mr-3"
                          >
                            详情
                          </button>
                          <button
                            onClick={() => deleteData(data.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            删除
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* 数据详情模态框 */}
      {showDetailModal && selectedData && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">数据详情</h3>
              <button
                onClick={closeDetailModal}
                className="text-gray-400 hover:text-gray-500"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="px-6 py-4">
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-500">文件名</h4>
                  <p className="text-sm text-gray-900">{selectedData.name}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500">大小</h4>
                  <p className="text-sm text-gray-900">{Math.round(selectedData.size / 1024)} KB</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500">类型</h4>
                  <p className="text-sm text-gray-900">{selectedData.type || '未知'}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500">哈希值</h4>
                  <p className="text-sm text-gray-900 break-all">{selectedData.hash}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500">上传时间</h4>
                  <p className="text-sm text-gray-900">{new Date(selectedData.createdAt).toLocaleString()}</p>
                </div>
                {selectedData.metadata && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">元数据</h4>
                    <div className="bg-gray-50 p-3 rounded-md">
                      <pre className="text-sm text-gray-900">{JSON.stringify(selectedData.metadata, null, 2)}</pre>
                    </div>
                  </div>
                )}
                {selectedData.certificate && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">链上存证</h4>
                    <p className="text-sm text-gray-900">存证ID: {selectedData.certificate.id}</p>
                    <p className="text-sm text-gray-900">交易ID: {selectedData.certificate.transactionId}</p>
                    <p className="text-sm text-gray-900">存证时间: {new Date(selectedData.certificate.createdAt).toLocaleString()}</p>
                  </div>
                )}
                {selectedData.verificationLink && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">溯源链接</h4>
                    <a
                      href={selectedData.verificationLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:text-blue-900 underline"
                    >
                      {selectedData.verificationLink}
                    </a>
                  </div>
                )}
              </div>
            </div>
            <div className="px-6 py-4 bg-gray-50 rounded-b-lg flex justify-end">
              <button
                onClick={closeDetailModal}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default ManagePage;