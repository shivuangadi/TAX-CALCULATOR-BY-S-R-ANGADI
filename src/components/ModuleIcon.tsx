import React from 'react';
import {
  Bell,
  FileCheck2,
  FileSpreadsheet,
  FolderLock,
  LayoutDashboard,
  ReceiptIndianRupee,
  Settings,
  ShieldCheck,
  UserCircle,
  Wallet,
} from 'lucide-react';
import type { ModuleId } from '../types';

interface ModuleIconProps {
  moduleId: ModuleId;
  className?: string;
}

export const ModuleIcon: React.FC<ModuleIconProps> = ({
  moduleId,
  className = 'w-[18px] h-[18px]',
}) => {
  switch (moduleId) {
    case 'dashboard':
      return <LayoutDashboard className={className} />;
    case 'annual_salary':
      return <Wallet className={className} />;
    case 'income_tax':
      return <ReceiptIndianRupee className={className} />;
    case 'form_16':
      return <FileCheck2 className={className} />;
    case 'bulk_tax':
      return <FileSpreadsheet className={className} />;
    case 'my_documents':
      return <FolderLock className={className} />;
    case 'my_profile':
      return <UserCircle className={className} />;
    case 'settings':
      return <Settings className={className} />;
    case 'admin_dashboard':
      return <ShieldCheck className={className} />;
    default:
      return <Bell className={className} />;
  }
};
