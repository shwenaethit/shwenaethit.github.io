# ရွှေနေ့သစ် ဖိတ်စာစတူဒီယို · Digital Invitation Studio v2 (Live Photo Wall & Keepsake Video Edition)

ဝန်ဆောင်မှုမစတင်မီ ကိုယ်တိုင်အပြည့်အစုံ ကြိုတင်စမ်းသပ်ကြည့်နိုင်ပြီး GitHub Pages ပေါ် တိုက်ရိုက်တင်နိုင်သော **Digital Invitation Studio Package v2** ဖြစ်ပါသည်။

## အသစ်ထပ်တိုးပါဝင်သော စနစ်များ (v2)
1. **`memories.html` — ပွဲနေ့ Live Photo Wall + ညချင်း Slideshow + ၇ ရက်အကြာ Keepsake Video**
   - **ကြိုတင်စမ်းသပ်မုဒ် (Local Demo):** Server မချိတ်ရသေးဘဲ ဖုန်း/ကွန်ပျူတာထဲက ပုံအစစ်များကို **PIN: 1205** ဖြင့် တိုက်ရိုက်တင်စမ်းခြင်း၊ 1600px Auto-Compression စစ်ဆေးခြင်း၊ ညချင်း Slideshow တေးဂီတဖြင့် ကြည့်ခြင်း နှင့် Browser ထဲမှာတင် **Playable Keepsake Video (.webm)** ထုတ်၍ Download ဆွဲစမ်းခြင်းများ ချက်ချင်းပြုလုပ်နိုင်ပါသည်။
   - **Live Cloud Mode (Google Drive + Sheets):** `google-apps-script/Code.gs` ကို Deploy လုပ်ပြီး Web App URL ထည့်လိုက်ရုံဖြင့် ဧည့်သည်တင်သမျှပုံအားလုံး Google Drive ထဲ တန်းဝင်ပြီး Google Sheet မှ `Show/Hide` ထိန်းချုပ်နိုင်ပါသည်။
2. **`table-qr-card.html` — ခန်းမစားပွဲတင် QR Code ကတ် (Print-Ready A5)**
   - Royal Gold / Classic Ivory / Emerald Luxury ၃ မျိုး ရွေးချယ်၍ Print / Save as PDF တိုက်ရိုက်ထုတ်နိုင်ပါသည်။
3. **`google-apps-script/Code.gs` — အခမဲ့ Google Drive + Google Sheets Backend Code**
   - ဓာတ်ပုံ Upload + Event PIN စစ်ဆေးမှု + `Show/Hide` Moderation + RSVP မှတ်တမ်းအားလုံး ပါဝင်ပြီးသားဖြစ်ပါသည်။
4. **`index.html` နှင့် Theme (၈) မျိုးလုံး ချိတ်ဆက်ပြီး:**
   - ဖိတ်စာ Theme ၈ မျိုးလုံးထဲတွင် **"📸 ပွဲနေ့ အမှတ်တရပုံတင်ရန် (Live Photo Wall)"** ခလုတ် ထည့်သွင်းပြီး `?to=ဧည့်သည်အမည်` ပါ အလိုအလျောက် ပါသွားအောင် ချိတ်ဆက်ထားပါသည်။
   - `index.html` တွင် နိုင်ငံတကာစံနှုန်း **အရည်အသွေး အာမခံချက် (၆) ချက်** နှင့် Live Test Lab အပိုင်း ထပ်တိုးထားပါသည်။

## ကြိုတင်စမ်းသပ်နည်း (၁ မိနစ် — အင်တာနက်/Server မလိုသေး)
1. ZIP ဖိုင်ကို ဖြည်ပြီး `index.html` ကို Chrome / Edge ဖြင့် ဖွင့်ပါ။
2. `memories.html` သို့ ဝင်ပြီး **"📸 အမှတ်တရပုံ တင်မယ်"** နှိပ်ကာ ဖုန်း/စက်ထဲက ပုံ ၂–၃ ပုံကို **PIN: 1205** ဖြင့် တင်စမ်းကြည့်ပါ။
3. **"🎬 ညချင်း Slideshow ကြည့်မယ်"** နှင့် **"🎞️ အစမ်း Keepsake Video ထုတ်မယ်"** ခလုတ်များကို နှိပ်စမ်းကြည့်ပါ။
4. `table-qr-card.html` ကို ဖွင့်၍ ခန်းမစားပွဲတင် QR ကတ် Print Preview စစ်ကြည့်ပါ။

## တကယ့်ပွဲအတွက် Google Drive ချိတ်နည်း (၅ မိနစ်)
1. Google Sheet အသစ်ဖွင့် -> **Extensions → Apps Script** -> `google-apps-script/Code.gs` ကို Paste ချပြီး Save လုပ်ပါ။
2. Function `setupWeddingSheet` ကို ရွေး၍ **Run** နှိပ်ပါ (Drive/Sheet ခွင့်ပြုချက်ပေးပါ)။
3. **Deploy → New deployment → Web app** (Execute as: `Me`, Who has access: `Anyone`) နှိပ်ပြီး ရလာသော URL ကို `memories.html` ထဲရှိ **⚙ Host / Google Drive ချိတ်ရန်** (သို့) Code ထဲက `MEMORY_CONFIG.appsScriptUrl` တွင် ထည့်ပါ။
