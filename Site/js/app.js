const apiBaseUrl = 'https://localhost:7267';

function  onLoad() {
    document.getElementById('searchPlayer').onclick =  async () => {
        await searchPlayer();
    };

    document.getElementById('searchGame').onclick =  async () => {
        await searchGame();
    };
};

async function searchPlayer()  {
    
    let steamId = document.getElementById('steamId').value.trim();

    if(!steamId){
        return;
    }
    // Валидация
    const url = new URL(`${apiBaseUrl}/${steamId}`);
    const pathParts = url.pathname.split('/').filter(Boolean);
    steamId = pathParts [pathParts.length - 1];

    if (!_validateSteamId(steamId)) {
        _showError('Please enter a valid SteamID or link');
        return;
    }
    _setLoading(true);
    try {
        
        const response = await fetch(`${apiBaseUrl}/Steam/PlayerData?playerId=${steamId}`);
        
        if (!response.ok) {
            throw new Error(`Eror server: ${response.status}`);
        }
        console.log(response);
        const data = await response.json();
        
        const player = data?.response?.players.length > 0 ? data?.response?.players[0] : undefined;


        const CardResultPlayer = document.getElementById('CardResultPlayer');
        if (player !== null){
            CardResultPlayer.classList.remove('display-none')
        }


        if(!player){
            console.log('player is undefined');
            return;
        }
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
        _setLoading(false);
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

 function _showError(message) {
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = `
        <div class="alert alert-danger alert-dismissible fade show" role="alert">
            <strong>Ошибка!</strong> ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>`;
}

function _setLoading(isLoading) {
    const searchText = document.getElementById('searchText');
    const searchSpinner = document.getElementById('searchSpinner');
    const searchButton = document.getElementById('searchPlayer');
    
    if (isLoading) {
        searchText.textContent = 'Поиск...';
        searchSpinner.classList.remove('d-none');
        searchButton.disabled = true;
    } else {
        searchText.textContent = 'Найти игрока';
        searchSpinner.classList.add('d-none');
        searchButton.disabled = false;
    }
}

function _displayResult(data) {
    console.log('Raw data:', data);
    const player = data?.response?.players.length > 0 ? data?.response?.players[0] : undefined;
    // Универсальная проверка на пустые данные
    if (!player) {
        _showError('Игрок не найден или неверная структура данных');
        console.log('Player data is null or undefined');
        return;
    }
    _renderPlayerCard(player);
}

function  _getPersonaStateText(state) {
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
    
    const steamGameId = document.getElementById('steamGameId').value.trim();

    // Валидация
    // const url = new URL(steamGameId);
    // const match = url.match(/\/app\/(\d+)/);
    // const gameId = match ? match[1] : null;
    

    // if (!_validateSteamId(steamGameId)) {
    //     _showError('Please enter a valid gameId or link');
    //     return;
    // }
    _setLoading(true);
    try {
        
        const appnews = await fetch(`${apiBaseUrl}/Steam/Newscity?gameId=${steamGameId}`);
        const resultDiv = document.getElementById('result');
        resultDiv.innerHTML = '';

        if (!appnews.ok) {
            throw new Error(`Server error: ${appnews.status}`);
        }
        console.log(appnews);

        const data = await appnews.json();
        
        const game = data?.appnews?.newsitems ??  [];

        const cardresult = document.getElementById('CardResultGame');
        
        if (game.length > 0){
            cardresult.classList.remove('display-none')
            const item = game[0]; 
        
        

        _fillElementById('cardBodyTitle', (element) => {
            element.innerText  = item.title;
        });
        _fillElementById('cardBodyAuthor', (element) => {
            element.innerText = item.author || 'Steam'
        });
         _fillElementById('cardBodyFeedlabel', (element) => {
            element.innerText = item.feedlabel
        });
         _fillElementById('cardBodyContents', (element) => {
            element.innerHTML = item.contents
        });  
        _fillElementById('cardBodyURL', (element) => {
            element.setAttribute('href', item.url);
        });

        }else{
            console.log('game is empty');
            return;
        }

    } catch (error) {
        console.error('Error:', error);
        _showError(`Не удалось получить данные: ${error.message}`);
    } finally {
        _setLoading(false);
    }
}

 function _showError(message) {
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = `
        <div class="alert alert-danger alert-dismissible fade show" role="alert">
            <strong>Ошибка!</strong> ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>`;
}

function _setLoading(isLoading) {
    const searchText = document.getElementById('searchText');
    const searchSpinner = document.getElementById('searchSpinner');
    const searchButton = document.getElementById('searchGame');
    
    if (isLoading) {
        searchText.textContent = 'search...';
        searchSpinner.classList.remove('d-none');
        searchButton.disabled = true;
    } else {
        searchText.textContent = 'search game';
        searchSpinner.classList.add('d-none');
        searchButton.disabled = false;
    }
}

function _displayResult(data) {
    console.log('Raw data:', data);
    const game = data?.response?.games.length > 0 ? data?.response?.games[0] : undefined;
    // Универсальная проверка на пустые данные
    if (!game) {
        _showError('Game data is null or undefined');
        console.log('Game data is null or undefined');
        return;
    }
    _renderGameCard(game);
}
