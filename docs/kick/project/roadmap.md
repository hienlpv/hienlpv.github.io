# Roadmap

<!-- The feature kicks, in order. The first row is Foundation: sign-in, database, deployment and one flow running
     end to end. Feature starts with a short key, a colon and the plain title; After lists the keys it waits for;
     Days is min–likely–max (or one number); Confidence is low, medium or high; Kick names the feature kick that
     implements the row once it exists. Keep the table heading and the column names as they are. -->

## Features

| Feature | After | Days (min–likely–max) | Confidence | Basis | Release | Kick |
| --- | --- | --- | --- | --- | --- | --- |
| foundation: Nền móng: script sinh hai trang (English và Tiếng Việt) từ một tệp nội dung, khuôn, CSS theo quy tắc đã chốt, bài kiểm tra bắt lỗi quên chạy script và kiểm các địa chỉ cũ còn trả 200 | | 1–1.5–2.5 | medium | Hosting sẵn có; script nhỏ không thư viện ngoài; chưa nhúng phông Inter có bộ chữ Việt lần nào | MVP | |
| shots: Ảnh chụp thật của hai app, cắt thanh trạng thái và rà thông tin riêng | | 0.5–1–1.5 | high | Cả hai app đã cài trên điện thoại của Hien, chụp bằng adb | MVP | |
| home: Trang chủ: đầu trang giới thiệu, hai thẻ app, nút "Xin tham gia thử", liên kết CCA-F, nút chuyển ngôn ngữ, bản tiếng Việt | foundation, shots | 2–3–4.5 | medium | Một màn hình, hai ngôn ngữ; bố cục chưa dựng mẫu lần nào | MVP | |
| privacy: Mục "Quyền riêng tư" tóm tắt từ các chính sách có sẵn, hai ngôn ngữ | foundation | 0.5–1–2 | medium | Cần đọc ba chính sách và không viết điều khoản mới | MVP | |
| launch: Đưa lên, kiểm mọi địa chỉ đã đăng ký, thử trên điện thoại thật ở 360 px | home, privacy | 0.5–0.5–1 | high | Đẩy lên nhánh chính, Pages dựng lại trong khoảng một phút | MVP | |
| appads: Tệp app-ads.txt ở gốc trang khi Nano Remote lên Play | | 0.2–0.3–0.5 | medium | Một tệp văn bản; chờ AdMob liên kết với cửa hàng | R2 | |
| joinlist: Mở đợt thử Nano Remote cho mọi người (nhóm Google) rồi đổi nút thành "Tham gia thử" | home | 0.3–0.5–1 | low | Cần Hien lập nhóm Google và đổi cài đặt đợt thử trong Play Console | R2 | |
| apppages: Trang riêng cho từng app (ảnh, tính năng, câu hỏi thường gặp) | launch | 2–3–5 | low | Hai app; chất liệu của Plopsy còn đổi | R2 | |
