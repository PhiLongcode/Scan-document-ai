# Design System 



---

## 1. Bảng màu (Color Palette)

### Primary Colors

| Token | Hex | Mô tả |
|---|---|---|
| `--color-primary` | `#1E74D4` | Màu xanh chủ đạo — dùng cho tiêu đề section, icon, link |
| `--color-primary-light` | `#E8F1FB` | Nền card nhạt xanh (ví dụ: card "Lịch học trong tuần") |
| `--color-primary-text` | `#1E74D4` | Số liệu nổi bật màu xanh (số "10") |

### Semantic / Status Colors

| Token | Hex | Mô tả |
|---|---|---|
| `--color-success` | `#00B050` | Số liệu xanh lá — "0 Lịch thi trong tuần" |
| `--color-success-light` | `#E6F5EC` | Nền card xanh lá nhạt |
| `--color-danger` | `#D9001B` | Cảnh báo đỏ — "0 Thông báo nhắc nhở", text lỗi |
| `--color-danger-light` | `#FDECEA` | Nền card đỏ nhạt |
| `--color-warning` | `#F59E0B` | Dùng cho trạng thái chú ý (nếu có) |

### Neutral Colors

| Token | Hex | Mô tả |
|---|---|---|
| `--color-bg-page` | `#F4F6FA` | Nền trang tổng thể |
| `--color-bg-card` | `#FFFFFF` | Nền card/panel |
| `--color-border` | `#E0E6EF` | Đường viền card, divider |
| `--color-text-primary` | `#1A1A2E` | Văn bản chính (label, nội dung) |
| `--color-text-secondary` | `#6B7280` | Văn bản phụ, mô tả, placeholder |
| `--color-text-heading` | `#1E74D4` | Tiêu đề section (màu primary) |
| `--color-sidebar-bg` | `#1E3A5F` | Sidebar trái (dark navy) |

### Chart Colors

| Token | Hex | Mô tả |
|---|---|---|
| `--color-chart-blue` | `#1E74D4` | Tổng số tín chỉ hoàn thành (donut ngoài) |
| `--color-chart-green` | `#00B050` | Số tín chỉ đã học (donut trong) |

---

## 2. Typography

### Font Family

```css
--font-primary: 'Be Vietnam Pro', 'Segoe UI', sans-serif;
/* Dùng cho toàn bộ nội dung — tiêu đề, body, label */
```

### Type Scale

| Token | Size | Weight | Line Height | Dùng cho |
|---|---|---|---|---|
| `--text-section-title` | `18px` | `700` | `1.4` | Tiêu đề card lớn ("Hồ sơ sinh viên") |
| `--text-label-heading` | `14px` | `600` | `1.4` | Tiêu đề nhóm thông tin ("Thông tin sinh viên") |
| `--text-body` | `13px` | `400` | `1.6` | Nội dung văn bản thông thường |
| `--text-body-bold` | `13px` | `600` | `1.6` | Label in đậm đi kèm giá trị |
| `--text-stat-large` | `28px` | `700` | `1.2` | Số liệu nổi bật (10, 0, 104/120) |
| `--text-stat-label` | `12px` | `400` | `1.4` | Nhãn bên dưới số liệu |
| `--text-link` | `13px` | `400` | `1.4` | Link mã học phần (màu primary, underline hover) |
| `--text-nav-icon` | `11px` | `400` | `1.2` | Nhãn icon shortcut menu |

---

## 3. Spacing System

Hệ thống spacing theo bội số 4px:

| Token | Value | Dùng cho |
|---|---|---|
| `--space-1` | `4px` | Khoảng cách nhỏ nhất, inline gap |
| `--space-2` | `8px` | Gap nội bộ, padding icon |
| `--space-3` | `12px` | Padding row trong list |
| `--space-4` | `16px` | Padding card nội dung |
| `--space-5` | `20px` | Padding card tiêu đề |
| `--space-6` | `24px` | Gap giữa các card |
| `--space-8` | `32px` | Margin section lớn |

---

## 4. Border & Shadow

```css
--border-radius-sm:   6px;   /* Button, tag, badge */
--border-radius-md:   10px;  /* Card nội dung */
--border-radius-lg:   16px;  /* Card lớn (Hồ sơ sinh viên) */

--border-color:       #E0E6EF;
--border-width:       1px;

--shadow-card:        0 2px 8px rgba(0, 0, 0, 0.06);
--shadow-card-hover:  0 4px 16px rgba(30, 116, 212, 0.12);
```

---

## 5. Component Patterns

### 5.1 Card

```
┌─────────────────────────────────────────┐
│  [Section Title]                         │  ← tiêu đề xanh, font 18px bold
│  ─────────────────────────────────────  │  ← optional divider
│                                          │
│  [Content area]                          │
│                                          │
└─────────────────────────────────────────┘
```

- Background: `--color-bg-card`
- Border-radius: `--border-radius-lg`
- Box-shadow: `--shadow-card`
- Padding: `--space-5` (20px)

---

### 5.2 Info Group (Thông tin 2 cột)

Dùng trong block "Thông tin xét tuyển", "Thông tin sinh viên":

```
[Label in đậm]:   [Giá trị]
[Label in đậm]:   [Giá trị]
```

- Label: `--text-body-bold`, màu `--color-text-primary`
- Value: `--text-body`, màu `--color-text-primary`
- Gap giữa các dòng: `--space-2` (8px)

---

### 5.3 Stat Card (Mini KPI)

```
┌──────────────────────┐
│                       │
│    [Số lớn]           │  ← 28px bold, màu status
│    [Nhãn nhỏ]         │  ← 12px, màu text-secondary
│                       │
└──────────────────────┘
```

3 variant màu nền:
- **Blue** (`--color-primary-light`) — Lịch học
- **Green** (`--color-success-light`) — Lịch thi
- **Red** (`--color-danger-light`) — Thông báo nhắc nhở

---

### 5.4 Shortcut Icon Grid

Hàng icon shortcut nằm ngang, mỗi item:

```
[Icon SVG 28px]
[Label 11px]
```

- Nền hover: nhạt xanh `--color-primary-light`
- Border-radius: `--border-radius-md`
- Khoảng cách đều nhau, responsive flex/grid

---

### 5.5 Table Row List (Lớp học phần)

```
[Tên môn học / Mã học phần (link)]    [Số tín chỉ]
────────────────────────────────────────────────────
[Tên môn học / Mã học phần (link)]    [Số tín chỉ]
```

- Header row: text-secondary, uppercase nhẹ
- Divider: `1px solid --color-border`
- Mã học phần: link màu `--color-primary`

---

### 5.6 Donut Chart (Tiến độ học tập)

- 2 vòng concentric — outer: `--color-chart-blue`, inner: `--color-chart-green`
- Label trung tâm: `104/120` — font bold 18px
- Legend bên dưới: chấm màu + text 12px

---

### 5.7 Dropdown Select

```
[Label]  [NH 2025-2026 HK3  ▾]
```

- Border: `1px solid --color-border`
- Border-radius: `--border-radius-sm`
- Font: 13px, màu text-primary

---

## 6. Iconography

- Style: **Line icon** (stroke), không fill
- Màu: `--color-primary` (`#1E74D4`)
- Kích thước shortcut grid: `28×28px`
- Kích thước inline: `16×16px`
- Thư viện gợi ý: **Phosphor Icons** hoặc **Lucide**

---

## 7. Layout Grid

```
Sidebar  │  Main Content
  60px   │  fluid (max ~1200px)
```

- Main content dùng CSS Grid 3 cột ở bottom section:
  - `Lớp học phần` — 1fr
  - `Kết quả học tập` — 1fr
  - `Tiến độ học tập` — 1fr
- Gap giữa cột: `--space-6` (24px)
- Responsive breakpoint gợi ý: `768px` (collapse sidebar, stack cards)

---

## 8. States & Interactions

| State | Behavior |
|---|---|
| Link hover | Underline + màu đậm hơn 10% |
| Card hover | `--shadow-card-hover` + translate Y -2px |
| Button hover | Brightness 90% |
| Icon shortcut hover | Nền `--color-primary-light`, scale 1.05 |
| Dropdown focus | Border `--color-primary`, outline none |
| Loading | Skeleton shimmer trên card content |

---

## 9. Accessibility

- Contrast ratio tối thiểu: **4.5:1** cho text thường, **3:1** cho text lớn
- Focus outline: `2px solid --color-primary` với offset 2px
- Alt text cho avatar và icon có nghĩa
- Không dùng màu đơn thuần để truyền thông tin — kết hợp icon + màu + text

---

## 10. CSS Variables — Tổng hợp

```css
:root {
  /* Colors */
  --color-primary:         #1E74D4;
  --color-primary-light:   #E8F1FB;
  --color-success:         #00B050;
  --color-success-light:   #E6F5EC;
  --color-danger:          #D9001B;
  --color-danger-light:    #FDECEA;
  --color-bg-page:         #F4F6FA;
  --color-bg-card:         #FFFFFF;
  --color-border:          #E0E6EF;
  --color-text-primary:    #1A1A2E;
  --color-text-secondary:  #6B7280;
  --color-text-heading:    #1E74D4;
  --color-sidebar-bg:      #1E3A5F;
  --color-chart-blue:      #1E74D4;
  --color-chart-green:     #00B050;

  /* Typography */
  --font-primary:          'Be Vietnam Pro', 'Segoe UI', sans-serif;

  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;

  /* Border */
  --border-radius-sm:  6px;
  --border-radius-md:  10px;
  --border-radius-lg:  16px;
  --border-color:      #E0E6EF;
  --border-width:      1px;

  /* Shadow */
  --shadow-card:       0 2px 8px rgba(0, 0, 0, 0.06);
  --shadow-card-hover: 0 4px 16px rgba(30, 116, 212, 0.12);
}
```

---

*Design System v1.0*
