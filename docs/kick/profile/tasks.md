# Trang giới thiệu cá nhân — tasks

<!-- Task starts with a short key, a colon and the plain title; add "(probe)" for throw-away work. After lists the
     keys a task waits for (empty: it can start any time). Days is min–likely–max, or one number. Confidence is
     low, medium or high; Basis says what the number rests on. Status is todo, doing or done. Keep the table
     heading and the column names as they are (kick reads them); the cells may be in any language. -->

## Tasks

| Task | Done when | After | Days (min–likely–max) | Confidence | Basis | Status |
| --- | --- | --- | --- | --- | --- | --- |
| base: Nền móng: thư mục nguồn, script sinh `index.html` và `vi/index.html` từ một tệp nội dung, `.gitattributes`, bài kiểm tra "tệp đã lưu khớp script" | chạy script ra hai trang khung; sửa nội dung mà không chạy lại thì bài kiểm tra đỏ; thư mục `nanoremote/`, `plopsy/`, `cca-f/` không bị đụng | | 0.5–0.8–1.5 | medium | script nhỏ không thư viện ngoài; làm tương tự ở Plopsy (hình sinh bằng mã, có bài kiểm tra lệch) | done |
| font: Phông Inter có đủ dấu tiếng Việt, nhúng sẵn kèm giấy phép (probe) | một tiêu đề và một đoạn dài tiếng Việt hiện đủ dấu, không lệch dòng ở 360 px; trang không gọi mạng ngoài; câu trả lời ghi vào "Technical risks" | base | 0.3–0.5–1 | medium | chưa nhúng phông có bộ chữ Việt lần nào ở dự án này | done |
| look: Khuôn trang và CSS theo quy tắc đã chốt, một trang mẫu với chữ thật (chưa có ảnh) | trang mẫu đạt các quy tắc đo được (màu, tương phản từng cặp, kích thước chạm, không `<script>` và không tải từ ngoài) | base, font | 0.8–1.2–2 | medium | giá trị lấy sẵn từ hệ Cal.com; bố cục chưa dựng mẫu lần nào | done |
| shots: Ảnh chụp thật của hai app, cắt thanh trạng thái, WebP không quá 150 KB, đặt ở `assets/` | mỗi app có ít nhất hai ảnh; không còn giờ, pin hay tên TV trong ảnh; có `alt` hai ngôn ngữ | | 0.5–1–1.5 | high | đã chụp được bằng adb; còn cắt và nén | done |
| mail: Nút xin tham gia thử mở được thư có tiêu đề và nội dung soạn sẵn (probe) | thử trên điện thoại Android và máy tính: thư mở ra đúng người nhận, đúng tiêu đề; email hiện thành chữ cạnh nút; câu trả lời ghi vào "Technical risks" | base | 0.2–0.3–0.5 | medium | chưa thử mailto với dấu tiếng Việt trong tiêu đề | done |
| cards: Hai thẻ app: tên, mô tả hai ngôn ngữ, trạng thái đổi một chỗ, ảnh, liên kết chính sách | đổi `status` của một app trong tệp nội dung rồi chạy script thì nút và chữ đổi theo ở cả hai trang; liên kết chính sách mở đúng trang đã đăng ký | look, shots, mail | 0.8–1.2–2 | medium | bốn trạng thái đã chốt; bố cục thẻ chưa dựng mẫu | done |
| home: Trang chủ ghép đủ: đầu trang giới thiệu, thẻ, liên kết CCA-F, nút chuyển ngôn ngữ, bản tiếng Việt, `<title>`, mô tả, Open Graph, biểu tượng tab, `hreflang` | hai trang đủ nội dung theo brief, tiếng Anh ở `/` và tiếng Việt ở `/vi/`; bài kiểm tra tìm đủ các thẻ meta | cards | 1–1.5–2.5 | medium | nội dung chữ do tôi đề xuất, Hien duyệt | done |
| privacy: Mục "Quyền riêng tư" tóm tắt từ các chính sách có sẵn, hai ngôn ngữ, kiểm ngày cập nhật | mỗi app có vài câu tóm tắt đúng với chính sách; bài kiểm tra so ngày cập nhật với chính sách và đỏ khi lệch; không điều khoản mới | look | 0.5–1–2 | medium | cần đọc ba chính sách; không viết thêm điều khoản | done |
| review: Hien xem bản dựng và nhận xét, tối đa hai vòng, sửa theo | Hien nói bản dựng ổn sau không quá hai vòng; mỗi nhận xét có phân loại làm ngay, để sau hoặc không | home, privacy | 0.5–1–2 | low | giao diện chưa được dựng mẫu, nên vòng đầu có thể đổi nhiều | done |
| launch: Đưa lên nhánh chính, kiểm mọi địa chỉ đã đăng ký, thử trên điện thoại thật | mọi địa chỉ trong "Must not break" trả 200; trang thử ở 360 px không cuộn ngang; Hien duyệt tay các quy tắc xem bằng mắt và ghi vào nhật ký | review | 0.5–0.5–1 | high | Pages dựng lại trong khoảng một phút | doing |
| plopsyweb: Bản thử web của Plopsy, đặt ở `plopsy/play/` của trang (bộ dựng không đụng thư mục này, nên không bị ghi đè) và dẫn từ thẻ Plopsy bằng nút "Chơi thử trên web" | bản web mở được từ thẻ trên điện thoại Android và iPhone qua Safari; chơi được một ván; ghi lại độ mượt, âm thanh, chỗ không có (quảng cáo, mua, rung); nút chỉ hiện khi bản web chạy được; mọi địa chỉ cũ vẫn trả 200 | launch | 1–2–3.5 | low | chưa xuất bản web lần nào; bộ xuất bản web đã có sẵn trong hình ảnh Docker của Plopsy nên không phải tải gì; độ mượt trên iPhone chưa đo | doing |

## Finished when

- Trang chủ tiếng Anh ở địa chỉ gốc và tiếng Việt ở `/vi/` chạy thật trên mạng; trên điện thoại ở 360 px thấy hai app và liên kết CCA-F, không cuộn ngang.
- Mọi địa chỉ trong "Must not break" của bản tóm tắt vẫn trả 200, kể cả trang chính sách của hai app, trang CCA-F và `/nanoremote/`.
- Mỗi app có ít nhất hai ảnh thật, không lộ thông tin riêng.
- Các quy tắc đo được của giao diện đều đạt; các quy tắc xem bằng mắt do Hien duyệt tay và ghi vào nhật ký.
- Mỗi nhận xét của Hien có phân loại; mỗi màn hình không quá hai vòng nhận xét; Hien nói "ổn".
- Bản thử web của Plopsy mở được từ thẻ và đã thử trên iPhone, hoặc ghi rõ lý do chưa chạy được và việc cần làm tiếp.
- Còn không quá hai điều chưa rõ: người trả lời thư xin tham gia thử, và quyền chép trang CCA-F.
