const PROFILE = {
  name: "이종원",
  org: "국립공주대학교 지리학과",
  email: "kevintiger1@naver.com",
  phone: "010-5388-8688",
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const statusEl = $("#status");
function setStatus(msg) {
  if (!statusEl) return;
  statusEl.textContent = msg;
  if (!msg) return;
  window.clearTimeout(setStatus._t);
  setStatus._t = window.setTimeout(() => (statusEl.textContent = ""), 2200);
}

function normalizeTel(tel) {
  const digits = (tel || "").replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  // For KR numbers, many apps accept +82 without leading 0
  if (digits.startsWith("0")) return `+82${digits.slice(1)}`;
  return digits;
}

function vcfEscape(s) {
  return String(s ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function buildVCard() {
  const telIntl = normalizeTel(PROFILE.phone);
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${vcfEscape(PROFILE.name)}`,
    `ORG:${vcfEscape(PROFILE.org)}`,
    `EMAIL;TYPE=INTERNET:${vcfEscape(PROFILE.email)}`,
    `TEL;TYPE=CELL:${vcfEscape(telIntl)}`,
    "END:VCARD",
  ];
  return lines.join("\r\n");
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  }
}

function downloadTextFile(filename, content, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function bindCopyButtons() {
  $$("#status, [data-copy]").forEach(() => {}); // no-op; keeps bundlers happy if added later
  $$("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy") || "";
      const ok = await copyText(value);
      setStatus(ok ? "클립보드에 복사했어요." : "복사에 실패했어요. 직접 선택해 복사해 주세요.");
    });
  });
}

function bindVcfDownload() {
  const btn = $("#downloadVcf");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const vcf = buildVCard();
    downloadTextFile(`${PROFILE.name}.vcf`, vcf, "text/vcard;charset=utf-8");
    setStatus("연락처 파일(.vcf)을 저장했어요.");
  });
}

function bindShare() {
  const btn = $("#share");
  if (!btn) return;
  btn.addEventListener("click", async () => {
    const url = location.href;
    const data = {
      title: `${PROFILE.name} | 웹 명함`,
      text: `${PROFILE.name} (${PROFILE.org})`,
      url,
    };
    try {
      if (navigator.share) {
        await navigator.share(data);
        setStatus("공유를 열었어요.");
        return;
      }
    } catch {
      // user cancelled or share failed -> fallback to copy
    }

    const ok = await copyText(url);
    setStatus(ok ? "링크를 복사했어요." : "공유를 지원하지 않는 환경입니다.");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  bindCopyButtons();
  bindVcfDownload();
  bindShare();
});
