/* Adapted from ivysone/Will-you-be-my-Valentine- (MIT, see LICENSE).
   The two pages share their interactions so the song can continue across the answer. */
'use strict';

const $ = (selector) => document.querySelector(selector);
const midnight = Date.parse("2027-01-01T00:00:00+08:00");
const replyText = "好呀，12 月 31 日晚一起跨年！我们一起倒数，迎接 2027 吧 ❤️";
const messages = {
  invite:  ["一起跨年吗？", "今年的最后十秒，想和你一起倒数。"],
  yes:     ["那就约好啦！", "新年的第一句「新年快乐」，留给你。"],
  later:   ["慢慢想呀！", "不着急，先送你一场小烟花。"],
  newyear: ["新年快乐！", "新年的第一场烟花，送给你。"]
};
const initialView = () => location.pathname.endsWith("yes_page.html") ? "yes" : "invite";
const hasArrived = () => Date.now() >= midnight;
const countdown = $("#countdown");
const fields = countdown.querySelectorAll("b");
let toastTimer;
let tickTimer;

function say(text) {
  const toast = $("#toast");
  clearTimeout(toastTimer);
  toast.textContent = text;
  toast.classList.add("on");
  toastTimer = setTimeout(() => toast.classList.remove("on"), 3400);
}

function changeScene(view, focus = true) {
  if (hasArrived()) view = "newyear";
  const [title, line] = messages[view];
  const h = $("h1");
  const done = view === "newyear";
  document.body.dataset.view = view;
  document.title = title + (done ? " · 2027" : " · 2026 跨年邀请函");
  h.textContent = "";
  h.setAttribute("aria-label",title);
  for (const char of title) {
    const node = document.createElement("span");
    node.setAttribute("aria-hidden","true");
    node.textContent = char;
    h.appendChild(node);
  }
  $("#line").textContent = line;
  $("#occasion").textContent = done ? "新年贺卡" : view === "yes" ? "跨年约定" : "跨年邀请函";
  $("time").textContent = done ? "2027.01.01" : "2026.12.31";
  $("time").dateTime = done ? "2027-01-01" : "2026-12-31";
  for(const group of document.querySelectorAll(".buttons")) group.hidden = group.id !== view;
  $(".back").hidden = view !== "yes";
  $(".wish").hidden = !done;
  countdown.hidden = done;
  $("#toast").classList.remove("on");
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && focus && h.animate) {
    for (const element of [$(".greeting"), $("#" + view)]) {
      element.animate([{opacity:.35,translate:"0 6px"},{opacity:1,translate:"0 0"}],{duration:330,easing:"ease-out"});
    }
  }
  if (focus && !$("dialog[open]")) h.focus({ preventScroll:true });
  if (view !== "invite") window.evening?.celebrate();
}

function openPage(file,view) {
  try {
    history.pushState({view}, "", file);
  } catch {
    window.location.href = file;
    return;
  }
  changeScene(view);
}
function handleYesClick() {
  openPage("yes_page.html", "yes");
}
function handleNoClick() {
  changeScene("later");
}
$("#accept").addEventListener("click",handleYesClick);
$("#maybe").addEventListener("click",handleNoClick);
$("#again").addEventListener("click",()=>window.evening?.celebrate());
$("#firework").addEventListener("click",()=>window.evening?.celebrate());
$("#reset").addEventListener("click",()=>changeScene("invite"));
$(".back").addEventListener("click",(event)=>{
  if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  if(history.state?.view === "yes") history.back();
  else openPage(location.protocol === "file:" ? "index.html" : "./", "invite");
});
window.addEventListener("popstate",()=>{
  document.querySelectorAll("dialog[open]").forEach(d=>d.close());
  changeScene(initialView());
});

$("#reply").addEventListener("click", async ()=>{
  try {
    await navigator.clipboard.writeText(replyText);
    say("回信已复制，贴到聊天框发给我吧！");
  } catch {
    const field = $("#letter textarea");
    if (typeof $("#letter").showModal !== "function") {
      window.prompt("复制这句话，回到聊天框发给我吧。", replyText);
      return;
    }
    field.value = replyText;
    $("#letter").showModal();
    field.focus();
    field.select();
    field.setSelectionRange(0, field.value.length);
  }
});

function revealCard(newYear) {
  const modal = $("#keepsake");
  const img = $("#souvenir");
  const save = $(".save");
  const name = newYear ? "2027 新年贺卡" : "跨年双人纪念票";
  const url = newYear ? "assets/greeting.png" : "assets/ticket.png";
  save.download = name + ".png";
  modal.setAttribute("aria-label",name);
  img.alt = name + (newYear ? "，愿这一年，平安喜乐，常常见面。" : "，2026 年 12 月 31 日晚，两人同行。");
  img.src = url;
  save.href = url;
  if (!modal.showModal) {window.open(url, "_blank", "noopener");return}
  modal.showModal();
}
$("#ticket").addEventListener("click",()=>revealCard(false));
$("#card").addEventListener("click",()=>revealCard(true));
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.querySelector(".close").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",event=>{if(event.target===dialog) dialog.close()});
}

function refreshTime() {
  clearTimeout(tickTimer);
  const remaining = midnight - Date.now();
  if (remaining <= 0) {
    if (document.body.dataset.view !== "newyear") changeScene("newyear", false);
    return;
  }
  const seconds = Math.ceil(remaining / 1000);
  const parts = [Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
  fields.forEach((field,i)=>{
    const next = String(parts[i]).padStart(2,"0");
    if (field.textContent !== next) field.textContent = next;
  });
  tickTimer = setTimeout(refreshTime, (remaining - 1) % 1000 + 12);
}
document.addEventListener("visibilitychange",()=>{if (!document.hidden) refreshTime()});
window.addEventListener("pageshow",refreshTime);
changeScene(initialView(),false);
refreshTime();

