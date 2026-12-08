/* Upload helpers for the TinyMCE page editor in the admin (named in TINYMCE_DEFAULT_CONFIG). */
(function () {
  "use strict";

  function csrfToken() {
    var m = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    if (m) return decodeURIComponent(m[1]);
    var input = document.querySelector("[name=csrfmiddlewaretoken]");
    return input ? input.value : "";
  }

  // The admin lives under ADMIN_URL (e.g. /wadmin/); the upload view is <ADMIN_URL>editor-upload/.
  var uploadUrl = "/" + window.location.pathname.split("/")[1] + "/editor-upload/";

  function upload(file, filename, kind) {
    var data = new FormData();
    data.append("file", file, filename);
    data.append("kind", kind || "file");
    return fetch(uploadUrl, {
      method: "POST",
      body: data,
      credentials: "same-origin",
      headers: { "X-CSRFToken": csrfToken() },
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        if (!res.ok || !body.location) throw new Error(body.error || "Upload failed (" + res.status + ")");
        return body.location;
      });
    });
  }

  // Images dropped/pasted into the editor or chosen in the image dialog's Upload tab.
  window.balUploadImage = function (blobInfo) {
    return upload(blobInfo.blob(), blobInfo.filename(), "image").catch(function (err) {
      return Promise.reject({ message: err.message, remove: true });
    });
  };

  // "Browse" button in the link / image / media dialogs: pick a file from the computer and upload it.
  window.balFilePicker = function (callback, value, meta) {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = meta.filetype === "image" ? ".jpg,.jpeg,.png,.gif,.webp"
      : meta.filetype === "media" ? ".mp4,.webm,.mp3"
      : ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.zip,.jpg,.jpeg,.png,.gif,.webp";
    input.onchange = function () {
      var file = input.files && input.files[0];
      if (!file) return;
      upload(file, file.name, meta.filetype === "image" ? "image" : "file")
        .then(function (location) { callback(location, { text: file.name, title: file.name, alt: "" }); })
        .catch(function (err) { window.alert(err.message); });
    };
    input.click();
  };
})();
