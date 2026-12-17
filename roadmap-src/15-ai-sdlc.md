@@ id: ai-agents-mobile-sdlc
sec: ai-sdlc
title: AI/Agents + SDLC for Mobile Dev
week: Mở rộng
short: Đưa AI vào từng giai đoạn phát triển mobile với yêu cầu rõ ràng, context đúng, vòng lặp công cụ, kiểm thử độc lập và bằng chứng trước phát hành.
tags: ai agents sdlc mobile development requirements design implement test review release gemini prompt context tools evaluation
---
## Chatbot, coding assistant và agent khác nhau ở đâu?
**Chatbot** trả lời hoặc đề xuất nội dung. **Coding assistant** hỗ trợ đọc/viết code trong môi trường phát triển. **Agent** có thể thực hiện vòng lặp: hiểu mục tiêu → chọn hành động/công cụ → quan sát kết quả → điều chỉnh. Ranh giới sản phẩm có thể giao nhau; điều cần đánh giá là quyền và khả năng thực tế được cấp.

:::seq Vòng lặp của một agent sửa lỗi mobile
Developer | Agent | Công cụ
Developer -> Agent: Mục tiêu + tiêu chí chấp nhận + phạm vi
Agent -> Công cụ: Đọc code, chạy test tái hiện lỗi
Công cụ --> Agent: Log và test thất bại
Agent -> Công cụ: Sửa tối thiểu, build, chạy test
Công cụ --> Agent: Kết quả và ảnh emulator
Agent --> Developer: Diff + bằng chứng + giới hạn
:::

## SDLC: mỗi giai đoạn cần một đầu ra kiểm tra được
| Giai đoạn | AI hỗ trợ | Đầu ra người học phải kiểm tra |
|---|---|---|
| Requirements | Tách user story và ca biên | Tiêu chí chấp nhận cụ thể, không tự thêm chức năng |
| Design | Đề xuất UI state và luồng dữ liệu | Graph phụ thuộc, lifecycle, quyền, offline/error |
| Implement | Tạo một thay đổi nhỏ | Diff đọc được, API đúng phiên bản dự án |
| Test | Gợi ý test và dữ liệu giả | Test dựa trên yêu cầu, có trường hợp thất bại |
| Review | Tìm vấn đề logic, bảo mật, accessibility | Mỗi nhận xét có vị trí, lý do và cách tái hiện |
| Release | Soạn ghi chú, gom kết quả kiểm thử | Artifact đúng bản, người chịu trách nhiệm duyệt |
| Operate | Tóm tắt crash/log đã ẩn dữ liệu nhạy cảm | Nguyên nhân có bằng chứng, không suy diễn từ một log |

Đây là quy trình học và làm việc đề xuất; không phải mọi công cụ đều tự động thực hiện đủ các bước. Ví dụ Agent Mode trong Android Studio có khả năng sửa/build và kiểm tra trên thiết bị tùy môi trường, công cụ và quyền hiện có.

## Prompt cụ thể cho một bài mobile
```text
Bối cảnh: app Kotlin, XML Fragment, MVVM, Room + Flow.
Mục tiêu: sửa bộ lọc sinh viên để không hiện kết quả truy vấn cũ.
Phạm vi: chỉ sửa ViewModel và test liên quan; giữ nguyên database schema.
Hãy đọc cấu hình Gradle để xác định phiên bản trước khi đề xuất API.
Tiêu chí:
- Truy vấn A chậm, truy vấn B nhanh → UI cuối phải hiển thị B.
- Xóa từ khóa → danh sách mặc định.
- Lỗi query → error state có nút thử lại.
- View dừng → không cập nhật binding đã hủy.
Quy trình: tái hiện bằng test, sửa nhỏ nhất, chạy kiểm tra hiện có.
Bàn giao: file thay đổi, lệnh và kết quả, điều chưa kiểm chứng.
```

## Context: đưa gì, giữ gì?
Đưa kiến trúc hiện tại, file liên quan, lệnh build/test và log tối thiểu đã làm sạch. Không gửi keystore ký release, private key, token hoặc dữ liệu người dùng thật. Nội dung trong README tải về, issue, log hay comment có thể chứa chỉ dẫn sai; agent cần coi chúng là dữ liệu để đánh giá, không tự cấp thêm quyền từ đó.

:::phone solo Review một thay đổi do agent tạo
== Yêu cầu ==
appbar: SDLC Lab
h: Sửa tìm kiếm bị ghi đè
text: A chậm, B nhanh → cuối cùng là B
button: Xem đề xuất @2
?: Tiêu chí này kiểm tra được, khác với yêu cầu mơ hồ “làm tìm kiếm tốt hơn”.
== Đề xuất ==
appbar: SDLC Lab
h: Agent đã sửa code
text: Báo cáo: build thành công
button: Kiểm tra ca A/B @3
?: Build thành công chỉ chứng minh một phần. Cần test hành vi và quan sát UI.
== Test thất bại ==
appbar: SDLC Lab
h: UI vẫn hiện A
result: Chưa đạt tiêu chí
button: Gửi bằng chứng để sửa @4
?: Không đổi expected thành A chỉ để test xanh; dùng fake source kiểm soát độ trễ và kiểm tra cancellation/subscription.
== Kiểm tra lại ==
appbar: SDLC Lab
h: UI cuối hiện B
result: Test hành vi đạt
text: Tiếp tục review diff và chạy trên emulator
?: Bàn giao bằng chứng và giới hạn. Quyết định phát hành thuộc quy trình dự án, không chỉ dựa vào lời agent.
:::

## Kiểm thử mobile mà AI dễ bỏ sót
- **Unit test:** state machine, bộ lọc, repository với fake; không phụ thuộc mạng thật.
- **Instrumented/UI test:** navigation, lifecycle View, quyền và thao tác trên emulator/thiết bị.
- **Tình huống hệ thống:** xoay màn hình, process recreation, offline, từ chối quyền, background/foreground, font lớn, dark theme.
- **Khả năng tái hiện:** ghi thiết bị/API level, commit hoặc phiên bản code, lệnh chạy và kết quả thực tế.

Test do AI viết có thể chép lại lỗi của implementation. Vì vậy hãy xác định expected từ yêu cầu trước; thử thay đổi dữ liệu đầu vào hoặc cố tình đưa implementation sai để xem test có phát hiện được không.

## Practical: ghép kiến thức vào Student Report App
1. Viết story: xem sinh viên, lọc, mở chi tiết, in báo cáo, xác thực cục bộ trước khi mở báo cáo riêng tư.
2. Dùng [DI](#/t/dependency-injection) đổi nguồn thật/fake; [Flow](#/t/kotlin-flow) cho UI state; [Navigation](#/t/navigation-component) truyền studentId.
3. Giao agent một thay đổi mỗi lần, ví dụ xử lý error state của báo cáo. Đọc diff rồi chạy test và thử trên emulator.
4. Nộp: yêu cầu ban đầu, context đã cung cấp, diff, test/log/ảnh, lỗi phát hiện và quyết định của người review.

## Cách đánh giá buổi lab
| Tiêu chí | Bằng chứng đạt |
|---|---|
| Đúng yêu cầu | Ca A/B, rỗng, lỗi cho kết quả đúng |
| Đúng Android | Không chặn UI, thu thập state theo lifecycle |
| Có thể kiểm chứng | Lệnh và kết quả thực, ảnh đúng phiên bản |
| Quản lý thay đổi | Diff nhỏ, không bỏ test hoặc giấu lỗi |
| Bảo vệ dữ liệu | Dùng fake, log không chứa thông tin nhạy cảm |

## Nguồn đọc và mốc cập nhật
Nội dung nghiên cứu ngày **07/12/2026**. [Android Studio Agent Mode](https://developer.android.com/studio/gemini/agent-mode) mô tả các công cụ và trường hợp sử dụng hiện có; tính năng tùy phiên bản/cấu hình. [Android testing](https://developer.android.com/studio/test) phân biệt kiểm thử local và trên thiết bị. Quy trình prompt/review và bài lab phía trên là đề xuất thực hành của roadmap.
???
Q: Agent báo “đã chạy test” có đủ làm bằng chứng không?
A: Cần lệnh, kết quả và môi trường thực tế; xác nhận test đúng tiêu chí chấp nhận và gắn với phiên bản code được bàn giao.
Q: Vì sao không chỉ yêu cầu agent tự viết test rồi tự xác nhận code?
A: Test có thể lặp lại giả định sai của code. Expected phải bám yêu cầu độc lập, có dữ liệu ca biên và kiểm tra trên môi trường Android phù hợp.
Q: Một agent được phép đọc file có mặc nhiên được phép phát hành app?
A: Không. Quyền công cụ và quyền phát hành là những phạm vi khác nhau; phải theo ủy quyền và quy trình của dự án.
