/**
 * 약관/개인정보 모달 본문 로드 (JSP jsp:include 대체)
 * body 에 data-assets-prefix="" 또는 "../" 등 리소스 상대 경로 접두사
 *
 * file:// 로 열면 fetch가 CORS로 실패하므로 짧은 안내문만 넣습니다.
 */
document.addEventListener("DOMContentLoaded", function () {
  var pre = document.body.getAttribute("data-assets-prefix") || "";
  var base = pre + "assets/partials/";

  if (location.protocol === "file:") {
    var fileHint =
      "<p class=\"text-muted small mb-0\">정적 파일(file://)로 열었을 때는 약관 본문을 불러올 수 없습니다. 로컬 서버(http://)로 열면 전체 내용이 표시됩니다.</p>";
    document.querySelectorAll("#TermsModal .modal-body-contents").forEach(function (el) {
      el.innerHTML = fileHint;
    });
    document.querySelectorAll("#PrivateModal .modal-body-contents").forEach(function (el) {
      el.innerHTML = fileHint;
    });
    return;
  }

  fetch(base + "terms-fragment.html")
    .then(function (r) {
      return r.text();
    })
    .then(function (html) {
      document.querySelectorAll("#TermsModal .modal-body-contents").forEach(function (el) {
        el.innerHTML = html;
      });
    })
    .catch(function () {});

  fetch(base + "private-fragment.html")
    .then(function (r) {
      return r.text();
    })
    .then(function (html) {
      document.querySelectorAll("#PrivateModal .modal-body-contents").forEach(function (el) {
        el.innerHTML = html;
      });
    })
    .catch(function () {});
});
