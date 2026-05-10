KẾ HOẠCH DỰ ÁN: HỆ THỐNG SCAN VÀ TRÍCH XUẤT DỮ LIỆU PHIẾU ĐĂNG KÝ DỰ TUYỂN

1. TỔNG QUAN DỰ ÁN

Mục tiêu: Xây dựng hệ thống số hóa phiếu đăng ký dự tuyển đại học.
User Story cốt lõi: "Là một nhân viên tuyển sinh, tôi cần một ứng dụng trên điện thoại để chụp/scan ảnh phiếu tuyển sinh, sau đó tự động đồng bộ lên hệ thống. Trên ứng dụng admin (máy tính), tôi có thể xem lại ảnh gốc đối chiếu với dữ liệu AI đã trích xuất, chỉnh sửa nếu AI nhận diện sai, và cuối cùng xuất danh sách ra file Excel, CSV hoặc JSON để xử lý tiếp."

Kiến trúc hệ thống đề xuất:

Mobile App (iOS/Android): Dùng để scan thông minh tự động bắt các điểm của 1 tài liệu A4 ( YOLO dêtced), căn chỉnh ảnh và upload.

Backend Server & AI Engine: Nhận ảnh, xử lý xử lý ảnh, trích xuất OCR/OMR chữ viết tay tiếng Việt, lưu trữ dữ liệu.

Admin Web App: Giao diện quản lý trên PC để đối soát (Human-in-the-loop) và xuất file.

2. KẾ HOẠCH THỰC HIỆN CHI TIẾT THEO CHỨC NĂNG

GIAI ĐOẠN 1: Phân tích & Chuẩn bị dữ liệu (Tuần 1 - 2)

Trước khi code, AI cần được "dạy" cấu trúc của tờ phiếu này.

Định nghĩa cấu trúc dữ liệu (Data Schema):

Mapping chính xác tọa độ (bounding boxes) của từng trường thông tin trên template trắng (Ví dụ: [Họ và tên] nằm ở tọa độ x,y; [Giới tính] có 2 ô checkbox ở tọa độ a,b).

Xây dựng file cấu trúc JSON chuẩn cho dữ liệu đầu ra.

Thu thập Data: Thu thập khoảng 100 - 500 mẫu phiếu đã điền tay (như ảnh 2) để làm tập dữ liệu test cho AI.

GIAI ĐOẠN 2: Xây dựng AI Engine & Xử lý ảnh (Tuần 3 - 6) -> Core của dự án

User Story: "Là hệ thống, tôi cần trích xuất chính xác chữ viết tay :”tiếng việt” và các ô tick chọn vào đúng các trường dữ liệu tương ứng."

Chức năng 2.1: Tiền xử lý ảnh (Image Preprocessing)

Tự động xoay ảnh cho thẳng (Deskewing).

Cắt ảnh theo 4 góc của tờ giấy (Document Cropping).

Tăng cường độ tương phản, khử nhiễu, làm mờ nếp gấp giấy để chữ nổi bật hơn.

Chức năng 2.2: Khớp biểu mẫu (Form Registration)

Áp ảnh vừa chụp lên template chuẩn để xác định chính xác các vùng cần cắt (Cropping zones).

Chức năng 2.3: Nhận dạng chữ viết tay (Handwritten Vietnamese OCR)

Cắt từng vùng ảnh (Họ tên, ngày sinh, địa chỉ...) đưa qua mô hình OCR.

Công nghệ đề xuất: Sử dụng các API mạnh như Google Cloud Vision API (rất tốt cho tiếng Việt viết tay) hoặc tự huấn luyện các model mã nguồn mở như VietOCR, TrOCR.

Chức năng 2.4: Nhận dạng đánh dấu (OMR - Optical Mark Recognition)

Nhận diện các ô vuông (Giới tính, Hình thức xét tuyển...). Phân tích xem ô đó có bị tick/đánh dấu hay không (dựa trên mật độ điểm ảnh).

Chức năng 2.5: Xử lý ngoại lệ (Exception Handling)

Xây dựng logic bỏ qua các vùng bị gạch chéo lớn (như chữ K che toàn bộ bảng điểm ở ảnh 2).

GIAI ĐOẠN 3: Phát triển Backend & API (Tuần 5 - 7)

User Story: "Là ứng dụng, tôi cần một máy chủ để lưu trữ ảnh, lưu dữ liệu trích xuất và đồng bộ giữa Mobile và PC."

Chức năng 3.1: API Quản lý ảnh: Nhận ảnh từ Mobile, lưu trữ (AWS S3, Cloudinary hoặc Local Storage), trả về URL.

Chức năng 3.2: API AI Processing: Nhận lệnh xử lý ảnh, gọi sang AI Engine, lưu kết quả JSON vào Database (PostgreSQL/MongoDB).

Chức năng 3.3: API Quản lý dữ liệu: Lấy danh sách phiếu, cập nhật/chỉnh sửa thông tin phiếu.

GIAI ĐOẠN 4: Phát triển Mobile App - Scanner (Tuần 6 - 8)

User Story: "Là người dùng, tôi cần một app điện thoại chụp ảnh sắc nét, nhận diện được góc tờ giấy để ảnh không bị méo."

Chức năng 4.1: Camera Scanner: * Tích hợp SDK scan tài liệu (tự động nhận diện cạnh tờ giấy, tự động chụp khi ổn định).

Cho phép người dùng tự kéo 4 góc nếu app nhận diện sai.

Chức năng 4.2: Upload & Sync: * Gửi ảnh lên Server ngay sau khi scan.

Hiển thị trạng thái: "Đang tải lên", "Đang xử lý AI", "Đã đồng bộ".

Giao diện lịch sử các phiếu đã scan trong ngày.

GIAI ĐOẠN 5: Phát triển Admin Web App (Tuần 7 - 9)

User Story: "Là Admin, tôi cần kiểm tra lại kết quả AI làm có đúng không, và xuất dữ liệu ra file."

Chức năng 5.1: Bảng điều khiển (Dashboard)

Hiển thị danh sách các phiếu đã scan, kèm trạng thái (Cần kiểm tra, Đã duyệt).

Chức năng 5.2: Màn hình Đối soát (Verification Interface) - RẤT QUAN TRỌNG

UI chia đôi màn hình: Nửa trái hiển thị ảnh scan gốc có thể zoom in/out. Nửa phải là một Web Form chứa dữ liệu AI đã trích xuất.

Khi Admin click vào trường "Họ và tên" trên Form, nửa trái sẽ tự động highlight vùng ảnh chứa chữ "Họ và tên" để Admin dễ nhìn và sửa lỗi sai (nếu có).

Chức năng 5.3: Xuất dữ liệu (Export Module)

Bộ lọc: Chọn ngày tháng, chọn trạng thái phiếu.

Nút Export với 3 tùy chọn định dạng: .XLSX (Excel), .CSV, và .JSON.

GIAI ĐOẠN 6: Kiểm thử & Tối ưu (Tuần 10 - 11)

UAT (User Acceptance Testing): Cho người dùng thử scan các phiếu viết tay "xấu", viết nhòe, điều kiện ánh sáng kém.

Tối ưu độ chính xác OCR: Thêm các rules (ví dụ: trường CCCD chỉ được có số và độ dài 12 ký tự, nếu AI ra chữ cái thì tự động cảnh báo lỗi đỏ để Admin chú ý).

3. CÔNG NGHỆ ĐỀ XUẤT (Tech Stack)

Mobile App: Flutter hoặc React Native (để build được cả iOS & Android nhanh chóng). Thư viện scan: OpenCV hoặc các thư viện Document Scanner có sẵn.

Backend: Python (FastAPI/Flask) hoặc Node.js. Python rất phù hợp vì dễ tích hợp với các thư viện AI/Image Processing.

AI/Xử lý ảnh: OpenCV (tiền xử lý, cắt ảnh), Google Cloud Vision API (nhận dạng chữ viết tay tốt nhất hiện nay) hoặc tự build model với VietOCR.

Web Admin: ReactJS, VueJS hoặc NextJS. TailwindCSS cho giao diện.

Database: PostgreSQL (quản lý quan hệ dữ liệu) hoặc MongoDB (lưu trữ JSON linh hoạt).