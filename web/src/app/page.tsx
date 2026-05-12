"use client";

import Link from "next/link";

export default function Home() {
  return (
    <div className="landing">
      <section className="hero">
        <div className="hero-badge">ScanDocument v1.0</div>
        <h1 className="hero-title">
          Số hoá tài liệu <br />
          <span className="hero-highlight">thông minh & tự động</span>
        </h1>
        <p className="hero-desc">
          Chụp tài liệu trên điện thoại, OCR nhận dạng tự động, đối soát và xuất dữ liệu
          nhanh chóng. Giải pháp toàn diện cho việc số hoá giấy tờ.
        </p>
        <div className="hero-actions">
          <Link href="/admin" className="btn-primary" style={{ display: "inline-block", textDecoration: "none", padding: "12px 32px", fontSize: "15px" }}>
            Mở bảng đối soát
          </Link>
          <Link href="/admin/template-editor" className="btn-outline" style={{ display: "inline-block", textDecoration: "none", padding: "12px 32px", fontSize: "15px" }}>
            Thiết kế template
          </Link>
        </div>
      </section>

      <section className="features">
        <div className="card feature-card">
          <div className="feature-icon feature-icon-blue">📷</div>
          <h3 className="feature-title">Chụp tài liệu</h3>
          <p className="feature-desc">
            Tự động phát hiện biên tài liệu, chụp hàng loạt với chế độ auto-capture
            thông minh trên điện thoại.
          </p>
        </div>

        <div className="card feature-card">
          <div className="feature-icon feature-icon-green">🔍</div>
          <h3 className="feature-title">OCR tự động</h3>
          <p className="feature-desc">
            Nhận dạng chữ viết, đánh dấu ô tick, trích xuất dữ liệu từ form mẫu
            bằng AI và OpenCV.
          </p>
        </div>

        <div className="card feature-card">
          <div className="feature-icon feature-icon-red">✅</div>
          <h3 className="feature-title">Đối soát nhanh</h3>
          <p className="feature-desc">
            Kiểm tra kết quả OCR, chỉnh sửa trực tiếp, cảnh báo lỗi tự động.
            Xuất dữ liệu ra CSV, XLSX, JSON.
          </p>
        </div>
      </section>

      <style jsx>{`
        .landing {
          max-width: 1000px;
          margin: 0 auto;
        }
        .hero {
          text-align: center;
          padding: var(--space-8) 0 60px;
        }
        .hero-badge {
          display: inline-block;
          background: var(--color-primary-light);
          color: var(--color-primary);
          padding: var(--space-1) var(--space-4);
          border-radius: 100px;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: var(--space-5);
        }
        .hero-title {
          font-size: 40px;
          font-weight: 700;
          line-height: 1.2;
          color: var(--color-text-primary);
          margin: 0 0 var(--space-5);
        }
        .hero-highlight {
          color: var(--color-primary);
        }
        .hero-desc {
          font-size: 16px;
          color: var(--color-text-secondary);
          line-height: 1.7;
          max-width: 560px;
          margin: 0 auto var(--space-6);
        }
        .hero-actions {
          display: flex;
          gap: var(--space-4);
          justify-content: center;
          flex-wrap: wrap;
        }
        .features {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-6);
          padding-bottom: 60px;
        }
        .feature-card {
          text-align: center;
          cursor: default;
        }
        .feature-icon {
          width: 56px;
          height: 56px;
          border-radius: var(--border-radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          margin: 0 auto var(--space-4);
        }
        .feature-icon-blue { background: var(--color-primary-light); }
        .feature-icon-green { background: var(--color-success-light); }
        .feature-icon-red { background: var(--color-danger-light); }
        .feature-title {
          font-size: 16px;
          font-weight: 700;
          color: var(--color-text-primary);
          margin: 0 0 var(--space-2);
        }
        .feature-desc {
          font-size: 13px;
          color: var(--color-text-secondary);
          line-height: 1.6;
          margin: 0;
        }
        @media (max-width: 768px) {
          .hero-title { font-size: 28px; }
          .features { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
