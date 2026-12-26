const apiBaseUrl = 'https://localhost:7267';

function  onLoad() {
    _initTheme();

    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.onclick = _toggleTheme;
    }

    document.getElementById('searchPlayer').onclick =  async () => {
        await searchPlayer();
    };
    document.getElementById('searchGame').onclick =  async () => {
        await searchGame();
    };
    document.getElementById('searchAchievement').onclick =  async () => {
        await searchAchievement();
    };

    const chipsPanel = document.getElementById('newsCountChips');
    if (chipsPanel) {
        chipsPanel.addEventListener('change', async (event) => {
            if (event.target.name !== 'newsCount') {
                return;
            }
            const card = document.getElementById('CardResultGame');
            const gameId = document.getElementById('steamGameId').value.trim();
            if (card && !card.classList.contains('display-none') && _validateGameId(gameId)) {
                await searchGame();
            }
        });
    }
};

function _initTheme() {
    let theme = 'light';
    try {
        theme = localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
    } catch (e) {
        theme = 'light';
    }
    document.documentElement.setAttribute('data-theme', theme);
}

function _toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const theme = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    try {
        localStorage.setItem('theme', theme);
    } catch (e) {
    }
}

async function searchPlayer()  {
    let steamId = document.getElementById('steamId').value.trim();

    if(!steamId){
        return;
    }
    const url = new URL(`${apiBaseUrl}/${steamId}`);
    const pathParts = url.pathname.split('/').filter(Boolean);
    steamId = pathParts [pathParts.length - 1];

    if (!_validateSteamId(steamId)) {
        _showError('Please enter a valid SteamID or link');
        return;
    }
    _setLoading(true, 'searchPlayer');
    try {
        
        const response = await fetch(`${apiBaseUrl}/Steam/PlayerData?playerId=${steamId}`);
        
        if (!response.ok) {
            throw new Error(`Eror server: ${response.status}`);
        }
        const data = await response.json();
        
        const player = data?.response?.players?.length > 0 ? data?.response?.players[0] : undefined;


        const CardResultPlayer = document.getElementById('CardResultPlayer');

        if (!player) {
            console.log('player is undefined');
            CardResultPlayer.classList.add('display-none');
            _showError('Игрок не найден');
            return;
        }

        CardResultPlayer.classList.remove('display-none');
        _fillElementById('cardBodyAvatarId', (element) => {
            element.setAttribute('src', player.avatarfull || player.avatar || 'https://via.placeholder.com/184x184?text=No+Image');
        });

        _fillElementById('cardBodyRealNameId', (element) => {
            element.innerText  = player.personaname || player.personename || 'Не указано';
        });
        _fillElementById('cardBodySteamId', (element) => {
            element.innerText = player.steamid
        });
         _fillElementById('cardBodyPersonaState', (element) => {
            element.innerText = _getPersonaStateText(player.personastate)
        });
         _fillElementById('cardBodyCountryCode', (element) => {
            element.innerText = player.loccountrycode || player.countrycode || 'Не указана'
        });  
         _fillElementById('cardBodyProfileState', (element) => {
            element.innerText = player.profilestate === 1 ? 'Настроен' : 'Не настроен'
        });

        const cardBodyProfileUrl = document.getElementById('cardBodyProfileUrlId');
        if (player.profileurl && cardBodyProfileUrl) {
            cardBodyProfileUrl.classList.remove('display-none');
            const a = cardBodyProfileUrl.getElementsByTagName('a');
            if(a && a.length > 0){
                a[0].setAttribute('href', player.profileurl);
            }
        }
        else{
            cardBodyProfileUrl.classList.add('display-none');
        }
        
        
    
    } catch (error) {
        console.error('Error:', error);
        _showError(`Не удалось получить данные: ${error.message}`);
    } finally {
        _setLoading(false, 'searchPlayer');
    }
}

function _fillElementById(elementId, setFunc){
    const element = document.getElementById(elementId);
    if(element){
        setFunc(element);
    }
}

function _validateSteamId(steamId) {
    return /^\d{17}$/.test(steamId);
}

function _validateGameId(gameId) {
    return /^\d+$/.test(gameId) && Number(gameId) > 0;
}

function _showError(message) {
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = `
        <div class="alert alert-danger alert-dismissible fade show" role="alert">
            <strong>Ошибка!</strong> ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>`;
}

function _setLoading(isLoading, buttonId) {
    const searchText = document.getElementById(`${buttonId}Text`);
    const searchSpinner = document.getElementById(`${buttonId}Spinner`);
    const searchButton = document.getElementById(buttonId);
    
    if (isLoading) {
        searchText.textContent = 'Поиск...';
        searchSpinner.classList.remove('d-none');
        searchButton.disabled = true;
    } else {
        const labelMap = {
            searchPlayer: 'Поиск игрока',
            searchGame: 'Поиск игровых новостей',
            searchAchievement: 'Поиск игровых достижений'
        };
        searchText.textContent = labelMap[buttonId] || 'Поиск';
        searchSpinner.classList.add('d-none');
        searchButton.disabled = false;
    }
}

function _getPersonaStateText(state) {
    const states = {
        0: 'Оффлайн',
        1: 'Онлайн',
        2: 'Занят',
        3: 'Нет на месте',
        4: 'Спит',
        5: 'В торговле',
        6: 'Хочет поиграть'
    };
    return states[state] || 'Неизвестно';
}

function _formatTimestamp(timestamp) {
    return new Date(timestamp * 1000).toLocaleDateString('ru-RU');
}

async function searchGame()  {
    
    const link = document.getElementById('steamGameId').value.trim();
    const match = link.match(/\/app\/(\d+)/);
    const steamGameId = match ? match[1] : (/^\d+$/.test(link) ? link : null);
    const checkedChip = document.querySelector('input[name="newsCount"]:checked');
    const count = checkedChip ? Number(checkedChip.value) : 2;

    if (!_validateGameId(steamGameId)) {
        _showError('Please enter a valid gameId');
        return;
    }

    _setLoading(true, 'searchGame');
    try {
        
        const appnews = await fetch(`${apiBaseUrl}/Steam/Newscity?gameId=${steamGameId}&count=${count}`);
        const resultDiv = document.getElementById('result');
        resultDiv.innerHTML = '';


        if (!appnews.ok) {
            throw new Error(`Server error: ${appnews.status}`);
        }
        const data = await appnews.json();
        
        const game = data?.appnews?.newsitems ??  [];

        const cardresult = document.getElementById('CardResultGame');
        const newsList = document.getElementById('newsList');
        newsList.innerHTML = '';
        
        if (game.length > 0){
            cardresult.classList.remove('display-none')

            _fillElementById('cardBodyTitle', (element) => {
                element.innerText = `Новости игры (${game.length})`;
            });
            game.forEach((newsItem) => {
                const newsBlock = document.createElement('div');
                newsBlock.className = 'news-item border-top pt-3';
                newsBlock.innerHTML = `
                    <h6>${newsItem.title}</h6>
                    <p class="text-muted small">
                        Автор: <strong>${newsItem.author || 'Steam'}</strong> |
                        Источник: <em>${newsItem.feedlabel}</em>
                    </p>
                    <div class="news-content text-break mb-3">${newsItem.contents}</div>
                    <a href="${newsItem.url}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-info">
                        Читать полностью в Steam
                    </a>
                `;
                newsList.appendChild(newsBlock);
            });

        }else{
            console.log('game is empty');
            cardresult.classList.add('display-none');
            _showError('Новости не найдены');
            return;
        }

    } catch (error) {
        console.error('Error:', error);
        _showError(`Не удалось получить данные: ${error.message}`);
    } finally {
        _setLoading(false, 'searchGame');
    }
}

async function searchAchievement() {
    const link = document.getElementById('steamGameAchievementId').value.trim();
    const match = link.match(/\/app\/(\d+)/);
    const steamGameAchievementId = match ? match[1] : (/^\d+$/.test(link) ? link : null);

    if (!steamGameAchievementId || Number(steamGameAchievementId) <= 0) {
        _showError('Please enter a valid gameId');
        return;
    }

    _setLoading(true, 'searchAchievement');
    try {
        // Исправленный URL: путь /Steam/Achievement и параметр gameId
        const response = await fetch(`${apiBaseUrl}/Steam/Achievement?gameId=${steamGameAchievementId}`);
        
        const resultDiv = document.getElementById('result');
        if (resultDiv) resultDiv.innerHTML = '';

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();
        const cardresult = document.getElementById('CardResultGame');
        const newsList = document.getElementById('newsList');
        newsList.innerHTML = '';

        // Достаём массив достижений (учитываем оба варианта регистра от C# сериализатора)
        const achievements = data?.achievementpercentages?.achievements 
                          || data?.Achievementpercentages?.Achievements 
                          || [];

        if (achievements.length > 0) {
            cardresult.classList.remove('display-none');

            _fillElementById('cardBodyTitle', (element) => {
                element.innerText = `Achievement игры (${achievements.length})`;
            });

            achievements.forEach((item) => {
                const achBlock = document.createElement('div');
                achBlock.className = 'achievement-item border-top pt-3 pb-2';
                const percentFormatted = Number(item.percent).toFixed(2);
                const iconUrl = item.icon || item.Icon;
                const iconHtml = iconUrl ? `<img src="${iconUrl}" alt="" loading="lazy">` : '';

                achBlock.innerHTML = `
                    <div class="d-flex align-items-center gap-3">
                        <span class="achievement-icon">${iconHtml}</span>
                        <div class="achievement-body">
                            <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                                <h6 class="mb-0">${item.name}</h6>
                                <span class="badge bg-primary">${percentFormatted}%</span>
                            </div>
                            <div class="progress" role="progressbar" aria-label="${item.name}"
                                 aria-valuenow="${percentFormatted}" aria-valuemin="0" aria-valuemax="100">
                                <div class="progress-bar" style="width: ${percentFormatted}%;"></div>
                            </div>
                        </div>
                    </div>
                `;

                const iconImg = achBlock.querySelector('.achievement-icon img');
                if (iconImg) {
                    iconImg.addEventListener('error', () => iconImg.remove());
                }

                newsList.appendChild(achBlock);
            });
        } else {
            cardresult.classList.add('display-none');
            _showError('Achievement не найдены');
        }
    } catch (error) {
        console.error('Error:', error);
        _showError(`Не удалось получить данные: ${error.message}`);
    } finally {
        _setLoading(false, 'searchAchievement');
    }
}
