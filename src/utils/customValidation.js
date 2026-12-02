export function initCustomValidation() {
  if (window.__customValidationInitialized) return;
  window.__customValidationInitialized = true;

  let firstInvalidHandled = false;

  const getCleanLabel = (el) => {
    const group = el.closest(".form-group");
    const labelEl = group ? group.querySelector("label") : null;
    if (!labelEl) return "thông tin này";
    return (
      labelEl.textContent
        .replace(/\(\*\)/g, "")
        .replace(/—.*$/g, "")
        .replace(/\(.*?\)/g, "")
        .replace(/:/g, "")
        .trim() || "thông tin này"
    );
  };

  const getVietnameseMessage = (el) => {
    const v = el.validity;
    const label = getCleanLabel(el);
    const isSelect = el.tagName === "SELECT";

    if (v.valueMissing) {
      return isSelect ? `Vui lòng chọn ${label}.` : `Vui lòng nhập ${label}.`;
    }
    if (v.typeMismatch) {
      return `Định dạng ${label} chưa hợp lệ.`;
    }
    if (v.patternMismatch) {
      return el.dataset.errorMsg || `Định dạng ${label} chưa đúng quy định.`;
    }
    if (v.tooShort) {
      return `${label} cần tối thiểu ${el.minLength} ký tự.`;
    }
    if (v.rangeUnderflow) {
      return `${label} phải lớn hơn hoặc bằng ${el.min}.`;
    }
    if (v.rangeOverflow) {
      return `${label} không được vượt quá ${el.max}.`;
    }
    return `Vui lòng kiểm tra lại ${label}.`;
  };

  const clearFieldError = (el) => {
    if (!el) return;
    el.classList.remove("is-invalid-custom");
    const container = el.closest(".form-group") || el.parentElement;
    if (!container) return;
    const oldMsg = container.querySelector(".custom-error-text");
    if (oldMsg) oldMsg.remove();
  };

  const showFieldError = (el, message) => {
    clearFieldError(el);
    void el.offsetWidth; // Chạy lại hiệu ứng rung nhẹ
    el.classList.add("is-invalid-custom");

    const container = el.closest(".form-group") || el.parentElement;
    if (!container) return;

    const msgEl = document.createElement("div");
    msgEl.className = "custom-error-text";
    msgEl.innerHTML = `<i class="fas fa-exclamation-circle"></i><span>${message}</span>`;

    const inputGroup = el.closest(".input-group");
    if (inputGroup && inputGroup.parentElement === container) {
      inputGroup.insertAdjacentElement("afterend", msgEl);
    } else {
      el.insertAdjacentElement("afterend", msgEl);
    }
  };

  // Chặn toàn bộ cảnh báo "Please fill out this field." mặc định của trình duyệt
  document.addEventListener(
    "invalid",
    (e) => {
      const el = e.target;
      if (!el || !el.validity) return;

      e.preventDefault();
      showFieldError(el, getVietnameseMessage(el));

      if (!firstInvalidHandled) {
        firstInvalidHandled = true;
        el.focus();
        setTimeout(() => {
          firstInvalidHandled = false;
        }, 120);
      }
    },
    true
  );

  // Tự động ẩn viền đỏ và thông báo ngay khi người dùng bắt đầu nhập/chọn lại
  const handleClear = (e) => {
    const el = e.target;
    if (el && el.classList && el.classList.contains("is-invalid-custom")) {
      clearFieldError(el);
    }
  };

  document.addEventListener("input", handleClear, true);
  document.addEventListener("change", handleClear, true);
}

export function clearAllFormErrors(root = document) {
  root.querySelectorAll(".is-invalid-custom").forEach((el) => el.classList.remove("is-invalid-custom"));
  root.querySelectorAll(".custom-error-text").forEach((el) => el.remove());
}