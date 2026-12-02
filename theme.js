/* Nút chuyển Sáng / Tối: classList.toggle("dark") trên <body>, nhớ lựa chọn bằng localStorage */
(function(){
  var saved=null;try{saved=localStorage.getItem("theme")}catch(e){}
  var dark=saved?saved==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.addEventListener("DOMContentLoaded",function(){
    var b=document.createElement("button");b.type="button";b.className="sec sm";b.id="themeBtn";
    function label(){b.textContent=document.body.classList.contains("dark")?"☀️ Sáng":"🌙 Tối"}
    if(dark)document.body.classList.add("dark");
    label();
    b.addEventListener("click",function(){
      var on=document.body.classList.toggle("dark");
      try{localStorage.setItem("theme",on?"dark":"light")}catch(e){}
      label();
    });
    document.querySelector("header").appendChild(b);
  });
})();
