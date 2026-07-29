
(function(){
  "use strict";

  /* ============================================================
     설정 — 여기 값만 바꾸면 됩니다
     ============================================================ */
  var CONFIG = {
    kakaoUrl : "",            // 예: "https://pf.kakao.com/_xxxxxxx/chat"
    autoplay : true,
    interval : 4200
  };

  /* 2단 그리드 기획전 데이터 — 항목을 자유롭게 추가/삭제하세요 */
  var PROMOS = [
    { title:"[기획전 1] 최대 00% 할인 ｜ 프리미엄 [상품군]", bg:"#F2B324", ink:"#1F5B2E", tag:"매트리스", url:"#" },
    { title:"[기획전 2] 침대 프레임·매트리스 최대 00% 할인", bg:"#7C1F2E", ink:"#FFE9B0", tag:"침실",     url:"#" },
    { title:"[기획전 3] 식탁 최대 00% 할인 ｜ 전시상품 한정",   bg:"#8C6B4F", ink:"#FFF3D6", tag:"다이닝",   url:"#" },
    { title:"[기획전 4] 책장 최대 00% 할인 ｜ 전시상품 한정",   bg:"#4A3628", ink:"#F4D9A8", tag:"책장",     url:"#" },
    { title:"[기획전 5] 거실장 최대 00% 할인 ｜ 한정 특가",     bg:"#2F4128", ink:"#DCE0C4", tag:"거실",     url:"#" },
    { title:"[기획전 6] 테이블 최대 00% 할인 ｜ 한정 특가",     bg:"#5C4936", ink:"#EFE3D2", tag:"테이블",   url:"#" }
  ];

  var $  = function(s){ return document.querySelector(s); };

  /* ---------- 토스트 ---------- */
  var toastEl = $("#toast"), toastTimer;
  function toast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove("on"); }, 2000);
  }

  /* ---------- 기획전 그리드 생성 ---------- */
  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }

  function promoSvg(p){
    return '<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="'
      + escapeHtml(p.tag) + ' 기획전 이미지">'
      + '<rect width="200" height="200" fill="' + p.bg + '"/>'
      + '<text x="100" y="26" font-size="9" font-weight="700" fill="' + p.ink + '" opacity=".85"'
      + ' font-family="sans-serif" text-anchor="middle">《 전시상품 한정 특가 》</text>'
      + '<text x="100" y="60" font-size="19" font-weight="800" fill="' + p.ink + '"'
      + ' font-family="sans-serif" text-anchor="middle" letter-spacing="-.5">' + escapeHtml(p.tag) + '</text>'
      + '<text x="100" y="84" font-size="17" font-weight="800" fill="' + p.ink + '"'
      + ' font-family="sans-serif" text-anchor="middle" letter-spacing="-.5">최대 00% 할인</text>'
      + '<rect x="20" y="100" width="160" height="86" rx="6" fill="rgba(0,0,0,.28)"/>'
      + '<rect x="36" y="132" width="128" height="40" rx="6" fill="rgba(255,255,255,.88)"/>'
      + '<rect x="36" y="122" width="128" height="12" rx="5" fill="rgba(255,255,255,.55)"/>'
      + '<rect x="52" y="114" width="34" height="10" rx="4" fill="rgba(255,255,255,.7)"/>'
      + '<rect x="114" y="114" width="34" height="10" rx="4" fill="rgba(255,255,255,.7)"/>'
      + '</svg>';
  }

  var grid = $("#promoGrid");
  PROMOS.forEach(function(p){
    var a = document.createElement("a");
    a.className = "card link-card";
    a.href = p.url;
    a.innerHTML = '<div class="thumb-box">' + promoSvg(p) + '</div>'
                + '<div class="cap">' + escapeHtml(p.title) + '</div>';
    grid.appendChild(a);
  });

  /* ---------- 슬라이드 배너 ---------- */
  var slidesEl = $("#slides");
  var total = slidesEl.children.length;
  var idx = 0, timer = null;

  var dotsEl = $("#dots");
  for (var i = 0; i < total; i++){
    var d = document.createElement("button");
    d.className = "dot";
    d.setAttribute("role","tab");
    d.setAttribute("aria-label", (i + 1) + "번 배너");
    d.dataset.i = i;
    dotsEl.appendChild(d);
  }
  var dots = dotsEl.children;

  function render(){
    slidesEl.style.transform = "translateX(" + (-idx * 100) + "%)";
    for (var i = 0; i < dots.length; i++){
      dots[i].classList.toggle("on", i === idx);
      dots[i].setAttribute("aria-selected", i === idx ? "true" : "false");
    }
  }
  function go(n){ idx = (n + total) % total; render(); }

  function start(){
    if (!CONFIG.autoplay) return;
    stop();
    timer = setInterval(function(){ go(idx + 1); }, CONFIG.interval);
  }
  function stop(){ if (timer){ clearInterval(timer); timer = null; } }

  $("#prevBtn").addEventListener("click", function(){ go(idx - 1); start(); });
  $("#nextBtn").addEventListener("click", function(){ go(idx + 1); start(); });
  dotsEl.addEventListener("click", function(e){
    var b = e.target.closest(".dot");
    if (b){ go(+b.dataset.i); start(); }
  });

  var slider = $("#slider");
  slider.addEventListener("mouseenter", stop);
  slider.addEventListener("mouseleave", start);

  /* 터치 스와이프 */
  var sx = 0, sy = 0, dragging = false;
  slider.addEventListener("touchstart", function(e){
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    dragging = true; stop();
  }, { passive:true });
  slider.addEventListener("touchend", function(e){
    if (!dragging) return;
    dragging = false;
    var dx = e.changedTouches[0].clientX - sx;
    var dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) go(idx + (dx < 0 ? 1 : -1));
    start();
  });

  /* 탭이 백그라운드일 때 자동재생 정지 */
  document.addEventListener("visibilitychange", function(){
    document.hidden ? stop() : start();
  });

  render();
  start();

  /* ---------- 아코디언 ---------- */
  document.querySelectorAll(".acc").forEach(function(acc){
    var head = acc.querySelector(".acc-head");
    var body = acc.querySelector(".acc-body");
    head.addEventListener("click", function(){
      var open = acc.classList.toggle("open");
      head.setAttribute("aria-expanded", open ? "true" : "false");
      body.style.maxHeight = open ? (body.scrollHeight + 40) + "px" : "0px";
    });
  });
  /* 화면 크기 변경 시 열린 아코디언 높이 재계산 */
  window.addEventListener("resize", function(){
    document.querySelectorAll(".acc.open .acc-body").forEach(function(b){
      b.style.maxHeight = (b.scrollHeight + 40) + "px";
    });
  });

  /* ---------- 공유 ---------- */
  $("#shareBtn").addEventListener("click", function(){
    var data = { title: document.title, url: location.href };
    if (navigator.share){
      navigator.share(data).catch(function(){});
    } else if (navigator.clipboard && location.protocol !== "file:"){
      navigator.clipboard.writeText(location.href)
        .then(function(){ toast("링크를 복사했습니다"); })
        .catch(function(){ toast("주소창의 링크를 복사해 주세요"); });
    } else {
      toast("주소창의 링크를 복사해 주세요");
    }
  });

  /* ---------- 알림 ---------- */
  var bell = $("#bellBtn"), bellOn = false;
  bell.addEventListener("click", function(){
    bellOn = !bellOn;
    bell.classList.toggle("on", bellOn);
    bell.setAttribute("aria-pressed", bellOn ? "true" : "false");
    toast(bellOn ? "새 소식 알림을 받습니다" : "알림을 해제했습니다");
  });

  /* ---------- CTA ---------- */
  $("#ctaBtn").addEventListener("click", function(e){
    if (!CONFIG.kakaoUrl){
      e.preventDefault();
      toast("CONFIG.kakaoUrl에 카카오톡 채널 주소를 넣어주세요");
      return;
    }
    this.href = CONFIG.kakaoUrl;
    this.target = "_blank";
    this.rel = "noopener";
  });

  /* ---------- 스크롤 등장 애니메이션 ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting){
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function(el){ io.observe(el); });
  } else {
    reveals.forEach(function(el){ el.classList.add("in"); });
  }
})();
