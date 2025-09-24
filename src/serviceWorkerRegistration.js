// โค้ดนี้เป็นออปชันสำหรับการลงทะเบียน Service Worker
// โดยค่าเริ่มต้น register() จะไม่ถูกเรียกใช้

// โค้ดนี้ช่วยให้แอปโหลดได้เร็วขึ้นในครั้งต่อไปที่เยี่ยมชม (ในโหมด production)
// และสามารถใช้งานแบบออฟไลน์ได้ แต่มีข้อสังเกตว่าการอัปเดตจะไม่ถูกแสดงผล
// จนกว่าผู้ใช้จะปิดแท็บทั้งหมดที่เปิดอยู่ และรีเฟรชหน้าใหม่



const isLocalhost = Boolean(
    window.location.hostname === 'localhost' || 
    // ตรวจสอบว่า hostname เป็น localhost หรือไม่
    window.location.hostname === '[::1]' || 
    // [::1] คือที่อยู่ IPv6 ของ localhost
    window.location.hostname.match(
      /^127(?:\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}$/ 
      // 127.0.0.0/8 เป็นช่วงที่อยู่ IP ของ localhost
    )
  );
  
  export function register(config) {
    // ตรวจสอบว่า Service Worker รองรับและอยู่ในโหมด production หรือไม่
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      const publicUrl = new URL(process.env.PUBLIC_URL, window.location.href);
      // ตรวจสอบว่า URL ตรงกับ origin เดียวกันหรือไม่
      if (publicUrl.origin !== window.location.origin) {
        // ถ้า PUBLIC_URL อยู่ใน origin ที่ต่างกัน Service Worker จะไม่ทำงาน
        return;
      }
  
      // รอจนกว่า window จะโหลดเสร็จ
      window.addEventListener('load', () => {
        const swUrl = `${process.env.PUBLIC_URL}/service-worker.js`;
  
        if (isLocalhost) {
          // ถ้ารันบน localhost ตรวจสอบว่า Service Worker มีอยู่หรือไม่
          checkValidServiceWorker(swUrl, config);
  
          // เพิ่มการแจ้งเตือนเพิ่มเติมใน localhost เพื่อช่วยนักพัฒนา
          navigator.serviceWorker.ready.then(() => {
            console.log(
              'แอปนี้กำลังใช้งานแบบ cache-first ด้วย Service Worker ' +
              'เรียนรู้เพิ่มเติมที่ https://cra.link/PWA'
            );
          });
        } else {
          // ถ้าไม่ใช่ localhost ให้ลงทะเบียน Service Worker โดยตรง
          registerValidSW(swUrl, config);
        }
      });
    }
  }
  
  function registerValidSW(swUrl, config) {
    navigator.serviceWorker
      .register(swUrl) // ลงทะเบียน Service Worker
      .then(registration => {
        registration.onupdatefound = () => {
          const installingWorker = registration.installing;
          if (installingWorker == null) {
            return;
          }
          installingWorker.onstatechange = () => {
            if (installingWorker.state === 'installed') {
              if (navigator.serviceWorker.controller) {
                // ณ จุดนี้ ข้อมูลที่เก็บไว้ใน cache ถูกอัปเดตแล้ว
                // แต่ Service Worker ตัวเก่าจะยังให้บริการจนกว่าจะแท็บทั้งหมดจะถูกปิด
                console.log(
                  'มีข้อมูลใหม่ และจะถูกใช้งานเมื่อปิดแท็บนี้ทั้งหมด ' +
                  'ดูเพิ่มเติมที่ https://cra.link/PWA'
                );
  
                // เรียกใช้ callback
                if (config && config.onUpdate) {
                  config.onUpdate(registration);
                }
              } else {
                // ณ จุดนี้ทุกอย่างถูกแคชแล้ว และสามารถใช้งานแบบออฟไลน์ได้
                console.log('ข้อมูลถูกแคชสำหรับการใช้งานแบบออฟไลน์แล้ว');
  
                // เรียกใช้ callback
                if (config && config.onSuccess) {
                  config.onSuccess(registration);
                }
              }
            }
          };
        };
      })
      .catch(error => {
        console.error('เกิดข้อผิดพลาดระหว่างการลงทะเบียน Service Worker:', error);
      });
  }
  
  function checkValidServiceWorker(swUrl, config) {
    // ตรวจสอบว่า Service Worker ใช้งานได้หรือไม่ ถ้าไม่ได้ให้โหลดหน้าใหม่
    fetch(swUrl, {
      headers: { 'Service-Worker': 'script' },
    })
      .then(response => {
        const contentType = response.headers.get('content-type');
        if (
          response.status === 404 || 
          (contentType != null && contentType.indexOf('javascript') === -1)
        ) {
          // ถ้าไม่มี Service Worker หรือไม่ใช่ไฟล์ JavaScript ให้โหลดหน้าใหม่
          navigator.serviceWorker.ready.then(registration => {
            registration.unregister().then(() => {
              window.location.reload();
            });
          });
        } else {
          // ถ้ามี Service Worker ให้ดำเนินการลงทะเบียน
          registerValidSW(swUrl, config);
        }
      })
      .catch(() => {
        console.log('ไม่พบการเชื่อมต่ออินเทอร์เน็ต แอปกำลังทำงานในโหมดออฟไลน์');
      });
  }
  
  export function unregister() {
    // ยกเลิกการลงทะเบียน Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then(registration => {
          registration.unregister();
        })
        .catch(error => {
          console.error(error.message);
        });
    }
  }
  