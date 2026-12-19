# 단추 링크 페이지

고칠 곳은 `page.json` 하나다. 링크, 정리본, 최신 릴스가 여기 있다. 제목·설명을 바꾸면 `python3 build.py`로 공유 미리보기만 다시 찍는다.

## 자주 고치는 곳

- 정리본: `blocks` 안의 `"type": "handout"`. `pdf`는 `files/` 경로.
- 최신 릴스: `"type": "reel"`. `instagram` 또는 `youtube`에 주소를 넣으면 버튼·영상이 생긴다.
- 블로그·인스타: `"type": "link"` 와 `sns`.
- 잠깐 숨기기: `"visible": false`.
- 예약: `"show_from": "2026-12-20"`, `"hide_after": "2026-12-27"`. 날짜만 적으면 한국 시간 0시. 화면에서는 숨지만, 공개 저장소의 JSON을 직접 열면 글은 보인다. 정말 숨기려면 그날 JSON에 추가한다.

## 통계와 문의 (계정은 아직 없음)

- 방문·클릭: [GoatCounter](https://www.goatcounter.com/)에서 사이트를 만든 뒤 `analytics.goatcounter`에 코드만 넣는다. 예: `danchu-ai` 이면 `https://danchu-ai.goatcounter.com`.
- 문의 폼: [Formspree](https://formspree.io/) 폼 주소를 `inquiry.formspree`에 넣는다. 비어 있으면 인스타 링크가 그 자리에 나온다.

## 블록

`section` `handout` `link`(style: button, thumb, card, banner) `text` `image` `gallery` `video` `divider` `collection` `calendar` `product` `smartstore` `reel` `inquiry`.

상품 카드를 넣을 때는 제휴 고지 문장을 `disclosure`에 적는다.
