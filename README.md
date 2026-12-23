# 몰래 온 편지

중화중에서 주고받는 랜덤 크리스마스 편지.

**바로 가기: https://santa-random-post.web.app**

## 어떻게 쓰나요

1. **편지 쓰기**: 이름 없이 편지를 써서 산타에게 맡긴다. 산타 썰매가 날아와 실어 간다. 3통까지 보낼 수 있다.
2. **편지 꺼내기**: 편지를 보내야 꺼낼 수 있다. 한 통 보내면 한 통, 최대 3통이다. 다른 친구가 쓴 편지가 무작위로 온다.
3. **내 편지함**: 받은 편지와 보낸 편지를 다시 읽는다. 같은 기기, 같은 브라우저에서만 보인다.

### 선생님이 먼저 할 일

아이들에게 주소를 알려 주기 전에 편지를 한 통 써 두고, **꺼내지는 않는다.** 그 한 통이 있어야 처음 쓴 학생도 바로 편지를 받는다.

## 욕설 막기

욕설이 있으면 "욕설이 들어가 있는 것 같아요. 예쁘게 써주세요."라고 알려 주고 보내지 않는다. 나머지는 바로 보낸다.
단어 목록은 `public/badwords.js`에 있다. 심한 욕설은 `firestore.rules`에서도 한 번 더 막는다.

## 편지 확인하고 지우기

[Firebase 콘솔](https://console.firebase.google.com/project/santa-random-post/firestore)의 `letters`에 모든 편지가 있다. 익명 로그인이라 누가 썼는지는 콘솔에서도 알 수 없다.

- 아직 아무도 안 꺼낸 편지(`to`가 `null`)를 없앨 때는 `letters`와 `slots`에서 같은 ID의 문서를 둘 다 지운다.
- 이미 꺼낸 편지는 `letters`에서만 지우면 된다.

## 고치고 다시 올리기

```
npx firebase-tools deploy
```

| 파일 | 하는 일 |
| --- | --- |
| `public/index.html`, `public/style.css` | 화면과 디자인 |
| `public/scene.js` | 마을 그림, 눈, 산타 움직임 |
| `public/app.js` | 버튼과 편지 애니메이션 |
| `public/store.js` | 편지 저장, 랜덤 교환 |
| `firestore.rules` | 편지는 쓴 사람과 받은 사람만 읽기, 보낸 만큼만 꺼내기, 보내기와 꺼내기 모두 3통까지 |

로컬에서 시험할 때는 `npx firebase-tools emulators:start --only auth,firestore`를 켜고 `public` 폴더를 `localhost`로 띄운 뒤 주소 끝에 `?emu`를 붙인다. 진짜 편지함은 건드리지 않는다.
