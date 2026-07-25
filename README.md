# FBEOD — Workout Tracker

เว็บแอปติดตามการออกกำลังกายส่วนตัว สร้างด้วย **Next.js 14 (App Router)** + **Tailwind CSS**
ข้อมูลทั้งหมดเก็บใน `localStorage` ของเบราว์เซอร์ ไม่มี backend / database / ระบบ login

## ฟีเจอร์

- เลือกโปรแกรมวันนี้ A / B / C / D แบบปุ่มใหญ่ กดง่ายบนมือถือ
- แต่ละท่าออกกำลังกาย: แก้ไขน้ำหนักได้ (แสดงน้ำหนักล่าสุดที่บันทึกไว้), ติ๊กเมื่อทำเสร็จ
- แตะชื่อท่าเพื่อดูประวัติการเปลี่ยนน้ำหนักของท่านั้น (วันที่ + น้ำหนักเก่า → ใหม่)
- ปุ่ม "บันทึกวันนี้" เก็บว่าวันไหนเล่นโปรแกรมไหน ทำท่าอะไรบ้าง ดูย้อนหลังได้ (ล่าสุดอยู่บนสุด)
- Export ข้อมูลทั้งหมดเป็นไฟล์ `.json` และ Import กลับ สำหรับสำรอง/ย้ายเครื่อง
- ธีมดำ-เทา, mobile-first, responsive

## รันบนเครื่องตัวเอง

ต้องมี [Node.js](https://nodejs.org) เวอร์ชัน 18 ขึ้นไป

```bash
npm install
npm run dev
```

เปิดเบราว์เซอร์ไปที่ [http://localhost:3000](http://localhost:3000)

## Build สำหรับ production

```bash
npm run build
npm start
```

## วิธี Deploy ขึ้น Vercel ผ่าน GitHub

1. **สร้าง repo บน GitHub** แล้ว push โค้ดโปรเจกต์นี้ขึ้นไป:

   ```bash
   git init
   git add .
   git commit -m "Initial commit: FBEOD workout tracker"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

2. ไปที่ [vercel.com](https://vercel.com) แล้วล็อกอิน (แนะนำใช้บัญชี GitHub เดียวกัน)

3. กด **Add New... → Project**

4. เลือก **Import** repo ที่เพิ่ง push ขึ้นไป

5. Vercel จะตรวจพบว่าเป็นโปรเจกต์ Next.js อัตโนมัติ (ไม่ต้องตั้งค่าอะไรเพิ่ม) — กด **Deploy**

6. รอสักครู่ ระบบจะให้ลิงก์ `https://<project-name>.vercel.app` มาใช้งานได้ทันที

หลังจากนั้นทุกครั้งที่ `git push` ขึ้น branch `main`, Vercel จะ build และ deploy เวอร์ชันใหม่ให้อัตโนมัติ

## หมายเหตุเรื่องข้อมูล

- ข้อมูลผูกกับเบราว์เซอร์ + อุปกรณ์ที่ใช้เท่านั้น (localStorage) ถ้าล้างข้อมูลเบราว์เซอร์หรือเปลี่ยนเครื่อง/เบราว์เซอร์ ข้อมูลจะหายไป
- ก่อนล้างข้อมูลเบราว์เซอร์หรือเปลี่ยนเครื่อง ให้กดปุ่ม **Export** มุมขวาบนเพื่อสำรองไฟล์ `.json` ไว้ก่อน แล้วใช้ปุ่ม **Import** ที่เครื่อง/เบราว์เซอร์ใหม่เพื่อโหลดกลับ

## โครงสร้างโปรเจกต์

```
app/
  layout.js        โครง HTML หลัก + ฟอนต์
  page.js          หน้าเดียวของแอป
  globals.css      Tailwind + สไตล์ทั่วไป
components/
  WorkoutTracker.jsx   คอมโพเนนต์หลักทั้งหมด (state, UI, localStorage)
lib/
  defaultData.js   ข้อมูลโปรแกรม A/B/C/D และน้ำหนักเริ่มต้น
  storage.js       ฟังก์ชันช่วยอ่าน/เขียน localStorage, export/import, จัดรูปแบบวันที่
```
