"use client";

import { useState } from "react";
import Image from "next/image";
import LoginModal from "@/components/LoginModal";

interface AccountType {
  id: string;
  title: string;
  description: string;
  bgColor: string;
  icon: string;
}

const accountTypes: AccountType[] = [
  {
    id: "doanh-nghiep",
    title: "Tài khoản cấp bởi Cổng dịch vụ công quốc gia dành cho Doanh nghiệp/Tổ chức",
    description: "",
    bgColor: "bg-orange-50",
    icon: "/images/quoc_huy.svg",
  },
  {
    id: "cong-dan",
    title: "Tài khoản Định danh điện tử cấp bởi Bộ Công an dành cho Công dân",
    description: "",
    bgColor: "bg-white",
    icon: "/images/logo_bca.png",
  },
  {
    id: "to-chuc",
    title: "Tài khoản Định danh điện tử cấp bởi Bộ Công an dành cho Tổ chức, doanh nghiệp",
    description: "",
    bgColor: "bg-white",
    icon: "/images/logo_bca.png",
  },
];

export default function LoginPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAccountType, setSelectedAccountType] = useState("");

  const handleAccountSelect = (accountId: string) => {
    setSelectedAccountType(accountId);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-8 px-4">
      {/* Header with emblem */}
      <div className="flex flex-col items-center mb-6">
        <div className="w-16 h-16 mb-4 flex items-center justify-center">
          <Image
            src="/images/quoc_huy.svg"
            alt="Quốc huy Việt Nam"
            width={56}
            height={56}
            className="object-contain"
          />
        </div>

        {/* Title */}
        <h1 className="text-2xl md:text-3xl font-bold text-red-700 tracking-wide text-center">
          CỔNG DỊCH VỤ CÔNG QUỐC GIA
        </h1>
        <p className="text-gray-600 italic mt-2 text-center">
          Kết nối, cung cấp thông tin và dịch vụ công mọi lúc, mọi nơi
        </p>
      </div>

      {/* Main card */}
      <div className="w-full max-w-2xl bg-white rounded-lg shadow-md p-8">
        {/* Login title */}
        <h2 className="text-xl font-semibold text-gray-800 text-center mb-2 border-b border-gray-200 pb-4">
          Đăng nhập
        </h2>

        <p className="text-red-500 text-center mb-6 text-sm">
          Chọn loại tài khoản bạn muốn sử dụng đăng nhập
          <br />
          Cổng dịch vụ công Quốc Gia
        </p>

        {/* Account type buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {accountTypes.map((account) => (
            <button
              key={account.id}
              onClick={() => handleAccountSelect(account.id)}
              className={`${account.bgColor} border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow flex flex-col items-center text-center min-h-[160px]`}
            >
              <div className="w-16 h-16 mb-3 flex items-center justify-center shrink-0">
                <Image
                  src={account.icon}
                  alt=""
                  width={56}
                  height={56}
                  className="object-contain"
                />
              </div>
              <span className="text-sm text-gray-700 leading-tight">
                {account.title}
              </span>
            </button>
          ))}
        </div>

        {/* System notification */}
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
          <p className="font-semibold text-gray-800 italic mb-1">
            THÔNG BÁO TỪ HỆ THỐNG:
          </p>
          <p className="text-sm text-gray-700">
            Khi đăng nhập các thông tin cá nhân (Họ và tên, ngày sinh, giới
            tính, số điện thoại,...) được đồng bộ từ VNeID sang Cổng Dịch vụ
            công Quốc gia để phục vụ giải quyết TTHC
          </p>
        </div>
      </div>

      {/* Login Modal */}
      <LoginModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        accountType={selectedAccountType}
      />
    </div>
  );
}
