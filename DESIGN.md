---
name: "Cổng Báo Cáo Công Việc — Ban DVKH Nhựa Tiền Phong"
description: "Hệ thống thị giác Sắc nước ban mai cho cổng đăng nhập nội bộ 365 ngày của Ban Dịch Vụ Khách Hàng — Công ty CP Nhựa Thiếu Niên Tiền Phong (Hải Phòng)."
colors:
  primary-emerald: "#09684C"
  primary-emerald-hover: "#07533C"
  primary-emerald-active: "#063F2D"
  focus-green: "#146B45"
  brand-leaf: "#5EB332"
  daylight-ground: "#F5FBFA"
  card-surface: "#FFFFFF"
  mint-pill-bg: "#DBF5EF"
  mint-badge-bg: "#E0F6F1"
  input-focus-bg: "#EDF9F6"
  ink-deep: "#0C2E2B"
  ink-primary: "#123B33"
  ink-secondary: "#25403E"
  ink-muted: "#48645F"
  ink-placeholder: "#506C67"
  border-card: "#D2E4DF"
  border-input: "#C2D9D3"
  border-mint: "#C1E5DC"
  alert-ink: "#8E2E20"
  alert-bg: "#FFF1EC"
  alert-border: "#E8B8AA"
typography:
  display:
    fontFamily: "'Be Vietnam Pro', system-ui, -apple-system, sans-serif"
    fontSize: "clamp(26px, 2.42vw, 34px)"
    fontWeight: 700
    lineHeight: 1.18
    letterSpacing: "-0.022em"
  headline:
    fontFamily: "'Be Vietnam Pro', system-ui, -apple-system, sans-serif"
    fontSize: "20px"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  title:
    fontFamily: "'Be Vietnam Pro', system-ui, -apple-system, sans-serif"
    fontSize: "15.5px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Be Vietnam Pro', system-ui, -apple-system, sans-serif"
    fontSize: "14.5px"
    fontWeight: 500
    lineHeight: 1.45
    letterSpacing: "0em"
  label:
    fontFamily: "'Be Vietnam Pro', system-ui, -apple-system, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.005em"
rounded:
  xs: "5px"
  sm: "8px"
  md: "9px"
  lg: "16px"
  pill: "9999px"
spacing:
  xs: "5px"
  sm: "8px"
  md: "12px"
  lg: "22px"
  xl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.primary-emerald}"
    textColor: "{colors.card-surface}"
    rounded: "{rounded.md}"
    padding: "0 18px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.primary-emerald-hover}"
    textColor: "{colors.card-surface}"
    rounded: "{rounded.md}"
    padding: "0 18px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.card-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "42px"
  card-login:
    backgroundColor: "{colors.card-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.lg}"
    padding: "23px 22px 24px"
    width: "368px"
  input-field:
    backgroundColor: "{colors.card-surface}"
    textColor: "{colors.ink-deep}"
    rounded: "{rounded.sm}"
    padding: "8px 13px"
    height: "40px"
  badge-context:
    backgroundColor: "{colors.mint-pill-bg}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "40px"
  badge-internal:
    backgroundColor: "{colors.mint-badge-bg}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "28px"
  alert-error:
    backgroundColor: "{colors.alert-bg}"
    textColor: "{colors.alert-ink}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
---

# Design System: Cổng Báo Cáo Công Việc — Ban DVKH Nhựa Tiền Phong

## Overview

**Creative North Star: "Sắc nước ban mai"**

Hệ thống thị giác **Sắc nước ban mai** đưa sắc xanh lá tươi đặc trưng của thương hiệu Nhựa Tiền Phong vào không gian ánh sáng ban ngày trong trẻo, nhẹ nhàng và bền mắt suốt 365 ngày vận hành tại Ban Dịch Vụ Khách Hàng. Thay vì phủ nền đậm nặng hay mô phỏng màn hình SaaS xám phẳng vô danh, bề mặt mở ra một hành lang trục giữa trắng sương hoàn toàn phẳng và sạch, được ôm hai bên rìa bởi hai dải khúc xạ ánh nước nông chuyển êm từ xanh lá Tiền Phong sang xanh bạc hà và xanh trời ban mai.

Mọi quyết định về màu chữ, độ cao nút, khoảng thở và tương tác đều phục vụ nhịp làm việc lặp lại hằng ngày của nhân sự văn phòng và hiện trường kho: mở cổng ra là thấy ngay giờ, ngày, lời chào theo buổi tại Việt Nam cùng kỳ báo cáo đang mở, rồi vào thẳng biểu mẫu đăng nhập trắng tinh khiết chỉ trong một nhịp gõ. Sự tiết chế này cũng tạo nền tảng trung tính chuẩn mực để các giao diện mùa vụ (`noel-advent`, `tet-2027-c`) trở thành điểm nhấn khi Quản trị viên kích hoạt.

**Key Characteristics:**
- Hành lang trục giữa trắng sương sáng phẳng (`#F5FBFA`) không nhiễu nền, đảm bảo độ rõ tuyệt đối cho biểu mẫu và số liệu thời gian thực.
- Hai dải ảnh khúc xạ ánh nước ban mai biên trái và biên phải tách lớp hoàn toàn khỏi vùng nhập liệu, dùng mặt nạ chuyển êm không lộ đường cắt.
- Bộ phông `Be Vietnam Pro` tự lưu trữ nội bộ (WOFF2 400–800 tiếng Việt + Latin) bảo đảm dấu tiếng Việt sắc nét ngay cả khi PWA chạy ngoại tuyến.
- Phản hồi điều khiển Uiverse Galaxy tinh gọn theo nguyên tắc mặt nút đặc tĩnh, viền sáng mảnh `180ms`, tương thích đầy đủ bàn phím và `prefers-reduced-motion`.

## Colors

Bảng màu sử dụng chiến lược **Restrained Daylight** — nền trắng sương và thẻ trắng tinh khiết làm chủ đạo, sắc xanh lục bảo sâu giữ vai trò hành động chính, sắc xanh lá Tiền Phong xuất hiện tự nhiên trong lớp khúc xạ ánh nước và viền hover.

### Primary
- **Lục bảo Tiền Phong (`primary-emerald`)** (`#09684C`): Màu nền đặc của nút hành động chính `Đăng nhập` và dấu tích ghi nhớ đăng nhập, đạt tương phản 6,82:1 với chữ trắng.
- **Lục bảo sâu (`primary-emerald-hover`)** (`#07533C`): Trạng thái rê chuột trên nút chính, đi kèm viền sáng mảnh xanh lá thương hiệu.
- **Lục bảo nhấn (`primary-emerald-active`)** (`#063F2D`): Trạng thái nhấn giữ nút chính, tăng độ chắc chắn khi thao tác.
- **Xanh lấy nét (`focus-green`)** (`#146B45`): Viền lấy nét ô nhập liệu và đường viền bàn phím `:focus-visible`.

### Secondary
- **Xanh lá Nhựa Tiền Phong (`brand-leaf`)** (`#5EB332`): Sắc xanh thương hiệu chủ đạo xuất hiện qua dải ánh nước khúc xạ bên trái và viền sáng nhẹ `180ms` khi rê chuột lên nút chính.
- **Nền bạc hà thanh ngữ cảnh (`mint-pill-bg`)** (`#DBF5EF`) & **Nền nhãn nội bộ (`mint-badge-bg`)** (`#E0F6F1`): Hai sắc bạc hà nhẹ định vị thanh thời gian thực và nhãn `Truy cập nội bộ`.
- **Nền ô nhập khi lấy nét (`input-focus-bg`)** (`#EDF9F6`): Nhuộm nhẹ ô nhập liệu đang hoạt động để người dùng nhận biết tức thì vị trí con trỏ.
- **Đỏ đất cảnh báo (`alert-ink` `#8E2E20`, `alert-bg` `#FFF1EC`, `alert-border` `#E8B8AA`)**: Hệ màu dành riêng cho hộp báo lỗi đăng nhập và thanh cảnh báo 5 lần thử (đạt tương phản 7,43:1).

### Neutral
- **Trắng sương ban mai (`daylight-ground`)** (`#F5FBFA`): Nền gốc toàn màn hình của trục giữa.
- **Trắng tinh khiết (`card-surface`)** (`#FFFFFF`): Bề mặt thẻ đăng nhập nổi, ô nhập liệu trạng thái nghỉ và nút phụ `Cài đặt ứng dụng`.
- **Mực thông sâu (`ink-deep`)** (`#0C2E2B`): Tiêu đề hiển thị lớn, tiêu đề thẻ `Đăng nhập`, tên thương hiệu và nội dung người dùng gõ trong ô nhập.
- **Mực lục trầm (`ink-primary`)** (`#123B33`) & **Mực phụ lục (`ink-secondary`)** (`#25403E`): Văn bản giới thiệu, nhãn trường nhập liệu và dòng vận hành.
- **Mực chú thích (`ink-muted`)** (`#48645F`) & **Mực gợi ý (`ink-placeholder`)** (`#506C67`): Chân trang pháp nhân Hải Phòng và văn bản gợi ý trong ô nhập (đều đạt ≥ 5,7:1 trên nền trắng).
- **Viền sương mảnh (`border-card` `#D2E4DF`, `border-input` `#C2D9D3`, `border-mint` `#C1E5DC`)**: Hệ viền `1px–1.5px` pha sắc xanh nhẹ, tuyệt đối không dùng xám trung tính vô hồn.

### Named Rules
**The Static Face Rule.** Mặt nút chính `#09684C` luôn giữ màu đặc ổn định ở mọi trạng thái nghỉ, rê chuột và đang xác thực; phản hồi thị giác chỉ đến từ đổi sắc nền có kiểm soát và viền sáng mảnh `180ms`, tuyệt đối không chạy vệt sáng quét ngang (sheen/marquee) trên mặt nút.

**The Tinted Daylight Ink Rule.** Mọi chữ phụ, viền và chú thích trên nền `#F5FBFA` và `#FFFFFF` đều phải pha sắc lục thông (tối thiểu 4,5:1 WCAG AA), không dùng xám trung tính hoặc chữ nhạt dưới 4,5:1.

## Typography

**Display Font:** Be Vietnam Pro (tự lưu trữ nội bộ `.woff2`, fallback `system-ui, -apple-system, sans-serif`)
**Body Font:** Be Vietnam Pro (tự lưu trữ nội bộ `.woff2`, fallback `system-ui, -apple-system, sans-serif`)

**Character:** Một họ chữ Việt hóa chuẩn mực (`Be Vietnam Pro`) xuyên suốt từ tiêu đề chính đến nhãn biểu mẫu, giữ dấu tiếng Việt thoáng, rõ nét ở mọi tỷ lệ phóng Windows DPI và màn hình di động; số giờ/ngày trong thanh ngữ cảnh khóa `tabular-nums lining-nums` để không rung khung khi nhảy phút.

### Hierarchy
- **Display** (`700`, `clamp(26px, 2.42vw, 34px)`, `1.18`, tracking `-0.022em`): Tiêu đề chính `Cổng Báo Cáo Công Việc` căn giữa trục, đứng độc lập không có nhãn phụ (eyebrow) phía trên.
- **Headline** (`800`, `20px`, `1.25`, tracking `-0.015em`): Tiêu đề khối biểu mẫu `Đăng nhập` căn trái trong thẻ trắng.
- **Title** (`700` / `500`, `15.5px`, `1.3`): Cụm nhận diện `Nhựa Tiền Phong · 67 năm thương hiệu` bên cạnh logo chính thức.
- **Body** (`500`–`700`, `14.5px`, `1.45`, giới hạn rộng `560px` cân dòng): Giới thiệu đơn vị `Ban Dịch Vụ Khách Hàng` cùng mục tiêu nghiệp vụ ngay dưới tiêu đề chính và dòng 3 nhịp `Ghi nhận · Đối chiếu · Tổng hợp`.
- **Label** (`600`, `13px`, `1.3`, tracking `-0.005em`): Nhãn trường `Tên đăng nhập`, `Mật khẩu`, nhãn ghi nhớ (`13px`, `500`), thanh ngữ cảnh (`14px`, `500`, `tabular-nums`) và chân trang pháp nhân (`12.5px`, `500`).

### Named Rules
**The Self-Standing Heading Rule.** Tiêu đề chính `<h1>` tự mang trọng lượng nhận diện với khoảng thở phía trên rộng hơn phía dưới (`52px` trên desktop so với `10px` dưới); tuyệt đối không đặt dòng eyebrow/kicker chữ in hoa giãn chữ phía trên tiêu đề.

## Layout

Bố cục trục dọc căn giữa một cột đơn gọn gàng trên nền toàn khung (`#loginScreenCanvas`, không dùng CSS `transform: scale()` hay `will-change: transform` để giữ chữ và logo sắc nét tuyệt đối ở mọi mức DPI):

- **Desktop tiêu chuẩn (`≥ 768px`, tham chiếu `1376×768` đến `1536×900`):** Cụm logo + tên thương hiệu neo góc trên trái (`left: 34px; top: 18px`); hai dải ảnh nước khúc xạ neo sát cạnh trái (`width: 23.8%`, `230–410px`) và cạnh phải (`width: 29.5%`, `280–500px`) để chừa hành lang sáng rộng sạch ở giữa; cụm tiêu đề cách đỉnh `clamp(72px, 10.94vh, 104px)`, thẻ đăng nhập cố định `368px` cách cụm tiêu đề `16px`, và chân trang pháp nhân đẩy xuống đáy khung qua `margin-top: auto`.
- **Desktop màn hình thấp (`min-width: 768px` và `max-height: 719px`):** Tự co khoảng đệm đỉnh xuống `52px`, giữ thanh cuộn dọc mảnh nhuộm sắc bạc hà (`6px`, `#B4D7CE`) để toàn bộ nút đăng nhập và nút cài app luôn truy cập được.
- **Mobile PWA (`< 768px`, kiểm chuẩn `390×844 @2x`):** Hai dải ánh nước thu gọn nhẹ về hai góc trên (`140×215px` và `152×200px`, mờ `0.72` kèm mặt nạ chuyển êm xuống dưới), cụm logo căn giữa có đệm `env(safe-area-inset-top)`, ô nhập tăng lên `16px` và chiều cao `44px` (chống iOS tự phóng to và đạt chuẩn chạm 44px), toàn màn hình nằm gọn không cuộn ngang.

## Elevation & Depth

Hệ thống dùng mô hình **Single Elevated Focus Plane**: nền trục giữa và các nhãn thông tin hoàn toàn phẳng hoặc chỉ phân tầng sắc độ nhẹ; chỉ duy nhất thẻ đăng nhập `#FFFFFF` được nâng nhẹ bằng bóng mềm có độ lệch xuống dưới, tách rõ điểm tương tác trung tâm khỏi mặt nền ánh nước.

### Shadow Vocabulary
- **Card Elevation** (`box-shadow: 0 18px 42px -18px rgba(12, 46, 43, 0.14), 0 2px 8px -2px rgba(12, 46, 43, 0.06)`): Đổ bóng dịu nhuộm sắc lục thông cho thẻ đăng nhập trung tâm.
- **Context Pill Inset** (`box-shadow: 0 3px 12px -4px rgba(17, 105, 76, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.78)`): Tạo cảm giác trong nhẹ như mặt kính bạc hà cho thanh ngữ cảnh sống.
- **Primary Button Lift** (`box-shadow: 0 4px 12px -5px rgba(9, 104, 76, 0.36)` / hover `0 0 0 2px rgba(94, 179, 50, 0.24), 0 8px 18px -6px rgba(11, 85, 52, 0.44)`): Neo độ nổi nút hành động và tạo quầng viền mảnh xanh Tiền Phong khi rê chuột.
- **Input Focus Ring** (`box-shadow: 0 0 0 3px rgba(20, 107, 69, 0.14)`): Vòng phản hồi lấy nét rõ ràng xung quanh ô nhập đang hoạt động.

### Named Rules
**The One Lifted Surface Rule.** Chỉ thẻ đăng nhập trung tâm mang bóng nổi; các khối phụ trợ bên trong thẻ (ô nhập, nhãn trạng thái, hộp lỗi, nút cài app) phân tách bằng viền mảnh `1px–1.5px` và sắc nền phẳng, tuyệt đối không lồng thẻ trong thẻ.

## Shapes

Ngôn ngữ hình khối kết hợp sự chỉn chu công nghiệp với độ bo mềm thân thiện:

- **Thẻ đăng nhập:** Bo lớn gọn mắt (`16px`) kèm viền mảnh `1px solid #D2E4DF`.
- **Nút hành động & hộp cảnh báo:** Bo trung bình (`9px`–`10px`), tạo cảm giác bấm chắc tay.
- **Ô nhập liệu:** Bo vừa (`8px`) với viền `1.5px`, chuyển sắc `#146B45` rõ nét khi lấy nét.
- **Hộp kiểm ghi nhớ:** Bo nhỏ (`5px`, kích thước `17×17px`).
- **Thanh ngữ cảnh & nhãn nội bộ:** Viên thuốc tròn hoàn toàn (`9999px`).
- **Dải ánh nước hai biên:** Ảnh raster chất lượng cao đặt full-height với mặt nạ chuyển êm tuyến tính (`mask-image: linear-gradient(...)`) thay vì cắt hình khối cứng hay dùng SVG minh họa.
- **Ngôn ngữ biểu tượng:** Nét mảnh đồng nhất (`outline`, `stroke-width: 1.6` ở khóa `12×12px` và `fa-regular fa-eye` ở nút ẩn/hiện mật khẩu).

## Components

### Buttons
Nút bấm mang phong cách chắc chắn, phản hồi nhanh trong `180ms` và không dịch chuyển bố cục giữa các trạng thái.
- **Shape:** Bo góc vừa (`9px`).
- **Primary (`Đăng nhập →`):** Nền đặc `#09684C`, chữ trắng `#FFFFFF`, đệm ngang `18px`, cao `40px` trên desktop và tối thiểu `44px` trên mobile; kích thước cố định qua các trạng thái `idle`, `auth`, `opening`, `success` (dùng spinner SVG 2 nét gọn và dấu tích xác nhận).
- **Hover / Focus / Active:** Hover chuyển `#07533C` kèm viền `#5EB332` và quầng viền `2px`; active chuyển `#063F2D` kèm nhấn xuống `1px`; bàn phím `:focus-visible` hiện viền `2px solid #146B45` cách `2px`; trạng thái vô hiệu hóa chuyển `#EAF1EC` chữ `#486050`.
- **Secondary (`Cài đặt ứng dụng`):** Nền trắng `#FFFFFF`, viền `1px solid #C8DDD7`, chữ `#193A35`, cao `42px` (mobile `44px`); hover chuyển nền `#F0FAF7` và viền `#8FC4B6`.

### Chips
Hai viên thuốc bo tròn (`9999px`) đồng bộ chất liệu bạc hà nhạt.
- **Thanh ngữ cảnh sống (`#snbmContextPill`):** Nền `rgba(219, 245, 239, 0.92)`, viền `1px solid #C1E5DC`, cao `40px`, đệm ngang `22px`, hiển thị động lời chào theo 4 khung giờ Việt Nam (`05–10h`, `11–12h`, `13–17h`, `18–04h`), giờ `HH:MM`, ngày theo định dạng DD/MM/YYYY và `Kỳ MM/YYYY` cập nhật định kỳ mỗi 15 giây.
- **Nhãn truy cập nội bộ (`#snbmInternalBadge`):** Nền `#E0F6F1`, viền `1px solid #C5E7DF`, cao `28px`, đệm ngang `12px`, đi kèm biểu tượng ổ khóa nét mảnh SVG `12×12px`.

### Cards / Containers
- **Corner Style:** Bo góc `16px`.
- **Background:** Trắng tinh khiết `#FFFFFF`.
- **Shadow Strategy:** Áp dụng quy tắc `Card Elevation` từ mục Elevation & Depth.
- **Border:** `1px solid #D2E4DF`.
- **Internal Padding:** `23px 22px 24px` trên desktop, `20px 18px 18px` trên mobile; rộng tối đa `368px`.

### Inputs / Fields
- **Style:** Viền `1.5px solid #C2D9D3`, nền `#FFFFFF`, bo góc `8px`, cao `40px` (mobile `44px`, cỡ chữ `16px`), màu chữ `#0C2E2B`, gợi ý `#506C67` (`opacity: 1`).
- **Focus:** Viền chuyển `#146B45`, nền nhuộm nhẹ `#EDF9F6`, vòng sáng `0 0 0 3px rgba(20, 107, 69, 0.14)`, dấu nháy `caret-color: #11694C`.
- **Password Toggle & Checkbox:** Nút mắt nét mảnh `34×34px` đặt gọn mép phải ô mật khẩu; hộp kiểm `Ghi nhớ đăng nhập` dùng ô `17×17px` bo `5px` tô `#09684C` khi chọn.
- **Error:** Hộp lỗi `#loginErrorBox` nền `#FFF1EC`, viền `#E8B8AA`, chữ `#8E2E20`, hiển thị thanh tiến độ cảnh báo 5 lần thử.

### Thanh Nhận Diện & Khung Ánh Nước Ban Mai (Signature Component)
Toàn bộ lớp trình diễn của chủ đề (`#snbmStage`, `#snbmBrandBar`, `#snbmHeroHeader`, `#snbmLegalFooter`, `#snbmInternalBadge`) mặc định ẩn (`display: none`) và chỉ kích hoạt khi `#loginScreen` mang thuộc tính `data-login-theme="sac-nuoc-ban-mai"` đồng thời không mang lớp `.hidden`, đảm bảo cô lập tuyệt đối khi Quản trị viên chuyển sang chủ đề `noel-advent` hoặc `tet-2027-c` và đóng màn hình đăng nhập tức thì khi xác thực thành công.

## Do's and Don'ts

### Do:
- **Do** cô lập mọi quy tắc giao diện dưới bộ chọn `#loginScreen[data-login-theme="sac-nuoc-ban-mai"]`, ẩn mặc định toàn bộ phần tử riêng của chủ đề khi chưa chọn, và luôn tôn trọng `#loginScreen.hidden { display: none !important; }`.
- **Do** dùng `Be Vietnam Pro` nội bộ (`assets/fonts/*.woff2`) và bật `font-variant-numeric: tabular-nums lining-nums` cho mọi cụm giờ, ngày và kỳ báo cáo sống.
- **Do** giữ tỷ lệ tương phản văn bản và placeholder tối thiểu 4,5:1 (ưu tiên dải `#0C2E2B`–`#506C67` trên nền trắng/sương và `#FFFFFF` trên `#09684C`).
- **Do** giữ thống nhất phong cách biểu tượng nét mảnh (`stroke-width: 1.6`, kích thước `12–18px`) và kích thước chạm tối thiểu `44px` trên di động.
- **Do** tôn trọng `@media (prefers-reduced-motion: reduce)` bằng cách tắt mọi hiệu ứng chuyển tiếp khi người dùng yêu cầu.

### Don't:
- **Don't** đặt nhãn phụ chữ in hoa giãn chữ (eyebrow/kicker) ngay phía trên tiêu đề chính `<h1>`.
- **Don't** gắn vệt sáng quét ngang (`sheen`/`marquee`) lên mặt nút chính `#09684C` hoặc gắn `will-change: transform` / `transform: scale()` lên `#loginScreenCanvas`.
- **Don't** hiển thị số liệu KPI giả, chứng chỉ ảo hoặc thông báo chào thừa lặp lại bên trong hộp lỗi `#loginErrorBox` khi thanh ngữ cảnh đã hiển thị lời chào sống.
- **Don't** để các phần tử của `Sắc nước ban mai` (đặc biệt là `#snbmBrandBar` hoặc `#snbmStage`) rò rỉ sang hai chủ đề mùa vụ `noel-advent` và `tet-2027-c`.
- **Don't** vẽ minh họa trang trí lớn bằng inline SVG trong `index.html`; mọi đồ họa nền/ánh nước đều xuất dưới dạng ảnh raster có nguồn gốc (provenance) hoặc tài nguyên tĩnh được precache trong `sw.js`.
