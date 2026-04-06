/* 학교 검색 + 확인 모달 (schoolSearchModal.jsp + changeconfirmModal.jsp 스크립트와 동일) */
window.selectedRowData = null;

document.addEventListener("DOMContentLoaded", function () {
  var table = null;
  $.get("/school/selectSchoolList", {}, function (res) {
    var fakeData = res.schlList || [];

    table = new Tabulator("#schoolGrid", {
      layout: "fitColumns",
      placeholder: "검색 결과가 없습니다.",
      columns: [
        { title: "NO", field: "rowNum", width: 100, formatter: "rownum", resizable: false },
        { title: "교육청코드", field: "CTPV_EDU_CD", visible: false },
        { title: "학교명", field: "ORG_NM", sorter: "string", hozAlign: "left" },
        { title: "학교코드", field: "ORG_CD", visible: false },
      ],
      data: fakeData,
    });

    adjustGridHeight(fakeData.length);

    var schoolGridElement = document.getElementById("schoolGrid");
    var schoolInput = document.getElementById("school");
    var schoolModalEl = document.getElementById("schoolSearchModal");
    var searchSchoolBtn = document.getElementById("searchSchoolBtn");
    var schoolNameInput = document.getElementById("schoolNameInput");
    var openConfirmBtn = document.getElementById("openConfirmModalBtn");
    var mypageConfirmModalEl = document.getElementById("mypageConfirmModal");

    table.on("rowClick", function (e, row) {
      table.getRows().forEach(function (r) {
        r.getElement().classList.remove("selected-row");
      });
      row.getElement().classList.add("selected-row");
      window.selectedRowData = row.getData();
    });

    if (searchSchoolBtn) {
      searchSchoolBtn.addEventListener("click", function () {
        var keyword = schoolNameInput.value.trim();
        var filtered = fakeData.filter(function (item) {
          return item.ORG_NM.indexOf(keyword) !== -1;
        });
        table.setData(filtered);
        adjustGridHeight(filtered.length);
      });
    }

    if (schoolNameInput) {
      schoolNameInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          var keyword = e.target.value.trim();
          var filtered = fakeData.filter(function (item) {
            return item.ORG_NM.indexOf(keyword) !== -1;
          });
          table.setData(filtered);
          adjustGridHeight(filtered.length);
        }
      });

      schoolNameInput.addEventListener("input", function (e) {
        var keyword = e.target.value.trim();
        if (keyword === "") {
          table.setData(fakeData);
          adjustGridHeight(fakeData.length);
        }
      });
    }

    function adjustGridHeight(rowCount) {
      var rowHeight = 40;
      var headerHeight = 50;
      var footerHeight = 50;
      var newHeight = headerHeight + footerHeight + rowHeight * rowCount;
      var grid = document.getElementById("schoolGrid");
      if (grid) grid.style.height = newHeight + "px";
    }

    function resetModalState() {
      schoolNameInput.value = "";
      table.setData(fakeData);
      adjustGridHeight(fakeData.length);
      table.getRows().forEach(function (r) {
        r.getElement().classList.remove("selected-row");
      });
    }

    var prevSchoolValue = "";
    if (schoolModalEl) {
      schoolModalEl.addEventListener("show.bs.modal", function () {
        if (schoolInput) {
          prevSchoolValue = schoolInput.value;
        }
      });

      schoolModalEl.addEventListener("hidden.bs.modal", function () {
        resetModalState();
      });
    }

    if (mypageConfirmModalEl) {
      mypageConfirmModalEl.addEventListener("hidden.bs.modal", function () {
        resetModalState();
      });
    }

    if (openConfirmBtn) {
      openConfirmBtn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();

        var sel = window.selectedRowData;
        if (!sel || !sel.ORG_NM) {
          alert("학교를 선택해주세요.");
          return;
        }

        var orgNmInput = document.getElementById("orgNm");
        var orgCdInput = document.getElementById("orgCd");
        if (orgNmInput && orgCdInput) {
          orgNmInput.value = sel.ORG_NM || "";
          orgCdInput.value = sel.ORG_CD || "";
        }

        var schoolModal = bootstrap.Modal.getInstance(document.getElementById("schoolSearchModal"));
        if (schoolModal) {
          schoolModal.hide();
        }

        var confirmModalTitle = document.querySelector("#mypageConfirmModal .modal-title");
        var parentModal = openConfirmBtn.closest(".modal");
        var titleEl = parentModal ? parentModal.querySelector(".parents-title") : null;
        if (confirmModalTitle && titleEl) {
          confirmModalTitle.textContent = titleEl.textContent.trim();
        }

        var allOpenModals = document.querySelectorAll(".modal.show");
        var originalKeyboardSettings = [];
        allOpenModals.forEach(function (modal) {
          var modalInstance = bootstrap.Modal.getInstance(modal);
          if (modalInstance) {
            originalKeyboardSettings.push({
              modal: modal,
              keyboard: modalInstance._config.keyboard,
            });
            modalInstance._config.keyboard = false;
          }
        });

        var confirmModalInstance = new bootstrap.Modal(mypageConfirmModalEl, {
          backdrop: "static",
          keyboard: false,
        });
        confirmModalInstance.show();

        var globalKeydownHandler = function (keyEvent) {
          if (mypageConfirmModalEl.classList.contains("show")) {
            if (keyEvent.key === "Escape") {
              keyEvent.preventDefault();
              confirmModalInstance.hide();
            } else if (keyEvent.key === " ") {
              keyEvent.preventDefault();
              return false;
            }
          }
        };
        document.addEventListener("keydown", globalKeydownHandler, true);

        mypageConfirmModalEl.addEventListener(
          "hidden.bs.modal",
          function cleanup() {
            document.removeEventListener("keydown", globalKeydownHandler, true);
            originalKeyboardSettings.forEach(function (setting) {
              var modalInstance = bootstrap.Modal.getInstance(setting.modal);
              if (modalInstance) {
                modalInstance._config.keyboard = setting.keyboard;
              }
            });
          },
          { once: true }
        );

        var submitBtn = document.getElementById("SubmitBtn");
        if (submitBtn && parentModal) {
          submitBtn.dataset.parentModalId = parentModal.id;
        }
      });
    }
  });
});

document.addEventListener("DOMContentLoaded", function () {
  if (window.mypageConfirmModalInitialized) return;
  window.mypageConfirmModalInitialized = true;

  var editButtons = document.querySelectorAll(".edit-btn");
  var isProcessing = false;

  document.addEventListener("click", function (e) {
    if (e.target && e.target.id === "SubmitBtn") {
      e.preventDefault();
      e.stopPropagation();
      if (isProcessing) return;
      isProcessing = true;

      var action = e.target.dataset.action;

      if (action === "applySchool") {
        var data = window.selectedRowData;
        if (data) {
          var orgNmEl = document.getElementById("orgNm");
          var orgCdEl = document.getElementById("orgCd");
          if (orgNmEl) orgNmEl.value = data.ORG_NM;
          if (orgCdEl) orgCdEl.value = data.ORG_CD;
          var ctpvIpt = document.getElementById("ctpvEduCd");
          if (ctpvIpt) ctpvIpt.value = data.CTPV_EDU_CD;
          alert("적용되었습니다.");
        }

        var confirmModalInstance = bootstrap.Modal.getInstance(document.getElementById("mypageConfirmModal"));
        if (confirmModalInstance) confirmModalInstance.hide();

        var parentModalId = e.target.dataset.parentModalId;
        var parentModal = document.getElementById(parentModalId);
        if (parentModal) {
          var parentModalInstance = bootstrap.Modal.getInstance(parentModal);
          if (parentModalInstance) parentModalInstance.hide();
        }

        setTimeout(function () {
          isProcessing = false;
        }, 1000);
        return;
      }
    }
  });

  editButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var parentModal = btn.closest(".modal");
      var titleEl = parentModal ? parentModal.querySelector(".parents-title") : null;
      var confirmModalTitle = document.querySelector("#mypageConfirmModal .modal-title");

      if (confirmModalTitle && titleEl) {
        confirmModalTitle.textContent = titleEl.textContent.trim();
      }

      var allOpenModals = document.querySelectorAll(".modal.show");
      var originalKeyboardSettings = [];

      allOpenModals.forEach(function (modal) {
        var modalInstance = bootstrap.Modal.getInstance(modal);
        if (modalInstance) {
          originalKeyboardSettings.push({
            modal: modal,
            keyboard: modalInstance._config.keyboard,
          });
          modalInstance._config.keyboard = false;
        }
      });

      var confirmModalInstance = new bootstrap.Modal(document.getElementById("mypageConfirmModal"), {
        backdrop: "static",
        keyboard: false,
      });
      confirmModalInstance.show();

      var globalKeydownHandler = function (e) {
        var confirmModal = document.getElementById("mypageConfirmModal");
        if (confirmModal && confirmModal.classList.contains("show")) {
          if (e.key === "Escape") {
            e.preventDefault();
            confirmModalInstance.hide();
          } else if (e.key === " ") {
            e.preventDefault();
            return false;
          }
        }
      };

      document.addEventListener("keydown", globalKeydownHandler, true);

      document.getElementById("mypageConfirmModal").addEventListener(
        "hidden.bs.modal",
        function cleanup() {
          document.removeEventListener("keydown", globalKeydownHandler, true);
          originalKeyboardSettings.forEach(function (setting) {
            var modalInstance = bootstrap.Modal.getInstance(setting.modal);
            if (modalInstance) {
              modalInstance._config.keyboard = setting.keyboard;
            }
          });
        },
        { once: true }
      );

      var submitBtn = document.getElementById("SubmitBtn");
      if (submitBtn && parentModal) {
        submitBtn.dataset.parentModalId = parentModal.id;
      }
    });
  });
});
