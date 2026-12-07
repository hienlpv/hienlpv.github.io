# Trang giới thiệu cá nhân — design

<!-- What this kick decides. A feature kick writes only what differs from docs/kick/project/design.md. -->

## Options considered

Câu hỏi: dựng trang chủ ra sao để đổi chữ hoặc trạng thái thẻ ở một chỗ, giữ hai ngôn ngữ và không làm hỏng các địa chỉ
đã đăng ký. Hosting không phải câu hỏi: GitHub Pages của repo này đã có sẵn, miễn phí.

| | A. Hai trang viết tay | B. Một trang, đổi ngôn ngữ bằng script | C. Một tệp nội dung và script nhỏ sinh hai trang |
| --- | --- | --- | --- |
| Là gì | `index.html` (English) và `vi/index.html` viết tay | một `index.html`, chữ hai thứ tiếng trong script | `content.json` (EN + VI) và `build.mjs` sinh `index.html` và `vi/index.html`; kết quả được lưu vào repo |
| Công (riêng phần dựng trang; cả việc xem bảng ước tính ở roadmap) | khoảng 1 ngày | khoảng 1 ngày | khoảng 1,5 ngày |
| Rủi ro | sửa hai nơi, dễ lệch ngôn ngữ | chữ nhấp nháy lúc tải, tiếng Việt khó được tìm thấy, hỏng khi script lỗi | sửa nội dung mà quên chạy lệnh thì trang chưa đổi (có bài kiểm tra bắt lỗi này) |
| Khó về sau | thêm app mới phải sửa hai nơi | tìm kiếm và chia sẻ đường dẫn tiếng Việt kém | cần Node khi sửa nội dung |

## Chosen solution

Phương án C. Trang tĩnh trên GitHub Pages hiện có (nhánh `main`, thư mục gốc), không máy chủ, không bước dựng trên
GitHub: script sinh hai trang chạy ở máy Hien (hoặc của tôi) và kết quả được lưu cùng repo.

## Architecture

```mermaid
flowchart LR
  C["Nội dung (content.json)\nEnglish + Tiếng Việt\ntên, mô tả, trạng thái thẻ, quyền riêng tư"] --> S["Script sinh trang (build.mjs)"]
  T["Khuôn trang + CSS thuần"] --> S
  P["Ảnh chụp app\n(đã cắt thanh trạng thái)"] --> S
  S --> E["/ (English)"]
  S --> V["/vi/ (Tiếng Việt)"]
  E & V --> G["GitHub Pages\nhienlpv.github.io"]
  X["Giữ nguyên:\n/nanoremote/privacy/ · /nanoremote/privacy/vi/\n/plopsy/privacy/ · /cca-f/"] --> G
```

- **Nội dung** (`site-src/content.json`): mỗi app có tên, mô tả hai ngôn ngữ, trạng thái (`coming-soon`, `request-join`,
  `join`, `get-it`), đường dẫn và ảnh; mục quyền riêng tư và phần giới thiệu Hien.
- **Script** (`site-src/build.mjs`, Node, không thư viện ngoài): đọc nội dung và khuôn, ghi `index.html` và
  `vi/index.html`. Một bài kiểm tra chạy script rồi so với tệp đã lưu; lệch thì đỏ.
- **Khuôn và CSS:** HTML và CSS thuần theo quy tắc ở "Design rules"; không script chạy trong trình duyệt khách.
- **Trạng thái thẻ** (một chỗ đổi trong `content.json`):

  | Mã | Chữ trong thẻ (EN / VI) | Nút làm gì |
  | --- | --- | --- |
  | `coming-soon` | Coming soon / Sắp ra mắt | không có nút; vẫn có liên kết chính sách |
  | `request-join` | Request to join the test / Xin tham gia thử | mở thư soạn sẵn gửi Hien, nhắc ghi email tài khoản Google; email hiện thành chữ cạnh nút |
  | `join` | Join the test / Tham gia thử | mở đường dẫn tham gia thử của Google Play (khi đợt thử mở cho mọi người) |
  | `get-it` | Get it on Google Play / Tải trên Google Play | mở trang app trên Google Play (khi đã công khai) |

- Script chỉ ghi `index.html` và `vi/index.html`; `.gitattributes` đặt `* text=auto eol=lf` để so sánh với tệp đã lưu không lệch do
  Windows đổi dòng. Các thư mục `nanoremote/`, `plopsy/`, `cca-f/` và tệp `app-ads.txt` (về sau) nằm ngoài script, không đụng
  tới; bài kiểm tra cũng kiểm các tệp đó không bị mất.
- Chính sách của hai app được chép thủ công từ repo app sang repo này; mục "Quyền riêng tư" ghi ngày "cập nhật" của từng
  chính sách đã tóm tắt, và bài kiểm tra so ngày đó với ngày trong chính sách để báo khi chính sách đổi mà tóm tắt chưa đổi.

## Screens

Chỉ có một màn hình, hai ngôn ngữ. Các trang chính sách quyền riêng tư và CCA-F là trang có sẵn.

```text
Khách (điện thoại):  Trang chủ → [Thẻ app → Chính sách quyền riêng tư của app]
                               → [Nano Remote: Xin tham gia thử → thư gửi Hien]
                               → [Mục Quyền riêng tư → từng chính sách]
                               → [Liên kết CCA-F → trang CCA-F]
                               → [Chuyển English ↔ Tiếng Việt]
------------------------- bản đầu ở trên, bản sau ở dưới -------------------------
Khách:               Thẻ app → Trang riêng của app (khi đủ chất liệu), đặt ở /apps/<tên>/ vì /nanoremote/ và
                     /plopsy/ bị ghi đè khi chép từ repo app
```

Thứ tự trên trang chủ, từ trên xuống: đầu trang (tên, một hai câu, email, GitHub, nút chuyển ngôn ngữ) → hai thẻ app →
mục Quyền riêng tư → CCA-F (một dòng liên kết) → chân trang tối.

## Data and API

Không có. Không máy chủ, không dữ liệu của khách, không cookie.

## Technical risks

| Rủi ro | Cách thử nhỏ | Trả lời |
| --- | --- | --- |
| Tiếng Việt hiện sai dấu hoặc lệch dòng với phông thay thế | thử một đoạn tiêu đề và một đoạn dài tiếng Việt với Inter (nhúng sẵn, có bộ chữ Việt), nửa giờ | Đã thử (2026-12-07) ở 360 px: Inter bản biến thiên (ba bộ chữ Latin, Latin mở rộng, Việt; tổng 143 KB, giấy phép OFL kèm theo) hiện đủ mọi dấu chồng (ế ệ ở ữ ằ ẫ ặ ợ ụ…), chữ Ứ ở dòng đầu không bị cắt với dòng cao 1,1; cả ba bộ đều tải được từ chính repo này, không gọi nơi khác |
| Sau khi đổi trang, địa chỉ cũ ngừng chạy | sau khi đẩy lên, gọi từng địa chỉ trong "Must not break" và kiểm mã 200 (nửa giờ; gom vào bài kiểm tra triển khai) | chưa biết |
| Ảnh chụp Nano Remote lộ thông tin riêng (giờ, pin, tên TV đã ghép) | cắt thanh trạng thái, rà từng ảnh trước khi đưa lên (nửa giờ) | chưa biết |
| Nút "Xin tham gia thử" không mở được thư trên máy khách không có ứng dụng thư | thử bấm trên Redmi và máy tính; email luôn hiện thành chữ ngay cạnh nút để khách chép (nửa giờ) | Đã thử (2026-12-07) trên Android: liên kết thư mở Gmail với đúng người nhận, tiêu đề và nội dung có đủ dấu tiếng Việt khi mã hóa theo chuẩn đường dẫn. Chưa thử trên máy tính và trên iPhone; email hiện thành chữ cạnh nút nên vẫn chép được nếu máy không có ứng dụng thư |
| Thư xin tham gia thiếu email tài khoản Google (Play chỉ thêm đúng email đó) | thư soạn sẵn có tiêu đề và nội dung nhắc ghi email tài khoản Google, hai ngôn ngữ (nửa giờ) | Đã thử (2026-12-07): thư soạn sẵn tiếng Việt hiện đủ ba phần (tiêu đề, lời chào, dòng nhắc email tài khoản Google). Bản tiếng Anh viết khi dựng thẻ |
| Email công khai bị máy quét thư rác thu thập | không che: email này đã công khai dạng chữ ở ba trang chính sách và trên Google Play, và che bằng script trái lời "không script" | đã trả lời: chấp nhận thư rác |

## Decisions

### Dựng trang bằng một tệp nội dung và script nhỏ (2026-12-07)
Chọn vì Hien muốn đổi trạng thái thẻ ở một chỗ trong vài phút, và muốn mỗi ngôn ngữ có địa chỉ riêng.
Bỏ: cách viết tay hai trang (nhanh hơn nửa ngày) và cách đổi ngôn ngữ bằng script (một trang nhưng kém tìm kiếm).
Đổi lại về sau tốn: viết lại khuôn nếu chuyển sang bộ khung khác; nội dung và ảnh giữ nguyên.

### Tài liệu kế hoạch nằm trong repo và công khai theo repo (2026-12-07)
Pages phát hành cả thư mục gốc của repo công khai, nên `docs/kick/` đọc được trên mạng. Hien chọn chấp nhận ("A") thay vì
để tài liệu ngoài repo hoặc chuyển Pages sang triển khai bằng GitHub Actions. Quy ước: không ghi bí mật, mã, khóa hay
thông tin cá nhân của người khác vào tài liệu; tên máy hay thiết bị thì viết chung. Bỏ: tài liệu riêng tư. Đổi sau này tốn khoảng
nửa ngày (dựng triển khai bằng GitHub Actions) và lịch sử cũ vẫn còn trong git.

### Hai ngôn ngữ, mặc định English, mỗi ngôn ngữ một địa chỉ (2026-12-07)
Chọn `/` cho English và `/vi/` cho Tiếng Việt, nút chuyển là một đường dẫn; khách mới vào luôn thấy English (Hien:
"mặc định nên là English"). Không tự đổi theo trình duyệt, để địa chỉ chia sẻ luôn ra cùng ngôn ngữ.
Bỏ: tự nhận ngôn ngữ trình duyệt. Tốn thêm khoảng nửa ngày so với một ngôn ngữ (viết và rà hai bản).

### Thiết kế lại quanh "Mình làm các ứng dụng nhỏ", mỗi app một mục (2026-12-07, vòng duyệt 1, lần ba)
Hien vẫn thấy chưa đẹp; một agent xem xét riêng chỉ ra ảnh app nhỏ và nằm trong hộp tối trong thẻ tối, điện thoại không thấy app ở màn đầu, màn đầu năm mảnh ngang nhau, màu lạnh kiểu công cụ lập trình không hợp. Hien yêu cầu thiết kế lại **không bám vào hai app hiện có** (còn sẽ làm thêm), chủ đề là "Mình làm các ứng dụng nhỏ", ảnh, SVG, vật thể, nền và màu phải hợp chủ đề đó, mỗi mục giới thiệu một app, sáng tạo hơn là liệt kê.
Chọn: màn đầu là **màn hình chính điện thoại**: lưới ô bo tròn, ô app mang biểu tượng thật (Nano Remote từ kho cửa hàng, Plopsy ghép từ hai lớp biểu tượng của game và cắt vùng giữa như Android), ô trống chờ app sau, nền chấm như giấy kẻ ô mờ dần. Tiêu đề đặt chữ "small" nhỏ lại, chữ là trò đùa và là chủ đề. Màu lấy từ chính biểu tượng: hổ phách `#ffb020` cho Nano Remote, hồng `#f58fae` cho Plopsy; nền trung tính ấm thay cho xám lạnh. Mỗi app một mục toàn chiều rộng nhuộm màu app, hai ảnh chụp hiện đủ, không cắt.
Thêm app: chỉ thêm vào `content.json` (tên, tên ngắn, màu, biểu tượng, mô tả, ảnh), ô và mục tự hiện; tối đa 12 app trong lưới (build báo lỗi nếu vượt). Bỏ: thẻ xếp lưới, hộp tối bên trong thẻ, hai nút nhảy, ảnh app ở màn đầu, màu Raycast lạnh, vầng sáng xanh lam và vàng. Giữ: nền tối, Inter, nút trắng, hai ngôn ngữ, mọi quy tắc chạm/chữ/CSS thuần. Tốn: viết lại CSS và mã dựng, hai biểu tượng mới, sửa bài kiểm tra, vẽ lại ảnh chia sẻ; khoảng một ngày.

### Bỏ mục Quyền riêng tư và liên kết CCA-F, thay tên bằng hienlpv (2026-12-07, vòng duyệt 1)
Hien nhận xét thêm: lấy ảnh đại diện GitHub để hiện, không hiện "Hiển Lê" mà chỉ `hienlpv` nhỏ, email và GitHub chỉ là hai biểu tượng ở chỗ liên hệ, bỏ mục Quyền riêng tư và liên kết CCA-F. Màn đầu nay: ảnh đại diện (tệp `assets/img/avatar.jpg`, 8 KB, tải từ GitHub theo lời Hien, phục vụ từ chính trang), `hienlpv` nhỏ, chức danh, tiêu đề lớn "Android apps and small projects", một dòng nói về hai app, hai nút nhảy tới app, hai biểu tượng liên hệ (lặp lại ở chân trang). Tiêu đề, mô tả, ảnh chia sẻ, dòng bản quyền và lời mở đầu thư xin thử không còn tên thật. Bỏ: tóm tắt quyền riêng tư trên trang (nên không cần bài kiểm tra ngày chính sách), liên kết CCA-F. Giữ: liên kết chính sách đầy đủ trong thẻ mỗi app (địa chỉ đã đăng ký không đổi), trang CCA-F không bị xóa. Đổi sau này tốn nửa ngày hoặc ít hơn.

### Giao diện nền tối theo Raycast, thay cho Cal.com (2026-12-07, vòng duyệt 1)
Xem bản dựng sáng đầu tiên, Hien nhận xét "thiết kế đơn điệu quá" và nhờ chọn lại một thiết kế thiên về tối từ cùng kho.
Chọn **Raycast**: một nền tối liền mạch (`#07080a`), mặt thẻ bậc thang `#0d0d0d` → `#121212`, viền mảnh `#242728`,
nút chính trắng, chữ Inter (đã nhúng sẵn, bật `ss03`). Xem thêm Linear (tối nhưng tím lam là màu nhấn duy nhất, không hợp hai app
có màu khác nhau), Resend và Supabase (nặng chất công cụ cho nhà phát triển).
Điểm riêng của trang này, và là nơi duy nhất dùng màu: **mỗi app có một màu của riêng nó**, dùng sau ảnh chụp (một vầng sáng)
và ở một chấm nhỏ trước tên: Nano Remote xanh lam `#57c1ff`, Plopsy vàng `#ffc533`. Hai màu này cũng loang rất nhạt ở đầu trang.
Ảnh thứ hai trong mỗi thẻ đặt thấp hơn ảnh thứ nhất, để cặp ảnh đọc như hai bước. Không dùng màu nhấn cho chữ hay nút
(luật của Raycast: màu chỉ nằm trong hình minh họa). Ảnh chia sẻ (`og.jpg`) vẽ lại theo nền tối.
Giữ nguyên: nội dung, bố cục, hai ngôn ngữ, mọi quy tắc về chạm, chữ, quyền riêng tư. Tốn: viết lại CSS, thêm `data-app` cho thẻ,
sửa ba bài kiểm tra, vẽ lại ảnh chia sẻ, khoảng nửa ngày. Bỏ: Cal.com sáng (xem dưới, giữ lại làm lịch sử).
Kỹ năng thiết kế `design-taste-frontend` Hien nhắc chưa cài trên máy, nên dùng `frontend-design` có sẵn thay thế.

### Giao diện theo hệ thiết kế của Cal.com, lấy từ kho awesome-design-md (2026-12-07, đã thay bằng Raycast ở trên)
Hien nhờ chọn một thiết kế phù hợp từ kho `VoltAgent/awesome-design-md` (giấy phép MIT). Chọn Cal.com vì: nền trắng,
nút đen, thẻ xám nhạt bo góc vừa, và đặc biệt là **hiện giao diện thật của sản phẩm ngay trong thẻ**, hợp với việc đặt
ảnh chụp hai app vào thẻ. Chân trang tối đóng trang. Không có màu nhấn trên nút, nên không tranh với màu riêng của
Nano Remote (tối, vàng hổ phách) và Plopsy (giấy, gỗ).
Chỉ lấy hệ giá trị (màu trung tính, bo góc, nhịp khoảng cách, cách đặt chữ), không lấy logo, chữ hay hình của Cal.com. Phông
Cal Sans của họ không dùng công khai được, thay bằng Inter (trọng lượng 600), nhúng sẵn trong repo để trang không gọi dịch
vụ phông bên ngoài, đúng lời hứa không theo dõi.
Bỏ: Notion (nhiều màu pastel, mạnh tay hơn cần thiết), Ghost và Resend (tối, đậm chất công cụ cho nhà phát triển).
Đổi sau này tốn: viết lại CSS; nội dung không đổi. Chưa có bản dựng mẫu để Hien nhìn; bản dựng đầu tiên là chỗ Hien xem và
sửa.

## For whom and how it should feel

- **Việc của khách:** biết ngay Hien làm những app gì, thử hoặc xin thử được, và tìm được chính sách quyền riêng tư.
- **Bối cảnh:** điện thoại, cầm một tay, từ Google Play hoặc đường dẫn chia sẻ; thường vài giây, không đọc dài.
- **Cảm giác muốn có:** gọn, thoáng, tin cậy, như tay một người làm đồ cẩn thận. **Không bao giờ có:** hộp xin đồng ý
  cookie, cửa sổ bật lên, chữ hứa hẹn quá mức ("tốt nhất", "số một"), thông tin cá nhân ngoài tên, email, GitHub và ảnh (nếu Hien muốn).
- **Mặc định của thể loại:** trang giới thiệu nhà phát triển nền tối, chữ neon, hạt nhẹ chuyển động. Mặt đối lập: trang
  văn bản trơ như hiện nay. Trang này đứng giữa: nền tối gọn, không neon, để ảnh chụp app và màu riêng của từng app mang sức sống.

## Design rules

Hệ giá trị lấy từ Cal.com (kho awesome-design-md, MIT), chỉ lấy các giá trị, không lấy logo hay hình.

| Quy tắc | Lý do | Cách kiểm | Áp dụng cho |
| --- | --- | --- | --- |
| Nền tối ấm liền mạch `#0d0c0b`, mặt `#161412`, chân trang `#090908`, nút chính trắng `#ffffff`, chữ `#f6f3ee`, `#d2cdc5`, chữ phụ `#a39d94`, đường kẻ `#2a2623`; **mỗi app mang màu riêng lấy từ biểu tượng của nó, ghi trong `content.json` (`accent`)**: nhuộm nền mục của app và bóng dưới biểu tượng, không dùng cho chữ hay nút; thêm app chỉ cần thêm một mục vào `content.json` | trang đọc như một màn hình điện thoại cho ứng dụng nhỏ; thêm app không phải sửa CSS | bài kiểm tra đọc CSS, so màu, đo tương phản chữ trên nền nhuộm của từng app | cả trang |
| **Màn đầu** là một màn hình chính điện thoại: tiêu đề "I make small apps." (chữ "small" đặt nhỏ), lưới 12 ô, app chiếm ô từ giữa ra với biểu tượng thật, ô còn lại để trống chờ app sau, bấm vào ô app thì nhảy tới mục của nó. **Mỗi app một mục** toàn chiều rộng, nhuộm màu app: biểu tượng, tên, mô tả, nút, đường dẫn chính sách một bên, hai ảnh chụp hiện đủ cả màn hình ở bên kia (đã bỏ kiểu cắt ở mép dưới: 2026-12-07, Hiển thấy ảnh bị mất phần dưới); mục chẵn đảo bên. Biểu tượng bo theo phần trăm, không tính vào luật 16 px | trang nói về "ứng dụng nhỏ" nói chung, không bám hai app; mỗi mục một việc | xem bản dựng ở 1440 và 390 px; bài kiểm tra số ô và mục | màn đầu, mục app |
| Nút bo 8 px, chữ đậm 600, chạm tối thiểu 44 × 44 px | chạm bằng ngón cái | bài kiểm tra kích thước | mọi nút và liên kết lớn |
| Chữ Inter nhúng sẵn, tiêu đề 600 với chữ khít lại (−0,5 đến −2 px), thân 16 px trở lên, tiếng Việt có đủ dấu | đọc rõ trên điện thoại; không gọi dịch vụ phông ngoài | thử đoạn tiếng Việt; kiểm không có yêu cầu mạng bên ngoài | cả trang |
| Màn đầu chiếm trọn màn hình (tên, nút liên hệ, hai liên kết nhảy tới app); mỗi mục sau dài một đến hai màn hình; phản hồi khi rê chuột (ảnh phóng 2%, nút đổi nền và nhún khi bấm, gạch chân vẽ ra); màn đầu hiện ra một lần khi tải, tắt hẳn khi người dùng chọn giảm chuyển động; chỉ dùng CSS, không script | trang tối liền mạch, có sức sống mà vẫn giữ lời hứa không script | bài kiểm tra đọc CSS; xem bản dựng | cả trang |
| Khoảng cách giữa các khối 64 px trên điện thoại, 96 px trên màn rộng; không cuộn ngang ở 360 px | thoáng, đọc một tay | thử ở 360 px và 1280 px | cả trang |
| Tương phản chữ ít nhất 4,5 : 1; có chữ thay thế cho ảnh; thứ tự Tab hợp lý | dễ đọc cho mọi người | bài kiểm tra tương phản, đọc bằng bàn phím | cả trang |
| Trang chủ không có `<script>`, không cookie, không tải gì từ nơi khác (không `src=`, `<link href>` hay `url()` trỏ ra ngoài; liên kết `<a>` sang Google Play, GitHub, CCA-F thì được). Lời "không theo dõi ai" chỉ nói về trang chủ này, không nói về CCA-F | đúng lời hứa và không hứa quá | bài kiểm tra tự động trên hai tệp đã sinh | trang chủ |
| Mỗi ngôn ngữ có `<title>`, mô tả, thẻ Open Graph (ảnh xem trước), biểu tượng tab, và `hreflang` trỏ qua lại giữa `/` và `/vi/` | khách đến từ đường dẫn được chia sẻ; trang chính sách đã có hreflang | bài kiểm tra đọc HTML đã sinh | trang chủ |
| Ảnh app và phông nằm ở `/assets/` (không đặt trong `nanoremote/` hay `plopsy/`, vì lần chép từ repo app sẽ xóa mất); ảnh dạng WebP, khai báo chiều rộng và cao, tải lười, mỗi ảnh không quá 150 KB; phông Inter kèm tệp giấy phép OFL | trang nhẹ trên 4G; không mất ảnh khi đồng bộ | bài kiểm tra đọc kích thước tệp và HTML | tài nguyên |
| Quy tắc chỉ xem bằng mắt (khoảng cách giữa các khối, hình dạng thẻ, thứ tự Tab, giọng chữ không hứa quá) do Hien duyệt tay ở bước đưa lên, ghi vào nhật ký; "chạm 44 × 44" và "không cuộn ngang ở 360 px" thử trên điện thoại thật | không giả vờ kiểm tự động được | duyệt tay, ghi nhật ký | cả trang |
| Ngày theo dạng 7 Dec 2026 (EN) và 7 thg 12, 2026 (VI) khi cần | quen với từng ngôn ngữ | đọc bản dựng | chữ có ngày |

**Thử cho hướng này:** (1) đổi tên "Cal.com" thành tên khác thì còn nhận ra Cal.com không? Chỉ lấy giá trị nên còn lại là trang
trắng, nút đen, thẻ xám, ảnh app: vẫn là một trang gọn, không phải bản chép. (2) Mặc định của thể loại là nền tối neon;
trang này tối nhưng không neon: màu chỉ đến từ hai app. (3) Dấu ấn riêng: ảnh chụp app thật nằm trong thẻ, tên và email của Hien. (4) Sai hình dạng nếu đưa
nhiều hơn hai app: thẻ cần lưới. (5) Khách khó nhất: người đọc tiếng Việt trên điện thoại cũ ở 360 px.
