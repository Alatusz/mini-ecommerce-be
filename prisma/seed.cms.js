import "dotenv/config"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

const heroCmsItems = [
  // Main Flagship Banner
  {
    groupKey: "hero_section",
    key: "HERO_EYEBROW",
    labelTh: "Pro.Beyond.",
    labelEn: "Pro.Beyond.",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "hero_section",
    key: "HERO_BANNER_1",
    labelTh: "iPhone 14 Pro",
    labelEn: "iPhone 14 Pro",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "hero_section",
    key: "HERO_SUBTITLE",
    labelTh: "สร้างมาเพื่อเปลี่ยนทุกอย่างให้ดียิ่งขึ้น เพื่อทุกคน",
    labelEn: "Created to change everything for the better. For everyone",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "hero_section",
    key: "HERO_CTA",
    labelTh: "เลือกซื้อเลย",
    labelEn: "Shop Now",
    type: "link",
    url: "/products?category=phones",
    image: null,
  },
  {
    groupKey: "hero_section",
    key: "HERO_IMAGE",
    labelTh: "ภาพแบนเนอร์หลัก iPhone 14 Pro",
    labelEn: "iPhone 14 Pro Hero Image",
    type: "img",
    url: null,
    image: "/images/hero-iphone.png",
  },

  // Bento Card: PlayStation 5
  {
    groupKey: "hero_section",
    key: "HERO_BENTO_PS5_TITLE",
    labelTh: "PlayStation 5",
    labelEn: "PlayStation 5",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "hero_section",
    key: "HERO_BENTO_PS5_DESC",
    labelTh:
      "ซีพียู จีพียู และ SSD สุดทรงพลัง ยกระดับประสบการณ์การเล่นเกมของคุณไปอีกขั้น",
    labelEn:
      "Incredibly powerful CPUs, GPUs, and an SSD with Integrated I/O will redefine your PlayStation experience.",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "hero_section",
    key: "HERO_BENTO_PS5_LINK",
    labelTh: "ดูสินค้า PS5",
    labelEn: "Explore PS5",
    type: "link",
    url: "/products?category=gaming",
    image: null,
  },
  {
    groupKey: "hero_section",
    key: "HERO_BENTO_PS5_IMAGE",
    labelTh: "ภาพสินค้า PlayStation 5",
    labelEn: "PlayStation 5 Image",
    type: "img",
    url: null,
    image: "/images/hero-ps5.png",
  },

  // Bento Card: AirPods Max
  {
    groupKey: "hero_section",
    key: "HERO_BENTO_AIRPODS_TITLE",
    labelTh: "Apple AirPods Max",
    labelEn: "Apple AirPods Max",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "hero_section",
    key: "HERO_BENTO_AIRPODS_DESC",
    labelTh: "ระบบเสียงคอมพิวเตชันนัล คมชัดทรงพลังทุกย่านเสียง",
    labelEn: "Computational audio. Listen, it's powerful",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "hero_section",
    key: "HERO_BENTO_AIRPODS_IMAGE",
    labelTh: "ภาพสินค้า Apple AirPods Max",
    labelEn: "Apple AirPods Max Image",
    type: "img",
    url: null,
    image: "/images/hero-airpods.png",
  },

  // Bento Card: Apple Vision Pro
  {
    groupKey: "hero_section",
    key: "HERO_BENTO_VISION_TITLE",
    labelTh: "Apple Vision Pro",
    labelEn: "Apple Vision Pro",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "hero_section",
    key: "HERO_BENTO_VISION_DESC",
    labelTh: "สัมผัสประสบการณ์ความบันเทิงแบบสมจริงไร้ขีดจำกัด",
    labelEn: "An immersive way to experience entertainment",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "hero_section",
    key: "HERO_BENTO_VISION_IMAGE",
    labelTh: "ภาพสินค้า Apple Vision Pro",
    labelEn: "Apple Vision Pro Image",
    type: "img",
    url: null,
    image: "/images/hero-vision-pro.png",
  },

  // Bento Card: MacBook Air
  {
    groupKey: "hero_section",
    key: "HERO_BENTO_MACBOOK_TITLE",
    labelTh: "MacBook Air",
    labelEn: "MacBook Air",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "hero_section",
    key: "HERO_BENTO_MACBOOK_DESC",
    labelTh:
      "MacBook Air 15 นิ้ว ใหม่ เพิ่มพื้นที่ให้ทุกสิ่งที่คุณรักด้วยจอ Liquid Retina กว้างคมชัด",
    labelEn:
      "The new 15-inch MacBook Air makes room for more of what you love with a spacious Liquid Retina display.",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "hero_section",
    key: "HERO_BENTO_MACBOOK_LINK",
    labelTh: "เลือกซื้อเลย",
    labelEn: "Shop Now",
    type: "link",
    url: "/products?category=computers",
    image: null,
  },
  {
    groupKey: "hero_section",
    key: "HERO_BENTO_MACBOOK_IMAGE",
    labelTh: "ภาพสินค้า MacBook Air",
    labelEn: "MacBook Air Image",
    type: "img",
    url: null,
    image: "/images/hero-macbook.png",
  },
]

const mainContentCmsItems = [
  // Showcase Card 1
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_1_SUBTITLE",
    labelTh: "เทคโนโลยีประจำวัน",
    labelEn: "Everyday Tech",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_1_TITLE",
    labelTh: "สินค้ายอดนิยม",
    labelEn: "Popular Products",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_1_DESC",
    labelTh:
      "สมาร์ตวอตช์และหูฟังไร้สายคุณภาพสูง ออกแบบมาเพื่อการเชื่อมต่อที่ลื่นไหลในทุกวัน",
    labelEn:
      "Essential smart wearables and high-fidelity wireless audio engineered for seamless daily connectivity.",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_1_LINK",
    labelTh: "เลือกซื้อเลย",
    labelEn: "Shop Now",
    type: "link",
    url: "/products?category=accessories",
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_1_IMAGE",
    labelTh: "ภาพสินค้ายอดนิยม",
    labelEn: "Popular Products Image",
    type: "img",
    url: null,
    image: "/images/showcase-gadgets.png",
  },

  // Showcase Card 2
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_2_SUBTITLE",
    labelTh: "ชิป M4 แรงเหนือระดับ",
    labelEn: "M4 Ultra Fast",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_2_TITLE",
    labelTh: "iPad Pro",
    labelEn: "iPad Pro",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_2_DESC",
    labelTh:
      "บางเฉียบอย่างน่าทึ่ง ประสิทธิภาพพลิกโฉม พร้อมจอ Ultra Retina XDR สุดคมชัด",
    labelEn:
      "Incredible thinness, game-changing performance, and breakthrough Ultra Retina XDR display.",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_2_LINK",
    labelTh: "เลือกซื้อเลย",
    labelEn: "Shop Now",
    type: "link",
    url: "/products?category=tablets",
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_2_IMAGE",
    labelTh: "ภาพสินค้า iPad Pro",
    labelEn: "iPad Pro Image",
    type: "img",
    url: null,
    image: "/images/showcase-ipad.png",
  },

  // Showcase Card 3
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_3_SUBTITLE",
    labelTh: "เปิดโลกจอพับของคุณ",
    labelEn: "Unfold Your World",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_3_TITLE",
    labelTh: "Samsung Galaxy",
    labelEn: "Samsung Galaxy",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_3_DESC",
    labelTh:
      "หน้าจอหลักขนาด 7.6 นิ้ว เปิดพื้นที่ทำงานกว้างเต็มตาและเล่นเกมได้อย่างทรงพลัง",
    labelEn:
      "The ultimate 7.6-inch main screen opens to an expansive workspace and powerhouse gaming platform.",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_3_LINK",
    labelTh: "เลือกซื้อเลย",
    labelEn: "Shop Now",
    type: "link",
    url: "/products?category=phones",
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_3_IMAGE",
    labelTh: "ภาพสินค้า Samsung Galaxy",
    labelEn: "Samsung Galaxy Image",
    type: "img",
    url: null,
    image: "/images/showcase-foldable.png",
  },

  // Showcase Card 4
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_4_SUBTITLE",
    labelTh: "พลังชิป M3 Max",
    labelEn: "M3 Max Power",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_4_TITLE",
    labelTh: "MacBook Pro",
    labelEn: "MacBook Pro",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_4_DESC",
    labelTh:
      "ชิประดับโปรที่ล้ำหน้าที่สุด แบตเตอรี่อึดยาวนาน พร้อมจอ Liquid Retina XDR",
    labelEn:
      "The most advanced chips ever built for a pro laptop. Phenomenal battery life and Liquid Retina XDR.",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_4_LINK",
    labelTh: "เลือกซื้อเลย",
    labelEn: "Shop Now",
    type: "link",
    url: "/products?category=computers",
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "SHOWCASE_4_IMAGE",
    labelTh: "ภาพสินค้า MacBook Pro",
    labelEn: "MacBook Pro Image",
    type: "img",
    url: null,
    image: "/images/showcase-macbook.png",
  },

  // Promo Banner
  {
    groupKey: "main_content_section",
    key: "PROMO_TITLE",
    labelTh: "มหกรรมลดราคาซัมเมอร์",
    labelEn: "Big Summer Sale",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "PROMO_SUBTITLE",
    labelTh: "คัดสรรเพื่อประสิทธิภาพการทำงานและความบันเทิงขั้นสุด",
    labelEn:
      "Commercially designed for extreme productivity and entertainment",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "PROMO_CTA",
    labelTh: "ช้อปโปรโมชั่น",
    labelEn: "Shop Now",
    type: "link",
    url: "/products?sale=true",
    image: null,
  },
  {
    groupKey: "main_content_section",
    key: "PROMO_BANNER_IMAGE",
    labelTh: "ภาพแบนเนอร์โปรโมชั่นซัมเมอร์",
    labelEn: "Big Summer Sale Banner",
    type: "img",
    url: null,
    image: "/images/hero-summer-sale.jpg",
  },
]

const footerCmsItems = [
  // 1. Brand
  {
    groupKey: "footer_section",
    key: "FOOTER_BRAND_NAME",
    labelTh: "Mini Ecommerce",
    labelEn: "Mini Ecommerce",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "footer_section",
    key: "FOOTER_BRAND_DESC",
    labelTh:
      "คัดสรรสินค้าเทคโนโลยี อุปกรณ์เสริม และของใช้ประจำวัน จัดส่งรวดเร็วทั่วประเทศ พร้อมบริการหลังการขายที่ไว้วางใจได้",
    labelEn:
      "Curated tech, accessories, and everyday essentials with fast nationwide shipping and reliable after-sales support.",
    type: "text",
    url: null,
    image: null,
  },

  // 2. Shop Links
  {
    groupKey: "footer_section",
    key: "FOOTER_LINK_HOME",
    labelTh: "หน้าแรก",
    labelEn: "Home",
    type: "link",
    url: "/",
    image: null,
  },
  {
    groupKey: "footer_section",
    key: "FOOTER_LINK_PRODUCTS",
    labelTh: "สินค้าทั้งหมด",
    labelEn: "All Products",
    type: "link",
    url: "/products",
    image: null,
  },
  {
    groupKey: "footer_section",
    key: "FOOTER_LINK_ORDERS",
    labelTh: "คำสั่งซื้อของฉัน",
    labelEn: "My Orders",
    type: "link",
    url: "/my-orders",
    image: null,
  },
  {
    groupKey: "footer_section",
    key: "FOOTER_LINK_PROFILE",
    labelTh: "บัญชีของฉัน",
    labelEn: "My Account",
    type: "link",
    url: "/profile",
    image: null,
  },

  // 3. Support & Policies
  {
    groupKey: "footer_section",
    key: "FOOTER_POLICY_SHIPPING",
    labelTh: "การจัดส่งสินค้า",
    labelEn: "Shipping & Delivery",
    type: "link",
    url: "#shipping-policy",
    image: null,
  },
  {
    groupKey: "footer_section",
    key: "FOOTER_POLICY_RETURN",
    labelTh: "การคืนสินค้าและคืนเงิน",
    labelEn: "Returns & Refunds",
    type: "link",
    url: "#return-policy",
    image: null,
  },
  {
    groupKey: "footer_section",
    key: "FOOTER_POLICY_PRIVACY",
    labelTh: "นโยบายความเป็นส่วนตัว",
    labelEn: "Privacy Policy",
    type: "link",
    url: "#privacy-policy",
    image: null,
  },
  {
    groupKey: "footer_section",
    key: "FOOTER_POLICY_TERMS",
    labelTh: "เงื่อนไขการใช้งาน",
    labelEn: "Terms of Service",
    type: "link",
    url: "#terms",
    image: null,
  },

  // 4. Contact Us
  {
    groupKey: "footer_section",
    key: "FOOTER_CONTACT_PHONE",
    labelTh: "+66 2-123-4567",
    labelEn: "+66 2-123-4567",
    type: "link",
    url: "tel:+6621234567",
    image: null,
  },
  {
    groupKey: "footer_section",
    key: "FOOTER_CONTACT_EMAIL",
    labelTh: "support@alatusz.dev",
    labelEn: "support@alatusz.dev",
    type: "link",
    url: "mailto:support@alatusz.dev",
    image: null,
  },
  {
    groupKey: "footer_section",
    key: "FOOTER_CONTACT_HOURS",
    labelTh: "จันทร์–ศุกร์ 09:00–18:00 น. (GMT+7)",
    labelEn: "Mon–Fri, 09:00–18:00 (GMT+7)",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "footer_section",
    key: "FOOTER_CONTACT_LOCATION",
    labelTh: "กรุงเทพมหานคร, ประเทศไทย",
    labelEn: "Bangkok, Thailand",
    type: "text",
    url: null,
    image: null,
  },

  // 5. Bottom Bar
  {
    groupKey: "footer_section",
    key: "FOOTER_COPYRIGHT",
    labelTh: "© 2026 Alatusz.Dev สงวนลิขสิทธิ์",
    labelEn: "© 2026 Alatusz.Dev. All rights reserved.",
    type: "text",
    url: null,
    image: null,
  },
  {
    groupKey: "footer_section",
    key: "FOOTER_PAYMENT_METHODS",
    labelTh: "PromptPay · Visa · Mastercard · เก็บเงินปลายทาง",
    labelEn: "PromptPay · Visa · Mastercard · Cash on Delivery",
    type: "text",
    url: null,
    image: null,
  },
]

const allCmsItems = [
  ...heroCmsItems,
  ...mainContentCmsItems,
  ...footerCmsItems,
]

async function main() {
  for (const item of allCmsItems) {
    await prisma.cms.upsert({
      where: { key: item.key },
      update: {
        groupKey: item.groupKey,
        labelTh: item.labelTh,
        labelEn: item.labelEn,
        type: item.type,
        url: item.url,
        image: item.image,
      },
      create: item,
    })
  }

  console.log(
    `Seeded ${allCmsItems.length} CMS items (hero: ${heroCmsItems.length}, main_content: ${mainContentCmsItems.length}, footer: ${footerCmsItems.length}).`
  )
}

main()
  .catch((err) => {
    console.error("Failed to seed CMS items:", err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
