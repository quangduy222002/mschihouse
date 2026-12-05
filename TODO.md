# Việc cần làm: House MsChi 3D

Cập nhật 05/12/2026. Hai bước đã xong:
- Rà cả 5 tầng: đối chiếu với mặt bằng concept bằng ảnh chồng top-down và dựng đủ các vật thể có trên bản vẽ, sau đó đối chiếu với render.
- Sửa mặt tiền: đưa khối trụ lầu 2 vào trong ranh đất.

Toạ độ ghi bên dưới là toạ độ trong code (xem CLAUDE.md):
- x tính từ tường sau (0) ra mặt tiền (14.25);
- z từ 0 đến 4.7, theo ảnh mặt bằng.

## Mikey cần làm

- [x] Bật GitHub Pages: vào Settings → Pages → Source, chọn **GitHub Actions** (workflow `.github/workflows/pages.yml`
  build và deploy mỗi lần push lên `main`). Sau khi bật, trang chạy ở https://quangduy222002.github.io/mschihouse/.

## Mặt tiền (`blender/house/shell.py`)

- [ ] **Bo cong các ô mở ở lầu 2 và lầu 3.** Render trang 3–5 có vòm lõm cong ở chân khối trụ (ngay trên hốc tầng lửng)
  và mép trên ban công lầu 3 cũng cong. Hiện các ô mở vẫn là hình chữ nhật: `hRect(.3, 4.4, 5.55, 8.25)` và
  `hRect(.3, 4.4, 8.55, 10.9)`.
- [x] **Cắt sàn lầu 3 theo lan can cong** ở mặt trên khối trụ (tâm (11.03, 2.3), r 2.97, góc 86.7°–128.8°). Bên ngoài
  lan can vẫn còn một dải sàn thừa. Phần sàn này nằm trong `blender/house/floor3.py`. Đã cắt sàn và lớp gạch lô gia theo
  cung lan can (05/12).
- [ ] **Lỗ thông tầng phía trước lầu 3** (¼ hình tròn, tâm (12.82, 2.62), r 1.17): cây từ bồn lầu 2 mọc xuyên lên đây.
  - Cần xem render trang 3–4 để quyết định sàn sân thượng lầu 4 có phải khoét lỗ cho cây đi tiếp lên không.
  - Hiện lầu 4 có bồn cây tròn riêng, tâm (13.84, 3.45).
- [ ] Nhìn lại mặt tiền từ ngoài đường, cùng với bồn cây sân thượng.

## Chế độ đi bộ (`src/app/places.js`, `src/main.js`)

- [x] **SPOTS:** vài điểm xuất phát đang nhìn thẳng vào tường hoặc cửa. Ví dụ: điểm "Lầu 4" nhìn vào cửa phòng làm việc.
  Cần chỉnh hướng nhìn. Đã rà cả 7 điểm (05/12): chỉ điểm "Lầu 4" phải sửa; giờ đứng cuối hành lang (2.1, 4.3) nhìn dọc
  về phía cầu thang.
- [ ] **ROOMS** (tên phòng hiện ở góc màn hình): rà lại sau khi tường đã đổi.
  - [x] Trệt: WC 01 khớp tường (9.01–11.63, z 3.55); sảnh và gara khớp vách kính x 12.76.
  - [x] Lầu 2: WC 03 từ z 1.53, closet tới z 2.55 (tường lỗ cầu thang).
  - [ ] Lầu 4: tường cong chữ S của phòng làm việc (tên phòng dùng hình chữ nhật, góc ngoài chữ S vẫn hiện "Phòng làm việc").
- [x] **Bản đồ lệch khoảng 8 cm theo trục z.** Trên ảnh mặt bằng, mặt trong của tường biên nằm ở z ≈ .03 / 4.52, còn
  trong model là .1 / 4.6. Đã dời khung ảnh 7.5 cm (z 5.225 … −.375) trong `updateMap` và `tools/topdown.js` (05/12).

## Chỗ khác bản vẽ: cần khách xác nhận

Khi render và mặt bằng khác nhau thì model theo render. Ba chỗ là ngoại lệ, giữ theo mặt bằng hoặc vẽ trạng thái mở
để đi qua được: tủ lạnh ở Trệt, cửa WC 02 ở Lầu 2 và cửa lùa ô tròn ở Lầu 4.

| Tầng | Chỗ | Mặt bằng | Model đang làm |
|---|---|---|---|
| Trệt | Phòng khách | sofa chữ L có chaise | sofa cong 2 mảnh + armchair (render); bàn trà lớn hơn |
| Trệt | Tủ giày gara | cửa xếp | cửa gỗ 2 cánh có ô tròn (render) |
| Trệt | Đảo bếp, bàn sân sau | đảo chữ nhật, bàn chữ nhật | đảo theo render (trống terrazzo + bồn cây), bàn tròn |
| Trệt | Tủ lạnh | quay về phía −x | giữ theo mặt bằng; render trang 18 trông như quay về phía bàn ăn |
| Lửng | Cửa kho | cửa mở | 3 cánh trượt kẻ ô (render) |
| Lửng | Khu tủ phòng ngủ 01 | sào treo + khoang kín | tủ ngăn kéo + gương vòm + tủ 4 cánh (render) |
| Lầu 2 | Closet master | bàn trang điểm dài, cửa 2 cánh | bàn trang điểm ở hốc cửa sổ, cửa 1 cánh vòm, vòm + 2 cửa ẩn sang phòng ngủ (render) |
| Lầu 2 | Cuối hành lang | lan can kính | cửa sổ hình viên thuốc (render trang 38) |
| Lầu 2 | Cửa WC 02 | cửa trượt | giữ cửa trượt: render trông như cửa mở bản lề, nhưng cánh mở sẽ chắn lối vào khoang tắm |
| Lầu 3 | Phòng giặt | bồn rửa ở tường sau, quầy sâu .35 | bồn trong quầy dài, quầy sâu .65, kệ gỗ dưới cầu thang (render) |
| Lầu 3 | Closet | tủ phía WC | ghế sofa + hốc treo áo choàng (render) |
| Lầu 3 | Phòng ngủ 04 | – | chỉ 1 tab đầu giường, phía bên kia không đủ chỗ |
| Lầu 4 | Phòng làm việc | bàn có bán đảo, ghế quay +z | bàn chữ L dọc tường biên, ghế quay về cửa sổ (render) |
| Lầu 4 | Cửa WC 05 | cửa trượt | cửa trắng mở bản lề, có gương và tủ phía phòng làm việc (render) |
| Lầu 4 | Cửa lùa ô tròn sang phòng ngủ 05 | – | để mở cho đi bộ vào được; render vẽ cửa đóng |

Chưa dựng vì ký hiệu chưa rõ:
- Trệt: nét nhỏ giữa vách phòng khách và chaise (x 4.8–5.0).
- Lầu 3: ô nét đứt ở góc phòng làm việc (x 3.8–4.28, z .16–.36).

## Chưa làm

- [ ] **Tay nắm tủ quần áo** theo render trang 86–90 ("Tay nắm tủ quần áo"): chưa rà.
- [ ] **Hiệu năng:** đo FPS trên điện thoại thật (chế độ LITE) sau khi đã thêm nhiều chi tiết. Nếu chậm thì gộp mesh
  hoặc giảm segment của các đường cong.
- [ ] **Ghi chú cuối trang** (`index.html`): cập nhật nếu nội dung thay đổi.

## Cách kiểm tra

```bash
npm install
npm run dev                         # xem thử, tự tải lại khi sửa
node tools/topdown.js f2            # ảnh chồng: out/top-f2.png
SCALE=2 CUT=.9 node tools/topdown.js g,m
```

Trong ảnh, nét đỏ là mặt bằng, phía dưới là model. Chỗ nào có nét đỏ mà bên dưới trống là model đang thiếu.
