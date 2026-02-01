/**
 * 数据上传页组件
 * 实现文件上传、元数据填写、哈希生成和链上存证等功能
 */

import React, { useState } from 'react';
import { storageService } from '../services/storageService';
import { chainService } from '../services/chainService';
import { encryptionService } from '../services/encryptionService';
import { calculateFileHash } from '../utils/hashUtils';
import type { NavigationProps } from '../App';
import Navbar from '../components/Navbar';

const UploadPage: React.FC<NavigationProps> = ({ currentPage, setCurrentPage }) => {
  // 状态管理
  const [file, setFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState({
    title: '',
    description: '',
    category: '',
    tags: '',
    price: '',
  });
  const [isPublic, setIsPublic] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [error, setError] = useState('');

  // 处理文件选择
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  // 处理元数据变化
  const handleMetadataChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setMetadata(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // 处理上传
  const handleUpload = async () => {
    if (!file) {
      setError('请选择要上传的文件');
      return;
    }

    if (!metadata.title) {
      setError('请填写数据标题');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setError('');

    try {
      // 1. 计算文件哈希
      setUploadProgress(20);
      const fileHash = await calculateFileHash(file);

      // 2. 上传文件到存储服务
      setUploadProgress(40);
      const storageResult = await storageService.uploadFile(file, metadata);

      // 3. 加密文件
      setUploadProgress(60);
      const encryptedFile = await encryptionService.encryptFile(file, metadata, '0x1234567890abcdef', isPublic);

      // 4. 链上存证
      setUploadProgress(80);
      const certificate = await chainService.createCertificate(fileHash, metadata);

      // 5. 生成溯源链接
      setUploadProgress(100);
      const verificationLink = chainService.generateCertificateLink(certificate.id);

      // 保存上传结果
      setUploadResult({
        storage: storageResult,
        encrypted: encryptedFile,
        certificate,
        verificationLink,
      });

      console.log('Upload completed:', {
        storageResult,
        encryptedFile,
        certificate,
        verificationLink,
      });
    } catch (err) {
      console.error('Upload error:', err);
      setError('上传失败，请重试');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <div className="pt-16">

      {/* 主要内容 */}
      <main className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold mb-6">上传数据</h2>

        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-md mb-6">
            {error}
          </div>
        )}

        {uploadResult && (
          <div className="bg-green-100 text-green-700 p-4 rounded-md mb-6">
            <h3 className="font-semibold mb-2">上传成功！</h3>
            <p>存证ID: {uploadResult.certificate.id}</p>
            <p>溯源链接: <a href={uploadResult.verificationLink} className="text-blue-600 underline">{uploadResult.verificationLink}</a></p>
          </div>
        )}

        <div className="bg-white p-6 rounded-lg shadow-sm">
          {/* 文件上传 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              选择文件
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-md p-6 text-center">
              {file ? (
                <div>
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-gray-500">{Math.round(file.size / 1024)} KB</p>
                </div>
              ) : (
                <div>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-400 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="text-gray-500 mb-2">拖拽文件到此处或点击上传</p>
                  <input
                    type="file"
                    className="hidden"
                    id="file-upload"
                    onChange={handleFileChange}
                  />
                  <label
                    htmlFor="file-upload"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer"
                  >
                    选择文件
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* 元数据填写 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                标题 *
              </label>
              <input
                type="text"
                name="title"
                value={metadata.title}
                onChange={handleMetadataChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入数据标题"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                分类
              </label>
              <select
                name="category"
                value={metadata.category}
                onChange={handleMetadataChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">请选择分类</option>
                <option value="ai_training">AI训练数据</option>
                <option value="fine_tuning">模型微调数据</option>
                <option value="industry">行业专属数据</option>
                <option value="other">其他数据</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                描述
              </label>
              <textarea
                name="description"
                value={metadata.description}
                onChange={handleMetadataChange}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入数据描述"
              ></textarea>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                标签
              </label>
              <input
                type="text"
                name="tags"
                value={metadata.tags}
                onChange={handleMetadataChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入标签，用逗号分隔"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                价格 (积分)
              </label>
              <input
                type="number"
                name="price"
                value={metadata.price}
                onChange={handleMetadataChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入价格"
              />
            </div>
          </div>

          {/* 权限设置 */}
          <div className="mb-6">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">公开数据（任何人可访问）</span>
            </label>
          </div>

          {/* 上传进度 */}
          {uploading && (
            <div className="mb-6">
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-blue-600 h-2.5 rounded-full"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600 mt-2">上传进度: {uploadProgress}%</p>
            </div>
          )}

          {/* 上传按钮 */}
          <div className="flex justify-end">
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {uploading ? '上传中...' : '上传数据'}
            </button>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
};

export default UploadPage;