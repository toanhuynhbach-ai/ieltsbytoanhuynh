# IELTS by Toan v4.5

[Mở IELTS by Toan trên GitHub Pages](https://toanhuynhbach-ai.github.io/ieltsbytoanhuynh/)

Trang học từ vựng tiếng Anh cho người Việt có bài ôn 5 phần, ôn nhanh theo cấp độ, flashcard, phiên âm, phát âm tự động, ảnh minh họa và lịch ôn theo 7 cấp độ hoặc FSRS-6. Có thể dùng ngay trong trình duyệt. Đăng nhập tài khoản học để đồng bộ từ và tiến độ giữa các thiết bị.

## Chạy trang web

GitHub Pages đọc thư mục gốc của nhánh `main`. Khi cập nhật, giữ `index.html`, `assets/`, `photos/`, `vision/` và `NOTICE.txt` cùng cấp. Ứng dụng chạy trực tiếp, không cần bước biên dịch. Có thể chạy thử tại máy bằng `python3 -m http.server 8000` trong thư mục này, sau đó mở [localhost](http://localhost:8000/). Dùng máy chủ HTTP để trình duyệt tải được mô hình lọc ảnh.

## Ôn tập từ nhanh

Chọn **⚡ Ôn tập từ nhanh** trên thanh bên trái hoặc **⚡ Ôn nhanh** ở thanh dưới trên điện thoại. Chọn chế độ, lọc theo cấp độ và bộ từ, rồi bấm **Bắt đầu**. Mỗi lượt có thể ôn 5, 10, 20 hoặc tất cả các từ phù hợp. Nếu chỉ muốn luyện những từ có lịch ôn đến hạn, chọn **Chỉ từ đến hạn**. Từ mới vào LV1 khi đạt 5/5 ở bài ôn 5 phần.

- **Flashcard · LV1–3** — Bấm vào thẻ hoặc nhấn phím cách để xem nghĩa. Chọn **−1**, **Giữ**, **+1**, **+2** hoặc **+3** để lưu và chuyển thẻ. Các lựa chọn nằm ngoài LV1–4 bị khóa. Ví dụ, từ LV2 tăng tối đa 2 cấp. Lật thẻ nhiều lần vẫn chỉ được chấm một lần.
- **Điền từ tiếng Anh · LV4–7** — Nhập từ rồi nhấn **Enter** hoặc **Kiểm tra**. Đúng thì tăng một cấp, tối đa LV7. Ở LV7, trả lời đúng sẽ hẹn lượt ôn tiếp theo. Nếu trả lời sai, bỏ qua hoặc chọn giữ nguyên, cấp và lịch ôn cũ được giữ lại. Chọn **Làm lại từ sai** ở cuối lượt để luyện những từ chưa trả lời đúng.

| Cấp độ | Nghĩa tiếng Việt | Định nghĩa tiếng Anh | Ảnh | Âm thanh |
| --- | --- | --- | --- | --- |
| LV4 | Có | Có | Có | Có, kèm nghe chậm |
| LV5 | Có | Có | Có | — |
| LV6 | — | Có | Có | — |
| LV7 | — | Có | — | — |

Khi bật ảnh, ứng dụng ưu tiên ảnh đã lưu và tìm ảnh phù hợp nếu được phép tra cứu. Một số từ tích hợp có biểu tượng gợi nhớ khi chưa tải được ảnh. Với từ thiếu định nghĩa, ứng dụng có thể dùng từ đồng nghĩa và tra cứu thêm. Nếu vẫn thiếu gợi ý tiếng Anh, bạn có thể bỏ qua và bổ sung định nghĩa trong **Sửa từ**.

Ứng dụng lưu sau từng lần chấm và giữ riêng điểm bài ôn 5 phần. Khi đăng nhập, cấp độ và lịch ôn được đồng bộ cùng thư viện.

## Ôn tập 5 phần

Chọn **Ôn tập → Bắt đầu** để học từ đã đến hạn trước, sau đó đến từ mới. Chọn một bộ hoặc **Tất cả từ vựng** nếu muốn luyện trước hạn. Mỗi nhóm có từ 1 đến 4 từ. Có thể chọn từng thẻ bằng cách bấm vào từ trong **Từ vựng** rồi chọn **Ôn 5 phần**.

| Phần | Cách làm |
| --- | --- |
| Nghe viết | Nghe giọng Anh hoặc Mỹ, bấm loa để nghe lại hoặc chọn **Nghe chậm**, rồi gõ từ. |
| Đoán từ | Đọc nghĩa tiếng Việt và định nghĩa tiếng Anh rồi gõ từ hoặc cụm từ tương ứng. |
| Chọn nghĩa | Chọn một trong bốn nghĩa tiếng Việt cho từ tiếng Anh. |
| Nối cặp | Bấm vào một từ và một nghĩa ở cột đối diện. Lần nối đầu tiên quyết định điểm của từ tiếng Anh đã chọn. |
| Điền từ | Đọc câu có một chỗ trống rồi chọn một trong bốn đáp án tiếng Anh. |

- Câu gõ bỏ qua khác biệt chữ hoa, khoảng trắng thừa và kiểu dấu nháy. Nhấn **Enter** để kiểm tra, dùng phím **1–4** cho trắc nghiệm. Tắt tự sửa chính tả trên bàn phím nếu máy tự đổi từ.
- Mỗi từ được chấm riêng. **Đúng 5/5 trong cùng lượt** thì lên một cấp ngay cả khi ôn sớm. Sai hoặc bỏ qua bất kỳ phần nào sẽ giữ nguyên cấp và ngày ôn của từ đó. Từ mới cần đạt 5/5 để lên LV1. LV7 giữ mức Master và nhận lịch mới sau khi đạt 5/5.
- Khi chỉ ôn một từ, ba cặp bổ sung giúp phần nối cặp vẫn có nhiều lựa chọn. Điểm chỉ tính cho từ đã chọn. Kết quả mỗi từ được lưu ngay sau khi trả lời phần cuối. Thoát sớm sẽ bỏ các câu đang làm dở. **Làm lại từ sai** mở lượt mới đủ 5 phần cho các từ chưa đạt. **Xem flashcard** dùng để xem lại và không thay đổi cấp.
- Độ khó mục tiêu cho câu điền khuyết là **B1** cho từ mới đến LV2, **B2** cho LV3–4, **C1** cho LV5–6 và **C2** cho LV7. Đây là mức độ của ngữ cảnh luyện tập, không phải kết quả đánh giá trình độ người học.
- Khi bật tra cứu trực tuyến và đã đăng nhập, trang gửi tối đa 4 từ cùng nghĩa, từ loại, cấp độ, chủ đề và câu trước đến hàm `ielts-review` để tạo câu mới. Hàm dùng OpenAI khi đã cấu hình cho đúng tài khoản. Trình duyệt hỗ trợ có thể tạo câu trên máy. Nếu cần tải mô hình, chỉ bấm **Tải AI về máy** khi muốn tải. Nhãn bên cạnh cấp độ cho biết nguồn câu thực tế.
- Nếu chưa có mô hình, mất mạng, phản hồi chậm hoặc câu mới trùng câu vừa làm, ứng dụng dùng kho câu dự phòng và câu ví dụ của thẻ. Kho tích hợp có 348 câu gốc, có thể lặp lại sau nhiều lượt. Với thẻ tự tạo, ứng dụng có thể dùng từ đồng nghĩa hoặc lời gợi ý thay thế khi chưa tìm được định nghĩa. Có thể bổ sung **Định nghĩa tiếng Anh** và **Câu ví dụ** trong **Sửa từ**. Chất lượng câu tự động và độ khó thực tế có thể thay đổi theo từ.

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

- Từ chưa học chưa vào cột nào. Thẻ từ phiên bản cũ giữ nguyên lịch hẹn. Nếu chưa có cấp cụ thể, ứng dụng ước tính từ khoảng ôn gần nhất.
- Master tiếp tục ôn mỗi tháng. Nếu tháng sau thiếu ngày tương ứng, lịch rơi vào ngày cuối tháng. Ví dụ, thẻ đạt Master ngày 31/1/2027 sẽ đến hạn ngày 28/2/2027.
- Mở **Cài đặt → Lịch ôn tập** để chuyển sang **FSRS-6 thích ứng**. Quy tắc lên cấp của từng chế độ ôn vẫn giữ nguyên. FSRS tính thời điểm ôn tiếp theo dựa vào lịch sử và mục tiêu ghi nhớ. Khi ôn nhanh, giảm cấp tương ứng với mức Quên, tăng một cấp hoặc đúng ở LV7 tương ứng mức Tốt, tăng hai hoặc ba cấp tương ứng mức Dễ. Các mốc trong bảng chỉ để tham khảo. Đăng nhập cùng tài khoản để đồng bộ cấp độ, lịch hẹn, kết quả gần nhất của mỗi từ và lựa chọn lịch ôn.

## Kế hoạch thi IELTS

Trên máy tính, xem cột bên phải trang chủ. Trên điện thoại, chạm vào thanh màu xanh dưới lời chào để mở lịch và mục tiêu.

- **Chuỗi ngày học** tính ngày bạn chấm một thẻ hoặc trả lời một câu khi ôn nhanh. Với bài ôn 5 phần, bạn cần hoàn thành ít nhất một từ và trả lời ít nhất một phần. Ngày học tính theo giờ trên thiết bị. Chỉ xem thẻ hoặc bỏ qua toàn bộ không tăng chuỗi. Nếu hôm qua có học, bạn có đến hết hôm nay để giữ chuỗi. Khi nâng cấp từ v4.1, ứng dụng chỉ khôi phục được những ngày còn mốc ôn thực tế trên thẻ.
- **Chọn ngày thi IELTS** bằng cách bấm một ngày trên lịch hoặc nhập trong hộp kế hoạch. Bạn có thể đổi hoặc xóa ngày bất cứ lúc nào. Dùng hai mũi tên để đổi tháng và bấm tên tháng để trở về tháng hiện tại. Màu vàng cam đánh dấu ngày thi, dấu chấm đánh dấu ngày có học.
- **Mục tiêu từ vựng** mặc định là 1.000 từ. Bấm biểu tượng bút để sửa rồi chọn **Lưu kế hoạch**. Vòng tiến độ tính theo số thẻ trong thư viện đã đạt từ LV1 trở lên, bao gồm các thẻ đã học trước khi đặt mục tiêu. Ôn lại thẻ cũ không làm tăng số từ. Khi đã có ngày thi, số từ mới cần học mỗi ngày bằng số còn thiếu chia cho số ngày từ hôm nay đến trước ngày thi, làm tròn lên.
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
- `supabase/functions/ielts-review/index.js` tạo định nghĩa, câu điền khuyết và ba phương án sai. Triển khai riêng bằng `supabase functions deploy ielts-review` trên dự án đã liên kết. Giữ xác thực JWT. Hàm chỉ gửi dữ liệu cần thiết của nhóm từ, không chuyển thông tin đăng nhập cho mô hình.
- Nếu muốn bật OpenAI cho tài khoản của mình, lấy UID ở Supabase → Authentication → Users. Trong Edge Functions → Secrets, lưu `IELTS_AI_USER_ID` bằng UID đó và `OPENAI_API_KEY` bằng khóa API của bạn. Chỉ UID đã chỉ định sử dụng được chế độ này. Phí API có thể phát sinh. Có thể thay mô hình qua `IELTS_MODEL`. Cả hai hàm dùng chung cấu hình. Kiểm tra nhãn **AI · OpenAI** ở phần Điền từ. Chưa kiểm thử bằng khóa thật.
- Từ, chủ đề hoặc từ khóa hình ảnh có thể được gửi tới các dịch vụ trong phần cài đặt học tập. Có thể tắt tra cứu, ảnh và phát âm tự động. Nội dung từ điển chọn lọc từ Wiktionary qua Free Dictionary API và dictionaryapi.dev, cùng MyMemory và Tatoeba. Liên kết ghi nguồn có trong thẻ. Ảnh phi hành gia của NASA thuộc phạm vi công cộng.
- Chạy `node tests/check.cjs` với Node 22 trở lên. Kiểm tra chấm 5 phần, giới hạn cộng và trừ cấp, ôn nhanh hai chiều giữa hai thiết bị mô phỏng, lịch sử theo từng từ, câu dự phòng, đáp án trắc nghiệm, quyền gọi hàm tạo đề, chuyển dữ liệu, thuật toán FSRS-6, lịch ôn 7 cấp, ngày cuối tháng, bộ lọc cấp độ, trùng lặp, nhập nhiều dòng, gợi ý chính tả, chặn từ sai, chế độ ngoại tuyến, bộ lọc ảnh và mô phỏng hai thiết bị, dịch vụ tra từ, kiểm tra quyền gọi AI. Tệp `tests/verify-rls.sql` là phép thử giao dịch hoàn tác trên dự án kiểm thử. Không cần tạo thêm tài khoản học để chạy kiểm thử mô phỏng.
