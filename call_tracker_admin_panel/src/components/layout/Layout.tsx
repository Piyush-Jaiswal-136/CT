import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
interface LayoutProps {
  children: React.ReactNode;
}
const Layout: React.FC<LayoutProps> = ({
  children
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  return <div className="flex h-screen bg-gray-50">
    <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
    <div className="flex flex-col flex-1 overflow-hidden">
      <Navbar toggleSidebar={toggleSidebar} />
      <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
    </div>
  </div>;
};
export default Layout;