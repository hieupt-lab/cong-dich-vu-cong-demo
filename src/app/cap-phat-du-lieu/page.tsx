"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import QRCode from "qrcode";

export default function CapPhatDuLieuPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const initialFormData = {
    citizenIdentify: "",
    fullName: "",
    currentAddress: "",
    dateOfBirth: "",
    ethnic: "",
    expiryDate: "",
    gender: "",
    issuedDate: "",
    nationality: "",
    permanentAddress: "",
    placeOfBirth: "",
    placeOfOrigin: "",
    religion: "",
  };
  const [formData, setFormData] = useState(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [jwtLink, setJwtLink] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const API_URL = "https://api-dev.ndakey.vn/wallet/api/v1/wallet/object";
  const HOLDER_DID =
    "did:nda:testnet:0x2ad52f5c8f03a205f6fed2130a137e8b35e36883";
  const ISSUER_DID =
    "did:nda:testnet:0xe71963787f8d5e328cd12b7a78b0d26062e1f31e";
  const NOW = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
  const VALID_UNTIL = "2030-01-15T00:00:00Z";

  useEffect(() => {
    // Kiểm tra đăng nhập
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!isLoggedIn) {
      router.push("/");
    } else {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (jwtLink) {
      QRCode.toDataURL(jwtLink, { width: 256 }).then(setQrDataUrl);
    } else {
      setQrDataUrl("");
    }
  }, [jwtLink]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    // Chỉ đưa vào credentialSubject các trường có giá trị (đã trim)
    const raw: Record<string, string> = {
      citizenIdentify: formData.citizenIdentify,
      fullName: formData.fullName,
      currentAddress: formData.currentAddress,
      dateOfBirth: formData.dateOfBirth,
      ethnic: formData.ethnic,
      expiryDate: formData.expiryDate,
      gender: formData.gender,
      issuedDate: formData.issuedDate,
      nationality: formData.nationality,
      permanentAddress: formData.permanentAddress,
      placeOfBirth: formData.placeOfBirth,
      placeOfOrigin: formData.placeOfOrigin,
      religion: formData.religion,
    };
    const credentialSubject: Record<string, string> = {};
    for (const [key, value] of Object.entries(raw)) {
      if (value != null && String(value).trim() !== "") {
        credentialSubject[key] = String(value).trim();
      }
    }

    const payload = {
      holderDID: HOLDER_DID,
      vcData: {
        "@context": ["https://www.w3.org/ns/credentials/v2"],
        credentialSubject,
        id: "urn:uuid:195e376f-c3db-4f79-a286-2deecf7710dd",
        issuer: ISSUER_DID,
        proof: {
          created: NOW,
          cryptosuite: "ecdsa-rdfc-2019",
          proofPurpose: "assertionMethod",
          proofValue:
            "e712cbbb50c4dc810442f35669be39b104bd14b270fd48fd4e1e471e05686a5a6bc75f0731f3949ea05f98eefec618ba3f6d1907173aed1479a08456008c5c2800",
          type: "DataIntegrityProof",
          verificationMethod: `${ISSUER_DID}#key-1`,
        },
        type: "IdentifyCredential",
        validFrom: NOW,
        validUntil: VALID_UNTIL,
      },
    };

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(
          (json as { message?: string }).message ||
            `Lỗi ${res.status}: ${res.statusText}`
        );
      }

      const jwt = (json as { data?: { jwtLink?: string } }).data?.jwtLink;
      if (jwt) {
        setJwtLink(jwt);
      }
      setSubmitSuccess(true);
      setFormData(initialFormData);
      setTimeout(() => setSubmitSuccess(false), 3000);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Có lỗi xảy ra khi gửi dữ liệu."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("accountType");
    router.push("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo placeholder */}
            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-400 text-xs">
              <Image
                src="/images/quoc_huy.svg"
                alt="Quốc huy Việt Nam"
                width={56}
                height={56}
                className="object-contain"
              />
            </div>
            <div>
              <h1 className="text-lg font-bold text-red-700">
                CỔNG DỊCH VỤ CÔNG QUỐC GIA
              </h1>
              <p className="text-xs text-gray-500 italic">
                Kết nối, cung cấp thông tin và dịch vụ công mọi lúc, mọi nơi
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
          >
            Đăng xuất
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-2xl mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-semibold text-gray-800 text-center mb-6 border-b border-gray-200 pb-4">
            Cấp phát dữ liệu
          </h2>

          {submitSuccess && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-700 text-center font-medium">
                ✓ Tạo VC thành công!
              </p>
            </div>
          )}

          {jwtLink && (
            <div className="mb-6 p-6 bg-gray-50 rounded-lg border border-gray-200 flex flex-col items-center gap-4">
              <p className="text-sm font-medium text-gray-700">
                Quét mã QR hoặc thêm vào Google Wallet
              </p>
              <div className="w-64 h-64 bg-white rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                {qrDataUrl ? (
                  <Image
                    src={qrDataUrl}
                    alt="QR Code Google Wallet"
                    width={256}
                    height={256}
                    className="w-full h-full object-contain"
                    unoptimized
                  />
                ) : (
                  <span className="text-gray-400 text-sm">Đang tạo mã QR...</span>
                )}
              </div>
              <a
                href={jwtLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center px-6 py-3 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors"
              >
                Add to Google Wallet
              </a>
            </div>
          )}

          {submitError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-center text-sm">{submitError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Row: Họ tên + CCCD (bắt buộc) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
                  Họ và tên <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Nhập họ và tên"
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-gray-800 text-sm"
                  required
                />
              </div>
              <div>
                <label htmlFor="citizenIdentify" className="block text-sm font-medium text-gray-700 mb-1">
                  Số CCCD <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="citizenIdentify"
                  name="citizenIdentify"
                  value={formData.citizenIdentify}
                  onChange={handleChange}
                  placeholder="Nhập số CCCD"
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-gray-800 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="currentAddress" className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ</label>
              <textarea
                id="currentAddress"
                name="currentAddress"
                value={formData.currentAddress}
                onChange={handleChange}
                placeholder="Nhập địa chỉ"
                rows={2}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-gray-800 text-sm resize-none"
              />
            </div>

            {/* Row: Ngày sinh + Dân tộc + Giới tính + Quốc tịch */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700 mb-1">Ngày sinh</label>
                <input type="text" id="dateOfBirth" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} placeholder="1990-05-20" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-800 text-sm" />
              </div>
              <div>
                <label htmlFor="ethnic" className="block text-sm font-medium text-gray-700 mb-1">Dân tộc</label>
                <input type="text" id="ethnic" name="ethnic" value={formData.ethnic} onChange={handleChange} placeholder="Kinh" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-800 text-sm" />
              </div>
              <div>
                <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">Giới tính</label>
                <input type="text" id="gender" name="gender" value={formData.gender} onChange={handleChange} placeholder="Nam" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-800 text-sm" />
              </div>
              <div>
                <label htmlFor="nationality" className="block text-sm font-medium text-gray-700 mb-1">Quốc tịch</label>
                <input type="text" id="nationality" name="nationality" value={formData.nationality} onChange={handleChange} placeholder="Việt Nam" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-800 text-sm" />
              </div>
            </div>

            {/* Row: Nơi sinh + Quê quán + Tôn giáo */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="placeOfBirth" className="block text-sm font-medium text-gray-700 mb-1">Nơi sinh</label>
                <input type="text" id="placeOfBirth" name="placeOfBirth" value={formData.placeOfBirth} onChange={handleChange} placeholder="Hà Nội" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-800 text-sm" />
              </div>
              <div>
                <label htmlFor="placeOfOrigin" className="block text-sm font-medium text-gray-700 mb-1">Quê quán</label>
                <input type="text" id="placeOfOrigin" name="placeOfOrigin" value={formData.placeOfOrigin} onChange={handleChange} placeholder="Hà Nội" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-800 text-sm" />
              </div>
              <div>
                <label htmlFor="religion" className="block text-sm font-medium text-gray-700 mb-1">Tôn giáo</label>
                <input type="text" id="religion" name="religion" value={formData.religion} onChange={handleChange} placeholder="Không" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-800 text-sm" />
              </div>
            </div>

            <div>
              <label htmlFor="permanentAddress" className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ thường trú</label>
              <textarea id="permanentAddress" name="permanentAddress" value={formData.permanentAddress} onChange={handleChange} placeholder="123 Đường ABC, Phường XYZ, Quận 1, TP.HCM" rows={2} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-800 text-sm resize-none" />
            </div>

            {/* Row: Ngày cấp + Ngày hết hạn */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="issuedDate" className="block text-sm font-medium text-gray-700 mb-1">Ngày cấp</label>
                <input type="text" id="issuedDate" name="issuedDate" value={formData.issuedDate} onChange={handleChange} placeholder="2020-01-15" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-800 text-sm" />
              </div>
              <div>
                <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700 mb-1">Ngày hết hạn</label>
                <input type="text" id="expiryDate" name="expiryDate" value={formData.expiryDate} onChange={handleChange} placeholder="2030-01-15" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-800 text-sm" />
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Đang xử lý...
                </>
              ) : (
                "Tạo dữ liệu cấp phát"
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
