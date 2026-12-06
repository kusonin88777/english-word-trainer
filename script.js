const DEFAULT_WORDS = [
    { en: "apple", ru: "яблоко" }, { en: "cat", ru: "кот" },
    { en: "dog", ru: "собака" }, { en: "house", ru: "дом" },
    { en: "car", ru: "машина" }, { en: "book", ru: "книга" },
    { en: "tree", ru: "дерево" }, { en: "sun", ru: "солнце" },
    { en: "moon", ru: "луна" }, { en: "water", ru: "вода" },
    { en: "fire", ru: "огонь" }, { en: "wind", ru: "ветер" },
    { en: "earth", ru: "земля" }, { en: "sky", ru: "небо" },
    { en: "star", ru: "звезда" }, { en: "fish", ru: "рыба" },
    { en: "bird", ru: "птица" }, { en: "horse", ru: "лошадь" },
    { en: "mouse", ru: "мышь" }, { en: "wolf", ru: "волк" }
];

function getWords() {
    let words = localStorage.getItem('dict_words');
    if (!words) {
        localStorage.setItem('dict_words', JSON.stringify(DEFAULT_WORDS));
        return DEFAULT_WORDS;
    }
    return JSON.parse(words);
}

function saveWords(words) {
    localStorage.setItem('dict_words', JSON.stringify(words));
}

function getStats() {
    let stats = localStorage.getItem('dict_stats');
    return stats ? JSON.parse(stats) : { percent: 0, errors: [] };
}

function saveStats(stats) {
    localStorage.setItem('dict_stats', JSON.stringify(stats));
}

let currentDictation = [];
let currentIndex = 0;
let sessionErrors = [];
let sessionTotal = 0;
let isRepeatMode = false;

window.onload = function () {
    loadDictionary();
    loadStats();
    bindEvents();
};

function bindEvents() {
    document.getElementById('btnStart').addEventListener('click', startDictation);
    document.getElementById('btnAnswer').addEventListener('click', checkAnswer);
    document.getElementById('btnAddWord').addEventListener('click', addWord);
    document.getElementById('btnRepeatErrors').addEventListener('click', startRepeatMode);
    document.getElementById('btnResetWords').addEventListener('click', resetDictionary);

    document.getElementById('answerInput').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') checkAnswer();
    });
}

function loadDictionary() {
    const data = getWords();
    const list = document.getElementById('dictionaryList');
    list.innerHTML = '';
    
    data.forEach((item, index) => {
        const li = document.createElement('li');
        const text = document.createTextNode(`${item.en} - ${item.ru} `);
        li.appendChild(text);

        const btnEdit = document.createElement('button');
        btnEdit.innerText = 'Ред.';
        btnEdit.addEventListener('click', () => editWord(index, item.en, item.ru));
        li.appendChild(btnEdit);

        const btnDel = document.createElement('button');
        btnDel.innerText = 'Удал.';
        btnDel.addEventListener('click', () => deleteWord(index));
        li.appendChild(btnDel);

        list.appendChild(li);
    });
}

function addWord() {
    const en = document.getElementById('newEng').value.trim();
    const ru = document.getElementById('newRus').value.trim();
    
    if (!en || !ru) return alert('Заполните оба поля');

    const words = getWords();
    words.push({ en: en, ru: ru });
    saveWords(words);
    
    document.getElementById('newEng').value = '';
    document.getElementById('newRus').value = '';
    loadDictionary();
}

function editWord(index, oldEn, oldRu) {
    const newEn = prompt('Введите новое английское слово:', oldEn);
    const newRu = prompt('Введите новый перевод:', oldRu);
    
    if (newEn && newRu) {
        const words = getWords();
        words[index] = { en: newEn.trim(), ru: newRu.trim() };
        saveWords(words);
        loadDictionary();
    }
}

function deleteWord(index) {
    if (confirm('Вы уверены, что хотите удалить слово?')) {
        const words = getWords();
        words.splice(index, 1);
        saveWords(words);
        loadDictionary();
    }
}

function resetDictionary() {
    if (confirm('Вы уверены, что хотите сбросить словарь до стандартных 20 слов? Все ваши добавления будут удалены.')) {
        localStorage.removeItem('dict_words');
        localStorage.removeItem('dict_stats');
        location.reload();
    }
}

function startDictation() {
    const countVal = document.getElementById('wordCount').value;
    let words = getWords();
    
    if (words.length === 0) return alert('Словарь пуст!');

    let shuffled = [...words].sort(() => 0.5 - Math.random());

    if (countVal !== 'all') {
        shuffled = shuffled.slice(0, parseInt(countVal));
    }

    currentDictation = shuffled;
    currentIndex = 0;
    sessionErrors = [];
    sessionTotal = shuffled.length;
    isRepeatMode = false;

    document.getElementById('startBlock').classList.add('hidden');
    document.getElementById('statsBlock').classList.add('hidden');
    document.getElementById('dictionaryBlock').classList.add('hidden');
    document.getElementById('dictationBlock').classList.remove('hidden');

    showNextQuestion();
}

function showNextQuestion() {
    document.getElementById('feedbackMsg').innerText = '';
    document.getElementById('answerInput').value = '';

    if (currentIndex >= currentDictation.length) {
        finishSession();
        return;
    }

    document.getElementById('currentTranslation').innerText = currentDictation[currentIndex].ru;
    document.getElementById('answerInput').focus();
}

function checkAnswer() {
    const input = document.getElementById('answerInput');
    const answer = input.value;
    const correct = currentDictation[currentIndex].en;
    const cleanAnswer = answer.trim();

    if (cleanAnswer === correct) {
        document.getElementById('feedbackMsg').innerText = 'Верно!';
        if (isRepeatMode) {
            sessionErrors = sessionErrors.filter(item => item.en !== correct);
        }
        currentIndex++;
        setTimeout(showNextQuestion, 500);
    } else {
        document.getElementById('feedbackMsg').innerText = `Ошибка! Правильно: ${correct}`;
        if (!isRepeatMode) {
            if (!sessionErrors.find(e => e.en === correct)) {
                sessionErrors.push(currentDictation[currentIndex]);
            }
        }
        currentIndex++;
        setTimeout(showNextQuestion, 1500);
    }
}

function finishSession() {
    document.getElementById('dictationBlock').classList.add('hidden');

    if (isRepeatMode) {
        alert('Режим повторения ошибок завершен!');
        showStats();
        return;
    }
    showStats();
}

function startRepeatMode() {
    if (sessionErrors.length === 0) return alert('Нет ошибок для повторения!');

    isRepeatMode = true;
    currentDictation = [...sessionErrors];
    currentIndex = 0;
    
    document.getElementById('statsBlock').classList.add('hidden');
    document.getElementById('dictationBlock').classList.remove('hidden');
    
    showNextQuestion();
}

function showStats() {
    document.getElementById('statsBlock').classList.remove('hidden');
    document.getElementById('startBlock').classList.remove('hidden');
    document.getElementById('dictionaryBlock').classList.remove('hidden');

    let percent = 0;
    if (sessionTotal > 0) {
        const correctCount = sessionTotal - sessionErrors.length;
        percent = Math.round((correctCount / sessionTotal) * 100);
    }
    
    document.getElementById('percentResult').innerText = percent;

    const errList = document.getElementById('errorsList');
    errList.innerHTML = '';
    sessionErrors.forEach(item => {
        const li = document.createElement('li');
        li.innerText = `${item.en} - ${item.ru}`;
        errList.appendChild(li);
    });

    const btnRepeat = document.getElementById('btnRepeatErrors');
    if (sessionErrors.length > 0) {
        btnRepeat.classList.remove('hidden');
    } else {
        btnRepeat.classList.add('hidden');
    }

    saveStats({ percent: percent, errors: sessionErrors });
}

function loadStats() {
    const data = getStats();
    if (data.percent !== undefined) {
        document.getElementById('statsBlock').classList.remove('hidden');
        document.getElementById('percentResult').innerText = data.percent;
        
        const errList = document.getElementById('errorsList');
        errList.innerHTML = '';
        data.errors.forEach(item => {
            const li = document.createElement('li');
            li.innerText = `${item.en} - ${item.ru}`;
            errList.appendChild(li);
        });

        const btnRepeat = document.getElementById('btnRepeatErrors');
        if (data.errors.length > 0) {
            btnRepeat.classList.remove('hidden');
        } else {
            btnRepeat.classList.add('hidden');
        }
    }
}