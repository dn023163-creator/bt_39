const KEY="appointments";
const STATUS=["Chờ xác nhận","Đã xác nhận","Đã hủy"];
const $=id=>document.getElementById(id);

function load(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}}
function save(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){console.error(e)}}
function esc(s){const d=document.createElement("div");d.textContent=s;return d.innerHTML}
function pad(n){return String(n).padStart(2,"0")}
function todayStr(){const d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function fmtDate(s){const[y,m,d]=s.split("-");return d+"/"+m+"/"+y}

/* Khung giờ */
(function(){
  const s=$("slot");s.innerHTML='<option value="">-- Chọn khung giờ --</option>';
  const mk=(label,from,to)=>{
    const g=document.createElement("optgroup");g.label=label;
    for(let m=from;m<=to;m+=30){const t=pad(Math.floor(m/60))+":"+pad(m%60);const o=document.createElement("option");o.value=t;o.textContent=t;g.appendChild(o)}
    s.appendChild(g)
  };
  mk("Sáng: 08:00 - 11:30",480,690);
  mk("Chiều: 13:30 - 17:00",810,1020);
  $("date").min=todayStr();
})();

/* Mã lịch hẹn: CC-[4 số ngẫu nhiên]-[ddMMyyyy] */
function genCode(dateStr,list){
  const [y,m,d]=dateStr.split("-");
  let code;
  do{code="CC-"+String(Math.floor(Math.random()*10000)).padStart(4,"0")+"-"+d+m+y}
  while(list.some(a=>a.code===code));
  return code;
}

/* Validation */
const PHONE_RE=/^0\d{9}$/;
const EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function setErr(id,msg){$("e-"+id).textContent=msg;$(id).classList.toggle("invalid",!!msg);return !msg}
function validate(){
  let ok=true;
  const v=id=>$(id).value.trim();
  ok=setErr("name",v("name")?"":"Vui lòng nhập họ tên.")&&ok;
  ok=setErr("phone",!v("phone")?"Vui lòng nhập số điện thoại.":(PHONE_RE.test(v("phone"))?"":"Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0."))&&ok;
  ok=setErr("email",!v("email")?"Vui lòng nhập email.":(EMAIL_RE.test(v("email"))?"":"Email không hợp lệ."))&&ok;
  ok=setErr("dept",v("dept")?"":"Vui lòng chọn khoa khám.")&&ok;
  ok=setErr("date",!v("date")?"Vui lòng chọn ngày khám.":(v("date")<todayStr()?"Không được chọn ngày trong quá khứ.":""))&&ok;
  ok=setErr("slot",v("slot")?"":"Vui lòng chọn khung giờ khám.")&&ok;
  ok=setErr("sym",v("sym")?"":"Vui lòng mô tả triệu chứng.")&&ok;
  return ok;
}
["name","phone","email","dept","date","slot","sym"].forEach(id=>$(id).addEventListener("input",()=>{if($("e-"+id).textContent)validate()}));
$("phone").addEventListener("input",e=>{e.target.value=e.target.value.replace(/\D/g,"")});

$("f").addEventListener("submit",e=>{
  e.preventDefault();
  if(!validate())return;
  const list=load();
  const a={
    code:genCode($("date").value,list),
    name:$("name").value.trim(),phone:$("phone").value.trim(),email:$("email").value.trim(),
    dept:$("dept").value,date:$("date").value,slot:$("slot").value,
    symptoms:$("sym").value.trim(),status:STATUS[0],createdAt:new Date().toISOString()
  };
  list.push(a);save(list);
  $("mc").textContent=a.code;
  openModal();
  $("f").reset();
});

/* Modal tùy chỉnh */
let lastFocus=null;
function openModal(){lastFocus=document.activeElement;$("ov").classList.add("open");$("mclose").focus()}
function closeModal(){$("ov").classList.remove("open");if(lastFocus)lastFocus.focus()}
$("mclose").addEventListener("click",closeModal);
$("ov").addEventListener("click",e=>{if(e.target===$("ov"))closeModal()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("ov").classList.contains("open"))closeModal()});

/* Bảng quản lý */
function render(){
  const q=$("q").value.trim().toLowerCase();
  const dir=$("sort").value==="asc"?1:-1;
  const rows=load()
    .filter(a=>!q||a.phone.includes(q)||a.code.toLowerCase().includes(q))
    .sort((x,y)=>(x.date+x.slot).localeCompare(y.date+y.slot)*dir);
  const tb=$("tb");
  if(!rows.length){tb.innerHTML='<tr><td colspan="6" class="empty">Không có lịch hẹn nào.</td></tr>';return}
  tb.innerHTML=rows.map(a=>{
    const si=STATUS.indexOf(a.status);
    const st=si===0
      ?'<div class="acts"><span class="badge s0">'+esc(a.status)+'</span><button class="sm" data-c="'+esc(a.code)+'" data-s="1">Xác nhận</button><button class="sm danger" data-c="'+esc(a.code)+'" data-s="2">Hủy</button></div>'
      :'<span class="badge s'+si+'">'+esc(a.status)+'</span>';
    return "<tr><td><b>"+esc(a.code)+"</b></td><td>"+esc(a.name)+"</td><td>"+esc(a.phone)+"</td><td>"+esc(a.dept)+"</td><td>"+fmtDate(a.date)+" · "+esc(a.slot)+"</td><td>"+st+"</td></tr>";
  }).join("");
}
$("q").addEventListener("input",render);
$("sort").addEventListener("change",render);
$("tb").addEventListener("click",e=>{
  const b=e.target.closest("button[data-c]");if(!b)return;
  const list=load();const a=list.find(x=>x.code===b.dataset.c);
  if(a&&a.status===STATUS[0]){a.status=STATUS[+b.dataset.s];save(list);render()}
});

/* Điều hướng bằng hash */
function route(){
  const admin=location.hash==="#quan-ly";
  $("v1").classList.toggle("hide",admin);$("v2").classList.toggle("hide",!admin);
  $("n1").classList.toggle("active",!admin);$("n2").classList.toggle("active",admin);
  if(admin)render();
}
window.addEventListener("hashchange",route);route();