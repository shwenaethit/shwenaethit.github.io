/**
 * ============================================================================
 * Myanmar Digital Wedding Invitation — Live Photo Wall & RSVP Backend
 * Platform: Google Apps Script (100% Free with Google Drive + Google Sheets)
 * ============================================================================
 *
 * စတင်ချိတ်ဆက်နည်း (၅ မိနစ်):
 * 1. Google Sheet အသစ်တစ်ခု ဖွင့်ပါ (ဥပမာ "Wedding_Live_Memories")။
 * 2. Extensions -> Apps Script ကို နှိပ်ပြီး ဒီ Code အားလုံးကို Paste ချပါ။
 * 3. အောက်ပါ CONFIG ထဲက EVENT_PIN ကို ကြိုက်ရာ ဂဏန်း ၄ လုံး ပြင်နိုင်ပါတယ်။
 * 4. အပေါ်ဘားက Function နေရာမှာ "setupWeddingSheet" ကို ရွေးပြီး Run နှိပ်ပါ (Permission ခွင့်ပြုပေးပါ)။
 *    -> Photos / RSVP Sheet များနှင့် Google Drive Folder အလိုအလျောက် တည်ဆောက်ပေးပါမည်။
 * 5. Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 *    -> Deploy နှိပ်ပြီး ရလာသော Web App URL (https://script.google.com/macros/s/.../exec)
 *       ကို memories.html ထဲက MEMORY_CONFIG.appsScriptUrl (သို့) ဝက်ဘ်ဆိုက် Setting တွင် ထည့်သုံးပါ။
 */

const CONFIG = {
  EVENT_PIN: "1205",                  // ဧည့်သည်ပုံတင်ရန် PIN (ဥပမာ ပွဲရက်)
  FOLDER_NAME: "Wedding_Live_Memories_Photos",
  PHOTOS_SHEET: "Photos",
  RSVP_SHEET: "RSVP",
  MAX_IMAGE_BYTES: 3 * 1024 * 1024    // 3 MB safety limit (frontend compresses to ~350KB)
};

/**
 * ပထမဆုံးအကြိမ် Run ရန်: Sheets နှင့် Drive Folder အလိုအလျောက် ဖန်တီးပေးသည်
 */
function setupWeddingSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  let photoSheet = ss.getSheetByName(CONFIG.PHOTOS_SHEET);
  if (!photoSheet) {
    photoSheet = ss.insertSheet(CONFIG.PHOTOS_SHEET);
    photoSheet.appendRow([
      "Timestamp", "Guest Name", "Blessing / Caption", "Drive File ID",
      "Photo URL", "Thumbnail URL", "Status (Show/Hide)"
    ]);
    photoSheet.getRange("A1:G1").setFontWeight("bold").setBackground("#6A1422").setFontColor("#FFF8EB");
    photoSheet.setFrozenRows(1);
  }

  let rsvpSheet = ss.getSheetByName(CONFIG.RSVP_SHEET);
  if (!rsvpSheet) {
    rsvpSheet = ss.insertSheet(CONFIG.RSVP_SHEET);
    rsvpSheet.appendRow([
      "Timestamp", "Guest Name", "Attendance", "Guests Count", "Blessing Message"
    ]);
    rsvpSheet.getRange("A1:E1").setFontWeight("bold").setBackground("#6A1422").setFontColor("#FFF8EB");
    rsvpSheet.setFrozenRows(1);
  }

  const folder = getOrCreatePhotoFolder_();
  Logger.log("Setup Complete! Drive Folder ID: " + folder.getId());
  Logger.log("Drive Folder URL: " + folder.getUrl());
}

function getOrCreatePhotoFolder_() {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty("PHOTO_FOLDER_ID");
  if (savedId) {
    try { return DriveApp.getFolderById(savedId); } catch (e) {}
  }
  const folders = DriveApp.getFoldersByName(CONFIG.FOLDER_NAME);
  const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(CONFIG.FOLDER_NAME);
  props.setProperty("PHOTO_FOLDER_ID", folder.getId());
  return folder;
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * GET: ဝက်ဘ်ဆိုက်ပေါ်တွင် Status = "Show" ဖြစ်သော ဓာတ်ပုံများနှင့် ဆုတောင်းစာများ ပြန်ယူရန်
 */
function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const photoSheet = ss.getSheetByName(CONFIG.PHOTOS_SHEET);
    const photos = [];

    if (photoSheet && photoSheet.getLastRow() > 1) {
      const rows = photoSheet.getRange(2, 1, photoSheet.getLastRow() - 1, 7).getValues();
      for (let i = rows.length - 1; i >= 0; i--) {
        const [ts, guestName, caption, fileId, photoUrl, thumbUrl, status] = rows[i];
        if (String(status || "Show").trim().toLowerCase() === "show") {
          photos.push({
            id: fileId || ("row_" + (i + 2)),
            createdAt: ts instanceof Date ? ts.toISOString() : String(ts),
            guestName: String(guestName || "ဧည့်သည်တော်"),
            caption: String(caption || ""),
            url: thumbUrl || ("https://drive.google.com/thumbnail?id=" + fileId + "&sz=w1200"),
            fullUrl: photoUrl || ("https://drive.google.com/uc?export=view&id=" + fileId)
          });
        }
      }
    }

    return jsonOut_({ ok: true, count: photos.length, photos: photos });
  } catch (err) {
    return jsonOut_({ ok: false, error: err.message });
  }
}

/**
 * POST: ဧည့်သည်ဓာတ်ပုံတင်ခြင်း (uploadPhoto) သို့မဟုတ် RSVP ပေးပို့ခြင်း (submitRSVP)
 * မှတ်ချက် - Frontend မှ Content-Type: text/plain;charset=utf-8 ဖြင့် JSON ပို့ပေးပါက CORS Error မတက်ပါ။
 */
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    const action = body.action || "uploadPhoto";
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (action === "submitRSVP") {
      let rsvpSheet = ss.getSheetByName(CONFIG.RSVP_SHEET);
      if (!rsvpSheet) { setupWeddingSheet(); rsvpSheet = ss.getSheetByName(CONFIG.RSVP_SHEET); }
      rsvpSheet.appendRow([
        new Date(),
        String(body.guestName || "").slice(0, 80),
        String(body.attend || "တက်ရောက်မည်").slice(0, 50),
        Number(body.guestCount || 1),
        String(body.message || "").slice(0, 500)
      ]);
      return jsonOut_({ ok: true, message: "RSVP saved" });
    }

    if (action === "uploadPhoto") {
      if (CONFIG.EVENT_PIN && String(body.pin || "").trim() !== CONFIG.EVENT_PIN) {
        return jsonOut_({ ok: false, error: "Event PIN မှားယွင်းနေပါသည်" });
      }
      const dataUrl = String(body.imageBase64 || "");
      const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (!match) {
        return jsonOut_({ ok: false, error: "ဓာတ်ပုံဖိုင် ပုံစံမမှန်ကန်ပါ" });
      }
      const mimeType = match[1];
      const bytes = Utilities.base64Decode(match[2]);
      if (bytes.length > CONFIG.MAX_IMAGE_BYTES) {
        return jsonOut_({ ok: false, error: "ဓာတ်ပုံအရွယ်အစား ကြီးလွန်းနေပါသည်" });
      }

      const guestName = String(body.guestName || "ဧည့်သည်တော်").trim().slice(0, 80);
      const caption = String(body.caption || "").trim().slice(0, 260);
      const safeName = guestName.replace(/[^\w\u1000-\u109F-]+/g, "_").slice(0, 30) || "guest";
      const fileName = Utilities.formatDate(new Date(), "Asia/Yangon", "yyyyMMdd_HHmmss") + "_" + safeName + ".jpg";

      const folder = getOrCreatePhotoFolder_();
      const blob = Utilities.newBlob(bytes, mimeType, fileName);
      const file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

      const fileId = file.getId();
      const photoUrl = "https://drive.google.com/uc?export=view&id=" + fileId;
      const thumbUrl = "https://drive.google.com/thumbnail?id=" + fileId + "&sz=w1200";

      let photoSheet = ss.getSheetByName(CONFIG.PHOTOS_SHEET);
      if (!photoSheet) { setupWeddingSheet(); photoSheet = ss.getSheetByName(CONFIG.PHOTOS_SHEET); }

      const now = new Date();
      photoSheet.appendRow([now, guestName, caption, fileId, photoUrl, thumbUrl, "Show"]);

      return jsonOut_({
        ok: true,
        photo: {
          id: fileId,
          createdAt: now.toISOString(),
          guestName: guestName,
          caption: caption,
          url: thumbUrl,
          fullUrl: photoUrl
        }
      });
    }

    return jsonOut_({ ok: false, error: "Unknown action" });
  } catch (err) {
    return jsonOut_({ ok: false, error: err.message });
  }
}
