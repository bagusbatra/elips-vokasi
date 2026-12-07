import { icon } from "../common/icons.js";
import { escapeHtml } from "../common/ui.js";

function labelMarkup(label, required) {
  return `<label class="field__label">${escapeHtml(label)}${
    required ? ' <span class="field__required">*</span>' : ""
  }</label>`;
}

export function field(config) {
  const {
    name,
    label,
    type = "text",
    value = "",
    required = false,
    placeholder = "",
    hint = "",
    options = [],
    colSpan = "",
    rows = 3,
    min,
    max,
    step,
    disabled = false,
  } = config;

  const fullClass = colSpan === "full" ? " form-grid__full" : "";
  const disabledAttr = disabled ? " disabled" : "";
  const id = `field-${name}`;
  const hintMarkup = hint ? `<span class="field__hint">${escapeHtml(hint)}</span>` : "";

  if (type === "checkbox-group") {
    const checks = options
      .map(
        (option) => `<label class="choice"><input type="checkbox" name="${name}" value="${escapeHtml(
          option.value
        )}"${disabledAttr} /> ${escapeHtml(option.label)}</label>`
      )
      .join("");
    return `<div class="field${fullClass}">
      ${label ? `<span class="field__label">${escapeHtml(label)}${required ? ' <span class="field__required">*</span>' : ""}</span>` : ""}
      <div class="choice-grid">${checks}</div>
      ${hintMarkup}
    </div>`;
  }

  if (type === "select") {
    const opts = options
      .map(
        (option) =>
          `<option value="${escapeHtml(option.value)}"${
            String(option.value) === String(value) ? " selected" : ""
          }>${escapeHtml(option.label)}</option>`
      )
      .join("");
    return `<div class="field${fullClass}">
      ${label ? labelMarkup(label, required) : ""}
      <select class="select" id="${id}" name="${name}"${disabledAttr}>${opts}</select>
      ${hintMarkup}
    </div>`;
  }

  if (type === "textarea") {
    return `<div class="field${fullClass}">
      ${label ? labelMarkup(label, required) : ""}
      <textarea class="textarea" id="${id}" name="${name}" rows="${rows}" placeholder="${escapeHtml(
      placeholder
    )}"${disabledAttr}>${escapeHtml(value)}</textarea>
      ${hintMarkup}
    </div>`;
  }

  const attrs = [
    min !== undefined ? `min="${min}"` : "",
    max !== undefined ? `max="${max}"` : "",
    step !== undefined ? `step="${step}"` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return `<div class="field${fullClass}">
    ${label ? labelMarkup(label, required) : ""}
    <input class="input" id="${id}" type="${type}" name="${name}" value="${escapeHtml(
    value
  )}" placeholder="${escapeHtml(placeholder)}" ${attrs}${disabledAttr} />
    ${hintMarkup}
  </div>`;
}

export function formError(message = "") {
  return `<div class="form-error" data-form-error${message ? "" : " hidden"}>${
    message
      ? `${icon("alert-circle", { size: 16 })}<span>${escapeHtml(message)}</span>`
      : ""
  }</div>`;
}

export function formModal({
  id,
  form,
  title,
  description = "",
  fields,
  submitLabel = "Simpan",
  hiddenValues = {},
}) {
  return `<div class="overlay" id="${id}" hidden>
    <button class="overlay__backdrop" type="button" data-modal-close aria-label="Tutup dialog"></button>
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="${id}-title">
      <form data-form="${form}" novalidate>
        <input type="hidden" name="id" value="" />
        ${Object.entries(hiddenValues)
          .map(
            ([name, value]) =>
              `<input type="hidden" name="${escapeHtml(name)}" value="${escapeHtml(
                String(value)
              )}" />`
          )
          .join("")}
        <div class="modal__header">
          <div>
            <h2 class="modal__title" id="${id}-title" data-modal-title>${escapeHtml(title)}</h2>
            ${description ? `<p class="modal__desc">${escapeHtml(description)}</p>` : ""}
          </div>
          <button class="overlay__close" type="button" data-modal-close aria-label="Tutup">${icon(
            "x",
            { size: 18 }
          )}</button>
        </div>
        <div class="modal__body">
          ${formError()}
          <div class="form-grid">${fields.join("")}</div>
        </div>
        <div class="modal__footer">
          <button class="btn btn--secondary" type="button" data-modal-close>Batal</button>
          <button class="btn btn--primary" type="submit">${icon("check", {
            size: 17,
          })}<span>${escapeHtml(submitLabel)}</span></button>
        </div>
      </form>
    </div>
  </div>`;
}

export function populateForm(form, values) {
  Array.from(form.querySelectorAll("[name]")).forEach((element) => {
    const name = element.name;
    const value = values?.[name];

    if (element.type === "checkbox") {
      if (Array.isArray(value)) {
        element.checked = value.includes(element.value);
      } else if (typeof value === "boolean") {
        element.checked = value;
      } else {
        element.checked = element.value === value;
      }
      return;
    }

    if (element.type === "radio") {
      element.checked = element.value === value;
      return;
    }

    element.value = value ?? "";
  });
}

export function resetForm(form) {
  form.reset();
  form.querySelectorAll("[name]").forEach((element) => {
    if (element.type === "checkbox" || element.type === "radio") {
      element.checked = false;
    } else if (element.type !== "hidden") {
      element.value = "";
    }
  });
  const errorBox = form.querySelector("[data-form-error]");
  if (errorBox) {
    errorBox.hidden = true;
    errorBox.innerHTML = "";
  }
}

export function showFormError(form, message) {
  const errorBox = form.querySelector("[data-form-error]");
  if (!errorBox) return;
  errorBox.hidden = false;
  errorBox.innerHTML = `${icon("alert-circle", { size: 16 })}<span>${escapeHtml(
    message
  )}</span>`;
  errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
}
