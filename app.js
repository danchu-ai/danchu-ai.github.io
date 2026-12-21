(function () {
  var app = document.getElementById("app");

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function safeUrl(u) {
    if (!u) return "";
    u = String(u).trim();
    if (!u) return "";
    if (u.indexOf("javascript:") === 0 || u.indexOf("data:") === 0) return "";
    if (/^(files|assets|p)\//.test(u) || u.charAt(0) === "/" || u.indexOf("./") === 0) return u;
    try {
      var x = new URL(u, location.href);
      if (x.protocol === "https:" || x.protocol === "http:") return x.href;
    } catch (e) {}
    return "";
  }

  function parseWhen(s) {
    if (!s) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(s + "T00:00:00+09:00");
    var d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }

  function isOpen(b, now) {
    if (!b || b.visible === false) return false;
    var from = parseWhen(b.show_from);
    var until = parseWhen(b.hide_after);
    if (from && now < from) return false;
    if (until && now >= until) return false;
    return true;
  }

  function ytId(url) {
    if (!url) return "";
    var m = String(url).match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : "";
  }

  function stickers(list) {
    if (!list || !list.length) return "";
    return '<div class="stickers">' + list.slice(0, 3).map(function (s) {
      return '<span class="sticker">' + esc(s) + "</span>";
    }).join("") + "</div>";
  }

  function snsIcon(kind) {
    var paths = {
      instagram: '<path d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 4.2A4.8 4.8 0 1 0 16.8 12 4.8 4.8 0 0 0 12 7.2zm0 7.6A2.8 2.8 0 1 1 14.8 12 2.8 2.8 0 0 1 12 14.8zM17.4 6.2a1.1 1.1 0 1 0 1.1 1.1 1.1 1.1 0 0 0-1.1-1.1z"/>',
      blog: '<path d="M6 3h9l3 3v15H6zm8 1.5V7h2.5zM8 10h8v1.6H8zm0 3.2h8V15H8zm0 3.2h5v1.6H8z"/>',
      youtube: '<path d="M21 8.2a3 3 0 0 0-2.1-2.1C17.2 5.6 12 5.6 12 5.6s-5.2 0-6.9.5A3 3 0 0 0 3 8.2 31 31 0 0 0 2.5 12 31 31 0 0 0 3 15.8a3 3 0 0 0 2.1 2.1c1.7.5 6.9.5 6.9.5s5.2 0 6.9-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 21.5 12 31 31 0 0 0 21 8.2zM10 15.2V8.8L15.5 12z"/>',
      threads: '<path d="M12 3a9 9 0 1 0 9 9h-2a7 7 0 1 1-2.1-5L15 9h6V3l-2.2 2.2A8.9 8.9 0 0 0 12 3z"/>',
      email: '<path d="M4 6h16v12H4zm8 6.2L5.8 8h12.4z"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (paths[kind] || paths.blog) + "</svg>";
  }

  function trackAttr(id) {
    return id ? ' data-track="' + esc(id) + '"' : "";
  }

  function linkOpen(href) {
    return /^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
  }

  function renderTop3(b) {
    var items = b.items || [];
    if (!items.length) return "";
    return '<section class="top3" data-q="' + esc((b.label || "Top 3") + " " + items.map(function (it) { return [it.no, it.title].join(" "); }).join(" ")) + '">' +
      "<h2>" + esc(b.label || "많이 받은 정리본 Top 3") + "</h2>" +
      '<ol>' + items.map(function (it, i) {
        var href = safeUrl(it.href) || ("#" + (it.id || ""));
        var pdf = safeUrl(it.pdf);
        return "<li><a href=\"" + esc(href) + "\"" + trackAttr("top3:" + (it.id || i)) + "><b>" + esc((it.no ? it.no + " · " : "") + (it.title || "")) + "</b>" +
          (it.tag ? "<small>" + esc(it.tag) + "</small>" : "") + "</a>" +
          (pdf ? '<a class="btn sub" href="' + esc(pdf) + '" download' + trackAttr("top3-pdf:" + (it.id || i)) + ">PDF</a>" : "") +
          "</li>";
      }).join("") + "</ol></section>";
  }

  var copyTexts = {};

  function copyNow(btn) {
    var item = copyTexts[btn.getAttribute("data-copy")];
    if (!item) return;
    var label = btn.getAttribute("data-label") || btn.textContent;
    btn.setAttribute("data-label", label);
    function done(ok) {
      if (!ok && item.file) { location.href = item.file; return; }   // 복사가 막힌 브라우저: 글만 있는 파일을 연다
      btn.textContent = ok ? "복사했어요" : "복사하지 못했어요";
      setTimeout(function () { btn.textContent = label; }, 2500);
    }
    function old() {
      var ta = document.createElement("textarea");
      ta.value = item.text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, item.text.length);
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(item.text).then(function () { done(true); }, old);
    else old();
  }

  function renderHandout(b) {
    var pdf = safeUrl(b.pdf);
    var page = safeUrl(b.href);
    var btn = pdf
      ? '<a class="btn" href="' + esc(pdf) + '" download' + trackAttr("handout:" + (b.id || b.no)) + ">PDF 받기</a>"
      : '<span class="btn wait">PDF 준비 중</span>';
    if (page) btn += '<a class="btn sub" href="' + esc(page) + '">이 편만 보기</a>';
    // 정리본 PDF는 그림이라 글자를 못 고른다. copy_text 가 있는 편은 버튼 한 번으로 복사.
    if (b.copy_text) {
      copyTexts[b.id || ""] = { text: b.copy_text, file: safeUrl(b.copy) };
      btn += '<button type="button" class="btn sub" data-copy="' + esc(b.id || "") + '"' + trackAttr("copy:" + (b.id || b.no)) + ">" + esc(b.copy_label || "글 복사") + "</button>";
    }
    return '<article class="card" id="' + esc(b.id || "") + '" data-q="' + esc([b.no, b.tag, b.title, b.body].join(" ")) + '">' +
      stickers(b.stickers) +
      '<div class="no">' + esc(b.no || "") + (b.tag ? " · " + esc(b.tag) : "") + "</div>" +
      "<h3>" + esc(b.title) + "</h3>" +
      "<p>" + esc(b.body || "") + "</p>" +
      '<div class="row">' + btn + "</div></article>";
  }

  function renderLink(b) {
    var href = safeUrl(b.href);
    if (!href) return "";
    var style = b.style || "button";
    var track = trackAttr("link:" + (b.id || b.title));
    if (style === "thumb") {
      var img = safeUrl(b.thumb);
      return '<a class="thumb" href="' + esc(href) + '"' + linkOpen(href) + track + ">" +
        (img ? '<img src="' + esc(img) + '" alt="" width="64" height="64" loading="lazy">' : "") +
        "<span><b>" + esc(b.title) + "</b>" + (b.body ? "<small>" + esc(b.body) + "</small>" : "") + "</span></a>";
    }
    if (style === "card") {
      var cover = safeUrl(b.image || b.thumb);
      return '<a class="cardlink" href="' + esc(href) + '"' + linkOpen(href) + track + ">" +
        (cover ? '<img src="' + esc(cover) + '" alt="" loading="lazy">' : "") +
        "<div><b>" + esc(b.title) + "</b>" + (b.body ? "<div class='muted'>" + esc(b.body) + "</div>" : "") + "</div></a>";
    }
    if (style === "banner") {
      var ban = safeUrl(b.image);
      return '<a class="banner" href="' + esc(href) + '"' + linkOpen(href) + track + ">" +
        (ban ? '<img src="' + esc(ban) + '" alt="' + esc(b.title || "") + '" loading="lazy">' : "") +
        "<span>" + esc(b.title) + "</span></a>";
    }
    return '<a class="linkbtn" href="' + esc(href) + '"' + linkOpen(href) + track + ">" +
      "<span><b>" + esc(b.title) + "</b>" + (b.body ? "<small>" + esc(b.body) + "</small>" : "") + "</span>" +
      "<span aria-hidden='true'>→</span></a>";
  }

  function renderReel(b) {
    var pdf = safeUrl(b.pdf);
    var ig = safeUrl(b.instagram);
    var yt = ytId(b.youtube);
    var thumb = safeUrl(b.thumb);
    var q = esc([b.title, b.date].join(" "));
    if (yt || safeUrl(b.mp4)) {
      var html = '<article class="card" data-q="' + q + '">';
      if (yt) {
        html += '<div class="embed' + (/shorts/.test(b.youtube) ? " short" : "") + '"><iframe src="https://www.youtube-nocookie.com/embed/' +
          esc(yt) + '" title="' + esc(b.title) + '" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>';
      } else {
        html += '<div class="embed"><video controls preload="none" poster="' + esc(thumb) + '" src="' + esc(safeUrl(b.mp4)) + '"></video></div>';
      }
      html += '<div class="no">' + esc(b.date || "릴스") + "</div><h3>" + esc(b.title) + "</h3><div class='row'>";
      if (pdf) html += '<a class="btn" href="' + esc(pdf) + '" download' + trackAttr("reel-pdf:" + (b.id || "")) + ">정리본</a>";
      if (ig) html += '<a class="btn sub" href="' + esc(ig) + '" target="_blank" rel="noopener noreferrer"' + trackAttr("reel:" + (b.id || "")) + ">릴스 보기</a>";
      html += "</div></article>";
      return html;
    }
    var href = ig || safeUrl(b.href) || pdf;
    if (!href) return "";
    return '<a class="thumb" href="' + esc(href) + '"' + (ig ? ' target="_blank" rel="noopener noreferrer"' : (href === pdf ? " download" : "")) +
      trackAttr("reel:" + (b.id || "")) + ' data-q="' + q + '">' +
      (thumb ? '<img src="' + esc(thumb) + '" alt="" width="64" height="64" loading="lazy">' : "") +
      "<span><b>" + esc(b.title) + "</b><small>" + esc(b.date || "") + (ig ? " · 릴스" : " · 정리본") + "</small></span></a>";
  }

  function renderGallery(b) {
    var items = (b.items || []).filter(function (it) { return isOpen(it, new Date()) && safeUrl(it.src); });
    if (!items.length) return "";
    return '<div class="gallery" data-q="' + esc(b.title || "갤러리") + '">' + items.map(function (it) {
      var src = safeUrl(it.src);
      var href = safeUrl(it.href);
      var img = '<img src="' + esc(src) + '" alt="' + esc(it.alt || it.title || "") + '" loading="lazy">';
      var cap = it.title ? "<figcaption>" + esc(it.title) + "</figcaption>" : "";
      var inner = href ? '<a href="' + esc(href) + '"' + linkOpen(href) + ">" + img + "</a>" : img;
      return "<figure>" + inner + cap + "</figure>";
    }).join("") + "</div>";
  }

  function renderCollection(b) {
    var cols = b.columns === 3 ? 3 : 2;
    var items = (b.items || []).filter(function (it) { return isOpen(it, new Date()) && safeUrl(it.href); });
    if (!items.length) return "";
    return '<section class="collection" data-q="' + esc(b.title || "") + '"><h3>' + esc(b.title || "") + "</h3>" +
      '<div class="grid c' + cols + '">' + items.map(function (it) {
        var img = safeUrl(it.image);
        return '<a href="' + esc(safeUrl(it.href)) + '"' + linkOpen(safeUrl(it.href)) + trackAttr("col:" + (it.title || "")) + ">" +
          (img ? '<img src="' + esc(img) + '" alt="" loading="lazy">' : "") +
          "<span>" + esc(it.title) + (it.price ? '<div class="price">' + esc(it.price) + "</div>" : "") + "</span></a>";
      }).join("") + "</div></section>";
  }

  function renderCalendar(b) {
    var events = (b.events || []).filter(function (ev) { return isOpen(ev, new Date()); });
    if (!events.length) return "";
    var html = '<section class="cal" data-q="' + esc(events.map(function (e) { return e.title; }).join(" ")) + '">';
    if (b.style === "calendar") {
      var now = new Date();
      var y = now.getFullYear(), m = now.getMonth();
      var first = new Date(y, m, 1).getDay();
      var days = new Date(y, m + 1, 0).getDate();
      var marks = {};
      events.forEach(function (ev) {
        var d = parseWhen(ev.date);
        if (d && d.getFullYear() === y && d.getMonth() === m) marks[d.getDate()] = true;
      });
      html += '<div class="month">';
      ["일", "월", "화", "수", "목", "금", "토"].forEach(function (w) { html += "<b>" + w + "</b>"; });
      for (var i = 0; i < first; i++) html += "<span></span>";
      for (var d = 1; d <= days; d++) html += '<span class="' + (marks[d] ? "on" : "") + '">' + d + "</span>";
      html += "</div>";
    }
    html += "<ol>" + events.map(function (ev) {
      var href = safeUrl(ev.href);
      var title = href ? '<a href="' + esc(href) + '"' + linkOpen(href) + ">" + esc(ev.title) + "</a>" : esc(ev.title);
      return "<li><time>" + esc((ev.date || "").slice(5).replace("-", ".")) + "</time><div>" + title +
        (ev.end ? '<div class="muted">~ ' + esc(ev.end) + "</div>" : "") + "</div></li>";
    }).join("") + "</ol></section>";
    return html;
  }

  function renderProduct(b, smart) {
    var items = (b.items || [b]).filter(function (it) { return isOpen(it, new Date()) && safeUrl(it.href); });
    if (!items.length) return "";
    var html = "";
    if (b.disclosure) html += '<p class="law">' + esc(b.disclosure) + "</p>";
    html += items.map(function (it) {
      var href = safeUrl(it.href);
      var img = safeUrl(it.image);
      return '<a class="product" href="' + esc(href) + '"' + linkOpen(href) + trackAttr((smart ? "store:" : "product:") + (it.id || it.title)) + ' data-q="' + esc([it.title, it.body, it.price].join(" ")) + '">' +
        (img ? '<img src="' + esc(img) + '" alt="" width="64" height="64" loading="lazy">' : "") +
        "<span><b>" + esc(it.title) + "</b><small>" + esc(it.body || "") + (it.price ? " · " + esc(it.price) : "") + "</small></span></a>";
    }).join("");
    return html;
  }

  function renderInquiry(page) {
    var form = page.inquiry || {};
    var endpoint = safeUrl(form.formspree);
    if (endpoint) {
      return '<form class="ask" action="' + esc(endpoint) + '" method="POST">' +
        '<input class="hp" type="text" name="_gotcha" tabindex="-1" autocomplete="off">' +
        "<label for='ask-name'>이름 (선택)</label><input id='ask-name' name='name' maxlength='40'>" +
        "<label for='ask-msg'>내용</label><textarea id='ask-msg' name='message' required maxlength='1000'></textarea>" +
        '<div class="row" style="margin-top:12px"><button class="btn" type="submit">보내기</button></div></form>';
    }
    var href = safeUrl(form.fallback_href);
    if (!href) return "";
    return '<a class="linkbtn" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer"' + trackAttr("inquiry") + ">" +
      "<span><b>" + esc(form.fallback_label || "이야기하기") + "</b><small>정리본은 프로필 링크</small></span><span>→</span></a>";
  }

  function renderBlock(b, page, now) {
    if (!isOpen(b, now)) return "";
    switch (b.type) {
      case "section":
        return '<div class="sec" data-sec="1"><h2>' + esc(b.label || b.title || "") + "</h2>" +
          (b.lead ? "<p>" + esc(b.lead) + "</p>" : "") + "</div>";
      case "handout": return renderHandout(b);
      case "top3": return renderTop3(b);
      case "link": return renderLink(b);
      case "text": return '<div class="tip" data-q="' + esc(b.body || "") + '">' + esc(b.body || "") + "</div>";
      case "image": {
        var src = safeUrl(b.src);
        if (!src) return "";
        var href = safeUrl(b.href);
        var img = '<img src="' + esc(src) + '" alt="' + esc(b.alt || b.title || "") + '" loading="lazy">';
        return '<figure class="banner" data-q="' + esc(b.title || "") + '">' +
          (href ? '<a href="' + esc(href) + '"' + linkOpen(href) + ">" + img + "</a>" : img) +
          (b.title ? "<span>" + esc(b.title) + "</span>" : "") + "</figure>";
      }
      case "gallery": return renderGallery(b);
      case "video": {
        var id = ytId(b.youtube || b.href);
        if (id) {
          return '<div class="embed' + (/shorts/.test(b.youtube || b.href || "") ? " short" : "") + '" data-q="' + esc(b.title || "") + '"><iframe src="https://www.youtube-nocookie.com/embed/' +
            esc(id) + '" title="' + esc(b.title || "영상") + '" loading="lazy" allowfullscreen></iframe></div>';
        }
        if (safeUrl(b.mp4)) return '<div class="embed"><video controls preload="none" src="' + esc(safeUrl(b.mp4)) + '"></video></div>';
        return "";
      }
      case "divider": {
        var st = b.style || "stitch";
        if (st === "stitch") st = "stitchline";
        return '<hr class="rule ' + esc(st) + '">';
      }
      case "collection": return renderCollection(b);
      case "calendar": return renderCalendar(b);
      case "product": return renderProduct(b, false);
      case "smartstore": return renderProduct(b, true);
      case "reel": return renderReel(b);
      case "inquiry": return renderInquiry(page);
      default: return "";
    }
  }

  function titleHtml(profile) {
    var em = profile.title_em || "";
    return (profile.title_lines || []).map(function (line) {
      if (em && line.indexOf(em) !== -1) {
        return esc(line).replace(esc(em), "<em>" + esc(em) + "</em>");
      }
      return esc(line);
    }).join("<br>");
  }

  function render(page) {
    var now = new Date();
    var p = page.profile || {};
    var sns = (page.sns || []).filter(function (s) { return safeUrl(s.href); });
    var html = '<main class="wrap">';
    html += '<div class="topbar"><span class="handle">' + esc(p.handle || "") + "</span>" +
      '<button class="iconbtn" type="button" id="theme" aria-label="밝은 화면과 어두운 화면 바꾸기">어둡게</button></div>';
    if (page.notice) html += '<p class="notice">' + esc(page.notice) + "</p>";
    html += '<header class="hero"><div><span class="label"><span class="holes"><i></i><i></i></span>' +
      esc(p.label || "단추") + "</span></div>";
    if (safeUrl(p.avatar)) html += '<img src="' + esc(safeUrl(p.avatar)) + '" alt="" width="92" height="125">';
    html += "<h1>" + titleHtml(p) + '</h1></header><hr class="stitch">';
    if (p.lead) html += '<p class="lead">' + esc(p.lead) + "</p>";
    if (sns.length) {
      html += '<ul class="sns">' + sns.map(function (s) {
        return '<li><a href="' + esc(safeUrl(s.href)) + '" target="_blank" rel="noopener noreferrer" aria-label="' +
          esc(s.label || s.kind) + '"' + trackAttr("sns:" + s.kind) + ">" + snsIcon(s.kind) + "</a></li>";
      }).join("") + "</ul>";
    }
    if (page.search !== false) {
      html += '<form class="find" role="search"><input id="q" type="search" placeholder="정리본 찾기" autocomplete="off" enterkeyhint="search"></form>';
      html += '<p class="msg" id="msg"></p>';
    }
    html += '<div id="blocks">';
    (page.blocks || []).forEach(function (b) { html += renderBlock(b, page, now); });
    html += "</div>";
    var closing = p.closing || "";
    var em = p.closing_em || "";
    var bye = esc(closing);
    if (em) bye = bye.replace(esc(em), "<span>" + esc(em) + "</span>");
    html += "<footer><b>" + esc(p.handle || p.name || "") + "</b> · 새 편이 나오면 여기에 한 장씩 더해요.";
    if (closing) html += '<span class="bye">' + bye + "</span>";
    var fl = page.footer_link || {};
    var aside = "";
    if (safeUrl(fl.href)) {
      aside = '<p class="aside"><a href="' + esc(safeUrl(fl.href)) + '" target="_blank" rel="noopener noreferrer"' +
        trackAttr("footer:" + (fl.label || "link")) + ">" + esc(fl.label || "") + "</a>" +
        (fl.note ? " — " + esc(fl.note) : "") + "</p>";
    }
    html += '<div class="share"><button class="iconbtn" type="button" id="share">이 페이지 공유</button></div>' + aside + "</footer></main>";
    app.innerHTML = html;
    bind(page);
  }

  function bind(page) {
    var themeBtn = document.getElementById("theme");
    if (themeBtn) {
      var startDark = document.documentElement.getAttribute("data-theme") === "dark" ||
        (!document.documentElement.getAttribute("data-theme") && window.matchMedia("(prefers-color-scheme: dark)").matches);
      themeBtn.textContent = startDark ? "밝게" : "어둡게";
    }
    if (themeBtn) themeBtn.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme");
      var dark = cur ? cur === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
      var next = dark ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      themeBtn.textContent = next === "dark" ? "밝게" : "어둡게";
      try { localStorage.setItem("danchu-theme", next); } catch (e) {}
    });
    var share = document.getElementById("share");
    if (share) share.addEventListener("click", function () {
      var url = page.url || location.href;
      if (navigator.share) navigator.share({ title: document.title, url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { share.textContent = "주소를 복사했어요"; });
    });
    var q = document.getElementById("q");
    if (q) q.addEventListener("input", function () {
      var needle = q.value.trim().toLowerCase();
      var nodes = document.querySelectorAll("#blocks > *");
      var shown = 0;
      nodes.forEach(function (n) {
        if (!needle) { n.hidden = false; return; }
        if (n.classList.contains("sec") || n.classList.contains("rule")) { n.hidden = false; return; }
        var hay = ((n.getAttribute("data-q") || "") + " " + n.textContent).toLowerCase();
        var ok = hay.indexOf(needle) !== -1;
        n.hidden = !ok;
        if (ok) shown++;
      });
      var msg = document.getElementById("msg");
      if (msg) msg.textContent = needle ? (shown ? shown + "개를 찾았어요" : "맞는 항목이 없어요") : "";
    });
    document.addEventListener("click", function (e) {
      var c = e.target.closest("[data-copy]");
      if (c) copyNow(c);
      var a = e.target.closest("[data-track]");
      if (!a || !window.goatcounter || !window.goatcounter.count) return;
      window.goatcounter.count({ path: a.getAttribute("data-track"), title: a.getAttribute("data-track"), event: true });
    });
  }

  function loadAnalytics(page) {
    var code = page.analytics && page.analytics.goatcounter;
    if (!code) return;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://gc.zgo.at/count.js";
    s.setAttribute("data-goatcounter", "https://" + code.replace(/[^a-z0-9-]/gi, "") + ".goatcounter.com/count");
    document.body.appendChild(s);
  }

  fetch("page.json", { cache: "no-cache" }).then(function (r) {
    if (!r.ok) throw new Error("page.json");
    return r.json();
  }).then(function (page) {
    if (page.seo && page.seo.title) document.title = page.seo.title;
    render(page);
    loadAnalytics(page);
    if (location.hash) {
      var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) target.scrollIntoView({ block: "start" });
    }
  }).catch(function () {
    app.innerHTML = '<main class="wrap"><h1>단추 정리본</h1><p>목록을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</p></main>';
  });

  window.danchu = { isOpen: isOpen, parseWhen: parseWhen };
})();
