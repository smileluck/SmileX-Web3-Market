/**
 * 应用主组件
 * 实现页面路由和导航功能
 */

import React, { useState } from 'react';
import HomePage from './pages/HomePage';
import UploadPage from './pages/UploadPage';
import ManagePage from './pages/ManagePage';

// 页面类型
type PageType = 'home' | 'upload' | 'manage';

// 导航属性
interface NavigationProps {
  currentPage: PageType;
  setCurrentPage: (page: PageType) => void;
}

// 导出导航属性类型
export type { PageType, NavigationProps };

const App: React.FC = () => {
  // 当前页面状态
  const [currentPage, setCurrentPage] = useState<PageType>('home');

  // 渲染当前页面
  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage currentPage={currentPage} setCurrentPage={setCurrentPage} />;
      case 'upload':
        return <UploadPage currentPage={currentPage} setCurrentPage={setCurrentPage} />;
      case 'manage':
        return <ManagePage currentPage={currentPage} setCurrentPage={setCurrentPage} />;
      default:
        return <HomePage currentPage={currentPage} setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="App">
      {renderPage()}
    </div>
  );
};

export default App;