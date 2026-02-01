import React from 'react';
import type { PageType } from '../App';

interface NavbarProps {
  currentPage: PageType;
  setCurrentPage: (page: PageType) => void;
}

/**
 * 导航栏组件
 * 实现网站导航功能，包含品牌标识和导航链接
 */
const Navbar: React.FC<NavbarProps> = ({ currentPage, setCurrentPage }) => {
  return (
    <nav className="bg-white shadow-md fixed top-0 left-0 right-0 z-10 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-blue-600 flex items-center">
              <span className="bg-blue-600 text-white rounded-md p-1 mr-2">S</span>
              SmileX
            </h1>
            <span className="ml-2 text-gray-600 hidden sm:inline">Web3数据集市</span>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setCurrentPage('upload')}
              className={`px-4 py-2 rounded-md font-medium transition-all duration-200 ${currentPage === 'upload' ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-gray-300 text-gray-700 hover:bg-gray-100'}`}
            >
              上传数据
            </button>
            <button 
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md font-medium hover:bg-gray-100 transition-all duration-200"
            >
              浏览数据
            </button>
            <button 
              onClick={() => setCurrentPage('manage')}
              className={`px-4 py-2 rounded-md font-medium transition-all duration-200 ${currentPage === 'manage' ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-gray-300 text-gray-700 hover:bg-gray-100'}`}
            >
              我的数据
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
