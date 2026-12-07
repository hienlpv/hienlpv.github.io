# Trang giới thiệu cá nhân — brief

<!-- What we understood, in the person's words. Mark anything not yet clear as [unclear: …] where it belongs. -->

## Problem

Hien có ba sản phẩm (trang ôn thi CCA-F, app Nano Remote, game Plopsy) và các trang chính sách quyền riêng tư của chúng,
nhưng tất cả nằm rời rạc trên `hienlpv.github.io`. Địa chỉ gốc chưa có trang chủ, nên khách vào đó không thấy gì và không
biết các sản phẩm cùng thuộc về một người. Nano Remote và Plopsy cũng chưa có chỗ nào để khách nghe nói về app trước khi
tìm thấy nó trên Google Play.

## Who it is for

- **Người dùng app Android và người học thi** (lựa chọn của Hien, 2026-12-07: "A"): đến để mở CCA-F, thử Nano Remote hay
  chờ Plopsy. Chủ yếu cầm điện thoại, đến từ Google Play hoặc từ đường dẫn được chia sẻ, đọc tiếng Anh hoặc tiếng Việt.
- **Người xét duyệt và người dùng muốn xem quyền riêng tư** (Google Play, AdMob, khách muốn biết app thu thập gì): cần
  tìm chính sách nhanh và đúng địa chỉ đã đăng ký.

## In

- Trang chủ ở địa chỉ gốc, hai ngôn ngữ (tiếng Anh và tiếng Việt, có nút chuyển), **mặc định tiếng Anh** (Hien,
  2026-12-07), đọc tốt trên điện thoại.
- Phần giới thiệu gọn về Hien: tên (GitHub ghi "Hiển Lê", tên đăng nhập hienlpv, "FE Developer"), ảnh nếu Hien muốn, một hai
  câu bạn là ai và đang làm gì, và email `hienlpv@gmail.com` hiện công khai (Hien, 2026-12-07: "hiện email"), có thêm đường
  dẫn GitHub, và chức danh "FE Developer" (Hien, 2026-12-07: "có hiện chức danh"). Không nhắc công ty.
- Một thẻ cho mỗi **app** (Nano Remote for Android TV, Plopsy: Drop & Merge Animals) trên cùng trang: tên, một hai câu
  giới thiệu, hình chụp từ app thật trên điện thoại của Hien, nút theo tình trạng, đường dẫn đến chính sách quyền riêng tư
  của app đó.
  - **Nano Remote:** nút "Xin tham gia thử" (quyết định 2026-12-07): mở thư gửi đến email của Hien để xin được thêm vào
    danh sách người thử, vì đợt thử kín chỉ nhận người có tên trong danh sách. Khi Hien thêm người đó, họ dùng đường dẫn
    tham gia thử của Google Play.
  - **Plopsy:** nhãn "Coming soon" cho đến khi có đợt thử hoặc bản công khai; khi có thì đổi thành nút thật.
- Một đường dẫn đến trang CCA-F, không có thẻ giới thiệu (Hien, 2026-12-07: "không nên giới thiệu cca-f, giữ link để truy
  cập là được"). Thay cho lựa chọn ghi nguồn gốc đã chọn trước đó.
- Mục "Quyền riêng tư" ngắn trên trang: tóm tắt bằng vài câu dễ hiểu mỗi sản phẩm thu thập gì (từ chính sách đã có) và nói
  rõ chính trang này không theo dõi ai; dẫn đến từng chính sách đầy đủ. Không viết điều khoản mới.
- Cách thêm sản phẩm hoặc mở thẻ thành trang riêng về sau mà không làm hỏng đường dẫn cũ.

## Out

- Trang riêng đầy đủ cho từng sản phẩm (ảnh chụp màn hình, tính năng, câu hỏi thường gặp) trong bản đầu; thẻ nào đủ chất
  liệu sẽ mở thành trang riêng sau (quyết định 2026-12-07: "C").
- Tiểu sử dài, kinh nghiệm, kỹ năng, hồ sơ ứng tuyển.
- Blog, bình luận, biểu mẫu liên hệ, đăng nhập, máy chủ riêng.
- Phân tích lượt xem hay theo dõi khách.
- Một chính sách chung thay cho các chính sách riêng của từng app.

## What success looks like

- Khách vào `https://hienlpv.github.io/` thấy ngay hai app và liên kết CCA-F, biết bấm vào đâu, trên điện thoại không phải phóng to.
- Từ trang chủ, mở được chính sách quyền riêng tư của mỗi app trong hai lần chạm.
- Các địa chỉ quyền riêng tư và trang CCA-F đang dùng vẫn trả về bình thường sau khi đổi trang.
- Khi Nano Remote hoặc Plopsy lên Google Play, đổi nút thẻ chỉ ở một chỗ, trong vài phút.

## We assume

- Trang vẫn chạy trên GitHub Pages của repo này, là trang tĩnh, không cần máy chủ hay phí.
- Trang không dùng công cụ phân tích hay theo dõi nào, nên không cần hộp đồng ý cookie.
- Email `hienlpv@gmail.com` hiện thành chữ, không che: nó đã công khai ở ba trang chính sách và trên Google Play; chấp nhận
  thư rác như hiện nay.
- Hai thư mục `nanoremote/` và `plopsy/` vẫn được chép thủ công từ thư mục `site/` của repo app tương ứng, như hiện nay.
- Hien tự viết nội dung giới thiệu hoặc duyệt lại câu chữ tôi đề xuất.

## Must not break

- `https://hienlpv.github.io/nanoremote/privacy/` và `.../nanoremote/privacy/vi/`, `https://hienlpv.github.io/plopsy/privacy/`:
  đã đăng ký trong Google Play và AdMob, không đổi địa chỉ. Trang `https://hienlpv.github.io/nanoremote/` (đã có sẵn) cũng giữ.
- Mọi tệp mới (ảnh, phông) đặt ở `/assets/`, không đặt trong `nanoremote/` hay `plopsy/`, vì hai thư mục đó được chép đè từ repo
  của app.
- `https://hienlpv.github.io/cca-f/` cùng các trang đề (`quizzes/`) và khóa lưu tiến độ trong trình duyệt (`cca-f-*`): người
  học đang dùng.
- Tệp `.nojekyll` ở gốc; chỗ để tệp `app-ads.txt` ở gốc khi Nano Remote lên Play.
- Cách đồng bộ từ `site/` của hai repo app: không làm đổi cấu trúc thư mục của chúng.

## Rough feature list

1. Trang chủ ở gốc với phần đầu giới thiệu Hien, hai thẻ app và một đường dẫn đến CCA-F.
2. Hai ngôn ngữ, mỗi ngôn ngữ một địa chỉ, có nút chuyển (không nhớ lựa chọn của khách, vì trang không dùng cookie).
3. Trạng thái từng thẻ đổi được ở một chỗ (sắp ra mắt, tham gia thử, mở, tải về).
4. Mục "Quyền riêng tư" tóm tắt và dẫn đến từng chính sách.
5. Ảnh chụp màn hình thật của hai app đặt vào thẻ.
6. Cách mở một thẻ thành trang riêng khi đủ chất liệu.

## Unclear

Đã biết (2026-12-07, từ GitHub, Play Console và điện thoại của Hien):

- Đường dẫn tham gia thử của Nano Remote: `https://play.google.com/apps/testing/com.hienlpv.nanoremote` (mở được và hiện
  đúng trang của app).
- Plopsy đang ở đợt thử **nội bộ** (một người thử), chưa có đợt thử kín nào.
- Thông tin công khai hiện có: GitHub hienlpv (Hiển Lê, FE Developer, FPT, Vietnam); địa chỉ nhận phản hồi cho người thử
  của Nano Remote trong Play Console là `hienlpv@gmail.com`.

Còn chưa biết:

- [unclear: ai thêm người xin tham gia thử vào danh sách, bao lâu thì trả lời, và mẫu trả lời.]
- [unclear: trang CCA-F là bản chép từ trang của lnquyen; Hien có được phép chép và giấy phép của trang gốc là gì (không hiện
  trên trang, nhưng ảnh hưởng việc có nên để đường dẫn này lâu dài).]
