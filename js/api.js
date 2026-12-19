/**
 * TRGARS v3.1 — GAS Transport Layer & File Helpers (Proofs, Receipts, Publication PDFs & Portraits)
 */
window.TRGARS_API = (function () {
  function isBackendConfigured() {
    var url = (window.TRGARS_CONFIG && window.TRGARS_CONFIG.GAS_WEB_APP_URL) || '';
    return url.indexOf('https://script.google.com/macros/s/') === 0;
  }

  function getClientOriginUrl() {
    var loc = window.location;
    var cleanPath = loc.pathname.replace(/index\.html$/i, '').replace(/\/+$/, '');
    return loc.origin + cleanPath;
  }

  async function call(action, payload, sessionTokenOverride) {
    if (!isBackendConfigured()) {
      throw new Error('Backend URL not configured yet. Paste your deployed GAS_WEB_APP_URL in js/config.js.');
    }

    var token = sessionTokenOverride !== undefined
      ? sessionTokenOverride
      : (localStorage.getItem(window.TRGARS_CONFIG.STORAGE_KEYS.SESSION_TOKEN) || '');

    var bodyObj = {
      action: action,
      payload: payload || {},
      sessionToken: token,
      clientOrigin: getClientOriginUrl()
    };

    var res = await fetch(window.TRGARS_CONFIG.GAS_WEB_APP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(bodyObj),
      redirect: 'follow'
    });

    if (!res.ok) {
      throw new Error('Network error (' + res.status + ') communicating with Grant Server.');
    }

    var json = await res.json();
    if (!json.ok) {
      var err = new Error((json.error && json.error.message) || 'Request failed.');
      err.code = (json.error && json.error.code) || 'API_ERROR';
      throw err;
    }
    return json.data;
  }

  function encodeProofFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file) return resolve(null);
      var allowed = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      if (allowed.indexOf(file.type.toLowerCase()) === -1) {
        return reject(new Error('Affiliate Proof must be a PDF, JPG, or PNG file.'));
      }
      if (file.size > 5 * 1024 * 1024) {
        return reject(new Error('Affiliate Proof file must be 5 MB or smaller.'));
      }
      var reader = new FileReader();
      reader.onload = function () {
        var resultStr = String(reader.result || '');
        var commaIdx = resultStr.indexOf(',');
        resolve({
          filename: file.name,
          mimeType: file.type.toLowerCase(),
          base64: commaIdx !== -1 ? resultStr.slice(commaIdx + 1) : resultStr
        });
      };
      reader.onerror = function () {
        reject(new Error('Could not read the selected file.'));
      };
      reader.readAsDataURL(file);
    });
  }


  function encodeReceiptFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file) return resolve(null);
      var lowerName = String(file.name || '').toLowerCase();
      var mime = String(file.type || '').toLowerCase();
      var validExt = lowerName.endsWith('.pdf') || lowerName.endsWith('.zip') ||
                     lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') || lowerName.endsWith('.png');
      var allowedMimes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'application/zip', 'application/x-zip-compressed'];
      if (allowedMimes.indexOf(mime) === -1 && !validExt) {
        return reject(new Error('Combined Receipt File must be a PDF, ZIP, JPG, or PNG file.'));
      }
      if (file.size > 10 * 1024 * 1024) {
        return reject(new Error('Combined Receipt File must be 10 MB or smaller (or share a Google Drive folder link).'));
      }
      if (!mime || mime === 'application/octet-stream') {
        if (lowerName.endsWith('.zip')) mime = 'application/zip';
        else if (lowerName.endsWith('.pdf')) mime = 'application/pdf';
        else if (lowerName.endsWith('.png')) mime = 'image/png';
        else mime = 'image/jpeg';
      }
      var reader = new FileReader();
      reader.onload = function () {
        var resultStr = String(reader.result || '');
        var commaIdx = resultStr.indexOf(',');
        resolve({
          filename: file.name,
          mimeType: mime,
          base64: commaIdx !== -1 ? resultStr.slice(commaIdx + 1) : resultStr
        });
      };
      reader.onerror = function () {
        reject(new Error('Could not read the selected receipt file.'));
      };
      reader.readAsDataURL(file);
    });
  }

  function triggerBase64Download(base64, mimeType, filename) {
    var byteChars = atob(base64);
    var byteArrays = [];
    for (var offset = 0; offset < byteChars.length; offset += 1024) {
      var slice = byteChars.slice(offset, offset + 1024);
      var byteNumbers = new Array(slice.length);
      for (var i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      byteArrays.push(new Uint8Array(byteNumbers));
    }
    var blob = new Blob(byteArrays, { type: mimeType || 'application/octet-stream' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename || 'Affiliate_Proof';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 500);
  }


  function encodePublicationPdf(file) {
    return new Promise(function (resolve, reject) {
      if (!file) return resolve(null);
      var lowerName = String(file.name || '').toLowerCase();
      var mime = String(file.type || '').toLowerCase();
      if (mime !== 'application/pdf' && !lowerName.endsWith('.pdf')) {
        return reject(new Error('Publication proof must be a PDF file (.pdf).'));
      }
      if (file.size > 10 * 1024 * 1024) {
        return reject(new Error('Publication PDF proof must be 10 MB or smaller.'));
      }
      var reader = new FileReader();
      reader.onload = function () {
        var resultStr = String(reader.result || '');
        var commaIdx = resultStr.indexOf(',');
        resolve({
          filename: file.name,
          mimeType: 'application/pdf',
          base64: commaIdx !== -1 ? resultStr.slice(commaIdx + 1) : resultStr
        });
      };
      reader.onerror = function () {
        reject(new Error('Could not read the selected PDF proof file.'));
      };
      reader.readAsDataURL(file);
    });
  }

  function encodePortraitImage(file) {
    return new Promise(function (resolve, reject) {
      if (!file) return resolve(null);
      var lowerName = String(file.name || '').toLowerCase();
      var mime = String(file.type || '').toLowerCase();
      var allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      var validExt = lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') ||
                     lowerName.endsWith('.png') || lowerName.endsWith('.webp');
      if (allowed.indexOf(mime) === -1 && !validExt) {
        return reject(new Error('Author portrait must be a JPG, PNG, or WEBP image.'));
      }
      if (file.size > 5 * 1024 * 1024) {
        return reject(new Error('Author portrait file must be 5 MB or smaller (or paste a Google Drive link).'));
      }
      if (!mime || mime === 'application/octet-stream') {
        if (lowerName.endsWith('.png')) mime = 'image/png';
        else if (lowerName.endsWith('.webp')) mime = 'image/webp';
        else mime = 'image/jpeg';
      }
      var reader = new FileReader();
      reader.onload = function () {
        var resultStr = String(reader.result || '');
        var commaIdx = resultStr.indexOf(',');
        resolve({
          filename: file.name,
          mimeType: mime,
          base64: commaIdx !== -1 ? resultStr.slice(commaIdx + 1) : resultStr
        });
      };
      reader.onerror = function () {
        reject(new Error('Could not read the selected author portrait image.'));
      };
      reader.readAsDataURL(file);
    });
  }

  return {
    isBackendConfigured: isBackendConfigured,
    call: call,
    encodeProofFile: encodeProofFile,
    encodeReceiptFile: encodeReceiptFile,
    encodePublicationPdf: encodePublicationPdf,
    encodePortraitImage: encodePortraitImage,
    triggerBase64Download: triggerBase64Download
  };
})();
