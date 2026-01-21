// 한글 단어 데이터베이스
const WORDS_DATABASE = {
    easy: [
        "사과", "바나나", "포도", "딸기", "수박", "하늘", "구름", "바다", "산", "강",
        "나무", "꽃", "책", "연필", "공책", "엄마", "아빠", "친구", "학교", "아침",
        "점심", "저녁", "봄", "여름", "가을", "겨울", "비", "눈", "바람", "태양",
        "달", "별", "고양이", "강아지", "토끼", "새", "나비", "자동차", "버스", "기차",
        "집", "방", "문", "창문", "밥", "국", "김치", "빵", "우유", "과자"
    ],
    medium: [
        "도서관", "병원", "경찰서", "소방서", "우체국", "공원", "놀이터", "동물원", "영화관",
        "피아노", "기타", "축구공", "농구공", "김밥", "떡볶이", "햄버거", "피자", "치킨",
        "컴퓨터", "노트북", "스마트폰", "이어폰", "카메라", "선풍기", "에어컨", "청소기",
        "세탁기", "냉장고", "의사", "간호사", "선생님", "과학자", "프로그래머", "디자이너"
    ],
    hard: [
        "프로그래밍", "인공지능", "알고리즘", "데이터베이스", "클라우드", "블록체인",
        "가상현실", "증강현실", "메타버스", "자율주행", "반도체", "환경공학",
        "경제학과", "심리학과", "민주주의", "자본주의", "지속가능", "기후변화"
    ],
    items: ["정지", "투명", "가속", "어려움", "혼돈"]
};

const ITEM_EFFECTS = {
    "정지": { type: "freeze", duration: 5000, positive: true },
    "투명": { type: "invisible", duration: 5000, positive: false },
    "가속": { type: "speed", duration: 5000, positive: false },
    "어려움": { type: "hard", duration: 5000, positive: false },
    "혼돈": { type: "chaos", duration: 5000, positive: false }
};

const VERY_HARD_WORDS = [
    "대한민국헌법", "정보통신기술", "자율주행자동차", "인공지능로봇",
    "블록체인기술", "클라우드서비스", "빅데이터분석", "소프트웨어개발"
];

const WordUtils = {
    getRandomWord(level) {
        let pool;
        if (level <= 3) pool = WORDS_DATABASE.easy;
        else if (level <= 6) pool = [...WORDS_DATABASE.easy, ...WORDS_DATABASE.medium];
        else pool = [...WORDS_DATABASE.medium, ...WORDS_DATABASE.hard];
        return pool[Math.floor(Math.random() * pool.length)];
    },
    getRandomItemWord() {
        return WORDS_DATABASE.items[Math.floor(Math.random() * WORDS_DATABASE.items.length)];
    },
    getVeryHardWord() {
        return VERY_HARD_WORDS[Math.floor(Math.random() * VERY_HARD_WORDS.length)];
    },
    getItemEffect(word) { return ITEM_EFFECTS[word] || null; },
    isItemWord(word) { return WORDS_DATABASE.items.includes(word); }
};
