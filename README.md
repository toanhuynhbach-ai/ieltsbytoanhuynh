# IELTS by Toan v4.3

[Mở IELTS by Toan trên GitHub Pages](https://toanhuynhbach-ai.github.io/ieltsbytoanhuynh/)

Trang học từ vựng tiếng Anh cho người Việt có flashcard, phiên âm, phát âm tự động, ảnh minh họa và lịch ôn theo 7 cấp độ hoặc FSRS-6. Có thể dùng ngay trong trình duyệt. Đăng nhập tài khoản học để đồng bộ từ và tiến độ giữa các thiết bị.

## Chạy trang web

GitHub Pages đọc thư mục gốc của nhánh `main`. Khi cập nhật, giữ `index.html`, `assets/`, `photos/`, `vision/` và `NOTICE.txt` cùng cấp. Ứng dụng chạy trực tiếp, không cần bước biên dịch. Có thể chạy thử tại máy bằng `python3 -m http.server 8000` trong thư mục này, sau đó mở [localhost](http://localhost:8000/). Dùng máy chủ HTTP để trình duyệt tải được mô hình lọc ảnh.

## Cấp độ từ vựng

Ngay dưới ô nhập từ, chọn **Biểu đồ** để xem số từ đã học ở từng cấp hoặc **Lịch ôn** để xem bảng thời gian. Bấm cột có từ hoặc tên cấp trong bảng để mở danh sách tương ứng. Có thể kết hợp bộ lọc cấp độ với bộ từ và ô tìm kiếm.

| Cấp độ | Ôn lại sau |
| --- | --- |
| LV1 | 2 giờ |
| LV2 | 1 ngày |
| LV3 | 2 ngày |
| LV4 | 3 ngày |
| LV5 | 5 ngày |
| LV6 · Nhớ sâu | 8 ngày |
| LV7 · Master | 1 tháng |

- Mặc định từ chưa học chưa vào cột nào. Đánh giá lần đầu đưa thẻ vào LV1. Bỏ qua không thay đổi cấp hoặc lịch ôn.
- Khi đến hạn, **Tốt** hoặc **Dễ** tăng một cấp, tối đa LV7. **Khó** giữ nguyên cấp và hẹn lại theo mốc của cấp đó. **Quên** đưa thẻ về LV1 và hẹn lại sau 2 giờ. Khi ôn sớm, chỉ **Quên** làm thay đổi lịch hẹn.
- Master tiếp tục ôn mỗi tháng nếu còn nhớ. Nếu tháng sau không có ngày tương ứng, lịch rơi vào ngày cuối tháng. Ví dụ, thẻ đạt Master ngày 31/1/2027 sẽ đến hạn ngày 28/2/2027.
- Thẻ cũ giữ nguyên ngày hẹn và được ước tính cấp từ khoảng ôn gần nhất. Mở **Cài đặt → Lịch ôn tập** để chuyển sang **FSRS-6 thích ứng**. Khi đó các cột là mức tham khảo theo khoảng ôn, từ 30 ngày được xếp Master. Lịch mới áp dụng khi đánh giá thẻ. Đăng nhập cùng tài khoản để đồng bộ cấp độ, ngày hẹn và lựa chọn lịch ôn.

## Kế hoạch thi IELTS

Trên máy tính, xem cột bên phải trang chủ. Trên điện thoại, chạm vào thanh màu xanh dưới lời chào để mở lịch và mục tiêu.

- **Chuỗi ngày học** tăng khi bạn lật và đánh giá ít nhất một thẻ trong ngày theo giờ trên thiết bị. Mở trang hoặc bỏ qua thẻ không tăng chuỗi. Nếu hôm qua có học, bạn có đến hết hôm nay để giữ chuỗi. Khi nâng cấp từ v4.1, ứng dụng chỉ khôi phục được những ngày còn mốc ôn thực tế trên thẻ.
- **Chọn ngày thi IELTS** bằng cách bấm một ngày trên lịch hoặc nhập trong hộp kế hoạch. Bạn có thể đổi hoặc xóa ngày bất cứ lúc nào. Dùng hai mũi tên để đổi tháng và bấm tên tháng để trở về tháng hiện tại. Màu vàng cam đánh dấu ngày thi, dấu chấm đánh dấu ngày có học.
- **Mục tiêu từ vựng** mặc định là 1.000 từ. Bấm biểu tượng bút để sửa rồi chọn **Lưu kế hoạch**. Vòng tiến độ tính theo số thẻ trong thư viện đã được đánh giá ít nhất một lần, bao gồm các thẻ đã học trước khi đặt mục tiêu. Ôn lại thẻ cũ không làm tăng số từ. Khi đã có ngày thi, số từ mới cần học mỗi ngày bằng số còn thiếu chia cho số ngày từ hôm nay đến trước ngày thi, làm tròn lên.
- **Đồng bộ** ngày học, ngày thi và mục tiêu khi đăng nhập cùng tài khoản. Lịch sử ngày học được gộp giữa các thiết bị. Ngày thi và mục tiêu được cập nhật riêng theo thời điểm chỉnh sửa gần nhất. Chế độ khách lưu trên trình duyệt đang dùng.

## Tạo thẻ từ danh sách

Dán mỗi từ hoặc cụm từ trên một dòng. Nhấn **Tạo thẻ**, **Ctrl + Enter** hoặc **⌘ + Enter**. Enter xuống dòng. Các dòng trống được bỏ qua. Thẻ hợp lệ sẽ được lưu, các dòng trùng không tạo thêm bản sao. Ô nhập giữ lại các dòng cần sửa hoặc thử lại. Số dòng trong bảng là vị trí trong danh sách ban đầu.

- Kiểm tra chính tả khi thêm nhanh, nhập tay và sửa thẻ. Dùng danh sách từ Anh và Mỹ (SCOWL), bộ từ song ngữ tích hợp hoặc kết quả khớp chính xác của từ điển trực tuyến. Bản dịch tự động và gợi ý AI không đủ để xác nhận từ. Các cụm từ chưa có mục từ riêng, tên riêng hoặc từ chuyên ngành hiếm có thể bị chặn. Từ viết nhầm thành một từ khác có thật vẫn có thể được chấp nhận.
- Khi mất kết nối, thẻ trong bộ từ song ngữ vẫn thêm được. Từ có sẵn trong danh sách chính tả có thể nhập nghĩa thủ công. Không lưu từ chưa xác minh vào thư viện hoặc gửi thẻ nháp lên đám mây.
- Ưu tiên bộ từ có sẵn, xử lý tối đa bốn mục cùng lúc, lưu kết quả theo nhóm và tái sử dụng dữ liệu tra cứu trong phiên. Ảnh chạy riêng sau khi đã lưu thẻ. Không cần chờ ảnh để học.
- Dùng từ khóa minh họa theo nghĩa và xếp hạng các ảnh Wikimedia Commons. Khi đăng nhập, hàm có thể dùng gte-small để so sánh mô tả ảnh với từ và ngữ cảnh. Bộ nhận diện chữ PaddleOCR chạy tại thiết bị qua ONNX Runtime Web, trong luồng nền. Khoảng 7 MB tải khi lần đầu cần kiểm tra ảnh mới. Thẻ chỉ hiện ảnh đã qua kiểm tra, kể cả với ảnh từ bản cũ. Không có ảnh nếu không tìm được kết quả hoặc thiết bị không chạy được bộ lọc. Chữ quá nhỏ có thể lọt qua. Có thể thay từ khóa hoặc ẩn ảnh trong **Sửa thẻ → Ảnh minh họa**.
- Xem `NOTICE.txt` để biết tác giả, giấy phép và nguồn ảnh tích hợp. Ảnh trực tuyến có ghi nguồn trên thẻ.

## Học trên nhiều thiết bị

1. Nếu trước đây đã đồng bộ, chọn **Đăng nhập** trên GitHub Pages và dùng cùng tài khoản học. Chờ mục đám mây hiển thị **Đã đồng bộ**.
2. Nếu có từ chỉ lưu ở chế độ khách trên trang cũ, mở lại trang cũ bằng đúng trình duyệt đó. Đăng nhập và đánh dấu **Gộp từ và tiến độ đang lưu trên máy vào tài khoản này**. Nếu đã đăng nhập, chọn **Gộp dữ liệu khách từ máy này**. Chờ đồng bộ xong rồi đăng nhập trên trang mới.
3. Mỗi địa chỉ web có bộ nhớ khách riêng. Không xóa dữ liệu trang cũ trước khi xác nhận đã có đủ thẻ và lịch ôn trên trang mới.
4. Khi triển khai cho tài khoản khác, tạo dự án Supabase riêng, cấu hình xác thực bằng email và nhập địa chỉ GitHub Pages trong **Authentication → URL Configuration → Site URL**. Đặt URL và publishable key của dự án mới ở hằng `PROJECT` trong `index.html`. Không đưa mật khẩu, khóa riêng hoặc dữ liệu cá nhân vào kho mã.

## Mã nguồn và kiểm thử

- `supabase/setup.sql` lưu cấu trúc đã tạo, chính sách RLS và thủ tục ghi có so sánh số phiên bản. Không cần chạy lại trên dự án hiện tại. Thư viện dùng một bản JSON mỗi người. Mỗi trường hợp cùng sửa một thẻ lấy nội dung mới hơn theo thời gian trên thiết bị. Lịch ôn được đối chiếu riêng. Bản cục bộ còn trong trình duyệt sau khi đăng xuất, nên dùng máy cá nhân.
- `supabase/functions/ielts-card/index.js` chứa mã hàm phục vụ tra cứu và xếp hạng ảnh. Hàm chạy trên Supabase, cần triển khai riêng khi mã phía máy chủ thay đổi. Tệp HTML chỉ chứa URL và publishable key. Không lưu khóa quản trị trong Git.
- Mặc định dùng bộ từ tích hợp, từ điển, dịch máy và phân loại theo chủ đề. Tự động lấy IPA, câu ví dụ và từ đồng nghĩa khi có. Thẻ nháp có từ bản cũ vẫn có nút **Tra lại**. Thẻ mới chỉ được thêm sau khi xác thực từ và tìm được nghĩa tiếng Việt. Kiểm tra nghĩa phù hợp ngữ cảnh, đặc biệt với từ nhiều nghĩa. Ảnh minh họa lấy từ Wikimedia Commons khi có kết quả phù hợp. Phát âm dùng giọng đọc của máy, 79 bản dự phòng tạo bằng CMU Flite hoặc giọng từ từ điển.
- Nếu muốn bật OpenAI cho tài khoản của mình, lấy UID ở Supabase → Authentication → Users. Trong Edge Functions → Secrets, lưu `IELTS_AI_USER_ID` bằng UID đó và `OPENAI_API_KEY` bằng khóa API của bạn. Chỉ UID đã chỉ định sử dụng được chế độ này. Phí API có thể phát sinh. Có thể thay mô hình qua `IELTS_MODEL`. Kiểm tra nguồn ghi **OpenAI** dưới thẻ. Chưa kiểm thử bằng khóa thật.
- Từ, chủ đề hoặc từ khóa hình ảnh có thể được gửi tới các dịch vụ trong phần cài đặt học tập. Có thể tắt tra cứu, ảnh và phát âm tự động. Nội dung từ điển chọn lọc từ Wiktionary qua Free Dictionary API và dictionaryapi.dev, cùng MyMemory và Tatoeba. Liên kết ghi nguồn có trong thẻ. Ảnh phi hành gia của NASA thuộc phạm vi công cộng.
- Chạy `node tests/check.cjs` với Node 22 trở lên. Kiểm tra chuyển dữ liệu, thuật toán FSRS-6, lịch ôn 7 cấp, ngày cuối tháng, bộ lọc cấp độ, trùng lặp, nhập nhiều dòng, gợi ý chính tả, chặn từ sai, chế độ ngoại tuyến, bộ lọc ảnh và mô phỏng hai thiết bị, dịch vụ tra từ, kiểm tra quyền gọi AI. Tệp `tests/verify-rls.sql` là phép thử giao dịch hoàn tác trên dự án kiểm thử. Không cần tạo thêm tài khoản học để chạy kiểm thử mô phỏng.
