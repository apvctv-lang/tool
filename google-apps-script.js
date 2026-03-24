/**
 * GOOGLE APPS SCRIPT FOR STORYBOOK & 3D CHARACTER APP
 * 
 * HƯỚNG DẪN SỬ DỤNG:
 * 1. Tạo một Google Sheet mới.
 * 2. Tại hàng 1 (Row 1), tạo các tiêu đề cột (Headers) sau:
 *    id, title, child_name, age, interests, theme, story_content, cover_image, page_images, character_3d, original_image_url, gender, eye_color, sku, order_id, char_type, pet_type, pet_breed, object_type, object_description, key_prompt, font, color, text_positions, text_bg_opacity, dimensions
 * 3. Vào menu Extensions > Apps Script.
 * 4. Xóa hết mã mặc định và dán toàn bộ đoạn mã dưới đây vào.
 * 5. Nhấn Deploy > New Deployment.
 * 6. Chọn Select type > Web App.
 * 7. Cấu hình:
 *    - Description: Storybook Backend
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 8. Nhấn Deploy, copy URL Web App nhận được.
 * 
 * LƯU Ý QUAN TRỌNG VỀ QUYỀN TRUY CẬP (AUTHORIZATION):
 * Nếu bạn gặp lỗi "Bạn không có quyền thực hiện lệnh gọi DriveApp...", hãy làm như sau:
 * a. Trong trình soạn thảo Apps Script, chọn hàm "getOrCreateFolder" ở thanh công cụ phía trên.
 * b. Nhấn nút "Run" (Chạy).
 * c. Một hộp thoại "Authorization Required" sẽ hiện ra -> Nhấn "Review Permissions".
 * d. Chọn tài khoản Google của bạn.
 * e. Nhấn "Advanced" (Nâng cao) -> Nhấn "Go to [Tên dự án] (unsafe)".
 * f. Nhấn "Allow" (Cho phép).
 * g. Sau khi chạy thành công một lần, hãy thử Lưu lại từ ứng dụng.
 * 
 * 9. Dán URL này vào biến VITE_GOOGLE_SCRIPT_URL trong phần Settings > Secrets của AI Studio.
 */

/**
 * HÀM ĐỂ CẤP QUYỀN (AUTHORIZATION):
 * Chọn hàm "authorizeDrive" ở thanh công cụ phía trên và nhấn "Run" (Chạy).
 */
function authorizeDrive() {
  getOrCreateFolder("Storybook_Images");
  log("Authorization successful");
}

function log(msg) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("SystemLog") || ss.insertSheet("SystemLog");
    sheet.appendRow([new Date(), msg]);
  } catch (e) {}
}

function getOrCreateFolder(folderName) {
  if (!folderName) folderName = "Storybook_Images";
  var folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next();
  } else {
    return DriveApp.createFolder(folderName);
  }
}

function saveBase64ToDrive(base64Data, fileName, folder) {
  if (!base64Data || typeof base64Data !== 'string' || !base64Data.startsWith('data:image')) {
    return base64Data;
  }

  try {
    var splitData = base64Data.split(',');
    var contentType = splitData[0].split(':')[1].split(';')[0];
    var bytes = Utilities.base64Decode(splitData[1]);
    
    // Safety check: Google Drive has limits, and Apps Script has execution time limits
    if (bytes.length > 10 * 1024 * 1024) { // 10MB limit
      log("Warning: Image " + fileName + " is too large (" + bytes.length + " bytes). Skipping Drive upload.");
      return "[Image too large to save]";
    }

    var blob = Utilities.newBlob(bytes, contentType, fileName);
    var file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    // More reliable URL format for embedding in <img> tags
    var url = "https://lh3.googleusercontent.com/d/" + file.getId();
    log("Successfully saved image to Drive: " + fileName + " -> " + url);
    return url;
  } catch (e) {
    log("Error saving image " + fileName + " to Drive: " + e.toString());
    // If it fails, we return a truncated version or placeholder to avoid breaking the Sheet limit
    return "[Error saving image: " + e.toString().substring(0, 50) + "]";
  }
}

/**
 * HÀM TEST: Chạy hàm này trong editor để kiểm tra xem việc ghi vào Sheet có hoạt động không.
 */
function testSave() {
  var testParams = {
    action: "save",
    id: "test_" + Date.now(),
    title: "Dự án Test",
    child_name: "Test User",
    story_content: "Đây là nội dung test"
  };
  
  // Giả lập cấu trúc request của doPost
  var result = doPost({
    postData: {
      contents: JSON.stringify(testParams)
    }
  });
  
  Logger.log("Kết quả test: " + result.getContent());
}

function getOrInitialiseSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetName = "Projects";
  var sheet = ss.getSheetByName(sheetName);
  
  var headers = [
    "id", "title", "child_name", "age", "interests", "theme", "story_content", 
    "cover_image", "page_images", "character_3d", "original_image_url", "gender", 
    "eye_color", "sku", "order_id", "char_type", "pet_type", "pet_breed", 
    "object_type", "object_description", "key_prompt", "font", "color", 
    "text_positions", "text_bg_opacity", "dimensions"
  ];

  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#f3f3f3");
    sheet.setFrozenRows(1);
    log("Created new Projects sheet");
  }
  return sheet;
}

function doGet(e) {
  try {
    var sheet = getOrInitialiseSheet();
    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    var result = [];
    
    if (data.length > 1) {
      for (var i = 1; i < data.length; i++) {
        var obj = {};
        for (var j = 0; j < headers.length; j++) {
          obj[headers[j]] = data[i][j];
        }
        result.push(obj);
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    log("GET Error: " + err.toString());
    return ContentService.createTextOutput(JSON.stringify({error: err.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  log("--- BẮT ĐẦU POST REQUEST ---");
  try {
    var sheet = getOrInitialiseSheet();
    var params;
    
    if (e.postData && e.postData.contents) {
      log("Payload size: " + e.postData.contents.length + " characters");
      try {
        params = JSON.parse(e.postData.contents);
      } catch (jsonErr) {
        log("JSON parse error: " + jsonErr.toString());
        params = e.parameter;
      }
    } else {
      log("No postData found, using URL parameters");
      params = e.parameter;
    }

    if (!params || !params.action) {
      log("Error: Missing action parameter");
      return ContentService.createTextOutput(JSON.stringify({success: false, error: "No action specified"}))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var action = params.action;
    log("Action detected: " + action);

    if (action === 'save') {
      var id = params.id;
      if (!id) {
        log("Error: No ID provided");
        return ContentService.createTextOutput(JSON.stringify({success: false, error: "No ID provided"}))
          .setMimeType(ContentService.MimeType.JSON);
      }
      
      log("Processing save for ID: " + id);
      var folder;
      try {
        folder = getOrCreateFolder("Storybook_Images");
      } catch (fErr) {
        log("Folder Error: " + fErr.toString());
      }
      
      // Process images with safety
      if (folder) {
        log("Starting image processing...");
        if (params.cover_image) params.cover_image = saveBase64ToDrive(params.cover_image, "cover_" + id + ".png", folder);
        if (params.character_3d) params.character_3d = saveBase64ToDrive(params.character_3d, "char3d_" + id + ".png", folder);
        if (params.original_image_url) params.original_image_url = saveBase64ToDrive(params.original_image_url, "original_" + id + ".png", folder);
        
        if (params.page_images) {
          try {
            var pages = typeof params.page_images === 'string' ? JSON.parse(params.page_images) : params.page_images;
            for (var pageNum in pages) {
              if (pages[pageNum] && pages[pageNum].startsWith('data:image')) {
                pages[pageNum] = saveBase64ToDrive(pages[pageNum], "page_" + pageNum + "_" + id + ".png", folder);
              }
            }
            params.page_images = JSON.stringify(pages);
          } catch (e) {
            log("Page images error: " + e.toString());
          }
        }
        log("Image processing finished.");
      }

      var data = sheet.getDataRange().getValues();
      var headers = data[0];
      var rowIndex = -1;
      
      for (var i = 1; i < data.length; i++) {
        if (String(data[i][0]) === String(id)) {
          rowIndex = i + 1;
          break;
        }
      }
      
      var rowData = [];
      headers.forEach(function(header) {
        var val = params[header];
        if (typeof val === 'object' && val !== null) {
          rowData.push(JSON.stringify(val));
        } else {
          // Final safety check for cell size limit (50,000 chars)
          var cellVal = val || "";
          if (typeof cellVal === 'string' && cellVal.length > 45000) {
            log("Warning: Cell '" + header + "' is too large (" + cellVal.length + "). Truncating.");
            cellVal = cellVal.substring(0, 45000) + "... [TRUNCATED]";
          }
          rowData.push(cellVal);
        }
      });
      
      try {
        if (rowIndex > 0) {
          sheet.getRange(rowIndex, 1, 1, headers.length).setValues([rowData]);
          log("SUCCESS: Updated row " + rowIndex);
        } else {
          sheet.appendRow(rowData);
          log("SUCCESS: Appended new row");
        }
      } catch (sheetErr) {
        log("CRITICAL SHEET ERROR: " + sheetErr.toString());
        throw sheetErr;
      }
      
      return ContentService.createTextOutput(JSON.stringify({success: true, id: id}))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    if (action === 'delete') {
      var id = params.id;
      var data = sheet.getDataRange().getValues();
      for (var i = 1; i < data.length; i++) {
        if (data[i][0] == id) {
          sheet.deleteRow(i + 1);
          log("Deleted row for ID: " + id);
          break;
        }
      }
      return ContentService.createTextOutput(JSON.stringify({success: true}))
        .setMimeType(ContentService.MimeType.JSON);
    }
  } catch (err) {
    log("POST Global Error: " + err.toString());
    return ContentService.createTextOutput(JSON.stringify({success: false, error: err.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
